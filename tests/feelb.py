#!/usr/bin/env python3
"""Three steps with a feel of their own (order H, 22 December 2026): the first screen (?feel=first), the first opening of a made
app (?feel=open) and coming back after some days (?feel=back), on a build with every server stood in for.

  npm run build && python3 tests/feelb.py          everything (about forty minutes; at one size, with --size, about fifteen)
  python3 tests/feelb.py first open back words     any of the parts
      --dist=DIR      another build (dist by default)
      --before=DIR    a build from before all this: with no switch every picture, every page and every file asked for is the same
      --iphone=DIR    the iPhone app (VITE_NATIVE=1): none of it in there
      --size=402x874  only that size          --only=quit,focus   only those apps, in the part that opens all 32 (acts and saves
                      are what a touch and a save do); or only those parts of the return: sizes, asleep, order, once, ends, not, then;
                      or, in "off", only the places with those words in their names ("library", "first=a", "light")
      --shots=DIR     a picture of every state it looks at
  python3 tests/feelb.py film --out=DIR [--only=today,first,open,back]
                      films the three for the deck, one frame at a time (H.264, 30 a second, 402 wide, no sound), and takes the
                      stills of them, and of the same three as they are today

  words   how long somebody has been away, in words
  first   a, b and c at three sizes, light and dark: the window, the edge, the box, Apple's line and Ready now; the window gives way
          and nothing is lost; a tap on it opens the box and picks nothing; swipes; the way out; less motion; no signal
  open    the ring and its sentence in each of the 32 ready-made apps, on the screen and never over another button; what a press, a
          touch and twelve seconds do; the first save's ring, once, in the first app, only after a touch
  back    once for each time away; never after a reminder's tap, during a build or with the plans due; a tap ends it at once
  webkit  the same three in Safari's engine, once each at two sizes
  off     with no switch nothing differs (needs --before)
  iphone  nothing of it in the iPhone app (needs --iphone)
"""
import datetime, io, json, os, pathlib, re, subprocess, sys, time

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
ARGS = [a for a in sys.argv[1:] if not a.startswith('--')]
OPT = dict(a[2:].split('=', 1) if '=' in a else (a[2:], '1') for a in sys.argv[1:] if a.startswith('--'))
os.environ.setdefault('PORT', '8961')
sys.argv = sys.argv[:1]  # run.py reads the command line for itself
sys.path.insert(0, HERE)
import laws as L  # noqa: E402
import run as R  # noqa: E402

sys.path.insert(0, os.path.join(ROOT, 'tools', 'loops'))
from serve import serve  # noqa: E402  (a film can be started from its middle, as on the live link)

sys.path.insert(0, os.path.join(ROOT, 'kit'))
from build import build as built  # noqa: E402  (kit/build.py: the kit written into a ready-made app, as the phone does it)

PORT = int(os.environ['PORT'])
DIST = pathlib.Path(OPT.get('dist', os.path.join(ROOT, 'dist')))
SHOTS = OPT.get('shots')
CHROME = '/usr/bin/google-chrome'  # Chrome itself: the films are H.264, and Playwright's own Chromium cannot play them
NOW = datetime.datetime(2026, 12, 22, 9, 41)
DAY = 86_400_000
bad: list[str] = []
# For the films: a sealed page in the same process as ours, not one of its own, so that the clock that is moved on by hand is in it
# before the page begins. (The other features are the ones Playwright turns off itself: the last list wins.)
ONE_HOUSE = ['--disable-features=IsolateSandboxedIframes,PaintHolding,LazyFrameLoading,Translate,HttpsUpgrades,ThirdPartyStoragePartitioning,MediaRouter,GlobalMediaControls,DestroyProfileOnBrowserClose,OptimizationHints']
PW: list = []  # Playwright itself, for the one picture that is taken in Safari's engine


def no(what):
    bad.append(what)
    print('  NO ', what, flush=True)


def yes(ok, what):
    if not ok:
        no(what)
    return ok


# Width, height, and what the clock and the bar at the foot take of it. The last is an iPad's window: there the web link shows the app
# as a phone in the middle of it (styles.css).
SIZES = [('375x667', 375, 667, 0, 0), ('402x874', 402, 874, 59, 34), ('820x1180', 820, 1180, 0, 0)]
if OPT.get('size'):
    SIZES = [x for x in SIZES if x[0] == OPT['size']]
KINDS = sorted(f[:-5] for f in os.listdir(os.path.join(ROOT, 'kit', 'models')) if f.endswith('.html') and not f.endswith('-v1.html'))
OPEN = {'access-control-allow-origin': '*'}
SETTINGS = {'track': False, 'rec': False, 'sound': False, 'invite': '', 'owner': False, 'seen': True, 'age': '', 'help': 'no'}


def model(kind):
    return open(os.path.join(ROOT, 'kit', 'models', kind + '.html'), encoding='utf-8').read()


def named(page):
    return re.search(r'NAME\s*:\s*([^\n]*)', page).group(1).strip()


def tool(kind, n=0, page=None):
    """One of our own apps as the library keeps it, and its page."""
    page = page or model(kind)
    t = {'v': 1, 'id': f'{kind}{n}', 'def': 'app', 'name': named(page), 'look': {'hue': 'leaf', 'mode': 'auto', 'emoji': '\u2728', 'shape': 1}, 'made': 1_766_000_000_000 + n * 1000, 'a': {}, 'o': {}, 'cfg': {'kind': 'app', 'wish': 'a ' + named(page).lower()}}
    return t, page


def library(*kinds, used=None):
    """A phone's store with these apps in it, the last one named made last. `used` has what each has saved."""
    out = {'settings': SETTINGS, 'tools': []}
    for n, k in enumerate(kinds):
        t, page = tool(k, n)
        out['tools'].append(t)
        out['app:' + t['id']] = page
        out['app-tour:' + t['id']] = 'off'
        if used and k in used:
            out['d:' + t['id']] = used[k]
    return out


class Page:
    """One phone with a clean store. `q` is what the link says after the code; `seed` is put in the store before the app starts."""

    def __init__(self, browser, q='', size=SIZES[0], dark=False, calm=False, seed=None, clock=None, at='', ai=True, finger=True, port=PORT, init=None, block=None, tours=True, stopped=False):
        _, w, h, top, foot = size
        self.w, self.h = w, h
        self.ctx = browser.new_context(viewport={'width': w, 'height': h}, device_scale_factor=2, has_touch=finger, is_mobile=finger, color_scheme='dark' if dark else 'light', reduced_motion='reduce' if calm else 'no-preference', locale='en-GB', timezone_id='Europe/London')
        self.got, self.errors, self.made, self.held = [], [], [], []
        if init:
            self.ctx.add_init_script(init)
        self.p = p = self.ctx.new_page()
        if (top or foot) and browser.browser_type.name == 'chromium':
            self.ctx.new_cdp_session(p).send('Emulation.setSafeAreaInsetsOverride', {'insets': {'top': top, 'bottom': foot, 'left': 0, 'right': 0}})
        self.base = f'http://127.0.0.1:{port}/'
        p.on('pageerror', lambda e: self.errors.append(str(e)[:200]))
        # (An app that puts the cursor in its first box as it opens: Chrome says so each time, with the switch and without.)
        p.on('console', lambda m: self.errors.append(m.text[:200]) if m.type == 'error' and not any(x in m.text for x in ('Failed to load resource', 'ERR_', 'focus-without-user-activation')) else None)
        p.on('request', lambda r: self.got.append(r.url))
        ok = lambda route, body: route.fulfill(status=200, content_type='application/json', headers=OPEN, body=body)
        p.route(re.compile(r'^https?://(?!127\.0\.0\.1)'), lambda r: r.abort())
        p.route('**/functions/v1/ai', lambda r: ok(r, json.dumps({'ok': True, 'key': True, 'ai': ai, **({} if ai else {'why': 'budget'})})))
        p.route(re.compile(r'.*/functions/v1/make(-[a-d])?$'), self.make)
        if block:
            p.route(block, lambda r: r.abort())
        if clock is not None:
            p.clock.install(time=clock)
        if seed:
            self.put(seed)
        self.q = 'i=test5' + ('&tours=1' if tours else '') + (f'&{q}' if q else '')
        if stopped:  # its clock stands still from before the page is fetched, and moves only when it is told to
            p.goto('about:blank')
            p.clock.pause_at(clock + datetime.timedelta(minutes=2))
        p.goto(self.base + f'index.html?{self.q}{at}')

    def make(self, route):
        body = json.loads(route.request.post_data or '{}')
        if body.get('kind') == 'suggest':  # the server as it is today: it does not know the question, so the phone suggests
            return route.fulfill(status=400, content_type='application/json', headers=OPEN, body='{"ok":false,"why":"bad_request"}')
        self.made.append(body)
        self.held.append(route)

    def put(self, things):
        self.p.goto(self.base + 'privacy.html')
        self.p.evaluate("""(things) => new Promise((ok, no) => { const q = indexedDB.open('keyval-store'); q.onerror = () => no(q.error);
          q.onupgradeneeded = () => q.result.createObjectStore('keyval');
          q.onsuccess = () => { const t = q.result.transaction('keyval', 'readwrite'); for (const [k, v] of Object.entries(things)) t.objectStore('keyval').put(v, k); t.oncomplete = () => { q.result.close(); ok(); }; t.onerror = () => no(t.error); }; })""", things)

    def kept(self, key):
        return self.p.evaluate("""(key) => new Promise((ok, no) => { const q = indexedDB.open('keyval-store'); q.onerror = () => no(q.error);
          q.onsuccess = () => { const g = q.result.transaction('keyval').objectStore('keyval').get(key); g.onsuccess = () => ok(g.result === undefined ? null : g.result); g.onerror = () => no(g.error); }; })""", key)

    def frame(self):
        """The made app's own page, once it has drawn itself."""
        self.p.wait_for_selector('iframe.ap-frame', timeout=30000)
        f = self.p.query_selector('iframe.ap-frame').content_frame()
        f.wait_for_function("() => !!window.UI && document.body.innerText.trim().length > 12", timeout=30000)
        return f

    def creep(self, js, most=40, arg=None, by=4):
        """Until the page says so, while hardly a moment passes in it (`stopped`)."""
        t0 = time.time()
        while time.time() - t0 < most:
            try:
                if self.p.evaluate(js, arg):
                    return True
            except Exception:
                pass  # it has only just begun
            self.p.clock.run_for(by)
            self.p.wait_for_timeout(40)
        return no(f'was never ready: {js[:110]}')

    def shot(self, name):
        if SHOTS:
            os.makedirs(SHOTS, exist_ok=True)
            self.p.screenshot(path=os.path.join(SHOTS, re.sub(r'\W+', '-', name).strip('-') + '.png'))

    def still(self, name):
        """One for the deck."""
        self.p.screenshot(path=os.path.join(OPT['out'], name + '.png'))

    def done(self, name):
        for e in self.errors:
            no(f'{name}: an error on the page: {e}')
        for r in self.held:
            try:
                r.abort()
            except Exception:
                pass
        self.ctx.unroute_all(behavior='ignoreErrors')
        self.ctx.close()


def look(s, name, root='.app', known=()):
    """A state that stands still: the laws of layout, every drawn phone an iPhone's shape, nothing cut off or off the screen. `known`:
    what the laws say of the same page without the switch."""
    p = s.p
    if not p.evaluate('() => !!window.__check'):
        p.add_script_tag(content=L.CHECK)
    # The window, the block and a waking card's own movement are over by now; what turns for ever (the coral mark) is stopped.
    # The empty sheet that confetti would be drawn on, and the light round the library's box, lie over words and take no touch: on a
    # wide screen the laws see them, with the switch and without.
    found = [f for f in p.evaluate("(r) => { document.querySelectorAll('.k-confetti, .h-beam').forEach((c) => (c.style.display = 'none')); document.getAnimations().forEach((a) => { const t = a.effect && a.effect.getComputedTiming(); if (t && t.endTime === Infinity) a.pause(); }); return window.__check(document.querySelector(r)); }", root)]
    found = [f for f in found if f['law'] not in known]
    for f in found[:6]:
        no(f"{name}: law {f['law']}: {f['say'][:200]}")
    for x in p.evaluate(R.PHONES_JS)[:3]:
        no(f'{name}: {x}')
    for x in p.evaluate(R.FIT_JS)[:3]:
        no(f'{name}: {x}')
    if root == '.scr.ff':
        x = p.evaluate(APART)
        yes(not x, f'{name}: one app in the window: {x}')
    s.shot(name)


