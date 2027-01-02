#!/usr/bin/env python3
"""Every move between screens, frame by frame, with the animations on (23 December 2026). Until then no test had seen one: the router does
not move for a browser that is driven by a test, unless its link says ?moves=1, which only this does (src/lib/router.ts).

  npm run build && python3 tests/moves.py              everything, in the iPhone's engine and in Chrome's, light and dark
  python3 tests/moves.py screens sheets steps          any of the parts
      --engine=webkit|chromium   one engine            --size=402x874     one size
      --light | --dark                                 --quick            one size, light in one engine and dark in the other
      --dist=DIR                 another build         --shots=DIR        a sheet of the frames of every move
      --only=WORDS               only the moves whose name holds one of these (screens), or only these of our apps (tops)

  screens   from each screen to the next and back. The browser's own pictures of the two are stopped and moved on by hand, 24 ms at a time:
              - it begins with the screen that was there (not with the next one, up a moment before it moves)
              - it ends with everything there: what is drawn once it has landed is what is there two seconds later
              - no frame is unlike both its neighbours (a flash), and nothing goes back the way it came
              - two pages are half see-through over each other for a tenth of a second at most, and the bare page never shows through
  apple     the same in the App Store version, where more than one part of the page listens for the address
  grow      an app out of its card and back into it (screens/Lib2.tsx), a frame at a time on a clock that is moved on by hand: Calories, Weight, Budget and
            Water, and each look of the library. On no frame is a number of the app there twice: what is seen is wholly the card's picture or
            wholly the app's page, never one through the other; the two have the main thing in the same place; the box only ever grows, or shrinks;
            it begins as the screen that was there and ends as the one that comes
  swipe     a screen the phone's own swipe has already moved is not moved again
  over      a second move begun in the middle of the first: it turns round where it is, and the last one asked for is where it ends; and a tap while they move
            is heard
  sheets    every sheet comes and goes the way it should: no step back, nothing of another size after it has landed
  steps     the steps of making an app: the page is never empty between two of them
  made      from the wait to the app that has just been made: it is there soon after the page is
  remove    a card taken out of the library: the ones under it glide up and stay
  stills    the picture of an app is there on the next visit, goes with its app, and does nothing
  tops      the drawn phones: the app starts near the top, and no letter or mark of it lies under a round corner
  time      how long the slowest frame of each move is here, and what filled it (told, never a fault: this is not a phone)
"""
import functools, http.server, io, json, os, re, socketserver, sys, threading, time

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
ARGS = [a for a in sys.argv[1:] if not a.startswith('--')]
OPT = dict(a[2:].split('=', 1) if '=' in a else (a[2:], '1') for a in sys.argv[1:] if a.startswith('--'))
sys.argv = sys.argv[:1]
sys.path.insert(0, HERE)
import feelb as F  # noqa: E402  (a phone with a library in it)
import ready as R  # noqa: E402  (what the stand-in for our server answers)
import numpy as np  # noqa: E402
from PIL import Image  # noqa: E402

DIST = OPT.get('dist') or os.environ.get('DIST') or os.path.join(ROOT, 'dist')
PORT = int(os.environ.get('PORT', '9421'))
STEP = 24
bad = []


def no(what):
    bad.append(what)
    print('  FAULT ', what, flush=True)


def yes(ok, what):
    if not ok: no(what)
    return ok


def serve():
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass

        def end_headers(self):  # as the live link does, so that a sealed frame may have a font
            self.send_header('Access-Control-Allow-Origin', '*')
            super().end_headers()
    socketserver.ThreadingTCPServer.allow_reuse_address = True
    s = socketserver.ThreadingTCPServer(('127.0.0.1', PORT), functools.partial(Quiet, directory=str(DIST)))
    s.daemon_threads = True
    threading.Thread(target=s.serve_forever, daemon=True).start()


# The light round the box and the apps sliding past move all the time and are not what is looked at. An app's own clock may tick over.
INIT = """
if (window === top) {
  Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false });
  const quiet = () => { const s = document.createElement('style'); s.textContent = '.h-beam, .h-dots { visibility: hidden !important }'; document.documentElement.append(s); };
  document.documentElement ? quiet() : document.addEventListener('DOMContentLoaded', quiet);
  window.__vts = []; window.__hold = false; window.__long = [];
  const go = document.startViewTransition && document.startViewTransition.bind(document);
  window.__pics = () => document.getAnimations().filter((a) => /^::view-transition/.test((a.effect && a.effect.pseudoElement) || ''));
  // Held by the test, a move is not begun by the router either (it waits for the first picture, `set` in lib/router.ts).
  const play = Animation.prototype.play;
  Animation.prototype.play = function () { if (!(window.__hold && /^::view-transition/.test((this.effect && this.effect.pseudoElement) || ''))) play.call(this); };
  if (go) document.startViewTransition = (cb) => {
    const at = performance.now(), v = { ready: false, done: false, err: '', at };
    window.__vts.push(v);
    const t = go(cb);
    t.ready.then(() => { if (window.__hold) window.__pics().forEach((a) => a.pause()); v.ready = true; v.began = performance.now(); v.kind = document.documentElement.dataset.vt || ''; }, (e) => { v.err = String(e); });
    t.finished.then(() => { v.done = true; v.ended = performance.now(); }, () => { v.done = true; v.ended = performance.now(); });
    return t;
  };
  // The first screen shows the next app every three seconds: here it stays on one.
  const every = window.setInterval.bind(window);
  window.setInterval = (f, ms, ...r) => (ms === 3000 ? 0 : every(f, ms, ...r));
}
"""
SETTINGS = {**F.SETTINGS, 'share': 'no', 'age': 'adult'}


class Phone(F.Page):
    def __init__(self, browser, size=(402, 874), dark=False, q='', kinds=('todo', 'budget', 'water'), at='', seed=None, agreed=True, init='', tag=''):
        self.answer, self.tag = {}, tag
        s = seed if seed is not None else F.library(*kinds)
        s.setdefault('you-count', len(kinds))  # its number has counted up already: it rolls once the page has landed, and that is no part of the move
        s['settings'] = {**SETTINGS, **({} if 'apple' in q else {'age': ''})}
        if agreed: s['ai-ok-2'] = True
        super().__init__(browser, 'moves=1' + (f'&{q}' if q else ''), size=(f'{size[0]}x{size[1]}', size[0], size[1], 0, 0), dark=dark, seed=s, port=PORT, tours=False, init=INIT + init, at=at)

    def make(self, route):
        kind = json.loads(route.request.post_data or '{}').get('kind')
        said = self.answer.get(kind)
        if said == 'WAIT': return
        if said is None: return route.fulfill(status=400, content_type='application/json', headers=F.OPEN, body='{"ok":false,"why":"bad_request"}')
        if kind == 'pick-up' or kind == 'drop': return route.fulfill(status=200, content_type='application/json', headers=F.OPEN, body=json.dumps({'ok': True, 'state': 'failed', 'why': 'none'}))
        route.fulfill(status=200, content_type='text/plain; charset=utf-8', headers=F.OPEN, body=said)

    def seen(self, most=12000):
        """The library, with every app that is on the screen drawn in its phone."""
        self.p.wait_for_selector('.h-ban', timeout=20000)
        try: self.p.wait_for_function("() => { const all = [...document.querySelectorAll('.h-peek')].filter((e) => { const r = e.getBoundingClientRect(); return r.top < innerHeight && r.width; }); return all.length && all.every((e) => e.querySelector('.is-shown')); }", timeout=most)
        except Exception: no('the previews were never drawn')
        self.p.wait_for_timeout(900)

    def shot(self):
        return Image.open(io.BytesIO(self.p.screenshot(scale='css'))).convert('RGB')

    def end(self, where):
        for e in dict.fromkeys(self.errors): no(f'{where}: an error on the page: {e}')
        for r in self.held:
            try: r.abort()
            except Exception: pass
        self.ctx.unroute_all(behavior='ignoreErrors')
        self.ctx.close()


