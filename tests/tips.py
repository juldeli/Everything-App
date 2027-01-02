#!/usr/bin/env python3
"""The tips that point at an app's buttons, frame by frame, with the animations on (23 December 2026). Julian on his iPhone: Customise,
"Show the tips again" (in the app's menu since 23 December), Next: "it super glitched, like all over the place". No test had ever looked at them moving.

  npm run build && python3 tests/tips.py          everything, in the iPhone's engine and in Chrome's, two sizes, light and dark
  python3 tests/tips.py all hands calm            any of the parts
      --engine=webkit|chromium   one engine            --size=402x874     one size
      --light | --dark           one of the two        --only=todo,water  only these apps
      --dist=DIR                 another build         --films=DIR        a film of every walk, and its frames on one sheet

  all    his path in every app of ours and three the AI wrote: the gear, Show the tips again, Next to the end. In every picture drawn:
           - nothing shows before the sheet has gone
           - the ring sits on its button, and neither it, the words nor the page under them moves while they can be seen
           - they come and go by a plain fade, once each for every tip; nothing is blurred, cut out or moved
           - every tip whose button is there is shown, the page scrolled to it first if it must be; one whose button is not is left out
  hands  as people really tap: Next twice in a row, a tap outside, the button that is lit, the cross, the phone turned, the menu while a
         tip is up, the app closed half way, an app that moves its buttons about. And the first tips, that come by themselves: they
         never scroll the page
  calm   Reduce Motion: no fade at all, and no scrolling to be seen
  way    on the web link too every app that has tips has a way to see them again
  quiet  they come by themselves once, on the first quiet screen of a new app: never after the first real tap, never again another day, and
         the gear ends them (30 December 2026)
"""
import functools, gzip, http.server, io, json, os, re, shutil, socketserver, subprocess, sys, tempfile, threading, time, traceback

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
ARGS = [a for a in sys.argv[1:] if not a.startswith('--')]
OPT = dict(a[2:].split('=', 1) if '=' in a else (a[2:], '1') for a in sys.argv[1:] if a.startswith('--'))
sys.argv = sys.argv[:1]
PORT = int(os.environ.get('PORT', '9431'))  # before feelb, which names its own
sys.path.insert(0, HERE)
import looks as L  # noqa: E402
import feelb as F  # noqa: E402  (a phone with a library in it, and the tips read from the source)

DIST = OPT.get('dist') or os.environ.get('DIST') or os.path.join(ROOT, 'dist')
SAVES = json.load(gzip.open(os.path.join(HERE, 'health-saves.json.gz')))
WROTE = sorted(f[:-5] for f in os.listdir(os.path.join(HERE, 'kit', 'builds')) if f.endswith('.html'))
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
    socketserver.ThreadingTCPServer.allow_reuse_address = True
    s = socketserver.ThreadingTCPServer(('127.0.0.1', PORT), functools.partial(Quiet, directory=str(DIST)))
    s.daemon_threads = True
    threading.Thread(target=s.serve_forever, daemon=True).start()


# A browser driven by a test is shown no animations and no tips (router.ts, AppFrame.tsx): this one says it is not driven.
# Both engines are given the App Store version, which is what Julian has: there the gear opens our menu in every app. (Chrome had the web link
# until Show the tips again went from Customise to the menu; what became of it there is the part "way".)
APPLE = '&apple=1'
INIT = "if (window === top) Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false });"