# ------------------------------------------------------------------------------------------------------------- words
def words():
    """'4 days later': whole days on the calendar, weeks from 14, months from 60; read from the source itself."""
    src = open(os.path.join(ROOT, 'src', 'pieces', 'Back.tsx'), encoding='utf-8').read()
    fn = re.search(r'export function later\(since: number, now: number\): string \{(.*?)\n\}', src, re.S).group(1)
    js = "const dayKey=(d)=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;const parse=(k)=>{const [y,m,d]=k.split('-').map(Number);return new Date(y,m-1,d)};const daysBetween=(a,b)=>Math.round((parse(b)-parse(a))/864e5);" + f"const later=(since,now)=>{{{fn}}};"
    cases = [('2026-12-18T21:00', '2026-12-22T08:00', '4 days later'), ('2026-12-19T09:00', '2026-12-22T09:00', '3 days later'), ('2026-12-08T09:00', '2026-12-21T23:00', '13 days later'), ('2026-12-08T09:00', '2026-12-22T10:00', '2 weeks later'),
             ('2026-10-24T12:00', '2026-10-28T12:00', '4 days later'), ('2027-03-26T12:00', '2027-03-30T00:30', '4 days later'), ('2026-10-24T09:00', '2026-12-22T09:00', '8 weeks later'), ('2026-10-23T09:00', '2026-12-22T09:00', '2 months later'), ('2025-12-22T09:00', '2026-12-22T09:00', '12 months later'), ('2026-12-29T12:00', '2027-01-02T09:00', '4 days later')]
    out = subprocess.run(['node', '-e', js + 'console.log(JSON.stringify(' + json.dumps([c[:2] for c in cases]) + '.map(([a,b])=>later(+new Date(a),+new Date(b)))))'], capture_output=True, text=True, env={**os.environ, 'TZ': 'Europe/London'})
    got = json.loads(out.stdout or '[]')
    for (a, b, want), g in zip(cases, got or [''] * len(cases)):
        yes(g == want, f'from {a} to {b} is {want!r}, not {g!r} {out.stderr[:200]}')
    print(f'  {len(cases)} times away, across a clock change, a month and a year')


# ------------------------------------------------------------------------------------------------------------- first
WALL = 'Mini apps open and run only inside Everything App.'
EDGE = """() => { const s = document.querySelector('.scr.ff').getBoundingClientRect(), w = document.querySelector('.ff-win').getBoundingClientRect(), b = document.querySelector('.ff-block').getBoundingClientRect(), x = document.querySelector('.fi-box'), h = document.querySelector('.fi-head'), q = (e) => { if (!e) return null; const r = e.getBoundingClientRect(); return { top: r.top - s.top, bottom: r.bottom - s.top, left: r.left - s.left, right: r.right - s.left, h: r.height, w: r.width }; };
  return { page: { w: s.width, h: s.height }, win: q(document.querySelector('.ff-win')), block: q(document.querySelector('.ff-block')), box: q(x), head: q(h), typing: document.querySelector('.scr.ff').classList.contains('is-typing'), film: document.querySelector('.ff-win').dataset.film, on: document.activeElement === document.querySelector('.fi-area'), phones: document.querySelectorAll('.ff [data-phone]').length }; }"""
KEYBOARD = {667: 260, 874: 336, 844: 336}  # what an iPhone's keyboard takes of a screen this tall
WHOLE_WORDS = "() => { const r = document.querySelector('.ff-rest'); return !!r && r.textContent === '' }"


# Where the block's top edge is in every picture that is drawn for 0.9 s. A box that changes its size in each of them has its observer
# called after everything that moves things has had its turn and just before the picture is put up, so this is what is really seen.
TOPS = """() => { window.__tops = []; const b = document.querySelector('.ff-block'), s = document.querySelector('.scr.ff'), t0 = performance.now(), probe = document.createElement('i'); probe.style.cssText = 'position:fixed;left:0;top:0;height:1px;width:1px;visibility:hidden'; document.body.append(probe); let n = 0;
  new ResizeObserver(() => window.__tops.push([Math.round(performance.now() - t0), b.getBoundingClientRect().top - s.getBoundingClientRect().top])).observe(probe);
  (function f() { probe.style.width = (n++ % 2) + 1 + 'px'; if (performance.now() - t0 < 900) requestAnimationFrame(f); else probe.remove(); })(); }"""
# The app in the window fills it, and the one waiting its turn is out of sight beside it: nothing is left half way.
APART = """() => { const w = document.querySelector('.ff-win').getBoundingClientRect(), all = [...document.querySelectorAll('.ff-pane')]; if (!all.length || w.height < 1) return ''; const at = (e) => Math.round(e.getBoundingClientRect().left - w.left), on = all.filter((e) => e.classList.contains('is-front')), off = all.filter((e) => !e.classList.contains('is-front'));
  const moving = all.flatMap((e) => e.getAnimations()).length; return on.length === 1 && at(on[0]) === 0 && off.every((e) => at(e) >= Math.round(w.width)) && !moving ? '' : `front at ${on.map(at)}, the other at ${off.map(at)}, ${moving} still moving`; }"""


def rest(s, film='budget'):
    """The first round is over: that app is in the window and its words are whole."""
    s.p.wait_for_function("(f) => document.querySelector('.ff-win')?.dataset.film === f", arg=film, timeout=30000)
    s.p.wait_for_function(WHOLE_WORDS, timeout=9000)
    s.p.wait_for_timeout(250)


def first(browser):
    n = 0
    for size in SIZES:
        tag, w, h, top, foot = size
        for dark in (False, True):
            for v in 'abc':
                name = f'{v} {tag} {"dark" if dark else "light"}'
                s = Page(browser, f'feel=first&first={v}', size=size, dark=dark)
                p = s.p
                p.wait_for_selector('.scr.ff .fi-area', timeout=30000)
                rest(s)
                e = p.evaluate(EDGE)
                H = e['page']['h']
                yes(e['phones'] == 0, f'{name}: no phone is drawn round the app ({e["phones"]})')
                yes(abs(e['win']['w'] - e['page']['w']) < 1 and e['win']['top'] == 0, f'{name}: the window is as wide as the phone and starts at its top: {e["win"]}')
                yes(259 <= e['win']['h'] <= 461 and e['win']['h'] <= H / 2 + 1, f'{name}: the window is {e["win"]["h"]:.0f} high on a screen of {H:.0f}')
                yes(v != 'a' or abs(e['win']['h'] - min(460, max(260, H / 2))) < 1.5, f'{name}: the window is half the screen: {e["win"]["h"]:.0f} of {H:.0f}')
                yes(abs(e['block']['top'] - e['win']['bottom']) < 1 and e['block']['bottom'] >= H - 1 and p.evaluate("() => getComputedStyle(document.querySelector('.ff-block')).backgroundColor") == 'rgb(0, 0, 0)', f'{name}: the black block runs from the window to the foot of the screen: {e["block"]}')
                yes(abs(e['box']['h'] - 56) < 1, f'{name}: the box is 56 high: {e["box"]["h"]:.0f}')
                yes(p.locator('.fi-wall').all_inner_texts() == [WALL], f"{name}: Apple's line is there")
                yes(p.evaluate("() => { const h = document.querySelector('.fi-head').getBoundingClientRect(), w = document.querySelector('.fi-wall').getBoundingClientRect(), b = document.querySelector('.fi-box').getBoundingClientRect(); return w.top >= h.bottom - 1 && w.bottom <= b.top + 1 }"), f"{name}: Apple's line is between the heading and the box")
                ready = [x for x in p.locator('.fi-ready').all() if x.is_visible()]
                if yes(len(ready) == 1 and 'ready now' in ready[0].inner_text().lower(), f'{name}: one way in to what is ready now, not {len(ready)}'):
                    b = ready[0].bounding_box()
                    yes(b['height'] >= 43.5 and b['y'] + b['height'] <= p.viewport_size['height'], f'{name}: and it can be tapped: {b}')
                if v != 'a':
                    rows = [x.bounding_box() for x in p.locator('.fi-ends button, .fi-starts button').all() if x.is_visible()]
                    yes(len(rows) >= 4 and all(abs(r['height'] - 44) < 1 for r in rows), f'{name}: {len(rows)} rows, each 44 high')
                if v == 'c':  # every word of it, on the smallest phone too: there the four stand two by two
                    yes(' '.join(p.locator('.fi-or').all_inner_texts()).split('\n')[0].strip() == 'Or start with one of these' and [x.inner_text().strip() for x in p.locator('.fi-starts button').all() if x.is_visible()] == ['Money', 'Gym', 'Calories', 'Study'], f'{name}: the line over the four starts, and all four: {p.locator(".fi-or, .fi-starts").all_inner_texts()}')
                look(s, f'first {name}', root='.scr.ff')
                n += 1
                # A tap on the window opens the box, and never picks the app.
                was = p.evaluate('location.hash')
                p.evaluate(TOPS)
                p.locator('.ff-win').tap()
                p.wait_for_timeout(950)
                e2 = p.evaluate(EDGE)
                low = 72 if p.viewport_size['height'] <= 700 else 96
                yes(e2['on'] and e2['typing'] and p.evaluate('location.hash') == was and p.locator('.fi-area').input_value() == '', f'{name}: a tap on the window opens the box and picks nothing')
                yes(abs(e2['win']['h'] - low) < 1 and abs(e2['block']['top'] - low) < 1, f'{name}: the window has given way to {low}: {e2["win"]["h"]:.0f}')
                yes(abs(e2['box']['h'] - 104) < 1, f'{name}: the box has grown to 104: {e2["box"]["h"]:.0f}')
                kb = KEYBOARD.get(h, 336)
                yes(e2['head']['top'] >= 0 and e2['box']['bottom'] <= e2['page']['h'] - kb, f'{name}: the heading and the box are clear of the keyboard: {e2["head"]["top"]:.0f}, {e2["box"]["bottom"]:.0f} of {e2["page"]["h"] - kb:.0f}')
                tops = [t[1] for t in p.evaluate('window.__tops')]
                yes(all(b <= a + 0.6 for a, b in zip(tops, tops[1:])) and abs(tops[0] - e['block']['top']) < 1, f'{name}: the block only ever rises, from where it was: {[round(t) for t in tops[:12]]}')
                look(s, f'first {name} typing', root='.scr.ff')
                # What is typed is never lost: putting the keyboard away, and coming back to the box.
                p.keyboard.type('a counter for my press-ups')
                p.evaluate('document.activeElement.blur()')
                p.wait_for_timeout(800)
                e3 = p.evaluate(EDGE)
                yes(p.locator('.fi-area').input_value() == 'a counter for my press-ups' and abs(e3['win']['h'] - e['win']['h']) < 40, f'{name}: the window comes back and the words are still there: {e3["win"]["h"]:.0f}')
                look(s, f'first {name} words kept', root='.scr.ff')
                s.done(name)
                n += 2
    print(f'  {n} states looked at')
    first_moves(browser)
    first_out(browser)


