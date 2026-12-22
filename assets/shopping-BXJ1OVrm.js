var e=`<!doctype html>
<!-- NAME: Shopping
IDEA: Your shopping list as tiles by aisle: type or paste what you need, tap things off as they go in the basket, and finish the shop, with your usuals, lists for each shop, prices and your loyalty cards.
SHORT: Tap it on, tap it off
PALETTE: #f5f6f2, #e8453c, #ffffff, #1d2420, #2f9e6e
MODEL: Bring!, AnyList, Listonic, Shopping UK, Our Groceries -->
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
</style>
</head>
<body>
<div class="ui-app" id="app">
  <section class="ui-screen" id="home">
    <div class="ui-scroll"><div class="sp-in">
      <div class="sp-top"><button class="sp-list" type="button" id="h-list" aria-label="Your lists"><span class="dot" id="h-dot"></span><b id="h-name">Shopping</b><span id="h-chev"></span></button><button class="ui-roundbtn" type="button" data-settings aria-label="Settings"></button></div>
      <div class="sp-sub" id="h-sub"></div>
      <div class="sp-prog" id="h-prog" hidden><div class="ui-progress"><i id="h-progi" style="width:0"></i></div></div>
      <form class="sp-add" id="h-form" autocomplete="off"><span class="lead" id="h-sic"></span><input id="h-in" type="text" maxlength="160" placeholder="Add an item, or a few" enterkeyhint="done" aria-label="Add an item, or a few"><button class="go soft" type="button" id="h-go" aria-label="Add several at once"></button></form>
      <div class="sp-sugs" id="h-sugs" hidden></div>
      <div class="ui-chips scroll sp-tools" id="h-tools"></div>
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

  /* ---------- our own drawings, in the kit's line style ---------- */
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
  // a drawing for each common thing, like the tiles in the shopping apps people know; the aisle's drawing for the rest
  var I = {
    apple: G('<path d="M12 7.5c-1.6-1.4-4.2-1.7-5.8.1-1.9 2.1-1.7 5.6-.5 8.6 1.1 2.8 3 4.8 4.6 4.8.8 0 1.1-.5 1.7-.5s.9.5 1.7.5c1.6 0 3.5-2 4.6-4.8 1.2-3 1.4-6.5-.5-8.6-1.6-1.8-4.2-1.5-5.8-.1z"/><path d="M12 7.5c0-2 .8-3.6 2.4-4.4"/>'),
    banana: G('<path d="M4.5 5.5c1 0 1.4.6 1.5 1.5.6 6.2 4.8 10.6 13.5 11-1.6 2.6-5 3.6-8.6 2.4C6 18.8 3.4 13.6 4.2 7.4"/><path d="M4.5 5.5l-.4-2"/>'),
    orange: G('<circle cx="12" cy="13.5" r="7.5"/><path d="M12 6c0-1.7 1.2-2.8 3.2-2.8 0 1.7-1.2 2.8-3.2 2.8z"/><path d="M9 12h.01M14.5 15.5h.01M11 16.5h.01M15 11h.01"/>'),
    lemon: G('<path d="M5 15.5c-1.6-3.4.2-8 4-9.8 3.5-1.6 7.6-.6 9.4 2.4l2-.6-.8 2c1.4 3.4-.4 7.6-4.2 9.4-3.6 1.6-7.6.6-9.4-2.4l-2 .6z"/>'),
    grapes: G('<circle cx="9.2" cy="9.5" r="2.4"/><circle cx="14.8" cy="9.5" r="2.4"/><circle cx="12" cy="13.8" r="2.4"/><circle cx="6.8" cy="13.8" r="2.4"/><circle cx="17.2" cy="13.8" r="2.4"/><circle cx="12" cy="18.3" r="2.4"/><path d="M12 7V3.5c1.2 0 3 .6 4 2"/>'),
    berry: G('<path d="M12 8.5c-3.6 0-7 1.2-7 4.4C5 17 9 21 12 21s7-4 7-8.1c0-3.2-3.4-4.4-7-4.4z"/><path d="M8 5.5L10 8.5l2-3.5 2 3.5 2-3"/><path d="M9.5 12.5h.01M14.5 12.5h.01M12 15h.01M10 17.5h.01M14 17.5h.01"/>'),
    cherry: G('<circle cx="7.5" cy="16.5" r="3.5"/><circle cx="16.5" cy="17" r="3.5"/><path d="M7.5 13c1.2-4.6 4.4-8 9.5-10M16.5 13.5c-.6-4-1-7.4.5-10.5"/>'),
    pear: G('<path d="M12 6.5c-1.6 0-2.6 1.4-2.8 3-.2 1.6-2.2 2.6-2.8 5.2C5.6 18 8 21 12 21s6.4-3 5.6-6.3C17 12.1 15 11.1 14.8 9.5c-.2-1.6-1.2-3-2.8-3z"/><path d="M12 6.5V3"/>'),
    avocado: G('<path d="M12 3c-3 0-5 4.6-6 9-1 4.6 1.6 9 6 9s7-4.4 6-9c-1-4.4-3-9-6-9z"/><circle cx="12" cy="15" r="3"/>'),
    tomato: G('<circle cx="12" cy="13.8" r="7.2"/><path d="M8.5 7.6l2 1.4L12 6.6l1.5 2.4 2-1.4"/><path d="M12 6.6V4"/>'),
    carrot: G('<path d="M5 19.5c3-1 8-4.2 11-8.5l-3-3c-4.2 3-7.2 8-8 11.5z"/><path d="M16 11c1-.6 3-2 4-4-1.6-.2-3 .4-4 1M13 8c.6-1 2-3 4-4 .2 1.6-.4 3-1 4"/><path d="M10 12.5l1.5 1.5M7.8 15.6l1.4 1.4"/>'),
    onion: G('<path d="M12 4.5c-.6 2-2.2 3-4.2 4.6C6 10.6 5 12.4 5 14.4c0 3.8 3.1 6.1 7 6.1s7-2.3 7-6.1c0-2-1-3.8-2.8-5.3C14.2 7.5 12.6 6.5 12 4.5z"/><path d="M12 10v10.5M9 11.5c-.9 2.2-.9 6 0 8.5M15 11.5c.9 2.2.9 6 0 8.5M12 4.5V2.5"/>'),
    leek: G('<path d="M9.5 21c0-5.8 1-10.6 2.5-14.5 1.5 3.9 2.5 8.7 2.5 14.5z"/><path d="M12 6.5C11 4.4 9 3.3 6.8 3.2c.9 2.1 3 3.3 5.2 3.3zM12 6.5c1-2.1 3-3.2 5.2-3.3-.9 2.1-3 3.3-5.2 3.3z"/><path d="M10 17h4"/>'),
    potato: G('<path d="M4.5 13.4c0-4 3.2-7.4 8-7.4S19.5 8.6 19.5 12c0 4.2-3.2 7-8 7-4.4 0-7-2.2-7-5.6z"/><path d="M9 11h.01M13 9.8h.01M15.5 14h.01M10 15.2h.01"/>'),
    broccoli: G('<path d="M9 13.2c-2.6 0-4-1.6-4-3.6S6.6 6 8.6 6.2C9 4.4 10.4 3 12 3s3 1.4 3.4 3.2C17.4 6 19 7.6 19 9.6s-1.4 3.6-4 3.6z"/><path d="M10 13.2L9 21h6l-1-7.8M12 13.2V17"/>'),
    mushroom: G('<path d="M3.5 12.5C3.5 7.8 7.3 4 12 4s8.5 3.8 8.5 8.5z"/><path d="M9.5 12.5v5.5a2.5 2.5 0 0 0 5 0v-5.5"/><path d="M8 8.5h.01M15.5 8h.01M12 7h.01"/>'),
    pepper: G('<path d="M12 7.5c-1.2-1-3.6-1.4-5 0-2 2-2 7 0 10 1 1.5 2.4 3 4 3 .6 0 .8-.3 1-.3s.4.3 1 .3c1.6 0 3-1.5 4-3 2-3 2-8 0-10-1.4-1.4-3.8-1-5 0z"/><path d="M12 7.5V5c0-.9.6-1.6 1.6-1.6"/>'),
    cucumber: G('<path d="M5.6 19.4c-1.6-1.6-1.4-4.4.4-6.2l7.2-7.2c1.8-1.8 4.6-2 6.2-.4s1.4 4.4-.4 6.2l-7.2 7.2c-1.8 1.8-4.6 2-6.2.4z"/><path d="M9 13.5h.01M12 10.5h.01M15 7.5h.01M11 16h.01M14 13h.01"/>'),
    leaf: G('<path d="M12 21c-5 0-8-3.2-8-7 2 0 3 .6 4 1.6C7.6 11 9 7.2 12 4c3 3.2 4.4 7 4 11.6 1-1 2-1.6 4-1.6 0 3.8-3 7-8 7z"/><path d="M12 21V11"/>'),
    cabbage: G('<circle cx="12" cy="12.5" r="8"/><path d="M12 4.5c-2.6 3.4-2.6 12.6 0 16M12 4.5c2.6 3.4 2.6 12.6 0 16M4.6 10c4.4 1.4 10.4 1.4 14.8 0"/>'),
    corn: G('<path d="M12 3c-3 0-4.5 4-4.5 9s1.5 9 4.5 9 4.5-4 4.5-9S15 3 12 3z"/><path d="M8 8h8M7.6 12h8.8M8 16h8M12 3v18"/>'),
    pumpkin: G('<path d="M12 7c-1-1-3-1.4-4.4-.5C4 8.2 3.6 13 5 16.5c1 2.5 3.4 3.5 5 2.5.6.4 1.3.5 2 .5s1.4-.1 2-.5c1.6 1 4 0 5-2.5 1.4-3.5 1-8.3-2.6-10C15 5.6 13 6 12 7z"/><path d="M12 7V4.2c0-.7.5-1.2 1.2-1.2M10 7.6c-1 3-1 8 0 11.4M14 7.6c1 3 1 8 0 11.4"/>'),
    peas: G('<path d="M3 15.5c4-6.2 10-9.2 18-9-2 6.4-9 11-18 9z"/><circle cx="9" cy="13.6" r="1.4"/><circle cx="12.6" cy="11.6" r="1.4"/><circle cx="16.2" cy="9.6" r="1.4"/>'),
    croissant: G('<path d="M3.5 15c1-4.2 4.2-7.5 8.5-7.5s7.5 3.3 8.5 7.5c-1.6.6-3.2.5-4.2-.5-.6 2-2.2 3.2-4.3 3.2s-3.7-1.2-4.3-3.2c-1 1-2.6 1.1-4.2.5z"/><path d="M10 9.5l.6 4.6M14 9.5l-.6 4.6"/>'),
    bagel: G('<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="2.6"/><path d="M7 8.6l1 .6M16.4 8.2l-.9.8M15.8 16l-.6-1"/>'),
    flatbread: G('<ellipse cx="12" cy="12" rx="9" ry="6.5"/><path d="M8 10.5h.01M12 13.5h.01M15.5 10h.01M10 15h.01M16 14h.01"/>'),
    roll: G('<path d="M3.5 15.2C3.5 11 7.3 8 12 8s8.5 3 8.5 7.2c0 1.8-1.4 2.8-3 2.8h-11c-1.6 0-3-1-3-2.8z"/><path d="M9 10.5l1 3M12 9.5V13M15 10.5l-1 3"/>'),
    eggs: G('<path d="M9 21c-3 0-5-2.2-5-5.4S6 7 9 7s5 5.4 5 8.6S12 21 9 21z"/><path d="M15.4 17.6c2.6-.2 4.6-2 4.6-4.7C20 9.6 18 6 15.4 6c-.9 0-1.7.4-2.4 1"/>'),
    cheese: G('<path d="M3 17.5V11l11.5-6L21 9.5v8z"/><path d="M3 11h18"/><circle cx="8" cy="14.3" r="1.3"/><circle cx="15.4" cy="14.6" r="1.7"/>'),
    tub: G('<path d="M5 8.5h14l-1.6 10.7a2 2 0 0 1-2 1.8H8.6a2 2 0 0 1-2-1.8z"/><path d="M4 8.5h16M6.5 5h11v3.5h-11z"/><path d="M9 13.5h6"/>'),
    butter: G('<path d="M3 11.5l4-4h14v9H3z"/><path d="M3 11.5h14v5M17 11.5l4-4"/><path d="M7 14h6"/>'),
    carton: DRAW.dairy,
    drumstick: G('<path d="M15.5 3.5a5 5 0 0 1 1.7 9.7c-1.4.5-2.8.4-4-.2l-3.4 3.4"/><path d="M15.5 3.5a5 5 0 0 0-4.6 6.9L7.6 13.8"/><path d="M7.6 13.8l2.2 2.6M7.4 14.2l-2.2-.4a1.8 1.8 0 1 0-.6 2.6 1.8 1.8 0 1 0 2.6.6z"/>'),
    fish: G('<path d="M2.5 12c3.4-4.3 7.6-5.4 10.6-5.4 3.6 0 6 2.2 7.9 5.4-1.9 3.2-4.3 5.4-7.9 5.4-3 0-7.2-1.1-10.6-5.4z"/><circle cx="16.4" cy="11.2" r="1"/><path d="M11 9.4c.8 1.6.8 3.6 0 5.2"/>'),
    bacon: G('<path d="M3 9c3-3 5 1 8-1.6S16 5 21 7v6.4c-5-2-7 .4-10 3S6 16 3 19z"/><path d="M6 11.6c2-1 3.4.6 5.4-.6s3.4-2 6.4-1"/>'),
    sausage: G('<path d="M5.4 19.6c-1.8-1.8-1.6-4.6.4-6.6l7-7c2-2 4.8-2.2 6.6-.4s1.6 4.6-.4 6.6l-7 7c-2 2-4.8 2.2-6.6.4z"/><path d="M5.6 19.4L4 21M18.4 4.6L20 3M10 12.4c1-1 2.4-1.6 3.6-1.6"/>'),
    burger: G('<path d="M4 10.5a8 5.6 0 0 1 16 0z"/><path d="M3 13.8h18"/><path d="M4 17h16v.5a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 17.5z"/><path d="M9 7.6h.01M12 6.8h.01M15 7.6h.01"/>'),
    icecream: G('<path d="M7.4 11.5l4.6 9.5 4.6-9.5"/><path d="M6.4 11.5a5.6 5.6 0 0 1 11.2 0z"/><path d="M9.5 15.4l5-1.4"/>'),
    pizza: G('<path d="M12 21L3.6 6c5.4-2.8 11.4-2.8 16.8 0z"/><path d="M5.3 9c4.4-2 9-2 13.4 0"/><circle cx="11" cy="11.6" r="1.2"/><circle cx="14" cy="14.6" r="1"/><circle cx="9.6" cy="15.2" r=".8"/>'),
    fries: G('<path d="M6 11l1.6 10h8.8L18 11z"/><path d="M8 11V4.5M11 11V3M14 11V4.5M16.6 11V6.5"/>'),
    pasta: G('<path d="M3.5 12h17a8.5 8.5 0 0 1-17 0z"/><path d="M8 12c0-3 2-6 4-8M11.5 12c0-2.6 1.6-5.2 4-7M15.5 12c0-2 1-4 3-5"/>'),
    soup: G('<path d="M3.5 12h17a8.5 8.5 0 0 1-17 0z"/><path d="M9 8.5c0-1 1-1.5 1-2.6S9 4.4 9 3.4M14 8.5c0-1 1-1.5 1-2.6s-1-1.5-1-2.5"/>'),
    sack: G('<path d="M7 7h10l2 4v8.5a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V11z"/><path d="M7 7l1-3.5h8L17 7"/><path d="M9 14.5h6M10 17.5h4"/>'),
    cereal: G('<rect x="6" y="3" width="12" height="18" rx="1.5"/><path d="M9 13.5h6a3 3 0 0 1-6 0z"/><path d="M10.5 10.5h.01M13.5 10.5h.01M12 8.6h.01"/>'),
    tin: G('<ellipse cx="12" cy="5.6" rx="6" ry="2"/><path d="M6 5.6v13c0 1.1 2.7 2 6 2s6-.9 6-2v-13"/><path d="M6 10c0 1.1 2.7 2 6 2s6-.9 6-2M6 15c0 1.1 2.7 2 6 2s6-.9 6-2"/>'),
    jar: G('<path d="M7 8h10v11a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2z"/><rect x="7.5" y="3" width="9" height="5" rx="1"/><path d="M10 13.5h4"/>'),
    squeeze: G('<path d="M8.6 8.5h6.8l1 11.5a1.5 1.5 0 0 1-1.5 1.5H9.1A1.5 1.5 0 0 1 7.6 20z"/><path d="M10 8.5V5.5h4v3M11 5.5l1-3 1 3"/><path d="M10 13.5h4"/>'),
    shaker: G('<path d="M8 8.5h8l1 11.5a1.5 1.5 0 0 1-1.5 1.5h-7A1.5 1.5 0 0 1 7 20z"/><path d="M8.6 8.5V6a3.4 3.4 0 0 1 6.8 0v2.5"/><path d="M11 5h.01M13 5h.01M12 3.6h.01"/>'),
    cube: G('<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M4 7.5L12 12l8-4.5M12 12v9"/>'),
    cup: icon('cup'),
    glass: icon('glass'),
    pint: G('<path d="M6 5h11l-1.5 15a1.5 1.5 0 0 1-1.5 1.4H9A1.5 1.5 0 0 1 7.5 20z"/><path d="M6.4 9h10.2"/><path d="M17 8.5h1.5a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2h-2"/>'),
    can: G('<path d="M8 3h8M7.6 5h8.8l-.4-2M7.6 5L7 7v12.5A1.5 1.5 0 0 0 8.5 21h7a1.5 1.5 0 0 0 1.5-1.5V7l-.6-2"/><path d="M7 9h10M7 17h10"/>'),
    cookie: G('<circle cx="12" cy="12" r="8.5"/><path d="M9 9h.01M14.5 8.5h.01M15.5 13.6h.01M9.4 14.6h.01M12 11.6h.01"/>'),
    choc: G('<rect x="6" y="3" width="12" height="18" rx="1.5"/><path d="M6 9h12M6 15h12M12 3v18"/>'),
    popcorn: G('<path d="M6 10l1.8 11h8.4L18 10"/><path d="M6 10c-1.6-1-1-3.6 1-3.6 0-2 2.6-2.8 3.6-1.4.6-1.6 2.6-1.6 3.2-.2 1-1.4 3.6-.6 3.6 1.6 2 0 2.6 2.6.8 3.6z"/><path d="M10 10l.6 11M14 10l-.6 11"/>'),
    loo: G('<ellipse cx="8" cy="12" rx="4.5" ry="7"/><ellipse cx="8" cy="12" rx="1.4" ry="2.2"/><path d="M8 5h9c2.5 0 4.5 3.1 4.5 7s-2 7-4.5 7H8"/>'),
    binbag: G('<path d="M8 7.5c-2 3-3 6-3 9a4.5 4.5 0 0 0 4.5 4.5h5A4.5 4.5 0 0 0 19 16.5c0-3-1-6-3-9"/><path d="M8 7.5L9.5 4h5L16 7.5M8 7.5h8"/><path d="M10 4L8.6 2M14 4l1.4-2"/>'),
    sponge: G('<rect x="3" y="8" width="18" height="10" rx="2"/><path d="M3 12h18M7 15h.01M11 15.5h.01M15 15h.01M18 15.5h.01"/>'),
    battery: G('<rect x="3" y="7" width="16" height="10" rx="2"/><path d="M21 10v4M7 12h4M9 10v4"/>'),
    bulb: G('<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.6 10.8c.6.5.9 1.2.9 2v.2h5.4v-.2c0-.8.3-1.5.9-2A6 6 0 0 0 12 3z"/>'),
    spray: G('<path d="M8 9h7l1 11a1.5 1.5 0 0 1-1.5 1.5h-6A1.5 1.5 0 0 1 7 20z"/><path d="M10 9V6h4v3M10 6V4h6l-2 2M18.5 4.5h.01M18.5 7.5h.01M20.5 6h.01"/>'),
    nappy: G('<path d="M3 6.5h18v3.6a9 9 0 0 1-18 0z"/><path d="M3 10c2 0 4.4 2 4.6 5M21 10c-2 0-4.4 2-4.6 5"/>'),
    brush: G('<path d="M4 20.5l9.5-9.5"/><path d="M13.5 11l5-5 2.5 2.5-5 5z"/><path d="M15 8l1.6 1.6M17 6.2l1.4 1.4"/>'),
    candle: G('<rect x="9" y="10" width="6" height="11" rx="1"/><path d="M12 10V8M12 8c-1.3-1.3-1.3-3 0-4.4 1.3 1.4 1.3 3.1 0 4.4z"/>'),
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
  function drawOf(name, cat) {
    var k = norm(name), key = k + '|' + cat; if (DRAWN[key]) return DRAWN[key];
    var d = null; for (var i = 0; i < ITEMS.length; i++) if (ITEMS[i][0].test(k)) { d = ITEMS[i][1] ? I[ITEMS[i][1]] : null; break; }
    return (DRAWN[key] = d || DRAW[cat] || DRAW.other);
  }
  var PASTE = G('<rect x="6" y="4" width="12" height="17" rx="2"/><path d="M9 4V3h6v1M9 10h6M9 14h6M9 18h3"/>');
  var WHISK = G('<path d="M12 21v-6"/><path d="M12 15c-3.5 0-5-4-5-7.5S9.2 3 12 3s5 1 5 4.5S15.5 15 12 15z"/><path d="M12 3v12M9.2 4.2c-.9 2.6-.6 7.4 2.8 10.8M14.8 4.2c.9 2.6.6 7.4-2.8 10.8"/>');
  var CARD = G('<rect x="3" y="6" width="18" height="13" rx="2.5"/><path d="M7 15h.01M10 15h4M3 10h18"/>');
  var TAG = G('<path d="M3 12V4a1 1 0 0 1 1-1h8l9 9-9 9z"/><circle cx="7.5" cy="7.5" r="1.5"/>');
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
  var BASKET = '<svg viewBox="0 0 176 118" aria-hidden="true">' +
    '<ellipse cx="88" cy="108" rx="66" ry="6" fill="color-mix(in srgb, var(--ink) 8%, transparent)"/>' +
    '<g class="ui-sway" style="transform-origin:52px 60px"><path d="M52 60c-6-14-2-30 8-40 2 14-1 28-8 40z" fill="#2f9e44"/><path d="M52 60c-10-10-22-14-32-12 8 10 20 14 32 12z" fill="#40c057"/><path d="M53 60c4-12 14-20 26-22-4 12-14 20-26 22z" fill="#37b24d"/></g>' +
    '<rect x="96" y="22" width="22" height="40" rx="4" fill="#fff" stroke="#3b7dd8" stroke-width="3"/><path d="M96 34h22" stroke="#3b7dd8" stroke-width="3"/><path d="M100 22l4-8h6l4 8" fill="#d0e2fb" stroke="#3b7dd8" stroke-width="3" stroke-linejoin="round"/>' +
    '<path d="M120 50c2-12 14-20 26-16 4 12-6 24-20 24-3 0-5-4-6-8z" fill="#d9822b"/><path d="M128 44c4-2 8-3 12-2M126 50c5-2 10-3 15-2" stroke="#f3c48b" stroke-width="2.5" stroke-linecap="round"/>' +
    '<circle cx="70" cy="50" r="11" fill="#e8453c"/><path d="M70 39c1-4 4-6 7-6" stroke="#5c3a1e" stroke-width="2.5" stroke-linecap="round" fill="none"/><path d="M72 37c3-3 7-3 9-1-2 3-6 4-9 1z" fill="#40c057"/>' +
    '<path d="M28 58h120l-10 42a8 8 0 0 1-8 6H46a8 8 0 0 1-8-6z" fill="color-mix(in srgb, var(--accent) 16%, var(--surface))" stroke="var(--accent)" stroke-width="3.5" stroke-linejoin="round"/>' +
    '<path d="M44 70l6 28M64 70l3 28M88 70v28M112 70l-3 28M132 70l-6 28M36 84h104" stroke="var(--accent)" stroke-width="2.5" stroke-linecap="round" opacity=".55"/>' +
    '<path d="M22 58h132" stroke="var(--accent)" stroke-width="5" stroke-linecap="round"/></svg>';
  // a full basket with a tick, for when everything is in it
  var FULL = '<svg viewBox="0 0 150 100" aria-hidden="true">' +
    '<ellipse cx="75" cy="92" rx="56" ry="5" fill="color-mix(in srgb, var(--ink) 8%, transparent)"/>' +
    '<rect x="40" y="18" width="18" height="34" rx="3" fill="#fff" stroke="#3b7dd8" stroke-width="3"/><path d="M40 28h18" stroke="#3b7dd8" stroke-width="3"/>' +
    '<path d="M60 40c2-10 12-17 22-14 3 10-5 20-17 20-2 0-4-3-5-6z" fill="#d9822b"/><circle cx="92" cy="38" r="10" fill="#e8453c"/><path d="M96 26c4-10 14-14 22-12-2 10-10 16-22 12z" fill="#40c057"/>' +
    '<path d="M22 46h106l-9 36a7 7 0 0 1-7 5H38a7 7 0 0 1-7-5z" fill="color-mix(in srgb, var(--good) 16%, var(--surface))" stroke="var(--good)" stroke-width="3.5" stroke-linejoin="round"/>' +
    '<path d="M18 46h114" stroke="var(--good)" stroke-width="5" stroke-linecap="round"/>' +
    '<circle cx="118" cy="22" r="16" fill="var(--good)"/><path d="M110 22l5 5 10-11" stroke="#fff" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var RECEIPT = '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M14 6h36v52l-6-4-6 4-6-4-6 4-6-4-6 4z" fill="color-mix(in srgb, var(--accent) 12%, var(--surface))" stroke="var(--accent)" stroke-width="3" stroke-linejoin="round"/><path d="M22 18h20M22 26h20M22 34h12" stroke="var(--accent)" stroke-width="3" stroke-linecap="round"/><path d="M36 42h6" stroke="var(--ink)" stroke-width="3.5" stroke-linecap="round"/></svg>';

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
    return '<div class="sp-empty">' + BASKET + '<b>Your list is empty</b><p>Type what you need above, a few at once if you like, or tap things below.</p><div class="acts">' +
      '<button class="ui-btn block" type="button" data-tpl="basics" data-f="templates">Start with your weekly basics</button>' +
      '<button class="ui-btn gray block" type="button" data-tool="paste">Paste a list or a recipe</button></div></div>';
  }
  function doneHtml(bk) { return '<div class="sp-done">' + FULL + '<b>Everything’s in the basket</b><p>' + bk.length + (bk.length === 1 ? ' thing' : ' things') + ' ticked off. Finish the shop once you’ve paid.</p><button class="ui-btn block" type="button" id="h-finish2">Finish shop</button></div>'; }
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
    return '<div class="sp-sec"><div class="sp-sh"><h2>In season in ' + MONTHS[m] + '</h2></div><div class="sp-grid">' + names.map(function (n) { return catTile(n, guess(n), 'At its best now'); }).join('') + '</div></div>';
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
    if (it.length) bits.push(it.length + ' to get');
    if (bk.length) bits.push(bk.length + ' in the basket');
    if (!it.length && !bk.length) bits.push('Nothing to get yet');
    if (many) bits.push(S.lists.length + ' lists');
    $('#h-sub').textContent = bits.join(' · ');
    $('#h-prog').hidden = !bk.length; $('#h-progi').style.width = (bk.length ? Math.round(bk.length / (bk.length + it.length) * 100) : 0) + '%';
    renderTools(); renderSugs(); renderGoes();
    var h = moneyHtml(it, bk, l);
    if (!it.length && bk.length) h += doneHtml(bk);
    else if (!it.length) h += emptyHtml();
    else h += '<div class="sp-sec" id="h-tobuy" style="margin-top:16px">' + (S.view === 'rows' ? rowsHtml(it) : tilesHtml(it)) + '</div>';
    if (bk.length) h += basketHtml(bk, l);
    h += dueHtml() + usualsHtml() + seasonHtml() + catalogHtml();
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
    $('#h-tools').innerHTML = t.map(function (x) { return '<button class="ui-chip" type="button" data-tool="' + x[0] + '"' + (x[3] ? ' data-f="' + x[3] + '"' : '') + '>' + x[2] + x[1] + '</button>'; }).join('');
    $$('#h-tools [data-tool]').forEach(function (b) { b.onclick = function () { tool(b.getAttribute('data-tool')); }; });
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
  var BAG = '<svg viewBox="0 0 150 104" aria-hidden="true"><ellipse cx="75" cy="98" rx="46" ry="4.5" fill="color-mix(in srgb, var(--ink) 8%, transparent)"/>' +
    '<g class="ui-sway" style="transform-origin:62px 40px"><path d="M62 40c-4-10 0-22 8-28 1 10-2 20-8 28z" fill="#2f9e44"/><path d="M63 40c3-9 11-15 20-16-3 9-11 15-20 16z" fill="#40c057"/></g>' +
    '<rect x="78" y="16" width="16" height="30" rx="3" fill="#fff" stroke="#3b7dd8" stroke-width="2.5"/><path d="M78 25h16" stroke="#3b7dd8" stroke-width="2.5"/>' +
    '<path d="M40 36h70l6 54a6 6 0 0 1-6 7H40a6 6 0 0 1-6-7z" fill="#e9c995" stroke="#a1683a" stroke-width="3" stroke-linejoin="round"/>' +
    '<path d="M58 46v-6a17 17 0 0 1 34 0v6" fill="none" stroke="#a1683a" stroke-width="3" stroke-linecap="round"/><circle cx="58" cy="47" r="2.5" fill="#a1683a"/><circle cx="92" cy="47" r="2.5" fill="#a1683a"/>' +
    '<path d="M48 70h54" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/></svg>';
  var SLIP = '<svg viewBox="0 0 150 104" aria-hidden="true"><ellipse cx="75" cy="98" rx="40" ry="4.5" fill="color-mix(in srgb, var(--ink) 8%, transparent)"/>' +
    '<path d="M50 8h50v84l-8-5-8 5-8-5-9 5-8-5-9 5z" fill="var(--surface)" stroke="var(--accent)" stroke-width="3" stroke-linejoin="round"/>' +
    '<path d="M60 24h30M60 34h22M60 44h26M60 54h18" stroke="color-mix(in srgb, var(--accent) 45%, var(--surface))" stroke-width="3" stroke-linecap="round"/><path d="M60 70h14M80 70h10" stroke="var(--ink)" stroke-width="3.5" stroke-linecap="round"/>' +
    '<circle cx="110" cy="28" r="14" fill="#2f9e44"/><path d="M110 20v16M114 23.5c-1-1.5-2.5-2-4-2-2.2 0-4 1.2-4 3s1.8 2.6 4 3 4 1.4 4 3.2-1.8 3-4 3c-1.8 0-3.3-.6-4.2-2" stroke="#fff" stroke-width="2.2" fill="none" stroke-linecap="round"/></svg>';
  var CARDS = '<svg viewBox="0 0 150 104" aria-hidden="true"><ellipse cx="75" cy="98" rx="48" ry="4.5" fill="color-mix(in srgb, var(--ink) 8%, transparent)"/>' +
    '<g transform="rotate(-8 75 52)"><rect x="28" y="22" width="88" height="56" rx="9" fill="#7950f2"/><circle cx="104" cy="30" r="22" fill="#fff" opacity=".12"/></g>' +
    '<g transform="rotate(5 75 52)"><rect x="34" y="30" width="88" height="56" rx="9" fill="#3b7dd8"/><rect x="44" y="40" width="28" height="6" rx="3" fill="#fff" opacity=".9"/>' +
    '<g fill="#fff">' + [0, 3, 5, 9, 11, 14, 17, 19, 23, 26, 28, 31, 35, 37, 40, 43, 45, 49].map(function (x, i) { return '<rect x="' + (46 + x * 1.2) + '" y="58" width="' + (i % 3 ? 1.2 : 2.4) + '" height="18"/>'; }).join('') + '</g></g></svg>';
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