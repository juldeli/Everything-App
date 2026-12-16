var e=`<!doctype html>
<!-- NAME: Shopping
IDEA: Your shopping list as tiles: tap to add from everything you usually buy, tap again when it is in the basket, with a list for each shop and what you bought recently.
SHORT: Tap it on, tap it off
PALETTE: #f5f6f2, #e8453c, #ffffff, #1d2420, #2f9e6e
MODEL: Bring!, AnyList, Listonic -->
<html lang="en" data-seed="#e8453c" data-mood="light" data-corners="round" data-density="regular" data-setlook="cards" data-pin="bg:#f5f6f2;fill:#ebede7;line:#e1e4dc" data-kit="1">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#f5f6f2">
<title>Shopping</title>
<script type="application/json" id="ui-features">
[
{
"id": "recent",
"label": "Bought recently",
"say": "What you bought before, one tap to add again",
"icon": "repeat",
"hide": ".ui-row:has(#st-recent)"
},
{
"id": "lists",
"label": "More than one list",
"say": "A list for each shop, or one for a party",
"icon": "layers",
"hide": "#h-chev, .ui-row:has(#st-lists)"
}
]
<\/script>
<!--KIT-->
<style>
/* Only what is this app's own; everything else is the kit. */
.sp-in { max-width: 760px; margin: 0 auto; }
.sp-top { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: calc(var(--safe-top) + 12px) var(--side) 0; }
.sp-list { display: flex; align-items: center; gap: 6px; min-width: 0; text-align: left; color: var(--ink); }
.sp-list b { font: 800 30px/1.1 var(--ui-display); letter-spacing: -0.025em; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.sp-list svg { width: 22px; height: 22px; flex: none; color: var(--ink2); }
.sp-sub { padding: 2px var(--side) 0; font: 500 15px/20px var(--ui-font); color: var(--ink2); }
.sp-add { margin: 14px var(--side) 0; position: relative; }
.sp-add input { width: 100%; height: 48px; border-radius: 16px; border: 0; background: var(--surface); box-shadow: 0 1px 2px rgba(0, 0, 0, .05), 0 6px 18px rgba(0, 0, 0, .05); padding: 0 48px 0 44px; font: 500 17px/1 var(--ui-font); color: var(--ink); outline: none; }
.sp-add input::placeholder { color: var(--ink3); }
.sp-add .go { position: absolute; right: 6px; top: 6px; width: 36px; height: 36px; border-radius: 12px; display: grid; place-items: center; background: var(--accent); color: var(--accent-ink); }
.sp-add .go svg { width: 20px; height: 20px; }
.sp-sugs { display: flex; flex-wrap: wrap; gap: 8px; padding: 10px var(--side) 0; }
.sp-sugs button { display: inline-flex; align-items: center; gap: 6px; padding: 8px 12px; border-radius: 16px; background: var(--surface); font: 600 15px/18px var(--ui-font); color: var(--ink); box-shadow: 0 1px 2px rgba(0, 0, 0, .05); }
.sp-sugs button em { width: 10px; height: 10px; border-radius: 3px; }
.sp-sec { margin-top: 24px; }
.sp-sh { display: flex; align-items: baseline; justify-content: space-between; padding: 0 var(--side); margin-bottom: 10px; }
.sp-sh h2 { margin: 0; font: 800 20px/26px var(--ui-display); letter-spacing: -0.015em; }
.sp-sh span, .sp-sh button { font: 600 15px/20px var(--ui-font); color: var(--ink2); }
.sp-sh button { color: var(--accent); }

/* tiles */
.sp-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; padding: 0 var(--side); }
@media (min-width: 560px) { .sp-grid { grid-template-columns: repeat(5, minmax(0, 1fr)); } }
.sp-tile { --c: #2f9e6e; position: relative; aspect-ratio: 1 / .92; border-radius: 18px; padding: 10px 8px 8px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; text-align: center; background: var(--c); color: #fff; overflow: hidden; touch-action: manipulation; user-select: none; -webkit-user-select: none; transition: transform 160ms var(--ease), opacity 200ms var(--ease); }
.sp-tile:active { transform: scale(.94); }
.sp-tile svg { width: 34%; height: auto; max-width: 40px; flex: none; }
.sp-tile b { display: block; max-width: 100%; font: 700 14px/17px var(--ui-font); overflow: hidden; text-overflow: ellipsis; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow-wrap: anywhere; }
.sp-tile small { display: block; max-width: 100%; font: 600 12px/15px var(--ui-font); opacity: .9; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.sp-tile.off { background: var(--surface); color: var(--ink); box-shadow: 0 1px 2px rgba(0, 0, 0, .05); }
.sp-tile.off svg { color: var(--c); }
.sp-tile.in { background: color-mix(in srgb, var(--c) 18%, var(--surface)); color: var(--ink); box-shadow: inset 0 0 0 2px var(--c); }
.sp-tile.in svg { color: var(--c); }
.sp-tile.in::after { content: ''; position: absolute; top: 7px; right: 7px; width: 10px; height: 10px; border-radius: 50%; background: var(--c); }
.sp-tile.go-out { transform: scale(.6); opacity: 0; }
.sp-empty { margin: 4px var(--side) 0; padding: 18px; border-radius: 22px; background: var(--surface); text-align: center; box-shadow: 0 1px 2px rgba(0, 0, 0, .05); }
.sp-empty svg { width: 132px; height: 96px; display: block; margin: 0 auto 6px; }
.sp-empty b { display: block; font: 800 20px/26px var(--ui-display); }
.sp-empty p { margin: 4px 0 0; font: 500 15px/20px var(--ui-font); color: var(--ink2); }
.sp-cat-h { display: flex; align-items: center; gap: 8px; padding: 0 var(--side); margin: 22px 0 10px; }
.sp-cat-h em { width: 26px; height: 26px; border-radius: 8px; display: grid; place-items: center; color: #fff; }
.sp-cat-h em svg { width: 16px; height: 16px; }
.sp-cat-h b { font: 800 18px/24px var(--ui-display); letter-spacing: -0.01em; }

/* list view */
.sp-rows { margin: 0 var(--side); }
.sp-row { display: flex; align-items: center; gap: 12px; width: 100%; padding: 12px 14px; text-align: left; color: var(--ink); }
.sp-row .tick { width: 26px; height: 26px; border-radius: 50%; flex: none; box-shadow: inset 0 0 0 2px var(--c); }
.sp-row .m { flex: 1; min-width: 0; }
.sp-row .m b { display: block; font: 600 17px/22px var(--ui-font); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.sp-row .m small { display: block; font: 500 14px/18px var(--ui-font); color: var(--ink2); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.sp-lab { display: block; margin: 18px 0 8px; font: 600 14px/18px var(--ui-font); color: var(--ink2); }
.sp-cats { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px; }
.sp-cats button { display: flex; align-items: center; gap: 6px; padding: 9px 8px; border-radius: 12px; background: var(--fill); font: 600 13px/16px var(--ui-font); color: var(--ink); text-align: left; min-width: 0; }
.sp-cats button span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.sp-cats button em { width: 10px; height: 10px; border-radius: 3px; flex: none; }
.sp-cats button.on { background: var(--ink); color: var(--bg); }
.sp-lists { display: grid; gap: 8px; }
.sp-lrow { display: flex; align-items: center; gap: 12px; width: 100%; padding: 12px 14px; border-radius: 16px; background: var(--fill); text-align: left; color: var(--ink); }
.sp-lrow.on { background: var(--ink); color: var(--bg); }
.sp-lrow em { width: 34px; height: 34px; border-radius: 10px; display: grid; place-items: center; color: #fff; flex: none; }
.sp-lrow em svg { width: 19px; height: 19px; }
.sp-lrow b { flex: 1; min-width: 0; font: 700 17px/22px var(--ui-font); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.sp-lrow span { font: 600 15px/20px var(--ui-font); opacity: .7; }
.sp-cols { display: flex; flex-wrap: wrap; gap: 10px; }
.sp-cols button { width: 34px; height: 34px; border-radius: 50%; }
.sp-cols button.on { box-shadow: 0 0 0 3px var(--surface), 0 0 0 5px var(--ink); }
.sp-amts { display: flex; flex-wrap: wrap; gap: 8px; }
.sp-amts button { min-width: 44px; height: 40px; padding: 0 12px; border-radius: 14px; background: var(--fill); font: 700 15px/1 var(--ui-font); color: var(--ink); }
.sp-amts button.on { background: var(--accent); color: var(--accent-ink); }
</style>
</head>
<body>
<div class="ui-app" id="app">
  <section class="ui-screen" id="home">
    <div class="ui-scroll"><div class="sp-in">
      <div class="sp-top"><button class="sp-list" type="button" id="h-list" aria-label="Change list"><b id="h-name">Shopping</b><span id="h-chev"></span></button><button class="ui-roundbtn" type="button" data-settings aria-label="Settings"></button></div>
      <div class="sp-sub" id="h-sub"></div>
      <form class="sp-add" id="h-form" autocomplete="off"><span id="h-sic"></span><input id="h-in" type="text" maxlength="40" placeholder="Add an item" enterkeyhint="done" aria-label="Add an item"><button class="go" type="submit" id="h-go" aria-label="Add" hidden></button></form>
      <div class="sp-sugs" id="h-sugs"></div>
      <div id="h-body"></div>
      <div style="height:40px"></div>
    </div></div>
  </section>

  <section class="ui-screen" id="set" data-sub="Your lists, on this phone" hidden>
    <header class="ui-nav"><div class="ui-nav-l"><button class="ui-navbtn back" type="button" data-back></button></div><div class="ui-nav-title">Settings</div><div class="ui-nav-r"></div></header>
    <div class="ui-scroll"><div class="sp-in">
      <div class="ui-head"><h1 class="ui-largetitle">Settings</h1></div>
      <div class="ui-section" style="margin-top:14px"><div class="ui-section-head"><h3 class="ui-headline">Show the list as</h3></div><div class="ui-pad"><div class="ui-seg" id="st-view"><button type="button" data-v="tiles">Tiles</button><button type="button" data-v="rows">A list by aisle</button></div></div></div>
      <div class="ui-section" style="margin-top:22px"><div class="ui-list">
        <div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Show everything you can add</span><span class="ui-row-sub">Every aisle under your list</span></span><button class="ui-switch" type="button" role="switch" id="st-all" aria-label="Show everything you can add"></button></div>
        <button class="ui-row" type="button" id="st-lists"><span class="ui-row-main"><span class="ui-row-title">Your lists</span><span class="ui-row-sub" id="st-lists-sub"></span></span></button>
        <button class="ui-row" type="button" id="st-import" hidden><span class="ui-row-main"><span class="ui-row-title">Bring in a list</span><span class="ui-row-sub">From another app or a spreadsheet</span></span></button>
        <button class="ui-row" type="button" id="st-copy"><span class="ui-row-main"><span class="ui-row-title">Copy this list</span><span class="ui-row-sub">To send to someone</span></span></button>
        <button class="ui-row" type="button" id="st-recent"><span class="ui-row-main"><span class="ui-row-title">Clear bought recently</span></span></button>
        <button class="ui-row" type="button" id="st-wipe" data-confirm="Every list, item and everything you bought. You can undo it straight after."><span class="ui-row-main"><span class="ui-row-title" style="color:var(--bad)">Delete everything</span></span></button>
      </div></div>
      <div style="height:40px"></div>
    </div></div>
  </section>
</div>

<!-- an item -->
<div class="ui-sheet" id="sh-item" hidden role="dialog" aria-label="An item">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" id="i-cancel">Cancel</button><h2 id="i-t">Item</h2><button class="ui-navbtn strong" type="button" id="i-save">Save</button></div>
  <div class="ui-sheet-body"><div class="ui-pad">
    <input class="ui-input" id="i-name" type="text" maxlength="40" aria-label="Name">
    <span class="sp-lab">How many or how much</span>
    <div class="sp-amts" id="i-amts"></div>
    <input class="ui-input" id="i-amt" type="text" maxlength="30" placeholder="Or type it: 500g, 2 litres, a big one" style="margin-top:10px">
    <span class="sp-lab">Note</span>
    <input class="ui-input" id="i-note" type="text" maxlength="80" placeholder="Semi-skimmed, the ripe ones…">
    <span class="sp-lab">Aisle</span>
    <div class="sp-cats" id="i-cats"></div>
    <button class="ui-btn gray block" type="button" id="i-del" style="margin-top:20px;color:var(--bad)">Take off the list</button>
    <div style="height:18px"></div>
  </div></div>
</div>

<!-- lists -->
<div class="ui-sheet" id="sh-lists" hidden role="dialog" aria-label="Your lists">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><span></span><h2>Your lists</h2><button class="ui-navbtn strong" type="button" id="l-done">Done</button></div>
  <div class="ui-sheet-body"><div class="ui-pad">
    <div class="sp-lists" id="l-rows"></div>
    <span class="sp-lab">A new list</span>
    <div style="display:flex;gap:8px"><input class="ui-input" id="l-new" type="text" maxlength="30" placeholder="Big shop, Party, Chemist…" style="flex:1"><button class="ui-btn" type="button" id="l-add" aria-label="Make the list"></button></div>
    <div id="l-edit"></div>
    <div style="height:18px"></div>
  </div></div>
</div>

<script>
(async function () {
  'use strict';
  var root = document.documentElement, $ = function (s) { return document.querySelector(s); }, $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var esc = UI.esc, icon = UI.icon, KEY = 'shopping:v1';
  var uid = function () { return Math.random().toString(36).slice(2, 10); };

  /* ---------- our own drawings for the aisles, in the kit's line style ---------- */
  var G = function (d) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>'; };
  var DRAW = {
    veg: G('<path d="M12 21c-4.5 0-7-3.4-7-7.4C5 9.5 7.8 7 12 7s7 2.5 7 6.6c0 4-2.5 7.4-7 7.4z"/><path d="M12 7c0-2 1-3.6 3-4.4M12 7c-1.4-1.6-3.2-2-5-1.4"/>'),
    bread: G('<path d="M5 11a4 4 0 0 1 1-7.8C7 3 8.6 3 12 3s5 0 6 .2a4 4 0 0 1 1 7.8V19a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2z"/><path d="M9 9l2 2M13 7l2 2"/>'),
    dairy: G('<path d="M8 3h8M9 3v3l-3 4v9a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2v-9l-3-4V3"/><path d="M6 13h12"/>'),
    meat: G('<path d="M15.5 4.5c3 3 2.6 8.2-.8 11.6s-8.6 3.8-11.6.8c2.4-.4 3.6-1.6 4-4l2-.5c.4-2.4 1.6-3.6 4-4 .4-2.4 1-3.4 2.4-3.9z"/><circle cx="14" cy="10" r="1.6"/>'),
    frozen: icon('snow'),
    cupboard: G('<rect x="6" y="7" width="12" height="14" rx="2"/><path d="M8 3h8l1 4H7z"/><path d="M9 12h6M9 16h4"/>'),
    drinks: G('<path d="M10 2h4M10.5 2v3.5L8 9v11a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2V9l-2.5-3.5V2"/><path d="M8 13h8"/>'),
    snacks: G('<path d="M6 4h12l-1 4 1 12H6l1-12z"/><path d="M7 8h10M10 12l1.5 2L14 11"/>'),
    house: G('<path d="M9 3h6v4H9z"/><path d="M8 7h8l1 3v10a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V10z"/><path d="M10 13h4"/>'),
    care: G('<rect x="7" y="9" width="10" height="12" rx="3"/><path d="M10 9V6h4v3M12 3v3M12 13v4M10 15h4"/>'),
    baby: G('<circle cx="12" cy="9" r="5"/><path d="M10 9h.01M14 9h.01M10.5 11.5c.8.6 2.2.6 3 0M7 20c.8-2.6 2.7-4 5-4s4.2 1.4 5 4"/>'),
    pets: G('<circle cx="7" cy="10" r="1.8"/><circle cx="17" cy="10" r="1.8"/><circle cx="10" cy="6" r="1.8"/><circle cx="14" cy="6" r="1.8"/><path d="M8.5 17c0-2.2 1.6-4 3.5-4s3.5 1.8 3.5 4c0 1.6-1.2 2.6-2.4 2.2-.8-.2-1.4-.2-2.2 0-1.2.4-2.4-.6-2.4-2.2z"/>'),
    other: icon('cart')
  };
  var CATS = [
    { id: 'veg', t: 'Fruit and veg', c: '#2f9e44', items: ['Apples', 'Bananas', 'Oranges', 'Grapes', 'Strawberries', 'Blueberries', 'Lemons', 'Avocados', 'Tomatoes', 'Cucumber', 'Lettuce', 'Spinach', 'Peppers', 'Onions', 'Garlic', 'Potatoes', 'Sweet potatoes', 'Carrots', 'Broccoli', 'Mushrooms', 'Courgettes', 'Fresh herbs'] },
    { id: 'bread', t: 'Bakery', c: '#d9822b', items: ['Bread', 'Wraps', 'Bagels', 'Rolls', 'Crumpets', 'Croissants', 'Pitta'] },
    { id: 'dairy', t: 'Dairy and eggs', c: '#3b7dd8', items: ['Milk', 'Eggs', 'Butter', 'Cheese', 'Yoghurt', 'Cream', 'Oat milk', 'Cream cheese', 'Halloumi'] },
    { id: 'meat', t: 'Meat and fish', c: '#d6455d', items: ['Chicken', 'Mince', 'Bacon', 'Sausages', 'Ham', 'Salmon', 'Prawns', 'Steak'] },
    { id: 'frozen', t: 'Frozen', c: '#15aabf', items: ['Ice cream', 'Peas', 'Chips', 'Pizza', 'Fish fingers', 'Frozen berries'] },
    { id: 'cupboard', t: 'Cupboard', c: '#a1683a', items: ['Pasta', 'Rice', 'Noodles', 'Cereal', 'Porridge oats', 'Chopped tomatoes', 'Baked beans', 'Chickpeas', 'Tuna', 'Soup', 'Flour', 'Sugar', 'Olive oil', 'Stock cubes', 'Pasta sauce', 'Peanut butter', 'Jam', 'Honey', 'Spices'] },
    { id: 'drinks', t: 'Drinks', c: '#0c8599', items: ['Coffee', 'Tea', 'Water', 'Orange juice', 'Squash', 'Fizzy drinks', 'Wine', 'Beer'] },
    { id: 'snacks', t: 'Snacks', c: '#c2255c', items: ['Crisps', 'Biscuits', 'Chocolate', 'Nuts', 'Popcorn', 'Cereal bars'] },
    { id: 'house', t: 'Household', c: '#5f6b7a', items: ['Toilet roll', 'Kitchen roll', 'Bin bags', 'Washing-up liquid', 'Dishwasher tablets', 'Laundry liquid', 'Sponges', 'Foil', 'Batteries', 'Light bulbs'] },
    { id: 'care', t: 'Toiletries', c: '#7950f2', items: ['Toothpaste', 'Shampoo', 'Conditioner', 'Shower gel', 'Soap', 'Deodorant', 'Razors', 'Tissues', 'Sun cream', 'Plasters', 'Painkillers'] },
    { id: 'baby', t: 'Baby', c: '#e64980', items: ['Nappies', 'Baby wipes', 'Baby food', 'Formula'] },
    { id: 'pets', t: 'Pets', c: '#e8590c', items: ['Dog food', 'Cat food', 'Cat litter', 'Pet treats'] },
    { id: 'other', t: 'Other', c: '#495057', items: [] }
  ];
  var catOf = function (id) { return CATS.filter(function (c) { return c.id === id; })[0] || CATS[CATS.length - 1]; };
  var LCOLS = ['#e8453c', '#2f9e44', '#3b7dd8', '#7950f2', '#e8590c', '#0c8599', '#c2255c', '#495057'];
  var KNOWN = {}; CATS.forEach(function (c) { c.items.forEach(function (n) { KNOWN[n.toLowerCase()] = c.id; }); });
  function guess(name) {
    var n = name.toLowerCase().trim(); if (KNOWN[n]) return KNOWN[n];
    var hit = Object.keys(KNOWN).filter(function (k) { return n.indexOf(k) >= 0 || k.indexOf(n) >= 0 && n.length >= 4; })[0]; if (hit) return KNOWN[hit];
    var R = [[/apple|pear|plum|melon|mango|lime|salad|kale|leek|celery|cabbage|cauliflower|beetroot|ginger|chilli|veg|fruit|berry|cherr|kiwi|pineapple|corn|bean sprout|parsnip|squash/, 'veg'], [/bread|loaf|bun|naan|muffin|cake|baguette|sourdough|brioche/, 'bread'], [/milk|egg|cheese|yog|cream|butter|kefir|custard/, 'dairy'], [/chicken|beef|pork|lamb|turkey|fish|cod|tuna steak|salmon|prawn|mince|burger|chorizo|meat/, 'meat'], [/frozen|ice/, 'frozen'], [/rice|pasta|noodle|tin|can|sauce|oil|vinegar|flour|sugar|lentil|cereal|oat|spice|salt|pepper|stock|mayo|ketchup|mustard/, 'cupboard'], [/juice|coffee|tea|water|cola|lemonade|wine|beer|gin|vodka|drink|squash/, 'drinks'], [/crisp|biscuit|chocolate|sweet|snack|nut|popcorn|bar/, 'snacks'], [/roll|bag|liquid|tablet|clean|bleach|spray|sponge|foil|film|bulb|batter|detergent|softener/, 'house'], [/tooth|shampoo|soap|gel|deodorant|razor|tissue|cream|plaster|lotion|pad|tampon/, 'care'], [/nappy|nappies|baby|wipe|formula/, 'baby'], [/dog|cat|pet|litter|fish food/, 'pets']];
    for (var i = 0; i < R.length; i++) if (R[i][0].test(n)) return R[i][1];
    return 'other';
  }
  var tidy = function (n) { n = String(n || '').replace(/\\s+/g, ' ').trim().slice(0, 40); return n.charAt(0).toUpperCase() + n.slice(1); };

  /* ---------- what is kept ---------- */
  var S;
  try { S = await UI.store.get(KEY); } catch (e) { S = null; }
  var fresh = !S;
  if (!S || typeof S !== 'object') S = {};
  if (!Array.isArray(S.lists) || !S.lists.length) S.lists = [{ id: uid(), name: 'Shopping', col: 0 }];
  S.items = S.items && typeof S.items === 'object' ? S.items : {}; S.recent = S.recent && typeof S.recent === 'object' ? S.recent : {}; S.mine = Array.isArray(S.mine) ? S.mine : [];
  S.view = S.view || 'tiles'; S.all = S.all !== false;
  if (!S.cur || !S.lists.some(function (l) { return l.id === S.cur; })) S.cur = S.lists[0].id;
  var save = function () { UI.store.set(KEY, S); };
  var host = window.host || null;
  var L = function () { return S.lists.filter(function (l) { return l.id === S.cur; })[0]; };
  var items = function () { return (S.items[S.cur] = S.items[S.cur] || []); };
  var recent = function () { return (S.recent[S.cur] = S.recent[S.cur] || []); };
  var inList = function (name) { var n = name.toLowerCase(); return items().filter(function (x) { return x.name.toLowerCase() === n; })[0]; };

  if (fresh && root.getAttribute('data-demo') === '1') {
    var add0 = function (n, a, note) { items().push({ id: uid(), name: n, cat: guess(n), amt: a || '', note: note || '', at: Date.now() }); };
    add0('Milk', '2', 'Semi-skimmed'); add0('Bananas', '6'); add0('Bread', '', 'Seeded'); add0('Eggs', '12'); add0('Chicken', '500g'); add0('Pasta'); add0('Tomatoes'); add0('Coffee'); add0('Toilet roll', '9'); add0('Yoghurt', '4');
    ['Apples', 'Cheese', 'Crisps', 'Orange juice', 'Butter', 'Spinach'].forEach(function (n, i) { recent().push({ name: n, cat: guess(n), at: Date.now() - (i + 1) * 864e5 }); });
    S.lists.push({ id: uid(), name: 'Party', col: 3 }); var pid = S.lists[1].id; S.items[pid] = [{ id: uid(), name: 'Crisps', cat: 'snacks', amt: '4', note: '', at: Date.now() }, { id: uid(), name: 'Fizzy drinks', cat: 'drinks', amt: '', note: '', at: Date.now() }];
    save();
  }

  /* ---------- bringing a list in ---------- */
  var FIELDS = [{ id: 'name', label: 'Item', type: 'text', need: true, hints: ['item', 'name', 'product', 'title', 'what'] }, { id: 'amount', label: 'How many', type: 'text', need: false, hints: ['amount', 'quantity', 'qty', 'how many', 'count'] }, { id: 'note', label: 'Note', type: 'text', need: false, hints: ['note', 'notes', 'details', 'comment'] }, { id: 'aisle', label: 'Aisle', type: 'text', need: false, hints: ['aisle', 'category', 'section', 'group'] }];
  function addRows(rows) {
    var n = 0;
    (rows || []).slice(0, 400).forEach(function (r) {
      if (!r || typeof r !== 'object') return; var name = tidy(r.name); if (!name || inList(name)) return;
      var a = String(r.aisle || '').toLowerCase(), cat = a ? (CATS.filter(function (c) { return c.t.toLowerCase().indexOf(a) >= 0 || a.indexOf(c.id) >= 0; })[0] || { id: guess(name) }).id : guess(name);
      items().push({ id: uid(), name: name, cat: cat, amt: String(r.amount == null ? '' : r.amount).slice(0, 30), note: String(r.note || '').slice(0, 80), at: Date.now() + n }); n++;
    });
    return n;
  }
  function bringIn() { var lists = host && Array.isArray(host.imported) ? host.imported : [], n = 0; lists.forEach(function (l) { n += addRows(l && l.rows); }); if (n) { save(); setTimeout(function () { UI.toast(n + (n === 1 ? ' item' : ' items') + ' brought in'); }, 600); } }
  if (fresh) bringIn();

  /* ---------- the list ---------- */
  function tileHtml(x, cls, extra) {
    var c = catOf(x.cat);
    return '<button class="sp-tile ' + (cls || '') + '" type="button" style="--c:' + c.c + '" ' + extra + '>' + (DRAW[c.id] || DRAW.other) + '<b>' + esc(x.name) + '</b>' + (x.amt || x.note ? '<small>' + esc([x.amt, x.note].filter(Boolean).join(' · ')) + '</small>' : '') + '</button>';
  }
  function order(a) { var ix = {}; CATS.forEach(function (c, i) { ix[c.id] = i; }); return a.slice().sort(function (p, q) { return (ix[p.cat] - ix[q.cat]) || (p.at - q.at); }); }
  function render() {
    var l = L(), it = items();
    $('#h-name').textContent = l.name;
    $('#h-sub').textContent = it.length ? it.length + (it.length === 1 ? ' thing to buy' : ' things to buy') + (S.lists.length > 1 ? ' · ' + S.lists.length + ' lists' : '') : (S.lists.length > 1 ? S.lists.length + ' lists' : 'Nothing to buy yet');
    renderSugs();
    var h = '';
    if (!it.length) h += '<div class="sp-sec" style="margin-top:18px"><div class="sp-empty"><svg viewBox="0 0 132 96" aria-hidden="true"><path d="M20 34h92l-10 46a8 8 0 0 1-8 6H38a8 8 0 0 1-8-6z" fill="color-mix(in srgb, var(--accent) 14%, var(--surface))" stroke="var(--accent)" stroke-width="3" stroke-linejoin="round"/><path d="M44 34l14-22M88 34L74 12" stroke="var(--ink2)" stroke-width="3" stroke-linecap="round"/><circle cx="52" cy="58" r="6" fill="#2f9e44"/><rect x="62" y="50" width="12" height="18" rx="3" fill="#3b7dd8"/><circle cx="84" cy="60" r="7" fill="#d9822b"/></svg><b>Your list is empty</b><p>Type what you need above, or tap things below to add them.</p></div></div>';
    else if (S.view === 'rows') {
      var by = {}; order(it).forEach(function (x) { (by[x.cat] = by[x.cat] || []).push(x); });
      h += '<div class="sp-sec" style="margin-top:18px">' + CATS.filter(function (c) { return by[c.id]; }).map(function (c) { return '<div class="sp-cat-h" style="margin-top:14px"><em style="background:' + c.c + '">' + DRAW[c.id] + '</em><b>' + c.t + '</b></div><div class="ui-list sp-rows">' + by[c.id].map(function (x) { return '<div class="ui-swipe" data-sw="' + x.id + '"><button class="ui-swipe-act" type="button">Delete</button><div class="ui-swipe-row" style="background:var(--surface)"><button class="sp-row" type="button" data-buy="' + x.id + '" style="--c:' + c.c + '"><span class="tick"></span><span class="m"><b>' + esc(x.name) + '</b>' + (x.amt || x.note ? '<small>' + esc([x.amt, x.note].filter(Boolean).join(' · ')) + '</small>' : '') + '</span></button></div></div>'; }).join('') + '</div>'; }).join('') + '</div>';
    } else h += '<div class="sp-sec" style="margin-top:18px"><div class="sp-grid" id="h-tobuy">' + order(it).map(function (x) { return tileHtml(x, '', 'data-buy="' + x.id + '"'); }).join('') + '</div><p style="padding:10px var(--side) 0;margin:0;color:var(--ink2);font:500 14px/19px var(--ui-font)">Tap a tile when it’s in your basket. Hold one to change it.</p></div>';
    var rc = recent().filter(function (r) { return !inList(r.name); }).slice(0, 9);
    if (rc.length) h += '<div class="sp-sec" data-f="recent"><div class="sp-sh"><h2>Bought recently</h2><span>Tap to add again</span></div><div class="sp-grid">' + rc.map(function (r) { return tileHtml(r, 'off', 'data-add="' + esc(r.name) + '" data-cat="' + r.cat + '"'); }).join('') + '</div></div>';
    if (S.all) {
      var mine = S.mine.filter(function (m) { return !KNOWN[m.name.toLowerCase()]; });
      CATS.forEach(function (c) {
        var names = c.items.concat(mine.filter(function (m) { return m.cat === c.id; }).map(function (m) { return m.name; }));
        if (!names.length) return;
        h += '<div class="sp-cat-h"><em style="background:' + c.c + '">' + DRAW[c.id] + '</em><b>' + c.t + '</b></div><div class="sp-grid">' + names.map(function (n) { var on = inList(n); return tileHtml({ name: n, cat: c.id }, on ? 'in' : 'off', on ? 'data-buy="' + on.id + '" aria-pressed="true"' : 'data-add="' + esc(n) + '" data-cat="' + c.id + '"'); }).join('') + '</div>';
      });
    }
    $('#h-body').innerHTML = h;
    bind();
  }
  function bind() {
    $$('#h-body [data-buy]').forEach(function (b) { press(b, function () { buy(b.getAttribute('data-buy'), b); }, function () { openItem(b.getAttribute('data-buy')); }); });
    $$('#h-body [data-add]').forEach(function (b) { press(b, function () { addItem(b.getAttribute('data-add'), b.getAttribute('data-cat')); }, null); });
    $$('#h-body [data-sw]').forEach(function (w) { UI.swipeRow(w, function () { remove(w.getAttribute('data-sw')); }); });
  }
  // a tap, or holding for half a second
  function press(el, tap, hold) {
    var t = null, held = false, x0 = 0, y0 = 0;
    el.addEventListener('pointerdown', function (e) { held = false; x0 = e.clientX; y0 = e.clientY; if (hold) t = setTimeout(function () { held = true; try { navigator.vibrate && navigator.vibrate(10); } catch (x) { } hold(); }, 480); });
    el.addEventListener('pointermove', function (e) { if (t && (Math.abs(e.clientX - x0) > 8 || Math.abs(e.clientY - y0) > 8)) { clearTimeout(t); t = null; } });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (ev) { el.addEventListener(ev, function () { clearTimeout(t); t = null; }); });
    el.addEventListener('click', function (e) { if (held) { e.preventDefault(); held = false; return; } tap(); });
    if (hold) el.addEventListener('contextmenu', function (e) { e.preventDefault(); clearTimeout(t); if (!held) { held = true; hold(); } });
  }
  function buy(id, el) {
    var it = items(), i = it.findIndex(function (x) { return x.id === id; }); if (i < 0) return; var x = it[i];
    var done = function () { it.splice(it.indexOf(x), 1); var r = recent(); var j = r.findIndex(function (y) { return y.name.toLowerCase() === x.name.toLowerCase(); }); if (j >= 0) r.splice(j, 1); r.unshift({ name: x.name, cat: x.cat, at: Date.now() }); if (r.length > 30) r.length = 30; save(); render(); UI.toast(it.length ? x.name + ' bought · ' + it.length + ' to go' : 'All done', { undo: function () { r.shift(); it.splice(Math.min(i, it.length), 0, x); save(); render(); } }); };
    if (el && el.classList.contains('sp-tile') && !matchMedia('(prefers-reduced-motion: reduce)').matches) { el.classList.add('go-out'); setTimeout(done, 170); } else done();
  }
  function addItem(name, cat) {
    name = tidy(name); if (!name) return;
    var had = inList(name); if (had) { UI.toast(name + ' is already on your list'); return; }
    var x = { id: uid(), name: name, cat: cat || guess(name), amt: '', note: '', at: Date.now() };
    items().push(x);
    if (!KNOWN[name.toLowerCase()] && !S.mine.some(function (m) { return m.name.toLowerCase() === name.toLowerCase(); })) S.mine.push({ name: name, cat: x.cat });
    save(); render(); UI.toast(name + ' added', { undo: function () { var it = items(); it.splice(it.indexOf(x), 1); save(); render(); } });
  }
  function remove(id) { var it = items(), i = it.findIndex(function (x) { return x.id === id; }); if (i < 0) return; var x = it.splice(i, 1)[0]; save(); render(); UI.toast(x.name + ' taken off', { undo: function () { it.splice(i, 0, x); save(); render(); } }); }

  /* ---------- typing an item ---------- */
  function sugsFor(q) {
    q = q.toLowerCase().trim(); if (!q) return [];
    var pool = []; CATS.forEach(function (c) { c.items.forEach(function (n) { pool.push({ name: n, cat: c.id }); }); }); S.mine.forEach(function (m) { if (!KNOWN[m.name.toLowerCase()]) pool.push(m); });
    var starts = pool.filter(function (p) { return p.name.toLowerCase().indexOf(q) === 0; }), has = pool.filter(function (p) { return p.name.toLowerCase().indexOf(q) > 0; });
    return starts.concat(has).filter(function (p) { return !inList(p.name); }).slice(0, 5);
  }
  function renderSugs() {
    var q = $('#h-in').value, list = sugsFor(q), exact = list.some(function (p) { return p.name.toLowerCase() === q.toLowerCase().trim(); });
    $('#h-go').hidden = !q.trim();
    $('#h-sugs').innerHTML = list.map(function (p) { return '<button type="button" data-s="' + esc(p.name) + '" data-c="' + p.cat + '"><em style="background:' + catOf(p.cat).c + '"></em>' + esc(p.name) + '</button>'; }).join('') + (q.trim() && !exact ? '<button type="button" data-s="' + esc(tidy(q)) + '" data-c=""><em style="background:' + catOf(guess(q)).c + '"></em>Add “' + esc(tidy(q)) + '”</button>' : '');
    $('#h-sugs').hidden = !q.trim();
    $$('#h-sugs [data-s]').forEach(function (b) { b.onclick = function () { addItem(b.getAttribute('data-s'), b.getAttribute('data-c') || null); $('#h-in').value = ''; renderSugs(); $('#h-in').focus(); }; });
  }
  $('#h-in').oninput = renderSugs;
  $('#h-form').onsubmit = function (e) { e.preventDefault(); var v = $('#h-in').value; if (!v.trim()) { UI.need('#h-in', 'Type what you need'); return; } var s0 = sugsFor(v)[0], use = s0 && s0.name.toLowerCase().indexOf(v.toLowerCase().trim()) === 0 && s0.name.length - v.trim().length <= 3 ? s0 : null; addItem(use ? use.name : v, use ? use.cat : null); $('#h-in').value = ''; renderSugs(); };

  /* ---------- one item ---------- */
  var IT = null, IF = null;
  var AMTS = ['1', '2', '3', '4', '6', '12'];
  function openItem(id) {
    var x = items().filter(function (y) { return y.id === id; })[0]; if (!x) return; IT = x; IF = { cat: x.cat, amt: x.amt };
    $('#i-t').textContent = x.name; $('#i-name').value = x.name; $('#i-amt').value = AMTS.indexOf(x.amt) >= 0 ? '' : x.amt; $('#i-note').value = x.note || '';
    paintItem(); UI.sheet('sh-item');
  }
  function paintItem() {
    $('#i-amts').innerHTML = AMTS.map(function (a) { return '<button type="button" data-a="' + a + '"' + (IF.amt === a ? ' class="on"' : '') + '>' + a + '</button>'; }).join('');
    $$('#i-amts [data-a]').forEach(function (b) { b.onclick = function () { var a = b.getAttribute('data-a'); IF.amt = IF.amt === a ? '' : a; $('#i-amt').value = ''; paintItem(); }; });
    $('#i-cats').innerHTML = CATS.map(function (c) { return '<button type="button" data-c="' + c.id + '"' + (IF.cat === c.id ? ' class="on"' : '') + '><em style="background:' + c.c + '"></em><span>' + c.t + '</span></button>'; }).join('');
    $$('#i-cats [data-c]').forEach(function (b) { b.onclick = function () { IF.cat = b.getAttribute('data-c'); paintItem(); }; });
  }
  $('#i-amt').oninput = function () { if (this.value.trim()) { IF.amt = this.value.trim(); $$('#i-amts [data-a]').forEach(function (b) { b.classList.remove('on'); }); } };
  $('#i-cancel').onclick = function () { UI.close('sh-item'); };
  $('#i-save').onclick = function () { var n = tidy($('#i-name').value); if (!n) { UI.need('#i-name', 'Type a name'); return; } IT.name = n; IT.amt = ($('#i-amt').value.trim() || IF.amt || '').slice(0, 30); IT.note = $('#i-note').value.trim().slice(0, 80); IT.cat = IF.cat; var m = S.mine.filter(function (y) { return y.name.toLowerCase() === n.toLowerCase(); })[0]; if (m) m.cat = IF.cat; save(); UI.close('sh-item'); render(); UI.toast('Saved'); };
  $('#i-del').onclick = function () { var id = IT.id; UI.close('sh-item'); remove(id); };

  /* ---------- lists ---------- */
  var LE = null;
  function renderLists() {
    $('#l-rows').innerHTML = S.lists.map(function (l) { var n = (S.items[l.id] || []).length; return '<button class="sp-lrow' + (l.id === S.cur ? ' on' : '') + '" type="button" data-l="' + l.id + '"><em style="background:' + LCOLS[l.col || 0] + '">' + icon('cart') + '</em><b>' + esc(l.name) + '</b><span>' + n + '</span></button>'; }).join('');
    $$('#l-rows [data-l]').forEach(function (b) { press(b, function () { var id = b.getAttribute('data-l'); if (S.cur === id) { LE = id; renderLists(); return; } S.cur = id; LE = null; save(); render(); renderLists(); UI.close('sh-lists'); }, function () { LE = b.getAttribute('data-l'); renderLists(); }); });
    var l = LE && S.lists.filter(function (x) { return x.id === LE; })[0];
    $('#l-edit').innerHTML = l ? '<span class="sp-lab">Change “' + esc(l.name) + '”</span><input class="ui-input" id="le-name" type="text" maxlength="30" value="' + esc(l.name) + '"><div class="sp-cols" style="margin-top:12px" id="le-cols">' + LCOLS.map(function (c, i) { return '<button type="button" data-i="' + i + '" aria-label="Colour ' + (i + 1) + '" style="background:' + c + '"' + ((l.col || 0) === i ? ' class="on"' : '') + '></button>'; }).join('') + '</div><div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:14px"><button class="ui-btn gray block" type="button" id="le-del" style="color:var(--bad)"' + (S.lists.length < 2 ? ' hidden' : '') + '>Delete list</button><button class="ui-btn block" type="button" id="le-save">Save</button></div>' : '<p style="margin:14px 0 0;color:var(--ink2);font:500 14px/19px var(--ui-font)">Tap the list you’re on, or hold any list, to rename it or change its colour.</p>';
    if (l) {
      $$('#le-cols [data-i]').forEach(function (b) { b.onclick = function () { l.col = +b.getAttribute('data-i'); save(); renderLists(); render(); }; });
      $('#le-save').onclick = function () { var v = $('#le-name').value.trim(); if (!v) { UI.need('#le-name', 'Type a name'); return; } l.name = v.slice(0, 30); LE = null; save(); renderLists(); render(); UI.toast('Saved'); };
      $('#le-del').onclick = function () { var i = S.lists.indexOf(l), its = S.items[l.id], rc = S.recent[l.id]; S.lists.splice(i, 1); delete S.items[l.id]; delete S.recent[l.id]; if (S.cur === l.id) S.cur = S.lists[0].id; LE = null; save(); renderLists(); render(); UI.toast(l.name + ' deleted', { undo: function () { S.lists.splice(i, 0, l); S.items[l.id] = its; S.recent[l.id] = rc; save(); renderLists(); render(); } }); };
    }
  }
  $('#h-list').onclick = function () { LE = null; renderLists(); UI.sheet('sh-lists'); };
  $('#l-done').onclick = function () { UI.close('sh-lists'); };
  $('#l-add').onclick = function () { var v = $('#l-new').value.trim(); if (!v) { UI.need('#l-new', 'Name the list'); return; } var l = { id: uid(), name: v.slice(0, 30), col: S.lists.length % LCOLS.length }; S.lists.push(l); S.cur = l.id; $('#l-new').value = ''; save(); render(); renderLists(); UI.close('sh-lists'); UI.toast(l.name + ' made'); };

  /* ---------- settings ---------- */
  function renderSet() {
    $$('#st-view [data-v]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-v') === S.view); b.onclick = function () { S.view = b.getAttribute('data-v'); save(); renderSet(); render(); }; });
    UI.sw($('#st-all'), S.all);
    $('#st-lists-sub').textContent = S.lists.map(function (l) { return l.name; }).join(', ');
    $('#st-import').hidden = !(host && typeof host.importRows === 'function');
  }
  $('#st-all').onclick = function () { S.all = !S.all; save(); renderSet(); render(); };
  $('#st-lists').onclick = function () { LE = null; renderLists(); UI.sheet('sh-lists'); };
  $('#st-import').onclick = async function () { var r = null; try { r = await host.importRows({ what: 'your shopping list', from: 'From another list app or a spreadsheet: one item on each row. Choose the file here, or paste the rows.', fields: FIELDS }); } catch (e) { r = null; } if (!r || !Array.isArray(r.rows)) return; var n = addRows(r.rows); save(); render(); UI.toast(n ? n + (n === 1 ? ' item' : ' items') + ' brought in' : 'Nothing new to bring in'); };
  $('#st-copy').onclick = function () { var it = order(items()), by = {}; it.forEach(function (x) { (by[x.cat] = by[x.cat] || []).push(x); }); var lines = [L().name]; CATS.forEach(function (c) { if (!by[c.id]) return; lines.push('', c.t); by[c.id].forEach(function (x) { lines.push('- ' + x.name + (x.amt ? ' (' + x.amt + ')' : '') + (x.note ? ', ' + x.note : '')); }); }); try { navigator.clipboard.writeText(it.length ? lines.join('\\n') : L().name + ': nothing to buy').then(function () { UI.toast('Copied, ready to paste'); }, function () { UI.toast('Couldn’t copy here'); }); } catch (e) { UI.toast('Couldn’t copy here'); } };
  $('#st-recent').onclick = function () { var was = recent().slice(); if (!was.length) { UI.toast('Nothing bought recently'); return; } S.recent[S.cur] = []; save(); render(); UI.toast('Cleared', { undo: function () { S.recent[S.cur] = was; save(); render(); } }); };
  $('#st-wipe').onclick = function () { var was = JSON.stringify(S); var l = { id: uid(), name: 'Shopping', col: 0 }; S.lists = [l]; S.cur = l.id; S.items = {}; S.recent = {}; S.mine = []; save(); render(); renderSet(); UI.toast('Everything deleted', { undo: function () { var o = JSON.parse(was); Object.keys(o).forEach(function (k) { S[k] = o[k]; }); save(); render(); renderSet(); } }); };

  /* ---------- moving around ---------- */
  $('#h-chev').innerHTML = icon('down'); $('#h-sic').innerHTML = icon('add').replace('<svg', '<svg style="position:absolute;left:14px;top:14px;width:20px;height:20px;color:var(--ink3)"'); $('#h-go').innerHTML = icon('add'); $('#l-add').innerHTML = icon('add');
  $$('[data-settings]').forEach(function (b) { b.innerHTML = icon('settings'); b.onclick = function () { renderSet(); UI.push('set'); }; });
  $$('[data-back]').forEach(function (b) { b.insertAdjacentHTML('afterbegin', icon('back') + '<span>Back</span>'); b.onclick = function () { UI.pop(); render(); }; });
  try { render(); } catch (e) { console.error(e); }
  UI.show('home');
})();
<\/script>
</body>
</html>
`;export{e as default};