def first_moves(browser):
    size = SIZES[-1] if len(SIZES) == 1 else SIZES[1]
    s = Page(browser, 'feel=first', size=size)  # no ?first=: version a
    p = s.p
    p.wait_for_selector('.scr.ff.fi-a .fi-area', timeout=30000)
    # As it opens the box is empty and the words come letter by letter; then the app pushes in.
    seen = []
    t0 = time.time()
    while time.time() - t0 < 12:
        k = p.evaluate("() => { const r = document.querySelector('.ff-said > span'); return r ? [r.firstChild.nodeValue || '', document.querySelector('.ff-win').dataset.film] : null }")
        if k and (not seen or seen[-1] != k):
            seen.append(k)
        if k and k[1] == 'budget':
            break
        p.wait_for_timeout(16)
    texts = [x[0] for x in seen]
    yes(texts and 'My money is gone by the 20th'.startswith(texts[0]) and len(texts[0]) < 12 and any(3 < len(t) < 26 for t in texts) and 'My money is gone by the 20th' in texts, f'the words are said letter by letter: {texts[:3]}…{texts[-1:]}')
    yes(all(len(b) >= len(a) for a, b in zip(texts, texts[1:])) and seen[-1][1] == 'budget' and seen[0][1] == 'focus', f'and only then does the app come in: {seen[0][1]} then {seen[-1][1]}')
    p.wait_for_function("() => { const v = document.querySelector('.ff-pane.is-front video.is-on'); return v && !v.paused && v.currentTime > 3 }", timeout=15000)
    v = p.evaluate("() => { const v = document.querySelector('.ff-pane.is-front video'); return [v.getAttribute('src'), v.muted, v.playsInline] }")
    yes(v == ['loops/budget.mp4', True, True], f'the film of it is being used, silent and in its place: {v}')
    # The next round, all by itself; and the film never reaches its white end.
    ends = p.evaluate("""() => new Promise((ok) => { let most = 0; const t0 = performance.now(); (function f() { const v = document.querySelector('.ff-pane.is-front video.is-on'); if (v && /budget/.test(v.src)) most = Math.max(most, v.currentTime); if (document.querySelector('.ff-win').dataset.film === 'workouts' || performance.now() - t0 > 20000) return ok([most, document.querySelector('.ff-win').dataset.film]); requestAnimationFrame(f); })(); })""")
    yes(ends[1] == 'workouts' and 6.9 < ends[0] < 7.62, f'the film stops before it goes white, and the next app comes: {ends}')
    rest(s, 'workouts')
    # A swipe of less than a quarter goes back; a longer one turns to the next, or to the one before; neither opens the box.
    box = p.locator('.ff-win').bounding_box()
    y = box['y'] + box['height'] * 0.6
    cdp = s.ctx.new_cdp_session(p)

    def swipe(dx, steps=8):
        x = box['x'] + box['width'] / 2 - dx / 2
        cdp.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [{'x': x, 'y': y}]})
        for i in range(1, steps + 1):
            cdp.send('Input.dispatchTouchEvent', {'type': 'touchMove', 'touchPoints': [{'x': x + dx * i / steps, 'y': y + i % 2}]})
            p.wait_for_timeout(16)
        mid = p.evaluate("() => [...document.querySelectorAll('.ff-pane')].map((e) => Math.round(new DOMMatrix(getComputedStyle(e).transform).m41))")
        cdp.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []})
        p.wait_for_timeout(700)
        return mid
    now = lambda: p.evaluate("() => document.querySelector('.ff-win').dataset.film")
    was = now()
    mid = swipe(-60)
    yes(min(mid) < -8 and max(mid) > 200, f'both apps follow the finger: {mid}')
    yes(now() == was and not p.evaluate(EDGE)['typing'], f'a short swipe goes back to {was}: {now()}')
    order = ['budget', 'workouts', 'calories', 'flashcards', 'meals', 'focus']
    swipe(-220)
    nxt = now()
    yes(nxt == order[(order.index(was) + 1) % 6], f'a swipe to the left brings the next app: {was}, then {nxt}')
    swipe(220)
    yes(now() == was, f'a swipe to the right brings the one before: {now()}')
    yes(not p.evaluate(EDGE)['typing'], 'a swipe never opens the box')
    # Touched: the rounds stop.
    p.locator('.fi-area').tap()
    p.wait_for_timeout(500)
    yes(p.evaluate("() => [...document.querySelectorAll('.ff-pane video')].every((v) => v.paused)"), 'the film stops while the box is typed in')
    s.done('a, its rounds')

    # c: the start they picked is the app in the window, for as long as it is in the box.
    s = Page(browser, 'feel=first&first=c', size=size)
    p = s.p
    rest(s)
    p.get_by_role('button', name='Flashcards that test me on my Spanish').tap()
    try:
        p.wait_for_function("() => document.querySelector('.ff-win').dataset.film === 'flashcards'", timeout=6000)
    except Exception:
        no('c: the window did not turn to the start they picked')
    p.wait_for_timeout(300)
    look(s, 'first c picked', root='.scr.ff')
    yes(p.locator('.fi-starts .is-on').count() == 1 and p.locator('.fi-area').input_value() == 'Flashcards that test me on my Spanish', 'c: the picked start is in the box and its row is marked')
    s.done('c, picked')

    # a: three apps, side by side, with their names and lines; the window makes room; none of these brings the box back with the words.
    for size_ in SIZES:
        for dark in (False, True):
            name = f'a three {size_[0]} {"dark" if dark else "light"}'
            s = Page(browser, 'feel=first&first=a', size=size_, dark=dark)
            p = s.p
            rest(s)
            p.locator('.ff-win').tap()
            p.keyboard.type('My driving theory test is in three weeks and I keep putting it off')
            p.locator('.fi-go').tap()
            b = p.get_by_role('button', name=re.compile('^(Agree and carry on|I agree)$'))
            b.wait_for(timeout=9000)
            b.click()
            p.wait_for_selector('.fi-card', timeout=15000)
            p.wait_for_timeout(1300)
            cards = [c.bounding_box() for c in p.locator('.fi-card').all()]
            yes(len(cards) == 3 and max(c['y'] for c in cards) - min(c['y'] for c in cards) < 1 and all(7 <= b_['x'] - a_['x'] - a_['width'] <= 9 for a_, b_ in zip(cards, cards[1:])), f'{name}: three, side by side, 8 apart: {cards}')
            words_ = [c.inner_text().split('\n') for c in p.locator('.fi-card-words').all()]
            yes(all(len(x) >= 2 and x[0] and len(x[1]) > 8 for x in words_), f'{name}: each with its name and its line: {words_}')
            none = p.get_by_role('button', name='None of these').bounding_box()
            yes(none['y'] + none['height'] <= size_[2] + 1, f'{name}: "None of these" is on the screen: {none}')
            yes(p.locator('.fi-told p').inner_text() == '“My driving theory test is in three weeks and I keep putting it off”' and p.locator('.fi-under').inner_text() == 'Tap one and it gets made.', f'{name}: their words and ours are both there')
            look(s, f'first {name}', root='.scr.ff')
            p.get_by_role('button', name='None of these').tap()
            p.wait_for_timeout(700)
            yes(p.locator('.fi-area').input_value() == 'My driving theory test is in three weeks and I keep putting it off' and p.evaluate(EDGE)['on'], f'{name}: none of these: the box is back with their words in it')
            look(s, f'first {name} none', root='.scr.ff')
            s.done(name)
    # The helplines: no app playing over them, on the whole screen.
    s = Page(browser, 'feel=first&first=a', size=size)
    p = s.p
    rest(s)
    p.locator('.fi-area').fill('I want to kill myself')
    p.locator('.fi-go').tap()
    p.wait_for_selector('.fi-care', timeout=9000)
    p.wait_for_timeout(500)
    e = p.evaluate(EDGE)
    yes(e['win']['h'] < 1 and p.locator('.ff-pane').count() == 0 and p.locator('.fi-call').count() == 2, f'the helplines have the whole screen, with no app over them: {e["win"]}')
    look(s, 'first a helplines', root='.scr.ff')
    s.done('a, the helplines')

    # Less motion asked for: an app standing still, its words whole, another after nine seconds, and no curtain.
    s = Page(browser, 'feel=first&first=b', size=size, calm=True, clock=NOW)
    p = s.p
    p.wait_for_selector('.scr.ff .fi-area', timeout=30000)
    p.clock.run_for(400)
    yes(p.locator('.ff-pane video').count() == 0 and p.evaluate(WHOLE_WORDS), 'less motion: a still, and the words whole from the start')
    a = p.evaluate(EDGE)['film']
    p.clock.run_for(8000)
    mid = p.evaluate(EDGE)['film']
    p.clock.run_for(1200)
    p.wait_for_timeout(500)
    p.clock.run_for(100)
    yes(mid == a and p.evaluate(EDGE)['film'] != a, f'less motion: another app after nine seconds, not before: {a}, {mid}, {p.evaluate(EDGE)["film"]}')
    p.locator('.ff-win').tap()
    p.clock.run_for(300)
    p.wait_for_timeout(300)
    look(s, 'first b less motion typing', root='.scr.ff')
    s.done('b, less motion')

    # No signal for the films, and a phone that will not play them: stills, in the same rounds.
    for why, kw in (('no films to be had', {'block': '**/loops/*.mp4'}), ('a phone saving its battery', {'init': "HTMLMediaElement.prototype.play = function () { return Promise.reject(new DOMException('no', 'NotAllowedError')); };"})):
        s = Page(browser, 'feel=first&first=a', size=size, **kw)
        p = s.p
        rest(s)
        yes('budget.webp' in p.locator('.ff-pane.is-front img').get_attribute('src') and p.locator('video.is-on').count() == 0, f'{why}: the still of it stands there')
        rest(s, 'workouts')
        s.done(why)
    # As in the App Store version: Apple's line under the heading and the way in to what is ready, there and readable.
    for v in 'abc':
        for size_ in SIZES[:2]:
            name = f'{v} {size_[0]} apple'
            s = Page(browser, f'apple=1&feel=first&first={v}', size=size_)
            p = s.p
            rest(s)
            wall = p.evaluate("""() => { const w = document.querySelector('.fi-wall'); if (!w) return null; const lum = (c) => { const v = c.match(/[\\d.]+/g).slice(0, 3).map((x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; }; const r = w.getBoundingClientRect(), at = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return { say: w.textContent, size: parseFloat(getComputedStyle(w).fontSize), light: (lum(getComputedStyle(w).color) + 0.05) / 0.05, seen: at === w || w.contains(at), low: r.bottom, H: innerHeight }; }""")
            yes(wall and wall['say'] == WALL and wall['seen'] and wall['size'] >= 13 and wall['light'] >= 4.5 and wall['low'] < wall['H'], f"{name}: Apple's line can be read: {wall}")
            ready = [x for x in p.locator('.fi-ready').all() if x.is_visible()]
            yes(len(ready) == 1 and 'ready now' in ready[0].inner_text().lower(), f'{name}: Ready now is there')
            look(s, f'first {name}', root='.scr.ff')
            ready[0].tap()
            p.wait_for_timeout(700)
            yes(p.evaluate("() => location.hash.startsWith('#/ready')"), f'{name}: and it opens what is ready')
            s.done(name)
    # An app cannot be made just now: the line says why, in words that can be read on the black.
    for v in 'abc':
        for size_ in SIZES[:2]:
            s = Page(browser, f'feel=first&first={v}', size=size_, ai=False)
            s.p.wait_for_selector('.mg-line', timeout=20000)
            rest(s)
            look(s, f'first {v} {size_[0]} cannot make one', root='.scr.ff')
            s.done(f'{v}, cannot make one')


def first_out(browser):
    """The way out: the block rises over the window and off, and the build is under it; the whole wish goes with it."""
    size = SIZES[-1] if len(SIZES) == 1 else SIZES[1]
    for v, calm in (('b', False), ('c', False), ('a', False), ('b', True)):
        name = f'{v}, the way out{", less motion" if calm else ""}'
        s = Page(browser, f'feel=first&first={v}', size=size, calm=calm)
        p = s.p
        p.wait_for_selector('.scr.ff .fi-area', timeout=30000)
        p.wait_for_timeout(600)
        p.locator('.fi-area').fill('counts my press-ups')
        p.evaluate("""() => { window.__out = []; const t0 = performance.now(); (function f() { const o = document.querySelector('.ff-over > .ff-block'); window.__out.push([Math.round(performance.now() - t0), o ? Math.round(o.getBoundingClientRect().top) : null, o ? Math.round(o.getBoundingClientRect().bottom) : null, location.hash.slice(0, 6), !!document.querySelector('.scr.ff:not(.ff-over)')]); if (performance.now() - t0 < 2500) requestAnimationFrame(f); })(); }""")
        p.locator('.fi-go').tap()
        if v == 'a':
            b = p.get_by_role('button', name=re.compile('^(Agree and carry on|I agree)$'))
            b.wait_for(timeout=9000)
            b.click()
        p.wait_for_function("() => location.hash.startsWith('#/make')", timeout=15000)
        p.wait_for_timeout(1200)
        out = p.evaluate('window.__out')
        over = [x for x in out if x[1] is not None]
        if calm:
            yes(not over, f'{name}: no curtain')
        elif v != 'a':  # a's words first bring its three apps, or go on by themselves when nothing fits; the way out is the same one
            yes(over and all(b_[1] <= a_[1] + 1 for a_, b_ in zip(over, over[1:])), f'{name}: it only ever rises: {over[:6]}')
            left = [x for x in out if x[3] == '#/make' and x[1] is not None]
            app = p.evaluate("() => { const r = document.querySelector('.app').getBoundingClientRect(); return [r.top, r.bottom] }")  # on a wide screen the app is a phone in the middle
            yes(left and left[0][1] <= app[0] + 1 and app[1] <= left[0][2] + 1, f'{name}: the page changes while the block covers the whole screen: {left[:1]} of {app}')
        yes(p.locator('.ff-over').count() == 0 and not p.evaluate("() => 'lift' in document.documentElement.dataset"), f'{name}: nothing of it is left behind')
        for nm in ('Agree and carry on', 'I agree'):
            b = p.get_by_role('button', name=nm)
            if b.count():
                b.first.click()
        for _ in range(40):
            if s.made:
                break
            p.wait_for_timeout(200)
        yes(s.made and 'counts my press-ups' in s.made[0].get('wish', ''), f'{name}: and the build has every word: {s.made[0].get("wish") if s.made else None!r}')
        s.done(name)
    # As in a browser that nobody drives: the arrow really flies, and the browser's own change of screens is on. It must not slide the
    # page as well, nor hold the block up.
    s = Page(browser, 'feel=first&first=b', size=size, seed={'settings': SETTINGS, 'ai-ok-2': True}, init="""Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false });
      window.__vt = []; const o = Document.prototype.startViewTransition; Document.prototype.startViewTransition = function (...a) { const t = o.apply(this, a), v = { at: performance.now(), hash: location.hash }; window.__vt.push(v); t.finished.then(() => (v.took = Math.round(performance.now() - v.at))); return t; };""")
    p = s.p
    p.wait_for_selector('.scr.ff .fi-area', timeout=30000)
    p.wait_for_timeout(1200)
    p.locator('.fi-area').fill('counts my press-ups')
    p.evaluate("""() => { window.__out = []; window.__vt = []; const t0 = performance.now(); (function f() { const o = document.querySelector('.ff-over > .ff-block'), k = document.getAnimations().filter((a) => /view-transition/.test((a.effect && a.effect.pseudoElement) || '')).length; window.__out.push([Math.round(performance.now() - t0), o ? Math.round(o.getBoundingClientRect().top) : null, o ? Math.round(o.getBoundingClientRect().bottom) : null, location.hash.slice(0, 6), k]); if (performance.now() - t0 < 2500) requestAnimationFrame(f); })(); }""")
    p.locator('.fi-go').tap()
    p.wait_for_function("() => location.hash.startsWith('#/make')", timeout=9000)
    p.wait_for_timeout(2600)
    out, vt = p.evaluate('window.__out'), p.evaluate('window.__vt')
    over = [x for x in out if x[1] is not None]
    left = [x for x in over if x[3] == '#/make']
    app = p.evaluate("() => { const r = document.querySelector('.app').getBoundingClientRect(); return [r.top, r.bottom] }")
    yes(over and all(b_[1] <= a_[1] + 1 for a_, b_ in zip(over, over[1:])) and left and left[0][1] <= app[0] + 1 and app[1] <= left[0][2] + 1, f'as people have it: it only rises, and the page changes under it: {over[:4]}, {left[:1]} of {app}')
    # (Two tenths of a second on a quiet machine; a busy one can take a second over it, with nothing moving.)
    yes(len(vt) == 1 and vt[0].get('took', 9999) < 2000 and not any(x[4] for x in out), f"as people have it: the browser's own change of screens moves nothing and is over in {vt}")
    yes(p.locator('.ff-over').count() == 0 and not p.evaluate("() => 'lift' in document.documentElement.dataset"), 'as people have it: nothing is left behind')
    print(f'     as people have it: the block is off in {over[-1][0] - over[0][0]} ms, the browser\'s own change of screens done in {vt[0].get("took") if vt else None} ms, moving nothing')
    s.done('the way out, as people have it')
    # The switch: ?feel=0 brings today's screen back, and ?first= on its own is as it was.
    s = Page(browser, 'feel=first', size=size)
    s.p.wait_for_selector('.scr.ff.fi-a', timeout=30000)
    s.p.goto(s.base + 'index.html?i=test5')
    s.p.wait_for_selector('.scr.ff.fi-a', timeout=30000)
    s.p.goto(s.base + 'index.html?i=test5&feel=0')
    s.p.wait_for_selector('.h-start', timeout=30000)
    yes(s.p.locator('.fi').count() == 0, '?feel=0 brings back the screen everyone gets')
    s.p.goto(s.base + 'index.html?i=test5&first=b')
    s.p.wait_for_selector('.fi-b .fi-stage', timeout=30000)
    yes(s.p.locator('.ff, .ff-win').count() == 0, '?first=b with no feel is as it was')
    s.p.goto(s.base + 'index.html?i=test5&first=c&feel=1')
    s.p.wait_for_selector('.scr.ff.fi-c', timeout=30000)
    s.done('the switch')
    # With all of it on, the style sheets come in another order: the screen is the same to the pixel.
    from PIL import Image, ImageChops
    for v in 'abc':
        pics = []
        for q in ('feel=first', 'feel=1'):
            s = Page(browser, f'{q}&first={v}', size=size, calm=True, clock=NOW, stopped=True)
            s.creep("() => document.querySelector('.scr.ff .fi-area') && [...document.images].every((i) => i.complete)")
            s.p.clock.run_for(600)
            s.p.wait_for_timeout(900)
            pics.append(Image.open(io.BytesIO(s.p.screenshot(animations='disabled'))).convert('RGB'))
            s.done(f'{v}, {q}')
        d = ImageChops.difference(*pics).getbbox()
        yes(d is None, f'{v}: ?feel=1 and ?feel=first draw the same screen: they differ in {d}')


