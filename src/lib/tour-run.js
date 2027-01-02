/*
 * First-time tips inside an app (0.51; a friend's feedback via Julian, 16 December: "a little tutorial with those
 * little pop outs that blur the rest of the screen ... shouldn't be cumbersome or annoying").
 *
 * Everything decides which tips an app has and which have been seen (src/lib/tour.ts). This script is written into
 * every live app's page by frameDoc. It asks the phone for the tips not seen yet, then waits for a quiet moment
 * (nothing open over the page, nothing touched for a second and a half) when a tip's control is on screen, and points
 * at it: the rest of the screen dimmed, the control left clear with a ring round it, and one plain sentence beside it.
 * One or two tips, once, on the first quiet screen of a new app, and never moving the page to look for one. Not after the first real tap
 * in it, nor on a later day (30 December 2026: they came up in the middle of using an app and took the next tap). The first questions of an
 * app that has some (`wait`) are not that tap. A tap on the bar above the app, or its menu, ends the ones that are up.
 *
 * "Show the tips again" is asked for, so there all of them come, one after another, the page scrolled to a control that is
 * further down. One whose control is not there is left out.
 *
 * How they move (23 December 2026; Julian on his iPhone: "it super glitched, like all over the place"). Until then the
 * rest of the screen was blurred through a mask with a hole in it, and Next slid the hole along by drawing a new mask for
 * every picture. The iPhone's engine shows no mask, and so no dark and no blur at all, until it has read the new one: the page
 * went bright, a bare ring slid over it, and the dark slammed back. Now nothing slides. A tip fades out where it stands,
 * the page is scrolled if it must be, the control is waited for until it stands still, everything is put in its place out
 * of sight, once, and it fades in: opacity and nothing else, the phone's own plain move. tests/tips.py looks at every picture.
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
  var under = false; // one of our own sheets is open with the app above it (Customise): our page says so (ToolHost.tsx)
  var PER = 2; // tips shown together, when they come by themselves
  var plan = null;
  var seen = {};
  var since = 0;
  var quiet = Date.now();
  var used = false; // somebody has begun to use the app: no tip comes by itself any more
  var early = false; // a tap before the phone said which tips there are
  var shownOnce = false;
  var open = false;
  var asked = 0; // when "Show the tips again" was tapped, until they have come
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
  function use() {
    if (used) return;
    used = true;
    post({ __host: 1, op: 'tour', v: 'used' });
    if (!open && !asked) stop();
  }
  // Heard before the app does anything with it, so what the app was still asking is still there.
  function tapped(e) {
    if (!e.isTrusted || open || used) return;
    if (!plan) early = true;
    else if (!(plan.wait && laid(plan.wait))) use();
  }
  addEventListener('click', tapped, true);
  addEventListener('input', tapped, true);
  addEventListener('message', function (e) {
    if (e.source !== parent) return;
    var d = e.data;
    if (!d || d.__host !== 1) return;
    if (d.id === ASK) return take(d.v);
    if (d.op === 'under') {
      under = d.v === true;
      touched();
      if (under && open) end(false);
      return;
    }
    // One of the app's own buttons, pressed from our menu: its settings are about to open.
    if (d.op === 'tap') {
      if (open) end(false);
      return use();
    }
    if (d.op === 'tour' && d.v && typeof d.v === 'object') {
      // "Show the tips again": every tip, at once. One that is up goes first.
      if (open) end(false);
      seen = {};
      shownOnce = false;
      asked = Date.now();
      take(d.v);
      if (!plan) asked = 0;
      soon();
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
    if (early && !(plan.wait && laid(plan.wait))) use();
    early = false;
    if (used && !asked) return;
    clearInterval(timer);
    timer = setInterval(function () {
      tick();
    }, 700);
  }
  function stop() {
    clearInterval(timer);
    timer = 0;
  }
  // Asked for: not after the usual quiet moment but as soon as nothing is in the way. What is in the way for longer (a sheet of the
  // app's own) is left to the usual look round, which still brings them all when it goes within half a minute.
  function soon() {
    if (!asked || !plan || open) return;
    if (!tick(true) && Date.now() - asked < 1500) setTimeout(soon, 100);
  }
  function tick(atOnce) {
    if (open || !plan || document.querySelector('everything-tips')) return;
    var now = Date.now();
    if (asked && now - asked > 30000) asked = 0;
    if (shownOnce || (used && !asked) || now - since > 1800000) return stop();
    if (document.visibilityState !== 'visible') return;
    if (under) return; // Customise is open, with the app above it: a tip came up over what was being changed (23 December 2026)
    if (!atOnce && (now - quiet < 1600 || now - since < 1200)) return;
    if (busy()) return;
    if (plan.wait && find(plan.wait)) return;
    var list = [];
    var left = 0;
    for (var i = 0; i < plan.tips.length; i++) {
      var t = plan.tips[i];
      if (seen[t.sel]) continue;
      left++;
      if (list.length >= PER && !asked) continue;
      // A tip about something that only matters once there is something in the app waits for that.
      if (t.need && !laid(t.need)) continue;
      var el = find(t.sel) || (asked && further(t.sel));
      if (el) list.push({ el: el, sel: t.sel, say: t.say });
    }
    if (!left) return stop();
    if (!list.length) return;
    // Asked for, they begin at the first. Its control can be out of sight for a moment (a note over it, a number still running up), and then they
    // began at the second (27 December 2026, once in the cloud): it is given a second to come back.
    if (asked && now - asked < 1000 && list[0].sel !== plan.tips[0].sel) return;
    asked = 0;
    show(list);
    return true;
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
  // The same thing further up or down the page, or under a bar at its foot: it can be scrolled to, unless it stays in one place.
  function further(sel) {
    var all;
    try {
      all = document.querySelectorAll(sel);
    } catch (e) {
      return null;
    }
    for (var i = 0; i < all.length && i < 60; i++) {
      var r = all[i].getBoundingClientRect();
      if (r.width < 6 || r.height < 6 || r.left < -2 || r.right > innerWidth + 2) continue;
      // Inside something that scrolls, whether or not that is itself pinned to the screen; what is pinned with nothing to scroll stays put.
      for (var e = all[i], o = 1, rolls = false; e && e.nodeType === 1; e = e.parentElement) {
        var cs = getComputedStyle(e);
        o = cs.visibility === 'hidden' ? 0 : o * cs.opacity;
        if (/auto|scroll/.test(cs.overflowY) && e.scrollHeight > e.clientHeight + 1) rolls = true;
        if (cs.position === 'fixed' && !rolls) o = 0;
      }
      if (o > 0.5) return all[i];
    }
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
    '.w{position:fixed;inset:0;cursor:pointer;touch-action:none;-webkit-tap-highlight-color:transparent;font:400 17px/22px -apple-system,BlinkMacSystemFont,"SF Pro Text","Helvetica Neue",system-ui,sans-serif;letter-spacing:-0.01em;-webkit-font-smoothing:antialiased}' +
    '.dim,.ring,.tip{opacity:0;will-change:opacity}' +
    '.dim{position:fixed;inset:0}' +
    '.dim svg{position:absolute;left:0;top:0;width:100%;height:100%;display:block;fill:rgba(0,0,0,.5)}' +
    ':host([data-dark]) .dim svg{fill:rgba(0,0,0,.62)}' +
    '.ring{position:fixed;left:0;top:0;box-sizing:border-box;border:2px solid rgba(255,255,255,.95);box-shadow:0 0 0 1px rgba(0,0,0,.06)}' +
    '.tip{position:fixed;left:0;top:0;box-sizing:border-box;padding:15px 12px 12px 16px;border-radius:12px;background:#111113;color:#fff;box-shadow:0 8px 24px -8px rgba(0,0,0,.45);pointer-events:none}' +
    '.on .tip{pointer-events:auto}' +
    ':host([data-dark]) .tip{background:#2c2c2e;color:#fff;box-shadow:0 12px 40px rgba(0,0,0,.55)}' +
    '.tip:focus{outline:none}' +
    '.say{margin:0 34px 0 0;font-weight:500;text-wrap:pretty}' +
    '.row{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:12px}' +
    '.dots{display:flex;gap:5px;padding-left:1px}' +
    '.dots b{display:block;width:6px;height:6px;border-radius:3px;background:currentColor;opacity:.22}' +
    '.dots b.on{width:16px;opacity:.8}' +
    'button{-webkit-appearance:none;appearance:none;border:0;margin:0;font:inherit;color:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}' +
    '.next{height:36px;min-width:84px;padding:0 18px;border-radius:18px;background:#fff;color:#111113;font-size:15px;font-weight:600;letter-spacing:-0.01em}' +
    '.next:active{opacity:.7}' +
    '.x{position:absolute;top:7px;right:7px;width:32px;height:32px;border-radius:16px;background:transparent;display:grid;place-items:center;opacity:.5}' +
    '.x:active{background:rgba(128,128,128,.2)}' +
    '.next:focus-visible,.x:focus-visible{outline:2px solid #0a84ff;outline-offset:2px}' +
    '.arr{position:absolute;left:0;width:20px;height:10px;display:none;color:#111113}' +
    ':host([data-dark]) .arr{color:#2c2c2e}' +
    '.arr.up{display:block;top:-9px}' +
    '.arr.down{display:block;bottom:-9px;transform:rotate(180deg)}' +
    '.arr svg{display:block}';
  var XSVG = '<svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M2 2 12 12M12 2 2 12" stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none"/></svg>';
  var ASVG = '<svg width="20" height="10" viewBox="0 0 20 10" aria-hidden="true"><path d="M0 10C4 10 7 1 10 1S16 10 20 10Z" fill="currentColor"/></svg>';

  // `turn` counts the moves from one tip to the next, so that what an older one was still waiting for is dropped; `cur` is where the ring is,
  // while it can be seen, and `held` the tip it belongs to; `up` is whether a tap means the tip that shows.
  var R, wrap, dim, ring, tip, say, dots, next, arr, items, at, cur, held, up, pressed, downOn;
  var turn = 0;
  function show(list) {
    open = true;
    shownOnce = true;
    items = list;
    at = -1;
    cur = null;
    up = false;
    pressed = 0;
    H = document.createElement('everything-tips');
    H.setAttribute('style', 'all:initial;position:fixed;left:0;top:0;width:100%;height:100%;display:block;z-index:2147483647');
    if (isDark()) H.setAttribute('data-dark', '');
    R = H.attachShadow({ mode: 'open' });
    R.innerHTML =
      '<style>' + CSS + '</style>' +
      '<div class="w"><div class="dim"></div><div class="ring"></div>' +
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
    // On the layer itself, which says it can be pressed (cursor): an iPhone makes no click of a tap on something that does not.
    wrap.addEventListener('click', function (e) {
      e.stopPropagation();
      pushed(e.target, e);
    });
    // Nothing reaches the page underneath while a tip shows: no scrolling, no swipe back, no drag.
    ['touchmove', 'wheel'].forEach(function (k) {
      R.addEventListener(k, stopIt, { passive: false });
    });
    ['pointerdown', 'pointerup', 'pointermove', 'touchstart', 'touchend', 'mousedown', 'mouseup'].forEach(function (k) {
      R.addEventListener(k, function (e) {
        if (k === 'pointerdown') downOn = { el: e.target, at: Date.now() };
        e.stopPropagation();
      });
    });
    addEventListener('click', astray, true);
    addEventListener('keydown', key, true);
    addEventListener('resize', turned);
    document.documentElement.appendChild(H);
    go(0);
    hold(H);
  }
  function pushed(t, e) {
    if (t && t.closest && t.closest('.x')) return end(true);
    // Between two tips there is nothing to press, and the second tap of a double one is not for the tip that comes next.
    if (!up || Date.now() - pressed < 350) return;
    pressed = Date.now();
    if (e.isTrusted && !(t && t.closest && t.closest('.tip')) && lit(e.clientX, e.clientY)) return press(e.clientX, e.clientY);
    step();
  }
  // Now and then Safari's engine gives the click of a finger that came down on the tip to the page behind it, and Next did nothing (2 January 2027: one tap in
  // some hundreds, heard as pointerdown on Next and then a click on the whole page). It is for what the finger came down on, and the page hears nothing of it.
  function astray(e) {
    if (!open || !e.isTrusted || (e.composedPath && e.composedPath().indexOf(H) >= 0)) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    if (downOn && Date.now() - downOn.at < 900) pushed(downOn.el, e);
  }
  function lit(x, y) {
    return !!cur && x >= cur.x && x <= cur.x + cur.w && y >= cur.y && y <= cur.y + cur.h;
  }
  // The tips are over, as when they have been read to the end, and the control under the finger gets the tap: a box to type in gets the
  // cursor (and the keyboard, as this is still the same tap), anything else a click. A finger on the ring beside the control means it too.
  function press(x, y) {
    var it = items[at];
    var c = target(it);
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
      if (up) step();
    }
  }
  // The phone was turned: everything is somewhere else now. The tip goes at once, and comes back when the page stands still again.
  function turned() {
    if (!open || at < 0) return;
    wrap.classList.remove('on');
    [dim, ring, tip].forEach(function (e) {
      if (e.fading) e.fading.cancel();
      e.style.opacity = 0;
    });
    up = false;
    cur = null;
    bring(++turn);
  }
  function step() {
    if (!open) return;
    if (at + 1 < items.length) go(at + 1);
    else end(false);
  }
  function target(it) {
    if (!it.el || !it.el.isConnected) it.el = find(it.sel) || further(it.sel);
    return it.el;
  }
  // The tip that shows fades out where it is; only then is anything moved.
  function go(i) {
    var my = ++turn;
    at = i;
    up = false;
    wrap.classList.remove('on');
    if (!cur) return bring(my);
    fade(0, function () {
      if (my !== turn) return;
      cur = null;
      bring(my);
    });
  }
  // The one move there is: opacity, from where it is now. It holds its last value (fill), which a CSS transition cannot: on a busy page the
  // iPhone's engine lets go of a move that has ended before it draws the page again, and for one picture the tip flashed up as it was
  // some moments before (23 December 2026, seen in the films of the books app). `then` once it is over.
  function fade(to, then) {
    var done = 0;
    var over = function () {
      if (!done++ && then) then();
    };
    [dim, ring, tip].forEach(function (e, i) {
      var from = +getComputedStyle(e).opacity;
      if (e.fading) e.fading.cancel();
      e.fading = null;
      e.style.opacity = to;
      if (RM || !e.animate || from === to) return;
      e.fading = e.animate([{ opacity: from }, { opacity: to }], { duration: 200, easing: 'ease', fill: 'forwards' });
      if (i === 2) e.fading.onfinish = over;
    });
    if (!tip.fading) over();
    else setTimeout(over, 1200); // a page that is put away hears of no end
  }
  // Out of sight: the page is scrolled to the control if it must be, everything comes to rest, and the tip is put beside it.
  function bring(my) {
    var it = items[at];
    var el = target(it);
    if (!el) return skip();
    var away = !shown(el);
    if (away)
      try {
        el.scrollIntoView({ block: 'center', inline: 'nearest', behavior: RM ? 'instant' : 'smooth' });
      } catch (e) {}
    var from = Date.now();
    var still = from;
    var was = null;
    var again = false;
    requestAnimationFrame(function look() {
      if (my !== turn) return;
      el = target(it);
      if (!el) return skip();
      var r = el.getBoundingClientRect();
      var now = Date.now();
      if (!was || Math.abs(r.left - was.left) > 0.5 || Math.abs(r.top - was.top) > 0.5 || Math.abs(r.width - was.width) > 0.5 || Math.abs(r.height - was.height) > 0.5) still = now;
      was = r;
      var there = shown(el);
      // Still for a tenth of a second, or never still at all (a button that breathes): then as it is. A scroll may be slow to begin.
      if ((now - still < 100 && now - from < 2500) || (away && !there && now - from < 900)) return requestAnimationFrame(look);
      // The smooth scroll did not get there, or something short lay over it: put there at once, and looked at once more, before its tip is left out
      // (29 December 2026, Shopping, once in the cloud: a busy phone had not begun to scroll after most of a second).
      if (!there && !again) {
        again = away = true;
        from = still = now;
        try {
          el.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' });
        } catch (e) {}
        return requestAnimationFrame(look);
      }
      if (!there) return skip();
      // Put exactly where the scroll was going, which ends it: Safari's could still go its last point under the tip.
      if (away)
        try {
          el.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' });
        } catch (e) {}
      seen[it.sel] = 1;
      post({ __host: 1, op: 'tour', v: 'seen', k: it.sel });
      say.textContent = it.say;
      next.textContent = at + 1 < items.length ? 'Next' : 'Got it';
      var h = '';
      if (items.length > 1) for (var j = 0; j < items.length; j++) h += '<b' + (j === at ? ' class="on"' : '') + '></b>';
      dots.innerHTML = h;
      held = it;
      place(box(el));
      wrap.classList.add('on');
      fade(1);
      up = true;
      focusNext();
    });
  }
  // Its control is not there after all, or something lies over it: on to the next.
  function skip() {
    items.splice(at, 1);
    if (at < items.length) go(at);
    else end(false);
  }
  // The app can still move the control under a tip that shows (a list filling in, a clock ticking): the ring is put on it again before
  // the same picture is drawn, so it is never seen beside it. While nothing moves this only looks. A control that has gone takes its tip along.
  function hold(h) {
    if (!h.isConnected) return; // still while it fades: a press on the light may move the page
    if (cur) {
      var el = target(held);
      if (el && el.getBoundingClientRect().width > 0) {
        var b = box(el);
        if (Math.abs(b.x - cur.x) > 0.5 || Math.abs(b.y - cur.y) > 0.5 || Math.abs(b.w - cur.w) > 0.5 || Math.abs(b.h - cur.h) > 0.5) place(b);
      } else if (up) step();
    }
    requestAnimationFrame(function () {
      hold(h);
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
    up = false;
    turn++;
    if (off) {
      plan = null;
      stop();
      post({ __host: 1, op: 'tour', v: 'off' });
    }
    removeEventListener('click', astray, true);
    removeEventListener('keydown', key, true);
    removeEventListener('resize', turned);
    var h = H;
    H = null;
    wrap.classList.remove('on');
    fade(0, function () {
      if (h && h.parentNode) h.parentNode.removeChild(h);
    });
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
  // Everything in its place round the control. The dark is one flat shape with the control left out of it, drawn once.
  // The tip goes under the control when there is room, else over it, else at the edge with more room; always on screen.
  function place(b) {
    cur = b;
    var W = innerWidth;
    var Hh = innerHeight;
    dim.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + Hh + '" aria-hidden="true"><path fill-rule="evenodd" d="M0 0H' + W + 'V' + Hh + 'H0Z' + hole(b) + '"/></svg>';
    ring.style.transform = 'translate(' + n(b.x) + 'px,' + n(b.y) + 'px)';
    ring.style.width = n(b.w) + 'px';
    ring.style.height = n(b.h) + 'px';
    ring.style.borderRadius = n(b.r) + 'px';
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
    arr.className = 'arr' + (side ? ' ' + side : '');
    arr.style.left = n(Math.max(16, Math.min(w - 36, cx - left - 10))) + 'px';
  }
})();
