#!/usr/bin/env python3
"""The check for every hand-made app (kit/models). For each app, with its example content, on a phone of 390 by 784:

  1. Every control on the first screen is tapped, and so is every control on each screen or sheet that a tap opens
     (two taps deep). A tap that changes nothing at all (the page, what is saved, a call to the phone) is a fault:
     a button that does nothing.
  2. On every screen and sheet reached, words that run out of the box they sit in (a cover, a card, a pill, a ring)
     are a fault, unless the words end in an ellipsis on purpose.
  3. The faults Julian has reported before are listed in tests/faults.md with the check that now catches each.

python3 tests/apps.py [app ...] [--quick]   (needs kit/out built: bash kit is built by tests/all.sh)
Exits 1 when any app has a fault. --quick taps only the first screen.
"""
import datetime, functools, hashlib, http.server, json, os, sys, threading, time
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', 'kit', 'out')
ARGS = [a for a in sys.argv[1:] if not a.startswith('--')]
QUICK = '--quick' in sys.argv
FORCE = '--all' in sys.argv
CHECK = 'c7'  # bump when the check gets stricter, so every app is walked again
PASS = os.path.join(HERE, 'apps-pass.json')  # apps that passed, by a hash of their page and of this check: unchanged ones are not walked again
APPS = ARGS or sorted(f[:-10] for f in os.listdir(OUT) if f.endswith('-demo.html'))
W, H = 390, 784
T0 = datetime.datetime(2026, 12, 15, 12, 40)  # a fixed clock, so every run sees the same days

# A stand-in for the phone: every helper is answered and counted, so a tap that asks the phone for something counts as doing something.
HOST = """
window.__calls = 0;
window.host = {
  photo: async () => { __calls++; return { id: 'p1', thumb: 'data:image/gif;base64,R0lGODlhAQABAAAAACw=', w: 1, h: 1 }; },
  food: async () => { __calls++; return { items: [{ name: 'Toast', grams: 40, kcal: 110, protein: 4, carbs: 20, fat: 1 }], totals: { kcal: 110, protein: 4, carbs: 20, fat: 1 }, sure: 'medium' }; },
  ai: async () => { __calls++; return null; },
  web: async () => { __calls++; return null; },
  importRows: async () => { __calls++; return null; },
  adult: async () => { __calls++; return true; },
};
"""

# Scrolls a control to the middle of its scroll area when something else is on top at its centre, as a person would.
REACH = r"""
(el) => { const r = el.getBoundingClientRect(), x = Math.min(innerWidth - 1, Math.max(0, r.left + r.width / 2)), y = r.top + r.height / 2;
  const t = y >= 0 && y < innerHeight ? document.elementFromPoint(x, y) : null;
  if (!t || !(t === el || el.contains(t))) el.scrollIntoView({ block: 'center', inline: 'nearest' }); }
"""

