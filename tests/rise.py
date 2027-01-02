#!/usr/bin/env python3
"""The first screen's show (29 December 2026; src/lib/rise.ts): one whole iPhone, a wish that types itself, and the app it becomes.

  npm run build && python3 tests/rise.py [parts] [--engine=webkit|chromium]

  still   with nothing moving (as every other test sees it): one whole phone, inside the screen, one box, and no more than that to look at
  made    each app put together again from its parts is there on the phone, its pictures are light, and none is about the body
  opens   the things come out from behind the phone once, and it is never black
  show    the wish is typed, sent and becomes the app; the phone is never empty; only place, size and see-through move, so the phone's chip can carry it;
          no long task on a machine four times slower; nothing is left behind after three apps
  hands   writing stops it at any moment, what they write brings the app of that kind, a swipe the next one, a tap puts the words in the box, an arrow
          pressed with an empty box as well, and it goes on when they have left it alone
  calm    with less motion nothing flies: one app gives way to the next"""
import io, json, os, re, sys

ARGS = [a for a in sys.argv[1:] if not a.startswith('--')]
OPT = dict(a[2:].split('=', 1) if '=' in a else (a[2:], '1') for a in sys.argv[1:] if a.startswith('--'))
sys.argv = sys.argv[:1]
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
os.environ.setdefault('PORT', '9641')
sys.path.insert(0, HERE)
import first as F  # noqa: E402
from serve import serve  # noqa: E402
from PIL import Image  # noqa: E402
from playwright.sync_api import sync_playwright  # noqa: E402

DIST = os.environ.get('DIST') or os.path.join(ROOT, 'dist')
bad = []
CUTS = json.loads(open(os.path.join(ROOT, 'src/lib/rise-cuts.ts')).read().split('RiseCut> = ', 1)[1].rsplit(';', 1)[0])
SRC = open(os.path.join(ROOT, 'src/lib/rise.ts')).read()
WORDS = {k: w for k, w in re.findall(r"  app\('(\w+)', '([^']+)'", SRC)}


def yes(ok, what):
    if not ok:
        bad.append(what)
        print('  FAULT ', what, flush=True)
    return ok


def open_(b, w=393, h=852, moving=True, **k):
    return F.Screen(b, None, w, h, extra=('&moves=1' if moving else '') + '&apple=1', age='adult', top=(20 if h < 700 else 59) if b.browser_type.name == 'chromium' else 0, foot=0 if h < 700 else 34, **k)


on = lambda s: s.p.locator('.ri').get_attribute('aria-label').split(': ')[1]
KEYS = "() => { const o = new Set(); document.getAnimations().forEach((a) => { if (a.id !== 'rise') return; for (const k of a.effect.getKeyframes()) for (const p in k) if (!['offset', 'computedOffset', 'easing', 'composite', 'transform', 'opacity'].includes(p)) o.add(p); if (/linear\\(|steps/.test(a.effect.getTiming().easing)) o.add(a.effect.getTiming().easing) }); return [...o] }"


# From the first picture on: how far the phone reaches into the words, and every height it has had.
FIRST = "window.__p = []; (function f() { const a = document.querySelector('.ri-phone'), m = document.querySelector('.h-make'); if (a && m) { const r = a.getBoundingClientRect(); window.__p.push([r.height, r.bottom - m.getBoundingClientRect().top, [document.querySelector('.h-ri'), ...document.querySelectorAll('.h-ri > *, .h-ri .scr-body > *, .h-ri .h-ask > *, .h-ri .h-foot > *')].map((e) => (e.className || e.tagName).toString().slice(0, 24) + ' ' + Math.round(e.getBoundingClientRect().height)).join(', ')]); } requestAnimationFrame(f); })()"


