/*
 * First-time tips inside an app (0.51; a friend's feedback via Julian, 16 December: "a little tutorial with those
 * little pop outs that blur the rest of the screen ... shouldn't be cumbersome or annoying").
 *
 * Everything decides which tips an app has and which have been seen (src/lib/tour.ts). This script is written into
 * every live app's page by frameDoc. It asks the phone for the tips not seen yet, then waits for a quiet moment
 * (nothing open over the page, nothing touched for a second and a half) when a tip's control is on screen, and points
 * at it: the rest of the screen blurred and dimmed, the control left clear with a ring round it, and one plain
 * sentence beside it. One or two tips at a time, at most two times in one visit, so a tip turns up when the thing it
 * is about does (the tick circle once there is something to tick), never as a long tour.
 *
 * A tip says "Tap here and ...", with its control lit up. So a finger on the lit control does what it says: the tips go, and the tap is
 * the app's (22 December 2026; until then it only brought the next tip, and the app did as it was asked at the third tap).
 *
 * Kept free of the sequence that ends a script element, and of an HTML comment opener, as it goes inside one.
 */
(function () {
  'use strict';
  if (window.__tips) return;
  window.__tips = 1;
  var ASK = -7171; // the number this script's question to the phone goes under; the page's own questions count up from 1
  var RM = false;
  try {
    RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch (e) {}
  var BUSY = '.ui-sheet.is-open,.ui-backdrop.is-open,dialog[open],[aria-modal="true"]';
  var PER = 2; // tips shown together
  var VISITS = 2; // times tips may turn up in one visit
  var GAP = 25000; // time between those
  var plan = null;
  var seen = {};
  var since = 0;
  var quiet = Date.now();
  var lastEnd = 0;
  var rounds = 0;
  var open = false;
  var timer = 0;

  function post(m) {
    try {
      parent.postMessage(m, '*');
    } catch (e) {}
  }
  function touched() {
    quiet = Date.now();
  }
  ['pointerdown', 'keydown', 'wheel', 'touchstart', 'scroll'].forEach(function (k) {
    addEventListener(k, touched, { capture: true, passive: true });
  });
  addEventListener('message', function (e) {
    if (e.source !== parent) return;
    var d = e.data;
    if (!d || d.__host !== 1) return;
    if (d.id === ASK) return take(d.v);
    if (d.op === 'tour' && d.v && typeof d.v === 'object') {
      // "Show the tips again": every tip, as soon as the page is quiet.
      seen = {};
      rounds = 0;
      lastEnd = 0;
      quiet = 0;
      take(d.v);
    }
  });
  function ask() {
    post({ __host: 1, id: ASK, op: 'tour', v: 'ask' });
  }
  if (document.readyState === 'complete') setTimeout(ask, 900);
  else
    addEventListener('load', function () {
      setTimeout(ask, 900);
    });

  function take(v) {
    if (!v || !Array.isArray(v.tips)) return;
    var tips = [];
    for (var i = 0; i < v.tips.length && tips.length < 8; i++) {
      var t = v.tips[i];
      if (t && typeof t.sel === 'string' && typeof t.say === 'string' && t.sel && t.say) tips.push({ sel: t.sel.slice(0, 160), say: t.say.slice(0, 160), need: typeof t.need === 'string' ? t.need.slice(0, 160) : '' });
    }
    if (!tips.length) return;
    plan = { wait: typeof v.wait === 'string' ? v.wait.slice(0, 160) : '', tips: tips };
    since = Date.now();
    clearInterval(timer);
    timer = setInterval(tick, 700);
  }
  function stop() {
    clearInterval(timer);
    timer = 0;
  }
  function tick() {
    if (open || !plan) return;
    var now = Date.now();
    if (rounds >= VISITS || now - since > 1800000) return stop();
    if (document.visibilityState !== 'visible') return;
    if (now - quiet < 1600 || now - since < 1200) return;
    if (lastEnd && now - lastEnd < GAP) return;
    if (busy()) return;
    if (plan.wait && find(plan.wait)) return;
    var list = [];
    var left = 0;
    for (var i = 0; i < plan.tips.length; i++) {
      var t = plan.tips[i];
      if (seen[t.sel]) continue;
      left++;
      if (list.length >= PER) continue;
      // A tip about something that only matters once there is something in the app waits for that.
      if (t.need && !laid(t.need)) continue;
      var el = find(t.sel);
      if (el) list.push({ el: el, sel: t.sel, say: t.say });
    }
    if (!left) return stop();
    if (list.length) show(list);
  }

  // Something on screen the person could see and tap: not hidden, not covered, not off the edge.
  var H = null;
  function shown(el) {
    if (!el || !el.isConnected) return false;
    var r = el.getBoundingClientRect();
    var W = innerWidth;
    var Hh = innerHeight;
    if (r.width < 6 || r.height < 6) return false;
    if (r.left < -2 || r.right > W + 2) return false;
    var top = Math.max(r.top, 0);
    var bottom = Math.min(r.bottom, Hh);
    if (bottom - top < Math.min(r.height, 110) * 0.9) return false;
    var cs = getComputedStyle(el);
    if (cs.visibility === 'hidden' || +cs.opacity < 0.5) return false;
    var x = Math.min(W - 2, Math.max(1, r.left + r.width / 2));
    var y = Math.min(Hh - 2, Math.max(1, (top + bottom) / 2));
    if (H) H.style.pointerEvents = 'none';
    var hit = document.elementFromPoint(x, y);
    if (H) H.style.pointerEvents = '';
    return !!hit && (hit === el || el.contains(hit));
  }
  function find(sel) {
    var all;
    try {
      all = document.querySelectorAll(sel);
    } catch (e) {
      return null;
    }
    for (var i = 0; i < all.length && i < 60; i++) if (shown(all[i])) return all[i];
    return null;
  }
  // Something in the page that is laid out (has a size), on screen or not.
  function laid(sel) {
    var all;
    try {
      all = document.querySelectorAll(sel);
    } catch (e) {
      return false;
    }
    for (var i = 0; i < all.length && i < 60; i++) {
      var r = all[i].getBoundingClientRect();
      if (r.width > 0 && r.height > 0) return true;
    }
    return false;
  }
  function busy() {
    var a = document.querySelectorAll(BUSY);
    for (var i = 0; i < a.length; i++) {
      var r = a[i].getBoundingClientRect();
      if (r.width > 0 && r.height > 0 && getComputedStyle(a[i]).visibility !== 'hidden') return true;
    }
    return false;
  }
  // Whether the app's page is dark, from its own background (the body's, else the page's, else what is at its edges),
  // so the tip matches it: a dark tip on a dark app, a white one on a light app.
  function lum(c) {
    var m = /rgba?\(([^)]+)\)/.exec(c || '');
    if (!m) return -1;
    var p = m[1].split(',');
    if ((p.length > 3 ? +p[3] : 1) <= 0.5) return -1;
    return 0.2126 * p[0] + 0.7152 * p[1] + 0.0722 * p[2];
  }
  function isDark() {
    var L = lum(getComputedStyle(document.body || document.documentElement).backgroundColor);
    if (L < 0) L = lum(getComputedStyle(document.documentElement).backgroundColor);
    if (L < 0) {
      var votes = 0;
      var n = 0;
      [[8, 8], [innerWidth - 8, innerHeight / 2], [8, innerHeight - 8]].forEach(function (pt) {
        var el = document.elementFromPoint(pt[0], pt[1]);
        while (el && el.nodeType === 1) {
          var l = lum(getComputedStyle(el).backgroundColor);
          if (l >= 0) {
            n++;
            if (l < 110) votes++;
            break;
          }
          el = el.parentElement;
        }
      });
      if (n) return votes * 2 > n;
      try {
        return matchMedia('(prefers-color-scheme: dark)').matches;
      } catch (e) {
        return false;
      }
    }
    return L < 110;
  }

  var CSS =
    ':host{all:initial}' +
    '.w{position:fixed;inset:0;touch-action:none;-webkit-tap-highlight-color:transparent;font:400 17px/22px -apple-system,BlinkMacSystemFont,"SF Pro Text","Helvetica Neue",system-ui,sans-serif;letter-spacing:-0.01em;-webkit-font-smoothing:antialiased}' +
    '.dim{position:fixed;inset:0;background:rgba(0,0,0,.34);-webkit-backdrop-filter:blur(7px) saturate(.92);backdrop-filter:blur(7px) saturate(.92);-webkit-mask-size:100% 100%;mask-size:100% 100%;-webkit-mask-repeat:no-repeat;mask-repeat:no-repeat;opacity:0;transition:opacity .28s ease}' +
    ':host([data-dark]) .dim{background:rgba(0,0,0,.5)}' +
    '.ring{position:fixed;left:0;top:0;box-sizing:border-box;border:2px solid rgba(255,255,255,.95);box-shadow:0 0 0 1px rgba(0,0,0,.06),0 8px 28px rgba(0,0,0,.2);opacity:0;transition:opacity .22s ease}' +
    '.ring i{position:absolute;inset:-2px;border-radius:inherit;animation:pulse 1.7s ease-out .6s infinite}' +
    '@keyframes pulse{0%{box-shadow:0 0 0 0 rgba(255,255,255,.6)}100%{box-shadow:0 0 0 12px rgba(255,255,255,0)}}' +
    '.w.in .dim,.w.in .ring{opacity:1}' +
    '.tip{position:fixed;left:0;top:0;box-sizing:border-box;padding:15px 12px 12px 16px;border-radius:20px;background:#fff;color:#000;box-shadow:0 12px 40px rgba(0,0,0,.24),0 1px 3px rgba(0,0,0,.1);opacity:0;transform:translateY(var(--dy,6px)) scale(.97);transition:opacity .2s ease,transform .34s cubic-bezier(.2,.8,.2,1)}' +
    ':host([data-dark]) .tip{background:#2c2c2e;color:#fff;box-shadow:0 12px 40px rgba(0,0,0,.55)}' +
    '.tip.on{opacity:1;transform:none}' +
    '.tip:focus{outline:none}' +
    '.say{margin:0 34px 0 0;font-weight:500;text-wrap:pretty}' +
    '.row{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:12px}' +
    '.dots{display:flex;gap:5px;padding-left:1px}' +
    '.dots b{display:block;width:6px;height:6px;border-radius:3px;background:currentColor;opacity:.22;transition:width .25s ease,opacity .25s ease}' +
    '.dots b.on{width:16px;opacity:.8}' +
    'button{-webkit-appearance:none;appearance:none;border:0;margin:0;font:inherit;color:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}' +
    '.next{height:36px;min-width:84px;padding:0 18px;border-radius:18px;background:#000;color:#fff;font-size:15px;font-weight:600;letter-spacing:-0.01em;transition:transform .12s ease}' +
    ':host([data-dark]) .next{background:#fff;color:#000}' +
    '.next:active{transform:scale(.95)}' +
    '.x{position:absolute;top:7px;right:7px;width:32px;height:32px;border-radius:16px;background:transparent;display:grid;place-items:center;opacity:.5}' +
    '.x:active{background:rgba(128,128,128,.2)}' +
    '.next:focus-visible,.x:focus-visible{outline:2px solid #0a84ff;outline-offset:2px}' +
    '.arr{position:absolute;left:0;width:20px;height:10px;display:none;color:#fff}' +
    ':host([data-dark]) .arr{color:#2c2c2e}' +
    '.arr.up{display:block;top:-9px}' +
    '.arr.down{display:block;bottom:-9px;transform:rotate(180deg)}' +
    '.arr svg{display:block}' +
    '@media (prefers-reduced-motion:reduce){.ring i{animation:none}.tip{transform:none;transition:opacity .12s linear}.dim{transition:opacity .12s linear}}';
  var XSVG = '<svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M2 2 12 12M12 2 2 12" stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none"/></svg>';
  var ASVG = '<svg width="20" height="10" viewBox="0 0 20 10" aria-hidden="true"><path d="M0 10C4 10 7 1 10 1S16 10 20 10Z" fill="currentColor"/></svg>';

  var R, wrap, dim, ring, tip, say, dots, next, arr, items, at, cur, raf, watch;
  function show(list) {
    open = true;
    rounds++;
    items = list;
    at = -1;
    cur = null;
    H = document.createElement('everything-tips');
    H.setAttribute('style', 'all:initial;position:fixed;left:0;top:0;width:100%;height:100%;display:block;z-index:2147483647');
    if (isDark()) H.setAttribute('data-dark', '');
    R = H.attachShadow({ mode: 'open' });
    R.innerHTML =
      '<style>' + CSS + '</style>' +
      '<div class="w"><div class="dim"></div><div class="ring"><i></i></div>' +
      '<div class="tip" role="dialog" aria-modal="true" aria-label="Tip" tabindex="-1"><span class="arr">' + ASVG + '</span>' +
      '<p class="say" aria-live="polite"></p><div class="row"><span class="dots"></span><button type="button" class="next"></button></div>' +
      '<button type="button" class="x" aria-label="Close the tips">' + XSVG + '</button></div></div>';
    wrap = R.querySelector('.w');
    dim = R.querySelector('.dim');
    ring = R.querySelector('.ring');
    tip = R.querySelector('.tip');
    say = R.querySelector('.say');
    dots = R.querySelector('.dots');
    next = R.querySelector('.next');
    arr = R.querySelector('.arr');
    R.addEventListener('click', function (e) {
      e.stopPropagation();
      var t = e.target;
      if (t && t.closest && t.closest('.x')) return end(true);
      if (e.isTrusted && !(t && t.closest && t.closest('.tip')) && lit(e.clientX, e.clientY)) return press(e.clientX, e.clientY);
      step();
    });
    // Nothing reaches the page underneath while a tip shows: no scrolling, no swipe back, no drag.
    ['touchmove', 'wheel'].forEach(function (k) {
      R.addEventListener(k, stopIt, { passive: false });
    });
    ['pointerdown', 'pointerup', 'pointermove', 'touchstart', 'touchend', 'mousedown', 'mouseup'].forEach(function (k) {
      R.addEventListener(k, function (e) {
        e.stopPropagation();
      });
    });
    addEventListener('keydown', key, true);
    addEventListener('resize', relay);
    document.documentElement.appendChild(H);
    go(0, true);
    // A control can move under the tip (a list filling in, a clock ticking): follow it.
    watch = setInterval(function () {
      if (!open || at < 0) return;
      var el = items[at].el;
      if (!el || !el.isConnected) {
        el = find(items[at].sel);
        if (!el) return;
        items[at].el = el;
      }
      var b = box(el);
      if (cur && (Math.abs(b.x - cur.x) > 2 || Math.abs(b.y - cur.y) > 2 || Math.abs(b.w - cur.w) > 2 || Math.abs(b.h - cur.h) > 2)) {
        paint(b);
        place(b);
      }
    }, 300);
  }
  function lit(x, y) {
    return !!cur && x >= cur.x && x <= cur.x + cur.w && y >= cur.y && y <= cur.y + cur.h;
  }
  // The tips are over, as when they have been read to the end, and the control under the finger gets the tap: a box to type in gets the
  // cursor (and the keyboard, as this is still the same tap), anything else a click. A finger on the ring beside the control means it too.
  function press(x, y) {
    var it = items[at];
    var c = it.el && it.el.isConnected ? it.el : find(it.sel);
    H.style.pointerEvents = 'none';
    end(false);
    var el = document.elementFromPoint(x, y);
    if (c && !(el && (c === el || c.contains(el)))) el = c;
    var field = el && el.closest('input,textarea,select,[contenteditable]');
    if (field && !/^(button|submit|reset|checkbox|radio|file|image|range|color)$/.test(field.type)) return field.focus();
    while (el && !el.click) el = el.parentElement; // a drawing inside a button has no click of its own
    if (el) el.click();
  }
  function stopIt(e) {
    e.preventDefault();
    e.stopPropagation();
  }
  function key(e) {
    if (!open) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      end(true);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      step();
    }
  }
  function relay() {
    if (!open || at < 0) return;
    var el = items[at].el;
    if (!el || !el.isConnected) return;
    var b = box(el);
    paint(b);
    place(b);
  }
  function step() {
    if (!open) return;
    if (at + 1 < items.length) go(at + 1, false);
    else end(false);
  }
  function go(i, first) {
    at = i;
    var it = items[i];
    var el = it.el && it.el.isConnected ? it.el : find(it.sel);
    if (!el) {
      seen[it.sel] = 1;
      return i + 1 < items.length ? go(i + 1, first) : end(false);
    }
    it.el = el;
    seen[it.sel] = 1;
    post({ __host: 1, op: 'tour', v: 'seen', k: it.sel });
    var b = box(el);
    var words = function () {
      say.textContent = it.say;
      next.textContent = i + 1 < items.length ? 'Next' : 'Got it';
      var h = '';
      if (items.length > 1) for (var j = 0; j < items.length; j++) h += '<b' + (j === i ? ' class="on"' : '') + '></b>';
      dots.innerHTML = h;
    };
    if (first) {
      words();
      paint(b);
      place(b);
      void tip.offsetWidth;
      wrap.classList.add('in');
      requestAnimationFrame(function () {
        tip.classList.add('on');
      });
      focusNext();
      return;
    }
    tip.classList.remove('on');
    var from = cur;
    move(from, b, function () {
      words();
      place(b);
      requestAnimationFrame(function () {
        tip.classList.add('on');
      });
      focusNext();
    });
  }
  // The tip itself takes the focus (not its button, which would show a focus ring nobody asked for), so a screen reader
  // reads it and the keys work.
  function focusNext() {
    try {
      tip.focus({ preventScroll: true });
    } catch (e) {}
  }
  function end(off) {
    if (!open) return;
    open = false;
    lastEnd = Date.now();
    if (off) {
      plan = null;
      stop();
      post({ __host: 1, op: 'tour', v: 'off' });
    }
    clearInterval(watch);
    cancelAnimationFrame(raf);
    removeEventListener('keydown', key, true);
    removeEventListener('resize', relay);
    var h = H;
    H = null;
    wrap.classList.remove('in');
    tip.classList.remove('on');
    setTimeout(function () {
      if (h && h.parentNode) h.parentNode.removeChild(h);
    }, RM ? 140 : 300);
  }

  // Where the clear space goes: the control and a little round it, with corners that follow its own.
  function box(el) {
    var r = el.getBoundingClientRect();
    var p = 6;
    var W = innerWidth;
    var Hh = innerHeight;
    var br = getComputedStyle(el).borderTopLeftRadius || '0';
    var rad = parseFloat(br) || 0;
    if (br.indexOf('%') >= 0) rad = (rad / 100) * Math.min(r.width, r.height);
    var x0 = Math.max(4, r.left - p);
    var y0 = Math.max(4, r.top - p);
    var x1 = Math.min(W - 4, r.right + p);
    var y1 = Math.min(Hh - 4, r.bottom + p);
    var w = Math.max(8, x1 - x0);
    var h = Math.max(8, y1 - y0);
    return { x: x0, y: y0, w: w, h: h, r: Math.min(rad > 0 ? rad + p : 12, w / 2, h / 2) };
  }
  function n(v) {
    return Math.round(v * 10) / 10;
  }
  function hole(b) {
    var x = n(b.x);
    var y = n(b.y);
    var w = n(b.w);
    var h = n(b.h);
    var r = n(b.r);
    var a = 'A' + r + ' ' + r + ' 0 0 1 ';
    return 'M' + n(x + r) + ' ' + y + 'H' + n(x + w - r) + a + n(x + w) + ' ' + n(y + r) + 'V' + n(y + h - r) + a + n(x + w - r) + ' ' + n(y + h) + 'H' + n(x + r) + a + x + ' ' + n(y + h - r) + 'V' + n(y + r) + a + n(x + r) + ' ' + y + 'Z';
  }
  function paint(b) {
    cur = b;
    var W = innerWidth;
    var Hh = innerHeight;
    var svg = "<svg xmlns='http://www.w3.org/2000/svg' width='" + W + "' height='" + Hh + "' viewBox='0 0 " + W + ' ' + Hh + "'><path fill-rule='evenodd' d='M0 0H" + W + 'V' + Hh + 'H0Z' + hole(b) + "'/></svg>";
    var url = 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")';
    dim.style.webkitMaskImage = url;
    dim.style.maskImage = url;
    ring.style.transform = 'translate(' + n(b.x) + 'px,' + n(b.y) + 'px)';
    ring.style.width = n(b.w) + 'px';
    ring.style.height = n(b.h) + 'px';
    ring.style.borderRadius = n(b.r) + 'px';
  }
  function move(a, b, done) {
    cancelAnimationFrame(raf);
    if (RM || !a) {
      paint(b);
      return done();
    }
    var t0 = 0;
    var D = 340;
    function f(t) {
      if (!t0) t0 = t;
      var k = Math.min(1, (t - t0) / D);
      var e = 1 - Math.pow(1 - k, 3);
      paint({ x: a.x + (b.x - a.x) * e, y: a.y + (b.y - a.y) * e, w: a.w + (b.w - a.w) * e, h: a.h + (b.h - a.h) * e, r: a.r + (b.r - a.r) * e });
      if (k < 1) raf = requestAnimationFrame(f);
      else done();
    }
    raf = requestAnimationFrame(f);
  }
  // The tip goes under the control when there is room, else over it, else at the edge with more room; always on screen.
  function place(b) {
    var W = innerWidth;
    var Hh = innerHeight;
    var m = 12;
    var g = 12;
    var w = Math.min(330, W - 2 * m);
    tip.style.width = w + 'px';
    var th = tip.offsetHeight;
    var below = Hh - (b.y + b.h) - g - m;
    var above = b.y - g - m;
    var top;
    var side = '';
    if (below >= th) {
      top = b.y + b.h + g;
      side = 'up';
    } else if (above >= th) {
      top = b.y - g - th;
      side = 'down';
    } else top = below >= above ? Hh - m - th : m;
    var cx = b.x + b.w / 2;
    var left = Math.max(m, Math.min(W - m - w, cx - w / 2));
    tip.style.left = n(left) + 'px';
    tip.style.top = n(top) + 'px';
    tip.style.setProperty('--dy', side === 'down' ? '6px' : '-6px');
    arr.className = 'arr' + (side ? ' ' + side : '');
    arr.style.left = n(Math.max(16, Math.min(w - 36, cx - left - 10))) + 'px';
  }
})();
