#!/usr/bin/env python3
"""No move of the app jumps (31 December 2026). Julian's recording of 0.107.0, gone through a picture at a time, had moves whose first picture was already a third
of the way, a layout that leapt from one picture to the next, two layers of words over each other, and parts that came and went at once. Every test of moves had
passed, because they looked at our own clock and the phone's was ahead of its first picture by 60 to 100 ms.

  npm run build && python3 tests/jumps.py             everything
  python3 tests/jumps.py pages apps make hold remove look note press seen solid     any of the parts (press=ready: every button of our 32 apps' first screens too)
      --engine=chromium|webkit   --size=402x874   --dist=DIR   --shots=DIR (a sheet of the pictures of pages and apps)

What moves by the phone's graphics chip (pages, apps) is stopped and moved on by hand, as a phone shows it: LOST ms of its clock are gone before the first picture, and then a
picture each sixtieth of a second.
  - on the first picture it has hardly begun (START of the way)
  - from one picture to the next nothing goes further than MOST of the screen's width
  - an app's window shows one and the same picture all the way: what is laid over the app is what the app shows
  - nothing of ours flies loose over a change of screens
What the page moves by itself (the box on the first screen, sending, a held card, removing one, the library's look, the note for an idea) is watched as it goes. Where a part is and how
see-through is written down at every picture, and a fault is
  - a leap: one step far longer than the ones before and after it
  - a pop: a part that comes or goes from one picture to the next
  - words over words: the held card's menu to be read while the cards behind it still can be"""
import io, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
_all = list(sys.argv)
PARTS = [a for a in _all[1:] if not a.startswith('--')]
import moves as M  # noqa: E402  (its phone, its pictures; it reads the same options)
import numpy as np  # noqa: E402
from PIL import Image  # noqa: E402
from playwright.sync_api import sync_playwright  # noqa: E402

M.PORT = int(os.environ.get('PORT', '9741'))
OPT = M.OPT
LOST, FRAME = 80, 1000 / 60
START, MOST = 0.05, 0.10
bad, yes_n = [], [0]


def yes(ok, what):
    yes_n[0] += 1
    if not ok:
        bad.append(what)
        print('  FAULT ', what, flush=True)
    return ok


PAGE = """() => ['old', 'new'].map((k) => { const c = getComputedStyle(document.documentElement, `::view-transition-${k}(root)`), m = c.transform && c.transform !== 'none' ? new DOMMatrix(c.transform) : new DOMMatrix(); return [m.e, +c.opacity]; })"""
SET = "(t) => __pics().forEach((a) => { a.currentTime = Math.min(t, a.effect.getComputedTiming().endTime - 0.01); })"
LOOSE = "() => [...new Set(__pics().map((a) => (/\\((.+)\\)/.exec(a.effect.pseudoElement) || [])[1]).filter((x) => x && x !== 'root'))]"


def page_move(s, name, act, wait=900):
    """One change of screens the browser moves."""
    p = s.p
    n = p.evaluate('() => { window.__hold = true; return __vts.length; }')
    act()
    try: p.wait_for_function('(n) => { const v = __vts[n]; return v && (v.ready || v.err || v.done); }', arg=n, timeout=6000)
    except Exception:
        p.evaluate('() => { window.__hold = false; }')
        return yes(False, f'{name}: the screen changed from one picture to the next')
    ends = p.evaluate("() => Math.max(0, ...__pics().filter((a) => !/group|image-pair/.test(a.effect.pseudoElement)).map((a) => a.effect.getComputedTiming().endTime))")
    loose = p.evaluate(LOOSE)
    seen, t = [], 0
    while True:
        p.evaluate(SET, min(t, ends))
        seen.append(p.evaluate(PAGE))
        if t >= ends: break
        t = LOST if not t else t + FRAME
    p.evaluate('() => { window.__hold = false; __pics().forEach((a) => a.finish()); }')
    p.wait_for_timeout(wait)  # timing: what the move leaves behind is judged once it has ended
    width = p.viewport_size['width']
    x = [max(abs(f[0][0] - seen[0][0][0]), abs(f[1][0] - seen[0][1][0])) / width for f in seen]
    o = [max(abs(f[0][1] - seen[0][0][1]), abs(f[1][1] - seen[0][1][1])) for f in seen]
    far, step = max(x), max(b - a for a, b in zip(x[1:], x[2:]))
    if far > 0.02:
        yes(x[1] / far <= START, f'{name}: the first picture that moves is already {x[1] / far:.0%} of the way')
        yes(step <= MOST, f'{name}: from one picture to the next it goes {step:.0%} of the screen')
    fade = max((b - a for a, b in zip(o, o[1:])), default=0)
    yes(max(o) < 0.05 or fade < 0.75, f'{name}: it comes from one picture to the next ({fade:.0%})')
    yes(not loose, f'{name}: {", ".join(loose)} flies loose over it')
    print(f'     {name}: first picture {x[1] / far if far else 0:.1%} of the way, longest step {step:.1%} of the width, {ends:.0f} ms', flush=True)


def phone(b, o, **more): return M.Phone(b, **{**o, **more})