# What a control is: buttons and links, and anything drawn with a pointer that is the outermost such thing. Only what is on top at its centre.
FIND = r"""
() => {
  const out = [], seen = new Set();
  const vis = (el) => { const r = el.getBoundingClientRect(); if (r.width < 6 || r.height < 6) return null;
    if (r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth) return null;
    const cs = getComputedStyle(el); if (cs.visibility === 'hidden' || +cs.opacity === 0 || cs.pointerEvents === 'none') return null; return r; };
  const path = (el) => { const p = []; while (el && el.nodeType === 1 && el !== document.body) { let i = 1, s = el; while ((s = s.previousElementSibling)) if (s.tagName === el.tagName) i++;
    p.unshift(el.id ? '#' + CSS.escape(el.id) : el.tagName.toLowerCase() + ':nth-of-type(' + i + ')'); if (el.id) break; el = el.parentElement; }
    // anchored at the page when no id is met on the way up, or "div:nth-of-type(4) > button" matches the first such
    // pair anywhere (16 December: a toast's Undo was found as the shopping list's Apples button, tapped twice)
    return (el === document.body ? 'body > ' : '') + p.join(' > '); };
  const all = document.querySelectorAll('button, a[href], [role=button], [onclick], label, summary, *');
  for (const el of all) {
    if (el.closest('svg') && el.tagName.toLowerCase() !== 'svg') continue;
    const tag = el.tagName.toLowerCase();
    if (['input', 'textarea', 'select', 'option', 'html', 'body'].includes(tag)) continue;
    const btn = tag === 'button' || tag === 'a' || el.getAttribute('role') === 'button';
    const ptr = getComputedStyle(el).cursor === 'pointer';
    if (!btn && !ptr) continue;
    if (!btn && el.parentElement && getComputedStyle(el.parentElement).cursor === 'pointer') continue;
    if (el.disabled || el.getAttribute('aria-disabled') === 'true' || el.closest('[hidden]')) continue;
    // already the chosen one: tapping it again rightly changes nothing
    if (['aria-pressed', 'aria-selected', 'aria-checked', 'aria-current'].some(a => ['true', 'page'].includes(el.getAttribute(a)))) continue;
    if (/(^|[\s-])(on|sel|selected|active|is-on|cur|current|is-active)($|\s)/.test(el.className && el.className.baseVal === undefined ? el.className : '')) continue;
    { let o = 1; for (let a = el; a; a = a.parentElement) o *= +getComputedStyle(a).opacity; if (o < 0.05) continue; }
    if (el.closest('.ui-backdrop') || el.classList.contains('ui-backdrop')) continue;
    if (btn && el.parentElement && el.parentElement.closest('button, a[href], [role=button]')) continue;
    if (el.querySelector('input, textarea, select') && !btn) continue;
    const r = vis(el); if (!r) continue;
    const x = Math.min(innerWidth - 2, Math.max(1, r.left + r.width / 2)), y = Math.min(innerHeight - 2, Math.max(1, r.top + r.height / 2));
    const top = document.elementFromPoint(x, y); if (!top || !(top === el || el.contains(top))) continue;
    const p = path(el); if (seen.has(p)) continue; seen.add(p);
    const label = (el.getAttribute('aria-label') || el.innerText || el.getAttribute('title') || tag).replace(/\s+/g, ' ').trim().slice(0, 40);
    out.push({ path: p, label, x, y });
  }
  return out;
}
"""

SIG = r"""
() => {
  const keep = {}; try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); keep[k] = localStorage.getItem(k); } } catch (e) {}
  return document.body.innerHTML.length + ':' + document.body.innerHTML + '|' + JSON.stringify(keep) + '|' + window.__calls + '|' + (document.activeElement && document.activeElement.tagName) + '|' + location.hash;
}
"""

