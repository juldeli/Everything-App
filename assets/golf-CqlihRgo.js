var e=`<!doctype html>
<!-- NAME: Golf Scorecard
IDEA: Every round scored hole by hole, alone or with friends at stroke play, Stableford, match play or skins; your putts, fairways, greens and approaches; a handicap index worked out from your rounds; how far you hit each club; and the stats that show where your shots go, with drills to practise.
SHORT: Every round, hole by hole
PALETTE: #f2f5f1, #1c6b45, #ffffff, #14201a, #e0a400
MODEL: TheGrint, 18Birdies, Golfshot, Hole19, SwingU, Shot Scope, Golf GameBook -->
<html lang="en" data-seed="#1c6b45" data-mood="light" data-corners="round" data-density="regular" data-setlook="band" data-kit="1"
  data-pin="bg:#f2f5f1;surface:#ffffff;surface2:#ffffff;ink:#14201a;ink2:#5b6a61;ink3:#96a29a;line:#e0e7e2;fill:#e9eeea;fill2:#dbe3dd;accent:#1c6b45;accent-soft:#e0eee6;accent-ink:#ffffff">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#1c6b45">
<title>Golf Scorecard</title>
<script type="application/json" id="ui-features">
[
{"id":"hcp","label":"Handicap index","say":"Worked out from your rounds, the way clubs do it","icon":"trend","hide":"[data-f~=hcp]"},
{"id":"stats","label":"Stats","say":"Where your shots go, against golfers at your level, with drills to practise","icon":"chart","hide":"[data-tab=st], [data-f~=stats]"},
{"id":"detail","label":"Putts, fairways and greens","say":"Putts, tee shots and approaches: a tap or two more on each hole","icon":"flag","hide":"[data-f~=detail]"},
{"id":"party","label":"Playing partners","say":"Score up to four of you on one card, with match play and skins","icon":"people","hide":"[data-f~=party]"},
{"id":"stab","label":"Stableford points","say":"Points on every hole, with your shots taken off","icon":"star","hide":"[data-f~=stab]"},
{"id":"gps","label":"Measure a shot","say":"Walk to your ball and see how far it went","icon":"pin","hide":"[data-f~=gps]"}
]
<\/script>
<!--KIT-->
<style>
/* Only what is this app's own; everything else is the kit. */
:root { --gold: #e0a400; --birdie: #d63a2f; --bogey: #3d6fb8; --double: #1f3b6b; --deep: #12452d; }
.gf-in { max-width: 720px; margin: 0 auto; }
.gf-sec { margin-top: 30px; }
.gf-sh { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; padding: 0 var(--side); margin-bottom: 14px; }
.gf-sh h2 { margin: 0; font: 700 21px/26px var(--ui-display); letter-spacing: -0.015em; }
.gf-sh button, .gf-sh span { font: 500 15px/20px var(--ui-font); color: var(--accent); white-space: nowrap; }
.gf-sh button { min-height: 44px; margin: -12px 0; display: inline-flex; align-items: center; }
.gf-sh span { color: var(--ink3); }

/* home: the green band */
.gf-band { position: relative; overflow: hidden; color: #fff; background: linear-gradient(168deg, #1f7a4f 0%, #1c6b45 46%, #12452d 100%); padding: calc(var(--safe-top) + 12px) var(--side) 18px; }
.gf-band-art { position: absolute; right: -14px; top: 26px; width: 196px; height: 150px; pointer-events: none; }
.gf-band-top { position: relative; display: flex; align-items: center; justify-content: space-between; gap: 10px; min-height: 40px; }
.gf-band-top span { font: 600 15px/20px var(--ui-font); opacity: .85; }
.gf-gl { width: 40px; height: 40px; border-radius: 50%; display: grid; place-items: center; color: #fff; background: rgba(255, 255, 255, .16); flex: none; }
.gf-gl svg.ui-i { width: 22px; height: 22px; }
.gf-gl:active { transform: scale(.92); }
.gf-idx { position: relative; display: block; text-align: left; color: #fff; margin-top: 6px; padding: 0; max-width: 62%; }
.gf-idx small { display: block; font: 600 14px/18px var(--ui-font); opacity: .82; }
.gf-idx b { display: block; font: 700 64px/1.02 var(--ui-display); letter-spacing: -0.04em; font-variant-numeric: tabular-nums; margin-top: 2px; }
.gf-idx em { display: flex; align-items: center; gap: 4px; font-style: normal; font: 600 14px/19px var(--ui-font); opacity: .92; margin-top: 4px; }
.gf-idx em svg { width: 14px; height: 14px; flex: none; }
.gf-dots3 { display: flex; gap: 6px; margin-top: 10px; }
.gf-dots3 i { width: 28px; height: 6px; border-radius: 3px; background: rgba(255, 255, 255, .26); }
.gf-dots3 i.on { background: var(--gold); }
.gf-play { position: relative; display: flex; align-items: center; gap: 12px; width: 100%; margin-top: 18px; min-height: 58px; padding: 8px 16px; border-radius: 18px; background: #fff; color: var(--deep); text-align: left; box-shadow: 0 10px 24px -14px rgba(0, 0, 0, .6); }
.gf-play svg.ui-i { width: 26px; height: 26px; color: var(--accent); flex: none; }
.gf-play b { display: block; font: 700 17px/22px var(--ui-font); }
.gf-play small { display: block; font: 500 14px/18px var(--ui-font); color: var(--ink2); }
.gf-play:active { transform: scale(.98); }

/* home: last round */
.gf-last { margin: 0 var(--side); padding: 16px; border-radius: 22px; background: var(--surface); box-shadow: var(--shadow); display: block; width: calc(100% - 2 * var(--side)); text-align: left; color: var(--ink); }
.gf-last:active { transform: scale(.99); }
.gf-last-top { display: flex; align-items: flex-start; gap: 12px; }
.gf-last-top div { flex: 1; min-width: 0; }
.gf-last-top b { display: block; font: 600 17px/22px var(--ui-font); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.gf-last-top small { display: block; font: 400 14px/19px var(--ui-font); color: var(--ink2); }
.gf-score { text-align: right; flex: none; }
.gf-score strong { display: block; font: 700 36px/1 var(--ui-display); letter-spacing: -0.03em; font-variant-numeric: tabular-nums; }
.gf-score span { display: block; font: 600 14px/18px var(--ui-font); color: var(--ink2); margin-top: 3px; font-variant-numeric: tabular-nums; }
.gf-mstrip { display: grid; gap: 3px; margin-top: 14px; }
.gf-mstrip i { height: 22px; border-radius: 4px; background: var(--fill); display: grid; place-items: center; font: 600 11px/1 var(--ui-font); font-style: normal; color: var(--ink2); font-variant-numeric: tabular-nums; }
.gf-mstrip i.d-e { background: var(--gold); color: #fff; } .gf-mstrip i.d-b { background: var(--birdie); color: #fff; }
.gf-mstrip i.d-p { background: var(--accent-soft); color: var(--accent); } .gf-mstrip i.d-o { background: color-mix(in srgb, var(--bogey) 22%, var(--surface)); color: var(--bogey); }
.gf-mstrip i.d-d { background: var(--double); color: #fff; }
.gf-lfig { display: flex; gap: 0; margin-top: 14px; padding-top: 12px; border-top: 1px solid var(--line); }
.gf-lfig div { flex: 1; min-width: 0; }
.gf-lfig div + div { padding-left: 12px; border-left: 1px solid var(--line); margin-left: 12px; }
.gf-lfig b { display: block; font: 700 19px/24px var(--ui-display); font-variant-numeric: tabular-nums; white-space: nowrap; }
.gf-lfig span { display: block; font: 500 12px/16px var(--ui-font); color: var(--ink2); white-space: nowrap; }

/* rows of rounds */
.gf-rlist { margin: 0 var(--side); border-radius: 20px; background: var(--surface); box-shadow: var(--shadow); overflow: hidden; }
.gf-rr { display: grid; grid-template-columns: 44px minmax(0, 1fr) auto; align-items: center; gap: 12px; padding: 12px 14px; width: 100%; text-align: left; color: var(--ink); }
.gf-rr + .gf-rr { border-top: 1px solid var(--line); }
.gf-rr:active { background: var(--fill); }
.gf-day { width: 44px; height: 44px; border-radius: 12px; background: var(--fill); display: grid; place-items: center; align-content: center; text-align: center; }
.gf-day b { display: block; font: 700 17px/19px var(--ui-display); font-variant-numeric: tabular-nums; }
.gf-day small { display: block; font: 600 10px/12px var(--ui-font); color: var(--ink2); text-transform: uppercase; letter-spacing: .04em; }
.gf-rr-m b { display: block; font: 600 16px/21px var(--ui-font); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.gf-rr-m small { display: block; font: 400 14px/19px var(--ui-font); color: var(--ink2); overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.gf-rr-m small .gf-tdot { display: inline-block; vertical-align: -1px; margin-right: 5px; }
.gf-tdot { width: 10px; height: 10px; border-radius: 50%; flex: none; box-shadow: inset 0 0 0 1px rgba(0, 0, 0, .18); }
.gf-rr-s { text-align: right; }
.gf-rr-s b { display: block; font: 700 22px/24px var(--ui-display); font-variant-numeric: tabular-nums; }
.gf-rr-s small { display: block; font: 600 12px/16px var(--ui-font); color: var(--ink2); font-variant-numeric: tabular-nums; white-space: nowrap; }
.gf-month { padding: 0 var(--side); margin: 26px 0 8px; font: 600 15px/20px var(--ui-font); color: var(--ink2); }

/* the first open */
.gf-hello { margin: 22px var(--side) 0; padding: 18px; border-radius: 22px; background: var(--surface); box-shadow: var(--shadow); }
.gf-hello svg.art { display: block; width: 100%; height: 150px; border-radius: 16px; }
.gf-hello h3 { margin: 16px 0 4px; font: 700 21px/26px var(--ui-display); }
.gf-hello p { margin: 0 0 14px; font: 400 15px/21px var(--ui-font); color: var(--ink2); }
.gf-hello .ui-btn + .ui-btn { margin-top: 10px; }

/* the tab bar's middle button */
.gf-tabbar .ui-tab.plus span.pl { width: 46px; height: 46px; margin-top: -20px; border-radius: 50%; display: grid; place-items: center; background: var(--accent); color: #fff; box-shadow: 0 6px 14px -4px rgba(0, 0, 0, .3); transition: transform 180ms cubic-bezier(.2, .8, .2, 1); }
.gf-tabbar .ui-tab.plus span.pl svg.ui-i { width: 26px; height: 26px; }
.gf-tabbar .ui-tab.plus:active span.pl { transform: scale(.9); transition-duration: 60ms; }
.gf-tabbar .ui-tab.plus em { font-style: normal; color: var(--accent); font-weight: 600; }

/* the round being played */
.gf-strip { flex: none; display: flex; gap: 4px; overflow-x: auto; padding: 6px var(--side) 10px; scrollbar-width: none; border-bottom: 1px solid var(--line); background: var(--surface); }
.gf-strip::-webkit-scrollbar { display: none; }
.gf-sth { flex: 0 0 38px; height: 52px; border-radius: 12px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 3px; color: var(--ink2); }
.gf-sth small { font: 600 11px/13px var(--ui-font); }
.gf-sth b { width: 24px; height: 24px; display: grid; place-items: center; font: 700 14px/1 var(--ui-font); color: var(--ink); font-variant-numeric: tabular-nums; border-radius: 7px; background: var(--fill); }
.gf-sth b.empty { background: transparent; box-shadow: inset 0 0 0 1.5px var(--fill2); }
.gf-sth.cur { background: var(--accent-soft); color: var(--accent); }
.gf-sth.cur b.empty { box-shadow: inset 0 0 0 1.5px var(--accent); }
#play .ui-scroll { padding-bottom: calc(92px + var(--safe-bottom)); }
#pl-hole { touch-action: pan-y; }
.gf-hh { display: flex; align-items: center; gap: 16px; padding: 16px var(--side) 6px; }
.gf-hno small { display: block; font: 600 14px/18px var(--ui-font); color: var(--ink2); }
.gf-hno b { display: block; font: 800 60px/1 var(--ui-display); letter-spacing: -0.04em; font-variant-numeric: tabular-nums; }
.gf-hinfo { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 3px; }
.gf-hinfo b { font: 700 20px/25px var(--ui-display); }
.gf-hinfo span { font: 500 15px/20px var(--ui-font); color: var(--ink2); }
.gf-hinfo .gf-word { align-self: flex-start; color: #fff; font: 700 13px/16px var(--ui-font); margin-top: 3px; }
.gf-hart { width: 64px; height: 84px; flex: none; }
.gf-pls { margin-top: 10px; }
.gf-pl { padding: 12px var(--side) 14px; }
.gf-pl + .gf-pl { border-top: 1px solid var(--line); }
.gf-pl-top { display: flex; align-items: center; gap: 10px; min-height: 44px; }
.gf-av { width: 32px; height: 32px; border-radius: 50%; display: grid; place-items: center; flex: none; font: 700 14px/1 var(--ui-font); font-style: normal; background: var(--fill); color: var(--ink2); }
.gf-pl:first-child .gf-av { background: var(--accent); color: #fff; }
.gf-pl-top > b { font: 600 17px/22px var(--ui-font); min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.gf-shots { font: 600 12px/16px var(--ui-font); color: var(--ink2); background: var(--fill); padding: 2px 8px; border-radius: 10px; white-space: nowrap; flex: none; }
.gf-sp { flex: 1; }
.gf-pts { font-style: normal; font: 700 14px/18px var(--ui-font); color: var(--accent); white-space: nowrap; }
.gf-big { width: 46px; height: 46px; display: grid; place-items: center; flex: none; font: 800 24px/1 var(--ui-display); font-variant-numeric: tabular-nums; color: var(--ink); border-radius: 14px; background: var(--fill); }
.gf-big.none { color: var(--ink3); }
.gf-nums { display: grid; grid-template-columns: 32px repeat(6, minmax(0, 1fr)) 32px; gap: 5px; margin-top: 10px; align-items: center; }
.gf-nums button { height: 46px; border-radius: 13px; background: var(--fill); color: var(--ink); font: 700 19px/1 var(--ui-font); font-variant-numeric: tabular-nums; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 3px; transition: background var(--t-tick) linear, color var(--t-tick) linear, transform 120ms ease; }
.gf-nums.labels button.gf-n { height: 54px; }
.gf-nums button small { font: 600 10px/11px var(--ui-font); color: var(--ink2); letter-spacing: -0.02em; }
.gf-nums button.gf-step { background: transparent; color: var(--ink2); }
.gf-nums button.gf-step svg.ui-i { width: 20px; height: 20px; }
.gf-nums button:active { transform: scale(.93); transition-duration: 60ms; }
.gf-nums button.on { background: var(--accent); color: #fff; }
.gf-nums button.on small { color: rgba(255, 255, 255, .85); }
.gf-nums button.on.d-b { background: var(--birdie); } .gf-nums button.on.d-e { background: var(--gold); }
.gf-nums button.on.d-o { background: var(--bogey); } .gf-nums button.on.d-d { background: var(--double); }
.gf-pick { margin-top: 8px; height: 34px; padding: 0 14px; border-radius: 17px; background: var(--fill); color: var(--ink2); font: 600 14px/1 var(--ui-font); }
.gf-pick.on { background: var(--ink); color: var(--bg); }
.gf-det { margin: 8px var(--side) 0; padding: 4px 16px 12px; border-radius: 20px; background: var(--surface); box-shadow: var(--shadow); }
.gf-dr { display: flex; align-items: center; gap: 12px; padding: 10px 0; }
.gf-dr + .gf-dr { border-top: 1px solid var(--line); }
.gf-dl { width: 72px; flex: none; font: 600 15px/20px var(--ui-font); color: var(--ink2); }
.gf-mini { flex: 1; display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 6px; }
.gf-mini button, .gf-fw button { height: 42px; border-radius: 12px; background: var(--fill); color: var(--ink); font: 700 17px/1 var(--ui-font); font-variant-numeric: tabular-nums; transition: background var(--t-tick) linear, color var(--t-tick) linear; }
.gf-mini button.on, .gf-fw button.on { background: var(--ink); color: var(--bg); }
.gf-fw { flex: 1; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px; }
.gf-fw button { font: 600 14px/1 var(--ui-font); display: flex; align-items: center; justify-content: center; gap: 4px; }
.gf-fw button svg { width: 16px; height: 16px; flex: none; }
.gf-fw button.hit svg { display: none; }
.gf-fw button.on.hit { background: var(--accent); }
.gf-ex { justify-content: space-between; flex-wrap: wrap; }
.gf-tog { height: 40px; padding: 0 14px; border-radius: 20px; background: var(--fill); color: var(--ink); font: 600 15px/1 var(--ui-font); display: inline-flex; align-items: center; gap: 6px; }
.gf-tog.on { background: color-mix(in srgb, var(--gold) 26%, var(--surface)); color: #6b4e00; }
.gf-pen { display: flex; align-items: center; gap: 10px; font: 600 15px/20px var(--ui-font); color: var(--ink2); }
.gf-pen b { min-width: 18px; text-align: center; color: var(--ink); font-variant-numeric: tabular-nums; }
.gf-tags { display: flex; flex-wrap: wrap; gap: 6px; padding-top: 10px; }
.gf-tags .ui-tag svg { width: 14px; height: 14px; }
.gf-plbar { position: absolute; left: 0; right: 0; bottom: 0; z-index: 5; display: flex; gap: 10px; padding: 10px var(--side) calc(10px + var(--safe-bottom)); background: var(--surface); box-shadow: 0 -0.5px 0 var(--line); }
.gf-prev { width: 52px; height: 54px; flex: none; border-radius: 16px; background: var(--fill); color: var(--ink); display: grid; place-items: center; }
.gf-prev svg.ui-i { width: 22px; height: 22px; }
.gf-prev[disabled] { opacity: .35; }
.gf-next { flex: 1; height: 54px; border-radius: 16px; flex-direction: column; gap: 1px; }
.gf-next span { font: 700 17px/21px var(--ui-font); }
.gf-next small { font: 500 13px/16px var(--ui-font); opacity: .82; }
.gf-from-r { animation: gf-r 240ms cubic-bezier(.2, .8, .2, 1); } .gf-from-l { animation: gf-l 240ms cubic-bezier(.2, .8, .2, 1); }
@keyframes gf-r { from { transform: translateX(34px); opacity: 0; } } @keyframes gf-l { from { transform: translateX(-34px); opacity: 0; } }
.gf-word { font: 700 13px/16px var(--ui-font); padding: 3px 9px; border-radius: 10px; color: #fff; white-space: nowrap; }
.gf-word.d-e { background: var(--gold); } .gf-word.d-b { background: var(--birdie); } .gf-word.d-a { background: var(--gold); }

/* the scorecard */
.gf-card { margin: 0 var(--side); border-radius: 16px; background: var(--surface); box-shadow: var(--shadow); overflow: hidden; }
.gf-card + .gf-card { margin-top: 12px; }
.gf-cr { display: grid; align-items: center; min-height: calc(34px - var(--sq, 0px)); font: 600 14px/1 var(--ui-font); font-variant-numeric: tabular-nums; text-align: center; }
.gf-cr + .gf-cr { border-top: 1px solid var(--line); }
.gf-cr .lab { text-align: left; padding-left: 8px; font: 600 11.5px/14px var(--ui-font); color: var(--ink2); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.gf-cr.head { background: var(--deep); color: #fff; min-height: calc(30px - var(--sq, 0px)); font-size: 13px; }
.gf-cr.head .lab { color: rgba(255, 255, 255, .8); }
.gf-cr.small { font: 500 11.5px/1 var(--ui-font); color: var(--ink2); min-height: calc(28px - var(--sq, 0px)); }
.gf-cr.par { background: var(--fill); }
.gf-cr .tot { font-weight: 800; }
.gf-cr.pl .lab { color: var(--ink); }
.gf-cr.pts { font: 600 12px/1 var(--ui-font); color: var(--accent); min-height: 26px; }
.gf-c { display: grid; place-items: center; height: calc(32px - var(--sq, 0px)); padding: 0; color: inherit; font: inherit; }
.gf-c i { font-style: normal; width: 23px; height: 23px; display: grid; place-items: center; }
.gf-c i.d-b { border-radius: 50%; box-shadow: inset 0 0 0 1.6px var(--birdie); color: var(--birdie); }
.gf-c i.d-e { border-radius: 50%; box-shadow: inset 0 0 0 1.6px var(--gold), 0 0 0 2px var(--surface), 0 0 0 3.6px var(--gold); color: #8a6500; }
.gf-c i.d-o { border-radius: 3px; box-shadow: inset 0 0 0 1.5px var(--bogey); color: var(--bogey); }
.gf-c i.d-d { border-radius: 3px; background: var(--double); color: #fff; }
.gf-key { display: flex; flex-wrap: wrap; gap: 6px 14px; padding: 10px var(--side) 0; font: 500 12px/16px var(--ui-font); color: var(--ink2); }
.gf-key span { display: inline-flex; align-items: center; gap: 6px; }
.gf-key i { width: 14px; height: 14px; }
.gf-key i.d-b { border-radius: 50%; box-shadow: inset 0 0 0 1.5px var(--birdie); } .gf-key i.d-e { border-radius: 50%; background: var(--gold); }
.gf-key i.d-o { border-radius: 2px; box-shadow: inset 0 0 0 1.5px var(--bogey); } .gf-key i.d-d { border-radius: 2px; background: var(--double); }

/* a round's page */
.gf-rhero { display: flex; align-items: flex-end; gap: 18px; padding: 8px var(--side) 0; }
.gf-rhero strong { font: 800 64px/1 var(--ui-display); letter-spacing: -0.04em; font-variant-numeric: tabular-nums; }
.gf-rhero div { padding-bottom: 6px; }
.gf-rhero b { display: block; font: 700 20px/24px var(--ui-display); font-variant-numeric: tabular-nums; }
.gf-rhero span { display: block; font: 500 14px/18px var(--ui-font); color: var(--ink2); }
.gf-note { margin: 12px var(--side) 0; padding: 12px 14px; border-radius: 14px; background: var(--accent-soft); color: var(--accent); font: 500 14px/20px var(--ui-font); display: flex; gap: 10px; align-items: flex-start; }
.gf-note svg { width: 18px; height: 18px; flex: none; margin-top: 1px; }
.gf-brk { margin: 0 var(--side); }
.gf-brk-bar { display: flex; height: 14px; border-radius: 7px; overflow: hidden; gap: 2px; background: var(--fill); }
.gf-brk-bar i { display: block; height: 100%; }
.gf-brk-key { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px 12px; margin-top: 12px; }
.gf-brk-key div { display: flex; align-items: baseline; gap: 8px; min-width: 0; }
.gf-brk-key i { width: 10px; height: 10px; border-radius: 3px; flex: none; align-self: center; }
.gf-brk-key b { font: 700 17px/22px var(--ui-display); font-variant-numeric: tabular-nums; }
.gf-brk-key span { font: 500 13px/18px var(--ui-font); color: var(--ink2); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.gf-act { margin: 28px var(--side) 0; display: flex; flex-direction: column; gap: 10px; }

/* stats */
.gf-hero2 { padding: 0 var(--side); }
.gf-hero2 small { display: block; font: 600 15px/20px var(--ui-font); color: var(--ink2); }
.gf-hero2 b { display: block; font: 800 64px/1.05 var(--ui-display); letter-spacing: -0.04em; font-variant-numeric: tabular-nums; }
.gf-hero2 span { display: block; font: 500 15px/20px var(--ui-font); color: var(--ink2); margin-top: 2px; }
.gf-chart { margin: 12px var(--side) 0; color: var(--accent); }
.gf-fwd { margin: 0 var(--side); display: grid; grid-template-columns: 1fr 1.2fr 1fr; align-items: end; gap: 8px; }
.gf-fwd div { text-align: center; }
.gf-fwd b { display: block; font: 800 30px/1 var(--ui-display); letter-spacing: -0.02em; font-variant-numeric: tabular-nums; }
.gf-fwd span { display: block; font: 500 13px/17px var(--ui-font); color: var(--ink2); margin-top: 4px; }
.gf-fwd .mid b { color: var(--accent); font-size: 40px; }
.gf-fwart { display: block; width: calc(100% - 2 * var(--side)); height: 70px; margin: 10px var(--side) 0; }
.gf-rings { margin: 0 var(--side); display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; text-align: center; }
.gf-rings .ui-ring { margin: 0 auto; }
.gf-rings .ui-ring > div { position: absolute; inset: 0; display: grid; place-items: center; font: 700 19px/1 var(--ui-display); font-variant-numeric: tabular-nums; }
.gf-rings span { display: block; font: 500 13px/17px var(--ui-font); color: var(--ink2); margin-top: 8px; }
.gf-medals { margin: 0 var(--side); display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px 8px; }
.gf-medal { text-align: center; }
.gf-medal svg { width: 62px; height: 70px; display: block; margin: 0 auto; }
.gf-medal b { display: block; font: 600 13px/17px var(--ui-font); margin-top: 6px; }
.gf-medal small { display: block; font: 500 12px/16px var(--ui-font); color: var(--ink3); }
.gf-medal.off svg { opacity: .32; filter: grayscale(1); }
.gf-medal.off b { color: var(--ink3); }

/* courses */
.gf-titlerow { display: flex; align-items: flex-end; justify-content: space-between; gap: 12px; padding: 0 var(--side); }
.gf-titlerow .ui-roundbtn { margin-bottom: 4px; }
.gf-crs { margin: 0 var(--side); display: grid; grid-template-columns: minmax(0, 1fr); gap: 12px; }
.gf-cc { display: block; width: 100%; text-align: left; color: var(--ink); border-radius: 20px; background: var(--surface); box-shadow: var(--shadow); overflow: hidden; }
.gf-cc:active { transform: scale(.99); }
.gf-cc-art { display: block; width: 100%; height: 92px; }
.gf-cc-b { padding: 12px 16px 14px; }
.gf-cc-b b { display: block; font: 700 18px/23px var(--ui-display); }
.gf-cc-b small { display: flex; align-items: center; gap: 6px; font: 400 14px/19px var(--ui-font); color: var(--ink2); margin-top: 2px; flex-wrap: wrap; }
.gf-holes { margin: 0 var(--side); border-radius: 18px; background: var(--surface); box-shadow: var(--shadow); overflow: hidden; }
.gf-hr { display: grid; grid-template-columns: 34px 44px 52px 60px minmax(0, 1fr); align-items: center; gap: 6px; min-height: 44px; padding: 0 14px; font: 500 15px/20px var(--ui-font); font-variant-numeric: tabular-nums; }
.gf-hr + .gf-hr { border-top: 1px solid var(--line); }
.gf-hr.head { min-height: 34px; font: 600 12px/16px var(--ui-font); color: var(--ink2); background: var(--fill); }
.gf-hr .no { font-weight: 700; }
.gf-hr .avg { display: flex; align-items: center; gap: 8px; min-width: 0; }
.gf-hr .avg i { flex: 1; height: 6px; border-radius: 3px; background: var(--fill); position: relative; overflow: hidden; }
.gf-hr .avg i em { position: absolute; left: 0; top: 0; bottom: 0; border-radius: 3px; }
.gf-hr .avg span { width: 38px; text-align: right; font-weight: 600; flex: none; }

/* the course editor */
.gf-er { display: grid; grid-template-columns: 30px 116px minmax(0, 1fr) minmax(0, 1fr); align-items: center; gap: 8px; padding: 6px 14px; min-height: 52px; }
.gf-er + .gf-er { border-top: 1px solid var(--line); }
.gf-er.head { min-height: 32px; font: 600 12px/16px var(--ui-font); color: var(--ink2); background: var(--fill); }
.gf-er .no { font: 700 16px/1 var(--ui-font); text-align: center; font-variant-numeric: tabular-nums; }
.gf-er .ui-seg button { height: 30px; font-size: 15px; }
.gf-er input { width: 100%; height: 38px; border: 0; outline: 0; border-radius: 10px; background: var(--fill); color: var(--ink); text-align: center; font: 500 16px/1 var(--ui-font); font-variant-numeric: tabular-nums; }
.gf-er input:focus { box-shadow: 0 0 0 2px var(--accent); }
.gf-er input::placeholder { color: var(--ink3); }
.gf-ptot { font: 600 15px/20px var(--ui-font); color: var(--ink2); }
.gf-field { margin: 0 var(--side); }
.gf-field + .gf-field { margin-top: 10px; }
.gf-field label { display: block; font: 600 13px/18px var(--ui-font); color: var(--ink2); margin: 0 0 6px 4px; }

/* sheets */
.gf-opt { display: flex; align-items: center; gap: 12px; width: 100%; min-height: 56px; padding: 8px 14px; text-align: left; color: var(--ink); border-radius: 14px; background: var(--fill); }
.gf-opt + .gf-opt { margin-top: 8px; }
.gf-opt b { display: block; font: 600 16px/21px var(--ui-font); }
.gf-opt small { display: block; font: 400 13px/18px var(--ui-font); color: var(--ink2); }
.gf-opt > span { flex: 1; min-width: 0; }
.gf-opt .rad { width: 22px; height: 22px; flex: none; border-radius: 50%; box-shadow: inset 0 0 0 2px var(--fill2); display: grid; place-items: center; }
.gf-opt.on { background: var(--accent-soft); }
.gf-opt.on .rad { box-shadow: inset 0 0 0 7px var(--accent); }
.gf-opt svg.ui-i { color: var(--accent); width: 22px; height: 22px; flex: none; }
.gf-lab { font: 600 13px/18px var(--ui-font); color: var(--ink2); margin: 20px 0 8px; }
.gf-prow { display: grid; grid-template-columns: 32px minmax(0, 1fr) 76px 32px; align-items: center; gap: 10px; padding: 6px 0; }
.gf-prow input { height: 42px; border: 0; outline: 0; border-radius: 12px; background: var(--fill); color: var(--ink); padding: 0 12px; font: 500 16px/1 var(--ui-font); width: 100%; min-width: 0; }
.gf-prow input.hc { text-align: center; padding: 0 6px; }
.gf-prow input:focus { box-shadow: 0 0 0 2px var(--accent); }
.gf-prow .x { width: 32px; height: 32px; display: grid; place-items: center; color: var(--ink3); border-radius: 10px; }
.gf-prow .x svg { width: 18px; height: 18px; }
.gf-prow .me { font: 600 16px/1 var(--ui-font); padding-left: 4px; }
.gf-hcap { font: 600 12px/16px var(--ui-font); color: var(--ink3); text-align: center; }
.gf-tchip .ui-chip { gap: 8px; }
.gf-sbtn { padding: 24px 0 6px; }
.gf-meas { text-align: center; padding: 6px var(--side) 4px; }
.gf-meas strong { display: block; font: 800 88px/1 var(--ui-display); letter-spacing: -0.045em; font-variant-numeric: tabular-nums; }
.gf-meas span { display: block; font: 600 17px/22px var(--ui-font); color: var(--ink2); margin-top: 4px; }
.gf-meas p { margin: 14px auto 18px; max-width: 290px; font: 400 15px/21px var(--ui-font); color: var(--ink2); }
.gf-gps { display: inline-flex; align-items: center; gap: 6px; font: 600 13px/18px var(--ui-font); color: var(--ink2); margin-top: 10px; }
.gf-gps i { width: 8px; height: 8px; border-radius: 50%; background: var(--warn); }
.gf-gps i.ok { background: var(--good); }
.gf-sum-art { display: block; width: 120px; height: 120px; margin: 4px auto 0; }
.gf-sum { text-align: center; padding: 0 var(--side); }
.gf-sum h1 { margin: 10px 0 2px; }
.gf-sum p { margin: 0; font: 500 15px/20px var(--ui-font); color: var(--ink2); }
.gf-bests { margin: 0 var(--side); display: grid; gap: 8px; }
.gf-best { display: flex; align-items: center; gap: 12px; padding: 12px 14px; border-radius: 16px; background: color-mix(in srgb, var(--gold) 14%, var(--surface)); }
.gf-best svg { width: 28px; height: 28px; flex: none; }
.gf-best b { display: block; font: 600 16px/21px var(--ui-font); }
.gf-best small { display: block; font: 400 13px/18px var(--ui-font); color: var(--ink2); }
.gf-dlist { margin: 0 var(--side); border-radius: 18px; background: var(--surface); box-shadow: var(--shadow); overflow: hidden; }
.gf-dr2 { display: grid; grid-template-columns: minmax(0, 1fr) auto auto; align-items: center; gap: 12px; padding: 11px 14px; font: 500 15px/20px var(--ui-font); }
.gf-dr2 + .gf-dr2 { border-top: 1px solid var(--line); }
.gf-dr2 small { display: block; font: 400 13px/17px var(--ui-font); color: var(--ink2); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.gf-dr2 b { font: 700 17px/22px var(--ui-display); font-variant-numeric: tabular-nums; }
.gf-dr2.on b { color: var(--accent); }
.gf-dr2 .ui-tag { height: 24px; padding: 0 9px; font-size: 12px; }
.gf-dbars { margin: 0 var(--side); height: 120px; display: flex; align-items: flex-end; gap: 4px; }
.gf-dbars i { flex: 1; min-width: 0; border-radius: 4px 4px 2px 2px; background: var(--fill2); }
.gf-dbars i.on { background: var(--accent); }
.gf-explain { margin: 14px var(--side) 0; font: 400 14px/20px var(--ui-font); color: var(--ink2); }
/* games */
.gf-res, .gf-game { margin: 12px var(--side) 0; padding: 12px 14px; border-radius: 16px; background: var(--surface); box-shadow: var(--shadow); display: flex; align-items: center; gap: 12px; }
.gf-res svg, .gf-game svg { width: 40px; height: 40px; flex: none; }
.gf-res b, .gf-game b { display: block; font: 700 16px/21px var(--ui-font); }
.gf-res small, .gf-game small { display: block; font: 500 13px/18px var(--ui-font); color: var(--ink2); margin-top: 1px; }
.gf-game.up { box-shadow: var(--shadow), inset 4px 0 0 var(--accent); }
.gf-game.down { box-shadow: var(--shadow), inset 4px 0 0 var(--bogey); }
.gf-mres { font: 800 11px/1 var(--ui-font); }
.gf-mres.w { color: var(--accent); } .gf-mres.l { color: var(--double); } .gf-mres.h { color: var(--ink3); }
html[data-dark] .gf-mres.l { color: color-mix(in oklab, var(--double) 50%, #fff); }
.gf-skin { font: 800 11px/1 var(--ui-font); color: var(--ink3); }
.gf-skin.on { color: var(--bogey); } .gf-skin.me { color: var(--accent); }
.gf-skin sup { font-size: 10px; margin-left: 1px; }
.gf-fmtsay { margin: 8px 0 0; font: 400 13px/18px var(--ui-font); color: var(--ink2); }
/* approaches and first putts */
.gf-ap { flex: 1; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); grid-template-areas: ". long ." "left hit right" ". short ."; gap: 5px; }
.gf-ap button { height: 32px; border-radius: 10px; background: var(--fill); color: var(--ink); font: 600 13px/1 var(--ui-font); transition: background var(--t-tick) linear, color var(--t-tick) linear; }
.gf-ap .long { grid-area: long; } .gf-ap .left { grid-area: left; } .gf-ap .hit { grid-area: hit; border-radius: 16px; } .gf-ap .right { grid-area: right; } .gf-ap .short { grid-area: short; }
.gf-ap button.on { background: var(--ink); color: var(--bg); }
.gf-ap button.hit.on { background: var(--accent); color: #fff; }
.gf-fpm button { font: 600 13px/1.1 var(--ui-font); padding: 0 2px; }
.gf-drw { flex-wrap: wrap; row-gap: 8px; } .gf-drw .gf-dl { width: 100%; }
.gf-tgt { position: relative; margin: 0 var(--side); }
.gf-tgt svg { display: block; width: 100%; height: auto; }
.gf-tgt b { position: absolute; transform: translate(-50%, -50%); text-align: center; font: 800 18px/1.1 var(--ui-display); font-variant-numeric: tabular-nums; }
.gf-tgt b small { display: block; font: 600 11px/14px var(--ui-font); color: var(--ink2); }
.gf-tgt .t-long { left: 50%; top: 15%; } .gf-tgt .t-short { left: 50%; top: 85%; } .gf-tgt .t-left { left: 10%; top: 50%; } .gf-tgt .t-right { left: 90%; top: 50%; }
.gf-tgt .t-hit { left: 50%; top: 66%; color: #0f4d2f; font-size: 22px; }
.gf-tgt .t-hit small { color: #2d6a48; }
.gf-fpr { display: grid; grid-template-columns: 96px minmax(0, 1fr) auto; gap: 12px; align-items: center; padding: 11px 14px; font: 500 15px/20px var(--ui-font); }
.gf-fpr + .gf-fpr { border-top: 1px solid var(--line); }
.gf-fpr small { display: block; font: 400 12px/16px var(--ui-font); color: var(--ink2); }
.gf-fpr .bar { height: 8px; border-radius: 4px; background: var(--fill); overflow: hidden; }
.gf-fpr .bar i { display: block; height: 100%; border-radius: 4px; background: var(--accent); }
.gf-fpr b { text-align: right; font: 700 16px/20px var(--ui-display); font-variant-numeric: tabular-nums; }
.gf-fpr b small { font: 500 11px/14px var(--ui-font); }
/* against golfers off a handicap */
.gf-vs { display: grid; grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr) auto; gap: 12px; align-items: center; padding: 11px 14px; font: 500 14.5px/19px var(--ui-font); }
.gf-vs + .gf-vs { border-top: 1px solid var(--line); }
.gf-vs .bars { display: grid; gap: 4px; }
.gf-vs .bars i { display: block; height: 7px; border-radius: 4px; }
.gf-vs i.me { background: var(--accent); } .gf-vs i.them { background: var(--fill2); }
.gf-vs b.bad { color: var(--warn); } .gf-vs b.good { color: var(--accent); }
.gf-vs b { text-align: right; font: 700 16px/20px var(--ui-display); font-variant-numeric: tabular-nums; min-width: 46px; }
.gf-vs b small { display: block; font: 600 12px/16px var(--ui-font); color: var(--ink3); }
.gf-vskey { display: flex; gap: 16px; justify-content: center; margin: 10px var(--side) 0; font: 600 12px/16px var(--ui-font); color: var(--ink2); }
.gf-vskey i { display: inline-block; width: 12px; height: 7px; border-radius: 4px; margin-right: 6px; vertical-align: 1px; }
.gf-vskey i.me { background: var(--accent); } .gf-vskey i.them { background: var(--fill2); } .gf-vskey i.lng { background: var(--gold); width: 3px; }
/* practice */
.gf-drill b svg, .gf-dr2 b svg { width: 16px; height: 16px; color: var(--ink3); vertical-align: -3px; }
.gf-dhow { margin: 4px 0 0; font: 500 17px/24px var(--ui-font); }
.gf-dscore { display: flex; align-items: center; justify-content: center; gap: 26px; margin: 22px 0 18px; }
.gf-dscore button { width: 54px; height: 54px; border-radius: 50%; background: var(--fill); display: grid; place-items: center; color: var(--ink); }
.gf-dscore button svg { width: 22px; height: 22px; }
.gf-dscore span { text-align: center; min-width: 90px; }
.gf-dscore b { display: block; font: 800 56px/1 var(--ui-display); letter-spacing: -0.03em; font-variant-numeric: tabular-nums; }
.gf-dscore small { display: block; font: 600 14px/18px var(--ui-font); color: var(--ink2); margin-top: 4px; }
.gf-dhist { display: flex; align-items: flex-end; gap: 6px; height: 90px; padding: 0 2px; }
.gf-dhist span { flex: 1; height: 100%; display: flex; flex-direction: column; justify-content: flex-end; align-items: center; gap: 4px; }
.gf-dhist i { display: block; width: 100%; max-width: 28px; border-radius: 6px 6px 3px 3px; background: var(--accent); }
.gf-dhist small { font: 600 11px/14px var(--ui-font); color: var(--ink2); }
.gf-more { margin: 14px var(--side) 0; text-align: center; }
/* clubs */
.gf-clubs { margin: 0 var(--side); display: grid; gap: 7px; }
.gf-club { display: grid; grid-template-columns: 40px minmax(0, 1fr); gap: 10px; align-items: center; width: 100%; color: var(--ink); text-align: left; }
.gf-club .tag { height: 30px; border-radius: 9px; background: var(--deep); color: #fff; display: grid; place-items: center; font: 800 13px/1 var(--ui-font); }
.gf-club .bar { position: relative; height: 30px; border-radius: 9px; background: var(--fill); }
.gf-club .bar i { position: absolute; left: 0; top: 0; bottom: 0; border-radius: 9px; background: color-mix(in srgb, var(--accent) 82%, #fff); display: flex; align-items: center; justify-content: flex-end; padding: 0 10px; }
.gf-club .bar em { font-style: normal; font: 700 13px/1 var(--ui-font); color: #fff; white-space: nowrap; font-variant-numeric: tabular-nums; }
.gf-club .bar s { position: absolute; top: 4px; bottom: 4px; width: 3px; margin-left: -1.5px; border-radius: 2px; background: var(--gold); }
.gf-which { margin: 0 var(--side); padding: 14px; border-radius: 20px; background: var(--deep); color: #fff; display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 12px; align-items: center; }
.gf-which label span { display: block; font: 600 13px/17px var(--ui-font); opacity: .8; }
.gf-which input { width: 100%; height: 50px; margin-top: 6px; border-radius: 12px; border: 0; padding: 0 44px 0 12px; font: 800 28px/1 var(--ui-display); background: rgba(255, 255, 255, .14); color: #fff; outline: none; font-variant-numeric: tabular-nums; }
.gf-which input::placeholder { color: rgba(255, 255, 255, .45); }
.gf-which label { position: relative; }
.gf-which label em { position: absolute; right: 12px; bottom: 15px; font-style: normal; font: 700 15px/1 var(--ui-font); opacity: .7; }
.gf-which .out small { display: block; font: 600 13px/17px var(--ui-font); opacity: .8; }
.gf-which .out b { display: block; font: 800 22px/26px var(--ui-display); margin-top: 4px; }
.gf-which .out span { display: block; font: 500 13px/17px var(--ui-font); opacity: .8; }
.gf-x { width: 34px; height: 34px; border-radius: 17px; display: grid; place-items: center; color: var(--ink3); }
.gf-x svg { width: 16px; height: 16px; }
.gf-mclubs { margin: 0 calc(-1 * var(--side)) 12px; }
/* the handicap */
.gf-target { margin: 0 var(--side); padding: 16px; border-radius: 20px; background: color-mix(in srgb, var(--gold) 16%, var(--surface)); display: flex; gap: 12px; align-items: flex-start; }
.gf-target svg { width: 26px; height: 26px; color: color-mix(in oklab, var(--gold) 55%, var(--ink)); flex: none; margin-top: 2px; }
.gf-target small { display: block; font: 600 13px/17px var(--ui-font); color: color-mix(in oklab, var(--gold) 55%, var(--ink)); }
.ui-figures.f4 .ui-figure + .ui-figure { padding-left: 10px; margin-left: 10px; }
.ui-figures.f4 .ui-figure b { font-size: 21px; line-height: 26px; }
.ui-figures.f4 .ui-figure span { font-size: 12px; white-space: nowrap; }
.gf-target b { display: block; font: 800 30px/1.1 var(--ui-display); letter-spacing: -0.02em; margin-top: 2px; }
.gf-target em { display: block; font-style: normal; font: 500 14px/20px var(--ui-font); color: var(--ink2); margin-top: 4px; }
.gf-hcard { margin: 0 var(--side); display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 6px; }
.gf-hcard button { padding: 8px 0 7px; border-radius: 12px; background: var(--surface); box-shadow: var(--shadow); color: var(--ink); text-align: center; }
.gf-hcard b { display: block; font: 700 16px/20px var(--ui-display); font-variant-numeric: tabular-nums; }
.gf-hcard small { display: block; font: 500 11px/14px var(--ui-font); color: var(--ink3); font-variant-numeric: tabular-nums; }
.gf-hcard button.on { box-shadow: inset 0 0 0 2px var(--accent); }
.gf-hcard button.on small { color: var(--accent); }
.gf-mbars { margin: 0 var(--side); }
@media (prefers-reduced-motion: reduce) { .gf-from-r, .gf-from-l { animation: none; } }
</style>
</head>
<body>
<div class="ui-app" id="app">
  <!-- home -->
  <section class="ui-screen has-tabbar" id="home">
    <div class="ui-scroll"><div class="gf-in">
      <div class="gf-band" id="band">
        <svg class="gf-band-art" viewBox="0 0 196 150" aria-hidden="true"><path d="M-10 132C40 110 70 118 112 98s70-34 110-26v90H-10z" fill="#fff" fill-opacity=".07"/><path d="M20 150c34-30 70-30 104-46s54-24 86-22v68z" fill="#fff" fill-opacity=".08"/><ellipse cx="128" cy="92" rx="42" ry="15" fill="#fff" fill-opacity=".14"/><ellipse cx="136" cy="93" rx="4.5" ry="2" fill="#0d3321" fill-opacity=".5"/><path d="M136 93V30" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/><path d="M137 31l30 9-30 10z" fill="#e0a400"/></svg>
        <div class="gf-band-top"><span id="b-date"></span><button class="gf-gl" type="button" data-settings aria-label="Settings"></button></div>
        <button class="gf-idx" type="button" id="b-idx"></button>
        <button class="gf-play" type="button" id="b-play"></button>
      </div>
      <div id="h-body"></div>
    </div></div>
    <nav class="ui-tabbar gf-tabbar">
      <button class="ui-tab on" type="button" data-tab="home"><span data-ti="home"></span>Home</button>
      <button class="ui-tab" type="button" data-tab="st"><span data-ti="chart"></span>Stats</button>
      <button class="ui-tab plus" type="button" data-play aria-label="Play a round"><span class="pl" data-gi="flag"></span><em>Play</em></button>
      <button class="ui-tab" type="button" data-tab="rds"><span data-ti="list"></span>Rounds</button>
      <button class="ui-tab" type="button" data-tab="crs"><span data-gi="course"></span>Courses</button>
    </nav>
  </section>

  <!-- stats -->
  <section class="ui-screen has-tabbar" id="st" hidden>
    <div class="ui-scroll"><div class="gf-in">
      <div class="ui-head"><h1 class="ui-largetitle">Stats</h1></div>
      <div class="ui-pad" style="margin-top:12px"><div class="ui-seg" id="st-per"><button type="button" data-v="5">Last 5</button><button type="button" data-v="10">Last 10</button><button type="button" data-v="20">Last 20</button><button type="button" data-v="0">All</button></div></div>
      <div id="st-body"></div>
    </div></div>
    <nav class="ui-tabbar gf-tabbar">
      <button class="ui-tab" type="button" data-tab="home"><span data-ti="home"></span>Home</button>
      <button class="ui-tab on" type="button" data-tab="st"><span data-ti="chart"></span>Stats</button>
      <button class="ui-tab plus" type="button" data-play aria-label="Play a round"><span class="pl" data-gi="flag"></span><em>Play</em></button>
      <button class="ui-tab" type="button" data-tab="rds"><span data-ti="list"></span>Rounds</button>
      <button class="ui-tab" type="button" data-tab="crs"><span data-gi="course"></span>Courses</button>
    </nav>
  </section>

  <!-- rounds -->
  <section class="ui-screen has-tabbar" id="rds" hidden>
    <div class="ui-scroll"><div class="gf-in">
      <div class="ui-head"><h1 class="ui-largetitle">Rounds</h1><p class="ui-subhead" id="rds-s"></p></div>
      <div id="rds-list"></div>
    </div></div>
    <nav class="ui-tabbar gf-tabbar">
      <button class="ui-tab" type="button" data-tab="home"><span data-ti="home"></span>Home</button>
      <button class="ui-tab" type="button" data-tab="st"><span data-ti="chart"></span>Stats</button>
      <button class="ui-tab plus" type="button" data-play aria-label="Play a round"><span class="pl" data-gi="flag"></span><em>Play</em></button>
      <button class="ui-tab on" type="button" data-tab="rds"><span data-ti="list"></span>Rounds</button>
      <button class="ui-tab" type="button" data-tab="crs"><span data-gi="course"></span>Courses</button>
    </nav>
  </section>

  <!-- courses -->
  <section class="ui-screen has-tabbar" id="crs" hidden>
    <div class="ui-scroll"><div class="gf-in">
      <div class="gf-titlerow" style="padding-top:2px"><h1 class="ui-largetitle">Courses</h1><button class="ui-roundbtn" type="button" id="crs-add" aria-label="Add a course"></button></div>
      <div id="crs-list" style="margin-top:14px"></div>
    </div></div>
    <nav class="ui-tabbar gf-tabbar">
      <button class="ui-tab" type="button" data-tab="home"><span data-ti="home"></span>Home</button>
      <button class="ui-tab" type="button" data-tab="st"><span data-ti="chart"></span>Stats</button>
      <button class="ui-tab plus" type="button" data-play aria-label="Play a round"><span class="pl" data-gi="flag"></span><em>Play</em></button>
      <button class="ui-tab" type="button" data-tab="rds"><span data-ti="list"></span>Rounds</button>
      <button class="ui-tab on" type="button" data-tab="crs"><span data-gi="course"></span>Courses</button>
    </nav>
  </section>

  <!-- settings -->
  <section class="ui-screen" id="set" data-sub="Your rounds, kept on this phone" hidden>
    <header class="ui-nav"><div class="ui-nav-l"><button class="ui-navbtn back" type="button" data-back></button></div><div class="ui-nav-title">Settings</div><div class="ui-nav-r"></div></header>
    <div class="ui-scroll"><div class="gf-in">
      <div class="ui-head"><h1 class="ui-largetitle">Settings</h1></div>
      <div class="ui-section"><div class="ui-section-head"><h3 class="ui-headline">You</h3></div><div class="ui-list">
        <label class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Your name</span></span><input enterkeyhint="done" id="st-name" type="text" maxlength="24" placeholder="You" style="text-align:right;max-width:52%"></label>
        <label class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Your handicap index</span><span class="ui-row-sub" id="st-idx-s">Leave it empty to use the one worked out from your rounds</span></span><input enterkeyhint="done" id="st-idx" type="text" inputmode="decimal" maxlength="5" placeholder="None" style="text-align:right;max-width:30%"></label>
      </div></div>
      <div class="ui-section" data-f="detail"><div class="ui-section-head"><h3 class="ui-headline">On each hole</h3></div><div class="ui-list">
        <div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Putts</span></span><button class="ui-switch" type="button" role="switch" data-trk="putts" aria-label="Putts"></button></div>
        <div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Tee shots</span><span class="ui-row-sub">Fairway hit, or missed left or right</span></span><button class="ui-switch" type="button" role="switch" data-trk="fw" aria-label="Tee shots"></button></div>
        <div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Approach shots</span><span class="ui-row-sub">On the green, or short, long, left or right</span></span><button class="ui-switch" type="button" role="switch" data-trk="ap" aria-label="Approach shots"></button></div>
        <div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">First putt length</span><span class="ui-row-sub">For putts holed by length</span></span><button class="ui-switch" type="button" role="switch" data-trk="fp" aria-label="First putt length"></button></div>
        <div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Bunkers</span></span><button class="ui-switch" type="button" role="switch" data-trk="sand" aria-label="Bunkers"></button></div>
        <div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Penalties</span></span><button class="ui-switch" type="button" role="switch" data-trk="pen" aria-label="Penalties"></button></div>
      </div></div>
      <div class="ui-section" data-f="stab"><div class="ui-section-head"><h3 class="ui-headline">Scoring</h3></div><div class="ui-pad"><div class="ui-seg" id="st-fmt"><button type="button" data-v="stroke">Stroke play</button><button type="button" data-v="stab">Stableford</button></div></div></div>
      <div class="ui-section"><div class="ui-section-head"><h3 class="ui-headline">Distances</h3></div><div class="ui-pad"><div class="ui-seg" id="st-units"><button type="button" data-v="yd">Yards</button><button type="button" data-v="m">Metres</button></div></div></div>
      <div class="ui-section"><div class="ui-list">
        <button class="ui-row" type="button" id="st-clubs"><span class="ui-row-main"><span class="ui-row-title">Your clubs</span><span class="ui-row-sub">How far you hit each one</span></span></button>
        <button class="ui-row" type="button" id="st-copy"><span class="ui-row-main"><span class="ui-row-title">Copy my rounds</span><span class="ui-row-sub">As a spreadsheet, every hole</span></span></button>
        <button class="ui-row danger" type="button" id="st-wipe" data-confirm="Every round, course and shot you measured. You can undo it straight after."><span class="ui-row-main"><span class="ui-row-title">Delete everything</span></span></button>
      </div></div>
      <p class="gf-explain" data-f="hcp" style="margin-bottom:28px">The index here is an estimate, worked out the World Handicap System’s way from your full 18-hole rounds. Your official index comes from your club.</p>
    </div></div>
  </section>

  <!-- the round being played -->
  <section class="ui-screen" id="play" hidden>
    <header class="ui-nav show-title"><div class="ui-nav-l"><button class="ui-navbtn back" type="button" id="pl-back"></button></div><div class="ui-nav-title" id="pl-title"></div><div class="ui-nav-r"><button class="ui-navbtn" type="button" id="pl-meas" data-f="gps" aria-label="Measure a shot"></button><button class="ui-navbtn" type="button" id="pl-card" aria-label="Scorecard"></button></div></header>
    <div class="gf-strip" id="pl-strip"></div>
    <div class="ui-scroll" id="pl-scroll"><div class="gf-in" id="pl-hole"></div></div>
    <div class="gf-plbar"><button class="gf-prev" type="button" id="pl-prev" aria-label="Previous hole"></button><button class="ui-btn gf-next" type="button" id="pl-next"></button></div>
  </section>

  <!-- a round -->
  <section class="ui-screen" id="rd" hidden>
    <header class="ui-nav"><div class="ui-nav-l"><button class="ui-navbtn back" type="button" data-back></button></div><div class="ui-nav-title" id="rd-t"></div><div class="ui-nav-r"><button class="ui-navbtn" type="button" id="rd-edit">Edit</button></div></header>
    <div class="ui-scroll"><div class="gf-in" id="rd-body"></div></div>
  </section>

  <!-- a course -->
  <section class="ui-screen" id="cs" hidden>
    <header class="ui-nav"><div class="ui-nav-l"><button class="ui-navbtn back" type="button" data-back></button></div><div class="ui-nav-title" id="cs-t"></div><div class="ui-nav-r"><button class="ui-navbtn" type="button" id="cs-edit">Edit</button></div></header>
    <div class="ui-scroll"><div class="gf-in" id="cs-body"></div></div>
  </section>

  <!-- the course editor -->
  <section class="ui-screen" id="ce" hidden>
    <header class="ui-nav show-title"><div class="ui-nav-l"><button class="ui-navbtn" type="button" id="ce-cancel">Cancel</button></div><div class="ui-nav-title" id="ce-t">New course</div><div class="ui-nav-r"><button class="ui-navbtn strong" type="button" id="ce-save">Save</button></div></header>
    <div class="ui-scroll"><div class="gf-in" id="ce-body"></div></div>
  </section>

  <!-- the handicap index -->
  <section class="ui-screen" id="hcp" hidden>
    <header class="ui-nav"><div class="ui-nav-l"><button class="ui-navbtn back" type="button" data-back></button></div><div class="ui-nav-title">Handicap index</div><div class="ui-nav-r"></div></header>
    <div class="ui-scroll"><div class="gf-in" id="hcp-body"></div></div>
  </section>

  <!-- your clubs -->
  <section class="ui-screen" id="bag" hidden>
    <header class="ui-nav"><div class="ui-nav-l"><button class="ui-navbtn back" type="button" data-back></button></div><div class="ui-nav-title">Your clubs</div><div class="ui-nav-r"></div></header>
    <div class="ui-scroll"><div class="gf-in" id="bag-body"></div></div>
  </section>

  <!-- a round finished -->
  <section class="ui-screen" id="sum" hidden>
    <div class="ui-scroll"><div class="gf-in" id="sum-body"></div></div>
  </section>
</div>

<!-- start a round -->
<div class="ui-sheet full" id="sh-start" hidden role="dialog" aria-label="Start a round">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" data-close="sh-start">Cancel</button><h2>New round</h2><button class="ui-navbtn strong" type="button" id="go-start2">Start</button></div>
  <div class="ui-sheet-body"><div class="ui-pad" id="start-body"></div></div>
</div>

<!-- tees -->
<div class="ui-sheet" id="sh-tee" hidden role="dialog" aria-label="Tees">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" data-close="sh-tee">Cancel</button><h2 id="tee-t">Tees</h2><button class="ui-navbtn strong" type="button" id="tee-save">Save</button></div>
  <div class="ui-sheet-body"><div class="ui-pad" id="tee-body"></div></div>
</div>

<!-- measure a shot -->
<div class="ui-sheet" id="sh-meas" hidden role="dialog" aria-label="Measure a shot">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><span></span><h2>Measure a shot</h2><button class="ui-navbtn" type="button" data-close="sh-meas">Done</button></div>
  <div class="ui-sheet-body"><div id="meas-body"></div></div>
</div>

<!-- holes with no score -->
<div class="ui-sheet" id="sh-fin" hidden role="dialog" aria-label="Finish the round">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><span></span><h2>Finish the round?</h2><span></span></div>
  <div class="ui-sheet-body"><div class="ui-pad">
    <p class="ui-subhead" id="fin-t" style="margin:4px 0 18px;text-align:center"></p>
    <button class="ui-btn block" type="button" id="fin-go">Finish anyway</button>
    <button class="ui-btn gray block" type="button" id="fin-back" style="margin-top:10px">Go to the first one</button>
  </div></div>
</div>

<!-- a club -->
<div class="ui-sheet" id="sh-club" hidden role="dialog" aria-label="A club">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" data-close="sh-club">Cancel</button><h2 id="cl-t">Club</h2><span></span></div>
  <div class="ui-sheet-body"><div class="ui-pad" id="cl-body"></div></div>
</div>

<!-- a drill -->
<div class="ui-sheet" id="sh-drill" hidden role="dialog" aria-label="A drill">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><span></span><h2 id="dr-t">Drill</h2><button class="ui-navbtn" type="button" data-close="sh-drill">Done</button></div>
  <div class="ui-sheet-body"><div class="ui-pad" id="dr-body"></div></div>
</div>

<!-- every drill -->
<div class="ui-sheet" id="sh-drills" hidden role="dialog" aria-label="Drills">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><span></span><h2>Drills</h2><button class="ui-navbtn" type="button" data-close="sh-drills">Done</button></div>
  <div class="ui-sheet-body"><div class="ui-pad" id="dl-body"></div></div>
</div>

<!-- copying -->
<div class="ui-sheet full" id="sh-text" hidden role="dialog" aria-label="Copy my rounds">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" data-close="sh-text">Close</button><h2>Your rounds</h2><button class="ui-navbtn strong" type="button" id="tx-copy">Copy</button></div>
  <div class="ui-sheet-body"><div class="ui-pad"><textarea class="ui-input" id="tx-text" rows="12" readonly style="min-height:320px;height:auto;padding:12px;font:400 13px/18px ui-monospace,Menlo,monospace"></textarea></div></div>
</div>

<script>
(async function () {
  'use strict';
  var root = document.documentElement, $ = function (s) { return document.querySelector(s); }, $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  var esc = UI.esc, icon = UI.icon, ymd = UI.ymd, KEY = 'golf:v1';
  var DEMO = root.getAttribute('data-demo') === '1';
  var uid = function () { return Math.random().toString(36).slice(2, 10); };
  var today = function () { return ymd(new Date()); };
  var host = window.host || null, canGps = !!(host && host.location && typeof host.location.start === 'function');

  /* ---------- this app's own drawings ---------- */
  var GI = {
    flag: '<path d="M7 21V3.6"/><path d="M7.4 4.2l10.6 3.6-10.6 3.8" fill="currentColor" fill-opacity=".22"/><path d="M4 21h7"/>',
    course: '<path d="M4 19c3.5-1 5-4 8-4s5 2.6 8 1.6"/><path d="M14 15V5"/><path d="M14.3 5.4l5 1.9-5 2"/><ellipse cx="14" cy="15.6" rx="4.4" ry="1.3"/>',
    card: '<rect x="3.5" y="5" width="17" height="14" rx="2.5"/><path d="M3.5 10h17M9 10v9M14.5 10v9"/>',
    measure: '<circle cx="6" cy="18" r="2.2"/><path d="M7.8 16.3l7.6-7" stroke-dasharray="2 2.6"/><path d="M17 4.5V10"/><path d="M17.3 4.8l4 1.6-4 1.6"/>',
    sand: '<path d="M3 17c2.5-2.2 5.2-3.2 9-3.2s6.5 1 9 3.2"/><path d="M7 20h10"/><circle cx="14.5" cy="10" r="1.8"/>',
    left: '<path d="M16 19L8 7"/><path d="M8 13V7h6"/>',
    right: '<path d="M8 19l8-12"/><path d="M10 7h6v6"/>',
    hit: '<path d="M12 20V5"/><path d="M7 10l5-5 5 5"/>',
    up: '<path d="M12 19V6"/><path d="M7 11l5-5 5 5"/>',
    down: '<path d="M12 5v13"/><path d="M7 13l5 5 5-5"/>',
    ball: '<circle cx="12" cy="12" r="8"/><circle cx="10" cy="9.5" r=".7" fill="currentColor"/><circle cx="13.6" cy="9.2" r=".7" fill="currentColor"/><circle cx="12" cy="12.6" r=".7" fill="currentColor"/><circle cx="8.8" cy="13.2" r=".7" fill="currentColor"/><circle cx="15.2" cy="12.8" r=".7" fill="currentColor"/>',
    check: '<path d="M5 12.5l4.3 4.3L19 7"/>'
  };
  function gi(n) { return '<svg class="ui-i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (GI[n] || '') + '</svg>'; }
  // a hole seen from above: the tee at the foot, the green and its flag at the top
  function holeArt(par) {
    var p = par === 3 ? 'M32 74C32 60 32 34 32 22' : par === 5 ? 'M30 76C16 62 44 50 34 36S22 18 34 14' : 'M30 76C30 58 26 44 36 30S38 18 34 16';
    var g = par === 3 ? [32, 20] : par === 5 ? [34, 13] : [34, 15];
    return '<svg class="gf-hart" viewBox="0 0 64 84" aria-hidden="true"><path d="' + p + '" stroke="#bfe0c9" stroke-width="16" stroke-linecap="round" fill="none"/><path d="' + p + '" stroke="#9ccfae" stroke-width="7" stroke-linecap="round" fill="none" stroke-dasharray="1 0"/><ellipse cx="' + g[0] + '" cy="' + g[1] + '" rx="11" ry="8" fill="#7fc596"/><circle cx="' + (g[0] + 9) + '" cy="' + (g[1] + 8) + '" r="3.4" fill="#ecd9a8"/><path d="M' + (g[0] + 1) + ' ' + g[1] + 'V' + (g[1] - 14) + '" stroke="#14201a" stroke-width="1.6" stroke-linecap="round"/><path d="M' + (g[0] + 1.6) + ' ' + (g[1] - 14) + 'l9 3-9 3z" fill="#e0a400"/><rect x="25" y="75" width="12" height="6" rx="2" fill="#9ccfae"/></svg>';
  }
  function courseArt(c, seed) {
    var s = 0, i; for (i = 0; i < (c.name || '').length; i++) s = (s * 31 + c.name.charCodeAt(i)) % 997; s += seed || 0;
    var w1 = 20 + s % 24, w2 = 16 + (s * 7) % 30, gx = 220 + (s * 13) % 120;
    return '<svg class="gf-cc-art" viewBox="0 0 400 92" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="400" height="92" fill="#1f7a4f"/><path d="M0 70C70 ' + (50 + w1) + ' 140 ' + (40 + w2) + ' 220 56S340 78 400 52V92H0z" fill="#2a8c5c"/><path d="M0 84C90 66 170 72 250 74S350 64 400 70V92H0z" fill="#23784f"/><path d="M40 92C90 72 150 60 ' + gx + ' 46" stroke="#5fb07f" stroke-width="22" stroke-linecap="round" fill="none" opacity=".85"/><ellipse cx="' + (gx + 12) + '" cy="42" rx="26" ry="10" fill="#8fd1a4"/><ellipse cx="' + (gx + 44) + '" cy="52" rx="9" ry="4.5" fill="#ecd9a8"/><path d="M' + (gx + 14) + ' 42V16" stroke="#fff" stroke-width="2" stroke-linecap="round"/><path d="M' + (gx + 15) + ' 16l13 4-13 4.4z" fill="#e0a400"/><circle cx="' + (60 + s % 40) + '" cy="30" r="14" fill="#196b43"/><circle cx="' + (80 + s % 40) + '" cy="36" r="11" fill="#196b43"/></svg>';
  }

  /* ---------- what is kept ---------- */
  var S;
  try { S = await UI.store.get(KEY); } catch (e) { S = null; }
  if (!S || typeof S !== 'object') S = {};
  S.set = Object.assign({ name: '', idx: null, units: 'yd', putts: true, fw: true, sand: true, pen: true, ap: true, fp: false, fmt: 'stroke', per: 10, vs: null }, S.set || {});
  S.courses = Array.isArray(S.courses) ? S.courses : [];
  S.rounds = Array.isArray(S.rounds) ? S.rounds : [];
  S.shots = Array.isArray(S.shots) ? S.shots : [];
  S.mates = Array.isArray(S.mates) ? S.mates : [];
  // the clubs in the bag, with a typical distance typed in (measured shots add to it)
  var CLUBS = [['dr', 'Driver', 'Dr'], ['3w', '3 wood', '3W'], ['5w', '5 wood', '5W'], ['4h', '4 hybrid', '4H'], ['4i', '4 iron', '4i'], ['5i', '5 iron', '5i'], ['6i', '6 iron', '6i'], ['7i', '7 iron', '7i'], ['8i', '8 iron', '8i'], ['9i', '9 iron', '9i'], ['pw', 'Pitching wedge', 'PW'], ['gw', 'Gap wedge', 'GW'], ['sw', 'Sand wedge', 'SW'], ['lw', 'Lob wedge', 'LW']];
  if (!Array.isArray(S.bag)) S.bag = CLUBS.map(function (c) { return { id: c[0], on: c[0] !== '4i', yd: null }; });
  CLUBS.forEach(function (c) { if (!S.bag.some(function (b) { return b.id === c[0]; })) S.bag.push({ id: c[0], on: false, yd: null }); });
  S.prac = Array.isArray(S.prac) ? S.prac : [];
  var save = function () { UI.store.set(KEY, S); };

  var TEES = { White: '#f5f5f2', Yellow: '#f2c230', Red: '#d9453b', Blue: '#2f6bd6', Black: '#1d1d1d', Green: '#2e8b57', Gold: '#c9a23a', Purple: '#7b4fc4', Orange: '#e8842f' };
  var LAYOUT = { 72: [4, 4, 3, 4, 5, 4, 3, 4, 5, 4, 4, 3, 4, 5, 4, 3, 4, 5], 71: [4, 4, 3, 4, 5, 4, 3, 4, 5, 4, 4, 3, 4, 4, 4, 3, 4, 5], 70: [4, 4, 3, 4, 4, 4, 3, 4, 5, 4, 4, 3, 4, 4, 4, 3, 4, 5], 36: [4, 4, 3, 4, 5, 4, 3, 4, 5], 35: [4, 4, 3, 4, 4, 4, 3, 4, 5], 34: [4, 3, 4, 4, 3, 4, 4, 3, 5] };
  var SI72 = [7, 15, 17, 1, 11, 5, 13, 3, 9, 8, 16, 18, 2, 12, 6, 14, 4, 10];
  // how many of the last 20 differentials count, and the adjustment, as the World Handicap System has it
  var TAB = { 3: [1, -2], 4: [1, -1], 5: [1, 0], 6: [2, -1], 7: [2, 0], 8: [2, 0], 9: [3, 0], 10: [3, 0], 11: [3, 0], 12: [4, 0], 13: [4, 0], 14: [4, 0], 15: [5, 0], 16: [5, 0], 17: [6, 0], 18: [6, 0], 19: [7, 0], 20: [8, 0] };

  /* ---------- example content, for a look at it only ---------- */
  if (DEMO && !S.rounds.length && !S.courses.length) demo();
  function demo() {
    var seed = 7; var rnd = function () { seed = (seed + 0x6D2B79F5) | 0; var t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    var pick = function (opts) { var x = rnd(), a = 0; for (var i = 0; i < opts.length; i++) { a += opts[i][1]; if (x < a) return opts[i][0]; } return opts[opts.length - 1][0]; };
    var oak = { id: 'c-oak', name: 'Oakwood Park', place: 'Surrey', n: 18, holes: LAYOUT[72].map(function (p, i) { return { par: p, si: SI72[i], yd: [372, 408, 166, 421, 512, 389, 184, 355, 538, 397, 362, 152, 434, 496, 381, 198, 412, 529][i] }; }), tees: [{ id: 't1', name: 'White', col: TEES.White, rating: 71.6, slope: 129 }, { id: 't2', name: 'Yellow', col: TEES.Yellow, rating: 70.1, slope: 125 }], last: Date.now() - 3 * 864e5 };
    var riv = { id: 'c-riv', name: 'Riverside Links', place: 'Kent', n: 18, holes: LAYOUT[70].map(function (p, i) { return { par: p, si: [5, 13, 17, 1, 9, 7, 15, 3, 11, 6, 14, 18, 2, 10, 8, 16, 4, 12][i], yd: [356, 390, 148, 402, 371, 344, 171, 418, 497, 365, 338, 141, 411, 380, 352, 189, 395, 488][i] }; }), tees: [{ id: 't3', name: 'Yellow', col: TEES.Yellow, rating: 68.9, slope: 118 }], last: Date.now() - 20 * 864e5 };
    var hil = { id: 'c-hil', name: 'Hilltop Nine', place: 'Hertfordshire', n: 9, holes: LAYOUT[34].map(function (p, i) { return { par: p, si: [3, 9, 1, 5, 7, 4, 2, 8, 6][i], yd: [318, 142, 356, 330, 128, 341, 365, 155, 452][i] }; }), tees: [{ id: 't4', name: 'White', col: TEES.White, rating: 33.4, slope: 112 }], last: Date.now() - 45 * 864e5 };
    S.courses = [oak, riv, hil];
    S.set.name = '';
    S.mates = ['Sam', 'Priya'];
    var plan = [[3, oak, 0, 'match', 1], [10, oak, 0, 'stab', 2], [13, riv, 0, 'stroke', 0], [20, oak, 1, 'stroke', 1], [27, oak, 0, 'stab', 0], [31, riv, 0, 'skins', 2], [38, oak, 0, 'stroke', 0], [45, hil, 0, 'stroke', 0], [52, oak, 1, 'stab', 1], [60, oak, 0, 'stroke', 0], [66, riv, 0, 'stroke', 0], [73, oak, 0, 'match', 1], [80, oak, 0, 'stroke', 0], [94, oak, 1, 'stroke', 0]];
    var mates = [[], [{ id: 'p-sam', name: 'Sam', idx: 9.2, skill: -1 }], [{ id: 'p-sam', name: 'Sam', idx: 9.2, skill: -1 }, { id: 'p-pri', name: 'Priya', idx: 21.4, skill: 1 }]];
    var outcome = function (skill, par) { var b = par === 5 ? 0.03 : par === 3 ? -0.02 : 0; return pick([[-2, 0.004 + Math.max(0, b / 3)], [-1, 0.065 + b - skill * 0.03], [0, 0.32 - skill * 0.05], [1, 0.39], [2, 0.16 + skill * 0.04], [3, 0.06 + skill * 0.03]]); };
    plan.slice().reverse().forEach(function (p) {
      var c = p[1], tee = c.tees[p[2]] || c.tees[0], dt = new Date(); dt.setDate(dt.getDate() - p[0]);
      var r = newRound(c, tee ? tee.id : null, 'all', p[3], [{ id: 'me', name: '', idx: null, me: true }].concat(mates[p[4]].map(function (m) { return { id: m.id, name: m.name, idx: m.idx }; })), ymd(dt));
      r.at = dt.getTime(); r.players[0].idx = calcIndex(); r.players[0].ch = courseHcp(r.players[0].idx, r);
      r.holes.forEach(function (H, h) {
        var d = outcome(0, H.par), pen = rnd() < 0.05 ? 1 : 0; if (pen && d < 2) d++;
        var v = H.par + d, pt = d <= -1 ? pick([[1, 0.6], [2, 0.4]]) : d === 0 ? pick([[1, 0.3], [2, 0.7]]) : pick([[1, 0.15], [2, 0.6], [3, 0.25]]);
        r.sc.me[h] = v; r.pt[h] = Math.max(0, Math.min(v - 1, pt)); r.pn[h] = pen; r.sd[h] = rnd() < 0.09 ? 1 : 0;
        r.fw[h] = H.par >= 4 ? pick([['hit', 0.46], ['left', 0.24], ['right', 0.3]]) : null;
        var ptt = r.pt[h];
        r.ap[h] = v - ptt <= H.par - 2 ? 'hit' : pick([['short', 0.5], ['left', 0.17], ['right', 0.21], ['long', 0.12]]);
        r.fp[h] = ptt === 1 ? pick([[0, 0.5], [1, 0.3], [2, 0.15], [3, 0.05]]) : ptt === 2 ? pick([[1, 0.12], [2, 0.26], [3, 0.38], [4, 0.24]]) : ptt >= 3 ? pick([[3, 0.35], [4, 0.65]]) : null;
        mates[p[4]].forEach(function (m) { var dm = outcome(m.skill, H.par); r.sc[m.id][h] = r.fmt === 'stab' && dm >= 3 && rnd() < 0.5 ? 0 : H.par + dm; });
      });
      r.done = true; r.end = r.at + 4 * 36e5;
      S.rounds.push(r);
    });
    S.shots = [{ yd: 251, at: Date.now() - 10 * 864e5, h: 5, club: 'dr' }, { yd: 238, at: Date.now() - 3 * 864e5, h: 2, club: 'dr' }, { yd: 226, at: Date.now() - 27 * 864e5, h: 9, club: 'dr' }, { yd: 214, at: Date.now() - 3 * 864e5, h: 13, club: '3w' }, { yd: 156, at: Date.now() - 10 * 864e5, h: 7, club: '7i' }, { yd: 149, at: Date.now() - 20 * 864e5, h: 3, club: '7i' }, { yd: 121, at: Date.now() - 3 * 864e5, h: 8, club: 'pw' }];
    var typ = { dr: 238, '3w': 215, '5w': 201, '4h': 188, '5i': 176, '6i': 165, '7i': 152, '8i': 141, '9i': 130, pw: 118, gw: 104, sw: 88, lw: 72 };
    S.bag.forEach(function (b) { if (typ[b.id]) b.yd = typ[b.id]; });
    S.set.fp = true;
    S.prac = [{ id: 'p1', d: 'clock', n: 14, of: 18, at: Date.now() - 2 * 864e5 }, { id: 'p2', d: 'updown', n: 4, of: 9, at: Date.now() - 5 * 864e5 }, { id: 'p3', d: 'clock', n: 12, of: 18, at: Date.now() - 9 * 864e5 }, { id: 'p4', d: 'ladder', n: 6, of: 9, at: Date.now() - 12 * 864e5 }];
    save();
  }

  /* ---------- the sums ---------- */
  function rById(id) { return S.rounds.filter(function (r) { return r.id === id; })[0] || null; }
  function cById(id) { return S.courses.filter(function (c) { return c.id === id; })[0] || null; }
  function byDateAsc(a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : (a.at || 0) - (b.at || 0); }
  function byDateDesc(a, b) { return -byDateAsc(a, b); }
  function doneRounds() { return S.rounds.filter(function (r) { return r.done; }); }
  function num(v) { if (v == null || v === '') return null; var n = parseFloat(String(v).replace(',', '.').replace(/^\\+/, '-')); return isFinite(n) ? n : null; }
  function f1(v) { return v == null || !isFinite(v) ? '–' : (Math.round(v * 10) / 10).toFixed(1); }
  function toPar(d) { return d === 0 ? 'Level' : d > 0 ? '+' + d : '−' + Math.abs(d); }
  function hcpText(v) { return v == null ? '–' : v < 0 ? '+' + f1(-v) : f1(v); }
  function dist(yd) { return S.set.units === 'm' ? Math.round(yd * 0.9144) + ' m' : Math.round(yd) + ' yd'; }
  function myName() { return (S.set.name || '').trim() || 'You'; }
  function nameOf(p) { return p.me ? myName() : p.name; }
  function initial(p) { var n = nameOf(p); return n === 'You' ? 'Y' : (n.trim()[0] || '?').toUpperCase(); }
  function dkey(d) { return d <= -2 ? 'd-e' : d === -1 ? 'd-b' : d === 0 ? 'd-p' : d === 1 ? 'd-o' : 'd-d'; }
  function word(d) { return d <= -3 ? 'Albatross' : d === -2 ? 'Eagle' : d === -1 ? 'Birdie' : d === 0 ? 'Par' : d === 1 ? 'Bogey' : d === 2 ? 'Double' : d === 3 ? 'Triple' : '+' + d; }
  function dateText(d, long) { var x = new Date(d + 'T12:00'); return x.toLocaleDateString('en-GB', long ? { weekday: 'long', day: 'numeric', month: 'long' } : { day: 'numeric', month: 'short', year: x.getFullYear() !== new Date().getFullYear() ? 'numeric' : undefined }); }

  // the shots a player gets for a round: course handicap from their index, the slope and the rating
  function courseHcp(idx, r) {
    if (idx == null || !isFinite(idx)) return null;
    var slope = r.slope || 113, rating = r.rating || r.cpar, k = r.cn === 9 ? 0.5 : 1;
    var ch = idx * k * slope / 113 + (rating - r.cpar);
    if (r.cn === 18 && r.holes.length === 9) ch = ch / 2;
    return Math.round(ch);
  }
  // which holes they get a shot on: handed out by stroke index, hardest first
  function recv(r, p) {
    var n = r.holes.length, out = r.holes.map(function () { return 0; }), ch = p.ch;
    if (ch == null || !ch) return out;
    var order = r.holes.map(function (H, i) { return { i: i, s: H.si || H.no }; }).sort(function (a, b) { return a.s - b.s || a.i - b.i; });
    if (ch > 0) { var base = Math.floor(ch / n), extra = ch % n; order.forEach(function (o, k) { out[o.i] = base + (k < extra ? 1 : 0); }); }
    else { for (var j = 0; j < Math.min(n, -ch); j++) out[order[n - 1 - j].i] = -1; }
    return out;
  }
  function tally(r, p) {
    var rc = recv(r, p), s = r.sc[p.id] || [], o = { gross: 0, par: 0, n: 0, pts: 0, ags: 0, pick: 0, net: 0, rc: rc, all: false };
    r.holes.forEach(function (H, h) {
      var v = s[h]; if (v == null) return;
      var cap = p.ch == null ? H.par + 5 : H.par + 2 + rc[h];
      o.n++; o.par += H.par;
      if (v === 0) { o.pick++; o.gross += cap; o.ags += cap; } else { o.gross += v; o.ags += Math.min(v, cap); o.pts += Math.max(0, 2 + H.par + rc[h] - v); }
      o.net += (v === 0 ? cap : v) - rc[h];
    });
    o.all = o.n === r.holes.length;
    return o;
  }
  // Match play: the higher handicap gets the difference in course handicaps, handed out by stroke index.
  // A hole picked up is a hole lost. The match is over once one side is more holes up than there are left.
  function matchShots(r) {
    var a = r.players[0], b = r.players[1]; if (!b) return null;
    var n = r.holes.length, out = [r.holes.map(function () { return 0; }), r.holes.map(function () { return 0; })];
    // without a handicap for both, it is played level, shot for shot
    var ca = a.ch || 0, cb = b.ch || 0, diff = a.ch == null || b.ch == null ? 0 : Math.abs(ca - cb), who = ca > cb ? 0 : 1;
    if (diff) { var order = r.holes.map(function (H, i) { return { i: i, s: H.si || H.no }; }).sort(function (x, y) { return x.s - y.s || x.i - y.i; }); var base = Math.floor(diff / n), extra = diff % n; order.forEach(function (o, k) { out[who][o.i] = base + (k < extra ? 1 : 0); }); }
    return out;
  }
  function matchState(r) {
    if (r.fmt !== 'match' || r.players.length !== 2) return null;
    var sh = matchShots(r), a = r.players[0], b = r.players[1], sa = r.sc[a.id] || [], sb = r.sc[b.id] || [], n = r.holes.length, up = 0, played = 0, res = [], over = null;
    for (var h = 0; h < n; h++) {
      var x = sa[h], y = sb[h];
      if (x == null || y == null) { res.push(null); continue; }
      var nx = x === 0 ? 99 : x - sh[0][h], ny = y === 0 ? 99 : y - sh[1][h], w = nx < ny ? 1 : nx > ny ? -1 : 0;
      res.push(w);
      if (over) continue;
      up += w; played++;
      if (Math.abs(up) > n - played) over = { up: up, left: n - played };
    }
    return { up: over ? over.up : up, played: played, res: res, over: over, sh: sh, n: n, a: a, b: b };
  }
  function mName(p) { return p.me ? (myName() === 'You' ? 'You' : myName()) : p.name; }
  // "You won 3&2", "Sam is 2 up thru 9", "All square thru 4"
  function matchLine(r, short) {
    var m = matchState(r); if (!m) return '';
    var lead = m.up > 0 ? m.a : m.b, u = Math.abs(m.up), you = lead.me && mName(lead) === 'You';
    if (m.over) return short ? (m.up > 0 ? 'Won ' : 'Lost ') + (m.over.left ? u + '&' + m.over.left : u + ' up') : (you ? 'You won ' : mName(lead) + ' won ') + (m.over.left ? u + '&' + m.over.left : u + ' up');
    if (m.played === m.n) return m.up === 0 ? (short ? 'Halved' : 'Match halved') : short ? (m.up > 0 ? 'Won ' : 'Lost ') + u + ' up' : (you ? 'You won ' : mName(lead) + ' won ') + u + ' up';
    if (!m.played) return 'All square';
    if (!m.up) return 'All square thru ' + m.played;
    return (you ? 'You are ' : mName(lead) + ' is ') + u + ' up thru ' + m.played + (u === m.n - m.played ? ', dormie' : '');
  }
  // Skins: the lowest nett score on a hole wins it; a tie carries it to the next, so one hole can be worth several.
  function skinsState(r) {
    if (r.fmt !== 'skins' || r.players.length < 2) return null;
    var ps = r.players, n = r.holes.length, won = {}, per = [], pot = 1, rcs = ps.map(function (p) { return recv(r, p); });
    ps.forEach(function (p) { won[p.id] = 0; });
    for (var h = 0; h < n; h++) {
      var nets = ps.map(function (p, i) { var v = (r.sc[p.id] || [])[h]; return v == null ? null : v === 0 ? 99 : v - rcs[i][h]; });
      if (nets.some(function (x) { return x == null; })) break;
      var lo = Math.min.apply(null, nets), who = nets.map(function (x, i) { return x === lo ? i : -1; }).filter(function (i) { return i >= 0; });
      if (who.length === 1 && lo < 99) { won[ps[who[0]].id] += pot; per.push({ w: ps[who[0]].id, v: pot }); pot = 1; }
      else { per.push({ w: null, v: pot }); pot++; }
    }
    return { won: won, per: per, pot: pot, n: n };
  }
  function fmtName(f) { return f === 'stab' ? 'Stableford' : f === 'match' ? 'Match play' : f === 'skins' ? 'Skins' : 'Stroke play'; }
  function holePts(r, p, h, rc) { var v = (r.sc[p.id] || [])[h]; if (v == null) return null; return v === 0 ? 0 : Math.max(0, 2 + r.holes[h].par + rc[h] - v); }
  // a full 18-hole round becomes a differential: (113 ÷ slope) × (adjusted score − course rating)
  function diffOf(r) {
    if (!r.done || r.holes.length !== 18) return null;
    var t = tally(r, r.players[0]); if (!t.all) return null;
    return Math.round(113 / (r.slope || 113) * (t.ags - (r.rating || r.cpar)) * 10) / 10;
  }
  function countable(skip) { return doneRounds().filter(function (r) { return r !== skip && diffOf(r) != null; }).sort(byDateAsc); }
  function indexFrom(list) {
    list = list.slice(-20); var n = list.length; if (n < 3) return null;
    var t = TAB[n], ds = list.map(diffOf).sort(function (a, b) { return a - b; }).slice(0, t[0]);
    return Math.min(54, Math.round((ds.reduce(function (a, b) { return a + b; }, 0) / ds.length + t[1]) * 10) / 10);
  }
  function calcIndex() { return indexFrom(countable()); }
  function idxOfDs(ds) { ds = ds.slice(-20); var n = ds.length; if (n < 3) return null; var t = TAB[n], b = ds.slice().sort(function (a, c) { return a - c; }).slice(0, t[0]); return Math.min(54, Math.round((b.reduce(function (a, x) { return a + x; }, 0) / b.length + t[1]) * 10) / 10); }
  // the index after each round that counts, oldest first
  function idxHistory() { var list = countable(), out = []; for (var i = 2; i < list.length; i++) out.push({ r: list[i], v: indexFrom(list.slice(0, i + 1)) }); return out; }
  // the highest score at a course and tee that would still bring the index down next time
  function lowerAt(c, tee) {
    var ix = calcIndex(); if (ix == null || !c || c.n !== 18) return null;
    var par = c.holes.reduce(function (a, H) { return a + H.par; }, 0), rating = tee && tee.rating ? +tee.rating : par, slope = tee && tee.slope ? +tee.slope : 113, ds = countable().map(diffOf).slice(-19);
    for (var sc = 140; sc >= 50; sc--) { var d = Math.round(113 / slope * (sc - rating) * 10) / 10, ni = idxOfDs(ds.concat([d])); if (ni != null && ni < ix) return { score: sc, idx: ni }; }
    return null;
  }
  function myIndex() { var o = num(S.set.idx); return o != null ? o : calcIndex(); }

  function newRound(c, teeId, part, fmt, players, date) {
    var tee = (c.tees || []).filter(function (t) { return t.id === teeId; })[0] || null;
    var hs = c.holes.map(function (H, i) { return { no: i + 1, par: H.par, si: H.si || null, yd: H.yd || null }; });
    if (c.n === 18 && part === 'front') hs = hs.slice(0, 9); else if (c.n === 18 && part === 'back') hs = hs.slice(9);
    var r = { id: uid(), date: date || today(), cid: c.id, cname: c.name, tee: tee ? { name: tee.name, col: tee.col } : null, rating: tee && tee.rating ? +tee.rating : null, slope: tee && tee.slope ? +tee.slope : null,
      cpar: c.holes.reduce(function (a, H) { return a + H.par; }, 0), cn: c.n, holes: hs, fmt: fmt, players: [], sc: {}, pt: hs.map(function () { return null; }), fw: hs.map(function () { return null; }), ap: hs.map(function () { return null; }), fp: hs.map(function () { return null; }), sd: hs.map(function () { return 0; }), pn: hs.map(function () { return 0; }), done: false, h: 0, at: Date.now() };
    players.forEach(function (p) { var q = { id: p.me ? 'me' : (p.id || uid()), name: p.me ? '' : (p.name || '').trim(), idx: num(p.idx), me: !!p.me }; q.ch = courseHcp(q.idx, r); r.players.push(q); r.sc[q.id] = hs.map(function () { return null; }); });
    return r;
  }

  function statsOf(R) {
    var o = { holes: 0, dist: [0, 0, 0, 0, 0, 0], ps: { 3: [0, 0], 4: [0, 0], 5: [0, 0] }, putts: 0, pn: 0, one: 0, three: 0, gir: 0, girN: 0, girPutts: 0, scr: 0, scrN: 0, fw: { hit: 0, left: 0, right: 0, n: 0 }, sand: 0, sandN: 0, pen: 0, g18: [], g9: [], ap: { hit: 0, short: 0, long: 0, left: 0, right: 0, n: 0 }, fp: [0, 1, 2, 3, 4].map(function () { return { n: 0, one: 0, three: 0 }; }) };
    R.forEach(function (r) {
      var me = r.players[0], s = r.sc[me.id] || [];
      r.holes.forEach(function (H, h) {
        var v = s[h]; if (v == null) return;
        o.holes++; o.pen += r.pn[h] || 0;
        if (v > 0) { var d = v - H.par; o.dist[d <= -2 ? 0 : d === -1 ? 1 : d === 0 ? 2 : d === 1 ? 3 : d === 2 ? 4 : 5]++; var k = o.ps[H.par]; if (k) { k[0] += v; k[1]++; } }
        var p = r.pt[h];
        if (p != null && v > 0) { o.putts += p; o.pn++; if (p === 1) o.one++; if (p >= 3) o.three++; o.girN++; if (v - p <= H.par - 2) { o.gir++; o.girPutts += p; } else { o.scrN++; if (v <= H.par) o.scr++; } }
        var f = r.fw[h]; if (H.par >= 4 && f) { o.fw.n++; o.fw[f]++; }
        if (r.sd[h]) { o.sandN++; if (v > 0 && v <= H.par) o.sand++; }
        var a = r.ap ? r.ap[h] : null;
        if (!a && p != null && v > 0 && v - p <= H.par - 2) a = 'hit';
        if (a && o.ap[a] != null) { o.ap[a]++; o.ap.n++; }
        var q = r.fp ? r.fp[h] : null;
        if (q != null && p != null && p > 0 && o.fp[q]) { o.fp[q].n++; if (p === 1) o.fp[q].one++; if (p >= 3) o.fp[q].three++; }
      });
      var t = tally(r, me); if (t.all) (r.holes.length === 18 ? o.g18 : o.g9).push({ r: r, g: t.gross, par: t.par });
    });
    return o;
  }
  function pct(a, b) { return b ? Math.round(a / b * 100) : null; }

  /* ---------- home ---------- */
  function renderHome() {
    $('#b-date').textContent = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
    var cur = rById(S.cur), done = doneRounds().sort(byDateDesc), ix = $('#b-idx');
    if (UI.on('hcp')) {
      var mine = num(S.set.idx), calc = calcIndex(), list = countable();
      if (mine != null) ix.innerHTML = '<small>Handicap index</small><b>' + hcpText(mine) + '</b><em>Your club’s index' + (calc != null ? ', ' + hcpText(calc) + ' from your rounds' : '') + '</em>';
      else if (calc != null) {
        var last = list[list.length - 1], prev = indexFrom(list.slice(0, -1)), ch = prev == null ? null : Math.round((calc - prev) * 10) / 10;
        ix.innerHTML = '<small>Handicap index</small><b>' + hcpText(calc) + '</b><em>' + (ch == null || ch === 0 ? 'No change after your last round' : (ch < 0 ? gi('down') + f1(-ch) + ' lower' : gi('up') + f1(ch) + ' higher') + ' after ' + esc(last.cname)) + '</em>';
      } else {
        var k = list.length;
        ix.innerHTML = '<small>Your first handicap index</small><b style="font-size:40px;line-height:1.15">' + (3 - k) + ' round' + (3 - k === 1 ? '' : 's') + '</b><em>of 18 holes to play first</em><div class="gf-dots3">' + [0, 1, 2].map(function (i) { return '<i' + (i < k ? ' class="on"' : '') + '></i>'; }).join('') + '</div>';
      }
    } else {
      var g = statsOf(done.slice(0, 10)).g18;
      ix.innerHTML = g.length ? '<small>Average score</small><b>' + f1(g.reduce(function (a, x) { return a + x.g; }, 0) / g.length) + '</b><em>Over your last ' + g.length + ' full round' + (g.length === 1 ? '' : 's') + '</em>' : '<small>Your golf</small><b style="font-size:40px;line-height:1.15">Every round, hole by hole</b>';
    }
    var pb = $('#b-play');
    if (cur) { var nx = firstEmpty(cur); pb.innerHTML = gi('flag') + '<span><b>Carry on your round</b><small>Hole ' + cur.holes[nx].no + ' at ' + esc(cur.cname) + '</small></span>'; }
    else pb.innerHTML = gi('flag') + '<span><b>Play a round</b><small>' + (S.courses.length ? esc(coursesByUse()[0].name) + ' or another course' : 'Score every hole as you go') + '</small></span>';

    var html = '';
    if (!done.length && !S.courses.length) {
      html = '<div class="gf-hello">' + helloArt() + '<h3>Start with your course</h3><p>The pars and stroke index are on the scorecard at your club. Add them once, and every round after takes seconds to score.</p><button class="ui-btn block" type="button" id="h-addc">Add your course</button><button class="ui-btn gray block" type="button" id="h-any">Play without one</button></div>';
    } else {
      if (done[0]) html += '<div class="gf-sec"><div class="gf-sh"><h2>Last round</h2><span>' + esc(dateText(done[0].date)) + '</span></div>' + lastCard(done[0]) + '</div>';
      if (done.length) {
        var o = statsOf(done.slice(0, 10)), g18 = o.g18, f = [];
        f.push(['Average', g18.length ? f1(g18.reduce(function (a, x) { return a + x.g; }, 0) / g18.length) : (o.g9.length ? f1(o.g9.reduce(function (a, x) { return a + x.g; }, 0) / o.g9.length) : '–')]);
        if (UI.on('detail')) {
          if (S.set.putts && o.pn) f.push(['Putts', f1(o.putts / o.pn * 18)]);
          if (S.set.fw && o.fw.n) f.push(['Fairways', pct(o.fw.hit, o.fw.n) + '%']);
          if (o.girN) f.push(['Greens', pct(o.gir, o.girN) + '%']);
        }
        if (f.length < 2) f.push(['Rounds', String(done.length)]);
        html += '<div class="gf-sec" data-f="stats"><div class="gf-sh"><h2>Your game</h2><button type="button" id="h-stats">See all</button></div><div class="ui-figures">' + f.slice(0, 4).map(function (x) { return '<div class="ui-figure"><b>' + x[1] + '</b><span>' + x[0] + '</span></div>'; }).join('') + '</div><p class="gf-explain" style="margin-top:8px">Your last ' + Math.min(10, done.length) + ' round' + (done.length === 1 ? '' : 's') + (g18.length ? ', scores from full rounds' : '') + '</p></div>';
      }
      if (done.length > 1) html += '<div class="gf-sec"><div class="gf-sh"><h2>Recent rounds</h2><button type="button" id="h-all">See all</button></div><div class="gf-rlist">' + done.slice(1, 4).map(roundRow).join('') + '</div></div>';
      if (!done.length) html += '<div class="gf-sec"><div class="gf-sh"><h2>Your courses</h2></div><div class="gf-crs">' + coursesByUse().slice(0, 2).map(courseCard).join('') + '</div></div>';
    }
    $('#h-body').innerHTML = html + '<div style="height:12px"></div>';
    wireRows($('#h-body'));
    var a = $('#h-addc'); if (a) a.onclick = function () { openEditor(null, 'start'); };
    var any = $('#h-any'); if (any) any.onclick = function () { openStart('any'); };
    var hs = $('#h-stats'); if (hs) hs.onclick = function () { tab('st'); };
    var ha = $('#h-all'); if (ha) ha.onclick = function () { tab('rds'); };
    var lc = $('#h-last'); if (lc) lc.onclick = function () { openRound(done[0]); };
  }
  function helloArt() {
    return '<svg class="art" viewBox="0 0 320 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="320" height="150" fill="#e4f1e8"/><path d="M0 112C60 96 110 104 170 92s110-30 150-24v82H0z" fill="#cfe7d6"/><path d="M58 150C80 120 120 96 190 70" stroke="#a7d6b5" stroke-width="40" stroke-linecap="round" fill="none"/><path d="M58 150C80 120 120 96 190 70" stroke="#b9e0c4" stroke-width="22" stroke-linecap="round" fill="none"/><ellipse cx="206" cy="62" rx="40" ry="17" fill="#86c99b"/><ellipse cx="252" cy="78" rx="16" ry="7" fill="#efdcab"/><path d="M210 62V20" stroke="#14201a" stroke-width="2.4" stroke-linecap="round"/><path class="ui-wave" d="M211 21l22 7-22 7.6z" fill="#e0a400"/><circle cx="58" cy="132" r="5" fill="#fff"/><circle cx="42" cy="46" r="20" fill="#9bcfaa"/><circle cx="66" cy="54" r="15" fill="#8cc59d"/><circle cx="286" cy="34" r="17" fill="#9bcfaa"/></svg>';
  }
  function stripHtml(r) {
    var me = r.players[0], s = r.sc[me.id] || [];
    return '<div class="gf-mstrip" style="grid-template-columns:repeat(' + r.holes.length + ',minmax(0,1fr))">' + r.holes.map(function (H, h) { var v = s[h]; return '<i class="' + (v > 0 ? dkey(v - H.par) : '') + '">' + (v == null ? '' : v === 0 ? '–' : v) + '</i>'; }).join('') + '</div>';
  }
  function lastCard(r) {
    var me = r.players[0], t = tally(r, me), o = statsOf([r]), figs = [];
    if (r.fmt === 'stab') figs.push([t.pts, 'Points']);
    if (r.fmt === 'match' && matchState(r)) figs.push([matchLine(r, true), 'Match']);
    if (r.fmt === 'skins' && skinsState(r)) figs.push([skinsState(r).won.me, 'Skins']);
    if (UI.on('detail')) { if (S.set.putts && o.pn) figs.push([o.putts, 'Putts']); if (S.set.fw && o.fw.n) figs.push([o.fw.hit + '/' + o.fw.n, 'Fairways']); if (o.girN) figs.push([o.gir + '/' + o.girN, 'Greens']); }
    if (!figs.length) figs.push([o.dist[0] + o.dist[1], 'Birdies'], [o.dist[2], 'Pars']);
    return '<button class="gf-last" type="button" id="h-last"><div class="gf-last-top"><div><b>' + esc(r.cname) + '</b><small>' + (r.tee ? r.tee.name + ' tees · ' : '') + r.holes.length + ' holes' + (r.fmt !== 'stroke' ? ' · ' + fmtName(r.fmt) : '') + '</small></div><div class="gf-score"><strong>' + t.gross + '</strong><span>' + toPar(t.gross - t.par) + '</span></div></div>' + stripHtml(r) +
      '<div class="gf-lfig">' + figs.slice(0, 3).map(function (f) { return '<div><b>' + f[0] + '</b><span>' + f[1] + '</span></div>'; }).join('') + '</div></button>';
  }
  function roundRow(r) {
    var me = r.players[0], t = tally(r, me), d = new Date(r.date + 'T12:00');
    return '<button class="gf-rr" type="button" data-r="' + r.id + '"><span class="gf-day"><b>' + d.getDate() + '</b><small>' + d.toLocaleDateString('en-GB', { month: 'short' }) + '</small></span><span class="gf-rr-m"><b>' + esc(r.cname) + '</b><small>' + (r.tee ? '<i class="gf-tdot" style="background:' + esc(r.tee.col) + '"></i>' + esc(r.tee.name) + ' · ' : '') + r.holes.length + ' holes' + (r.fmt === 'stab' ? ' · ' + t.pts + ' pts' : r.fmt === 'match' && matchState(r) ? ' · ' + matchLine(r, true) : r.fmt === 'skins' && skinsState(r) ? ' · ' + skinsState(r).won.me + ' skin' + (skinsState(r).won.me === 1 ? '' : 's') : '') + (r.players.length > 1 ? ' · with ' + esc(r.players.slice(1).map(function (p) { return p.name; }).join(', ')) : '') + '</small></span><span class="gf-rr-s"><b>' + (t.n ? t.gross : '–') + '</b><small>' + (t.n ? toPar(t.gross - t.par) + (t.all ? '' : ' thru ' + t.n) : '') + '</small></span></button>';
  }
  function wireRows(el) { $$('[data-r]', el).forEach(function (b) { b.onclick = function () { var r = rById(b.getAttribute('data-r')); if (r) openRound(r); }; }); $$('[data-c]', el).forEach(function (b) { b.onclick = function () { var c = cById(b.getAttribute('data-c')); if (c) openCourse(c); }; }); }
  function firstEmpty(r) { var s = r.sc[r.players[0].id] || []; for (var i = 0; i < r.holes.length; i++) if (s[i] == null) return i; return Math.min(r.h || 0, r.holes.length - 1); }

  /* ---------- rounds ---------- */
  function renderRounds() {
    var done = doneRounds().sort(byDateDesc), best = null;
    done.forEach(function (r) { var t = tally(r, r.players[0]); if (r.holes.length === 18 && t.all && (!best || t.gross < best)) best = t.gross; });
    $('#rds-s').textContent = done.length ? done.length + ' round' + (done.length === 1 ? '' : 's') + (best ? ' · best ' + best : '') : '';
    if (!done.length) { $('#rds-list').innerHTML = '<div class="ui-empty"><div class="mark">' + gi('card') + '</div><h2 class="ui-title3">No rounds yet</h2><p class="ui-subhead">Every round you finish is kept here with its scorecard.</p><div class="acts"><button class="ui-btn block" type="button" id="rds-play">Play a round</button></div></div>'; $('#rds-play').onclick = function () { openStart(); }; return; }
    var html = '', m = '';
    done.forEach(function (r) {
      var mm = new Date(r.date + 'T12:00').toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
      if (mm !== m) { html += (m ? '</div>' : '') + '<div class="gf-month">' + mm + '</div><div class="gf-rlist">'; m = mm; }
      html += roundRow(r);
    });
    $('#rds-list').innerHTML = html + '</div><div style="height:20px"></div>';
    wireRows($('#rds-list'));
  }

  /* ---------- a round's page and its scorecard ---------- */
  var RD = null;
  function openRound(r) { RD = r.id; renderRound(); UI.push('rd'); }
  function cardHtml(r, edit) {
    var n = r.holes.length, blocks = n === 18 ? [[0, 9, 'Out'], [9, 18, 'In']] : [[0, n, 'Tot']], stab = r.fmt === 'stab';
    var yd = r.holes.some(function (H) { return H.yd; }), si = r.holes.some(function (H) { return H.si; });
    return blocks.map(function (b, bi) {
      var hs = r.holes.slice(b[0], b[1]), tot = n === 18 && bi === 1, cols = hs.length + 1 + (tot ? 1 : 0);
      var row = function (lab, cells, cls) { return '<div class="gf-cr ' + (cls || '') + '" style="grid-template-columns:48px repeat(' + cols + ',minmax(0,1fr))"><span class="lab">' + lab + '</span>' + cells.join('') + '</div>'; };
      var sum = function (f, from, to) { var a = 0, any = false; r.holes.slice(from, to).forEach(function (H, i) { var x = f(H, from + i); if (x != null) { any = true; a += x; } }); return any ? a : ''; };
      var out = row('Hole', hs.map(function (H) { return '<span>' + H.no + '</span>'; }).concat(['<span>' + b[2] + '</span>']).concat(tot ? ['<span>Tot</span>'] : []), 'head');
      if (yd) out += row(S.set.units === 'm' ? 'Metres' : 'Yards', hs.map(function (H) { return '<span>' + (H.yd ? Math.round(S.set.units === 'm' ? H.yd * 0.9144 : H.yd) : '') + '</span>'; }).concat(['<span></span>']).concat(tot ? ['<span></span>'] : []), 'small');
      out += row('Par', hs.map(function (H) { return '<span>' + H.par + '</span>'; }).concat(['<span class="tot">' + sum(function (H) { return H.par; }, b[0], b[1]) + '</span>']).concat(tot ? ['<span class="tot">' + sum(function (H) { return H.par; }, 0, n) + '</span>'] : []), 'par');
      if (si) out += row('Index', hs.map(function (H) { return '<span>' + (H.si || '') + '</span>'; }).concat(['<span></span>']).concat(tot ? ['<span></span>'] : []), 'small');
      r.players.forEach(function (p) {
        var s = r.sc[p.id] || [], rc = recv(r, p), part = function (from, to) { var a = 0, any = false; for (var h = from; h < to; h++) { var v = s[h]; if (v == null) continue; any = true; a += v === 0 ? r.holes[h].par + 2 + rc[h] : v; } return any ? a : ''; };
        out += row(esc(nameOf(p).split(' ')[0].slice(0, 6)), hs.map(function (H, i) { var h = b[0] + i, v = s[h]; return '<button type="button" class="gf-c" ' + (edit ? 'data-eh="' + h + '"' : 'tabindex="-1"') + ' aria-label="Hole ' + H.no + '"><i class="' + (v > 0 ? dkey(v - H.par) : '') + '">' + (v == null ? '' : v === 0 ? '–' : v) + '</i></button>'; }).concat(['<span class="tot">' + part(b[0], b[1]) + '</span>']).concat(tot ? ['<span class="tot">' + part(0, n) + '</span>'] : []), 'pl');
        if (stab) { var ps = function (from, to) { var a = 0, any = false; for (var h = from; h < to; h++) { var q = holePts(r, p, h, rc); if (q != null) { any = true; a += q; } } return any ? a : ''; };
          out += row('Pts', hs.map(function (H, i) { var q = holePts(r, p, b[0] + i, rc); return '<span>' + (q == null ? '' : q) + '</span>'; }).concat(['<span class="tot">' + ps(b[0], b[1]) + '</span>']).concat(tot ? ['<span class="tot">' + ps(0, n) + '</span>'] : []), 'pts'); }
      });
      var ms = matchState(r);
      if (ms) out += row('Match', hs.map(function (H, i) { var w = ms.res[b[0] + i]; return '<span class="gf-mres ' + (w == null ? '' : w > 0 ? 'w' : w < 0 ? 'l' : 'h') + '">' + (w == null ? '' : w > 0 ? 'W' : w < 0 ? 'L' : '–') + '</span>'; }).concat(['<span></span>']).concat(tot ? ['<span></span>'] : []), 'small');
      var ks = skinsState(r);
      if (ks) out += row('Skins', hs.map(function (H, i) { var q = ks.per[b[0] + i]; if (!q) return '<span></span>'; var wp = q.w ? r.players.filter(function (pp) { return pp.id === q.w; })[0] : null; return '<span class="gf-skin' + (wp ? (wp.me ? ' me' : ' on') : '') + '">' + (wp ? esc(initial(wp)) + (q.v > 1 ? '<sup>' + q.v + '</sup>' : '') : '·') + '</span>'; }).concat(['<span></span>']).concat(tot ? ['<span></span>'] : []), 'small');
      if (UI.on('detail') && r.pt.some(function (x) { return x != null; })) out += row('Putts', hs.map(function (H, i) { var x = r.pt[b[0] + i]; return '<span>' + (x == null ? '' : x) + '</span>'; }).concat(['<span class="tot">' + sum(function (H, h) { return r.pt[h]; }, b[0], b[1]) + '</span>']).concat(tot ? ['<span class="tot">' + sum(function (H, h) { return r.pt[h]; }, 0, n) + '</span>'] : []), 'small');
      return '<div class="gf-card">' + out + '</div>';
    }).join('') + '<div class="gf-key"><span><i class="d-e"></i>Eagle</span><span><i class="d-b"></i>Birdie</span><span><i class="d-o"></i>Bogey</span><span><i class="d-d"></i>Double or more</span></div>';
  }
  function brkHtml(o) {
    var tot = o.dist.reduce(function (a, b) { return a + b; }, 0); if (!tot) return '';
    var K = [['Eagles', 'var(--gold)'], ['Birdies', 'var(--birdie)'], ['Pars', 'var(--accent)'], ['Bogeys', 'var(--bogey)'], ['Doubles', 'var(--double)'], ['Worse', '#0b1d38']];
    return '<div class="gf-brk"><div class="gf-brk-bar">' + o.dist.map(function (n, i) { return n ? '<i style="flex:' + n + ';background:' + K[i][1] + '"></i>' : ''; }).join('') + '</div><div class="gf-brk-key">' + o.dist.map(function (n, i) { return (i === 0 && !n) ? '' : '<div><i style="background:' + K[i][1] + '"></i><b>' + n + '</b><span>' + K[i][0] + '</span></div>'; }).join('') + '</div></div>';
  }
  // A page fits or scrolls by a real amount, never a few points (16 December: a round with its parts off scrolled by 33).
  // Measured after the kit has trimmed the page's padding; worked out with the rows at full size, so it never creeps.
  var fitR = 0;
  function fitRound() {
    clearTimeout(fitR);
    fitR = setTimeout(function () {
      var body = $('#rd-body'), sc = body && body.parentElement; if (!sc || !sc.offsetParent) return;
      var rows = body.querySelectorAll('.gf-cr').length; if (!rows) return;
      body.style.setProperty('--sq', '0px');
      var over = sc.scrollHeight - sc.clientHeight, sq = over > 0 && over < 60 ? Math.min(6, Math.ceil(over / rows) + 1) : 0;
      body.style.setProperty('--sq', sq + 'px');
    }, 120);
  }
  window.addEventListener('resize', fitRound);
  function renderRound() {
    var r = rById(RD); if (!r) return;
    var me = r.players[0], t = tally(r, me), o = statsOf([r]), dff = diffOf(r);
    $('#rd-t').textContent = r.cname;
    $('#rd-edit').textContent = r.done ? 'Edit' : 'Play';
    var figs = [];
    if (UI.on('detail')) {
      if (S.set.putts && o.pn) figs.push([o.putts, 'Putts']);
      if (S.set.fw && o.fw.n) figs.push([o.fw.hit + '/' + o.fw.n, 'Fairways']);
      if (o.girN) figs.push([o.gir + '/' + o.girN, 'Greens']);
      if (o.scrN) figs.push([o.scr + '/' + o.scrN, figs.length > 2 ? 'Scrambles' : 'Up and downs']);
    }
    var html = '<div class="ui-head"><h1 class="ui-largetitle">' + esc(r.cname) + '</h1><p class="ui-subhead">' + esc(dateText(r.date, true)) + (r.tee ? ' · ' + esc(r.tee.name) + ' tees' : '') + ' · ' + (r.holes.length === 9 ? (r.holes[0].no === 10 ? 'Back 9' : r.cn === 18 ? 'Front 9' : '9 holes') : '18 holes') + '</p></div>' +
      '<div class="gf-rhero"><strong>' + (t.n ? t.gross : '–') + '</strong><div><b>' + (t.n ? toPar(t.gross - t.par) : '') + (t.all ? '' : t.n ? ' thru ' + t.n : '') + '</b><span>' + (r.fmt === 'stab' ? t.pts + ' Stableford points' : (me.ch != null && t.n ? 'Nett ' + t.net : 'Stroke play')) + '</span></div></div>';
    if (matchState(r)) html += '<div class="gf-res">' + resArt('match') + '<span><b>' + esc(matchLine(r)) + '</b><small>Match play against ' + esc(mName(r.players[1])) + (matchState(r).sh[0].concat(matchState(r).sh[1]).some(function (x) { return x; }) ? ', with shots for the higher handicap' : '') + '</small></span></div>';
    if (skinsState(r)) { var ks0 = skinsState(r), lead = r.players.slice().sort(function (a, b) { return ks0.won[b.id] - ks0.won[a.id]; }); html += '<div class="gf-res">' + resArt('skins') + '<span><b>' + (ks0.won[lead[0].id] && (!lead[1] || ks0.won[lead[0].id] > ks0.won[lead[1].id]) ? esc(mName(lead[0])) + (lead[0].me && mName(lead[0]) === 'You' ? ' won ' : ' won ') + ks0.won[lead[0].id] + ' skin' + (ks0.won[lead[0].id] === 1 ? '' : 's') : 'Skins shared') + '</b><small>' + lead.map(function (p) { return esc(mName(p)) + ' ' + ks0.won[p.id]; }).join(' · ') + (ks0.pot > 1 && ks0.per.length === ks0.n ? ' · ' + (ks0.pot - 1) + ' left on the table' : '') + '</small></span></div>'; }
    if (dff != null) html += '<div class="gf-note" data-f="hcp">' + gi('check') + '<span>Counts towards your index, with a differential of ' + f1(dff) + '.</span></div>';
    else if (r.done && r.holes.length === 9) html += '<p class="gf-explain" data-f="hcp">Only full 18-hole rounds count towards your index here.</p>';
    html += '<div class="gf-sec" style="margin-top:22px">' + cardHtml(r, true) + '</div>';
    if (r.players.length > 1) html += '<div class="gf-sec"><div class="gf-sh"><h2>Everyone</h2></div><div class="gf-dlist">' + r.players.map(function (p) { var q = tally(r, p); return '<div class="gf-dr2"><span>' + esc(nameOf(p)) + '<small>' + (p.ch != null ? 'Playing off ' + p.ch : 'No handicap') + '</small></span>' + (r.fmt === 'stab' ? '<span class="ui-tag">' + q.pts + ' pts</span>' : '<span></span>') + '<b>' + (q.n ? q.gross : '–') + '</b></div>'; }).join('') + '</div></div>';
    if (figs.length) html += '<div class="gf-sec" data-f="detail"><div class="gf-sh"><h2>Your round</h2></div><div class="ui-figures' + (figs.length > 3 ? ' f4' : '') + '">' + figs.map(function (x) { return '<div class="ui-figure"><b>' + x[0] + '</b><span>' + x[1] + '</span></div>'; }).join('') + '</div></div>';
    if (o.dist.some(function (x) { return x; })) html += '<div class="gf-sec"><div class="gf-sh"><h2>Hole by hole</h2></div>' + brkHtml(o) + '</div>';
    html += '<div class="gf-act">' + (r.done ? '' : '<button class="ui-btn block" type="button" id="rd-go">Back to hole ' + r.holes[firstEmpty(r)].no + '</button>') + '<button class="ui-btn gray block" type="button" id="rd-copy">' + icon('copy') + 'Copy this round</button><button class="ui-btn danger block" type="button" id="rd-del" data-confirm="This round and its scorecard. You can undo it straight after.">Delete this round</button></div><div style="height:28px"></div>';
    $('#rd-body').innerHTML = html;
    fitRound();
    $$('[data-eh]', $('#rd-body')).forEach(function (b) { b.onclick = function () { openPlay(r, +b.getAttribute('data-eh')); }; });
    $('#rd-copy').onclick = function () { var text = roundText(r); (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).then(function () { UI.toast('Copied. Paste it to anyone'); }, function () { UI.toast('Could not copy here'); }); };
    var go = $('#rd-go'); if (go) go.onclick = function () { if (P.rid === r.id && UI.top() === 'rd') { UI.pop(); renderPlay(); } else openPlay(r); };
    $('#rd-del').onclick = function () {
      var i = S.rounds.indexOf(r); if (i < 0) return;
      S.rounds.splice(i, 1); var wasCur = S.cur === r.id; if (wasCur) S.cur = null; save();
      UI.show('home'); renderAll(); tab(lastTab, true);
      UI.toast('Round deleted', { undo: function () { S.rounds.splice(i, 0, r); if (wasCur) S.cur = r.id; save(); renderAll(); } });
    };
  }
  // a round as words, to send to someone: the score, how it went, and the card
  function roundText(r) {
    var me = r.players[0], t = tally(r, me), o = statsOf([r]), L = [];
    L.push(r.cname + ', ' + dateText(r.date, true) + (r.tee ? ', ' + r.tee.name + ' tees' : ''));
    L.push(nameOf(me) + ': ' + t.gross + ' (' + toPar(t.gross - t.par) + ')' + (r.fmt === 'stab' ? ', ' + t.pts + ' points' : me.ch != null ? ', nett ' + t.net : ''));
    if (matchState(r)) L.push(matchLine(r));
    if (skinsState(r)) { var ks = skinsState(r); L.push('Skins: ' + r.players.map(function (p) { return nameOf(p) + ' ' + ks.won[p.id]; }).join(', ')); }
    var f = []; if (o.pn) f.push(o.putts + ' putts'); if (o.fw.n) f.push(o.fw.hit + '/' + o.fw.n + ' fairways'); if (o.girN) f.push(o.gir + '/' + o.girN + ' greens'); if (f.length) L.push(f.join(', '));
    L.push('');
    L.push('Hole ' + r.holes.map(function (H) { return H.no; }).join(' '));
    L.push('Par  ' + r.holes.map(function (H) { return H.par; }).join(' '));
    r.players.forEach(function (p) { L.push(nameOf(p).split(' ')[0] + ' ' + r.holes.map(function (H, h) { var v = (r.sc[p.id] || [])[h]; return v == null ? '-' : v === 0 ? 'P' : v; }).join(' ') + ' = ' + tally(r, p).gross); });
    return L.join('\\n');
  }
  function resArt(k) {
    return k === 'match' ? '<svg viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="21" fill="var(--accent-soft)"/><path d="M13 31l9-18 9 18" fill="none" stroke="var(--accent)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="22" cy="13" r="3" fill="var(--gold)"/><path d="M16 25h12" stroke="var(--accent)" stroke-width="2.4" stroke-linecap="round"/></svg>'
      : '<svg viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="21" fill="color-mix(in srgb, var(--gold) 20%, var(--surface))"/><ellipse cx="22" cy="29" rx="10" ry="3.6" fill="#c99200"/><ellipse cx="22" cy="25" rx="10" ry="3.6" fill="#e0a400"/><ellipse cx="22" cy="21" rx="10" ry="3.6" fill="#f5c84a"/><ellipse cx="22" cy="17" rx="10" ry="3.6" fill="#ffd970"/></svg>';
  }
  $('#rd-edit').onclick = function () { var r = rById(RD); if (!r) return; if (!r.done && P.rid === r.id && UI.top() === 'rd' && $('#play').classList.contains('is-under')) { UI.pop(); return; } openPlay(r, 0); };

  /* ---------- playing a round ---------- */
  var P = { rid: null, h: 0 };
  function openPlay(r, h) {
    P.rid = r.id; P.h = h == null ? firstEmpty(r) : Math.max(0, Math.min(r.holes.length - 1, h));
    renderPlay(); UI.push('play');
    setTimeout(centreStrip, 60);
  }
  function curR() { return rById(P.rid); }
  function renderPlay(dir) {
    var r = curR(); if (!r) return;
    $('#pl-title').textContent = r.cname + (r.tee ? ' · ' + r.tee.name : '');
    $('#pl-back').innerHTML = icon('back') + '<span>' + (r.done ? 'Round' : 'Home') + '</span>';
    renderStrip(r);
    var el = $('#pl-hole'), sc = $('#pl-scroll'), y = sc.scrollTop;
    el.innerHTML = holeHtml(r, P.h);
    wireHole(r);
    if (dir) { el.classList.remove('gf-from-r', 'gf-from-l'); void el.offsetWidth; el.classList.add(dir > 0 ? 'gf-from-r' : 'gf-from-l'); sc.scrollTop = 0; } else sc.scrollTop = y;
    var last = P.h === r.holes.length - 1, nx = r.holes[P.h + 1];
    $('#pl-prev').disabled = P.h === 0;
    $('#pl-next').innerHTML = r.done ? '<span>Done</span>' : last ? '<span>Finish round</span>' : '<span>Next hole</span><small>Hole ' + nx.no + ' · Par ' + nx.par + (nx.yd ? ' · ' + dist(nx.yd) : '') + '</small>';
  }
  function renderStrip(r) {
    var s = r.sc[r.players[0].id] || [];
    $('#pl-strip').innerHTML = r.holes.map(function (H, h) { var v = s[h]; return '<button type="button" class="gf-sth' + (h === P.h ? ' cur' : '') + '" data-h="' + h + '"><small>' + H.no + '</small><b class="' + (v == null ? 'empty' : '') + '"' + (v > 0 && v - H.par < 0 ? ' style="background:' + (v - H.par <= -2 ? 'var(--gold)' : 'var(--birdie)') + ';color:#fff;border-radius:50%"' : v > 0 && v - H.par >= 2 ? ' style="background:var(--double);color:#fff"' : '') + '>' + (v == null ? '' : v === 0 ? '–' : v) + '</b></button>'; }).join('');
    $$('#pl-strip [data-h]').forEach(function (b) { b.onclick = function () { var to = +b.getAttribute('data-h'); if (to !== P.h) { var d = to > P.h ? 1 : -1; P.h = to; renderPlay(d); centreStrip(); } }; });
  }
  function centreStrip() { var st = $('#pl-strip'), c = $('#pl-strip .cur'); if (!st || !c) return; st.scrollTo({ left: c.offsetLeft - st.clientWidth / 2 + c.offsetWidth / 2, behavior: 'smooth' }); }
  function holeHtml(r, h) {
    var H = r.holes[h], stab = r.fmt === 'stab', me = r.players[0], v = (r.sc[me.id] || [])[h], d = v > 0 ? v - H.par : null;
    var flag = d != null && d < 0 ? '<span class="gf-word ' + dkey(d) + '">' + (v === 1 ? 'Hole in one' : word(d)) + '</span>' : '';
    var html = '<div class="gf-hh"><div class="gf-hno"><small>Hole</small><b>' + H.no + '</b></div><div class="gf-hinfo"><b>Par ' + H.par + '</b>' + (H.yd ? '<span>' + dist(H.yd) + '</span>' : '') + (H.si ? '<span>Stroke index ' + H.si + '</span>' : '') + flag + '</div>' + holeArt(H.par) + '</div>';
    html += '<div class="gf-pls">' + r.players.map(function (p, i) {
      var rc = recv(r, p)[h], x = (r.sc[p.id] || [])[h], lo = H.par === 5 ? H.par - 2 : H.par - 1, nums = [];
      for (var k = lo; k < lo + 6; k++) nums.push(k);
      if (r.fmt === 'match') { var msh = matchShots(r); rc = msh ? msh[i][h] : 0; }
      var shots = rc > 0 ? '<span class="gf-shots">' + rc + ' shot' + (rc === 1 ? '' : 's') + '</span>' : rc < 0 ? '<span class="gf-shots">Gives a shot</span>' : '';
      var pts = stab && x != null ? '<em class="gf-pts">' + holePts(r, p, h, recv(r, p)) + ' pts</em>' : '';
      return '<div class="gf-pl" data-p="' + p.id + '"><div class="gf-pl-top"><i class="gf-av">' + esc(initial(p)) + '</i><b>' + esc(nameOf(p)) + '</b>' + (stab || r.players.length > 1 ? shots : '') + '<span class="gf-sp"></span>' + pts + '<span class="gf-big' + (x == null ? ' none' : '') + '">' + (x == null ? '–' : x === 0 ? 'P' : x) + '</span></div>' +
        '<div class="gf-nums' + (i === 0 ? ' labels' : '') + '"><button type="button" class="gf-step" data-d="-1" aria-label="One fewer">' + icon('minus') + '</button>' + nums.map(function (n) { return '<button type="button" class="gf-n ' + dkey(n - H.par) + (x === n ? ' on' : '') + '" data-n="' + n + '">' + n + (i === 0 ? '<small>' + word(n - H.par) + '</small>' : '') + '</button>'; }).join('') + '<button type="button" class="gf-step" data-d="1" aria-label="One more">' + icon('add') + '</button></div>' +
        (stab || r.fmt === 'match' || r.fmt === 'skins' ? '<button type="button" class="gf-pick' + (x === 0 ? ' on' : '') + '" data-pick>Picked up</button>' : '') + '</div>';
    }).join('') + '</div>';
    var ms = matchState(r);
    if (ms) { var gets = ms.sh[0][h] ? mName(ms.a) : ms.sh[1][h] ? mName(ms.b) : null, gw = gets ? (gets === 'You' ? 'You get' : gets + ' gets') + ' a shot here' : 'No shots on this hole'; html += '<div class="gf-game ' + (ms.up > 0 ? 'up' : ms.up < 0 ? 'down' : '') + '">' + resArt('match') + '<span><b>' + esc(matchLine(r)) + '</b><small>' + esc(gw) + '</small></span></div>'; }
    var ks = skinsState(r);
    if (ks) { var here = ks.per[h], worth = here ? here.v : ks.pot; html += '<div class="gf-game">' + resArt('skins') + '<span><b>' + (here && here.w ? esc(mName(r.players.filter(function (q) { return q.id === here.w; })[0])) + ' won ' + (here.v === 1 ? 'this skin' : 'these ' + here.v + ' skins') : here ? 'Tied: ' + here.v + (here.v === 1 ? ' skin carries' : ' skins carry') + ' on' : 'This hole is worth ' + worth + ' skin' + (worth === 1 ? '' : 's')) + '</b><small>' + r.players.map(function (p) { return esc(mName(p)) + ' ' + ks.won[p.id]; }).join(' · ') + '</small></span></div>'; }
    if (UI.on('detail') && (S.set.putts || S.set.fw || S.set.sand || S.set.pen || S.set.ap)) {
      var parts = [], p = r.pt[h], f = r.fw[h];
      if (S.set.putts) parts.push('<div class="gf-dr"><span class="gf-dl">Putts</span><div class="gf-mini">' + [0, 1, 2, 3, 4].map(function (n) { return '<button type="button" data-putt="' + n + '"' + (p === n ? ' class="on"' : '') + '>' + (n === 4 ? '4+' : n) + '</button>'; }).join('') + '</div></div>');
      if (S.set.fp && S.set.putts && p !== 0) { var fx = (r.fp || [])[h]; parts.push('<div class="gf-dr gf-drw"><span class="gf-dl">First putt</span><div class="gf-mini gf-fpm">' + FPS().map(function (b, i) { return '<button type="button" data-fp="' + i + '"' + (fx === i ? ' class="on"' : '') + '>' + b + '</button>'; }).join('') + '</div></div>'); }
      if (S.set.fw && H.par >= 4) parts.push('<div class="gf-dr"><span class="gf-dl">Tee shot</span><div class="gf-fw">' + [['left', 'Left'], ['hit', 'Fairway'], ['right', 'Right']].map(function (q) { return '<button type="button" data-fw="' + q[0] + '" class="' + q[0] + (f === q[0] ? ' on' : '') + '">' + gi(q[0]) + q[1] + '</button>'; }).join('') + '</div></div>');
      if (S.set.ap && H.par >= 3) { var ax = (r.ap || [])[h]; parts.push('<div class="gf-dr"><span class="gf-dl">' + (H.par === 3 ? 'Tee shot' : 'Approach') + '</span><div class="gf-ap">' + [['long', 'Long'], ['left', 'Left'], ['hit', 'Green'], ['right', 'Right'], ['short', 'Short']].map(function (q) { return '<button type="button" data-ap="' + q[0] + '" class="' + q[0] + (ax === q[0] ? ' on' : '') + '">' + q[1] + '</button>'; }).join('') + '</div></div>'); }
      var ex = [];
      if (S.set.sand) ex.push('<button type="button" class="gf-tog' + (r.sd[h] ? ' on' : '') + '" data-sand>' + gi('sand') + 'In a bunker</button>');
      if (S.set.pen) ex.push('<div class="gf-pen">Penalties <div class="ui-stepper"><button type="button" data-pen="-1" aria-label="One fewer penalty">−</button><b style="padding:0 6px">' + (r.pn[h] || 0) + '</b><button type="button" data-pen="1" aria-label="One more penalty">+</button></div></div>');
      if (ex.length) parts.push('<div class="gf-dr gf-ex">' + ex.join('') + '</div>');
      var tags = [];
      if (v > 0 && p != null) { if (v - p <= H.par - 2) tags.push('<span class="ui-tag good">' + gi('check') + 'Green in regulation</span>'); else if (v <= H.par) tags.push('<span class="ui-tag good">' + gi('check') + 'Up and down</span>'); if (p >= 3) tags.push('<span class="ui-tag warn">Three putts</span>'); }
      if (v > 0 && r.sd[h] && v <= H.par) tags.push('<span class="ui-tag good">' + gi('check') + 'Sand save</span>');
      html += '<div class="gf-det" data-f="detail">' + parts.join('') + (tags.length ? '<div class="gf-tags">' + tags.join('') + '</div>' : '') + '</div>';
    }
    var t = tally(r, me);
    html += '<div class="gf-sec" style="margin-top:22px"><div class="gf-sh"><h2>Round so far</h2><span>' + (t.n ? 'Thru ' + t.n : 'No holes yet') + '</span></div><div class="ui-figures"><div class="ui-figure"><b>' + (t.n ? t.gross : '–') + '</b><span>Strokes</span></div><div class="ui-figure"><b>' + (t.n ? toPar(t.gross - t.par) : '–') + '</b><span>To par</span></div>' + (stab ? '<div class="ui-figure"><b>' + t.pts + '</b><span>Points</span></div>' : me.ch != null ? '<div class="ui-figure"><b>' + (t.n ? t.net : '–') + '</b><span>Nett</span></div>' : '') + '</div></div>';
    return html + '<div style="height:8px"></div>';
  }
  function wireHole(r) {
    var h = P.h, el = $('#pl-hole');
    $$('.gf-pl', el).forEach(function (row) {
      var pid = row.getAttribute('data-p'), s = r.sc[pid], H = r.holes[h];
      $$('[data-n]', row).forEach(function (b) { b.onclick = function () { var n = +b.getAttribute('data-n'); setScore(r, pid, h, s[h] === n ? null : n); }; });
      $$('[data-d]', row).forEach(function (b) { b.onclick = function () { var d = +b.getAttribute('data-d'), v = s[h] > 0 ? s[h] : H.par; setScore(r, pid, h, Math.max(1, Math.min(15, s[h] > 0 ? v + d : v))); }; });
      var pk = $('[data-pick]', row); if (pk) pk.onclick = function () { setScore(r, pid, h, s[h] === 0 ? null : 0); };
    });
    $$('[data-putt]', el).forEach(function (b) { b.onclick = function () { var n = +b.getAttribute('data-putt'); r.pt[h] = r.pt[h] === n ? null : n; save(); renderPlay(); }; });
    $$('[data-fw]', el).forEach(function (b) { b.onclick = function () { var f = b.getAttribute('data-fw'); r.fw[h] = r.fw[h] === f ? null : f; save(); renderPlay(); }; });
    var sd = $('[data-sand]', el); if (sd) sd.onclick = function () { r.sd[h] = r.sd[h] ? 0 : 1; save(); renderPlay(); };
    $$('[data-ap]', el).forEach(function (b) { b.onclick = function () { if (!r.ap) r.ap = r.holes.map(function () { return null; }); var a = b.getAttribute('data-ap'); r.ap[h] = r.ap[h] === a ? null : a; save(); renderPlay(); }; });
    $$('[data-fp]', el).forEach(function (b) { b.onclick = function () { if (!r.fp) r.fp = r.holes.map(function () { return null; }); var q = +b.getAttribute('data-fp'); r.fp[h] = r.fp[h] === q ? null : q; save(); renderPlay(); }; });
    $$('[data-pen]', el).forEach(function (b) { b.onclick = function () { r.pn[h] = Math.max(0, Math.min(9, (r.pn[h] || 0) + +b.getAttribute('data-pen'))); save(); renderPlay(); }; });
  }
  function setScore(r, pid, h, v) {
    r.sc[pid][h] = v; if (!r.done) r.h = h; save();
    renderPlay();
    if (pid === 'me' && v > 0 && v - r.holes[h].par < 0) { var big = $('.gf-pl[data-p="me"] .gf-big'); if (big && big.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) big.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.18)' }, { transform: 'scale(1)' }], { duration: 320, easing: 'cubic-bezier(.3,1.5,.5,1)' }); }
  }
  function go(d) { var r = curR(); if (!r) return; var to = P.h + d; if (to < 0 || to >= r.holes.length) return; P.h = to; if (!r.done) { r.h = to; save(); } renderPlay(d); centreStrip(); }
  $('#pl-prev').onclick = function () { go(-1); };
  $('#pl-next').onclick = function () {
    var r = curR(); if (!r) return;
    if (r.done) { UI.pop(); renderAll(); return; }
    if (P.h < r.holes.length - 1) { go(1); return; }
    var miss = r.holes.filter(function (H, h) { return r.sc.me[h] == null; }).length;
    if (miss) { $('#fin-t').textContent = miss === 1 ? 'One hole has no score for you yet. A round needs every hole to count towards your index.' : miss + ' holes have no score for you yet. A round needs every hole to count towards your index.'; UI.sheet('sh-fin'); return; }
    finish(r);
  };
  $('#fin-go').onclick = function () { UI.close('sh-fin'); var r = curR(); if (r) setTimeout(function () { finish(r); }, 260); };
  $('#fin-back').onclick = function () { UI.close('sh-fin'); var r = curR(); if (!r) return; var to = firstEmpty(r), d = to > P.h ? 1 : -1; P.h = to; renderPlay(d); centreStrip(); };
  $('#pl-back').onclick = function () { UI.pop(); var r = curR(); if (r && r.done) renderRound(); renderAll(); };
  $('#pl-card').innerHTML = gi('card');
  $('#pl-prev').innerHTML = icon('back');
  $('#pl-card').onclick = function () { var r = curR(); if (r) openRound(r); };
  // a swipe across the hole moves to the next or the last one
  (function () {
    var el = $('#pl-hole'), x0 = null, y0 = 0, id = null;
    el.addEventListener('pointerdown', function (e) { if (e.pointerType === 'mouse') return; x0 = e.clientX; y0 = e.clientY; id = e.pointerId; });
    el.addEventListener('pointerup', function (e) { if (x0 == null || e.pointerId !== id) return; var dx = e.clientX - x0, dy = e.clientY - y0; x0 = null; if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.6) go(dx < 0 ? 1 : -1); });
    el.addEventListener('pointercancel', function () { x0 = null; });
  })();

  function finish(r) {
    var before = calcIndex(), prevBest = bestAt(r.cid, r);
    r.done = true; r.end = Date.now(); if (S.cur === r.id) S.cur = null; save();
    renderSum(r, before, prevBest);
    UI.push('sum');
    renderAll();
  }
  function bestAt(cid, skip) { var b = null; doneRounds().forEach(function (q) { if (q === skip || q.cid !== cid) return; var t = tally(q, q.players[0]); if (t.all && q.holes.length === skip.holes.length && (b == null || t.gross < b)) b = t.gross; }); return b; }
  function renderSum(r, before, prevBest) {
    var me = r.players[0], t = tally(r, me), o = statsOf([r]), after = calcIndex(), bests = [];
    var overall = false;
    if (t.all && r.holes.length === 18) { var earlier = doneRounds().filter(function (q) { return q !== r && q.holes.length === 18 && tally(q, q.players[0]).all; }); var lowest = earlier.reduce(function (a, q) { var g = tally(q, q.players[0]).gross; return a == null || g < a ? g : a; }, null); if (earlier.length && t.gross < lowest) { overall = true; bests.push(['Your best round yet', 'Your lowest score for 18 holes, by ' + (lowest - t.gross)]); } var broke = [80, 90, 100].filter(function (b) { return t.gross < b && (lowest == null || lowest >= b); })[0]; if (broke) bests.push(['You broke ' + broke, lowest == null ? 'In your first full round here' : 'For the first time']); }
    if (!overall && t.all && prevBest != null && t.gross < prevBest) bests.push(['Your best round at ' + r.cname, 'Beat your ' + prevBest + ' by ' + (prevBest - t.gross)]);
    if (o.dist[0]) bests.push([o.dist[0] === 1 ? 'An eagle' : o.dist[0] + ' eagles', 'Two under on a hole']);
    if (r.holes.some(function (H, h) { return r.sc.me[h] === 1; })) bests.push(['A hole in one', 'Ace']);
    var aw0 = awards(r), aw1 = awards(), seen = bests.map(function (b) { return b[0]; }).join(' ');
    AW.forEach(function (m) { if (aw1[m[0]] === r && !aw0[m[0]] && !(m[0] === 'ace' && /hole in one/i.test(seen)) && !(/^b\\d/.test(m[0]) && /broke/i.test(seen)) && !(m[0] === 'eag' && /eagle/i.test(seen))) bests.push(['New award: ' + m[1], m[3]]); });
    var idxLine = '';
    if (UI.on('hcp') && diffOf(r) != null) {
      idxLine = after != null ? (before != null && before !== after ? 'Your index goes from ' + hcpText(before) + ' to ' + hcpText(after) + '.' : 'Your index is ' + hcpText(after) + '.') : (3 - countable().length) + ' more full round' + (3 - countable().length === 1 ? '' : 's') + ' for your first index.';
      idxLine = '<div class="gf-note" data-f="hcp">' + gi('check') + '<span>' + idxLine + ' This round’s differential is ' + f1(diffOf(r)) + '.</span></div>';
    }
    var figs = [];
    if (r.fmt === 'stab') figs.push([t.pts, 'Points']);
    if (UI.on('detail')) { if (S.set.putts && o.pn) figs.push([o.putts, 'Putts']); if (S.set.fw && o.fw.n) figs.push([o.fw.hit + '/' + o.fw.n, 'Fairways']); if (o.girN) figs.push([o.gir + '/' + o.girN, 'Greens']); }
    var html = '<div class="gf-sum" style="padding-top:calc(var(--safe-top) + 24px)"><svg class="gf-sum-art" viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="56" fill="#e0eee6"/><ellipse cx="60" cy="86" rx="38" ry="12" fill="#86c99b"/><ellipse cx="66" cy="87" rx="4.6" ry="2" fill="#14201a" fill-opacity=".55"/><path d="M66 87V26" stroke="#14201a" stroke-width="2.6" stroke-linecap="round"/><path d="M67 27l28 9-28 9.6z" fill="#e0a400"/><circle cx="46" cy="84" r="4.4" fill="#fff" stroke="#c8d3cc"/></svg>' +
      '<h1 class="ui-largetitle">Round done</h1><p>' + esc(r.cname) + ' · ' + esc(dateText(r.date)) + '</p></div>' +
      '<div class="gf-rhero" style="justify-content:center"><strong>' + t.gross + '</strong><div><b>' + toPar(t.gross - t.par) + '</b><span>' + (me.ch != null ? 'Nett ' + t.net : r.holes.length + ' holes') + '</span></div></div>' + idxLine +
      (matchState(r) ? '<div class="gf-res">' + resArt('match') + '<span><b>' + esc(matchLine(r)) + '</b><small>Match play against ' + esc(mName(r.players[1])) + '</small></span></div>' : '') +
      (skinsState(r) ? '<div class="gf-res">' + resArt('skins') + '<span><b>Skins</b><small>' + r.players.map(function (p) { return esc(mName(p)) + ' ' + skinsState(r).won[p.id]; }).join(' · ') + '</small></span></div>' : '');
    if (figs.length) html += '<div class="gf-sec" style="margin-top:22px"><div class="ui-figures">' + figs.map(function (x) { return '<div class="ui-figure"><b>' + x[0] + '</b><span>' + x[1] + '</span></div>'; }).join('') + '</div></div>';
    if (bests.length) html += '<div class="gf-sec" style="margin-top:22px"><div class="gf-bests">' + bests.map(function (b) { return '<div class="gf-best">' + medalSvg(true, 'b') + '<span><b>' + esc(b[0]) + '</b><small>' + esc(b[1]) + '</small></span></div>'; }).join('') + '</div></div>';
    html += '<div class="gf-sec" style="margin-top:22px">' + brkHtml(o) + '</div>';
    if (r.players.length > 1) html += '<div class="gf-sec"><div class="gf-sh"><h2>Everyone</h2></div><div class="gf-dlist">' + r.players.map(function (p) { var q = tally(r, p); return '<div class="gf-dr2"><span>' + esc(nameOf(p)) + '</span>' + (r.fmt === 'stab' ? '<span class="ui-tag">' + q.pts + ' pts</span>' : '<span></span>') + '<b>' + q.gross + '</b></div>'; }).join('') + '</div></div>';
    html += '<div class="gf-act"><button class="ui-btn block" type="button" id="sum-done">Done</button><button class="ui-btn gray block" type="button" id="sum-card">See the scorecard</button></div><div style="height:calc(28px + var(--safe-bottom))"></div>';
    $('#sum-body').innerHTML = html;
    $('#sum-done').onclick = function () { UI.show('home'); tab('home', true); };
    $('#sum-card').onclick = function () { RD = r.id; renderRound(); UI.show('home'); tab('rds', true); UI.push('rd'); };
  }

  /* ---------- starting a round ---------- */
  var ST = null;
  function coursesByUse() { return S.courses.slice().sort(function (a, b) { return (b.last || 0) - (a.last || 0); }); }
  function anyCourse() { return { id: 'any', name: 'A par 72 course', n: 18, holes: LAYOUT[72].map(function (p, i) { return { par: p, si: SI72[i], yd: null }; }), tees: [] }; }
  function openStart(cid) {
    var cur = rById(S.cur); if (cur) { openPlay(cur); return; }
    var cs = coursesByUse();
    ST = { cid: cid || (cs[0] ? cs[0].id : 'any'), tee: null, part: 'all', fmt: UI.on('stab') ? S.set.fmt : 'stroke', players: [{ me: true, idx: myIndex() }], when: 'today', date: today() };
    pickTee(); renderStart(); UI.sheet('sh-start');
  }
  function stCourse() { return ST.cid === 'any' ? anyCourse() : cById(ST.cid); }
  // the games that fit the players: Stableford on its own too, match play for two, skins for two to four
  function fmtsFor(n) {
    var f = [['stroke', 'Stroke play', 'Stroke']];
    if (UI.on('stab')) f.push(['stab', 'Stableford', 'Stableford']);
    if (UI.on('party') && n === 2) f.push(['match', 'Match play', 'Match']);
    if (UI.on('party') && n >= 2) f.push(['skins', 'Skins', 'Skins']);
    return f;
  }
  var FMT_SAY = { stroke: 'Every shot counts, added up over the round.', stab: 'Points on each hole against your nett par: 2 for a nett par, 3 for a nett birdie, none for a nett double.', match: 'Win holes, not strokes. The higher handicap gets the difference in shots, on the hardest holes.', skins: 'The lowest nett score wins the hole. A tie carries the skin to the next one.' };
  function pickTee() { var c = stCourse(); ST.tee = c && c.tees && c.tees.length ? (c.lastTee && c.tees.some(function (t) { return t.id === c.lastTee; }) ? c.lastTee : c.tees[0].id) : null; if (!c || c.n !== 18) ST.part = 'all'; }
  function renderStart() {
    var c = stCourse(), cs = coursesByUse(), html = '';
    html += '<div class="gf-lab" style="margin-top:6px">Course</div>' + cs.slice(0, 6).map(function (x) { return '<button type="button" class="gf-opt' + (ST.cid === x.id ? ' on' : '') + '" data-sc="' + x.id + '"><span><b>' + esc(x.name) + '</b><small>Par ' + x.holes.reduce(function (a, H) { return a + H.par; }, 0) + ' · ' + x.n + ' holes' + (x.place ? ' · ' + esc(x.place) : '') + '</small></span><i class="rad"></i></button>'; }).join('') +
      '<button type="button" class="gf-opt' + (ST.cid === 'any' ? ' on' : '') + '" data-sc="any"><span><b>Somewhere else</b><small>Scored as a par 72 course</small></span><i class="rad"></i></button>' +
      '<button type="button" class="gf-opt" id="st-newc">' + icon('add') + '<span><b>Add a course</b><small>Its pars and stroke index, from the scorecard</small></span></button>';
    if (c && c.tees && c.tees.length) html += '<div class="gf-lab">Tees</div><div class="ui-chips gf-tchip">' + c.tees.map(function (t) { return '<button type="button" class="ui-chip' + (ST.tee === t.id ? ' on' : '') + '" data-tee="' + t.id + '"><i class="gf-tdot" style="background:' + esc(t.col) + '"></i>' + esc(t.name) + '</button>'; }).join('') + '</div>';
    if (c && c.n === 18) html += '<div class="gf-lab">Holes</div><div class="ui-seg" id="st-part"><button type="button" data-v="all"' + (ST.part === 'all' ? ' class="on"' : '') + '>18 holes</button><button type="button" data-v="front"' + (ST.part === 'front' ? ' class="on"' : '') + '>Front 9</button><button type="button" data-v="back"' + (ST.part === 'back' ? ' class="on"' : '') + '>Back 9</button></div>';
    var fm = fmtsFor(ST.players.length); if (fm.map(function (x) { return x[0]; }).indexOf(ST.fmt) < 0) ST.fmt = 'stroke';
    if (fm.length > 1) html += '<div class="gf-lab">Scoring</div><div class="ui-seg" id="st-fmt2">' + fm.map(function (x) { return '<button type="button" data-v="' + x[0] + '"' + (ST.fmt === x[0] ? ' class="on"' : '') + '>' + (fm.length > 2 ? x[2] : x[1]) + '</button>'; }).join('') + '</div><p class="gf-fmtsay">' + FMT_SAY[ST.fmt] + '</p>';
    html += '<div class="gf-lab">' + (UI.on('party') ? 'Players' : 'Your handicap') + '</div>' + ST.players.map(function (p, i) {
      return '<div class="gf-prow" data-i="' + i + '"><i class="gf-av" style="' + (i === 0 ? 'background:var(--accent);color:#fff' : '') + '">' + esc(i === 0 ? (myName() === 'You' ? 'Y' : myName()[0].toUpperCase()) : ((p.name || '?').trim()[0] || '?').toUpperCase()) + '</i>' + (i === 0 ? '<span class="me">' + esc(myName()) + '</span>' : '<input enterkeyhint="done" type="text" maxlength="20" data-pn value="' + esc(p.name || '') + '" placeholder="Name">') + '<input enterkeyhint="done" class="hc" type="text" inputmode="decimal" maxlength="5" data-ph value="' + (p.idx == null ? '' : esc(hcpText(p.idx))) + '" placeholder="Hcp" aria-label="Handicap index">' + (i === 0 ? '<span></span>' : '<button type="button" class="x" data-px aria-label="Remove">' + icon('close') + '</button>') + '</div>';
    }).join('') + '<div class="gf-hcap" style="text-align:left;margin:2px 0 0 42px">Handicap index, for the shots each player gets</div>';
    if (ST.players.length < 4) {
      var used = ST.players.map(function (p) { return (p.name || '').trim().toLowerCase(); }), mates = S.mates.filter(function (m) { return used.indexOf(m.toLowerCase()) < 0; }).slice(0, 4);
      html += '<div data-f="party"><div class="ui-chips" style="margin-top:12px">' + mates.map(function (m) { return '<button type="button" class="ui-chip" data-mate="' + esc(m) + '">' + icon('add') + esc(m) + '</button>'; }).join('') + '<button type="button" class="ui-chip" id="st-addp">' + icon('add') + 'Add a player</button></div></div>';
    }
    html += '<div class="gf-lab">When</div><div class="ui-chips"><button type="button" class="ui-chip' + (ST.when === 'today' ? ' on' : '') + '" data-when="today">Today</button><button type="button" class="ui-chip' + (ST.when === 'yday' ? ' on' : '') + '" data-when="yday">Yesterday</button><button type="button" class="ui-chip' + (ST.when === 'other' ? ' on' : '') + '" data-when="other">Another day</button></div>' + (ST.when === 'other' ? '<input class="ui-input" type="date" id="st-date" value="' + ST.date + '" max="' + today() + '" style="margin-top:10px">' : '');
    html += '<div class="gf-sbtn"><button class="ui-btn block" type="button" id="go-start">' + gi('flag') + 'Start round</button></div>';
    var body = $('#start-body'), y = body.parentNode.scrollTop; body.innerHTML = html; body.parentNode.scrollTop = y;
    $$('[data-sc]', body).forEach(function (b) { b.onclick = function () { ST.cid = b.getAttribute('data-sc'); pickTee(); renderStart(); }; });
    $('#st-newc').onclick = function () { UI.close('sh-start'); setTimeout(function () { openEditor(null, 'start'); }, 240); };
    $$('[data-tee]', body).forEach(function (b) { b.onclick = function () { ST.tee = b.getAttribute('data-tee'); renderStart(); }; });
    $$('#st-part [data-v]', body).forEach(function (b) { b.onclick = function () { ST.part = b.getAttribute('data-v'); renderStart(); }; });
    $$('#st-fmt2 [data-v]', body).forEach(function (b) { b.onclick = function () { ST.fmt = b.getAttribute('data-v'); renderStart(); }; });
    $$('.gf-prow', body).forEach(function (row) {
      var i = +row.getAttribute('data-i'), p = ST.players[i], nm = $('[data-pn]', row), hc = $('[data-ph]', row), x = $('[data-px]', row);
      if (nm) nm.oninput = function () { p.name = nm.value; };
      hc.oninput = function () { p.idx = num(hc.value.trim().replace(/^\\+/, '-')); };
      if (x) x.onclick = function () { ST.players.splice(i, 1); renderStart(); };
    });
    $$('[data-mate]', body).forEach(function (b) { b.onclick = function () { var m = b.getAttribute('data-mate'), was = (S.mateIdx || {})[m.toLowerCase()]; ST.players.push({ name: m, idx: was == null ? null : was }); renderStart(); }; });
    var ap = $('#st-addp'); if (ap) ap.onclick = function () { ST.players.push({ name: '', idx: null }); renderStart(); var rows = $$('.gf-prow [data-pn]', body); if (rows.length) rows[rows.length - 1].focus(); };
    $$('[data-when]', body).forEach(function (b) { b.onclick = function () { ST.when = b.getAttribute('data-when'); var d = new Date(); if (ST.when === 'yday') d.setDate(d.getDate() - 1); if (ST.when !== 'other') ST.date = ymd(d); renderStart(); }; });
    var dt = $('#st-date'); if (dt) dt.onchange = function () { if (dt.value) ST.date = dt.value > today() ? today() : dt.value; };
    $('#go-start').onclick = startRound;
  }
  $('#go-start2').onclick = function () { startRound(); };
  function startRound() {
    var c = stCourse(); if (!c) return;
    var blank = $$('#start-body [data-pn]').filter(function (el) { return !el.value.trim(); })[0];
    if (blank) { UI.need(blank, 'Add their name, or remove them'); return; }
    var players = ST.players.map(function (p) { return { me: !!p.me, name: p.name, idx: p.idx }; });
    var fmt = fmtsFor(players.length).map(function (x) { return x[0]; }).indexOf(ST.fmt) >= 0 ? ST.fmt : 'stroke';
    var r = newRound(c, ST.tee, ST.part, fmt, players, ST.date);
    if (c.id === 'any') r.cid = 'any';
    S.rounds.push(r); S.cur = r.id;
    if (c.id !== 'any') { c.last = Date.now(); c.lastTee = ST.tee; }
    S.mateIdx = S.mateIdx || {};
    players.slice(1).forEach(function (p) { var n = (p.name || '').trim(); if (!n) return; S.mates = [n].concat(S.mates.filter(function (m) { return m.toLowerCase() !== n.toLowerCase(); })).slice(0, 8); if (p.idx != null) S.mateIdx[n.toLowerCase()] = p.idx; });
    save(); UI.close('sh-start'); renderAll();
    setTimeout(function () { openPlay(r, 0); }, 200);
  }

  /* ---------- measuring a shot with the phone's GPS (the position stays on the phone) ---------- */
  var M = null;
  function hav(a, b) { var R = 6371000, k = Math.PI / 180, dLa = (b[0] - a[0]) * k, dLo = (b[1] - a[1]) * k, x = Math.sin(dLa / 2) * Math.sin(dLa / 2) + Math.cos(a[0] * k) * Math.cos(b[0] * k) * Math.sin(dLo / 2) * Math.sin(dLo / 2); return 2 * R * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x)); }
  function openMeasure() {
    if (!canGps) return;
    M = { o: null, cur: null, acc: null, st: 'wait', club: S.shots[0] && S.shots[0].club || 'dr' };
    renderMeas(); UI.sheet('sh-meas');
    try { host.location.start(onFix); } catch (e) { M.st = 'off'; renderMeas(); }
  }
  function onFix(v) {
    if (!M) return;
    if (!v || v.error) { M.st = v && v.error === 'denied' ? 'denied' : 'lost'; renderMeas(); return; }
    M.cur = [v.lat, v.lon]; M.acc = v.acc; M.st = v.acc > 25 ? 'rough' : 'ok'; renderMeas();
  }
  function renderMeas() {
    if (!M) return;
    var yd = M.o && M.cur ? hav(M.o, M.cur) * 1.09361 : null, u = S.set.units === 'm' ? 'metres' : 'yards', shown = yd == null ? null : Math.round(S.set.units === 'm' ? yd * 0.9144 : yd);
    var st = M.st === 'denied' ? 'Location is off for this app' : M.st === 'lost' ? 'Looking for GPS…' : M.st === 'wait' ? 'Finding where you are…' : M.st === 'rough' ? 'GPS is rough here: give it a moment' : 'Accurate to about ' + Math.round((M.acc || 5) * 1.09) + ' yd';
    var html = '<div class="gf-meas">';
    if (!M.o) html += '<strong>' + gi('ball').replace('class="ui-i"', 'style="width:80px;height:80px;color:var(--accent)"') + '</strong><span>Stand by your ball</span><p>Tap below where your ball is now. Then walk to where it lands, and the distance shows here.</p><button class="ui-btn block" type="button" id="m-mark"' + (M.cur ? '' : ' disabled') + '>My ball is here</button>';
    else html += '<strong>' + (shown == null ? '0' : shown) + '</strong><span>' + u + '</span><p>Walk to your ball. The distance is a straight line from where you marked it.</p><div class="ui-chips scroll gf-mclubs">' + S.bag.filter(function (b) { return b.on; }).map(function (b) { return '<button type="button" class="ui-chip' + (M.club === b.id ? ' on' : '') + '" data-mc="' + b.id + '">' + clubOf(b.id)[1] + '</button>'; }).join('') + '</div><button class="ui-btn block" type="button" id="m-save"' + (shown ? '' : ' disabled') + '>Keep this shot</button><button class="ui-btn gray block" type="button" id="m-again" style="margin-top:10px">Start again</button>';
    html += '<div class="gf-gps"><i class="' + (M.st === 'ok' ? 'ok' : '') + '"></i>' + st + '</div></div>';
    $('#meas-body').innerHTML = html;
    var mk = $('#m-mark'); if (mk) mk.onclick = function () { M.o = M.cur; renderMeas(); };
    $$('[data-mc]', $('#meas-body')).forEach(function (b) { b.onclick = function () { M.club = M.club === b.getAttribute('data-mc') ? null : b.getAttribute('data-mc'); renderMeas(); }; });
    var sv = $('#m-save'); if (sv) sv.onclick = function () { var r = curR(); S.shots.unshift({ yd: Math.round(yd), at: Date.now(), h: r ? r.holes[P.h].no : null, club: M.club || null }); S.shots = S.shots.slice(0, 300); save(); UI.toast(dist(yd) + (M.club ? ' with your ' + clubOf(M.club)[1].toLowerCase() : '') + ' kept'); M.o = null; renderMeas(); };
    var ag = $('#m-again'); if (ag) ag.onclick = function () { M.o = null; renderMeas(); };
  }
  new MutationObserver(function () { if ($('#sh-meas').hidden && M) { M = null; try { host.location.stop(); } catch (e) { /* fine */ } } }).observe($('#sh-meas'), { attributes: true, attributeFilter: ['hidden'] });
  if (canGps) { $('#pl-meas').innerHTML = gi('measure'); $('#pl-meas').onclick = openMeasure; } else $('#pl-meas').remove();

  /* ---------- stats ---------- */
  function medalSvg(on, k) {
    var c1 = on ? '#e0a400' : '#b8c2bb', c2 = on ? '#f5c84a' : '#d4dbd6';
    return '<svg viewBox="0 0 62 70" aria-hidden="true"><path d="M20 2h9l-5 22h-9zM33 2h9l2 22h-9z" fill="' + (on ? '#1c6b45' : '#c3ccc6') + '"/><circle cx="31" cy="42" r="21" fill="' + c1 + '"/><circle cx="31" cy="42" r="15.5" fill="' + c2 + '"/>' + (k === 'b' ? '<path d="M31 32l3 6.2 6.8 1-5 4.8 1.2 6.8-6-3.2-6 3.2 1.2-6.8-5-4.8 6.8-1z" fill="#fff"/>' : '<text x="31" y="47.5" text-anchor="middle" font-family="-apple-system,system-ui,sans-serif" font-weight="800" font-size="' + (String(k).length > 2 ? 11 : 14) + '" fill="#fff">' + esc(k) + '</text>') + '</svg>';
  }
  // first putt lengths, in feet or metres
  function FPB() { return S.set.units === 'm' ? ['Under 1 m', '1 to 2 m', '2 to 3 m', '3 to 6 m', 'Over 6 m'] : ['Under 3 ft', '3 to 6 ft', '6 to 10 ft', '10 to 20 ft', 'Over 20 ft']; }
  function FPS() { return S.set.units === 'm' ? ['<1 m', '1–2', '2–3', '3–6', '6 m+'] : ['<3 ft', '3–6', '6–10', '10–20', '20 ft+']; }

  // Averages for amateur golfers at three handicaps, from published shot-tracking data (2025); 5 and 15 sit between.
  var BENCH = { 0: { fw: 50, gir: 59, ud: 54, ss: 37, putts: 29.9, three: 0.54, bird: 2.34, dbl: 0.27 }, 10: { fw: 48, gir: 32, ud: 39, ss: 20, putts: 31.2, three: 1.26, bird: 0.72, dbl: 2.88 }, 20: { fw: 45, gir: 14, ud: 31, ss: 15, putts: 33.4, three: 2.34, bird: 0.36, dbl: 6.66 } };
  function bench(h) { if (BENCH[h]) return BENCH[h]; var lo = h < 10 ? 0 : 10, hi = lo + 10, f = (h - lo) / 10, o = {}; Object.keys(BENCH[0]).forEach(function (k) { o[k] = BENCH[lo][k] + (BENCH[hi][k] - BENCH[lo][k]) * f; }); return o; }
  function vsTarget() { if (S.set.vs != null) return S.set.vs; var ix = myIndex(); if (ix == null) return 20; return Math.max(0, Math.min(20, Math.round(ix / 5) * 5 - 5)); }
  // where shots go, against golfers at the handicap you aim for: each gap is set against the gap between scratch and 20
  var AREAS = { tee: 'Driving', app: 'Approach shots', short: 'Short game', putt: 'Putting' };
  function vsRows(o, b) {
    var R = [], per = function (n) { return o.holes ? n / o.holes * 18 : null; };
    if (o.fw.n) R.push(['Fairways hit', pct(o.fw.hit, o.fw.n), b.fw, '%', 1, 'tee', 5]);
    if (o.girN) R.push(['Greens in regulation', pct(o.gir, o.girN), b.gir, '%', 1, 'app', 45]);
    if (o.scrN) R.push(['Up and downs', pct(o.scr, o.scrN), b.ud, '%', 1, 'short', 23]);
    if (o.sandN >= 3) R.push(['Sand saves', pct(o.sand, o.sandN), b.ss, '%', 1, 'short', 22]);
    if (o.pn) R.push(['Putts a round', o.putts / o.pn * 18, b.putts, '', -1, 'putt', 3.5]);
    if (o.pn) R.push(['Three-putts a round', o.three / o.pn * 18, b.three, '', -1, 'putt', 1.8]);
    if (o.holes >= 18) R.push(['Birdies a round', per(o.dist[0] + o.dist[1]), b.bird, '', 1, 'app', 2]);
    if (o.holes >= 18) R.push(['Doubles or worse a round', per(o.dist[4] + o.dist[5]), b.dbl, '', -1, 'short', 6.4]);
    return R;
  }
  function weakest(o) {
    var b = bench(vsTarget()), sc = {}, top = null;
    vsRows(o, b).forEach(function (x) { if (x[1] == null) return; var gap = (x[2] - x[1]) * x[4] / x[6]; if (sc[x[5]] == null || gap > sc[x[5]].g) sc[x[5]] = { g: gap, row: x }; });
    Object.keys(sc).forEach(function (k) { if (!top || sc[k].g > sc[top].g) top = k; });
    return top && sc[top].g > 0.08 ? { area: top, row: sc[top].row } : null;
  }
  function vsHtml(o) {
    var h = vsTarget(), b = bench(h), R = vsRows(o, b); if (!R.length) return '';
    var nice = function (v, u) { return v == null ? '–' : u === '%' ? Math.round(v) + '%' : (Math.round(v * 10) / 10).toFixed(1); };
    return '<div class="gf-sec" data-f="stats"><div class="gf-sh"><h2>Against golfers off ' + h + '</h2></div><div class="ui-pad" style="margin-bottom:12px"><div class="ui-seg" id="st-vs">' + [0, 5, 10, 15, 20].map(function (x) { return '<button type="button" data-v="' + x + '"' + (x === h ? ' class="on"' : '') + '>' + (x === 0 ? 'Scratch' : x) + '</button>'; }).join('') + '</div></div><div class="gf-dlist">' +
      R.map(function (x) { var better = x[1] == null ? null : (x[1] - x[2]) * x[4] >= 0, w = x[1] == null ? 0 : Math.max(4, Math.min(100, x[1] / Math.max(x[1], x[2]) * 100)), w2 = Math.max(4, Math.min(100, x[2] / Math.max(x[1] || 0, x[2]) * 100)); return '<div class="gf-vs"><span>' + x[0] + '</span><span class="bars"><i class="me" style="width:' + w.toFixed(0) + '%"></i><i class="them" style="width:' + w2.toFixed(0) + '%"></i></span><b class="' + (better == null ? '' : better ? 'good' : 'bad') + '">' + nice(x[1], x[3]) + '<small>' + nice(x[2], x[3]) + '</small></b></div>'; }).join('') +
      '</div><div class="gf-vskey"><span><i class="me"></i>You</span><span><i class="them"></i>Golfers off ' + h + '</span></div><p class="gf-explain">Averages for amateur golfers at each handicap, from published shot-tracking data.</p></div>';
  }
  function wireVs(el) { $$('#st-vs [data-v]', el).forEach(function (b) { b.onclick = function () { S.set.vs = +b.getAttribute('data-v'); save(); renderStats(); }; }); }

  // practice: drills for each part of the game, written for this app, with every session kept
  var DRILLS = [
    { id: 'clock', area: 'putt', name: 'Round the clock', of: 18, how: 'Put six balls in a circle 3 feet from a hole, then six at 4 feet and six at 5 feet. Hole as many as you can.', why: 'Short putts come up on almost every hole. Making them feel easy saves shots every round.' },
    { id: 'ladder', area: 'putt', name: 'Lag ladder', of: 9, how: 'Putt three balls each from 20, 30 and 40 feet. Count the ones that finish within a putter’s length of the hole.', why: 'Long putts that finish close are how three-putts stop.' },
    { id: 'updown', area: 'short', name: 'Up and down nine', of: 9, how: 'Drop nine balls in different spots round a green, some on tight lies and some in the rough. Chip and putt each one, and count the ones you get down in two.', why: 'It is the scrambling you need when you miss a green, with a little pressure on.' },
    { id: 'towel', area: 'short', name: 'Landing spot', of: 10, how: 'Lay a towel a few paces onto the green and chip ten balls to land on it.', why: 'Chipping to a spot, not at the hole, is what makes your distance control repeat.' },
    { id: 'sand', area: 'short', name: 'Out first time', of: 10, how: 'Hit ten bunker shots from a good lie. Count the ones that finish on the green.', why: 'Getting out first time is worth more than getting close.' },
    { id: 'wedge', area: 'app', name: 'Wedge ladder', of: 9, how: 'Hit three balls each to targets at 50, 75 and 100 yards. Count the ones that finish within ten yards of the target.', why: 'Many approaches come from inside 100 yards. Knowing your wedge distances turns them into chances.' },
    { id: 'irons', area: 'app', name: 'Nine at a flag', of: 9, how: 'Pick a flag at your 7-iron distance and hit nine balls, with your full routine on each one. Count the ones that would have found a green about 30 yards wide.', why: 'One ball at a time, with a routine, is how the range carries over to the course.' },
    { id: 'fairway', area: 'tee', name: 'Fairway finder', of: 14, how: 'Choose two markers on the range about 30 yards apart as your fairway. Hit fourteen drives, one for each hole of a round, and count the ones that finish between them.', why: 'Fourteen drives is a round of tee shots, so the count is your fairways for the day.' },
    { id: 'tempo', area: 'tee', name: 'Three-quarter drives', of: 10, how: 'Hit ten drives at about three-quarter effort to the same fairway. Count the ones in play.', why: 'Swinging too hard costs more fairways than it gains yards. Find the speed you can keep in play.' }
  ];
  function drill(id) { return DRILLS.filter(function (d) { return d.id === id; })[0] || null; }
  function pracHtml(o) {
    var wk = weakest(o), picks = wk ? DRILLS.filter(function (d) { return d.area === wk.area; }).slice(0, 2) : DRILLS.slice(0, 2), recent = S.prac.slice(0, 3);
    var dRow = function (d) { var mine = S.prac.filter(function (x) { return x.d === d.id; }), best = mine.reduce(function (a, x) { return Math.max(a, x.n); }, -1); return '<button type="button" class="gf-dr2 gf-drill" data-drill="' + d.id + '" style="width:100%;text-align:left;color:var(--ink)"><span>' + esc(d.name) + '<small>' + AREAS[d.area] + ' · out of ' + d.of + '</small></span><span></span><b>' + (best >= 0 ? best + '/' + d.of : icon('forward')) + '</b></button>'; };
    return '<div class="gf-sec" data-f="stats"><div class="gf-sh"><h2>Practice</h2><button type="button" id="st-drills">All drills</button></div>' +
      (wk ? '<div class="gf-note">' + icon('target') + '<span><b>' + AREAS[wk.area] + ' first.</b> ' + esc(wk.row[0]) + ': ' + (wk.row[3] === '%' ? Math.round(wk.row[1]) + '% against ' + Math.round(wk.row[2]) + '%' : (Math.round(wk.row[1] * 10) / 10).toFixed(1) + ' against ' + (Math.round(wk.row[2] * 10) / 10).toFixed(1)) + ' for golfers off ' + vsTarget() + '.</span></div>' : '') +
      '<div class="gf-dlist" style="margin-top:12px">' + picks.map(dRow).join('') + '</div>' +
      (recent.length ? '<div class="gf-lab" style="margin:18px var(--side) 8px">Lately</div><div class="gf-dlist">' + recent.map(function (x) { var d = drill(x.d); return d ? '<div class="gf-dr2"><span>' + esc(d.name) + '<small>' + esc(dateText(ymd(new Date(x.at)))) + '</small></span><span></span><b>' + x.n + '/' + x.of + '</b></div>' : ''; }).join('') + '</div>' : '') + '</div>';
  }
  var DR = null;
  function openDrill(id) { var d = drill(id); if (!d) return; DR = { d: d, n: Math.round(d.of / 2) }; renderDrill(); UI.sheet('sh-drill'); }
  function renderDrill() {
    var d = DR.d, mine = S.prac.filter(function (x) { return x.d === d.id; }), best = mine.reduce(function (a, x) { return Math.max(a, x.n); }, -1);
    $('#dr-t').textContent = d.name;
    $('#dr-body').innerHTML = '<p class="gf-dhow">' + esc(d.how) + '</p><p class="gf-explain" style="margin:8px 0 0">' + esc(d.why) + '</p>' +
      '<div class="gf-dscore"><button type="button" data-dn="-1" aria-label="One fewer">' + icon('minus') + '</button><span><b>' + DR.n + '</b><small>out of ' + d.of + '</small></span><button type="button" data-dn="1" aria-label="One more">' + icon('add') + '</button></div>' +
      '<button class="ui-btn block" type="button" id="dr-save">Save this session</button>' +
      (mine.length ? '<div class="gf-lab">Your sessions' + (best >= 0 ? ', best ' + best + ' of ' + d.of : '') + '</div><div class="gf-dhist">' + mine.slice(0, 10).reverse().map(function (x) { return '<span title="' + x.n + '"><i style="height:' + Math.max(6, Math.round(x.n / d.of * 100)) + '%"></i><small>' + x.n + '</small></span>'; }).join('') + '</div>' : '') + '<div style="height:10px"></div>';
    $$('[data-dn]', $('#dr-body')).forEach(function (b) { b.onclick = function () { DR.n = Math.max(0, Math.min(d.of, DR.n + +b.getAttribute('data-dn'))); renderDrill(); }; });
    $('#dr-save').onclick = function () { S.prac.unshift({ id: uid(), d: d.id, n: DR.n, of: d.of, at: Date.now() }); S.prac = S.prac.slice(0, 300); save(); UI.close('sh-drill'); renderStats(); UI.toast(DR.n + ' of ' + d.of + ' saved' + (best >= 0 && DR.n > best ? '. Your best yet' : '')); };
  }
  function openDrills() {
    $('#dl-body').innerHTML = ['putt', 'short', 'app', 'tee'].map(function (a) { return '<div class="gf-lab">' + AREAS[a] + '</div><div class="gf-dlist" style="margin:0">' + DRILLS.filter(function (d) { return d.area === a; }).map(function (d) { var mine = S.prac.filter(function (x) { return x.d === d.id; }); return '<button type="button" class="gf-dr2" data-drill="' + d.id + '" style="width:100%;text-align:left;color:var(--ink)"><span>' + esc(d.name) + '<small>' + (mine.length ? mine.length + ' session' + (mine.length === 1 ? '' : 's') + ', last ' + mine[0].n + '/' + d.of : 'Out of ' + d.of) + '</small></span><span></span><b>' + icon('forward') + '</b></button>'; }).join('') + '</div>'; }).join('') + '<div style="height:14px"></div>';
    $$('#dl-body [data-drill]').forEach(function (b) { b.onclick = function () { UI.close('sh-drills'); var id = b.getAttribute('data-drill'); setTimeout(function () { openDrill(id); }, 260); }; });
    UI.sheet('sh-drills');
  }
  function wirePrac(el) { $$('[data-drill]', el).forEach(function (b) { b.onclick = function () { openDrill(b.getAttribute('data-drill')); }; }); var a = $('#st-drills'); if (a) a.onclick = openDrills; }

  // the clubs: what is typed in, or the average of the shots measured with each
  function clubOf(id) { return CLUBS.filter(function (c) { return c[0] === id; })[0]; }
  function clubDist(b) { var ms = S.shots.filter(function (x) { return x.club === b.id; }); var avg = ms.length ? ms.reduce(function (a, x) { return a + x.yd; }, 0) / ms.length : null, lng = ms.reduce(function (a, x) { return Math.max(a, x.yd); }, 0) || null; return { typ: b.yd || (avg ? Math.round(avg) : null), avg: avg ? Math.round(avg) : null, long: lng, n: ms.length }; }
  function clubsHtml() {
    var on = S.bag.filter(function (b) { return b.on; }).map(function (b) { return { b: b, d: clubDist(b) }; }).filter(function (x) { return x.d.typ; }).sort(function (a, b) { return b.d.typ - a.d.typ; });
    var top = on.length ? on[0].d.typ : 1;
    return '<div class="gf-sec"><div class="gf-sh"><h2>Your clubs</h2><button type="button" id="st-bag">' + (on.length ? 'See all' : 'Add yours') + '</button></div>' + (on.length ? '<div class="gf-clubs">' + on.slice(0, 6).map(function (x) { return '<div class="gf-club"><span class="tag">' + clubOf(x.b.id)[2] + '</span><span class="bar"><i style="width:' + Math.max(18, Math.round(x.d.typ / top * 100)) + '%"><em>' + dist(x.d.typ) + '</em></i></span></div>'; }).join('') + '</div>' : '<p class="gf-explain" style="margin-top:0">How far you hit each club, typed in once' + (canGps ? ' or measured on the course' : '') + '. Then the app can say which club to take.</p>') + '</div>';
  }

  // awards: each one dated by the round it came in
  var AWO = false;
  var AW = [['par', 'First par', '0', 'A par on any hole'], ['bird', 'First birdie', '−1', 'One under on a hole'], ['eag', 'First eagle', '−2', 'Two under on a hole'], ['ace', 'Hole in one', '1', 'One shot, in the hole'],
    ['b110', 'Broke 110', '109', '109 or better'], ['b100', 'Broke 100', '99', '99 or better'], ['b90', 'Broke 90', '89', '89 or better'], ['b80', 'Broke 80', '79', '79 or better'], ['b70', 'Broke 70', '69', '69 or better'],
    ['hcp', 'Played to handicap', 'b', 'Nett par or better'], ['p36', '36 points', '36', 'In a Stableford round'], ['no3', 'No three-putts', '2', 'Over 18 holes'], ['nopen', 'No penalties', '0', 'Over 18 holes'],
    ['b2b', 'Back-to-back birdies', '2', 'Two in a row'], ['par5', 'Five pars in a row', '5', 'Five holes, five pars'], ['r10', '10 rounds', '10', 'Ten rounds played'], ['r25', '25 rounds', '25', 'Twenty-five rounds played'], ['r50', '50 rounds', '50', 'Fifty rounds played'],
    ['c5', 'Five courses', '5', 'Played five courses'], ['match', 'Won a match', 'b', 'In match play'], ['skin', 'Won a skin', 'b', 'In a skins game']];
  function awards(skip) {
    var first = {}, n = 0, cs = {};
    doneRounds().filter(function (r) { return r !== skip; }).sort(byDateAsc).forEach(function (r) {
      var me = r.players[0], s = r.sc[me.id] || [], t = tally(r, me), full = r.holes.length === 18 && t.all, run = 0, par5 = 0;
      var set = function (k) { if (!first[k]) first[k] = r; };
      n++; if (n === 10) set('r10'); if (n === 25) set('r25'); if (n === 50) set('r50');
      if (r.cid && r.cid !== 'any') { cs[r.cid] = 1; if (Object.keys(cs).length === 5) set('c5'); }
      r.holes.forEach(function (H, h) {
        var v = s[h]; if (!(v > 0)) { run = 0; par5 = 0; return; }
        var d = v - H.par;
        if (d === 0) set('par'); if (d === -1) set('bird'); if (d <= -2) set('eag'); if (v === 1) set('ace');
        run = d < 0 ? run + 1 : 0; if (run >= 2) set('b2b');
        par5 = d === 0 ? par5 + 1 : 0; if (par5 >= 5) set('par5');
      });
      if (full) {
        [[110, 'b110'], [100, 'b100'], [90, 'b90'], [80, 'b80'], [70, 'b70']].forEach(function (x) { if (t.gross < x[0]) set(x[1]); });
        if (me.ch != null && t.net <= t.par) set('hcp');
        if (r.fmt === 'stab' && t.pts >= 36) set('p36');
        if (r.pt.every(function (x) { return x != null; })) { if (r.pt.every(function (x) { return x < 3; })) set('no3'); if (r.pn.every(function (x) { return !x; })) set('nopen'); }
      }
      var m = matchState(r); if (m && (m.over || m.played === m.n) && m.up > 0) set('match');
      var k = skinsState(r); if (k && k.won.me > 0) set('skin');
    });
    return first;
  }
  function renderStats() {
    var per = +S.set.per || 0;
    $$('#st-per [data-v]').forEach(function (b) { b.classList.toggle('on', +b.getAttribute('data-v') === per); });
    var all = doneRounds().sort(byDateDesc), R = per ? all.slice(0, per) : all, el = $('#st-body');
    if (!R.length) { el.innerHTML = '<div class="ui-empty"><div class="mark">' + icon('chart') + '</div><h2 class="ui-title3">Your stats start with a round</h2><p class="ui-subhead">Score a round and see your average, putts, fairways and greens.</p></div>'; return; }
    var o = statsOf(R), g = o.g18.length ? o.g18 : o.g9, html = '';
    var avg = g.length ? g.reduce(function (a, x) { return a + x.g; }, 0) / g.length : null, best = g.reduce(function (a, x) { return !a || x.g < a.g ? x : a; }, null);
    html += '<div class="gf-sec" style="margin-top:22px"><div class="gf-hero2"><small>Scoring average' + (o.g18.length ? '' : ', 9 holes') + '</small><b>' + f1(avg) + '</b><span>' + (best ? 'Best ' + best.g + ' at ' + esc(best.r.cname) + ', ' + esc(dateText(best.r.date)) : 'From rounds where every hole was scored') + '</span></div>' + (g.length > 1 ? '<div class="gf-chart" id="st-line"></div>' : '') + '</div>';
    html += '<div class="gf-sec"><div class="gf-sh"><h2>Every hole</h2><span>' + o.holes + ' holes</span></div>' + brkHtml(o) + '</div>';
    var ps = [3, 4, 5].filter(function (k) { return o.ps[k][1]; });
    if (ps.length) html += '<div class="gf-sec"><div class="gf-sh"><h2>By par</h2></div><div class="ui-figures">' + ps.map(function (k) { var a = o.ps[k][0] / o.ps[k][1]; return '<div class="ui-figure"><b>' + a.toFixed(2) + '</b><span>Par ' + k + 's, ' + (a - k >= 0 ? '+' : '') + (a - k).toFixed(2) + '</span></div>'; }).join('') + '</div></div>';
    if (UI.on('detail')) {
      if (o.fw.n) {
        var L = pct(o.fw.left, o.fw.n), Hh = pct(o.fw.hit, o.fw.n), Rr = pct(o.fw.right, o.fw.n);
        html += '<div class="gf-sec" data-f="detail"><div class="gf-sh"><h2>Off the tee</h2><span>' + o.fw.n + ' tee shots</span></div><div class="gf-fwd"><div><b>' + L + '%</b><span>Missed left</span></div><div class="mid"><b>' + Hh + '%</b><span>Fairways hit</span></div><div><b>' + Rr + '%</b><span>Missed right</span></div></div>' +
          '<svg class="gf-fwart" viewBox="0 0 340 70" preserveAspectRatio="none" aria-hidden="true"><rect width="340" height="70" rx="14" fill="#cfe7d6"/><path d="M110 70C120 40 118 20 128 0h84c10 20 8 40 18 70z" fill="#9fd3b0"/><rect x="0" y="0" width="' + Math.round(340 * L / 100 * 0.9) + '" height="70" rx="14" fill="#1c6b45" fill-opacity=".08"/><rect x="' + (340 - Math.round(340 * Rr / 100 * 0.9)) + '" y="0" width="' + Math.round(340 * Rr / 100 * 0.9) + '" height="70" rx="14" fill="#1c6b45" fill-opacity=".08"/><circle cx="170" cy="36" r="5" fill="#fff" stroke="#1c6b45" stroke-width="1.5"/></svg></div>';
      }
      if (o.girN) {
        html += '<div class="gf-sec" data-f="detail"><div class="gf-sh"><h2>Around the green</h2></div><div class="gf-rings">' +
          [[pct(o.gir, o.girN), 'Greens in regulation'], [pct(o.scr, o.scrN), 'Up and downs'], [o.sandN ? pct(o.sand, o.sandN) : null, 'Sand saves']].map(function (x, i) { return '<div><div class="ui-ring" data-ring="' + (x[0] == null ? 0 : x[0] / 100) + '"><div>' + (x[0] == null ? '–' : x[0] + '%') + '</div></div><span>' + x[1] + '</span></div>'; }).join('') + '</div></div>';
      }
      if (o.pn) {
        var pr = o.putts / o.pn * 18;
        html += '<div class="gf-sec" data-f="detail"><div class="gf-sh"><h2>Putting</h2></div><div class="ui-figures"><div class="ui-figure"><b>' + f1(pr) + '</b><span>Per round</span></div><div class="ui-figure"><b>' + (o.gir ? (o.girPutts / o.gir).toFixed(2) : '–') + '</b><span>Per green hit</span></div><div class="ui-figure"><b>' + f1(o.three / o.pn * 18) + '</b><span>3-putts</span></div></div></div>';
      }
      if (S.set.pen) html += '<div class="gf-sec" data-f="detail"><div class="ui-figures"><div class="ui-figure"><b>' + f1(o.pen / Math.max(1, o.holes) * 18) + '</b><span>Penalties a round</span></div><div class="ui-figure"><b>' + f1(o.one / Math.max(1, o.pn) * 18) + '</b><span>1-putts a round</span></div></div></div>';
      if (o.fp.some(function (x) { return x.n; })) html += '<div class="gf-sec" data-f="detail"><div class="gf-sh"><h2>Putts by length</h2><span>First putts</span></div><div class="gf-dlist">' + o.fp.map(function (x, i) { if (!x.n) return ''; var m = pct(x.one, x.n), t3 = pct(x.three, x.n); return '<div class="gf-fpr"><span>' + FPB()[i] + '<small>' + x.n + ' putt' + (x.n === 1 ? '' : 's') + '</small></span><span class="bar"><i style="width:' + m + '%"></i></span><b>' + m + '%<small>holed' + (t3 ? ', ' + t3 + '% three-putts' : '') + '</small></b></div>'; }).join('') + '</div></div>';
    }
    if (UI.on('detail') && o.ap.n) {
      var A = o.ap, ap = function (k) { return pct(A[k], A.n); }, miss = ['short', 'long', 'left', 'right'].sort(function (x, y) { return A[y] - A[x]; })[0], mN = A.n - A.hit;
      html += '<div class="gf-sec" data-f="detail"><div class="gf-sh"><h2>Approach shots</h2><span>' + A.n + ' approaches</span></div><div class="gf-tgt"><svg viewBox="0 0 320 196" aria-hidden="true"><rect width="320" height="196" rx="20" fill="var(--fill)"/><ellipse cx="160" cy="98" rx="150" ry="88" fill="color-mix(in srgb, var(--accent) 9%, var(--surface))"/><ellipse cx="160" cy="98" rx="88" ry="52" fill="#a9dbb8"/><ellipse cx="160" cy="98" rx="88" ry="52" fill="none" stroke="#7fc596" stroke-width="2"/><path d="M160 98V60" stroke="#14201a" stroke-width="2" stroke-linecap="round"/><path d="M161 61l16 5-16 5.4z" fill="#e0a400"/><ellipse cx="160" cy="99" rx="3.4" ry="1.6" fill="#14201a"/></svg>' +
        '<b class="t-long">' + ap('long') + '%<small>Long</small></b><b class="t-short">' + ap('short') + '%<small>Short</small></b><b class="t-left">' + ap('left') + '%<small>Left</small></b><b class="t-right">' + ap('right') + '%<small>Right</small></b><b class="t-hit">' + ap('hit') + '%<small>On the green</small></b></div>' +
        (mN >= 3 && A[miss] ? '<p class="gf-explain">' + (A[miss] / mN >= 0.45 ? 'Most of your misses are ' + miss + ': ' + (miss === 'short' ? 'take one more club when in doubt.' : miss === 'long' ? 'one less club, or a smoother swing.' : 'check your aim and the ball position.') : 'Your misses are spread around: no one side stands out.') + '</p>' : '') + '</div>';
    }
    if (UI.on('stats')) html += vsHtml(o) + pracHtml(o);
    html += clubsHtml();
    if (all.length >= 3) html += '<div class="gf-sec"><div class="gf-sh"><h2>Rounds by month</h2><span>' + new Date().getFullYear() + '</span></div><div class="gf-mbars" id="st-months"></div></div>';
    // personal bests and milestones, over every round
    var allS = statsOf(all), bests = [], b18 = allS.g18.reduce(function (a, x) { return !a || x.g < a.g ? x : a; }, null), b9 = allS.g9.reduce(function (a, x) { return !a || x.g < a.g ? x : a; }, null);
    if (b18) bests.push(['Best 18 holes', b18.g + ' (' + toPar(b18.g - b18.par) + ')', b18.r]);
    if (b9) bests.push(['Best 9 holes', b9.g + ' (' + toPar(b9.g - b9.par) + ')', b9.r]);
    var fp = null; all.forEach(function (r) { if (r.holes.length === 18 && r.pt.every(function (x) { return x != null; })) { var s = r.pt.reduce(function (a, b) { return a + b; }, 0); if (!fp || s < fp.v) fp = { v: s, r: r }; } });
    if (fp && UI.on('detail')) bests.push(['Fewest putts', fp.v + ' in a round', fp.r]);
    var mb = null; all.forEach(function (r) { var n = r.holes.filter(function (H, h) { var v = r.sc.me[h]; return v > 0 && v < H.par; }).length; if (n && (!mb || n > mb.v)) mb = { v: n, r: r }; });
    if (mb) bests.push(['Most birdies', mb.v + ' in a round', mb.r]);
    if (canGps && S.shots.length) { var ls = S.shots.reduce(function (a, s) { return !a || s.yd > a.yd ? s : a; }, null); bests.push(['Longest shot measured', dist(ls.yd), null, 'gps']); }
    if (bests.length) html += '<div class="gf-sec"><div class="gf-sh"><h2>Personal bests</h2></div><div class="gf-dlist">' + bests.map(function (b) { return '<' + (b[2] ? 'button type="button" data-r="' + b[2].id + '"' : 'div') + ' class="gf-dr2" style="width:100%;text-align:left;color:var(--ink)"' + (b[3] ? ' data-f="' + b[3] + '"' : '') + '><span>' + b[0] + (b[2] ? '<small>' + esc(b[2].cname) + ', ' + esc(dateText(b[2].date)) + '</small>' : '') + '</span><span></span><b>' + b[1] + '</b></' + (b[2] ? 'button' : 'div') + '>'; }).join('') + '</div></div>';
    var first = awards(), got = AW.filter(function (m) { return first[m[0]]; }).length, showAll = !!AWO;
    var list = showAll ? AW : AW.filter(function (m) { return first[m[0]]; }).concat(AW.filter(function (m) { return !first[m[0]]; })).slice(0, 9);
    html += '<div class="gf-sec"><div class="gf-sh"><h2>Awards</h2><span>' + got + ' of ' + AW.length + '</span></div><div class="gf-medals">' + list.map(function (m) { var r = first[m[0]]; return '<div class="gf-medal' + (r ? '' : ' off') + '">' + medalSvg(!!r, m[2]) + '<b>' + m[1] + '</b><small>' + (r ? esc(dateText(r.date)) : esc(m[3])) + '</small></div>'; }).join('') + '</div>' + (AW.length > 9 ? '<div class="gf-more"><button class="ui-btn gray sm" type="button" id="st-aw">' + (showAll ? 'Show fewer' : 'See all ' + AW.length) + '</button></div>' : '') + '</div><div style="height:28px"></div>';
    el.innerHTML = html;
    wireRows(el);
    $$('[data-ring]', el).forEach(function (rg) { UI.ring(rg, +rg.getAttribute('data-ring'), 92, 9, 'var(--accent)'); });
    var aw = $('#st-aw'); if (aw) aw.onclick = function () { AWO = !AWO; renderStats(); };
    wireVs(el); wirePrac(el); var sb = $('#st-bag'); if (sb) sb.onclick = openBag;
    var mo = $('#st-months'); if (mo) { var yr = new Date().getFullYear(), cnt = []; for (var mi = 0; mi < 12; mi++) cnt.push(0); all.forEach(function (r) { var d = new Date(r.date + 'T12:00'); if (d.getFullYear() === yr) cnt[d.getMonth()]++; }); UI.bars(mo, { items: cnt.map(function (v, i) { return { label: 'JFMAMJJASOND'[i], v: v }; }), height: 110, fmt: function (v) { return v + (v === 1 ? ' round' : ' rounds'); } }); }
    var ln = $('#st-line'); if (ln) UI.line(ln, { points: g.slice().reverse().map(function (x) { return { t: new Date(x.r.date + 'T12:00').getTime(), v: x.g }; }), height: 150, fmt: function (v) { return Math.round(v); } });
  }
  $$('#st-per [data-v]').forEach(function (b) { b.onclick = function () { S.set.per = +b.getAttribute('data-v'); save(); renderStats(); }; });

  /* ---------- your clubs ---------- */
  var BG = { calc: '' };
  function openBag() { renderBag(); UI.push('bag'); }
  function renderBag() {
    var rows = S.bag.map(function (b) { return { b: b, d: clubDist(b), c: clubOf(b.id) }; }), on = rows.filter(function (x) { return x.b.on; }), withD = on.filter(function (x) { return x.d.typ; }).sort(function (a, b) { return b.d.typ - a.d.typ; });
    var top = withD.length ? Math.max.apply(null, withD.map(function (x) { return Math.max(x.d.typ, x.d.long || 0); })) : 1;
    var u = S.set.units === 'm' ? 'm' : 'yd', yd = num(BG.calc), want = yd == null ? null : (S.set.units === 'm' ? yd / 0.9144 : yd);
    var pick = want == null ? null : withD.slice().sort(function (a, b) { return a.d.typ - b.d.typ; }).filter(function (x) { return x.d.typ >= want - 4; })[0] || withD[0];
    var html = '<div class="ui-head"><h1 class="ui-largetitle">Your clubs</h1><p class="ui-subhead">' + on.length + ' in the bag' + (S.shots.length ? ', ' + S.shots.length + ' shots measured' : '') + '</p></div>';
    html += '<div class="gf-sec" style="margin-top:16px"><div class="gf-which"><label><span>How far to the flag?</span><input enterkeyhint="done" id="bg-calc" type="text" inputmode="numeric" maxlength="3" placeholder="150" value="' + esc(BG.calc) + '"><em>' + u + '</em></label><div class="out">' + (pick ? '<small>Take your</small><b>' + esc(pick.c[1]) + '</b><span>' + dist(pick.d.typ) + ' usually</span>' : '<small>Which club</small><b>' + (withD.length ? 'Type a distance' : 'Add your distances') + '</b><span>' + (withD.length ? 'From what you hit' : 'Below, club by club') + '</span>') + '</div></div></div>';
    html += '<div class="gf-sec"><div class="gf-sh"><h2>How far each goes</h2></div>' + (withD.length ? '<div class="gf-clubs">' + withD.map(function (x) { return '<button type="button" class="gf-club" data-club="' + x.b.id + '"><span class="tag">' + x.c[2] + '</span><span class="bar"><i style="width:' + Math.max(18, Math.round(x.d.typ / top * 100)) + '%"><em>' + dist(x.d.typ) + '</em></i>' + (x.d.long && x.d.long > x.d.typ ? '<s style="left:' + Math.round(x.d.long / top * 100) + '%"></s>' : '') + '</span></button>'; }).join('') + '</div><div class="gf-vskey"><span><i class="me"></i>Usually</span>' + (S.shots.some(function (x) { return x.club; }) ? '<span><i class="lng"></i>Longest measured</span>' : '') + '</div>' : '<p class="gf-explain" style="margin-top:0">Tap a club below and type how far you usually hit it.</p>') + '</div>';
    html += '<div class="gf-sec"><div class="gf-sh"><h2>In the bag</h2></div><div class="gf-dlist">' + rows.map(function (x) { return '<button type="button" class="gf-dr2" data-club="' + x.b.id + '" style="width:100%;text-align:left;color:var(--ink)"><span>' + esc(x.c[1]) + '<small>' + (!x.b.on ? 'Not in the bag' : x.d.n ? x.d.n + ' measured, average ' + dist(x.d.avg) : x.b.yd ? 'Typed in' : 'No distance yet') + '</small></span><span></span><b' + (x.b.on ? '' : ' style="color:var(--ink3)"') + '>' + (x.d.typ ? dist(x.d.typ) : icon('forward')) + '</b></button>'; }).join('') + '</div><p class="gf-explain">The usual distance is what you type in, or the average of the shots you measure' + (canGps ? ' with a club picked' : '') + '. Carry plus roll, on a calm day.</p></div><div style="height:28px"></div>';
    var y = $('#bag .ui-scroll') ? $('#bag .ui-scroll').scrollTop : 0;
    $('#bag-body').innerHTML = html;
    if ($('#bag .ui-scroll')) $('#bag .ui-scroll').scrollTop = y;
    var ci = $('#bg-calc'); ci.oninput = function () { BG.calc = ci.value.replace(/\\D/g, '').slice(0, 3); var pos = ci.selectionStart; renderBag(); var n2 = $('#bg-calc'); n2.focus(); try { n2.setSelectionRange(pos, pos); } catch (e) { /* fine */ } };
    $$('[data-club]', $('#bag-body')).forEach(function (b) { b.onclick = function () { openClub(b.getAttribute('data-club')); }; });
  }
  var CL = null;
  function openClub(id) { var b = S.bag.filter(function (x) { return x.id === id; })[0]; if (!b) return; CL = { b: b, yd: b.yd, on: b.on }; renderClub(); UI.sheet('sh-club'); }
  function renderClub() {
    var b = CL.b, c = clubOf(b.id), d = clubDist(b), ms = S.shots.filter(function (x) { return x.club === b.id; });
    $('#cl-t').textContent = c[1];
    $('#cl-body').innerHTML = '<div class="ui-list" style="margin:4px 0 0"><div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">In the bag</span></span><button class="ui-switch" type="button" role="switch" id="cl-on" aria-label="In the bag"></button></div><label class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Usual distance</span><span class="ui-row-sub">' + (d.avg ? 'Leave it empty to use your measured average, ' + dist(d.avg) : 'How far it usually goes') + '</span></span><input enterkeyhint="done" id="cl-yd" type="text" inputmode="numeric" maxlength="3" placeholder="' + (S.set.units === 'm' ? 'm' : 'yd') + '" value="' + (CL.yd ? Math.round(S.set.units === 'm' ? CL.yd * 0.9144 : CL.yd) : '') + '" style="text-align:right;max-width:30%"></label></div>' +
      (ms.length ? '<div class="gf-lab">Measured</div><div class="ui-figures" style="margin:0 0 10px"><div class="ui-figure"><b>' + dist(d.avg) + '</b><span>Average</span></div><div class="ui-figure"><b>' + dist(d.long) + '</b><span>Longest</span></div><div class="ui-figure"><b>' + ms.length + '</b><span>Shots</span></div></div><div class="gf-dlist" style="margin:0">' + ms.slice(0, 8).map(function (x) { return '<div class="gf-dr2"><span>' + dist(x.yd) + '<small>' + esc(dateText(ymd(new Date(x.at)))) + (x.h ? ', hole ' + x.h : '') + '</small></span><span></span><button type="button" class="gf-x" data-shot="' + x.at + '" aria-label="Remove this shot">' + icon('close') + '</button></div>'; }).join('') + '</div>' : (canGps ? '<p class="gf-explain" style="margin:14px 0 0">Measure a shot on the course and pick this club, and its average shows here.</p>' : '')) +
      '<button class="ui-btn block" type="button" id="cl-save" style="margin-top:18px">Save</button><div style="height:10px"></div>';
    UI.sw($('#cl-on'), CL.on);
    $('#cl-on').onclick = function () { CL.on = !CL.on; UI.sw($('#cl-on'), CL.on); };
    $('#cl-yd').oninput = function () { var v = num(this.value); CL.yd = v == null || v <= 0 ? null : Math.round(S.set.units === 'm' ? v / 0.9144 : v); };
    $$('[data-shot]', $('#cl-body')).forEach(function (x) { x.onclick = function () { var at = +x.getAttribute('data-shot'), i = S.shots.findIndex(function (q) { return q.at === at && q.club === b.id; }); if (i < 0) return; var was = S.shots.splice(i, 1)[0]; save(); renderClub(); UI.toast('Shot removed', { undo: function () { S.shots.splice(i, 0, was); save(); renderClub(); renderBag(); } }); }; });
    $('#cl-save').onclick = function () { b.on = CL.on; b.yd = CL.yd; save(); UI.close('sh-club'); renderBag(); if (!$('#st').hidden) renderStats(); };
  }

  /* ---------- courses ---------- */
  function courseCard(c) {
    var mine = doneRounds().filter(function (r) { return r.cid === c.id; }), best = null;
    mine.forEach(function (r) { var t = tally(r, r.players[0]); if (t.all && r.holes.length === c.n && (best == null || t.gross < best)) best = t.gross; });
    var yd = c.holes.reduce(function (a, H) { return a + (H.yd || 0); }, 0);
    return '<button type="button" class="gf-cc" data-c="' + c.id + '">' + courseArt(c) + '<div class="gf-cc-b"><b>' + esc(c.name) + '</b><small>' + (c.place ? esc(c.place) + ' · ' : '') + 'Par ' + c.holes.reduce(function (a, H) { return a + H.par; }, 0) + ' · ' + c.n + ' holes' + (yd ? ' · ' + (S.set.units === 'm' ? Math.round(yd * 0.9144).toLocaleString('en-GB') + ' m' : yd.toLocaleString('en-GB') + ' yd') : '') + '</small><small>' + (mine.length ? mine.length + ' round' + (mine.length === 1 ? '' : 's') + (best ? ' · best ' + best : '') : 'Not played yet') + (c.tees && c.tees.length ? ' · ' + c.tees.map(function (t) { return '<i class="gf-tdot" style="background:' + esc(t.col) + '"></i>'; }).join('') : '') + '</small></div></button>';
  }
  function renderCourses() {
    var cs = coursesByUse();
    if (!cs.length) { $('#crs-list').innerHTML = '<div class="gf-hello" style="margin-top:0">' + helloArt() + '<h3>Add your course</h3><p>Its pars and stroke index are on the scorecard at the club, and the course rating and slope too, for handicaps that are right.</p><button class="ui-btn block" type="button" id="crs-first">Add a course</button></div>'; $('#crs-first').onclick = function () { openEditor(null); }; return; }
    $('#crs-list').innerHTML = '<div class="gf-crs">' + cs.map(courseCard).join('') + '</div><div style="height:20px"></div>';
    wireRows($('#crs-list'));
  }
  $('#crs-add').onclick = function () { openEditor(null); };
  var CS = null;
  function openCourse(c) { CS = c.id; renderCourse(); UI.push('cs'); }
  function renderCourse() {
    var c = cById(CS); if (!c) return;
    $('#cs-t').textContent = c.name;
    var mine = doneRounds().filter(function (r) { return r.cid === c.id; }).sort(byDateDesc), full = [], best = null;
    mine.forEach(function (r) { var t = tally(r, r.players[0]); if (t.all && r.holes.length === c.n) { full.push(t.gross); if (best == null || t.gross < best) best = t.gross; } });
    var avgH = c.holes.map(function () { return [0, 0]; });
    mine.forEach(function (r) { r.holes.forEach(function (H, h) { var v = r.sc.me[h]; if (v > 0) { avgH[H.no - 1][0] += v; avgH[H.no - 1][1]++; } }); });
    var par = c.holes.reduce(function (a, H) { return a + H.par; }, 0), yd = c.holes.reduce(function (a, H) { return a + (H.yd || 0); }, 0), ix = myIndex();
    var html = '<div style="margin:0 var(--side);border-radius:22px;overflow:hidden">' + courseArt(c, 3).replace('class="gf-cc-art"', 'class="gf-cc-art" style="height:120px"') + '</div><div class="ui-head" style="margin-top:14px"><h1 class="ui-largetitle">' + esc(c.name) + '</h1>' + (c.place ? '<p class="ui-subhead">' + esc(c.place) + '</p>' : '') + '</div>';
    html += '<div class="gf-sec" style="margin-top:18px"><div class="ui-figures"><div class="ui-figure"><b>' + par + '</b><span>Par</span></div><div class="ui-figure"><b>' + c.n + '</b><span>Holes</span></div>' + (yd ? '<div class="ui-figure"><b>' + (S.set.units === 'm' ? Math.round(yd * 0.9144).toLocaleString('en-GB') : yd.toLocaleString('en-GB')) + '</b><span>' + (S.set.units === 'm' ? 'Metres' : 'Yards') + '</span></div>' : '') + '</div></div>';
    html += '<div class="gf-act" style="margin-top:20px"><button class="ui-btn block" type="button" id="cs-play">' + gi('flag') + 'Play here</button></div>';
    if (c.tees && c.tees.length) html += '<div class="gf-sec"><div class="gf-sh"><h2>Tees</h2></div><div class="gf-dlist">' + c.tees.map(function (t) { var q = { slope: t.slope, rating: t.rating, cpar: par, cn: c.n, holes: c.holes }; var ch = ix == null ? null : courseHcp(ix, q); return '<div class="gf-dr2"><span style="display:flex;align-items:center;gap:10px"><i class="gf-tdot" style="width:14px;height:14px;background:' + esc(t.col) + '"></i><span>' + esc(t.name) + '<small>' + (t.rating ? 'Rating ' + t.rating + ' · slope ' + (t.slope || 113) : 'No rating yet') + '</small></span></span><span></span><b style="font-size:15px;font-weight:600;color:var(--ink2)">' + (ch == null ? '' : ch + ' shots') + '</b></div>'; }).join('') + '</div>' + (ix != null ? '<p class="gf-explain" data-f="hcp">The shots you get from each tee, from your index of ' + hcpText(ix) + '.</p>' : '') + '</div>';
    if (mine.length) html += '<div class="gf-sec"><div class="gf-sh"><h2>Your record here</h2></div><div class="ui-figures"><div class="ui-figure"><b>' + mine.length + '</b><span>Rounds</span></div><div class="ui-figure"><b>' + (full.length ? f1(full.reduce(function (a, b) { return a + b; }, 0) / full.length) : '–') + '</b><span>Average</span></div><div class="ui-figure"><b>' + (best || '–') + '</b><span>Best</span></div></div></div>';
    var worst = -1, wv = -9; avgH.forEach(function (a, i) { if (a[1] >= 2) { var d = a[0] / a[1] - c.holes[i].par; if (d > wv) { wv = d; worst = i; } } });
    html += '<div class="gf-sec"><div class="gf-sh"><h2>Hole by hole</h2>' + (worst >= 0 ? '<span>Hardest for you: the ' + (worst + 1) + (worst === 0 ? 'st' : worst === 1 ? 'nd' : worst === 2 ? 'rd' : 'th') + '</span>' : '') + '</div><div class="gf-holes"><div class="gf-hr head"><span>Hole</span><span>Par</span><span>Index</span><span>' + (S.set.units === 'm' ? 'Metres' : 'Yards') + '</span><span>' + (mine.length ? 'You, on average' : '') + '</span></div>' +
      c.holes.map(function (H, i) { var a = avgH[i], av = a[1] ? a[0] / a[1] : null, d = av == null ? 0 : av - H.par; return '<div class="gf-hr"><span class="no">' + (i + 1) + '</span><span>' + H.par + '</span><span>' + (H.si || '–') + '</span><span>' + (H.yd ? Math.round(S.set.units === 'm' ? H.yd * 0.9144 : H.yd) : '–') + '</span><span class="avg">' + (av == null ? '' : '<i><em style="width:' + Math.min(100, Math.max(6, d / 2 * 100)) + '%;background:' + (d < 0.15 ? 'var(--accent)' : d < 0.8 ? 'var(--bogey)' : 'var(--double)') + '"></em></i><span>' + av.toFixed(1) + '</span>') + '</span></div>'; }).join('') + '</div></div>';
    if (mine.length) html += '<div class="gf-sec"><div class="gf-sh"><h2>Rounds here</h2></div><div class="gf-rlist">' + mine.slice(0, 6).map(roundRow).join('') + '</div></div>';
    html += '<div style="height:28px"></div>';
    $('#cs-body').innerHTML = html;
    wireRows($('#cs-body'));
    $('#cs-play').onclick = function () { openStart(c.id); };
  }
  $('#cs-edit').onclick = function () { var c = cById(CS); if (c) openEditor(c); };

  /* ---------- the course editor ---------- */
  var CE = null;
  function openEditor(c, then) {
    CE = c ? JSON.parse(JSON.stringify(c)) : { id: null, name: '', place: '', n: 18, holes: LAYOUT[72].map(function (p) { return { par: p, si: null, yd: null }; }), tees: [] };
    CE.then = then || null;
    $('#ce-t').textContent = c ? 'Edit course' : 'New course';
    renderEditor(); UI.push('ce');
  }
  function renderEditor() {
    var par = CE.holes.reduce(function (a, H) { return a + H.par; }, 0), u = S.set.units === 'm' ? 'Metres' : 'Yards';
    var html = '<div class="gf-field" style="margin-top:12px"><label for="ce-name">Name</label><input enterkeyhint="done" class="ui-input" id="ce-name" type="text" maxlength="40" placeholder="Like Oakwood Park" value="' + esc(CE.name) + '"></div>' +
      '<div class="gf-field"><label for="ce-place">Where (if you like)</label><input enterkeyhint="done" class="ui-input" id="ce-place" type="text" maxlength="40" placeholder="Like Surrey" value="' + esc(CE.place || '') + '"></div>' +
      '<div class="gf-sec" style="margin-top:22px"><div class="ui-pad"><div class="ui-seg" id="ce-n"><button type="button" data-v="18"' + (CE.n === 18 ? ' class="on"' : '') + '>18 holes</button><button type="button" data-v="9"' + (CE.n === 9 ? ' class="on"' : '') + '>9 holes</button></div></div></div>' +
      '<div class="gf-sec" style="margin-top:22px"><div class="gf-sh"><h2>Holes</h2><span class="gf-ptot" id="ce-par">Par ' + par + '</span></div><div class="ui-chips ui-pad" style="margin-bottom:12px">' + (CE.n === 18 ? [72, 71, 70] : [36, 35, 34]).map(function (p) { return '<button type="button" class="ui-chip" data-lay="' + p + '">Par ' + p + ' layout</button>'; }).join('') + '</div>' +
      '<div class="gf-holes"><div class="gf-er head"><span style="text-align:center">No.</span><span>Par</span><span style="text-align:center">Index</span><span style="text-align:center">' + u + '</span></div>' +
      CE.holes.map(function (H, i) { return '<div class="gf-er" data-i="' + i + '"><span class="no">' + (i + 1) + '</span><div class="ui-seg">' + [3, 4, 5].map(function (p) { return '<button type="button" data-par="' + p + '"' + (H.par === p ? ' class="on"' : '') + '>' + p + '</button>'; }).join('') + '</div><input enterkeyhint="done" type="text" inputmode="numeric" maxlength="2" data-si value="' + (H.si || '') + '" placeholder="–" aria-label="Stroke index, hole ' + (i + 1) + '"><input enterkeyhint="done" type="text" inputmode="numeric" maxlength="3" data-yd value="' + (H.yd ? Math.round(S.set.units === 'm' ? H.yd * 0.9144 : H.yd) : '') + '" placeholder="–" aria-label="' + u + ', hole ' + (i + 1) + '"></div>'; }).join('') + '</div>' +
      '<p class="gf-explain">The stroke index says which holes are hardest, 1 to ' + CE.n + '. It decides where you get your shots. It’s on the scorecard.</p></div>' +
      '<div class="gf-sec"><div class="gf-sh"><h2>Tees</h2></div>' + (CE.tees.length ? '<div class="gf-dlist">' + CE.tees.map(function (t, i) { return '<button type="button" class="gf-dr2" data-te="' + i + '" style="width:100%;text-align:left;color:var(--ink)"><span style="display:flex;align-items:center;gap:10px"><i class="gf-tdot" style="width:14px;height:14px;background:' + esc(t.col) + '"></i><span>' + esc(t.name) + '<small>' + (t.rating ? 'Rating ' + t.rating + ' · slope ' + (t.slope || 113) : 'No rating yet') + '</small></span></span><span></span>' + icon('forward').replace('class="ui-i"', 'class="ui-i" style="width:16px;height:16px;color:var(--ink3)"') + '</button>'; }).join('') + '</div>' : '') +
      '<div class="ui-pad" style="margin-top:12px"><button class="ui-btn tinted block" type="button" id="ce-tee">' + icon('add') + 'Add tees</button></div><p class="gf-explain">Each set of tees has a course rating and a slope, on the scorecard or the club’s website. They make your handicap right for the course.</p></div>' +
      (CE.id ? '<div class="gf-act"><button class="ui-btn danger block" type="button" id="ce-del" data-confirm="This course. Rounds you played here keep their scorecards.">Delete this course</button></div>' : '') + '<div style="height:32px"></div>';
    var sc = $('#ce .ui-scroll'), y = sc.scrollTop; $('#ce-body').innerHTML = html; sc.scrollTop = y;
    $('#ce-name').oninput = function () { CE.name = this.value; };
    $('#ce-place').oninput = function () { CE.place = this.value; };
    $$('#ce-n [data-v]').forEach(function (b) { b.onclick = function () { var n = +b.getAttribute('data-v'); if (n === CE.n) return; CE.n = n; CE.holes = n === 9 ? CE.holes.slice(0, 9) : CE.holes.concat(LAYOUT[72].slice(9).map(function (p) { return { par: p, si: null, yd: null }; })); if (n === 9) CE.holes.forEach(function (H) { if (H.si > 9) H.si = null; }); renderEditor(); }; });
    $$('[data-lay]').forEach(function (b) { b.onclick = function () { var L = LAYOUT[+b.getAttribute('data-lay')]; CE.holes.forEach(function (H, i) { H.par = L[i]; }); renderEditor(); }; });
    $$('.gf-er[data-i]').forEach(function (row) {
      var i = +row.getAttribute('data-i'), H = CE.holes[i];
      $$('[data-par]', row).forEach(function (b) { b.onclick = function () { H.par = +b.getAttribute('data-par'); $$('[data-par]', row).forEach(function (x) { x.classList.toggle('on', x === b); }); $('#ce-par').textContent = 'Par ' + CE.holes.reduce(function (a, q) { return a + q.par; }, 0); }; });
      $('[data-si]', row).oninput = function () { var v = parseInt(this.value, 10); H.si = v >= 1 && v <= CE.n ? v : null; };
      $('[data-yd]', row).oninput = function () { var v = parseInt(this.value, 10); H.yd = v > 0 ? Math.round(S.set.units === 'm' ? v / 0.9144 : v) : null; };
    });
    $$('[data-te]').forEach(function (b) { b.onclick = function () { openTee(+b.getAttribute('data-te')); }; });
    $('#ce-tee').onclick = function () { openTee(-1); };
    var del = $('#ce-del'); if (del) del.onclick = function () {
      var c = cById(CE.id), i = S.courses.indexOf(c); if (i < 0) return;
      S.courses.splice(i, 1); save(); UI.show('home'); renderAll(); tab('crs', true);
      UI.toast('Course deleted', { undo: function () { S.courses.splice(i, 0, c); save(); renderAll(); } });
    };
  }
  $('#ce-cancel').onclick = function () { UI.pop(); };
  $('#ce-save').onclick = function () {
    var nm = $('#ce-name');
    if (!CE.name.trim()) { UI.need(nm, 'Give the course a name'); return; }
    var sis = CE.holes.map(function (H) { return H.si; }), filled = sis.filter(function (x) { return x != null; });
    if (filled.length && filled.length < CE.n) { var bad = $$('.gf-er [data-si]').filter(function (el) { return !el.value; })[0]; UI.need(bad, 'Give every hole its index, or leave them all empty'); return; }
    if (filled.length) { var seen = {}, dup = null; sis.forEach(function (x, i) { if (seen[x] != null && dup == null) dup = i; seen[x] = i; }); if (dup != null) { UI.need($$('.gf-er [data-si]')[dup], 'Each index is used once, 1 to ' + CE.n); return; } }
    var then = CE.then, data = { id: CE.id || uid(), name: CE.name.trim(), place: (CE.place || '').trim(), n: CE.n, holes: CE.holes.map(function (H) { return { par: H.par, si: H.si || null, yd: H.yd || null }; }), tees: CE.tees };
    var old = cById(data.id); if (old) { data.last = old.last; data.lastTee = old.lastTee; S.courses[S.courses.indexOf(old)] = data; } else { data.last = Date.now(); S.courses.push(data); }
    save(); UI.pop(); renderAll(); if (CS === data.id) renderCourse();
    UI.toast(old ? 'Course saved' : data.name + ' added');
    if (then === 'start') setTimeout(function () { openStart(data.id); }, 320);
  };

  var TE = null;
  function openTee(i) {
    TE = i >= 0 ? Object.assign({ i: i }, CE.tees[i]) : { i: -1, id: uid(), name: CE.tees.some(function (t) { return t.name === 'White'; }) ? 'Yellow' : 'White', rating: '', slope: '' };
    $('#tee-t').textContent = i >= 0 ? 'Edit tees' : 'Add tees';
    renderTee(); UI.sheet('sh-tee');
  }
  function renderTee() {
    var html = '<div class="gf-lab" style="margin-top:6px">Which tees</div><div class="ui-chips">' + Object.keys(TEES).map(function (n) { return '<button type="button" class="ui-chip' + (TE.name === n ? ' on' : '') + '" data-tn="' + n + '"><i class="gf-tdot" style="background:' + TEES[n] + '"></i>' + n + '</button>'; }).join('') + '</div>' +
      '<div class="gf-lab">Course rating</div><input enterkeyhint="done" class="ui-input" id="te-r" type="text" inputmode="decimal" maxlength="4" placeholder="Like 70.4" value="' + esc(TE.rating || '') + '">' +
      '<div class="gf-lab">Slope</div><input enterkeyhint="done" class="ui-input" id="te-s" type="text" inputmode="numeric" maxlength="3" placeholder="Like 125" value="' + esc(TE.slope || '') + '">' +
      '<p class="gf-explain" style="margin:12px 4px 0">The rating is what a scratch golfer would score; the slope, how much harder it plays for everyone else. 113 is average.</p>' +
      (TE.i >= 0 ? '<button class="ui-btn danger block" type="button" id="te-del" style="margin-top:20px">Remove these tees</button>' : '') + '<div style="height:16px"></div>';
    $('#tee-body').innerHTML = html;
    $$('[data-tn]').forEach(function (b) { b.onclick = function () { TE.name = b.getAttribute('data-tn'); $$('[data-tn]').forEach(function (x) { x.classList.toggle('on', x === b); }); }; });
    $('#te-r').oninput = function () { TE.rating = this.value; };
    $('#te-s').oninput = function () { TE.slope = this.value; };
    var d = $('#te-del'); if (d) d.onclick = function () { CE.tees.splice(TE.i, 1); UI.close('sh-tee'); renderEditor(); };
  }
  $('#tee-save').onclick = function () {
    var r = num(TE.rating), s = num(TE.slope);
    if (TE.rating !== '' && TE.rating != null && (r == null || r < 25 || r > 85)) { UI.need($('#te-r'), 'A rating is a number like 70.4'); return; }
    if (TE.slope !== '' && TE.slope != null && (s == null || s < 55 || s > 155)) { UI.need($('#te-s'), 'A slope is between 55 and 155'); return; }
    var t = { id: TE.id, name: TE.name, col: TEES[TE.name] || '#ccc', rating: r, slope: s == null ? null : Math.round(s) };
    if (TE.i >= 0) CE.tees[TE.i] = t; else CE.tees.push(t);
    UI.close('sh-tee'); renderEditor();
  };

  /* ---------- the handicap index ---------- */
  function renderHcp() {
    var list = countable(), last20 = list.slice(-20), n = last20.length, t = TAB[Math.min(20, n)], ix = calcIndex(), mine = num(S.set.idx);
    var used = n >= 3 ? last20.map(function (r) { return { r: r, d: diffOf(r) }; }).sort(function (a, b) { return a.d - b.d; }).slice(0, t[0]).map(function (x) { return x.r; }) : [];
    var html = '<div class="ui-head"><h1 class="ui-largetitle">Handicap index</h1></div><div class="gf-rhero" style="margin-top:6px"><strong>' + hcpText(ix) + '</strong><div><b>' + (ix == null ? (3 - n) + ' more to go' : 'Worked out') + '</b><span>' + (ix == null ? 'Your first index needs 3 full rounds' : 'From your best ' + t[0] + ' of your last ' + n) + '</span></div></div>';
    if (mine != null) html += '<div class="gf-note">' + gi('check') + '<span>Your club’s index of ' + hcpText(mine) + ' is used for your shots. Change it in Settings.</span></div>';
    if (n) {
      var mx = Math.max.apply(null, last20.map(diffOf).concat([1])), mn = Math.min.apply(null, last20.map(diffOf).concat([0]));
      html += '<div class="gf-sec"><div class="gf-sh"><h2>Your last ' + (n === 1 ? 'round' : n + ' rounds') + '</h2><span>' + (used.length ? used.length + ' count' : '') + '</span></div><div class="gf-dbars">' + last20.map(function (r) { var d = diffOf(r); return '<i class="' + (used.indexOf(r) >= 0 ? 'on' : '') + '" style="height:' + Math.max(8, Math.round((d - Math.min(0, mn)) / (mx - Math.min(0, mn)) * 100)) + '%" title="' + f1(d) + '"></i>'; }).join('') + '</div>' +
        '<div class="gf-dlist" style="margin-top:16px">' + last20.slice().reverse().map(function (r) { var tt = tally(r, r.players[0]), on = used.indexOf(r) >= 0; return '<button type="button" class="gf-dr2' + (on ? ' on' : '') + '" data-r="' + r.id + '" style="width:100%;text-align:left;color:var(--ink)"><span>' + esc(r.cname) + '<small>' + esc(dateText(r.date)) + ' · scored ' + tt.gross + (tt.ags !== tt.gross ? ', ' + tt.ags + ' adjusted' : '') + '</small></span>' + (on ? '<span class="ui-tag">Counts</span>' : '<span></span>') + '<b>' + f1(diffOf(r)) + '</b></button>'; }).join('') + '</div></div>';
    }
    var hist = idxHistory();
    if (hist.length >= 2) {
      var yr = Date.now() - 365 * 864e5, low = hist.filter(function (x) { return new Date(x.r.date + 'T12:00').getTime() >= yr; }).reduce(function (a, x) { return a == null || x.v < a.v ? x : a; }, null), hi = hist.reduce(function (a, x) { return a == null || x.v > a.v ? x : a; }, null);
      html += '<div class="gf-sec"><div class="gf-sh"><h2>How it has moved</h2><span>' + hist.length + ' rounds</span></div><div class="gf-chart" id="hc-line"></div><div class="ui-figures" style="margin-top:10px"><div class="ui-figure"><b>' + (low ? hcpText(low.v) : '–') + '</b><span>Lowest</span></div><div class="ui-figure"><b>' + hcpText(hi.v) + '</b><span>Highest</span></div><div class="ui-figure"><b>' + hcpText(hist[0].v) + '</b><span>First</span></div></div></div>';
    }
    var home = coursesByUse().filter(function (c) { return c.n === 18; })[0], tee = home && home.tees && home.tees.length ? (home.tees.filter(function (t) { return t.id === home.lastTee; })[0] || home.tees[0]) : null, lw = home ? lowerAt(home, tee) : null;
    if (lw) html += '<div class="gf-sec"><div class="gf-target">' + gi('flag') + '<span><small>Your next round</small><b>' + lw.score + ' or better</b><em>at ' + esc(home.name) + (tee ? ' from the ' + esc(tee.name) + ' tees' : '') + ' brings your index down, to ' + hcpText(lw.idx) + ' or lower.</em></span></div></div>';
    if (n) html += '<div class="gf-sec"><div class="gf-sh"><h2>Your card</h2><span>Ringed ones count</span></div><div class="gf-hcard">' + last20.slice().reverse().map(function (r) { var on = used.indexOf(r) >= 0, tt = tally(r, r.players[0]); return '<button type="button" class="' + (on ? 'on' : '') + '" data-r="' + r.id + '"><b>' + tt.gross + '</b><small>' + f1(diffOf(r)) + '</small></button>'; }).join('') + '</div></div>';
    var mineIx = myIndex(), withTees = coursesByUse().filter(function (c) { return c.tees && c.tees.length; }).slice(0, 3);
    if (mineIx != null && withTees.length) html += '<div class="gf-sec"><div class="gf-sh"><h2>Your shots</h2><span>From ' + hcpText(mineIx) + '</span></div><div class="gf-dlist">' + withTees.map(function (c) { var par = c.holes.reduce(function (a, H) { return a + H.par; }, 0); return '<button type="button" class="gf-dr2" data-c="' + c.id + '" style="width:100%;text-align:left;color:var(--ink)"><span>' + esc(c.name) + '<small>' + c.tees.map(function (t) { return esc(t.name) + ' ' + courseHcp(mineIx, { slope: t.slope, rating: t.rating, cpar: par, cn: c.n, holes: c.holes }); }).join(' · ') + '</small></span><span></span><b>' + icon('forward') + '</b></button>'; }).join('') + '</div><p class="gf-explain">The shots you get from each tee: your index × the slope ÷ 113, plus the rating less par.</p></div>';
    html += '<p class="gf-explain">Each full round gives a differential: (113 ÷ slope) × (your adjusted score − the course rating). A hole counts as no worse than a net double bogey. Your index is the average of your best ones, as clubs work it out. Without a rating and slope, the course’s par and 113 are used.</p><div style="height:28px"></div>';
    $('#hcp-body').innerHTML = html;
    wireRows($('#hcp-body'));
    var hl = $('#hc-line'); if (hl && hist.length >= 2) UI.line(hl, { points: hist.map(function (x) { return { t: new Date(x.r.date + 'T12:00').getTime(), v: x.v }; }), height: 140, fmt: function (v) { return hcpText(Math.round(v * 10) / 10); } });
  }
  $('#b-idx').onclick = function () { if (!UI.on('hcp')) { if (UI.on('stats')) tab('st'); else tab('rds'); return; } renderHcp(); UI.push('hcp'); };

  /* ---------- settings ---------- */
  function renderSet() {
    $('#st-name').value = S.set.name || '';
    $('#st-idx').value = S.set.idx == null ? '' : hcpText(num(S.set.idx));
    var c = UI.on('hcp') ? calcIndex() : null; $('#st-idx-s').textContent = c != null ? 'Leave it empty to use ' + hcpText(c) + ', from your rounds' : 'If you have one from your club';
    $$('[data-trk]').forEach(function (b) { UI.sw(b, !!S.set[b.getAttribute('data-trk')]); });
    $$('#st-fmt [data-v]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-v') === S.set.fmt); });
    $$('#st-units [data-v]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-v') === S.set.units); });
  }
  $('#st-name').oninput = function () { S.set.name = this.value.slice(0, 24); save(); };
  $('#st-idx').onchange = function () { var v = num(this.value.trim().replace(/^\\+/, '-')); S.set.idx = v == null || v < -10 || v > 54 ? null : Math.round(v * 10) / 10; this.value = S.set.idx == null ? '' : hcpText(S.set.idx); save(); renderHome(); };
  $$('[data-trk]').forEach(function (b) { b.onclick = function () { var k = b.getAttribute('data-trk'); S.set[k] = !S.set[k]; save(); UI.sw(b, S.set[k]); }; });
  $$('#st-fmt [data-v]').forEach(function (b) { b.onclick = function () { S.set.fmt = b.getAttribute('data-v'); save(); renderSet(); }; });
  $$('#st-units [data-v]').forEach(function (b) { b.onclick = function () { S.set.units = b.getAttribute('data-v'); save(); renderSet(); renderAll(); }; });
  $('#st-clubs').onclick = openBag;
  $('#st-copy').onclick = function () {
    var lines = ['date\\tcourse\\ttees\\tholes\\tformat\\tplayer\\thole\\tpar\\tstroke index\\tscore\\tputts\\ttee shot\\tbunker\\tpenalties'];
    doneRounds().sort(byDateAsc).forEach(function (r) { r.players.forEach(function (p) { r.holes.forEach(function (H, h) { var v = (r.sc[p.id] || [])[h]; lines.push([r.date, r.cname, r.tee ? r.tee.name : '', r.holes.length, r.fmt === 'stab' ? 'Stableford' : 'Stroke play', nameOf(p), H.no, H.par, H.si || '', v == null ? '' : v === 0 ? 'picked up' : v, p.me && r.pt[h] != null ? r.pt[h] : '', p.me && r.fw[h] ? r.fw[h] : '', p.me && r.sd[h] ? 'yes' : '', p.me ? (r.pn[h] || 0) : ''].join('\\t')); }); }); });
    $('#tx-text').value = lines.join('\\n'); UI.sheet('sh-text');
  };
  $('#tx-copy').onclick = function () { var ta = $('#tx-text'); ta.select(); var ok = false; try { ok = document.execCommand('copy'); } catch (e) { ok = false; } if (navigator.clipboard) navigator.clipboard.writeText(ta.value).then(function () { UI.toast('Copied'); }, function () { UI.toast(ok ? 'Copied' : 'Select it and copy'); }); else UI.toast(ok ? 'Copied' : 'Select it and copy'); };
  $('#st-wipe').onclick = function () {
    var keep = JSON.stringify(S);
    S.courses = []; S.rounds = []; S.shots = []; S.mates = []; S.mateIdx = {}; S.cur = null; S.set.idx = null; S.prac = []; S.bag = CLUBS.map(function (c) { return { id: c[0], on: c[0] !== '4i', yd: null }; }); save();
    UI.pop(); renderAll();
    UI.toast('Everything deleted', { undo: function () { S = JSON.parse(keep); save(); renderAll(); } });
  };

  /* ---------- moving around ---------- */
  var lastTab = 'home';
  function tab(to, quiet) {
    if (!quiet && UI.top() === to) { var sc = document.querySelector('#' + to + ' .ui-scroll'); if (sc) sc.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    lastTab = to;
    if (to === 'home') renderHome(); else if (to === 'st') renderStats(); else if (to === 'rds') renderRounds(); else renderCourses();
    UI.show(to);
  }
  function renderAll() { renderHome(); renderRounds(); renderCourses(); if (!$('#st').hidden) renderStats(); if (!$('#bag').hidden) renderBag(); if (!$('#rd').hidden && rById(RD)) renderRound(); if (!$('#cs').hidden && cById(CS)) renderCourse(); if (!$('#hcp').hidden) renderHcp(); }
  $$('[data-ti]').forEach(function (s) { s.outerHTML = icon(s.getAttribute('data-ti')); });
  $$('[data-gi]').forEach(function (s) { if (s.classList.contains('pl')) s.innerHTML = gi(s.getAttribute('data-gi')); else s.outerHTML = gi(s.getAttribute('data-gi')); });
  $$('[data-tab]').forEach(function (b) { b.onclick = function () { tab(b.getAttribute('data-tab')); }; });
  $$('[data-play]').forEach(function (b) { b.onclick = function () { openStart(); }; });
  $('#b-play').onclick = function () { openStart(); };
  $$('[data-settings]').forEach(function (b) { b.innerHTML = icon('settings'); b.onclick = function () { renderSet(); UI.push('set'); }; });
  $$('[data-back]').forEach(function (b) { b.insertAdjacentHTML('afterbegin', icon('back') + '<span>Back</span>'); b.onclick = function () { UI.pop(); renderAll(); }; });
  $$('[data-close]').forEach(function (b) { b.onclick = function () { UI.close(b.getAttribute('data-close')); }; });
  $('#crs-add').innerHTML = icon('add');
  document.addEventListener('visibilitychange', function () { if (!document.hidden && UI.top() === 'home') renderHome(); });
  try { renderAll(); } catch (e) { console.error(e); }
  UI.show('home');
})();
<\/script>
</body>
</html>
`;export{e as default};