def still(b):
    for w, h in ((375, 667), (393, 852), (440, 956)):
        s = open_(b, w, h, moving=False)
        r = s.p.evaluate("() => { const q = (e) => { const r = document.querySelector(e).getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom] }; return { phone: q('.ri-phone'), top: q('.h-top'), make: q('.h-make'), box: q('.h-ask'), n: document.querySelectorAll('.h-start button:not(.k-mic)').length, chips: document.querySelectorAll('.h-chip').length, app: q('.ri-app') } }")
        p = r['phone']
        yes(p[0] > 0 and p[2] < w and p[1] >= r['top'][3] - 4 and p[3] <= r['make'][1] + 2, f'{w}x{h}: the phone is not whole between the name and the words: {r}')
        yes(abs((p[3] - p[1]) / (p[2] - p[0]) - 149.6 / 71.5) < 0.01, f'{w}x{h}: the phone is not the shape of an iPhone')
        yes((p[3] - p[1]) > h * 0.5, f'{w}x{h}: the phone is only {(p[3] - p[1]) / h:.0%} of the screen')
        yes(r['box'][3] < h - 8, f'{w}x{h}: the box runs off the foot')
        yes(r['chips'] == 0 and r['n'] <= 3, f'{w}x{h}: {r["n"]} buttons and {r["chips"]} ideas before anybody has touched it')
        s.ctx.add_init_script(FIRST)
        s.p.reload()
        s.p.wait_for_function('() => window.__p.length > 30')
        seen = s.p.evaluate('window.__p')
        yes(max(x[1] for x in seen) <= 2, f'{w}x{h}: as it opens the phone lies {max(x[1] for x in seen):.0f} points over the words')
        yes(max(x[0] for x in seen) - min(x[0] for x in seen) < 1, f'{w}x{h}: the phone changes its size as the screen opens, from {seen[0][0]:.0f} to {seen[-1][0]:.0f}; first {seen[0][2]}; at last {seen[-1][2]}')
        yes(s.p.evaluate("() => !document.getAnimations().some((a) => a.id === 'rise')"), 'it moves in a test that did not ask for it')
        s.ctx.close()


def made(b):
    us = [k for k in CUTS if k.endswith('-us')]  # the same app as an American has it: dollars, its dates, its words
    yes(us == [k + '-us' for k in ('shopping', 'savings', 'planner', 'chores', 'countdown') if k + '-us' in us] and len(us) == 5, f'an American phone has pictures of its own for {us}')
    for k in us:
        for e, most in (('', 40), ('-p', 200)):
            kb = os.path.getsize(os.path.join(ROOT, f'public/rise/{k}{e}.webp')) / 1024
            yes(kb < most, f'{k}{e}.webp is {kb:.0f} KB')
    yes([k for k in CUTS if k not in us] == list(WORDS), f'the pictures and the wishes are not the same apps: {list(CUTS)} {list(WORDS)}')
    for k, w in WORDS.items():
        yes(len(w) <= 27, f'“{w}” does not fit the box on a small iPhone')
        yes(not re.search(r'calorie|weight|period|fast|quit|sleep|pregnan|vap|water|skin|medit', w), f'“{w}” is about the body')
        for e, most in (('', 40), ('-p', 200)):
            kb = os.path.getsize(os.path.join(ROOT, f'public/rise/{k}{e}.webp')) / 1024
            yes(kb < most, f'{k}{e}.webp is {kb:.0f} KB')
    for t in re.findall(r"\['(\w+)', -?\d+", SRC):
        yes(os.path.exists(os.path.join(ROOT, f'public/rise/t-{t}.webp')), f'there is no picture of {t}')
    s = open_(b, 375, 667, moving=False)  # the box holds the longest wish on one line, beside the microphone
    for w in WORDS.values():
        r = s.p.evaluate("(w) => { const e = document.querySelector('.ri-type'); e.style.display = 'block'; e.textContent = w; const r = document.createRange(); r.selectNodeContents(e); const m = document.querySelector('.k-mic, .h-send').getBoundingClientRect(); return [r.getBoundingClientRect().right, m.left] }", w)
        yes(r[0] <= r[1] + 4, f'“{w}” runs into the microphone by {r[0] - r[1]:.0f}')
    s.ctx.close()


def american(b):
    """What is on the phone and what is asked for, on a phone from the United States and on a British one (30 December 2026)."""
    for lang, tail, wish in (('en-US', '-us', 'savings goal for Portugal'), ('en-GB', '', 'savings pot for Portugal')):
        s = open_(b, 375, 667, moving=False)
        s.ctx.add_init_script(f"for (const [k, v] of [['language', '{lang}'], ['languages', ['{lang}']]]) Object.defineProperty(navigator, k, {{ get: () => v }})")
        s.p.reload()
        s.p.wait_for_selector('.ri-app')
        got = s.p.evaluate("() => [...document.querySelectorAll('.ri img')].map((i) => i.src).concat([...document.querySelectorAll('.ri *')].map((e) => getComputedStyle(e).backgroundImage)).join(' ')")
        yes(f'rise/shopping{tail}.webp' in got or f'rise/shopping{tail}-p.webp' in got, f'{lang}: the first picture is not its own: {re.findall(r"rise/shopping[^)]*", got)[:2]}')
        r = s.p.locator('.ri-phone').bounding_box()
        s.p.mouse.move(r['x'] + r['width'] * 0.7, r['y'] + 120)
        s.p.mouse.down()
        s.p.mouse.move(r['x'] + r['width'] * 0.2, r['y'] + 122, steps=5)
        s.p.mouse.up()
        s.p.wait_for_timeout(700)  # timing: the change of pictures
        yes(on(s) == wish, f'{lang}: the second wish is “{on(s)}”')
        s.ctx.close()