def pages(b, o):
    s = phone(b, o)
    s.seen()
    page_move(s, 'library to You', M.tap(s, '[aria-label="You and settings"]'))
    page_move(s, 'You to library', M.back(s))
    page_move(s, 'library to Make', M.tap(s, '.h-brandbtn'))
    page_move(s, 'Make to library', M.tap(s, '[aria-label="Your apps"]'))
    # Nothing on a screen that comes goes on by itself while it slides.
    s.p.evaluate("""() => { window.__txt = []; const at = () => { const y = document.querySelector('.app > .scr:not([hidden])'); return document.documentElement.dataset.vt && y ? [...y.querySelectorAll('b, strong, .y2-n, [data-n]')].map((e) => e.textContent).join('|') : null; };
      (function f() { const t = at(); if (t !== null) __txt.push(t); requestAnimationFrame(f); })(); }""")
    M.tap(s, '[aria-label="You and settings"]')()
    s.p.wait_for_timeout(1500)  # timing: the slide is watched to its end
    got = [t for t in s.p.evaluate('() => __txt') if t]
    yes(len(set(got[-12:])) <= 1, f'library to You: its numbers run while it slides ({len(set(got))} different ones)')
    # From You an app grows out of its picture there (Julian's recording, 1 January 2027, 7:46: nothing, and then it was simply there).
    s.p.evaluate("() => document.querySelector('.y2-app').scrollIntoView({ block: 'center' })")
    s.p.wait_for_timeout(300)  # timing: the list has been rolled
    s.p.evaluate("() => { window.__from = null; new MutationObserver(() => { const r = document.documentElement; if (r.dataset.from !== undefined) __from = +r.style.getPropertyValue('--fs'); }).observe(document.documentElement, { attributes: true }); }")
    page_move(s, 'You to an app', M.tap(s, '.y2-app'))
    yes(0.1 < (s.p.evaluate('() => __from') or 0) < 0.6, f'You to an app: it does not set out from its picture: {s.p.evaluate("() => __from")}')
    s.end('pages')


# Everything lib/flight.ts gives to the graphics chip, and the full stop, held and moved on by hand.
GRAB = """() => { const go = Element.prototype.animate; window.__fly = []; Element.prototype.animate = function (...a) { const r = go.apply(this, a); queueMicrotask(() => { if ((r.id === 'glide' || r.id === 'full-stop') && window.__stop) { r.pause(); r.currentTime = 0; } }); return r; };
  const late = window.setTimeout.bind(window); window.setTimeout = (f, ms, ...a) => late(function g() { if (window.__stop && ms >= 480) return late(g, 200); typeof f === 'function' && f(...a); }, ms); }"""
FLY = "() => document.getAnimations().filter((a) => a.id === 'glide')"
BOX = """() => { const e = document.querySelector('.lb-over'); if (!e) return null; const r = e.getBoundingClientRect(), c = document.querySelector('.lb-cover'); return { b: [r.left, r.top, r.width, r.height], cover: c ? +getComputedStyle(c).opacity : 0, up: !!document.querySelector('.ap-last, .ap-frame'), dot: !!document.querySelector('.ev-stop') }; }"""


def app_move(s, name, act, opening):
    p = s.p
    p.evaluate('() => { window.__stop = true; }')
    act()
    # The last flight is the one: on its way home it comes off the screen first, and then goes.
    p.wait_for_timeout(700)  # timing: everything the page does by itself has been done, while the move is held
    n = p.evaluate(f"() => ({FLY})().length")
    if not yes(n > 0, f'{name}: it did not fly'):
        p.evaluate('() => { window.__stop = false; }')
        return
    ends = p.evaluate(f"() => Math.max(...({FLY})().map((a) => a.effect.getComputedTiming().endTime))")
    # What the card shows and what the app shows under it: one picture.
    pics, seen, t = [], [], 0
    shot = lambda: Image.open(io.BytesIO(p.screenshot(scale='css', animations='allow'))).convert('RGB')
    while t <= ends + FRAME:
        p.evaluate(f"(t) => ({FLY})().forEach((a) => (a.currentTime = Math.min(t, a.effect.getComputedTiming().endTime - 0.01)))", t)
        g = p.evaluate(BOX)
        if not g: break
        seen.append(g)
        if len(pics) < 34: pics.append(shot())
        t = LOST if not t else t + FRAME
    # At the size where it can be read: half way.
    mid = p.evaluate(f"(t) => {{ ({FLY})().forEach((a) => (a.currentTime = t)); const c = document.querySelector('.lb-cover'); if (c) c.style.transition = 'none'; return !!c; }}", ends * 0.45)
    differ = 0
    if mid and p.evaluate("() => !!document.querySelector('.lb-cover .lb-card2') && !!document.querySelector('.ap-last, .ap-frame')"):
        p.wait_for_timeout(300)  # timing: the pages in it are drawn
        r = p.evaluate(BOX)['b']
        st = p.evaluate("() => { const e = document.querySelector('.ap-last, .ap-frame'); return e.getBoundingClientRect().top; }")
        cut = tuple(map(round, (max(0, r[0]) + 2, max(0, r[1], st) + 2, min(s.p.viewport_size['width'], r[0] + r[2]) - 2, min(s.p.viewport_size['height'], r[1] + r[3]) - 2)))
        two = []
        for v in ('1', '0'):
            p.evaluate("(v) => { let s = document.getElementById('__c') || document.head.appendChild(Object.assign(document.createElement('style'), { id: '__c' })); s.textContent = `.lb-cover { opacity: ${v} !important }`; }", v)
            p.wait_for_timeout(120)  # timing: drawn again
            two.append(shot().crop(cut))
        p.evaluate("() => document.getElementById('__c').remove()")
        differ = M.unlike(two[0], two[1], 8, 14)
        if OPT.get('shots'):
            os.makedirs(OPT['shots'], exist_ok=True)
            w = Image.new('RGB', (two[0].width * 2 + 8, two[0].height), (255, 0, 255))
            w.paste(two[0], (0, 0)), w.paste(two[1], (two[0].width + 8, 0))
            w.save(os.path.join(OPT['shots'], re.sub(r'\W+', '-', name) + '-two.png'))
    p.evaluate(f"() => {{ window.__stop = false; ({FLY})().forEach((a) => a.finish()); }}")
    p.wait_for_timeout(1800)  # timing: it lands, and the app is up
    a, z, width = seen[0]['b'], seen[-1]['b'], p.viewport_size['width']
    way = max(abs(a[2] - z[2]), abs(a[3] - z[3]), 1)
    gone = [max(abs(f['b'][2] - a[2]), abs(f['b'][3] - a[3])) / way for f in seen]
    step = max(max(abs(f['b'][i] - g['b'][i]) for i in (0, 1)) for f, g in zip(seen[1:], seen[2:])) / width
    grow = max(max(abs(f['b'][0] + f['b'][2] - g['b'][0] - g['b'][2]), abs(f['b'][1] + f['b'][3] - g['b'][1] - g['b'][3])) for f, g in zip(seen[1:], seen[2:])) / width
    yes(gone[1] <= START, f'{name}: the first picture that moves is already {gone[1]:.0%} of the way')
    yes(max(step, grow) <= 0.14, f'{name}: from one picture to the next an edge of it goes {max(step, grow):.0%} of the screen')  # (the window is taller than it is wide)
    yes(differ < 0.03, f'{name}: the picture laid over the app is another one than the app itself ({differ:.0%} of it): it changes from one picture to the next on the way')
    yes(not any(f['dot'] for f in seen), f'{name}: the full stop flies loose over it')
    M.sheet(name, pics)
    print(f'     {name}: first picture {gone[1]:.1%} of the way, longest step {max(step, grow):.1%} of the width, the two pictures {differ:.1%} apart, {ends:.0f} ms', flush=True)


