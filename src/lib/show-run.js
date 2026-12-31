/* Runs inside the one phone over the build's questions (26 December 2026, pieces/ShowPhone.tsx): their app, seen and never used. A look, a letter,
   a name or a part of theirs changes what is on the screen, and a question about another screen of the app shows that screen. Each change is one
   plain dissolve of the whole picture, so nothing in it looks tapped, slides or opens by itself.

   Told by the page round it: { wear } what it has on, { go } where to be ('part' with its id, 'next', 'top'), { k } the number of that errand, and
   { part } how much of the phone is in sight, from its top (the rest is under the tray). */
(function () {
  var root = document.documentElement, features = {}, calm = matchMedia('(prefers-reduced-motion: reduce)').matches, up = false, told = 0;
  var all = function (s, r) { try { return [].slice.call((r || document).querySelectorAll(s)); } catch (e) { return []; } };
  var box = function (e) { return e.getBoundingClientRect(); };
  var shown = function (e) { if (!e || !e.offsetWidth || !e.offsetHeight) return false; var s = getComputedStyle(e); return s.visibility !== 'hidden' && +s.opacity > 0.05; };
  var tell = function (o) { o.aqs = 1; parent.postMessage(o, '*'); };
  var nudge = function () { var i = document.createElement('i'); i.hidden = true; document.body.appendChild(i); i.remove(); };
  var wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  // Our own apps leave room for the island themselves (--safe-top). A page the AI wrote stands under it already (ShowPhone's `low`).
  var ROOM = root.hasAttribute('data-low') ? 0 : 54;
  var hide = document.createElement('style'), type = document.createElement('style'), lift = document.createElement('style'), css = document.createElement('style'), band = document.createElement('div');
  css.textContent = '*{caret-color:transparent!important;-webkit-tap-highlight-color:transparent!important}*{scrollbar-width:none!important}::-webkit-scrollbar{display:none!important}::view-transition-old(root),::view-transition-new(root){animation-duration:.22s!important;animation-timing-function:ease-in-out!important}';

  /* ---------- where it is ---------- */
  var here = function () { return all('.ui-screen').filter(shown).pop() || document.body; };
  var scroller = function () { return all('*', here()).filter(function (e) { return e.scrollHeight > e.clientHeight + 24 && (e.classList.contains('ui-scroll') || /auto|scroll/.test(getComputedStyle(e).overflowY)) && e.clientHeight > innerHeight * 0.4; })[0] || document.scrollingElement; };
  /** The tabs that show something of the app: settings are no screen to show off. */
  var tabs = function () { return all('.ui-tabbar .ui-tab[data-tab]').filter(function (t) { return !t.closest('.ui-screen[hidden]') && !t.hidden && t.offsetWidth && !/^(set|settings|more|you|me|profile)$/i.test(t.getAttribute('data-tab')) && !/^(settings|more)$/i.test(t.textContent.trim()); }); };
  var on = function (l) { return Math.max(0, l.findIndex(function (t) { return t.classList.contains('on'); })); };
  /** A tab, and its page on the screen before anything is put to the top: the old page can still stand for a moment, and it was that one that went up (Sleep, 31 December 2026). */
  var open = async function (t) {
    if (!t || t.classList.contains('on')) return;
    var was = here(), own = t.closest('.ui-screen'); t.click();
    for (var n = 0; n < 12; n++) { await wait(30); if (!own || here() !== was) return; }
  };
  var find = function (id) { return all(features[id]).filter(function (e) { return shown(e) && !e.closest('.ui-tabbar') && box(e).height > 11 && box(e).width > 11; })[0]; };
  /** Safari gives a text kept to three lines the places of the lines it hides as well, over whatever stands below it: only those in its box count. */
  var inside = function (e, l) { if (getComputedStyle(e).overflowY !== 'hidden') return l; var low = box(e).bottom - 4; return l.filter(function (w) { return w.top < low; }); };
  /** The screen that has a part of theirs on it, with the part where it can be seen. */
  var part = async function (id, sight) {
    if (!features[id]) return false;
    var l = tabs(), was = on(l), own = l.filter(function (t) { return t.matches(features[id]); })[0];
    if (own) { await open(own); scroller().scrollTop = 0; return true; }
    var e = find(id);
    for (var i = 0; !e && i < l.length; i++) if (i !== was) { await open(tabs()[i]); e = find(id); }
    if (!e) { await open(tabs()[was]); return false; }
    var s = scroller(), low = innerHeight * sight - 16;
    // The kit gives long lines their room a moment after a page changes (its snugSoon, 60 ms), and hears nothing of a part put in by a style: told
    // here, and waited for. Measured before that, the page grew under the picture.
    nudge();
    for (var tall = -1, same = 0, n = 0; same < 2 && n < 12; n++) { same = s.scrollHeight === tall ? same + 1 : 0; tall = s.scrollHeight; await wait(40); }
    s.scrollTop = 0;
    // An app with nothing in it yet can be too short to bring a part up from under the tray: its page gets a foot for as long as it is a picture (31 December 2026, Water's Hot days).
    lift.textContent = '';
    var up = box(e).bottom - low - (s.scrollHeight - s.clientHeight);
    if (up > 0) lift.textContent = '.ui-scroll::after{content:"";display:block;height:' + Math.ceil(up + 24) + 'px}';
    if (box(e).bottom - low < 60 || box(e).top < innerHeight * sight * 0.45) return true;
    // As little as shows it, and only to where no line of words is cut in two at the top, which is the island or the app's own bar under it.
    var place = function (top) {
      s.scrollTop = 0;
      var b = box(e), need = Math.min(b.bottom - low, b.top - top), most = b.top - top;
      // Every line of words by itself, wherever it stands: "Today" beside a smaller "135 min to go" is a line too.
      var words = all('img,svg,canvas', s).map(box).filter(function (w) { return w.height < 100; }), walk = document.createTreeWalker(s, 4), r = document.createRange();
      while (walk.nextNode()) if (walk.currentNode.nodeValue.trim()) { r.selectNodeContents(walk.currentNode); words = words.concat(inside(walk.currentNode.parentElement, [].slice.call(r.getClientRects()))); }
      words = words.filter(function (w) { return w.height && w.width; });
      var far = s.scrollHeight - s.clientHeight;
      var cap = Math.min(most, far), least = Math.min(need, cap);
      var at = words.map(function (w) { return w.top - top; }).concat(cap).filter(function (y) { return y <= cap && !words.some(function (w) { return w.top < y + top - 3 && w.bottom > y + top - 3; }); }).sort(function (x, y) { return x - y; });
      var fits = at.filter(function (y) { return y >= least; }), near = at.filter(function (y) { return y < least && y > least - 120; });
      s.scrollTop = fits.length ? fits[0] : near.length ? near[near.length - 1] : cap;
    };
    var bar = here().querySelector('.ui-nav.float');
    // A line stands this far under the bar or the island, so that the foot of the one before it, about 3 points higher, is out of sight.
    place(bar && box(bar).height ? box(bar).bottom + 5 : ROOM + 4);
    s.dispatchEvent(new Event('scroll')); // its bar comes down now: nothing is drawn while one picture turns into the next, and a page is told of a scroll only then
    return true;
  };
  var go = async function (d) {
    var done = await be(d);
    band.hidden = scroller().scrollTop < 8;
    return done;
  };
  var be = async function (d) {
    if (d.go === 'part') return part(d.id, d.part || 0.6);
    var l = tabs();
    if (l.length > 1) await open(d.go === 'top' ? l[0] : l[(on(l) + 1) % l.length]);
    scroller().scrollTop = 0;
    return true;
  };

  /* ---------- what it has on: its look, its letters, its name and which parts are in ---------- */
  var looks = function () { return ['data-seed', 'data-pin', 'data-pin-dark', 'data-mood', 'data-corners'].map(function (k) { return root.getAttribute(k); }).join(); };
  var wear = function (d) {
    var was = looks();
    Object.keys(d.set || {}).forEach(function (k) { if (d.set[k] === null) root.removeAttribute(k); else root.setAttribute(k, d.set[k]); });
    if (was !== looks() && window.UI && UI.theme) {
      UI.theme();
      // The kit's depth layer worked out two things once, from the look it opened in: the wash at the top of the page and the light on a ring.
      var ac = /^#(..)(..)(..)$/.exec(root.style.getPropertyValue('--accent').trim()) || [0, '88', '88', '88'], v = [1, 2, 3].map(function (i) { return parseInt(ac[i], 16); });
      root.style.removeProperty('--d-tint'); root.style.removeProperty('--d-wash');
      if (Math.max.apply(0, v) - Math.min.apply(0, v) < 40) root.style.setProperty('--d-wash', 'var(--bg)');
      all('.ui-ring svg circle.bar[data-dg]').forEach(function (b) { b.removeAttribute('data-dg'); b.style.stroke = ''; });
      nudge();
    }
    if (typeof d.css === 'string' && type.textContent !== d.css) type.textContent = d.css;
    if (Array.isArray(d.off)) hide.textContent = d.off.map(function (f) { return features[f] || '[data-f~="' + f + '"]'; }).filter(Boolean).join(',') + (d.off.length ? '{display:none!important}' : '');
    if (typeof d.name === 'string' && d.name !== document.title) {
      var old = document.title.trim(); document.title = d.name;
      all('body *').forEach(function (e) { [].forEach.call(e.childNodes, function (n) { if (n.nodeType === 3 && n.nodeValue.trim() === old && old) n.nodeValue = d.name; }); });
    }
  };

  /* ---------- one picture turns into the next ---------- */
  // By the browser's own view transition: a plain fade of 220 ms. A page out of sight is not drawn, and there its turn would never come.
  var turn = function (f) {
    if (!up || calm || !document.startViewTransition) return f();
    var ran = null, once = function () { return ran || (ran = f()); };
    var late = wait(120).then(once);
    try { var v = document.startViewTransition(once); v.ready.catch(function () {}); v.finished.catch(function () {}); } catch (e) { return once(); }
    return late;
  };
  var line = Promise.resolve();
  addEventListener('message', function (e) {
    var d = e.data;
    if (e.source !== parent || !d || d.aqs !== 1 || !d.wear) return;
    told = d.k;
    line = line.then(function () {
      return turn(async function () {
        try { wear(d.wear); if (d.go && d.k === told) await go(d); } catch (err) { /* it stands as it was */ }
      });
    }).then(function () { tell({ worn: d.k }); up = true; });
  });
  addEventListener('load', function () {
    try { JSON.parse((document.getElementById('ui-features') || {}).textContent || '[]').forEach(function (f) { features[f.id] = '[data-f~="' + f.id + '"]' + (f.hide ? ', ' + f.hide : ''); }); } catch (e) { /* none */ }
    [css, hide, type, lift].forEach(function (e) { document.head.appendChild(e); });
    root.style.setProperty('--safe-top', ROOM + 'px'); // as on the phone it stands in, under its island
    // A page that is scrolled ends under the island, as under the bar an iPhone app has there.
    band.hidden = true; band.style.cssText = 'position:fixed;left:0;right:0;top:0;height:' + ROOM + 'px;background:var(--bg,Canvas);z-index:999';
    document.body.appendChild(band);
    setTimeout(function () { tell({ stands: 1 }); }, 80);
  });
})();