# How far each thing is from its place, picture by picture, from the first on.
THINGS = "window.__t = []; (function f() { const a = [...document.querySelectorAll('.ri-thing')].map((e) => Math.round(Math.abs(new DOMMatrix(getComputedStyle(e).transform).m41))); if (a.length) window.__t.push([performance.now(), a]); if (window.__t.length < 200) requestAnimationFrame(f); })()"


def opens(b):
    s = open_(b)
    s.ctx.add_init_script(THINGS)
    s.p.reload()
    s.p.wait_for_function('() => window.__t.length > 1 && window.__t[window.__t.length - 1][0] - window.__t[0][0] > 1250')  # they are out by then, and the next app is not there yet: by the clock, as the cloud's WebKit draws fewer pictures a second
    seen = s.p.evaluate('window.__t.filter((x) => x[0] - window.__t[0][0] <= 1250).map((x) => x[1])')
    yes(min(seen[0]) > 40, f'the things stand beside the phone before they come out from behind it: {seen[0]}')
    for k in range(len(seen[0])):
        out = next((i for i, x in enumerate(seen) if len(x) > k and x[k] < 2), None)
        yes(out is not None and all(x[k] < 30 for x in seen[out:]), f'thing {k + 1} goes in again after it has come out, or never comes: {[x[k] for x in seen]}')
    yes(s.p.evaluate("() => getComputedStyle(document.querySelector('.ri-bare')).backgroundColor") not in ('rgba(0, 0, 0, 0)', 'rgb(0, 0, 0)'), 'the phone is black until its picture is unpacked')
    s.ctx.close()


def show(b):
    s = open_(b)
    if b.browser_type.name == 'chromium':
        s.ctx.new_cdp_session(s.p).send('Emulation.setCPUThrottlingRate', {'rate': 4})
        s.p.evaluate("() => { window.__long = []; new PerformanceObserver((l) => l.getEntries().forEach((e) => window.__long.push(Math.round(e.duration)))).observe({ entryTypes: ['longtask'] }) }")
    seen, empty, typed = [], 0, set()
    other = set()
    for _ in range(170):
        r = s.p.evaluate("() => ({ apps: [...document.querySelectorAll('.ri-app')].map((a) => getComputedStyle(a.querySelector('.ri-bare')).opacity + ' ' + [...a.querySelectorAll('.ri-flood')].map((f) => new DOMMatrix(getComputedStyle(f).transform).a)), t: document.querySelector('.ri-type').textContent, dots: document.querySelectorAll('.ri-dot').length })")
        a = on(s)
        if not seen or seen[-1] != a:
            seen.append(a)
            other |= set(s.p.evaluate(KEYS))
        typed.add(r['t'])
        empty += not r['apps']
        s.p.wait_for_timeout(90)  # timing: a look every so often at a show that runs by the clock
    all_ = list(WORDS.values())
    yes(len(seen) >= 3 and seen == all_[:len(seen)], f'the apps did not come one after another in 15 seconds: {seen}')
    yes({all_[1][:-3], all_[1]} & typed and len([t for t in typed if t]) > 12, f'the wish is not typed letter by letter: {sorted(typed)[:8]}')
    yes(not empty, 'the phone was empty')
    yes(not other, f'something moves that the phone’s chip cannot carry: {other}')
    if b.browser_type.name == 'chromium':
        print("     stops of over 50 ms:", s.p.evaluate("window.__long"), flush=True) or yes(not [x for x in s.p.evaluate('window.__long') if x > 90], f'the page stood still: {s.p.evaluate("window.__long")} ms')
    s.p.locator('.h-box').click()
    s.p.wait_for_timeout(3000)  # timing: longer than one change takes, and then nothing may be left of it
    n = s.p.evaluate("() => ['.ri-app', '.ri-things', '.ri-dot', '.ri-spread'].map((q) => document.querySelectorAll(q).length)")
    yes(n == [1, 1, 0, 0], f'left behind once it has stopped (apps, things, dots, colours): {n}')
    yes(not s.errors, f'errors: {s.errors[:3]}')
    s.ctx.close()