def apps(b, o):
    s = phone(b, o, kinds=('budget', 'water', 'weight'), init=f'({GRAB})();')
    s.seen()
    s.p.wait_for_timeout(2500)  # timing: the pictures of the apps are taken
    for k in range(2):
        sel = f'.h-ban >> nth={k}'
        id = s.p.locator(sel).get_attribute('data-tid')
        app_move(s, f'opening {id[:-1]}', lambda: finger(s, sel), True)
        s.p.wait_for_selector('.ap-frame.is-loaded', timeout=9000)
        s.p.wait_for_timeout(900)  # timing: the app is up
        app_move(s, f'closing {id[:-1]}', lambda: finger(s, '.hb-home'), False)
        s.seen()
    s.end('apps')


def finger(s, sel):
    """Down for a tenth of a second, as a real one is."""
    e = s.p.locator(sel).first
    r = e.bounding_box()
    at = {'x': r['x'] + min(60, r['width'] / 2), 'y': r['y'] + min(60, r['height'] / 2)}
    e.evaluate("(e, a) => { const o = { bubbles: true, cancelable: true, pointerId: 1, isPrimary: true, pointerType: 'touch', button: 0, clientX: a.x, clientY: a.y }; e.dispatchEvent(new PointerEvent('pointerdown', o)); setTimeout(() => { e.dispatchEvent(new PointerEvent('pointerup', o)); e.click(); }, 110); }", at)


# What the page moves by itself: where each part is, and how much of it is seen, at every picture.
WATCH = r"""([sels, ms]) => new Promise((ok) => { const out = [], t0 = performance.now(), ids = new Map(); let n = 0;
  const seen = (e) => { let o = 1; for (let p = e; p && p !== document.documentElement; p = p.parentElement) { const s = getComputedStyle(p); if (s.display === 'none' || (p === e && s.visibility === 'hidden')) return 0; o *= +s.opacity; } return o; };
  (function f(t) { const at = {}; if (document.documentElement.dataset.vt) return ok(out); for (const q of sels) document.querySelectorAll(q).forEach((e, i) => { if (i > 7) return; const r = e.getBoundingClientRect(); if (r.width < 2 || r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth) return; const k = q + ' ' + (ids.get(e) ?? (ids.set(e, ++n), n)); const c = /inset\(\S+ \S+ ([\d.]+)px/.exec(getComputedStyle(e).clipPath); at[k] = [r.left, r.top, r.right, r.bottom - (c ? +c[1] : 0), seen(e)]; });
    out.push([performance.now() - t0, at]); performance.now() - t0 < ms ? requestAnimationFrame(f) : ok(out); })(); })"""


def judge(name, log, far=22, pop=0.55, fine=()):
    """The leaps and the pops in what was seen."""
    found = 0
    keys = dict.fromkeys(k for _, at in log for k in at)
    for k in keys:
        q = k.rsplit(' ', 1)[0]
        rows = [(t, at.get(k)) for t, at in log]
        speeds = []
        for (t0, a), (t1, b) in zip(rows, rows[1:]):
            # A picture that took long may bring more; 34 ms is two of them.
            dt = max(1.0, min(4.0, (t1 - t0) / FRAME))
            both = a and b and a[4] > 0.25 and b[4] > 0.25
            speeds.append((max(abs(a[i] - b[i]) for i in range(4)) if both else 0, dt, t1))
        for i, (d, dt, t) in enumerate(speeds):
            near = [speeds[j][0] / speeds[j][1] for j in (i - 2, i - 1, i + 1, i + 2) if 0 <= j < len(speeds)]
            if t - rows[i][0] <= 3 * FRAME and d / dt > far and d / dt > 3 * max(near, default=0) + 6:
                found += 1
                yes(False, f'{name}: {q} leaps {d:.0f} points from one picture to the next, {t:.0f} ms on')
                break
        o = [(t, r[4] if r else 0, r) for t, r in rows]
        for (t0, a, ra), (t1, b, rb) in zip(o[1:], o[2:]):
            r = ra or rb
            if not r or (r[2] - r[0]) * (r[3] - r[1]) < 1500 or q in fine or t1 - t0 > 3 * FRAME: continue  # (a machine that left three pictures out has not shown it)
            if b > a and (r[2] - r[0]) * (r[3] - r[1]) < 0.5 * max((x[2] - x[0]) * (x[3] - x[1]) for _, _, x in o if x): continue  # it grows out of nothing
            if abs(a - b) > min(0.95, pop * max(1.0, (t1 - t0) / FRAME / 1.5)):
                found += 1
                yes(False, f'{name}: {q} {"goes" if a > b else "comes"} from one picture to the next, {t1:.0f} ms on')
                break
    yes_n[0] += 1
    print(f'     {name}: {len(log)} pictures of {len(keys)} parts, {found} leaps and pops', flush=True)
    return log


