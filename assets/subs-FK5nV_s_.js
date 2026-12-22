var e=`<!doctype html>
<!-- NAME: Subscriptions
IDEA: Every subscription and bill in one place: what you pay a month and a year, what is due next, free trials about to end, how to cancel each one, and what you have saved by cancelling.
SHORT: What you pay, and when
PALETTE: #101116, #8c7cff, #1b1c23, #f4f4f8, #3ddc97
MODEL: Bobby, Orbit, Subee, Subscription Manager, Snoop -->
<html lang="en" data-seed="#7d6bff" data-mood="dark" data-corners="round" data-density="regular" data-setlook="band" data-kit="1">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#101116">
<title>Subscriptions</title>
<script type="application/json" id="ui-features">
[
{
"id": "cal",
"label": "Calendar",
"say": "Every payment on a month, with the month's total",
"icon": "calendar",
"hide": "#h-view [data-v=cal]"
},
{
"id": "spend",
"label": "Spending",
"say": "What it all costs, by kind, and what cancelling saved",
"icon": "chart",
"hide": "#h-view [data-v=spend]"
},
{
"id": "trial",
"label": "Free trials",
"say": "A warning before a free trial turns into a payment",
"icon": "bell",
"hide": "#h-trial, #a-trialw"
},
{
"id": "review",
"label": "Keep or cancel",
"say": "Go through them one by one and see what you'd save",
"icon": "scale",
"hide": "#h-rev, .ui-row:has(#st-review)"
},
{
"id": "use",
"label": "Worth it?",
"say": "How much you use each one, and what the ones you hardly use cost",
"icon": "eye",
"hide": ""
},
{
"id": "year",
"label": "The year ahead",
"say": "What each of the next twelve months will cost",
"icon": "trend",
"hide": ""
}
]
<\/script>
<!--KIT-->
<style>
/* Only what is this app's own; everything else is the kit. */
.sb-in { max-width: 720px; margin: 0 auto; }
.sb-top { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; padding: calc(var(--safe-top) + 14px) var(--side) 0; }
.sb-hero { min-width: 0; }
.sb-hero small { display: block; font: 600 15px/20px var(--ui-font); color: var(--ink2); }
.sb-total { display: block; margin-top: 2px; white-space: nowrap; font: 800 var(--fs, 52px)/1.02 var(--ui-display); letter-spacing: -0.035em; font-variant-numeric: tabular-nums; color: var(--ink); text-align: left; }
.sb-total:active { opacity: .7; }
.sb-total i { font-style: normal; font-size: 22px; letter-spacing: -0.01em; color: var(--ink2); margin-left: 6px; }
.sb-hero p { margin: 6px 0 0; font: 500 15px/20px var(--ui-font); color: var(--ink2); }
.sb-soon { margin: 16px var(--side) 0; display: flex; gap: 10px; }
.sb-soon > div { flex: 1; min-width: 0; padding: 12px 14px; border-radius: 18px; background: var(--surface); }
.sb-soon b { display: block; font: 800 22px/1.1 var(--ui-display); letter-spacing: -0.02em; font-variant-numeric: tabular-nums; }
.sb-soon span { display: block; margin-top: 3px; font: 500 13px/17px var(--ui-font); color: var(--ink2); }
.sb-views { margin: 20px var(--side) 0; }
.sb-sec { margin-top: 22px; }
.sb-sh { display: flex; align-items: baseline; justify-content: space-between; padding: 0 var(--side); margin-bottom: 10px; }
.sb-sh h2 { margin: 0; font: 800 20px/26px var(--ui-display); letter-spacing: -0.015em; }
.sb-sh span { font: 600 15px/20px var(--ui-font); color: var(--ink2); font-variant-numeric: tabular-nums; }

/* each subscription as a card in its own colour */
.sb-list { display: grid; grid-template-columns: minmax(0, 1fr); gap: 8px; padding: 0 var(--side); }
.sb-card { --c: #7d6bff; --t: #fff; display: flex; align-items: center; gap: 12px; width: 100%; min-height: 70px; padding: 12px 14px 12px 12px; border-radius: 20px; background: var(--c); color: var(--t); text-align: left; position: relative; overflow: hidden; }
.sb-card::after { content: ''; position: absolute; inset: 0; background: linear-gradient(120deg, rgba(255, 255, 255, .16), transparent 55%); pointer-events: none; }
.sb-card:active { transform: scale(.985); transition-duration: 60ms; }
.sb-card.off { --c: var(--surface); --t: var(--ink); }
.sb-tile { width: 46px; height: 46px; flex: none; border-radius: 14px; display: grid; place-items: center; background: color-mix(in srgb, var(--t) 18%, transparent); font: 800 21px/1 var(--ui-display); }
.sb-tile svg { width: 24px; height: 24px; }
.sb-card .m { flex: 1; min-width: 0; }
.sb-card .m b { display: block; font: 700 17px/22px var(--ui-font); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.sb-card .m small { display: block; font: 500 14px/18px var(--ui-font); opacity: .82; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.sb-card .r { text-align: right; flex: none; }
.sb-card .r b { display: block; font: 800 18px/22px var(--ui-display); font-variant-numeric: tabular-nums; letter-spacing: -0.01em; }
.sb-card .r small { display: block; font: 600 13px/17px var(--ui-font); opacity: .82; }
.sb-pill { display: inline-block; padding: 2px 8px; border-radius: 9px; font: 700 12px/16px var(--ui-font); background: color-mix(in srgb, var(--t) 22%, transparent); }
.sb-empty { margin: 8px var(--side) 0; padding: 22px 20px; border-radius: 22px; background: var(--surface); text-align: center; }
.sb-empty svg.art { width: 150px; height: 104px; display: block; margin: 0 auto 10px; }
.sb-empty b { display: block; font: 800 22px/28px var(--ui-display); letter-spacing: -0.015em; }
.sb-empty p { margin: 6px auto 16px; max-width: 290px; font: 500 15px/21px var(--ui-font); color: var(--ink2); }
.sb-quick { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin-top: 14px; }
.sb-quick button { display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 12px 6px; border-radius: 16px; background: var(--fill); font: 600 13px/16px var(--ui-font); color: var(--ink); }
.sb-quick svg { width: 22px; height: 22px; }
.sb-more { display: flex; align-items: center; justify-content: space-between; width: calc(100% - 2 * var(--side)); margin: 14px var(--side) 0; padding: 14px 16px; border-radius: 18px; background: var(--surface); font: 600 15px/20px var(--ui-font); color: var(--ink); text-align: left; }
.sb-more span { color: var(--ink2); font-weight: 500; }
.sb-more .two { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
.sb-more .two b { font-weight: 700; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.sb-more .two span { font-size: 14px; line-height: 18px; }
.sb-more > span:last-child { flex: none; margin-left: 10px; }

/* calendar */
.sb-cal { margin: 0 var(--side); padding: 12px 10px 10px; border-radius: 22px; background: var(--surface); }
.sb-cal-h { display: flex; align-items: center; justify-content: space-between; padding: 0 4px 8px; }
.sb-cal-h b { font: 700 17px/22px var(--ui-font); }
.sb-cal-h small { display: block; font: 500 13px/17px var(--ui-font); color: var(--ink2); text-align: center; }
.sb-cal-g { display: grid; grid-template-columns: repeat(7, 1fr); gap: 2px; text-align: center; }
.sb-cal-g i { font: 600 12px/22px var(--ui-font); font-style: normal; color: var(--ink3); }
.sb-cal-g button { height: 46px; border-radius: 12px; display: flex; flex-direction: column; align-items: center; justify-content: flex-start; padding-top: 6px; gap: 4px; font: 600 15px/18px var(--ui-font); color: var(--ink); font-variant-numeric: tabular-nums; }
.sb-cal-g button.past { color: var(--ink3); }
.sb-cal-g button.now span:first-child { color: var(--accent); font-weight: 800; }
.sb-cal-g button.sel { background: var(--fill); }
.sb-dots { display: flex; gap: 2px; height: 7px; }
.sb-dots em { width: 7px; height: 7px; border-radius: 50%; }

/* spending */
.sb-donut { display: flex; align-items: center; gap: 18px; padding: 0 var(--side); }
.sb-donut svg { width: 150px; height: 150px; flex: none; }
.sb-donut .mid b { font: 800 26px/1 var(--ui-display); letter-spacing: -0.02em; font-variant-numeric: tabular-nums; }
.sb-leg { flex: 1; min-width: 0; display: grid; gap: 8px; }
.sb-leg div { display: flex; align-items: center; gap: 8px; font: 500 14px/18px var(--ui-font); }
.sb-leg em { width: 10px; height: 10px; border-radius: 3px; flex: none; }
.sb-leg span { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.sb-leg b { font-weight: 700; font-variant-numeric: tabular-nums; }
.sb-figs { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; padding: 0 var(--side); }
.sb-fig { padding: 14px; border-radius: 18px; background: var(--surface); }
.sb-fig b { display: block; font: 800 24px/1.05 var(--ui-display); letter-spacing: -0.02em; font-variant-numeric: tabular-nums; }
.sb-fig span { display: block; margin-top: 4px; font: 500 13px/17px var(--ui-font); color: var(--ink2); }
.sb-bars { display: grid; grid-template-columns: minmax(0, 1fr); gap: 12px; padding: 0 var(--side); }
.sb-bar { display: grid; grid-template-columns: 1fr auto; gap: 4px 10px; align-items: baseline; width: 100%; text-align: left; color: var(--ink); }
.sb-bar span { font: 600 15px/20px var(--ui-font); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.sb-bar b { font: 700 15px/20px var(--ui-font); font-variant-numeric: tabular-nums; }
.sb-bar i { grid-column: 1 / -1; height: 8px; border-radius: 4px; background: var(--fill); overflow: hidden; }
.sb-bar i em { display: block; height: 100%; border-radius: 4px; }

/* one subscription */
.sb-band { --c: #7d6bff; --t: #fff; margin: 0 var(--side); padding: 18px; border-radius: 24px; background: var(--c); color: var(--t); position: relative; overflow: hidden; }
.sb-band::after { content: ''; position: absolute; inset: 0; background: linear-gradient(130deg, rgba(255, 255, 255, .18), transparent 60%); pointer-events: none; }
.sb-band .sb-tile { width: 56px; height: 56px; border-radius: 17px; font-size: 26px; }
.sb-band h2 { margin: 12px 0 0; font: 800 28px/1.1 var(--ui-display); letter-spacing: -0.02em; overflow-wrap: anywhere; }
.sb-band p { margin: 4px 0 0; font: 600 16px/21px var(--ui-font); opacity: .86; }
.sb-band .big { margin-top: 14px; font: 800 40px/1 var(--ui-display); letter-spacing: -0.03em; font-variant-numeric: tabular-nums; }
.sb-band .big i { font-style: normal; font-size: 18px; letter-spacing: 0; opacity: .8; margin-left: 4px; }

/* review */
.sb-rev { flex: 1; display: flex; flex-direction: column; justify-content: center; gap: 18px; padding: 0 var(--side); }
.sb-rev .sb-band { margin: 0; padding: 22px; transition: transform 260ms var(--ease), opacity 260ms var(--ease); }
.sb-rev .sb-band.go-l { transform: translateX(-110%) rotate(-6deg); opacity: 0; }
.sb-rev .sb-band.go-r { transform: translateX(110%) rotate(6deg); opacity: 0; }
.sb-rev h3 { margin: 0; text-align: center; font: 800 24px/30px var(--ui-display); letter-spacing: -0.015em; }
.sb-rev .btns { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.sb-rev .note { text-align: center; font: 500 14px/19px var(--ui-font); color: var(--ink2); }

/* add */
.sb-lab { display: block; margin: 18px 0 8px; font: 600 14px/18px var(--ui-font); color: var(--ink2); }
.sb-cats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; }
.sb-cats button { display: flex; flex-direction: column; align-items: center; gap: 4px; padding: 9px 2px; border-radius: 14px; background: var(--fill); font: 600 12px/15px var(--ui-font); color: var(--ink); }
.sb-cats button svg { width: 21px; height: 21px; }
.sb-cats button.on { background: var(--accent); color: var(--accent-ink); }
.sb-cols { display: flex; flex-wrap: wrap; gap: 10px; }
.sb-cols button { width: 34px; height: 34px; border-radius: 50%; }
.sb-cols button.on { box-shadow: 0 0 0 3px var(--surface), 0 0 0 5px var(--ink); }
.sb-every { display: flex; align-items: center; gap: 10px; margin-top: 10px; font: 600 16px/1 var(--ui-font); }
.sb-every input { width: 64px; text-align: center; }
.sb-cur { font: 700 36px/1 var(--ui-display); color: var(--ink2); }

/* how far through its time each one is, round its tile */
.sb-card .sb-tile { position: relative; }
.sb-tile .sb-cyc { position: absolute; left: -4px; top: -4px; width: 54px; height: 54px; overflow: visible; pointer-events: none; }
.sb-cyc rect { fill: none; stroke-width: 2.5; }
.sb-cyc .t { stroke: color-mix(in srgb, var(--t) 22%, transparent); }
.sb-cyc .b { stroke: var(--t); stroke-linecap: round; }

/* how to cancel */
.sb-steps { list-style: none; margin: 0; padding: 0; display: grid; gap: 14px; counter-reset: st; }
.sb-steps li { display: grid; grid-template-columns: 30px minmax(0, 1fr); gap: 12px; align-items: start; font: 500 16px/22px var(--ui-font); counter-increment: st; }
.sb-steps li::before { content: counter(st); width: 30px; height: 30px; border-radius: 50%; display: grid; place-items: center; background: var(--accent-soft); color: var(--accent); font: 800 15px/1 var(--ui-font); }
.sb-via { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
.sb-via button { padding: 12px 10px; border-radius: 14px; background: var(--fill); font: 600 14px/18px var(--ui-font); color: var(--ink); text-align: center; }
.sb-via button.on { background: var(--accent); color: var(--accent-ink); }
.sb-tip { margin-top: 18px; padding: 12px 14px; border-radius: 16px; background: var(--fill); font: 500 14px/19px var(--ui-font); color: var(--ink2); }

/* worth it */
.sb-use { margin: 0 var(--side); }
.sb-use p { margin: 10px 0 0; font: 500 14px/19px var(--ui-font); color: var(--ink2); }
.sb-rare { margin: 0 var(--side); padding: 14px 16px; border-radius: 18px; background: color-mix(in srgb, var(--warn) 14%, var(--surface)); }
.sb-rare b { display: block; font: 800 22px/1.1 var(--ui-display); letter-spacing: -0.02em; font-variant-numeric: tabular-nums; }
.sb-rare span { display: block; margin-top: 4px; font: 500 14px/19px var(--ui-font); color: var(--ink2); }
.sb-rare .ui-list { margin: 12px 0 0; }
#sp-year .ui-bars { padding: 0 var(--side); }
.sb-yr-note { padding: 10px var(--side) 0; font: 500 14px/19px var(--ui-font); color: var(--ink2); }
.sb-rev .used { text-align: center; font: 600 14px/18px var(--ui-font); color: var(--warn); margin-top: -6px; }
</style>
</head>
<body>
<div class="ui-app" id="app">

  <section class="ui-screen" id="home">
    <div class="ui-scroll"><div class="sb-in">
      <div class="sb-top">
        <div class="sb-hero"><small id="h-lab">You pay</small><button class="sb-total" type="button" id="h-total" aria-label="Switch between a month and a year">£0<i>a month</i></button><p id="h-sub"></p></div>
        <button class="ui-roundbtn" type="button" data-settings aria-label="Settings"></button>
      </div>
      <div class="sb-soon" id="h-soon"></div>
      <div id="h-trial"></div>
      <div class="sb-views"><div class="ui-seg" id="h-view"><button type="button" data-v="up" class="on">Upcoming</button><button type="button" data-v="cal">Calendar</button><button type="button" data-v="spend">Spending</button></div></div>
      <div id="h-body"></div>
      
    </div></div>
    <button class="ui-fab" type="button" id="h-add" aria-label="Add a subscription"></button>
  </section>

  <section class="ui-screen" id="sub" hidden>
    <header class="ui-nav"><div class="ui-nav-l"><button class="ui-navbtn back" type="button" data-back></button></div><div class="ui-nav-title" id="s-nt"></div><div class="ui-nav-r"><button class="ui-navbtn" type="button" id="s-edit">Edit</button></div></header>
    <div class="ui-scroll"><div class="sb-in" id="s-body" style="padding-top:8px"></div></div>
  </section>

  <section class="ui-screen" id="rev" hidden>
    <header class="ui-nav"><div class="ui-nav-l"><button class="ui-navbtn back" type="button" data-back></button></div><div class="ui-nav-title" id="r-nt">Keep or cancel?</div><div class="ui-nav-r"></div></header>
    <div class="ui-scroll" style="display:flex;flex-direction:column"><div class="sb-rev" id="r-body"></div><div style="height:30px"></div></div>
  </section>

  <section class="ui-screen" id="set" data-sub="Your subscriptions, on this phone" hidden>
    <header class="ui-nav"><div class="ui-nav-l"><button class="ui-navbtn back" type="button" data-back></button></div><div class="ui-nav-title">Settings</div><div class="ui-nav-r"></div></header>
    <div class="ui-scroll"><div class="sb-in">
      <div class="ui-head"><h1 class="ui-largetitle">Settings</h1></div>
      <div class="ui-section" style="margin-top:14px"><div class="ui-section-head"><h3 class="ui-headline">Currency</h3></div><div class="ui-pad"><div class="ui-seg" id="st-cur"><button type="button" data-v="£">£ Pounds</button><button type="button" data-v="$">$ Dollars</button><button type="button" data-v="€">€ Euros</button></div></div></div>
      <div class="ui-section" style="margin-top:22px"><div class="ui-section-head"><h3 class="ui-headline">Show totals for</h3></div><div class="ui-pad"><div class="ui-seg" id="st-per"><button type="button" data-v="m">A month</button><button type="button" data-v="y">A year</button></div></div></div>
      <div class="ui-section" style="margin-top:22px"><div class="ui-section-head"><h3 class="ui-headline">Sort by</h3></div><div class="ui-pad"><div class="ui-seg" id="st-sort"><button type="button" data-v="date">Next due</button><button type="button" data-v="price">Price</button><button type="button" data-v="name">Name</button><button type="button" data-v="often">How often</button></div></div></div>
      <div class="ui-section" style="margin-top:22px"><div class="ui-list">
        <button class="ui-row" type="button" id="st-review"><span class="ui-row-main"><span class="ui-row-title">Review your subscriptions</span><span class="ui-row-sub">Keep or cancel, one at a time</span></span></button>
        <button class="ui-row" type="button" id="st-import" hidden><span class="ui-row-main"><span class="ui-row-title">Bring in from a spreadsheet</span><span class="ui-row-sub">Name, price, how often, next payment</span></span></button>
        <button class="ui-row" type="button" id="st-copy"><span class="ui-row-main"><span class="ui-row-title">Copy as a spreadsheet</span></span></button>
        <button class="ui-row" type="button" id="st-wipe" data-confirm="Every subscription, cancelled ones and price changes. You can undo it straight after."><span class="ui-row-main"><span class="ui-row-title" style="color:var(--bad)">Delete everything</span></span></button>
      </div></div>
      <p class="ui-footnote" style="padding:14px var(--side) 0">This app can’t see your bank or cancel anything for you. The prices and dates are the ones you put in, so cancel with the company too.</p>
      <div style="height:40px"></div>
    </div></div>
  </section>
</div>

<!-- add or edit -->
<div class="ui-sheet" id="sh-add" hidden role="dialog" aria-label="A subscription">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" id="a-cancel">Cancel</button><h2 id="a-t">New subscription</h2><button class="ui-navbtn strong" type="button" id="a-save">Save</button></div>
  <div class="ui-sheet-body"><div class="ui-pad">
    <input enterkeyhint="done" class="ui-input" id="a-name" type="text" maxlength="40" placeholder="Name, like your music app" autocomplete="off">
    <span class="sb-lab">What is it?</span>
    <div class="sb-cats" id="a-cats"></div>
    <span class="sb-lab" id="a-plab">Price</span>
    <div class="ui-bigfield" style="padding-top:2px"><span class="sb-cur" id="a-cur">£</span><input enterkeyhint="done" id="a-price" type="text" inputmode="decimal" placeholder="0.00" aria-label="Price"></div>
    <span class="sb-lab">How often</span>
    <div class="ui-seg" id="a-often"><button type="button" data-v="w">Weekly</button><button type="button" data-v="m">Monthly</button><button type="button" data-v="y">Yearly</button><button type="button" data-v="x">Other</button></div>
    <div class="sb-every" id="a-every" hidden>Every <input enterkeyhint="done" class="ui-input" id="a-n" type="number" min="1" max="99" value="3" inputmode="numeric"> <div class="ui-seg" id="a-unit" style="flex:1"><button type="button" data-v="w">weeks</button><button type="button" data-v="m">months</button><button type="button" data-v="y">years</button></div></div>
    <div class="ui-list" style="margin-top:18px">
      <div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">It’s a free trial</span><span class="ui-row-sub">We’ll show when it ends</span></span><button class="ui-switch" type="button" role="switch" id="a-trial" aria-label="It’s a free trial"></button></div>
    </div>
    <div id="a-trialw" hidden><span class="sb-lab">Free trial ends</span><input class="ui-input" id="a-tend" type="date"></div>
    <span class="sb-lab" id="a-nlab">Next payment</span>
    <input class="ui-input" id="a-next" type="date">
    <div id="a-startw"><span class="sb-lab">Started paying (if you know)</span><input class="ui-input" id="a-start" type="date"></div>
    <span class="sb-lab">Colour</span>
    <div class="sb-cols" id="a-cols"></div>
    <span class="sb-lab">Paid with</span>
    <input enterkeyhint="done" class="ui-input" id="a-card" type="text" maxlength="40" placeholder="The card or account, like Debit card ending 4417">
    <span class="sb-lab">Where it’s paid</span>
    <div class="sb-via" id="a-via"></div>
    <span class="sb-lab">Note</span>
    <input enterkeyhint="done" class="ui-input" id="a-note" type="text" maxlength="160" placeholder="Shared with family, cancel before July…">
    <div style="height:24px"></div>
  </div></div>
</div>

<!-- how to cancel -->
<div class="ui-sheet" id="sh-how" hidden role="dialog" aria-labelledby="hw-t">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><span></span><h2 id="hw-t">How to cancel</h2><button class="ui-navbtn strong" type="button" id="hw-done">Done</button></div>
  <div class="ui-sheet-body"><div class="ui-pad" id="hw-body"></div></div>
</div>

<!-- a day in the calendar, and cancelled ones -->
<div class="ui-sheet" id="sh-list" hidden role="dialog" aria-label="A list">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><span></span><h2 id="l-t"></h2><button class="ui-navbtn strong" type="button" id="l-done">Done</button></div>
  <div class="ui-sheet-body"><div id="l-body" style="padding:4px 0 24px"></div></div>
</div>

<script>
(async function () {
  'use strict';
  var root = document.documentElement, $ = function (s) { return document.querySelector(s); }, $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var esc = UI.esc, icon = UI.icon, ymd = UI.ymd, KEY = 'subs:v1', DAY = 864e5;
  var host = window.host || null, on = UI.on;
  var uid = function () { return Math.random().toString(36).slice(2, 10); };
  var parse = function (k) { var p = String(k).split('-'); return new Date(+p[0], +p[1] - 1, +(p[2] || 1)); };
  var today = function () { return ymd(new Date()); };
  var days = function (a, b) { return Math.round((parse(b) - parse(a)) / DAY); };

  var CATS = [
    { id: 'tv', t: 'TV and films', ic: 'tv' }, { id: 'music', t: 'Music', ic: 'music' }, { id: 'games', t: 'Games', ic: 'game' }, { id: 'cloud', t: 'Storage', ic: 'cloud' },
    { id: 'phone', t: 'Phone', ic: 'phone' }, { id: 'home', t: 'Home bills', ic: 'home' }, { id: 'gym', t: 'Fitness', ic: 'barbell' }, { id: 'news', t: 'News', ic: 'book' },
    { id: 'apps', t: 'Apps', ic: 'briefcase' }, { id: 'food', t: 'Food', ic: 'cup' }, { id: 'cover', t: 'Insurance', ic: 'umbrella' }, { id: 'other', t: 'Other', ic: 'receipt' }
  ];
  var COLS = ['#e5484d', '#e5590a', '#f5b100', '#2b9a64', '#0f9486', '#0b7fe0', '#3e63dd', '#8e4ec6', '#d6409f', '#697180'];
  var CATCOL = { tv: 0, music: 3, games: 7, cloud: 5, phone: 6, home: 4, gym: 1, news: 9, apps: 8, food: 2, cover: 4, other: 9 };
  var catOf = function (id) { return CATS.filter(function (c) { return c.id === id; })[0] || CATS[CATS.length - 1]; };
  function inkOn(hex) { var h = hex.replace('#', ''), r = parseInt(h.slice(0, 2), 16) / 255, g = parseInt(h.slice(2, 4), 16) / 255, b = parseInt(h.slice(4, 6), 16) / 255; var L = function (c) { return c <= .03928 ? c / 12.92 : Math.pow((c + .055) / 1.055, 2.4); }; var l = .2126 * L(r) + .7152 * L(g) + .0722 * L(b); return (1.05) / (l + .05) >= 3 ? '#ffffff' : '#17181d'; }

  /* ---------- what is kept ---------- */
  var S;
  try { S = await UI.store.get(KEY); } catch (e) { S = null; }
  var fresh = !S;
  if (!S || typeof S !== 'object') S = {};
  S.subs = Array.isArray(S.subs) ? S.subs : []; S.cur = S.cur || '£'; S.per = S.per || 'm'; S.sort = S.sort || 'date';
  var save = function () { UI.store.set(KEY, S); };
  var money = function (v, whole) { var n = Math.abs(v), s = n.toLocaleString('en-GB', { minimumFractionDigits: whole ? 0 : 2, maximumFractionDigits: whole ? 0 : 2 }); return (v < 0 ? '−' : '') + S.cur + s; };

  /* ---------- dates and money ---------- */
  function step(k, sub, n) { // move a date on by n payments
    var d = parse(k), every = sub.n || 1;
    if (sub.unit === 'w') { d.setDate(d.getDate() + 7 * every * n); return ymd(d); }
    var months = (sub.unit === 'y' ? 12 : 1) * every * n, day = sub.day || d.getDate(), t = new Date(d.getFullYear(), d.getMonth() + months, 1), last = new Date(t.getFullYear(), t.getMonth() + 1, 0).getDate();
    t.setDate(Math.min(day, last)); return ymd(t);
  }
  function nextOf(sub) { // the next payment on or after today
    var k = sub.trial && sub.tend && sub.tend >= today() ? sub.tend : sub.next, td = today(), guard = 0;
    while (k < td && guard++ < 2000) k = step(k, sub, 1);
    return k;
  }
  function perMonth(sub) { var p = +sub.price || 0, n = sub.n || 1; return sub.unit === 'w' ? p * 52 / 12 / n : sub.unit === 'y' ? p / 12 / n : p / n; }
  var onTrial = function (sub) { return !!(sub.trial && sub.tend && sub.tend >= today()); };
  var live = function () { return S.subs.filter(function (s) { return !s.off; }); };
  function oftenText(sub) { var n = sub.n || 1, u = { w: 'week', m: 'month', y: 'year' }[sub.unit || 'm']; return n === 1 ? 'Every ' + u : 'Every ' + n + ' ' + u + 's'; }
  function unitText(sub) { var n = sub.n || 1, u = sub.unit || 'm'; return n > 1 ? 'every ' + n + ' ' + { w: 'weeks', m: 'months', y: 'years' }[u] : { w: 'a week', m: 'a month', y: 'a year' }[u]; }
  function inText(k) { var n = days(today(), k); return n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : n < 7 ? 'in ' + n + ' days' : n < 14 ? 'in a week' : parse(k).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }); }
  function paidSoFar(sub) { if (!sub.start) return null; var k = sub.start, td = today(), n = 0, sum = 0, guard = 0, hist = (sub.hist || []).slice().sort(function (a, b) { return a.at < b.at ? -1 : 1; }); var end = sub.off ? sub.off : td; while (k <= end && guard++ < 3000) { var price = +sub.price; for (var i = hist.length - 1; i >= 0; i--) { if (hist[i].at > k) price = hist[i].from; } sum += price; n++; k = step(k, sub, 1); } return { n: n, sum: sum }; }
  function upcoming(sub, count) { var out = [], k = nextOf(sub); for (var i = 0; i < count; i++) { out.push(k); k = step(k, sub, 1); } return out; }
  function billsIn(from, to) { var out = []; live().forEach(function (s) { var k = nextOf(s), g = 0; while (k <= to && g++ < 400) { if (k >= from && !(onTrial(s) && k < s.tend)) out.push({ s: s, k: k }); k = step(k, s, 1); } }); return out.sort(function (a, b) { return a.k < b.k ? -1 : 1; }); }

  /* ---------- the drawn empty state: a stack of cards ---------- */
  var EMPTY_ART = '<svg class="art" viewBox="0 0 150 104" aria-hidden="true"><rect x="22" y="10" width="106" height="30" rx="10" fill="#8e4ec6" transform="rotate(-6 75 25)"/><rect x="18" y="36" width="114" height="30" rx="10" fill="#0090ff" transform="rotate(3 75 51)"/><rect x="14" y="62" width="122" height="32" rx="11" fill="#30a46c"/><rect x="24" y="69" width="18" height="18" rx="6" fill="#fff" opacity=".35"/><rect x="50" y="73" width="44" height="5" rx="2.5" fill="#fff" opacity=".85"/><rect x="50" y="81" width="28" height="4" rx="2" fill="#fff" opacity=".55"/><rect x="104" y="72" width="22" height="7" rx="3.5" fill="#fff" opacity=".85"/></svg>';

  /* ---------- home ---------- */
  var VIEW = 'up', CM = new Date(), SEL = null;
  CM.setDate(1);
  function renderHome() {
    var L = live(), paying = L.filter(function (s) { return !onTrial(s); }), m = paying.reduce(function (a, s) { return a + perMonth(s); }, 0), yr = m * 12;
    var big = S.per === 'y' ? yr : m;
    var shown = money(big, S.per === 'y' && big >= 1000);
    $('#h-total').innerHTML = esc(shown) + '<i>' + (S.per === 'y' ? 'a year' : 'a month') + '</i>';
    $('#h-total').style.setProperty('--fs', shown.length <= 7 ? '52px' : shown.length <= 8 ? '46px' : '40px');
    $('.sb-hero').hidden = !S.subs.length; $('#h-add').hidden = !S.subs.length;
    $('#h-sub').textContent = !L.length ? 'Nothing to pay right now' : paying.length + (paying.length === 1 ? ' subscription' : ' subscriptions') + ' · ' + (S.per === 'y' ? money(m) + ' a month' : money(yr, yr >= 1000) + ' a year');
    // the next seven days and this month
    var td = today(), wk = billsIn(td, ymd(new Date(Date.now() + 6 * DAY))), mEnd = ymd(new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0)), rest = billsIn(td, mEnd);
    var sum = function (l) { return l.reduce(function (a, x) { return a + (+x.s.price || 0); }, 0); };
    $('#h-soon').innerHTML = L.length ? '<div><b>' + esc(money(sum(wk))) + '</b><span>due in the next 7 days' + (wk.length ? ' · ' + wk.length + (wk.length === 1 ? ' payment' : ' payments') : '') + '</span></div><div><b>' + esc(money(sum(rest))) + '</b><span>still to pay this month</span></div>' : '';
    $('#h-soon').hidden = !L.length;
    // free trials ending soon
    var tr = L.filter(function (s) { return onTrial(s) && days(td, s.tend) <= 7; }).sort(function (a, b) { return a.tend < b.tend ? -1 : 1; });
    $('#h-trial').innerHTML = tr.map(function (s) { var n = days(td, s.tend); return '<button class="sb-more" type="button" data-open="' + s.id + '" style="background:color-mix(in srgb, var(--warn) 16%, var(--surface))"><span class="two"><b>' + esc(s.name) + '</b><span>Free trial ends ' + (n === 0 ? 'today' : n === 1 ? 'tomorrow' : 'in ' + n + ' days') + '</span></span><span>then ' + esc(money(+s.price)) + '</span></button>'; }).join('');
    $$('#h-view [data-v]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-v') === VIEW); });
    $('#h-view').parentElement.hidden = !S.subs.length;
    if (!S.subs.length) return renderEmpty();
    if (VIEW === 'cal') renderCal(); else if (VIEW === 'spend') renderSpend(); else renderUp();
    $$('#home [data-open]').forEach(function (b) { b.onclick = function () { openSub(b.getAttribute('data-open')); }; });
  }
  function renderEmpty() {
    $('#h-body').innerHTML = '<div class="sb-empty" style="margin-top:22px">' + EMPTY_ART + '<b>What do you pay for?</b><p>Add your subscriptions and bills to see what they cost a month and a year, and what’s due next.</p><button class="ui-btn block" type="button" id="e-add">' + icon('add') + ' Add a subscription</button><div class="sb-quick">' + CATS.slice(0, 6).map(function (c) { return '<button type="button" data-q="' + c.id + '">' + icon(c.ic) + c.t + '</button>'; }).join('') + '</div></div>';
    $('#e-add').onclick = function () { openAdd(null); };
    $$('#h-body [data-q]').forEach(function (b) { b.onclick = function () { openAdd(null, b.getAttribute('data-q')); }; });
  }
  function cyc(s, k) { // how far it is through the time between payments, 0 to 1
    if (!k || s.off) return null; var td = today();
    if (onTrial(s)) { var st = ymd(new Date(s.at || Date.now())), tot = Math.max(1, days(st, s.tend)); return Math.max(0, Math.min(1, 1 - days(td, s.tend) / tot)); }
    var prev = step(k, s, -1), tot2 = Math.max(1, days(prev, k)); return Math.max(0, Math.min(1, 1 - days(td, k) / tot2));
  }
  var ring = function (f) { return f == null ? '' : '<svg class="sb-cyc" viewBox="0 0 54 54" aria-hidden="true"><rect class="t" x="1.25" y="1.25" width="51.5" height="51.5" rx="17" pathLength="100"/>' + (f > 0.01 ? '<rect class="b" x="1.25" y="1.25" width="51.5" height="51.5" rx="17" pathLength="100" stroke-dasharray="' + (f * 100).toFixed(1) + ' 100"/>' : '') + '</svg>'; };
  function card(s, k) {
    var c = COLS[s.col == null ? 6 : s.col], t = inkOn(c), tri = onTrial(s), cat = catOf(s.cat);
    var sub = s.off ? 'Cancelled ' + parse(s.off).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : tri ? '<span class="sb-pill">Free trial</span> ends ' + inText(s.tend).toLowerCase() : oftenText(s) + (s.card ? ' · ' + esc(s.card) : '');
    return '<button class="sb-card' + (s.off ? ' off' : '') + '" type="button" data-open="' + s.id + '" style="--c:' + c + ';--t:' + t + '"><span class="sb-tile">' + ring(cyc(s, k)) + (s.ic ? icon(cat.ic) : esc((s.name || '?').trim().charAt(0).toUpperCase())) + '</span><span class="m"><b>' + esc(s.name) + '</b><small>' + sub + '</small></span><span class="r"><b>' + esc(money(+s.price)) + '</b><small>' + (s.off ? 'saved' : k ? esc(inText(k)) : '') + '</small></span></button>';
  }
  function renderUp() {
    var td = today(), L = live().map(function (s) { return { s: s, k: nextOf(s) }; });
    if (S.sort === 'price') L.sort(function (a, b) { return perMonth(b.s) - perMonth(a.s); });
    else if (S.sort === 'name') L.sort(function (a, b) { return a.s.name.localeCompare(b.s.name); });
    else if (S.sort === 'often') L.sort(function (a, b) { return perMonth(b.s) - perMonth(a.s); });
    else L.sort(function (a, b) { return a.k < b.k ? -1 : a.k > b.k ? 1 : 0; });
    var h = '';
    if (S.sort === 'date') {
      var groups = [['Due this week', function (x) { return days(td, x.k) < 7; }], ['Later this month', function (x) { return days(td, x.k) >= 7 && parse(x.k).getMonth() === new Date().getMonth() && parse(x.k).getFullYear() === new Date().getFullYear(); }], ['Later on', function () { return true; }]], used = {};
      groups.forEach(function (g) { var l = L.filter(function (x) { return !used[x.s.id] && g[1](x); }); l.forEach(function (x) { used[x.s.id] = 1; }); if (!l.length) return; h += '<div class="sb-sec"><div class="sb-sh"><h2>' + g[0] + '</h2><span>' + esc(money(l.reduce(function (a, x) { return a + (+x.s.price || 0); }, 0))) + '</span></div><div class="sb-list">' + l.map(function (x) { return card(x.s, x.k); }).join('') + '</div></div>'; });
    } else if (S.sort === 'often') {
      var G = [['Free trials', function (x) { return onTrial(x.s); }, function (l) { return 'then ' + money(l.reduce(function (a, x) { return a + perMonth(x.s); }, 0)) + ' a month'; }], ['Weekly', function (x) { return x.s.unit === 'w'; }, function (l) { return money(l.reduce(function (a, x) { return a + (+x.s.price || 0) / (x.s.n || 1); }, 0)) + ' a week'; }], ['Monthly', function (x) { return x.s.unit !== 'w' && x.s.unit !== 'y'; }, function (l) { return money(l.reduce(function (a, x) { return a + perMonth(x.s); }, 0)) + ' a month'; }], ['Yearly', function () { return true; }, function (l) { var y = l.reduce(function (a, x) { return a + perMonth(x.s) * 12; }, 0); return money(y, y >= 1000) + ' a year'; }]], took = {};
      G.forEach(function (g) { var l = L.filter(function (x) { return !took[x.s.id] && g[1](x); }); l.forEach(function (x) { took[x.s.id] = 1; }); if (!l.length) return; h += '<div class="sb-sec"><div class="sb-sh"><h2>' + g[0] + '</h2><span>' + esc(g[2](l)) + '</span></div><div class="sb-list">' + l.map(function (x) { return card(x.s, x.k); }).join('') + '</div></div>'; });
    } else h = '<div class="sb-sec"><div class="sb-list">' + L.map(function (x) { return card(x.s, x.k); }).join('') + '</div></div>';
    var off = S.subs.filter(function (s) { return s.off; });
    if (off.length) { var sv = off.reduce(function (a, s) { return a + perMonth(s) * 12; }, 0); h += '<button class="sb-more" type="button" id="h-off"><b style="font-weight:600">Cancelled (' + off.length + ')</b><span>saving ' + esc(money(sv, sv >= 1000)) + ' a year</span></button>'; }
    if (live().length >= 3) h += '<button class="sb-more" type="button" id="h-rev"><b style="font-weight:600">Keep or cancel?</b><span>Go through them one by one</span></button>';
    $('#h-body').innerHTML = h;
    if ($('#h-off')) $('#h-off').onclick = showCancelled;
    if ($('#h-rev')) $('#h-rev').onclick = startReview;
  }
  function renderCal() {
    var y = CM.getFullYear(), mo = CM.getMonth(), first = ymd(new Date(y, mo, 1)), last = ymd(new Date(y, mo + 1, 0)), td = today();
    var list = [], byDay = {};
    live().forEach(function (s) {
      var nx = nextOf(s), k = nx, g = 0, ok = function (d) { return (!s.start || d >= s.start) && !(s.trial && s.tend && d < s.tend); };
      while (k > first && g++ < 3000) { var b = step(k, s, -1); if (b < first) break; k = b; }
      while (k <= last && g++ < 6000) { if (ok(k) && (k >= td || k < nx)) list.push({ s: s, k: k }); k = step(k, s, 1); }
    });
    list.forEach(function (x) { (byDay[x.k] = byDay[x.k] || []).push(x.s); });
    var total = list.reduce(function (a, x) { return a + (+x.s.price || 0); }, 0);
    var lead = (new Date(y, mo, 1).getDay() + 6) % 7, n = new Date(y, mo + 1, 0).getDate(), cells = '';
    for (var i = 0; i < lead; i++) cells += '<span></span>';
    for (var d = 1; d <= n; d++) { var k = ymd(new Date(y, mo, d)), b = byDay[k] || []; cells += '<button type="button" data-k="' + k + '" class="' + (k < td ? 'past ' : '') + (k === td ? 'now ' : '') + (SEL === k ? 'sel' : '') + '"><span>' + d + '</span><span class="sb-dots">' + b.slice(0, 3).map(function (s) { return '<em style="background:' + COLS[s.col == null ? 6 : s.col] + '"></em>'; }).join('') + '</span></button>'; }
    var h = '<div class="sb-sec" style="margin-top:16px"><div class="sb-cal"><div class="sb-cal-h"><button class="ui-iconbtn bare" type="button" data-m="-1" aria-label="Previous month">' + icon('back') + '</button><div><b>' + CM.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }) + '</b><small>' + esc(money(total)) + ' in all</small></div><button class="ui-iconbtn bare" type="button" data-m="1" aria-label="Next month">' + icon('forward') + '</button></div><div class="sb-cal-g">' + ['M', 'T', 'W', 'T', 'F', 'S', 'S'].map(function (w) { return '<i>' + w + '</i>'; }).join('') + cells + '</div></div></div>';
    var shown = SEL ? (byDay[SEL] ? [[SEL, byDay[SEL]]] : []) : Object.keys(byDay).sort().filter(function (k) { return k >= td; }).slice(0, 4).map(function (k) { return [k, byDay[k]]; });
    if (SEL && !shown.length) h += '<p style="padding:14px var(--side) 0;color:var(--ink2);font:500 15px/20px var(--ui-font)">Nothing due on ' + parse(SEL).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }) + '.</p>';
    else if (!shown.length) h += '<p style="padding:14px var(--side) 0;color:var(--ink2);font:500 15px/20px var(--ui-font)">Nothing left to pay in ' + CM.toLocaleDateString('en-GB', { month: 'long' }) + '.</p>';
    shown.forEach(function (p) { h += '<div class="sb-sec" style="margin-top:18px"><div class="sb-sh"><h2>' + (p[0] === td ? 'Today' : parse(p[0]).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })) + '</h2><span>' + esc(money(p[1].reduce(function (a, s) { return a + (+s.price || 0); }, 0))) + '</span></div><div class="sb-list">' + p[1].map(function (s) { return card(s, p[0] >= td ? p[0] : null); }).join('') + '</div></div>'; });
    $('#h-body').innerHTML = h;
    $$('#h-body [data-m]').forEach(function (b) { b.onclick = function () { CM = new Date(CM.getFullYear(), CM.getMonth() + +b.getAttribute('data-m'), 1); SEL = null; renderCal(); bindOpen(); }; });
    $$('#h-body [data-k]').forEach(function (b) { b.onclick = function () { var k = b.getAttribute('data-k'); SEL = SEL === k ? null : k; renderCal(); bindOpen(); }; });
  }
  function bindOpen() { $$('#home [data-open]').forEach(function (b) { b.onclick = function () { openSub(b.getAttribute('data-open')); }; }); }
  function renderSpend() {
    var L = live().filter(function (s) { return !onTrial(s); }), m = L.reduce(function (a, s) { return a + perMonth(s); }, 0), by = {};
    if (!L.length) { $('#h-body').innerHTML = '<p style="padding:18px var(--side) 0;color:var(--ink2);font:500 15px/20px var(--ui-font)">Once you’re paying for something, you’ll see where the money goes here.</p>'; return; }
    L.forEach(function (s) { by[s.cat || 'other'] = (by[s.cat || 'other'] || 0) + perMonth(s); });
    var cats = Object.keys(by).sort(function (a, b) { return by[b] - by[a]; }), R = 60, C = 2 * Math.PI * R, at = 0;
    var arcs = cats.map(function (c) { var f = m ? by[c] / m : 0, len = Math.max(0, f * C - (cats.length > 1 ? 3 : 0)), out = '<circle cx="75" cy="75" r="' + R + '" fill="none" stroke="' + COLS[CATCOL[c] == null ? 9 : CATCOL[c]] + '" stroke-width="16" stroke-dasharray="' + len.toFixed(2) + ' ' + C.toFixed(2) + '" stroke-dashoffset="' + (-at).toFixed(2) + '" transform="rotate(-90 75 75)" stroke-linecap="butt"/>'; at += f * C; return out; }).join('');
    var h = '<div class="sb-sec" style="margin-top:18px"><div class="sb-donut"><div style="position:relative;flex:none"><svg viewBox="0 0 150 150" aria-hidden="true"><circle cx="75" cy="75" r="' + R + '" fill="none" stroke="var(--fill)" stroke-width="16"/>' + arcs + '</svg><div class="mid" style="position:absolute;inset:0;display:grid;place-items:center;text-align:center"><div><b>' + esc(money(m, m >= 100)) + '</b><div style="font:500 13px/17px var(--ui-font);color:var(--ink2)">a month</div></div></div></div><div class="sb-leg">' + cats.slice(0, 6).map(function (c) { return '<div><em style="background:' + COLS[CATCOL[c] == null ? 9 : CATCOL[c]] + '"></em><span>' + esc(catOf(c).t) + '</span><b>' + Math.round(by[c] / (m || 1) * 100) + '%</b></div>'; }).join('') + '</div></div></div>';
    var off = S.subs.filter(function (s) { return s.off; }), saved = off.reduce(function (a, s) { return a + perMonth(s) * 12; }, 0), sinceSaved = off.reduce(function (a, s) { var k = s.next, n = 0, g = 0; while (k <= s.off && g++ < 3000) k = step(k, s, 1); while (k <= today() && g++ < 6000) { n++; k = step(k, s, 1); } return a + n * (+s.price || 0); }, 0);
    var rises = []; S.subs.forEach(function (s) { (s.hist || []).forEach(function (hh) { if (hh.to > hh.from) rises.push({ s: s, h: hh }); }); });
    var riseYr = rises.reduce(function (a, r) { var f = r.s.unit === 'w' ? 52 / (r.s.n || 1) : r.s.unit === 'y' ? 1 / (r.s.n || 1) : 12 / (r.s.n || 1); return a + (r.h.to - r.h.from) * f; }, 0);
    h += '<div class="sb-sec"><div class="sb-figs"><div class="sb-fig"><b>' + esc(money(m * 12, true)) + '</b><span>a year · ' + esc(money(m * 60, true)) + ' over five years</span></div><div class="sb-fig"><b>' + esc(money(m / 30.44)) + '</b><span>a day, on average</span></div><div class="sb-fig"><b style="color:var(--good)">' + esc(money(saved, true)) + '</b><span>a year saved by cancelling' + (sinceSaved ? ' · ' + esc(money(sinceSaved, true)) + ' so far' : '') + '</span></div><div class="sb-fig"><b' + (riseYr > 0 ? ' style="color:var(--bad)"' : '') + '>' + (riseYr > 0 ? '+' : '') + esc(money(riseYr, true)) + '</b><span>a year from price rises</span></div></div></div>';
    var top = L.slice().sort(function (a, b) { return perMonth(b) - perMonth(a); }).slice(0, 6), mx = top.length ? perMonth(top[0]) * 12 : 1;
    h += '<div class="sb-sec"><div class="sb-sh"><h2>Costs the most</h2><span>a year</span></div><div class="sb-bars">' + top.map(function (s) { var yv = perMonth(s) * 12; return '<button class="sb-bar" type="button" data-open="' + s.id + '"><span>' + esc(s.name) + '</span><b>' + esc(money(yv, yv >= 1000)) + '</b><i><em style="width:' + Math.max(4, yv / mx * 100).toFixed(1) + '%;background:' + COLS[s.col == null ? 6 : s.col] + '"></em></i></button>'; }).join('') + '</div></div>';
    if (on('year')) {
      var td0 = today(), months = [], d0 = new Date(); d0.setDate(1);
      for (var mi = 0; mi < 12; mi++) { var a0 = new Date(d0.getFullYear(), d0.getMonth() + mi, 1), b0 = new Date(d0.getFullYear(), d0.getMonth() + mi + 1, 0), bl = billsIn(mi ? ymd(a0) : td0, ymd(b0)), by2 = {}; bl.forEach(function (x) { by2[x.s.id] = (by2[x.s.id] || 0) + (+x.s.price || 0); }); months.push({ d: a0, v: bl.reduce(function (a, x) { return a + (+x.s.price || 0); }, 0), parts: Object.keys(by2).map(function (id) { var sb = S.subs.filter(function (q) { return q.id === id; })[0]; return { v: by2[id], color: COLS[sb.col == null ? 6 : sb.col] }; }), ys: bl.filter(function (x) { return x.s.unit === 'y'; }) }); }
      var dear = months.reduce(function (a, x) { return x.v > a.v ? x : a; }, months[0]), tot12 = months.reduce(function (a, x) { return a + x.v; }, 0);
      h += '<div class="sb-sec" id="sp-year"><div class="sb-sh"><h2>The year ahead</h2><span>' + esc(money(tot12, true)) + '</span></div><div id="sp-bars"></div><p class="sb-yr-note">' + (dear && dear.v ? 'The dearest month is ' + dear.d.toLocaleDateString('en-GB', { month: 'long' }) + ', ' + esc(money(dear.v, true)) + (dear.ys.length ? ', when ' + esc(dear.ys.map(function (x) { return x.s.name; }).slice(0, 2).join(' and ')) + (dear.ys.length === 1 ? ' renews' : ' renew') : '') + '.' : '') + '</p></div>';
    }
    if (on('use')) {
      var rare = L.filter(function (s) { return s.use === 1; }), rv = rare.reduce(function (a, s) { return a + perMonth(s) * 12; }, 0), unrated = L.filter(function (s) { return !s.use; }).length;
      if (rare.length) h += '<div class="sb-sec" id="sp-rare"><div class="sb-sh"><h2>Hardly used</h2></div><div class="sb-rare"><b>' + esc(money(rv, true)) + ' a year</b><span>on ' + (rare.length === 1 ? 'something you hardly use' : rare.length + ' things you hardly use') + '. Cancelling ' + (rare.length === 1 ? 'it' : 'them') + ' saves that.</span><div class="ui-list">' + rare.map(function (s2) { var yv2 = perMonth(s2) * 12; return '<button class="ui-row" type="button" data-open="' + s2.id + '"><span class="ui-row-main"><span class="ui-row-title">' + esc(s2.name) + '</span></span><span class="ui-row-value">' + esc(money(yv2, yv2 >= 1000)) + ' a year</span></button>'; }).join('') + '</div></div></div>';
      else if (unrated === L.length && L.length) h += '<div class="sb-sec" id="sp-rare"><p class="sb-yr-note" style="padding-top:0">Open a subscription and say how much you use it, to see what the ones you hardly use cost you.</p></div>';
    }
    var cards = {}; L.forEach(function (s2) { var c2 = (s2.card || '').trim(); if (c2) { cards[c2] = cards[c2] || { m: 0, n: 0 }; cards[c2].m += perMonth(s2); cards[c2].n++; } });
    if (Object.keys(cards).length) h += '<div class="sb-sec"><div class="sb-sh"><h2>How you pay</h2><span>a month</span></div><div class="ui-list" style="margin:0 var(--side)">' + Object.keys(cards).sort(function (a, b) { return cards[b].m - cards[a].m; }).map(function (c2) { return '<div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">' + esc(c2) + '</span><span class="ui-row-sub">' + cards[c2].n + (cards[c2].n === 1 ? ' subscription' : ' subscriptions') + '</span></span><span class="ui-row-value">' + esc(money(cards[c2].m)) + '</span></div>'; }).join('') + '</div></div>';
    if (rises.length) h += '<div class="sb-sec"><div class="sb-sh"><h2>Price rises</h2></div><div class="ui-list" style="margin:0 var(--side)">' + rises.slice(-5).reverse().map(function (r) { return '<button class="ui-row" type="button" data-open="' + r.s.id + '"><span class="ui-row-main"><span class="ui-row-title">' + esc(r.s.name) + '</span><span class="ui-row-sub">' + parse(r.h.at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) + '</span></span><span class="ui-row-value">' + esc(money(r.h.from)) + ' → ' + esc(money(r.h.to)) + '</span></button>'; }).join('') + '</div></div>';
    if (L.length >= 2) h += '<button class="sb-more" type="button" id="h-rev2" style="margin-top:22px"><b style="font-weight:600">Keep or cancel?</b><span>Go through them one by one</span></button>';
    $('#h-body').innerHTML = h;
    if ($('#sp-bars')) UI.bars($('#sp-bars'), { items: months.map(function (x) { return { label: x.d.toLocaleDateString('en-GB', { month: 'narrow' }), v: x.v, parts: x.parts }; }), height: 140, fmt: function (v) { return money(v, true); } });
    if ($('#h-rev2')) $('#h-rev2').onclick = startReview;
  }
  $('#h-total').onclick = function () { S.per = S.per === 'y' ? 'm' : 'y'; save(); renderHome(); };
  $$('#h-view [data-v]').forEach(function (b) { b.onclick = function () { VIEW = b.getAttribute('data-v'); SEL = null; renderHome(); }; });

  /* ---------- one subscription ---------- */
  var CUR = null;
  function openSub(id) { var s = S.subs.filter(function (x) { return x.id === id; })[0]; if (!s) return; CUR = s; renderSub(); if (UI.top() !== 'sub') UI.push('sub'); }
  function renderSub() {
    var s = CUR; if (!s) return; var c = COLS[s.col == null ? 6 : s.col], t = inkOn(c), tri = onTrial(s), cat = catOf(s.cat), k = nextOf(s);
    $('#s-nt').textContent = s.name;
    var paid = paidSoFar(s), h = '<div class="sb-band" style="--c:' + c + ';--t:' + t + '"><span class="sb-tile">' + (s.ic ? icon(cat.ic) : esc(s.name.charAt(0).toUpperCase())) + '</span><h2>' + esc(s.name) + '</h2><p>' + esc(cat.t) + ' · ' + esc(oftenText(s)) + '</p><div class="big">' + esc(money(+s.price)) + '<i>' + unitText(s) + '</i></div></div>';
    if (s.off) h += '<div class="sb-sec" style="margin-top:16px"><div class="sb-figs"><div class="sb-fig"><b style="color:var(--good)">' + esc(money(perMonth(s) * 12, true)) + '</b><span>a year you’re not paying</span></div><div class="sb-fig"><b>' + parse(s.off).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) + '</b><span>cancelled</span></div></div></div>';
    else h += '<div class="sb-sec" style="margin-top:16px"><div class="sb-figs"><div class="sb-fig"><b>' + esc(inText(k).replace(/^in /, '')) + '</b><span>' + (tri ? 'first payment, ' : 'next payment, ') + parse(k).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }) + '</span></div><div class="sb-fig"><b>' + esc(money(perMonth(s) * 12, perMonth(s) * 12 >= 1000)) + '</b><span>a year · ' + esc(money(perMonth(s))) + ' a month</span></div>' + (paid ? '<div class="sb-fig"><b>' + esc(money(paid.sum, paid.sum >= 1000)) + '</b><span>paid so far, ' + paid.n + (paid.n === 1 ? ' payment' : ' payments') + '</span></div>' : '') + (tri ? '<div class="sb-fig"><b>' + esc(inText(s.tend).replace(/^in /, '')) + '</b><span>the free trial ends</span></div>' : '') + '</div></div>';
    if (!s.off) h += '<div class="sb-sec"><div class="sb-sh"><h2>Coming up</h2></div><div class="ui-list" style="margin:0 var(--side)">' + upcoming(s, 4).map(function (d) { return '<div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">' + parse(d).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }) + '</span><span class="ui-row-sub">' + esc(inText(d)) + '</span></span><span class="ui-row-value">' + esc(money(+s.price)) + '</span></div>'; }).join('') + '</div></div>';
    if ((s.hist || []).length) h += '<div class="sb-sec"><div class="sb-sh"><h2>Price changes</h2></div><div class="ui-list" style="margin:0 var(--side)">' + s.hist.slice().reverse().map(function (x) { return '<div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">' + esc(money(x.from)) + ' → ' + esc(money(x.to)) + '</span><span class="ui-row-sub">' + parse(x.at).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) + '</span></span><span class="ui-row-value" style="color:' + (x.to > x.from ? 'var(--bad)' : 'var(--good)') + '">' + (x.to > x.from ? '+' : '') + esc(money(x.to - x.from)) + '</span></div>'; }).join('') + '</div></div>';
    if (!s.off && on('use')) h += '<div class="sb-sec" id="s-use"><div class="sb-sh"><h2>How much do you use it?</h2></div><div class="sb-use"><div class="ui-seg" id="s-useg"><button type="button" data-u="3">A lot</button><button type="button" data-u="2">Sometimes</button><button type="button" data-u="1">Hardly ever</button></div>' + (s.use === 1 ? '<p>' + esc(money(perMonth(s) * 12, true)) + ' a year for something you hardly use. Worth a look.</p>' : s.use === 3 ? '<p>That’s ' + esc(money(perMonth(s) * 12 / 52)) + ' a week for something you use a lot.</p>' : '') + '</div></div>';
    var via = VIA.filter(function (v) { return v.id === s.via; })[0];
    if (!s.off) h += '<div class="sb-sec"><div class="ui-list" style="margin:0 var(--side)"><button class="ui-row" type="button" id="s-how"><span class="ui-row-main"><span class="ui-row-title">How to cancel</span><span class="ui-row-sub">' + (via ? esc(via.w) : 'Steps for where it’s paid') + '</span></span></button></div></div>';
    if (s.card || s.note) h += '<div class="sb-sec"><div class="ui-list" style="margin:0 var(--side)">' + (s.card ? '<div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Paid with</span></span><span class="ui-row-value">' + esc(s.card) + '</span></div>' : '') + (s.note ? '<div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">' + esc(s.note) + '</span></span></div>' : '') + '</div></div>';
    h += '<div class="sb-sec" style="padding:0 var(--side);display:grid;gap:10px">' + (s.off ? '<button class="ui-btn block" type="button" id="s-again">Start paying again</button>' : '<button class="ui-btn gray block" type="button" id="s-cancel">I’ve cancelled it</button>') + '<button class="ui-btn gray block" type="button" id="s-del" style="color:var(--bad)">Delete</button></div><div style="height:40px"></div>';
    $('#s-body').innerHTML = h;
    if ($('#s-cancel')) $('#s-cancel').onclick = function () { cancelSub(s); };
    $$('#s-useg [data-u]').forEach(function (b) { var u = +b.getAttribute('data-u'); b.classList.toggle('on', s.use === u); b.onclick = function () { s.use = s.use === u ? 0 : u; save(); renderSub(); if (VIEW === 'spend') renderHome(); }; });
    if ($('#s-how')) $('#s-how').onclick = function () { openHow(s); };
    if ($('#s-again')) $('#s-again').onclick = function () { var was = s.off; s.off = null; if (s.next < today()) s.next = today(); save(); renderSub(); renderHome(); UI.toast(s.name + ' is back on your list', { undo: function () { s.off = was; save(); renderSub(); renderHome(); } }); };
    $('#s-del').onclick = function () { var i = S.subs.indexOf(s); if (i < 0) return; S.subs.splice(i, 1); save(); UI.pop(); renderHome(); UI.toast(s.name + ' deleted', { undo: function () { S.subs.splice(i, 0, s); save(); renderHome(); } }); };
  }
  function cancelSub(s) { s.off = today(); save(); renderSub(); renderHome(); UI.toast('Saving ' + money(perMonth(s) * 12, true) + ' a year', { undo: function () { s.off = null; save(); renderSub(); renderHome(); } }); }
  $('#s-edit').onclick = function () { if (CUR) openAdd(CUR); };
  function showCancelled() {
    var off = S.subs.filter(function (s) { return s.off; });
    $('#l-t').textContent = 'Cancelled';
    $('#l-body').innerHTML = '<div class="sb-list">' + off.map(function (s) { return card(s, null); }).join('') + '</div><p style="padding:14px var(--side) 0;color:var(--ink2);font:500 14px/19px var(--ui-font)">Tap one to start paying again or delete it.</p>';
    $$('#l-body [data-open]').forEach(function (b) { b.onclick = function () { UI.close('sh-list'); openSub(b.getAttribute('data-open')); }; });
    UI.sheet('sh-list');
  }
  $('#l-done').onclick = function () { UI.close('sh-list'); };


  /* ---------- how to cancel, by where it's paid ---------- */
  var VIA = [
    { id: 'app', t: 'App Store', w: 'Paid through the App Store', steps: ['Open Settings on your iPhone and tap your name at the top.', 'Tap Subscriptions, then this one.', 'Tap Cancel subscription. You keep it until the end of the time you’ve paid for.'] },
    { id: 'play', t: 'On another phone', w: 'Paid on another phone', steps: ['On that phone, open its app shop and tap your profile picture.', 'Tap Payments and subscriptions, then Subscriptions.', 'Pick this one and tap Cancel subscription.'] },
    { id: 'site', t: 'Their website or app', w: 'Paid on their website or in their app', steps: ['Sign in on their website or in their app.', 'Look under Account, Membership or Billing for a way to cancel.', 'Keep the confirmation email or take a screenshot, and check your next statement.'] },
    { id: 'dd', t: 'Direct Debit', w: 'Paid by Direct Debit', steps: ['Tell the company you want to end it, by phone, email or on their website.', 'You can also cancel the Direct Debit in your bank’s app, but that only stops the payments: if you’re in a contract, you may still owe them.', 'If a payment is ever taken by mistake, the Direct Debit Guarantee means your bank refunds it straight away.'] },
    { id: 'paypal', t: 'An online wallet', w: 'Paid from an online wallet', steps: ['In the wallet’s app or website, go to Settings, then Payments.', 'Open the list of automatic payments and pick this one.', 'Cancel it there. If you have an account with the company, cancel with them too.'] },
    { id: 'deal', t: 'A contract', w: 'Part of a contract', steps: ['Check when your minimum term ends: leaving early can cost a fee.', 'For a mobile, text PAC to 65075 for a code that keeps your number when you switch, or STAC to 75075 to leave without it.', 'For broadband, your new provider can usually switch you over for you.'] }
  ];
  var HS = null;
  function openHow(s) { HS = s; paintHow(); UI.sheet('sh-how'); }
  function paintHow() {
    var s = HS; if (!s) return; var v = VIA.filter(function (x) { return x.id === s.via; })[0];
    $('#hw-t').textContent = s.name.length <= 16 ? 'Cancel ' + s.name : 'How to cancel';
    var h = '';
    if (!v) h += '<p style="margin:0 0 12px;font:500 15px/21px var(--ui-font);color:var(--ink2)">Where do you pay for it?</p><div class="sb-via" id="hw-via">' + VIA.map(function (x) { return '<button type="button" data-v="' + x.id + '">' + esc(x.t) + '</button>'; }).join('') + '</div>';
    else {
      h += '<ol class="sb-steps">' + v.steps.map(function (t) { return '<li><span>' + esc(t) + '</span></li>'; }).join('') + '</ol>';
      h += '<div class="sb-tip">Charged when you didn’t mean to be? Ask the company first. For the App Store, Apple handles refunds at reportaproblem.apple.com, and your bank can help with a card payment you didn’t agree to.</div>';
      h += '<div style="display:grid;grid-template-columns:minmax(0,1fr);gap:10px;margin-top:18px">' + (s.off ? '' : '<button class="ui-btn block" type="button" id="hw-did">I’ve cancelled it</button>') + '<button class="ui-btn gray block" type="button" id="hw-chg">Paid somewhere else?</button></div>';
    }
    h += '<div style="height:16px"></div>';
    $('#hw-body').innerHTML = h;
    $$('#hw-via [data-v]').forEach(function (b) { b.onclick = function () { s.via = b.getAttribute('data-v'); save(); paintHow(); if (UI.top() === 'sub') renderSub(); }; });
    if ($('#hw-chg')) $('#hw-chg').onclick = function () { s.via = ''; save(); paintHow(); if (UI.top() === 'sub') renderSub(); };
    if ($('#hw-did')) $('#hw-did').onclick = function () { UI.close('sh-how'); setTimeout(function () { cancelSub(s); }, 260); };
  }
  $('#hw-done').onclick = function () { UI.close('sh-how'); };

  /* ---------- keep or cancel, one at a time ---------- */
  var RV = null;
  function startReview() { var L = live().filter(function (s) { return !onTrial(s); }).sort(function (a, b) { return perMonth(b) - perMonth(a); }); if (!L.length) return; RV = { list: L, i: 0, kept: 0, cut: [] }; renderReview(); UI.push('rev'); }
  function renderReview() {
    var R = RV; if (!R) return;
    if (R.i >= R.list.length) {
      var sv = R.cut.reduce(function (a, s) { return a + perMonth(s) * 12; }, 0);
      $('#r-nt').textContent = 'All done';
      $('#r-body').innerHTML = '<div class="sb-empty" style="margin:0">' + EMPTY_ART + '<b>' + (R.cut.length ? 'That saves ' + esc(money(sv, true)) + ' a year' : 'All worth keeping') + '</b><p>You kept ' + R.kept + ' and cancelled ' + R.cut.length + '.' + (R.cut.length ? ' Remember to cancel ' + (R.cut.length === 1 ? 'it' : 'them') + ' with the company too.' : '') + '</p><button class="ui-btn block" type="button" id="r-done">Done</button></div>';
      $('#r-done').onclick = function () { UI.pop(); renderHome(); };
      return;
    }
    var s = R.list[R.i], c = COLS[s.col == null ? 6 : s.col], t = inkOn(c), cat = catOf(s.cat);
    $('#r-nt').textContent = (R.i + 1) + ' of ' + R.list.length;
    $('#r-body').innerHTML = '<h3>Still worth it?</h3><div class="sb-band" id="r-card" style="--c:' + c + ';--t:' + t + '"><span class="sb-tile">' + (s.ic ? icon(cat.ic) : esc(s.name.charAt(0).toUpperCase())) + '</span><h2>' + esc(s.name) + '</h2><p>' + esc(money(+s.price)) + ' · ' + esc(oftenText(s)) + '</p><div class="big">' + esc(money(perMonth(s) * 12, perMonth(s) * 12 >= 1000)) + '<i>a year</i></div></div>' + (on('use') && s.use === 1 ? '<p class="used">You said you hardly use it</p>' : '') + '<div class="btns"><button class="ui-btn gray block" type="button" id="r-cut">Cancel it</button><button class="ui-btn block" type="button" id="r-keep">Keep it</button></div><p class="note">Cancelling here marks it as cancelled. Cancel it with the company too.</p>';
    var go = function (cut) { var el = $('#r-card'); el.classList.add(cut ? 'go-l' : 'go-r'); if (cut) { s.off = today(); R.cut.push(s); save(); } else R.kept++; setTimeout(function () { R.i++; renderReview(); }, 240); };
    $('#r-cut').onclick = function () { go(true); };
    $('#r-keep').onclick = function () { go(false); };
  }

  /* ---------- add or edit ---------- */
  var ED = null, F = null;
  function openAdd(s, cat) {
    ED = s; var td = today();
    F = s ? { cat: s.cat || 'other', unit: s.unit || 'm', n: s.n || 1, col: s.col == null ? 6 : s.col, trial: !!s.trial, via: s.via || '' } : { cat: cat || null, unit: 'm', n: 1, col: cat ? CATCOL[cat] : null, trial: false, via: '' };
    $('#a-t').textContent = s ? 'Edit' : 'New subscription'; $('#a-save').textContent = s ? 'Save' : 'Add';
    $('#a-name').value = s ? s.name : ''; $('#a-price').value = s ? (+s.price).toFixed(2) : ''; $('#a-next').value = s ? nextOf(s) : td; $('#a-start').value = s && s.start || ''; $('#a-tend').value = s && s.tend || ''; $('#a-card').value = s && s.card || ''; $('#a-note').value = s && s.note || '';
    $('#a-n').value = F.n > 1 ? F.n : 3; $('#a-cur').textContent = S.cur;
    paintAdd(); UI.sheet('sh-add');
    if (!s) setTimeout(function () { try { $('#a-name').focus(); } catch (e) { } }, 380);
  }
  function paintAdd() {
    $('#a-cats').innerHTML = CATS.map(function (c) { return '<button type="button" data-c="' + c.id + '"' + (F.cat === c.id ? ' class="on"' : '') + '>' + icon(c.ic) + c.t + '</button>'; }).join('');
    $$('#a-cats [data-c]').forEach(function (b) { b.onclick = function () { var was = F.cat; F.cat = b.getAttribute('data-c'); if (F.col == null || (was && F.col === CATCOL[was])) F.col = CATCOL[F.cat]; paintAdd(); }; });
    $$('#a-often [data-v]').forEach(function (b) { var v = b.getAttribute('data-v'); b.classList.toggle('on', F.x ? v === 'x' : v === F.unit && F.n === 1); b.onclick = function () { if (v === 'x') { F.x = true; F.n = Math.max(2, +$('#a-n').value || 3); } else { F.x = false; F.unit = v; F.n = 1; } paintAdd(); }; });
    $('#a-every').hidden = !F.x;
    $$('#a-unit [data-v]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-v') === F.unit); b.onclick = function () { F.unit = b.getAttribute('data-v'); paintAdd(); }; });
    UI.sw($('#a-trial'), F.trial); $('#a-trialw').hidden = !F.trial;
    $('#a-plab').textContent = F.trial ? 'Price after the trial' : 'Price';
    $('#a-nlab').textContent = F.trial ? 'First payment (usually the day the trial ends)' : 'Next payment';
    $('#a-cols').innerHTML = COLS.map(function (c, i) { return '<button type="button" data-i="' + i + '" aria-label="Colour ' + (i + 1) + '" style="background:' + c + '"' + (F.col === i ? ' class="on"' : '') + '></button>'; }).join('');
    $$('#a-cols [data-i]').forEach(function (b) { b.onclick = function () { F.col = +b.getAttribute('data-i'); paintAdd(); }; });
    $('#a-via').innerHTML = VIA.map(function (v) { return '<button type="button" data-v="' + v.id + '"' + (F.via === v.id ? ' class="on"' : '') + '>' + esc(v.t) + '</button>'; }).join('');
    $$('#a-via [data-v]').forEach(function (b) { b.onclick = function () { F.via = F.via === b.getAttribute('data-v') ? '' : b.getAttribute('data-v'); paintAdd(); }; });
  }
  $('#a-n').oninput = function () { F.n = Math.max(1, Math.min(99, Math.round(+this.value) || 1)); };
  $('#a-trial').onclick = function () { F.trial = !F.trial; if (F.trial && !$('#a-tend').value) { var d = new Date(); d.setDate(d.getDate() + 7); $('#a-tend').value = ymd(d); } if (F.trial && $('#a-tend').value) $('#a-next').value = $('#a-tend').value; paintAdd(); };
  $('#a-tend').onchange = function () { if (F.trial && this.value) $('#a-next').value = this.value; };
  $('#a-cancel').onclick = function () { UI.close('sh-add'); };
  $('#a-save').onclick = function () {
    var name = $('#a-name').value.trim().replace(/\\s+/g, ' '), price = parseFloat(String($('#a-price').value).replace(/[£$€,\\s]/g, '')), next = $('#a-next').value, tend = $('#a-tend').value;
    if (!name) { UI.need('#a-name', 'What is it called?'); return; }
    if (!(price >= 0) || price > 100000) { UI.need('#a-price', 'Type the price, like 9.99'); return; }
    if (F.trial && !tend) { UI.need('#a-tend', 'When does the free trial end?'); return; }
    if (!next) { UI.need('#a-next', 'When is the next payment?'); return; }
    var n = F.x ? Math.max(1, Math.min(99, Math.round(+$('#a-n').value) || 1)) : 1, cat = F.cat || 'other';
    var o = ED || { id: uid(), at: Date.now(), hist: [] };
    if (ED && +ED.price !== price) { o.hist = o.hist || []; o.hist.push({ at: today(), from: +ED.price, to: price }); }
    o.name = name.slice(0, 40); o.price = Math.round(price * 100) / 100; o.unit = F.unit || 'm'; o.n = n; o.cat = cat; o.col = F.col == null ? CATCOL[cat] : F.col; o.trial = F.trial; o.tend = F.trial ? tend : null;
    o.next = next; o.day = parse(next).getDate(); o.start = ED ? ($('#a-start').value || null) : ($('#a-start').value || (next <= today() ? next : null)); o.card = $('#a-card').value.trim().slice(0, 40); o.note = $('#a-note').value.trim().slice(0, 160); o.via = F.via || '';
    if (!ED) S.subs.push(o);
    save(); UI.close('sh-add'); renderHome(); if (ED) renderSub();
    UI.toast(ED ? 'Saved' : name + ' added · ' + money(perMonth(o) * 12, true) + ' a year');
  };

  /* ---------- settings ---------- */
  function renderSet() {
    $$('#st-cur [data-v]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-v') === S.cur); b.onclick = function () { S.cur = b.getAttribute('data-v'); save(); renderSet(); renderHome(); }; });
    $$('#st-per [data-v]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-v') === S.per); b.onclick = function () { S.per = b.getAttribute('data-v'); save(); renderSet(); renderHome(); }; });
    $$('#st-sort [data-v]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-v') === S.sort); b.onclick = function () { S.sort = b.getAttribute('data-v'); save(); renderSet(); renderHome(); }; });
    $('#st-import').hidden = !(host && typeof host.importRows === 'function');
  }
  $('#st-review').onclick = function () { if (!live().filter(function (s) { return !onTrial(s); }).length) { UI.toast('Add a subscription first'); return; } startReview(); };
  $('#st-copy').onclick = function () {
    var q = function (v) { v = String(v == null ? '' : v); return /[",\\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
    var rows = ['Name,Price,How often,Next payment,Category,Paid with,Status,Note'].concat(S.subs.map(function (s) { return [s.name, (+s.price).toFixed(2), oftenText(s), nextOf(s), catOf(s.cat).t, s.card || '', s.off ? 'Cancelled ' + s.off : onTrial(s) ? 'Free trial until ' + s.tend : 'Active', s.note || ''].map(q).join(','); }));
    try { navigator.clipboard.writeText(rows.join('\\n')).then(function () { UI.toast('Copied ' + S.subs.length + ' subscriptions'); }, function () { UI.toast('Couldn’t copy here'); }); } catch (e) { UI.toast('Couldn’t copy here'); }
  };
  $('#st-wipe').onclick = function () { var was = S.subs.slice(); S.subs = []; save(); renderHome(); UI.toast('Everything deleted', { undo: function () { S.subs = was; save(); renderHome(); } }); };

  /* ---------- bringing them in ---------- */
  var FIELDS = [
    { id: 'name', label: 'Name', type: 'text', need: true, hints: ['name', 'service', 'subscription', 'merchant', 'payee', 'description'] },
    { id: 'price', label: 'Price', type: 'number', need: true, hints: ['price', 'amount', 'cost', 'monthly', 'fee'] },
    { id: 'often', label: 'How often', type: 'text', need: false, hints: ['how often', 'frequency', 'cycle', 'billing', 'period', 'interval'] },
    { id: 'next', label: 'Next payment', type: 'date', need: false, hints: ['next', 'next payment', 'due', 'date', 'renewal', 'renews'] },
    { id: 'cat', label: 'Category', type: 'text', need: false, hints: ['category', 'type', 'group'] }
  ];
  function addRows(rows) {
    var n = 0, have = {}; S.subs.forEach(function (s) { have[s.name.toLowerCase()] = 1; });
    (rows || []).slice(0, 500).forEach(function (r) {
      if (!r || typeof r !== 'object') return;
      var name = String(r.name || '').trim().slice(0, 40), price = typeof r.price === 'number' ? Math.abs(r.price) : parseFloat(String(r.price || '').replace(/[£$€,\\s]/g, ''));
      if (!name || !(price >= 0) || have[name.toLowerCase()]) return;
      var of = String(r.often || '').toLowerCase(), unit = /week/.test(of) ? 'w' : /year|annual/.test(of) ? 'y' : 'm', nn = parseInt(of, 10) || (/quarter/.test(of) ? 3 : 1); if (/quarter/.test(of)) unit = 'm';
      var next = /^\\d{4}-\\d{2}-\\d{2}/.test(String(r.next || '')) ? String(r.next).slice(0, 10) : today();
      var c = String(r.cat || '').toLowerCase(), cat = (CATS.filter(function (x) { return c && (x.t.toLowerCase().indexOf(c) >= 0 || c.indexOf(x.id) >= 0); })[0] || { id: 'other' }).id;
      S.subs.push({ id: uid(), at: Date.now(), hist: [], name: name, price: Math.round(price * 100) / 100, unit: unit, n: Math.max(1, Math.min(99, nn)), cat: cat, col: CATCOL[cat], next: next, day: parse(next).getDate(), start: null, trial: false, tend: null, card: '', note: '' });
      have[name.toLowerCase()] = 1; n++;
    });
    return n;
  }
  $('#st-import').onclick = async function () {
    var r = null; try { r = await host.importRows({ what: 'your subscriptions', from: 'From a spreadsheet, or a file saved from another app: one subscription on each row, with its name and price, and how often and the next payment if you have them. Choose the file here, or paste the rows.', fields: FIELDS }); } catch (e) { r = null; }
    if (!r || !Array.isArray(r.rows)) return;
    var n = addRows(r.rows); save(); renderHome(); UI.toast(n ? n + (n === 1 ? ' subscription' : ' subscriptions') + ' brought in' : 'Nothing new to bring in');
  };
  function bringIn() { var lists = host && Array.isArray(host.imported) ? host.imported : [], n = 0; lists.forEach(function (l) { n += addRows(l && l.rows); }); if (n) setTimeout(function () { UI.toast(n + (n === 1 ? ' subscription' : ' subscriptions') + ' brought in'); }, 600); }

  /* ---------- example subscriptions, only for a preview ---------- */
  function demo() {
    var td = new Date(), K = function (dd) { var d = new Date(td); d.setDate(d.getDate() + dd); return ymd(d); }, M = function (mm, dd) { var d = new Date(td.getFullYear(), td.getMonth() + mm, dd); return ymd(d); };
    var A = function (o) { var s = Object.assign({ id: uid(), at: Date.now(), hist: [], unit: 'm', n: 1, trial: false, tend: null, card: '', note: '', start: null }, o); s.col = s.col == null ? CATCOL[s.cat] : s.col; s.day = parse(s.next).getDate(); S.subs.push(s); };
    A({ name: 'Music streaming', price: 11.99, cat: 'music', next: K(2), start: M(-26, parse(K(2)).getDate()), card: 'Debit card', via: 'app', use: 3, hist: [{ at: M(-4, 3), from: 10.99, to: 11.99 }] });
    A({ name: 'Film and TV', price: 12.99, cat: 'tv', next: K(5), start: M(-14, parse(K(5)).getDate()), card: 'Debit card', via: 'site', use: 2, hist: [{ at: M(-7, 10), from: 10.99, to: 12.99 }] });
    A({ name: 'Gym membership', price: 29.99, cat: 'gym', next: K(9), start: M(-8, parse(K(9)).getDate()), card: 'Credit card', via: 'dd', use: 1 });
    A({ name: 'Phone contract', price: 18, cat: 'phone', next: K(12), start: M(-11, parse(K(12)).getDate()), card: 'Debit card', via: 'deal', use: 3 });
    A({ name: 'Cloud storage', price: 2.99, cat: 'cloud', next: K(16), start: M(-30, parse(K(16)).getDate()), via: 'app', use: 3 });
    A({ name: 'Home broadband', price: 32, cat: 'home', next: K(20), start: M(-17, parse(K(20)).getDate()), note: 'Contract ends in March', card: 'Debit card', via: 'deal', use: 3 });
    A({ name: 'Weekly veg box', price: 21.5, cat: 'food', unit: 'w', next: K(3), start: K(-60), card: 'Credit card', via: 'site', use: 2 });
    A({ name: 'Video games', price: 59.99, cat: 'games', unit: 'y', next: M(3, 8), start: M(-21, 8), via: 'play', use: 1 });
    A({ name: 'Language lessons', price: 7.99, cat: 'apps', next: K(4), trial: true, tend: K(4), at: Date.now() - 3 * DAY, note: 'Cancel if not using', via: 'app' });
    A({ name: 'Newspaper', price: 9, cat: 'news', next: K(-40), start: M(-15, 2), off: K(-40) });
  }

  /* ---------- moving around ---------- */
  function renderAll() { renderHome(); if (UI.top() === 'sub') renderSub(); if (UI.top() === 'set') renderSet(); }
  $('#h-add').innerHTML = icon('add'); $('#h-add').onclick = function () { openAdd(null); };
  $$('[data-settings]').forEach(function (b) { b.innerHTML = icon('settings'); b.onclick = function () { renderSet(); UI.push('set'); }; });
  $$('[data-back]').forEach(function (b) { b.insertAdjacentHTML('afterbegin', icon('back') + '<span>Back</span>'); b.onclick = function () { UI.pop(); renderHome(); }; });
  if (fresh) { bringIn(); if (!S.subs.length && root.getAttribute('data-demo') === '1') demo(); save(); }
  try { renderHome(); } catch (e) { console.error(e); }
  UI.show('home');
})();
<\/script>
</body>
</html>
`;export{e as default};