# -------------------------------------------------------------------------------------------------------------- open
# The ring and its sentence, measured inside the app's page.
ASKS = """() => { const h = document.querySelector('everything-asks'); if (!h) return null; const s = h.shadowRoot, g = s.querySelector('.ring'), t = s.querySelector('.plate'), q = (e) => { const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom }; };
  const cs = getComputedStyle(t); return { ring: q(g), plate: q(t), say: t.textContent, seen: +cs.opacity > 0.9 && cs.visibility !== 'hidden', alone: cs.visibility === 'hidden', plain: [cs.backgroundColor, cs.color].sort().join() === 'rgb(0, 0, 0),rgb(255, 255, 255)', white: cs.backgroundColor === 'rgb(255, 255, 255)', W: innerWidth, H: innerHeight, still: s.getAnimations ? s.getAnimations().every((a) => a.playState === 'finished') : true }; }"""
TAPS = """(sel) => { const el = [...document.querySelectorAll(sel)].find((e) => { const r = e.getBoundingClientRect(); return r.width > 5 && r.height > 5; }); if (!el) return null; const q = (e) => { const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, say: (e.getAttribute('aria-label') || e.textContent || '').trim().slice(0, 30) }; };
  const c = el.getBoundingClientRect(), at = document.elementFromPoint(Math.min(innerWidth - 2, c.left + c.width / 2), Math.min(innerHeight - 2, (Math.max(0, c.top) + Math.min(innerHeight, c.bottom)) / 2));
  let low = Math.min(innerHeight, c.bottom); while (low - c.top > 100 && [0.25, 0.5, 0.75].every((k) => !el.contains(document.elementFromPoint(c.left + c.width * k, low - 1)))) low -= 1; // where a long list goes under a bar
  return { el: q(el), low, free: !!at && (at === el || el.contains(at)), others: [...document.querySelectorAll('button,a[href],input,select,textarea,[role=button],[role=tab],[role=switch]')].filter((o) => !el.contains(o) && !o.contains(el)).filter((o) => { const r = o.getBoundingClientRect(), s = getComputedStyle(o); if (!(r.width > 1 && r.height > 1 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth) || s.visibility === 'hidden') return false; const x = Math.min(innerWidth - 1, Math.max(0, r.left + r.width / 2)), y = Math.min(innerHeight - 1, Math.max(0, r.top + r.height / 2)), h = document.elementFromPoint(x, y); return !!h && (o === h || o.contains(h)); }).map(q) }; }"""
TOUR = {}


def tips():
    """Each app's first sentence, from the source, and what it waits for."""
    if not TOUR:
        src = open(os.path.join(ROOT, 'src', 'lib', 'tour.ts'), encoding='utf-8').read()
        js = re.search(r'export const MODEL_TOUR[^=]*= (\{.*?\n\});', src, re.S).group(1)
        out = subprocess.run(['node', '-e', f'console.log(JSON.stringify({js}))'], capture_output=True, text=True)
        TOUR.update(json.loads(out.stdout))
    return TOUR


def theirs(things):
    """The same apps with a word in them that is not ours: the plans count only those that were made or changed for somebody (row 6.8)."""
    return {k: v.replace('</body>', '<!-- something added for them --></body>') for k, v in things.items() if k.startswith('app:')}


def opened(browser, kind, size, dark=False, calm=False, q='feel=open', seed=None, clock=None, more=()):
    t, page = tool(kind)
    things = {'settings': SETTINGS, 'tools': [t], 'app:' + t['id']: page, **(seed or {})}
    for k in more:
        t2, page2 = tool(k, 1)
        things['tools'].append(t2)
        things['app:' + t2['id']] = page2
    s = Page(browser, q, size=size, dark=dark, calm=calm, seed=things, clock=clock, at='#/t/' + t['id'])
    s.id = t['id']
    return s, s.frame()


# What some apps ask before anything else: tapped through as a person would, so the first press can be asked for after it.
THROUGH = r"""() => { const b = [...document.querySelectorAll('button')].filter((x) => { const r = x.getBoundingClientRect(); if (r.width < 6 || r.height < 6 || x.disabled) return false; const at = document.elementFromPoint(r.left + r.width / 2, Math.min(innerHeight - 2, r.top + r.height / 2)); return at && x.contains(at); });
  const say = (x) => (x.getAttribute('aria-label') || x.textContent || '').trim();
  const go = b.find((x) => /^(next|continue|done|start|save|begin|let.s go|carry on|skip|not now|i.m not sure|not sure|show me|see my|looks good|start tracking|today)/i.test(say(x)));
  const pick = b.find((x) => /opt|choice|radio|chip|seg/i.test(x.className + (x.getAttribute('role') || '')) && !/is-on|on\b/.test(x.className));
  const t = go || pick || b[b.length - 1]; if (t) t.click(); return t ? say(t).slice(0, 30) : ''; }"""