# Words that run out of their box. The box is the nearest thing around them that clips, or has its own fill, border or round corners.
SPILL = r"""
() => {
  const bad = [], seen = new Set();
  const boxOf = (el) => { for (let a = el; a && a !== document.body; a = a.parentElement) { const cs = getComputedStyle(a);
      if (/auto|scroll/.test(cs.overflowX)) return null;
      const fill = (cs.backgroundColor && !/rgba\(0, 0, 0, 0\)|transparent/.test(cs.backgroundColor)) || cs.backgroundImage !== 'none';
      const edge = parseFloat(cs.borderTopWidth) + parseFloat(cs.borderLeftWidth) > 0;
      if (/hidden|clip/.test(cs.overflowX) || ((fill || edge) && a.getBoundingClientRect().width < innerWidth - 4)) return a; } return null; };
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let n; while ((n = walker.nextNode())) {
    if (!n.nodeValue.trim()) continue;
    const el = n.parentElement; if (!el || el.closest('script,style,[hidden],[aria-hidden=true]')) continue;
    const cs = getComputedStyle(el); if (cs.visibility === 'hidden' || cs.textOverflow === 'ellipsis') continue;
    { let o = 1; for (let a = el; a; a = a.parentElement) o *= +getComputedStyle(a).opacity; if (o < 0.05) continue; }
    if (el.closest('svg') && !el.closest('text')) continue;
    let rs;
    if (el.closest('svg')) rs = [el.closest('text').getBoundingClientRect()];
    else { const range = document.createRange(); range.selectNodeContents(n); rs = [...range.getClientRects()]; }
    rs = rs.filter(r => r.width > 0); if (!rs.length) continue;
    const t = { left: Math.min(...rs.map(r => r.left)), right: Math.max(...rs.map(r => r.right)), top: Math.min(...rs.map(r => r.top)), bottom: Math.max(...rs.map(r => r.bottom)) };
    if (t.bottom < 0 || t.top > innerHeight) continue;
    // words under something else (a screen pushed over them, a sheet) are not seen: judge only what shows
    { const mx = Math.min(innerWidth - 1, Math.max(0, (Math.max(t.left, 0) + Math.min(t.right, innerWidth)) / 2)), my = Math.min(innerHeight - 1, Math.max(0, (t.top + t.bottom) / 2));
      const hit = document.elementFromPoint(mx, my); if (!hit || !(hit === el || el.contains(hit) || hit.contains(el) || (el.closest('svg') && el.closest('svg').contains(hit)))) continue; }
    let box = el.closest('svg') ? el.closest('svg') : boxOf(el); if (!box) continue;
    // words cut on purpose after a line or two (line clamp) end in an ellipsis: fine
    { let clamp = false; for (let a = el; a && a !== box.parentElement; a = a.parentElement) { const c = getComputedStyle(a); if ((c.webkitLineClamp && c.webkitLineClamp !== 'none') || c.textOverflow === 'ellipsis') { clamp = true; break; } } if (clamp) continue; }
    const b = box.getBoundingClientRect(); if (b.width < 8) continue;
    // a box that is itself partly off screen (a carousel, a sliding sheet) is judged only on what shows
    if (b.left < -2 || b.right > innerWidth + 2) continue;
    // a box that scrolls up and down holds more below the fold: only words out of its sides count there
    const scrollsY = /auto|scroll/.test(getComputedStyle(box).overflowY);
    const over = Math.max(b.left - t.left, t.right - b.right, scrollsY ? 0 : b.top - t.top - 2, scrollsY ? 0 : t.bottom - b.bottom - 2);
    if (over > 1.5) { const w = n.nodeValue.trim().slice(0, 30); if (seen.has(w)) continue; seen.add(w); bad.push(w + ' (' + Math.round(over) + 'px out of its box)'); }
  }
  return bad;
}
"""

# Corners that do not match (Julian, 15 December: the quit sky was square at the top and round at the bottom). A filled
# box of some size has all four corners the same kind, round or square. Sheets, bars and joined button groups are left out.
CORNERS = r"""
() => {
  const bad = [];
  for (const el of document.querySelectorAll('body *')) {
    if (el.closest('svg,[hidden],.ui-sheet,.ui-tabbar,.ui-tabadd,.ui-toast,.ui-seg,[role=dialog]')) continue;
    const r = el.getBoundingClientRect();
    if (r.width < 120 || r.height < 60 || r.top < -1 || r.bottom > innerHeight + 1 || r.left < -2 || r.right > innerWidth + 2) continue; // all four corners on show
    const cs = getComputedStyle(el); if (cs.position === 'fixed' || cs.visibility === 'hidden') continue;
    const fill = (cs.backgroundColor && !/rgba\(0, 0, 0, 0\)|transparent/.test(cs.backgroundColor)) || cs.backgroundImage !== 'none' || parseFloat(cs.borderTopWidth) > 0;
    if (!fill) continue;
    { let o = 1; for (let a = el; a; a = a.parentElement) o *= +getComputedStyle(a).opacity; if (o < 0.05) continue; }
    const rad = ['borderTopLeftRadius', 'borderTopRightRadius', 'borderBottomRightRadius', 'borderBottomLeftRadius'].map(k => Math.min(parseFloat(cs[k]) || 0, r.height / 2));
    if (Math.max(...rad) >= 8 && Math.min(...rad) < 2) bad.push((el.className && typeof el.className === 'string' ? el.className.split(' ')[0] : el.tagName.toLowerCase()) + ' ' + rad.map(Math.round).join('/'));
  }
  return [...new Set(bad)];
}
"""