def until(s, js, most=6000):
    """Waits for the thing itself; what is not so by then is found by the check after it."""
    try: s.p.wait_for_function(js, timeout=most)
    except Exception: pass


def hands(b):
    # Written into at many moments of a change: it never starts another by itself, what is there is whole, and the page has its colour.
    for wait in (300, 900, 1250, 1500, 1800, 2300, 3400):
        s = open_(b)
        s.p.wait_for_timeout(wait)  # timing: the moment it is stopped at is what is tested
        s.p.locator('.h-start .h-box').click()
        s.p.wait_for_timeout(1900)  # timing: longer than one change takes: everything must have come to rest by then
        was = on(s)
        r = s.p.evaluate("() => { const a = document.querySelectorAll('.ri-app'); const bits = [...a[0].querySelectorAll('.ri-bit')]; return { n: a.length, bare: getComputedStyle(a[0].querySelector('.ri-bare')).opacity, live: !!document.querySelector('.ri-live'), chips: document.querySelectorAll('.h-chip').length, send: getComputedStyle(document.querySelector('.h-send')).transform, page: document.querySelector('.ri-page').style.backgroundColor, type: document.querySelector('.ri-type').textContent, see: bits.filter((e) => getComputedStyle(e).opacity === '1').length } }")
        yes(r['n'] == 1 and r['bare'] == '1' and r['see'] >= 5 and not r['live'] and r['chips'] == 4 and not r['type'] and r['send'] in ('none', 'matrix(1, 0, 0, 1, 0, 0)'), f'stopped after {wait} ms: {r}')
        s.p.wait_for_timeout(2500)  # timing: it must not go on by itself in this time
        yes(on(s) == was, f'stopped after {wait} ms, it went on by itself')
        yes(not s.errors, f'errors: {s.errors[:3]}')
        s.ctx.close()
    # Written and sent at once: the app of those words is on its way when the screen goes, and must not come to a screen that is gone (29 December 2026).
    s = open_(b)
    s.p.evaluate("() => { const go = HTMLImageElement.prototype.decode; HTMLImageElement.prototype.decode = function () { return new Promise((r) => { const look = () => (document.querySelector('.h-start') ? setTimeout(look, 30) : r()); look(); }).then(() => go.call(this)); }; }")
    s.p.locator('.h-start .h-box').fill('a log of books')
    s.p.locator('.h-start .h-send').click()
    until(s, "() => !document.querySelector('.h-start')")
    s.p.wait_for_timeout(600)  # timing: the pictures come only now, to a screen that is gone
    yes(not s.errors, f'left while the next app was being fetched: {s.errors[:3]}')
    s.ctx.close()
    s = open_(b)
    s.p.wait_for_timeout(500)  # timing: somebody writes while the first wish is still being typed
    s.p.locator('.h-start .h-box').press_sequentially('books', delay=30)
    s.p.wait_for_timeout(2600)  # timing: the app of what is written comes only once the writing has stopped, and takes a change's time
    yes(on(s) == WORDS['books'], f'“books” brings {on(s)}')
    s.p.locator('.h-start .h-box').fill('')
    s.p.evaluate('() => document.activeElement.blur()')
    s.p.wait_for_timeout(5200)  # timing: left alone, the next one comes by the clock
    yes(on(s) != WORDS['books'], 'left alone again, it does not go on')
    # A swipe, a tap, and the arrow with nothing written.
    was = on(s)
    p = s.p.locator('.ri-phone').bounding_box()
    x, y = p['x'] + p['width'] / 2, p['y'] + p['height'] / 2
    s.p.evaluate("""([x, y]) => { const e = document.querySelector('.ri-screen'); const f = (t, x) => e.dispatchEvent(new PointerEvent(t, { bubbles: true, pointerId: 9, clientX: x, clientY: y, pointerType: 'touch' })); f('pointerdown', x); f('pointermove', x + 12); f('pointermove', x + 90); f('pointerup', x + 90) }""", [x, y])
    s.p.wait_for_timeout(1500)  # timing: a change's time after the swipe
    all_ = list(WORDS.values())
    yes(all_.index(on(s)) in ((all_.index(was) - 1) % 8, all_.index(was)), f'a swipe back from {was} brings {on(s)}')
    yes(s.p.evaluate("() => document.querySelector('.ri').style.getPropertyValue('--ri-dx')") == '0.0px', 'the phone does not come back after a swipe')
    # A tap goes to the next one (Julian's recording, 1 January 2027, 5:20), and never writes in the box or over what stands there.
    was = on(s)
    s.p.touchscreen.tap(x, y)
    s.p.wait_for_timeout(1500)  # timing: a change's time after the tap
    yes(all_.index(on(s)) in ((all_.index(was) + 1) % 8, (all_.index(was) + 2) % 8), f'a tap on the phone goes from {was} to {on(s)}')
    yes(s.p.locator('.h-start .h-box').input_value() == '', 'a tap on the phone writes in the box')
    s.p.wait_for_timeout(1300)  # timing: until a wish is half typed
    s.p.evaluate("() => document.querySelector('.h-start .h-send').click()")
    until(s, "() => document.querySelector('.h-start .h-box').value !== ''")
    yes(s.p.locator('.h-start .h-box').input_value() in all_ and s.p.locator('.h-start').count() == 1, 'the arrow pressed over a wish that types itself does not put it in the box')
    s.p.evaluate("() => document.querySelector('.h-start .h-send').click()")
    until(s, "() => !document.querySelector('.h-start')")
    yes(s.p.locator('.h-start').count() == 0, 'and pressed again, it does not make it')
    yes(not s.errors, f'errors: {s.errors[:3]}')
    s.ctx.close()


