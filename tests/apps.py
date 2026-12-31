#!/usr/bin/env python3
"""The check for every hand-made app (kit/models). For each app, with its example content, on a phone of 390 by 784:

  1. Every control on the first screen is tapped, and so is every control on each screen or sheet that a tap opens
     (two taps deep). A tap that changes nothing at all (the page, what is saved, a call to the phone) is a fault:
     a button that does nothing.
  2. On every screen and sheet reached, words that run out of the box they sit in (a cover, a card, a pill, a ring)
     are a fault, unless the words end in an ellipsis on purpose.
  3. On every screen and sheet reached (18 December): like things in a row evenly spaced, nothing hidden behind a bar or
     button at the top or end of the page, no coloured glows, no shadows cut off, no words too faint to read or cramped
     in their pill. Each screen is then measured again on a phone of 375 by 667 and in the other mood (light or dark).
  4. The faults Julian has reported before are listed in tests/faults.md with the check that now catches each.

python3 tests/apps.py [app ...] [--quick] [--all] [--shots=DIR]   (needs kit/out built: bash kit is built by tests/all.sh)
Exits 1 when any app has a fault. --quick taps only the first screen.
"""
import datetime, functools, hashlib, http.server, json, os, re, sys, threading, time
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', 'kit', 'out')
ARGS = [a for a in sys.argv[1:] if not a.startswith('--')]
QUICK = '--quick' in sys.argv
FORCE = '--all' in sys.argv
SHOTS = next((a.split('=', 1)[1] for a in sys.argv if a.startswith('--shots=')), None)  # a picture of every screen measured, for looking over by eye
CHECK = 'c16'  # bump when the check gets stricter, so every app is walked again
PASS = os.path.join(HERE, 'apps-pass.json')  # apps that passed, by a hash of their page and of this check: unchanged ones are not walked again
APPS = ARGS or sorted(f[:-10] for f in os.listdir(OUT) if f.endswith('-demo.html'))
W, H = 390, 784
T0 = datetime.datetime(2026, 12, 15, 12, 40)  # a fixed clock, so every run sees the same days

# A stand-in for the phone: every helper is answered and counted, so a tap that asks the phone for something counts as doing something.
HOST = """
window.__calls = 0;
try { speechSynthesis.speak = () => { __calls++; }; } catch (e) {}  // a word said aloud is something done
window.host = {
  photo: async () => { __calls++; return { id: 'p1', thumb: 'data:image/gif;base64,R0lGODlhAQABAAAAACw=', w: 1, h: 1 }; },
  // three foods with names as long as Claude gives (22 December 2026): one called "Toast" hid that longer ones were cut in half
  food: async () => { __calls++; return { items: [{ name: 'Eggs, fried', grams: 110, kcal: 216, protein: 15, carbs: 1, fat: 17 }, { name: 'Wholemeal toast with butter', grams: 90, kcal: 262, protein: 8, carbs: 33, fat: 11 }, { name: 'Flat white, whole milk', grams: 220, kcal: 110, protein: 6, carbs: 9, fat: 6 }], total: { kcal: 588, protein: 29, carbs: 43, fat: 34 }, totals: { kcal: 588, protein: 29, carbs: 43, fat: 34 }, sure: 'medium', note: 'Butter was counted at one teaspoon a slice.' }; },
  ai: async () => { __calls++; return null; },
  // a photo is a photo, bright, dark or busy (22 December 2026): with none, no test ever saw the meal planner as people have it
  web: async (src, q) => { __calls++; if (src !== 'image') return null; const words = String((q && q.q) || ''), n = [...words].reduce((a, c) => a + c.charCodeAt(0), 0), c = document.createElement('canvas'); c.width = 400; c.height = 300; const x = c.getContext('2d'); x.fillStyle = ['#f3eee4', '#261b16', '#966e46'][n % 3]; x.fillRect(0, 0, 400, 300); x.fillStyle = ['#fffffd', '#463a34', '#e8e2d6'][n % 3]; x.beginPath(); x.arc(200, 160, 120, 0, 7); x.fill(); ['#c44826', '#de9634', '#5e8030'].forEach((k, i) => { x.fillStyle = k; x.beginPath(); x.arc(150 + i * 50, 150 + (i % 2) * 30, 34, 0, 7); x.fill(); });
    return { found: true, title: words, image: c.toDataURL('image/jpeg', 0.7), w: 400, h: 300, credit: 'A. Cook, CC BY-SA 4.0, Wikimedia Commons', page: '', source: 'Wikimedia Commons' }; },
  importRows: async () => { __calls++; return null; },
  adult: async () => { __calls++; return true; },
};
"""

# Scrolls a control to the middle of its scroll area when something else is on top at its centre, as a person would.
REACH = r"""
(el) => { const r = el.getBoundingClientRect(), x = Math.min(innerWidth - 1, Math.max(0, r.left + r.width / 2)), y = r.top + r.height / 2;
  const t = y >= 0 && y < innerHeight ? document.elementFromPoint(x, y) : null;
  // a control cut by the bottom or top of the screen is scrolled into view first, as a person would (21 Dec: the water
  // challenge card half below the screen was tapped in the gap under the floating tab bar)
  if (!t || !(t === el || el.contains(t)) || r.bottom > innerHeight + 1 || r.top < -1) el.scrollIntoView({ block: 'center', inline: 'nearest' }); }
"""

# What a control is: buttons and links, and anything drawn with a pointer that is the outermost such thing. Only what is on top at its centre.
FIND = r"""
() => {
  const out = [], seen = new Set(), like = new Map();
  // Down the page too, as a thumb goes (24 December 2026: a dead row under the first screenful was never tapped). Of many alike there, the first four.
  const scrolled = []; const put = () => { while (scrolled.length) { const [e, x, y] = scrolled.pop(); e.scrollLeft = x; e.scrollTop = y; } };
  const bring = (el) => { for (let a = el.parentElement; a; a = a.parentElement) scrolled.push([a, a.scrollLeft, a.scrollTop]); el.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' }); };
  const vis = (el) => { const r = el.getBoundingClientRect(); if (r.width < 6 || r.height < 6) return null;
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
    let r = vis(el); if (!r) continue;
    const far = r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth;
    if (far) { const k = el.className + '|' + (el.parentElement && el.parentElement.className), n = like.get(k) || 0; if (n >= 4) continue; bring(el); r = el.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth) { put(); continue; } like.set(k, n + 1); }
    const x = Math.min(innerWidth - 2, Math.max(1, r.left + r.width / 2)), y = Math.min(innerHeight - 2, Math.max(1, r.top + r.height / 2));
    const top = document.elementFromPoint(x, y); put(); if (!top || !(top === el || el.contains(top))) continue;
    const p = path(el); if (seen.has(p)) continue; seen.add(p);
    const label = (el.getAttribute('aria-label') || el.innerText || el.getAttribute('title') || tag).replace(/\s+/g, ' ').trim().slice(0, 40);
    out.push({ path: p, label, x, y });
  }
  return out;
}
"""

