// After Oportun (289,235 US ratings): the total in plain words, one raised card for this week, then a row for each goal with a ring for how full it is.
// Violet rings and our own words: "Put away so far".
export const pin = { bg: '#ffffff', ink: '#211f26', ink2: '#65636d', ink3: '#8e8c99', line: '#eae7ec', fill: '#f2eff3', fill2: '#e3dfe6', accent: '#6e56cf', 'accent-soft': '#f4f0fe' };
export const css = `
.nx-hello .sv-idea .ic { background: none !important; }
.nx-hello .sv-idea .ic img { width: 30px; height: 30px; object-fit: contain; }
.sv-top { padding: calc(var(--safe-top) + 6px) 10px 6px; border-bottom: 1px solid var(--line); }
.sv-top .nx-b { width: 44px; height: 44px; display: grid; place-items: center; color: var(--ink); }
.sv-top .nx-b svg.ui-i { width: 26px; height: 26px; }
.nx-h { display: block; width: 100%; padding: 20px 22px 18px; text-align: left; color: var(--ink); }
.nx-h span { display: block; font: 400 16px/22px var(--ui-font); color: var(--ink2); }
.nx-h strong { display: block; font: 700 34px/42px var(--ui-font); letter-spacing: -.02em; font-variant-numeric: tabular-nums; }
.nx-c { margin: 0 16px 14px; padding: 18px; border-radius: 20px; background: var(--surface); box-shadow: 0 0 0 1px var(--line), 0 8px 22px -8px rgba(22, 22, 34, .12); }
.nx-c h2 { margin: 0; font: 700 19px/24px var(--ui-font); }
.nx-c p { margin: 3px 0 0; font: 400 15px/21px var(--ui-font); color: var(--ink2); }
.nx-c .two { display: flex; gap: 8px; margin-top: 14px; }
.nx-c .two button { flex: 1; min-width: 0; height: 44px; border-radius: 22px; font: 600 16px/20px var(--ui-font); color: var(--ink); box-shadow: inset 0 0 0 1.5px var(--ink); }
.nx-c .two .m { background: var(--ink); color: var(--bg); }
.nx-c .sv-week { margin: 14px 0 0; box-shadow: none; background: none; border-top: 1px solid var(--line); border-radius: 0; }
.nx-c .sv-wr { padding-left: 0; padding-right: 0; }
.nx-r { display: flex; align-items: center; gap: 16px; width: calc(100% - 44px); margin: 0 22px; min-height: 76px; border-bottom: 1px solid var(--line); text-align: left; color: var(--ink); }
.nx-g { width: 52px; height: 52px; flex: none; border-radius: 50%; display: grid; place-items: center; background: conic-gradient(var(--accent) var(--v), var(--line) 0); }
.nx-g i { width: 44px; height: 44px; border-radius: 50%; display: grid; place-items: center; overflow: hidden; background: var(--bg); }
.nx-g img { width: 28px; height: 28px; object-fit: contain; }
.nx-g img.ph { width: 100%; height: 100%; object-fit: cover; }
.nx-r .n { flex: 1; min-width: 0; }
.nx-r .n b { display: block; font: 500 17px/22px var(--ui-font); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.nx-r .n small { display: block; font: 400 14px/18px var(--ui-font); color: var(--ink2); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.nx-r em { flex: none; font: 600 17px/22px var(--ui-font); font-variant-numeric: tabular-nums; }
.nx-s { margin: 26px 22px 2px; font: 600 17px/22px var(--ui-font); }
.nx-hello { padding: 26px 22px 0; text-align: center; }
.nx-hello > img { width: 96px; height: 96px; }
.nx-hello .sv-ideas { text-align: left; }
.nx-hello h3 { margin: 14px 0 0; font: 700 24px/30px var(--ui-font); letter-spacing: -.02em; }
.nx-hello p { margin: 8px auto 20px; max-width: 318px; font: 400 17px/24px var(--ui-font); color: var(--ink2); }
`;
export const swaps = [
  ['<div class="sv-top"><h1 class="ui-largetitle">Your goals</h1><div class="acts"><button class="ui-roundbtn" type="button" data-settings aria-label="Settings"></button><button class="ui-roundbtn fill" type="button" id="h-add" aria-label="New goal"></button></div></div>', '<div class="sv-top"><button class="nx-b" type="button" data-settings aria-label="Settings"></button><button class="nx-b" type="button" id="h-add" aria-label="New goal"></button></div>'],
  ['  function renderHome() {\n', `  var PIC3 = { plane: 'plane', car: 'car', home: 'house', gift: 'gift', ring: 'ring', laptop: 'laptop', phone: 'phone', umbrella: 'umbrella', baby: 'baby-bottle', cap: 'graduation', paw: 'paw', bike: 'bicycle', music: 'music', star: 'star', coin: 'coin', trophy: 'trophy', tooth: 'tooth', ticket: 'ticket', piggy: 'money-bag', bank: 'money-bag', shield: 'lock', card: 'card', jarico: 'coin' };
  var pic3 = function (n) { return '<img alt="" draggable="false" src="' + esc((root.getAttribute('data-kit3d') || 'kit3d/') + n + '.webp') + '">'; };
  var allDues = false;
  function nxHead() { var tot = S.goals.reduce(function (a, g) { return a + Math.max(0, saved(g)); }, 0); return '<button type="button" class="nx-h" id="h-total" data-f="total" aria-label="All your saving"><span>Put away so far</span><strong>' + money(tot) + '</strong></button>'; }
  function nxWeek(dues) {
    var put = dues.filter(function (x) { return !x.auto; }), sum = put.reduce(function (a, x) { return a + (x.due || 0); }, 0), one = put.length === 1;
    var list = put.slice(0, 3).map(function (x) { return esc(x.g.name) + (one ? '' : ' ' + m2(x.due)); }), more = put.length - list.length;
    var words = list.join(', ') + (more > 0 ? ' and ' + more + ' more' : ''), auto = dues.length - put.length;
    if (!put.length) return '<div class="nx-c" data-f="sched"><h2>Nothing to put in this week</h2><p>' + (auto === 1 ? 'One payment adds itself.' : auto + ' payments add themselves.') + '</p></div>';
    return '<div class="nx-c" data-f="sched"><h2>This week: ' + money(sum, 2) + '</h2><p>' + words + '</p><div class="two"><button type="button" class="m" id="nx-put">Put it in</button><button type="button" id="nx-other">' + (allDues ? 'Close' : 'Another amount') + '</button></div>' + (allDues ? '<div class="sv-week">' + put.map(dueRow).join('') + '</div>' : '') + '</div>';
  }
  function nxGoal(g) {
    var f = frac(g), sub = g.target ? (done(g) ? 'Reached' : 'of ' + money(g.target)) + (g.date && !g.kind && g.how === 'date' && !done(g) ? ', by ' + short(g.date) : '') : 'No limit';
    return '<button type="button" class="nx-r" data-g="' + g.id + '"><span class="nx-g" style="--v:' + (f == null ? 0 : Math.min(100, f * 100)).toFixed(1) + '%"><i>' + (g.photo ? '<img class="ph" alt="" src="' + g.photo + '">' : pic3(PIC3[g.pic] || 'coin')) + '</i></span><span class="n"><b>' + esc(g.name) + '</b><small>' + esc(sub) + '</small></span><em>' + money(saved(g)) + '</em></button>';
  }
  function putAll() {
    var put = dueItems().filter(function (x) { return !x.auto; }).map(function (x) { var p = { id: uid(), d: today(), v: x.due, note: '' }; if (x.n != null) p.n = x.n; x.g.pays.push(p); var over = done(x.g) && !x.g.fin; if (over) x.g.fin = today(); return [x.g, p, over]; });
    if (!put.length) return;
    allDues = false; save(); renderHome();
    UI.toast('In: ' + money(put.reduce(function (a, x) { return a + x[1].v; }, 0), 2), { ms: 6000, undo: function () { put.forEach(function (x) { x[0].pays = x[0].pays.filter(function (p) { return p.id !== x[1].id; }); if (x[2]) x[0].fin = null; }); save(); renderHome(); } });
  }
  function renderHome() {
`],
  ["if (UI.on('total')) html += totalHtml();", "if (UI.on('total')) html += nxHead(); else html += '<div style=\"height:18px\"></div>';"],
  [/ {6}if \(dues\.length\) \{ var sum[^\n]*\n/, '      if (dues.length) html += nxWeek(dues);\n'],
  [/ {6}var lay = '<div class="sv-lay"[^\n]*\n/, ''],
  [/ {6}if \(list\.length\) html \+= '<div class="sv-sec" style="' \+ gap\(\)[^\n]*\n/, "      html += list.map(nxGoal).join('');\n"],
  [/ {6}if \(fin\.length && S\.set\.fin\)[^\n]*\n/, "      if (fin.length && S.set.fin) html += '<h2 class=\"nx-s\">Reached</h2>' + fin.map(nxGoal).join('');\n"],
  ["    var tb = $('#h-total');", "    if ($('#nx-put')) $('#nx-put').onclick = putAll;\n    if ($('#nx-other')) $('#nx-other').onclick = function () { var put = dueItems().filter(function (x) { return !x.auto; }); if (put.length === 1) { openMoney(put[0].g.id, 1, '', today(), put[0].n != null ? { n: put[0].n } : null); return; } allDues = !allDues; renderHome(); };\n    var tb = $('#h-total');"],
  ["return '<div class=\"sv-hello\">' + art + '<h3>What are you saving for?</h3><p>Each goal is a jar that fills up as you put money in.", "return '<div class=\"nx-hello\">' + pic3('money-bag') + '<h3>What are you saving for?</h3><p>Each goal has a ring that fills as you put money in."],
  ["COLS[x[2]] + '\">' + pic(x[0]) + '</span><span class=\"l\">'", "COLS[x[2]] + '\">' + pic3(PIC3[x[0]]) + '</span><span class=\"l\">'"],
];