def caught(b):
    """A finger swipes while our full stop is in the air: it is called back, and the app that was on show gives way to the one before it, whole."""
    s = open_(b)
    all_ = list(WORDS.values())
    r = s.p.evaluate("""async () => { const raf = () => new Promise((k) => requestAnimationFrame(k)), name = () => document.querySelector('.ri').getAttribute('aria-label').split(': ')[1]; let was = name(); const t = performance.now();
      while (!document.querySelector('.ri-dot') && performance.now() - t < 20000) { was = name(); await raf(); }
      for (let n = 0; n < 6; n++) await raf();
      const e = document.querySelector('.ri-screen'), f = (k, x) => e.dispatchEvent(new PointerEvent(k, { bubbles: true, pointerId: 9, clientX: x, clientY: 300, pointerType: 'touch' }));
      const flew = !!document.querySelector('.ri-dot'); f('pointerdown', 100); f('pointermove', 112); f('pointermove', 190); f('pointerup', 190); let dots = 0, empty = 0;
      const u = performance.now(); while (performance.now() - u < 1100) { await raf(); dots += document.querySelectorAll('.ri-dot').length; const a = [...document.querySelectorAll('.ri-app')]; if (!a.some((x) => +getComputedStyle(x.querySelector('.ri-bare')).opacity > 0.99)) empty++; }
      for (let n = 0; n < 60 && document.querySelectorAll('.ri-app').length > 1; n++) await raf();
      return { was, flew, dots, empty, now: name(), n: document.querySelectorAll('.ri-app').length, send: getComputedStyle(document.querySelector('.h-send')).transform }; }""")
    yes(r['flew'] and not r['dots'] and not r['empty'] and r['n'] == 1 and all_.index(r['now']) == (all_.index(r['was']) - 1) % 8 and r['send'] in ('none', 'matrix(1, 0, 0, 1, 0, 0)'), f'a swipe back while our full stop flies: {r}')
    yes(not s.errors, f'errors: {s.errors[:3]}')
    s.ctx.close()


def calm(b):
    s = open_(b, calm=True)
    dots = False
    for _ in range(80):
        dots = dots or s.p.locator('.ri-dot').count() > 0 or s.p.evaluate("() => document.getAnimations().some((a) => a.id === 'rise' && a.effect.getKeyframes().some((k) => 'transform' in k))")
        s.p.wait_for_timeout(80)  # timing: a look every so often at a show that runs by the clock
    yes(not dots, 'with less motion something still flies')
    yes(on(s) == list(WORDS.values())[1], f'with less motion the next app does not come: {on(s)}')
    s.ctx.close()


PARTS = {'still': still, 'made': made, 'american': american, 'opens': opens, 'show': show, 'hands': hands, 'caught': caught, 'calm': calm}
if __name__ == '__main__':
    serve(DIST, F.PORT)
    with sync_playwright() as pw:
        for e in [OPT['engine']] if OPT.get('engine') else ['chromium', 'webkit']:
            b = getattr(pw, e).launch()
            for n in ARGS or PARTS:
                print(e, n, flush=True)
                PARTS[n](b)
            b.close()
    print('\n' + (f'{len(bad)} faults' if bad else 'The first screen’s show holds.'))
    sys.exit(bool(bad))