def watch(s, sels, act, ms):
    """`act` is a script, run a tenth of a second in."""
    s.p.evaluate('(a) => { setTimeout(() => (0, eval)(a), 120); }', act)
    return s.p.evaluate(WATCH, [sels, ms])


START_PARTS = ['.h-start .h-top', '.h-start .ri-phone', '.h-start .h-make', '.h-start .h-ask .h-box', '.h-start .h-send', '.h-start .h-chip', '.h-start .h-chips-say', '.h-start .ri-dot']
KEYS = "(h) => { const r = document.documentElement; r.dataset.native = ''; r.style.setProperty('--kb', h + 'px'); r.toggleAttribute('data-kb', h > 0); }"


def make(b, o):
    s = phone(b, o, at='#/start')
    p = s.p
    p.wait_for_selector('.h-start textarea', timeout=15000)
    p.wait_for_timeout(1200)  # timing: the first screen has come
    p.evaluate("() => { document.documentElement.dataset.native = ''; }")
    p.wait_for_timeout(400)  # timing: laid out as in the iPhone app
    judge('the box on Make is touched', watch(s, START_PARTS, f"document.querySelector('.h-start textarea').focus(); ({KEYS})(336)", 1100))
    judge('the keyboard goes again', watch(s, START_PARTS, f"document.activeElement.blur(); ({KEYS})(0)", 1100))
    p.evaluate(f"() => {{ document.querySelector('.h-start textarea').focus(); ({KEYS})(336); }}")
    p.wait_for_timeout(900)  # timing: the box has been touched
    # The library is asked for with the keyboard up: what stands on the page stays where it is until the page itself goes.
    log = watch(s, START_PARTS, f"(() => {{ const b = document.querySelector('.h-start [aria-label=\"Your apps\"]'); b.dispatchEvent(new PointerEvent('pointerdown', {{ bubbles: true }})); document.activeElement.blur(); ({KEYS})(0); setTimeout(() => b.click(), 90); }})()", 260)
    judge('the library is asked for with the keyboard up', log)
    p.wait_for_timeout(1500)  # timing: it has come
    s.end('make')
    s = phone(b, o, at='#/start')
    p = s.p
    p.wait_for_selector('.h-start textarea', timeout=15000)
    p.evaluate("() => { document.documentElement.dataset.native = ''; }")
    p.fill('.h-start textarea', 'list of whose turn it is to walk the dog')
    p.evaluate(KEYS, 336)
    p.wait_for_timeout(1200)  # timing: written, with the keyboard up
    log = watch(s, START_PARTS, "document.querySelector('.h-start .h-send').click()", 420)
    judge('a wish is sent', log)
    yes(p.evaluate("() => !document.querySelector('.ev-stop')"), 'a wish is sent: the full stop flies loose')
    s.end('make')
    # A tapped idea flies into the box and is part of the sentence as it lands; a second tap meanwhile leaves neither out.
    s = phone(b, o, at='#/start', q='apple=1')
    p = s.p
    p.wait_for_selector('.h-start textarea', timeout=15000)
    p.fill('.h-start textarea', 'a water tracker')
    p.wait_for_selector('.h-chip.is-part')
    p.wait_for_timeout(600)  # timing: the ideas have come
    p.evaluate("() => { const c = document.querySelectorAll('.h-chip'); c[1].click(); window.__arc = [...document.querySelectorAll('.arc')].map((e) => e.textContent); c[0].click(); }")
    p.wait_for_timeout(700)  # timing: it has landed
    yes(len(p.evaluate('() => __arc')) == 1 and p.input_value('.h-start textarea').startswith('a water tracker, plus ') and not p.locator('.arc').count(), 'a tapped idea does not fly into the box: ' + p.input_value('.h-start textarea'))
    s.end('make')
    # "Reading what you asked" closed (his recording, 1 January 2027, 6:09): it was cut to a bare page with a box. It slides away over the first screen, whole.
    s = phone(b, o, at='#/start', q='apple=1')
    p = s.p
    s.answer['ask'] = 'WAIT'
    p.wait_for_selector('.h-start textarea', timeout=15000)
    p.fill('.h-start textarea', 'a sourdough starter log for my dad')
    M.tap(s, '.h-start .h-send')()
    for words in ('I accept both', 'I agree'): p.get_by_role('button', name=words, exact=True).click()
    p.wait_for_selector('.q-reading')
    p.wait_for_timeout(700)  # timing: it has come, and stands still
    n = p.evaluate('() => __vts.length')
    M.tap(s, '[aria-label="Stop"]')()
    try: p.wait_for_function('(n) => __vts.length > n', arg=n, timeout=3000)
    except Exception: no('"Reading what you asked" is closed: cut, with no move')
    p.wait_for_selector('.h-start .h-box')
    p.wait_for_timeout(900)  # timing: it has landed
    yes(p.input_value('.h-start .h-box') == 'a sourdough starter log for my dad' and not p.locator('.mk-text').count(), '"Reading what you asked" is closed: not the first screen with their words in its box')
    s.end('make')


