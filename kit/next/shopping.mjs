// After AnyList (82,322 US ratings, the most of the list apps looked up): one add box between small buttons, a full-width band for each aisle, a picture and a
// pencil on each row. Ours says the price too, keeps what is ticked in its place, and has the add box as a box to type in.
export const pin = { accent: '#218358', 'accent-ink': '#ffffff', 'accent-soft': '#e6f6eb', bg: '#ffffff', fill: '#f1f0ef', line: '#e9e8e6' };
export const css = `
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
`;
// a word in the thing's name, and the picture for it (public/kit3d, Fluent Emoji 3D, MIT); its aisle's picture where there is none of its own
const FOOD = 'apple:apple,cider;banana:banana;orange:orange,satsuma,clementine,tangerine;grapes:grape;strawberry:strawberr;blueberries:blueberr,berries;lemon:lemon,lime,squash;avocado:avocado;tomato:tomato;onion:onion,shallot;garlic:garlic;potato:potato;carrot:carrot;broccoli:broccoli;pepper:pepper;cucumber:cucumber,courgette;greens:lettuce,spinach,kale,greens,cabbage;salad:salad;mushroom:mushroom;corn:corn,sweetcorn;peas:peas,green bean;chilli:chilli;herb:basil,coriander,parsley,mint,herb;pear:pear;peach:peach,nectarine;mango:mango;pineapple:pineapple;kiwi:kiwi;melon|watermelon:melon;cherries:cherr;coconut:coconut;leek:leek;bread:bread,loaf,toast,roll,bun;bagel:bagel;croissant:croissant;burrito:wrap,tortilla;pancakes:pancake,crumpet;milk:milk,cream;egg:egg;butter:butter,spread;cheese:cheese,halloumi,cheddar,mozzarella,feta;ice-cream:ice cream;chicken|meal:chicken,turkey;steak:steak,beef,mince,lamb,pork;meal:sausage;fish:fish,salmon,tuna,cod,prawn;pizza:pizza;pasta:pasta,spaghetti,lasagne;rice:rice;noodles:noodle;cereal:cereal,oats,porridge,granola;beans:beans,chickpea,lentil;honey:honey,syrup,jam;salt:salt;jar:sauce,mayo,ketchup,oil,pesto;coffee:coffee;tea:tea;droplet:water;smoothie:juice,smoothie;wine:wine;beer:beer,lager;cocktail:gin,vodka,fizzy,cola,lemonade;cookie:biscuit,cookie,cracker;chocolate:chocolate;peanuts:nuts,peanut,almond;popcorn:popcorn,crisp;toilet:toilet;soap:soap,shampoo,conditioner,gel,washing;sponge:sponge,scourer;bucket:bleach,cleaner,spray;wastebasket:bin bag,bin liner;bubbles:laundry,dishwasher,detergent;battery:batter;light-bulb:bulb;toothbrush:tooth;lotion:lotion,cream,sun;plaster:plaster;pill:paracetamol,ibuprofen,vitamin;baby-bottle:formula,nappy,nappies,baby,wipes;dog:dog;cat:cat;bone:treat;birthday-cake:cake;candle:candle;rose:flowers;gift:present,gift,wrapping;doughnut:doughnut;fir:mince pie';
const AISLE = { veg: 'carrot', bread: 'bread', dairy: 'milk', meat: 'steak', frozen: 'snowflake', cupboard: 'jar', drinks: 'droplet', snacks: 'cookie', house: 'broom', care: 'bubbles', baby: 'baby-bottle', pets: 'paw', other: 'basket' };
const words = FOOD.split(';').flatMap((x) => { const [n, w] = x.split(':'); return w.split(',').map((y) => [y, n.split('|').pop()]); }).sort((a, b) => b[0].length - a[0].length);
// Phosphor's eye (MIT), quoted for the page's own code
const EYE = `'<svg class="ui-i" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="M247.31,124.76c-.35-.79-8.82-19.58-27.65-38.41C194.57,61.26,162.88,48,128,48S61.43,61.26,36.34,86.35C17.51,105.18,9,124,8.69,124.76a8,8,0,0,0,0,6.5c.35.79,8.82,19.57,27.65,38.4C61.43,194.74,93.12,208,128,208s66.57-13.26,91.66-38.34c18.83-18.83,27.3-37.61,27.65-38.4A8,8,0,0,0,247.31,124.76ZM128,192c-30.78,0-57.67-11.19-79.93-33.25A133.47,133.47,0,0,1,25,128,133.33,133.33,0,0,1,48.07,97.25C70.33,75.19,97.22,64,128,64s57.67,11.19,79.93,33.25A133.46,133.46,0,0,1,231.05,128C223.84,141.46,192.43,192,128,192Zm0-112a48,48,0,1,0,48,48A48.05,48.05,0,0,0,128,80Zm0,80a32,32,0,1,1,32-32A32,32,0,0,1,128,160Z"/></svg>'`;
export const swaps = [
  [/ {6}<div class="sp-top"><button class="sp-list"[^\n]*\n {6}<div class="sp-sub" id="h-sub"><\/div>\n/, `      <div class="nx-hd"><button class="sp-list" type="button" id="h-list" aria-label="Your lists"><span class="dot" id="h-dot"></span><b id="h-name">Shopping</b><span id="h-chev"></span></button><div class="sp-sub" id="h-sub"></div><button class="nx-ib" type="button" id="nx-more" aria-label="More"></button></div>\n`],
  ['      <form class="sp-add" id="h-form"', '      <div class="nx-tl"><button class="nx-ib" type="button" id="nx-us" data-f="recent" aria-label="Your usuals"></button><form class="sp-add" id="h-form"'],
  ['placeholder="Add an item, or a few"', 'placeholder="Add an item"'],
  ['aria-label="Add several at once"></button></form>\n', 'aria-label="Add several at once"></button></form><button class="nx-ib" type="button" id="nx-eye" aria-pressed="false" aria-label="Hide what is in the basket"></button></div>\n'],
  ['      <div class="ui-chips scroll sp-tools" id="h-tools"></div>\n', '      <span id="h-tools" hidden></span>\n'],
  ['<div class="ui-sheet" id="sh-lists"', `<div class="ui-sheet" id="sh-more" hidden role="dialog" aria-label="More">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><span></span><h2>More</h2><button class="ui-navbtn strong" type="button" data-close="sh-more">Done</button></div>
  <div class="ui-sheet-body"><div class="ui-list" id="nx-tools" style="margin-bottom:18px"></div></div>
</div>
<div class="ui-sheet" id="sh-lists"`],
  ['  function drawOf(name, cat) {\n', `  var WORDS = ${JSON.stringify(words)}, AISLE = ${JSON.stringify(AISLE)};
  function pic3(n) { return '<img class="p3" alt="" draggable="false" src="' + esc((root.getAttribute('data-kit3d') || 'kit3d/') + n + '.webp') + '">'; }
  function drawOf(name, cat) {
    var w = ' ' + String(name || '').toLowerCase(); for (var j = 0; j < WORDS.length; j++) if (w.indexOf(' ' + WORDS[j][0]) >= 0) return pic3(WORDS[j][1]);
    return pic3(AISLE[cat] || 'basket');
  }
  function drawOld(name, cat) {
`],
  ['  function rowHtml(x, done) {\n', `  function nxRow(x, done) {
    var ph = UI.on('photos') ? photoOf(x) : null, cs = UI.on('prices') ? cost(x) : null, l = lineOf(x);
    return '<div class="ui-swipe nx-sw" data-sw="' + x.id + '"' + (done ? ' data-bk="1"' : '') + '><button class="ui-swipe-act" type="button">Delete</button><div class="ui-swipe-row nx-r' + (done ? ' x' : '') + '"><button class="t" type="button" ' + (done ? 'data-unbuy' : 'data-buy') + '="' + x.id + '">' + (ph ? '<img class="ph" src="' + esc(ph) + '" alt="">' : drawOf(x.name, catOf(x.cat).id)) + '<span class="n"><b>' + esc(x.name) + '</b>' + (l ? '<small>' + esc(l) + '</small>' : '') + '</span>' + (cs != null ? '<em>' + money(cs) + '</em>' : '') + '</button><button class="e" type="button" data-bleed data-ed="' + x.id + '"' + (done ? ' data-in="1"' : '') + ' aria-label="Change ' + esc(x.name) + '">' + icon('edit') + '</button></div></div>';
  }
  function nxTotal(it, bk, l) {
    if (!UI.on('prices')) return '';
    var t = Math.round((sum(it) + sum(bk)) * 100) / 100; if (!t && !l.budget) return '';
    return '<div class="nx-tot" data-f="prices"><b>' + money(t) + (bk.length && it.length ? ', ' + money(sum(bk)) + ' in the basket' : ' in all') + '</b>' + (l.budget ? '<span>' + (t > l.budget ? money(t - l.budget) + ' over' : money(l.budget - t) + ' left') + '</span>' : '') + '</div>';
  }
  function rowHtml(x, done) {
`],
  ["    if (it.length) bits.push(it.length + ' to get');\n    if (bk.length) bits.push(bk.length + ' in the basket');\n", "    if (it.length) bits.push(bk.length ? it.length + ' of ' + (it.length + bk.length) + ' still to get' : it.length + ' to get');\n    else if (bk.length) bits.push('All ' + bk.length + ' in the basket');\n"],
  ["    if (many) bits.push(S.lists.length + ' lists');\n", "    $('#nx-eye').hidden = !bk.length; $('#nx-eye').classList.toggle('nx-off', !!S.hideBk); $('#nx-eye').setAttribute('aria-pressed', S.hideBk ? 'true' : 'false');\n"],
  ['    var h = moneyHtml(it, bk, l);\n', "    var h = '';\n"],
  [/ {4}else h \+= '<div class="sp-sec" id="h-tobuy"[^\n]*\n {4}if \(bk\.length\) h \+= basketHtml\(bk, l\);\n {4}h \+= dueHtml\(\)[^\n]*\n/, `    if (it.length || bk.length) {
      var gone = {}; bk.forEach(function (x) { gone[x.id] = 1; });
      h += '<div id="h-tobuy">' + groups(it.concat(S.hideBk ? [] : bk)).map(function (g) { return '<h2 class="nx-band">' + g.cat.t + '</h2>' + g.items.map(function (x) { return nxRow(x, !!gone[x.id]); }).join(''); }).join('') + '</div>' + nxTotal(it, bk, l);
      if (bk.length && it.length) h += '<div class="nx-fin"><button class="ui-btn block gray" type="button" id="h-finish">Finish shop</button></div>';
      h += dueHtml();
    } else h += dueHtml() + usualsHtml() + catalogHtml();
`],
  ["    var hc = $('#h-card');", "    $$('#h-body [data-ed]').forEach(function (b) { b.onclick = function () { openItem(b.getAttribute('data-ed'), b.hasAttribute('data-in')); }; });\n    var hc = $('#h-card');"],
  [/ {4}\$\('#h-tools'\)\.innerHTML = [^\n]*\n {4}\$\$\('#h-tools \[data-tool\]'\)[^\n]*\n/, `    var l = L(), c = UI.on('cards') && l.card ? S.cards.filter(function (k) { return k.id === l.card; })[0] : null;
    $('#nx-tools').innerHTML = (c ? '<button class="ui-row" type="button" data-nxt="card" data-f="cards">' + CARD + '<span class="ui-row-main"><span class="ui-row-title">Show your ' + esc(c.shop) + ' card</span></span></button>' : '') + t.concat([['set', 'Settings', icon('settings'), '']]).map(function (x) { return '<button class="ui-row" type="button" data-nxt="' + x[0] + '"' + (x[3] ? ' data-f="' + x[3] + '"' : '') + '>' + x[2] + '<span class="ui-row-main"><span class="ui-row-title">' + x[1] + '</span></span></button>'; }).join('');
    $$('#nx-tools [data-nxt]').forEach(function (b) { b.onclick = function () { var k = b.getAttribute('data-nxt'); UI.close('sh-more'); setTimeout(function () { if (k === 'set') { renderSet(); UI.push('set'); } else if (k === 'card') showCard(L().card); else tool(k); }, 260); }; });
`],
  ["return '<div class=\"sp-empty\">' + BASKET + '<b>Your list is empty</b>", "return '<div class=\"nx-zero\">' + pic3('basket') + '<b>Your list is empty</b>"],
  ["return '<div class=\"sp-done\">' + FULL + '<b>Everything’s in the basket</b>", "return '<div class=\"nx-zero\">' + pic3('shopping-bags') + '<b>Everything’s in the basket</b>"],
  ["  $('#h-chev').innerHTML = icon('down');", `  $('#nx-more').innerHTML = icon('more'); $('#nx-more').onclick = function () { renderTools(); UI.sheet('sh-more'); };\n  $('#nx-us').innerHTML = icon('history'); $('#nx-us').onclick = function () { tool('hist'); };\n  $('#nx-eye').innerHTML = ${EYE};  $('#nx-eye').onclick = function () { S.hideBk = !S.hideBk; save(); render(); };\n  $('#h-chev').innerHTML = icon('down');`],
];