# Every picture the app's page draws, written down after everything that moves things has had its turn and just before it is put up (a box
# that changes its size in each one has its observer called then). `says` is which button each sentence points at.
WATCH = r"""(says) => {
  if (window.__tw) { window.__tw.rows = []; return; }
  const w = (window.__tw = { rows: [] }), probe = document.createElement('i');
  probe.style.cssText = 'position:fixed;left:0;top:0;height:1px;width:1px;visibility:hidden;pointer-events:none';
  document.documentElement.append(probe);
  w.heard = []; ['touchstart', 'touchend', 'pointerdown', 'pointercancel', 'click'].forEach((k) => addEventListener(k, (e) => w.heard.push([k, Math.round(performance.now()), String(e.composedPath()[0].className || e.composedPath()[0].nodeName)]), true));
  const n = (v) => Math.round(v * 10) / 10, q = (e) => { const r = e.getBoundingClientRect(); return [n(r.left), n(r.top), n(r.width), n(r.height)]; };
  const round = (e) => { const r = e.getBoundingClientRect(); const x = Math.max(4, r.left - 6), y = Math.max(4, r.top - 6); return [n(x), n(y), n(Math.max(8, Math.min(innerWidth - 4, r.right + 6) - x)), n(Math.max(8, Math.min(innerHeight - 4, r.bottom + 6) - y))]; };
  const off = (a, b) => Math.max(...a.map((v, i) => Math.abs(v - b[i])));
  // The clear place in the dark: the second path of the mask (as it was) or of the drawing (as it is).
  const hole = (dim) => { const css = getComputedStyle(dim), m = css.webkitMaskImage || css.maskImage || ''; const d = m.includes('path') ? decodeURIComponent(m) : (dim.querySelector('path') || dim).getAttribute('d') || '';
    const k = /Z\s*M([\d.]+) ([\d.]+)H([\d.]+)A([\d.]+)[^V]*V([\d.]+)/.exec(d); if (!k) return null; const r = +k[4], x = +k[1] - r, y = +k[2]; return [n(x), n(y), n(+k[3] + r - x), n(+k[5] + r - y)]; };
  let odd = 0;
  new ResizeObserver(() => {
    const row = { t: performance.timeOrigin + performance.now(), W: innerWidth, H: innerHeight }, h = document.querySelector('everything-tips');
    w.rows.push(row);
    if (!h || !h.shadowRoot) return;
    const s = h.shadowRoot, dim = s.querySelector('.dim'), ring = s.querySelector('.ring'), tip = s.querySelector('.tip');
    if (!dim || !ring || !tip) return;
    const o = (e) => { let v = 1; for (let x = e; x && x.nodeType === 1; x = x.parentElement) v *= +getComputedStyle(x).opacity; return Math.round(v * 1000) / 1000; };
    row.dim = o(dim); row.ro = o(ring); row.to = o(tip); row.say = s.querySelector('.say').textContent; row.next = s.querySelector('.next').textContent;
    row.dots = s.querySelectorAll('.dots b').length; row.ring = q(ring); row.tip = q(tip); row.hole = hole(dim); row.n = q(s.querySelector('.next')); row.x = q(s.querySelector('.x'));
    const cd = getComputedStyle(dim); row.blur = /blur/.test((cd.backdropFilter || '') + (cd.webkitBackdropFilter || ''));
    row.moves = [...new Set((s.getAnimations ? s.getAnimations() : []).flatMap((a) => (a.effect ? a.effect.getKeyframes() : []).flatMap((k) => Object.keys(k).filter((x) => !/^(offset|computedOffset|easing|composite)$/.test(x)))))].filter((x) => x !== 'opacity');
    const all = says[row.say] ? [...document.querySelectorAll(says[row.say])].slice(0, 60).filter((e) => e.getBoundingClientRect().width > 5) : [];
    let best = null; for (const e of all) { const b = round(e); if (!best || off(b, row.ring) < off(best, row.ring)) best = b; }
    row.it = best; row.off = best ? n(off(best, row.ring)) : 999;
  }).observe(probe);
  (function f() { probe.style.width = (odd ^= 1) + 1 + 'px'; requestAnimationFrame(f); })();
}"""
# The same for our own page: is a sheet of ours on it?
SHEET = """() => { window.__sw = []; if (window.__swon) return; window.__swon = 1; (function f() { window.__sw.push([performance.timeOrigin + performance.now(), !!document.querySelector('.k-sheet-wrap')]); requestAnimationFrame(f); })(); }"""
# What shows now, or null: only once it stands still.
NOW = """() => { const h = document.querySelector('everything-tips'), s = h && h.shadowRoot; if (!s) return null; const t = s.querySelector('.tip'); if (+getComputedStyle(t).opacity < 0.995 || +getComputedStyle(s.querySelector('.ring')).opacity < 0.995) return null;
  const q = (e) => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; }; return { say: s.querySelector('.say').textContent, next: q(s.querySelector('.next')), x: q(s.querySelector('.x')), ring: q(s.querySelector('.ring')), tip: q(t) }; }"""
# Where the tips stand when they do not go on, and whether the page still draws (2 January 2027: one in 130 in the iPhone's engine never got to its next tip).
STANDS = """async () => { const s = document.querySelector('everything-tips').shadowRoot, o = (q) => +getComputedStyle(s.querySelector(q)).opacity, r = s.querySelector('.next').getBoundingClientRect(); let n = 0; const t0 = performance.now();
  await new Promise((done) => { const f = () => (++n < 5 ? requestAnimationFrame(f) : done()); requestAnimationFrame(f); setTimeout(done, 1500); });
  return JSON.stringify({ say: s.querySelector('.say').textContent, tip: o('.tip'), ring: o('.ring'), dim: o('.dim'), on: !!s.querySelector('.on'), next: [r.left, r.top, r.width, r.height].map(Math.round), pictures: n, in: Math.round(performance.now() - t0), moves: document.getAnimations().map((a) => a.playState + ' ' + a.currentTime).slice(0, 6), inner: [innerWidth, innerHeight], y: [...document.querySelectorAll('*')].filter((e) => e.scrollTop).map((e) => e.className + ' ' + e.scrollTop).slice(0, 4) }); }"""
GONE = "() => !document.querySelector('everything-tips')"
# Can somebody be shown this button? Asked in another way than the tips do it: put in the middle of the screen, is it what lies there?
THERE = """([sel, need]) => { const big = (e) => { const r = e.getBoundingClientRect(); return r.width > 5 && r.height > 5; }; if (need && ![...document.querySelectorAll(need)].some(big)) return false;
  const were = [document.scrollingElement, ...document.querySelectorAll('*')].filter((e) => e && e.scrollTop).map((e) => [e, e.scrollTop]); let ok = false;
  for (const e of [...document.querySelectorAll(sel)].slice(0, 60)) { if (!big(e)) continue; e.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' }); const r = e.getBoundingClientRect(), cs = getComputedStyle(e); if (r.left < -2 || r.right > innerWidth + 2 || cs.visibility === 'hidden' || +cs.opacity < 0.5) continue;
    const top = Math.max(0, r.top), end = Math.min(innerHeight, r.bottom); if (end - top < Math.min(r.height, 110) * 0.9) continue; const at = document.elementFromPoint(Math.min(innerWidth - 2, Math.max(1, r.left + r.width / 2)), Math.min(innerHeight - 2, (top + end) / 2)); if (at && (at === e || e.contains(at))) { ok = true; break; } }
  [document.scrollingElement, ...document.querySelectorAll('*')].forEach((e) => { if (e && e.scrollTop && !were.some((w) => w[0] === e)) e.scrollTop = 0; }); were.forEach(([e, y]) => (e.scrollTop = y)); return ok; }"""