# (Only a box that takes typing counts as focus. Chrome gives focus to any button that is tapped, so until 24 December 2026 a dead one always passed.)
SIG = r"""
() => {
  const keep = {}; try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); keep[k] = localStorage.getItem(k); } } catch (e) {}
  return document.body.innerHTML.length + ':' + document.body.innerHTML + '|' + JSON.stringify(keep) + '|' + window.__calls + '|' + (/^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement || {}).tagName || '') ? document.activeElement.tagName : '') + '|' + location.hash + '|' + [document.scrollingElement, ...document.querySelectorAll('.ui-scroll, .ui-sheet-body')].map((e) => e ? Math.round(e.scrollTop) : 0).join();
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
    if (box.getBoundingClientRect().height < 2) continue; // folded away, the last of its words still fading ("From yesterday" in the brief, 30 December 2026)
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
    // the page itself coming up over a coloured top, edge to edge: round above, and there is nothing under it (23 December 2026)
    if (r.width >= innerWidth - 1 && rad[0] === rad[1] && rad[0] >= 20 && !rad[2] && !rad[3]) continue;
    // and a coloured top that comes down over the page from above, the same the other way up
    if (r.width >= innerWidth - 1 && rad[2] === rad[3] && rad[2] >= 20 && !rad[0] && !rad[1]) {
      // it starts at the top of the phone, or goes on from the bar above it, of the same colour
      let up = r.top <= 1 ? el : document.elementFromPoint(innerWidth / 2, r.top - 4);
      while (up && up !== el && /rgba\(0, 0, 0, 0\)|transparent/.test(getComputedStyle(up).backgroundColor)) up = up.parentElement;
      if (up && getComputedStyle(up).backgroundColor === cs.backgroundColor) continue;
    }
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
  // A picture or a ring counts wherever it is seen, though a finger on it lands on what lies over it (a photo behind a
  // title) or goes through its middle (a ring). One nearly as tall as the screen is the page's own background.
  const pics = [...document.querySelectorAll('img,svg,canvas')].map((el) => [el, el.getBoundingClientRect()]).filter(([el, r]) => r.width > 90 && r.height > 60 && r.height < H * 0.7 && getComputedStyle(el).visibility !== 'hidden' && el.checkVisibility({ opacityProperty: true }));
  const content = (x, y) => {
    const e = document.elementFromPoint(x, y); if (!e) return false;
    if (!e.closest('.ui-fab, .ui-tabadd, .ui-toast') && pics.some(([el, r]) => { const s = el.closest('.ui-screen'); return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom && (!s || s.contains(e)); })) return true;
    // A round button floating over the page (the main + at the bottom right) is not the page: the page under it can
    // still be empty.
    // Nor is a note passing along the bottom (a toast): the page's own end is judged without it.
    // Nor is the part of the tab bar that stands up out of it (golf's Play).
    { const f = e.closest('.ui-fab, .ui-tabadd, .ui-toast, .ui-tabbar'); if (f) return false; }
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
  // So is a bar that stands on that one (the box to add a task, over the tabs).
  let floor = H; for (let again = 0; again < 2; again++) for (const el of document.querySelectorAll('body *')) { const cs = getComputedStyle(el); if (!/fixed|sticky|absolute/.test(cs.position)) continue; const r = el.getBoundingClientRect(); if (r.width > W * 0.5 && r.height > 0 && r.height < 220 && r.bottom >= (again ? floor : H) - 40 && r.bottom <= (again ? floor : H + 200) + 1 && r.top > H * 0.5 && cs.visibility !== 'hidden' && +cs.opacity > 0.05) floor = Math.min(floor, r.top); }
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

# Colours read the way the browser paints them: a computed colour may be rgb(), or color(srgb ...) and oklab(...) when it
# comes from color-mix(), which a plain rgb() reader takes for no colour at all (it missed the journal's green glow).
COLOR_JS = r"""
  const __cv = document.createElement('canvas'); __cv.width = __cv.height = 1; const __cx = __cv.getContext('2d', { willReadFrequently: true });
  const toColor = (s) => { if (!s) return null; s = String(s).trim(); if (!s || s === 'none') return null;
    const m = s.match(/^rgba?\(([^)]*)\)$/); if (m) { const v = m[1].split(/[\s,\/]+/).filter(Boolean).map(parseFloat); return { r: v[0], g: v[1], b: v[2], a: v.length > 3 ? v[3] : 1 }; }
    if (!(window.CSS && CSS.supports('color', s))) return null;
    __cx.clearRect(0, 0, 1, 1); __cx.fillStyle = '#000'; __cx.fillStyle = s; __cx.fillRect(0, 0, 1, 1); const d = __cx.getImageData(0, 0, 1, 1).data; return { r: d[0], g: d[1], b: d[2], a: d[3] / 255 }; };
  const COLRE = /(?:rgba?|color|oklab|oklch|lab|lch|hsla?|hwb)\([^()]*\)|#[0-9a-f]{3,8}\b|\btransparent\b/i;
  const colorIn = (p) => { const m = String(p).match(COLRE); return m ? toColor(m[0]) : null; };
  // The layer on top: the open sheet, else the screen in the middle of the view (a pushed screen covers the one behind it).
  // the back of a card that is turned away (backface-visibility hidden) cannot be seen, whatever its opacity
  const away = (e) => { for (let a = e; a && a.nodeType === 1; a = a.parentElement) { if (getComputedStyle(a).backfaceVisibility !== 'hidden') continue;
      let m = new DOMMatrix(); for (let b = a; b && b.nodeType === 1; b = b.parentElement) { const t = getComputedStyle(b).transform; if (t && t !== 'none') m = new DOMMatrix(t).multiply(m); if (b.parentElement && getComputedStyle(b.parentElement).transformStyle !== 'preserve-3d') break; }
      if (m.m33 < 0) return true; } return false; };
  const topLayer = () => { const sh = [...document.querySelectorAll('.ui-sheet.is-open')]; if (sh.length) return sh[sh.length - 1]; const m = document.elementFromPoint(innerWidth / 2, innerHeight / 2); return (m && m.closest('.ui-screen, [role=dialog]')) || document.body; };
