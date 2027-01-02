#!/usr/bin/env python3
"""The game people play while their app is made (src/ui/keepy.tsx): every tap plays, wherever it lands (23 December 2026, Julian on his
iPhone: "I'm tapping, and it's not going. It's just straight up not working").

  python3 tests/keepy.py                    everything (needs a build in dist/, or DIST=...; about four minutes in one engine)
  python3 tests/keepy.py --engine=webkit    in the iPhone's own engine
  python3 tests/keepy.py --size=375         at one of the two sizes only (grid, person)
  python3 tests/keepy.py --only=grid,feel   only these parts:
      grid      real touches all over the game at 375x667 and 402x874: while the ball waits, in play, just dropped, and while the finished app
                is checked and comes in. Each is answered in the next frame drawn; nothing lies over the game; the page does not zoom, scroll or select
      calm      the same with Reduce Motion
      feel      the same with ?feel=wait,reveal, the ball on its line
      many      two fingers at once, and twelve taps a second: every one counts
      near      a tap by the ball sends it higher than one far away
      person    100 honest taps by somebody watching the ball: how many were ignored, and why. OLD= a build from before to set beside it

The way to the wait, and our server stood in for, are those of tests/feel.py. Nothing here can reach the live app."""
import os, pathlib, re, sys, time

os.environ.setdefault('PORT', '9411')
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import feel as F
import sheets as S
from sheets import PRO, SE, fault, say

# The game stands in the older wait, which only ?wait=0 still shows (everybody's has none: pieces/Uncover.tsx, 23 December 2026).
PLAIN = '?i=t-secret&wait=0'
FEEL = PLAIN + '&feel=wait,reveal'
SIZES = [s for s in (SE, PRO) if F.OPT.get('size', str(s[0])) == str(s[0])]

# Where the ball is, taken from the game's own drawing (the ball is the one thing it moves its pen to), and for every touch what the very
# next frame drawn shows. Added before the page's own scripts; the page is not changed by it.
WATCH = """(() => { if (window !== top) return; const P = CanvasRenderingContext2D.prototype, tr = P.translate, cl = P.clearRect;
  window.__k = { n: 0, ball: null, turn: 1, taps: [], wait: [] };
  const mine = (c) => c.canvas && c.canvas.classList.contains('kp-cv');
  const score = () => { const b = document.querySelector('.kp-score b'); return b ? +b.textContent : null; };
  const now = (c) => { const m = c.getTransform(); return { ...__k.ball, wide: m.a / m.d, score: score() }; };
  P.clearRect = function (...a) { if (mine(this)) __k.n++; return cl.apply(this, a); };
  P.translate = function (x, y) { const r = tr.call(this, x, y); if (mine(this)) { __k.ball = { x, y, w: this.canvas.clientWidth, h: this.canvas.clientHeight }; __k.pen = this; __k.hot = true; } return r; };
  const sc = P.scale; P.scale = function (x, y) { const r = sc.call(this, x, y); if (mine(this) && __k.hot) { __k.hot = false; __k.squash = x; const got = { ...__k.ball, squash: x, score: score() };
      for (const t of __k.wait.splice(0)) { t.after = got; t.ms = performance.now() - t.at; } } return r; };
  addEventListener('pointerdown', (e) => { if (!document.querySelector('.kp-cv') || !__k.ball) return; const on = e.target instanceof Element && !!e.target.closest('.kp'); const over = !!document.querySelector('.jn.is-over');
    const t = { at: performance.now(), x: e.clientX, y: e.clientY, on, over, kind: e.pointerType, before: { ...__k.ball, squash: __k.squash, score: score() }, after: null }; __k.taps.push(t); __k.wait.push(t); }, true);
})()"""
GAME = "() => { const b = document.querySelector('.kp').getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height } }"
HINT = "(document.querySelector('.kp-hint') || {}).textContent || ''"


class Touch:
    """A browser whose pages are phones with a touch screen."""
    def __init__(self, b): self.b = b
    def new_context(self, **k): return self.b.new_context(**{**k, "has_touch": True, "is_mobile": True})