def arr(im): return np.asarray(im).astype(np.int16)


def unlike(a, b, cell=16, by=26):
    """How much of the picture (0 to 1) is another picture: squares whose average differs, so a letter drawn a hair to one side is nothing."""
    d = np.abs(arr(a) - arr(b)).mean(2)
    h, w = d.shape[0] // cell, d.shape[1] // cell
    return float((d[:h * cell, :w * cell].reshape(h, cell, w, cell).mean((1, 3)) > by).mean())


def sheet(name, ims):
    if not OPT.get('shots') or not ims: return
    os.makedirs(OPT['shots'], exist_ok=True)
    w = 180
    small = [i.resize((w, i.height * w // i.width)) for i in ims]
    cols, h = 10, small[0].height
    s = Image.new('RGB', (cols * (w + 6), (len(small) + cols - 1) // cols * (h + 6)), (255, 0, 255))
    for k, i in enumerate(small): s.paste(i, (k % cols * (w + 6), k // cols * (h + 6)))
    s.save(os.path.join(OPT['shots'], re.sub(r'[^\w-]+', '-', name).strip('-') + '.png'))


LAYERS = """() => ['old', 'new'].map((k) => { const s = getComputedStyle(document.documentElement, `::view-transition-${k}(root)`); const m = s.transform && s.transform !== 'none' ? new DOMMatrix(s.transform) : new DOMMatrix(); return { o: +s.opacity, x: m.e, y: m.f, k: m.a }; })"""


def move(s, name, act, rest=2000, still=True):
    """One change of screen, its frames measured. `still`: the screen it lands on is not to change by itself afterwards."""
    if OPT.get('only') and not any(w in name for w in OPT['only'].split(',')):
        act()
        return s.p.wait_for_timeout(rest)
    p = s.p
    before = s.shot()
    n = p.evaluate('() => { window.__hold = true; return window.__vts.length; }')
    act()
    try: p.wait_for_function('(n) => { const v = window.__vts[n]; return v && (v.ready || v.err || v.done); }', arg=n, timeout=6000)
    except Exception:
        p.evaluate('() => { window.__hold = false; }')
        no(f'{name}: the screen changed without a move')
        return p.wait_for_timeout(rest)
    ends = p.evaluate("() => Math.max(0, ...window.__pics().filter((a) => !/group|image-pair/.test(a.effect.pseudoElement)).map((a) => a.effect.getComputedTiming().endTime))")
    ims, lay = [], []
    t = 0
    while True:
        t = min(t, ends)
        p.evaluate('(t) => window.__pics().forEach((a) => { a.currentTime = Math.min(t, a.effect.getComputedTiming().endTime - 0.01); })', t)
        lay.append(p.evaluate(LAYERS))
        ims.append(s.shot())
        if t >= ends: break
        t += STEP
    yes(not p.evaluate("() => document.getAnimations().some((a) => a.id === 'rise') || !!document.querySelector('.ri-live')"), f'{name}: the first screen\'s show began before the screen had landed')
    p.evaluate('() => { window.__hold = false; window.__pics().forEach((a) => a.finish()); }')
    after = []
    for ms in (30, 120, 250, 400):
        p.wait_for_timeout(ms)
        after.append(s.shot())
    p.wait_for_timeout(rest)
    last = s.shot()
    sheet(f'{s.tag} {name}', [before, *ims, *after, last])
    # (A finger on a card presses it in a little.)
    # (A finger on a card presses it in a little.)
    yes(unlike(before, ims[0]) < 0.09, f'{name}: it begins with another picture than the screen that was there ({unlike(before, ims[0]):.0%} of it)')
    if still:
        yes(unlike(ims[-1], last) < 0.012, f'{name}: {unlike(ims[-1], last):.1%} of the screen is filled in after it has landed')
        for i, a in enumerate(after): yes(unlike(a, last) < 0.012 or unlike(a, ims[-1]) < 0.012, f'{name}: for a moment after it has landed ({i}) it is neither one nor the other')
    light = [float(arr(i).mean()) for i in ims]
    for i in range(1, len(ims) - 1):
        a, b, c = light[i - 1:i + 2]
        out = max(min(a, c) - b, b - max(a, c))
        # (Bright and dark cards sliding past one another make up to 6 of it by themselves, since the apps have pictures of their own; a flash is 20 and more.)
        yes(out < 10, f'{name}: a flash at {i * STEP} ms: the page is {out:.0f} lighter or darker than just before and just after')
    both = sum(1 for o, w in lay if 0.05 < o['o'] < 0.95 or 0.05 < w['o'] < 0.95) * STEP
    if both: yes(both <= 5 * STEP, f'{name}: two pages lie half see-through over each other for {both} ms')
    yes(all(max(o['o'], w['o']) > 0.97 for o, w in lay), f'{name}: both pages are see-through at once, and the bare page shows through them')
    for which in (0, 1):
        for axis in 'xyk':
            v = [f[which][axis] for f in lay]
            way = 1 if v[-1] >= v[0] else -1
            back = max((way * (a - b) for a, b in zip(v, v[1:])), default=0)
            yes(back < (0.002 if axis == 'k' else 0.6), f'{name}: the {"next" if which else "old"} screen goes back the way it came by {back:.3f}')
    yes(not p.evaluate("() => document.documentElement.dataset.vt || ''"), f'{name}: the page still says it is moving')
    print(f'     {s.tag} {name}: {len(ims)} frames, {ends:.0f} ms; filled in after it landed {unlike(ims[-1], last):.1%}', flush=True)


def tap(s, sel, n=0): return lambda: s.p.locator(sel).nth(n).tap()
def back(s): return lambda: s.p.evaluate('() => history.back()')


def around(s, apple=False):
    p = s.p
    s.seen()
    s.p.evaluate("() => { document.querySelector('.lb-stage').kept = 1; document.querySelectorAll('.lb-stage iframe').forEach((e) => { e.kept = 1; }); }")
    move(s, 'library to You', tap(s, '[aria-label="You and settings"]'))
    move(s, 'You to library', back(s))
    new = s.p.evaluate("() => [...document.querySelectorAll('.lb-stage iframe')].filter((e) => !e.kept).length")
    yes(not new, f'You to library: {new} of the apps on the cards began again')
    yes(s.p.evaluate("() => { const e = document.querySelector('.lb-stage'); return !!e && e.kept === 1 && !e.hidden && e.offsetHeight > 0; }"), 'You to library: the library was made anew, and a tap on Back waited for it')
    # Behind You it keeps its size and its layout, not drawn: or all of it is laid out again between a tap on Back and the first picture that moves.
    p.evaluate("() => { window.__sized = []; document.querySelectorAll('.lb-stage iframe').forEach((e) => new ResizeObserver(() => __sized.push(e.offsetWidth)).observe(e)); }")
    p.wait_for_timeout(300)  # timing: the move this test watches is over by then
    p.evaluate("() => { __sized.length = 0; location.hash = '#/you'; }")
    p.wait_for_timeout(1300)  # timing: the move this test watches is over by then
    yes(p.evaluate("() => { const e = document.querySelector('.lb-stage'), r = e.getBoundingClientRect(); return e.hidden && r.width > 300 && !e.checkVisibility({ visibilityProperty: true, contentVisibilityAuto: true }); }"), 'library to You: the library behind it is seen, or has no size')
    p.evaluate("() => history.back()")
    p.wait_for_timeout(1300)  # timing: the move this test watches is over by then
    yes(not p.evaluate('() => window.__sized.length'), f'You to library: the apps on the cards were laid out again {p.evaluate("() => window.__sized.length")} times')
    if apple:
        move(s, 'library to How your apps are kept safe', lambda *_: s.p.evaluate("location.hash = '#/safe'"))
        move(s, 'How your apps are kept safe to library', back(s))
    # (An app opening and closing is not the browser's move any more: part_grow.)
    move(s, 'library to first screen', tap(s, '.h-brandbtn'), still=False)
    move(s, 'first screen to library', tap(s, '[aria-label="Your apps"]'))
    if p.locator('.h-next-item').count(): move(s, 'Make another to the build', tap(s, '.h-next-item'), still=False)


def part_screens(b, o):
    s = Phone(b, **o)
    around(s)
    s.end('screens')


def part_apple(b, o):
    s = Phone(b, **{**o, 'q': 'apple=1', 'tag': o['tag'] + ' apple'})
    around(s, apple=True)
    s.end('apple')


# What stands where in a frame of the move, and the kept places of the app's main thing (`at` in src/lib/still.ts).
GROW = """() => { const q = (s) => document.querySelector(s), box = (e) => { if (!e) return null; const r = e.getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; }, o = q('.lb-over'), c = q('.lb-cover'), p = c && c.querySelector('.lb-fix'); const seen = (e) => (!e ? 0 : getComputedStyle(e).visibility === 'hidden' ? 0 : +getComputedStyle(e).opacity);
  const b = box(o), t = box(o && o.closest('.lb-cut')); // what is cut off at its foot is not seen
  if (b && t && !o.hasAttribute('data-rest')) { const [l, u, r, d] = [Math.max(b[0], t[0]), Math.max(b[1], t[1]), Math.min(b[0] + b[2], t[0] + t[2]), Math.min(b[1] + b[3], t[1] + t[3])]; b.splice(0, 4, l, u, r - l, d - u); }
  return { box: b, there: !!o && !o.hasAttribute('data-wait'), rest: !!o && o.hasAttribute('data-rest'), cover: seen(c), pic: seen(p), kind: c && c.querySelector('.lb-card2') ? 'page' : c ? 'pic' : '', page: box(q('.lb-over > .lb-page2')), card: box(q('.lb-cover .lb-card2')), st: q('.lb-st')?.offsetHeight || 0, W: q('.lb-stage')?.offsetWidth || 0 }; }"""
PLACES = """(id) => new Promise((ok) => { const q = indexedDB.open('everything-stills'); q.onsuccess = () => { const d = q.result; if (!d.objectStoreNames.contains('stills')) return d.close(), ok(null); const g = d.transaction('stills').objectStore('stills').get(id); g.onsuccess = () => (d.close(), ok(g.result && g.result.at || null)); }; })"""
HIDE = {'page': '.lb-over > .lb-page2 { opacity: 0 !important }', 'pic': '.lb-cover .lb-fix { opacity: 0 !important }'}
FINGER = """([sel, n, what]) => { const e = document.querySelectorAll(sel)[n], r = e.getBoundingClientRect(), x = r.left + Math.min(40, r.width / 2), y = r.top + Math.min(40, r.height / 2); if (what === 'click') return e.click(); e.dispatchEvent(new PointerEvent(what, { bubbles: true, cancelable: true, pointerId: 5, isPrimary: true, button: 0, clientX: x, clientY: y, pointerType: 'touch' })); }"""


# What the phone's graphics chip carries (lib/flight.ts, lib/stop.ts) goes by the real time and not by the clock of a test: it is held, and moved on by hand as well.
CARRIED = '''(by) => { for (const a of document.getAnimations()) {
  if (a.id !== 'glide' && a.id !== 'full-stop') continue;
  if (a.__at === undefined) { a.pause(); a.__at = 0; } else a.__at += by;
  if (a.__at >= a.effect.getComputedTiming().endTime) a.finish(); else a.currentTime = a.__at; } }'''


def grown(s, name, sel, n, opening, id, film):
    """One way of it, frame by frame."""
    p = s.p
    # The finger is down for a tenth of a second first, as a real one is.
    p.evaluate(FINGER, [sel, n, 'pointerdown'])
    p.wait_for_timeout(110)
    p.evaluate(FINGER, [sel, n, 'pointerup'])
    p.clock.pause_at(p.evaluate('() => new Date(Date.now() + 900).toISOString()'))  # (a moment ahead: every app on the page has a clock of its own)
    shot = lambda: Image.open(io.BytesIO(p.screenshot(scale='css', animations='allow'))).convert('RGB')
    at = p.evaluate(PLACES, id)
    def still_shot():
        """Once everything has been drawn at its new size: a sealed page is drawn by itself, a moment after ours."""
        a = shot()
        for _ in range(8):
            p.wait_for_timeout(15)
            b = shot()
            if unlike(a, b, 8, 2) == 0: break
            a = b
        return b
    before, ims, was, ended = shot(), [], None, False
    p.evaluate(FINGER, [sel, n, 'click'])
    worst, far, swaps, checked = 0, 0, 0, 0
    last_seen = None
    for k in range(75):
        by = 17 if k < 28 else 51  # (its last hair's breadth, quicker)
        p.clock.run_for(by)
        p.evaluate(CARRIED, by)
        p.wait_for_timeout(12)
        g = p.evaluate(GROW)
        look2 = bool(g['kind']) and not g['rest'] and len(ims) < 25
        im = shot()
        ims.append(im)
        if not g['there'] or (g['rest'] and k > 3 and opening):
            if was: ended = True
            if ended: break
            continue
        if g['rest']: continue
        x, y, w, h = g['box']
        if was:
            grew = [was[0] - x, was[1] - y, x + w - was[0] - was[2], y + h - was[1] - was[3]]
            yes(all((d if opening else -d) > -1.2 for d in grew), f'{name}: frame {k}: an edge goes back the way it came: {[round(d, 1) for d in grew]}')
        was = g['box']
        if not g['kind']: continue
        # What is seen is the card's picture or the app's page, never one through the other.
        if look2 and w > 20:
            cut = tuple(map(round, (max(0, x) + 1, max(0, y) + 1, min(im.width, x + w) - 1, min(im.height, y + h) - 1)))
            for take in (shot, still_shot):  # (nothing moves meanwhile: what is not right at once is looked at again when all of it has been drawn)
                if take is still_shot: im = ims[-1] = take()
                only = {}
                for what, css in HIDE.items():
                    p.evaluate("(c) => { let s = document.getElementById('__only'); if (!s) { s = document.createElement('style'); s.id = '__only'; document.head.append(s); } s.textContent = c; }", css)
                    only[what] = take()
                p.evaluate("() => document.getElementById('__only').remove()")
                a, b, c = im.crop(cut), only['page'].crop(cut), only['pic'].crop(cut)
                both = min(unlike(a, b, 8, 7), unlike(a, c, 8, 7))
                if both < 0.015: break
            worst, checked = max(worst, both), checked + 1
            yes(both < 0.015,  # (the water in a glass moves by itself: under one hundredth)
                f'{name}: frame {k}: the card\'s picture and the app\'s page are seen through each other ({both:.1%} of the box is neither)')
            seen = 'pic' if g['cover'] > 0.5 and g['pic'] > 0.5 else 'page' if g['cover'] < 0.5 else 'colour'
            swaps += last_seen not in (None, seen)
            last_seen = seen
        if g['kind'] == 'page' and at:
            sp, sc = g['page'][2] / g['W'], 1 * g['card'][2] / g['W']  # the card is laid out as the phone is (31 December 2026)
            d = max(abs(g['page'][0] + sp * at[0] - g['card'][0] - sc * at[3]), abs(g['page'][1] + sp * (g['st'] + 60 + at[1]) - g['card'][1] - sc * at[4]))
            far = max(far, d)
    p.clock.resume()
    yes(ended, f'{name}: it never landed')
    yes(checked > 3, f'{name}: only {checked} frames of it were looked at')
    if at: yes(far < 1.5, f'{name}: the main thing of the app is {far:.1f} points apart in the two pictures')
    yes(1 <= swaps <= 2, f'{name}: the picture and the page change places {swaps} times')
    # (Opening, a finger presses the card in; going back, the page is a hair smaller by now, and every letter of it a hair to one side.)
    yes(unlike(before, ims[0]) < (0.09 if opening else 0.25), f'{name}: it begins with another picture than the screen that was there ({unlike(before, ims[0]):.0%} of it)')
    p.wait_for_timeout(2500)
    end = shot()
    yes(unlike(ims[-1], end) < 0.012, f'{name}: {unlike(ims[-1], end):.1%} of the screen is filled in after it has landed')
    print(f'     {name}: {len(ims)} frames; the two pictures through each other on at most {worst:.2%} of the box; the main thing {far:.1f} points apart', flush=True)
    sheet(name, [before, *ims, end])
    if OPT.get('shots') and unlike(ims[-1], end) >= 0.012:
        d = np.abs(arr(ims[-1]) - arr(end)).max(2)
        Image.fromarray(d.clip(0, 255).astype(np.uint8)).save(os.path.join(OPT['shots'], 'late.png'))
        ims[-1].save(os.path.join(OPT['shots'], 'late-a.png')), end.save(os.path.join(OPT['shots'], 'late-b.png'))
    if OPT.get('films'):
        to = os.path.join(OPT['films'], re.sub(r'[^\w-]+', '-', name).strip('-'))
        os.makedirs(to, exist_ok=True)
        for k, i in enumerate([before, *ims, end]): i.save(f'{to}/{k:03d}.png')


def part_grow(b, o):
    os.environ['PORT'] = str(PORT)
    import lib2 as L2
    size = f'{o["size"][0]}x{o["size"][1]}'
    looks = [('', ['calories', 'weight', 'budget', 'water'], 4), ('1', ['weight', 'budget', 'water'], 1), ('2', ['budget', 'water', 'weight'], 1), ('3', ['weight', 'budget', 'water'], 1), ('4', ['weight', 'budget', 'water'], 1)]
    for look, kinds, n in looks:
        if OPT.get('look') is not None and OPT['look'] != (look or '0'): continue
        s = L2.phone(b, kinds, size, o['dark'], q='', extra=lambda x: x.update({'lib-look': look}))
        L2.ready(s, look)
        s.p.add_style_tag(content='.h-beam, .h-dots { visibility: hidden !important }')  # the light round the box goes round all the time
        s.p.wait_for_timeout(2500)
        for i in range(n):
            # Each of the four in turn, wherever it stands by now (one that has been open is the first); of the other looks, the last one.
            sel = L2.CARD[look]
            k = 0 if look == '3' else len(kinds) - 1 if look else s.p.evaluate("(k) => [...document.querySelectorAll('.h-ban')].findIndex((e) => e.dataset.tid.startsWith(k))", kinds[i])
            s.p.evaluate("([q, k]) => document.querySelectorAll(q)[k].scrollIntoView({ block: 'nearest' })", [sel, k])
            id = s.p.evaluate("([q, k]) => document.querySelectorAll(q)[k].closest('[data-tid]').dataset.tid", [sel, k])
            name = f'{o["tag"]} grow, look {look or "0"}, {id[:-1]}'
            grown(s, name + ', opening', sel, k, True, id, None)
            s.p.wait_for_selector('.ap-frame.is-loaded', timeout=9000)
            s.p.wait_for_timeout(1600)
            grown(s, name + ', closing', '.hb-home', 0, False, id, None)
            L2.ready(s, look)
        for e in dict.fromkeys(s.errors):
            if 'Blocked script execution' not in e: no(f'{o["tag"]} grow, look {look}: an error on the page: {e}')
        s.errors.clear()
        s.done('grow')
    bad.extend(x for x in L2.bad if x not in bad)
    L2.bad.clear()


def part_swipe(b, o):
    s = Phone(b, **o)
    s.seen()
    s.p.evaluate("() => { location.hash = '#/you' }")
    s.p.wait_for_timeout(900)
    n = s.p.evaluate("() => { Object.defineProperty(PopStateEvent.prototype, 'hasUAVisualTransition', { configurable: true, get: () => true }); const n = window.__vts.length; history.back(); return n; }")
    s.p.wait_for_selector('.h-ban', timeout=5000)
    s.p.wait_for_timeout(400)
    yes(s.p.evaluate('() => window.__vts.length') == n, 'swipe: the phone had moved the screens itself, and we moved them again')
    s.end('swipe')


TURN = """([act, then, at, ms]) => new Promise((ok) => { const n = window.__vts.length, seen = [], t0 = performance.now(); let went = 0, done = 0; (0, eval)(act);
  const x = (k) => { const c = getComputedStyle(document.documentElement, `::view-transition-${k}(root)`).transform; return c && c !== 'none' ? new DOMMatrix(c).e : 0; };
  (function f() { const t = performance.now() - t0, v = window.__vts[n], on = v && v.ready && !v.done; seen.push([t, on ? x('old') : null, on ? x('new') : null]);
    if (!went && v && v.ready && performance.now() - v.began >= at) { went = performance.now() - t0; if (/history/.test(then)) addEventListener('hashchange', () => { went = performance.now() - t0; }, { once: true }); /* the browser goes back a moment after it is asked */ (0, eval)(then); }
    else if (went && !done && !document.documentElement.dataset.vt) done = t;
    t < ms || (!done && t < 8000 && at < ms) ? requestAnimationFrame(f) : ok({ went, done, seen, vts: window.__vts.slice(n), at: location.hash || '#/', lib: !!document.querySelector('.h-ban') && !document.querySelector('.lb-stage[hidden]'), you: !!document.querySelector('.y2') }); })(); })"""


def part_over(b, o):
    s = Phone(b, **o)
    s.seen()
    p = s.p
    # An app asked to go back while it opens: it turns round where it is, in one go, and the browser moves nothing.
    tries = [30, 120, 260, 480]
    while tries:
        ms, again = abs(tries[0]), tries.pop(0) < 0
        r = p.evaluate("""(ms) => new Promise((ok) => { const n = window.__vts.length, seen = []; document.querySelector('.h-ban').click();
          const t0 = performance.now(); let gone = false;
          (function f() { const t = performance.now() - t0; const o = document.querySelector('.lb-over'); const b = o && !o.hasAttribute('data-wait') && o.getBoundingClientRect(); seen.push([t, gone, b ? b.height : 0]);
            if (!gone && t > ms) { gone = true; history.back(); } t < 2600 ? requestAnimationFrame(f) : ok({ vts: window.__vts.length - n, seen, at: location.hash, lib: !!document.querySelector('.h-ban'), app: !!document.querySelector('.scr.ap') }); })(); })""", ms)
        yes(r['lib'] and not r['app'], f'over {ms}: it ends on the wrong screen ({r["at"]})')
        yes(not r['vts'], f'over {ms}: the browser moved the two pages {r["vts"]} times as well')
        v = [x for x in r['seen'] if x[2]]
        top = max(range(len(v)), key=lambda i: v[i][2]) if v else 0
        # (On its way up it goes a hundred points a frame, and is asked where it is between two frames: a thousandth of a second between the two clocks is 3 points
        # (614, 611, 624: once in the cloud, 29 December 2026), which nobody can see; so at the turn too (658, 655, 657; and 654, 648, 653, two thousandths). Twelve points are a tenth of a frame's way. A real step back is a frame's worth.)
        yes(all(b[2] >= a[2] - 12 for a, b in zip(v[:top], v[1:top + 1])) and all(b[2] <= a[2] + 12 for a, b in zip(v[top:], v[top + 1:])), f'over {ms}: it does not turn round once: {[round(x[2]) for x in v][:40]}')
        jump = max((abs(b[2] - a[2]) / max(16.7, b[0] - a[0]) for a, b in zip(v, v[1:])), default=0)
        # A machine that leaves a frame out shows two frames' way in the time of one: a real jump is there twice (25 December 2026: 10.1 once, on a slow night in the cloud).
        if jump >= 9 and not again: tries.insert(0, -ms)
        else: yes(jump < 9, f'over {ms}: it jumps by {jump:.1f} points in a thousandth of a second, twice')
        p.wait_for_timeout(600)
    # A page of ours, left before it has come (or gone): the two pages turn round where they are, at once, and it is one move (30 December 2026: it came all the
    # way in first, and then a second move began).
    you, home = "document.querySelector('[aria-label=\"You and settings\"]').click()", "document.querySelector('.y2-back').click()"
    # The cloud's WebKit draws every picture by itself. 1000 until 2 January 2027: in seven full runs the library took 0.7 to 1.25 seconds there by how busy the machine was,
    # with this move unchanged, so it failed every third run. Chromium's 700 stays the measure of the move itself.
    late = 700 if b.browser_type.name == 'chromium' else 1400
    for what, act, then, lands, at0 in (('You', you, home, '#/', '#/'), ('You, by the phone\'s own way back', you, 'history.back()', '#/', '#/'), ('the library', home, you, '#/you', '#/you')):
        for ms in (0, 60, 150, 240):
            for go in (1, 2, 3):  # a machine that leaves pictures out is asked twice more (31 December 2026: 1009 and 1021 ms of 1000, at another moment each run, with nothing of this move changed)
                p.evaluate('(h) => { if (location.hash !== h) location.hash = h; }', at0)
                p.wait_for_timeout(1500)  # timing: the move this test watches is over by then
                r = p.evaluate(TURN, [act, then, ms, 1600])
                v, x = r['vts'], [q for q in r['seen'] if q[0] >= r['went'] and q[1] is not None]
                front = [q[2] if what != 'the library' else q[1] for q in x]  # where the page in front is: out is the whole width
                out = [b - a for a, b in zip(front, front[1:])]
                wrong = max((-d if what != 'the library' else d for d in out), default=0)
                took = r['done'] - r['went']
                print(f'  over, {what}, {ms}: back after {took:.0f} ms')
                if (wrong > 45 or took > late) and go < 3: continue
                break
            where = f'over, {what}, {ms}'
            yes(r['at'] == lands and r['lib'] == (lands == '#/') and r['you'] == (lands != '#/'), f'{where}: it ends on the wrong screen ({r["at"]}, library {r["lib"]}, You {r["you"]})')
            yes(len(v) == 1 and not v[0]['err'], f'{where}: {len(v)} moves, where one turns round: {v}')
            yes(wrong <= 45, f'{where}: the page in front went on by {wrong:.0f} points after it was asked back')
            yes(took <= late, f'{where}: it was back after {took:.0f} ms, three times')
    p.wait_for_timeout(600)  # timing: the move this test watches is over by then
    # The next move is a whole one: nothing of a turned one is left on it.
    p.evaluate("() => { location.hash = '#/' }")
    p.wait_for_timeout(1500)  # timing: the move this test watches is over by then
    r = p.evaluate(TURN, [you, '0', 5000, 1500])
    first = next((q for q in r['seen'] if q[1] is not None), [0, 0, 0])
    yes(first[2] > 300 and first[1] > -20, f'over: the move after one that was turned begins at {first}')
    # A finger while they move, which is slowed down so that it is in the middle: Back turns it round, anything else is done when the screen is there, and
    # the second of two quick taps does nothing (on Back, it opened the first screen).
    p.wait_for_timeout(900)  # timing: the move this test watches is over by then
    spot = lambda q: p.evaluate("(q) => { const r = document.querySelector(q).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }", q)
    back_at = spot('.y2-back')
    row = p.evaluate("() => { const e = [...document.querySelectorAll('.y2 [role=switch], .y2 button')].find((x) => x.matches('[role=switch]') && x.getBoundingClientRect().bottom < innerHeight - 8); if (!e) return null; e.id = e.id || 'sw'; const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }")
    p.evaluate("() => { location.hash = '#/' }")
    p.wait_for_timeout(1500)  # timing: the move this test watches is over by then
    you_at = spot('[aria-label="You and settings"]')
    p.evaluate("() => { window.__c = []; document.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('button, a'); if (b) __c.push(b.getAttribute('aria-label') || b.textContent.trim().slice(0, 30)); }, true); }")
    half = lambda: (p.wait_for_function("() => document.documentElement.dataset.vt && window.__pics().some((a) => Number(a.currentTime) > 0)", timeout=8000), p.wait_for_timeout(420))  # timing: the move this test watches is over by then
    slow = lambda on: p.evaluate("(on) => { clearInterval(window.__slow); if (on) window.__slow = setInterval(() => window.__pics().forEach((a) => { if (a.playbackRate === 1) a.playbackRate = 0.1; }), 4); }", on)
    def finger(at): p.touchscreen.tap(*at)
    slow(True)
    finger(you_at)
    half()
    finger(back_at)
    p.wait_for_timeout(200)  # timing: the move this test watches is over by then
    yes(p.evaluate('() => location.hash') in ('', '#/'), f'over: a tap on Back while You comes in was lost: {p.evaluate("() => [location.hash, window.__c]")}')
    slow(False)
    p.wait_for_timeout(5000)  # timing: the move this test watches is over by then
    finger(you_at)
    p.wait_for_timeout(1500)  # timing: the move this test watches is over by then
    if row is None: yes(o['size'][1] < 700, 'over: no switch on You to tap')  # (the smallest phone shows none before it is scrolled)
    else:
        p.evaluate("() => { location.hash = '#/' }")
        p.wait_for_timeout(1500)  # timing: the move this test watches is over by then
        p.evaluate('() => { window.__c = []; }')
        slow(True)
        finger(you_at)
        half()
        slow(False)
        finger(row)
        p.wait_for_timeout(1500)  # timing: the move this test watches is over by then
        yes(len(p.evaluate('() => window.__c')) == 2, f'over: a tap on a switch while You comes in was lost: {p.evaluate("() => window.__c")}')
    p.evaluate("() => { window.__down = []; addEventListener('pointerdown', (e) => window.__down.push(e.timeStamp), true); }")
    for at, ends in ((back_at, '#/'), (you_at, '#/you')):
        for go in range(5):  # the cloud's WebKit can take half a second to bring the second tap: that is not two quick taps, so it is asked again
            p.evaluate("(h) => { location.hash = h; window.__down = []; }", '#/you' if ends == '#/' else '#/')
            p.wait_for_timeout(1500)  # timing: the move this test watches is over by then
            finger(at)
            p.wait_for_timeout([140, 90, 60, 30, 5][go])  # timing: the gap between two quick taps, shorter each time
            finger(at)
            p.wait_for_timeout(1800)  # timing: the move this test watches is over by then
            t = p.evaluate('() => window.__down')
            gap = t[1] - t[0] if len(t) == 2 else 9999
            if gap < 330: break
        end = p.evaluate('() => location.hash') or '#/'
        if gap >= 330: print(f'     over: two quick taps came {gap:.0f} ms apart on this machine, five times: not judged')
        else: yes(end == ends, f'over: two quick taps on one button, {gap:.0f} ms apart, end at {end}, not at {ends}')
    s.end('over')


SHEET = """([ms, act, sheet, wrap]) => new Promise((ok) => { const all = []; const t0 = performance.now(); eval(act);
  (function f() { const e = [...document.querySelectorAll(wrap)].pop(), s = e && e.querySelector(sheet); const r = s && s.getBoundingClientRect(); all.push(s ? { t: performance.now() - t0, top: r.top, h: r.height, o: +getComputedStyle(s).opacity, w: +getComputedStyle(e).opacity } : { t: performance.now() - t0 }); performance.now() - t0 < ms ? requestAnimationFrame(f) : ok(all); })(); })"""


def part_sheets(b, o):
    for q in ('', 'apple=1'):
        s = Phone(b, **{**o, 'q': q})
        s.seen()
        p = s.p
        p.locator('.h-ban').first.tap()
        p.wait_for_selector('.ap-frame.is-loaded', timeout=15000)
        p.wait_for_timeout(900)
        sheets = [('Customise', '.hb-change')] + ([('the app\\u2019s menu', '.hb-gear')] if q else [])
        for name, sel in sheets:
            where = f'{o["tag"]} {q} sheet {name}'
            if not p.locator(sel).count(): continue
            # Every sheet of ours, Customise too since 30 December 2026: up in 420 ms, away in 280.
            cust = name == 'Customise'
            took, rest, sheet, wrap, shut = (800, 480, '.cu-sheet', '.cu', '.cu-head [aria-label=Close]') if cust else (800, 480, '.k-sheet', '.k-sheet-wrap', '.k-sheet-wrap [aria-label=Close]')
            for way, act in (('comes', f"document.querySelector('{sel}').click()"), ('goes', f"[...document.querySelectorAll('{shut}')].pop().click()")):
                a = [x for x in p.evaluate(SHEET, [took, act, sheet, wrap]) if 'top' in x]
                gaps = sorted(y['t'] - x['t'] for x, y in zip(a, a[1:]))
                slow = len(gaps) and gaps[len(gaps) // 2] > 45  # (this machine drew only ten or twenty a second: too few to say how a sheet of 220 ms goes)
                if slow and len(a) <= 4:
                    print(f'     {where} {way}: this machine drew it too slowly to be looked at')
                    continue
                if not yes(len(a) > 4, f'{where} {way}: only {len(a)} frames of it'): continue
                steps = [x['top'] - y['top'] for x, y in zip(a, a[1:])]
                wrong = min(steps) if way == 'comes' else max(steps)
                yes(abs(wrong) < 1 or (wrong >= 0) == (way == 'comes'), f'{where} {way}: it goes back the way it came by {abs(wrong):.0f}')
                yes(max(x['h'] for x in a) - min(x['h'] for x in a) < 1, f'{where} {way}: it changes size on the way')
                if way == 'comes':
                    late = [x for x in a if x['t'] > rest]
                    yes(late and max(x['top'] for x in late) - min(x['top'] for x in late) < 0.6 and late[0]['o'] > 0.99, f'{where}: it is still settling after {rest} ms')
                p.wait_for_timeout(350)
        s.end('sheets')


# The steps of making an app: what is on the page at each frame round a tap.
STEPS = """([ms, act]) => new Promise((ok) => { const all = []; const t0 = performance.now(); eval(act);
  const seen = (e) => { let o = 1; for (let n = e; n && n.nodeType === 1; n = n.parentElement) o *= +getComputedStyle(n).opacity; return o; };
  (function f() { const h = [...document.querySelectorAll('.q-ask, .q-step h2:not(.sr-only), .jn-waiting .un-name')].filter((e) => !e.closest('.un-over')).pop(); all.push({ t: Math.round(performance.now() - t0), say: h ? h.textContent.slice(0, 30) : '', o: h ? Math.max(seen(h), ...[...document.querySelectorAll('.aq-ask')].map(seen)) : 0 }); performance.now() - t0 < ms ? requestAnimationFrame(f) : ok(all); })(); })"""  # the one that slides away can still be read while the next slides in


def part_steps(b, o):
    s = Phone(b, **o)
    s.answer = {"ask": R.ASK_LINES, "design": R.DESIGN, "code": "WAIT", "pick-up": "", "drop": ""}  # the code never comes: only the steps are looked at
    s.seen()
    p = s.p
    p.evaluate("() => { location.hash = '#/start' }")
    p.wait_for_selector('.h-ask textarea', timeout=9000)
    p.locator('.h-ask textarea').fill('a press-up counter')
    p.locator('button.h-send').tap()
    p.wait_for_selector('.q-look:not(.jn-ghost)', timeout=20000)
    p.wait_for_timeout(1200)
    ims = [s.shot()]
    for k in range(6):
        pick = p.evaluate("() => { const f = window.__first = () => ['.q-look:not(.jn-ghost)', '.q-opt', '.q-font'].map((q) => [...document.querySelectorAll(q)].filter((x) => x.offsetWidth)[0]).find(Boolean); return f() ? f().className : ''; }")
        if not pick: break
        was = p.evaluate("() => { const h = [...document.querySelectorAll('.q-ask, .q-step h2:not(.sr-only), .jn-waiting .un-name')].pop(); return h ? h.textContent.slice(0, 30) : ''; }")
        a = p.evaluate(STEPS, [900, 'window.__first()?.click()'])  # (a slow machine may just now have gone on by itself: then there is nothing to pick)
        gone = [x for x in a if x['o'] < 0.3]
        last = a[-1]['say']
        yes(len(gone) <= 1, f'{o["tag"]} steps, {was!r} to {last!r}: nothing can be read on {len(gone)} frames, {gone[0]["t"] if gone else 0} to {gone[-1]["t"] if gone else 0} ms')
        print(f'     {o["tag"]} step {was!r} to {last!r}: {len(a)} frames, {len(gone)} of them empty', flush=True)
        p.wait_for_timeout(300)
        ims.append(s.shot())
        if last == was or (last in was) or (was in last):
            go = p.locator('.q-foot button:not(.k-icon), .jn-next')
            if not go.count(): break
            p.evaluate(STEPS, [600, "[...document.querySelectorAll('.q-foot button:not(.k-icon), .jn-next')].pop().click()"])
    sheet(o['tag'] + ' steps', ims)
    s.end('steps')


CODE = '<body><h1>Tally</h1><p id="n">0</p><p>Your press-ups, counted one tap at a time, with the total for today on top.</p>' + '<p>Every press-up you count is kept, and tomorrow starts again from nothing.</p>' * 6 + '<button id="b" style="font:600 18px system-ui;padding:16px 24px">Count one</button><script>var n=0;document.getElementById("b").addEventListener("click",function(){n++;document.getElementById("n").textContent=n;window.host.set("n",n)});window.host.get("n").then(function(v){n=+v||0;document.getElementById("n").textContent=n});</' + 'script></body></html>'


def part_made(b, o):
    s = Phone(b, **o)
    s.answer = {'ask': R.ASK_LINES, 'design': R.DESIGN, 'code': CODE, 'pick-up': '', 'drop': ''}
    s.seen()
    p = s.p
    p.evaluate("() => { location.hash = '#/start' }")
    p.wait_for_selector('.h-ask textarea', timeout=9000)
    p.locator('.h-ask textarea').fill('a press-up counter')
    p.evaluate("""() => { window.__m = []; const t0 = performance.now(); (function f() { const a = document.querySelector('.scr.ap .ap-frame'); const on = !!document.querySelector('.scr.ap'); if (on) window.__m.push([performance.now(), a ? +getComputedStyle(a).opacity : 0, document.documentElement.dataset.vt || '']); requestAnimationFrame(f); })(); }""")
    # A look tapped in the very moment it is there counts like any other (29 December 2026: until the page had been drawn it was forgotten again).
    p.evaluate("() => { const o = new MutationObserver(() => { const e = document.querySelector('.q-look:not(.jn-ghost)'); if (e) { o.disconnect(); window.__was = document.querySelector('.q-ask')?.textContent; e.click(); } }); o.observe(document.body, { childList: true, subtree: true }); }")
    p.locator('button.h-send').tap()
    t0 = time.time()
    while time.time() - t0 < 45 and not p.evaluate("() => location.hash.startsWith('#/t/')"):
        p.evaluate("""() => { const e = ['.q-look:not(.jn-ghost)', '.q-opt', '.q-font', '.q-chip', '.q-none'].map((q) => [...document.querySelectorAll(q)].filter((x) => x.offsetWidth)[0]).find(Boolean); const w = document.querySelector('.q-ask')?.textContent; if (e && window.__was !== w) { window.__was = w; e.click(); } else { const go = [...document.querySelectorAll('.q-foot button:not(.k-icon), .q-foot button, .scr-foot .k-slab')].filter((x) => !x.disabled && !x.classList.contains('jn-typebar')).pop(); if (go) go.click(); } }""")
        p.wait_for_timeout(700)
    try: p.wait_for_selector('.ap-frame.is-loaded', timeout=15000)
    except Exception:
        s.shot().save('/tmp/moves-made.png')
        no(f'{o["tag"]} made: no app came ({p.evaluate("() => location.hash")}, {p.evaluate("() => document.body.innerText.slice(0, 160)")!r}, tapped on: {p.evaluate("() => [window.__was, [...document.querySelectorAll('.q-look')].map((x) => x.className), document.documentElement.dataset.vt, document.visibilityState]")})')
        return s.end('made')
    p.wait_for_timeout(600)
    m = p.evaluate('() => window.__m')
    there = next((x[0] for x in m if x[1] > 0.95), None)
    print(f'     {o["tag"]} made: the app was whole {there - m[0][0]:.0f} ms after its page came up; the change of screens took {next((x[0] for x in m if not x[2]), m[-1][0]) - m[0][0]:.0f} ms', flush=True)
    yes(there - m[0][0] < 1200, f'{o["tag"]} made: the page of a new app stood empty for {there - m[0][0]:.0f} ms')
    s.end('made')


GLIDE = """(ms) => new Promise((ok) => { const all = [], t0 = performance.now(); (function f() { all.push({ t: performance.now() - t0, c: Object.fromEntries([...document.querySelectorAll('.h-ban, .h-next')].map((e) => { const r = e.getBoundingClientRect(); return [e.dataset.tid || 'next', [r.top, r.height]]; })) }); performance.now() - t0 < ms ? requestAnimationFrame(f) : ok(all); })(); })"""


def part_remove(b, o):
    s = Phone(b, **o)
    s.seen()
    p = s.p
    box = p.locator('.h-ban').first.bounding_box()
    x, y = box['x'] + 60, box['y'] + 60
    p.evaluate("([x, y]) => { const e = document.elementFromPoint(x, y); e.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerId: 5, button: 0, clientX: x, clientY: y, pointerType: 'touch' })); }", [x, y])
    p.wait_for_selector('.h-hold-act.is-danger', timeout=4000)
    p.wait_for_timeout(700)
    p.locator('.h-hold-act.is-danger').tap()
    sure = p.locator('.sh-rm .t-danger')  # asked on a page of its own since 26 December (RemoveSheet.tsx)
    sure.wait_for(timeout=4000)
    p.wait_for_timeout(700)
    gone = p.locator('.h-ban').first.get_attribute('data-tid')
    p.evaluate("(js) => { window.__g = (0, eval)(js)(1700); }", GLIDE)
    sure.tap()
    a = p.evaluate('() => window.__g')
    yes(p.locator('.h-ban').count() == 2, 'remove: the card is still there')
    for k in a[0]['c']:
        if k == gone: continue
        if OPT.get('tell'): print('     ', k, [(round(f['t']), *map(round, f['c'][k])) for f in a if k in f['c']])
        v = [(f['t'], *f['c'][k]) for f in a if k in f['c']]
        for (t0, y0, h0), (t1, y1, h1) in zip(v, v[1:]):
            most = 6 + 2.2 * max(16.7, t1 - t0)  # the glide is at its quickest about 2 points in a thousandth of a second (172 points in 380 ms on the phone's own curve)
            yes(abs(y1 - y0) <= most, f'{o["tag"]} remove: {k} jumps {y1 - y0:.0f} at {t1:.0f} ms (in {t1 - t0:.0f} ms)')
            if k != 'next': yes(abs(h1 - h0) <= 4 + 0.6 * (t1 - t0), f'{o["tag"]} remove: {k} changes height by {h1 - h0:.0f} at {t1:.0f} ms')
        ys = [y for _, y, _ in v]
        yes(max((b - a for a, b in zip(ys, ys[1:])), default=0) < 1.5, f'{o["tag"]} remove: {k} goes down again by {max(b - a for a, b in zip(ys, ys[1:])):.0f}')
    s.end('remove')


DRAWER = """() => new Promise((ok) => { const q = indexedDB.open('everything-stills'); q.onsuccess = () => { const d = q.result; if (!d.objectStoreNames.contains('stills')) return d.close(), ok([]); const g = d.transaction('stills').objectStore('stills').getAllKeys(); g.onsuccess = () => (d.close(), ok(g.result)); }; q.onerror = () => ok([]); })"""


def part_stills(b, o):
    s = Phone(b, **o)
    s.seen()
    p = s.p
    kept = p.evaluate(DRAWER)
    yes(len(kept) == 3, f'stills: pictures of {kept} are kept, of three apps')
    # The next visit: the cards are whole before one of the apps has started.
    s.ctx.add_init_script("window.__first = null; (function f() { const c = [...document.querySelectorAll('.h-peek-screen')].slice(0, 2); if (c.length && c.every((e) => e.querySelector('iframe')) && !window.__first) window.__first = c.map((e) => e.querySelector('iframe').className); requestAnimationFrame(f); })();")
    p.reload()
    p.wait_for_function('() => window.__first', timeout=15000)
    yes(all('h-peek-last' in c for c in p.evaluate('() => window.__first')), f"stills: on the next visit the phones start with {p.evaluate('() => window.__first')}")
    f = p.evaluate("() => { const e = document.querySelector('.h-peek-last'); return e ? [e.getAttribute('sandbox'), /<script[^>]*>[^<]/i.test(e.srcdoc), /Content-Security-Policy/.test(e.srcdoc.slice(0, 400))] : null; }")
    yes(f is None or f == ['', False, True], f'stills: a picture may do something: {f}')
    s.seen()
    yes(p.locator('.h-peek-last').count() == 0, 'stills: the picture is still there under the app')
    # Taken out of the library: its picture goes too.
    p.evaluate("""() => new Promise((ok) => { const q = indexedDB.open('keyval-store'); q.onsuccess = () => { const t = q.result.transaction('keyval', 'readwrite').objectStore('keyval'); const g = t.get('tools'); g.onsuccess = () => { t.put(g.result.slice(1), 'tools').onsuccess = () => ok(); }; }; })""")
    p.reload()
    p.wait_for_selector('.h-ban', timeout=15000)
    p.wait_for_timeout(1500)
    yes(len(p.evaluate(DRAWER)) == 2, f'stills: an app was removed, and {p.evaluate(DRAWER)} are kept')
    # An app that has never been in the library: its picture is taken while it is open, and its phone is never empty.
    s.end('stills')
    s = Phone(b, **{**o, 'at': '#/t/water2'})
    s.p.wait_for_selector('.ap-frame.is-loaded', timeout=15000)
    try: s.p.wait_for_function("() => new Promise((ok) => { const q = indexedDB.open('everything-stills'); q.onsuccess = () => { const d = q.result; if (!d.objectStoreNames.contains('stills')) return d.close(), ok(false); const g = d.transaction('stills').objectStore('stills').getAllKeys(); g.onsuccess = () => (d.close(), ok(g.result.includes('water2'))); }; })", timeout=12000)
    except Exception: no('stills: a new app was open for twelve seconds and there is no picture of it')
    yes(s.p.locator('.ap-sit').count() == 0, 'stills: what took the picture is still there')
    s.end('stills, first time')


def corner(pic, r, where, name):
    """The picture of a drawn screen with its corners left square: is there ink where the round corner will be, and how far down does it
    begin? `r` is the corner's radius as a share of the width."""
    a = arr(pic)
    h, w = a.shape[:2]
    r *= w
    d = np.zeros((h, w), bool)
    d[:, 1:] = np.abs(np.diff(a, axis=1)).sum(2) > 90
    d[1:, :] |= np.abs(np.diff(a, axis=0)).sum(2) > 90
    d[:3] = d[:, :3] = d[:, -3:] = False  # the edge of the screen itself
    ys, xs = np.nonzero(d[:h // 2])
    x = np.minimum(xs, w - 1 - xs)
    under = (x < r) & (ys < r) & (np.hypot(r - x, r - ys) > r - w * 0.008)
    yes(under.sum() == 0, f'{where} tops: {name}: {int(under.sum())} points of its letters or marks lie under the round corner')
    first = float(ys.min() if len(ys) else h) / w
    return first


SQUARE = '.h-peek-screen { border-radius: 0 !important } .h-peek, .h-ban { filter: none !important }'
SCREENS = """(q) => [...document.querySelectorAll(q)].map((e) => { const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: Math.min(r.bottom, e.closest('.h-ban').getBoundingClientRect().bottom) - r.top, r: parseFloat(getComputedStyle(e).borderTopLeftRadius), name: (e.closest('[data-tid], [data-key]') || e).dataset.tid || (e.closest('[data-key]') || e).dataset.key || '' }; }).filter((b) => b.x >= -1 && b.x + b.w <= innerWidth + 1 && b.y >= 0 && b.y + b.h <= innerHeight)"""


def part_tops(b, o):
    kinds = [k for k in F.KINDS if not OPT.get('only') or k in OPT['only'].split(',')]
    said, ims = [], []
    for i in range(0, len(kinds), 3):
        s = Phone(b, **{**o, 'kinds': kinds[i:i + 3]})
        s.seen()
        # Make another draws no phones since 23 December 2026: a picture and a name on each (tests/another.py).
        here = [('card', c) for c in s.p.evaluate(SCREENS, '.h-peek-screen')]
        s.p.add_style_tag(content=SQUARE)
        for what, c in here:
            pic = Image.open(io.BytesIO(s.p.screenshot(clip={'x': c['x'], 'y': c['y'], 'width': c['w'], 'height': max(30, c['h'])}))).convert('RGB')
            ims.append(pic)
            said.append((round(corner(pic, c['r'] / c['w'], o['tag'], f'{what} {c["name"]}'), 3), what, c['name']))
        s.end('tops')
    said.sort()
    if said: yes(said[len(said) // 2][0] < 0.09, f'{o["tag"]} tops: half of them have nothing for the first {said[len(said) // 2][0]:.0%} of their width')
    if ims and OPT.get('shots'): sheet(o['tag'] + ' tops', [i.crop((0, 0, i.width, min(i.height, i.width))).resize((180, 180)) for i in ims])
    print(f'     {o["tag"]} tops: {len(said)} drawn phones; the first ink from {said[0]} to {said[-1]} of the width down', flush=True)


def part_time(b, o):
    s = Phone(b, **o)
    s.seen()
    p = s.p
    if b.browser_type.name == 'chromium':
        p.evaluate("() => new PerformanceObserver((l) => l.getEntries().forEach((e) => window.__long.push([e.startTime, e.duration, (e.scripts || []).map((x) => (x.sourceFunctionName || x.invoker || '') + ' ' + Math.round(x.duration)).slice(0, 3).join(', ')]))).observe({ type: 'long-animation-frame', buffered: false })")
    rec = """(act) => new Promise((ok) => { const n = window.__vts.length, t0 = performance.now(), f = [], gr = []; let l = t0; window.__long.length = 0; eval(act); (function g(t) { const w = performance.now(); f.push([w - t0, w - l]); l = w; const o = document.querySelector('.lb-over'); if (o && !o.hasAttribute('data-wait') && !o.hasAttribute('data-rest') && w - t0 < 1200) gr.push(w - t0); w - t0 < 1500 ? requestAnimationFrame(g) : ok({ f, g: gr, v: window.__vts.slice(n).map((v) => [v.at - t0, v.began - t0, v.ended - t0]), long: window.__long.map((x) => [Math.round(x[0] - t0), Math.round(x[1]), x[2]]) }); })(); })"""
    for name, act in (('library to app', "document.querySelector('.h-ban').click()"), ('app to library', "document.querySelector('.hb-home').click()"), ('library to You', "document.querySelector('[aria-label=\"You and settings\"]').click()"), ('You to library', 'history.back()'),
                      ('library to first screen', "document.querySelector('.h-brandbtn').click()"), ('first screen to library', "document.querySelector('[aria-label=\"Your apps\"]').click()")):
        r = p.evaluate(rec, act)
        if r['g'] and not r['v']: r['v'] = [[0, r['g'][0], r['g'][-1]]]
        if not r['v']: continue
        at, began, ended = r['v'][0]
        during = [d for t, d in r['f'] if began + 5 < t <= ended + 5]
        print(f'     {o["tag"]} {name}: tap to moving {began:.0f} ms; {len(during)} frames, the slowest {max(during or [0]):.0f} ms, {sum(1 for d in during if d > 20)} late; heavy: {[x for x in r["long"] if x[0] < ended][:4]}', flush=True)
        p.wait_for_timeout(1500)
    s.end('time')


PARTS = ['screens', 'apple', 'grow', 'swipe', 'over', 'sheets', 'steps', 'made', 'remove', 'stills', 'tops', 'time']


def main():
    from playwright.sync_api import sync_playwright
    unknown = [a for a in ARGS if a not in PARTS]
    if unknown: sys.exit(f'no such part: {unknown}. The parts: {PARTS}')
    serve()
    with sync_playwright() as pw:
        for engine in ([OPT['engine']] if OPT.get('engine') else ['webkit', 'chromium']):
            b = pw.webkit.launch() if engine == 'webkit' else pw.chromium.launch(executable_path='/usr/bin/google-chrome' if os.path.exists('/usr/bin/google-chrome') else None, args=['--no-sandbox'])
            sizes = [tuple(map(int, OPT['size'].split('x')))] if OPT.get('size') else [(402, 874)] if OPT.get('quick') else [(402, 874), (375, 667)]
            for size in sizes:
                shades = [False] if OPT.get('light') else [True] if OPT.get('dark') else [engine == 'chromium'] if OPT.get('quick') else [False, True]
                for dark in shades:
                    for part in ARGS or PARTS:
                        if part in ('swipe', 'over', 'stills', 'remove', 'time') and dark and len(shades) > 1: continue  # nothing in them has a colour
                        if part == 'grow' and not OPT.get('size') and (size != sizes[0] or (dark and len(shades) > 1)): continue  # five minutes: once in each engine
                        tag = f'{engine} {size[0]} {"dark" if dark else "light"}'
                        t0 = time.time()
                        try: globals()['part_' + part](b, {'size': size, 'dark': dark, 'tag': tag})
                        except Exception as e: no(f'{tag} {part}: stopped: ' + ' '.join(str(e).split())[:260])
                        print(f'{tag} {part}: {time.time() - t0:.0f} s', flush=True)
            b.close()
    print(f'\n{len(bad)} faults')
    sys.exit(1 if bad else 0)


if __name__ == '__main__':
    main()