"""

# Like things in a row are spaced evenly, and their words sit on one line (Julian, 18 December: the journal's five tab
# icons had wider gaps at the ends, because the middle + had a slot of its own size). Items of one kind in one line of a
# row or grid are measured by what they show (icons, pictures, words): their centres, left edges, right edges or the gaps
# between them must be even. One of the four is enough: equal columns, left-aligned columns and chips with equal gaps all pass.
ROW = r"""
() => {
""" + COLOR_JS + r"""
  const out = [], seen = new Set(), W = innerWidth, H = innerHeight;
  const vis = (e) => { const r = e.getBoundingClientRect(); if (r.width < 4 || r.height < 4 || r.bottom <= 0 || r.top >= H || r.right <= 0 || r.left >= W) return null;
    for (let a = e; a && a.nodeType === 1; a = a.parentElement) { const s = getComputedStyle(a); if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity < 0.05) return null; } return r; };
  const boxed = (e) => { const s = getComputedStyle(e), c = toColor(s.backgroundColor); return (c && c.a > 0.05) || s.backgroundImage !== 'none' || parseFloat(s.borderLeftWidth) > 0 || (s.boxShadow && s.boxShadow !== 'none'); };
  const ink = (e) => { let l = 1e9, r = -1e9, lb = -1e9, any = false;
    const add = (q) => { if (!q || q.width < 1 || q.height < 1) return; any = true; l = Math.min(l, q.left); r = Math.max(r, q.right); };
    const pics = e.matches('svg, img, canvas') ? [e] : [...e.querySelectorAll('svg, img, canvas')];
    for (const x of pics) { if (x.parentElement && x.parentElement.closest('svg')) continue; add(vis(x)); }
    const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); let n;
    let wrap = false;
    while ((n = w.nextNode())) { const p = n.parentElement; if (!n.nodeValue.trim() || !p || p.closest('svg') || !vis(p)) continue; const g = document.createRange(); g.selectNodeContents(n); const q = g.getBoundingClientRect(); add(q); lb = Math.max(lb, q.bottom);
      // words that break onto a second line (not a second element under the first, such as a change under a number)
      const tops = [...g.getClientRects()].filter((x) => x.width > 1).map((x) => Math.round(x.top)); if (new Set(tops).size > 1 && /\S\s+\S/.test(n.nodeValue.trim())) wrap = true; }
    if (boxed(e)) { const b = e.getBoundingClientRect(); l = b.left; r = b.right; any = true; }
    return any ? { l, r, cx: (l + r) / 2, lb, wrap } : null; };
  const even = (xs) => { if (xs.length < 2) return true; const mx = Math.max(...xs), mn = Math.min(...xs), m = xs.reduce((a, b) => a + b, 0) / xs.length; return mx - mn <= Math.max(3.5, Math.abs(m) * 0.045); };
  const name = (L) => L.map((k) => (k.c.getAttribute('aria-label') || k.c.textContent || k.c.tagName).replace(/\s+/g, ' ').trim().slice(0, 12)).join(', ').slice(0, 64);
  const layer = topLayer();
  for (const p of [layer, ...layer.querySelectorAll('*')]) {
    if (p.closest('svg')) continue;
    const ps = getComputedStyle(p);
    if (!/flex|grid/.test(ps.display) || !vis(p)) continue;
    // a grid with columns of different widths is a table, laid out on purpose
    if (/grid/.test(ps.display)) { const tr = (ps.gridTemplateColumns.match(/[\d.]+px/g) || []).map(parseFloat); if (tr.length > 1 && Math.max(...tr) > Math.min(...tr) * 1.15) continue; }
    const kids = [...p.children].filter((c) => !/absolute|fixed/.test(getComputedStyle(c).position)).map((c) => ({ c, r: vis(c) })).filter((k) => k.r);
    if (kids.length < 3) continue;
    const groups = {};
    // things of one kind are siblings of one tag (a chosen tab or chip carries a class of its own, so classes are not used)
    // a run of them, in order: something else between them (a divider between two sets of chips) starts a new run
    let run = 0, prev = null; for (const c of p.children) { const k = kids.find((x) => x.c === c); if (!k) { if (c.nodeType === 1 && (c.offsetWidth || c.offsetHeight) && !/absolute|fixed/.test(getComputedStyle(c).position)) prev = null; continue; } if (!prev || prev !== k.c.tagName) run++; prev = k.c.tagName; const sig = k.c.tagName + '#' + run; (groups[sig] = groups[sig] || []).push(k); }
    for (const g of Object.values(groups)) {
      if (g.length < 3) continue;
      const lines = [];
      for (const k of g.sort((a, b) => a.r.top - b.r.top || a.r.left - b.r.left)) { const ln = lines.find((L) => Math.abs(L[0].r.top - k.r.top) < 4 && Math.abs(L[0].r.height - k.r.height) < 4); if (ln) ln.push(k); else lines.push([k]); }
      for (const L of lines) {
        if (L.length < 3) continue;
        L.sort((a, b) => a.r.left - b.r.left);
        // bars drawn to scale (the parts of a run, each as wide as it lasts) are meant to be uneven
        if (L.every((k) => !k.c.textContent.trim() && !k.c.querySelector('svg,img')) && new Set(L.map((k) => getComputedStyle(k.c).flexGrow)).size > 1) continue;
        if (L.some((k, i) => i && k.r.left < L[i - 1].r.right - 1)) continue; // overlapping: a stack or a fan, not a row
        let ins = L.map((k) => ink(k.c)); if (ins.some((x) => !x)) continue;
        // a row that mixes filled and plain things (a filled button, a grey one, a plain one) is laid out by its boxes
        const bx = L.map((k) => boxed(k.c));
        if (bx.some(Boolean) && !bx.every(Boolean)) ins = L.map((k, i) => ({ l: k.r.left, r: k.r.right, cx: (k.r.left + k.r.right) / 2, lb: ins[i].lb, wrap: ins[i].wrap }));
        const d = (f) => ins.slice(1).map((x, i) => f(x) - f(ins[i]));
        const gaps = ins.slice(1).map((x, i) => x.l - ins[i].r);
        const cd = d((x) => x.cx);
        // things sized to their content (a line of details) are spaced by the gaps between their boxes
        const sized = /flex/.test(ps.display) && L.every((k) => (parseFloat(getComputedStyle(k.c).flexGrow) || 0) === 0);
        const boxGaps = L.slice(1).map((k, i) => k.r.left - L[i].r.right);
        if (sized && even(boxGaps)) continue;
        // a row of a list: a picture, words that take the room there is, a figure at the end. The words set the spacing
        const grows = L.map((k) => (parseFloat(getComputedStyle(k.c).flexGrow) || 0) > 0);
        if (/flex/.test(ps.display) && grows.filter(Boolean).length === 1 && !grows[0] && !grows[grows.length - 1]) continue;
        // spacing that is nearly even is meant to be even; a big break is a deliberate cluster (a button set apart at one end)
        if (Math.max(...cd) <= Math.min(...cd) * 1.6 && !(even(cd) || even(d((x) => x.l)) || even(d((x) => x.r)) || even(gaps))) {
          const key = 'uneven spacing: ' + name(L) + ' (centres ' + d((x) => x.cx).map(Math.round).join(', ') + ' apart)';
          if (!seen.has(key)) { seen.add(key); out.push(key); }
        }
        // small things in a row (tabs, chips, figures) keep their words on one line
        const lbs = ins.map((x) => x.lb);
        // tiles of one size, each with its own fill (a grid of drinks), may carry a label on two lines, as Apple's own tiles do
        const tiles = L.every((k) => boxed(k.c)) && Math.max(...L.map((k) => k.r.height)) - Math.min(...L.map((k) => k.r.height)) <= 1;
        if (!tiles && L.every((k) => k.r.height <= 80) && lbs.every((v) => v > -1e8) && Math.max(...lbs) - Math.min(...lbs) > 2 && ins.some((x) => x.wrap)) {
          const key = 'words not on one line: ' + name(L) + ' (' + Math.round(Math.max(...lbs) - Math.min(...lbs)) + 'px apart)';
          if (!seen.has(key)) { seen.add(key); out.push(key); }
        }
      }
    }
  }
  return out.slice(0, 8);
}
"""

# Nothing is hidden behind a bar or a floating button while the page is at rest: at the top of the page nothing sits
# under a bar along the top, and scrolled to the end nothing sits under a bar or button along the bottom (a tab bar,
# the main +, a raised + in a tab bar). Notes passing along the bottom (toasts) are left out.
COVER = r"""
async () => {
""" + COLOR_JS + r"""
  const W = innerWidth, H = innerHeight, out = [], seen = new Set();
  const op = (e) => { if (away(e)) return 0; let o = 1; for (let a = e; a && a.nodeType === 1; a = a.parentElement) { const s = getComputedStyle(a); if (s.display === 'none' || s.visibility === 'hidden') return 0; o *= +s.opacity; } return o; };
  const scroller = (e) => { for (let a = e.parentElement; a && a !== document.body; a = a.parentElement) if (/auto|scroll/.test(getComputedStyle(a).overflowY)) return a; return null; };
  const chrome = (h, e) => { let held = null; for (let a = h; a && a.nodeType === 1 && a !== document.body; a = a.parentElement) { const p = getComputedStyle(a).position;
      if (p === 'fixed' || p === 'sticky') return a;
      // what lies loose inside a screen that covers everything (a session in Intervals) is part of that screen, not a bar of its own
      if (p === 'absolute' && !held) { const sc = scroller(e); if (sc && sc.contains(a)) return null; held = a; } } return held; };
  const layer = topLayer();
  const items = [];
  for (const e of layer.querySelectorAll('*')) {
    if (e.closest('svg') || e.closest('.ui-toast')) continue;
    const tap = e.matches('button, a[href], input, select, textarea, [role=button]');
    const text = [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
    if (!tap && !text) continue;
    if (!tap && e.closest('button, a[href], [role=button]')) continue;
    items.push({ e, tap });
  }
  const check = (when) => {
    for (const { e, tap } of items) {
      if (op(e) < 0.1) continue;
      let r = e.getBoundingClientRect();
      if (!tap) { const g = document.createRange(); g.selectNodeContents(e); r = g.getBoundingClientRect(); }
      if (r.width < 4 || r.height < 4 || r.bottom <= 0 || r.top >= H || r.right <= 0 || r.left >= W) continue;
      const pts = [[r.left + 2, r.top + 2], [r.right - 2, r.top + 2], [r.left + 2, r.bottom - 2], [r.right - 2, r.bottom - 2], [(r.left + r.right) / 2, (r.top + r.bottom) / 2]].filter(([x, y]) => x >= 0 && x < W && y >= 0 && y < H);
      for (const [x, y] of pts) {
        const h = document.elementFromPoint(x, y); if (!h || h === e || e.contains(h) || h.contains(e)) continue;
        if (h.closest('.ui-toast') || h.closest('.ui-backdrop')) continue;
        const f = chrome(h, e); if (!f || f.contains(e) || op(f) < 0.1) continue;
        const fr = f.getBoundingClientRect();
        // at the top only bars along the top count, at the end only bars and buttons along the bottom
        if (when === 'top' ? fr.bottom > H * 0.5 : fr.top < H * 0.5) continue;
        const what = (e.getAttribute('aria-label') || e.textContent || e.tagName).replace(/\s+/g, ' ').trim().slice(0, 28);
        const by = (typeof f.className === 'string' && f.className.split(' ')[0]) || f.tagName.toLowerCase();
        const key = what + ' is under ' + by + (when === 'top' ? ' at the top' : ' at the end of the page');
        if (!seen.has(key)) { seen.add(key); out.push(key); }
        break;
      }
    }
  };
  const mid = document.elementFromPoint(W / 2, H / 2);
  const sc = [document.scrollingElement, ...layer.querySelectorAll('*')].filter((el) => el && el.scrollHeight - el.clientHeight > 4 && (el === document.scrollingElement || (/auto|scroll/.test(getComputedStyle(el).overflowY) && el.offsetParent && (layer !== document.body || (mid && el.contains(mid))))));
  const was = sc.map((el) => el.scrollTop);
  // bars that come and go as the page scrolls (a small title bar) answer the scroll first, then settle
  const settle = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 320))));
  const go = (f) => sc.forEach((el, i) => { el.scrollTop = f(el, i); el.dispatchEvent(new Event('scroll')); });
  go(() => 0); await settle(); check('top');
  go((el) => el.scrollHeight); await settle(); check('end');
  go((el, i) => was[i]); await settle();
  return out.slice(0, 8);
}
"""

# Shared by the checks below: shadows read from the computed style.
SHADOW_JS = COLOR_JS + r"""
  const parts = (s) => { const out = []; let d = 0, cur = ''; for (const ch of s) { if (ch === '(') d++; if (ch === ')') d--; if (ch === ',' && !d) { out.push(cur); cur = ''; } else cur += ch; } if (cur.trim()) out.push(cur); return out; };
  const col = (p) => colorIn(p);
  const nums = (p) => (String(p).replace(COLRE, '').match(/-?[\d.]+px/g) || []).map(parseFloat);
  const op = (e) => { if (away(e)) return 0; let o = 1; for (let a = e; a && a.nodeType === 1; a = a.parentElement) { const s = getComputedStyle(a); if (s.display === 'none' || s.visibility === 'hidden') return 0; o *= +s.opacity; } return o; };
  const label = (e) => (e.getAttribute('aria-label') || (e.textContent || '').trim() || (typeof e.className === 'string' && e.className.split(' ')[0]) || e.tagName.toLowerCase()).replace(/\s+/g, ' ').slice(0, 28);