# A page either fits or scrolls by a real amount (Julian, 15 December: focus gave a little when dragged). A scroll area
# on show that moves by less than 60 points is a fault.
TINY = r"""
() => {
  const bad = [];
  for (const el of [document.scrollingElement, ...document.querySelectorAll('body *')]) {
    if (!el || (el !== document.scrollingElement && el.closest('[hidden]'))) continue;
    const cs = getComputedStyle(el);
    if (el !== document.scrollingElement && !/auto|scroll/.test(cs.overflowY)) continue;
    const r = el.getBoundingClientRect(); if (el !== document.scrollingElement && (r.height < 200 || r.width < innerWidth * 0.6 || r.left < -2 || r.right > innerWidth + 2 || r.bottom < 0 || r.top > innerHeight)) continue;
    { let o = 1; for (let a = el; a && a.nodeType === 1; a = a.parentElement) o *= +getComputedStyle(a).opacity; if (o < 0.05) continue; }
    const extra = el.scrollHeight - el.clientHeight;
    if (extra > 1 && extra < 60) bad.push((el.id || (typeof el.className === 'string' && el.className.split(' ')[0]) || el.tagName.toLowerCase()) + ' scrolls only ' + extra + 'px');
  }
  return bad;
}
"""

# An icon in a small filled shape sits dead centre (Julian, 15 December: the settings icons were off centre in every app).
CENTRE = r"""
() => {
  const bad = [];
  for (const el of document.querySelectorAll('body *')) {
    if (el.closest('[hidden]')) continue;
    const kids = [...el.children]; if (kids.length !== 1 || kids[0].tagName.toLowerCase() !== 'svg' || (el.textContent || '').trim()) continue;
    const r = el.getBoundingClientRect(); if (r.width < 20 || r.width > 72 || r.height < 20 || r.height > 72 || r.bottom < 0 || r.top > innerHeight) continue;
    const cs = getComputedStyle(el); const fill = (cs.backgroundColor && !/rgba\(0, 0, 0, 0\)|transparent/.test(cs.backgroundColor)) || cs.backgroundImage !== 'none';
    if (!fill || cs.visibility === 'hidden') continue;
    { let o = 1; for (let a = el; a; a = a.parentElement) o *= +getComputedStyle(a).opacity; if (o < 0.05) continue; }
    const q = kids[0].getBoundingClientRect(); if (q.width < 6) continue;
    const dx = Math.abs((q.left + q.width / 2) - (r.left + r.width / 2)), dy = Math.abs((q.top + q.height / 2) - (r.top + r.height / 2));
    if (dx > 1.5 || dy > 1.5) bad.push(((typeof el.className === 'string' && el.className.split(' ')[0]) || el.tagName.toLowerCase()) + ' ' + Math.round(Math.max(dx, dy)) + 'px off');
  }
  return [...new Set(bad)];
}
"""

