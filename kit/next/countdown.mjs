// After "Countdown" (196,157 US ratings): its rows, one for each day. Ours has white rows, the days on the left in the thing's own colour, a picture on the right.
export const pin = { bg: '#f9f9fb' };
export const css = `
.cd-qtile .ic.p3 { background: none; }
.cd-qtile .ic.p3 img { width: 30px; height: 30px; object-fit: contain; }
.cd-empty .ui-btn svg.ui-i { width: 20px; height: 20px; margin: 0; }
.nx-none { display: block; width: 88px; height: 88px; margin: 0 auto 14px; }
.cd-top { padding: calc(var(--safe-top) + 12px) 10px 0 16px; }
.cd-top .ui-largetitle { font: 700 33px/40px var(--ui-font); letter-spacing: -.02em; }
.nx-gear { width: 44px; height: 44px; display: grid; place-items: center; color: var(--ink); flex: none; }
.nx-gear svg.ui-i { width: 26px; height: 26px; }
.nx-list { padding: 14px 16px 0; gap: 6px; }
.nx-list .cd-sw { border-radius: 14px; box-shadow: 0 1px 2px rgba(22, 22, 34, .05), 0 6px 18px -8px rgba(22, 22, 34, .14); }
.nx-row { display: flex; align-items: center; width: 100%; min-height: 62px; text-align: left; background: var(--surface); color: var(--ink); border-radius: 14px; overflow: hidden; }
.nx-row .d { flex: none; width: 74px; margin-right: 14px; align-self: stretch; display: flex; flex-direction: column; justify-content: center; text-align: center; background: var(--c); color: var(--k, #fff); }
.nx-row .d b { font: 700 22px/26px var(--ui-font); font-variant-numeric: tabular-nums; }
.nx-row .d b.long { font-size: 18px; }
.nx-row .d small { font: 500 12px/16px var(--ui-font); }
.nx-row .m { flex: 1; min-width: 0; }
.nx-row .m b { display: block; font: 600 18px/23px var(--ui-font); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.nx-row .m small { display: block; font: 400 14px/18px var(--ui-font); color: var(--ink2); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.nx-row img { flex: none; width: 42px; height: 42px; margin: 0 14px 0 10px; object-fit: contain; }
.nx-row img.ph { border-radius: 10px; object-fit: cover; }
.nx-row.past { opacity: .72; }
.nx-fab { position: absolute; z-index: 6; right: 20px; bottom: calc(var(--safe-bottom) + 20px); width: 54px; height: 54px; border-radius: 50%; display: grid; place-items: center; background: var(--ink); color: var(--bg); box-shadow: 0 2px 5px rgba(22, 22, 34, .12), 0 12px 24px -8px rgba(22, 22, 34, .4); }
.nx-fab svg.ui-i { width: 26px; height: 26px; }
.nx-back { display: block; margin: 14px 16px 0; min-height: 44px; font: 500 16px/22px var(--ui-font); color: var(--ink2); }
.cd-sec { padding: 26px 16px 0; }
`;
const pics = `
  var PIC3 = { calendar: 'calendar', gift: 'birthday-cake', heart: 'heart', luggage: 'plane', star: 'glowing-star', book: 'open-book', pen: 'pencil', trophy: 'trophy', music: 'music', people: 'party', briefcase: 'backpack', tree: 'tree', fir: 'fir', snow: 'snowflake', sun: 'sun', moon: 'moon', cup: 'coffee', glass: 'cocktail', car: 'car', home: 'house', walk: 'map', dumbbell: 'basketball', game: 'game', tv: 'film', camera: 'camera', cart: 'shopping-bags', shirt: 'shirt', umbrella: 'umbrella', bolt: 'light-bulb', flame: 'fire', leaf: 'seedling', medal: 'gold-medal', bed: 'bed', phone: 'phone', target: 'target', clock: 'alarm-clock' };
  var pic3 = function (n) { return '<img alt="" draggable="false" src="' + esc((root.getAttribute('data-kit3d') || 'kit3d/') + n + '.webp') + '">'; };
`;
export const swaps = [
  ['<h1 class="ui-largetitle">Countdowns</h1><div class="cd-rbs"><button class="cd-rb" type="button" id="h-cal" aria-label="Calendar"></button><button class="cd-rb" type="button" id="h-set" aria-label="Settings"></button></div>', '<h1 class="ui-largetitle">Days to go</h1><button class="nx-gear" type="button" id="h-set" aria-label="Settings"></button>'],
  ['<div class="cd-list" id="list"></div>', '<div class="cd-list nx-list" id="list"></div>'],
  // the bar at the foot goes: the days that are over, the search and the month are in Settings
  [/<div class="cd-dock">[\s\S]*?\n {4}<\/div>\n/, '<button class="nx-fab" type="button" id="d-add" aria-label="Add a countdown"></button>\n'],
  ['<div class="ui-section" style="margin-top:18px"><div class="ui-section-head"><h3 class="ui-headline">Show</h3>', `<div class="ui-section" style="margin-top:18px"><div class="ui-list">
          <button class="ui-row" type="button" id="h-cal"><span class="ui-row-main"><span class="ui-row-title">The month</span></span></button>
          <button class="ui-row" type="button" id="d-find"><span class="ui-row-main"><span class="ui-row-title">Search</span></span></button>
          <button class="ui-row" type="button" id="d-past"><span class="ui-row-main"><span class="ui-row-title">Days gone by</span></span><span class="ui-row-value" id="n-past"></span></button>
        </div></div>
        <div class="ui-section" style="margin-top:28px"><div class="ui-section-head"><h3 class="ui-headline">Show</h3>`],
  ['  function row(it) {\n', `${pics}  function nxRow(it) {
    var x = left(it), ph3 = UI.on('photo') && it.ph;
    return '<div class="ui-swipe cd-sw" data-id="' + it.id + '"><button class="ui-swipe-act" type="button">Delete</button><button class="ui-swipe-row nx-row' + (isPast(it) ? ' past' : '') + '" type="button" data-open="' + it.id + '" style="--c:' + deep(it.c) + ';--k:' + inkOn(it.c) + '"><span class="d"><b' + (String(x.n).length > 4 ? ' class="long"' : '') + '>' + (x.now ? 0 : x.n) + '</b><small>' + x.w.replace(' to go', '').replace(' since', '') + '</small></span><span class="m"><b>' + esc(it.n) + '</b><small>' + esc(dateLine(it).replace(/ · .*/, '')) + '</small></span>' + (ph3 ? '<img class="ph" alt="" src="' + it.ph + '">' : pic3(PIC3[it.ic] || 'calendar')) + '</button></div>';
  }
  function row(it) {
`],
  ["$('#n-next').textContent = next.length + ups.length; $('#n-past').textContent = past.length;", "$('#n-past').textContent = past.length || '';"],
  ["    $$('#d-seg button').forEach(function (b) { var on = b.getAttribute('data-v') === mode; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });\n", ''],
  ["$('#tags').hidden = !times.length && tags.length < 2;", "$('#tags').hidden = $('#srch-w').hidden || (!times.length && tags.length < 2); // the groups come with the search\n    $('#home .ui-largetitle').textContent = mode === 'past' ? 'Gone by' : 'Days to go';"],
  ["var top = mode === 'next' && !q && list.length ? list[0] : null; heroId", 'var top = null; heroId'],
  ['(list.length ? list.map(row)', '(list.length ? list.map(nxRow)'],
  ["(few && !upl.length ? moreTiles(list.length + (top ? 1 : 0)) : '');", "(few && !upl.length && mode === 'next' ? moreTiles(list.length) : '') + (mode === 'past' ? '<button class=\"nx-back\" type=\"button\" id=\"nx-b\">Back to what is coming</button>' : '');\n    if ($('#nx-b')) $('#nx-b').onclick = function () { mode = 'next'; renderHome(); };"],
  ["</span></div><div class=\"cd-list\">' + upl.map(row)", "</span></div><div class=\"cd-list nx-list\">' + upl.map(nxRow)"],
  ["  $$('#d-seg button').forEach(function (b) { b.onclick = function () { mode = b.getAttribute('data-v'); renderHome(); }; });\n", "  $('#d-past').onclick = function () { mode = 'past'; renderHome(); UI.pop(); };\n"],
  ["$('#d-find').onclick = function () { searchOpen($('#srch-w').hidden); };", "$('#d-find').onclick = function () { UI.pop(); searchOpen(true); renderHome(); };"],
  ["$('#h-cal').innerHTML = icon('calendar'); $('#h-set')", "$('#h-set')"],
  ["$('#d-find').innerHTML = icon('search'); $('#d-add')", "$('#d-add')"],
  ["'<div class=\"cd-empty\">' + calArt() + 'Nothing", "'<div class=\"cd-empty\">' + pic3('calendar').replace('<img', '<img class=\"nx-none\"') + 'Nothing"],
  ["'\"><span class=\"ic\">' + icon(x[1]) + '</span><span class=\"l\">' + x[0]", "'\"><span class=\"ic p3\">' + pic3(PIC3[x[1]]) + '</span><span class=\"l\">' + x[0]"],
  ["<span class=\"ic\">' + icon('star') + '</span><span class=\"l\">Holidays", "<span class=\"ic p3\">' + pic3('glowing-star') + '</span><span class=\"l\">Holidays"],
  ["<span class=\"ic\">' + icon('history') + '</span>", "<span class=\"ic p3\">' + pic3('hourglass') + '</span>"],
];