"""

# No coloured glows (the 16 December video: a glow in the accent colour is one of the first signs an app was made by AI;
# real apps use a grey shadow or none). A shadow or text shadow in a clear colour, blurred 6 points or more, is a fault.
GLOW = r"""
() => {
""" + SHADOW_JS + r"""
  const out = [], seen = new Set();
  const coloured = (c) => c && c.a >= 0.12 && Math.max(c.r, c.g, c.b) - Math.min(c.r, c.g, c.b) > 60;
  for (const e of topLayer().querySelectorAll('*')) {
    if (e.closest('svg')) continue;
    const r = e.getBoundingClientRect(); if (r.width < 4 || r.height < 4 || r.bottom <= 0 || r.top >= innerHeight || r.right <= 0 || r.left >= innerWidth) continue;
    const cs = getComputedStyle(e);
    let what = '';
    if (cs.boxShadow && cs.boxShadow !== 'none') for (const p of parts(cs.boxShadow)) { if (/inset/.test(p)) continue; const n = nums(p); if ((n[2] || 0) >= 6 && coloured(col(p))) what = 'coloured shadow'; }
    if (!what && cs.textShadow && cs.textShadow !== 'none') for (const p of parts(cs.textShadow)) { const n = nums(p); if ((n[2] || 0) >= 4 && coloured(col(p))) what = 'coloured glow on its words'; }
    if (!what && cs.filter && /drop-shadow/.test(cs.filter)) for (const p of parts(cs.filter.replace(/^drop-shadow\(|\)$/g, ''))) { const n = nums(p); if ((n[2] || 0) >= 6 && coloured(col(p))) what = 'coloured drop shadow'; }
    if (!what || op(e) < 0.1) continue;
    const key = label(e) + ': ' + what; if (!seen.has(key)) { seen.add(key); out.push(key); }
  }
  return out.slice(0, 8);
}
"""

# A shadow is never cut off by the box around it (a card's shadow sliced flat by a strip that scrolls sideways is a
# common tell). The nearest box that clips is measured against how far the shadow reaches; the page's own full-width
# scroller is left out, as things scroll past its edges.
CUTSHADOW = r"""
() => {
""" + SHADOW_JS + r"""
  const out = [], seen = new Set(), W = innerWidth, H = innerHeight;
  for (const e of topLayer().querySelectorAll('*')) {
    if (e.closest('svg')) continue;
    const cs = getComputedStyle(e); if (!cs.boxShadow || cs.boxShadow === 'none') continue;
    const r = e.getBoundingClientRect(); if (r.width < 20 || r.height < 12 || r.bottom <= 0 || r.top >= H || r.right <= 0 || r.left >= W) continue;
    if (op(e) < 0.1) continue;
    const reach = { t: 0, b: 0, l: 0, r: 0 };
    for (const p of parts(cs.boxShadow)) { if (/inset/.test(p)) continue; const c = col(p); if (!c || c.a < 0.06) continue; const [ox = 0, oy = 0, blur = 0, spread = 0] = nums(p); if (blur < 3 && spread <= 0) continue; const k = blur * 0.6 + spread;
      reach.t = Math.max(reach.t, k - oy); reach.b = Math.max(reach.b, k + oy); reach.l = Math.max(reach.l, k - ox); reach.r = Math.max(reach.r, k + ox); }
    if (Math.max(reach.t, reach.b, reach.l, reach.r) < 3) continue;
    for (let a = e.parentElement; a && a !== document.body; a = a.parentElement) {
      const s = getComputedStyle(a); const cx = s.overflowX !== 'visible', cy = s.overflowY !== 'visible'; if (!cx && !cy) continue;
      const b = a.getBoundingClientRect();
      if (b.width >= W - 2 && !/auto|scroll/.test(s.overflowX)) break;
      // a side the box can still scroll towards is only the page moving past it; it counts at the end of the scroll
      const mD = a.scrollHeight - a.clientHeight - a.scrollTop > 1, mU = a.scrollTop > 1, mR = a.scrollWidth - a.clientWidth - a.scrollLeft > 1, mL = a.scrollLeft > 1;
      const cut = [];
      // a thing flush with the edge hides that side of its shadow completely; a cut shows only when some of it shows first
      if (cy && !mD && reach.b >= 3 && r.bottom <= b.bottom - 1.5 && r.bottom + reach.b * 0.7 > b.bottom + 0.5) cut.push('bottom');
      if (cy && !mU && reach.t >= 3 && r.top >= b.top + 1.5 && r.top - reach.t * 0.7 < b.top - 0.5) cut.push('top');
      if (cx && !mR && reach.r >= 3 && r.right <= b.right - 1.5 && r.right + reach.r * 0.7 > b.right + 0.5 && r.right < W - 1) cut.push('right');
      if (cx && !mL && reach.l >= 3 && r.left >= b.left + 1.5 && r.left - reach.l * 0.7 < b.left - 0.5 && r.left > 1) cut.push('left');
      if (cut.length) { const key = label(e) + ': its shadow is cut off at the ' + cut.join(' and '); if (!seen.has(key)) { seen.add(key); out.push(key); } }
      break;
    }
  }
  return out.slice(0, 8);
}
"""

# Words are never too faint to read against what is behind them: grey words under 2 to 1 (quieter than Apple's own
# hints), coloured words under 2.6 to 1 (a pale green label looks washed out). Only the sheet on top when one is open.
# Words on a picture or a gradient are not judged here, nor words in something switched off.
FAINT = r"""
() => {
""" + COLOR_JS + r"""
  const out = [], seen = new Set();
  const pc = (s) => toColor(s);
  // a drawing that lets taps through (pointer-events: none) is still behind the words: make it findable while measuring
  const __pe = document.createElement('style'); __pe.textContent = 'svg, svg *, img, canvas, video { pointer-events: auto !important; }'; document.head.appendChild(__pe);
  try {
  const mix = (t, u) => ({ r: t.r * t.a + u.r * (1 - t.a), g: t.g * t.a + u.g * (1 - t.a), b: t.b * t.a + u.b * (1 - t.a), a: 1 });
  const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
  const w = document.createTreeWalker(topLayer(), NodeFilter.SHOW_TEXT); let n;
  while ((n = w.nextNode())) {
    const el = n.parentElement; if (!el || !n.nodeValue.trim() || el.closest('svg, script, style, [aria-hidden=true], :disabled, [aria-disabled=true]')) continue;
    const g = document.createRange(); g.selectNodeContents(n); const r = g.getBoundingClientRect();
    if (r.width < 2 || r.bottom <= 0 || r.top >= innerHeight || r.right <= 0 || r.left >= innerWidth) continue;
    const mx = Math.min(innerWidth - 1, Math.max(0, (Math.max(r.left, 0) + Math.min(r.right, innerWidth)) / 2)), my = Math.min(innerHeight - 1, Math.max(0, (r.top + r.bottom) / 2));
    const hit = document.elementFromPoint(mx, my); if (!hit || !(hit === el || el.contains(hit) || hit.contains(el))) continue;
    // words over a drawing or a picture (a day in a drawn ring) cannot be judged from the colours of the boxes around them
    // and so are words over a gradient painted by something behind them that is not their own box (a breathing orb)
    if (document.elementsFromPoint(mx, my).some((u) => !u.contains(el) && !el.contains(u) && (u.closest('svg') || /^(IMG|CANVAS|VIDEO)$/i.test(u.tagName) || getComputedStyle(u).backgroundImage !== 'none'))) continue;
    let o = 1, gone = false; for (let a = el; a && a.nodeType === 1; a = a.parentElement) { const s = getComputedStyle(a); if (s.display === 'none' || s.visibility === 'hidden') { gone = true; break; } o *= +s.opacity;
      // on its way in or out (a row leaving the list): judged once it stands still
      if (+s.opacity < 1 && a.getAnimations().some((x) => x.playState === 'running' && x.effect.getTiming().iterations !== Infinity)) { gone = true; break; } }
    if (gone || o < 0.1) continue;
    const layers = []; let pic = false;
    for (let a = el; a && a.nodeType === 1; a = a.parentElement) { const s = getComputedStyle(a); if (s.backgroundImage && s.backgroundImage !== 'none') { pic = true; break; } const c = pc(s.backgroundColor); if (c && c.a > 0) { layers.push(c); if (c.a >= 0.95) break; } }
    if (pic) continue;
    let bg = { r: 255, g: 255, b: 255, a: 1 }; for (let i = layers.length - 1; i >= 0; i--) bg = mix(layers[i], bg);
    const fc = pc(getComputedStyle(el).color); if (!fc) continue; fc.a *= o;
    const fg = mix(fc, bg); const L1 = lum(fg), L2 = lum(bg); const ratio = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
    // grey hints may be as quiet as Apple's own secondary words; words in a colour read as washed out sooner
    const tint = Math.max(fc.r, fc.g, fc.b) - Math.min(fc.r, fc.g, fc.b) > 40;
    // symbols on their own (the empty stars of a rating) are light on purpose; only words and numbers are judged
    if (!/[\p{L}\p{N}]/u.test(n.nodeValue)) continue;
    if (ratio < (tint ? 2.6 : 2.0)) { const t = n.nodeValue.trim().slice(0, 24); const key = t + ' (' + ratio.toFixed(1) + ' to 1)'; if (!seen.has(t)) { seen.add(t); out.push(key); } }
  }
  } finally { __pe.remove(); }
  return out.slice(0, 8);
}
"""

# Words keep a little room inside the pill, button or badge they sit in (under 3 points at either side looks cramped).
CRAMP = r"""
() => {
""" + COLOR_JS + r"""
  const out = [], seen = new Set(), W = innerWidth;
  const fill = (s) => { const c = toColor(s.backgroundColor); return (c && c.a > 0.05) || parseFloat(s.borderLeftWidth) > 0 || parseFloat(s.borderRightWidth) > 0; };
  const w = document.createTreeWalker(topLayer(), NodeFilter.SHOW_TEXT); let n;
  while ((n = w.nextNode())) {
    const el = n.parentElement; if (!el || !n.nodeValue.trim() || el.closest('svg, script, style, input, textarea')) continue;
    const g = document.createRange(); g.selectNodeContents(n); const r = g.getBoundingClientRect();
    if (r.width < 4 || r.bottom <= 0 || r.top >= innerHeight || r.right <= 0 || r.left >= W) continue;
    let box = null;
    for (let a = el; a && a !== document.body; a = a.parentElement) { const s = getComputedStyle(a); if (s.display === 'none' || s.visibility === 'hidden') { box = null; break; } if (fill(s)) { const b = a.getBoundingClientRect(); if (b.width < W - 4 && b.height <= 64 && b.width >= 22) box = { a, b, s }; break; } }
    if (!box) continue;
    let o = 1; for (let a = el; a && a.nodeType === 1; a = a.parentElement) o *= +getComputedStyle(a).opacity; if (o < 0.1) continue;
    const { a: bx, b, s } = box;
    // a fill the same colour as what is behind it (a label masking a chart's line) is no pill
    if (!(parseFloat(s.borderLeftWidth) > 0 || parseFloat(s.borderRightWidth) > 0)) {
      const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
      let behind = null; for (let a = bx.parentElement; a && a.nodeType === 1; a = a.parentElement) { const c = toColor(getComputedStyle(a).backgroundColor); if (c && c.a >= 0.95) { behind = c; break; } }
      const own = toColor(s.backgroundColor); if (!behind) behind = { r: 255, g: 255, b: 255, a: 1 };
      if (own && own.a >= 0.95) { const L1 = lum(own), L2 = lum(behind); if ((Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05) < 1.06) continue; }
    }
    // words cut short on purpose (an ellipsis, a line clamp) end where their box tells them to
    let cutShort = false; for (let a = el; a && a !== bx.parentElement; a = a.parentElement) { const st = getComputedStyle(a); if (st.textOverflow === 'ellipsis' || (st.webkitLineClamp && st.webkitLineClamp !== 'none')) { cutShort = true; break; } }
    if (cutShort) continue;
    const inL = r.left - b.left - parseFloat(s.borderLeftWidth), inR = b.right - r.right - parseFloat(s.borderRightWidth);
    if (Math.min(inL, inR) < 3 && Math.min(inL, inR) > -2) { const t = n.nodeValue.trim().slice(0, 24); if (!seen.has(t)) { seen.add(t); out.push(t + ' (' + Math.round(Math.min(inL, inR)) + 'px from its edge)'); } }
  }
  return out.slice(0, 8);
}
"""

# Words never sit on top of other words (18 December: in the books calendar a day's number covered the title drawn on
# each little cover). Lines of words, and words drawn in a picture, that overlap one another on the layer on top, other
# than bars and notes floating over the page.
TEXTON = r"""
() => {
""" + COLOR_JS + r"""
  const out = [], seen = new Set(), W = innerWidth, H = innerHeight, layer = topLayer();
  const shown = (e) => { for (let a = e; a && a.nodeType === 1; a = a.parentElement) { const s = getComputedStyle(a); if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity < 0.1) return false; } return true; };
  const floating = (e) => { for (let a = e; a && a !== layer && a.nodeType === 1; a = a.parentElement) { const p = getComputedStyle(a).position; if (p === 'fixed' || p === 'sticky') return true; if (a.matches('.ui-toast, .ui-backdrop, .ui-tabbar, .ui-nav, [class*="tabbar"]')) return true; } return false; };
  const items = [];
  // a line of words is measured where its letters are: inside any box that clips it, and without the room a line keeps
  // above and below its letters (a big number's line box reaches over the small label above it)
  const clipTo = (el, r) => { let l = r.left, t = r.top, rr = r.right, b = r.bottom; for (let a = el; a && a !== document.body; a = a.parentElement) { const s = getComputedStyle(a); if (s.overflowX !== 'visible' || s.overflowY !== 'visible' || s.textOverflow === 'ellipsis') { const q = a.getBoundingClientRect(); l = Math.max(l, q.left); t = Math.max(t, q.top); rr = Math.min(rr, q.right); b = Math.min(b, q.bottom); } } return rr - l > 2 && b - t > 2 ? { left: l, top: t, right: rr, bottom: b } : null; };
  const glyphs = (q) => { const h = q.bottom - q.top; return { left: q.left, right: q.right, top: q.top + h * 0.22, bottom: q.bottom - h * 0.18 }; };
  const pe = document.createElement('style'); pe.textContent = 'svg, svg * { pointer-events: visiblePainted !important }'; document.head.appendChild(pe);
  const onTop = (el, q) => { const x = Math.min(W - 1, Math.max(0, (q.left + q.right) / 2)), y = Math.min(H - 1, Math.max(0, (q.top + q.bottom) / 2)); const h = document.elementFromPoint(x, y); return !!h && (h === el || el.contains(h) || h.contains(el)); };
  const w = document.createTreeWalker(layer, NodeFilter.SHOW_TEXT); let n;
  while ((n = w.nextNode())) {
    const el = n.parentElement; if (!el || !n.nodeValue.trim() || el.closest('script, style, noscript') || !shown(el) || floating(el)) continue;
    const owner = el.closest('svg text') || el;
    if (el.closest('svg') && !el.closest('text')) continue;
    const rs = el.closest('svg') ? [owner.getBoundingClientRect()] : (() => { const g = document.createRange(); g.selectNodeContents(n); return [...g.getClientRects()]; })();
    for (const r0 of rs) { if (r0.width <= 2 || r0.height <= 4 || r0.bottom <= 0 || r0.top >= H || r0.right <= 0 || r0.left >= W) continue; const c = clipTo(el, r0); if (!c || !onTop(owner, c)) continue; items.push({ el: owner, r: glyphs(c), t: (el.closest('svg') ? owner.textContent : n.nodeValue).trim().slice(0, 20) }); }
  }
  pe.remove();
  for (let i = 0; i < items.length && out.length < 6; i++) for (let j = i + 1; j < items.length && out.length < 6; j++) {
    const A = items[i], B = items[j]; if (A.el === B.el || A.el.contains(B.el) || B.el.contains(A.el)) continue;
    const ox = Math.min(A.r.right, B.r.right) - Math.max(A.r.left, B.r.left), oy = Math.min(A.r.bottom, B.r.bottom) - Math.max(A.r.top, B.r.top);
    if (ox <= 3 || oy <= 3) continue;
    const area = (q) => (q.right - q.left) * (q.bottom - q.top);
    if (ox * oy < Math.min(area(A.r), area(B.r)) * 0.2) continue;
    const key = '"' + A.t + '" and "' + B.t + '"'; if (!seen.has(key)) { seen.add(key); out.push(key); }
  }
  return out;
}
"""

# Edges that almost line up (a section title 4 points in from the cards under it): the left edges of cards and of words
# on the page itself (not inside a card), in the main column of the layer on top, are either the same or clearly apart.
# Two edges 1.5 to 6 points apart are a slip; the same on the right.
ALIGN = r"""
() => {
""" + COLOR_JS + r"""
  const W = innerWidth, H = innerHeight, layer = topLayer(), L = [], R = [];
  const shown = (e) => { for (let a = e; a && a.nodeType === 1; a = a.parentElement) { const s = getComputedStyle(a); if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity < 0.1) return false; } return true; };
  const boxed = (e) => { const s = getComputedStyle(e), c = toColor(s.backgroundColor); return (c && c.a > 0.05) || s.backgroundImage !== 'none' || parseFloat(s.borderLeftWidth) > 0 || (s.boxShadow && s.boxShadow !== 'none'); };
  const out = (e) => { for (let a = e; a && a !== layer && a.nodeType === 1; a = a.parentElement) { const s = getComputedStyle(a); if (/fixed|sticky|absolute/.test(s.position)) return true; if (/auto|scroll/.test(s.overflowX) && a.scrollWidth > a.clientWidth + 2) return true; if (a.closest('svg')) return true; } return false; };
  const name = (e) => (e.getAttribute('aria-label') || e.textContent || e.className || e.tagName).toString().replace(/\s+/g, ' ').trim().slice(0, 18);
  for (const e of layer.querySelectorAll('*')) {
    if (e.closest('svg, .ui-toast, .ui-tabbar, .ui-nav') || !shown(e) || out(e)) continue;
    const r = e.getBoundingClientRect(); if (r.bottom <= 0 || r.top >= H || r.width < 60 || r.height < 20) continue;
    if (boxed(e) && r.width < W - 2) {
      // a card inside another card is inset on purpose
      let inner = false; for (let a = e.parentElement; a && a !== layer; a = a.parentElement) { const q = a.getBoundingClientRect(); if (boxed(a) && q.width < W - 2) { inner = true; break; } }
      // things in a row that wraps (chips) end where their words end, so their right edges are ragged on purpose
      const ragged = e.parentElement && (getComputedStyle(e.parentElement).flexWrap === 'wrap' || /inline/.test(getComputedStyle(e).display));
      // things in a row that is centred (quick amounts under a big number) are not meant to line up with the page's edges
      const ps = e.parentElement && getComputedStyle(e.parentElement), centred = ps && (/center/.test(ps.justifyContent) || (/inline/.test(getComputedStyle(e).display) && /center/.test(ps.textAlign)));
      if (!inner && !centred) { if (r.left > 2 && r.left < 64) L.push([r.left, 'box ' + name(e)]); if (!ragged && r.right < W - 2 && r.right > W - 64) R.push([r.right, 'box ' + name(e)]); }
    }
  }
  // words on the page itself: the first line of each run of words that is not inside a card, set from the start
  const w = document.createTreeWalker(layer, NodeFilter.SHOW_TEXT); let n;
  while ((n = w.nextNode())) {
    const el = n.parentElement; if (!el || !n.nodeValue.trim() || el.closest('svg, script, style, button, a, input, label, .ui-toast, .ui-tabbar, .ui-nav') || !shown(el) || out(el)) continue;
    let inCard = false; for (let a = el; a && a !== layer; a = a.parentElement) { const q = a.getBoundingClientRect(); if (boxed(a) && q.width < W - 2) { inCard = true; break; } } if (inCard) continue;
    if (!/start|left/.test(getComputedStyle(el).textAlign)) continue;
    // words centred in a column (a chart's labels under its bars) are not meant to line up with the page's edges
    { function ctr(e){for(var a=e,k=0;a&&k<3;a=a.parentElement,k++){var p=a.parentElement;if(!p)break;var s=getComputedStyle(p);if((/flex/.test(s.display)&&/column/.test(s.flexDirection)&&/center/.test(s.alignItems))||/center/.test(s.justifyItems))return true}return false} if (ctr(el)) continue; }
    const g = document.createRange(); g.selectNodeContents(n); const q = g.getClientRects()[0]; if (!q || q.width < 8 || q.bottom <= 0 || q.top >= H) continue;
    // only words that begin a line at the page's edge, not words after an icon or another word
    const before = n.previousSibling || el.previousSibling; if (el.getBoundingClientRect().left < q.left - 1) continue;
    // a figure of 80 points or more is pulled left by its own white edge, so that its ink lines up, as type is set by hand
    if (parseFloat(getComputedStyle(el).fontSize) >= 80) continue;
    if (q.left > 2 && q.left < 64) L.push([q.left, 'words ' + n.nodeValue.trim().slice(0, 18)]);
  }
  const res = [];
  const look = (A, side) => { const v = [...new Set(A.map((x) => Math.round(x[0] * 2) / 2))].sort((a, b) => a - b);
    for (let i = 0; i < v.length && res.length < 3; i++) for (let j = i + 1; j < v.length && res.length < 3; j++) { const d = v[j] - v[i]; if (d >= 1.5 && d <= 6) { const a = A.find((x) => Math.round(x[0] * 2) / 2 === v[i]), b = A.find((x) => Math.round(x[0] * 2) / 2 === v[j]); res.push(side + ' edges ' + d + ' points apart: ' + a[1] + ' at ' + v[i] + ', ' + b[1] + ' at ' + v[j]); } } };
  look(L, 'left'); look(R, 'right');
  return res;
}
"""

# A screen opened from another always says what it is (18 December: the pregnancy app's question list and name list
# opened on a Back button and a list, with their names hidden in a bar that only shows them once scrolled): at rest,
# the bar shows its title, or the page has big words near its top.
NOTITLE = r"""
() => {
""" + COLOR_JS + r"""
  const layer = topLayer(); if (!layer.matches || !layer.matches('.ui-screen')) return [];
  const vis = (e) => { const r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2 || r.bottom <= 0 || r.top >= innerHeight) return false; for (let a = e; a && a.nodeType === 1; a = a.parentElement) { const s = getComputedStyle(a); if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity < 0.5) return false; } return true; };
  const back = [...layer.querySelectorAll('.ui-navbtn.back, [data-back]')].find(vis); if (!back) return [];
  const nt = layer.querySelector('.ui-nav-title'); if (nt && nt.textContent.trim() && vis(nt)) return [];
  const sc = layer.querySelector('.ui-scroll'); if (sc && sc.scrollTop > 2) return [];
  // big words within 240 points of the top of the page under its bar say what it is (the kit's titleFit uses the same line)
  const top = sc ? sc.getBoundingClientRect().top : 0, w = document.createTreeWalker(layer, NodeFilter.SHOW_TEXT); let n;
  while ((n = w.nextNode())) { const el = n.parentElement; if (!el || !n.nodeValue.trim() || el.closest('button, .ui-nav-l, .ui-nav-r, svg')) continue; const r = el.getBoundingClientRect(); if (r.top - top < 240 && parseFloat(getComputedStyle(el).fontSize) >= 20 && /[a-z]{3}/i.test(n.nodeValue) && vis(el)) return []; }
  return ['a screen opened from another has no title at rest (' + (layer.id || 'screen') + ')'];
}
"""

# One id names one thing, also for what the script writes (18 December: the running app's shoe sheet had a Save button
# called sh-save, so the run sheet, also sh-save, never opened). npm run check looks at the markup; this at each screen.
TWICE = r"""
// The small title over a screen waits out of sight until the big one has gone under the bar. Seen while it waits, one name stands
// on the screen twice (the settings of skincare and habits, until 22 December 2026).
() => [...document.querySelectorAll('.ui-nav:not(.is-scrolled):not(.show-title) .ui-nav-title')].filter((t) => {
  const r = t.getBoundingClientRect(); if (!t.textContent.trim() || !r.width || r.bottom < 0 || r.top > innerHeight || getComputedStyle(t).visibility === 'hidden') return false;
  let o = 1; for (let b = t; b; b = b.parentElement) o *= parseFloat(getComputedStyle(b).opacity);
  return o > 0.05;
}).map((t) => `"${t.textContent.trim().slice(0, 24)}" stands on the screen twice, small above and large below`)
"""
DUPID = r"""
() => { const seen = {}, out = []; for (const e of document.querySelectorAll('[id]')) { if (e.closest('svg')) continue; const k = e.id; if (seen[k]) { if (out.indexOf(k) < 0) out.push(k); } else seen[k] = 1; } return out.slice(0, 4).map((k) => 'two things share the id ' + k); }
"""

# An icon can be seen against what is behind it (19 December: a pinned countdown's star was white on its own white chip, and
# the words check never looks at icons). A button that holds only an icon is measured: the icon's colour against the
# colours behind it, at least 1.6 to 1; an icon on a picture or a drawing is left to the eye.
ICON = r"""
() => {
""" + COLOR_JS + r"""
  const out = [];
  const mix = (t, u) => ({ r: t.r * t.a + u.r * (1 - t.a), g: t.g * t.a + u.g * (1 - t.a), b: t.b * t.a + u.b * (1 - t.a), a: 1 });
  const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
  const __pe = document.createElement('style'); __pe.textContent = 'svg, svg *, img, canvas, video { pointer-events: auto !important; }'; document.head.appendChild(__pe);
  try {
  for (const b of topLayer().querySelectorAll('button, [role=button], a[href]')) {
    if (out.length >= 4 || b.disabled || b.closest('[aria-hidden=true], .ui-toast')) continue;
    if (/[\p{L}\p{N}]/u.test(b.textContent || '')) continue;
    const svg = b.querySelector('svg'); if (!svg || away(svg)) continue;
    const r = svg.getBoundingClientRect(); if (r.width < 8 || r.height < 8 || r.bottom <= 0 || r.top >= innerHeight || r.right <= 0 || r.left >= innerWidth) continue;
    let o = 1, gone = false; for (let a = svg; a && a.nodeType === 1; a = a.parentElement) { const st = getComputedStyle(a); if (st.display === 'none' || st.visibility === 'hidden') { gone = true; break; } o *= +st.opacity; }
    if (gone || o < 0.1) continue;
    if (svg.querySelector('image')) continue; // a picture (UI.obj3): it has no paint to measure, and the page's black was read for it
    const shp = svg.querySelector('path, circle, rect, line, polyline, polygon, ellipse, use') || svg, cs = getComputedStyle(shp);
    { const sh = svg.querySelectorAll('path, circle, rect, polygon, ellipse'), fills = new Set(); sh.forEach((q) => fills.add(getComputedStyle(q).fill)); if (sh.length > 6 && fills.size >= 3) continue; } // a drawing (an animal's face), not an icon
    let ic = cs.stroke && cs.stroke !== 'none' ? toColor(cs.stroke) : null; if (!ic || !ic.a) ic = cs.fill && cs.fill !== 'none' ? toColor(cs.fill) : null; if (!ic || !ic.a) continue;
    const mx = Math.min(innerWidth - 1, Math.max(0, r.left + r.width / 2)), my = Math.min(innerHeight - 1, Math.max(0, r.top + r.height / 2));
    if (document.elementsFromPoint(mx, my).some((u) => !u.contains(b) && !b.contains(u) && (u.closest('svg') || /^(IMG|CANVAS|VIDEO)$/i.test(u.tagName) || getComputedStyle(u).backgroundImage !== 'none'))) continue;
    const layers = []; let pic = false;
    for (let a = svg.parentElement; a && a.nodeType === 1; a = a.parentElement) { const st = getComputedStyle(a); if (st.backgroundImage && st.backgroundImage !== 'none') { pic = true; break; } let pf = null; for (const q of ['::before', '::after']) { const ps = getComputedStyle(a, q); if (!ps || ps.content === 'none' || ps.content === 'normal' || ps.display === 'none') continue; const pc = toColor(ps.backgroundColor); if (pc && pc.a >= 0.5 && parseFloat(ps.width) >= r.width * 0.8 && parseFloat(ps.height) >= r.height * 0.8) { pf = pc; break; } } if (pf) { layers.push(pf); if (pf.a >= 0.95) break; } /* a disc drawn by ::before behind the icon is its background (21 Dec) */ const c = toColor(st.backgroundColor); if (c && c.a > 0) { layers.push(c); if (c.a >= 0.95) break; } }
    if (pic) continue;
    let bg = { r: 255, g: 255, b: 255, a: 1 }; for (let i = layers.length - 1; i >= 0; i--) bg = mix(layers[i], bg);
    ic.a *= o; const fg = mix(ic, bg), L1 = lum(fg), L2 = lum(bg), ratio = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
    if (ratio < 1.6) out.push((b.getAttribute('aria-label') || b.id || b.className || 'a button').toString().slice(0, 24) + ': its icon can hardly be seen (' + ratio.toFixed(1) + ' to 1)');
  }
  } finally { __pe.remove(); }
  return out;
}
"""

# Typing never makes words jump between lines (19 December: the page's pretty wrapping was inherited by every text box, so
# a full line re-balanced as each word was typed).
TEXTWRAP = r"""
() => { const t = [...document.querySelectorAll('textarea, [contenteditable]')].find((e) => /pretty|balance/.test(getComputedStyle(e).textWrapStyle || '')); return t ? ['a text box re-wraps its words as they are typed (' + (t.id || t.className || 'textarea').toString().slice(0, 24) + ')'] : []; }
"""

# Nothing to read is smaller than 10 points (19 December: the golf scorecard's score labels were 9.5), words in a drawing
# apart; the AI apps' look check holds the same floor.
SMALL = r"""
() => {
""" + COLOR_JS + r"""
  const out = []; const w = document.createTreeWalker(topLayer(), NodeFilter.SHOW_TEXT); let n;
  while ((n = w.nextNode()) && out.length < 4) { const el = n.parentElement; if (!el || !/[\p{L}\p{N}]/u.test(n.nodeValue) || el.closest('svg, script, style')) continue;
    const fs = parseFloat(getComputedStyle(el).fontSize); if (!(fs < 9.95)) continue;
    const r = el.getBoundingClientRect(); if (r.width < 1 || r.height < 1 || r.bottom <= 0 || r.top >= innerHeight) continue;
    let gone = false; for (let a = el; a && a.nodeType === 1; a = a.parentElement) { const cs = getComputedStyle(a); if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity < 0.05) { gone = true; break; } } if (gone) continue;
    const t = n.nodeValue.trim().slice(0, 20) + ' (' + fs + ' points)'; if (out.indexOf(t) < 0) out.push(t); }
  return out.map((t) => 'words smaller than 10 points: ' + t);
}
"""

# The page never rewrites itself while nobody touches it (19 December: a class written again, even unchanged, woke the kit's
# own watcher, so every page with settings redrew itself every 60 ms, for ever). Counts class names written as they were.
LOOP_ON = r"""
() => { window.__loopN = 0; window.__loopMo = new MutationObserver((rs) => { for (const r of rs) if (r.oldValue === r.target.getAttribute('class')) window.__loopN++; });
  window.__loopMo.observe(document.documentElement, { subtree: true, attributes: true, attributeOldValue: true, attributeFilter: ['class'] }); }