def tips_of(kind, page):
    """The tips an app has, from the source or from the note at its end."""
    if kind in F.tips(): return F.tips()[kind]
    return {'tips': json.loads(re.findall(r'<!--\s*TOUR:\s*([\s\S]*?)-->', page)[-1])}


class Fresh:
    """A browser that is started again after every eight pages. One WebKit for all 32 apps grew until a cloud machine crawled or the page crashed: the
    next tip took more than four seconds, in another app each time (2 January 2027, four runs). Everything else is asked of the browser itself."""
    def __init__(self, start): self.start, self.b, self.n = start, start(), 0
    def new_context(self, **k):
        if self.n >= 8 and not self.b.contexts: self.b.close(); self.b, self.n = self.start(), 0
        self.n += 1
        return self.b.new_context(**k)
    def __getattr__(self, k): return getattr(self.b, k)


class Filmed:
    """The browser, with a film made of every page it opens when there is a folder for it."""
    def __init__(self, browser, folder, size):
        # (One dot for each point: more pictures in a second on a slow machine, and so more of each fade.)
        self.b, self.browser_type = browser, browser.browser_type
        self.o = {'device_scale_factor': 1, **({'record_video_dir': folder, 'record_video_size': {'width': size[0], 'height': size[1]}} if folder else {})}

    def new_context(self, **k): return self.b.new_context(**{**k, **self.o})


class Phone(F.Page):
    """A phone with these apps in it, all their tips seen long ago, open on the library."""
    def __init__(self, browser, kinds, size=(402, 874), dark=False, calm=False, used=True, seen=True, pages=None, more=APPLE):
        things, self.ids, self.pages = {'settings': {**F.SETTINGS, 'share': 'no', 'age': 'adult'}, 'ai-ok-2': True, 'tools': []}, {}, {}
        for i, k in enumerate(kinds):
            page = (pages or {}).get(k) or (open(os.path.join(HERE, 'kit', 'builds', k + '.html'), encoding='utf-8').read() if k in WROTE else F.model(k))
            t, _ = F.tool('app' if k in WROTE else k, i, page if 'NAME' in page else page + '<!-- NAME: Test -->')
            things['tools'].append(t)
            things['app:' + t['id']] = page
            if seen: things['app-tour:' + t['id']] = 'off'
            if used and k in SAVES: things['d:' + t['id']] = SAVES[k]['data']
            self.ids[k], self.pages[k] = t['id'], page
        super().__init__(browser if isinstance(browser, Filmed) else Filmed(browser, '', size), 'moves=1' + more, size=(f'{size[0]}x{size[1]}', size[0], size[1], 0, 0), dark=dark, calm=calm, seed=things, port=PORT, tours=False, init=INIT)

    def open(self, kind):
        self.p.evaluate("(id) => { location.hash = '#/t/' + id }", self.ids[kind])
        self.p.wait_for_function("(id) => { const f = document.querySelector('iframe.ap-frame'); return location.hash === '#/t/' + id && f && f.classList.contains('is-loaded') }", arg=self.ids[kind], timeout=30000)
        self.f = self.p.query_selector('iframe.ap-frame').content_frame()
        self.f.wait_for_function('() => document.readyState === "complete" && document.body.innerText.trim().length > 12', timeout=30000)
        self.p.wait_for_timeout(900)
        self.plan = tips_of(kind, self.pages[kind])
        self.says = {t['say']: t['sel'] for t in self.plan['tips']}
        return self.f

    def home(self):
        self.p.evaluate("() => { location.hash = '#/' }")
        self.p.wait_for_selector('iframe.ap-frame', state='detached', timeout=9000)
        self.p.wait_for_timeout(450)

    def finger(self, x, y):
        """A real touch, at a place in the app's own page."""
        at = self.p.query_selector('iframe.ap-frame').bounding_box()
        self.p.touchscreen.tap(at['x'] + x, at['y'] + y)

    def quiet(self):
        """A note of ours over the foot of the app (an old app of the AI's that has a fault of its own) is answered first."""
        b = self.p.locator('button:has-text("Not now")')
        if b.count() and b.first.is_visible():
            b.first.tap()
            self.p.wait_for_timeout(400)

    def on(self, box): self.finger(box[0] + box[2] / 2, box[1] + box[3] / 2)

    def again(self):
        """The app's menu, Show the tips again. False where there is no such row."""
        self.quiet()
        self.p.locator('.hb-gear').tap()
        b = L.row(self.p, 'Show the tips again')
        # On the web link the gear opens the app's own settings where it has them, and there is no way to the tips there.
        try: b.wait_for(timeout=5000)
        except Exception: return False
        self.p.wait_for_function("() => { const s = document.querySelector('.mn-sheet'), y = s && s.getBoundingClientRect().top, was = window.__mny; window.__mny = y; return s && was === y; }", polling=80)
        self.f.evaluate(WATCH, self.says)
        self.p.evaluate(SHEET)
        self.errors.clear()  # an app's own faults, before the tips
        # Safari's engine now and then gives a tap's click to the page behind it (see "a click that lands behind the tip"): whether the row heard it is asked, and
        # only a tap that nobody heard is given once more.
        b.evaluate("(e) => { window.__rowheard = 0; e.addEventListener('click', () => { window.__rowheard = 1; }, { capture: true, once: true }); }")
        b.tap()
        self.p.wait_for_timeout(250)  # timing: why: a click comes at most some tens of milliseconds after its tap
        if not self.p.evaluate('() => window.__rowheard'):
            print('     a tap on "Show the tips again" was not heard by it: once more', flush=True)
            if not b.count() or not b.is_visible(): self.p.locator('.hb-gear').tap(); b.wait_for(timeout=5000)
            b.tap()
        return True

    def tip(self, most=9, than=''):
        """The tip that shows, once it stands still; None once there is none, or after `most` seconds."""
        end = time.time() + most
        while time.time() < end:
            t = self.f.evaluate(NOW)
            if t and t['say'] != than: return t
            if than and self.f.evaluate(GONE): return None
            self.p.wait_for_timeout(40)
        return None

    def rows(self): return self.f.evaluate('() => window.__tw.rows')
    def sheets(self): return self.p.evaluate('() => window.__sw')

    def fine(self, where):
        """No error since the tips were asked for."""
        # (The sleep app the AI wrote on 17 December has a fault of its own: it takes the day its calendar is handed for a Date.)
        for e in dict.fromkeys(x for x in self.errors if not ('17dec-kit-sleep' in where and 'getFullYear' in x)): no(f'{where}: an error on the page: {e}')

    def end(self, where):
        self.p.unroute_all(behavior='ignoreErrors')
        self.ctx.unroute_all(behavior='ignoreErrors')
        film = self.p.video
        self.ctx.close()
        return film.path() if film else None