def hold(b, o):
    s = phone(b, o)
    s.seen()
    p = s.p
    parts = ['.h-hold', '.h-hold-act', '.h-hold-facts', '.h-ban']
    down = "(() => { const e = document.querySelectorAll('.h-ban')[1], r = e.getBoundingClientRect(); e.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, button: 0, pointerId: 1, isPrimary: true, pointerType: 'touch', clientX: r.left + 50, clientY: r.top + 50 })); setTimeout(() => e.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, button: 0, pointerId: 1, isPrimary: true, clientX: r.left + 50, clientY: r.top + 50 })), 700); })()"
    log = judge('a card is held', watch(s, parts, down, 1600))
    # The cards behind cannot be read before the menu can.
    def of(at, q): return max((r[4] for k, r in at.items() if k.startswith(q + ' ')), default=0)
    veil = [(t, of(at, '.h-hold'), of(at, '.h-hold-act')) for t, at in log]
    # (.h-hold-act's own see-through is the veil's times its own)
    both = sum(b1[0] - a1[0] for a1, b1 in zip(veil, veil[1:]) if b1[2] > 0.3 and b1[1] < 0.85)
    yes(both < 34, f'a card is held: its menu is to be read while the cards behind still are, for {both:.0f} ms')
    first = next((t for t, v, _ in veil if v > 0.02), 0)
    full = next((t for t, _, a in veil if a > 0.97), 9999)
    yes(full - first < 420, f'a card is held: the menu takes {full - first:.0f} ms to come')
    log = judge('it is let go again', watch(s, parts, "document.querySelector('.h-hold').click()", 700))
    seen = [(t, of(at, '.h-hold')) for t, at in log]
    a = next((t for t, v in seen if v < 0.98), 0)
    z = next((t for t, v in seen if t > a and v < 0.02), 9999)
    yes(z - a < 260, f'it is let go again: the menu takes {z - a:.0f} ms to go')
    filt = p.evaluate("() => { const e = document.createElement('div'); e.className = 'h-hold'; document.querySelector('.app').append(e); const c = getComputedStyle(e), f = c.backdropFilter || c.webkitBackdropFilter; e.remove(); return f; }")
    yes(not filt or filt == 'none', f'a card is held: the whole page is blurred again at every picture ({filt}), and an iPhone lets that go in one')
    s.end('hold')


def remove(b, o):
    s = phone(b, o, kinds=('todo', 'budget', 'water', 'weight'))
    s.seen()
    p = s.p
    M.F and p.evaluate("(() => { const e = document.querySelectorAll('.h-ban')[1], r = e.getBoundingClientRect(); e.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: r.left + 50, clientY: r.top + 50 })); })()")
    p.wait_for_selector('.h-hold-act.is-danger', timeout=5000)
    p.wait_for_timeout(700)  # timing: the menu is there
    p.locator('.h-hold-act.is-danger').tap()
    p.wait_for_timeout(1200)  # timing: the sheet has come
    judge('an app is removed', watch(s, ['.h-ban', '.h-next', '.h-idea-h', '.h-next-item', '.h-all'], "[...document.querySelectorAll('.k-sheet button, .sheet button')].find((b) => /^Remove/.test(b.textContent.trim())).click()", 1700))
    s.end('remove')


def look(b, o):
    s = phone(b, o, kinds=('todo', 'budget', 'water', 'weight'))
    s.seen()
    p = s.p
    p.locator('.h-lookbtn').tap()
    p.wait_for_timeout(900)  # timing: the sheet has come
    for i in (1, 2, 0):
        n = p.evaluate('() => __vts.length')
        p.locator('.h-look').nth(i).tap()
        try: p.wait_for_function('(n) => { const v = __vts[n]; return v && (v.ready || v.err || v.done); }', arg=n, timeout=20000)
        except Exception:
            yes(False, f'library look {i + 1}: the whole library changed from one picture to the next')
            continue
        # What comes up over the old library has its pictures in it.
        bare = p.evaluate("() => [...document.querySelectorAll('.lb-shot')].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 60 && r.bottom > 0 && r.top < innerHeight * .8 && r.left < innerWidth && r.right > 0 && !('up' in e.dataset) && !e.querySelector('.lb-mark'); }).length")
        # (The cloud's WebKit takes seconds over a picture, and nobody is kept waiting for that long: redraw in lib/router.ts.)
        if b.browser_type.name == 'chromium': yes(not bare, f'library look {i + 1}: it comes up with {bare} empty cards')
        p.wait_for_function('() => !document.documentElement.dataset.vt', timeout=20000)
        p.wait_for_timeout(700)  # timing: it has come
    print('     library look: three looks, each comes up over the one before', flush=True)
    s.end('look')


def note(b, o):
    s = phone(b, o, q='apple=1', kinds=('todo', 'budget', 'water', 'weight'))
    s.seen()
    p = s.p
    p.evaluate("location.hash = '#you'")
    p.wait_for_selector('.y2')
    p.wait_for_timeout(900)  # timing: it stands
    for name, act in (('the note for an idea comes', "[...document.querySelectorAll('button')].find((b) => b.innerText.trim() === 'Send feedback').click()"), ('it goes', "document.querySelector('.k-sheet-wrap.is-top').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })), document.querySelector('.k-sheet-wrap.is-top').click()")):
        log = judge(name, watch(s, ['.k-sheet-wrap.is-top .k-sheet'], act, 900))
        tops = [r[1] for _, at in log for r in at.values()]
        yes(tops and max(tops) - min(tops) < 40, f'{name}: it travels {max(tops) - min(tops) if tops else 0:.0f} points over the clock')
    s.end('note')