"""
LOOP_OFF = r"""
() => { let n = window.__loopN || 0; try { for (const r of window.__loopMo.takeRecords()) if (r.oldValue === r.target.getAttribute('class')) n++; window.__loopMo.disconnect(); } catch (e) {} return n; }
"""

# Further down the page: the main page that scrolls on the layer on top, and how many more screenfuls it has (at most 5).
SCROLLS = r"""
() => { const sh = [...document.querySelectorAll('.ui-sheet.is-open')]; const m = document.elementFromPoint(innerWidth / 2, innerHeight / 2);
  const L = sh.length ? sh[sh.length - 1] : ((m && m.closest('.ui-screen, [role=dialog]')) || document.body);
  let best = null; for (const e of [L, ...L.querySelectorAll('*')]) { if (e.scrollHeight - e.clientHeight < 40 || e.clientHeight < innerHeight * 0.35) continue; if (!/auto|scroll/.test(getComputedStyle(e).overflowY)) continue; if (!best || e.clientHeight > best.clientHeight) best = e; }
  window.__scr = best; if (!best) return 0; return Math.min(5, Math.ceil((best.scrollHeight - best.clientHeight - best.scrollTop) / (best.clientHeight * 0.8))); }
"""
STEP = r"""
(i) => { const sc = window.__scr; if (!sc) return; if (!sc.__t0) sc.__t0 = sc.scrollTop + 0.001; sc.style.scrollBehavior = 'auto'; sc.scrollTop = i < 0 ? sc.__t0 - 0.001 : Math.min(sc.scrollHeight, sc.__t0 - 0.001 + i * sc.clientHeight * 0.8); sc.dispatchEvent(new Event('scroll')); if (i < 0) { delete sc.__t0; sc.style.scrollBehavior = ''; }
  // a bar's title fades in as the page scrolls: measure it faded in, not half way
  for (const a of document.getAnimations()) { try { const t = a.effect && a.effect.getComputedTiming(); if (t && isFinite(t.endTime)) a.finish(); } catch (e) {} } }
