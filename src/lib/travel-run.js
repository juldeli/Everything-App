/* Runs inside the picture of their app while the questions are asked (24 December 2026, pieces/Travel.tsx; Julian: "motion animations of it going
   through the app and showing all the different parts and all the changes"). It uses the app as a finger would: a tab is pressed and its screen
   comes in, a list scrolls to a part, a sheet opens. It only looks and shows: the page can save nothing and reach nothing (peekDoc, lib/make.ts).

   Moves (design/motion-sources.md): how a screen comes in is measured off Strava's own film on the App Store: its blocks rise and appear one after
   another in 0.65 of a second. The curves are the phone's: MOVE, written out by Motion's spring(), stands in for __MOVE__. */
(function () {
  var root = document.documentElement, MOVE = '__MOVE__', seq = 0, timers = [], been = {}, at = null, here = '', off = {};
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var all = function (s, r) { try { return [].slice.call((r || document).querySelectorAll(s)); } catch (e) { return []; } };
  var box = function (e) { return e.getBoundingClientRect(); };
  var shown = function (e) { if (!e || !e.offsetWidth || !e.offsetHeight) return false; var s = getComputedStyle(e); return s.visibility !== 'hidden' && +s.opacity > 0.05; };
  var tell = function (o) { o.aqt = 1; parent.postMessage(o, '*'); };
  // Whatever is under way stops where it stands: a tap is answered at once.
  var stop = function () { seq++; timers.forEach(clearTimeout); timers = []; };
  var later = function (f, ms) { var mine = seq; timers.push(setTimeout(function () { if (mine === seq) f(); }, ms)); };
  var features = {}, aim = '';
  var read = function () { try { JSON.parse((document.getElementById('ui-features') || {}).textContent || '[]').forEach(function (f) { features[f.id] = '[data-f~="' + f.id + '"]' + (f.hide ? ', ' + f.hide : ''); }); } catch (e) { /* none */ } };

  var tabs = function () { return all('.ui-tabbar .ui-tab').filter(function (t) { return shown(t) && !t.closest('.ui-screen[hidden]') && t.matches('[data-tab]'); }); };
  var name = function (t) { return t.getAttribute('data-tab') || t.textContent.trim(); };
  var on = function () { var t = tabs().filter(function (x) { return x.classList.contains('on') || x.getAttribute('aria-selected') === 'true' || x.getAttribute('aria-current'); })[0]; return t ? name(t) : ''; };
  // The one the kit says is on top: a card on its way out is still to be seen for a moment, and the list's part was scrolled to on the card (24 December).
  var screen = function () { var t = window.UI && UI.top && document.getElementById(UI.top()), l = all('.ui-screen').filter(shown); return t && shown(t) ? t : l[l.length - 1] || document.body; };
  var scroller = function () {
    var s = screen();
    return [s].concat(all('*', s)).filter(function (e) { return e.scrollHeight > e.clientHeight + 24 && /auto|scroll/.test(getComputedStyle(e).overflowY) && e.clientHeight > innerHeight * 0.4; })[0] || document.scrollingElement;
  };
  var blocks = function () {
    var s = scroller(), l = [].slice.call((s === document.scrollingElement ? screen() : s).children);
    while (l.length === 1 && l[0].children.length > 1) l = [].slice.call(l[0].children);
    return l.filter(function (e) { if (!shown(e)) return false; var b = box(e); return b.top < innerHeight && b.bottom > 0 && !/fixed|absolute|sticky/.test(getComputedStyle(e).position); }).slice(0, 7);
  };
  // One state of the page turns into the next as one picture, the old one under the new until that is there: the browser's own view transition,
  // a plain fade. Where a phone has none, or it is asked for less motion, the page simply changes.
  // Between two tabs the next screen slides in from its side, as an iPhone's own do, over a tab bar that stands still (`way`: 1 or -1).
  var named = [];
  var bars = function () {
    named.forEach(function (e) { e.style.viewTransitionName = ''; });
    named = [all('.ui-tabbar').filter(shown)[0], all('.ui-tabadd, .ui-fab').filter(shown)[0]].filter(Boolean);
    named.forEach(function (e, i) { e.style.viewTransitionName = 'aqt-' + i; });
  };
  var turn = function (f, way) {
    if (!at || calm || !document.startViewTransition) return f(false);
    root.setAttribute('data-aqt', way > 0 ? 'r' : way < 0 ? 'l' : '');
    if (way) bars();
    try { var v = document.startViewTransition(function () { f(true); if (way) bars(); }); v.ready.catch(function () {}); v.finished.catch(function () {}); } catch (e) { f(false); }
  };
  // The screen comes in: its blocks rise into place one after another. The app's own fade between two tabs is let be under it.
  var rise = function () {
    blocks().forEach(function (e, i) {
      e.getAnimations().forEach(function (a) { if (a.id === 'aqt') a.cancel(); });
      if (calm) return void (e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, easing: 'ease-in-out', id: 'aqt' }));
      var m = /^([\d.]+)ms (.*)$/.exec(MOVE) || [0, 520, 'ease-out'];
      e.animate([{ transform: 'translateY(' + (28 + i * 10) + 'px)' }, { transform: 'none' }], { duration: +m[1], delay: i * 34, easing: m[2], fill: 'backwards', id: 'aqt' });
    });
  };
  var ring = null;
  var press = function (e) {
    if (calm || !e) return;
    var ic = e.querySelector('svg, .ui-i, span') || e;
    ic.animate([{ transform: 'scale(1)' }, { transform: 'scale(.84)' }, { transform: 'scale(1)' }], { duration: 260, easing: 'ease-in-out' });
  };
  var report = function () { here = on() || here; been[here || '1'] = (been[here || '1'] || 0) + 1; tell({ at: here, y: Math.round(scroller().scrollTop), been: Object.keys(been), tabs: tabs().map(name) }); };
  var toTab = function (t) {
    if (name(t) === (aim || on())) return false;
    var order = tabs().map(name), way = order.indexOf(name(t)) > order.indexOf(aim || on()) ? 1 : -1;
    aim = name(t);
    press(t);
    turn(function (slides) { if (aim !== name(t)) return; t.click(); scroller().scrollTop = 0; if (!slides) rise(); report(); }, way);
    return true;
  };
  // A list scrolls to a place in half a second, slowing down as one that was flicked does: the phone's own curve (.32, .72, 0, 1), drawn by hand
  // because a browser's smooth scroll takes as long as it likes.
  var slide = function (s, y) {
    var a = s.scrollTop, b = Math.max(0, Math.min(y, s.scrollHeight - s.clientHeight)), mine = seq, t0 = 0;
    if (calm || Math.abs(b - a) < 2) { s.scrollTop = b; return; }
    var step = function (t) {
      if (mine !== seq) return;
      t0 = t0 || t;
      var p = Math.min(1, (t - t0) / 520), e = 1 - Math.pow(1 - p, 4);
      s.scrollTop = a + (b - a) * e;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  var glide = function (y) { slide(scroller(), y); later(report, 560); };
  // Where a stretch can begin without cutting a block through.
  var stops = function () {
    var s = scroller(), top = s === document.scrollingElement ? 0 : box(s).top, y = s.scrollTop, max = s.scrollHeight - s.clientHeight;
    var kids = [].slice.call((s === document.scrollingElement ? screen() : s).children);
    while (kids.length === 1 && kids[0].children.length > 1) kids = [].slice.call(kids[0].children);
    return kids.filter(shown).map(function (e) { return Math.round(box(e).top - top + y - 14); }).filter(function (v) { return v > 60 && v <= max + 40; }).map(function (v) { return Math.min(v, max); });
  };
  var close = function () { var o = all('.ui-sheet.is-open').pop(); if (o && window.UI && UI.close) { try { UI.close(o.id); } catch (e) { /* stays */ } return true; } return false; };
  /** On to what has been seen least: the next tab, or, in an app of one screen, further down it, and back to its top. */
  var on_ = function () {
    close();
    var l = tabs(), now = aim || on();
    if (l.length > 1) {
      var i = l.map(name).indexOf(now), order = l.slice(i + 1).concat(l.slice(0, i));
      order.sort(function (a, b) { return (been[name(a)] || 0) - (been[name(b)] || 0); });
      return void toTab(order[0]);
    }
    // A card that opens, and shuts again, in an app whose rows lead somewhere (the picture of one that is not written yet).
    var rows = all('[data-open]', screen()).filter(shown);
    if (window.UI && UI.stack && UI.stack().length > 1 && all('[data-open]').length) { UI.pop(); return void later(report, 380); }
    if (rows.length) {
      var r = rows.sort(function (a, b) { return (been[a.getAttribute('data-open')] || 0) - (been[b.getAttribute('data-open')] || 0); })[0];
      been[r.getAttribute('data-open')] = 1;
      if (!calm) r.animate([{ opacity: 1 }, { opacity: 0.55 }, { opacity: 1 }], { duration: 260, easing: 'ease-in-out' });
      later(function () { r.click(); later(report, 420); }, 120);
      return;
    }
    var s = scroller(), y = s.scrollTop, st = stops().filter(function (v) { return v > y + 80; });
    if (st.length) return void glide(st[0]);
    if (y > 40) return void glide(0);
    rise(); // nowhere to go to: it comes in once more
    report();
  };
  /** To a part of it, wherever it is, and the part arrives there. True when it is to be seen. */
  var to = function (id, isNew) {
    close();
    var sel = features[id];
    if (!sel) return false;
    var tab = tabs().filter(function (t) { return t.matches(sel); })[0];
    if (tab) { if (!toTab(tab)) rise(); return true; }
    var find = function () { return all(sel).filter(function (e) { return e.offsetHeight > 11 && e.offsetWidth > 11 && !e.closest('.ui-sheet, [role=dialog]'); })[0]; };
    // A card is open over the list: it goes back first, and only then is the part looked for (24 December: the list's part was looked for on the card).
    // In an app with no tabs the card may lie over the very screen that holds the part ("Keep or cancel" in Subscriptions): back to it as well.
    var deep = window.UI && UI.stack && UI.stack().length > 1;
    if (deep && (all('[data-open]').length || (!find() && all(sel).some(function (x) { var c = x.closest('.ui-screen'); return c && UI.stack().indexOf(c.id) >= 0; })))) { UI.pop(); later(function () { to(id, isNew); }, 420); return all(sel).length > 0; }
    var e = find(), l = tabs();
    // Not on this screen: which screen holds it? Kit apps keep every screen in the page, named as its tab.
    if (!e) {
      var hid = all(sel).filter(function (x) { return !x.closest('.ui-sheet, [role=dialog]') && x.closest('.ui-screen'); })[0];
      var sid = hid && hid.closest('.ui-screen').id;
      var t = sid && l.filter(function (x) { return name(x) === sid || x.getAttribute('data-screen') === sid; })[0];
      if (t) { toTab(t); e = find(); }
      if (!e) for (var i = 0; i < l.length && !e; i++) { var n = l[i]; if (been['no:' + id + name(n)]) continue; n.click(); e = find(); if (!e) been['no:' + id + name(n)] = 1; else { aim = name(n); scroller().scrollTop = 0; press(n); rise(); } }
    }
    if (!e) return false;
    var s = scroller(), b = box(e), top = s === document.scrollingElement ? 0 : box(s).top, room = innerHeight - 70;
    var y = s.scrollTop + b.top - top - Math.max(16, (room - Math.min(b.height, room)) / 2);
    if (Math.abs(y - s.scrollTop) > 24) slide(s, y);
    if (isNew) arrive(e);
    later(report, 420);
    return true;
  };
  var arrive = function (e) {
    var m = /^([\d.]+)ms (.*)$/.exec(MOVE) || [0, 520, 'ease-out'];
    e.animate(calm ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, transform: 'scale(.8)' }, { opacity: 1, transform: 'none' }], { duration: calm ? 200 : +m[1], delay: 180, easing: calm ? 'ease-in-out' : m[2], fill: 'backwards' });
  };
  /** A look or a colour goes over the whole app: seen changing here, then on the next two screens. */
  var sweep = function (many) {
    close();
    var n = Math.min(many, Math.max(0, tabs().length - 1)), go = function () { if (n-- <= 0) return; on_(); later(go, 760); };
    if (tabs().length < 2) { later(on_, 420); return; }
    later(go, 380);
  };
  var hide = document.createElement('style'), type = document.createElement('style');
  /** What the app is now: its look, its type, its name, and which parts are in. Put on the page that stands, so nothing is loaded again. */
  var wear = function (d) {
    var was = root.getAttribute('data-seed') + root.getAttribute('data-pin') + root.getAttribute('data-pin-dark') + root.getAttribute('data-mood') + root.getAttribute('data-corners');
    Object.keys(d.set || {}).forEach(function (k) { if (d.set[k] === null) root.removeAttribute(k); else root.setAttribute(k, d.set[k]); });
    var now = root.getAttribute('data-seed') + root.getAttribute('data-pin') + root.getAttribute('data-pin-dark') + root.getAttribute('data-mood') + root.getAttribute('data-corners');
    if (was !== now && window.UI && UI.theme) {
      UI.theme();
      // The kit's depth layer worked out two things once, from the look it opened in: the wash at the top of the page and the light on a ring.
      var ac = /^#(..)(..)(..)$/.exec(root.style.getPropertyValue('--accent').trim()) || [0, '88', '88', '88'], v = [1, 2, 3].map(function (i) { return parseInt(ac[i], 16); });
      root.style.removeProperty('--d-tint'); root.style.removeProperty('--d-wash');
      if (Math.max.apply(0, v) - Math.min.apply(0, v) < 40) root.style.setProperty('--d-wash', 'var(--bg)');
      all('.ui-ring svg circle.bar[data-dg]').forEach(function (b) { b.removeAttribute('data-dg'); b.style.stroke = ''; });
      var nudge = document.createElement('i'); nudge.hidden = true; document.body.appendChild(nudge); nudge.remove();
    }
    if (typeof d.css === 'string' && type.textContent !== d.css) type.textContent = d.css;
    if (Array.isArray(d.off)) { off = {}; d.off.forEach(function (x) { off[x] = 1; });
      root.toggleAttribute('data-none', Object.keys(features).every(function (x) { return off[x]; })); /* nothing of theirs is in yet: its card fills the page, and makes room for the first part */ hide.textContent = d.off.map(function (x) { return features[x] ? features[x] + '{display:none!important}' : ''; }).join('\n'); }
    if (typeof d.name === 'string' && d.name !== document.title) {
      var old = document.title.trim(); document.title = d.name;
      all('body *').forEach(function (e) { [].forEach.call(e.childNodes, function (n) { if (n.nodeType === 3 && n.nodeValue.trim() === old && old) n.nodeValue = d.name; }); });
    }
  };
  addEventListener('message', function (e) {
    var d = e.data;
    if (e.source !== parent || !d || d.aqt !== 1) return;
    try {
      if (d.go) stop(); /* what only changes how it looks does not call off a way that has begun (24 December: a part was put in, and the list never went down to it) */
      if (d.wear) { if (d.go === 'part') wear(d.wear); else turn(function () { wear(d.wear); }); }
      var seen = true;
      if (d.go === 'part') seen = to(String(d.id || ''), !!d.fresh);
      else if (d.go === 'next') on_();
      else if (d.go === 'sweep') sweep(+d.many || 2);
      else if (d.go === 'top') { var l = tabs(); close(); if (window.UI && UI.stack && UI.stack().length > 1 && all('[data-open]').length) UI.pop(); else if (l.length && name(l[0]) !== (aim || on())) toTab(l[0]); else if (scroller().scrollTop > 20) glide(0); }
      if (d.go) tell({ done: d.n, seen: seen });
    } catch (x) { tell({ done: d.n, seen: false, bad: String(x).slice(0, 120) }); }
  });
  addEventListener('load', function () {
    read();
    document.head.appendChild(hide); document.head.appendChild(type);
    var css = document.createElement('style');
    css.textContent = '::view-transition-old(root),::view-transition-new(root){animation-duration:.24s;animation-timing-function:ease-in-out}@keyframes aqt-r1{from{transform:translateX(100%)}}@keyframes aqt-r0{to{transform:translateX(-28%)}}@keyframes aqt-l1{from{transform:translateX(-100%)}}@keyframes aqt-l0{to{transform:translateX(28%)}}[data-aqt=r]::view-transition-new(root),[data-aqt=l]::view-transition-new(root){animation:aqt-r1 .46s cubic-bezier(.32,.72,0,1) both;mix-blend-mode:normal;z-index:1}[data-aqt=r]::view-transition-old(root),[data-aqt=l]::view-transition-old(root){animation:aqt-r0 .46s cubic-bezier(.32,.72,0,1) both;mix-blend-mode:normal}[data-aqt=l]::view-transition-new(root){animation-name:aqt-l1}[data-aqt=l]::view-transition-old(root){animation-name:aqt-l0}::view-transition-group(aqt-0),::view-transition-group(aqt-1){z-index:2;animation-duration:.2s}.ui-screen.ui-enter{animation:none!important}.ui-tabadd,.ui-fab{animation:none!important}.ui-toast{display:none!important}.ui-tabbar,.ui-tabadd,.ui-fab{opacity:1!important}*{-webkit-tap-highlight-color:transparent!important;caret-color:transparent}';
    document.head.appendChild(css);
    tell({ ready: 1 });
    setTimeout(function () { at = 1; report(); tell({ stands: 1 }); }, 60);
  });
})();