# An iPhone sends no click when anything that can be tapped comes into sight between the touch and the lifting of the finger: it takes the tap for a mouse passing
# over (WebKit: ContentChangeObserver.cpp, handleSyntheticClick). No browser on a computer does that, so its rule is written out here. 'hold' keeps every click
# back, so that each button of a screen can be pressed with nothing coming of it; 'phone' keeps back only those an iPhone would (31 December 2026, Home).
IPHONE = r"""(() => { const shown = (e) => { if (!e.getClientRects().length) return false; const s = getComputedStyle(e); if (s.visibility !== 'visible' || s.maxHeight === '0px') return false;
    for (let p = e, i = 0; p && i < 5; p = p.parentElement, i++) if (+getComputedStyle(p).opacity === 0) return false; const r = e.getBoundingClientRect(); return r.right > 0 && r.bottom > 0; };
  const taps = () => [...document.querySelectorAll('*')].filter((e) => (e.matches('button, a[href], input, textarea, select, iframe, label, summary, [role=button]') || e.onclick) && shown(e));
  let was = null; window.__mode = 'phone'; window.__lost = [];
  const name = (e) => e.tagName.toLowerCase() + '.' + String(e.className.baseVal ?? e.className).trim().split(/\s+/).slice(0, 2).join('.');
  addEventListener('touchstart', () => { was = new Set(taps()); }, { capture: true, passive: true });
  addEventListener('touchend', () => { if (!was) return; const w = was; was = null; const come = taps().filter((e) => !w.has(e)); window.__come = come; if (come.length) window.__lost.push([...new Set(come.map(name))].slice(0, 4)); }, { capture: true, passive: true });
  addEventListener('click', (e) => { if (!e.isTrusted) return; if (window.__mode === 'hold' || (window.__come || []).length) { e.stopImmediatePropagation(); e.preventDefault(); } }, true);
})();"""
BUTTONS = """() => { const got = []; document.querySelectorAll('button, a[href], [role=button], [data-tap], [data-tid]').forEach((e) => { if (e.matches('.hb-home')) return; const r = e.getBoundingClientRect(), x = r.left + Math.min(60, r.width / 2), y = r.top + Math.min(40, r.height / 2);
  if (r.width < 4 || x < 0 || y < 0 || x > innerWidth || y > innerHeight) return; const on = document.elementFromPoint(x, y); if (!on || !(e.contains(on) || on.contains(e))) return; got.push([(e.getAttribute('aria-label') || e.textContent || e.className || '').trim().slice(0, 40), x, y]); }); return got; }"""


def down(s, x, y, ms):
    """A real touch, as long as asked for."""
    c = s.p.context.new_cdp_session(s.p)
    c.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [{'x': x, 'y': y}]})
    s.p.wait_for_timeout(ms)  # timing: how long a finger stays
    c.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []})
    c.detach()


def every(s, where, frame=None, ms=190):
    """Each button there, pressed with nothing coming of it: would an iPhone have sent its click?"""
    f = frame or s.p.main_frame
    at = frame.frame_element().bounding_box() if frame else {'x': 0, 'y': 0}
    f.evaluate("() => { window.__mode = 'hold'; }")
    got, lost = f.evaluate(BUTTONS), 0
    for name, x, y in got:
        f.evaluate('() => { window.__lost = []; }')
        down(s, x + at['x'], y + at['y'], ms)
        s.p.wait_for_timeout(60)  # timing: the click has come, if it does
        come = f.evaluate('() => window.__lost')
        if come:
            lost += 1
            yes(False, f'{where}: an iPhone ignores a press on "{name}": {", ".join(come[0])} came into sight under the finger')
    f.evaluate("() => { window.__mode = 'phone'; }")
    yes(got, f'{where}: no button was found')
    print(f'     {where}: {len(got)} buttons pressed, {lost} ignored', flush=True)


def press(b, o):
    if b.browser_type.name != 'chromium': return print('     press: only Chromium can be given a touch that lasts', flush=True)
    for q in ('', 'apple=1'):
        s = phone(b, o, q=q, kinds=('todo', 'budget', 'water', 'weight'), init=IPHONE)
        p = s.p
        s.seen()
        p.wait_for_timeout(2500)  # timing: the pictures of the apps are taken
        every(s, 'library ' + q)
        for ms in (40, 120, 200, 320):  # one press to open, one press home
            r = p.locator('.h-ban').first.bounding_box()
            down(s, r['x'] + 60, r['y'] + 60, ms)
            try: p.wait_for_selector('.ap-frame.is-loaded', timeout=6000)
            except Exception:
                yes(False, f'a card pressed for {ms} ms does not open')
                continue
            p.wait_for_timeout(1500)  # timing: the app is up
            if ms == 40: every(s, 'the strip of an app ' + q)
            p.wait_for_timeout(1700)  # timing: the library that was put up for a finger is put away again
            r = p.locator('.hb-home').bounding_box()
            down(s, r['x'] + r['width'] / 2, r['y'] + r['height'] / 2, ms)
            p.wait_for_timeout(1500)  # timing: it is home
            if not yes(p.evaluate("() => !/#\\/t\\//.test(location.hash) && !document.querySelector('.ap-hb')"), f'Home pressed once for {ms} ms: the app is still there'): p.evaluate("() => document.querySelector('.hb-home')?.click()")
            p.wait_for_timeout(700)  # timing: it has landed
        for at, sel in (('#/you', '.y2-top, .y2-bar'), ('#/start', '.h-start textarea')):
            p.evaluate('(a) => { location.hash = a; }', at)
            p.wait_for_selector(sel, state='attached', timeout=9000)
            p.wait_for_timeout(1300)  # timing: it has come
            every(s, at + ' ' + q)
        s.end('press')
    if OPT.get('press') != 'ready': return
    kinds = sorted(re.sub(r'\.html$', '', f) for f in os.listdir(os.path.join(M.ROOT, 'kit/models')) if f.endswith('.html'))
    for k in kinds:
        try:
            s = phone(b, o, kinds=(k,), init=IPHONE)
            s.seen()
            s.p.locator('.h-ban').first.tap()
            s.p.wait_for_selector('.ap-frame.is-loaded', timeout=9000)
            s.p.wait_for_timeout(1800)  # timing: the app is up
            every(s, k, s.p.frames[-1])
            s.end('press')
        except Exception as e: print('     ', k, 'could not be opened:', str(e)[:140], flush=True)


