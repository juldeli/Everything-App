/* Depth, a test switch (20 December 2026): written in after the kit only when <html data-depth> is set.
   UI.pic(words) gives a 3D picture from the kit's own set (Microsoft Fluent Emoji 3D, MIT) that matches the words,
   served from this app's own address (<html data-kit3d="...">), or '' when nothing matches; apps fall back to their
   own drawing. Rings get a gradient along their arc. */
(function () {
  var root = document.documentElement;
  if (!root.hasAttribute('data-depth')) return;
  var base = String(root.getAttribute('data-kit3d') || '').replace(/\/?$/, '/');
  // Words to pictures, most specific first. Each picture exists in public/kit3d.
  var WORDS = [
    // meals of the day first, so "Snacks" is not read as sweets nor "Exercise" as the gym
    ['^breakfast$', 'pancakes'], ['^lunch$', 'sandwich'], ['^dinner$', 'stew'], ['^snacks?$', 'apple'], ['^exercise$', 'trainer'],
    ['spaghetti|pasta|lasagne|lasagna|carbonara|bolognese|penne|macaroni', 'pasta'], ['noodle|ramen|pho|pad thai|stir fry|stir-fry', 'noodles'],
    ['sushi', 'sushi'], ['paella|risotto', 'paella'], ['curry|stew|chilli con|casserole|tagine|goulash|soup', 'stew'],
    ['burrito|wrap', 'burrito'], ['taco|fajita|quesadilla', 'taco'], ['burger', 'burger'], ['pizza', 'pizza'],
    ['sandwich|toastie|sub\\b|panini|blt', 'sandwich'], ['bagel', 'bagel'], ['croissant|pastry', 'croissant'],
    ['pancake|crepe', 'pancakes'], ['waffle', 'waffle'], ['berr\\w* porridge|porridge.*berr', 'blueberries'], ['overnight oat', 'honey'], ['porridge|oat|granola|cereal|muesli|weetabix', 'cereal'],
    ['salad|greens|lettuce|spinach|kale', 'salad'], ['egg|omelette|frittata', 'egg'], ['toast|bread|baguette|roll\\b|sourdough', 'bread'],
    ['chicken|turkey|wings', 'chicken'], ['steak|beef|lamb|pork|mince|sausage|bacon|ham\\b', 'steak'],
    ['salmon|cod|tuna|fish|prawn|haddock|mackerel', 'fish'], ['rice|biryani|pilau', 'rice'], ['potato|chips|fries|jacket', 'potato'],
    ['broccoli|veg', 'broccoli'], ['carrot', 'carrot'], ['tomato', 'tomato'], ['avocado|guacamole', 'avocado'], ['mushroom', 'mushroom'],
    ['corn', 'corn'], ['cucumber', 'cucumber'], ['pepper', 'pepper'], ['onion', 'onion'], ['garlic', 'garlic'],
    ['cheese', 'cheese'], ['yoghurt|yogurt|milk|latte|cappuccino', 'milk'], ['coffee|espresso|americano|flat white', 'coffee'],
    ['tea\\b|chai|matcha', 'tea'], ['smoothie|shake|juice', 'smoothie'], ['water', 'droplet'],
    ['banana', 'banana'], ['strawberr', 'strawberry'], ['blueberr|berries', 'blueberries'], ['grape', 'grapes'],
    ['orange|clementine|satsuma', 'orange'], ['lemon|lime', 'lemon'], ['pear', 'pear'], ['peach|nectarine', 'peach'],
    ['mango', 'mango'], ['pineapple', 'pineapple'], ['watermelon|melon', 'watermelon'], ['kiwi', 'kiwi'], ['cherr', 'cherries'],
    ['apple', 'apple'], ['fruit', 'apple'], ['peanut|nuts|almond|cashew', 'peanuts'], ['popcorn', 'popcorn'],
    ['chocolate|brownie', 'chocolate'], ['cookie|biscuit', 'cookie'], ['doughnut|donut', 'doughnut'], ['cupcake|muffin', 'cupcake'],
    ['cake', 'cake'], ['pie\\b|crumble', 'pie'], ['ice cream|gelato|sorbet', 'ice-cream'], ['honey', 'honey'],
    // habits
    ['run|jog|5k|walk|steps', 'trainer'], ['read|book|pages', 'books'], ['sleep|bed', 'bed'], ['meditat|breath|calm|mindful', 'bubbles'],
    ['journal|write|diary|gratitude', 'notebook'], ['study|revise|revision|homework', 'graduation'], ['gym|lift|workout|exercise|press|squat|train', 'trophy'],
    ['stretch|yoga', 'sunflower'], ['vitamin|pill|medicine|tablet', 'pill'], ['floss|brush|teeth', 'toothbrush'], ['phone|screen|scroll|social', 'phone'],
    ['music|guitar|piano|practi', 'music'], ['plant|garden', 'potted-plant'], ['clean|tidy|chore', 'broom'], ['save|money|spend', 'money-bag'],
    ['sugar|sweets|snack', 'lollipop'], ['cook|meal prep', 'frying-pan'], ['call|family|friend', 'heart'], ['sun|outside|fresh air', 'sun'],
    ['skin|moistur|sunscreen', 'lotion'], ['wake|early|alarm', 'alarm-clock'], ['learn|language|french|spanish', 'open-book'], ['dog', 'dog'], ['cat\\b', 'cat']
  ].map(function (p) { return [new RegExp(p[0], 'i'), p[1]]; });
  function name(words) {
    var w = String(words || '').trim();
    if (!w || !base) return '';
    for (var i = 0; i < WORDS.length; i++) if (WORDS[i][0].test(w)) return WORDS[i][1];
    return '';
  }
  function pic(words, cls) {
    var n = name(words);
    return n ? '<img class="ui-pic' + (cls ? ' ' + cls : '') + '" src="' + base + n + '.webp" alt="" draggable="false" decoding="async">' : '';
  }
  // Rings: a gradient from a lighter tint of the arc's own colour to the colour itself, added once per ring.
  var n = 0;
  function shade() {
    var bars = document.querySelectorAll('.ui-ring svg circle.bar:not([data-dg])');
    for (var i = 0; i < bars.length; i++) {
      var b = bars[i], svg = b.ownerSVGElement; if (!svg) continue;
      var c = getComputedStyle(b).stroke; if (!c || c === 'none' || /url\(/.test(c)) continue;
      var id = 'ui-dg' + (++n), ns = 'http://www.w3.org/2000/svg';
      var defs = document.createElementNS(ns, 'defs'), g = document.createElementNS(ns, 'linearGradient');
      g.setAttribute('id', id); g.setAttribute('x1', '0'); g.setAttribute('y1', '0'); g.setAttribute('x2', '1'); g.setAttribute('y2', '1');
      [['0', 'color-mix(in oklab, ' + c + ' 62%, #fff)'], ['1', c]].forEach(function (s) { var st = document.createElementNS(ns, 'stop'); st.setAttribute('offset', s[0]); st.style.stopColor = s[1]; g.appendChild(st); });
      defs.appendChild(g); svg.insertBefore(defs, svg.firstChild);
      b.setAttribute('data-dg', '1'); b.style.stroke = 'url(#' + id + ')';
    }
  }
  function tint() {
    var i = document.createElement('i'); i.style.color = 'var(--accent)'; i.style.display = 'none'; document.documentElement.appendChild(i);
    var m = /(\d+)\D+(\d+)\D+(\d+)/.exec(getComputedStyle(i).color || ''); i.remove();
    if (!m) return;
    var r = +m[1], g = +m[2], b = +m[3];
    if (Math.max(r, g, b) - Math.min(r, g, b) < 40) { root.style.setProperty('--d-tint', '#8c95a8'); root.style.setProperty('--d-wash', 'var(--bg)'); }
    // The wash as plain rgb, so the bar above the app (which reads the colour at the top) matches it exactly.
    var w = document.createElement('i'); w.style.color = 'var(--d-wash)'; w.style.display = 'none'; root.appendChild(w);
    var wc = getComputedStyle(w).color; w.remove();
    try {
      var cv = document.createElement('canvas'); cv.width = cv.height = 1; var x = cv.getContext('2d');
      x.fillStyle = '#000'; x.fillStyle = wc; x.fillRect(0, 0, 1, 1); var d = x.getImageData(0, 0, 1, 1).data;
      root.style.setProperty('--d-wash', 'rgb(' + d[0] + ', ' + d[1] + ', ' + d[2] + ')');
    } catch (e) { /* the colour-mix value stays */ }
  }
  var t = 0;
  new MutationObserver(function () { if (!t) t = requestAnimationFrame(function () { t = 0; shade(); }); }).observe(document.documentElement, { childList: true, subtree: true });
  window.UI = window.UI || {};
  window.UI.pic = pic;
  window.UI.picName = name;
  function go() { tint(); shade(); }
  if (document.readyState !== 'loading') go(); else document.addEventListener('DOMContentLoaded', go);
})();