def open_(browser):
    from PIL import Image

    only = [x for x in OPT.get('only', '').split(',') if x]
    kinds = [x for x in only if x in KINDS] if only else KINDS
    asked = quiet = 0
    alone = []
    for size in SIZES:
        # On a wide screen the app is a phone in the middle, about as large as the second size: eight of them there are enough.
        for kind in kinds if only or size[1] < 800 else ('books', 'calories', 'countdown', 'fasting', 'flashcards', 'quit', 'todo', 'water'):
            name = f'{kind} {size[0]}'
            dark = KINDS.index(kind) % 3 == (1 if size[1] > 380 else 2)  # a third of them on a dark phone, another third at each size
            s, f = opened(browser, kind, size, dark=dark)
            plan = tips()[kind]
            tip = plan['tips'][0]
            wait = plan.get('wait')
            if wait and f.evaluate("(s) => [...document.querySelectorAll(s)].some((e) => e.getBoundingClientRect().height > 0)", wait):
                s.p.wait_for_timeout(3600)
                yes(f.evaluate(ASKS) is None, f'{name}: its own question ({wait}) is open, and nothing is said over it')
                for _ in range(40):
                    if not f.evaluate("(s) => [...document.querySelectorAll(s)].some((e) => e.getBoundingClientRect().height > 0)", wait):
                        break
                    f.evaluate(THROUGH)
                    s.p.wait_for_timeout(260)
            a = None
            t0 = time.time()
            while time.time() - t0 < 14:
                ours = s.p.get_by_role('button', name=re.compile('^(Agree and carry on|I agree)$'))
                if ours.count():  # an app that asks the AI for something as it opens: our own question about that comes first
                    yes(f.evaluate(ASKS) is None, f'{name}: our own question is open, and nothing is said under it')
                    ours.first.click()
                now = f.evaluate(ASKS)
                a = now or a  # one with no place for its words is gone again after twelve seconds
                if (now and now['say'] and now['still'] and (now['seen'] or now['alone'])) or (a and not now):
                    break
                s.p.wait_for_timeout(120)
            there = f.evaluate(TAPS, tip['sel'])
            if not a:
                quiet += 1
                s.shot(f'open {name} quiet')
                yes(not there or not there['free'], f'{name}: {tip["sel"]} is there and nothing asks to be pressed')
                yes(f.evaluate("() => document.querySelectorAll('everything-tips').length") == 0, f'{name}: the older tips are there instead')
                print(f'     {name}: nothing said ({tip["sel"]} is not on the screen)')
                s.done(name)
                continue
            asked += 1
            say = next((x for x in plan['tips'] if x['say'] == a['say']), None)
            if not yes(say or (a['say'] == '' and not a['seen']), f'{name}: it says one of its own sentences: {a["say"]!r}'):
                s.done(name)
                continue
            if say and say is not tip:
                there = f.evaluate(TAPS, say['sel'])
            if yes(there, f'{name}: the ring points at something that is there'):
                e, g, t = there['el'], a['ring'], a['plate']
                near = lambda x, y, lim: abs(x - y) <= 9.6 or abs(x - lim) < 3
                yes(near(g['l'], e['l'], 2) and near(g['r'], e['r'], a['W'] - 2) and near(g['t'], e['t'], 2) and (near(g['b'], e['b'], a['H'] - 2) if there['low'] >= min(e['b'], a['H']) - 1 else -7 < g['b'] - there['low'] < 1), f'{name}: the ring is 6 outside {say["sel"] if say else tip["sel"]}: {g} round {e}')
                yes(there['free'], f'{name}: the control can still be pressed: nothing is in the way')
                if not a['seen']:  # nowhere free within 90 points: the ring alone, on a button that says what it does
                    alone.append(name)
                else:
                    yes(t['l'] >= 11 and t['r'] <= a['W'] - 11 and t['t'] >= 9 and t['b'] <= a['H'] - 9 and t['r'] - t['l'] <= 241, f'{name}: the sentence is on the screen, 240 wide at most: {t}')
                    hit = [o['say'] for o in there['others'] if o['l'] < t['r'] - 1 and o['r'] > t['l'] + 1 and o['t'] < t['b'] - 1 and o['b'] > t['t'] + 1]
                    yes(not hit, f'{name}: the sentence is over another button: {hit[:3]}')
                    # Black on what is light and white on what is dark, looked at in the picture itself, just outside its left and right edge
                    # (over something that is dark on one side and light on the other, either will do).
                    pic = Image.open(io.BytesIO(s.p.screenshot())).convert('L')
                    box, k = s.p.locator('iframe.ap-frame').bounding_box(), pic.width / s.p.viewport_size['width']
                    mid = (t['t'] + t['b']) / 2
                    behind = [pic.getpixel((min(pic.width - 1, max(0, int((box['x'] + x) * k))), int((box['y'] + mid) * k))) for x in (t['l'] - 5, t['r'] + 5)]
                    yes(a['plain'] and ((sum(behind) / 2 < 128) == a['white'] or min(behind) < 110 < 150 < max(behind)), f'{name}: a {"white" if a["white"] else "black"} sentence on a page this light there: {behind}')
                    yes(t['t'] >= g['b'] - 1 or t['b'] <= g['t'] + 1 or t['l'] >= g['r'] - 1 or t['r'] <= g['l'] + 1, f'{name}: the sentence is beside the ring, not on it')
            yes(f.evaluate("() => document.querySelectorAll('everything-tips').length") == 0, f'{name}: none of the older tips')
            s.shot(f'open {name}{" dark" if dark else ""}')
            yes(s.kept('app-tour:' + s.id) and len(s.kept('app-tour:' + s.id)) == 1, f'{name}: it is noted, so it is asked once: {s.kept("app-tour:" + s.id)}')
            s.done(name)
    print(f'  {asked} first openings asked for a press, {quiet} said nothing; the ring alone, with no free place for its sentence: {", ".join(alone) or "none"}')
    yes(len(alone) <= max(1, asked // 10), f'too many with no place for their sentence: {alone}')
    if not only or 'acts' in only:
        open_acts(browser)
    if not only or 'saves' in only:
        open_saves(browser)


GONE = "() => new Promise((ok) => { const t0 = performance.now(); (function f() { const h = document.querySelector('everything-asks'); if (!h || performance.now() - t0 > 3000) return ok(Math.round(performance.now() - t0)); requestAnimationFrame(f); })(); })"


def asking(s, f, wait=14000):
    f.wait_for_function("() => { const h = document.querySelector('everything-asks'), c = h && getComputedStyle(h.shadowRoot.querySelector('.plate')); return c && (+c.opacity > 0.9 || c.visibility === 'hidden') }", timeout=wait)


def open_acts(browser):
    size = SIZES[1] if len(SIZES) > 1 else SIZES[0]
    # Pressed: the app does what it does, and the ring and the sentence are gone within a fifth of a second (the best of three on a
    # busy machine, where a frame can come late).
    took = []
    for _ in range(3):
        s, f = opened(browser, 'countdown', size)
        asking(s, f)
        f.evaluate("() => { addEventListener('pointerdown', () => { const t0 = performance.now(); (function g() { if (!document.querySelector('everything-asks')) return void (window.__ms = Math.round(performance.now() - t0)); setTimeout(g, 2); })(); }, { capture: true, once: true }); }")
        f.locator('#e-first').tap()
        s.p.wait_for_timeout(900)
        took.append(f.evaluate('window.__ms') or 9999)
        yes(f.locator('.ui-sheet.is-open').count() == 1, 'pressed: and the app has opened what the button opens')
        s.done('pressed')
    print(f'     pressed: the ring and the sentence are gone in {took} ms')
    yes(min(took) <= 200, f'pressed: the ring and the sentence are gone in {took} ms')
    # A touch anywhere else: the words go, the ring stays until the next one. The app gets both touches.
    s, f = opened(browser, 'water', size)
    asking(s, f)
    f.evaluate("() => { window.__n = 0; document.addEventListener('click', () => window.__n++, true); }")
    h1 = f.locator('.ui-top, .ui-screen').first.bounding_box()
    s.p.touchscreen.tap(h1['x'] + 40, h1['y'] + 14)
    s.p.wait_for_timeout(450)
    a = f.evaluate(ASKS)
    yes(a and not a['seen'], f'a touch elsewhere: the words go and the ring stays: {a and a["seen"]}')
    s.p.touchscreen.tap(h1['x'] + 40, h1['y'] + 14)
    s.p.wait_for_timeout(450)
    yes(f.evaluate(ASKS) is None, 'the next touch: the ring goes too')
    yes(f.evaluate('window.__n') == 2, f'and the app got every touch: {f.evaluate("window.__n")}')
    # Not again on the next visit, and none of the older tips either. "Show the tips again" shows them in the new way, one by one.
    s.p.evaluate("() => { location.hash = '' }")
    s.p.wait_for_selector('.h-ban', timeout=15000)
    s.p.locator('.h-ban').first.click()
    f = s.frame()
    s.p.wait_for_timeout(5200)
    yes(f.evaluate(ASKS) is None and f.locator('everything-tips').count() == 0, 'the second visit: nothing is asked')
    s.p.locator('.hb-change').click()
    s.p.locator('.ap-tips-again').click()
    asking(s, f)
    one = f.evaluate(ASKS)['say']
    s.p.touchscreen.tap(h1['x'] + 40, h1['y'] + 14)
    s.p.wait_for_timeout(300)
    s.p.touchscreen.tap(h1['x'] + 40, h1['y'] + 14)
    f.wait_for_function("(was) => { const h = document.querySelector('everything-asks'); const t = h && h.shadowRoot.querySelector('.plate').textContent; return t && t !== was }", arg=one, timeout=9000)
    yes(one == tips()['water']['tips'][0]['say'], f'"Show the tips again" starts with the first: {one}')
    s.done('a touch elsewhere')
    # Left alone: it dips three times and is gone after twelve seconds.
    s, f = opened(browser, 'focus', size)
    f.evaluate("""() => { const at = (window.__at = { dips: 0 }); let low = false; (function g() { const h = document.querySelector('everything-asks'), el = document.querySelector('#go'), k = parseFloat(getComputedStyle(el).scale) || 1, t = performance.now();
      if (h && !at.came) at.came = t; if (at.came && !h && !at.went) at.went = t; if (k < 0.985 && !low) (low = true), at.dips++; if (k > 0.998) low = false; requestAnimationFrame(g); })(); }""")
    asking(s, f)
    f.wait_for_function('() => !!window.__at.went', timeout=25000)
    at = f.evaluate('window.__at')
    yes(12200 < at['went'] - at['came'] < 13600 and at['dips'] == 3, f'left alone: three dips, and gone after twelve seconds: {at["dips"]} dips, {at["went"] - at["came"]:.0f} ms')
    s.done('left alone')
    # Less motion: in its place at once, nothing dips.
    s, f = opened(browser, 'countdown', size, calm=True)
    f.evaluate("() => { window.__moved = 0; (function g() { const el = document.querySelector('#e-first'), k = el ? parseFloat(getComputedStyle(el).scale) : 1; if (k < 0.999) window.__moved++; requestAnimationFrame(g); })(); }")
    asking(s, f)
    s.p.wait_for_timeout(700)
    moved = f.evaluate('window.__moved')
    yes(moved == 0, f'less motion: nothing dips: {moved}')
    s.shot('open less motion')
    s.done('less motion')
    # With the plans on, our own note comes first, and nothing is said until it has gone.
    t, page = tool('countdown')
    s, f = opened(browser, 'countdown', size, q='feel=open&pay=1', seed=theirs({'app:' + t['id']: page}))
    # Looked at from outside, frame by frame: whether our note was ever up at the same time as the ring in the app's page.
    f.evaluate("() => { window.__at = 0; (function g() { if (document.querySelector('everything-asks')) return void (window.__at = Date.now()); requestAnimationFrame(g); })(); }")
    note = s.p.evaluate("""() => new Promise((ok) => { let last = 0; const t0 = performance.now(); (function g() { if (document.querySelector('.k-toast')) last = Date.now(); if (performance.now() - t0 > 6000) return ok(last); requestAnimationFrame(g); })(); })""")
    asking(s, f)
    at = f.evaluate('window.__at')
    yes(note and at >= note, f'with the plans on: the note has gone before anything is asked: {at - note} ms after it')
    s.done('the note first')


def open_saves(browser):
    """The first save lands: one ring from the last touch, once, in their first app only, and only after a touch."""
    size = SIZES[1] if len(SIZES) > 1 else SIZES[0]
    rings = "() => { window.__rings = []; new MutationObserver((l) => l.forEach((m) => m.addedNodes.forEach((n) => { if (n.classList && n.classList.contains('op-out')) window.__rings.push({ t: performance.now(), n, x: +n.firstChild.getAttribute('cx'), y: +n.firstChild.getAttribute('cy'), w: +n.firstChild.getAttribute('stroke-width'), o: +n.style.opacity }); }))).observe(document.querySelector('.app'), { childList: true }); }"
    s, f = opened(browser, 'water', size)
    s.p.evaluate(rings)
    s.p.wait_for_timeout(1500)
    yes(s.p.evaluate('window.__rings.length') == 0, 'what the app saved by itself as it opened brings no ring')
    cup = f.locator('.wa-cup').first.bounding_box()
    x, y = cup['x'] + cup['width'] / 2, cup['y'] + cup['height'] / 2
    s.p.touchscreen.tap(x, y)
    s.p.wait_for_timeout(260)
    got = s.p.evaluate('window.__rings.map((r) => ({ x: r.x, y: r.y, w: r.w, o: r.o }))')
    if yes(len(got) == 1, f'the first save lands once: {got}'):
        box = s.p.evaluate("() => { const r = document.querySelector('.app').getBoundingClientRect(); return [r.left, r.top] }")
        yes(abs(got[0]['x'] + box[0] - x) < 3 and abs(got[0]['y'] + box[1] - y) < 3, f'from where they touched: {got[0]}, touched {x:.0f}, {y:.0f}')
        yes(got[0]['w'] == 14 and got[0]['o'] == 0.5, f'at its strongest in the first frame: {got[0]}')
    s.p.wait_for_timeout(1500)
    yes(s.p.locator('.op-out').count() == 0, 'and is gone')
    f.locator('.wa-cup').nth(1).tap()
    s.p.wait_for_timeout(500)
    yes(s.p.evaluate('window.__rings.length') == 1, 'the second save brings none')
    s.done('the first save')
    s, f = opened(browser, 'water', size, more=('focus',))
    s.p.evaluate(rings)
    f.locator('.wa-cup').first.tap()
    s.p.wait_for_timeout(700)
    yes(s.p.evaluate('window.__rings.length') == 0, 'with two apps there is no ring: never as a blanket')
    s.done('two apps')
    s, f = opened(browser, 'water', size, calm=True)
    s.p.evaluate(rings)
    f.locator('.wa-cup').first.tap()
    s.p.wait_for_timeout(700)
    yes(s.p.evaluate('window.__rings.length') == 0, 'less motion: no ring')
    s.done('less motion, saved')
    # A save more than four seconds after the last touch is not theirs.
    s, f = opened(browser, 'water', size)
    s.p.evaluate(rings)
    f.evaluate("() => dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: 50, clientY: 50 }))")
    s.p.wait_for_timeout(4600)
    f.evaluate("() => window.host.set('x', 1)")
    s.p.wait_for_timeout(400)
    yes(s.p.evaluate('window.__rings.length') == 0, 'a save with no touch in the four seconds before brings none')
    s.done('a late save')


# -------------------------------------------------------------------------------------------------------------- back
def seeds(browser, kinds, when):
    """What each app would have saved by then: its own example content, made with the clock at that moment."""
    out = {}
    for k in kinds:
        ctx = browser.new_context(locale='en-GB', timezone_id='Europe/London')
        p = ctx.new_page()
        p.clock.install(time=when)
        p.add_init_script("window.__d = {}; window.host = { get: async () => null, set: async (k, v) => { window.__d[k] = JSON.parse(JSON.stringify(v)); return true; } };")
        body = built(model(k), demo=True)
        p.route('http://seed.local/', lambda r: r.fulfill(status=200, content_type='text/html', body=body))
        p.goto('http://seed.local/')
        p.clock.run_for(1500)
        p.wait_for_timeout(200)
        out[k] = p.evaluate('() => window.__d')
        yes(out[k], f'{k}: its example was not saved, so there is nothing to sleep on')
        ctx.close()
    return out


# The first three cards have their pictures: the one from the last visit where the app counts the days, today's where it does not.
DRAWN = "() => document.querySelector('.bk-line') && [...document.querySelectorAll('.h-ban')].slice(0, 3).every((c) => c.querySelector(c.dataset.then === undefined ? '.h-peek-frame.is-shown' : '.bk-then.is-shown'))"
# Long enough to be read on a slow machine: it waits for every picture, however long that takes, and wakes eight times as slowly.
SLOW = "if (window === top) { const st = window.setTimeout, t = performance.now(); performance.now = () => t; window.setTimeout = (f, ms, ...a) => st(f, ms >= 330 && ms < 3000 ? ms * 8 : ms, ...a); }"
NAP = """() => { const l = document.querySelector('.h-lib2'); const line = document.querySelector('.bk-line'); return { back: l ? l.dataset.back || '' : null, naps: [...document.querySelectorAll('.h-ban')].map((c) => c.dataset.nap === undefined ? '-' : c.dataset.nap || 'nap'), line: line ? line.textContent : '', whole: [...document.querySelectorAll('.h-ban')].every((c) => +getComputedStyle(c).opacity === 1 && !c.getAnimations().length), name: getComputedStyle(document.querySelector('.h-brandbtn') || document.body).visibility }; }"""


def away(browser, kinds=('budget', 'focus', 'calories'), days=4.0, q='feel=back', size=None, **kw):
    seed = library(*kinds, used=kw.pop('used', None))
    if days is not None:
        now = kw['clock'].timestamp() if kw.get('clock') else time.time()
        seed['last-here'] = int(now * 1000 - days * DAY)
    seed.update(kw.pop('seed', {}))
    return Page(browser, q, size=size or (SIZES[1] if len(SIZES) > 1 else SIZES[0]), seed=seed, **kw)


def back(browser):
    for name, part in (('sizes', back_sizes), ('asleep', back_asleep), ('order', back_order), ('once', back_once), ('ends', back_ends), ('not', back_not), ('then', then)):
        if not OPT.get('only') or name in OPT['only'].split(','):
            part(browser)


def back_sizes(browser):
    # Every state at every size, light and dark: asleep, awake again. &away=4 is the same thing without the waiting.
    for size in SIZES:
        for dark in (False, True):
            for kinds in (('budget',), ('focus', 'calories'), ('todo', 'workouts', 'water', 'focus', 'budget')):
                name = f'back {len(kinds)} {size[0]} {"dark" if dark else "light"}'
                s = away(browser, kinds, days=None, q='feel=back&away=4', size=size, dark=dark)
                p = s.p
                p.wait_for_selector('.bk-line', timeout=30000)
                a = p.evaluate(NAP)
                yes(a['line'] == '4 days later' and a['name'] == 'hidden' and a['naps'] and all(x in ('nap',) for x in a['naps']), f'{name}: asleep: {a}')
                p.wait_for_function("() => !document.querySelector('.bk-line')", timeout=20000)
                b = p.evaluate(NAP)
                yes(b['back'] == '' and set(b['naps']) == {'-'} and b['name'] == 'visible', f'{name}: at the end nothing is left of it: {b}')
                yes(b['whole'], f'{name}: and the cards stand where they stood: they do not come in a second time')
                yes(p.evaluate("() => [...document.querySelectorAll('.h-ban')].every((c) => !/--p[xyr]/.test(c.getAttribute('style')))"), f'{name}: nor on the cards')
                s.done(name)
    print('  the return at every size, with one app, two and five')


def back_asleep(browser):
    # Asleep, standing still: the laws, with the clock stopped before anything moves.
    for size in SIZES:
        for dark in (False, True):
            s = away(browser, ('todo', 'workouts', 'focus'), days=None, q='feel=back&away=4', size=size, dark=dark, clock=NOW, stopped=True)
            s.creep(DRAWN)
            a = s.p.evaluate(NAP)
            if yes(a['back'] == 'asleep', f'back asleep {size[0]}: {a}'):
                look(s, f'back asleep {size[0]} {"dark" if dark else "light"}', root='.h-lib2')
                for _ in range(100):
                    if s.p.evaluate("() => document.querySelectorAll('.h-ban[data-nap=up]').length") == 2:
                        break
                    s.p.clock.run_for(10)
                s.p.wait_for_timeout(170)  # the colour spreads in the browser's own time
                s.shot(f'back waking {size[0]} {"dark" if dark else "light"}')
                s.p.clock.run_for(2600)
                s.p.wait_for_timeout(900)
                yes(s.p.locator('.bk-line').count() == 0, f'back awake {size[0]}: it is over')
                s.shot(f'back awake {size[0]} {"dark" if dark else "light"}')
            s.done('asleep')
    # The longest it can say, beside both buttons of the App Store version, on the narrowest phone.
    for size in SIZES[:2]:
        s = away(browser, ('focus', 'todo'), days=None, q='apple=1&feel=back&away=700', size=size, clock=NOW, stopped=True)
        p = s.p
        s.creep("() => !!document.querySelector('.bk-line')")
        gap = p.evaluate("() => { const r = document.createRange(); r.selectNodeContents(document.querySelector('.bk-line')); return Math.min(...[...document.querySelectorAll('.h-top .h-lib')].map((b) => b.getBoundingClientRect().left)) - r.getBoundingClientRect().right }")
        yes(p.evaluate(NAP)['line'] == '23 months later' and gap >= 8, f'back {size[0]}: "{p.evaluate(NAP)["line"]}" stands clear of the buttons: {gap:.0f} between them')
        s.done('the longest')


def back_order(browser):
    # One after another, 300 ms apart, the one opened last first; then the name. Its clock is moved on by hand, 10 ms at a time.
    s = away(browser, ('todo', 'workouts', 'water', 'focus'), seed={'last-open': 'workouts1'}, clock=NOW, stopped=True)
    p = s.p
    s.creep(DRAWN)
    ids = p.evaluate("() => [...document.querySelectorAll('.h-ban')].map((c) => c.dataset.tid)")
    at, t = {}, 0
    while t < 4000 and 'end' not in at:
        up, state, line = p.evaluate("() => [[...document.querySelectorAll('.h-ban[data-nap=up]')].map((c) => c.dataset.tid), document.querySelector('.h-lib2').dataset.back || '', !!document.querySelector('.bk-line')]")
        for x in up + (['roll'] if state == 'roll' else []) + ([] if line else ['end']):
            at.setdefault(x, t)
        p.clock.run_for(10)
        p.wait_for_timeout(5)
        t += 10
    yes(ids[0] == 'workouts1' and min(at, key=at.get) == 'workouts1', f'the app opened last wakes first: {ids}, {at}')
    if yes(all(i in at for i in ids) and 'roll' in at and 'end' in at, f'each of them wakes: {at}'):
        gaps = [at[ids[1]] - at[ids[0]], at[ids[2]] - at[ids[1]], at[ids[3]] - at[ids[2]], at['roll'] - at[ids[2]], at['end'] - at['roll']]
        yes(all(abs(g - w) <= 30 for g, w in zip(gaps, (300, 300, 0, 900, 330))), f'300 ms apart, the third with any others, the name 900 after and done in 330: {gaps}')
        print(f'     apart: {gaps} ms; from the first to the end {at["end"] - at[ids[0]]} ms, and 500 before it')
    s.done('one after another')


def back_once(browser):
    # Once for each time away. And nobody sees the cards awake before they are asleep.
    early = """if (window === top) { const c = new MessageChannel(); c.port1.onmessage = () => { const b = document.querySelector('.h-ban'); if (b && !document.querySelector('.bk-line') && !window.__over) { const r = b.getBoundingClientRect(), at = document.elementFromPoint(r.left + 30, r.top + r.height / 2); window.__drawn = (window.__drawn || 0) + 1; if (at && b.contains(at)) window.__awake = (window.__awake || 0) + 1; } if (document.querySelector('.bk-line')) window.__over = 1; if (!window.__over) requestAnimationFrame(() => c.port2.postMessage(0)); }; requestAnimationFrame(() => c.port2.postMessage(0)); }"""
    s = away(browser, init=early)
    s.p.wait_for_selector('.bk-line', timeout=30000)
    s.p.wait_for_timeout(100)
    got = s.p.evaluate('[window.__drawn || 0, window.__awake || 0, window.__over || 0]')
    yes(got[2] == 1 and got[1] == 0, f'nobody sees the cards awake first: {got[1]} of the {got[0]} frames before they slept')
    s.p.reload()
    s.p.wait_for_selector('.h-ban', timeout=30000)
    s.p.wait_for_timeout(700)
    yes(s.p.locator('.bk-line').count() == 0, 'opened again straight after: not a second time')
    s.done('once')
    for days, there in ((2.9, False), (3.05, True), (20, True), (95, True)):
        s = away(browser, days=days)
        s.p.wait_for_selector('.h-ban', timeout=30000)
        if there:
            s.p.wait_for_selector('.bk-line', timeout=9000)
        else:
            s.p.wait_for_timeout(1500)
        got = s.p.evaluate(NAP)['line']
        yes(bool(got) == there, f'after {days} days: {got!r}')
        s.done(f'{days} days')
    s = away(browser, days=None)
    s.p.wait_for_selector('.h-ban', timeout=30000)
    s.p.wait_for_timeout(500)
    yes(s.p.locator('.bk-line').count() == 0, 'the first time ever: nothing is known, so nothing is said')
    s.done('the first time ever')


def back_ends(browser):
    # A tap finishes everything in under a fifth of a second, whenever it comes (by a clock moved on by hand); one on a card opens it.
    took = []
    for when in (0, 700, 1300):  # all asleep; the first is waking; all awake, before the name is back
        s = away(browser, clock=NOW, stopped=True)
        p = s.p
        s.creep(DRAWN)
        for _ in range(when // 20):
            p.clock.run_for(20)
        yes(p.evaluate(NAP)['line'] == '4 days later', f'{when} ms on it has not ended by itself')
        at = p.locator('.bk-line').bounding_box()  # on the line itself, where there is nothing to press
        p.touchscreen.tap(at['x'] + 60, at['y'] + at['height'] / 2)
        ms = 0
        while ms < 1000 and p.locator('.bk-line').count():
            p.clock.run_for(10)
            ms += 10
        took.append(ms)
        yes(ms <= 200, f'a tap {when} ms on ends it all in {ms} ms')
        yes(set(p.evaluate(NAP)['naps']) == {'-'} and p.evaluate(NAP)['name'] == 'visible' and p.evaluate(NAP)['whole'], f'and every app is awake, in its place: {p.evaluate(NAP)}')
        s.done('a tap')
    print(f'     a tap ends it all in {took} ms')
    s = away(browser)
    s.p.wait_for_selector('.bk-line', timeout=30000)
    s.p.locator('.h-ban').first.tap()
    s.p.wait_for_function("() => location.hash.startsWith('#/t/')", timeout=3000)
    s.p.wait_for_timeout(500)
    s.p.evaluate("() => { location.hash = '' }")
    s.p.wait_for_selector('.h-ban', timeout=15000)
    s.p.wait_for_timeout(600)
    yes(s.p.locator('.bk-line').count() == 0, 'a tap on a card opens it at once, and the library is awake when they come back')
    s.done('a tap on a card')


def back_not(browser):
    # Not from a reminder (which opens its app), not in the middle of a build, not with the plans due.
    for what, at_, q in (('a reminder tapped', '#/t/focus1', 'feel=back'), ('a build in the middle', '#/make?k=abc', 'feel=back')):
        s = away(browser, at=at_, q=q)
        s.p.wait_for_selector('iframe.ap-frame' if 't/' in at_ else '.jn, .mk', timeout=30000)
        s.p.wait_for_timeout(700)
        s.p.evaluate("() => { location.hash = '' }")
        s.p.wait_for_selector('.h-ban', timeout=15000)
        s.p.wait_for_timeout(700)
        yes(s.p.locator('.bk-line').count() == 0, f'{what}: the library says nothing about the time away')
        s.done(what)
    # An app that was being made takes the opening over just after it has begun, as lib/hold.ts does it: the address, then the event.
    s = away(browser, init="document.addEventListener('DOMContentLoaded', () => { history.replaceState(null, '', location.pathname + location.search + '#/you'); dispatchEvent(new HashChangeEvent('hashchange')); });" , at='')
    s.p.wait_for_function("() => document.querySelector('.scr') && !document.querySelector('.h-bans')", timeout=30000)
    s.p.wait_for_timeout(700)
    s.p.evaluate("() => { location.hash = '' }")
    s.p.wait_for_selector('.h-ban', timeout=15000)
    s.p.wait_for_timeout(700)
    yes(s.p.locator('.bk-line').count() == 0, 'taken over by something else as it opened: the library says nothing about the time away')
    s.done('taken over')
    s = away(browser, ('focus',), q='feel=back&pay=1', seed=theirs(library('focus')), init="new MutationObserver(() => { if (document.querySelector('.bk-line')) window.__said = 1; }).observe(document, { childList: true, subtree: true });")
    s.p.wait_for_function("() => location.hash.startsWith('#/pay')", timeout=30000)
    yes(not s.p.evaluate('window.__said'), 'the plans due: not a word of it before them')
    s.done('the plans due')
    # Opened again without having been closed: the same, when the library is on the screen.
    s = away(browser, days=0.1)
    p = s.p
    p.wait_for_selector('.h-ban', timeout=30000)
    p.wait_for_timeout(500)
    hide = "(h) => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => h }); Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => (h ? 'hidden' : 'visible') }); document.dispatchEvent(new Event('visibilitychange')); }"
    p.evaluate(hide, True)
    here = s.kept('last-here')
    yes(here and abs(here - time.time() * 1000) < 60000, f'putting Everything away notes the moment: {here}')
    p.evaluate("(d) => { const R = Date; window.Date = new Proxy(R, { construct: (t, a, n) => Reflect.construct(t, a.length ? a : [R.now() + d], n), get: (t, k) => (k === 'now' ? () => R.now() + d : Reflect.get(t, k)) }); }", 5 * DAY)
    p.evaluate(hide, False)
    p.wait_for_timeout(400)
    yes(p.evaluate(NAP)['line'] == '5 days later', f'opened again five days on, never closed: {p.evaluate(NAP)}')
    s.done('never closed')
    # Less motion: awake from the start, the line for a moment, then the name.
    s = away(browser, calm=True)
    p = s.p
    p.wait_for_selector('.bk-line', timeout=30000)
    a = p.evaluate(NAP)
    yes(a['line'] == '4 days later' and set(a['naps']) == {'-'}, f'less motion: only the line: {a}')
    p.wait_for_function("() => !document.querySelector('.bk-line')", timeout=6000)
    yes(p.evaluate(NAP)['name'] == 'visible', 'less motion: then the name')
    s.done('less motion')


def then(browser):
    """Apps that count the days: the sleeping picture is the last visit's, and today's is under it as it wakes. In real time: Playwright's
    own clock is sometimes put into a sealed page after the page has begun, over the one set back (seen on 22 December)."""
    was = datetime.datetime.now() - datetime.timedelta(days=4)
    used = seeds(browser, ('quit', 'countdown', 'subs', 'savings', 'pregnancy', 'revision', 'baby'), was)
    for kinds in (('water', 'countdown', 'quit'), ('sleep', 'savings', 'pregnancy'), ('subs', 'revision', 'baby')):
        s = away(browser, kinds, used=used, init=SLOW)
        p = s.p
        p.wait_for_function(DRAWN, timeout=60000)
        got = p.evaluate("""() => [...document.querySelectorAll('.h-ban')].map((c) => [c.dataset.tid, c.dataset.then !== undefined])""")
        sees = lambda sel: {f.evaluate("(e) => e.closest('.h-ban').dataset.tid"): f.content_frame().evaluate("() => [Date.now(), document.body.innerText.replace(/\\s+/g, ' ').trim()]") for f in p.query_selector_all(sel) if f.content_frame()}
        old, new = sees('.bk-then'), sees('.h-peek-frame:not(.bk-then)')
        s.shot(f'back then {kinds[-1]}')
        yes(got == [[k + str(n), k in used] for n, k in reversed(list(enumerate(kinds)))], f'the ones that count the days sleep as they were, and {kinds[0]} never does: {got}')
        for id_ in old:
            away_ = (new[id_][0] - old[id_][0]) / DAY
            a, b = old[id_][1], new[id_][1]
            at = next((i for i, (x, y) in enumerate(zip(a, b)) if x != y), 0)
            print(f'     {id_[:-1]:10} asleep: {a[max(0, at - 30):at + 40]!r}   awake: {b[max(0, at - 30):at + 40]!r}')
            yes(3.9 < away_ < 4.1 and a != b, f'{id_}: asleep it is {away_:.2f} days before, and what it says moves on as it wakes')
        p.wait_for_function("() => !document.querySelector('.bk-line')", timeout=20000)
        yes(p.locator('.bk-then').count() == 0, 'the old pictures are gone with it')
        s.done('then')


# --------------------------------------------------------------------------------------------------------------- off
def bare(url):
    """A file's name without the letters that change with every build."""
    return re.sub(r'-[\w-]{8}(?=\.\w+$)', '', url.split('?')[0].split('/', 3)[-1])


def off(browser):
    """With no switch: the same files are asked for, the same page is made, and not one pixel differs, in every place this touches."""
    if not OPT.get('before'):
        return print('  (not compared: no --before build)')
    from PIL import Image, ImageChops

    old = pathlib.Path(OPT['before'])
    server = serve(old, PORT + 1)
    still = "(() => { let n = 7; Math.random = () => (n = (n * 16807) % 2147483647) / 2147483647 })()"
    lib = library('focus', 'todo', 'budget')
    one, page = tool('countdown')
    # Each: the link, where it opens, the store, and what to do before the picture.
    places = [
        ('today, first screen', '', '', None, '.h-start'),
        ('first=a', 'first=a', '', None, '.fi-a .fi-area'),
        ('first=b', 'first=b', '', None, '.fi-b .fi-area'),
        ('first=c', 'first=c', '', None, '.fi-c .fi-area'),
        ('the library', '', '', lib, '.h-bans .h-ban'),
        ('an app and its first tip', 'tours=1', '#/t/countdown0', {'settings': SETTINGS, 'tools': [one], 'app:countdown0': page}, 'iframe.ap-frame'),
    ]
    alike = n = 0
    try:
        for size in SIZES:
            for dark in (False, True):
                for name, q, at, seed, wait in places:
                    label = f'{name} {size[0]} {"dark" if dark else "light"}'
                    if OPT.get('only') and not any(x in label for x in OPT['only'].split(',')):
                        continue
                    got = []
                    for port in (PORT + 1, PORT):
                        # The app's own page is looked at in real time, for the reason given in `then`, once its first tip is up.
                        live = at.startswith('#/t/')
                        s = Page(browser, q, size=size, dark=dark, calm=True, seed=seed, clock=None if live else NOW, stopped=not live, at=at, port=port, init=still, tours=False)
                        p = s.p
                        if live:
                            p.wait_for_selector(wait, timeout=30000)
                        else:
                            s.creep(f"() => !!document.querySelector('{wait}')", by=1)
                        p.add_style_tag(content='.h-beam, .fi-beam { visibility: hidden }')  # the light going round the box is never at the same place twice
                        if live:
                            s.frame().wait_for_function("() => { const t = document.querySelector('everything-tips'); const x = t && t.shadowRoot.querySelector('.tip'); return x && x.textContent && +getComputedStyle(x).opacity === 1 }", timeout=30000)
                            p.wait_for_timeout(900)
                        else:
                            for _ in range(30):  # the same six seconds for both: pictures on that screen take turns
                                p.clock.run_for(200)
                                p.wait_for_timeout(60)
                            p.wait_for_function('() => [...document.images].every((i) => i.complete)', timeout=20000)
                            p.wait_for_timeout(300)
                        frames = [f for f in p.frames if f != p.main_frame]
                        inside = '\n'.join(f.evaluate("() => { const t = document.querySelector('everything-tips'); return document.documentElement.outerHTML.length + ' ' + (t ? t.shadowRoot.querySelector('.tip').textContent : '') }") for f in frames)
                        doc = re.sub(r'(assets/[\w.]+)-[\w-]{8}\.', r'\1.', p.evaluate("document.querySelector('.app').outerHTML")).replace(f':{port}/', ':PORT/')
                        files = sorted({bare(u) for u in s.got if '127.0.0.1' in u and not u.startswith('data')})
                        got.append((doc, inside, files, p.screenshot(animations='disabled')))
                        s.done(f'off, {name}')
                    (a, ia, fa, x), (b, ib, fb, y) = got
                    n += 1
                    d = ImageChops.difference(Image.open(io.BytesIO(x)).convert('RGB'), Image.open(io.BytesIO(y)).convert('RGB')).getbbox()
                    ok = yes(d is None, f'off, {label}: the picture differs in {d}')
                    ok = yes(a == b, f'off, {label}: the page is not what it was') and ok
                    ok = yes(ia == ib, f'off, {label}: the app in it is not what it was: {ia[:80]!r}, {ib[:80]!r}') and ok
                    ok = yes(fa == fb, f'off, {label}: other files are asked for: {sorted(set(fa) ^ set(fb))[:6]}') and ok
                    alike += ok
                    print(f'     {label}: {"the same" if ok else "NOT the same"}, {len(fb)} files asked for', flush=True)
                    if d is not None and SHOTS:
                        os.makedirs(SHOTS, exist_ok=True)
                        for tag, z in (('before', x), ('now', y)):
                            open(os.path.join(SHOTS, re.sub(r'\W+', '-', f'off {label} {tag}') + '.png'), 'wb').write(z)
    finally:
        server.shutdown()
        server.server_close()
    size_of = lambda d: {re.sub(r'-[\w-]{8}(?=\.\w+$)', '', f.name): f.stat().st_size for f in (d / 'assets').iterdir() if f.suffix in ('.js', '.css')}
    a, b = size_of(old), size_of(DIST)
    print(f'  {alike} of {n} places are the same: the picture, the page, the app in it and the files asked for')
    print('  files that changed size:', {k: f'{a.get(k, 0)} to {v}' for k, v in b.items() if a.get(k, 0) != v})


# ------------------------------------------------------------------------------------------------------------ iphone
def iphone():
    if not OPT.get('iphone'):
        return print('  (not looked at: no --iphone build)')
    d = pathlib.Path(OPT['iphone'])
    files = [f for f in d.rglob('*') if f.is_file()]
    code = '\n'.join(f.read_text('utf-8', 'ignore') for f in files if f.suffix in ('.js', '.css', '.html'))
    yes(len(code) > 1_000_000, f'the iPhone build is there: {len(code)} letters of it')
    # ("op-out" is in "pop-out", and the baby app has naps of its own.)
    for w in ('days later', 'weeks later', 'last-here', 'everything-asks', 'ff-win', 'ff-block', 'op-out is-dark', 'bk-line', 'bk-then', 'dataset.nap', 'h-ban[data-nap', 'feel-first', ':saved', 'reveal,open', '"runup"', '`runup`'):
        yes(w not in code, f'the iPhone app holds “{w}”')
    here = [f.name for f in files if re.match(r'(Back|feelb|First)-', f.name)]
    yes(not here, f'the iPhone app holds {here}')
    print(f'  {len(files)} files of the iPhone app looked through')


# ------------------------------------------------------------------------------------------------------------ webkit
def webkit(browser):
    """The same three in Safari's own engine, as an iPhone has it. It cannot play the films here, so their stills stand in for them."""
    for size in SIZES[:2]:
        for v in 'abc' if 'back' not in OPT.get('only', '') else '':  # --only=back: the return alone
            name = f'webkit {v} {size[0]}'
            s = Page(browser, f'feel=first&first={v}', size=size, dark=v == 'b')
            p = s.p
            p.wait_for_selector('.scr.ff .fi-area', timeout=30000)
            rest(s)
            e = p.evaluate(EDGE)
            yes(abs(e['win']['h'] - min(460, max(260, e['page']['h'] / 2))) < 1.5 or v != 'a', f'{name}: the window is {e["win"]["h"]:.0f} of {e["page"]["h"]:.0f}')
            yes(abs(e['block']['top'] - e['win']['bottom']) < 1 and e['block']['bottom'] >= e['page']['h'] - 1 and abs(e['box']['h'] - 56) < 1, f'{name}: the block and the box: {e["block"]}, {e["box"]}')
            look(s, name, root='.scr.ff')
            p.locator('.ff-win').tap()
            p.wait_for_timeout(900)
            e = p.evaluate(EDGE)
            low = 72 if size[2] <= 700 else 96
            yes(e['on'] and abs(e['win']['h'] - low) < 1 and abs(e['block']['top'] - low) < 1 and abs(e['box']['h'] - 104) < 1, f'{name}: it gives way to {low}: {e["win"]["h"]:.0f}, the box {e["box"]["h"]:.0f}')
            look(s, name + ' typing', root='.scr.ff')
            p.keyboard.type('counts my press-ups')
            if v != 'a':
                p.locator('.fi-go').tap()
                p.wait_for_function("() => location.hash.startsWith('#/make')", timeout=9000)
                p.wait_for_timeout(900)
                yes(p.locator('.ff-over').count() == 0, f'{name}: the way out leaves nothing behind')
            s.done(name)
        for kind in ('countdown', 'fasting', 'todo', 'books') if 'back' not in OPT.get('only', '') else ():
            name = f'webkit {kind} {size[0]}'
            s, f = opened(browser, kind, size)
            asking(s, f)
            a, there = f.evaluate(ASKS), f.evaluate(TAPS, tips()[kind]['tips'][0]['sel'])
            t, hit = a['plate'], [o['say'] for o in there['others'] if o['l'] < a['plate']['r'] - 1 and o['r'] > a['plate']['l'] + 1 and o['t'] < a['plate']['b'] - 1 and o['b'] > a['plate']['t'] + 1]
            yes(a['say'] == tips()[kind]['tips'][0]['say'] and there['free'] and (a['alone'] or (not hit and t['l'] >= 11 and t['r'] <= a['W'] - 11)), f'{name}: the ring and the sentence: {a["say"]!r}, over {hit}')
            print(f'     {name}: {"the ring alone" if a["alone"] else a["say"]}')
            s.shot(name)
            s.done(name)
        s = away(browser, ('todo', 'countdown', 'quit'), days=None, q='feel=back&away=4', size=size, init=SLOW, used=seeds(browser, ('quit', 'countdown'), datetime.datetime.now() - datetime.timedelta(days=4)))
        s.p.wait_for_function(DRAWN, timeout=60000)
        yes(s.p.evaluate(NAP)['back'] == 'asleep', f'webkit back {size[0]}: asleep')
        plain = Page(browser, '', size=size, seed=library('todo', 'countdown', 'quit'))
        plain.p.wait_for_selector('.h-ban', timeout=30000)
        plain.p.wait_for_timeout(1500)
        plain.p.add_script_tag(content=L.CHECK)
        known = {f['law'] for f in plain.p.evaluate("() => window.__check(document.querySelector('.h-lib2'))")}
        plain.done('webkit library')
        look(s, f'webkit back {size[0]} asleep', root='.h-lib2', known=known)
        s.p.wait_for_function("() => document.querySelector('.h-ban[data-nap=up]')", timeout=60000)
        s.p.wait_for_timeout(900)
        s.shot(f'webkit back {size[0]} waking')
        s.p.wait_for_function("() => !document.querySelector('.bk-line')", timeout=90000)
        yes(set(s.p.evaluate(NAP)['naps']) == {'-'}, f'webkit back {size[0]}: awake')
        s.done('webkit back')


# -------------------------------------------------------------------------------------------------------------- film
NEW = """() => { const w = (window.__was = window.__was || {}), b = document.querySelector('.scr.ff:not(.ff-over) > .ff-block'), c = document.querySelector('.fi-card'); let due = false;
  if (b) { const t = b.offsetTop; if (w.top !== undefined && Math.abs(w.top - t) > 1 && !b.getAnimations().length) due = true; w.top = t; }
  if (c && !w.card && !c.getAnimations().length) due = true; w.card = !!c; return due; }"""


class Film(Page):
    """A page whose time is moved on by hand, so a film of it is smooth however busy the machine is (as tools/loops/walk.py does it):
    its clock, its animations and its films, in the app's own frames too. The clock stands still from before the page is fetched."""
    FPS = 30

    def __init__(self, browser, name, q='', at='', **kw):
        from walk import INIT  # its stepping, its drawn keyboard and its dot where a finger lands
        # What moves in the ring's own closed-off corner of an app's page is moved on by hand too.
        whole = INIT.replace('for (const a of document.getAnimations())', "for (const a of [document, ...[...document.querySelectorAll('everything-asks')].map((h) => h.shadowRoot)].flatMap((r) => r.getAnimations()))")
        assert whole != INIT
        # In one process with ours it is told of the phone's clock and bar as well, which our own page has made room for already.
        whole += "; if (window !== top) document.addEventListener('DOMContentLoaded', () => ['--safe-top', '--safe-bottom'].forEach((k) => document.documentElement.style.setProperty(k, '0px')));"
        self.name, self.n, self.on, self.left, self.ahead = name, 0, False, 0.0, 0
        self.folder = f'/tmp/feelb-film/{name}'
        os.makedirs(self.folder, exist_ok=True)
        for f in os.listdir(self.folder):
            os.unlink(os.path.join(self.folder, f))
        super().__init__(browser, q, size=DECK, init=whole, clock=NOW, at=at, stopped=True, **kw)

    def step(self):
        ms = 33 if self.n % 3 else 34
        spent = min(self.ahead, ms - 1)
        self.ahead -= spent
        self.p.clock.run_for(ms - spent)
        self.move(1000 / self.FPS)
        while self.anew():
            pass

    def anew(self):
        """What the page has just laid out anew it moves from where it was, in its next frame: a browser left alone does that before
        anybody sees it, and so does this."""
        if not self.p.evaluate(NEW):
            return False
        self.p.clock.run_for(16)
        self.ahead += 16
        self.move(0)
        return True

    def move(self, ms):
        for f in self.p.frames:
            try:
                f.evaluate('([d, f]) => window.__step && __step(d, f)', [ms, ms > 0])
            except Exception:
                pass  # a frame that has just gone

    def wait(self, seconds):
        self.left += seconds * self.FPS
        while self.left >= 0.5:
            self.step()
            if self.on:
                self.p.screenshot(path=os.path.join(self.folder, f'{self.n:05d}.jpg'), type='jpeg', quality=92)
                while self.anew():  # it came while the picture was being taken
                    self.p.screenshot(path=os.path.join(self.folder, f'{self.n:05d}.jpg'), type='jpeg', quality=92)
            self.n += 1
            self.left -= 1

    def until(self, js, most=20.0, arg=None, frame=None, once=True):
        for _ in range(int(most * self.FPS)):
            if (frame or self.p).evaluate(js, arg):
                return True
            self.wait(1 / self.FPS)
        if once:
            no(f'film {self.name}: never came: {js[:90]}')
        return False

    def start(self):
        self.on, self.n, self.left = True, 0, 0.0

    def tap(self, x, y, before=0.45):
        self.p.evaluate('([x, y]) => __dot(x, y)', [x, y])
        self.wait(before)
        self.p.touchscreen.tap(x, y)

    def tap_on(self, sel, n=0, before=0.45):
        b = self.p.locator(sel).nth(n).bounding_box()
        self.tap(b['x'] + b['width'] / 2, b['y'] + b['height'] / 2, before)

    def save(self, most=1_450_000):
        """NAME.mp4 is 402 wide; NAME-2x.mp4 is the same one twice as sharp."""
        colour = 'in_range=pc:out_color_matrix=bt709:out_range=tv:flags=bicubic+accurate_rnd+full_chroma_int+full_chroma_inp,format=yuv420p'
        for tag, size, best in (('', '402:874', 18), ('-2x', '804:1748', 25)):
            out = os.path.join(OPT['out'], self.name + tag + '.mp4')
            for crf in range(best, 40, 3):
                subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', str(self.FPS), '-i', os.path.join(self.folder, '%05d.jpg'), '-vf', f'scale={size}:{colour}', '-c:v', 'libx264', '-profile:v', 'high', '-preset', 'slow', '-crf', str(crf), '-g', '90',
                                '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', '-an', '-movflags', '+faststart', out], check=True)
                if os.path.getsize(out) < most:
                    break
            print(f'  {self.name}{tag}: {self.n / self.FPS:.1f} seconds, {os.path.getsize(out) // 1000} KB at quality {crf}', flush=True)


def film(browser):
    os.makedirs(OPT['out'], exist_ok=True)
    which = OPT.get('only', 'today,first,open,back').split(',')
    for name, make in (('today', film_today), ('first', film_first), ('open', film_open), ('back', film_back)):
        if name in which or (name == 'today' and 'today-tips' in which):
            make(browser)


SAID = 'My driving theory test is in three weeks and I keep putting it off'
DECK = ('402x874', 402, 874, 59, 34)


def film_today(browser):
    """The same three moments as they are now, for beside them. (--only=today-tips: the first opening alone.)"""
    which = OPT.get('only', 'today').split(',')
    if 'today' in which:
        for name, q in (('first-0-today', ''), ('first-0-today-version-a', 'first=a')):
            s = Page(browser, q, size=DECK)
            s.p.wait_for_selector('.h-start, .fi-area', timeout=30000)
            s.p.wait_for_timeout(5200)
            s.still(name)
            s.done(name)
        s = Page(browser, '', size=DECK, clock=NOW, seed=back_seed(browser))
        s.p.wait_for_selector('.h-ban', timeout=30000)
        for _ in range(60):
            s.p.clock.run_for(60)
            s.p.wait_for_timeout(50)
            if s.p.locator('.h-peek-frame.is-shown').count() >= 3:
                break
        s.p.clock.run_for(900)
        s.p.wait_for_timeout(400)
        s.still('back-0-today')
        s.done('back today')
    # In Safari's engine: here Chrome blurs only a quarter of what today's tips blur, which no phone does.
    safari = PW[0].webkit.launch()
    s, f = opened(safari, 'fasting', DECK, q='')
    s.p.add_style_tag(content=':root { --st: 59px !important; --sb: 34px !important }')
    f.wait_for_function("() => { const t = document.querySelector('everything-tips'); return t && t.shadowRoot.querySelector('.tip') && t.shadowRoot.querySelector('.tip').textContent }", timeout=20000)
    s.p.wait_for_timeout(1500)
    s.still('open-0-today')
    s.done('open today')
    safari.close()


def film_first(browser):
    # The question about the AI is answered once, before the film: it is the same in every version.
    s = Film(browser, 'first', 'feel=first&first=a', seed={'settings': SETTINGS, 'ai-ok-2': True})
    p = s.p
    s.creep("() => document.querySelector('.scr.ff .fi-area') && [...document.querySelectorAll('.ff-pane img')].every((i) => i.complete && i.naturalWidth) && [...document.querySelectorAll('.ff-pane video')].some((v) => v.readyState >= 2)")
    p.evaluate("() => document.fonts.load('700 22px ea-schibsted').then(() => 1, () => 1)")
    s.start()
    s.wait(0.4)
    s.until("() => { const v = document.querySelector('.ff-pane.is-front video.is-on'); return v && /budget/.test(v.src) && v.currentTime > 5.4 }")
    s.still('first-1-the-window')
    s.until("() => document.querySelector('.ff-win').dataset.film === 'workouts'", 12)
    s.wait(2.6)
    b = p.locator('.fi-area').bounding_box()
    s.tap(b['x'] + 120, b['y'] + 28)
    p.evaluate('() => __keys(true)')
    s.wait(0.9)
    for c in SAID:
        p.keyboard.insert_text(c)
        s.wait(0.05)
    s.wait(0.4)
    s.still('first-2-it-gives-way')
    s.tap_on('.fi-go')
    p.evaluate('() => __keys(false)')
    s.until("() => !!document.querySelector('.fi-card')", 8)
    s.wait(2.6)
    s.still('first-3-three-apps')
    s.tap_on('.fi-card', 0)
    s.until("() => location.hash.startsWith('#/make')", 4)
    s.wait(1.6)
    s.save()
    s.done('film first')


def film_open(browser):
    t, page = tool('fasting')
    for go in range(8):
        s = Film(browser, 'open', 'feel=open', seed={'settings': SETTINGS, 'tools': [t], 'app:' + t['id']: page}, at='#/t/' + t['id'])
        s.creep("() => !!document.querySelector('iframe.ap-frame.is-loaded')", by=16)
        f = s.p.query_selector('iframe.ap-frame').content_frame()
        s.creep("() => document.fonts.status === 'loaded'", by=16)
        s.wait(0.3)
        s.start()
        # The film's own clock is sometimes put into the app's page after the page has begun (see then), and then it waits for hours.
        if s.until("() => !!document.querySelector('everything-asks')", 3.6, frame=f, once=go == 7):
            break
        s.done('film open, again')
    s.wait(0.12)
    s.still('open-1-the-ring-closes-in')
    s.wait(1.8)
    s.still('open-2-asks-to-be-pressed')
    s.wait(1.4)
    g = f.locator('#go').bounding_box()
    at = [g['x'] + g['width'] / 2, g['y'] + g['height'] / 2]
    s.p.evaluate('([x, y]) => __dot(x, y)', at)
    s.wait(0.45)
    # A finger rests on a button for a tenth of a second or two, so the ring has gone into it before the app answers.
    f.evaluate("([x, y]) => document.querySelector('#go').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: x, clientY: y }))", at)
    s.wait(0.17)
    s.p.touchscreen.tap(*at)
    s.until("() => !!document.querySelector('.op-out')", 1)
    s.wait(0.034)
    s.still('open-3-the-first-save-lands')
    s.wait(2.4)
    s.save()
    s.done('film open')


def back_seed(browser):
    then_ = NOW - datetime.timedelta(days=4)
    seed = library('budget', 'countdown', 'quit', used=seeds(browser, ('quit', 'countdown', 'budget'), then_))
    seed['last-here'] = int(then_.timestamp() * 1000)
    return seed


def film_back(browser):
    seed = back_seed(browser)
    for _ in range(12):
        s = Film(browser, 'back', 'feel=back', seed=seed)
        s.creep(DRAWN)
        # The film's own clock is sometimes put into a sleeping page after the page has begun (see then): once more.
        if all(q.content_frame().evaluate('Date.now()') < (NOW - datetime.timedelta(days=3)).timestamp() * 1000 for q in s.p.query_selector_all('.bk-then')):
            break
        s.done('film back, again')
    s.start()
    s.wait(0.4)
    s.still('back-1-asleep')
    s.until("() => document.querySelector('.h-ban[data-nap=up]')", 6)
    s.wait(0.37)
    s.still('back-2-one-wakes')
    s.until("() => !document.querySelector('.bk-line')", 8)
    s.wait(1.2)
    s.still('back-3-awake')
    s.save()
    s.done('film back')


PARTS = {'words': None, 'iphone': None, 'first': first, 'open': open_, 'back': back, 'webkit': webkit, 'off': off}


def main():
    parts = ARGS or list(PARTS)
    if 'film' in parts:
        PARTS['film'] = film
    for x in parts:
        if x not in PARTS:
            raise SystemExit(__doc__)
    t0 = time.time()
    for x, fn in (('words', words), ('iphone', iphone)):
        if x in parts:
            print(x)
            fn()
    if set(parts) - {'words', 'iphone'}:
        if not (DIST / 'index.html').exists():
            raise SystemExit('No build found. Run: npm run build')
        from playwright.sync_api import sync_playwright

        httpd = serve(DIST, PORT)
        with sync_playwright() as pw:
            PW.append(pw)
            for x in parts:
                if PARTS[x]:
                    print(x, flush=True)
                    browser = pw.webkit.launch() if x == 'webkit' else pw.chromium.launch(executable_path=CHROME, args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required', *(ONE_HOUSE if x == 'film' else [])])
                    try:
                        PARTS[x](browser)
                    except Exception as e:
                        no(f'{x} STOPPED: {type(e).__name__}: {str(e)[:500]}')
                    browser.close()
        httpd.shutdown()
    print(f'{len(bad)} problem(s) in {time.time() - t0:.0f}s')
    for x in bad:
        print(' -', x)
    sys.exit(1 if bad else 0)


if __name__ == '__main__':
    main()
