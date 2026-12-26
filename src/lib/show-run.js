/* Runs inside one picture in the row of their app's screens, while the questions are asked and while it is made (26 December 2026,
   pieces/ShowRow.tsx). Said of the one before it: "it looks like the preview is literally clicking stuff in the app as if theyre a user". So a
   picture shows the app and never uses it: it is put on its own screen once, everything that can be pressed is taken out of it, and it stands
   still. Only a look, a letter, a name or a part of theirs changes it, and then all the pictures change at once.

   What is taken out: every bar, button, switch, box to type in and arrow. What is kept: what the app says, its figures, pictures, charts and
   lists, also where a whole row or card can be pressed in the app, because a row says something. */
(function () {
  var grow = Element.prototype.animate.was || Element.prototype.animate; // the page itself stands still (peekDoc)
  var root = document.documentElement, N = +'__N__', features = {}, where = null;
  var all = function (s, r) { try { return [].slice.call((r || document).querySelectorAll(s)); } catch (e) { return []; } };
  var box = function (e) { return e.getBoundingClientRect(); };
  var shown = function (e) { if (!e || !e.offsetWidth || !e.offsetHeight) return false; var s = getComputedStyle(e); return s.visibility !== 'hidden' && +s.opacity > 0.05; };
  var tell = function (o) { o.aqs = 1; o.n = N; parent.postMessage(o, '*'); };
  var clear = function (c) { return !c || c === 'transparent' || /,\s*0\)$/.test(c); };

  /* ---------- nothing in a picture can be pressed ---------- */
  var OUT = '.ui-tabbar,.ui-fab,.ui-tabadd,.ui-nav,.ui-btn,.ui-btnlink,.ui-roundbtn,.ui-navbtn,.ui-iconbtn,.ui-search,.ui-seg,.ui-switch,.ui-stepper,.ui-chev,.ui-input,.ui-bigfield,.ui-toast,.ui-backdrop,.ui-sheet,.ui-swipe-act,.ui-sheet-grab,.ui-feedback,.ui-dots,.ui-titlebar .acts,input,select,textarea,[role=switch],[role=slider],[contenteditable=true]';
  // The kit's own icons that say "press here", and lines of ours drawn like them.
  var ARROW = /#ui-(settings|add|close|back|forward|down|delete|edit|search|more|share|undo|import|play|pause|x|copy|minus|sliders|swap)$/;
  var VERB = /^(start|add|open|edit|log|done|join|play|go|see all|show all|undo|view|more|set|save|try|pick|choose|change|skip|resume|pause|stop|next|begin|new|swap|plan it|review|use|get|continue|finish|check in|sign|share|import|export|remove|delete|reset|clear|ok|yes|no|not now)\b/i;
  var PRESS = 'button,a[href],a[role],[role=button],[role=tab],[onclick]';
  /** A row or a card that says something, against a button. */
  var says = function (e) {
    var b = box(e), text = e.innerText.trim(), ring = getComputedStyle(e);
    if (!text && b.width <= 34 && Math.abs(b.width - b.height) < 3 && parseFloat(ring.borderTopLeftRadius) >= b.width / 2 - 1) return !all('use', e).some(function (u) { return !/#ui-(check|done)$/.test(u.getAttribute('href') || ''); }); // the ring of a thing to tick off
    var lines = text.split(/\n+/).filter(function (x) { return x.trim(); }).length;
    if (!text && !e.querySelector('svg circle,canvas,img')) return false;
    if (b.height >= 30 && e.querySelectorAll('*').length > 6) return true; // a week in one piece
    if (b.height >= 44 && b.width >= innerWidth * 0.55) return lines > 1 || e.children.length > 2 || /\d/.test(text) || !!e.closest('.ui-list,.ui-rows') || !clear(getComputedStyle(e).backgroundColor) && b.height > 64;
    return (lines > 1 || /\d/.test(text)) && b.height >= 40; // a day in a week, a figure on a card
  };
  // In a grid the place of what goes is kept, or the words beside it would slide into its narrow column.
  var x = function (e) { e.setAttribute('data-aqx', e.parentElement && /grid/.test(getComputedStyle(e.parentElement).display) && e.parentElement.children.length > 1 && box(e).width < innerWidth * 0.4 ? 'keep' : ''); };
  var strip = function () {
    all('[data-aqx]').forEach(function (e) { e.removeAttribute('data-aqx'); });
    var here = all('.ui-screen').filter(shown).pop() || document.body, pen = document.createElement('i');
    pen.style.color = 'var(--accent)'; here.appendChild(pen); var accent = getComputedStyle(pen).color; pen.remove();
    all(PRESS, here).filter(shown).forEach(function (e) {
      if (e.closest('[data-aqx]')) return;
      if (says(e)) return;
      // Words with nothing round them stay, as words, unless they are a link's: in the app's own colour, or telling you to do something.
      var s = getComputedStyle(e), t = e.innerText.trim(), plain = clear(s.backgroundColor) && s.backgroundImage === 'none' && !parseFloat(s.borderTopWidth) && s.boxShadow === 'none';
      if (!plain || !t || !e.closest('h1,h2,h3') && (VERB.test(t) || s.color === accent)) x(e);
    });
    all('svg', here).forEach(function (e) { var u = e.querySelector('use'); if (u && ARROW.test(u.getAttribute('href') || '')) x(e); });
    // One of a set goes the way of the others: a day in a week with nothing on it is still a day.
    all('[data-aqx]', here).filter(function (e) { return e.matches(PRESS) && typeof e.className === 'string' && e.className && [].some.call(e.parentNode.children, function (o) { return o !== e && typeof o.className === 'string' && o.className.split(' ')[0] === e.className.split(' ')[0] && !o.hasAttribute('data-aqx') && o.innerText.trim() && !o.matches('.ui-btn'); }); }).forEach(function (e) { if (e.textContent.trim()) e.removeAttribute('data-aqx'); });
    // A month between two arrows stays in the middle once the arrows are gone.
    all('.ui-iconbtn,.ui-navbtn,.ui-roundbtn', here).forEach(function (e) {
      var p = e.parentElement, left = [].filter.call(p.children, function (o) { return !o.matches(OUT); });
      if (left.length === 1 && getComputedStyle(p).display === 'flex' && getComputedStyle(left[0]).textAlign === 'center') p.style.justifyContent = 'center';
    });
    var small = [];
    // A few small ones side by side are a choice (£5, £10, £20); seven are the days of a week.
    all(PRESS, here).filter(shown).forEach(function (e) {
      var set = [].filter.call(e.parentNode.children, function (o) { return o.matches(PRESS) && Math.abs(box(o).height - box(e).height) < 2; });
      if (set.length > 1 && set.length < 7 && box(e).height <= 60 && !/\n/.test(e.innerText.trim()) && box(e).width < innerWidth * 0.55 && e.innerText.trim().length < 16) small.push(e);
    });
    small.forEach(x);
    // A strip of numbers alone that runs off the side (the weeks of a pregnancy) is a way to somewhere, not something the app says.
    all('div,nav', here).filter(shown).forEach(function (e) {
      var k = [].filter.call(e.children, function (o) { return o.matches(PRESS) && /^\d{1,3}$/.test(o.textContent.trim()); });
      if (k.length > 7 && k.length === e.children.length && box(k[k.length - 1]).right > innerWidth + 40) x(e);
    });
    // A bar that stands over the foot of the screen.
    all('div,nav,footer,button,section', here).forEach(function (e) {
      var st = getComputedStyle(e), b = box(e);
      if (/fixed|absolute|sticky/.test(st.position) && b.height > 20 && b.height < 150 && b.width > innerWidth * 0.5 && innerHeight - b.bottom < 60 && b.bottom > innerHeight - 60 && !e.closest('.ui-scroll')) x(e);
    });
    // A button drawn inside a row, and words that say what to press: there is nothing to press here.
    all('span,b,i,em,p,div,small', here).forEach(function (e) {
      if (e.closest('[data-aqx]') || e.children.length > 1) return;
      var t = e.innerText.trim(); if (!t || t.length > 70) return;
      var st = getComputedStyle(e);
      if (t.length < 15 && VERB.test(t) && (!clear(st.backgroundColor) || parseFloat(st.borderTopWidth)) && parseFloat(st.borderTopLeftRadius) > 5) x(e);
      else if (t.length < 15 && VERB.test(t) && st.color === accent && e.closest(PRESS + ',.ui-row')) x(e);
      else if (!e.children.length && /\b(tap|swipe|drag|press and hold|hold down)\b/i.test(t)) x(e);
    });
    // What held nothing else goes with them, or a gap would stand there.
    var empty = function () {
      for (var i = 0; i < 4; i++) all('div,span,label,header,section,p,ul,li,h2,h3', here).filter(function (e) { return e.children.length && !e.hasAttribute('data-aqx') && e.querySelector('[data-aqx],' + OUT) && !e.innerText.trim() && !all('svg,img,canvas', e).some(shown); }).forEach(x);
    };
    empty();
    // A heading with nothing left under it: the next one of its size follows at once.
    ['h2', 'h3'].forEach(function (t) {
      all(t, here).filter(shown).forEach(function (e, i, l) { var n = l[i + 1]; if (n && Math.abs(box(n).left - box(e).left) < 3 && box(n).top - box(e).bottom >= 0 && box(n).top - box(e).bottom < 44) x(e); });
    });
    empty();
    // A top that was drawn up under the bar, now that the bar has gone.
    var head = all('*', here).filter(function (e) { return !e.children.length && e.textContent.trim() && shown(e) && box(e).left >= 0 && box(e).left < innerWidth; }).reduce(function (a, e) { return Math.min(a, box(e).top); }, 99);
    if (head < 8) { var up = scroller(); if (!up.scrollTop) up.style.paddingTop = (parseFloat(getComputedStyle(up).paddingTop) || 0) + 24 - head + 'px'; }
  };

  /* ---------- which screen it is a picture of ---------- */
  var tabs = function () { return all('.ui-tabbar .ui-tab[data-tab]').filter(function (t) { return !t.closest('.ui-screen[hidden]') && !t.hidden; }); };
  var scroller = function () { return all('*', all('.ui-screen').filter(shown).pop() || document.body).filter(function (e) { return e.scrollHeight > e.clientHeight + 24 && (e.classList.contains('ui-scroll') || /auto|scroll/.test(getComputedStyle(e).overflowY)) && e.clientHeight > innerHeight * 0.4; })[0] || document.scrollingElement; };
  /** The tabs that show something of the app: settings are no screen to show off. */
  var good = function () { return tabs().filter(function (t) { return !/^(set|settings|more|you|me|profile)$/i.test(t.getAttribute('data-tab')) && !/^(settings|more)$/i.test(t.textContent.trim()); }); };
  // The tabs of a page the AI has only drawn so far lead nowhere: then it is a picture of one screen.
  var lead = null, leads = function () {
    if (lead !== null) return lead;
    var l = good(), f = l[0], was = document.body.innerText;
    if (l.length < 2) return (lead = false);
    var on = l.filter(function (t) { return t.classList.contains('on'); })[0] || f, other = l.filter(function (t) { return t !== on; })[0], id = on.getAttribute('data-tab');
    other.click(); lead = document.body.innerText !== was;
    var home = good().filter(function (t) { return t.getAttribute('data-tab') === id; })[0]; if (home) home.click();
    return lead;
  };
  var stand = function () {
    var l = leads() ? good() : [];
    if (l[N]) { var id = l[N].getAttribute('data-tab'); if (!l[N].classList.contains('on')) l[N].click(); where = id; }
    var s = scroller();
    s.scrollTop = 0;
    if (l.length < 2 && N) { var y = stops()[N] || 0; if (y) { s.setAttribute('data-aqend', ''); s.scrollTop = y; } }
  };
  // An app of one screen: the next picture is further down it, from the top of a part, and there is one only while there is something new on it.
  var stops = function () {
    var s = scroller(), top = s === document.scrollingElement ? 0 : box(s).top, y0 = s.scrollTop, room = innerHeight, end = Math.max.apply(0, [0].concat(all('*', s).filter(shown).slice(-60).map(function (e) { return box(e).bottom - top + y0; }))), out = [0];
    // The parts of the page, one under the other: what is taller than half a picture is looked into, a card or a list never.
    var kids = [], look = function (e) {
      [].filter.call(e.children, shown).forEach(function (c) {
        var st = getComputedStyle(c);
        if (box(c).height > room * 0.5 && c.children.length > 1 && !/grid|flex/.test(st.display) && clear(st.backgroundColor) && !c.matches('.ui-list,.ui-rows,.ui-card')) look(c); else if (box(c).width > innerWidth * 0.5) kids.push(c);
      });
    };
    look(s === document.scrollingElement ? all('.ui-screen').filter(shown).pop() || document.body : s);
    kids.forEach(function (e) { var f = e; while (f.firstElementChild && clear(getComputedStyle(f).backgroundColor) && all(':scope > *', f).filter(shown)[0]) f = all(':scope > *', f).filter(shown)[0]; var y = Math.round(box(f).top - top + y0 - 18), last = out[out.length - 1]; if (y > last + room * 0.62 && end - y > room * 0.5 && out.length < 3) out.push(y); });
    // Only where there is something to read: on the iPhone's engine one of baby's stood past the end of its page.
    var said = all('*', s).filter(function (e) { return !e.children.length && e.textContent.trim() && shown(e); }).map(function (e) { return box(e).top - top + y0; });
    return out.filter(function (y) { return !y || said.filter(function (t) { return t > y && t < y + room - 20; }).length >= 5; });
  };
  var hide = document.createElement('style'), type = document.createElement('style'), css = document.createElement('style');
  css.textContent = OUT + ',[data-aqx=""]{display:none!important}[data-aqx=keep]{visibility:hidden!important}[data-aqend]{padding-bottom:100vh!important}*{caret-color:transparent!important;-webkit-tap-highlight-color:transparent!important}html,body,.ui-scroll{overflow:hidden!important;scrollbar-width:none!important}::-webkit-scrollbar{display:none!important}.has-tabbar{padding-bottom:0!important}';
  /** What it wears: its look, its letters, its name and which parts are in. */
  var wear = function (d) {
    var say = function () { return ['data-seed', 'data-pin', 'data-pin-dark', 'data-mood', 'data-corners'].map(function (k) { return root.getAttribute(k); }).join(); }, was = say();
    Object.keys(d.set || {}).forEach(function (k) { if (d.set[k] === null) root.removeAttribute(k); else root.setAttribute(k, d.set[k]); });
    if (was !== say() && window.UI && UI.theme) {
      UI.theme();
      // The kit's depth layer worked out two things once, from the look it opened in: the wash at the top of the page and the light on a ring.
      var ac = /^#(..)(..)(..)$/.exec(root.style.getPropertyValue('--accent').trim()) || [0, '88', '88', '88'], v = [1, 2, 3].map(function (i) { return parseInt(ac[i], 16); });
      root.style.removeProperty('--d-tint'); root.style.removeProperty('--d-wash');
      if (Math.max.apply(0, v) - Math.min.apply(0, v) < 40) root.style.setProperty('--d-wash', 'var(--bg)');
      all('.ui-ring svg circle.bar[data-dg]').forEach(function (b) { b.removeAttribute('data-dg'); b.style.stroke = ''; });
      var nudge = document.createElement('i'); nudge.hidden = true; document.body.appendChild(nudge); nudge.remove();
    }
    if (typeof d.css === 'string' && type.textContent !== d.css) type.textContent = d.css;
    if (Array.isArray(d.off)) root.toggleAttribute('data-none', d.off.length >= Object.keys(features).length);
    if (Array.isArray(d.off)) hide.textContent = d.off.map(function (f) { return features[f] || '[data-f~="' + f + '"]'; }).filter(Boolean).join(',') + (d.off.length ? '{display:none!important}' : '');
    if (typeof d.name === 'string' && d.name !== document.title) {
      var old = document.title.trim(); document.title = d.name;
      all('body *').forEach(function (e) { [].forEach.call(e.childNodes, function (n) { if (n.nodeType === 3 && n.nodeValue.trim() === old && old) n.nodeValue = d.name; }); });
    }
    strip();
  };
  // A picture turns into the next as one picture does, by the browser's own view transition: a plain fade, 200 ms. No app is seen being used.
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches, up = false;
  var turn = function (f) {
    if (!up || calm || !document.startViewTransition) return f();
    // A picture out of sight is not drawn, and there its turn would never come.
    var done = false, once = function () { if (!done) { done = true; f(); } };
    setTimeout(once, 90);
    try { var v = document.startViewTransition(once); v.ready.catch(function () {}); v.finished.catch(function () {}); } catch (e) { once(); }
  };
  /** A part of theirs is put in: the picture shows the place where it is, and the part arrives there. */
  var to = function (id) {
    if (!features[id]) return false;
    var e = all(features[id]).filter(function (o) { return shown(o) && box(o).height > 11 && box(o).width > 11; })[0];
    if (!e) return false;
    var s = scroller(), b = box(e), top = s === document.scrollingElement ? 0 : box(s).top;
    if (b.top < 0 || b.bottom > innerHeight - 12) s.scrollTop = s.scrollTop + b.top - top - Math.max(16, (innerHeight - Math.min(b.height, innerHeight)) / 2);
    var m = /^([\d.]+)ms (.*)$/.exec('__MOVE__') || [0, 520, 'ease-out'];
    if (up && !calm) { var a = grow.call(e, [{ opacity: 0, transform: 'scale(.8)' }, { opacity: 1, transform: 'none' }], { duration: +m[1], delay: 160, easing: m[2], fill: 'backwards' }); void a; }
    return true;
  };
  addEventListener('message', function (e) {
    var d = e.data;
    if (e.source !== parent || !d || d.aqs !== 1 || !d.wear) return;
    var seen = false, f = function () { try { wear(d.wear); if (d.part) seen = to(d.part); } catch (err) { /* it stands as it was */ } };
    turn(f);
    setTimeout(function () { tell({ worn: d.k, seen: seen }); }, 110);
  });
  addEventListener('load', function () {
    try { JSON.parse((document.getElementById('ui-features') || {}).textContent || '[]').forEach(function (f) { features[f.id] = '[data-f~="' + f.id + '"]' + (f.hide ? ', ' + f.hide : ''); }); } catch (e) { /* none */ }
    css.textContent += '::view-transition-old(root),::view-transition-new(root){animation-duration:.2s;animation-timing-function:ease-in-out}';
    [css, hide, type].forEach(function (e) { document.head.appendChild(e); });
    root.style.setProperty('--safe-top', '14px');
    setTimeout(function () {
      strip();
      try { stand(); } catch (e) { /* the screen it opened on */ }
      strip();
      // Which parts of theirs are in this picture, so that the row knows where to go for one.
      var here = all('.ui-screen').filter(shown).pop() || document.body;
      hide.disabled = true;
      var parts = Object.keys(features).filter(function (f) { return all(features[f], here).some(function (e) { return e.offsetHeight > 0 && !e.closest('[data-aqx]'); }); });
      hide.disabled = false; up = true;
      tell({ stands: 1, where: where, of: leads() ? good().length : root.hasAttribute('data-kit') && !document.querySelector('.ui-tabbar .ui-tab') ? stops().length : 1, parts: parts });
    }, 80);
  });
})();