def seen(where, rows, sheets=(), calm=False, cut=0, pushed=False):
    """Every picture of a walk, measured. `cut`: how many tips were taken away and brought back (the phone turned); `pushed`: the app
    itself moved its button under one."""
    up = [r for r in rows if r.get('dim', 0) > 0.01 or r.get('to', 0) > 0.01 or r.get('ro', 0) > 0.01]
    if not yes(up, f'{where}: no tip was ever seen'): return
    t0, at = up[0]['t'], lambda r: f'{r["t"] - up[0]["t"]:.0f} ms'
    late = max((t for t, on in sheets if on), default=0)
    yes(t0 >= late, f'{where}: the first tip shows {late - t0:.0f} ms before the sheet has gone')
    say = lambda what, some: some and no(f'{where}: {what}, on {len(some)} of {len(up)} pictures (first at {at(some[0])}: "{some[0]["say"][:40]}")')
    say(f'the ring is not on its button, by up to {max((r["off"] for r in up), default=0):.0f} points', [r for r in up if r['ro'] > 0.02 and r['off'] > 1])
    say('the clear place in the dark is not under the ring', [r for r in up if r['dim'] > 0.02 and (not r['hole'] or max(abs(a - b) for a, b in zip(r['hole'], r['ring'])) > 1)])
    say('the rest of the page is blurred', [r for r in up if r['blur']])
    moves = sorted({m for r in up for m in r['moves']})
    say(f'something other than a fade moves ({", ".join(moves)})', [r for r in up if r['moves']])
    say('the ring, the dark and the words do not come and go together', [r for r in up if max(r['dim'], r['ro'], r['to']) - min(r['dim'], r['ro'], r['to']) > 0.12])
    pairs = [(a, b) for a, b in zip(rows, rows[1:]) if a.get('dim', 0) > 0.02 and b.get('dim', 0) > 0.02]
    far = lambda a, b: max(abs(x - y) for x, y in zip(a, b))
    for what, key in (('the ring', 'ring'), ('the clear place', 'hole'), ('the box with the words', 'tip')):
        jumps = [(b, far(a[key], b[key])) for a, b in pairs if a[key] and b[key] and far(a[key], b[key]) > 0.6 and not (a['it'] and b['it'] and far(a['it'], b['it']) > 0.6)]
        if jumps: no(f'{where}: {what} moves while it can be seen, {len(jumps)} times, by up to {max(j for _, j in jumps):.0f} points at once (first at {at(jumps[0][0])})')
    slid = [b for a, b in pairs if a['say'] == b['say'] and a['it'] and b['it'] and far(a['it'], b['it']) > 0.6]
    how = next((f' (from {a["it"]} to {b["it"]}, dark {a["dim"]} then {b["dim"]})' for a, b in pairs if a['say'] == b['say'] and a['it'] and b['it'] and far(a['it'], b['it']) > 0.6), '')
    if not pushed: say('the page moves under a tip' + how, slid)
    say('the words change while they can be read', [b for a, b in pairs if a['say'] != b['say'] and max(a['to'], b['to']) > 0.05])
    # One fade in and one out for each tip, each going one way.
    turns, way, v, n = 0, 0, 0.0, 1
    for r in rows:
        o = r.get('dim', 0)
        if abs(o - v) < 0.004: continue
        if (o > v) != (way > 0): turns, way = turns + 1, 1 if o > v else -1
        v = o
    n = len(dict.fromkeys(r['say'] for r in up if r['to'] > 0.5))
    yes(turns <= 2 * (n + cut), f'{where}: the dark comes and goes {turns / 2:.1f} times for {n} tips: a flash')
    say('the screen is dark with no words on it', [r for r in up if r['dim'] > 0.9 and r['to'] < 0.5])
    part = [r for r in up if 0.02 < r['dim'] < 0.98]
    if calm: yes(not part, f'{where}: with Reduce Motion {len(part)} pictures are part of a fade')
    gaps = sorted(b['t'] - a['t'] for a, b in pairs)
    return {'n': n, 'pictures': len(up), 'slowest': gaps[-1] if gaps else 0, 'usual': gaps[len(gaps) // 2] if gaps else 0}


def walk(s, kind, where, calm=False):
    """The gear, Show the tips again, Next to the end."""
    f = s.open(kind)
    if s.plan.get('wait') and f.evaluate(THERE, [s.plan['wait'], '']): return print(f'     {where}: waits for its first question', flush=True)
    want = [t['say'] for t in s.plan['tips'] if f.evaluate(THERE, [t['sel'], t.get('need', '')])]
    # The Safari engine can still be laying out the bar at the bottom when it is first asked (26 December 2026: Water's Challenges, one size in twelve).
    for _ in range(6):
        if len(want) == len(s.plan['tips']): break
        s.p.wait_for_timeout(250)  # timing: why: the page has opened and settles; a button that is not there stays so after a second and a half
        want = [t['say'] for t in s.plan['tips'] if f.evaluate(THERE, [t['sel'], t.get('need', '')])]
    if not s.again():
        return no(f'{where}: there is no way to "Show the tips again"')
    had, t, last = [], s.tip(), None
    while t and len(had) < 9:
        had.append(t['say'])
        s.p.wait_for_timeout(260)
        s.quiet()
        last = t['next']
        f.evaluate('() => { window.__tw.heard = []; }')
        s.on(t['next'])
        was, t = t['say'], s.tip(5, t['say'])  # a slow cloud machine once took more than four seconds; where the tips are gone it says so at once
        if not t and not f.evaluate(GONE):
            # The tip still stands. Was it pressed at all? Where the page heard nothing, the test's own tap got lost on its way in, and it is pressed once more, as
            # anybody would. A press that the page did hear and that did nothing is a fault of ours, and stays one (2 January 2027).
            heard = f.evaluate('() => window.__tw.heard')
            print(f'     {where}: pressed Next, and after five seconds the page had heard {heard}', flush=True)
            if not heard and (f.evaluate(NOW) or {}).get('say') == was: s.on(last)
            t = s.tip(7, was)
    s.p.wait_for_timeout(350)
    if not f.evaluate(GONE): print(f'     {where}: it stands so: {f.evaluate(STANDS)}, and the last press was at {last}', flush=True)
    yes(f.evaluate(GONE), f'{where}: the tips are still there after the last one')
    s.fine(where)
    yes(had == want, f'{where}: of the {len(want)} tips whose button is there it shows {len(had)}, and leaves out {[w for w in want if w not in had]}{"; not there but shown: " + str([h for h in had if h not in want]) if set(had) - set(want) else ""} (dots: {[r["dots"] for r in s.rows() if r.get("dots")][:1]})')
    r = seen(where, s.rows(), s.sheets(), calm) if want else None
    if r: print(f'     {where}: {r["n"]} tips, {r["pictures"]} pictures, usually {r["usual"]:.0f} ms apart, the slowest {r["slowest"]:.0f}', flush=True)


def film(path, name):
    """The film and a sheet of its frames, for a person to step through."""
    if not path: return
    os.makedirs(OPT['films'], exist_ok=True)
    out = os.path.join(OPT['films'], name + '.webm')
    shutil.move(str(path), out)
    print(f'     film: {out}', flush=True)


def turns():
    for engine in ('webkit', 'chromium'):
        if OPT.get('engine', engine) != engine: continue
        for size in ((402, 874), (375, 667)):
            if OPT.get('size', f'{size[0]}x{size[1]}') != f'{size[0]}x{size[1]}': continue
            for dark in (False, True):
                if OPT.get('dark' if not dark else 'light'): continue
                yield engine, size, dark


def kinds(): return [k for k in (sorted(F.tips()) + WROTE) if not OPT.get('only') or k in OPT['only'].split(',')]


def part_all(b, size, dark, tag):
    if OPT.get('films'):  # each app on a phone of its own, filmed
        for k in kinds():
            folder = tempfile.mkdtemp()
            s = Phone(Filmed(b, folder, size), [k], size, dark)
            walk(s, k, f'{tag} {k}')
            film(s.end(f'{tag} {k}'), f'{tag} {k}'.replace(' ', '-'))
        return
    s = Phone(b, kinds(), size, dark)
    for k in kinds():
        try: walk(s, k, f'{tag} {k}')
        except Exception as e: no(f'{tag} {k}: STOPPED: {type(e).__name__}: {str(e)[:300]}')
        s.home()
    s.end(tag)


def part_hands(b, size, dark, tag):
    at = lambda s, f, sel: f.evaluate('(q) => { const r = document.querySelector(q).getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; }', sel)
    count = lambda s: s.f.evaluate("() => document.querySelector('#num').innerText")
    kept = lambda s: s.kept('app-tour:' + s.ids['water'])
    s = Phone(b, ['water', 'todo'], size, dark)
    f = s.open('water')
    all_ = [t['say'] for t in s.plan['tips'] if f.evaluate(THERE, [t['sel'], t.get('need', '')])]
    yes(len(all_) > 2, f'{tag} hands: water has only {len(all_)} tips to try this on')

    # Next, twice in a row and then three times, as fast as a finger goes: one tip further, never two.
    for taps, gap in ((2, 110), (3, 90)):
        where = f'{tag} Next {taps} times in a row'
        s.again()
        t = s.tip()
        if not yes(t and t['say'] == all_[0], f'{where}: it begins with {t and t["say"]!r}'): continue
        for _ in range(taps):
            s.on(t['next'])
            s.p.wait_for_timeout(gap)
        u = s.tip(4, t['say'])
        yes(u and u['say'] == all_[1], f'{where}: after {t["say"]!r} comes {u and u["say"]!r}, not {all_[1]!r}')
        s.p.wait_for_timeout(500)
        if u: s.on(u['x'])
        s.p.wait_for_timeout(450)
        yes(f.evaluate(GONE) and kept(s) == 'off', f'{where}: the cross leaves the tips there ({kept(s)})')
        seen(where, s.rows(), s.sheets())

    # Safari's engine once in some hundreds gives the click to the page behind the tip (2 January 2027, heard in the cloud): made so here, by taking the tips out
    # of the way between the finger's coming down and going up. It is still Next.
    where = f'{tag} a click that lands behind the tip'
    s.again()
    t = s.tip()
    if yes(t, f'{where}: no tip'):
        s.p.wait_for_timeout(450)  # timing: why: a second press within 350 ms is not for the next tip
        fr = s.p.query_selector('iframe.ap-frame').bounding_box()
        s.p.mouse.move(fr['x'] + t['next'][0] + t['next'][2] / 2, fr['y'] + t['next'][1] + t['next'][3] / 2)
        s.p.mouse.down()
        f.evaluate("() => { document.querySelector('everything-tips').style.transform = 'translateX(-3000px)'; }")
        s.p.mouse.up()
        f.evaluate("() => { const h = document.querySelector('everything-tips'); if (h) h.style.transform = ''; }")
        u = s.tip(4, t['say'])
        yes(u and u['say'] == all_[1], f'{where}: after {t["say"]!r} comes {u and u["say"]!r}, not {all_[1]!r}')
        s.p.wait_for_timeout(500)  # timing: why: as above
        x = u or t
        s.on(x['x'])
        s.p.wait_for_timeout(450)  # timing: why: a second press within 350 ms is not for the next tip

    # Beside the light: the next tip, and the app is not touched. On the light: the tips go, and the button does what it does.
    where = f'{tag} a tap beside the light'
    n = count(s)
    s.again()
    t = s.tip()
    clear = lambda y: all(not (b[1] - 12 < y < b[1] + b[3] + 12) for b in (t['ring'], t['tip']))
    s.finger(40, next(y for y in range(int(s.p.query_selector('iframe.ap-frame').bounding_box()['height']) - 60, 90, -20) if clear(y)))
    u = s.tip(4, t['say'])
    yes(u and u['say'] == all_[1] and count(s) == n, f'{where}: brings {u and u["say"]!r}, and the app went from {n} to {count(s)}')
    s.on(u['x'])
    s.p.wait_for_timeout(450)
    seen(where, s.rows(), s.sheets())
    where = f'{tag} a tap on the light'
    s.again()
    s.tip()
    s.on(at(s, f, '[data-cup]'))
    s.p.wait_for_timeout(700)
    for _ in range(15):  # a crowded cloud machine was once still fading them out after 0.7 s; "all" is what times the fade
        if f.evaluate(GONE): break
        s.p.wait_for_timeout(200)
    yes(f.evaluate(GONE) and count(s) != n, f'{where}: the tips are {"gone" if f.evaluate(GONE) else "still there"}, and the app went from {n} to {count(s)}')
    seen(where, s.rows(), s.sheets(), pushed=True)

    # The menu while a tip is up, and Show the tips again: from the beginning, never two of them at once.
    where = f'{tag} asked for again while one is up'
    s.again()
    s.on(s.tip()['next'])
    s.tip(4, all_[0])
    f.evaluate("() => { const w = window.__tw; w.most = 0; new MutationObserver(() => (w.most = Math.max(w.most, document.querySelectorAll('everything-tips').length))).observe(document.documentElement, { childList: true }); }")
    s.again()
    t, end = None, time.time() + 6
    while time.time() < end and not (t and t['say'] == all_[0]): t = s.tip(1)
    yes(t and t['say'] == all_[0] and f.evaluate('() => window.__tw.most') <= 1, f'{where}: it begins with {t and t["say"]!r}, {f.evaluate("() => window.__tw.most")} at once')
    s.on(t['x'])
    s.p.wait_for_timeout(450)

    # The first one's control is not there for a moment as they are asked for: they still begin with it (27 December 2026).
    where = f'{tag} asked for with the first control away for a moment'
    f.evaluate("""() => { const e = document.querySelector('#cups'); e.style.visibility = 'hidden'; const on = (m) => { if (!m.data || m.data.op !== 'tour') return; removeEventListener('message', on); setTimeout(() => (e.style.visibility = ''), 450); }; addEventListener('message', on); }""")
    s.again()
    t = s.tip()
    yes(t and t['say'] == all_[0], f'{where}: it begins with {t and t["say"]!r}')
    if t: s.on(t['x'])
    s.p.wait_for_timeout(450)  # timing: the tips fade away

    # A phone so busy that a smooth scroll does not get there in time: every tip still comes (29 December 2026, Shopping).
    where = f'{tag} a scroll that does not come'
    f.evaluate("""() => { const e = document.querySelector('#cups'), d = document.createElement('div'); d.id = 'push'; d.style.cssText = 'height:1400px;flex:none'; e.parentElement.insertBefore(d, e); document.querySelectorAll('*').forEach((x) => { if (x.scrollTop) x.scrollTop = 0; });
      const was = window.__siv = Element.prototype.scrollIntoView; Element.prototype.scrollIntoView = function (o) { if (!o || o.behavior !== 'smooth') return was.call(this, o); }; }""")
    s.again()
    t = s.tip()
    yes(t and t['say'] == all_[0], f'{where}: it begins with {t and t["say"]!r}')
    if t: s.on(t['x'])
    s.p.wait_for_timeout(450)  # timing: the tips fade away
    f.evaluate("() => { document.querySelector('#push').remove(); Element.prototype.scrollIntoView = window.__siv; document.querySelectorAll('*').forEach((e) => { if (e.scrollTop) e.scrollTop = 0; }); }")

    # The app moves its button while a tip shows, and then takes it away: the ring goes with it, and then on to the next.
    where = f'{tag} an app that moves its button'
    s.again()
    s.tip()
    f.evaluate("() => { const d = document.createElement('div'), e = document.querySelector('#cups'); d.id = 'push'; d.style.height = '24px'; e.parentElement.insertBefore(d, e); }")
    s.p.wait_for_timeout(300)
    f.evaluate("() => document.querySelector('#push').remove()")
    s.p.wait_for_timeout(300)
    seen(where, s.rows(), s.sheets(), pushed=True)
    f.evaluate("() => (document.querySelector('#cups').style.display = 'none')")
    u = s.tip(4, all_[0])
    yes(u and u['say'] == all_[1], f'{where}: with its button gone the tip stays: {u and u["say"]!r}')
    if u: s.on(u['x'])  # before the button is put back, which moves the cross
    s.p.wait_for_timeout(450)
    yes(f.evaluate(GONE), f'{where}: the cross leaves the tips there')
    f.evaluate("() => (document.querySelector('#cups').style.display = '')")

    # The phone turned while a tip shows, and in the middle of a fade.
    for when in (0, 90):
        where = f'{tag} the phone turned {"in the middle of a fade" if when else "under a tip"}'
        s.again()
        t = s.tip()
        if when:
            s.on(t['next'])
            s.p.wait_for_timeout(when)
        s.p.set_viewport_size({'width': size[1], 'height': size[0]})
        s.p.wait_for_timeout(1500)
        u = s.tip(5)
        yes(u and u['say'] == all_[1 if when else 0], f'{where}: it shows {u and u["say"]!r}')
        if u: yes(u['tip'][0] >= 0 and u['tip'][1] >= 0 and u['tip'][0] + u['tip'][2] <= f.evaluate('innerWidth') and u['tip'][1] + u['tip'][3] <= f.evaluate('innerHeight') + 1, f'{where}: the words are off the screen: {u["tip"]}')
        s.p.set_viewport_size({'width': size[0], 'height': size[1]})
        s.p.wait_for_timeout(1500)
        u = s.tip(5)
        if yes(u, f'{where}: gone once it is turned back'): s.on(u['x'])
        s.p.wait_for_timeout(450)
        seen(where, s.rows(), s.sheets(), cut=2)

    # Left in the middle of a fade, by the E: nothing is left behind, and the next app opens as ever.
    where = f'{tag} left half way'
    s.again()
    s.on(s.tip()['next'])
    s.p.wait_for_timeout(80)
    s.p.locator('.hb-home').tap()
    s.p.wait_for_selector('iframe.ap-frame', state='detached', timeout=9000)  # it stays until the move home is over, and the next must not be taken for it
    s.p.wait_for_selector('.h-ban', timeout=9000)
    f = s.open('todo')
    s.p.wait_for_timeout(2500)
    yes(f.evaluate(GONE), f'{where}: a tip turns up in another app, whose tips are off')
    s.fine(where)
    s.home()
    s.end(f'{tag} hands')

    # The first tips, that come by themselves: two at most, on what is on the screen, and the page is never scrolled for them.
    s = Phone(b, ['sleep', 'habits', 'todo'], size, dark, seen=False)
    for k in s.ids:
        where = f'{tag} the first tips of {k}'
        f = s.open(k)
        f.evaluate(WATCH, s.says)
        f.evaluate("() => { window.__slid = 0; addEventListener('scroll', () => window.__slid++, true); }")
        had, t = [], s.tip(12)
        while t and len(had) < 9:
            had.append(t['say'])
            s.p.wait_for_timeout(500)
            s.on(t['next'])
            t = s.tip(12, t['say'])  # a slow cloud machine once took more than four seconds; where the tips are gone it says so at once
        yes(1 <= len(had) <= 2, f'{where}: {len(had)} of them, not one or two')
        yes(not f.evaluate('() => window.__slid'), f'{where}: the page was scrolled for them')
        s.p.wait_for_timeout(300)
        seen(where, s.rows())
        yes(len(s.kept('app-tour:' + s.ids[k]) or []) == len(had), f'{where}: {had} shown, kept as {s.kept("app-tour:" + s.ids[k])}')
        s.home()
    s.end(f'{tag} first tips')
    print(f'     {tag}: hands done', flush=True)


def part_calm(b, size, dark, tag):
    some = [k for k in kinds() if k in ('water', 'todo', 'sleep', 'books', WROTE[0]) or OPT.get('only')]
    s = Phone(b, some, size, dark, calm=True)
    for k in some:
        walk(s, k, f'{tag} calm {k}', calm=True)
        s.home()
    s.end(f'{tag} calm')


def part_way(b, size, dark, tag):
    """On the web link, where the gear opens an app's own settings if it has them (once for each engine: it is the same on every size)."""
    if (size, dark) != ((402, 874), False) and not OPT.get('size'): return
    if dark and not OPT.get('dark'): return
    s = Phone(b, kinds(), size, dark, more='')
    none = []
    for k in kinds():
        s.open(k)
        s.quiet()
        if s.plan['tips'] and not s.again(): none.append(k)
        s.home()
    if none: no(f'{tag}: on the web link {len(none)} of {len(kinds())} apps have no way to "Show the tips again": the gear opens their own settings ({", ".join(none)})')
    s.end(f'{tag} way')


def part_quiet(b, size, dark, tag):
    """30 December 2026: a first tip stood over an app's settings and lit up "Delete everything"; others came up in the middle of using an app, or on a
    later day, and took the next tap."""
    if dark and not OPT.get('dark'): return
    s = Phone(b, ['water', 'habits', 'periods', 'todo'], size, dark, seen=False, used=False)
    none = lambda where, secs: yes(not s.tip(secs), f'{where}: a tip comes up by itself')
    press = lambda sel: (s.f.locator(sel).first.scroll_into_view_if_needed(), s.f.locator(sel).first.tap())

    # Used at once: nobody who is already getting on with it is shown how.
    where = f'{tag} the first tap comes before the tips'
    s.p.evaluate("(id) => { location.hash = '#/t/' + id }", s.ids['water'])
    s.p.wait_for_selector('iframe.ap-frame.is-loaded', timeout=30000)
    s.f = s.p.query_selector('iframe.ap-frame').content_frame()
    press('[data-cup]')
    none(where, 5)
    yes(s.kept('app-tour:' + s.ids['water']) == [], f'{where}: it is not noted ({s.kept("app-tour:" + s.ids["water"])})')
    s.home()
    s.open('water')
    none(where + ', opened again', 4)
    s.home()

    # Shown once, on the first quiet screen; the gear ends them, and nothing comes over what it opens.
    where = f'{tag} the gear under a tip'
    s.open('habits')
    t = s.tip(12)
    yes(t, f'{where}: no first tip on a new app')
    s.p.locator('.hb-gear').tap()
    s.p.wait_for_timeout(600)  # timing: why: the fade of the tip, 0.2 s
    yes(s.f.evaluate(GONE), f'{where}: the tip is still there under our menu')
    L.row(s.p, 'App settings').tap()
    none(where + ', then its settings', 5)
    s.home()
    s.open('habits')
    none(f'{tag} another day', 4)
    s.home()

    # The first questions of an app are not yet using it: its tips come after them.
    where = f'{tag} an app with a first question'
    s.open('periods')
    press('#su-when [data-v="0"]')
    s.p.wait_for_timeout(300)
    press('#su-go')
    yes(s.tip(12), f'{where}: no tips after it')
    s.home()

    # Opened and only looked at until a tap: then none, however long it is left alone.
    where = f'{tag} read to the end'
    s.open('todo')
    t = s.tip(12)
    while t:
        s.on(t['next'])
        t = s.tip(12, t['say'])  # a slow cloud machine once took more than four seconds; where the tips are gone it says so at once
    s.p.wait_for_timeout(400)
    press('[data-tab=up]:visible')
    none(where + ', half a minute later', 28)
    s.end(f'{tag} quiet')


PARTS = {'all': part_all, 'hands': part_hands, 'calm': part_calm, 'way': part_way, 'quiet': part_quiet}


def main():
    from playwright.sync_api import sync_playwright
    serve()
    t0 = time.time()
    with sync_playwright() as pw:
        for engine, size, dark in turns():
            b = Fresh(getattr(pw, engine).launch)
            for name, part in PARTS.items():
                if ARGS and name not in ARGS: continue
                tag = f'{engine} {size[0]}x{size[1]} {"dark" if dark else "light"}'
                print(f'== {name}, {tag}', flush=True)
                try: part(b, size, dark, tag)
                except Exception as e: no(f'{tag} {name}: STOPPED at line {[t.lineno for t in traceback.extract_tb(e.__traceback__) if t.filename.endswith("tips.py")]}: {type(e).__name__}: {str(e)[:400]}')
            b.close()
    print(f'{len(bad)} problem(s) in {time.time() - t0:.0f}s')
    for x in bad: print(' -', x)
    sys.exit(1 if bad else 0)


if __name__ == '__main__':
    main()