def seen(b, o):
    """What a phone showed that no move is to blame for (his recording again, "look at every part of the screen", 31 December 2026)."""
    # An app whose top is a colour of its own (Flashcards: one mixed in the page, which the browser says in other words) opens under a strip of that colour.
    s = phone(b, o, dark=True, kinds=('todo', 'flashcards'))
    s.seen()
    s.p.wait_for_timeout(1500)  # timing: the pictures of the apps are taken
    p = s.p
    p.evaluate("""() => { window.__strip = []; (function f() { const e = document.querySelector('.ap.is-strip'); if (e) { const c = getComputedStyle(e).backgroundColor; if (__strip[__strip.length - 1] !== c) __strip.push(c); } requestAnimationFrame(f); })(); }""")
    finger(s, '.h-ban >> nth=0')
    p.wait_for_selector('.ap-frame.is-loaded', timeout=9000)
    p.wait_for_timeout(1200)  # timing: the app is up
    got = p.evaluate('() => __strip')
    yes(len(got) == 1, f'Flashcards opens: the strip over it changes colour under the eye: {got}')
    s.end('strip')
    # The library's cards go out softly where there is more of the list, and nothing lies over them where there is not.
    s = phone(b, o, kinds=('todo', 'budget', 'water', 'weight', 'planner', 'meals'))
    p = s.p
    p.wait_for_selector('.h-ban', timeout=20000)
    p.wait_for_timeout(1200)  # timing: the list has its height
    soft = "() => ['.h-fade:not(.is-foot)', '.h-fade.is-foot'].map((q) => { const e = document.querySelector(q); return e ? +getComputedStyle(e, '::before').opacity : -1; })"
    for y, want in ((0, [0, 1]), (60, [1, 1]), (9999, [1, 0])):
        p.evaluate("(y) => document.querySelector('.h-bans').scrollTo(0, y)", y)
        p.wait_for_timeout(500)  # timing: the edge has come
        got = p.evaluate(soft)
        yes(got == want, f'the library at {y}: its edges over and under the cards are {got}, not {want}')
    # A line under a name never ends in one short word of its own.
    p.evaluate("() => document.querySelector('.h-bans').scrollTo(0, 0)")
    wrap = p.evaluate("() => [...document.querySelectorAll('.h-ban-idea')].every((e) => { const s = getComputedStyle(e); return s.textWrapStyle ? s.textWrapStyle === 'balance' : /balance/.test(s.textWrap || 'balance'); })")
    yes(wrap, 'the lines on the cards are not balanced')
    s.end('edges')
    # Pulled down, the library with the last app on top goes on in that app's colour.
    for dark in (False, True):
        s = phone(b, o, dark=dark, q='lib=2', kinds=('todo', 'flashcards'))
        s.p.wait_for_selector('.lb-hero .lb-shot', timeout=15000)
        s.p.wait_for_timeout(2500)  # timing: its picture is taken
        s.p.evaluate("() => { for (const e of document.querySelector('.lb-scroll').children) e.style.transform = 'translateY(90px)'; }")
        im = s.shot()
        a, z = im.getpixel((20, 40)), im.getpixel((20, 120))
        yes(max(abs(x - y) for x, y in zip(a, z)) < 12, f'pulled down, a band of {a} stands over a picture of {z}')
        s.end('pulled')
    # A tap on the phone shows the next app (since 1 January 2027; before, it wrote the words): the box stays empty and another wish is typed.
    s = phone(b, o, at='#/start')
    p = s.p
    p.wait_for_selector('.h-start .ri-phone', timeout=15000)
    for wait in (900, 2600, 4300):
        p.wait_for_timeout(wait)  # timing: another moment of its round
        try: p.wait_for_function("() => { const t = (document.querySelector('.ri-type')?.textContent || '').trim(); return t.length > 5 && t; }", timeout=20000)
        except Exception:
            yes(False, 'nothing is ever typed on the first screen')
            break
        read, got = p.evaluate("""async () => { const t = document.querySelector('.ri-type').textContent.trim(), e = document.querySelector('.ri-phone'), r = e.getBoundingClientRect(), o = { bubbles: true, cancelable: true, pointerId: 1, isPrimary: true, pointerType: 'touch', button: 0, clientX: r.left + 40, clientY: r.top + 60 };
          e.dispatchEvent(new PointerEvent('pointerdown', o)); e.dispatchEvent(new PointerEvent('pointerup', o)); e.dispatchEvent(new MouseEvent('click', o)); await new Promise((k) => setTimeout(k, 400)); return [t, document.querySelector('.h-start textarea').value]; }""")
        yes(got == '', f'the box says "{read}", and a tap on the phone writes "{got}"')
        try: p.wait_for_function("(was) => { const t = (document.querySelector('.ri-type')?.textContent || '').trim().replace('|', ''); return t.length > 4 && !t.startsWith(was) && !was.startsWith(t); }", arg=read.rstrip('|')[:12], timeout=3500)
        except Exception: yes(False, f'the box says "{read}", and a tap on the phone does not bring the next one')
    ink = p.evaluate("() => getComputedStyle(document.querySelector('.h-start textarea')).caretColor")
    yes(ink == 'rgb(255, 90, 60)', f'the cursor in the box is {ink}')
    s.end('typed')
    print('     seen: the strip, the edges, the pull, the tap and the cursor', flush=True)