# No big empty stretch on a screen (Julian, 15 December: "there always needs to be checks for too much empty space, and
# find a way to deal with it, always"). Rows down the screen are read at five points across: a row is empty when nothing
# there has words, a picture, a control, or a fill or line of its own. An empty run taller than a fifth of the screen is a
# fault, at the top of the page and at its end.
EMPTY = r"""
() => {
  const W = innerWidth, H = innerHeight, xs = [18, W * 0.3, W / 2, W * 0.7, W - 18];
  const solid = (a) => { const cs = getComputedStyle(a); return (cs.backgroundColor && !/rgba\(0, 0, 0, 0\)|transparent/.test(cs.backgroundColor)) || cs.backgroundImage !== 'none' || parseFloat(cs.borderTopWidth) > 0 || parseFloat(cs.borderBottomWidth) > 0 || cs.boxShadow !== 'none'; };
  const content = (x, y) => {
    const e = document.elementFromPoint(x, y); if (!e) return false;
    // A round button floating over the page (the main + at the bottom right) is not the page: the page under it can
    // still be empty.
    // Nor is a note passing along the bottom (a toast): the page's own end is judged without it.
    { const f = e.closest('.ui-fab, .ui-tabadd, .ui-toast'); if (f) return false; }
    for (let a = e; a && a.nodeType === 1 && a !== document.body && a !== document.documentElement; a = a.parentElement) {
      if (a.matches('img,svg,canvas,input,textarea,select,button,video,hr') || (a.closest && a.closest('svg'))) return true;
      for (const n of a.childNodes) if (n.nodeType === 3 && n.textContent.trim()) return true;
      const r = a.getBoundingClientRect();
      if (r.width >= W - 2 && r.height >= H * 0.5) continue; // the page itself, or a screen
      if (solid(a)) return true;
    }
    return false;
  };
  // A sheet or dialog open on top is its own small page: not measured here.
  if (document.querySelector('.ui-sheet.is-open, .ui-confirm.is-open, dialog[open]')) return [];
  // A box being typed in: the space below it is where the phone's keyboard comes up.
  const ae = document.activeElement; if (ae && ae.matches && ae.matches('input:not([type=checkbox]):not([type=radio]):not([type=range]), textarea, [contenteditable]')) return [];
  // An empty run between things, or at the top, may be at most a fifth of the screen; the space after the last thing on a
  // short page at most 45% (a list filtered to one item says something there instead).
  // A bar fixed along the bottom (tabs, a dock, the main button) is where the page ends.
  let floor = H; for (const el of document.querySelectorAll('body *')) { const cs = getComputedStyle(el); if (!/fixed|sticky|absolute/.test(cs.position)) continue; const r = el.getBoundingClientRect(); if (r.width > W * 0.5 && r.height > 0 && r.height < 220 && r.bottom >= H - 40 && r.top > H * 0.5 && cs.visibility !== 'hidden' && +cs.opacity > 0.05) floor = Math.min(floor, r.top); }
  // Scrolled to the end, the last thing sits just above a floating button or bar, never above a band of nothing
  // (Julian, 16 December: "a bunch of empty space at the bottom... really off putting").
  let fab = 0; for (const el of document.querySelectorAll('body *')) { const cs = getComputedStyle(el); if (!/fixed|absolute/.test(cs.position)) continue; const r = el.getBoundingClientRect(); if (r.width > 30 && r.width <= W * 0.5 && r.height > 30 && r.height < 120 && r.bottom >= H - 160 && r.bottom <= H + 2 && r.right >= W - 90 && cs.visibility !== 'hidden' && +cs.opacity > 0.05 && cs.display !== 'none') fab = Math.max(fab, H - r.top); }
  const endMax = Math.max(72, fab + 32);
  let scrolled = false;
  const scan = () => { let run = 0, best = 0, at = 0; const close = (end) => { const over = end ? run > (scrolled ? endMax : H * 0.45) : run > H * 0.2; if (over && run > best) { best = run; at = end ? H - run : 0; } }; let y0 = 0; for (let y = 2; y < floor - 2; y += 4) { if (xs.some((x) => content(x, y))) { if (run) { close(false); if (best === run) at = y0; } run = 0; } else { if (!run) y0 = y; run += 4; } } if (run) { close(true); if (best === run) at = y0; } return [best, at]; };
  const out = [];
  let [b, at] = scan(); if (b) out.push(`an empty stretch ${b}px tall at ${at}px`);
  // Only the page on top counts: a page underneath (a screen pushed over it) can scroll without this one moving.
  const mid = document.elementFromPoint(W / 2, H / 2);
  const sc = [document.scrollingElement, ...document.querySelectorAll('.ui-scroll')].filter((el) => el && el.scrollHeight - el.clientHeight > 60 && (el === document.scrollingElement || (el.offsetParent && mid && el.contains(mid))));
  if (sc.length) {
    const was = sc.map((el) => el.scrollTop); sc.forEach((el) => { el.scrollTop = el.scrollHeight; });
    scrolled = true; [b, at] = scan(); scrolled = false; if (b) out.push(`an empty stretch ${b}px tall at ${at}px once scrolled to the end`);
    sc.forEach((el, i) => { el.scrollTop = was[i]; });
  }
  return out;
}
"""