def at_wait(b, size=PRO, query=PLAIN, calm=False):
    """On the wait, with the first of the app come in."""
    p = F.xmas(Touch(b), size=size, query=query, calm=calm, webdriver=False)
    p.page.add_init_script(WATCH)
    p.page.reload()
    p.page.wait_for_selector('#app .scr')
    F.to_wait(p, picks=((0,), (0,)))
    p.f = F.feed(p)
    p.f.push(F.code_of('xmas')[:9000])
    p.page.wait_for_selector('.kp-cv')
    p.page.wait_for_function('() => __k.n > 5')
    p.page.wait_for_timeout(700)  # the step has come in
    return p


def spots(g, nx, ny, side=16):
    """Points over the whole of the game, its corners and the page's own margin beside it too."""
    x0, x1, y0, y1 = g['x'] - side, g['x'] + g['w'] + side, g['y'] + 1, g['y'] + g['h'] - 2
    return [(x0 + (x1 - x0) * i / (nx - 1), y0 + (y1 - y0) * j / (ny - 1)) for j in range(ny) for i in range(nx)]


def judge(t):
    """What was wrong with the answer to a touch, or nothing."""
    a, z = t['before'], t['after']
    if not t['on']: return 'something else took it'
    if not z: return 'no frame was drawn after it'
    if t['over']: return '' if z['squash'] > 1.05 else 'not felt'
    if z['score'] is not None and z['score'] <= a['score'] and z['score'] != 1: return 'no score'  # 1: it dropped in the very same frame, and this is the first of a new game
    top = z['y'] <= max(18, min(28, z['h'] * .13)) + 1
    # tapped less than a hand's breadth under the ceiling it goes up, stops there and is on its way down again before a slow machine looks (24 December 2026)
    if a['y'] <= max(18, min(28, a['h'] * .13)) + 14 and z['squash'] > 0: return ''
    if not (z['y'] < a['y'] or top): return f'the ball did not go up ({a["y"]:.1f} to {z["y"]:.1f})'
    return '' if z['squash'] > 1.05 else 'the ball was not hit'


def results(p):
    """What the touches so far did, once the frame after the last of them is drawn (a busy machine may take a while over one)."""
    return p.page.evaluate("async () => { const t0 = performance.now(); while (__k.wait.length && document.querySelector('.kp-cv') && performance.now() - t0 < 2000) await new Promise((ok) => setTimeout(ok, 10)); const t = __k.taps; __k.taps = []; return t }")
def ready(p): p.page.wait_for_function(f"() => /Tap the ball/.test({HINT})", timeout=9000)
def dropped(p): p.page.wait_for_function(f"() => /Dropped/.test({HINT})", timeout=9000)


def told(where, state, size, want, taps):
    wrong = [(round(t['x']), round(t['y']), judge(t)) for t in taps if judge(t)]
    if len(taps) != want: fault(where, f'{size[0]} wide, {state}: {want} touches, and {len(taps)} reached the page')
    if wrong: fault(where, f'{size[0]} wide, {state}: {len(wrong)} of {want} not answered: {wrong[:4]}')
    return len(taps) - len(wrong)