# An app in the air is one solid thing with round corners: never see-through over the cards, never a square sheet, never a second phone beside the one on its card,
# whatever it has to show (Julian's recording, 1 January 2027: "it exits as a rectangle and then it clips on, so it's not smooth at all").
AIR = """() => { const o = document.querySelector('.lb-over'); if (!o || o.hasAttribute('data-rest')) return null; let see = 1; for (let p = o; p && p !== document.body; p = p.parentElement) see *= +getComputedStyle(p).opacity;
  const c = document.querySelector('.lb-cover'), a = document.querySelector('.ap-frame.is-loaded, .ap-last'), id = (document.querySelector('.lb-over') && window.__id) || '', s = [...document.querySelectorAll('.lb-under .h-peek')].find((e) => e.closest('[data-tid]')?.dataset.tid === id);
  return { see, round: parseFloat(o.style.borderRadius) || 0, moved: o.getAnimations().some((x) => 'borderTopLeftRadius' in (x.effect.getKeyframes()[0] || {})), cover: c ? +getComputedStyle(c).opacity : 0, app: !!a, twice: !!s && getComputedStyle(s).visibility !== 'hidden' }; }"""


def solid(b, o):
    for what, kind in (('scrolled', 'budget'), ('one with a PIN to put on', 'journal'), ('one that stopped us once', 'todo')):
        s = phone(b, o, kinds=(kind, 'water'), init=f"({GRAB})(); addEventListener('DOMContentLoaded', () => document.documentElement.style.setProperty('--st', '59px'));" + ("if (location.protocol === 'http:' && !window.__once) { window.__once = 1; localStorage.setItem('ev-starting', '[\"todo0\"]'); }" if kind == 'todo' else ''))
        p = s.p
        p.wait_for_selector('.h-ban', timeout=20000)
        id = p.evaluate("(k) => [...document.querySelectorAll('.h-ban')].map((e) => e.dataset.tid).find((x) => x.startsWith(k)) || document.querySelector('.h-ban').dataset.tid", kind)
        p.evaluate('(id) => { window.__id = id; }', id)
        if kind == 'todo': yes(p.locator('.h-peek-still').count() == 1, f'{what}: it is started again at once')
        p.wait_for_timeout(3200)  # timing: the pictures of the apps are taken
        card = f'.h-ban[data-tid="{id}"]'
        for way, sel in (('opening', card), ('closing', '.hb-home')):
            p.evaluate('() => { window.__stop = true; }')
            finger(s, sel)
            p.wait_for_timeout(700)  # timing: the move is held, and everything else has been done
            ends = p.evaluate(f"() => Math.max(0, ...({FLY})().map((a) => a.effect.getComputedTiming().endTime))")
            if not yes(ends > 0, f'{way} {what}: it did not fly'): break
            seen, pics = [], []
            for i in range(12):
                p.evaluate(f"(t) => ({FLY})().forEach((a) => (a.currentTime = Math.min(t, a.effect.getComputedTiming().endTime - 0.01)))", 90 + i * 30)
                seen.append(p.evaluate(AIR))
                pics.append(s.shot())
            seen = [x for x in seen if x]
            M.sheet(f'{way}-{kind}', pics)
            yes(min((x['see'] for x in seen), default=1) > 0.99, f'{way} {what}: the cards show through it')
            yes(all(x['round'] > 20 and not x['moved'] for x in seen), f'{way} {what}: its corners are square, or change on the way, which an iPhone does not draw')
            yes(not any(x['twice'] for x in seen), f'{way} {what}: there are two of it, one in the air and one on its card')
            p.evaluate(f"() => {{ window.__stop = false; ({FLY})().forEach((a) => a.finish()); }}")
            if way == 'opening':
                p.wait_for_selector('.ap-frame.is-loaded', timeout=9000)
                p.wait_for_timeout(4200)  # timing: it has run long enough to be an app like any other
                # (By the app itself: the iPhone's engine has no wheel here.)
                p.query_selector('.ap-frame').content_frame().evaluate("() => { const e = [document.scrollingElement, ...document.querySelectorAll('*')].filter((x) => x.scrollHeight > x.clientHeight + 40 && x.clientHeight > 300 && (x === document.scrollingElement || /auto|scroll/.test(getComputedStyle(x).overflowY))).pop(); if (e) e.scrollTop += 260; }")
                p.wait_for_timeout(300)  # timing: scrolled
        p.wait_for_timeout(1500)  # timing: home
        yes(p.locator('.h-peek-still').count() == 0, f'{what}: its phone on the card is still empty')
        s.end('solid')


ALL = {'pages': pages, 'apps': apps, 'make': make, 'hold': hold, 'remove': remove, 'look': look, 'note': note, 'press': press, 'seen': seen, 'solid': solid}


def main():
    M.serve()
    w, h = map(int, OPT.get('size', '402x874').split('x'))
    with sync_playwright() as pw:
        for engine in (OPT.get('engine') or 'chromium').split(','):
            br = getattr(pw, engine).launch()
            for part in PARTS or ALL:
                ALL[part](br, {'size': (w, h), 'dark': '--dark' in _all, 'tag': engine})
            br.close()
    bad.extend(M.bad)
    print(f'{len(bad)} faults')
    sys.exit(1 if bad else 0)


if __name__ == '__main__': main()