# Inside Everything the home bar floats at the top right (0.43): nothing of the app may sit under it. Everything says
# where it is (--host-top, --host-cap) and the kit moves things out of its way; this fails whatever is left there.
HOSTED = r"""
([cap, top]) => {
  const W = innerWidth, x0 = W - cap, bad = [];
  for (const e of document.querySelectorAll('body *')) {
    if (e.closest('[hidden], .ui-host-hide') || e.closest('.ui-nav.float:not(.is-scrolled)')) continue;
    const scr = e.closest('.ui-screen'); if (scr && getComputedStyle(scr).display === 'none') continue;
    const sh = e.closest('.ui-sheet'); if (sh && !sh.classList.contains('is-open')) continue;
    const st = getComputedStyle(e); if (st.visibility === 'hidden') continue;
    { let o = 1; for (let a = e; a; a = a.parentElement) o *= +getComputedStyle(a).opacity; if (o < 0.05) continue; }
    let r = e.getBoundingClientRect();
    const tap = e.matches('button,a,input,select,[role=button]');
    const text = [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
    if (!tap && !text) continue;
    if (!tap && e.closest('button,a,[role=button]')) continue;
    if (text && !tap) { const rg = document.createRange(); rg.selectNodeContents(e); r = rg.getBoundingClientRect(); }
    if (r.width < 4 || r.height < 4 || r.width > W * 0.8) continue;
    if (r.right <= x0 + 1 || r.left >= W || r.bottom <= 1 || r.top >= top - 1) continue;
    bad.push(((e.getAttribute('aria-label') || e.textContent || e.tagName).replace(/\s+/g, ' ').trim().slice(0, 30)));
  }
  return [...new Set(bad)];
}
"""

# Words keep the system margin from the sides of the screen (Julian, 15 December: "a dead zone at the side of the screen";
# Apple's layout margin on iPhone is 16 points). Words nearer than 12 points to either side fail, unless they sit in a strip
# that scrolls sideways.
EDGE = r"""
() => {
  const W = innerWidth, out = [];
  const seen = (e) => { for (let a = e; a && a.nodeType === 1; a = a.parentElement) { const s = getComputedStyle(a); if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity < 0.1) return false; } return true; };
  for (const e of document.querySelectorAll('body *')) {
    if (![...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) || e.closest('svg')) continue;
    if (!seen(e)) continue;
    const g = document.createRange(); g.selectNodeContents(e); const r = g.getBoundingClientRect();
    if (r.width < 2 || r.bottom <= 0 || r.top >= innerHeight) continue;
    let side = false; for (let a = e.parentElement; a && a !== document.body; a = a.parentElement) { const s = getComputedStyle(a); if (/auto|scroll/.test(s.overflowX) && a.scrollWidth > a.clientWidth + 4) { side = true; break; } }
    if (side) continue;
    const my = (r.top + r.bottom) / 2; if (my < 0 || my > innerHeight) continue;
    // only words really on show there: not a screen slid away under the one on top, not text cut off with dots
    const at = (x) => { const h = document.elementFromPoint(Math.max(1, Math.min(W - 1, x)), my); return !!h && (h === e || e.contains(h)); };
    if (r.left < 12 && at(Math.max(r.left, 0) + 3)) out.push(e.textContent.trim().slice(0, 24) + ' at ' + Math.round(r.left) + '..' + Math.round(r.right));
    else if (r.right > W - 12 && at(Math.min(r.right, W) - 3)) out.push(e.textContent.trim().slice(0, 24) + ' at ' + Math.round(r.left) + '..' + Math.round(r.right));
  }
  return [...new Set(out)].slice(0, 6);
}
"""