def all_over(b, where, sizes, query=PLAIN, calm=False):
    good, asked, late = 0, 0, []
    for size in sizes:
        p = at_wait(b, size, query, calm)
        pg, hit = p.page, p.page.touchscreen.tap
        g = pg.evaluate(GAME)
        still = "() => [scrollX, scrollY, visualViewport.scale, visualViewport.offsetTop, ...[...document.querySelectorAll('.scr-body, .jn-step, .kp')].flatMap((e) => [e.scrollTop, e.getBoundingClientRect().top]), String(getSelection())].join()"
        was = pg.evaluate(still)
        over = pg.evaluate("(ps) => ps.filter(([x, y]) => { const e = document.elementFromPoint(x, y); return !e || !e.closest('.kp') }).length", spots(g, 25, 15))
        if over: fault(where, f'{size[0]} wide: something lies over {over} of 375 points of the game')
        ta = pg.evaluate("() => getComputedStyle(document.querySelector('.kp')).touchAction")
        if ta != 'none': fault(where, f'{size[0]} wide: the browser may still take a touch for a zoom or a pull (touch-action {ta})')
        n = 0
        for x, y in spots(g, 4, 3):  # waiting for the first tap
            ready(p); hit(x, y); pg.wait_for_timeout(60); n += 1
        t = results(p); good += told(where, 'waiting', size, n, t); late += t
        n = 0
        for x, y in spots(g, 4, 3):  # just dropped (the first touch puts it in play)
            if not pg.evaluate("() => +(document.querySelector('.kp-score b') || {}).textContent"): ready(p); hit(g['x'] + g['w'] / 2, g['y'] + g['h'] / 2); pg.wait_for_timeout(60); results(p)
            dropped(p); hit(x, y); pg.wait_for_timeout(60); n += 1
            t = results(p); good += told(where, 'just dropped', size, 1, t); late += t
        ready(p); hit(g['x'] + g['w'] / 2, g['y'] + g['h'] / 2); pg.wait_for_timeout(60); results(p)
        m = 0
        for x, y in spots(g, 7, 5):  # in play
            hit(x, y); pg.wait_for_timeout(110); m += 1
        t = results(p); good += told(where, 'in play', size, m, t); late += t
        asked += 12 + n + m
        # Whole points: the sheet comes to rest over its last hundredths of a point (25 December 2026: 76.058 became 76, and nothing had moved).
        whole = lambda seen: [round(float(x)) if re.fullmatch(r'-?[\d.]+', x) else x for x in str(seen).split(',')]
        if whole(pg.evaluate(still)) != whole(was): fault(where, f'{size[0]} wide: the page moved, grew or was selected: {was} became {pg.evaluate(still)}')
        # The app comes in, is checked, and opens: taps all the way to the last moment.
        p.f.push(F.code_of('xmas')[9000:]); p.f.end()
        pg.wait_for_function("() => /Opening/.test((document.querySelector('.q-ask') || {}).textContent || '')")
        results(p); t, k, end = [], 0, time.time() + 40
        while time.time() < end and pg.evaluate("() => !!document.querySelector('.kp-cv') && !location.hash.startsWith('#/t/')"):
            x, y = spots(g, 7, 5)[k * 11 % 35]; hit(x, y); k += 1; pg.wait_for_timeout(70)
        # The last of them may land as the next screen takes over: only those with the game still drawn count.
        t = [x for x in results(p) if x['on']]
        while t and not t[-1]['after']: t.pop()
        if len(t) < 3: fault(where, f'{size[0]} wide: only {len(t)} touches fell while the app came in')
        good += told(where, 'the app coming in', size, len(t), t); asked += len(t); late += t
        p.done(where)
        p.ctx.close()
    ms = sorted(t['ms'] for t in late if t['after'])
    say(f'{where}: {good} of {asked} touches answered in the next frame drawn ({ms[len(ms) // 2]:.0f} ms in the middle, {ms[int(len(ms) * .95)]:.0f} ms for 95 in 100), at {" and ".join(f"{s[0]}x{s[1]}" for s in sizes)}')


def part_grid(b): all_over(b, 'grid', SIZES)
def part_calm(b): all_over(b, 'calm', (SE,), calm=True)
def part_feel(b): all_over(b, 'feel', (PRO,), FEEL)


