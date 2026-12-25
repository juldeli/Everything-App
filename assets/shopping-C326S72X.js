var e=`<!doctype html>
<!-- NAME: Shopping
IDEA: Your shopping list as tiles by aisle: type or paste what you need, tap things off as they go in the basket, and finish the shop, with your usuals, lists for each shop, prices and your loyalty cards.
SHORT: Tap it on, tap it off
PALETTE: #f5f6f2, #e8453c, #ffffff, #1d2420, #2f9e6e
MODEL: Bring!, AnyList, Listonic, Shopping UK, Our Groceries -->
<html lang="en" data-seed="#e8453c" data-mood="light" data-corners="round" data-density="regular" data-setlook="cards" data-pin="bg:#ffffff;fill:#f1f0ef;line:#e9e8e6;accent:#218358;accent-ink:#ffffff;accent-soft:#e6f6eb" data-kit="1" data-next="1">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#ffffff">
<title>Shopping</title>
<script type="application/json" id="ui-features">
[
{
"id": "recent",
"label": "Your usuals",
"say": "What you buy most, what's running low, and favourites",
"icon": "repeat",
"hide": "[data-f~=recent]"
},
{
"id": "lists",
"label": "A list for each shop",
"say": "Lists with their own colour, picture and aisle order",
"icon": "layers",
"hide": "[data-f~=lists]"
},
{
"id": "prices",
"label": "Prices and a running total",
"say": "What it'll cost, a budget for the shop and what you spend",
"icon": "coin",
"hide": "[data-f~=prices]"
},
{
"id": "templates",
"label": "Ready-made lists",
"say": "Weekly basics, Christmas dinner, a barbecue and your own",
"icon": "list",
"hide": "[data-f~=templates]"
},
{
"id": "photos",
"label": "Photos of items",
"say": "A photo on anything, so you get the right one",
"icon": "camera",
"hide": "[data-f~=photos]"
},
{
"id": "cards",
"label": "Loyalty cards",
"say": "Your cards' barcodes, ready at the till",
"icon": "wallet",
"hide": "[data-f~=cards]"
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
.sp-list .dot { width: 12px; height: 12px; border-radius: 50%; flex: none; margin-right: 2px; }
.sp-sub { padding: 3px var(--side) 0; font: 500 15px/20px var(--ui-font); color: var(--ink2); }
.sp-prog { margin: 10px var(--side) 0; }
.sp-prog .ui-progress { height: 6px; }

/* adding */
.sp-add { margin: 14px var(--side) 0; position: relative; }
.sp-add input { width: 100%; height: 50px; border-radius: 16px; border: 0; background: var(--surface); box-shadow: 0 1px 2px rgba(0, 0, 0, .05), 0 6px 18px rgba(0, 0, 0, .05); padding: 0 54px 0 44px; font: 500 17px/1 var(--ui-font); color: var(--ink); outline: none; }
.sp-add input::placeholder { color: var(--ink3); }
.sp-add .lead { position: absolute; left: 14px; top: 15px; width: 20px; height: 20px; color: var(--ink3); pointer-events: none; }
.sp-add .go { position: absolute; right: 7px; top: 7px; width: 36px; height: 36px; border-radius: 12px; display: grid; place-items: center; background: var(--accent); color: var(--accent-ink); }
.sp-add .go.soft { background: var(--fill); color: var(--ink2); }
.sp-add .go svg { width: 20px; height: 20px; }
.sp-sugs { display: flex; flex-wrap: wrap; gap: 8px; padding: 10px var(--side) 0; }
.sp-sugs button { display: inline-flex; align-items: center; gap: 7px; max-width: 100%; padding: 8px 12px; border-radius: 16px; background: var(--surface); font: 600 15px/18px var(--ui-font); color: var(--ink); box-shadow: 0 1px 2px rgba(0, 0, 0, .05); text-align: left; }
.sp-sugs button > span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; min-width: 0; }
.sp-sugs button em { width: 10px; height: 10px; border-radius: 3px; flex: none; }
.sp-sugs button i { font-style: normal; color: var(--ink3); font-weight: 500; }
.sp-sugs button.many { background: var(--ink); color: var(--bg); }
.sp-sugs button.have { background: var(--fill); color: var(--ink2); }
.sp-tools { margin: 12px 0 0; padding: 0 var(--side); }
.sp-tools .ui-chip { background: var(--surface); box-shadow: 0 1px 2px rgba(0, 0, 0, .05); font-weight: 600; }
.sp-tools .ui-chip svg { width: 17px; height: 17px; color: var(--accent); }
.sp-goes { margin: 12px var(--side) 0; padding: 12px 12px 12px 14px; border-radius: 18px; background: color-mix(in srgb, var(--accent) 9%, var(--surface)); }
.sp-goes-h { display: flex; align-items: center; justify-content: space-between; gap: 8px; font: 600 14px/18px var(--ui-font); color: var(--ink2); }
.sp-goes-h b { color: var(--ink); }
.sp-goes-h button { width: 28px; height: 28px; border-radius: 50%; display: grid; place-items: center; color: var(--ink2); flex: none; }
.sp-goes-h button svg { width: 16px; height: 16px; }
.sp-goes .ui-chips { margin-top: 8px; }
.sp-goes .ui-chip { background: var(--surface); font-weight: 600; }
.sp-goes .ui-chip em { width: 9px; height: 9px; border-radius: 3px; }

/* money */
.sp-money { margin: 14px var(--side) 0; padding: 14px 0 12px; border-radius: 20px; background: var(--surface); box-shadow: 0 1px 2px rgba(0, 0, 0, .05); }
.sp-money .ui-figures { padding: 0 16px; }
.sp-money .ui-figure b { font-size: 21px; line-height: 26px; }
.sp-budget { padding: 12px 16px 0; }
.sp-budget .ui-progress { height: 8px; border-radius: 4px; }
.sp-budget .ui-progress > i { border-radius: 4px; }
.sp-budget p { margin: 7px 0 0; font: 500 14px/18px var(--ui-font); color: var(--ink2); }
.sp-budget.over .ui-progress > i { background: var(--bad); }
.sp-budget.over p b { color: var(--bad); }

/* sections */
.sp-sec { margin-top: 24px; }
.sp-sh { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; padding: 0 var(--side); margin-bottom: 10px; }
.sp-sh h2 { margin: 0; font: 800 20px/26px var(--ui-display); letter-spacing: -0.015em; }
.sp-sh span { font: 500 15px/20px var(--ui-font); color: var(--ink2); }
.sp-sh button { font: 600 15px/20px var(--ui-font); color: var(--accent); white-space: nowrap; }
.sp-cat-h { display: flex; align-items: center; gap: 8px; padding: 0 var(--side); margin: 20px 0 10px; }
.sp-cat-h em { width: 26px; height: 26px; border-radius: 8px; display: grid; place-items: center; color: #fff; flex: none; }
.sp-cat-h em svg { width: 16px; height: 16px; }
.sp-cat-h b { font: 800 18px/24px var(--ui-display); letter-spacing: -0.01em; }
.sp-cat-h span { margin-left: auto; font: 500 14px/18px var(--ui-font); color: var(--ink3); }
.sp-cat-h.sm { margin: 16px 0 8px; gap: 12px; } /* small headings keep their words on the big ones' line (21 Dec) */
.sp-cat-h.sm em { width: 22px; height: 22px; border-radius: 7px; }
.sp-cat-h.sm em svg { width: 14px; height: 14px; }
.sp-cat-h.sm b { font: 700 15px/20px var(--ui-font); color: var(--ink2); letter-spacing: 0; }

/* tiles */
.sp-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; padding: 0 var(--side); }
@media (min-width: 560px) { .sp-grid { grid-template-columns: repeat(5, minmax(0, 1fr)); } }
.sp-tile { --c: #2f9e6e; position: relative; aspect-ratio: 1 / .92; border-radius: 18px; padding: 10px 8px 8px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 5px; text-align: center; background: var(--c); color: #fff; overflow: hidden; touch-action: manipulation; user-select: none; -webkit-user-select: none; transition: transform 160ms var(--ease), opacity 200ms var(--ease); }
.sp-tile:active { transform: scale(.94); }
.sp-tile > svg { width: 34%; height: auto; max-width: 40px; flex: none; }
.sp-tile .ph { width: 44px; height: 44px; border-radius: 50%; object-fit: cover; flex: none; box-shadow: 0 0 0 2px rgba(255, 255, 255, .85); }
.sp-tile b { max-width: 100%; font: 700 14px/17px var(--ui-font); overflow-wrap: anywhere; text-wrap: balance; }
.sp-tile small { display: block; max-width: 100%; font: 600 12px/15px var(--ui-font); opacity: .92; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.sp-tile .pr { position: absolute; left: 7px; top: 7px; padding: 2px 6px; border-radius: 8px; background: rgba(0, 0, 0, .18); font: 700 11px/14px var(--ui-font); font-variant-numeric: tabular-nums; }
.sp-tile.off { background: var(--surface); color: var(--ink); box-shadow: 0 1px 2px rgba(0, 0, 0, .05); }
.sp-tile.off > svg { color: var(--c); }
.sp-tile.off small { color: var(--ink2); opacity: 1; }
.sp-tile.in { background: color-mix(in srgb, var(--c) 16%, var(--surface)); color: var(--ink); box-shadow: inset 0 0 0 2px var(--c); }
.sp-tile.in > svg { color: var(--c); }
.sp-tile.in::after { content: ''; position: absolute; top: 7px; right: 7px; width: 10px; height: 10px; border-radius: 50%; background: var(--c); }
.sp-tile.due::before { content: ''; position: absolute; top: 8px; right: 8px; width: 9px; height: 9px; border-radius: 50%; background: var(--accent); box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent) 22%, transparent); }
.sp-tile.bk { background: var(--fill); color: var(--ink2); aspect-ratio: auto; min-height: 86px; }
.sp-tile.bk > svg { color: var(--c); opacity: .55; width: 26px; }
.sp-tile.bk .ph { width: 34px; height: 34px; opacity: .7; box-shadow: none; }
.sp-tile.bk b { text-decoration: line-through; text-decoration-thickness: 1.5px; font-weight: 600; }
.sp-tile.bk .tk { position: absolute; top: 7px; right: 7px; width: 20px; height: 20px; border-radius: 50%; background: var(--c); color: #fff; display: grid; place-items: center; }
.sp-tile.bk .tk svg { width: 13px; height: 13px; stroke-width: 3; }
.sp-tile.go-out { transform: scale(.6); opacity: 0; }
.sp-tile.more { background: transparent; box-shadow: inset 0 0 0 1.5px var(--line); color: var(--ink2); }
.sp-tile.more b { font: 800 22px/26px var(--ui-display); color: var(--ink); }
.sp-tile.more small { color: var(--ink2); opacity: 1; }
.sp-hint { padding: 10px var(--side) 0; margin: 0; color: var(--ink2); font: 500 14px/19px var(--ui-font); }

/* rows */
.sp-rows { margin: 0 var(--side); }
.sp-row { display: flex; align-items: center; gap: 12px; width: 100%; padding: 11px 14px; text-align: left; color: var(--ink); min-height: 54px; }
.sp-row .tick { width: 26px; height: 26px; border-radius: 50%; flex: none; box-shadow: inset 0 0 0 2px var(--c); display: grid; place-items: center; color: #fff; }
.sp-row .tick svg { width: 15px; height: 15px; stroke-width: 3; }
.sp-row.done .tick { background: var(--c); box-shadow: none; }
.sp-row.done .m b { text-decoration: line-through; color: var(--ink2); }
.sp-row .ph { width: 34px; height: 34px; border-radius: 10px; object-fit: cover; flex: none; }
.sp-row .m { flex: 1; min-width: 0; }
.sp-row .m b { display: block; font: 600 17px/22px var(--ui-font); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.sp-row .m small { display: block; font: 500 14px/18px var(--ui-font); color: var(--ink2); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.sp-row .v { font: 600 15px/20px var(--ui-font); color: var(--ink2); font-variant-numeric: tabular-nums; flex: none; }

/* the basket */
.sp-bkh { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 0 var(--side); margin-bottom: 10px; }
.sp-bkh h2 { margin: 0; font: 800 20px/26px var(--ui-display); letter-spacing: -0.015em; }
.sp-bkh h2 span { color: var(--ink3); font-weight: 700; }
.sp-bkh .acts { display: flex; gap: 8px; flex: none; }
.sp-bkh .ui-btn { height: 36px; padding: 0 14px; font-size: 15px; }
.sp-done { margin: 18px var(--side) 0; padding: 20px 18px 18px; border-radius: 22px; background: var(--surface); text-align: center; box-shadow: 0 1px 2px rgba(0, 0, 0, .05); }
.sp-done svg { width: 150px; height: 100px; display: block; margin: 0 auto 4px; }
.sp-done b { display: block; font: 800 21px/26px var(--ui-display); }
.sp-done p { margin: 4px 0 14px; font: 500 15px/20px var(--ui-font); color: var(--ink2); }
.sp-empty { margin: 18px var(--side) 0; padding: 18px 18px 18px; border-radius: 22px; background: var(--surface); text-align: center; box-shadow: 0 1px 2px rgba(0, 0, 0, .05); }
.sp-empty svg { width: 176px; height: 118px; display: block; margin: 0 auto 6px; }
.sp-empty b { display: block; font: 800 21px/26px var(--ui-display); }
.sp-empty p { margin: 4px 0 0; font: 500 15px/20px var(--ui-font); color: var(--ink2); }
.sp-empty .acts { display: grid; gap: 8px; margin-top: 16px; }

/* sheets: one item */
.sp-lab { display: block; margin: 20px 0 8px; font: 600 14px/18px var(--ui-font); color: var(--ink2); }
.sp-lab:first-child { margin-top: 4px; }
.sp-phrow { display: flex; align-items: center; gap: 14px; }
.sp-phrow img { width: 72px; height: 72px; border-radius: 18px; object-fit: cover; flex: none; }
.sp-phrow .ph0 { width: 72px; height: 72px; border-radius: 18px; flex: none; display: grid; place-items: center; color: #fff; }
.sp-phrow .ph0 svg { width: 34px; height: 34px; }
.sp-phrow .t { flex: 1; min-width: 0; }
.sp-phrow .t p { margin: 0 0 8px; font: 500 14px/18px var(--ui-font); color: var(--ink2); }
.sp-phrow .t .acts { display: flex; gap: 8px; flex-wrap: wrap; }
.sp-qty { display: flex; align-items: center; gap: 12px; }
.sp-qty .ui-stepper button { width: 48px; height: 40px; }
.sp-qty .ui-stepper span { min-width: 44px; font: 700 18px/22px var(--ui-font); }
.sp-qty small { font: 500 15px/20px var(--ui-font); color: var(--ink2); }
.sp-units { margin-top: 10px; }
.sp-units .ui-chip, .sp-specs .ui-chip { height: 34px; }
.sp-specs .ui-chip.on { background: var(--ink); color: var(--bg); }
.sp-price { display: flex; align-items: center; gap: 10px; }
.sp-price .cur { font: 700 22px/1 var(--ui-display); color: var(--ink2); }
.sp-price input { flex: 1; min-width: 0; }
.sp-price small { font: 500 15px/20px var(--ui-font); color: var(--ink2); white-space: nowrap; }
.sp-was { margin: 8px 0 0; font: 500 14px/18px var(--ui-font); color: var(--ink2); }
.sp-was b { color: var(--ink); }
.sp-cats .ui-chip em { width: 10px; height: 10px; border-radius: 3px; flex: none; }
.sp-cats .ui-chip.on { background: var(--ink); color: var(--bg); }
.sp-inlist { margin-left: 0; margin-right: 0; }
.sp-pe { margin-top: 10px; }
.sp-move { margin-top: 2px; }
.sp-move .ui-chip em { width: 10px; height: 10px; border-radius: 50%; }
.sp-btns { display: grid; gap: 10px; margin-top: 24px; }

/* sheets: lists */
.sp-lcards { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
.sp-lcard { --c: #e8453c; position: relative; user-select: none; -webkit-user-select: none; display: flex; flex-direction: column; align-items: flex-start; gap: 6px; padding: 14px 14px 13px; border-radius: 20px; background: color-mix(in srgb, var(--c) 12%, var(--surface)); color: var(--ink); text-align: left; min-width: 0; min-height: 132px; box-shadow: 0 1px 2px rgba(0, 0, 0, .05); }
.sp-lcard.on { box-shadow: inset 0 0 0 2.5px var(--c); }
.sp-lcard em { width: 40px; height: 40px; border-radius: 13px; display: grid; place-items: center; color: #fff; background: var(--c); }
.sp-lcard em svg { width: 22px; height: 22px; }
.sp-lcard b { display: block; max-width: 100%; margin-top: 4px; font: 700 17px/21px var(--ui-font); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.sp-lcard small { font: 500 13px/17px var(--ui-font); color: var(--ink2); }
.sp-lcard .ui-progress { width: 100%; height: 5px; margin-top: auto; background: color-mix(in srgb, var(--c) 18%, var(--surface)); }
.sp-lcard .ui-progress > i { background: var(--c); }
.sp-lcard .ed { position: absolute; right: 8px; top: 8px; width: 32px; height: 32px; border-radius: 50%; display: grid; place-items: center; color: var(--ink2); }
.sp-lcard .ed svg { width: 18px; height: 18px; }
.sp-lnew { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; border-radius: 20px; min-height: 132px; box-shadow: inset 0 0 0 1.5px var(--line); color: var(--ink2); font: 600 15px/20px var(--ui-font); }
.sp-lnew svg { width: 26px; height: 26px; color: var(--accent); }
.sp-cols { display: flex; flex-wrap: wrap; gap: 10px; }
.sp-cols button { width: 36px; height: 36px; border-radius: 50%; }
.sp-cols button.on { box-shadow: 0 0 0 3px var(--surface), 0 0 0 5px var(--ink); }
.sp-pics { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; }
.sp-pics button { height: 52px; border-radius: 14px; display: grid; place-items: center; background: var(--fill); color: var(--ink2); }
.sp-pics button svg { width: 24px; height: 24px; }
.sp-pics button.on { background: var(--pc, var(--accent)); color: #fff; }
.sp-order { border-radius: 16px; background: var(--fill); overflow: hidden; }
.sp-order > div { display: flex; align-items: center; gap: 10px; padding: 7px 8px 7px 12px; min-height: 48px; transition: transform 200ms var(--ease); }
.sp-order > div + div { box-shadow: 0 -.5px 0 var(--line); }
.sp-order em { width: 26px; height: 26px; border-radius: 8px; display: grid; place-items: center; color: #fff; flex: none; }
.sp-order em svg { width: 15px; height: 15px; }
.sp-order b { flex: 1; min-width: 0; font: 600 16px/20px var(--ui-font); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.sp-order i { font: 600 13px/16px var(--ui-font); font-style: normal; color: var(--ink3); width: 18px; text-align: right; flex: none; }
.sp-order button { width: 36px; height: 34px; border-radius: 10px; display: grid; place-items: center; color: var(--ink2); background: var(--surface); flex: none; }
.sp-order button svg { width: 18px; height: 18px; }
.sp-order button[disabled] { opacity: .3; }
.sp-order .up svg { transform: rotate(180deg); }

/* sheets: several at once */
.sp-paste textarea { width: 100%; min-height: 150px; resize: vertical; padding: 12px 14px; border-radius: 14px; border: 0; background: var(--fill); color: var(--ink); font: 400 16px/22px var(--ui-font); outline: none; }
.sp-prev { margin-top: 6px; }
.sp-prev button { display: flex; align-items: center; gap: 12px; width: 100%; padding: 10px 4px; text-align: left; color: var(--ink); border-bottom: .5px solid var(--line); }
.sp-prev button:last-child { border-bottom: 0; }
.sp-prev .tick { width: 24px; height: 24px; border-radius: 50%; flex: none; box-shadow: inset 0 0 0 2px var(--line); display: grid; place-items: center; color: #fff; }
.sp-prev .tick svg { width: 14px; height: 14px; stroke-width: 3; }
.sp-prev button.on .tick { background: var(--c); box-shadow: none; }
.sp-prev .m { flex: 1; min-width: 0; }
.sp-prev .m b { display: block; font: 600 16px/21px var(--ui-font); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.sp-prev .m small { display: block; font: 500 13px/17px var(--ui-font); color: var(--ink2); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.sp-prev button:not(.on) .m b { color: var(--ink2); }
.sp-prev em { width: 10px; height: 10px; border-radius: 3px; flex: none; }

/* sheets: ready-made lists */
.sp-tpls { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
.sp-tpl { --c: #2f9e44; display: flex; flex-direction: column; align-items: flex-start; gap: 4px; padding: 14px; border-radius: 20px; background: color-mix(in srgb, var(--c) 11%, var(--surface)); text-align: left; color: var(--ink); min-width: 0; min-height: 118px; }
.sp-tpl em { width: 38px; height: 38px; border-radius: 12px; display: grid; place-items: center; color: #fff; background: var(--c); margin-bottom: 6px; }
.sp-tpl em svg { width: 21px; height: 21px; }
.sp-tpl b { max-width: 100%; font: 700 16px/20px var(--ui-font); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.sp-tpl small { font: 500 13px/17px var(--ui-font); color: var(--ink2); }
.sp-tplh { display: flex; align-items: center; gap: 12px; margin: 4px 0 14px; }
.sp-tplh em { width: 48px; height: 48px; border-radius: 15px; display: grid; place-items: center; color: #fff; flex: none; }
.sp-tplh em svg { width: 26px; height: 26px; }
.sp-tplh b { display: block; font: 800 22px/27px var(--ui-display); }
.sp-tplh small { display: block; font: 500 14px/18px var(--ui-font); color: var(--ink2); }
.sp-pick .ui-chip { background: var(--fill); color: var(--ink3); text-decoration: line-through; }
.sp-pick .ui-chip em { width: 9px; height: 9px; border-radius: 3px; opacity: .45; }
.sp-pick .ui-chip.on { background: var(--surface); color: var(--ink); text-decoration: none; box-shadow: inset 0 0 0 1.5px var(--line); }
.sp-pick .ui-chip.on em { opacity: 1; }
.sp-pick .ui-chip.have { background: var(--fill); color: var(--ink3); text-decoration: none; }

/* finishing a shop */
.sp-fin { display: flex; align-items: center; gap: 14px; padding: 4px 0 2px; }
.sp-fin svg { width: 64px; height: 64px; flex: none; }
.sp-fin b { display: block; font: 800 22px/27px var(--ui-display); }
.sp-fin small { display: block; font: 500 15px/20px var(--ui-font); color: var(--ink2); }
.sp-big { display: flex; align-items: baseline; gap: 4px; padding: 6px 14px; border-radius: 16px; background: var(--fill); }
.sp-big span { font: 700 26px/1 var(--ui-display); color: var(--ink2); }
.sp-big input { flex: 1; min-width: 0; height: 52px; border: 0; outline: 0; background: transparent; font: 800 32px/1 var(--ui-display); letter-spacing: -0.02em; color: var(--ink); font-variant-numeric: tabular-nums; }
.sp-note { margin: 8px 0 0; font: 500 14px/19px var(--ui-font); color: var(--ink2); }
.sp-note button { color: var(--accent); font: inherit; font-weight: 600; }

/* your shops */
.sp-ov { padding: 4px 0 0; }
.sp-ov .ui-figures { margin-top: 4px; }
.sp-chart { margin: 14px var(--side) 0; }
.sp-hdr { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; padding: 0 var(--side); margin: 28px 0 10px; }
.sp-hdr h2 { margin: 0; font: 800 20px/26px var(--ui-display); letter-spacing: -0.015em; }
.sp-hdr span { font: 500 14px/18px var(--ui-font); color: var(--ink2); }
.sp-shoprow .bar { height: 6px; border-radius: 3px; background: var(--fill); margin-top: 6px; overflow: hidden; }
.sp-shoprow .bar i { display: block; height: 100%; border-radius: 3px; background: var(--accent); }
.sp-up { color: var(--bad); }
.sp-down { color: var(--good); }
.sp-pic0 { width: 32px; height: 32px; border-radius: 10px; display: grid; place-items: center; color: #fff; flex: none; }
.sp-pic0 svg { width: 18px; height: 18px; }
.sp-explain { margin: 18px var(--side) 0; font: 500 14px/19px var(--ui-font); color: var(--ink2); }
.sp-blank { margin: 18px var(--side) 0; padding: 22px 18px; border-radius: 22px; background: var(--surface); text-align: center; box-shadow: 0 1px 2px rgba(0, 0, 0, .05); }
.sp-blank svg { width: 150px; height: 104px; display: block; margin: 0 auto 8px; }
.sp-blank b { display: block; font: 800 20px/25px var(--ui-display); }
.sp-blank p { margin: 4px 0 0; font: 500 15px/20px var(--ui-font); color: var(--ink2); }
.sp-blank .ui-btn { margin-top: 14px; }
.sp-hs { padding: 0 var(--side); margin: 12px 0 0; }

/* loyalty cards */
.sp-wallet { display: grid; gap: 12px; padding: 0 var(--side); margin-top: 8px; }
.sp-lcd { --c: #3b7dd8; position: relative; display: flex; flex-direction: column; justify-content: space-between; width: 100%; aspect-ratio: 1.586; max-height: 230px; padding: 18px 20px; border-radius: 20px; background: var(--c); color: #fff; text-align: left; overflow: hidden; box-shadow: 0 6px 16px rgba(0, 0, 0, .14); }
.sp-lcd::before { content: ''; position: absolute; right: -40px; top: -60px; width: 210px; height: 210px; border-radius: 50%; background: rgba(255, 255, 255, .12); }
.sp-lcd::after { content: ''; position: absolute; right: 30px; bottom: -90px; width: 160px; height: 160px; border-radius: 50%; background: rgba(255, 255, 255, .08); }
.sp-lcd .top { position: relative; display: flex; flex-direction: column; gap: 3px; min-width: 0; }
.sp-lcd b { font: 800 24px/28px var(--ui-display); letter-spacing: -0.02em; max-width: 86%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.sp-lcd small { font: 600 14px/18px var(--ui-font); opacity: .85; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.sp-lcd .num { position: relative; font: 600 18px/22px var(--ui-font); letter-spacing: .1em; font-variant-numeric: tabular-nums; opacity: .92; }
.sp-lcd.dark { color: #1d2420; }
.sp-show { margin: 0 auto; padding: 22px 18px 18px; border-radius: 22px; background: #fff; color: #111; text-align: center; box-shadow: 0 1px 3px rgba(0, 0, 0, .12); max-width: 420px; }
.sp-show svg { width: 100%; height: 120px; display: block; }
.sp-show b { display: block; margin-top: 12px; font: 700 20px/24px ui-monospace, Menlo, monospace; letter-spacing: .08em; overflow-wrap: anywhere; }
.sp-show small { display: block; margin-top: 4px; font: 500 13px/17px var(--ui-font); color: #555; }
.sp-showh { display: flex; align-items: center; gap: 12px; margin: 2px 0 16px; }
.sp-showh em { width: 44px; height: 44px; border-radius: 14px; flex: none; display: grid; place-items: center; color: #fff; }
.sp-showh em svg { width: 24px; height: 24px; }
.sp-showh b { display: block; font: 800 22px/27px var(--ui-display); }
.sp-showh small { display: block; font: 500 14px/18px var(--ui-font); color: var(--ink2); }

/* your usuals */
.sp-hrow .ui-row-sub { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.sp-hrow .act { display: flex; gap: 6px; align-items: center; flex: none; }
.sp-hrow .act button { width: 36px; height: 36px; border-radius: 50%; display: grid; place-items: center; color: var(--ink3); }
.sp-hrow .act button svg { width: 20px; height: 20px; }
.sp-hrow .act button.fav { color: #f0a020; }
.sp-hrow .act button.add { background: var(--accent); color: var(--accent-ink); }
.sp-hrow .act button.has { background: var(--fill); color: var(--good); }
.sp-hrow .ui-row-icon { width: 34px; height: 34px; border-radius: 10px; display: grid; place-items: center; color: #fff; }
.sp-hrow .ui-row-icon svg { width: 18px; height: 18px; }
.sp-search { margin: 6px var(--side) 0; }
.sp-seg { padding: 0 var(--side); margin-top: 12px; }

/* the first screen after a published one (kit/next) */
#home { background: var(--bg); }
#home .sp-in { max-width: none; }
.nx-hd { position: relative; padding: calc(var(--safe-top) + 9px) 60px 9px; text-align: center; background: #f9f9f8; }
.nx-hd .sp-list { display: inline-flex; max-width: 100%; align-items: center; justify-content: center; gap: 6px; min-height: 24px; }
.nx-hd .sp-list b { font: 600 18px/24px var(--ui-font); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.nx-hd .sp-list svg.ui-i { width: 18px; height: 18px; color: var(--ink2); }
.nx-hd .sp-sub { margin: 0; padding: 0; font: 400 15px/20px var(--ui-font); color: var(--ink2); }
.nx-ib { flex: none; width: 44px; height: 44px; display: grid; place-items: center; color: var(--accent); }
.nx-ib svg.ui-i { width: 25px; height: 25px; }
.nx-hd .nx-ib { position: absolute; right: 10px; top: calc(var(--safe-top) + 8px); }
.nx-tl { display: flex; align-items: center; gap: 4px; padding: 8px 10px; background: #f9f9f8; border-top: 1px solid var(--line); }
.nx-tl:has(#nx-eye[hidden]) { padding-right: 16px; }
.nx-tl .sp-add { flex: 1; min-width: 0; margin: 0; }
.nx-tl .sp-add input { height: 44px; border-radius: 9px; padding: 0 44px 0 40px; background: #fff; box-shadow: 0 0 0 1px #e2e1de; font: 500 17px/22px var(--ui-font); }
.nx-tl .sp-add input::placeholder { color: var(--accent); font-weight: 600; opacity: 1; }
.nx-tl .sp-add .lead { left: 12px; top: 11px; width: 22px; height: 22px; color: var(--accent); }
.nx-tl .sp-add .go { right: 4px; top: 4px; }
.nx-tl .sp-add .go.soft { background: none; }
.nx-off { opacity: .45; }
#home .sp-prog { display: none; }
.nx-band { display: flex; align-items: center; justify-content: center; height: 30px; margin: 0; background: var(--accent); color: #fff; font: 600 15px/20px var(--ui-font); }
#home .nx-sw { border-radius: 0; border-bottom: 1px solid var(--line); }
.nx-r { display: flex; align-items: center; min-height: 62px; background: var(--bg); }
.nx-r .t { flex: 1; min-width: 0; display: flex; align-items: center; min-height: 62px; padding-left: 14px; text-align: left; color: var(--ink); }
.nx-r img { flex: none; width: 46px; height: 46px; margin-right: 12px; object-fit: contain; }
.nx-r img.ph { border-radius: 10px; object-fit: cover; }
.nx-r .n { flex: 1; min-width: 0; padding: 8px 0; }
.nx-r .n b { display: block; font: 600 17px/22px var(--ui-font); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.nx-r .n small { display: block; font: 400 15px/19px var(--ui-font); color: var(--ink2); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.nx-r em { flex: none; padding: 0 14px; font: 400 15px/20px var(--ui-font); color: var(--ink2); font-variant-numeric: tabular-nums; }
.nx-r .e { flex: none; align-self: stretch; width: 54px; display: grid; place-items: center; border-left: 1px solid var(--line); color: var(--accent); }
.nx-r .e svg.ui-i { width: 23px; height: 23px; }
.nx-r.x .n b { font-weight: 400; color: var(--ink2); text-decoration: line-through; text-decoration-thickness: 2px; }
.nx-r.x img { opacity: .35; }
.nx-tot { display: flex; align-items: center; justify-content: space-between; gap: 12px; min-height: 50px; margin: 16px 16px 0; padding: 8px 16px; border-radius: 12px; background: var(--fill); font: 500 16px/22px var(--ui-font); }
.nx-tot span { color: var(--ink2); }
.nx-fin { margin: 12px 16px 0; }
.nx-zero { padding: 40px 32px 10px; text-align: center; }
.nx-zero > img { width: 96px; height: 96px; }
.nx-zero b { display: block; margin-top: 14px; font: 700 24px/30px var(--ui-font); letter-spacing: -.02em; }
.nx-zero p { margin: 8px auto 20px; max-width: 318px; font: 400 17px/24px var(--ui-font); color: var(--ink2); }
.nx-zero .ui-btn + .ui-btn { margin-top: 10px; }
.sp-tile.off { background: #f9f9f8; box-shadow: none; }
.sp-tile img.p3 { width: 42px; height: 42px; object-fit: contain; }
#nx-eye svg.ui-i { fill: currentColor; stroke: none; }
#nx-tools svg { flex: none; width: 22px; height: 22px; color: var(--ink2); }
#h-sugs { padding-top: 10px; padding-bottom: 12px; }
.nx-zero { padding-bottom: 24px; }
</style>
</head>
<body>
<div class="ui-app" id="app">
  <section class="ui-screen" id="home">
    <div class="ui-scroll"><div class="sp-in">
      <div class="nx-hd"><button class="sp-list" type="button" id="h-list" aria-label="Your lists"><span class="dot" id="h-dot"></span><b id="h-name">Shopping</b><span id="h-chev"></span></button><div class="sp-sub" id="h-sub"></div><button class="nx-ib" type="button" id="nx-more" aria-label="More"></button></div>
      <div class="sp-prog" id="h-prog" hidden><div class="ui-progress"><i id="h-progi" style="width:0"></i></div></div>
      <div class="nx-tl"><button class="nx-ib" type="button" id="nx-us" data-f="recent" aria-label="Your usuals"></button><form class="sp-add" id="h-form" autocomplete="off"><span class="lead" id="h-sic"></span><input id="h-in" type="text" maxlength="160" placeholder="Add an item" enterkeyhint="done" aria-label="Add an item, or a few"><button class="go soft" type="button" id="h-go" aria-label="Add several at once"></button></form><button class="nx-ib" type="button" id="nx-eye" aria-pressed="false" aria-label="Hide what is in the basket"></button></div>
      <div class="sp-sugs" id="h-sugs" hidden></div>
      <span id="h-tools" hidden></span>
      <div id="h-goes"></div>
      <div id="h-body"></div>
      <div style="height:40px"></div>
    </div></div>
  </section>

  <section class="ui-screen" id="hist" hidden data-f="recent">
    <header class="ui-nav"><div class="ui-nav-l"><button class="ui-navbtn back" type="button" data-back></button></div><div class="ui-nav-title">Your usuals</div><div class="ui-nav-r"></div></header>
    <div class="ui-scroll"><div class="sp-in">
      <div class="ui-head"><h1 class="ui-largetitle">Your usuals</h1></div>
      <div class="ui-search sp-search" id="hs-sw"><span id="hs-sic"></span><input enterkeyhint="search" id="hs-q" type="search" placeholder="Search what you've bought" aria-label="Search what you've bought"></div>
      <div class="sp-seg"><div class="ui-seg" id="hs-seg"><button type="button" data-v="often">How often</button><button type="button" data-v="az">A to Z</button><button type="button" data-v="aisle">By aisle</button></div></div>
      <div id="hs-body"></div>
      <div style="height:40px"></div>
    </div></div>
  </section>

  <section class="ui-screen" id="trips" hidden data-f="prices">
    <header class="ui-nav"><div class="ui-nav-l"><button class="ui-navbtn back" type="button" data-back></button></div><div class="ui-nav-title">Your shops</div><div class="ui-nav-r"><button class="ui-navbtn" type="button" id="tr-add">Add</button></div></header>
    <div class="ui-scroll"><div class="sp-in">
      <div class="ui-head"><h1 class="ui-largetitle">Your shops</h1></div>
      <div id="tr-body"></div>
      <div style="height:40px"></div>
    </div></div>
  </section>

  <section class="ui-screen" id="cards" hidden data-f="cards">
    <header class="ui-nav"><div class="ui-nav-l"><button class="ui-navbtn back" type="button" data-back></button></div><div class="ui-nav-title">Loyalty cards</div><div class="ui-nav-r"><button class="ui-navbtn" type="button" id="cd-add">Add</button></div></header>
    <div class="ui-scroll"><div class="sp-in">
      <div class="ui-head"><h1 class="ui-largetitle">Loyalty cards</h1></div>
      <div id="cd-body"></div>
      <div style="height:40px"></div>
    </div></div>
  </section>

  <section class="ui-screen" id="set" data-sub="Your lists, kept on this phone" hidden>
    <header class="ui-nav"><div class="ui-nav-l"><button class="ui-navbtn back" type="button" data-back></button></div><div class="ui-nav-title">Settings</div><div class="ui-nav-r"></div></header>
    <div class="ui-scroll"><div class="sp-in">
      <div class="ui-head"><h1 class="ui-largetitle">Settings</h1></div>
      <div class="ui-section"><div class="ui-section-head"><h3 class="ui-headline">Show your list as</h3></div><div class="ui-pad"><div class="ui-seg" id="st-view"><button type="button" data-v="tiles">Tiles</button><button type="button" data-v="rows">A list by aisle</button></div></div></div>
      <div class="ui-section" id="st-cur-sec" data-f="prices"><div class="ui-section-head"><h3 class="ui-headline">Prices in</h3></div><div class="ui-pad"><div class="ui-seg" id="st-cur"><button type="button" data-v="£">£ Pounds</button><button type="button" data-v="$">$ Dollars</button><button type="button" data-v="€">€ Euros</button></div></div></div>
      <div class="ui-section"><div class="ui-list">
        <div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Show everything you can add</span><span class="ui-row-sub">Every aisle under your list</span></span><button class="ui-switch" type="button" role="switch" id="st-all" aria-label="Show everything you can add"></button></div>
        <div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Show what's in season</span><span class="ui-row-sub">Fruit and veg at their best this month</span></span><button class="ui-switch" type="button" role="switch" id="st-season" aria-label="Show what's in season"></button></div>
        <div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Ideas for what goes with it</span><span class="ui-row-sub">After you add something, what people often add too</span></span><button class="ui-switch" type="button" role="switch" id="st-goes" aria-label="Ideas for what goes with it"></button></div>
      </div></div>
      <div class="ui-section"><div class="ui-list">
        <button class="ui-row" type="button" id="st-list"><span class="ui-row-main"><span class="ui-row-title">This list</span><span class="ui-row-sub" id="st-list-sub">Its name, colour and your shop's aisle order</span></span></button>
        <button class="ui-row" type="button" id="st-lists" data-f="lists"><span class="ui-row-main"><span class="ui-row-title">Your lists</span><span class="ui-row-sub" id="st-lists-sub"></span></span></button>
        <button class="ui-row" type="button" id="st-hist" data-f="recent"><span class="ui-row-main"><span class="ui-row-title">Your usuals</span><span class="ui-row-sub">Everything you've bought, by how often</span></span></button>
        <button class="ui-row" type="button" id="st-trips" data-f="prices"><span class="ui-row-main"><span class="ui-row-title">Your shops</span><span class="ui-row-sub">What you spend and the prices you've paid</span></span></button>
        <button class="ui-row" type="button" id="st-cards" data-f="cards"><span class="ui-row-main"><span class="ui-row-title">Loyalty cards</span><span class="ui-row-sub" id="st-cards-sub">Show the barcode at the till</span></span></button>
        <button class="ui-row" type="button" id="st-tpl" data-f="templates"><span class="ui-row-main"><span class="ui-row-title">Ready-made lists</span><span class="ui-row-sub">Weekly basics, a barbecue, Christmas dinner…</span></span></button>
      </div></div>
      <div class="ui-section"><div class="ui-list">
        <button class="ui-row" type="button" id="st-import" hidden><span class="ui-row-main"><span class="ui-row-title">Bring in a list</span><span class="ui-row-sub">From another app or a spreadsheet</span></span></button>
        <button class="ui-row" type="button" id="st-copy"><span class="ui-row-main"><span class="ui-row-title">Copy this list</span><span class="ui-row-sub">As text, to send to someone</span></span></button>
        <button class="ui-row" type="button" id="st-clear" data-f="recent" data-confirm="Everything you've bought before, so your usuals start again. Your lists stay as they are."><span class="ui-row-main"><span class="ui-row-title">Clear your usuals</span></span></button>
        <button class="ui-row danger" type="button" id="st-wipe" data-confirm="Every list, item, shop and card. You can undo it straight after."><span class="ui-row-main"><span class="ui-row-title">Delete everything</span></span></button>
      </div></div>
      <p class="sp-explain">Your lists stay on this phone. To share one, copy it and send it.</p>
    </div></div>
  </section>
</div>

<!-- one item -->
<div class="ui-sheet full" id="sh-item" hidden role="dialog" aria-label="An item">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" data-close="sh-item">Cancel</button><h2 id="i-t">Item</h2><button class="ui-navbtn strong" type="button" id="i-save">Save</button></div>
  <div class="ui-sheet-body"><div class="ui-pad" id="i-body"></div></div>
</div>

<!-- lists -->
<div class="ui-sheet" id="sh-more" hidden role="dialog" aria-label="More">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><span></span><h2>More</h2><button class="ui-navbtn strong" type="button" data-close="sh-more">Done</button></div>
  <div class="ui-sheet-body"><div class="ui-list" id="nx-tools" style="margin-bottom:18px"></div></div>
</div>
<div class="ui-sheet" id="sh-lists" hidden role="dialog" aria-label="Your lists">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><span></span><h2>Your lists</h2><button class="ui-navbtn strong" type="button" data-close="sh-lists">Done</button></div>
  <div class="ui-sheet-body"><div class="ui-pad" id="l-body"></div></div>
</div>

<!-- one list -->
<div class="ui-sheet full" id="sh-list" hidden role="dialog" aria-label="A list">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" data-close="sh-list">Cancel</button><h2 id="le-t">New list</h2><button class="ui-navbtn strong" type="button" id="le-save">Save</button></div>
  <div class="ui-sheet-body"><div class="ui-pad" id="le-body"></div></div>
</div>

<!-- several at once -->
<div class="ui-sheet full" id="sh-paste" hidden role="dialog" aria-label="Add several">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" data-close="sh-paste">Cancel</button><h2>Add several</h2><button class="ui-navbtn strong" type="button" id="p-add">Add</button></div>
  <div class="ui-sheet-body"><div class="ui-pad sp-paste" id="p-body"></div></div>
</div>

<!-- ready-made lists -->
<div class="ui-sheet full" id="sh-tpl" hidden role="dialog" aria-label="Ready-made lists">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" id="t-back">Close</button><h2 id="t-t">Ready-made lists</h2><span></span></div>
  <div class="ui-sheet-body"><div class="ui-pad" id="t-body"></div></div>
</div>

<!-- finishing the shop -->
<div class="ui-sheet" id="sh-finish" hidden role="dialog" aria-label="Finish the shop">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" data-close="sh-finish">Not yet</button><h2>Finish the shop</h2><button class="ui-navbtn strong" type="button" id="fn-go">Finish</button></div>
  <div class="ui-sheet-body"><div class="ui-pad" id="fn-body"></div></div>
</div>

<!-- one shop -->
<div class="ui-sheet" id="sh-trip" hidden role="dialog" aria-label="A shop">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" data-close="sh-trip">Cancel</button><h2 id="tp-t">A shop</h2><button class="ui-navbtn strong" type="button" id="tp-save">Save</button></div>
  <div class="ui-sheet-body"><div class="ui-pad" id="tp-body"></div></div>
</div>

<!-- prices of one thing -->
<div class="ui-sheet" id="sh-price" hidden role="dialog" aria-label="Prices you've paid">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><span></span><h2 id="pr-t">Prices</h2><button class="ui-navbtn strong" type="button" data-close="sh-price">Done</button></div>
  <div class="ui-sheet-body"><div class="ui-pad" id="pr-body"></div></div>
</div>

<!-- a loyalty card -->
<div class="ui-sheet" id="sh-card" hidden role="dialog" aria-label="A loyalty card">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" data-close="sh-card">Cancel</button><h2 id="cf-t">New card</h2><button class="ui-navbtn strong" type="button" id="cf-save">Save</button></div>
  <div class="ui-sheet-body"><div class="ui-pad" id="cf-body"></div></div>
</div>

<div class="ui-sheet full" id="sh-show" hidden role="dialog" aria-label="Show your card">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" id="sw-edit">Edit</button><h2>Your card</h2><button class="ui-navbtn strong" type="button" data-close="sh-show">Done</button></div>
  <div class="ui-sheet-body"><div class="ui-pad" id="sw-body"></div></div>
</div>

<div class="ui-sheet full" id="sh-text" hidden role="dialog" aria-label="Your list as text">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" data-close="sh-text">Close</button><h2>Your list</h2><button class="ui-navbtn strong" type="button" id="tx-copy">Copy</button></div>
  <div class="ui-sheet-body"><div class="ui-pad"><textarea class="ui-input" id="tx-text" rows="14" readonly style="min-height:340px;height:auto;padding:12px;font:400 15px/21px var(--ui-font)"></textarea></div></div>
</div>
<script>
(async function () {
  'use strict';
  var root = document.documentElement, $ = function (s) { return document.querySelector(s); }, $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var esc = UI.esc, icon = UI.icon, KEY = 'shopping:v1', DAY = 864e5;
  var uid = function () { return Math.random().toString(36).slice(2, 10); };
  var host = window.host || null;
  var still = function () { return root.classList.contains('ui-still') || matchMedia('(prefers-reduced-motion: reduce)').matches; };

  /* ---------- drawings: Lucide and Lucide Lab (ISC), the same two-pixel line ---------- */
  var G = function (d) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>'; };
  var DRAW = {
    veg: G('<path d="M14 9.536V7a4 4 0 0 1 4-4h1.5a.5.5 0 0 1 .5.5V5a4 4 0 0 1-4 4 4 4 0 0 0-4 4c0 2 1 3 1 5a5 5 0 0 1-1 3"/><path d="M4 9a5 5 0 0 1 8 4 5 5 0 0 1-8-4"/><path d="M5 21h14"/>'),
    bread: G('<path d="M5.5 3A3.5 3.5 0 0 0 3 8.9V19a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V8.9A3.5 3.5 0 0 0 18.5 3Z"/><path d="M7.5 10c0-1.8 1.2-3 3.2-3 2.5 0 2.4 1.5 3.8 2.5s2.5 1 2.5 3c0 2.2-1.2 3.2-3.5 3.2-1.2 0-1.2 1.2-3 1.2S7 16 7 14.2c0-1.5.8-1.5.8-2.5 0-.7-.3-1.2-.3-1.7"/>'),
    dairy: G('<path d="M8 2h8"/><path d="M9 2v2.789a4 4 0 0 1-.672 2.219l-.656.984A4 4 0 0 0 7 10.212V20a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2v-9.789a4 4 0 0 0-.672-2.219l-.656-.984A4 4 0 0 1 15 4.788V2"/><path d="M7 15a6.47 6.47 0 0 1 5 0 6.47 6.47 0 0 0 5 0"/>'),
    meat: G('<path d="M16.4 13.7A6.5 6.5 0 1 0 6.28 6.6c-1.1 3.13-.78 3.9-3.18 6.08A3 3 0 0 0 5 18c4 0 8.4-1.8 11.4-4.3"/><path d="m18.5 6 1.754 3.5a6.48 6.48 0 0 1-1.854 8.2C15.4 20.2 11 22 7 22a3 3 0 0 1-2.68-1.66L2.4 16.5"/><circle cx="12.5" cy="8.5" r="2.5"/>'),
    frozen: icon('snow'),
    cupboard: G('<path d="M4 3h16"/><path d="M5 3v1.6c0 .8-.2 1.6-.7 2.2l-.7 1C3.2 8.4 3 9.2 3 10v8c0 1.7 1.3 3 3 3h12c1.7 0 3-1.3 3-3v-8c0-.8-.2-1.6-.7-2.2l-.7-1c-.4-.7-.6-1.4-.6-2.2V3"/><path d="M3 13h4"/><rect width="10" height="7" x="7" y="10" rx="1"/><path d="M17 13h4"/>'),
    drinks: G('<path d="m6 8 1.75 12.28a2 2 0 0 0 2 1.72h4.54a2 2 0 0 0 2-1.72L18 8"/><path d="M5 8h14"/><path d="M7 15a6.47 6.47 0 0 1 5 0 6.47 6.47 0 0 0 5 0"/><path d="m12 8 1-6h2"/>'),
    snacks: G('<path d="M11 17h.01"/><path d="M11.496 2c.324-.016.558.292.529.615a4 4 0 0 0 4.235 4.368.713.713 0 0 1 .758.757 4 4 0 0 0 4.366 4.237c.323-.03.63.204.614.527a10 10 0 0 1-2.915 6.566A1 1 0 1 1 4.93 4.918 10 10 0 0 1 11.496 2"/><path d="M12 12h.01"/><path d="M16 16h.01"/><path d="M16 3h.01"/><path d="M21 4h.01"/><path d="M21 8h.01"/><path d="M7 14h.01"/><path d="M9 8h.01"/>'),
    house: G('<path d="M12 2v4"/><path d="M6 10h4"/><path d="M10 8a2 2 0 0 1 2-2h3c.6 0 1-.4 1-1V3c0-.6-.4-1-1-1H5C3.3 2 2 3.3 2 5c0 .6.4 1 1 1h1a2 2 0 0 1 2 2v2l-2.3 2.3c-.4.4-.7 1.1-.7 1.7v6a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2v-6c0-.6-.3-1.3-.7-1.7L10 10Z"/><path d="M14 6c0 2 0 3 2 4"/><path d="M3 16.5a6 6 0 0 1 5 0s2 1.25 5 0"/><path d="M22 2h.01"/><path d="M20 5.5h.01"/><path d="M22 9h.01"/>'),
    care: G('<path d="M14 11h-2a2 2 0 01-1.73-3 2 2 0 010-2A2 2 0 0112 3h2"/><path d="M14 2v9.35a4 4 0 01-.205 1.266l-.59 1.768A4 4 0 0013 15.65V22"/><path d="M18 10h4"/><path d="M18 14h4"/><path d="M18 18h4"/><path d="M18 2h2a2 2 0 012 2v16a2 2 0 01-2 2h-2"/><path d="M18 6h4"/><path d="M2 3a1 1 0 011-1h2a1 1 0 011 1v6c0 .6.1 1.4.2 2L8 20.8v.2a1 1 0 01-1 1H3a1 1 0 01-1-1z"/><path d="M2 6h4"/>'),
    baby: G('<path d="M10 16c.5.3 1.2.5 2 .5s1.5-.2 2-.5"/><path d="M15 12h.01"/><path d="M19.38 6.813A9 9 0 0 1 20.8 10.2a2 2 0 0 1 0 3.6 9 9 0 0 1-17.6 0 2 2 0 0 1 0-3.6A9 9 0 0 1 12 3c2 0 3.5 1.1 3.5 2.5s-.9 2.5-2 2.5c-.8 0-1.5-.4-1.5-1"/><path d="M9 12h.01"/>'),
    pets: G('<circle cx="11" cy="4" r="2"/><circle cx="18" cy="8" r="2"/><circle cx="20" cy="16" r="2"/><path d="M9 10a5 5 0 0 1 5 5v3.5a3.5 3.5 0 0 1-6.84 1.045q-.64-2.065-2.7-2.705A3.5 3.5 0 0 1 5.5 10Z"/>'),
    other: icon('cart')
  };
  // a drawing for each common thing, like the tiles in the shopping apps people know; the aisle's drawing for the rest
  var I = {
    apple: G('<path d="M12 6.528V3a1 1 0 0 1 1-1"/><path d="M18.237 21A15 15 0 0 0 22 11a6 6 0 0 0-10-4.472A6 6 0 0 0 2 11a15.1 15.1 0 0 0 3.763 10 3 3 0 0 0 3.648.648 5.5 5.5 0 0 1 5.178 0A3 3 0 0 0 18.237 21"/>'),
    banana: G('<path d="M4 13c3.5-2 8-2 10 2a5.5 5.5 0 0 1 8 5"/><path d="M5.15 17.89c5.52-1.52 8.65-6.89 7-12C11.55 4 11.5 2 13 2c3.22 0 5 5.5 5 8 0 6.5-4.2 12-10.49 12C5.11 22 2 22 2 20c0-1.5 1.14-1.55 3.15-2.11"/>'),
    orange: G('<path d="M21.66 17.67a1.08 1.08 0 0 1-.04 1.6A12 12 0 0 1 4.73 2.38a1.1 1.1 0 0 1 1.61-.04z"/><path d="M19.65 15.66A8 8 0 0 1 8.35 4.34"/><path d="m14 10-5.5 5.5"/><path d="M14 17.85V10H6.15"/>'),
    lemon: G('<path d="M17.6 2.4c-.5.2-1.3.6-1.8.6H12a9 9 0 0 0-9 9v3.8c0 .6-.4 1.3-.6 1.8a2.95 2.95 0 0 0 4 4c.5-.2 1.3-.6 1.8-.6H12a9 9 0 0 0 9-9V8.2c0-.6.4-1.3.6-1.8a2.95 2.95 0 0 0-4-4"/><path d="M7 12c0-2.8 2.2-5 5-5"/>'),
    grapes: G('<path d="M22 5V2l-5.89 5.89"/><circle cx="16.6" cy="15.89" r="3"/><circle cx="8.11" cy="7.4" r="3"/><circle cx="12.35" cy="11.65" r="3"/><circle cx="13.91" cy="5.85" r="3"/><circle cx="18.15" cy="10.09" r="3"/><circle cx="6.56" cy="13.2" r="3"/><circle cx="10.8" cy="17.44" r="3"/><circle cx="5" cy="19" r="3"/>'),
    berry: G('<path d="m17 7 3.5-3.5"/><path d="M17 2v5h5"/><path d="M2.1 17.1a4 4 0 0 0 4.8 4.8l9-2.1a6.32 6.32 0 0 0 2.9-10.9L15 5.2A6.5 6.5 0 0 0 4.1 8.3Z"/><path d="M8.5 9.5h.01"/><path d="M12.5 8.5h.01"/><path d="M7.5 13.5h.01"/><path d="M11.5 12.5h.01"/><path d="M15.5 11.5h.01"/><path d="M6.5 17.5h.01"/><path d="M10.5 16.5h.01"/><path d="M14.5 15.5h.01"/>'),
    cherry: G('<path d="M2 17a5 5 0 0 0 10 0c0-2.76-2.5-5-5-3-2.5-2-5 .24-5 3"/><path d="M12 17a5 5 0 0 0 10 0c0-2.76-2.5-5-5-3-2.5-2-5 .24-5 3"/><path d="M7 14c3.22-2.91 4.29-8.75 5-12 1.66 2.38 4.94 9 5 12"/><path d="M22 9c-4.29 0-7.14-2.33-10-7 5.71 0 10 4.67 10 7"/>'),
    pear: G('<path d="M22 7a4.95 4.95 0 0 0-8.6-3.4c-1.5 1.6-1.6 1.8-5 2.6a8 8 0 1 0 9.4 9.5c.7-3.4 1-3.6 2.6-5 1-1 1.6-2.3 1.6-3.7"/><path d="m19 5 3-3"/>'),
    avocado: G('<path d="M13.465 3.464a5 5 0 0 1 7.07 0 5 5 0 0 1 0 7.072c-1.204 1.203-2.38 2.89-2.614 4.577A8 8 0 1 1 8.886 6.08c1.687-.235 3.375-1.41 4.579-2.615"/><circle cx="10" cy="14" r="3"/>'),
    carrot: G('<path d="M15 16a1 1 0 0 0-7-7q-4 4-5.987 12.385a.5.5 0 0 0 .602.602Q11 20 15 16l-3-3"/><path d="M15 9q4 4 7 0-3-4-7 0 4-4 0-7-4 3 0 7"/><path d="m8 15-2.58-2.58"/>'),
    onion: G('<circle cx="12" cy="12" r="2"/><circle cx="12" cy="12" r="6"/><path d="M2.8 8.1a10 10 0 1 0 5.3-5.3C5 4 3 2 3 2L2 3s2 2 .8 5.1"/><path d="M18 20v2"/><path d="m21 21-1.9-1.9"/><path d="M22 18h-2"/>'),
    broccoli: G('<path d="M10 13a3 3 0 0 1-2.121-5.121"/><path d="M15.606 14.204c-3.5 1.5-5.899 4.503-8.899 7.503A1 1 0 0 1 6 22c-2 0-4-2-4-4a1 1 0 0 1 .293-.707c1.911-1.911 3.823-3.578 5.347-5.441"/><path d="M16.573 14.737A4 4 0 0 1 14 11"/><path d="M7.14 10.907a4 4 0 1 1 2.756-7.43A4 4 0 0 1 16.7 4.48a2 2 0 0 1 2.82 2.82 4 4 0 0 1 1.002 6.805 4 4 0 1 1-7.51 1.59"/>'),
    pepper: G('<path d="M18 7V4a2 2 0 0 0-4 0"/><path d="M14 10s2 0 4 2c2-2 4-2 4-2"/><path d="M22 10c0 6.6-5.4 12-12 12-4.4 0-8-2.7-8-6v-.4C3.3 17.1 5 18 7 18c3.9 0 7-3.6 7-8 0-1.7 1.3-3 3-3h2c1.7 0 3 1.3 3 3"/>'),
    leaf: G('<path d="M2 22c1.25-.987 2.27-1.975 3.9-2.2a5.56 5.56 0 0 1 3.8 1.5 4 4 0 0 0 6.187-2.353 3.5 3.5 0 0 0 3.69-5.116A3.5 3.5 0 0 0 20.95 8 3.5 3.5 0 1 0 16 3.05a3.5 3.5 0 0 0-5.831 1.373 3.5 3.5 0 0 0-5.116 3.69 4 4 0 0 0-2.348 6.155C3.499 15.42 4.409 16.712 4.2 18.1 3.926 19.743 3.014 20.732 2 22"/><path d="M2 22 17 7"/>'),
    cabbage: G('<path d="M19.496 12a2.5 2.5 0 0 0 .399-2.214A2 2 0 0 0 20.32 6.5 2 2 0 0 0 19 3a2 2 0 0 0-1.5.68 2 2 0 0 0-3.287.424 2.5 2.5 0 0 0-3.189 2.06A3 3 0 0 0 12 12l4-4"/><path d="M4 12a1 1 0 0 0-.99 1.133A9 9 0 0 0 12 21a9 9 0 0 0 8.99-7.867A1 1 0 0 0 20 12z"/><path d="M7 21h10"/><path d="M9.85 6.907A3.5 3.5 0 0 0 5.05 12"/>'),
    pumpkin: G('<path d="M13 2c-1 1-1 2-1 2"/><path d="M17 4c-.9 0-1.8.4-2.5 1.2a3.32 3.32 0 0 0-5 0C8.8 4.4 7.9 4 7 4c-2.8 0-5 4-5 9s2.2 9 5 9c.9 0 1.8-.4 2.5-1.2a3.32 3.32 0 0 0 5 0c.7.8 1.6 1.2 2.5 1.2 2.8 0 5-4 5-9s-2.2-9-5-9"/><path d="M10 11 8 9l-2 2"/><path d="m18 11-2-2-2 2"/><path d="m6 15 2 2 2-2 2 2 2-2 2 2 2-2"/>'),
    peas: G('<path d="M10.165 6.598C9.954 7.478 9.64 8.36 9 9s-1.521.954-2.402 1.165A6 6 0 0 0 8 22c7.732 0 14-6.268 14-14a6 6 0 0 0-11.835-1.402"/><path d="M5.341 10.62a4 4 0 1 0 5.279-5.28"/>'),
    croissant: G('<path d="M10.2 18H4.774a1.5 1.5 0 0 1-1.352-.97 11 11 0 0 1 .132-6.487"/><path d="M18 10.2V4.774a1.5 1.5 0 0 0-.97-1.352 11 11 0 0 0-6.486.132"/><path d="M18 5a4 3 0 0 1 4 3 2 2 0 0 1-2 2 10 10 0 0 0-5.139 1.42"/><path d="M5 18a3 4 0 0 0 3 4 2 2 0 0 0 2-2 10 10 0 0 1 1.42-5.14"/><path d="M8.709 2.554a10 10 0 0 0-6.155 6.155 1.5 1.5 0 0 0 .676 1.626l9.807 5.42a2 2 0 0 0 2.718-2.718l-5.42-9.807a1.5 1.5 0 0 0-1.626-.676"/>'),
    bagel: G('<path d="M20.5 10a2.5 2.5 0 0 1-2.4-3H18a2.95 2.95 0 0 1-2.6-4.4 10 10 0 1 0 6.3 7.1c-.3.2-.8.3-1.2.3"/><circle cx="12" cy="12" r="3"/>'),
    roll: G('<path d="m2.37 11.223 8.372-6.777a2 2 0 0 1 2.516 0l8.371 6.777"/><path d="M21 15a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1h-5.25"/><path d="M3 15a1 1 0 0 0-1 1v2a1 1 0 0 0 1 1h9"/><path d="m6.67 15 6.13 4.6a2 2 0 0 0 2.8-.4l3.15-4.2"/><rect width="20" height="4" x="2" y="11" rx="1"/>'),
    eggs: G('<path d="M12 2C8 2 4 8 4 14a8 8 0 0 0 16 0c0-6-4-12-8-12"/>'),
    cheese: G('<path d="M14 11a3 3 0 0 1-6 0 5 5 0 0 1 6 0"/><path d="M14.292 2.436a1.55 1.55 0 0 1 1.463-.088l.278.13A10.33 10.33 0 0 1 22 11v8a2 2 0 0 1-2 2h-1.75a.28.28 0 0 1-.265-.25 2 2 0 0 0-3.97 0 .28.28 0 0 1-.265.25H4a2 2 0 0 1-2-2v-.75a.28.28 0 0 1 .25-.265 2 2 0 0 0-.046-3.975.21.21 0 0 1-.204-.214v-2.678a2 2 0 0 1 .952-1.703l6.062-3.732a.3.3 0 0 1 .27-.002A2.5 2.5 0 0 0 13 3.5l-.002-.104a.3.3 0 0 1 .122-.24z"/><path d="M22 11h-8"/><path d="M8 11H2"/>'),
    carton: DRAW.dairy,
    drumstick: G('<path d="M15.4 15.63a7.875 6 135 1 1 6.23-6.23 4.5 3.43 135 0 0-6.23 6.23"/><path d="m8.29 12.71-2.6 2.6a2.5 2.5 0 1 0-1.65 4.65A2.5 2.5 0 1 0 8.7 18.3l2.59-2.59"/>'),
    fish: G('<path d="M6.5 12c.94-3.46 4.94-6 8.5-6s6.06 2.54 7 6c-.94 3.47-3.44 6-7 6s-7.56-2.53-8.5-6"/><path d="M18 12v.5"/><path d="M16 17.93a9.77 9.77 0 0 1 0-11.86"/><path d="M7 10.67C7 8 5.58 5.97 2.73 5.5c-1 1.5-1 5 .23 6.5-1.24 1.5-1.24 5-.23 6.5C5.58 18.03 7 16 7 13.33"/><path d="M10.46 7.26C10.2 5.88 9.17 4.24 8 3h5.8a2 2 0 0 1 1.98 1.67l.23 1.4"/><path d="m16.01 17.93-.23 1.4A2 2 0 0 1 13.8 21H9.5a5.96 5.96 0 0 0 1.49-3.98"/>'),
    bacon: G('<path d="M2.795 16.804c-.789-.79-1.09-2.018-.442-2.928 1.933-2.713 4.414-1.05 6.145-5.378 1.868-4.67 4.608-2.366 6.592-6.107.218-.412.78-.53 1.11-.2l5.005 5.005c.789.79 1.09 2.018.442 2.928-1.933 2.713-4.414 1.05-6.145 5.378-1.868 4.67-4.608 2.366-6.591 6.107-.22.412-.78.53-1.11.2z"/><path d="M4.5 18.5c2-5 5-2 7-7s5-2 7-7"/>'),
    sausage: G('<path d="M22 19a3 3 0 1 1-6 0A11 11 0 0 0 5 8a3 3 0 1 1 0-6 17 17 0 0 1 17 17"/><path d="M12.8 11.2 2 22"/><path d="m9.2 8.8-2.5 2.5a3.1 3.1 0 0 0 0 4.2l1.8 1.8a3.1 3.1 0 0 0 4.2 0l2.5-2.5"/>'),
    burger: G('<path d="M12 16H4a2 2 0 1 1 0-4h16a2 2 0 1 1 0 4h-4.25"/><path d="M5 12a2 2 0 0 1-2-2 9 7 0 0 1 18 0 2 2 0 0 1-2 2"/><path d="M5 16a2 2 0 0 0-2 2 3 3 0 0 0 3 3h12a3 3 0 0 0 3-3 2 2 0 0 0-2-2"/><path d="m6.67 12 6.13 4.6a2 2 0 0 0 2.8-.4l3.15-4.2"/>'),
    icecream: G('<path d="m7 11 4.08 10.35a1 1 0 0 0 1.84 0L17 11"/><path d="M17 7A5 5 0 0 0 7 7"/><path d="M17 7a2 2 0 0 1 0 4H7a2 2 0 0 1 0-4"/>'),
    pizza: G('<path d="m12 14-1 1"/><path d="m13.75 18.25-1.25 1.42"/><path d="M17.775 5.654a15.68 15.68 0 0 0-12.121 12.12"/><path d="M18.8 9.3a1 1 0 0 0 2.1 7.7"/><path d="M21.964 20.732a1 1 0 0 1-1.232 1.232l-18-5a1 1 0 0 1-.695-1.232A19.68 19.68 0 0 1 15.732 2.037a1 1 0 0 1 1.232.695z"/>'),
    pasta: G('<path d="M2 12h20"/><path d="M20 12v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8"/><path d="m4 8 16-4"/><path d="m8.86 6.78-.45-1.81a2 2 0 0 1 1.45-2.43l1.94-.48a2 2 0 0 1 2.43 1.46l.45 1.8"/>'),
    soup: G('<path d="M11.248 3c.273.1.808.53.747 1.36-.05.83-.938 1.2-.989 2.02-.06.78.333 1.24.727 1.62"/><path d="M16.252 3c.268.1.794.53.745 1.36-.06.83-.923 1.2-.993 2.02-.05.78.338 1.24.725 1.62"/><path d="M19.5 12 22 6"/><path d="M4 12a1 1 0 0 0-.99 1.133A9 9 0 0 0 12 21a9 9 0 0 0 8.99-7.867A1 1 0 0 0 20 12z"/><path d="M6.252 3c.268.1.794.53.745 1.36-.06.83-.923 1.2-.993 2.02-.05.78.338 1.24.735 1.62"/><path d="M7 21h10"/>'),
    sack: G('<path d="M2 22 16 8"/><path d="M3.47 12.53 5 11l1.53 1.53a3.5 3.5 0 0 1 0 4.94L5 19l-1.53-1.53a3.5 3.5 0 0 1 0-4.94"/><path d="M7.47 8.53 9 7l1.53 1.53a3.5 3.5 0 0 1 0 4.94L9 15l-1.53-1.53a3.5 3.5 0 0 1 0-4.94"/><path d="M11.47 4.53 13 3l1.53 1.53a3.5 3.5 0 0 1 0 4.94L13 11l-1.53-1.53a3.5 3.5 0 0 1 0-4.94"/><path d="M20 2h2v2a4 4 0 0 1-4 4h-2V6a4 4 0 0 1 4-4"/><path d="M11.47 17.47 13 19l-1.53 1.53a3.5 3.5 0 0 1-4.94 0L5 19l1.53-1.53a3.5 3.5 0 0 1 4.94 0"/><path d="M15.47 13.47 17 15l-1.53 1.53a3.5 3.5 0 0 1-4.94 0L9 15l1.53-1.53a3.5 3.5 0 0 1 4.94 0"/><path d="M19.47 9.47 21 11l-1.53 1.53a3.5 3.5 0 0 1-4.94 0L13 11l1.53-1.53a3.5 3.5 0 0 1 4.94 0"/>'),
    cereal: G('<path d="M11.248 3c.273.1.808.53.747 1.36-.05.83-.938 1.2-.989 2.02-.06.78.333 1.24.727 1.62"/><path d="M16.252 3c.268.1.794.53.745 1.36-.06.83-.923 1.2-.993 2.02-.05.78.338 1.24.725 1.62"/><path d="M19.5 12 22 6"/><path d="M4 12a1 1 0 0 0-.99 1.133A9 9 0 0 0 12 21a9 9 0 0 0 8.99-7.867A1 1 0 0 0 20 12z"/><path d="M6.252 3c.268.1.794.53.745 1.36-.06.83-.923 1.2-.993 2.02-.05.78.338 1.24.735 1.62"/><path d="M7 21h10"/>'),
    tin: G('<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14a9 3 0 0 0 18 0V5"/>'),
    jar: G('<path d="M4 3h16"/><path d="M5 3v1.6c0 .8-.2 1.6-.7 2.2l-.7 1C3.2 8.4 3 9.2 3 10v8c0 1.7 1.3 3 3 3h12c1.7 0 3-1.3 3-3v-8c0-.8-.2-1.6-.7-2.2l-.7-1c-.4-.7-.6-1.4-.6-2.2V3"/><path d="M3 13h4"/><rect width="10" height="7" x="7" y="10" rx="1"/><path d="M17 13h4"/>'),
    squeeze: G('<path d="M10 6.1V3c0-.6.4-1 1-1h2c.6 0 1 .4 1 1v3.1"/><path d="M17 14.5c0-1.2-.9-2.2-2-2.4V12a2 2 0 0 0 2-2 4 4 0 0 0-4-4h-2a4 4 0 0 0-4 4 2 2 0 0 0 2 2v.1a2.5 2.5 0 0 0 0 4.8v.1a2 2 0 0 0-2 2v1a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2v-1a2 2 0 0 0-2-2v-.1c1.1-.2 2-1.2 2-2.4"/>'),
    cube: G('<path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/>'),
    cup: icon('cup'),
    glass: icon('glass'),
    pint: G('<path d="M17 11h1a3 3 0 0 1 0 6h-1"/><path d="M9 12v6"/><path d="M13 12v6"/><path d="M14 7.5c-1 0-1.44.5-3 .5s-2-.5-3-.5-1.72.5-2.5.5a2.5 2.5 0 0 1 0-5c.78 0 1.57.5 2.5.5S9.44 2 11 2s2 1.5 3 1.5 1.72-.5 2.5-.5a2.5 2.5 0 0 1 0 5c-.78 0-1.5-.5-2.5-.5"/><path d="M5 8v12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V8"/>'),
    can: G('<path d="m6 8 1.75 12.28a2 2 0 0 0 2 1.72h4.54a2 2 0 0 0 2-1.72L18 8"/><path d="M5 8h14"/><path d="M7 15a6.47 6.47 0 0 1 5 0 6.47 6.47 0 0 0 5 0"/><path d="m12 8 1-6h2"/>'),
    cookie: G('<path d="M11 17h.01"/><path d="M11.496 2c.324-.016.558.292.529.615a4 4 0 0 0 4.235 4.368.713.713 0 0 1 .758.757 4 4 0 0 0 4.366 4.237c.323-.03.63.204.614.527a10 10 0 0 1-2.915 6.566A1 1 0 1 1 4.93 4.918 10 10 0 0 1 11.496 2"/><path d="M12 12h.01"/><path d="M16 16h.01"/><path d="M16 3h.01"/><path d="M21 4h.01"/><path d="M21 8h.01"/><path d="M7 14h.01"/><path d="M9 8h.01"/>'),
    choc: G('<path d="M10 7v10.9"/><path d="M14 6.1V17"/><path d="M16 7V3a1 1 0 0 1 1.707-.707 2.5 2.5 0 0 0 2.152.717 1 1 0 0 1 1.131 1.131 2.5 2.5 0 0 0 .717 2.152A1 1 0 0 1 21 8h-4"/><path d="M16.536 7.465a5 5 0 0 0-7.072 0l-2 2a5 5 0 0 0 0 7.07 5 5 0 0 0 7.072 0l2-2a5 5 0 0 0 0-7.07"/><path d="M8 17v4a1 1 0 0 1-1.707.707 2.5 2.5 0 0 0-2.152-.717 1 1 0 0 1-1.131-1.131 2.5 2.5 0 0 0-.717-2.152A1 1 0 0 1 3 16h4"/>'),
    popcorn: G('<path d="M18 8a2 2 0 0 0 0-4 2 2 0 0 0-4 0 2 2 0 0 0-4 0 2 2 0 0 0-4 0 2 2 0 0 0 0 4"/><path d="M10 22 9 8"/><path d="m14 22 1-14"/><path d="M20 8c.5 0 .9.4.8 1l-2.6 12c-.1.5-.7 1-1.2 1H7c-.6 0-1.1-.4-1.2-1L3.2 9c-.1-.6.3-1 .8-1Z"/>'),
    loo: G('<ellipse cx="10" cy="8" rx="3" ry="2"/><ellipse cx="10" cy="8" rx="7" ry="6"/><path d="M3 8v8c0 3.3 3.1 6 7 6s7-2.7 7-6V8c0 2.2 2.2 4 5 4v8c-2.8 0-5-1.8-5-4"/><path d="M10 14v2"/><path d="M10 20v2"/>'),
    binbag: G('<path d="M10 11v6"/><path d="M14 11v6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M3 6h18"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>'),
    sponge: G('<path d="m16 22-1-4"/><path d="M19 14a1 1 0 0 0 1-1v-1a2 2 0 0 0-2-2h-3a1 1 0 0 1-1-1V4a2 2 0 0 0-4 0v5a1 1 0 0 1-1 1H6a2 2 0 0 0-2 2v1a1 1 0 0 0 1 1"/><path d="M19 14H5l-1.973 6.767A1 1 0 0 0 4 22h16a1 1 0 0 0 .973-1.233z"/><path d="m8 22 1-4"/>'),
    battery: G('<path d="M22 14v-4"/><rect x="2" y="6" width="16" height="12" rx="2"/>'),
    bulb: G('<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/>'),
    spray: G('<path d="M12 2v4"/><path d="M6 10h4"/><path d="M10 8a2 2 0 0 1 2-2h3c.6 0 1-.4 1-1V3c0-.6-.4-1-1-1H5C3.3 2 2 3.3 2 5c0 .6.4 1 1 1h1a2 2 0 0 1 2 2v2l-2.3 2.3c-.4.4-.7 1.1-.7 1.7v6a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2v-6c0-.6-.3-1.3-.7-1.7L10 10Z"/><path d="M14 6c0 2 0 3 2 4"/><path d="M3 16.5a6 6 0 0 1 5 0s2 1.25 5 0"/><path d="M22 2h.01"/><path d="M20 5.5h.01"/><path d="M22 9h.01"/>'),
    nappy: G('<path d="M10 16c.5.3 1.2.5 2 .5s1.5-.2 2-.5"/><path d="M15 12h.01"/><path d="M19.38 6.813A9 9 0 0 1 20.8 10.2a2 2 0 0 1 0 3.6 9 9 0 0 1-17.6 0 2 2 0 0 1 0-3.6A9 9 0 0 1 12 3c2 0 3.5 1.1 3.5 2.5s-.9 2.5-2 2.5c-.8 0-1.5-.4-1.5-1"/><path d="M9 12h.01"/>'),
    brush: G('<path d="M15 11c-2 2-4 2-6 4l-7 7"/><path d="m22 4-7.414 7.414-2-2A2 2 0 0 1 14 6c0-.512.196-1.024.586-1.414A2 2 0 0 1 16 4a2 2 0 0 1 3.262-1.552l2.152 2.138"/>'),
    candle: G('<path d="M10 2S8 3.9 8 5s.9 2 2 2 2-.9 2-2-2-3-2-3"/><rect width="4" height="7" x="8" y="11"/><path d="m13 13-1-2"/><path d="M18 18a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4h18a2 2 0 1 0-2-2Z"/>'),
    flame: icon('flame'), gift: icon('gift')
  };
  var ITEMS = [
    [/\\bchristmas cracker\\b/, 'gift'], [/\\bjuice\\b/, 'carton'], [/\\bpasta sauce\\b/, 'jar'],
    [/\\b(ice cream|lolly|lollie|wafer cone)\\b/, 'icecream'], [/\\bpizza\\b/, 'pizza'], [/\\b(tortilla chip|crisp|popadom|pretzel)\\b/, null], [/\\bchocolate chip|cocoa|icing sugar\\b/, 'sack'], [/\\b(chip|fries)\\b/, 'fries'],
    [/\\b(fresh pea|pea|broad bean|runner bean|green bean)\\b/, 'peas'], [/\\b(toilet|kitchen roll|loo)\\b/, 'loo'],
    [/\\bapple\\b/, 'apple'], [/\\bbanana\\b/, 'banana'], [/\\b(orange|clementine|satsuma|tangerine)\\b/, 'orange'], [/\\b(lemon|lime)\\b/, 'lemon'], [/\\bgrape\\b/, 'grapes'], [/berry|berrie/, 'berry'], [/\\bcherr/, 'cherry'], [/\\bpear\\b/, 'pear'], [/\\bavocado\\b/, 'avocado'],
    [/\\b(chopped tomato|baked bean|kidney bean|chickpea|tuna|coconut milk|tin)\\b/, 'tin'], [/\\btomato\\b/, 'tomato'], [/\\b(carrot|parsnip)\\b/, 'carrot'], [/\\bleek\\b/, 'leek'], [/\\b(onion|garlic)\\b/, 'onion'], [/\\bpotato\\b/, 'potato'],
    [/\\b(broccoli|cauliflower)\\b/, 'broccoli'], [/\\bmushroom\\b/, 'mushroom'], [/\\b(black pepper|salt|spice|seasoning|peppercorn)\\b/, 'shaker'], [/\\bpepper\\b/, 'pepper'], [/\\b(cucumber|courgette)\\b/, 'cucumber'], [/\\b(sprout|cabbage)\\b/, 'cabbage'],
    [/\\b(lettuce|spinach|salad|kale|herb|rocket|greens|watercress)\\b/, 'leaf'], [/\\b(sweetcorn|corn)\\b/, 'corn'], [/\\b(pumpkin|butternut)\\b/, 'pumpkin'],
    [/\\bcroissant\\b/, 'croissant'], [/\\b(bagel|crumpet)\\b/, 'bagel'], [/\\b(wrap|pitta|naan|tortilla)\\b/, 'flatbread'], [/\\b(burger bun|roll|bun)\\b(?!.*(toilet|kitchen|loo))/, 'roll'],
    [/\\begg\\b/, 'eggs'], [/\\b(cream cheese|yoghurt|yogurt|hummu|houmou|dip|coleslaw|sour cream)\\b/, 'tub'], [/\\b(cheese|halloumi|parmesan|feta|mozzarella|cheddar)\\b/, 'cheese'], [/\\bpeanut butter\\b/, 'jar'], [/\\bbutter\\b/, 'butter'],
    [/\\b(juice|milk|custard|carton|cream)\\b(?! cheese| cracker)/, 'carton'], [/\\b(chicken|turkey|drumstick)\\b/, 'drumstick'], [/\\b(salmon|fish|cod|haddock|mackerel|prawn|trout)\\b/, 'fish'], [/\\bbacon\\b/, 'bacon'], [/\\bsausage\\b/, 'sausage'], [/\\bburger\\b/, 'burger'],
    [/\\b(pasta|spaghetti|penne|noodle|lasagne|fusilli)\\b/, 'pasta'], [/\\bsoup\\b/, 'soup'], [/\\b(rice|flour|sugar|oat|couscous|lentil|granola|charcoal)\\b/, 'sack'], [/\\bcereal bar\\b/, 'choc'], [/\\bcereal\\b/, 'cereal'],
    [/\\b(jam|honey|pasta sauce|mayo|mayonnaise|mustard|chutney|pesto|salsa|curry paste|olive|baby food|nappy cream)\\b/, 'jar'], [/\\b(ketchup|sauce)\\b/, 'squeeze'], [/\\b(stock|gravy)\\b/, 'cube'],
    [/\\b(coffee|tea)\\b(?! towel)/, 'cup'], [/\\b(wine|prosecco|champagne)\\b/, 'glass'], [/\\b(beer|lager|cider|ale)\\b/, 'pint'], [/\\b(fizzy|cola|coke|lemonade)\\b/, 'can'],
    [/\\b(biscuit|cookie|cracker)\\b(?!.*christmas)/, 'cookie'], [/\\b(chocolate|sweet|flapjack)\\b/, 'choc'], [/\\bpopcorn\\b/, 'popcorn'],
    [/\\b(bin bag|bin liner|nappy bag|poo bag)\\b/, 'binbag'], [/\\b(sponge|scourer)\\b/, 'sponge'], [/\\b(battery|batterie)\\b/, 'battery'], [/\\bbulb\\b/, 'bulb'],
    [/\\b(spray|cleaner|bleach|polish|washing-up|washing up)\\b/, 'spray'], [/\\b(nappy|nappie)\\b/, 'nappy'], [/\\btooth/, 'brush'], [/\\bcandle\\b/, 'candle']
  ];
  var DRAWN = {};
  // the drawing for a thing: its own if it has one, otherwise its aisle's
  var WORDS = [["conditioner","soap"],["paracetamol","pill"],["clementine","orange"],["green bean","peas"],["mozzarella","cheese"],["dishwasher","bubbles"],["tangerine","orange"],["strawberr","strawberry"],["courgette","cucumber"],["sweetcorn","corn"],["coriander","herb"],["nectarine","peach"],["pineapple","pineapple"],["croissant","croissant"],["ice cream","ice-cream"],["spaghetti","pasta"],["chocolate","chocolate"],["bin liner","wastebasket"],["detergent","bubbles"],["ibuprofen","pill"],["mince pie","fir"],["blueberr","blueberries"],["broccoli","broccoli"],["cucumber","cucumber"],["mushroom","mushroom"],["tortilla","burrito"],["halloumi","cheese"],["porridge","cereal"],["chickpea","beans"],["smoothie","smoothie"],["lemonade","cocktail"],["wrapping","gift"],["doughnut","doughnut"],["satsuma","orange"],["berries","blueberries"],["avocado","avocado"],["shallot","onion"],["lettuce","greens"],["spinach","greens"],["cabbage","greens"],["parsley","herb"],["coconut","coconut"],["pancake","pancakes"],["crumpet","pancakes"],["cheddar","cheese"],["chicken","meal"],["sausage","meal"],["lasagne","pasta"],["granola","cereal"],["ketchup","jar"],["biscuit","cookie"],["cracker","cookie"],["popcorn","popcorn"],["shampoo","soap"],["washing","soap"],["scourer","sponge"],["cleaner","bucket"],["bin bag","wastebasket"],["laundry","bubbles"],["plaster","plaster"],["vitamin","pill"],["formula","baby-bottle"],["nappies","baby-bottle"],["flowers","rose"],["present","gift"],["banana","banana"],["orange","orange"],["squash","lemon"],["tomato","tomato"],["garlic","garlic"],["potato","potato"],["carrot","carrot"],["pepper","pepper"],["greens","greens"],["chilli","chilli"],["butter","butter"],["spread","butter"],["cheese","cheese"],["turkey","meal"],["salmon","fish"],["noodle","noodles"],["cereal","cereal"],["lentil","beans"],["coffee","coffee"],["cookie","cookie"],["peanut","peanuts"],["almond","peanuts"],["toilet","toilet"],["sponge","sponge"],["bleach","bucket"],["batter","battery"],["lotion","lotion"],["candle","candle"],["apple","apple"],["cider","apple"],["grape","grapes"],["lemon","lemon"],["onion","onion"],["salad","salad"],["basil","herb"],["peach","peach"],["mango","mango"],["melon","watermelon"],["cherr","cherries"],["bread","bread"],["toast","bread"],["bagel","bagel"],["cream","milk"],["steak","steak"],["mince","steak"],["prawn","fish"],["pizza","pizza"],["pasta","pasta"],["beans","beans"],["honey","honey"],["syrup","honey"],["sauce","jar"],["pesto","jar"],["water","droplet"],["juice","smoothie"],["lager","beer"],["vodka","cocktail"],["fizzy","cocktail"],["crisp","popcorn"],["spray","bucket"],["tooth","toothbrush"],["cream","lotion"],["nappy","baby-bottle"],["wipes","baby-bottle"],["treat","bone"],["lime","lemon"],["kale","greens"],["corn","corn"],["peas","peas"],["mint","herb"],["herb","herb"],["pear","pear"],["kiwi","kiwi"],["leek","leek"],["loaf","bread"],["roll","bread"],["wrap","burrito"],["milk","milk"],["feta","cheese"],["beef","steak"],["lamb","steak"],["pork","steak"],["fish","fish"],["tuna","fish"],["rice","rice"],["oats","cereal"],["salt","salt"],["mayo","jar"],["wine","wine"],["beer","beer"],["cola","cocktail"],["nuts","peanuts"],["soap","soap"],["bulb","light-bulb"],["baby","baby-bottle"],["cake","birthday-cake"],["gift","gift"],["bun","bread"],["egg","egg"],["cod","fish"],["jam","honey"],["oil","jar"],["tea","tea"],["gin","cocktail"],["gel","soap"],["sun","lotion"],["dog","dog"],["cat","cat"]], AISLE = {"veg":"carrot","bread":"bread","dairy":"milk","meat":"steak","frozen":"snowflake","cupboard":"jar","drinks":"droplet","snacks":"cookie","house":"broom","care":"bubbles","baby":"baby-bottle","pets":"paw","other":"basket"};
  function pic3(n) { return '<img class="p3" alt="" draggable="false" src="' + esc((root.getAttribute('data-kit3d') || 'kit3d/') + n + '.webp') + '">'; }
  function drawOf(name, cat) {
    var w = ' ' + String(name || '').toLowerCase(); for (var j = 0; j < WORDS.length; j++) if (w.indexOf(' ' + WORDS[j][0]) >= 0) return pic3(WORDS[j][1]);
    return pic3(AISLE[cat] || 'basket');
  }
  function drawOld(name, cat) {
    var k = norm(name), key = k + '|' + cat; if (DRAWN[key]) return DRAWN[key];
    var d = null; for (var i = 0; i < ITEMS.length; i++) if (ITEMS[i][0].test(k)) { d = ITEMS[i][1] ? I[ITEMS[i][1]] : null; break; }
    return (DRAWN[key] = d || DRAW[cat] || DRAW.other);
  }
  var PASTE = G('<rect width="8" height="4" x="8" y="2" rx="1" ry="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M12 11h4"/><path d="M12 16h4"/><path d="M8 11h.01"/><path d="M8 16h.01"/>');
  var WHISK = G('<path d="M10 11v5"/><path d="M14 11v5"/><path d="M6 12.65c0-.457-.316-.844-.727-1.041A4 4 0 0 1 7.52 4.034a1.53 1.53 0 0 0 1.367-.547 4 4 0 0 1 6.225 0 1.53 1.53 0 0 0 1.367.547 4 4 0 0 1 2.248 7.575c-.411.197-.727.584-.727 1.04V19a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2z"/><path d="M6 16h12"/>');
  var CARD = G('<rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" x2="22" y1="10" y2="10"/><path d="M6 14h2"/>');
  var TAG = G('<path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z"/><circle cx="7.5" cy="7.5" r=".5"/>');
  var CATS = [
    { id: 'veg', t: 'Fruit and veg', c: '#2f9e44', items: ['Apples', 'Bananas', 'Oranges', 'Grapes', 'Strawberries', 'Blueberries', 'Lemons', 'Limes', 'Avocados', 'Tomatoes', 'Cucumber', 'Lettuce', 'Spinach', 'Peppers', 'Onions', 'Garlic', 'Potatoes', 'Sweet potatoes', 'Carrots', 'Broccoli', 'Mushrooms', 'Courgettes', 'Leeks', 'Fresh herbs'] },
    { id: 'bread', t: 'Bakery', c: '#d9822b', items: ['Bread', 'Wraps', 'Bagels', 'Rolls', 'Burger buns', 'Crumpets', 'Croissants', 'Pitta', 'Naan'] },
    { id: 'dairy', t: 'Dairy and eggs', c: '#3b7dd8', items: ['Milk', 'Eggs', 'Butter', 'Cheese', 'Yoghurt', 'Cream', 'Oat milk', 'Cream cheese', 'Halloumi', 'Parmesan', 'Sour cream'] },
    { id: 'meat', t: 'Meat and fish', c: '#d6455d', items: ['Chicken', 'Mince', 'Bacon', 'Sausages', 'Ham', 'Salmon', 'Prawns', 'Steak'] },
    { id: 'frozen', t: 'Frozen', c: '#15aabf', items: ['Ice cream', 'Peas', 'Chips', 'Pizza', 'Fish fingers', 'Frozen berries'] },
    { id: 'cupboard', t: 'Cupboard', c: '#a1683a', items: ['Pasta', 'Rice', 'Noodles', 'Cereal', 'Porridge oats', 'Chopped tomatoes', 'Baked beans', 'Chickpeas', 'Tuna', 'Soup', 'Flour', 'Sugar', 'Olive oil', 'Stock cubes', 'Pasta sauce', 'Ketchup', 'Mayonnaise', 'Peanut butter', 'Jam', 'Honey', 'Spices'] },
    { id: 'drinks', t: 'Drinks', c: '#0c8599', items: ['Coffee', 'Tea', 'Water', 'Orange juice', 'Squash', 'Fizzy drinks', 'Wine', 'Beer'] },
    { id: 'snacks', t: 'Snacks', c: '#c2255c', items: ['Crisps', 'Biscuits', 'Chocolate', 'Nuts', 'Popcorn', 'Crackers', 'Cereal bars'] },
    { id: 'house', t: 'Household', c: '#5f6b7a', items: ['Toilet roll', 'Kitchen roll', 'Bin bags', 'Washing-up liquid', 'Dishwasher tablets', 'Laundry liquid', 'Sponges', 'Foil', 'Batteries', 'Light bulbs'] },
    { id: 'care', t: 'Toiletries', c: '#7950f2', items: ['Toothpaste', 'Toothbrushes', 'Shampoo', 'Conditioner', 'Shower gel', 'Soap', 'Deodorant', 'Razors', 'Tissues', 'Sun cream', 'Plasters', 'Painkillers'] },
    { id: 'baby', t: 'Baby', c: '#e64980', items: ['Nappies', 'Baby wipes', 'Nappy bags', 'Baby food', 'Formula'] },
    { id: 'pets', t: 'Pets', c: '#e8590c', items: ['Dog food', 'Cat food', 'Cat litter', 'Pet treats'] },
    { id: 'other', t: 'Other', c: '#495057', items: [] }
  ];
  var catOf = function (id) { return CATS.filter(function (c) { return c.id === id; })[0] || CATS[CATS.length - 1]; };
  // things that are not tiles in the aisles but come up in ready-made lists, ideas and the seasons
  var EXTRA = { 'Garlic bread': 'frozen', 'Cheese slices': 'dairy', 'Salsa': 'cupboard', 'Tortilla chips': 'snacks', 'Wafer cones': 'cupboard', 'Coconut milk': 'cupboard', 'Curry paste': 'cupboard', 'Soy sauce': 'cupboard', 'Mustard': 'cupboard', 'Salad dressing': 'cupboard', 'Cranberry sauce': 'cupboard', 'Stuffing': 'cupboard', 'Gravy granules': 'cupboard', 'Bread sauce': 'cupboard', 'Olives': 'cupboard', 'Granola': 'cupboard', 'Baking powder': 'cupboard', 'Vanilla extract': 'cupboard', 'Cocoa powder': 'cupboard', 'Icing sugar': 'cupboard', 'Chocolate chips': 'cupboard', 'Brussels sprouts': 'veg', 'Parsnips': 'veg', 'Red cabbage': 'veg', 'Clementines': 'veg', 'Satsumas': 'veg', 'Cranberries': 'veg', 'Chestnuts': 'veg', 'Swede': 'veg', 'Cabbage': 'veg', 'Kale': 'veg', 'Cauliflower': 'veg', 'Blood oranges': 'veg', 'Purple sprouting broccoli': 'veg', 'Spring onions': 'veg', 'Rhubarb': 'veg', 'Wild garlic': 'veg', 'Asparagus': 'veg', 'Radishes': 'veg', 'New potatoes': 'veg', 'Spring greens': 'veg', 'Fresh peas': 'veg', 'Broad beans': 'veg', 'Raspberries': 'veg', 'Cherries': 'veg', 'Blackberries': 'veg', 'Plums': 'veg', 'Sweetcorn': 'veg', 'Runner beans': 'veg', 'Green beans': 'veg', 'Butternut squash': 'veg', 'Pumpkins': 'veg', 'Pears': 'veg', 'Wild mushrooms': 'veg', 'Corn on the cob': 'veg', 'Salad': 'veg', 'Burgers': 'meat', 'Hot dog rolls': 'bread', 'Coleslaw': 'dairy', 'Charcoal': 'house', 'Pigs in blankets': 'meat', 'Christmas pudding': 'bread', 'Mince pies': 'bread', 'Christmas crackers': 'house', 'Sparkling water': 'drinks', 'Candles': 'house', 'Sausage rolls': 'meat', 'Scotch eggs': 'meat', 'Napkins': 'house', 'Cotton wool': 'care', 'Baby wash': 'baby', 'Muslin cloths': 'baby', 'Nappy cream': 'baby', 'Breast pads': 'baby', 'Sweets': 'snacks', 'Dips': 'dairy', 'Multi-surface cleaner': 'house', 'Hand soap': 'care', 'Tea towels': 'house', 'Bleach': 'house', 'Mouthwash': 'care', 'Poo bags': 'pets', 'Brandy butter': 'dairy', 'Yorkshire puddings': 'frozen', 'Hummus': 'dairy', 'Kidney beans': 'cupboard', 'Fabric conditioner': 'house' };

  /* ---------- names, and which aisle a thing is in ---------- */
  // a name made comparable: small letters, single spaces, the last word made singular
  function norm(n) {
    n = String(n || '').toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9&\\- ]+/g, ' ').replace(/\\s+/g, ' ').trim();
    if (!n) return '';
    return n.replace(/([a-z]{2,})ies$/, '$1y').replace(/([a-z]{2,})(oes|ches|shes|sses|xes)$/, function (m, a, b) { return a + b.slice(0, -2); }).replace(/([a-z]{2,}[^s])s$/, '$1');
  }
  var CANON = {};
  CATS.forEach(function (c) { c.items.forEach(function (n) { CANON[norm(n)] = { name: n, cat: c.id }; }); });
  // Wine and beer are not put in front of somebody under 18 (data-who: the phone's word on our own page, lib/host.ts, 22 December 2026). Typed or
  // pasted in, they are things on a list like any other.
  function forAll(c) { if (root.getAttribute('data-who') === 'young') c.items = c.items.filter(function (n) { return n !== 'Wine' && n !== 'Beer'; }); }
  CATS.forEach(forAll);
  Object.keys(EXTRA).forEach(function (n) { if (!CANON[norm(n)]) CANON[norm(n)] = { name: n, cat: EXTRA[n] }; });
  var RULES = [
    [/\\b(sausage roll|pork pie|scotch egg|pigs? in blanket)/, 'meat'],
    [/\\b(hot dog|bread roll|finger roll|sub roll|dinner roll|crusty roll|brioche)/, 'bread'],
    [/\\bbaby (spinach|leaf|leave|carrot|corn|potato|tomato|plum|gem|sweetcorn)/, 'veg'],
    [/\\b(washing|laundry|fabric|detergent|bleach|cleaner|cleaning|dishwasher|bin bag|bin liner|toilet roll|toilet paper|loo roll|kitchen roll|kitchen towel|foil|cling ?film|battery|batterie|light bulb|bulb|candle|charcoal|napkin|tea towel|sponge|scourer|polish|air freshener|matches|freezer bag|sandwich bag|christmas cracker|wrapping paper|bin)\\b/, 'house'],
    [/\\b(tooth|toothbrush|shampoo|conditioner|shower|deodorant|razor|shaving|plaster|painkiller|paracetamol|ibuprofen|sun ?cream|suncream|moisturi[sz]er|lotion|tampon|sanitary|cotton wool|cotton bud|mouthwash|hand soap|hand wash|lip balm|vitamin|tissue|soap|floss|hairspray|hair gel|nail|make ?up|mascara|cleanser)\\b/, 'care'],
    [/\\b(nappy|nappie|baby|formula|muslin|breast pad|teether|dummy|dummie)\\b/, 'baby'],
    [/\\b(dog|cat|puppy|kitten|pet|litter|poo bag|bird seed|fish food|hamster|rabbit food)\\b/, 'pets'],
    [/\\b(coffee|tea|water|juice|smoothie|cola|coke|lemonade|squash|cordial|wine|beer|lager|cider|gin|vodka|whisky|rum|prosecco|champagne|fizz|tonic|drink|milkshake|kombucha)\\b/, 'drinks'],
    [/\\b(crisp|biscuit|chocolate|snack|nut|popcorn|cracker|cereal bar|flapjack|pretzel|popadom|poppadom|tortilla chip|nacho)\\b/, 'snacks'],
    [/\\b(stock|gravy|sauce|paste|pesto|ketchup|mayo|mayonnaise|mustard|chutney|pickle|relish|vinegar|dressing|seasoning|spice|coconut milk|soy|cone|sprinkle|extract|powder|syrup|tin|tinned|canned|dried|jelly|stuffing|olive|caper|lentil|baked bean|kidney bean|black bean|butter bean|cannellini|chickpea|noodle|pasta|spaghetti|penne|fusilli|lasagne|rice|couscous|quinoa|flour|sugar|oil|salt|black pepper|peppercorn|cereal|granola|muesli|oat|porridge|jam|marmalade|honey|peanut butter|spread|tuna|sardine|soup|crouton|yeast|bicarbonate|cocoa|chocolate chip|icing|raisin|sultana|nut butter)\\b/, 'cupboard'],
    [/\\b(frozen|ice cream|ice lolly|lolly|lollie|ice|fish finger|chip|oven chip|waffle)\\b/, 'frozen'],
    [/\\b(milk|egg|cheese|yoghurt|yogurt|cream|butter|kefir|custard|hummu|houmou|dip|coleslaw|halloumi|feta|mozzarella|parmesan|cheddar|quark|creme fraiche|margarine)\\b/, 'dairy'],
    [/\\b(chicken|beef|pork|lamb|turkey|fish|cod|haddock|salmon|prawn|mince|burger|chorizo|meat|steak|bacon|sausage|ham|gammon|duck|venison|salami|pepperoni|meatball|kebab|mackerel|trout|sea bass|crab|mussel|scampi)\\b/, 'meat'],
    [/\\b(bread|loaf|loave|roll|bun|bagel|crumpet|croissant|pitta|pita|naan|wrap|muffin|baguette|sourdough|pancake|scone|cake|doughnut|pastry|mince pie|christmas pudding|teacake|tortilla)\\b/, 'bread'],
    [/\\b(apple|pear|plum|melon|mango|lime|lemon|orange|grape|berry|cherry|kiwi|pineapple|banana|peach|nectarine|apricot|fig|date|pomegranate|clementine|satsuma|tangerine|grapefruit|rhubarb|avocado|tomato|cucumber|lettuce|salad|spinach|kale|cabbage|cauliflower|broccoli|sprout|pepper|onion|garlic|ginger|chilli|chillie|potato|carrot|parsnip|swede|turnip|beetroot|leek|celery|celeriac|courgette|aubergine|squash|pumpkin|mushroom|pea|bean|sweetcorn|corn|asparagus|radish|herb|basil|coriander|parsley|mint|rocket|watercress|fennel|veg|vegetable|fruit)\\b/, 'veg']
  ];
  var KEYS = Object.keys(CANON).sort(function (a, b) { return b.length - a.length; }).map(function (k) { return [k, new RegExp('(^| )' + k.replace(/[.*+?^\${}()|[\\]\\\\]/g, '\\\\$&') + '( |$)')]; });
  function guess(name) {
    var k = norm(name); if (!k) return 'other';
    if (S && S.aisle && S.aisle[k]) return S.aisle[k];
    if (CANON[k]) return CANON[k].cat;
    if (S && S.hist && S.hist[k] && S.hist[k].cat) return S.hist[k].cat;
    for (var i = 0; i < RULES.length; i++) if (RULES[i][0].test(k)) return RULES[i][1];
    for (var j = 0; j < KEYS.length; j++) if (KEYS[j][1].test(k)) return CANON[KEYS[j][0]].cat;
    return 'other';
  }
  var tidy = function (n) { n = String(n || '').replace(/\\s+/g, ' ').replace(/^[\\s.,;:\\-–]+|[\\s.,;:\\-–]+$/g, '').slice(0, 40).trim(); return n.charAt(0).toUpperCase() + n.slice(1); };
  // what a thing is called: the name we know it by, or theirs, tidied
  function canonName(n) { var k = norm(n); if (!k) return ''; if (CANON[k]) return CANON[k].name; if (S && S.hist && S.hist[k]) return S.hist[k].name; var m = S && S.mine ? S.mine.filter(function (x) { return norm(x.name) === k; })[0] : null; return m ? m.name : tidy(n); }

  /* ---------- reading what they type: "2 pints of milk", "200g rice", "milk x2" ---------- */
  var UNITS = [
    ['g', 'g|gr|grams?|grammes?', 0, 1], ['kg', 'kg|kgs|kilos?|kilograms?', 0, 1], ['ml', 'ml|mls|millilit(?:re|er)s?', 0, 1], ['cl', 'cl', 0, 1], ['l', 'l|ltrs?|lit(?:re|er)s?', 0, 1],
    ['pint', 'pints?|pt', 0], ['oz', 'oz', 0, 1], ['lb', 'lbs?|pounds?', 0, 1], ['tbsp', 'tbsps?|tbs|tablespoons?', 0], ['tsp', 'tsps?|teaspoons?', 0], ['cup', 'cups?', 0],
    ['pack', 'packs?|packets?|pk|pks', 1], ['multipack', 'multipacks?', 1], ['bag', 'bags?', 1], ['box', 'box(?:es)?', 1], ['tin', 'tins?', 1], ['can', 'cans?', 1], ['bottle', 'bottles?', 1], ['jar', 'jars?', 1],
    ['loaf', 'loaf|loaves', 1], ['bunch', 'bunch(?:es)?', 1], ['punnet', 'punnets?', 1], ['carton', 'cartons?', 1], ['tub', 'tubs?', 1], ['head', 'heads?', 1], ['bar', 'bars?', 1], ['roll', 'rolls?', 1],
    ['slice', 'slices?', 1], ['clove', 'cloves?', 1], ['piece', 'pieces?', 1], ['sachet', 'sachets?', 1], ['block', 'blocks?', 1], ['dozen', 'dozens?', 1]
  ];
  var UNIT = {}; UNITS.forEach(function (u) { UNIT[u[0]] = { re: new RegExp('^(?:' + u[1] + ')$', 'i'), count: !!u[2], short: !!u[3] }; });
  var UNIT_ALT = UNITS.map(function (u) { return u[1]; }).join('|');
  var SIZES = 'small|medium|large|big|jumbo|mini|giant';
  var LEAD = new RegExp('^(\\\\d+(?:\\\\.\\\\d+)?)\\\\s*(?:x\\\\s+|×\\\\s*)?(?:(' + UNIT_ALT + ')\\\\.?(?=\\\\s|$)\\\\s*)?(?:(' + SIZES + ')\\\\s+)?(?:of\\\\s+)?(.+)$', 'i');
  var TRAIL = new RegExp('^(.+?)\\\\s+(?:x\\\\s*|×\\\\s*)?(\\\\d+(?:\\\\.\\\\d+)?)\\\\s*(' + UNIT_ALT + ')?\\\\.?$', 'i');
  var FR = { '½': 0.5, '¼': 0.25, '¾': 0.75, '⅓': 0.33, '⅔': 0.67, '⅛': 0.13 };
  var NUMW = { 'half a dozen': 6, 'a dozen': 12, 'dozen': 12, 'a couple of': 2, 'a couple': 2, 'a few': 3, 'half a': 0.5, 'half an': 0.5, a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12 };
  function unitOf(w) { if (!w) return ''; for (var i = 0; i < UNITS.length; i++) if (UNIT[UNITS[i][0]].re.test(w)) return UNITS[i][0]; return ''; }
  function plural(u) { return { loaf: 'loaves', box: 'boxes', bunch: 'bunches', tbsp: 'tbsp', tsp: 'tsp' }[u] || u + 's'; }
  function fmtNum(q) {
    var w = Math.floor(q + 1e-9), f = Math.round((q - w) * 100) / 100, fr = { 0.5: '½', 0.25: '¼', 0.75: '¾', 0.33: '⅓', 0.67: '⅔', 0.13: '⅛' }[f];
    return fr ? (w ? w : '') + fr : String(Math.round(q * 100) / 100);
  }
  function fmtAmt(q, u, sz) {
    if (q == null || isNaN(q)) return sz || '';
    if (!u) return fmtNum(q) + (sz ? ' ' + sz : '');
    if (UNIT[u] && UNIT[u].short) return (Math.round(q * 100) / 100) + u;
    return fmtNum(q) + ' ' + (sz ? sz + ' ' : '') + (q <= 1 ? u : plural(u));
  }
  var NOT_NUM = /\\b(size|no|number|stage|step|age|year|years|mark|part|series|vol|volume|pack of|grade|level|factor|spf)$/i;
  // one line, as typed or pasted, into a thing to buy
  function parseLine(raw) {
    var s = String(raw == null ? '' : raw).replace(/[\\u00a0\\t]/g, ' ');
    s = s.replace(/^\\s*(?:[-*•●▪◦–—>]+|\\d+[.)](?=\\s)|\\[\\s?[xX✓ ]?\\s?\\]|[☐☑✓✔])\\s*/, '').trim();
    if (!s) return null;
    var notes = [];
    s = s.replace(/\\(([^)]*)\\)/g, function (m, a) { a = a.trim(); if (a) notes.push(a); return ' '; }).replace(/\\s+/g, ' ').trim();
    var ci = s.indexOf(','); if (ci > 0) { notes.unshift(s.slice(ci + 1).trim()); s = s.slice(0, ci).trim(); }
    var tm = s.match(/\\s+((?:to (?:serve|garnish|decorate)|for (?:greasing|dusting|drizzling|frying|brushing))\\b.*|optional)$/i);
    if (tm) { notes.unshift(tm[1]); s = s.slice(0, tm.index).trim(); }
    var fm = s.match(/^(.{3,}?)\\s+(for\\s+\\S.*)$/i);
    if (fm && !/^(food|something|stuff|things|bits|presents?)$/i.test(fm[1])) { notes.unshift(fm[2]); s = fm[1]; }
    s = s.replace(/(\\d)\\s*([½¼¾⅓⅔⅛])/g, function (m, d, f) { return String(+d + FR[f]); }).replace(/[½¼¾⅓⅔⅛]/g, function (f) { return String(FR[f]); });
    s = s.replace(/(\\d+)\\s*\\/\\s*(\\d+)/g, function (m, a, b) { return +b ? String(Math.round(+a / +b * 100) / 100) : m; });
    s = s.replace(/^(half a dozen|a dozen|dozen|a couple of|a couple|a few|half an?|an?|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)\\s+/i, function (m, w) { return NUMW[w.toLowerCase()] + ' '; });
    var q = null, u = '', sz = '', name = s, m = s.match(LEAD);
    if (m && /[a-z]/i.test(m[4])) { q = +m[1]; u = unitOf(m[2]); sz = (m[3] || '').toLowerCase(); name = m[4]; }
    else { var t = s.match(TRAIL); if (t && !NOT_NUM.test(t[1]) && /[a-z]/i.test(t[1])) { name = t[1]; q = +t[2]; u = unitOf(t[3]); } }
    if (u === 'dozen') { q = q * 12; u = ''; }
    name = name.replace(/^(?:of|the)\\s+/i, '');
    name = tidy(name); if (!name) return null;
    if (q != null && (!isFinite(q) || q <= 0 || q > 9999)) { q = null; u = ''; sz = ''; }
    return { name: name, q: q, u: u, sz: sz, note: notes.join(', ').replace(/\\s+/g, ' ').slice(0, 80) };
  }
  // an amount written in the box on its own ("500g", "2 pints") or anything else ("a big one")
  function parseAmt(t) {
    t = String(t || '').trim(); if (!t) return { q: null, u: '', sz: '', text: '' };
    var p = parseLine(t + ' x'); // a stand-in name, so the amount reads the same way
    if (p && p.q != null && /^x$/i.test(p.name)) return { q: p.q, u: p.u, sz: p.sz, text: '' };
    var n = t.match(/^(\\d+(?:\\.\\d+)?)$/); if (n) return { q: +n[1], u: '', sz: '', text: '' };
    return { q: null, u: '', sz: '', text: t.slice(0, 30) };
  }
  // "milk, eggs and bread" is three things; "salt and vinegar crisps" is one
  function known(n) { var k = norm(n); return !!(CANON[k] || (S && S.hist[k]) || (S && S.mine.some(function (x) { return norm(x.name) === k; }))); }
  function splitMany(s, lines) {
    var parts = String(s || '').split(lines ? /\\s*\\n\\s*/ : /\\s*(?:[\\n;]|,(?![^(]*\\)))\\s*/).map(function (x) { return x.trim(); }).filter(Boolean);
    var out = [];
    parts.forEach(function (p) {
      var a = p.split(/\\s+(?:and|&|\\+)\\s+/i);
      if (a.length > 1 && a.every(function (b) { var q = parseLine(b); return q && known(q.name); })) out = out.concat(a); else out.push(p);
    });
    return out;
  }
  // things nobody buys for a recipe
  var STAPLE = /^(water|boiling water|hot water|cold water|warm water|ice|ice cubes|salt|pepper|black pepper|salt and pepper|salt & pepper|sea salt|oil for frying)$/i;

  /* ---------- which one, what goes with it, what's in season ---------- */
  var SPEC = {
    'milk': ['Semi-skimmed', 'Whole', 'Skimmed', 'Lactose-free'], 'oat milk': ['Barista', 'Unsweetened', 'Organic'], 'bread': ['White', 'Wholemeal', 'Seeded', 'Sourdough', 'Gluten-free'], 'egg': ['Free-range', 'Large', 'Medium', 'Organic'],
    'butter': ['Salted', 'Unsalted', 'Spreadable'], 'cheese': ['Cheddar', 'Mozzarella', 'Feta', 'Grated'], 'yoghurt': ['Greek', 'Natural', 'Fruit', 'For the kids'], 'cream': ['Double', 'Single', 'Whipping', 'Crème fraîche'],
    'chicken': ['Breasts', 'Thighs', 'Whole', 'Drumsticks'], 'mince': ['Beef', 'Lean beef', 'Turkey', 'Plant-based'], 'sausage': ['Pork', 'Veggie', 'Chipolatas'], 'bacon': ['Smoked', 'Unsmoked', 'Streaky', 'Back'],
    'pasta': ['Penne', 'Spaghetti', 'Fusilli', 'Lasagne sheets'], 'rice': ['Basmati', 'Long grain', 'Brown', 'Microwave'], 'potato': ['Baking', 'Baby', 'For mash', 'For roasting'], 'apple': ['Gala', 'Cox', 'Braeburn', 'Granny Smith'],
    'tomato': ['Cherry', 'On the vine', 'Plum'], 'onion': ['Brown', 'Red', 'Spring'], 'pepper': ['Red', 'Mixed', 'Green'], 'coffee': ['Ground', 'Beans', 'Instant', 'Pods'], 'tea': ['Breakfast', 'Green', 'Decaf', 'Peppermint'],
    'orange juice': ['Smooth', 'With bits', 'Not from concentrate'], 'water': ['Still', 'Sparkling'], 'wine': ['Red', 'White', 'Rosé', 'Fizz'], 'crisp': ['Multipack', 'Sharing bag', 'Lightly salted'],
    'toilet roll': ['9 rolls', '12 rolls', 'Quilted', 'Recycled'], 'nappy': ['Size 2', 'Size 3', 'Size 4', 'Size 5', 'Pants'], 'dog food': ['Dry', 'Wet', 'Puppy'], 'cat food': ['Dry', 'Pouches', 'Kitten'],
    'cereal': ['Cornflakes', 'Bran flakes', 'Muesli', 'Granola'], 'banana': ['Ripe', 'Not too ripe'], 'chocolate': ['Milk', 'Dark', 'A big bar'], 'ice cream': ['Vanilla', 'Chocolate', 'Lollies'],
    'pizza': ['Margherita', 'Pepperoni', 'Veggie'], 'squash': ['Orange', 'Summer fruits', 'No added sugar'], 'fizzy drink': ['Cola', 'Lemonade', 'Diet', 'Cans'], 'beer': ['Lager', 'Ale', 'Alcohol-free'],
    'toothpaste': ['Whitening', 'Sensitive', 'For the kids'], 'shampoo': ['For dry hair', 'Anti-dandruff', 'For the kids'], 'laundry liquid': ['Bio', 'Non-bio'], 'grape': ['Red', 'Green', 'Seedless'], 'salmon': ['Fillets', 'Smoked', 'Side']
  };
  var PAIRS = {
    'pasta': ['Pasta sauce', 'Parmesan', 'Mince', 'Garlic bread'], 'mince': ['Onions', 'Chopped tomatoes', 'Pasta', 'Garlic'], 'chopped tomato': ['Onions', 'Garlic', 'Pasta'], 'wrap': ['Chicken', 'Peppers', 'Sour cream', 'Cheese'],
    'burger bun': ['Burgers', 'Cheese slices', 'Ketchup', 'Lettuce'], 'burger': ['Burger buns', 'Cheese slices', 'Ketchup', 'Lettuce'], 'sausage': ['Potatoes', 'Onions', 'Baked beans', 'Ketchup'], 'bacon': ['Eggs', 'Bread', 'Mushrooms', 'Tomatoes'],
    'egg': ['Bacon', 'Bread', 'Butter'], 'bread': ['Butter', 'Jam', 'Cheese'], 'cereal': ['Milk', 'Bananas', 'Blueberries'], 'porridge oat': ['Milk', 'Honey', 'Blueberries'], 'tea': ['Milk', 'Biscuits', 'Sugar'],
    'coffee': ['Milk', 'Oat milk', 'Biscuits'], 'strawberry': ['Cream', 'Yoghurt', 'Ice cream'], 'curry paste': ['Coconut milk', 'Rice', 'Chicken', 'Naan'], 'naan': ['Rice', 'Chicken', 'Curry paste'], 'rice': ['Chicken', 'Peppers', 'Onions'],
    'chicken': ['Rice', 'Peppers', 'Garlic', 'Lemons'], 'salmon': ['Lemons', 'Potatoes', 'Broccoli'], 'steak': ['Potatoes', 'Mushrooms', 'Butter'], 'pizza': ['Garlic bread', 'Ice cream', 'Fizzy drinks'], 'crisp': ['Fizzy drinks', 'Popcorn', 'Chocolate'],
    'wine': ['Cheese', 'Crackers', 'Grapes'], 'beer': ['Crisps', 'Nuts'], 'cheese': ['Crackers', 'Grapes', 'Bread'], 'ice cream': ['Strawberries', 'Chocolate', 'Wafer cones'], 'flour': ['Eggs', 'Milk', 'Sugar', 'Butter'],
    'toothpaste': ['Toothbrushes', 'Mouthwash'], 'shampoo': ['Conditioner', 'Shower gel'], 'nappy': ['Baby wipes', 'Nappy bags', 'Nappy cream'], 'dog food': ['Pet treats', 'Poo bags'], 'cat food': ['Cat litter', 'Pet treats'],
    'lettuce': ['Tomatoes', 'Cucumber', 'Salad dressing'], 'avocado': ['Limes', 'Tomatoes', 'Tortilla chips'], 'turkey': ['Cranberry sauce', 'Stuffing', 'Gravy granules', 'Brussels sprouts'], 'fish finger': ['Peas', 'Chips', 'Bread'],
    'chip': ['Ketchup', 'Peas', 'Fish fingers'], 'baked bean': ['Bread', 'Butter', 'Cheese'], 'soup': ['Bread', 'Butter'], 'tortilla chip': ['Salsa', 'Sour cream', 'Cheese'], 'hot dog roll': ['Sausages', 'Onions', 'Ketchup', 'Mustard'],
    'noodle': ['Soy sauce', 'Spring onions', 'Peppers'], 'banana': ['Peanut butter', 'Porridge oats'], 'lemon': ['Fresh herbs', 'Salmon'], 'potato': ['Butter', 'Onions', 'Cheese']
  };
  var SEASON = [
    ['Leeks', 'Parsnips', 'Brussels sprouts', 'Cabbage', 'Swede', 'Blood oranges'],
    ['Leeks', 'Kale', 'Cauliflower', 'Parsnips', 'Purple sprouting broccoli', 'Blood oranges'],
    ['Purple sprouting broccoli', 'Leeks', 'Spring onions', 'Cauliflower', 'Rhubarb', 'Wild garlic'],
    ['Asparagus', 'Rhubarb', 'Spring onions', 'Radishes', 'Spinach', 'Purple sprouting broccoli'],
    ['Asparagus', 'New potatoes', 'Radishes', 'Rhubarb', 'Spinach', 'Spring greens'],
    ['Strawberries', 'Asparagus', 'Fresh peas', 'Broad beans', 'New potatoes', 'Courgettes'],
    ['Strawberries', 'Raspberries', 'Cherries', 'Fresh peas', 'Courgettes', 'Tomatoes'],
    ['Blackberries', 'Plums', 'Sweetcorn', 'Runner beans', 'Tomatoes', 'Courgettes'],
    ['Apples', 'Plums', 'Blackberries', 'Sweetcorn', 'Butternut squash', 'Tomatoes'],
    ['Apples', 'Pears', 'Pumpkins', 'Butternut squash', 'Kale', 'Wild mushrooms'],
    ['Apples', 'Pears', 'Parsnips', 'Brussels sprouts', 'Cranberries', 'Butternut squash'],
    ['Brussels sprouts', 'Parsnips', 'Red cabbage', 'Clementines', 'Cranberries', 'Chestnuts']
  ];
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  /* ---------- ready-made lists ---------- */
  var TPLS = [
    { id: 'basics', name: 'Weekly basics', c: '#2f9e44', pic: 'cart', items: ['Milk', 'Bread', 'Eggs', 'Butter', 'Cheese', 'Yoghurt', 'Bananas', 'Apples', 'Tomatoes', 'Onions', 'Potatoes', 'Carrots', 'Chicken', 'Pasta', 'Rice', 'Cereal', 'Tea', 'Coffee', 'Toilet roll', 'Washing-up liquid'] },
    { id: 'clean', name: 'Bathroom and cleaning', c: '#7950f2', pic: 'drop', items: ['Toilet roll', 'Toothpaste', 'Shampoo', 'Shower gel', 'Hand soap', 'Bleach', 'Multi-surface cleaner', 'Kitchen roll', 'Bin bags', 'Sponges', 'Laundry liquid'] },
    { id: 'dinner', name: 'Dinner party', c: '#c2255c', pic: 'glass', items: ['Wine', 'Sparkling water', 'Bread', 'Olives', 'Cheese', 'Crackers', 'Salad', 'Lemons', 'Fresh herbs', 'Cream', 'Chocolate', 'Candles'] },
    { id: 'xmas', name: 'Christmas dinner', c: '#c92a2a', pic: 'fir', items: ['Turkey', 'Potatoes', 'Parsnips', 'Carrots', 'Brussels sprouts', 'Pigs in blankets', 'Stuffing', 'Cranberry sauce', 'Gravy granules', 'Bread sauce', 'Christmas pudding', 'Brandy butter', 'Mince pies', 'Christmas crackers', 'Wine', 'Clementines'] },
    { id: 'bbq', name: 'Barbecue', c: '#e8590c', pic: 'flame', items: ['Burgers', 'Sausages', 'Burger buns', 'Hot dog rolls', 'Cheese slices', 'Ketchup', 'Mayonnaise', 'Coleslaw', 'Corn on the cob', 'Salad', 'Charcoal', 'Beer'] },
    { id: 'picnic', name: 'Picnic', c: '#e0a100', pic: 'sun', items: ['Bread', 'Ham', 'Cheese', 'Crisps', 'Sausage rolls', 'Scotch eggs', 'Strawberries', 'Grapes', 'Squash', 'Napkins'] },
    { id: 'baby', name: 'New baby', c: '#e64980', pic: 'baby', items: ['Nappies', 'Baby wipes', 'Nappy bags', 'Nappy cream', 'Cotton wool', 'Baby wash', 'Muslin cloths', 'Breast pads'] },
    { id: 'film', name: 'Film night', c: '#3b5bdb', pic: 'tv', items: ['Popcorn', 'Crisps', 'Chocolate', 'Sweets', 'Fizzy drinks', 'Pizza', 'Ice cream', 'Dips'] },
    { id: 'move', name: 'Moving in', c: '#5f6b7a', pic: 'home', items: ['Toilet roll', 'Bin bags', 'Washing-up liquid', 'Sponges', 'Kitchen roll', 'Light bulbs', 'Batteries', 'Tea', 'Coffee', 'Milk', 'Bread', 'Multi-surface cleaner', 'Hand soap', 'Tea towels'] },
    { id: 'breakfast', name: 'Weekend breakfast', c: '#0c8599', pic: 'cup', items: ['Eggs', 'Bacon', 'Bread', 'Butter', 'Orange juice', 'Croissants', 'Yoghurt', 'Granola', 'Blueberries'] },
    { id: 'bake', name: 'Baking day', c: '#a1683a', pic: 'whisk', items: ['Flour', 'Sugar', 'Butter', 'Eggs', 'Baking powder', 'Vanilla extract', 'Cocoa powder', 'Icing sugar', 'Chocolate chips'] }
  ];
  TPLS.forEach(forAll);
  var LCOLS = ['#e8453c', '#2f9e44', '#3b7dd8', '#7950f2', '#e8590c', '#0c8599', '#c2255c', '#495057'];
  var PICS = { cart: icon('cart'), home: icon('home'), party: icon('glass'), gift: icon('gift'), fir: icon('fir'), tree: icon('fir'), trip: icon('luggage'), work: icon('briefcase'), baby: DRAW.baby, drop: icon('drop'), glass: icon('glass'), flame: icon('flame'), sun: icon('sun'), tv: icon('tv'), cup: icon('cup'), whisk: WHISK };
  var LPICS = ['cart', 'home', 'party', 'gift', 'fir', 'trip', 'work', 'baby'];
  var picOf = function (id) { return PICS[id] || PICS.cart; };

  /* ---------- what is kept ---------- */
  var S = null;
  try { S = await UI.store.get(KEY); } catch (e) { S = null; }
  var fresh = !S;
  if (!S || typeof S !== 'object') S = {};
  var obj = function (o) { return o && typeof o === 'object' && !Array.isArray(o) ? o : {}; };
  var arr = function (a) { return Array.isArray(a) ? a : []; };
  if (!Array.isArray(S.lists) || !S.lists.length) S.lists = [{ id: uid(), name: 'Shopping', col: 0, pic: 'cart' }];
  S.lists.forEach(function (l) { if (l && l.pic === 'tree') l.pic = 'fir'; });
  S.items = obj(S.items); S.basket = obj(S.basket); S.recent = obj(S.recent); S.mine = arr(S.mine); S.hist = obj(S.hist); S.favs = arr(S.favs);
  S.trips = arr(S.trips); S.tpls = arr(S.tpls); S.cards = arr(S.cards); S.aisle = obj(S.aisle); S.photos = obj(S.photos);
  S.view = S.view === 'rows' ? 'rows' : 'tiles'; S.all = S.all !== false; S.season = S.season !== false; S.goes = S.goes !== false;
  S.cur$ = ['£', '$', '€'].indexOf(S.cur$) >= 0 ? S.cur$ : '£';
  if (!S.cur || !S.lists.some(function (l) { return l.id === S.cur; })) S.cur = S.lists[0].id;
  var save = function () { UI.store.set(KEY, S); };
  var L = function () { return S.lists.filter(function (l) { return l.id === S.cur; })[0]; };
  var items = function (lid) { lid = lid || S.cur; return (S.items[lid] = arr(S.items[lid])); };
  var basket = function (lid) { lid = lid || S.cur; return (S.basket[lid] = arr(S.basket[lid])); };
  var inList = function (name, lid) { var k = norm(name); return items(lid).filter(function (x) { return norm(x.name) === k; })[0]; };
  var inBasket = function (name, lid) { var k = norm(name); return basket(lid).filter(function (x) { return norm(x.name) === k; })[0]; };
  var idx = function (a, id) { for (var i = 0; i < a.length; i++) if (a[i].id === id) return i; return -1; };

  // what they have bought, by name: the days, and the prices
  function histAdd(name, cat, at, p, shop, pe) {
    var k = norm(name); if (!k) return;
    var h = S.hist[k] || (S.hist[k] = { name: name, cat: cat || guess(name), d: [], p: [] });
    h.name = name; if (cat) h.cat = cat; h.d = arr(h.d); h.p = arr(h.p);
    h.d.push(at); h.d.sort(function (a, b) { return a - b; }); if (h.d.length > 40) h.d = h.d.slice(-40);
    if (p != null && isFinite(p)) { h.p.push({ d: at, v: p, pe: !!pe, shop: shop || '' }); h.p.sort(function (a, b) { return a.d - b.d; }); if (h.p.length > 24) h.p = h.p.slice(-24); }
  }
  function histDrop(name, at) {
    var h = S.hist[norm(name)]; if (!h) return;
    var i = h.d.lastIndexOf(at); if (i >= 0) h.d.splice(i, 1);
    h.p = arr(h.p).filter(function (x) { return x.d !== at; });
    if (!h.d.length) delete S.hist[norm(name)];
  }
  function remember(name, cat) {
    var k = norm(name); if (CANON[k]) return;
    var m = S.mine.filter(function (x) { return norm(x.name) === k; })[0];
    if (m) m.cat = cat; else { S.mine.push({ name: name, cat: cat }); if (S.mine.length > 200) S.mine.shift(); }
  }
  // the first version kept what was bought recently for each list: that becomes their usuals, and amounts become numbers
  function upgrade() {
    Object.keys(S.recent).forEach(function (lid) { arr(S.recent[lid]).slice().reverse().forEach(function (r) { if (r && r.name && !S.hist[norm(r.name)]) histAdd(r.name, r.cat, r.at || Date.now(), null, ''); }); });
    Object.keys(S.items).forEach(function (lid) { arr(S.items[lid]).forEach(fixItem); });
    S.lists.forEach(function (l) { if (!l.pic) l.pic = 'cart'; });
    S.v = 2;
  }
  function fixItem(x) {
    if (!x || typeof x !== 'object') return;
    if (x.q === undefined) { var a = parseAmt(x.amt); x.q = a.q; x.u = a.u; x.sz = a.sz; if (a.q != null) x.amt = fmtAmt(a.q, a.u, a.sz); }
    x.u = x.u || ''; x.sz = x.sz || ''; x.note = x.note || ''; if (x.p === undefined) x.p = null; if (x.pe === undefined) x.pe = false;
  }
  if (S.v !== 2) upgrade();
  Object.keys(S.items).forEach(function (lid) { arr(S.items[lid]).forEach(fixItem); });
  Object.keys(S.basket).forEach(function (lid) { arr(S.basket[lid]).forEach(fixItem); });

  /* ---------- money ---------- */
  function money(v, whole) {
    if (v == null || !isFinite(v)) return '';
    var neg = v < 0, a = Math.abs(v), s = whole || a >= 1000 ? Math.round(a).toLocaleString('en-GB') : a.toFixed(2);
    return (neg ? '−' : '') + S.cur$ + s;
  }
  function readMoney(t) { t = String(t == null ? '' : t).replace(/[£$€,\\s]/g, ''); if (!t) return null; var v = parseFloat(t); return isFinite(v) && v >= 0 && v < 100000 ? Math.round(v * 100) / 100 : NaN; }
  // a price is for all of it, unless they said it is for each one (3 tins at 55p each)
  var countOf = function (x) { return x.q != null && (!x.u || (UNIT[x.u] && UNIT[x.u].count)) ? x.q : 1; };
  var cost = function (x) { return x.p != null && isFinite(x.p) ? Math.round(x.p * (x.pe ? countOf(x) : 1) * 100) / 100 : null; };
  var priceWord = function (v, pe) { return money(v) + (pe ? ' each' : ''); };
  var sum = function (a) { return Math.round(a.reduce(function (t, x) { var c = cost(x); return t + (c || 0); }, 0) * 100) / 100; };
  var lastPrice = function (name) { var h = S.hist[norm(name)]; return h && h.p && h.p.length ? h.p[h.p.length - 1] : null; };

  /* ---------- days ---------- */
  var dayOf = function (t) { var d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); };
  var daysAgo = function (t) { return Math.round((dayOf(Date.now()) - dayOf(t)) / DAY); };
  var DN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], MN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function when(t) { var n = daysAgo(t); if (n <= 0) return 'today'; if (n === 1) return 'yesterday'; if (n < 7) return n + ' days ago'; if (n < 14) return 'a week ago'; if (n < 60) return Math.round(n / 7) + ' weeks ago'; return Math.round(n / 30) + ' months ago'; }
  function dateLine(t) { var d = new Date(t); return DN[d.getDay()] + ' ' + d.getDate() + ' ' + MN[d.getMonth()]; }
  // how often a thing is bought: the middle gap between days it was bought
  function stats(h) {
    var days = []; arr(h.d).forEach(function (t) { var d = dayOf(t); if (days[days.length - 1] !== d) days.push(d); });
    var gaps = []; for (var i = 1; i < days.length; i++) gaps.push((days[i] - days[i - 1]) / DAY);
    gaps.sort(function (a, b) { return a - b; });
    var gap = gaps.length ? gaps[Math.floor(gaps.length / 2)] : null;
    return { n: days.length, last: days.length ? days[days.length - 1] : 0, gap: gap };
  }
  function everyLine(g) { if (g == null) return ''; g = Math.round(g); if (g <= 1) return 'Every day or two'; if (g < 7) return 'Every ' + g + ' days'; if (g < 11) return 'About weekly'; if (g < 18) return 'Every couple of weeks'; if (g < 40) return 'About monthly'; return 'Now and then'; }

  /* ---------- example content, for a look at it only ---------- */
  if (fresh && root.getAttribute('data-demo') === '1') {
    var now = Date.now(), b0 = dayOf(now);
    var mk = function (n, amt, note, p, pe) { var a = parseAmt(amt || ''); return { id: uid(), name: canonName(n), cat: guess(n), q: a.q, u: a.u, sz: a.sz, amt: a.q != null ? fmtAmt(a.q, a.u, a.sz) : a.text, note: note || '', p: p == null ? null : p, pe: !!pe, at: now }; };
    var l1 = S.lists[0]; l1.name = 'Big shop'; l1.col = 0; l1.pic = 'cart'; l1.shop = 'Supermarket'; l1.budget = 60;
    var l2 = { id: uid(), name: 'Party', col: 3, pic: 'party' }, l3 = { id: uid(), name: 'Chemist', col: 2, pic: 'home' };
    S.lists.push(l2, l3);
    S.items[l1.id] = [mk('Bananas', '6', '', 0.15, true), mk('Tomatoes', '', 'On the vine', 1.20), mk('Spinach', '1 bag', '', 1.10), mk('Milk', '2 pints', 'Semi-skimmed', 1.55), mk('Eggs', '12', 'Free-range', 3.10), mk('Yoghurt', '', 'Greek', 1.65), mk('Chicken', '1kg', 'Thighs', 4.50), mk('Pasta', '', 'Penne', 0.95), mk('Chopped tomatoes', '3 tins', '', 0.55, true), mk('Coffee', '', 'Ground', 4.20), mk('Toilet roll', '', '9 rolls', 4.75), mk('Washing-up liquid', '', '', 1.30)];
    S.basket[l1.id] = [mk('Bread', '', 'Seeded', 1.40), mk('Apples', '6', 'Gala', 2.00), mk('Butter', '', 'Salted', 2.25)];
    S.basket[l1.id].forEach(function (x, i) { x.inAt = now - (14 - i * 4) * 60000; });
    S.items[l2.id] = [mk('Crisps', '4 bags', 'Sharing bag'), mk('Fizzy drinks', '', 'Cans'), mk('Sausage rolls', '2 packs'), mk('Napkins'), mk('Candles', '', 'For the cake')];
    S.items[l3.id] = [mk('Toothpaste', '', 'Sensitive'), mk('Plasters'), mk('Sun cream')];
    var buys = [['Milk', 3.5, 1, [1.45, 1.45, 1.55]], ['Bread', 5, 0, [1.40]], ['Bananas', 7, 1, null], ['Eggs', 7, 2, [2.95, 3.10]], ['Apples', 7, 0, null], ['Coffee', 14, 3, [4.50, 4.20]], ['Toilet roll', 21, 6, [4.75]], ['Washing-up liquid', 28, 9, null], ['Yoghurt', 7, 2, null], ['Pasta', 10, 4, null], ['Cheese', 7, 9, [2.85]], ['Orange juice', 6, 8, null], ['Butter', 10, 0, null], ['Spinach', 7, 3, null], ['Chicken', 7, 2, null], ['Tomatoes', 7, 2, null], ['Crisps', 10, 5, null], ['Tea', 18, 6, null], ['Bin bags', 30, 12, null], ['Cereal', 9, 11, null], ['Hummus', 9, 3, null], ['Peppers', 12, 4, null]];
    buys.forEach(function (b) {
      var last = b0 - b[2] * DAY + 11 * 3600000, n = Math.max(3, Math.round(56 / b[1])), ps = b[3];
      for (var i = n - 1; i >= 0; i--) { var t = Math.round(last - i * b[1] * DAY); histAdd(b[0], guess(b[0]), t, ps ? ps[Math.max(0, ps.length - 1 - Math.min(i, ps.length - 1))] : null, 'Supermarket'); }
    });
    S.basket[l1.id].forEach(function (x) { histAdd(x.name, x.cat, x.inAt, x.p, 'Supermarket', x.pe); });
    S.favs = ['milk', 'banana', 'hummu'];
    var spent = [66.40, 58.15, 71.90, 62.35, 69.80, 54.60, 73.25, 61.10];
    for (var w = 0; w < 8; w++) S.trips.push({ id: uid(), d: b0 - (w * 7 + 6) * DAY + 18 * 3600000, list: l1.id, ln: 'Big shop', shop: 'Supermarket', n: 24 + (w % 4) * 3, spent: spent[w], items: [] });
    [[3, 'Corner shop', 8.45, 4], [10, 'Corner shop', 11.20, 6], [17, 'Market', 14.00, 7], [24, 'Corner shop', 6.30, 3], [38, 'Market', 12.50, 6]].forEach(function (t) { S.trips.push({ id: uid(), d: b0 - t[0] * DAY + 12 * 3600000, list: l1.id, ln: 'Big shop', shop: t[1], n: t[3], spent: t[2], items: [] }); });
    S.trips.sort(function (a, b) { return b.d - a.d; });
    S.cards = [{ id: 'c1', shop: 'Supermarket', num: '6338001234567890', col: 2 }, { id: 'c2', shop: 'Chemist', num: '9826441000572', col: 3 }];
    l1.card = 'c1'; l3.card = 'c2';
    S.tpls = [{ id: uid(), name: 'Sunday roast', c: '#a1683a', pic: 'home', items: [{ name: 'Chicken', amt: '', note: 'Whole', cat: 'meat' }, { name: 'Potatoes', amt: '', note: 'For roasting', cat: 'veg' }, { name: 'Carrots', amt: '', note: '', cat: 'veg' }, { name: 'Parsnips', amt: '', note: '', cat: 'veg' }, { name: 'Broccoli', amt: '', note: '', cat: 'veg' }, { name: 'Gravy granules', amt: '', note: '', cat: 'cupboard' }, { name: 'Stuffing', amt: '', note: '', cat: 'cupboard' }, { name: 'Yorkshire puddings', amt: '', note: '', cat: 'frozen' }] }];
    S.v = 2; save();
  }

  /* ---------- bringing a list in ---------- */
  var FIELDS = [{ id: 'name', label: 'Item', type: 'text', need: true, hints: ['item', 'name', 'product', 'title', 'what'] }, { id: 'amount', label: 'How many', type: 'text', need: false, hints: ['amount', 'quantity', 'qty', 'how many', 'count'] }, { id: 'note', label: 'Note', type: 'text', need: false, hints: ['note', 'notes', 'details', 'comment'] }, { id: 'aisle', label: 'Aisle', type: 'text', need: false, hints: ['aisle', 'category', 'section', 'group'] }];
  function addRows(rows) {
    var n = 0;
    arr(rows).slice(0, 400).forEach(function (r) {
      if (!r || typeof r !== 'object') return; var name = canonName(r.name); if (!name || inList(name)) return;
      var a = String(r.aisle || '').toLowerCase().trim(), cat = a ? (CATS.filter(function (c) { return c.t.toLowerCase().indexOf(a) >= 0 || a.indexOf(c.id) >= 0; })[0] || { id: guess(name) }).id : guess(name);
      var am = parseAmt(r.amount == null ? '' : String(r.amount));
      items().push({ id: uid(), name: name, cat: cat, q: am.q, u: am.u, sz: am.sz, amt: am.q != null ? fmtAmt(am.q, am.u, am.sz) : am.text, note: String(r.note || '').slice(0, 80), p: null, at: Date.now() + n }); n++;
    });
    return n;
  }
  function bringIn() { var lists = host && Array.isArray(host.imported) ? host.imported : [], n = 0; lists.forEach(function (l) { n += addRows(l && l.rows); }); if (n) { save(); setTimeout(function () { UI.toast(n + (n === 1 ? ' thing' : ' things') + ' brought in'); }, 600); } }
  if (fresh) bringIn();

  /* ---------- drawings for the list ---------- */
  // an empty basket waiting, with a few things around it; the leaves sway
  var BASKET = '<svg viewBox="0 0 176 118" aria-hidden="true">' + UI.obj3('basket', 176, 118, 1) + '</svg>';
  // a full basket with a tick, for when everything is in it
  var FULL = '<svg viewBox="0 0 150 100" aria-hidden="true">' + UI.obj3('trolley', 150, 100, 1) + '</svg>';
  var RECEIPT = '<svg viewBox="0 0 64 64" aria-hidden="true">' + UI.obj3('receipt', 64, 64, 1) + '</svg>';

  /* ---------- the list ---------- */
  var OPEN = {}, GOES = null;
  function orderOf(l) { var ord = l && Array.isArray(l.order) && l.order.length ? l.order : CATS.map(function (c) { return c.id; }), ix = {}; ord.forEach(function (id, i) { ix[id] = i; }); CATS.forEach(function (c, i) { if (ix[c.id] == null) ix[c.id] = 100 + i; }); return ix; }
  function order(a, l) { var ix = orderOf(l || L()); return a.slice().sort(function (p, q) { return (ix[p.cat] - ix[q.cat]) || (p.at - q.at); }); }
  function groups(a) { var out = [], by = {}; order(a).forEach(function (x) { if (!by[x.cat]) { by[x.cat] = { cat: catOf(x.cat), items: [] }; out.push(by[x.cat]); } by[x.cat].items.push(x); }); return out; }
  var photoOf = function (x) { return S.photos[norm(x.name)] || null; };
  var lineOf = function (x) { return [x.amt, x.note].filter(Boolean).join(' · '); };
  function tileHtml(x, cls, attrs, line) {
    var c = catOf(x.cat), ph = UI.on('photos') ? photoOf(x) : null, pic = ph ? '<img class="ph" src="' + esc(ph) + '" alt="">' : drawOf(x.name, c.id);
    var l = line != null ? line : lineOf(x), pr = '';
    if (cls === '' && UI.on('prices')) { var cs = cost(x); if (cs != null) pr = '<span class="pr">' + money(cs) + '</span>'; }
    return '<button class="sp-tile ' + cls + '" type="button" style="--c:' + c.c + '" ' + (attrs || '') + '>' + pr + pic + '<b>' + esc(x.name) + '</b>' + (l ? '<small>' + esc(l) + '</small>' : '') + (cls === 'bk' ? '<span class="tk">' + icon('check') + '</span>' : '') + '</button>';
  }
  function nxRow(x, done) {
    var ph = UI.on('photos') ? photoOf(x) : null, cs = UI.on('prices') ? cost(x) : null, l = lineOf(x);
    return '<div class="ui-swipe nx-sw" data-sw="' + x.id + '"' + (done ? ' data-bk="1"' : '') + '><button class="ui-swipe-act" type="button">Delete</button><div class="ui-swipe-row nx-r' + (done ? ' x' : '') + '"><button class="t" type="button" ' + (done ? 'data-unbuy' : 'data-buy') + '="' + x.id + '">' + (ph ? '<img class="ph" src="' + esc(ph) + '" alt="">' : drawOf(x.name, catOf(x.cat).id)) + '<span class="n"><b>' + esc(x.name) + '</b>' + (l ? '<small>' + esc(l) + '</small>' : '') + '</span>' + (cs != null ? '<em>' + money(cs) + '</em>' : '') + '</button><button class="e" type="button" data-bleed data-ed="' + x.id + '"' + (done ? ' data-in="1"' : '') + ' aria-label="Change ' + esc(x.name) + '">' + icon('edit') + '</button></div></div>';
  }
  function nxTotal(it, bk, l) {
    if (!UI.on('prices')) return '';
    var t = Math.round((sum(it) + sum(bk)) * 100) / 100; if (!t && !l.budget) return '';
    return '<div class="nx-tot" data-f="prices"><b>' + money(t) + (bk.length && it.length ? ', ' + money(sum(bk)) + ' in the basket' : ' in all') + '</b>' + (l.budget ? '<span>' + (t > l.budget ? money(t - l.budget) + ' over' : money(l.budget - t) + ' left') + '</span>' : '') + '</div>';
  }
  function rowHtml(x, done) {
    var c = catOf(x.cat), ph = UI.on('photos') ? photoOf(x) : null, cs = UI.on('prices') ? cost(x) : null, l = lineOf(x);
    return '<div class="ui-swipe" data-sw="' + x.id + '"' + (done ? ' data-bk="1"' : '') + '><button class="ui-swipe-act" type="button">Delete</button><div class="ui-swipe-row" style="background:var(--surface)"><button class="sp-row' + (done ? ' done' : '') + '" type="button" ' + (done ? 'data-unbuy' : 'data-buy') + '="' + x.id + '" style="--c:' + c.c + '"><span class="tick">' + (done ? icon('check') : '') + '</span>' + (ph ? '<img class="ph" src="' + esc(ph) + '" alt="">' : '') + '<span class="m"><b>' + esc(x.name) + '</b>' + (l ? '<small>' + esc(l) + '</small>' : '') + '</span>' + (cs != null ? '<span class="v">' + money(cs) + '</span>' : '') + '</button></div></div>';
  }
  var catHead = function (c, sm, extra) { return '<div class="sp-cat-h' + (sm ? ' sm' : '') + '"><em style="background:' + c.c + '">' + (DRAW[c.id] || DRAW.other) + '</em><b>' + c.t + '</b>' + (extra ? '<span>' + extra + '</span>' : '') + '</div>'; };
  function moneyHtml(it, bk, l) {
    if (!UI.on('prices')) return '';
    var all = it.concat(bk), priced = all.filter(function (x) { return cost(x) != null; }).length;
    if (!priced && !l.budget) return '';
    var a = sum(it), b = sum(bk), t = Math.round((a + b) * 100) / 100;
    var h = '<div class="sp-money" data-f="prices"><div class="ui-figures"><div class="ui-figure"><b>' + money(a) + '</b><span>To get</span></div><div class="ui-figure"><b>' + money(b) + '</b><span>In the basket</span></div><div class="ui-figure"><b>' + money(t) + '</b><span>Total</span></div></div>';
    if (l.budget) { var over = t > l.budget; h += '<div class="sp-budget' + (over ? ' over' : '') + '"><div class="ui-progress"><i style="width:' + Math.min(100, Math.round(t / l.budget * 100)) + '%"></i></div><p>' + (over ? '<b>' + money(t - l.budget) + ' over</b> your ' + money(l.budget, true) + ' budget' : money(l.budget - t) + ' left of your ' + money(l.budget, true) + ' budget') + '</p></div>'; }
    if (priced < all.length) { var n = all.length - priced; h += '<p class="sp-note" style="padding:0 16px">' + n + (n === 1 ? ' thing has' : ' things have') + ' no price yet. Hold one to add it.</p>'; }
    return h + '</div>';
  }
  function tilesHtml(it) {
    return groups(it).map(function (g, i) { return catHead(g.cat, true).replace('class="sp-cat-h sm"', 'class="sp-cat-h sm"' + (i === 0 ? ' style="margin-top:4px"' : '')) + '<div class="sp-grid">' + g.items.map(function (x) { return tileHtml(x, '', 'data-buy="' + x.id + '"'); }).join('') + '</div>'; }).join('') +
      (basket().length ? '' : '<p class="sp-hint">Tap a tile when it’s in your basket. Hold one to change it.</p>');
  }
  function rowsHtml(it) { return groups(it).map(function (g, i) { return catHead(g.cat, true).replace('class="sp-cat-h sm"', 'class="sp-cat-h sm"' + (i === 0 ? ' style="margin-top:4px"' : '')) + '<div class="ui-list sp-rows">' + g.items.map(function (x) { return rowHtml(x, false); }).join('') + '</div>'; }).join(''); }
  function emptyHtml() {
    return '<div class="nx-zero">' + pic3('basket') + '<b>Your list is empty</b><p>Type what you need above, a few at once if you like, or tap things below.</p><div class="acts">' +
      '<button class="ui-btn block" type="button" data-tpl="basics" data-f="templates">Start with your weekly basics</button>' +
      '<button class="ui-btn gray block" type="button" data-tool="paste">Paste a list or a recipe</button></div></div>';
  }
  function doneHtml(bk) { return '<div class="nx-zero">' + pic3('shopping-bags') + '<b>Everything’s in the basket</b><p>' + bk.length + (bk.length === 1 ? ' thing' : ' things') + ' ticked off. Finish the shop once you’ve paid.</p><button class="ui-btn block" type="button" id="h-finish2">Finish shop</button></div>'; }
  function basketHtml(bk, l) {
    var card = UI.on('cards') && l.card ? S.cards.filter(function (c) { return c.id === l.card; })[0] : null;
    return '<div class="sp-sec" id="h-bk"><div class="sp-bkh"><h2>In the basket <span>' + bk.length + '</span></h2><div class="acts">' + (card ? '<button class="ui-roundbtn" type="button" id="h-card" data-f="cards" aria-label="Show your ' + esc(card.shop) + ' card">' + CARD + '</button>' : '') + '<button class="ui-btn" type="button" id="h-finish">Finish shop</button></div></div>' +
      (S.view === 'rows' ? '<div class="ui-list sp-rows">' + order(bk).map(function (x) { return rowHtml(x, true); }).join('') + '</div>' : '<div class="sp-grid">' + order(bk).map(function (x) { return tileHtml(x, 'bk', 'data-unbuy="' + x.id + '"'); }).join('') + '</div>') +
      '<p class="sp-hint">Tap one to put it back on your list.</p></div>';
  }
  // things they buy every so often and have not bought for a while
  function dueList() {
    var out = [];
    Object.keys(S.hist).forEach(function (k) {
      var h = S.hist[k], st = stats(h); if (st.n < 3 || st.gap == null || st.gap < 1) return;
      var since = daysAgo(st.last); if (since < Math.max(2, Math.round(st.gap)) || since > st.gap * 4) return;
      if (inList(h.name) || inBasket(h.name)) return;
      out.push({ h: h, st: st, since: since, r: since / st.gap });
    });
    return out.sort(function (a, b) { return b.r - a.r; }).slice(0, 6);
  }
  function dueHtml() {
    if (!UI.on('recent')) return ''; var d = dueList(); if (!d.length) return '';
    return '<div class="sp-sec" data-f="recent"><div class="sp-sh"><h2>Running low?</h2></div><div class="sp-grid">' + d.map(function (x) { return tileHtml({ name: x.h.name, cat: x.h.cat || guess(x.h.name) }, 'off due', 'data-add="' + esc(x.h.name) + '" data-cat="' + (x.h.cat || '') + '"', 'Last ' + when(x.st.last)); }).join('') + '</div><p class="sp-hint">You usually buy these by now. Tap to add them.</p></div>';
  }
  function usualList() {
    var skip = {}; dueList().forEach(function (d) { skip[norm(d.h.name)] = 1; });
    var out = [], seen = {};
    var push = function (name, cat, line, fav) { var k = norm(name); if (seen[k] || skip[k] || inList(name) || inBasket(name)) return; seen[k] = 1; out.push({ name: name, cat: cat || guess(name), line: line, fav: fav }); };
    S.favs.forEach(function (k) { var h = S.hist[k]; if (h) push(h.name, h.cat, everyLine(stats(h).gap) || 'Favourite', true); else if (CANON[k]) push(CANON[k].name, CANON[k].cat, 'Favourite', true); });
    Object.keys(S.hist).map(function (k) { var h = S.hist[k]; return { h: h, st: stats(h) }; }).filter(function (x) { return x.st.n >= 2; }).sort(function (a, b) { return b.st.n - a.st.n || b.st.last - a.st.last; }).forEach(function (x) { push(x.h.name, x.h.cat, everyLine(x.st.gap)); });
    return out.slice(0, 9);
  }
  function usualsHtml() {
    if (!UI.on('recent')) return ''; var u = usualList(); if (!u.length) return '';
    return '<div class="sp-sec" data-f="recent"><div class="sp-sh"><h2>Your usuals</h2><button type="button" data-tool="hist">See all</button></div><div class="sp-grid">' + u.map(function (x) { return tileHtml(x, 'off', 'data-add="' + esc(x.name) + '" data-cat="' + x.cat + '"', x.line || ''); }).join('') + '</div></div>';
  }
  function seasonHtml() {
    if (!S.season) return ''; var m = new Date().getMonth(), names = SEASON[m];
    return '<div class="sp-sec"><div class="sp-sh"><h2>In season in ' + MONTHS[m] + '</h2></div><div class="sp-grid">' + names.map(function (n) { return catTile(n, guess(n)); }).join('') + '</div></div>';
  }
  function catTile(n, cat, line) {
    var on = inList(n), bk = !on && inBasket(n);
    if (on) return tileHtml(on, 'in', 'data-off="' + on.id + '" aria-pressed="true"', lineOf(on) || 'On your list');
    return tileHtml({ name: n, cat: cat }, 'off', 'data-add="' + esc(n) + '" data-cat="' + cat + '"', bk ? 'In the basket' : (line || ''));
  }
  function catalogHtml() {
    if (!S.all) return '';
    var mine = S.mine.filter(function (m) { return !CANON[norm(m.name)]; }), ix = orderOf(L());
    var cats = CATS.slice().sort(function (a, b) { return ix[a.id] - ix[b.id]; });
    return '<div class="sp-sec"><div class="sp-sh"><h2>Everything you can add</h2></div>' + cats.map(function (c) {
      var names = c.items.concat(mine.filter(function (m) { return m.cat === c.id; }).map(function (m) { return m.name; }));
      if (!names.length) return '';
      var open = OPEN[c.id] || names.length <= 6, show = open ? names : names.slice(0, 5), onN = names.filter(function (n) { return inList(n); }).length;
      return catHead(c, false, onN ? onN + ' on your list' : '') + '<div class="sp-grid">' + show.map(function (n) { return catTile(n, c.id); }).join('') + (open ? '' : '<button class="sp-tile more" type="button" data-more="' + c.id + '" aria-label="' + (names.length - 5) + ' more in ' + c.t + '"><b>+' + (names.length - 5) + '</b><small>more</small></button>') + '</div>';
    }).join('') + '</div>';
  }
  function render() {
    var l = L(), it = items(), bk = basket(), many = UI.on('lists') && S.lists.length > 1;
    $('#h-name').textContent = l.name;
    var dot = $('#h-dot'); dot.style.background = LCOLS[l.col || 0]; dot.hidden = !many;
    var bits = [];
    if (it.length) bits.push(bk.length ? it.length + ' of ' + (it.length + bk.length) + ' still to get' : it.length + ' to get');
    else if (bk.length) bits.push('All ' + bk.length + ' in the basket');
    if (!it.length && !bk.length) bits.push('Nothing to get yet');
    $('#nx-eye').hidden = !bk.length; $('#nx-eye').classList.toggle('nx-off', !!S.hideBk); $('#nx-eye').setAttribute('aria-pressed', S.hideBk ? 'true' : 'false');
    $('#h-sub').textContent = bits.join(' · ');
    $('#h-prog').hidden = !bk.length; $('#h-progi').style.width = (bk.length ? Math.round(bk.length / (bk.length + it.length) * 100) : 0) + '%';
    renderTools(); renderSugs(); renderGoes();
    var h = '';
    if (!it.length && bk.length) h += doneHtml(bk);
    else if (!it.length) h += emptyHtml();
    if (it.length || bk.length) {
      var gone = {}; bk.forEach(function (x) { gone[x.id] = 1; });
      h += '<div id="h-tobuy">' + groups(it.concat(S.hideBk ? [] : bk)).map(function (g) { return '<h2 class="nx-band">' + g.cat.t + '</h2>' + g.items.map(function (x) { return nxRow(x, !!gone[x.id]); }).join(''); }).join('') + '</div>' + nxTotal(it, bk, l);
      if (bk.length && it.length) h += '<div class="nx-fin"><button class="ui-btn block gray" type="button" id="h-finish">Finish shop</button></div>';
      h += dueHtml();
    } else h += dueHtml() + usualsHtml() + catalogHtml();
    $('#h-body').innerHTML = h;
    bind();
  }
  function bind() {
    $$('#h-body [data-buy]').forEach(function (b) { var id = b.getAttribute('data-buy'); press(b, function () { buy(id, b); }, function () { openItem(id, false); }); });
    $$('#h-body [data-unbuy]').forEach(function (b) { var id = b.getAttribute('data-unbuy'); press(b, function () { unbuy(id); }, function () { openItem(id, true); }); });
    $$('#h-body [data-add]').forEach(function (b) { b.onclick = function () { addParsed({ name: b.getAttribute('data-add') }, b.getAttribute('data-cat') || null); }; });
    $$('#h-body [data-off]').forEach(function (b) { press(b, function () { remove(b.getAttribute('data-off')); }, function () { openItem(b.getAttribute('data-off'), false); }); });
    $$('#h-body [data-more]').forEach(function (b) { b.onclick = function () { OPEN[b.getAttribute('data-more')] = true; render(); }; });
    $$('#h-body [data-sw]').forEach(function (w) { UI.swipeRow(w, function () { var id = w.getAttribute('data-sw'); if (w.hasAttribute('data-bk')) dropBasket(id); else remove(id); }); });
    $$('#h-body [data-tool]').forEach(function (b) { b.onclick = function () { tool(b.getAttribute('data-tool')); }; });
    $$('#h-body [data-tpl]').forEach(function (b) { b.onclick = function () { openTpls(b.getAttribute('data-tpl')); }; });
    ['#h-finish', '#h-finish2'].forEach(function (s) { var b = $(s); if (b) b.onclick = openFinish; });
    $$('#h-body [data-ed]').forEach(function (b) { b.onclick = function () { openItem(b.getAttribute('data-ed'), b.hasAttribute('data-in')); }; });
    var hc = $('#h-card'); if (hc) hc.onclick = function () { showCard(L().card); };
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

  /* ---------- into the basket, and back ---------- */
  function buy(id, el) {
    var it = items(), i = idx(it, id); if (i < 0) return; var x = it[i];
    var go = function () {
      var j = it.indexOf(x); if (j < 0) return; it.splice(j, 1); x.inAt = Date.now(); basket().push(x);
      histAdd(x.name, x.cat, x.inAt, x.p, L().shop || '', x.pe);
      save(); render();
      UI.toast(it.length ? x.name + ' in the basket · ' + it.length + ' to go' : 'That’s everything on your list', { undo: function () { histDrop(x.name, x.inAt); var b = basket(), k = b.indexOf(x); if (k >= 0) b.splice(k, 1); delete x.inAt; it.splice(Math.min(i, it.length), 0, x); save(); render(); } });
    };
    if (el && !still()) { el.classList.add('go-out'); setTimeout(go, 170); } else go();
  }
  function unbuy(id) {
    var b = basket(), i = idx(b, id); if (i < 0) return; var x = b[i], at = x.inAt;
    b.splice(i, 1); histDrop(x.name, at); delete x.inAt; items().push(x); save(); render();
    UI.toast(x.name + ' is back on your list', { undo: function () { var it = items(), k = it.indexOf(x); if (k >= 0) it.splice(k, 1); x.inAt = at; histAdd(x.name, x.cat, at, x.p, L().shop || '', x.pe); b.splice(Math.min(i, b.length), 0, x); save(); render(); } });
  }
  function remove(id) { var it = items(), i = idx(it, id); if (i < 0) return; var x = it.splice(i, 1)[0]; save(); render(); UI.toast(x.name + ' taken off', { undo: function () { it.splice(i, 0, x); save(); render(); } }); }
  function dropBasket(id) { var b = basket(), i = idx(b, id); if (i < 0) return; var x = b.splice(i, 1)[0]; histDrop(x.name, x.inAt); save(); render(); UI.toast(x.name + ' taken out', { undo: function () { histAdd(x.name, x.cat, x.inAt, x.p, L().shop || '', x.pe); b.splice(i, 0, x); save(); render(); } }); }

  /* ---------- adding ---------- */
  // one thing onto a list: new, or more of what is already there
  function addOne(p, cat, lid) {
    lid = lid || S.cur; var name = canonName(p.name); if (!name) return null;
    var had = inList(name, lid);
    if (had) {
      var was = { q: had.q, u: had.u, sz: had.sz, amt: had.amt, note: had.note };
      if (p.q != null) {
        if (had.q != null && (had.u || '') === (p.u || '')) had.q = Math.round((had.q + p.q) * 100) / 100; else { had.q = p.q; had.u = p.u || ''; had.sz = p.sz || ''; }
        had.amt = fmtAmt(had.q, had.u, had.sz); if (p.note) had.note = p.note; return { x: had, was: was, lid: lid };
      }
      if (p.note && p.note !== had.note) { had.note = p.note; return { x: had, was: was, lid: lid }; }
      return { x: had, dup: true, lid: lid };
    }
    var lp = lastPrice(name);
    var x = { id: uid(), name: name, cat: cat || guess(name), q: p.q != null ? p.q : null, u: p.q != null ? (p.u || '') : '', sz: p.q != null ? (p.sz || '') : '', amt: '', note: p.note || '', p: lp ? lp.v : null, pe: !!(lp && lp.pe), at: Date.now() };
    x.amt = x.q != null ? fmtAmt(x.q, x.u, x.sz) : (p.text || '');
    items(lid).push(x); remember(name, x.cat);
    return { x: x, isNew: true, lid: lid };
  }
  function undoAdds(rs) { rs.slice().reverse().forEach(function (r) { if (r.isNew) { var a = items(r.lid), i = a.indexOf(r.x); if (i >= 0) a.splice(i, 1); } else if (r.was) { Object.keys(r.was).forEach(function (k) { r.x[k] = r.was[k]; }); } }); }
  function told(rs) {
    if (!rs.length) return;
    if (rs.length === 1) {
      var r = rs[0];
      if (r.dup) { UI.toast(r.x.name + ' is already on your list'); return; }
      UI.toast(r.isNew ? r.x.name + ' added' : r.x.name + ': now ' + (lineOf(r.x) || 'changed'), { undo: function () { undoAdds(rs); save(); render(); } });
      if (r.isNew) showGoes(r.x.name);
      return;
    }
    var n = rs.filter(function (r) { return !r.dup; }).length;
    if (!n) UI.toast('They’re all on your list already'); else UI.toast(n + (n === 1 ? ' thing' : ' things') + ' added', { undo: function () { undoAdds(rs); save(); render(); } });
  }
  function addParsed(p, cat) { var r = addOne(p, cat); if (!r) return; save(); render(); told([r]); }
  function addText(text) {
    var ps = splitMany(text).map(parseLine).filter(Boolean); if (!ps.length) return;
    var rs = ps.map(function (p) { return addOne(p); }).filter(Boolean);
    save(); render(); told(rs);
  }

  /* ---------- typing: suggestions as they type ---------- */
  function pool() {
    var seen = {}, out = [];
    var push = function (n, c, w) { var k = norm(n); if (!k || seen[k]) return; seen[k] = 1; out.push({ name: n, cat: c || guess(n), w: w, k: k }); };
    Object.keys(S.hist).forEach(function (k) { var h = S.hist[k]; push(h.name, h.cat, 10 + arr(h.d).length); });
    S.mine.forEach(function (m) { push(m.name, m.cat, 5); });
    CATS.forEach(function (c) { c.items.forEach(function (n) { push(n, c.id, 1); }); });
    Object.keys(EXTRA).forEach(function (n) { push(n, EXTRA[n], 0); });
    return out;
  }
  function matches(k) {
    if (!k) return [];
    return pool().map(function (x) { var s = x.k.indexOf(k) === 0 ? 3 : x.k.split(' ').some(function (w) { return w.indexOf(k) === 0; }) ? 2 : x.k.indexOf(k) > 0 ? 1 : 0; return { x: x, s: s }; })
      .filter(function (o) { return o.s && !inList(o.x.name); })
      .sort(function (a, b) { return b.s - a.s || b.x.w - a.x.w || a.x.name.length - b.x.name.length; }).map(function (o) { return o.x; });
  }
  function renderSugs() {
    var t = $('#h-in').value.trim(), go = $('#h-go'), sg = $('#h-sugs');
    go.classList.toggle('soft', !t); go.innerHTML = t ? icon('add') : PASTE; go.setAttribute('aria-label', t ? 'Add' : 'Add several at once');
    $('#h-tools').hidden = !!t; sg.hidden = !t;
    if (!t) { sg.innerHTML = ''; return; }
    var h = '', many = splitMany(t);
    if (many.length > 1) {
      var names = many.map(parseLine).filter(Boolean).map(function (p) { return canonName(p.name); });
      h = '<button type="button" class="many" data-many="1">' + icon('add') + '<span>Add ' + names.length + ' things: ' + esc(names.join(', ')) + '</span></button>';
    } else {
      var um = t.match(/^(\\d+(?:\\.\\d+)?)\\s*([a-z]*)$/i);
      if (um) {
        var w = um[2].toLowerCase(), q = +um[1];
        var us = w ? UNITS.filter(function (u) { return u[0] !== 'dozen' && (u[0].indexOf(w) === 0 || new RegExp('^(?:' + u[1] + ')$', 'i').test(w)); }).slice(0, 5) : ['pack', 'bag', 'bottle', 'kg', 'g'].map(function (id) { return UNITS.filter(function (u) { return u[0] === id; })[0]; });
        h = us.map(function (u) { var lab = fmtAmt(q, u[0], ''); return '<button type="button" data-fill="' + esc(lab) + ' "><span>' + esc(lab) + ' <i>of…</i></span></button>'; }).join('');
      } else {
        var p = parseLine(t);
        if (p) {
          var k = norm(p.name), pre = p.q != null ? fmtAmt(p.q, p.u, p.sz) + ' ' : '', have = inList(p.name);
          if (have) h += '<button type="button" class="have" data-open="' + have.id + '"><em style="background:' + catOf(have.cat).c + '"></em><span>' + esc(have.name) + ' is on your list' + (have.amt ? ' · ' + esc(have.amt) : '') + '</span></button>';
          var m = matches(k).slice(0, have ? 3 : 4);
          h += m.map(function (x) { return '<button type="button" data-s="' + esc(x.name) + '" data-c="' + x.cat + '"><em style="background:' + catOf(x.cat).c + '"></em><span>' + (pre ? '<i>' + esc(pre) + '</i>' : '') + esc(x.name) + '</span></button>'; }).join('');
          if (!have && !m.some(function (x) { return x.k === k; })) h += '<button type="button" data-s="' + esc(p.name) + '" data-c=""><em style="background:' + catOf(guess(p.name)).c + '"></em><span>Add “' + esc(pre) + esc(p.name) + '”</span></button>';
        }
      }
    }
    sg.innerHTML = h;
    var clear = function () { $('#h-in').value = ''; renderSugs(); renderGoes(); };
    $$('#h-sugs [data-many]').forEach(function (b) { b.onclick = function () { var v = $('#h-in').value; clear(); addText(v); }; });
    $$('#h-sugs [data-fill]').forEach(function (b) { b.onclick = function () { var i = $('#h-in'); i.value = b.getAttribute('data-fill'); i.focus(); renderSugs(); }; });
    $$('#h-sugs [data-open]').forEach(function (b) { b.onclick = function () { var id = b.getAttribute('data-open'); clear(); openItem(id, false); }; });
    $$('#h-sugs [data-s]').forEach(function (b) { b.onclick = function () { var p = parseLine($('#h-in').value) || {}; clear(); addParsed({ name: b.getAttribute('data-s'), q: p.q, u: p.u, sz: p.sz, note: p.note }, b.getAttribute('data-c') || null); $('#h-in').focus(); }; });
  }
  $('#h-in').oninput = function () { renderSugs(); renderGoes(); };
  $('#h-form').onsubmit = function (e) { e.preventDefault(); submitAdd(); };
  function submitAdd() {
    var v = $('#h-in').value;
    if (!v.trim()) { openPaste(); return; }
    var many = splitMany(v);
    if (many.length === 1) { var p = parseLine(v); if (p) { var m = matches(norm(p.name))[0]; if (m && m.k.indexOf(norm(p.name)) === 0 && m.name.length - p.name.length <= 3) p.name = m.name; $('#h-in').value = ''; renderSugs(); addParsed(p, m && m.name === p.name ? m.cat : null); return; } }
    $('#h-in').value = ''; renderSugs(); addText(v);
  }
  $('#h-go').onclick = submitAdd;

  /* ---------- what goes with it ---------- */
  function showGoes(name) {
    if (!S.goes) return; var list = PAIRS[norm(name)];
    var out = list ? list.filter(function (n) { return !inList(n) && !inBasket(n); }).slice(0, 4) : [];
    GOES = out.length ? { name: canonName(name), list: out } : null; renderGoes();
  }
  function renderGoes() {
    var el = $('#h-goes'); if (!GOES || $('#h-in').value.trim()) { el.innerHTML = ''; return; }
    var rest = GOES.list.filter(function (n) { return !inList(n) && !inBasket(n); }); if (!rest.length) { GOES = null; el.innerHTML = ''; return; }
    el.innerHTML = '<div class="sp-goes"><div class="sp-goes-h"><span>Goes well with <b>' + esc(GOES.name) + '</b></span><button type="button" id="g-x" aria-label="Hide these ideas">' + icon('close') + '</button></div><div class="ui-chips">' + rest.map(function (n) { return '<button class="ui-chip" type="button" data-g="' + esc(n) + '"><em style="background:' + catOf(guess(n)).c + '"></em>' + esc(n) + '</button>'; }).join('') + '</div></div>';
    $('#g-x').onclick = function () { GOES = null; renderGoes(); };
    $$('#h-goes [data-g]').forEach(function (b) { b.onclick = function () { var r = addOne({ name: b.getAttribute('data-g') }); if (!r) return; save(); render(); UI.toast(r.x.name + ' added', { undo: function () { undoAdds([r]); save(); render(); } }); }; });
  }

  /* ---------- the row of tools ---------- */
  function renderTools() {
    var t = [['paste', 'Paste a list', PASTE, ''], ['hist', 'Your usuals', icon('history'), 'recent'], ['tpl', 'Ready-made lists', icon('list'), 'templates'], ['trips', 'Your shops', icon('chart'), 'prices'], ['cards', 'Loyalty cards', CARD, 'cards'], ['copy', 'Send the list', icon('share'), '']];
    var l = L(), c = UI.on('cards') && l.card ? S.cards.filter(function (k) { return k.id === l.card; })[0] : null;
    $('#nx-tools').innerHTML = (c ? '<button class="ui-row" type="button" data-nxt="card" data-f="cards">' + CARD + '<span class="ui-row-main"><span class="ui-row-title">Show your ' + esc(c.shop) + ' card</span></span></button>' : '') + t.concat([['set', 'Settings', icon('settings'), '']]).map(function (x) { return '<button class="ui-row" type="button" data-nxt="' + x[0] + '"' + (x[3] ? ' data-f="' + x[3] + '"' : '') + '>' + x[2] + '<span class="ui-row-main"><span class="ui-row-title">' + x[1] + '</span></span></button>'; }).join('');
    $$('#nx-tools [data-nxt]').forEach(function (b) { b.onclick = function () { var k = b.getAttribute('data-nxt'); UI.close('sh-more'); setTimeout(function () { if (k === 'set') { renderSet(); UI.push('set'); } else if (k === 'card') showCard(L().card); else tool(k); }, 260); }; });
  }
  function tool(id) {
    if (id === 'paste') openPaste();
    else if (id === 'hist') { renderHist(); UI.push('hist'); }
    else if (id === 'tpl') openTpls();
    else if (id === 'trips') { renderTrips(); UI.push('trips'); }
    else if (id === 'cards') { renderCards(); UI.push('cards'); }
    else if (id === 'copy') copyList();
  }

  /* ---------- finishing a shop ---------- */
  function recentShops() { var seen = {}, out = []; S.lists.forEach(function (l) { if (l.shop && !seen[l.shop.toLowerCase()]) { seen[l.shop.toLowerCase()] = 1; out.push(l.shop); } }); S.trips.forEach(function (t) { if (t.shop && !seen[t.shop.toLowerCase()]) { seen[t.shop.toLowerCase()] = 1; out.push(t.shop); } }); return out.slice(0, 6); }
  var FN = null;
  function openFinish() {
    var l = L(), bk = basket(), it = items(); if (!bk.length) { UI.toast('Nothing in the basket yet'); return; }
    var shops = recentShops(), shop0 = l.shop || ((S.trips.filter(function (t) { return t.list === l.id && t.shop; })[0] || {}).shop) || '', est = sum(bk);
    FN = { keep: true };
    $('#fn-body').innerHTML = '<div class="sp-fin">' + RECEIPT + '<div><b>' + bk.length + (bk.length === 1 ? ' thing' : ' things') + '</b><small>in the basket from ' + esc(l.name) + '</small></div></div>' +
      '<span class="sp-lab">Where you shopped</span><input enterkeyhint="done" class="ui-input" id="fn-shop" type="text" maxlength="40" placeholder="The shop’s name, if you like" value="' + esc(shop0) + '">' +
      (shops.length ? '<div class="ui-chips" style="margin-top:10px" id="fn-shops">' + shops.map(function (s) { return '<button class="ui-chip' + (s === shop0 ? ' on' : '') + '" type="button" data-shop="' + esc(s) + '">' + esc(s) + '</button>'; }).join('') + '</div>' : '') +
      '<div id="fn-spent-sec" data-f="prices"><span class="sp-lab">What you spent</span><div class="sp-big"><span>' + S.cur$ + '</span><input enterkeyhint="done" id="fn-spent" type="text" inputmode="decimal" placeholder="0.00" aria-label="What you spent"></div>' + (est ? '<p class="sp-note">About ' + money(est) + ' from your prices. <button type="button" id="fn-use">Use it</button></p>' : '<p class="sp-note">From your receipt, if you like.</p>') + '</div>' +
      (it.length ? '<div class="ui-list sp-inlist" style="margin-top:22px"><div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Keep what you didn’t get</span><span class="ui-row-sub">' + it.length + (it.length === 1 ? ' thing stays' : ' things stay') + ' on your list</span></span><button class="ui-switch" type="button" role="switch" id="fn-keep" aria-label="Keep what you didn’t get"></button></div></div>' : '') +
      '<div style="height:12px"></div>';
    $$('#fn-shops [data-shop]').forEach(function (b) { b.onclick = function () { $('#fn-shop').value = b.getAttribute('data-shop'); $$('#fn-shops .ui-chip').forEach(function (c) { c.classList.toggle('on', c === b); }); }; });
    var u = $('#fn-use'); if (u) u.onclick = function () { $('#fn-spent').value = est.toFixed(2); };
    var k = $('#fn-keep'); if (k) { UI.sw(k, true); k.onclick = function () { FN.keep = !FN.keep; UI.sw(k, FN.keep); }; }
    UI.sheet('sh-finish');
  }
  $('#fn-go').onclick = function () {
    var shop = ($('#fn-shop').value || '').trim().slice(0, 40), sp = UI.on('prices') ? readMoney($('#fn-spent').value) : null;
    if (sp !== null && isNaN(sp)) { UI.need('#fn-spent', 'Type what you spent, like 42.50'); return; }
    finish({ shop: shop, spent: sp, keep: FN ? FN.keep : true });
  };
  function finish(o) {
    var l = L(), bk = basket().slice(), it = items().slice();
    var trip = { id: uid(), d: Date.now(), list: l.id, ln: l.name, shop: o.shop || '', n: bk.length, spent: o.spent != null ? o.spent : null, items: bk.map(function (x) { return x.name; }).slice(0, 80) };
    var hadShop = l.shop;
    S.trips.unshift(trip); if (S.trips.length > 400) S.trips.length = 400;
    S.basket[l.id] = []; if (!o.keep) S.items[l.id] = [];
    if (o.shop && !l.shop) l.shop = o.shop;
    save(); UI.close('sh-finish'); render();
    UI.toast('Shop finished' + (trip.spent != null ? ' · ' + money(trip.spent) : ''), { undo: function () { var i = S.trips.indexOf(trip); if (i >= 0) S.trips.splice(i, 1); S.basket[l.id] = bk; S.items[l.id] = it; l.shop = hadShop; save(); render(); } });
  }
  // a basket left from a shop more than half a day ago was paid for: it is finished by itself
  (function () {
    var now = Date.now(), n = 0;
    S.lists.forEach(function (l) {
      var bk = basket(l.id); if (!bk.length) return;
      var last = Math.max.apply(null, bk.map(function (x) { return x.inAt || 0; }));
      if (now - last < 12 * 3600000) return;
      var est = sum(bk);
      S.trips.unshift({ id: uid(), d: last, list: l.id, ln: l.name, shop: l.shop || '', n: bk.length, spent: UI.on('prices') && est ? est : null, est: true, items: bk.map(function (x) { return x.name; }) });
      S.basket[l.id] = []; n += bk.length;
    });
    if (n) { save(); setTimeout(function () { UI.toast('Your last shop was finished: ' + n + (n === 1 ? ' thing' : ' things')); }, 700); }
  })();

  /* ---------- copying the list ---------- */
  function listText() {
    var l = L(), it = items(), lines = [l.name];
    groups(it).forEach(function (g) { lines.push('', g.cat.t); g.items.forEach(function (x) { lines.push('- ' + x.name + (x.amt ? ' (' + x.amt + ')' : '') + (x.note ? ', ' + x.note : '')); }); });
    if (UI.on('prices')) { var t = sum(it); if (t) lines.push('', 'About ' + money(t)); }
    return it.length ? lines.join('\\n') : l.name + ': nothing to get';
  }
  function copyList() {
    var txt = listText(), show = function () { $('#tx-text').value = txt; UI.sheet('sh-text'); };
    try { navigator.clipboard.writeText(txt).then(function () { UI.toast('Copied, ready to paste and send'); }, show); } catch (e) { show(); }
  }
  $('#tx-copy').onclick = function () { var t = $('#tx-text'); t.focus(); t.select(); var ok = false; try { ok = document.execCommand('copy'); } catch (e) { ok = false; } UI.toast(ok ? 'Copied' : 'Select the text and copy it'); };

  /* ---------- one thing ---------- */
  var IT = null, IF = null;
  var UCH = [['', 'Each'], ['g', 'g'], ['kg', 'kg'], ['ml', 'ml'], ['l', 'Litres'], ['pint', 'Pints'], ['pack', 'Packs'], ['bag', 'Bags'], ['bottle', 'Bottles'], ['tin', 'Tins'], ['jar', 'Jars'], ['box', 'Boxes'], ['loaf', 'Loaves'], ['bunch', 'Bunches']];
  var STEP = { g: 100, kg: 0.5, ml: 100, l: 0.5 }, START = { g: 500, kg: 1, ml: 500, l: 1 };
  function openItem(id, inBk) {
    var a = inBk ? basket() : items(), x = a.filter(function (y) { return y.id === id; })[0]; if (!x) return;
    IT = { x: x, bk: !!inBk, cat0: x.cat, ph0: photoOf(x) };
    IF = { q: x.q, u: x.u || '', sz: x.sz || '', text: x.q == null ? (x.amt || '') : '', note: x.note || '', cat: x.cat, ph: photoOf(x), fav: S.favs.indexOf(norm(x.name)) >= 0, pe: x.p != null ? !!x.pe : !!(x.u && UNIT[x.u] && UNIT[x.u].count && x.q > 1) };
    $('#i-t').textContent = x.name;
    var others = inBk ? [] : S.lists.filter(function (l) { return l.id !== S.cur; }), lp = lastPrice(x.name);
    $('#i-body').innerHTML = '<div id="i-photo-sec" data-f="photos"><div class="sp-phrow" id="i-ph"></div></div>' +
      '<span class="sp-lab">Name</span><input enterkeyhint="done" class="ui-input" id="i-name" type="text" maxlength="40" aria-label="Name" value="' + esc(x.name) + '">' +
      '<span class="sp-lab">How many</span><div class="sp-qty"><div class="ui-stepper"><button type="button" id="i-minus" aria-label="Fewer">' + icon('minus') + '</button><span id="i-q"></span><button type="button" id="i-plus" aria-label="More">' + icon('add') + '</button></div><small id="i-qs"></small></div>' +
      '<div class="ui-chips scroll sp-units" id="i-units"></div>' +
      '<input enterkeyhint="done" class="ui-input" id="i-amt" type="text" maxlength="30" placeholder="Or say it: a big one, enough for four" style="margin-top:10px" value="' + esc(IF.text) + '" aria-label="How much, in your words">' +
      '<div id="i-spec-sec"><span class="sp-lab">Which one?</span><div class="ui-chips sp-specs" id="i-specs"></div></div>' +
      '<span class="sp-lab">Note</span><input enterkeyhint="done" class="ui-input" id="i-note" type="text" maxlength="80" placeholder="The ripe ones, the big bag…" value="' + esc(IF.note) + '" aria-label="Note">' +
      '<div id="i-price-sec" data-f="prices"><span class="sp-lab" id="i-plab">Price</span><div class="sp-price"><span class="cur">' + S.cur$ + '</span><input enterkeyhint="done" class="ui-input" id="i-p" type="text" inputmode="decimal" placeholder="0.00" aria-label="Price" value="' + (x.p != null ? x.p.toFixed(2) : '') + '"></div><div class="ui-seg sp-pe" id="i-pe"><button type="button" data-v="0">For all of it</button><button type="button" data-v="1" id="i-pe1">Each</button></div>' + (lp ? '<p class="sp-was">Last time <b>' + priceWord(lp.v, lp.pe) + '</b>' + (lp.shop ? ' at ' + esc(lp.shop) : '') + ', ' + dateLine(lp.d) + '</p>' : '') + '</div>' +
      '<span class="sp-lab">Aisle</span><div class="ui-chips sp-cats" id="i-cats"></div>' +
      '<div id="i-fav-sec" data-f="recent"><div class="ui-list sp-inlist" style="margin-top:20px"><div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">One of your usuals</span><span class="ui-row-sub">Kept at the top of your usuals</span></span><button class="ui-switch" type="button" role="switch" id="i-fav" aria-label="One of your usuals"></button></div></div></div>' +
      (others.length ? '<div id="i-move-sec" data-f="lists"><span class="sp-lab">Move it to another list</span><div class="ui-chips sp-move" id="i-move">' + others.map(function (l) { return '<button class="ui-chip" type="button" data-mv="' + l.id + '"><em style="background:' + LCOLS[l.col || 0] + '"></em>' + esc(l.name) + '</button>'; }).join('') + '</div></div>' : '') +
      '<div class="sp-btns"><button class="ui-btn block" type="button" id="i-buy">' + (inBk ? 'Put it back on the list' : 'It’s in the basket') + '</button><button class="ui-btn gray block" type="button" id="i-del" style="color:var(--bad)">' + (inBk ? 'Take it out of the basket' : 'Take it off the list') + '</button></div><div style="height:12px"></div>';
    paintPhoto(); paintQty(); paintSpecs(); paintCats(); UI.sw($('#i-fav'), IF.fav);
    $('#i-name').oninput = paintSpecs;
    $('#i-amt').oninput = function () { if (this.value.trim()) { IF.text = this.value.trim(); IF.q = null; } else IF.text = ''; paintQty(); };
    $('#i-note').oninput = function () { IF.note = this.value; paintSpecs(); };
    $('#i-minus').onclick = function () { if (IF.q == null) return; var st = STEP[IF.u] || 1, q = Math.round((IF.q - st) * 100) / 100; IF.q = q > 0 ? q : null; if (IF.q == null) IF.sz = ''; paintQty(); };
    $('#i-plus').onclick = function () { var st = STEP[IF.u] || 1; IF.q = IF.q == null ? (START[IF.u] || 1) : Math.round((IF.q + st) * 100) / 100; IF.text = ''; $('#i-amt').value = ''; paintQty(); };
    $('#i-fav').onclick = function () { IF.fav = !IF.fav; UI.sw(this, IF.fav); };
    $$('#i-move [data-mv]').forEach(function (b) { b.onclick = function () { var r = readItem(); if (!r) return; applyItem(r); moveItem(b.getAttribute('data-mv')); }; });
    $('#i-buy').onclick = function () { var r = readItem(); if (!r) return; applyItem(r); save(); UI.close('sh-item'); if (IT.bk) unbuy(IT.x.id); else buy(IT.x.id, null); };
    $('#i-del').onclick = function () { var id = IT.x.id; UI.close('sh-item'); if (IT.bk) dropBasket(id); else remove(id); };
    UI.sheet('sh-item');
  }
  function paintPhoto() {
    var c = catOf(IF.cat), can = !!(host && host.photo), el = $('#i-ph');
    $('#i-photo-sec').hidden = !can && !IF.ph;
    el.innerHTML = (IF.ph ? '<img src="' + esc(IF.ph) + '" alt="Your photo of it">' : '<span class="ph0" style="background:' + c.c + '">' + drawOf($('#i-name') ? $('#i-name').value : IT.x.name, c.id) + '</span>') +
      '<div class="t"><p>' + (IF.ph ? 'Your photo shows each time it’s on your list.' : 'A photo helps whoever is shopping get the right one.') + '</p><div class="acts">' +
      (can ? '<button class="ui-btn gray" type="button" id="i-snap">' + (IF.ph ? 'Change it' : 'Add a photo') + '</button>' : '') +
      (IF.ph ? '<button class="ui-btn plain" type="button" id="i-unph" style="color:var(--bad)">Remove</button>' : '') + '</div></div>';
    var sn = $('#i-snap'); if (sn) sn.onclick = async function () { var p = null; try { p = await host.photo(); } catch (e) { p = null; } if (p && p.thumb) { IF.ph = p.thumb; paintPhoto(); } };
    var un = $('#i-unph'); if (un) un.onclick = function () { IF.ph = null; paintPhoto(); };
  }
  function paintQty() {
    var short = IF.u && UNIT[IF.u] && UNIT[IF.u].short;
    $('#i-q').textContent = IF.q != null ? (short ? String(Math.round(IF.q * 100) / 100) : fmtNum(IF.q)) : '–';
    $('#i-minus').disabled = IF.q == null;
    $('#i-qs').textContent = IF.q != null ? (IF.u ? (short ? IF.u : (IF.q <= 1 ? IF.u : plural(IF.u))) : 'each') : (IF.text ? 'As you said it' : 'No amount');
    $('#i-units').innerHTML = UCH.map(function (u) { return '<button class="ui-chip' + (IF.q != null && IF.u === u[0] ? ' on' : '') + '" type="button" data-u="' + u[0] + '">' + u[1] + '</button>'; }).join('');
    $$('#i-units [data-u]').forEach(function (b) { b.onclick = function () { var u = b.getAttribute('data-u'); if (IF.q == null || (UNIT[IF.u] && UNIT[IF.u].short) !== (UNIT[u] && UNIT[u].short)) IF.q = START[u] || 1; IF.u = u; IF.sz = ''; IF.text = ''; $('#i-amt').value = ''; paintQty(); }; });
    var count = IF.q != null && (!IF.u || (UNIT[IF.u] && UNIT[IF.u].count)) && IF.q > 1;
    $('#i-pe').hidden = !count; if (!count) IF.pe = false;
    $('#i-pe1').textContent = count ? 'Each, for ' + fmtNum(IF.q) : 'Each';
    $$('#i-pe [data-v]').forEach(function (b) { b.classList.toggle('on', (b.getAttribute('data-v') === '1') === !!IF.pe); b.onclick = function () { IF.pe = b.getAttribute('data-v') === '1'; paintQty(); }; });
    $('#i-plab').textContent = count ? (IF.pe ? 'Price for one' : 'Price for all ' + fmtNum(IF.q)) : (IF.q != null && IF.u ? 'Price for ' + fmtAmt(IF.q, IF.u, '') : 'Price');
  }
  function paintSpecs() {
    var list = SPEC[norm($('#i-name').value)] || [], note = ($('#i-note').value || '').trim();
    $('#i-spec-sec').hidden = !list.length;
    $('#i-specs').innerHTML = list.map(function (s) { return '<button class="ui-chip' + (note.toLowerCase() === s.toLowerCase() ? ' on' : '') + '" type="button" data-sp="' + esc(s) + '">' + esc(s) + '</button>'; }).join('');
    $$('#i-specs [data-sp]').forEach(function (b) { b.onclick = function () { var s = b.getAttribute('data-sp'), n = $('#i-note'); n.value = n.value.trim().toLowerCase() === s.toLowerCase() ? '' : s; IF.note = n.value; paintSpecs(); }; });
  }
  function paintCats() {
    $('#i-cats').innerHTML = CATS.map(function (c) { return '<button class="ui-chip' + (IF.cat === c.id ? ' on' : '') + '" type="button" data-c="' + c.id + '"><em style="background:' + c.c + '"></em>' + c.t + '</button>'; }).join('');
    $$('#i-cats [data-c]').forEach(function (b) { b.onclick = function () { IF.cat = b.getAttribute('data-c'); paintCats(); paintPhoto(); }; });
  }
  function readItem() {
    var n = canonName($('#i-name').value); if (!n) { UI.need('#i-name', 'Type what it is'); return null; }
    var p = IT.x.p;
    if (UI.on('prices')) { p = readMoney($('#i-p').value); if (p !== null && isNaN(p)) { UI.need('#i-p', 'Type a price, like 1.25'); return null; } }
    return { name: n, p: p };
  }
  function applyItem(r) {
    var x = IT.x, k = norm(r.name);
    x.name = r.name; x.cat = IF.cat; x.note = $('#i-note').value.trim().slice(0, 80); x.p = r.p; x.pe = !!IF.pe;
    var t = $('#i-amt').value.trim();
    if (t) { var a = parseAmt(t); x.q = a.q; x.u = a.u; x.sz = a.sz; x.amt = a.q != null ? fmtAmt(a.q, a.u, a.sz) : a.text; }
    else { x.q = IF.q; x.u = IF.q != null ? IF.u : ''; x.sz = IF.q != null ? IF.sz : ''; x.amt = IF.q != null ? fmtAmt(x.q, x.u, x.sz) : ''; }
    if (IF.cat !== IT.cat0) S.aisle[k] = IF.cat;
    if (IF.ph !== IT.ph0 || IF.ph) { if (IF.ph) S.photos[k] = IF.ph; else delete S.photos[k]; var ks = Object.keys(S.photos); if (ks.length > 60) delete S.photos[ks[0]]; }
    var fi = S.favs.indexOf(k); if (IF.fav && fi < 0) S.favs.push(k); if (!IF.fav && fi >= 0) S.favs.splice(fi, 1);
    remember(x.name, x.cat);
  }
  $('#i-save').onclick = function () { var r = readItem(); if (!r) return; applyItem(r); save(); UI.close('sh-item'); render(); UI.toast('Saved'); };
  function moveItem(lid) {
    var it = items(), i = idx(it, IT.x.id); if (i < 0) return; var x = it.splice(i, 1)[0], to = S.lists.filter(function (l) { return l.id === lid; })[0];
    items(lid).push(x); save(); UI.close('sh-item'); render();
    UI.toast('Moved to ' + to.name, { undo: function () { var b = items(lid), j = b.indexOf(x); if (j >= 0) b.splice(j, 1); it.splice(i, 0, x); save(); render(); } });
  }

  /* ---------- your lists ---------- */
  function switchTo(id) { S.cur = id; GOES = null; OPEN = {}; save(); render(); }
  function renderLists() {
    $('#l-body').innerHTML = '<div class="sp-lcards">' + S.lists.map(function (l) {
      var it = items(l.id).length, bk = basket(l.id).length, tot = it + bk;
      return '<button class="sp-lcard' + (l.id === S.cur ? ' on' : '') + '" type="button" data-l="' + l.id + '" style="--c:' + LCOLS[l.col || 0] + '"><em>' + picOf(l.pic) + '</em><b>' + esc(l.name) + '</b><small>' + (it ? it + ' to get' : 'Nothing to get') + (bk ? ' · ' + bk + ' in the basket' : '') + '</small><div class="ui-progress"><i style="width:' + (tot ? Math.round(bk / tot * 100) : 0) + '%"></i></div></button>';
    }).join('') + '<button class="sp-lnew" type="button" id="l-new">' + icon('add') + 'New list</button></div>' +
      '<button class="ui-btn gray block" type="button" id="l-tpl" data-f="templates" style="margin-top:14px">Start one from a ready-made list</button>' +
      '<p class="sp-note" style="margin-top:12px">Tap a list to switch to it. Tap the one you’re on, or hold any, to change it.</p>';
    $$('#l-body [data-l]').forEach(function (b) { var id = b.getAttribute('data-l'); press(b, function () { if (S.cur === id) { openList(id); return; } switchTo(id); renderLists(); UI.close('sh-lists'); }, function () { openList(id); }); });
    $('#l-new').onclick = function () { openList(null); };
    $('#l-tpl').onclick = function () { openTpls(); };
  }

  /* ---------- one list ---------- */
  var LE = null;
  function openList(id) {
    var l = id ? S.lists.filter(function (x) { return x.id === id; })[0] : null;
    LE = { id: id, col: l ? (l.col || 0) : S.lists.length % LCOLS.length, pic: l ? (l.pic || 'cart') : 'cart', card: l ? (l.card || '') : '', order: (l && Array.isArray(l.order) && l.order.length ? l.order : CATS.map(function (c) { return c.id; })).slice() };
    CATS.forEach(function (c) { if (LE.order.indexOf(c.id) < 0) LE.order.push(c.id); });
    $('#le-t').textContent = l ? 'This list' : 'New list';
    $('#le-body').innerHTML = '<span class="sp-lab">Name</span><input enterkeyhint="done" class="ui-input" id="le-name" type="text" maxlength="30" placeholder="Big shop, Party, Chemist…" aria-label="Name" value="' + esc(l ? l.name : '') + '">' +
      '<div data-f="lists"><span class="sp-lab">Colour</span><div class="sp-cols" id="le-cols"></div><span class="sp-lab">Picture</span><div class="sp-pics" id="le-pics"></div></div>' +
      '<span class="sp-lab">Where you shop</span><input enterkeyhint="done" class="ui-input" id="le-shop" type="text" maxlength="40" placeholder="The shop’s name, if you like" aria-label="Where you shop" value="' + esc(l ? l.shop || '' : '') + '">' +
      '<div id="le-budget-sec" data-f="prices"><span class="sp-lab">Budget for a shop</span><div class="sp-price"><span class="cur">' + S.cur$ + '</span><input enterkeyhint="done" class="ui-input" id="le-budget" type="text" inputmode="decimal" placeholder="No budget" aria-label="Budget" value="' + (l && l.budget ? l.budget : '') + '"></div><p class="sp-note">Your total shows against it as you go round.</p></div>' +
      '<div id="le-card-sec" data-f="cards"><span class="sp-lab">Loyalty card</span><div class="ui-chips" id="le-card"></div></div>' +
      '<span class="sp-lab">Your shop’s aisle order</span><p class="sp-note" style="margin:0 0 10px">Put the aisles in the order you walk round, and your list follows it.</p><div class="sp-order" id="le-order"></div><button class="ui-btn plain" type="button" id="le-reset" style="margin-top:6px">Back to the usual order</button>' +
      '<div class="sp-btns">' + (l ? '<button class="ui-btn gray block" type="button" id="le-tpl" data-f="templates">Save it to use again</button>' : '') + (l && S.lists.length > 1 ? '<button class="ui-btn gray block" type="button" id="le-del" style="color:var(--bad)">Delete this list</button>' : '') + '</div><div style="height:12px"></div>';
    paintLE(); paintOrder();
    $('#le-reset').onclick = function () { LE.order = CATS.map(function (c) { return c.id; }); paintOrder(); UI.toast('Back to the usual order'); };
    var t = $('#le-tpl'); if (t) t.onclick = function () { saveTpl(l); };
    var d = $('#le-del'); if (d) d.onclick = function () { deleteList(l); };
    UI.sheet('sh-list');
  }
  function paintLE() {
    $('#le-cols').innerHTML = LCOLS.map(function (c, i) { return '<button type="button" data-i="' + i + '" aria-label="Colour ' + (i + 1) + '" style="background:' + c + '"' + (LE.col === i ? ' class="on"' : '') + '></button>'; }).join('');
    $('#le-pics').innerHTML = LPICS.map(function (p) { return '<button type="button" data-p="' + p + '" aria-label="Picture: ' + p + '" style="--pc:' + LCOLS[LE.col] + '"' + (LE.pic === p ? ' class="on"' : '') + '>' + picOf(p) + '</button>'; }).join('');
    $('#le-card').innerHTML = '<button class="ui-chip' + (!LE.card ? ' on' : '') + '" type="button" data-cd="">None</button>' + S.cards.map(function (c) { return '<button class="ui-chip' + (LE.card === c.id ? ' on' : '') + '" type="button" data-cd="' + c.id + '">' + esc(c.shop) + '</button>'; }).join('') + '<button class="ui-chip" type="button" id="le-newcard">' + icon('add') + 'Add a card</button>';
    $$('#le-cols [data-i]').forEach(function (b) { b.onclick = function () { LE.col = +b.getAttribute('data-i'); paintLE(); }; });
    $$('#le-pics [data-p]').forEach(function (b) { b.onclick = function () { LE.pic = b.getAttribute('data-p'); paintLE(); }; });
    $$('#le-card [data-cd]').forEach(function (b) { b.onclick = function () { LE.card = b.getAttribute('data-cd'); paintLE(); }; });
    $('#le-newcard').onclick = function () { openCardForm(null, function (c) { LE.card = c.id; paintLE(); }); };
  }
  function paintOrder() {
    $('#le-order').innerHTML = LE.order.map(function (id, i) { var c = catOf(id); return '<div><i>' + (i + 1) + '</i><em style="background:' + c.c + '">' + (DRAW[id] || DRAW.other) + '</em><b>' + c.t + '</b><button class="up" type="button" data-up="' + i + '" aria-label="Move ' + c.t + ' up"' + (i === 0 ? ' disabled' : '') + '>' + icon('down') + '</button><button type="button" data-dn="' + i + '" aria-label="Move ' + c.t + ' down"' + (i === LE.order.length - 1 ? ' disabled' : '') + '>' + icon('down') + '</button></div>'; }).join('');
    var mv = function (i, j) { var a = LE.order, t = a[i]; a[i] = a[j]; a[j] = t; paintOrder(); var r = $('#le-order').children[j]; if (r && !still()) { r.style.background = 'color-mix(in srgb, var(--accent) 12%, transparent)'; setTimeout(function () { r.style.background = ''; }, 380); } };
    $$('#le-order [data-up]').forEach(function (b) { b.onclick = function () { var i = +b.getAttribute('data-up'); if (i > 0) mv(i, i - 1); }; });
    $$('#le-order [data-dn]').forEach(function (b) { b.onclick = function () { var i = +b.getAttribute('data-dn'); if (i < LE.order.length - 1) mv(i, i + 1); }; });
  }
  $('#le-save').onclick = function () {
    var n = $('#le-name').value.trim(); if (!n) { UI.need('#le-name', 'Name the list'); return; }
    var l = LE.id ? S.lists.filter(function (x) { return x.id === LE.id; })[0] : null, isNew = !l, b = l ? (l.budget || null) : null;
    if (UI.on('prices')) { b = readMoney($('#le-budget').value); if (b !== null && isNaN(b)) { UI.need('#le-budget', 'Type a budget, like 60'); return; } }
    if (!l) { l = { id: uid() }; S.lists.push(l); }
    l.name = n.slice(0, 30); l.col = LE.col; l.pic = LE.pic; l.shop = $('#le-shop').value.trim().slice(0, 40); l.budget = b || null; l.card = LE.card || '';
    l.order = LE.order.join() === CATS.map(function (c) { return c.id; }).join() ? null : LE.order.slice();
    if (isNew) { S.cur = l.id; GOES = null; OPEN = {}; }
    save(); UI.close('sh-list'); renderLists(); render(); if (isNew) UI.close('sh-lists');
    UI.toast(isNew ? l.name + ' made' : 'Saved');
  };
  function deleteList(l) {
    var i = S.lists.indexOf(l); if (i < 0 || S.lists.length < 2) return;
    var its = S.items[l.id], bk = S.basket[l.id], cur = S.cur;
    S.lists.splice(i, 1); delete S.items[l.id]; delete S.basket[l.id]; if (S.cur === l.id) S.cur = S.lists[0].id;
    save(); UI.close('sh-list'); renderLists(); render();
    UI.toast(l.name + ' deleted', { undo: function () { S.lists.splice(i, 0, l); S.items[l.id] = its; S.basket[l.id] = bk; S.cur = cur; save(); renderLists(); render(); } });
  }
  function saveTpl(l) {
    var all = items(l.id).concat(basket(l.id)); if (!all.length) { UI.toast('Add a few things to it first'); return; }
    var t = { id: uid(), name: l.name, c: LCOLS[l.col || 0], pic: l.pic || 'cart', items: all.map(function (x) { return { name: x.name, cat: x.cat, q: x.q, u: x.u, sz: x.sz, amt: x.amt, note: x.note }; }) };
    S.tpls.push(t); save(); UI.toast('Saved to your ready-made lists', { undo: function () { var i = S.tpls.indexOf(t); if (i >= 0) S.tpls.splice(i, 1); save(); } });
  }

  /* ---------- several at once: a list or a recipe ---------- */
  var PV = [], pvT = null;
  function openPaste(text) {
    var canRead = !!(host && host.photo && host.ai);
    $('#p-body').innerHTML = '<textarea id="p-text" placeholder="One thing on each line, or paste a recipe’s ingredients" aria-label="What you need"></textarea>' +
      (canRead ? '<button class="ui-btn gray block" type="button" id="p-photo" style="margin-top:10px">' + icon('camera') + '<span>Read a photo of a list or recipe</span></button><p class="sp-note" id="p-msg"></p>' : '') +
      '<span class="sp-lab">What’s it for?</span><input enterkeyhint="done" class="ui-input" id="p-for" type="text" maxlength="40" placeholder="Sunday roast, a birthday… if you like" aria-label="What it’s for">' +
      '<div id="p-prev"></div><div style="height:12px"></div>';
    $('#p-text').value = text || '';
    $('#p-text').oninput = function () { clearTimeout(pvT); pvT = setTimeout(preview, 180); };
    var ph = $('#p-photo'); if (ph) ph.onclick = readPhoto;
    preview(); UI.sheet('sh-paste');
  }
  function preview() {
    var raw = $('#p-text').value, lines = raw.indexOf('\\n') >= 0 ? splitMany(raw, true) : splitMany(raw), seen = {};
    var keep = {}; PV.forEach(function (v) { keep[norm(v.name)] = v.on; });
    PV = [];
    lines.forEach(function (ln) {
      var p = parseLine(ln); if (!p) return; var name = canonName(p.name), k = norm(name); if (!k || seen[k]) return; seen[k] = 1;
      var staple = STAPLE.test(p.name), have = inList(name), on = !staple && !have;
      if (keep[k] != null && !have) on = keep[k];
      PV.push({ p: p, name: name, cat: guess(name), on: on, why: have ? 'Already on your list' : staple ? 'You probably have it' : '' });
    });
    var on = PV.filter(function (v) { return v.on; }).length;
    $('#p-add').textContent = on ? 'Add ' + on : 'Add';
    $('#p-prev').innerHTML = PV.length ? '<span class="sp-lab">' + PV.length + (PV.length === 1 ? ' thing' : ' things') + ' · tap any to leave it out</span><div class="sp-prev">' + PV.map(function (v, i) {
      var c = catOf(v.cat), sub = [v.p.q != null ? fmtAmt(v.p.q, v.p.u, v.p.sz) : '', v.p.note, v.why].filter(Boolean).join(' · ') || c.t;
      return '<button type="button" data-pv="' + i + '" class="' + (v.on ? 'on' : '') + '" style="--c:' + c.c + '" aria-pressed="' + v.on + '"><span class="tick">' + icon('check') + '</span><span class="m"><b>' + esc(v.name) + '</b><small>' + esc(sub) + '</small></span><em style="background:' + c.c + '"></em></button>';
    }).join('') + '</div>' : '<p class="sp-note" style="margin-top:16px">Paste from a note, a message or a recipe. Amounts like 200g or 2 tins are kept, and each thing goes in its aisle.</p>';
    $$('#p-prev [data-pv]').forEach(function (b) { b.onclick = function () { var v = PV[+b.getAttribute('data-pv')]; if (v.why === 'Already on your list') { UI.toast(v.name + ' is already on your list'); return; } v.on = !v.on; preview(); }; });
  }
  async function readPhoto() {
    var p = null; try { p = await host.photo(); } catch (e) { p = null; } if (!p) return;
    var msg = $('#p-msg'); msg.textContent = 'Reading it…'; var r = null;
    // One of the phone's own jobs (22 December 2026): the photo goes, and nothing else.
    try { r = await host.ai('', { job: 'read', what: 'list', photo: p }); } catch (e) { r = null; }
    if (r && r.no) { msg.textContent = r.no; return; }
    if (!r) { msg.textContent = 'Nothing was read. Try again, or type it.'; return; }
    var lines = r && Array.isArray(r.lines) ? r.lines.map(String).filter(function (s) { return s.trim(); }).slice(0, 80) : [];
    if (!lines.length) { msg.textContent = 'Couldn’t read anything there. Try again in good light, or type it.'; return; }
    var t = $('#p-text'); t.value = (t.value.trim() ? t.value.trim() + '\\n' : '') + lines.join('\\n');
    msg.textContent = lines.length + (lines.length === 1 ? ' thing' : ' things') + ', read by AI, so it can be wrong. Check below.'; preview();
  }
  $('#p-add').onclick = function () {
    var sel = PV.filter(function (v) { return v.on; });
    if (!sel.length) { UI.need('#p-text', PV.length ? 'Tap something below to add it' : 'Paste or type what you need'); return; }
    var fr = $('#p-for').value.trim().replace(/^for\\s+/i, '');
    var rs = sel.map(function (v) { return addOne({ name: v.name, q: v.p.q, u: v.p.u, sz: v.p.sz, note: [v.p.note, fr ? 'for ' + fr : ''].filter(Boolean).join(', ').slice(0, 80) }, v.cat); }).filter(Boolean);
    save(); UI.close('sh-paste'); render(); told(rs);
  };

  /* ---------- ready-made lists ---------- */
  var TV = null;
  function allTpls() {
    return TPLS.map(function (t) { return { id: t.id, name: t.name, c: t.c, pic: t.pic, own: false, items: t.items.map(function (n) { return { name: n, cat: guess(n) }; }) }; })
      .concat(S.tpls.map(function (t) { return { id: t.id, name: t.name, c: t.c || LCOLS[0], pic: t.pic || 'cart', own: true, items: arr(t.items) }; }));
  }
  function openTpls(id) { TV = null; if (id) { var t = allTpls().filter(function (x) { return x.id === id; })[0]; if (t) TV = { t: t, off: {} }; } paintTpl(); UI.sheet('sh-tpl'); }
  function tplCard(t) { return '<button class="sp-tpl" type="button" data-t="' + t.id + '" style="--c:' + t.c + '"><em>' + picOf(t.pic) + '</em><b>' + esc(t.name) + '</b><small>' + t.items.length + ' things</small></button>'; }
  function paintTpl() {
    var b = $('#t-body');
    if (!TV) {
      $('#t-t').textContent = 'Ready-made lists'; $('#t-back').textContent = 'Close';
      var all = allTpls(), own = all.filter(function (t) { return t.own; }), ready = all.filter(function (t) { return !t.own; });
      b.innerHTML = (own.length ? '<span class="sp-lab">Yours</span><div class="sp-tpls">' + own.map(tplCard).join('') + '</div><span class="sp-lab" style="margin-top:22px">Ready-made</span>' : '<p class="sp-note" style="margin:0 0 14px">Add a whole list in one go, then leave out what you don’t need.</p>') +
        '<div class="sp-tpls">' + ready.map(tplCard).join('') + '</div><p class="sp-note" style="margin-top:16px">To keep one of your own, open a list and choose Save it to use again.</p><div style="height:12px"></div>';
      $$('#t-body [data-t]').forEach(function (x) { x.onclick = function () { var t = allTpls().filter(function (y) { return y.id === x.getAttribute('data-t'); })[0]; if (t) { TV = { t: t, off: {} }; paintTpl(); } }; });
      return;
    }
    var t = TV.t, l = L(), on = t.items.filter(function (x, i) { return !TV.off[i] && !inList(x.name); }).length;
    $('#t-t').textContent = t.name; $('#t-back').textContent = 'Back';
    b.innerHTML = '<div class="sp-tplh"><em style="background:' + t.c + '">' + picOf(t.pic) + '</em><div><b>' + esc(t.name) + '</b><small>' + t.items.length + ' things · tap any to leave it out</small></div></div>' +
      '<div class="ui-chips sp-pick">' + t.items.map(function (x, i) { var have = inList(x.name); return '<button class="ui-chip ' + (have ? 'have' : !TV.off[i] ? 'on' : '') + '" type="button" data-ti="' + i + '"><em style="background:' + catOf(x.cat || guess(x.name)).c + '"></em>' + esc(x.name) + (have ? ' · on your list' : '') + '</button>'; }).join('') + '</div>' +
      '<div class="sp-btns"><button class="ui-btn block" type="button" id="t-add">' + (on ? 'Add ' + on + ' to ' + esc(l.name) : 'It’s all on your list') + '</button>' +
      '<button class="ui-btn gray block" type="button" id="t-new" data-f="lists">Make it a new list</button>' +
      (t.own ? '<button class="ui-btn gray block" type="button" id="t-del" style="color:var(--bad)">Delete this one</button>' : '') + '</div><div style="height:12px"></div>';
    $$('#t-body [data-ti]').forEach(function (x) { x.onclick = function () { var i = +x.getAttribute('data-ti'), it = t.items[i]; if (inList(it.name)) { UI.toast(it.name + ' is already on your list'); return; } TV.off[i] = !TV.off[i]; paintTpl(); }; });
    var pick = function () { return t.items.filter(function (x, i) { return !TV.off[i]; }); };
    $('#t-add').onclick = function () {
      var sel = pick().filter(function (x) { return !inList(x.name); }); if (!sel.length) { UI.toast('Everything here is on your list already'); return; }
      var rs = sel.map(function (x) { return addOne({ name: x.name, q: x.q, u: x.u, sz: x.sz, note: x.note, text: x.q == null ? x.amt : '' }, x.cat); }).filter(Boolean);
      save(); UI.close('sh-tpl'); UI.close('sh-lists'); render(); told(rs);
    };
    $('#t-new').onclick = function () {
      var sel = pick(); if (!sel.length) { UI.toast('Leave at least one thing in'); return; }
      var col = LCOLS.indexOf(t.c); var nl = { id: uid(), name: t.name.slice(0, 30), col: col >= 0 ? col : S.lists.length % LCOLS.length, pic: PICS[t.pic] && LPICS.indexOf(t.pic) >= 0 ? t.pic : 'cart' };
      var was = S.cur; S.lists.push(nl); sel.forEach(function (x) { addOne({ name: x.name, q: x.q, u: x.u, sz: x.sz, note: x.note, text: x.q == null ? x.amt : '' }, x.cat, nl.id); });
      switchTo(nl.id); UI.close('sh-tpl'); UI.close('sh-lists'); renderLists();
      UI.toast(nl.name + ' made with ' + sel.length + ' things', { undo: function () { var i = S.lists.indexOf(nl); if (i >= 0) S.lists.splice(i, 1); delete S.items[nl.id]; delete S.basket[nl.id]; S.cur = S.lists.some(function (x) { return x.id === was; }) ? was : S.lists[0].id; save(); render(); renderLists(); } });
    };
    var d = $('#t-del'); if (d) d.onclick = function () { var i = idx(S.tpls, t.id); if (i < 0) return; var x = S.tpls.splice(i, 1)[0]; save(); TV = null; paintTpl(); UI.toast(x.name + ' deleted', { undo: function () { S.tpls.splice(i, 0, x); save(); paintTpl(); } }); };
  }
  $('#t-back').onclick = function () { if (TV) { TV = null; paintTpl(); } else UI.close('sh-tpl'); };

  /* ---------- drawings for empty pages ---------- */
  var BAG = '<svg viewBox="0 0 150 104" aria-hidden="true">' + UI.obj3('shopping-bags', 150, 104, 1) + '</svg>';
  var SLIP = '<svg viewBox="0 0 150 104" aria-hidden="true">' + UI.obj3('receipt', 150, 104, 1) + '</svg>';
  var CARDS = '<svg viewBox="0 0 150 104" aria-hidden="true">' + UI.obj3('card', 150, 104, 1) + '</svg>';
  function blankHtml(svg, title, text, rows, btn) {
    return '<div class="sp-blank">' + svg + '<b>' + title + '</b><p>' + text + '</p>' + (btn || '') + '</div>' +
      (rows ? '<div class="ui-section"><div class="ui-list">' + rows.map(function (r) { return '<div class="ui-row"><span class="ui-row-icon" style="background:' + r[0] + '">' + r[1] + '</span><span class="ui-row-main"><span class="ui-row-title">' + r[2] + '</span><span class="ui-row-sub">' + r[3] + '</span></span></div>'; }).join('') + '</div></div>' : '');
  }

  /* ---------- your usuals: everything you've bought ---------- */
  var HS = 'often';
  function histRow(o) {
    var c = catOf(o.h.cat || guess(o.h.name)), on = inList(o.h.name), fav = S.favs.indexOf(o.k) >= 0;
    var sub = (o.st.n === 1 ? 'Once' : o.st.n + ' times') + ' · last ' + when(o.st.last);
    return '<div class="ui-swipe" data-hsw="' + esc(o.k) + '"><button class="ui-swipe-act" type="button">Delete</button><div class="ui-swipe-row" style="background:var(--surface)"><div class="ui-row sp-hrow"><span class="ui-row-icon" style="background:' + c.c + '">' + drawOf(o.h.name, c.id) + '</span><span class="ui-row-main"><span class="ui-row-title">' + esc(o.h.name) + '</span><span class="ui-row-sub">' + esc(sub) + '</span></span><span class="act"><button type="button" class="' + (fav ? 'fav' : '') + '" data-hfav="' + esc(o.k) + '" aria-label="' + (fav ? 'Take ' + esc(o.h.name) + ' off your favourites' : 'Make ' + esc(o.h.name) + ' a favourite') + '">' + icon(fav ? 'starfill' : 'star') + '</button><button type="button" class="' + (on ? 'has' : 'add') + '" data-hadd="' + esc(o.k) + '" aria-label="' + (on ? esc(o.h.name) + ' is on your list' : 'Add ' + esc(o.h.name)) + '">' + icon(on ? 'check' : 'add') + '</button></span></div></div></div>';
  }
  function renderHist() {
    var any = Object.keys(S.hist).length, q = norm($('#hs-q').value), b = $('#hs-body');
    $('#hs-sw').hidden = !any; $('#hs-seg').parentNode.hidden = !any;
    $$('#hs-seg [data-v]').forEach(function (x) { x.classList.toggle('on', x.getAttribute('data-v') === HS); });
    if (!any) {
      b.innerHTML = blankHtml(BAG, 'Nothing bought yet', 'Everything you tick off as you shop comes here, so you can add it again in one tap.', [['#2f9e44', icon('check'), 'Tick things off as you shop', 'Tap a tile once it’s in your basket'], ['#3b7dd8', icon('history'), 'See how often you buy them', 'Every few days, most weeks, now and then'], ['#e8453c', icon('bell'), 'Know when you’re running low', 'What you usually have by now shows on your list']]);
      return;
    }
    var all = Object.keys(S.hist).map(function (k) { var h = S.hist[k]; return { k: k, h: h, st: stats(h) }; }).filter(function (o) { return !q || o.k.indexOf(q) >= 0 || o.k.split(' ').some(function (w) { return w.indexOf(q) === 0; }); });
    if (!all.length) { b.innerHTML = '<div class="sp-blank">' + BAG + '<b>Nothing matches</b><p>You haven’t bought anything called “' + esc($('#hs-q').value.trim()) + '” yet.</p></div>'; return; }
    var gs = [], byName = function (a, c) { return a.h.name.localeCompare(c.h.name); };
    if (HS === 'often') {
      var favs = all.filter(function (o) { return S.favs.indexOf(o.k) >= 0; }).sort(byName), rest = all.filter(function (o) { return S.favs.indexOf(o.k) < 0; });
      if (favs.length) gs.push(['Favourites', favs]);
      [['Every few days', function (o) { return o.st.n >= 2 && o.st.gap <= 4; }], ['Most weeks', function (o) { return o.st.n >= 2 && o.st.gap > 4 && o.st.gap <= 9; }], ['Every couple of weeks', function (o) { return o.st.n >= 2 && o.st.gap > 9 && o.st.gap <= 18; }], ['Now and then', function (o) { return o.st.n < 2 || o.st.gap > 18; }]]
        .forEach(function (g) { var a = rest.filter(g[1]).sort(function (x, y) { return y.st.n - x.st.n || y.st.last - x.st.last; }); if (a.length) gs.push([g[0], a]); });
    } else if (HS === 'az') gs.push(['', all.sort(byName)]);
    else CATS.forEach(function (c) { var a = all.filter(function (o) { return (o.h.cat || guess(o.h.name)) === c.id; }).sort(byName); if (a.length) gs.push([c.t, a]); });
    b.innerHTML = gs.map(function (g) { return (g[0] ? '<div class="sp-hdr"><h2>' + g[0] + '</h2><span>' + g[1].length + '</span></div>' : '<div style="height:18px"></div>') + '<div class="ui-section" style="margin-top:0"><div class="ui-list">' + g[1].map(histRow).join('') + '</div></div>'; }).join('') +
      '<p class="sp-explain">Swipe one away to forget it. Favourites stay at the top of your usuals on your list.</p>';
    $$('#hs-body [data-hfav]').forEach(function (x) { x.onclick = function () { var k = x.getAttribute('data-hfav'), i = S.favs.indexOf(k); if (i >= 0) S.favs.splice(i, 1); else S.favs.push(k); save(); renderHist(); UI.toast(i >= 0 ? 'Not a favourite now' : S.hist[k].name + ' is a favourite'); }; });
    $$('#hs-body [data-hadd]').forEach(function (x) { x.onclick = function () { var h = S.hist[x.getAttribute('data-hadd')]; if (!h) return; if (inList(h.name)) { UI.toast(h.name + ' is already on your list'); return; } var r = addOne({ name: h.name }, h.cat); if (!r) return; save(); renderHist(); UI.toast(h.name + ' added', { undo: function () { undoAdds([r]); save(); renderHist(); } }); }; });
    $$('#hs-body [data-hsw]').forEach(function (w) { UI.swipeRow(w, function () { var k = w.getAttribute('data-hsw'), h = S.hist[k], fi = S.favs.indexOf(k); delete S.hist[k]; if (fi >= 0) S.favs.splice(fi, 1); save(); renderHist(); UI.toast(h.name + ' forgotten', { undo: function () { S.hist[k] = h; if (fi >= 0) S.favs.splice(fi, 0, k); save(); renderHist(); } }); }); });
  }
  $('#hs-q').oninput = renderHist;
  $$('#hs-seg [data-v]').forEach(function (x) { x.onclick = function () { HS = x.getAttribute('data-v'); renderHist(); }; });

  /* ---------- your shops: what you spend, and prices ---------- */
  var TRV = 'w', TRN = 20, PALL = false;
  var pad = function (n) { return (n < 10 ? '0' : '') + n; };
  var isoOf = function (t) { var d = new Date(t); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
  function colFor(s) { var h = 0; String(s).split('').forEach(function (c) { h = (h * 31 + c.charCodeAt(0)) % 997; }); return LCOLS[h % LCOLS.length]; }
  function tripRow(t) { return '<button class="ui-row" type="button" data-trip="' + t.id + '"><span class="ui-row-main"><span class="ui-row-title">' + esc(t.shop || t.ln || 'A shop') + '</span><span class="ui-row-sub">' + dateLine(t.d) + ' · ' + t.n + (t.n === 1 ? ' thing' : ' things') + (t.ln && t.shop && S.lists.length > 1 ? ' · ' + esc(t.ln) : '') + '</span></span><span class="ui-row-value">' + (t.spent != null ? (t.est ? 'about ' : '') + money(t.spent) : '') + '</span></button>'; }
  function priceRow(h) {
    var p = h.p, last = p[p.length - 1], prev = p.length > 1 ? p[p.length - 2] : null, ch = prev ? Math.round((last.v - prev.v) * 100) / 100 : 0, c = catOf(h.cat || guess(h.name));
    var sub = prev ? (ch ? '<span class="' + (ch > 0 ? 'sp-up' : 'sp-down') + '">' + (ch > 0 ? 'Up ' : 'Down ') + money(Math.abs(ch)) + '</span> since ' + dateLine(prev.d) : 'Same as last time') : 'Paid ' + dateLine(last.d);
    return '<button class="ui-row sp-hrow" type="button" data-price="' + esc(norm(h.name)) + '"><span class="ui-row-icon" style="background:' + c.c + '">' + drawOf(h.name, c.id) + '</span><span class="ui-row-main"><span class="ui-row-title">' + esc(h.name) + '</span><span class="ui-row-sub">' + sub + '</span></span><span class="ui-row-value">' + priceWord(last.v, last.pe) + '</span></button>';
  }
  function mondayOf(t) { var d = new Date(t); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return d; }
  function renderTrips() {
    var b = $('#tr-body'), T = S.trips.slice().sort(function (x, y) { return y.d - x.d; });
    if (!T.length) {
      b.innerHTML = blankHtml(SLIP, 'No shops yet', 'When you finish a shop it’s kept here with what you spent, so you can see where your money goes.', [['#2f9e44', icon('check'), 'Finish a shop when you’ve paid', 'From your basket on your list'], ['#3b7dd8', icon('chart'), 'See what you spend', 'Each week and each month, and where'], ['#e8453c', TAG, 'Watch your prices', 'What you paid last time, and if it went up']], '<button class="ui-btn" type="button" id="tr-add2">Add a shop</button>');
      $('#tr-add2').onclick = function () { openTrip(null); };
      return;
    }
    var now = new Date(), m0 = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
    var month = T.filter(function (t) { return t.d >= m0; }), mSpent = month.reduce(function (a, t) { return a + (t.spent || 0); }, 0);
    var paid = T.filter(function (t) { return t.d >= Date.now() - 90 * DAY && t.spent != null; }), avg = paid.length ? paid.reduce(function (a, t) { return a + t.spent; }, 0) / paid.length : null;
    var h = '<div class="sp-ov"><div class="ui-figures"><div class="ui-figure"><b>' + money(mSpent, mSpent >= 100) + '</b><span>Spent this month</span></div><div class="ui-figure"><b>' + month.length + '</b><span>' + (month.length === 1 ? 'Shop' : 'Shops') + ' this month</span></div><div class="ui-figure"><b>' + (avg != null ? money(avg, avg >= 100) : '–') + '</b><span>A shop, on average</span></div></div></div>';
    h += '<div class="sp-seg"><div class="ui-seg" id="tr-seg"><button type="button" data-v="w"' + (TRV === 'w' ? ' class="on"' : '') + '>Each week</button><button type="button" data-v="m"' + (TRV === 'm' ? ' class="on"' : '') + '>Each month</button></div></div><div class="sp-chart" id="tr-chart"></div>';
    var by = {}; T.forEach(function (t) { var s = t.shop || 'Somewhere'; var o = by[s] || (by[s] = { n: 0, v: 0, paid: 0 }); o.n++; if (t.spent != null) { o.v += t.spent; o.paid++; } });
    var shops = Object.keys(by).map(function (s) { return { s: s, n: by[s].n, v: by[s].v, avg: by[s].paid ? by[s].v / by[s].paid : null }; }).sort(function (x, y) { return y.v - x.v || y.n - x.n; }), top = shops.length && shops[0].v ? shops[0].v : 1;
    h += '<div class="sp-hdr"><h2>Where you shop</h2><span>All your shops</span></div><div class="ui-section" style="margin-top:0"><div class="ui-list">' + shops.slice(0, 6).map(function (o) { return '<div class="ui-row sp-shoprow"><span class="sp-pic0" style="background:' + colFor(o.s) + '">' + icon('cart') + '</span><span class="ui-row-main"><span class="ui-row-title">' + esc(o.s) + '</span><span class="ui-row-sub">' + o.n + (o.n === 1 ? ' shop' : ' shops') + (o.avg != null ? ' · ' + money(o.avg) + ' each' : '') + '</span><div class="bar"><i style="width:' + Math.max(3, Math.round(o.v / top * 100)) + '%"></i></div></span><span class="ui-row-value">' + (o.v ? money(o.v, o.v >= 100) : '') + '</span></div>'; }).join('') + '</div></div>';
    var pr = Object.keys(S.hist).map(function (k) { return S.hist[k]; }).filter(function (x) { return arr(x.p).length; }).sort(function (x, y) { return y.p[y.p.length - 1].d - x.p[x.p.length - 1].d; });
    if (pr.length) h += '<div class="sp-hdr"><h2>Prices you’ve paid</h2><span>' + pr.length + '</span></div><div class="ui-section" style="margin-top:0"><div class="ui-list">' + (PALL ? pr : pr.slice(0, 6)).map(priceRow).join('') + '</div></div>' + (!PALL && pr.length > 6 ? '<div class="sp-hs"><button class="ui-btn gray block" type="button" id="tr-allp">See all ' + pr.length + '</button></div>' : '');
    var ms = [], cur = null;
    T.slice(0, TRN).forEach(function (t) { var d = new Date(t.d), key = d.getFullYear() * 12 + d.getMonth(); if (!cur || cur.key !== key) { cur = { key: key, label: MONTHS[d.getMonth()] + (d.getFullYear() !== now.getFullYear() ? ' ' + d.getFullYear() : ''), trips: [], v: 0 }; ms.push(cur); } cur.trips.push(t); cur.v += t.spent || 0; });
    h += '<div class="sp-hdr"><h2>Every shop</h2><span>' + T.length + '</span></div>' + ms.map(function (m) { return '<div class="ui-section" style="margin-top:6px"><div class="ui-section-head"><h3 class="ui-headline">' + m.label + (m.v ? ' · ' + money(m.v, m.v >= 100) : '') + '</h3></div><div class="ui-list">' + m.trips.map(tripRow).join('') + '</div></div>'; }).join('') +
      (T.length > TRN ? '<div class="sp-hs"><button class="ui-btn gray block" type="button" id="tr-more">Show earlier shops</button></div>' : '');
    b.innerHTML = h;
    paintTripChart();
    $$('#tr-seg [data-v]').forEach(function (x) { x.onclick = function () { TRV = x.getAttribute('data-v'); $$('#tr-seg [data-v]').forEach(function (y) { y.classList.toggle('on', y === x); }); paintTripChart(); }; });
    $$('#tr-body [data-trip]').forEach(function (x) { x.onclick = function () { openTrip(x.getAttribute('data-trip')); }; });
    $$('#tr-body [data-price]').forEach(function (x) { x.onclick = function () { openPrice(x.getAttribute('data-price')); }; });
    var ap = $('#tr-allp'); if (ap) ap.onclick = function () { PALL = true; renderTrips(); };
    var mo = $('#tr-more'); if (mo) mo.onclick = function () { TRN += 20; renderTrips(); };
  }
  function paintTripChart() {
    var el = $('#tr-chart'); if (!el) return; var T = S.trips, its = [];
    var spentIn = function (a, z) { return Math.round(T.filter(function (t) { return t.d >= a && t.d < z; }).reduce(function (s, t) { return s + (t.spent || 0); }, 0)); };
    if (TRV === 'w') { var mon = mondayOf(Date.now()); for (var i = 7; i >= 0; i--) { var a = new Date(mon), z = new Date(mon); a.setDate(a.getDate() - i * 7); z.setDate(z.getDate() - i * 7 + 7); its.push({ label: a.getDate() + ' ' + MN[a.getMonth()], v: spentIn(a.getTime(), z.getTime()) }); } }
    else { var n = new Date(); for (var j = 5; j >= 0; j--) { var a2 = new Date(n.getFullYear(), n.getMonth() - j, 1), z2 = new Date(n.getFullYear(), n.getMonth() - j + 1, 1); its.push({ label: MN[a2.getMonth()], v: spentIn(a2.getTime(), z2.getTime()) }); } }
    if (!its.some(function (x) { return x.v; })) { el.innerHTML = '<p class="sp-note">Add what you spent when you finish a shop, and it shows here.</p>'; return; }
    UI.bars(el, { items: its, fmt: function (v) { return money(v, true); }, height: 150, every: TRV === 'w' ? 2 : 1 });
  }
  function openPrice(k) {
    var h = S.hist[k]; if (!h || !arr(h.p).length) return; var p = h.p, vs = p.map(function (x) { return x.v; }), last = p[p.length - 1];
    $('#pr-t').textContent = h.name;
    $('#pr-body').innerHTML = '<div class="ui-figures" style="padding:0"><div class="ui-figure"><b>' + money(last.v) + '</b><span>Last time</span></div><div class="ui-figure"><b>' + money(Math.min.apply(null, vs)) + '</b><span>Lowest</span></div><div class="ui-figure"><b>' + money(Math.max.apply(null, vs)) + '</b><span>Highest</span></div></div>' +
      (p.length > 1 ? '<div id="pr-line" style="margin-top:18px"></div>' : '') +
      '<span class="sp-lab">Every time you paid</span><div class="ui-list sp-inlist">' + p.slice().reverse().map(function (x) { return '<div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">' + priceWord(x.v, x.pe) + '</span><span class="ui-row-sub">' + dateLine(x.d) + (x.shop ? ' · ' + esc(x.shop) : '') + '</span></span></div>'; }).join('') + '</div><div style="height:12px"></div>';
    UI.sheet('sh-price');
    if (p.length > 1) setTimeout(function () { var el = $('#pr-line'); if (el) UI.line(el, { points: p.map(function (x) { return { t: x.d, v: x.v }; }), fmt: function (v) { return money(v); }, height: 140 }); }, 30);
  }
  var TP = null;
  function openTrip(id) {
    var t = id ? S.trips.filter(function (x) { return x.id === id; })[0] : null; TP = { t: t };
    $('#tp-t').textContent = t ? (t.shop || 'A shop') : 'Add a shop';
    var shops = recentShops();
    $('#tp-body').innerHTML = '<span class="sp-lab">When</span><input class="ui-input" id="tp-d" type="date" value="' + isoOf(t ? t.d : Date.now()) + '" max="' + isoOf(Date.now()) + '" aria-label="When">' +
      '<span class="sp-lab">Where</span><input enterkeyhint="done" class="ui-input" id="tp-shop" type="text" maxlength="40" placeholder="The shop’s name" value="' + esc(t ? t.shop : (L().shop || '')) + '" aria-label="Where">' +
      (shops.length ? '<div class="ui-chips" style="margin-top:10px" id="tp-shops">' + shops.map(function (s) { return '<button class="ui-chip" type="button" data-shop="' + esc(s) + '">' + esc(s) + '</button>'; }).join('') + '</div>' : '') +
      '<span class="sp-lab">What you spent</span><div class="sp-big"><span>' + S.cur$ + '</span><input enterkeyhint="done" id="tp-v" type="text" inputmode="decimal" placeholder="0.00" value="' + (t && t.spent != null ? t.spent.toFixed(2) : '') + '" aria-label="What you spent"></div>' +
      (t && t.est ? '<p class="sp-note">Worked out from your prices. Change it to what your receipt says.</p>' : '') +
      (t && arr(t.items).length ? '<span class="sp-lab">What you got</span><p class="sp-note" style="margin:0">' + esc(t.items.join(', ')) + '</p>' : '') +
      (t ? '<button class="ui-btn gray block" type="button" id="tp-del" style="margin-top:22px;color:var(--bad)">Delete this shop</button>' : '') + '<div style="height:12px"></div>';
    $$('#tp-shops [data-shop]').forEach(function (x) { x.onclick = function () { $('#tp-shop').value = x.getAttribute('data-shop'); $$('#tp-shops .ui-chip').forEach(function (y) { y.classList.toggle('on', y === x); }); }; });
    var d = $('#tp-del'); if (d) d.onclick = function () { var i = S.trips.indexOf(t); if (i < 0) return; S.trips.splice(i, 1); save(); UI.close('sh-trip'); renderTrips(); UI.toast('Shop deleted', { undo: function () { S.trips.splice(i, 0, t); save(); renderTrips(); } }); };
    UI.sheet('sh-trip');
  }
  $('#tp-save').onclick = function () {
    var v = readMoney($('#tp-v').value); if (v !== null && isNaN(v)) { UI.need('#tp-v', 'Type what you spent, like 42.50'); return; }
    var shop = $('#tp-shop').value.trim().slice(0, 40), dv = $('#tp-d').value, d = dv ? new Date(dv + 'T12:00:00').getTime() : Date.now();
    if (!isFinite(d)) d = Date.now();
    if (!TP.t && v == null && !shop) { UI.need('#tp-v', 'Type what you spent'); return; }
    var t = TP.t, isNew = !t;
    if (!t) { t = { id: uid(), list: S.cur, ln: L().name, n: 0, items: [] }; S.trips.push(t); }
    t.d = isNew || dv !== isoOf(t.d) ? d : t.d; t.shop = shop; t.spent = v; delete t.est;
    S.trips.sort(function (a, b) { return b.d - a.d; });
    save(); UI.close('sh-trip'); renderTrips(); UI.toast(isNew ? 'Shop added' : 'Saved');
  };
  $('#tr-add').onclick = function () { openTrip(null); };

  /* ---------- loyalty cards, with a real barcode (Code 128) ---------- */
  var W128 = '212222 222122 222221 121223 121322 131222 122213 122312 132212 221213 221312 231212 112232 122132 122231 113222 123122 123221 223211 221132 221231 213212 223112 312131 311222 321122 321221 312212 322112 322211 212123 212321 232121 111323 131123 131321 112313 132113 132311 211313 231113 231311 112133 112331 132131 113123 113321 133121 313121 211331 231131 213113 213311 213131 311123 311321 331121 312113 312311 332111 314111 221411 431111 111224 111422 121124 121421 141122 141221 112214 112412 122114 122411 142112 142211 241211 221114 413111 241112 134111 111242 121142 121241 114212 124112 124211 411212 421112 421211 212141 214121 412121 111143 111341 131141 114113 114311 411113 411311 113141 114131 311141 411131 211412 211214 211232'.split(' ');
  function c128(txt) {
    var codes = [];
    if (/^\\d+$/.test(txt) && txt.length % 2 === 0 && txt.length >= 4) { codes.push(105); for (var i = 0; i < txt.length; i += 2) codes.push(+txt.substr(i, 2)); }
    else { codes.push(104); for (var j = 0; j < txt.length; j++) { var c = txt.charCodeAt(j); if (c < 32 || c > 126) return null; codes.push(c - 32); } }
    var s = codes[0]; for (var k = 1; k < codes.length; k++) s += codes[k] * k; codes.push(s % 103);
    return codes.map(function (c) { return W128[c]; }).join('') + '2331112';
  }
  function barSvg(txt) {
    var w = c128(txt); if (!w || txt.length > 40) return '';
    var total = 20, x = 10, bars = ''; for (var i = 0; i < w.length; i++) total += +w[i];
    for (var j = 0; j < w.length; j++) { var n = +w[j]; if (j % 2 === 0) bars += '<rect x="' + x + '" y="0" width="' + n + '" height="60"/>'; x += n; }
    return '<svg viewBox="0 0 ' + total + ' 60" preserveAspectRatio="none" shape-rendering="crispEdges" role="img" aria-label="Barcode"><rect width="' + total + '" height="60" fill="#fff"/><g fill="#000">' + bars + '</g></svg>';
  }
  function renderCards() {
    var b = $('#cd-body');
    if (!S.cards.length) {
      b.innerHTML = blankHtml(CARDS, 'No cards yet', 'Add your loyalty cards and show the barcode at the till, without hunting for the plastic one.', [['#3b7dd8', CARD, 'Type the number, or snap the card', 'It draws the barcode for you'], ['#2f9e44', icon('cart'), 'Link it to a list', 'It’s right there in your basket at the till']], '<button class="ui-btn" type="button" id="cd-add2">Add a card</button>');
      $('#cd-add2').onclick = function () { openCardForm(null); };
      return;
    }
    b.innerHTML = '<div class="sp-wallet">' + S.cards.map(function (c) {
      var col = LCOLS[c.col || 0], lists = S.lists.filter(function (l) { return l.card === c.id; }).map(function (l) { return l.name; });
      return '<button class="sp-lcd" type="button" data-cd="' + c.id + '" style="--c:' + col + '"><span class="top"><b>' + esc(c.shop) + '</b><small>' + (lists.length ? 'For ' + esc(lists.join(', ')) : 'Tap to show the barcode') + '</small></span><span class="num">•••• ' + esc(String(c.num).slice(-4)) + '</span></button>';
    }).join('') + '</div><p class="sp-explain">Tap a card to show its barcode. Link one to a list, and it’s in your basket while you shop.</p>';
    $$('#cd-body [data-cd]').forEach(function (x) { x.onclick = function () { showCard(x.getAttribute('data-cd')); }; });
  }
  var SC = null;
  function showCard(id) {
    var c = S.cards.filter(function (x) { return x.id === id; })[0]; if (!c) { UI.toast('That card isn’t here any more'); return; } SC = c;
    var num = String(c.num).replace(/\\s+/g, ''), svg = barSvg(num), spaced = num.replace(/(.{4})/g, '$1 ').trim(), lists = S.lists.filter(function (l) { return l.card === c.id; }).map(function (l) { return l.name; });
    $('#sw-body').innerHTML = '<div class="sp-showh"><em style="background:' + LCOLS[c.col || 0] + '">' + CARD + '</em><div><b>' + esc(c.shop) + '</b><small>' + (lists.length ? 'Your card for ' + esc(lists.join(', ')) : 'Show this at the till') + '</small></div></div>' +
      '<div class="sp-show">' + (svg || '<p style="margin:0;font:500 15px/20px var(--ui-font)">This number can’t be shown as a barcode, so show the number.</p>') + '<b>' + esc(spaced) + '</b><small>If it won’t scan, they can type the number in.</small></div>' +
      '<p class="sp-note" style="text-align:center;margin-top:14px">Turn your screen up bright if the scanner can’t read it.</p>';
    UI.sheet('sh-show');
  }
  $('#sw-edit').onclick = function () { if (!SC) return; var id = SC.id; UI.close('sh-show'); openCardForm(id); };
  var CF = null;
  function openCardForm(id, after) {
    var c = id ? S.cards.filter(function (x) { return x.id === id; })[0] : null, canRead = !!(host && host.photo && host.ai);
    CF = { id: id, col: c ? (c.col || 0) : (S.cards.length + 2) % LCOLS.length, after: after || null };
    $('#cf-t').textContent = c ? c.shop : 'New card';
    $('#cf-body').innerHTML = '<span class="sp-lab">Shop</span><input enterkeyhint="done" class="ui-input" id="cf-shop" type="text" maxlength="30" placeholder="The shop’s name" aria-label="Shop" value="' + esc(c ? c.shop : '') + '">' +
      '<span class="sp-lab">Number on the card</span><input enterkeyhint="done" class="ui-input" id="cf-num" type="text" inputmode="numeric" maxlength="44" placeholder="Under the barcode" aria-label="Number on the card" value="' + esc(c ? c.num : '') + '">' +
      (canRead ? '<button class="ui-btn gray block" type="button" id="cf-read" style="margin-top:10px">' + icon('camera') + '<span>Read it from a photo of the card</span></button><p class="sp-note" id="cf-msg"></p>' : '') +
      '<span class="sp-lab">Colour</span><div class="sp-cols" id="cf-cols"></div>' +
      (c ? '<button class="ui-btn gray block" type="button" id="cf-del" style="margin-top:24px;color:var(--bad)">Delete this card</button>' : '') + '<div style="height:12px"></div>';
    var paint = function () { $('#cf-cols').innerHTML = LCOLS.map(function (col, i) { return '<button type="button" data-i="' + i + '" aria-label="Colour ' + (i + 1) + '" style="background:' + col + '"' + (CF.col === i ? ' class="on"' : '') + '></button>'; }).join(''); $$('#cf-cols [data-i]').forEach(function (x) { x.onclick = function () { CF.col = +x.getAttribute('data-i'); paint(); }; }); };
    paint();
    var rd = $('#cf-read'); if (rd) rd.onclick = async function () {
      var p = null; try { p = await host.photo(); } catch (e) { p = null; } if (!p) return;
      var msg = $('#cf-msg'); msg.textContent = 'Reading the card…'; var r = null;
      try { r = await host.ai('', { job: 'read', what: 'number', photo: p }); } catch (e) { r = null; }
      if (r && r.no) { msg.textContent = r.no; return; }
      if (!r) { msg.textContent = 'Nothing was read. Try again, or type it.'; return; }
      // the longest line with a number in it: the shop's name may be read as well. number is how the answer came before.
      var n = [r.number].concat(r.lines || []).map(function (x) { return String(x || '').replace(/[^0-9A-Za-z]/g, ''); }).filter(function (x) { return /\\d{4}/.test(x); }).sort(function (a, b) { return b.length - a.length; })[0] || '';
      if (n.length < 4) { msg.textContent = 'Couldn’t read the number. Try again in good light, or type it.'; return; }
      $('#cf-num').value = n; msg.textContent = 'Read by AI, so it can be wrong. Check it matches your card.';
    };
    var dl = $('#cf-del'); if (dl) dl.onclick = function () {
      var i = S.cards.indexOf(c); if (i < 0) return; var linked = S.lists.filter(function (l) { return l.card === c.id; });
      S.cards.splice(i, 1); linked.forEach(function (l) { l.card = ''; }); save(); UI.close('sh-card'); renderCards(); render();
      UI.toast(c.shop + ' card deleted', { undo: function () { S.cards.splice(i, 0, c); linked.forEach(function (l) { l.card = c.id; }); save(); renderCards(); render(); } });
    };
    UI.sheet('sh-card');
  }
  $('#cf-save').onclick = function () {
    var shop = $('#cf-shop').value.trim(), num = $('#cf-num').value.replace(/\\s+/g, '');
    if (!shop) { UI.need('#cf-shop', 'Type the shop’s name'); return; }
    if (num.length < 4 || !/^[\\x21-\\x7e]+$/.test(num)) { UI.need('#cf-num', 'Type the number on the card'); return; }
    var c = CF.id ? S.cards.filter(function (x) { return x.id === CF.id; })[0] : null, isNew = !c;
    if (!c) { c = { id: uid() }; S.cards.push(c); }
    c.shop = shop.slice(0, 30); c.num = num.slice(0, 40); c.col = CF.col;
    save(); UI.close('sh-card'); renderCards(); render(); if (CF.after) CF.after(c);
    UI.toast(isNew ? 'Card added' : 'Saved');
  };
  $('#cd-add').onclick = function () { openCardForm(null); };

  /* ---------- settings ---------- */
  function renderSet() {
    $$('#st-view [data-v]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-v') === S.view); b.onclick = function () { S.view = b.getAttribute('data-v'); save(); renderSet(); render(); }; });
    $$('#st-cur [data-v]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-v') === S.cur$); b.onclick = function () { S.cur$ = b.getAttribute('data-v'); save(); renderSet(); render(); }; });
    UI.sw($('#st-all'), S.all); UI.sw($('#st-season'), S.season); UI.sw($('#st-goes'), S.goes);
    $('#st-list-sub').textContent = L().name + ': its name, shop and aisle order';
    $('#st-lists-sub').textContent = S.lists.map(function (l) { return l.name; }).join(', ');
    $('#st-cards-sub').textContent = S.cards.length ? S.cards.length + (S.cards.length === 1 ? ' card' : ' cards') + ', ready at the till' : 'Show the barcode at the till';
    $('#st-import').hidden = !(host && typeof host.importRows === 'function');
  }
  $('#st-all').onclick = function () { S.all = !S.all; save(); renderSet(); render(); };
  $('#st-season').onclick = function () { S.season = !S.season; save(); renderSet(); render(); };
  $('#st-goes').onclick = function () { S.goes = !S.goes; if (!S.goes) GOES = null; save(); renderSet(); render(); };
  $('#st-list').onclick = function () { openList(S.cur); };
  $('#st-lists').onclick = function () { renderLists(); UI.sheet('sh-lists'); };
  $('#st-hist').onclick = function () { renderHist(); UI.push('hist'); };
  $('#st-trips').onclick = function () { renderTrips(); UI.push('trips'); };
  $('#st-cards').onclick = function () { renderCards(); UI.push('cards'); };
  $('#st-tpl').onclick = function () { openTpls(); };
  $('#st-import').onclick = async function () { var r = null; try { r = await host.importRows({ what: 'your shopping list', from: 'From another list app or a spreadsheet: one thing on each row. Choose the file here, or paste the rows.', fields: FIELDS }); } catch (e) { r = null; } if (!r || !Array.isArray(r.rows)) return; var n = addRows(r.rows); save(); render(); UI.toast(n ? n + (n === 1 ? ' thing' : ' things') + ' brought in' : 'Nothing new to bring in'); };
  $('#st-copy').onclick = copyList;
  $('#st-clear').onclick = function () { var h = S.hist, f = S.favs; if (!Object.keys(h).length) { UI.toast('Nothing to clear yet'); return; } S.hist = {}; S.favs = []; save(); render(); UI.toast('Your usuals are cleared', { undo: function () { S.hist = h; S.favs = f; save(); render(); } }); };
  $('#st-wipe').onclick = function () {
    var was = JSON.stringify(S), l = { id: uid(), name: 'Shopping', col: 0, pic: 'cart' };
    S.lists = [l]; S.cur = l.id; S.items = {}; S.basket = {}; S.recent = {}; S.mine = []; S.hist = {}; S.favs = []; S.trips = []; S.tpls = []; S.cards = []; S.aisle = {}; S.photos = {}; GOES = null;
    save(); render(); renderSet();
    UI.toast('Everything deleted', { undo: function () { var o = JSON.parse(was); Object.keys(o).forEach(function (k) { S[k] = o[k]; }); save(); render(); renderSet(); } });
  };

  /* ---------- moving around ---------- */
  $('#nx-more').innerHTML = icon('more'); $('#nx-more').onclick = function () { renderTools(); UI.sheet('sh-more'); };
  $('#nx-us').innerHTML = icon('history'); $('#nx-us').onclick = function () { tool('hist'); };
  $('#nx-eye').innerHTML = '<svg class="ui-i" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="M247.31,124.76c-.35-.79-8.82-19.58-27.65-38.41C194.57,61.26,162.88,48,128,48S61.43,61.26,36.34,86.35C17.51,105.18,9,124,8.69,124.76a8,8,0,0,0,0,6.5c.35.79,8.82,19.57,27.65,38.4C61.43,194.74,93.12,208,128,208s66.57-13.26,91.66-38.34c18.83-18.83,27.3-37.61,27.65-38.4A8,8,0,0,0,247.31,124.76ZM128,192c-30.78,0-57.67-11.19-79.93-33.25A133.47,133.47,0,0,1,25,128,133.33,133.33,0,0,1,48.07,97.25C70.33,75.19,97.22,64,128,64s57.67,11.19,79.93,33.25A133.46,133.46,0,0,1,231.05,128C223.84,141.46,192.43,192,128,192Zm0-112a48,48,0,1,0,48,48A48.05,48.05,0,0,0,128,80Zm0,80a32,32,0,1,1,32-32A32,32,0,0,1,128,160Z"/></svg>';  $('#nx-eye').onclick = function () { S.hideBk = !S.hideBk; save(); render(); };
  $('#h-chev').innerHTML = icon('down'); $('#h-chev').setAttribute('data-f', 'lists'); $('#h-sic').innerHTML = icon('add'); $('#hs-sic').innerHTML = icon('search');
  $('#h-list').onclick = function () { if (UI.on('lists')) { renderLists(); UI.sheet('sh-lists'); } else openList(S.cur); };
  $$('[data-settings]').forEach(function (b) { b.innerHTML = icon('settings'); b.onclick = function () { renderSet(); UI.push('set'); }; });
  $$('[data-back]').forEach(function (b) { b.insertAdjacentHTML('afterbegin', icon('back') + '<span>Back</span>'); b.onclick = function () { UI.pop(); render(); }; });
  $$('[data-close]').forEach(function (b) { b.onclick = function () { UI.close(b.getAttribute('data-close')); }; });
  try { render(); } catch (e) { console.error(e); }
  UI.show('home');
})();
<\/script>
</body>
</html>
`;export{e as default};