"""

# Which screen or sheet is on show, so a screen reached in many ways is measured once.
WHERE = r"""
() => { const sh = [...document.querySelectorAll('.ui-sheet.is-open')].pop(); if (sh) return 'sheet:' + (sh.id || sh.className);
  const h = document.elementFromPoint(innerWidth / 2, innerHeight / 2); const s = h && h.closest('.ui-screen'); return 'screen:' + (s ? s.id || s.className : '?'); }
"""

class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass

    # ?mood=flip serves the page in the other mood (a light app dark, a dark one light), as a picked look can make it.
    def do_GET(self):
        if 'mood=flip' not in self.path: return super().do_GET()
        try: body = open(os.path.join(OUT, self.path.split('?')[0].lstrip('/')), encoding='utf-8').read()
        except Exception: return super().do_GET()
        m = re.search(r'<html[^>]*>', body)
        if m:
            tag = m.group(0)
            new = tag.replace('data-mood="dark"', 'data-mood="light"') if 'data-mood="dark"' in tag else re.sub(r'data-mood="[^"]*"', 'data-mood="dark"', tag) if 'data-mood="' in tag else tag[:-1] + ' data-mood="dark">'
            body = body.replace(tag, new, 1)
        data = body.encode('utf-8')
        self.send_response(200); self.send_header('Content-Type', 'text/html; charset=utf-8'); self.send_header('Content-Length', str(len(data))); self.end_headers(); self.wfile.write(data)


# Every check made on a screen, and the words a fault starts with.
# No line drawn through a raised button (19 December, Julian: the journal's tab bar hairline ran across its raised +).
# A thin line made by ::before or ::after paints over children that are not positioned above it.
LINE = r"""
() => {
""" + COLOR_JS + r"""
  const out = [], L = topLayer();
  for (const e of [L, ...L.querySelectorAll('*')]) {
    if (out.length >= 3) break;
    for (const ps of ['::before', '::after']) {
      const st = getComputedStyle(e, ps); if (!st || st.content === 'none' || st.content === 'normal' || st.display === 'none' || st.position !== 'absolute') continue;
      const c = toColor(st.backgroundColor); if (!c || c.a < 0.05) continue;
      const w = parseFloat(st.width), h = parseFloat(st.height); if (!(h <= 1.6 || w <= 1.6)) continue;
      const er = e.getBoundingClientRect(); if (er.width < 2 || er.height < 2) continue;
      const top = parseFloat(st.top), left = parseFloat(st.left);
      const lr = { l: er.left + (isNaN(left) ? 0 : left), t: er.top + (isNaN(top) ? 0 : top) }; lr.r = lr.l + (isNaN(w) ? er.width : w); lr.b = lr.t + (isNaN(h) ? er.height : h);
      const pz = st.zIndex === 'auto' ? 0 : +st.zIndex;
      for (const d of e.querySelectorAll('*')) {
        const dc = toColor(getComputedStyle(d).backgroundColor); if (!dc || dc.a < 0.3) continue;
        const r = d.getBoundingClientRect(); if (r.width < 8 || r.height < 8) continue;
        if (r.right <= lr.l + 1 || r.left >= lr.r - 1 || r.bottom <= lr.t + 1 || r.top >= lr.b - 1) continue;
        let above = false;
        for (let a = d; a && a !== e; a = a.parentElement) { const as = getComputedStyle(a); if (as.position !== 'static') { const z = as.zIndex === 'auto' ? 0 : +as.zIndex; if (ps === '::before' ? z >= pz : z > pz) { above = true; break; } } }
        if (!above) { out.push('a line runs through ' + ((d.closest('button,a,[role=button]') || d).getAttribute('aria-label') || (d.textContent || d.className || d.tagName).toString().trim().slice(0, 24))); break; }
      }
    }
  }
  return out;
}
"""

# A button that can be seen and takes no tap at all (24 December 2026: a whole tab bar made so on purpose got through every walk, because what cannot be
# tapped was left out of the walk without a word).
NOTAP = r"""
() => [...document.querySelectorAll('button, a[href], [role=button], [role=tab]')].filter((el) => { const r = el.getBoundingClientRect(), cs = getComputedStyle(el);
  if (r.width < 20 || r.height < 20 || r.bottom < 8 || r.top > innerHeight - 8 || r.right < 8 || r.left > innerWidth - 8 || cs.visibility === 'hidden' || cs.pointerEvents !== 'none') return false;
  if (el.disabled || el.closest('[aria-disabled=true], [inert], [aria-hidden=true], [hidden], [tabindex="-1"]')) return false;  // (tabindex -1: a preview, as the countdown's is)
  let o = 1; for (let a = el; a; a = a.parentElement) o *= +getComputedStyle(a).opacity; return o > .6 && (el.innerText || el.getAttribute('aria-label') || '').trim(); })
  .slice(0, 4).map((el) => '"' + (el.getAttribute('aria-label') || el.innerText).replace(/\s+/g, ' ').trim().slice(0, 30) + '"')