def part_many(b):
    p = at_wait(b)
    pg, g = p.page, p.page.evaluate(GAME)
    cx, cy = g['x'] + g['w'] / 2, g['y'] + g['h'] / 2
    if S.ENGINE == 'chromium':  # two real fingers
        c = p.ctx.new_cdp_session(pg)
        two = [{'x': g['x'] + 20, 'y': g['y'] + 30, 'id': 1}, {'x': g['x'] + g['w'] - 20, 'y': g['y'] + g['h'] - 20, 'id': 2}]
        for _ in range(5):
            c.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': two[:1]})
            c.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': two})
            for d in (20, 60, 100): c.send('Input.dispatchTouchEvent', {'type': 'touchMove', 'touchPoints': [{**two[0], 'x': two[0]['x'] + d}, {**two[1], 'x': two[1]['x'] - d}]})
            c.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []})
            pg.wait_for_timeout(90)
        how = 'two fingers pinching'
    else:  # this engine's test driver has one finger: the second is an event of its own
        for _ in range(5):
            pg.evaluate("([a, b]) => [a, b].forEach(([x, y], i) => document.elementFromPoint(x, y).dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, clientX: x, clientY: y, pointerId: 50 + i, pointerType: 'touch', isPrimary: !i })))", [[g['x'] + 20, g['y'] + 30], [g['x'] + g['w'] - 20, g['y'] + g['h'] - 20]])
            pg.wait_for_timeout(90)
        how = 'two fingers (sent as events)'
    t = results(p)
    if len(t) != 10 or any(x['after']['score'] <= x['before']['score'] for x in t): fault('many', f'{how}: {len(t)} of 10 reached the game, the score went to {t[-1]["after"]["score"] if t else 0}')
    ready(p); results(p)
    t0 = time.time()
    for i in range(24):
        pg.touchscreen.tap(cx + (i % 5 - 2) * 70, cy + (i % 3 - 1) * 50)
        pg.wait_for_timeout(max(0, (i + 1) * 83 - (time.time() - t0) * 1000))
    t = results(p)
    if len(t) != 24 or t[-1]['after']['score'] < 24: fault('many', f'twelve taps a second: {len(t)} of 24 came, the score is {t[-1]["after"]["score"]}')
    if pg.evaluate('visualViewport.scale') != 1: fault('many', 'the page zoomed')
    p.done('many'); p.ctx.close()
    say(f'many: {how}, and 24 taps at {24 / (time.time() - t0):.0f} a second or more: every one counts, and the page does not zoom')


def part_near(b):
    p = at_wait(b)
    pg = p.page
    rose = {}
    for name in ('near', 'far'):
        ready(p)
        k, g = pg.evaluate('__k.ball'), pg.evaluate(GAME)
        dropped_from = k['h'] - 10 - max(18, min(28, k['h'] * .13))
        pg.touchscreen.tap(g['x'] + g['w'] / 2, g['y'] + k['y']); dropped(p)  # it lies on the floor: room to rise
        k = pg.evaluate('__k.ball')
        pg.evaluate("() => { window.__top = 1e9; const go = () => { __top = Math.min(__top, __k.ball.y); requestAnimationFrame(go) }; go() }")
        pg.touchscreen.tap(g['x'] + (k['x'] if name == 'near' else 2 if k['x'] > k['w'] / 2 else k['w'] - 2), g['y'] + (k['y'] if name == 'near' else 2))
        pg.wait_for_timeout(500)
        rose[name] = dropped_from - pg.evaluate('__top')
    if not rose['near'] > rose['far'] + 20 or rose['far'] < 30: fault('near', f'it rose {rose}')
    p.done('near'); p.ctx.close()
    say(f'near: from the floor, a tap on the ball lifts it {rose["near"]:.0f} points, one from the far corner {rose["far"]:.0f}')


# Somebody playing in earnest. They look at the ball and tap when it is coming down and past the middle, or a moment after they see it lying
# there. The finger lands 150 ms (give or take 40) after they aimed, where the ball was when they aimed, give or take 17 points each way (3 mm).
# The dice are the same every time.
PERSON = """(count) => new Promise((ok) => { let s = 20261223; const rnd = () => ((s = (s * 1103515245 + 12345) % 2147483648) / 2147483648), norm = () => Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(2 * Math.PI * rnd());
  const out = { taps: 0, far: 0, down: 0 }, box = document.querySelector('.kp'); let aim = null, y0 = null, rest = 0;
  const go = () => { const b = __k.ball, t = performance.now(); if (out.taps >= count) return ok(out);
    if (aim) { if (t >= aim.at) { const g = box.getBoundingClientRect(), lay = /Dropped/.test((document.querySelector('.kp-hint') || {}).textContent || '');
          const x = Math.max(1, Math.min(g.right - 1, g.left + aim.x)), y = Math.max(g.top + 1, Math.min(g.bottom - 1, g.top + aim.y));
          document.elementFromPoint(x, y).dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, clientX: x, clientY: y, pointerId: 7, pointerType: 'touch', isPrimary: true }));
          out.taps++; aim = null; rest = t + 180; const tap = __k.taps[__k.taps.length - 1]; const seen = () => { if (!tap.after) return requestAnimationFrame(seen); if (!(tap.after.squash > 1.05)) out[lay ? 'down' : 'far']++; }; seen(); } }
    else if (t > rest) { const falls = y0 !== null && b.y > y0 + .5, lies = y0 !== null && Math.abs(b.y - y0) < .5 && b.y > b.h * .6, waits = /Tap the ball/.test((document.querySelector('.kp-hint') || {}).textContent || '');
      if ((falls && b.y > b.h * .45) || lies || waits) aim = { at: t + Math.max(60, 150 + 40 * norm()), x: b.x + 17 * norm(), y: b.y + 17 * norm() }; }
    y0 = b.y; requestAnimationFrame(go); };
  go(); })"""


