var e=`<!doctype html>
<!-- NAME: Split
IDEA: Share costs with flatmates, friends or on a trip: who paid for what, who owes who, and settling up in as few payments as possible.
SHORT: Who owes who, sorted
PALETTE: #f2f6f4, #12a37f, #ffffff, #14211d, #f08c2e
MODEL: Splitwise, Tricount, Settle Up -->
<html lang="en" data-seed="#12a37f" data-mood="light" data-corners="soft" data-density="regular" data-setlook="band" data-kit="1">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#f2f6f4">
<title>Split</title>
<script type="application/json" id="ui-features">
[
{
"id": "tot",
"label": "Totals",
"say": "What the group spent on what, and who paid",
"icon": "chart",
"hide": "#g-view [data-v=tot]"
},
{
"id": "shares",
"label": "Uneven splits",
"say": "Split by exact amounts or by shares, not just equally",
"icon": "sliders",
"hide": "[data-v=ex], [data-v=sh]"
}
]
<\/script>
<!--KIT-->
<style>
/* Only what is this app's own; everything else is the kit. */
:root { --owed: #128a64; --owe: #d9480f; --lift: 0 1px 2px rgba(20, 33, 29, .05), 0 10px 24px rgba(20, 33, 29, .06); }
.bl-in { max-width: 720px; margin: 0 auto; }
.bl-top { display: flex; align-items: flex-end; justify-content: space-between; gap: 12px; padding: calc(var(--safe-top) + 12px) var(--side) 0; }
.bl-top h1 { margin: 0; }
.bl-sum { margin: 14px var(--side) 0; padding: 16px 18px; border-radius: 22px; background: var(--surface); box-shadow: var(--lift); }
.bl-sum small { display: block; font: 600 14px/18px var(--ui-font); color: var(--ink2); }
.bl-sum b { display: block; margin-top: 2px; font: 800 34px/1.05 var(--ui-display); letter-spacing: -0.03em; font-variant-numeric: tabular-nums; }
.bl-sum p { margin: 6px 0 0; font: 500 14px/19px var(--ui-font); color: var(--ink2); }
.bl-sec { margin-top: 22px; }
.bl-sh { display: flex; align-items: baseline; justify-content: space-between; padding: 0 var(--side); margin-bottom: 10px; }
.bl-sh h2 { margin: 0; font: 800 20px/26px var(--ui-display); letter-spacing: -0.015em; }
.bl-sh span { font: 600 15px/20px var(--ui-font); color: var(--ink2); }
.bl-list { display: grid; grid-template-columns: minmax(0, 1fr); gap: 10px; padding: 0 var(--side); }
.bl-grp { --c: #12a37f; display: flex; align-items: center; gap: 12px; width: 100%; padding: 12px; border-radius: 20px; background: var(--surface); box-shadow: var(--lift); text-align: left; color: var(--ink); }
.bl-ic { width: 50px; height: 50px; border-radius: 16px; flex: none; display: grid; place-items: center; background: var(--c); color: #fff; }
.bl-ic svg { width: 26px; height: 26px; }
.bl-grp .m { flex: 1; min-width: 0; }
.bl-grp .m b { display: block; font: 700 17px/22px var(--ui-font); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.bl-grp .m small { display: block; font: 500 14px/19px var(--ui-font); color: var(--ink2); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.bl-amt { text-align: right; flex: none; }
.bl-amt small { display: block; font: 600 12px/16px var(--ui-font); }
.bl-amt b { display: block; font: 800 18px/22px var(--ui-display); font-variant-numeric: tabular-nums; }
.pos { color: var(--owed); }
.neg { color: var(--owe); }
.zero { color: var(--ink3); }

/* a group */
.bl-band { --c: #12a37f; margin: 0 var(--side); padding: 18px; border-radius: 24px; background: var(--c); color: #fff; position: relative; overflow: hidden; }
.bl-band::after { content: ''; position: absolute; right: -40px; top: -60px; width: 180px; height: 180px; border-radius: 50%; background: rgba(255, 255, 255, .12); }
.bl-band .row { display: flex; align-items: center; gap: 12px; position: relative; z-index: 1; }
.bl-band .row .bl-ic { background: rgba(255, 255, 255, .22); }
.bl-band h2 { margin: 0; font: 800 26px/1.1 var(--ui-display); letter-spacing: -0.02em; overflow-wrap: anywhere; }
.bl-band p { margin: 2px 0 0; font: 600 14px/19px var(--ui-font); opacity: .88; }
.bl-band .you { margin-top: 14px; position: relative; z-index: 1; font: 600 16px/21px var(--ui-font); }
.bl-band .you b { display: block; font: 800 32px/1.05 var(--ui-display); letter-spacing: -0.03em; font-variant-numeric: tabular-nums; }
.bl-views { margin: 16px var(--side) 0; }
.bl-month { padding: 0 var(--side); margin: 18px 0 8px; font: 700 14px/18px var(--ui-font); color: var(--ink2); }
.bl-exp { display: flex; align-items: center; gap: 12px; width: 100%; padding: 10px 14px; text-align: left; color: var(--ink); background: var(--surface); }
.bl-exp .day { width: 34px; text-align: center; flex: none; font: 600 12px/14px var(--ui-font); color: var(--ink2); }
.bl-exp .day b { display: block; font: 800 18px/20px var(--ui-display); color: var(--ink); }
.bl-cat { width: 40px; height: 40px; border-radius: 12px; flex: none; display: grid; place-items: center; background: color-mix(in srgb, var(--cc) 16%, var(--surface)); color: var(--cc); }
.bl-cat svg { width: 21px; height: 21px; }
.bl-exp .m { flex: 1; min-width: 0; }
.bl-exp .m b { display: block; font: 600 16px/21px var(--ui-font); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.bl-exp .m small { display: block; font: 500 13px/17px var(--ui-font); color: var(--ink2); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.bl-pay { display: flex; align-items: center; gap: 12px; padding: 12px 14px; background: var(--surface); }
.bl-pay .m { flex: 1; min-width: 0; font: 600 16px/21px var(--ui-font); }
.bl-pay .m small { display: block; font: 500 13px/17px var(--ui-font); color: var(--ink2); }
.bl-pay button { height: 38px; padding: 0 14px; border-radius: 19px; flex: none; background: var(--accent); color: var(--accent-ink); font: 700 14px/1 var(--ui-font); }
.bl-person { display: flex; align-items: center; gap: 12px; padding: 12px 14px; background: var(--surface); }
.bl-av { width: 38px; height: 38px; border-radius: 50%; flex: none; display: grid; place-items: center; color: #fff; font: 800 16px/1 var(--ui-display); }
.bl-person .m { flex: 1; min-width: 0; font: 600 16px/21px var(--ui-font); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.bl-donut { display: flex; align-items: center; gap: 18px; padding: 0 var(--side); }
.bl-donut svg { width: 140px; height: 140px; flex: none; }
.bl-leg { flex: 1; min-width: 0; display: grid; gap: 8px; }
.bl-leg div { display: flex; align-items: center; gap: 8px; font: 500 14px/18px var(--ui-font); }
.bl-leg em { width: 10px; height: 10px; border-radius: 3px; flex: none; }
.bl-leg span { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.bl-leg b { font-variant-numeric: tabular-nums; }
.bl-bars { display: grid; gap: 12px; padding: 0 var(--side); }
.bl-bar { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 4px 10px; }
.bl-bar span { font: 600 15px/20px var(--ui-font); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.bl-bar b { font: 600 14px/20px var(--ui-font); color: var(--ink2); font-variant-numeric: tabular-nums; }
.bl-bar i { grid-column: 1 / -1; height: 8px; border-radius: 4px; background: var(--fill); overflow: hidden; display: flex; }
.bl-bar i em { display: block; height: 100%; }
.bl-empty { margin: 16px var(--side) 0; padding: 20px; border-radius: 22px; background: var(--surface); box-shadow: var(--lift); text-align: center; }
.bl-empty > svg { width: 150px; height: 100px; display: block; margin: 0 auto 8px; }
.bl-empty b { display: block; font: 800 22px/28px var(--ui-display); }
.bl-empty p { margin: 6px 0 14px; font: 500 15px/21px var(--ui-font); color: var(--ink2); }
.bl-starts { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; padding: 0 var(--side); }
.bl-start { --c: #12a37f; display: flex; align-items: center; gap: 10px; padding: 12px; border-radius: 18px; background: var(--surface); box-shadow: var(--lift); text-align: left; color: var(--ink); font: 700 15px/19px var(--ui-font); }
.bl-start .bl-ic { width: 40px; height: 40px; border-radius: 13px; }
.bl-start .bl-ic svg { width: 21px; height: 21px; }
.bl-settle { margin: 14px var(--side) 0; padding: 14px 16px; border-radius: 18px; background: color-mix(in srgb, var(--accent) 10%, var(--surface)); }
.bl-settle b { display: block; font: 700 16px/21px var(--ui-font); }
.bl-settle p { margin: 4px 0 0; font: 500 14px/20px var(--ui-font); color: var(--ink2); }
.bl-settle button { margin-top: 10px; }

/* sheets */
.bl-lab { display: block; margin: 18px 0 8px; font: 600 14px/18px var(--ui-font); color: var(--ink2); }
.bl-chips { display: flex; flex-wrap: wrap; gap: 8px; }
.bl-chips button { display: inline-flex; align-items: center; gap: 6px; padding: 8px 12px; border-radius: 18px; background: var(--fill); font: 600 15px/18px var(--ui-font); color: var(--ink); }
.bl-chips button.on { background: var(--ink); color: var(--bg); }
.bl-chips button svg { width: 16px; height: 16px; }
.bl-shares { display: grid; gap: 8px; }
.bl-share { display: flex; align-items: center; gap: 10px; }
.bl-share span { flex: 1; min-width: 0; font: 600 16px/21px var(--ui-font); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.bl-share input { width: 110px; text-align: right; }
.bl-check { font: 500 14px/19px var(--ui-font); color: var(--ink2); margin-top: 8px; }
.bl-check.bad { color: var(--bad); }
.bl-icons { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 6px; }
.bl-icons button { aspect-ratio: 1; border-radius: 12px; display: grid; place-items: center; background: var(--fill); color: var(--ink); }
.bl-icons button svg { width: 22px; height: 22px; }
.bl-icons button.on { background: var(--accent); color: var(--accent-ink); }
.bl-people { display: grid; gap: 8px; }
.bl-prow { display: flex; gap: 8px; }
.bl-prow input { flex: 1; min-width: 0; }
.bl-prow button { width: 44px; height: 44px; border-radius: 12px; flex: none; display: grid; place-items: center; background: var(--fill); color: var(--ink2); }
.bl-prow button svg { width: 18px; height: 18px; }
</style>
</head>
<body>
<div class="ui-app" id="app">
  <section class="ui-screen" id="home">
    <div class="ui-scroll"><div class="bl-in">
      <div class="bl-top"><div><h1 class="ui-largetitle">Groups</h1></div><button class="ui-roundbtn" type="button" data-settings aria-label="Settings" style="margin-bottom:2px"></button></div>
      <div id="h-body"></div>
      
    </div></div>
    <button class="ui-fab" type="button" id="h-new" aria-label="Make a group"></button>
  </section>

  <section class="ui-screen" id="grp" hidden>
    <header class="ui-nav"><div class="ui-nav-l"><button class="ui-navbtn back" type="button" data-back></button></div><div class="ui-nav-title" id="g-nt"></div><div class="ui-nav-r"><button class="ui-navbtn" type="button" id="g-edit">Edit</button></div></header>
    <div class="ui-scroll"><div class="bl-in" style="padding-top:8px">
      <div id="g-band"></div>
      <div class="bl-views"><div class="ui-seg" id="g-view"><button type="button" data-v="exp" class="on">Spending</button><button type="button" data-v="bal">Balances</button><button type="button" data-v="tot">Totals</button></div></div>
      <div id="g-body"></div>
      
    </div></div>
    <button class="ui-fab" type="button" id="g-add" aria-label="Add a cost"></button>
  </section>

  <section class="ui-screen" id="set" data-sub="Your groups, on this phone" hidden>
    <header class="ui-nav"><div class="ui-nav-l"><button class="ui-navbtn back" type="button" data-back></button></div><div class="ui-nav-title">Settings</div><div class="ui-nav-r"></div></header>
    <div class="ui-scroll"><div class="bl-in">
      <div class="ui-head"><h1 class="ui-largetitle">Settings</h1></div>
      <div class="ui-section" style="margin-top:14px"><div class="ui-section-head"><h3 class="ui-headline">Your name in groups</h3></div><div class="ui-pad"><input class="ui-input" id="st-me" type="text" maxlength="20" placeholder="You"></div></div>
      <div class="ui-section" style="margin-top:22px"><div class="ui-section-head"><h3 class="ui-headline">Currency</h3></div><div class="ui-pad"><div class="ui-seg" id="st-cur"><button type="button" data-v="£">£ Pounds</button><button type="button" data-v="€">€ Euros</button><button type="button" data-v="$">$ Dollars</button></div></div></div>
      <div class="ui-section" style="margin-top:22px"><div class="ui-list">
        <button class="ui-row" type="button" id="st-copy"><span class="ui-row-main"><span class="ui-row-title">Copy who owes who</span><span class="ui-row-sub">Every group, ready to paste in a chat</span></span></button>
        <button class="ui-row" type="button" id="st-wipe" data-confirm="Every group, cost and payment. You can undo it straight after."><span class="ui-row-main"><span class="ui-row-title" style="color:var(--bad)">Delete everything</span></span></button>
      </div></div>
      <p class="ui-footnote" style="padding:14px var(--side) 0">This keeps the sums for you. It never moves money; pay each other however you usually do.</p>
      <div style="height:40px"></div>
    </div></div>
  </section>
</div>

<!-- a cost -->
<div class="ui-sheet" id="sh-exp" hidden role="dialog" aria-label="A cost">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" id="x-cancel">Cancel</button><h2 id="x-t">Add a cost</h2><button class="ui-navbtn strong" type="button" id="x-save">Add</button></div>
  <div class="ui-sheet-body"><div class="ui-pad">
    <input class="ui-input" id="x-what" type="text" maxlength="40" placeholder="What was it? Pizza, train tickets…">
    <div class="ui-bigfield" style="padding-top:8px"><span id="x-cur" style="font:700 36px/1 var(--ui-display);color:var(--ink2)">£</span><input id="x-amt" type="text" inputmode="decimal" placeholder="0.00" aria-label="Amount"></div>
    <span class="bl-lab">Paid by</span>
    <div class="bl-chips" id="x-by"></div>
    <span class="bl-lab">Split</span>
    <div class="ui-seg" id="x-mode"><button type="button" data-v="eq">Equally</button><button type="button" data-v="ex">By amount</button><button type="button" data-v="sh">By shares</button></div>
    <div id="x-split" style="margin-top:12px"></div>
    <div class="bl-check" id="x-check"></div>
    <span class="bl-lab">What for</span>
    <div class="bl-chips" id="x-cat"></div>
    <span class="bl-lab">When</span>
    <input class="ui-input" id="x-date" type="date">
    <button class="ui-btn gray block" type="button" id="x-del" style="margin-top:20px;color:var(--bad)">Delete this cost</button>
    <div style="height:18px"></div>
  </div></div>
</div>

<!-- a group -->
<div class="ui-sheet" id="sh-grp" hidden role="dialog" aria-label="A group">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" id="n-cancel">Cancel</button><h2 id="n-t">New group</h2><button class="ui-navbtn strong" type="button" id="n-save">Make</button></div>
  <div class="ui-sheet-body"><div class="ui-pad">
    <input class="ui-input" id="n-name" type="text" maxlength="30" placeholder="Flat 4B, Lisbon trip, Friday nights…">
    <span class="bl-lab">Picture</span>
    <div class="bl-icons" id="n-icons"></div>
    <span class="bl-lab">Who’s in it</span>
    <div class="bl-people" id="n-people"></div>
    <button class="ui-btn gray block" type="button" id="n-addp" style="margin-top:10px"></button>
    <button class="ui-btn gray block" type="button" id="n-del" style="margin-top:20px;color:var(--bad)">Delete this group</button>
    <div style="height:18px"></div>
  </div></div>
</div>

<!-- a payment -->
<div class="ui-sheet" id="sh-pay" hidden role="dialog" aria-label="A payment">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" id="p-cancel">Cancel</button><h2>Record a payment</h2><button class="ui-navbtn strong" type="button" id="p-save">Save</button></div>
  <div class="ui-sheet-body"><div class="ui-pad">
    <span class="bl-lab" style="margin-top:4px">Who paid</span>
    <div class="bl-chips" id="p-from"></div>
    <span class="bl-lab">Who to</span>
    <div class="bl-chips" id="p-to"></div>
    <div class="ui-bigfield" style="padding-top:14px"><span id="p-cur" style="font:700 36px/1 var(--ui-display);color:var(--ink2)">£</span><input id="p-amt" type="text" inputmode="decimal" placeholder="0.00" aria-label="Amount"></div>
    <div style="height:18px"></div>
  </div></div>
</div>

<script>
(async function () {
  'use strict';
  var root = document.documentElement, $ = function (s) { return document.querySelector(s); }, $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var esc = UI.esc, icon = UI.icon, ymd = UI.ymd, KEY = 'split:v1';
  var uid = function () { return Math.random().toString(36).slice(2, 10); };
  var parse = function (k) { var p = String(k).split('-'); return new Date(+p[0], +p[1] - 1, +(p[2] || 1)); };
  var r2 = function (v) { return Math.round(v * 100) / 100; };
  var G = function (d) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>'; };
  var GICONS = { home: icon('home'), luggage: icon('luggage'), glass: icon('glass'), cup: icon('cup'), car: icon('car'), people: icon('people'), music: icon('music'), gift: icon('gift'), heart: icon('heart'), tree: icon('tree'), game: icon('game'), briefcase: icon('briefcase') };
  var GCOLS = ['#12a37f', '#3b6fd8', '#e8590c', '#c2255c', '#7048e8', '#0c8599', '#e0a10b', '#495057'];
  var CATS = [{ id: 'food', t: 'Food', ic: icon('fork'), c: '#e8590c' }, { id: 'drinks', t: 'Drinks', ic: icon('glass'), c: '#c2255c' }, { id: 'home', t: 'Rent', ic: icon('home'), c: '#3b6fd8' }, { id: 'bills', t: 'Bills', ic: icon('receipt'), c: '#0c8599' }, { id: 'shop', t: 'Shopping', ic: icon('cart'), c: '#2f9e44' }, { id: 'travel', t: 'Travel', ic: icon('car'), c: '#7048e8' }, { id: 'stay', t: 'Stay', ic: icon('bed'), c: '#d6336c' }, { id: 'fun', t: 'Fun', ic: icon('star'), c: '#e0a10b' }, { id: 'other', t: 'Other', ic: icon('wallet'), c: '#495057' }];
  var catOf = function (id) { return CATS.filter(function (c) { return c.id === id; })[0] || CATS[CATS.length - 1]; };
  var STARTS = [['Our flat', 'home', 1], ['A trip away', 'luggage', 2], ['A night out', 'glass', 3], ['A sports team', 'people', 4]];
  var PCOLS = ['#12a37f', '#3b6fd8', '#e8590c', '#c2255c', '#7048e8', '#0c8599', '#e0a10b', '#5c940d'];

  /* ---------- what is kept ---------- */
  var S;
  try { S = await UI.store.get(KEY); } catch (e) { S = null; }
  var fresh = !S;
  if (!S || typeof S !== 'object') S = {};
  S.groups = Array.isArray(S.groups) ? S.groups : []; S.cur = S.cur || '£'; S.me = S.me || 'You';
  var save = function () { UI.store.set(KEY, S); };
  var money = function (v) { var n = Math.abs(v); return S.cur + n.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };
  var pname = function (g, id) { var p = g.people.filter(function (x) { return x.id === id; })[0]; return p ? (p.me ? S.me : p.name) : 'Someone'; };
  var meOf = function (g) { return (g.people.filter(function (p) { return p.me; })[0] || g.people[0] || {}).id; };

  /* ---------- the sums ---------- */
  function shares(g, x) { // what each person owes of one cost
    var out = {}, sp = x.split || { mode: 'eq', who: g.people.map(function (p) { return p.id; }) };
    if (sp.mode === 'ex') { Object.keys(sp.ex || {}).forEach(function (id) { out[id] = r2(+sp.ex[id] || 0); }); return out; }
    if (sp.mode === 'sh') { var tot = 0; Object.keys(sp.sh || {}).forEach(function (id) { tot += +sp.sh[id] || 0; }); if (!tot) return out; var left = x.amt, ids = Object.keys(sp.sh).filter(function (id) { return +sp.sh[id] > 0; }); ids.forEach(function (id, i) { var v = i === ids.length - 1 ? r2(left) : r2(x.amt * (+sp.sh[id]) / tot); out[id] = v; left -= v; }); return out; }
    var who = (sp.who || []).filter(function (id) { return g.people.some(function (p) { return p.id === id; }); }); if (!who.length) return out;
    var each = Math.floor(x.amt * 100 / who.length) / 100, rem = r2(x.amt - each * who.length);
    who.forEach(function (id, i) { out[id] = r2(each + (i < Math.round(rem * 100) ? .01 : 0)); });
    return out;
  }
  function balances(g) {
    var b = {}; g.people.forEach(function (p) { b[p.id] = 0; });
    g.items.forEach(function (x) { b[x.by] = (b[x.by] || 0) + x.amt; var sh = shares(g, x); Object.keys(sh).forEach(function (id) { b[id] = (b[id] || 0) - sh[id]; }); });
    (g.pays || []).forEach(function (p) { b[p.from] = (b[p.from] || 0) + p.amt; b[p.to] = (b[p.to] || 0) - p.amt; });
    Object.keys(b).forEach(function (k) { b[k] = r2(b[k]); });
    return b;
  }
  function settle(g) { // as few payments as possible
    var b = balances(g), cr = [], db = [], out = [];
    Object.keys(b).forEach(function (id) { if (b[id] > .005) cr.push({ id: id, v: b[id] }); else if (b[id] < -.005) db.push({ id: id, v: -b[id] }); });
    cr.sort(function (a, c) { return c.v - a.v; }); db.sort(function (a, c) { return c.v - a.v; });
    var i = 0, j = 0; while (i < db.length && j < cr.length) { var v = r2(Math.min(db[i].v, cr[j].v)); if (v > 0) out.push({ from: db[i].id, to: cr[j].id, amt: v }); db[i].v = r2(db[i].v - v); cr[j].v = r2(cr[j].v - v); if (db[i].v <= .005) i++; if (cr[j].v <= .005) j++; }
    return out;
  }
  var spent = function (g) { return g.items.reduce(function (a, x) { return a + x.amt; }, 0); };

  if (fresh && root.getAttribute('data-demo') === '1') {
    var mk = function (name, ic, col, people) { var g = { id: uid(), name: name, ic: ic, col: col, people: [{ id: uid(), name: 'You', me: true }].concat(people.map(function (n) { return { id: uid(), name: n }; })), items: [], pays: [] }; S.groups.push(g); return g; };
    var D = function (n) { var d = new Date(); d.setDate(d.getDate() - n); return ymd(d); };
    var flat = mk('Flat 4B', 'home', 1, ['Sam', 'Priya', 'Ollie']), P = flat.people;
    var add0 = function (g, t, amt, by, cat, d, split) { g.items.push({ id: uid(), t: t, amt: amt, by: by, cat: cat, date: d, at: Date.now() - 1, split: split || { mode: 'eq', who: g.people.map(function (p) { return p.id; }) } }); };
    add0(flat, 'Big shop', 86.40, P[0].id, 'shop', D(1)); add0(flat, 'Broadband', 32, P[1].id, 'bills', D(3)); add0(flat, 'Takeaway', 54.60, P[2].id, 'food', D(4)); add0(flat, 'Cleaning stuff', 18.75, P[0].id, 'shop', D(9)); add0(flat, 'Electric', 120, P[3].id, 'bills', D(12)); add0(flat, 'Pizza night', 42, P[0].id, 'food', D(15), { mode: 'eq', who: [P[0].id, P[1].id, P[2].id] });
    flat.pays.push({ id: uid(), from: P[2].id, to: P[0].id, amt: 20, at: Date.now() - 5 * 864e5, date: D(5) });
    var trip = mk('Lisbon trip', 'luggage', 2, ['Maya', 'Jack']), T = trip.people;
    add0(trip, 'Apartment', 420, T[1].id, 'stay', D(20)); add0(trip, 'Flights', 312, T[0].id, 'travel', D(30)); add0(trip, 'Dinner by the river', 96, T[2].id, 'food', D(18)); add0(trip, 'Tram passes', 27, T[0].id, 'travel', D(19));
    S.groups.push({ id: uid(), name: 'Five-a-side', ic: 'people', col: 3, people: [{ id: uid(), name: 'You', me: true }, { id: uid(), name: 'Dan' }, { id: uid(), name: 'Kofi' }], items: [], pays: [] });
    var fs = S.groups[2]; add0(fs, 'Pitch hire', 45, fs.people[1].id, 'fun', D(2)); fs.pays.push({ id: uid(), from: fs.people[0].id, to: fs.people[1].id, amt: 15, at: Date.now(), date: D(1) }); fs.pays.push({ id: uid(), from: fs.people[2].id, to: fs.people[1].id, amt: 15, at: Date.now(), date: D(1) });
    save();
  }

  /* ---------- groups ---------- */
  function balText(v) { return v > .005 ? '<small class="pos">you’re owed</small><b class="pos">' + money(v) + '</b>' : v < -.005 ? '<small class="neg">you owe</small><b class="neg">' + money(v) + '</b>' : '<small class="zero">settled up</small><b class="zero">' + money(0) + '</b>'; }
  function renderHome() {
    if (!S.groups.length) {
      $('#h-body').innerHTML = '<div class="bl-empty"><svg viewBox="0 0 150 100" aria-hidden="true"><circle cx="40" cy="44" r="20" fill="#12a37f"/><circle cx="110" cy="44" r="20" fill="#3b6fd8"/><circle cx="75" cy="62" r="22" fill="#e8590c"/><path d="M58 30h34M92 30l-6-6M92 30l-6 6" stroke="var(--ink2)" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/><text x="75" y="70" text-anchor="middle" font-size="20" font-weight="800" fill="#fff" font-family="system-ui">' + esc(S.cur) + '</text></svg><b>Split costs, not friendships</b><p>Make a group for your flat, a trip or a night out. Add what each person paid and see who owes who.</p><button class="ui-btn block" type="button" id="h-first">' + icon('add') + ' Make a group</button></div><div class="bl-sec"><div class="bl-sh"><h2>Start one for</h2></div><div class="bl-starts">' + STARTS.map(function (st, i) { return '<button class="bl-start" type="button" data-st="' + i + '" style="--c:' + GCOLS[st[2]] + '"><span class="bl-ic">' + GICONS[st[1]] + '</span>' + st[0] + '</button>'; }).join('') + '</div></div>';
      $('#h-first').onclick = function () { openGrp(null); }; $('#h-new').hidden = true;
      $$('#h-body [data-st]').forEach(function (b) { b.onclick = function () { var st = STARTS[+b.getAttribute('data-st')]; openGrp(null, st); }; });
      return;
    }
    $('#h-new').hidden = false;
    var tot = 0, owed = 0, owe = 0; S.groups.forEach(function (g) { var v = balances(g)[meOf(g)] || 0; tot += v; if (v > 0) owed += v; else owe -= v; });
    var h = '<div class="bl-sum"><small>' + (tot > .005 ? 'Overall, you’re owed' : tot < -.005 ? 'Overall, you owe' : 'Overall') + '</small><b class="' + (tot > .005 ? 'pos' : tot < -.005 ? 'neg' : '') + '">' + (Math.abs(tot) > .005 ? money(tot) : 'All settled') + '</b>' + (owed > .005 && owe > .005 ? '<p>You’re owed ' + money(owed) + ' and you owe ' + money(owe) + '</p>' : '') + '</div>';
    h += '<div class="bl-sec"><div class="bl-list">' + S.groups.map(function (g) { var v = balances(g)[meOf(g)] || 0, n = g.items.length; return '<button class="bl-grp" type="button" data-g="' + g.id + '" style="--c:' + GCOLS[g.col || 0] + '"><span class="bl-ic">' + (GICONS[g.ic] || GICONS.people) + '</span><span class="m"><b>' + esc(g.name) + '</b><small>' + g.people.length + ' people · ' + (n ? n + (n === 1 ? ' cost' : ' costs') : 'nothing added yet') + '</small></span><span class="bl-amt">' + balText(v) + '</span></button>'; }).join('') + '</div></div>';
    var recent = []; S.groups.forEach(function (g) { g.items.forEach(function (x) { recent.push({ g: g, x: x }); }); });
    recent.sort(function (a, c) { return a.x.date < c.x.date ? 1 : a.x.date > c.x.date ? -1 : c.x.at - a.x.at; });
    if (recent.length) h += '<div class="bl-sec" data-f="lately"><div class="bl-sh"><h2>Lately</h2></div><div class="ui-list" style="margin:0 var(--side)">' + recent.slice(0, 5).map(function (r) { var g = r.g, x = r.x, c = catOf(x.cat), me = meOf(g), mine = shares(g, x)[me] || 0, lent = x.by === me ? r2(x.amt - mine) : -mine; return '<button class="bl-exp" type="button" data-g="' + g.id + '"><span class="bl-cat" style="--cc:' + c.c + '">' + c.ic + '</span><span class="m"><b>' + esc(x.t) + '</b><small>' + esc(g.name) + ' · ' + esc(pname(g, x.by)) + ' paid ' + money(x.amt) + '</small></span><span class="bl-amt">' + (Math.abs(lent) < .005 ? '<small class="zero">not in it</small>' : lent > 0 ? '<small class="pos">you lent</small><b class="pos">' + money(lent) + '</b>' : '<small class="neg">you owe</small><b class="neg">' + money(lent) + '</b>') + '</span></button>'; }).join('') + '</div></div>';
    $('#h-body').innerHTML = h;
    $$('#h-body [data-g]').forEach(function (b) { b.onclick = function () { openGroup(b.getAttribute('data-g')); }; });
  }

  /* ---------- one group ---------- */
  var CG = null, VIEW = 'exp';
  function openGroup(id) { CG = S.groups.filter(function (g) { return g.id === id; })[0]; if (!CG) return; VIEW = 'exp'; renderGroup(); UI.push('grp'); }
  function renderGroup() {
    var g = CG; if (!g) return; var b = balances(g), me = meOf(g), v = b[me] || 0;
    $('#g-nt').textContent = g.name;
    $('#g-band').innerHTML = '<div class="bl-band" style="--c:' + GCOLS[g.col || 0] + '"><div class="row"><span class="bl-ic">' + (GICONS[g.ic] || GICONS.people) + '</span><div><h2>' + esc(g.name) + '</h2><p>' + g.people.map(function (p) { return p.me ? S.me : p.name; }).map(esc).join(', ') + '</p></div></div><div class="you">' + (v > .005 ? 'You’re owed<b>' + money(v) + '</b>' : v < -.005 ? 'You owe<b>' + money(v) + '</b>' : 'You’re settled up<b>' + money(spent(g)) + ' spent</b>') + '</div></div>';
    $$('#g-view [data-v]').forEach(function (x) { x.classList.toggle('on', x.getAttribute('data-v') === VIEW); });
    var h = '';
    if (VIEW === 'exp') {
      var rows = g.items.map(function (x) { return { k: x.date, x: x }; }).concat((g.pays || []).map(function (p) { return { k: p.date || ymd(new Date(p.at)), p: p }; })).sort(function (a, c) { return a.k < c.k ? 1 : a.k > c.k ? -1 : 0; });
      if (!rows.length) h += '<div class="bl-empty"><b>Nothing added yet</b><p>Add the first cost: who paid, how much, and who it’s for.</p><button class="ui-btn block" type="button" id="g-first">' + icon('add') + ' Add a cost</button></div>';
      var lastM = '';
      rows.forEach(function (r) {
        var d = parse(r.k), m = d.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
        if (m !== lastM) { if (lastM) h += '</div>'; h += '<div class="bl-month">' + m + '</div><div class="ui-list" style="margin:0 var(--side)">'; lastM = m; }
        var day = '<span class="day">' + d.toLocaleDateString('en-GB', { month: 'short' }) + '<b>' + d.getDate() + '</b></span>';
        if (r.p) { h += '<div class="bl-exp">' + day + '<span class="bl-cat" style="--cc:var(--owed)">' + icon('swap') + '</span><span class="m"><b>' + esc(pname(g, r.p.from)) + ' paid ' + esc(pname(g, r.p.to)) + '</b><small>A payment</small></span><span class="bl-amt"><b>' + money(r.p.amt) + '</b></span><button type="button" class="ui-iconbtn bare" data-unpay="' + r.p.id + '" aria-label="Delete this payment">' + icon('close') + '</button></div>'; return; }
        var x = r.x, c = catOf(x.cat), sh = shares(g, x), mine = sh[me] || 0, lent = x.by === me ? r2(x.amt - mine) : -mine;
        h += '<button class="bl-exp" type="button" data-x="' + x.id + '">' + day + '<span class="bl-cat" style="--cc:' + c.c + '">' + c.ic + '</span><span class="m"><b>' + esc(x.t) + '</b><small>' + esc(pname(g, x.by)) + ' paid ' + money(x.amt) + '</small></span><span class="bl-amt">' + (Math.abs(lent) < .005 ? '<small class="zero">not in it</small>' : lent > 0 ? '<small class="pos">you lent</small><b class="pos">' + money(lent) + '</b>' : '<small class="neg">you owe</small><b class="neg">' + money(lent) + '</b>') + '</span></button>';
      });
      if (lastM) h += '</div>';
      if (rows.length) {
        var pl = settle(g);
        h += '<div class="bl-settle">' + (pl.length ? '<b>To settle up</b><p>' + pl.slice(0, 3).map(function (t) { return esc(pname(g, t.from)) + ' pays ' + esc(pname(g, t.to)) + ' ' + money(t.amt); }).join('<br>') + (pl.length > 3 ? '<br>and ' + (pl.length - 3) + ' more' : '') + '</p><button class="ui-btn block" type="button" id="g-toBal">See balances</button>' : '<b>Everyone’s square</b><p>' + money(spent(g)) + ' spent between ' + g.people.length + ' people.</p>') + '</div>';
        h += '<div style="padding:12px var(--side) 0"><button class="ui-btn gray block" type="button" id="g-more">' + icon('add') + ' Add a cost</button></div>';
      }
    } else if (VIEW === 'bal') {
      var plan = settle(g);
      h += '<div class="bl-sec" style="margin-top:16px"><div class="bl-sh"><h2>Settle up</h2><span>' + (plan.length ? plan.length + (plan.length === 1 ? ' payment' : ' payments') : '') + '</span></div>' + (plan.length ? '<div class="ui-list" style="margin:0 var(--side)">' + plan.map(function (t, i) { return '<div class="bl-pay"><span class="bl-av" style="background:' + PCOLS[g.people.findIndex(function (p) { return p.id === t.from; }) % PCOLS.length] + '">' + esc(pname(g, t.from).charAt(0).toUpperCase()) + '</span><span class="m">' + esc(pname(g, t.from)) + ' pays ' + esc(pname(g, t.to)) + '<small>' + money(t.amt) + '</small></span><button type="button" data-settle="' + i + '">Paid</button></div>'; }).join('') + '</div>' : '<p style="padding:0 var(--side);color:var(--ink2);font:500 15px/20px var(--ui-font)">Everyone’s square.</p>') + '</div>';
      h += '<div class="bl-sec"><div class="bl-sh"><h2>Everyone</h2></div><div class="ui-list" style="margin:0 var(--side)">' + g.people.map(function (p, i) { var bv = b[p.id] || 0; return '<div class="bl-person"><span class="bl-av" style="background:' + PCOLS[i % PCOLS.length] + '">' + esc((p.me ? S.me : p.name).charAt(0).toUpperCase()) + '</span><span class="m">' + esc(p.me ? S.me : p.name) + '</span><span class="bl-amt">' + (bv > .005 ? '<small class="pos">gets back</small><b class="pos">' + money(bv) + '</b>' : bv < -.005 ? '<small class="neg">owes</small><b class="neg">' + money(bv) + '</b>' : '<small class="zero">settled</small>') + '</span></div>'; }).join('') + '</div></div>';
      h += '<div style="padding:16px var(--side) 0"><button class="ui-btn gray block" type="button" id="g-pay">' + icon('swap') + ' Record a payment</button></div>';
    } else {
      var tot = spent(g), by = {}; g.items.forEach(function (x) { by[x.cat || 'other'] = (by[x.cat || 'other'] || 0) + x.amt; });
      var cats = Object.keys(by).sort(function (a, c) { return by[c] - by[a]; }), R = 56, C = 2 * Math.PI * R, at = 0;
      var arcs = cats.map(function (k) { var f = tot ? by[k] / tot : 0, l = Math.max(0, f * C - (cats.length > 1 ? 3 : 0)), o = '<circle cx="70" cy="70" r="' + R + '" fill="none" stroke="' + catOf(k).c + '" stroke-width="16" stroke-dasharray="' + l.toFixed(2) + ' ' + C.toFixed(2) + '" stroke-dashoffset="' + (-at).toFixed(2) + '" transform="rotate(-90 70 70)"/>'; at += f * C; return o; }).join('');
      h += '<div class="bl-sec" style="margin-top:18px">' + (tot ? '<div class="bl-donut"><div style="position:relative;flex:none"><svg viewBox="0 0 140 140" aria-hidden="true"><circle cx="70" cy="70" r="' + R + '" fill="none" stroke="var(--fill)" stroke-width="16"/>' + arcs + '</svg><div style="position:absolute;inset:0;display:grid;place-items:center;text-align:center"><div><b style="font:800 20px/1 var(--ui-display)">' + money(tot) + '</b><div style="font:500 12px/16px var(--ui-font);color:var(--ink2)">spent</div></div></div></div><div class="bl-leg">' + cats.slice(0, 6).map(function (k) { return '<div><em style="background:' + catOf(k).c + '"></em><span>' + catOf(k).t + '</span><b>' + money(by[k]) + '</b></div>'; }).join('') + '</div></div>' : '<p style="padding:0 var(--side);color:var(--ink2);font:500 15px/20px var(--ui-font)">Totals show here once there are costs.</p>') + '</div>';
      if (tot) {
        var paid = {}, share = {}; g.people.forEach(function (p) { paid[p.id] = 0; share[p.id] = 0; }); g.items.forEach(function (x) { paid[x.by] = (paid[x.by] || 0) + x.amt; var sh = shares(g, x); Object.keys(sh).forEach(function (id) { share[id] = (share[id] || 0) + sh[id]; }); });
        var mx = Math.max.apply(null, g.people.map(function (p) { return Math.max(paid[p.id], share[p.id]); }).concat([1]));
        h += '<div class="bl-sec"><div class="bl-sh"><h2>Paid and share</h2><span>' + money(tot / Math.max(1, g.people.length)) + ' each on average</span></div><div class="bl-bars">' + g.people.map(function (p, i) { var c = PCOLS[i % PCOLS.length]; return '<div class="bl-bar"><span>' + esc(p.me ? S.me : p.name) + '</span><b>paid ' + money(paid[p.id]) + ' · share ' + money(share[p.id]) + '</b><i><em style="width:' + (paid[p.id] / mx * 100).toFixed(1) + '%;background:' + c + '"></em></i><i style="height:5px"><em style="width:' + (share[p.id] / mx * 100).toFixed(1) + '%;background:' + c + ';opacity:.4"></em></i></div>'; }).join('') + '</div></div>';
      }
    }
    $('#g-body').innerHTML = h;
    if ($('#g-first')) $('#g-first').onclick = function () { openExp(null); };
    if ($('#g-more')) $('#g-more').onclick = function () { openExp(null); };
    if ($('#g-toBal')) $('#g-toBal').onclick = function () { VIEW = 'bal'; renderGroup(); var sc = $('#grp .ui-scroll'); if (sc) sc.scrollTo({ top: 0, behavior: 'smooth' }); };
    $$('#g-body [data-x]').forEach(function (b) { b.onclick = function () { openExp(g.items.filter(function (x) { return x.id === b.getAttribute('data-x'); })[0]); }; });
    $$('#g-body [data-unpay]').forEach(function (b) { b.onclick = function () { var i = g.pays.findIndex(function (p) { return p.id === b.getAttribute('data-unpay'); }); if (i < 0) return; var p = g.pays.splice(i, 1)[0]; save(); renderGroup(); renderHome(); UI.toast('Payment deleted', { undo: function () { g.pays.splice(i, 0, p); save(); renderGroup(); renderHome(); } }); }; });
    var plan2 = VIEW === 'bal' ? settle(g) : [];
    $$('#g-body [data-settle]').forEach(function (b) { b.onclick = function () { var t = plan2[+b.getAttribute('data-settle')]; if (!t) return; var p = { id: uid(), from: t.from, to: t.to, amt: t.amt, at: Date.now(), date: ymd(new Date()) }; (g.pays = g.pays || []).push(p); save(); renderGroup(); renderHome(); UI.toast(pname(g, t.from) + ' paid ' + pname(g, t.to) + ' ' + money(t.amt), { undo: function () { g.pays.splice(g.pays.indexOf(p), 1); save(); renderGroup(); renderHome(); } }); }; });
    if ($('#g-pay')) $('#g-pay').onclick = function () { openPay(); };
  }
  $$('#g-view [data-v]').forEach(function (b) { b.onclick = function () { VIEW = b.getAttribute('data-v'); renderGroup(); }; });

  /* ---------- a cost ---------- */
  var XE = null, XF = null;
  function openExp(x) {
    var g = CG; XE = x;
    XF = x ? JSON.parse(JSON.stringify({ by: x.by, cat: x.cat || 'other', split: x.split })) : { by: meOf(g), cat: 'food', split: { mode: 'eq', who: g.people.map(function (p) { return p.id; }) } };
    if (!XF.split) XF.split = { mode: 'eq', who: g.people.map(function (p) { return p.id; }) };
    $('#x-t').textContent = x ? 'Change cost' : 'Add a cost'; $('#x-save').textContent = x ? 'Save' : 'Add'; $('#x-del').hidden = !x;
    $('#x-what').value = x ? x.t : ''; $('#x-amt').value = x ? x.amt.toFixed(2) : ''; $('#x-date').value = x ? x.date : ymd(new Date()); $('#x-cur').textContent = S.cur;
    paintExp(); UI.sheet('sh-exp');
  }
  var amtVal = function () { return parseFloat(String($('#x-amt').value).replace(/[£$€,\\s]/g, '')); };
  function paintExp() {
    var g = CG, sp = XF.split;
    $('#x-by').innerHTML = g.people.map(function (p) { return '<button type="button" data-p="' + p.id + '"' + (XF.by === p.id ? ' class="on"' : '') + '>' + esc(p.me ? S.me : p.name) + '</button>'; }).join('');
    $$('#x-by [data-p]').forEach(function (b) { b.onclick = function () { XF.by = b.getAttribute('data-p'); paintExp(); }; });
    $$('#x-mode [data-v]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-v') === sp.mode); b.onclick = function () { var m = b.getAttribute('data-v'); if (m === sp.mode) return; sp.mode = m; if (m === 'eq' && !sp.who) sp.who = g.people.map(function (p) { return p.id; }); if (m === 'ex' && !sp.ex) { sp.ex = {}; } if (m === 'sh' && !sp.sh) { sp.sh = {}; g.people.forEach(function (p) { sp.sh[p.id] = 1; }); } paintExp(); }; });
    var h = '';
    if (sp.mode === 'eq') h = '<div class="bl-chips">' + g.people.map(function (p) { var on = (sp.who || []).indexOf(p.id) >= 0; return '<button type="button" data-w="' + p.id + '"' + (on ? ' class="on"' : '') + '>' + (on ? icon('check') : '') + esc(p.me ? S.me : p.name) + '</button>'; }).join('') + '</div>';
    else h = '<div class="bl-shares">' + g.people.map(function (p) { var v = sp.mode === 'ex' ? (sp.ex[p.id] != null ? sp.ex[p.id] : '') : (sp.sh[p.id] != null ? sp.sh[p.id] : 0); return '<label class="bl-share"><span>' + esc(p.me ? S.me : p.name) + '</span><input class="ui-input" type="text" inputmode="decimal" data-s="' + p.id + '" value="' + v + '" placeholder="' + (sp.mode === 'ex' ? '0.00' : '0') + '" aria-label="' + esc(p.me ? S.me : p.name) + (sp.mode === 'ex' ? '’s amount' : '’s shares') + '"></label>'; }).join('') + '</div>';
    $('#x-split').innerHTML = h;
    $$('#x-split [data-w]').forEach(function (b) { b.onclick = function () { var id = b.getAttribute('data-w'), i = sp.who.indexOf(id); if (i >= 0) sp.who.splice(i, 1); else sp.who.push(id); paintExp(); }; });
    $$('#x-split [data-s]').forEach(function (inp) { inp.oninput = function () { var id = inp.getAttribute('data-s'), v = parseFloat(inp.value.replace(/[£$€,\\s]/g, '')); if (sp.mode === 'ex') sp.ex[id] = isNaN(v) ? 0 : v; else sp.sh[id] = isNaN(v) ? 0 : v; check(); }; });
    $('#x-cat').innerHTML = CATS.map(function (c) { return '<button type="button" data-c="' + c.id + '"' + (XF.cat === c.id ? ' class="on"' : '') + '>' + c.ic + c.t + '</button>'; }).join('');
    $$('#x-cat [data-c]').forEach(function (b) { b.onclick = function () { XF.cat = b.getAttribute('data-c'); paintExp(); }; });
    check();
  }
  function check() {
    var sp = XF.split, a = amtVal(), el = $('#x-check'); el.classList.remove('bad');
    if (sp.mode === 'eq') { var n = (sp.who || []).length; el.textContent = !n ? 'Pick who it’s for' : a > 0 ? money(a / n) + ' each' + (n === CG.people.length ? '' : ' for ' + n + ' people') : ''; if (!n) el.classList.add('bad'); }
    else if (sp.mode === 'ex') { var s = 0; Object.keys(sp.ex || {}).forEach(function (id) { s += +sp.ex[id] || 0; }); var left = r2((a || 0) - s); el.textContent = !(a > 0) ? 'Type the total first' : Math.abs(left) < .005 ? 'Adds up to ' + money(a) : left > 0 ? money(left) + ' still to give to someone' : money(left) + ' too much'; if (a > 0 && Math.abs(left) >= .005) el.classList.add('bad'); }
    else { var t = 0; Object.keys(sp.sh || {}).forEach(function (id) { t += +sp.sh[id] || 0; }); el.textContent = t > 0 && a > 0 ? 'One share is ' + money(a / t) : 'Give someone at least one share'; if (!(t > 0)) el.classList.add('bad'); }
  }
  $('#x-amt').oninput = check;
  $('#x-cancel').onclick = function () { UI.close('sh-exp'); };
  $('#x-save').onclick = function () {
    var g = CG, t = $('#x-what').value.trim(), a = amtVal(), sp = XF.split, d = $('#x-date').value || ymd(new Date());
    if (!t) { UI.need('#x-what', 'What was it?'); return; }
    if (!(a > 0) || a > 1000000) { UI.need('#x-amt', 'Type how much, like 24.50'); return; }
    if (sp.mode === 'eq' && !(sp.who || []).length) { UI.toast('Pick who it’s for'); return; }
    if (sp.mode === 'ex') { var s = 0; Object.keys(sp.ex || {}).forEach(function (id) { s += +sp.ex[id] || 0; }); if (Math.abs(r2(s - a)) >= .005) { UI.toast('The amounts need to add up to ' + money(a)); return; } }
    if (sp.mode === 'sh') { var tt = 0; Object.keys(sp.sh || {}).forEach(function (id) { tt += +sp.sh[id] || 0; }); if (!(tt > 0)) { UI.toast('Give someone at least one share'); return; } }
    var clean = { mode: sp.mode }; if (sp.mode === 'eq') clean.who = sp.who.slice(); if (sp.mode === 'ex') clean.ex = Object.assign({}, sp.ex); if (sp.mode === 'sh') clean.sh = Object.assign({}, sp.sh);
    var o = XE || { id: uid(), at: Date.now() }; o.t = t.slice(0, 40); o.amt = r2(a); o.by = XF.by; o.cat = XF.cat; o.date = d; o.split = clean;
    if (!XE) g.items.push(o); save(); UI.close('sh-exp'); renderGroup(); renderHome();
    var mine = shares(g, o)[meOf(g)] || 0; UI.toast(XE ? 'Saved' : t + ' added' + (o.by === meOf(g) ? ' · you lent ' + money(o.amt - mine) : mine ? ' · your share ' + money(mine) : ''));
  };
  $('#x-del').onclick = function () { var g = CG, x = XE, i = g.items.indexOf(x); if (i < 0) return; g.items.splice(i, 1); save(); UI.close('sh-exp'); renderGroup(); renderHome(); UI.toast(x.t + ' deleted', { undo: function () { g.items.splice(i, 0, x); save(); renderGroup(); renderHome(); } }); };

  /* ---------- a payment ---------- */
  var PF = null;
  function openPay() { var g = CG, plan = settle(g), first = plan[0]; PF = first ? { from: first.from, to: first.to } : { from: meOf(g), to: (g.people[1] || g.people[0]).id }; $('#p-amt').value = first ? first.amt.toFixed(2) : ''; $('#p-cur').textContent = S.cur; paintPay(); UI.sheet('sh-pay'); }
  function paintPay() { var g = CG; ['from', 'to'].forEach(function (k) { $('#p-' + k).innerHTML = g.people.map(function (p) { return '<button type="button" data-p="' + p.id + '"' + (PF[k] === p.id ? ' class="on"' : '') + '>' + esc(p.me ? S.me : p.name) + '</button>'; }).join(''); $$('#p-' + k + ' [data-p]').forEach(function (b) { b.onclick = function () { PF[k] = b.getAttribute('data-p'); if (PF.from === PF.to) { var o = g.people.filter(function (p) { return p.id !== PF[k]; })[0]; if (o) PF[k === 'from' ? 'to' : 'from'] = o.id; } paintPay(); }; }); }); }
  $('#p-cancel').onclick = function () { UI.close('sh-pay'); };
  $('#p-save').onclick = function () { var g = CG, a = parseFloat(String($('#p-amt').value).replace(/[£$€,\\s]/g, '')); if (!(a > 0)) { UI.need('#p-amt', 'How much?'); return; } if (PF.from === PF.to) { UI.toast('Pick two different people'); return; } var p = { id: uid(), from: PF.from, to: PF.to, amt: r2(a), at: Date.now(), date: ymd(new Date()) }; (g.pays = g.pays || []).push(p); save(); UI.close('sh-pay'); renderGroup(); renderHome(); UI.toast(pname(g, p.from) + ' paid ' + pname(g, p.to) + ' ' + money(p.amt)); };

  /* ---------- a group's name, picture and people ---------- */
  var NE = null, NF = null;
  function openGrp(g, st) {
    NE = g; NF = g ? { ic: g.ic, col: g.col || 0, people: g.people.map(function (p) { return { id: p.id, name: p.name, me: !!p.me }; }) } : { ic: st ? st[1] : 'home', col: st ? st[2] : S.groups.length % GCOLS.length, people: [{ id: uid(), name: 'You', me: true }, { id: uid(), name: '' }, { id: uid(), name: '' }] };
    $('#n-t').textContent = g ? 'Edit group' : 'New group'; $('#n-save').textContent = g ? 'Save' : 'Make'; $('#n-name').value = g ? g.name : st ? st[0] : ''; $('#n-del').hidden = !g;
    $('#n-addp').innerHTML = icon('add') + ' Add someone';
    paintGrp(); UI.sheet('sh-grp');
  }
  function paintGrp() {
    $('#n-icons').innerHTML = Object.keys(GICONS).map(function (k) { return '<button type="button" data-i="' + k + '" aria-label="' + k + '"' + (NF.ic === k ? ' class="on"' : '') + '>' + GICONS[k] + '</button>'; }).join('');
    $$('#n-icons [data-i]').forEach(function (b) { b.onclick = function () { NF.ic = b.getAttribute('data-i'); paintGrp(); }; });
    $('#n-people').innerHTML = NF.people.map(function (p, i) { return '<div class="bl-prow"><input class="ui-input" type="text" maxlength="20" data-pi="' + i + '" value="' + esc(p.me ? S.me : p.name) + '"' + (p.me ? ' disabled' : '') + ' placeholder="Their name"><button type="button" data-rm="' + i + '" aria-label="Take them out"' + (p.me ? ' hidden' : '') + '>' + icon('close') + '</button></div>'; }).join('');
    $$('#n-people [data-pi]').forEach(function (inp) { inp.oninput = function () { NF.people[+inp.getAttribute('data-pi')].name = inp.value; }; });
    $$('#n-people [data-rm]').forEach(function (b) { b.onclick = function () { var i = +b.getAttribute('data-rm'), p = NF.people[i]; if (NE) { var bv = balances(NE)[p.id] || 0, used = NE.items.some(function (x) { return x.by === p.id || (shares(NE, x)[p.id] || 0) > 0; }); if (Math.abs(bv) > .005 || used) { UI.toast((p.name || 'They') + ' are part of costs here, so they stay'); return; } } NF.people.splice(i, 1); paintGrp(); }; });
  }
  $('#n-addp').onclick = function () { if (NF.people.length >= 20) { UI.toast('Twenty people at most'); return; } NF.people.push({ id: uid(), name: '' }); paintGrp(); var l = $$('#n-people [data-pi]'); l[l.length - 1].focus(); };
  $('#n-cancel').onclick = function () { UI.close('sh-grp'); };
  $('#n-save').onclick = function () {
    var name = $('#n-name').value.trim(); if (!name) { UI.need('#n-name', 'Name the group'); return; }
    var people = NF.people.map(function (p) { return { id: p.id, name: String(p.name || '').trim().slice(0, 20), me: p.me }; }).filter(function (p) { return p.me || p.name; });
    if (people.length < 2) { UI.toast('Add at least one other person'); var l = $$('#n-people [data-pi]'); if (l[1]) l[1].focus(); return; }
    if (NE) { NE.name = name.slice(0, 30); NE.ic = NF.ic; NE.col = NF.col; NE.people = people; save(); UI.close('sh-grp'); renderGroup(); renderHome(); UI.toast('Saved'); return; }
    var g = { id: uid(), name: name.slice(0, 30), ic: NF.ic, col: NF.col, people: people, items: [], pays: [] }; S.groups.unshift(g); save(); UI.close('sh-grp'); renderHome(); setTimeout(function () { openGroup(g.id); }, 280);
  };
  $('#n-del').onclick = function () { var g = NE, i = S.groups.indexOf(g); if (i < 0) return; S.groups.splice(i, 1); save(); UI.close('sh-grp'); UI.pop(); renderHome(); UI.toast(g.name + ' deleted', { undo: function () { S.groups.splice(i, 0, g); save(); renderHome(); } }); };
  $('#g-edit').onclick = function () { if (CG) openGrp(CG); };

  /* ---------- settings ---------- */
  function renderSet() {
    $('#st-me').value = S.me === 'You' ? '' : S.me;
    $$('#st-cur [data-v]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-v') === S.cur); b.onclick = function () { S.cur = b.getAttribute('data-v'); save(); renderSet(); renderHome(); }; });
  }
  $('#st-me').onchange = function () { S.me = this.value.trim().slice(0, 20) || 'You'; save(); renderHome(); UI.toast('Saved'); };
  $('#st-copy').onclick = function () { var lines = []; S.groups.forEach(function (g) { var plan = settle(g); lines.push(g.name + ': ' + money(spent(g)) + ' spent'); if (!plan.length) lines.push('  Everyone’s square'); plan.forEach(function (t) { lines.push('  ' + pname(g, t.from) + ' pays ' + pname(g, t.to) + ' ' + money(t.amt)); }); }); try { navigator.clipboard.writeText(lines.join('\\n') || 'No groups yet').then(function () { UI.toast('Copied, ready to paste'); }, function () { UI.toast('Couldn’t copy here'); }); } catch (e) { UI.toast('Couldn’t copy here'); } };
  $('#st-wipe').onclick = function () { var was = S.groups.slice(); S.groups = []; save(); renderHome(); UI.toast('Everything deleted', { undo: function () { S.groups = was; save(); renderHome(); } }); };

  /* ---------- moving around ---------- */
  $('#h-new').innerHTML = icon('add'); $('#h-new').onclick = function () { openGrp(null); };
  $('#g-add').innerHTML = icon('add'); $('#g-add').onclick = function () { openExp(null); };
  $$('[data-settings]').forEach(function (b) { b.innerHTML = icon('settings'); b.onclick = function () { renderSet(); UI.push('set'); }; });
  $$('[data-back]').forEach(function (b) { b.insertAdjacentHTML('afterbegin', icon('back') + '<span>Back</span>'); b.onclick = function () { UI.pop(); renderHome(); }; });
  try { renderHome(); } catch (e) { console.error(e); }
  UI.show('home');
})();
<\/script>
</body>
</html>
`;export{e as default};