"""

LOOKS = [(NOTAP, 'can be seen and takes no tap: '), (SPILL, 'words run out of their box: '), (CORNERS, 'corners do not match: '), (CENTRE, 'icon not centred: '), (TINY, ''), (EMPTY, ''),
         (EDGE, 'words too near the side of the screen: '), (OFF, 'a control runs off the side of the screen: '), (ROW, ''), (COVER, 'hidden: '),
         (GLOW, ''), (CUTSHADOW, ''), (FAINT, 'words too faint to read: '), (CRAMP, 'words cramped in their pill: '),
         (TEXTON, 'words on top of words: '), (ALIGN, ''), (NOTITLE, ''), (TWICE, ''), (DUPID, ''), (ICON, ''), (TEXTWRAP, ''), (SMALL, ''), (LINE, '')]
# what looks at what is on screen, measured again a screenful at a time to the end of the page (19 December: the running
# app's week dots, below the fold, were never measured)
DOWN = [x for x in LOOKS if x[0] in (SPILL, CORNERS, CENTRE, EDGE, OFF, ROW, GLOW, CUTSHADOW, FAINT, CRAMP, TEXTON, ALIGN, ICON, SMALL)]
# the empty first open, as a new person sees it, on three phones (19 December: the countdown app's dock covered its last
# tiles on a phone 720 high, and the walk only ever opened the apps with example content)
FIRST = [('first open', W, H), ('first open, 720 high', W, 720), ('first open, 375 wide', 375, 667)]
EXTRA = [('375 wide', 375, 667, False), ('dark', W, H, True)]  # each screen again on a small phone, and in the other mood


def main():
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=OUT))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    base = f'http://127.0.0.1:{srv.server_address[1]}'
    total, report = 0, []
    allow = json.load(open(os.path.join(HERE, 'apps-allow.json'))) if os.path.exists(os.path.join(HERE, 'apps-allow.json')) else {}
    if SHOTS: os.makedirs(SHOTS, exist_ok=True)
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        passed = json.load(open(PASS)) if os.path.exists(PASS) else {}
        me = CHECK
        for app in APPS:
            t = time.time()
            sha = hashlib.sha1(open(os.path.join(OUT, app + '-demo.html'), 'rb').read()).hexdigest()[:12] + me
            if not FORCE and not QUICK and not SHOTS and passed.get(app) == sha:
                print(f'{app}: unchanged since it passed', flush=True); continue
            faults, errors, taps, shot = [], [], 0, [0]

            def open_page(vw, vh):
                ctx = browser.new_context(viewport={'width': vw, 'height': vh}, device_scale_factor=1, has_touch=True, permissions=['clipboard-read', 'clipboard-write'])
                ctx.add_init_script(HOST)
                pg = ctx.new_page()
                pg.on('pageerror', lambda e: errors.append(str(e)[:160]))
                pg.on('dialog', lambda d: d.dismiss())
                pg.clock.install(time=T0)
                return ctx, pg

            def fresh(pg, steps=(), q=''):
                pg.evaluate('() => { try { localStorage.clear(); } catch (e) {} }') if pg.url.startswith('http') else None
                pg.goto(f'{base}/{app}-demo.html{q}'); pg.clock.run_for(1500); pg.wait_for_timeout(300)
                for s in steps:
                    loc = pg.locator(s).first
                    if not loc.count(): return False
                    try: loc.evaluate(REACH)
                    except Exception: pass
                    try: loc.click(timeout=1500, force=True)
                    except Exception: return False
                    pg.clock.run_for(700); pg.wait_for_timeout(380)
                return True

            found = {}
            def add(key):
                if any(a in key for a in allow.get(app, [])): return
                where, _, body = key.partition(': ')
                if body in found: found[body][1] += 1
                else: found[body] = [where, 1]

            def looks(pg, where, mode=''):
                for js, lead in LOOKS:
                    for w in pg.evaluate(js): add(f'{where}{mode}: {lead}{w}')
                n = pg.evaluate(SCROLLS)
                for i in range(1, n + 1):
                    pg.evaluate(STEP, i); pg.clock.run_for(300); pg.wait_for_timeout(60)
                    for js, lead in DOWN:
                        for w in pg.evaluate(js): add(f'{where}{mode} (further down): {lead}{w}')
                if n: pg.evaluate(STEP, -1); pg.clock.run_for(300); pg.wait_for_timeout(60)
                if SHOTS:
                    shot[0] += 1
                    slug = re.sub(r'[^a-z0-9]+', '-', where.lower()).strip('-')[:40] or 'screen'
                    pg.screenshot(path=os.path.join(SHOTS, f'{app}-{(mode.strip(" ()").replace(" ", "") or "main")}-{shot[0]:03d}-{slug}.jpg'), type='jpeg', quality=72)

            ctx, page = open_page(W, H)
            # and a screen still sliding in or out is let finish: a busy machine measured one halfway (Subscriptions, 25 December 2026: ten faults that were none)
            def settle():
                page.clock.run_for(700); page.wait_for_timeout(380)
                f = page.frames[-1] if len(page.frames) > 1 else page
                try: f.evaluate("() => Promise.all(document.getAnimations().filter((a) => a.transitionProperty && a.effect.target.classList.contains('ui-screen')).map((a) => a.finished.catch(() => 0)))")
                except Exception: pass
                page.clock.run_for(100)
            fresh(page); looks(page, 'first screen')
            page.evaluate(LOOP_ON)
            for _ in range(15): page.clock.run_for(100)
            n_loop = page.evaluate(LOOP_OFF)
            if n_loop > 6: add(f'first screen: the page rewrites itself over and over while nobody touches it ({n_loop} times in 1.5 seconds)')
            # each screen or sheet reached, measured once more on a small phone and in the other mood
            states, keys = [((), 'first screen')], {page.evaluate(WHERE)}
            first = page.evaluate(FIND)
            layers = [((), first)]
            visited, kinds = set(), set()
            for path, controls in layers:
                for c in controls:
                    if c['path'] in visited and path: continue
                    if not fresh(page, path): continue
                    loc = page.locator(c['path']).first
                    if not loc.count(): continue
                    # a person scrolls a control out from under a floating tab bar before tapping it (17 December: the
                    # quit app's calendar row half under the bar was "tapped" through the bar)
                    try: loc.evaluate(REACH)
                    except Exception: pass
                    before = page.evaluate(SIG)  # after it is in sight: a button that only moves the page does something
                    try: loc.click(timeout=1500, force=True)
                    except Exception: continue
                    taps += 1; settle()
                    after = page.evaluate(SIG)
                    where = ' > '.join([*(p.split(' > ')[-1] for p in path), c['label'] or c['path']])
                    if after == before and fresh(page, path) and loc.count():  # a busy machine can lose a tap: a button that does nothing does nothing twice
                        try: loc.evaluate(REACH)
                        except Exception: pass
                        before = page.evaluate(SIG)
                        try: loc.click(timeout=1500, force=True)
                        except Exception: pass
                        settle(); after = page.evaluate(SIG)
                    if after == before:
                        add(f'tapping: {where} does nothing')
                        continue
                    if QUICK: continue
                    k = page.evaluate(WHERE)
                    if not path:
                        looks(page, c['label'] or c['path'])
                        if k not in keys: keys.add(k); states.append(((c['path'],), c['label'] or c['path']))
                        new = [x for x in page.evaluate(FIND) if x['path'] not in {f['path'] for f in first}]
                        visited.add(c['path'])
                        # a screen like one already explored (another book's page, another day) is not explored again
                        kind = '|'.join(sorted(set(''.join(ch for ch in x['label'] if not ch.isdigit()) for x in new)))
                        if new and kind not in kinds: kinds.add(kind); layers.append(((c['path'],), new[:25]))
                    elif k not in keys:
                        # a screen or sheet two taps in (18 December: only the first two levels were measured before)
                        keys.add(k); looks(page, where); states.append((path + (c['path'],), where))
                    if taps >= 200: break
                if taps >= 200: break
            ctx.close()
            if not QUICK and not app.endswith('-plain'):
                for label, vw, vh in FIRST:
                    ctx, pg = open_page(vw, vh)
                    pg.goto(f'{base}/{app}.html'); pg.clock.run_for(1500); pg.wait_for_timeout(300)
                    looks(pg, label)
                    ctx.close()
                for mode, vw, vh, flip in EXTRA:
                    ctx, pg = open_page(vw, vh)
                    for steps, where in states:
                        if fresh(pg, steps, '?mood=flip' if flip else ''): pg.clock.run_for(700); pg.wait_for_timeout(200); looks(pg, where, f' ({mode})')
                    ctx.close()
            faults = [f'{w}{f" and {n - 1} more" if n > 1 else ""}: {b}' for b, (w, n) in found.items()]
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
            report.append(f'{app}: {taps} taps, {len(states)} screens, {len(faults)} faults, {time.time() - t:.0f}s' + ''.join('\n  - ' + f for f in faults[:60]))
            print(report[-1], flush=True)
        browser.close()
    print(f'\nApps: {len(APPS)}, faults: {total}')
    sys.exit(1 if total else 0)


if __name__ == '__main__':
    main()