def part_person(b):
    said = {}
    for name, there in (('before', S.OLD), ('now', S.DIST)):
        if not there: continue
        for size in SIZES:
            p = at_wait_old(b, size) if name == 'before' else at_wait(b, size)
            r = p.page.evaluate(PERSON, 100)
            said[name, size[0]] = r
            if name == 'now' and r['far'] + r['down']: fault('person', f'{size[0]} wide: {r["far"] + r["down"]} of 100 honest taps were ignored: {r}')
            p.ctx.close()
    for (name, w), r in said.items(): print(f'  {name}, {w} wide: {r["far"] + r["down"]} of {r["taps"]} ignored ({r["far"]} too far from where the ball had got to, {r["down"]} just after a drop)', flush=True)
    say('person: none of 100 honest taps is ignored')


def at_wait_old(b, size):
    """The same, in the build from before (OLD=), which is served beside this one."""
    base = S.BASE
    try:
        S.BASE = base + 'old/'
        return at_wait(b, size)
    finally: S.BASE = base


PARTS = {'grid': part_grid, 'calm': part_calm, 'feel': part_feel, 'many': part_many, 'near': part_near, 'person': part_person}


def main():
    from playwright.sync_api import sync_playwright
    only = [x for x in F.OPT.get('only', '').split(',') if x]
    if not (S.DIST / 'index.html').exists(): sys.exit(f'no build in {S.DIST}')
    S.serve()
    with sync_playwright() as pw:
        b = getattr(pw, S.ENGINE).launch()
        for name, part in PARTS.items():
            if only and name not in only: continue
            S.BEFORE, t = len(S.bad), time.time()
            try: part(b)
            except Exception as x:
                import traceback
                fault(name, 'the test itself stopped: ' + str(x).split('\n')[0][:260])
                print('  where:', [(pathlib.Path(f.filename).name, f.lineno) for f in traceback.extract_tb(x.__traceback__) if '/tests/' in f.filename], '\n  log:', str(x)[:1800].replace('\n', ' | '), flush=True)
                for c in b.contexts[-1:]:
                    for pg in c.pages[-1:]:
                        try: print('  page:', pg.evaluate("() => ({ at: location.hash, seen: document.visibilityState, box: [...document.querySelectorAll('textarea')].map((e) => [e.className, e.value, e.getBoundingClientRect().top | 0]), sends: [...document.querySelectorAll('.h-send')].map((e) => [e.outerHTML.slice(0, 120), JSON.stringify(e.getBoundingClientRect())]), moving: document.getAnimations().length, text: document.getElementById('app').innerText.slice(0, 500) })"), flush=True)
                        except Exception as y: print('  page: no answer,', str(y)[:200], flush=True)
            if os.environ.get('TIMES'): print(f'    ({name}: {time.time() - t:.0f} s)', flush=True)
        b.close()
    print(f'KEEPY in {S.ENGINE}: {len(S.bad)} fault(s)')
    print('EXIT', 1 if S.bad else 0)
    sys.stdout.flush()
    os._exit(1 if S.bad else 0)


if __name__ == '__main__':
    main()