# A button or field that runs past the side of the screen (16 December: a long topic name pushed the revision app's
# start button half off its card). Not counted in a strip that scrolls sideways, or when something else covers that spot.
OFF = r"""
() => {
  const W = innerWidth, out = [];
  for (const e of document.querySelectorAll('button, [role=button], input, select, textarea')) {
    const r = e.getBoundingClientRect();
    if (r.width < 8 || r.height < 8 || r.bottom <= 0 || r.top >= innerHeight) continue;
    if (r.right <= W + 1 && r.left >= -1) continue;
    let side = false; for (let a = e.parentElement; a && a !== document.body; a = a.parentElement) { const s = getComputedStyle(a); if (/auto|scroll/.test(s.overflowX) && a.scrollWidth > a.clientWidth + 4) { side = true; break; } }
    if (side) continue;
    const my = Math.max(1, Math.min(innerHeight - 1, (r.top + r.bottom) / 2)), x = r.right > W + 1 ? W - 2 : 2;
    if (x < r.left || x > r.right) continue;
    const h = document.elementFromPoint(x, my);
    if (!h || !(h === e || e.contains(h))) continue;
    out.push((e.getAttribute('aria-label') || e.textContent || e.tagName).replace(/\s+/g, ' ').trim().slice(0, 24) + ' at ' + Math.round(r.left) + '..' + Math.round(r.right));
  }
  return [...new Set(out)].slice(0, 6);
}
"""

class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass


def main():
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=OUT))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    base = f'http://127.0.0.1:{srv.server_address[1]}'
    total, report = 0, []
    allow = json.load(open(os.path.join(HERE, 'apps-allow.json'))) if os.path.exists(os.path.join(HERE, 'apps-allow.json')) else {}
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        passed = json.load(open(PASS)) if os.path.exists(PASS) else {}
        me = CHECK
        for app in APPS:
            t = time.time()
            sha = hashlib.sha1(open(os.path.join(OUT, app + '-demo.html'), 'rb').read()).hexdigest()[:12] + me
            if not FORCE and not QUICK and passed.get(app) == sha:
                print(f'{app}: unchanged since it passed', flush=True); continue
            faults, errors, taps = [], [], 0
            ctx = browser.new_context(viewport={'width': W, 'height': H}, device_scale_factor=1, has_touch=True, permissions=['clipboard-read', 'clipboard-write'])
            ctx.add_init_script(HOST)
            page = ctx.new_page()
            page.on('pageerror', lambda e: errors.append(str(e)[:160]))
            page.on('dialog', lambda d: d.dismiss())
            page.clock.install(time=T0)

            def fresh(steps=()):
                page.evaluate('() => { try { localStorage.clear(); } catch (e) {} }') if page.url.startswith('http') else None
                page.goto(f'{base}/{app}-demo.html'); page.clock.run_for(1500); page.wait_for_timeout(300)
                for s in steps:
                    loc = page.locator(s).first
                    if not loc.count(): return False
                    try: loc.click(timeout=1500, force=True)
                    except Exception: return False
                    page.clock.run_for(700); page.wait_for_timeout(380)
                return True

            def settle(): page.clock.run_for(700); page.wait_for_timeout(380)
            def spill(where):
                for w in page.evaluate(SPILL):
                    key = f'{where}: words run out of their box: {w}'
                    if not any(a in key for a in allow.get(app, [])) and key not in faults: faults.append(key)
                for w in page.evaluate(CORNERS):
                    key = f'{where}: corners do not match: {w}'
                    if not any(a in key for a in allow.get(app, [])) and key not in faults: faults.append(key)
                for w in page.evaluate(CENTRE):
                    key = f'{where}: icon not centred: {w}'
                    if not any(a in key for a in allow.get(app, [])) and key not in faults: faults.append(key)
                for w in page.evaluate(TINY):
                    key = f'{where}: {w}'
                    if not any(a in key for a in allow.get(app, [])) and key not in faults: faults.append(key)
                for w in page.evaluate(EMPTY):
                    key = f'{where}: {w}'
                    if not any(a in key for a in allow.get(app, [])) and key not in faults: faults.append(key)
                for w in page.evaluate(EDGE):
                    key = f'{where}: words too near the side of the screen: {w}'
                    if not any(a in key for a in allow.get(app, [])) and key not in faults: faults.append(key)
                for w in page.evaluate(OFF):
                    key = f'{where}: a control runs off the side of the screen: {w}'
                    if not any(a in key for a in allow.get(app, [])) and key not in faults: faults.append(key)

            def hosted(where):
                page.evaluate("([c, t]) => { const R = document.documentElement; R.style.setProperty('--host-top', t + 'px'); R.style.setProperty('--host-cap', c + 'px'); R.classList.add('in-host'); dispatchEvent(new Event('host-inset')); }", [186, 50])
                settle()
                for w in page.evaluate(HOSTED, [186, 50]):
                    key = f'{where} (inside Everything): under the home bar: {w}'
                    if not any(a in key for a in allow.get(app, [])) and key not in faults: faults.append(key)
                for w in page.evaluate(EMPTY):
                    key = f'{where} (inside Everything): {w}'
                    if not any(a in key for a in allow.get(app, [])) and key not in faults: faults.append(key)

            fresh(); spill('first screen')
            first = page.evaluate(FIND)
            layers = [((), first)]
            visited, kinds = set(), set()
            for path, controls in layers:
                for c in controls:
                    if c['path'] in visited and path: continue
                    if not fresh(path): continue
                    before = page.evaluate(SIG)
                    loc = page.locator(c['path']).first
                    if not loc.count(): continue
                    # a person scrolls a control out from under a floating tab bar before tapping it (17 December: the
                    # quit app's calendar row half under the bar was "tapped" through the bar)
                    try: loc.evaluate(REACH)
                    except Exception: pass
                    try: loc.click(timeout=1500, force=True)
                    except Exception: continue
                    taps += 1; settle()
                    after = page.evaluate(SIG)
                    where = ' > '.join([*(p.split(' > ')[-1] for p in path), c['label'] or c['path']])
                    if after == before:
                        key = f'{where}: tapping it does nothing'
                        if not any(a in key for a in allow.get(app, [])): faults.append(key)
                        continue
                    if not path and not QUICK:
                        spill(c['label'] or c['path'])
                        new = [x for x in page.evaluate(FIND) if x['path'] not in {f['path'] for f in first}]
                        visited.add(c['path'])
                        # a screen like one already explored (another book's page, another day) is not explored again
                        kind = '|'.join(sorted(set(''.join(ch for ch in x['label'] if not ch.isdigit()) for x in new)))
                        if new and kind not in kinds: kinds.add(kind); layers.append(((c['path'],), new[:25]))
                    if taps >= 110: break
                if taps >= 110: break
            ctx.close()
            errs = sorted(set(errors))
            faults += [f'error on the page: {e}' for e in errs[:5]]
            total += len(faults)
            if not faults and not QUICK: passed[app] = sha
            elif app in passed: del passed[app]
            # Read the file again before writing, so two walks over different apps can run side by side without
            # either losing the other's passes.
            try: cur = json.load(open(PASS))
            except Exception: cur = {}
            if app in passed: cur[app] = passed[app]
            else: cur.pop(app, None)
            json.dump(cur, open(PASS, 'w'), indent=1, sort_keys=True)
            report.append(f'{app}: {taps} taps, {len(faults)} faults, {time.time() - t:.0f}s' + ''.join('\n  - ' + f for f in faults[:40]))
            print(report[-1], flush=True)
        browser.close()
    print(f'\nApps: {len(APPS)}, faults: {total}')
    sys.exit(1 if total else 0)


if __name__ == '__main__':
    main()
