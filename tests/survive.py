"""A build that goes on when the phone cannot listen (22 December 2026, rows 10.1 and 10.2 of tests/launch.md): the real app in a real
browser against the real server function, with a stand-in for the AI that writes slowly (scripts/hold-check.mjs --serve). The line is
broken in every place it can be, the phone is locked, put away, switched off and out of signal, and every time the same app has to come
out, letter for letter, from exactly the same questions to the AI, with nothing left behind here or on the server.

  npx vite build --outDir /tmp/survive/web                          the web link
  VITE_NATIVE=1 npx vite build --outDir /tmp/survive/ios            the iPhone app's pages
  python3 tests/survive.py [--engine=chromium,webkit] [--only=code,stop] [--list]      WEB=..., IOS=..., PORT=8891 (and the one after it),
                                                                    WHOLE=file: the build all others are held to, kept between runs

  python3 tests/survive.py --shots=folder [--size=375x667,402x874] [--mode=light,dark]  the screens a person sees of it in the iPhone app, light and dark

About five minutes for each engine. What it cannot show: what a real iPhone does to a page it stops (the report of 22 December has the
order to try it in), and that Supabase keeps a worker on for a phone that has gone.

Nothing leaves this machine: what the page would send to our server goes to the stand-in, and everything else is refused."""
import asking
import functools, http.server, json, os, pathlib, re, subprocess, sys, threading, time, urllib.request
from playwright.sync_api import sync_playwright

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import looks
import native as N  # the phone stood in for: its files, its clock, its plug-ins

ROOT = pathlib.Path(__file__).resolve().parent.parent
WEB = pathlib.Path(os.environ.get('WEB', '/tmp/survive/web'))
IOS = pathlib.Path(os.environ.get('IOS', '/tmp/survive/ios'))
PORT = int(os.environ.get('PORT', '8891'))
OURS = f'http://127.0.0.1:{PORT + 1}'
said = lambda flag, usual: next((a.split('=', 1)[1].split(',') for a in sys.argv if a.startswith(f'--{flag}=')), usual)
ENGINES = said('engine', ['chromium', 'webkit'])
ONLY = said('only', None)
SIZES = [tuple(map(int, x.split('x'))) for x in said('size', ['375x667', '402x874'])]
SHOTS = os.environ.get('SHOTS')
# A phone browser may throw a page away and open it again, and iOS ends the page of an app that is put away: told apart by nobody here.
FETCH = """(() => { if (window !== top) return; const real = window.fetch.bind(window);
  window.fetch = (u, o) => real(String(u).replace('https://wzlxbzkpatcvcgdozpmt.supabase.co/', '%s/'), o); })()""" % OURS
PAGE = """(() => { if (window !== top) return; window.__errs = [];
  addEventListener('error', (e) => __errs.push(String(e.message))); addEventListener('unhandledrejection', (e) => __errs.push('promise: ' + String((e.reason && e.reason.message) || e.reason)));
  window.__online = true; Object.defineProperty(Navigator.prototype, 'onLine', { configurable: true, get: () => window.__online });
  window.__hidden = false;
  Object.defineProperty(Document.prototype, 'hidden', { configurable: true, get: () => window.__hidden });
  Object.defineProperty(Document.prototype, 'visibilityState', { configurable: true, get: () => (window.__hidden ? 'hidden' : 'visible') });
  addEventListener('pagehide', () => (window.__hidden = true), true); // a page being left is hidden, as on a phone: lib/guard.ts goes by it
  window.__put = (away) => { window.__hidden = away; document.dispatchEvent(new Event('visibilitychange')); }; })()"""

LOOKS = N.LOOKS + N.QS('a', 'b')
DRAWN = N.DRAWN.replace('</body>', '<p>And under it the last week, one bar for each day, with the best of them in red.</p>' * 12 + '</body>')
CODE = N.CODE.replace('<script>', '<p>One more line of what is in it, with a £ and a café and a 🍋, so that it takes a while to write.</p>\n' * 120 + '<script>')
WISH = 'a counter for my press-ups'


def ok(cond, why):
    assert cond, why


def server(o=None):
    """Tells the stand-in how to behave, or (with nothing) asks what has happened."""
    r = urllib.request.Request(OURS + '/test', data=json.dumps(o).encode() if o is not None else None)
    return json.loads(urllib.request.urlopen(r, timeout=20).read())


def fresh(**o):
    # A step goes on after its phone has gone, which is the point of all this: the one before has to have ended, or it is counted here.
    # So does an app that is finished with nobody watching: between its two steps nothing is held, and its code would be counted here (26 December 2026).
    still = lambda s: s['locks'] or any(c[0] in ('waiting', 'writing') for c in s.get('chains', []))
    until(lambda: not still(server()), ms=25000)
    server({'forget': True, 'texts': {'ask': LOOKS, 'design': DRAWN, 'code': CODE, 'edit': '<!--none-->'}, 'takes': 1500, **o})


def until(so, ms=12000, every=0.12):
    end = time.time() + ms / 1000
    while time.time() < end:
        if so():
            return True
        time.sleep(every)
    return bool(so())


WHERE = """() => { const q = (s) => document.querySelector(s);
  if ([...document.querySelectorAll('.cu-make .k-empty')].some((e) => getComputedStyle(e).visibility === 'visible')) return 'lost'; if (q('.cu.is-making')) return 'writing';  // a change is made over the app
  if (q('.ap-frame')) return 'app'; if (q('.jn .k-empty') || q('.mk .k-empty')) return 'lost';
  if (q('.jn-waiting')) return 'wait';  // the last question lies over it until their app is there
  if (q('.q-font')) return 'keep';
  if (q('.q-look:not(.jn-ghost)')) return 'look'; if (q('.q-opts')) return 'opt'; if (q('.q-reading')) return 'reading';
  if (q('.mk-status')) return 'writing'; if (q('.mk-text')) return 'box'; if (q('.h-start')) return 'start'; return q('.scr') ? 'other' : ''; }"""


class Phone:
    """One phone with the app on it: the web link in its browser, or (ios) the iPhone app with the phone itself stood in for."""
    def __init__(self, browser, engine, ios=False, query='?i=web-tester', tools=(), pages=(), size=(375, 667), dark=False):
        self.engine, self.ios = engine, ios
        self.site = f'http://127.0.0.1:{PORT}/' + ('ios/index.html' if ios else 'web/index.html' + query)
        self.ctx = browser.new_context(viewport={'width': size[0], 'height': size[1]}, color_scheme='dark' if dark else 'light', has_touch=True, service_workers='block', **({'is_mobile': True, 'device_scale_factor': 2} if engine == 'chromium' else {}))
        for s in ([N.PHONE] if ios else [PAGE]) + [FETCH]:
            self.ctx.add_init_script(s)
        self.strangers = []
        self.ctx.route(re.compile(r'^(?!http://127\.0\.0\.1:(%d|%d)/|data:|blob:)' % (PORT, PORT + 1)), lambda r: (self.strangers.append(r.request.url), r.abort()))
        self.page = self.ctx.new_page()
        self.page.set_default_timeout(15000)
        # As if the questions about the AI had been answered long ago, and with one app in the library.
        self.page.goto(self.site.split('?')[0].replace('index.html', 'privacy.html'))
        code = 'app-ios' if ios else 'web-tester'
        jobs = [['settings', {'invite': code, 'seen': True, 'help': 'no', 'share': 'no', 'track': False, 'sound': False, 'age': 'adult' if ios else ''}], *N.YES, ['ai-last', {'code': code, 'ok': True}],
                ['tools', [N.tool('oldapp1', 'Words'), *tools]], ['app:oldapp1', N.app('<h1>Words</h1>' + '<p>A line of it, so that it is as long as a real one.</p>' * 14, '', 'Words')], *pages]
        self.page.evaluate(N.STORE, jobs)
        if ios:
            self.page.evaluate("(jobs) => localStorage.setItem('__files', JSON.stringify(Object.fromEntries(jobs.map(([k, v]) => [encodeURIComponent(k) + '.json', JSON.stringify(v)]))))", jobs)
        self.open('start')

    def open(self, hash=''):
        """Opened afresh, as after it was switched off: from its icon, or (with a hash) where a link leads."""
        self.page.goto('about:blank')
        self.page.goto(self.site + ('#/' + hash if hash else ''))
        self.page.wait_for_selector('.scr:visible')

    def wait(self, ms=300):
        self.page.wait_for_timeout(ms)

    def where(self):
        return self.page.evaluate(WHERE)

    def text(self, sel='.scr:visible'):
        return ' '.join(self.page.inner_text(sel).split())

    def read(self, key):
        if not self.ios:
            return self.page.evaluate(N.STORE, [[key, None]])[key]
        return self.page.evaluate("(k) => JSON.parse(JSON.parse(localStorage.getItem('__files') || '{}')[encodeURIComponent(k) + '.json'] || 'null')", key)

    def shot(self, name):
        if SHOTS:
            self.page.screenshot(path=f'{SHOTS}/{name}-{self.engine}.png')

    def start(self, words=WISH):
        self.page.wait_for_selector('.h-start .h-box')
        self.page.fill('.h-start .h-box', words)
        self.page.click('.h-send')

    def drive(self, to='app', ms=90000, answers=('Two', 'One')):  # an unbroken build has taken 45 seconds on a busy machine
        """Goes through whatever stands on the screen, always the same way, until it is `to` (or one of them)."""
        want, end, seen = [to] if isinstance(to, str) else to, time.time() + ms / 1000, []
        while time.time() < end:
            at = self.where()
            if not seen or seen[-1] != at:
                seen.append(at)
            if at in want:
                return at
            try:
                if at == 'look':
                    asking.take(self.page, '.q-look', 1)
                elif at == 'opt':
                    n = 0 if 'Question a' in self.text('.q-ask') else 1
                    self.page.locator('.q-opt', has_text=answers[n]).first.click(timeout=2000)
                elif at == 'keep' and self.page.locator('.q-font').count():
                    asking.take(self.page, '.q-font')
                elif at == 'keep':
                    self.page.locator('.q-foot button:not(.k-icon)').last.click(timeout=2000)
            except Exception:
                pass  # the screen moved on under the finger
            time.sleep(0.12)
        raise AssertionError(f'it never got to {to}: {seen[-6:]}, "{self.text()[:160]}"')

    def made(self):
        """The page of the app that was made last."""
        new = lambda: [t for t in self.read('tools') or [] if t['id'] != 'oldapp1']
        until(lambda: len(new()) == 1, 4000)  # the iPhone app writes its files a moment later
        new = new()
        ok(len(new) == 1, f'{len(new)} apps were saved, not one: {[t["name"] for t in new]}')
        return self.read('app:' + new[0]['id'])

    def clean(self, where):
        """Nothing of the build is left: not the answers, not the names of the steps, not a row on the server, not a place taken."""
        ok(until(lambda: not server()['builds'] and not server()['locks'], 6000), f'{where}: left on the server: {server()["builds"]}, {server()["locks"]} places')
        ok(until(lambda: self.read('build-now') is None and self.read('jobs-now') is None, 4000), f'{where}: left on the phone: {str(self.read("build-now"))[:80]} {self.read("jobs-now")}')


WHOLE = {}
KEPT = pathlib.Path(os.environ['WHOLE']) if 'WHOLE' in os.environ else None  # a file to keep it in, so that one case alone does not make it again


def whole(b, e, ios=False):
    """A build that nothing happens to: what every other one is held to."""
    if KEPT and KEPT.exists() and ios not in WHOLE:
        had = json.loads(KEPT.read_text()).get(f'{e} {ios}')
        if had: WHOLE[ios] = tuple(had)
    if ios not in WHOLE:
        fresh()
        w = Phone(b, e, ios)
        w.start()
        w.drive()
        s = server()
        WHOLE[ios] = (w.made(), s['ai'], s['calls'])
        w.clean('a build that nothing happens to')
        if KEPT: KEPT.write_text(json.dumps({**(json.loads(KEPT.read_text()) if KEPT.exists() else {}), f'{e} {ios}': WHOLE[ios]}))
        w.ctx.close()
    return WHOLE[ios]


def apart(now, usual):
    """Where two questions to the AI begin to differ."""
    n = next((i for i, (x, y) in enumerate(zip(now, usual)) if x != y), min(len(now), len(usual)))
    return f'"{now[max(0, n - 60):n + 60]}", not "{usual[max(0, n - 60):n + 60]}"'


def the_same(w, e, b, where, ios=False):
    """The same app as from a build that nothing happens to, letter for letter, from the same questions to the AI, and nothing left behind.
    Of one question only that it is never asked twice: the small fix after the unseen look check (edit). That check gives up after six
    seconds (lib/lint.ts), which on a busy machine is too soon, and then there is nothing to put right, whatever happened to the line."""
    page, ai, calls = whole(b, e, ios) if ios in WHOLE else (None, None, None)
    s = server()
    ok(w.made() == page, f'{where}: another app came out')
    (mine, fix), (theirs, its) = [([x for x in l if x[0] != 'edit'], [x for x in l if x[0] == 'edit']) for l in (s['ai'], ai)]
    ok(mine == theirs, f"{where}: the AI was asked {[x[:2] for x in mine]}, and for a build that nothing happens to {[x[:2] for x in theirs]}{'' if [x[:2] for x in mine] != [x[:2] for x in theirs] else ', in other words: ' + '; '.join(x[0] + ' ' + apart(x[2], y[2]) for x, y in zip(mine, theirs) if x[2:] != y[2:])}")
    ok(len(fix) < 2 and (not fix or not its or fix == its), f"{where}: the look was put right {len(fix)} times, or in other words")
    ok(not w.read('app-stuck:' + w.read('tools')[-1]['id']), f'{where}: it was taken for an app that stops the page')
    count = lambda l: [c for c in l if c.startswith('app_') and c != 'app_edit']
    ok(count(s['calls']) == count(calls), f"{where}: counted as {s['calls']}, not {calls}")
    w.clean(where)


def broken(kind, at, dead=False):
    """The line breaks once, there; and nobody has to do anything."""
    def t(b, e):
        whole(b, e)
        fresh(cuts=[{'kind': kind, 'at': at, 'dead': dead}])
        w = Phone(b, e)
        w.start()
        w.drive()
        ok(server()['cut'] == 1, 'the line was never broken')
        the_same(w, e, b, f'broken in "{kind}", {at}')
        return w
    return t


# ---------- 10.2: the line ----------

t_unsent = broken('ask', 'unsent')
t_first = broken('ask', 'before')  # before the first word
t_looks = broken('ask', 500)
t_design = broken('design', 700)
t_code = broken('code', 4000)
t_last = broken('code', 'after')  # after the last letter


def t_often(b, e):
    """Every step is broken, and the first two twice over: before a word, then half way (a pick-up is a question like any other)."""
    whole(b, e)
    fresh(cuts=[{'kind': 'ask', 'at': 300}, {'kind': 'pick-up', 'at': 'unsent'}, {'kind': 'design', 'at': 'before'}, {'kind': 'pick-up', 'at': 'before'}, {'kind': 'code', 'at': 2000}, {'kind': 'pick-up', 'at': 'unsent'}, {'kind': 'check', 'at': 'unsent'}])
    w = Phone(b, e)
    w.start()
    w.drive()
    ok(server()['cut'] >= 6, f"broken {server()['cut']} times only")
    the_same(w, e, b, 'broken over and over')
    return w


# React does its work in pieces, each in its turn: a redraw, then what follows from it. On a slow phone an answer can come in between the
# two. Here every piece waits 0.3 seconds, and what a pick-up brings is handed over just there.
BETWEEN = """(() => { if (window !== top) return; const C = window.MessageChannel, on = Object.getOwnPropertyDescriptor(MessagePort.prototype, 'onmessage').set;
  const post = MessagePort.prototype.postMessage, real = window.fetch.bind(window), now = performance.now.bind(performance);
  let late = 0, asked = 9, more = false, waiting = [];
  performance.now = () => { if (++asked === 3) late += 50; return now() + late; }; // one piece, and its time is up
  window.MessageChannel = function () { const c = new C(); c.port2.postMessage = (m) => { more = true; post.call(c.port2, m); };
    Object.defineProperty(c.port1, 'onmessage', { set: (f) => on.call(c.port1, (m) => setTimeout(() => { more = false; asked = 0; f(m); asked = 9; if (more) waiting.splice(0).forEach((go) => go()); }, 300)) }); return c; };
  window.fetch = async (u, o) => { const r = await real(u, o); if (String(o && o.body).includes('"kind":"pick-up"')) await new Promise((go) => waiting.push(go)); return r; }; })()"""


def t_atonce(b, e):
    """The first step is picked up in one piece, in between a redraw and what follows from it, three times: the drawing is told the look
    they tapped, and never that they left it to the AI."""
    w = Phone(b, e)
    w.ctx.add_init_script(BETWEEN)
    for i in range(3):
        fresh(takes=100, slowStart=600, cuts=[{'kind': 'ask', 'at': 'before'}])
        w.open('start')
        w.start()
        w.drive('opt', 20000)
        ok(until(lambda: any(k == 'design' for k, *_ in server()['ai'])), 'the drawing never began')
        ok(all('Look 1' in x[2] for x in server()['ai'] if x[0] == 'design'), f'time {i + 1}: a look was chosen for them before they could tap one')
        w.page.go_back()
        ok(until(lambda: w.read('build-now') is None, 8000), 'the build is not left')
    return w


def t_dead(b, e):
    """The line goes dead without a word, as after a night in a pocket: nothing comes, and nothing says so. Back at the front, it is
    picked up within a few seconds."""
    whole(b, e)
    fresh(cuts=[{'kind': 'code', 'at': 3000, 'dead': True}], takes=2500)
    w = Phone(b, e)
    w.start()
    w.drive('wait')
    until(lambda: server()['cut'] == 1)
    w.wait(1500)
    n = len(server()['sent'])
    w.page.evaluate('__put(true)')
    w.wait(2500)
    w.page.evaluate('__put(false)')
    t0 = time.time()
    w.drive(ms=25000)
    ok(time.time() - t0 < 20, f'it took {time.time() - t0:.0f} seconds to notice')
    ok(any(x[1] == 'pick-up' for x in server()['sent'][n:]), 'nothing was picked up')
    the_same(w, e, b, 'a dead line')
    return w


# ---------- 10.2: the phone ----------

def t_away(b, e):
    """Locked for half a minute in the middle of the writing: as an iPhone stops the page, its line is gone and nothing it asks gets out."""
    whole(b, e)
    fresh(takes=2500)
    w = Phone(b, e)
    w.start()
    w.drive('keep')
    ok(until(lambda: any(k == 'code' for k, *_ in server()['ai'])), 'the writing never began')
    w.wait(500)
    server({'off': True, 'hangup': True})
    w.page.evaluate('__put(true)')
    time.sleep(30)
    s = server()
    ok(any(k == 'code' and state == 'done' for k, state, _ in s['builds']), f"the server did not finish it alone: {s['builds']}")
    server({'off': False})
    w.page.evaluate('__put(false)')
    w.drive()
    the_same(w, e, b, 'locked for half a minute')
    return w


def t_nosignal(b, e):
    """No signal for ten seconds in the middle of the writing: it says so, holds nothing on, and goes on by itself."""
    whole(b, e)
    fresh(takes=2500)
    w = Phone(b, e)
    w.start()
    w.drive('keep')
    ok(until(lambda: any(k == 'code' for k, *_ in server()['ai'])), 'the writing never began')
    server({'off': True, 'hangup': True})
    w.page.evaluate('__online = false')
    ok(until(lambda: 'Waiting for your connection' in w.text(), 9000), 'it does not say that it is waiting: ' + w.text()[:140])
    w.shot('no-signal')
    time.sleep(8)
    server({'off': False})
    w.page.evaluate("__online = true; window.dispatchEvent(new Event('online'))")
    ok(until(lambda: 'Waiting for your connection' not in w.text(), 6000), 'it still says that it is waiting')
    w.drive()
    the_same(w, e, b, 'ten seconds without a signal')
    return w


def again(ios=False):
    """Switched off at four places on the way: it opens from its icon on the same app, at the same step, with what they had answered."""
    def t(b, e):
        whole(b, e, ios)
        fresh(takes=2500)
        w = Phone(b, e, ios)
        w.start()
        # 1. while the looks are on their way
        ok(until(lambda: any(k == 'ask' for k, *_ in server()['ai'])), 'the first step never began')
        w.open()
        ok(until(lambda: 'is still being made' in w.text('body'), 5000), 'nothing says that it is still being made: ' + w.text('body')[:140])
        w.shot('still-ios' if ios else 'still')
        # 2. with a look picked and one question answered, while it is drawn
        w.drive('look')
        asking.take(w.page, '.q-look', 1)
        w.page.wait_for_selector('.q-opt')
        w.page.locator('.q-opt', has_text='Two').first.click()
        w.page.wait_for_function("() => document.querySelector('.q-ask')?.textContent === 'Question b'")
        w.wait(400)
        w.open()
        ok(until(lambda: w.where() == 'opt', 8000) and w.text('.q-ask') == 'Question b', f'not at the same step: {w.where()}, "{w.text()[:120]}"')
        ok('Tally is still being made' in w.text('body'), 'it does not name the app: ' + w.text('body')[:140])
        # 3. on the font, while the code is written
        w.drive('keep')
        ok(until(lambda: any(k == 'code' for k, *_ in server()['ai'])), 'the writing never began')
        w.wait(300)
        w.open()
        ok(until(lambda: w.where() == 'keep', 8000), f'not at the same step: {w.where()}, "{w.text()[:120]}"')
        # 4. with everything answered, on the screen that waits
        w.drive('wait')
        w.wait(300)
        w.open()
        w.drive()
        the_same(w, e, b, 'switched off four times', ios)
        return w
    return t


t_again = again()
t_iphone = again(ios=True)


def t_frozen(b, e):
    """Its own unseen check stops our whole page (an app with a loop that never ends). The phone opens again on the build, does not look at
    it that way a second time, and the app opens: nobody is shut out of Everything by it."""
    whole(b, e)
    fresh()
    w = Phone(b, e)
    w.start()
    w.drive('wait')
    ok(until(lambda: w.read('build-now') is not None), 'the build is not kept')
    id = w.read('build-now')['id']
    # What lib/guard.ts leaves behind when a page stops in the middle of that check.
    w.page.evaluate("(id) => { window.__stay = true; localStorage.setItem('ev-starting', JSON.stringify([id])); }", id)
    w.page.goto('about:blank')
    w.page.goto(w.site.replace('index.html', 'privacy.html').split('?')[0])
    w.page.evaluate("(id) => localStorage.setItem('ev-starting', JSON.stringify([id]))", id)
    w.open()
    w.drive()
    ok(w.read('tools')[-1]['id'] == id, 'it was saved under another name')
    w.clean('after a check that stopped the page')
    return w


# ---------- the next step begins without the phone (26 December 2026) ----------

KINDS = lambda: [k for k, *_ in server()['ai'] if k != 'edit']  # (an edit: what the look check puts right on the phone, as ever)
ASKED = lambda: next(m for k, _, m in reversed(server()['ai']) if k == 'code')  # the very words the code was asked for with


def gone(w, at, takes):
    """Everything is switched off at `at`, which hands over what is left, and it is waited for with no page there at all."""
    w.drive(at)
    server({'takes': takes})
    w.wait(300)  # timing: why: what they are looking at has settled, as when somebody leaves
    w.page.evaluate('__put(true)')
    ok(until(lambda: server()['chains'], 4000), f'at "{at}" nothing was handed over: {w.read("build-now")}')
    w.wait(300)  # timing: why: the phone gives a page a moment as it is put away
    w.page.goto('about:blank')


def left(ios=False):
    def t(b, e):
        """Closed on the first question, while it is being drawn. After a minute our server goes on alone, and the app is there: each step written once."""
        fresh(takes=1500)
        w = Phone(b, e, ios=ios)
        w.start()
        gone(w, 'opt', 1500)
        ok(until(lambda: server()['builds'] and all(x[1] == 'done' for x in server()['builds']), 9000), 'the drawing did not end')
        time.sleep(1)  # timing: why: long enough for something that must not begin
        ok(KINDS() == ['ask', 'design'], f'it did not wait for their answers: {KINDS()}')
        server({'minute': True})
        ok(until(lambda: ['code', 'done'] in [x[:2] for x in server()['builds']], 9000), f'the app was not written: {server()["builds"]} {server()["chains"]}')
        ok('you choose' in ASKED().lower() or 'left to you' in ASKED().lower() or 'sensible defaults' in ASKED().lower(), 'the open questions were not left to the AI')
        w.open()
        w.drive()
        ok(KINDS() == ['ask', 'design', 'code'], f'something was written twice: {KINDS()}')
        w.made()
        w.clean('an app that was finished alone')
        return w
    return t


t_left = left()
t_leftios = left(ios=True)


def t_answered(b, e):
    """Everything answered and closed during the drawing: the code begins the moment it is drawn, without waiting for a minute or a phone."""
    fresh(takes=1500)
    w = Phone(b, e)
    w.start()
    w.drive('opt')
    server({'takes': 6000})
    gone(w, 'keep', 1500)
    ok(until(lambda: ['code', 'done'] in [x[:2] for x in server()['builds']], 15000), f'the app was not written: {server()["builds"]} {server()["chains"]}')
    w.open()
    w.drive()
    ok(KINDS() == ['ask', 'design', 'code'], f'something was written twice: {KINDS()}')
    w.clean('an app that was finished alone')
    return w


def t_line(b, e):
    """With no signal the wait does not say that they can leave (30 December 2026): nothing would have rung."""
    fresh(takes=1200)
    w = Phone(b, e, ios=True)
    w.start()
    w.drive('opt')
    w.wait(1500)  # timing: why: the drawing ends before the code is made slow
    server({'takes': 9000})
    w.drive('wait')
    ok(w.text('.jn-tell') == 'You can leave Everything. We’ll tell you when it’s ready.', 'while it is written: ' + w.text('.jn-tell'))
    server({'off': True, 'hangup': True})
    w.page.evaluate('__online = false')
    ok(until(lambda: 'Waiting for your connection' in w.text(), 9000), 'the signal went, and nothing says so')
    ok(w.text('.jn-tell') == 'It goes on when your signal is back.', 'with no signal: ' + w.text('.jn-tell'))
    w.shot('line-offline')
    server({'off': False, 'takes': 1200})
    w.page.evaluate("__online = true; window.dispatchEvent(new Event('online'))")
    checks = []
    w.ctx.route(re.compile('/functions/v1/make'), lambda r: checks.append(r) if re.search('"kind":"(check|edit)"', r.request.post_data or '') else r.fallback())
    # Said only while it is so (30 December 2026): in the last check nothing is handed over and nothing rings.
    line = lambda: w.text('.jn-tell') if w.page.locator('.jn-tell').count() else ''
    ok(until(lambda: (w.wait(50), checks)[1], 40000), f'the last check never began: {[x[1] for x in server()["sent"]]} {w.where()} {w.text()[:200]}')
    w.wait(900)
    ok(line() == 'Keep Everything open until it is ready.', f'in the last check: "{line()}"')
    w.shot('tell-3')
    calls = lambda k: w.page.evaluate("(k) => __calls.filter((c) => c[0] === 'EverythingBell.' + k).map((c) => c[1])", k)
    n = len(calls('ring'))
    w.page.evaluate('__put(true)')
    w.wait(600)
    ok(len(calls('ring')) == n, 'it can ring in the last check after all: then the line is wrong')
    w.page.evaluate('__put(false)')
    w.ctx.unroute(re.compile('/functions/v1/make'))
    for r in checks: r.continue_()
    w.drive()
    return w


def t_family(b, e):
    """One connection has had its share of the day: it says so, and not that everybody has (30 December 2026)."""
    w = look_tapped(b, e, answer={'design': {'status': 429, 'body': {'ok': False, 'why': 'budget', 'of': 'address'}}})
    ok(until(lambda: w.where() == 'lost', 12000), f'no word of it: {w.where()}')
    t = w.text('.k-empty')
    ok(t.startswith('This connection has made all it can today. What you asked for is kept, and it starts again at midnight.'), 'it says: ' + t)
    return w


def t_glance(b, e):
    """Another app for a moment, on the first question: nothing is decided for them, and their own answers count."""
    fresh(takes=1500)
    w = Phone(b, e)
    w.start()
    w.drive('opt')
    w.wait(300)  # timing: why: what they are looking at has settled, as when somebody leaves
    w.page.evaluate('__put(true)')
    ok(until(lambda: server()['chains'], 4000), 'nothing was handed over')
    w.page.evaluate('__put(false)')
    ok(until(lambda: not server()['chains'], 4000), f'it was not taken back: {server()["chains"]}')
    server({'minute': True})
    time.sleep(1)  # timing: why: long enough for something that must not begin
    ok('code' not in KINDS(), 'it was written while they were answering')
    w.drive()
    ok(KINDS() == ['ask', 'design', 'code'] and 'Two' in ASKED(), f'their answers are not in it: {KINDS()}')
    w.clean('after another app for a moment')
    return w


def t_theirs(b, e):
    """A question about their body is never answered for them: the drawing is finished, and the app waits."""
    fresh(takes=1200)
    server({'texts': {'ask': LOOKS.replace('Question a', 'How much do you weigh')}})
    w = Phone(b, e)
    w.start()
    gone(w, 'opt', 1200)
    server({'minute': True})
    time.sleep(2.5)  # timing: why: long enough for something that must not begin
    server({'minute': True})
    time.sleep(1)  # timing: why: long enough for something that must not begin
    ok(KINDS() == ['ask', 'design'], f'it was decided for them: {KINDS()}')
    w.open()
    ok(until(lambda: w.where() == 'opt', 8000), f'it does not open on the question: {w.where()}')
    w.drive()
    ok(KINDS() == ['ask', 'design', 'code'], f'something was written twice: {KINDS()}')
    w.clean('after a question that waited')
    return w


def t_tell(b, e):
    """In the iPhone app: asked once, by a tap, whether to say when it is ready. Left, the phone is given a bell for that very app; back, it is quiet."""
    fresh(takes=1200)
    w = Phone(b, e, ios=True)
    w.page.evaluate("localStorage.setItem('__unasked', '1')")
    w.start()
    w.drive('opt')
    w.wait(1500)  # timing: why: the drawing ends before the code is made slow
    server({'takes': 9000})
    w.drive('wait')
    w.shot('tell-1')
    ok(not w.page.evaluate("__calls.some((c) => c[0] === 'LocalNotifications.requestPermissions')"), 'the phone was asked without a tap')
    w.page.click('text=Tell me when it’s ready')
    w.page.wait_for_selector('text=You can leave Everything. We’ll tell you when it’s ready.')
    w.shot('tell-2')
    w.page.evaluate('__put(true)')
    calls = lambda k: w.page.evaluate("(k) => __calls.filter((c) => c[0] === 'EverythingBell.' + k).map((c) => c[1])", k)
    ok(until(lambda: calls('ring'), 4000), 'the phone was given no bell')
    ring = calls('ring')[0]
    ok(ring['title'] == 'Tally is ready' and json.loads(ring['body'])['kind'] == 'bell' and 'Tally' not in ring['body'], f'the bell: {ring}')
    rung = json.loads(urllib.request.urlopen(urllib.request.Request(ring['url'].replace('https://wzlxbzkpatcvcgdozpmt.supabase.co', OURS), data=ring['body'].encode()), timeout=40).read())
    ok(rung == {'ok': True, 'state': 'done'} and any(x[:2] == ['code', 'done'] for x in server()['builds']), f'it rang before the app was written: {rung} {server()["builds"]}')
    w.page.evaluate('__put(false)')
    ok(until(lambda: calls('hush'), 4000), 'it still rings although they are back')
    w.drive()
    ok(KINDS() == ['ask', 'design', 'code'], f'something was written twice: {KINDS()}')
    w.clean('after a bell')
    return w


# ---------- a real Stop, an older server, and a change to an app ----------

def t_stop(b, e):
    """Stop ends the server's work too, at once, and the words are in the box. The next one starts straight away."""
    fresh(takes=40000)
    w = Phone(b, e)
    server({'takes': 1200})
    w.start()
    w.drive('look')
    server({'takes': 40000})
    asking.take(w.page, '.q-look')
    ok(until(lambda: [k for k, *_ in server()['ai']] == ['ask', 'design']), 'the drawing never began')
    w.wait(900)
    # One tap on the cross threw their answers away (30 December 2026): it asks, and Keep making it changes nothing.
    w.page.click('button[aria-label="Stop"]')
    w.page.wait_for_selector('.k-sheet:has-text("Stop making it?")')
    ok(w.where() == 'opt' and not server()['ai'][-1][1], f'the cross stops it before anybody has said so: {w.where()}')
    w.wait(400)  # timing: why: the sheet has risen, for the picture
    w.shot('stop-asked')
    w.page.click('button:has-text("Keep making it")')
    w.wait(500)
    ok(w.where() == 'opt' and not w.page.locator('.k-sheet').count() and not server()['ai'][-1][1], f'kept, and it stopped all the same: {w.where()}')
    asking.stop(w.page)
    ok(until(lambda: server()['ai'][-1][1], 5000), 'the AI goes on writing after Stop')
    ok(w.where() == 'box' and w.page.input_value('.mk-text') == WISH, f'after Stop: {w.where()}')
    w.clean('after Stop')
    # Nothing starts by itself afterwards, and a clean start is a clean one.
    w.open()
    w.wait(700)
    ok(w.where() not in ('reading', 'look', 'opt', 'keep', 'wait', 'box'), f'a build that was stopped opens again: {w.where()}')
    # Stopped with the phone switched off half way: picked up, then left.
    fresh(takes=1200)
    w.open('start')
    w.start()
    w.drive('look')
    server({'takes': 40000})
    asking.take(w.page, '.q-look')
    ok(until(lambda: [k for k, *_ in server()['ai']] == ['ask', 'design']), 'the drawing never began')
    w.wait(900)
    w.open()
    ok(until(lambda: w.where() == 'opt', 8000), f'it did not open on the build: {w.where()}')
    asking.stop(w.page)
    ok(until(lambda: server()['ai'][-1][1], 6000), 'the AI goes on writing after Stop')
    w.clean('after Stop, picked up')
    return w


def t_old(b, e):
    """A server that does not know this yet (the app and the server go live at different minutes): it all goes as it went before."""
    whole(b, e)
    fresh(old=True, cuts=[{'kind': 'design', 'at': 700}, {'kind': 'code', 'at': 3000}])
    w = Phone(b, e)
    w.start()
    w.drive()
    s = server()
    kinds = [k for k, *_ in s['ai'] if k != 'edit']
    ok(kinds == ['ask', 'design', 'design', 'code', 'code'], f'a step that is cut off is asked for once more, as before: {kinds}')
    ok(sum(x[1] == 'pick-up' for x in s['sent']) == 1 and not any(x[1] == 'drop' for x in s['sent']), f"it goes on asking a server that cannot say: {[x[1] for x in s['sent']]}")
    ok(w.made() == whole(b, e)[0], 'another app came out')
    ok(until(lambda: w.read('build-now') is None and w.read('jobs-now') is None, 4000), 'something is left on the phone')
    # Switched off in the middle, with such a server: everything they answered is there, and only the step that was under way is asked again.
    fresh(old=True, takes=2500)
    w.ctx.close()
    w = Phone(b, e)
    w.start()
    w.drive('keep')
    ok(until(lambda: any(k == 'code' for k, *_ in server()['ai'])), 'the writing never began')
    w.open()
    ok(until(lambda: w.where() == 'keep', 8000), f'not at the same step: {w.where()}')
    w.drive()
    kinds = [k for k, *_ in server()['ai'] if k != 'edit']
    ok(kinds == ['ask', 'design', 'code', 'code'], f'only the step under way is asked again: {kinds}')
    return w


CHANGE = '<<<<<<< SEARCH\n<h1>Words</h1>\n=======\n<h1>Green words</h1>\n>>>>>>> REPLACE\n'


def t_change(b, e):
    """A change to an app they have: broken half way, then switched off half way. It is made once, from one question to the AI."""
    fresh(texts={'edit': CHANGE}, takes=2500, cuts=[{'kind': 'edit', 'at': 20}])
    w = Phone(b, e)
    def ask(words):
        w.open('t/oldapp1')
        w.page.wait_for_selector('.ap-frame')
        w.wait(900)
        looks.customise(w.page)
        looks.say(w.page, words)
    ask('make the words green')
    ok(until(lambda: w.where() == 'writing'), f'the change never began: {w.where()}')
    ok(until(lambda: 'Green words' in w.read('app:oldapp1'), 25000), 'the change was not made: ' + w.text()[:140])
    s = server()
    ok([k for k, *_ in s['ai']] == ['edit'] and s['cut'] == 1, f"one question to the AI, broken once: {[x[:2] for x in s['ai']]}, {s['cut']}")
    w.clean('a change that was broken')
    server({'forget': True, 'texts': {'edit': CHANGE.replace('<h1>Words', '<h1>Green words').replace('Green words</h1>\n>>', 'Blue words</h1>\n>>')}, 'takes': 4000})
    ask('make the words blue')
    ok(until(lambda: len(server()['ai']) == 1), 'the change never began')
    w.wait(500)
    w.open()
    ok(until(lambda: w.where() == 'writing', 8000), f'it did not open on the change: {w.where()}')
    ok(until(lambda: 'Blue words' in w.read('app:oldapp1'), 25000), 'the change was not made: ' + w.text()[:140])
    ok([k for k, *_ in server()['ai']] == ['edit'], f"asked for more than once: {[x[:2] for x in server()['ai']]}")
    w.clean('a change with the phone switched off')
    return w


def t_tabs(b, e):
    """Another tab of the same link, opened while an app is being made: it opens as ever, and leaves the build alone."""
    fresh(takes=9000)
    w = Phone(b, e)
    w.start()
    ok(until(lambda: len(server()['ai']) == 1), 'it never began')
    two = w.ctx.new_page()
    two.goto(w.site)
    two.wait_for_selector('.scr:visible')
    two.wait_for_timeout(1200)
    ok(two.evaluate(WHERE) in ('other', 'start'), f'the other tab took the build up: {two.evaluate(WHERE)}')
    two.close()
    ok(w.where() in ('reading', 'look'), f'the build is no longer there: {w.where()}')  # on a busy machine the looks have come by now
    return w


# ---------- 10.1: a silent or a full server ----------

def t_limits(b, e):
    """The day's money is spent, or everything is paused: the wish is kept, it says why and what still works, and goes on by itself once it can."""
    for set_, first, then in (({'daily_usd': 0}, 'The AI has done all it can for today.', 'it starts again at midnight'), ({'on': False}, 'Making new apps is paused for now.', 'it tries again by itself')):
        fresh(settings=set_)
        w = Phone(b, e)
        w.start()
        ok(until(lambda: w.where() == 'lost', 12000), f'no word of it: {w.where()}')
        t = w.text('.k-empty')
        ok(t == f'{first} What you asked for is kept, and {then}. The apps you have still work.', 'it says: ' + t)
        ok(not w.page.locator('button:has-text("Try again")').count(), 'a button that cannot help')
        w.shot('limit')
        n = len(server()['sent'])
        w.page.evaluate('__put(true); __put(false)')
        w.wait(900)
        ok([x[1] for x in server()['sent'][n:]] == ['ping'], f"looked at again, it should ask whether it can, and no more: {[x[1] for x in server()['sent'][n:]]}")
        ok(w.where() == 'lost', 'it went on though it cannot')
        server({'settings': {'daily_usd': 50, 'on': True}})
        w.page.evaluate('__put(true); __put(false)')
        ok(until(lambda: w.where() in ('reading', 'look'), 6000), f'it did not go on by itself: {w.where()}')
        w.drive('look')
        ok([k for k, *_ in server()['ai']] == ['ask'], f"asked {[x[:2] for x in server()['ai']]}")
        w.ctx.close()
    return None


def t_box(b, e):
    """The same in the App Store version: the ready-made apps are one tap away, Back leaves the words in the first screen's box, and the line
    under it says why until it is over."""
    fresh()
    w = Phone(b, e, ios=True)
    w.wait(600)  # by now it has been told that it may
    server({'settings': {'daily_usd': 0}})
    w.start()
    ok(until(lambda: w.where() == 'lost', 12000), f'no word of it: {w.where()}')
    t = w.text('.k-empty')
    ok(t == 'The AI has done all it can for today. What you asked for is kept, and it starts again at midnight. Some apps still open.', 'it says: ' + t)
    ok(w.page.locator('text=See apps that still open').count() == 1, 'no way to them')
    w.shot('limit-ios')
    w.page.click('button[aria-label="Back"]')
    w.page.evaluate("location.hash = '#/start'")
    w.page.wait_for_selector('.h-start .h-box')
    ok(w.page.input_value('.h-start .h-box') == WISH, 'the words are not in the box: "' + w.page.input_value('.h-start .h-box') + '"')
    ok('No more new apps can be made today.' in w.text(), 'the line by the box does not say why: ' + w.text()[:200])
    # The second page with a box is gone (1 January 2027): its address leads here, with the words and the line.
    w.page.evaluate("location.hash = '#/make?k=box'")
    ok(until(lambda: w.where() == 'start', 6000) and not w.page.locator('.mk-text').count(), f'a second, bare page with a box: {w.where()}')
    ok('No more new apps can be made today.' in w.text(), 'nor after an old address: ' + w.text()[:200])
    w.page.fill('.h-start .h-box', WISH)
    n = len(server()['sent'])
    w.page.click('.h-start .h-send')
    w.wait(1200)
    ok(w.where() == 'start' and [x[1] for x in server()['sent'][n:]] == ['ping'], f"a tap there should ask whether it can now, and no more: {w.where()} {[x[1] for x in server()['sent'][n:]]}")
    server({'settings': {'daily_usd': 50}})
    w.page.evaluate('__put(true); __put(false)')
    ok(until(lambda: 'No more new apps' not in w.text(), 5000), 'it still says so when it is over')
    w.start()
    w.drive('look')
    return w


def t_silent(b, e):
    """Nothing answers at all: three tries, then why, with the wish kept; and it goes on by itself, a minute later, or when the signal is back.
    Switched off meanwhile, it is not lost either."""
    fresh(off=True)
    w = Phone(b, e)
    w.start()
    ok(until(lambda: w.where() == 'lost', 15000), f'no word of it: {w.where()}')
    t = w.text('.k-empty')
    ok(t == 'It could not reach the AI. What you asked for is kept, and it tries again by itself when there is a connection. The apps you have still work.', 'it says: ' + t)
    w.shot('silent')
    w.open()
    ok(until(lambda: w.where() == 'lost', 15000), f'switched off and on, the wish is gone: {w.where()} "{w.text()[:100]}"')
    server({'off': False})
    w.page.evaluate("window.dispatchEvent(new Event('online'))")
    ok(until(lambda: w.where() == 'look', 9000), f'the signal is back, and it did not go on by itself: {w.where()}')
    ok([k for k, *_ in server()['ai']] == ['ask'], f"asked {[x[:2] for x in server()['ai']]}")
    # The same on a phone that knows our server well by now: it is not kept waiting for a step that never got there.
    w.page.click('button[aria-label="Stop"]')
    w.clean('stopped')
    w.open('start')
    server({'off': True})
    w.start()
    t0 = time.time()
    ok(until(lambda: w.where() == 'lost', 15000), f'after {time.time() - t0:.0f} seconds there is no word of it: {w.where()} "{w.text()[:90]}"')
    return w


def t_minute(b, e):
    """The same with nobody touching anything: it tries again after a minute."""
    fresh(off=True)
    w = Phone(b, e)
    w.start()
    ok(until(lambda: w.where() == 'lost', 15000), f'no word of it: {w.where()}')
    server({'off': False})
    t0 = time.time()
    ok(until(lambda: w.where() == 'look', 75000, 0.5) and time.time() - t0 > 40, f'after {time.time() - t0:.0f} seconds: {w.where()}')
    return w


def t_half(b, e):
    """The day's money runs out between the drawing and the writing: their answers are kept, and only the writing is left to do."""
    fresh()
    w = Phone(b, e)
    w.start()
    w.drive('look')
    asking.take(w.page, '.q-look', 1)
    w.page.wait_for_selector('.q-opt')
    ok(until(lambda: any(k == 'design' for k, *_ in server()['ai'])), 'the drawing never began')
    server({'settings': {'daily_usd': 0}})
    w.drive('lost')
    t = w.text('.k-empty')
    ok(t == 'The AI has done all it can for today. Your answers are kept, and it starts again at midnight. The apps you have still work.', 'it says: ' + t)
    w.shot('half')
    w.page.click('button:has-text("Leave it")')
    w.page.wait_for_selector('.k-sheet:has-text("Your answers go too")')  # it had just said that they are kept
    w.page.click('button:has-text("Keep making it")')
    w.open()  # switched off for the night
    ok(until(lambda: w.where() in ('lost', 'keep', 'wait'), 12000), f'the build is gone: {w.where()}')
    server({'settings': {'daily_usd': 50}})
    w.page.evaluate('__put(true); __put(false)')
    w.drive()
    kinds = [k for k, *_ in server()['ai'] if k != 'edit']
    ok(kinds == ['ask', 'design', 'code'], f'asked {kinds}')
    w.clean('the day after')
    return w


# ---------- found by the review of 22 December ----------

def look_tapped(b, e, **o):
    '''A look is tapped while the last questions are still on their way, and the drawing begins.'''
    fresh(**{'takes': 9000, **o})
    w = Phone(b, e)
    w.start()
    w.drive('look')
    asking.take(w.page, '.q-look', 1)
    return w


def t_busy(b, e):
    '''The drawing is turned away twice ("overloaded") while the last questions are still coming: one tap on Try again, and it goes on.'''
    w = look_tapped(b, e, answer={'design': {'status': 502, 'body': {'ok': False, 'why': 'busy'}}})
    ok(until(lambda: w.where() == 'lost', 12000), f'no word of it: {w.where()}')
    server({'answer': None, 'takes': 1500})
    w.page.click('button:has-text("Try again")')
    w.drive(ms=45000)
    w.clean('after the drawing was turned away')
    return w


def t_blink(b, e):
    '''The signal goes for a few seconds just then, and the phone does not know it: it goes on by itself, and waits for nothing that was stopped.'''
    w = look_tapped(b, e, old=True)
    ok(until(lambda: any(k == 'design' for k, *_ in server()['ai']), 5000, 0.03), 'the drawing never began')
    server({'off': True, 'hangup': True})
    ok(until(lambda: w.where() == 'lost', 15000), f'no word of it: {w.where()}')
    server({'off': False, 'takes': 1500})
    w.page.evaluate("window.dispatchEvent(new Event('online'))")
    w.drive(ms=45000)
    return w


def t_nearly(b, e):
    '''The page is closed in the same blink as a look is tapped: the drawing is asked for once, and is told which app it is for.'''
    for ms in (0, 60, 150):
        w = look_tapped(b, e, takes=3000)
        if ms: w.wait(ms)
        w.open()
        w.drive('keep')
        s = server()['ai']
        ok([k for k, *_ in s].count('design') == 1, f'{ms} ms: the drawing was paid for more than once: {[x[0] for x in s]}')
        ok(all('Tally' in x[2] for x in s if x[0] == 'design'), f'{ms} ms: the drawing was not told which app it is for')
        w.ctx.close()


def t_address(b, e):
    '''The address of a build opened in a second tab, and the link opened again while an app is being changed: one page makes it, once.'''
    w = look_tapped(b, e)
    ok(until(lambda: any(k == 'design' for k, *_ in server()['ai'])), 'the drawing never began')
    w.wait(900)
    two = w.ctx.new_page()
    two.goto(w.page.evaluate('location.href'))
    two.wait_for_selector('.scr:visible')
    two.wait_for_timeout(2200)
    ok('make' not in two.evaluate('location.hash'), f"the second tab took it up as well: {two.evaluate(WHERE)}")
    server({'takes': 1500})
    w.drive()
    kinds = [k for k, *_ in server()['ai'] if k != 'edit']
    ok(kinds == ['ask', 'design', 'code'], f'paid for more than once: {kinds}')
    fresh(texts={'edit': CHANGE}, takes=9000)
    w.open('t/oldapp1')
    w.page.wait_for_selector('.ap-frame')
    w.wait(900)
    looks.customise(w.page)
    looks.say(w.page, 'make the words green')
    ok(until(lambda: len(server()['ai']) == 1), 'the change never began')
    two.goto('about:blank')
    two.goto(w.site)
    two.wait_for_selector('.scr:visible')
    two.wait_for_timeout(1500)
    ok('make' not in two.evaluate('location.hash'), 'the link opened again took the change up as well')
    return w


def t_cleared(b, e):
    '''A line that is dead without a word, and a server that has cleared the step away by now (a night in a pocket): noticed within half a minute.'''
    fresh(cuts=[{'kind': 'code', 'at': 700, 'dead': True}], takes=2500)
    w = Phone(b, e)
    w.start()
    w.drive('wait')
    ok(until(lambda: server()['cut'] == 1), 'the line was never broken')
    w.wait(2500)
    w.page.evaluate('__put(true)')
    server({'clear': True})
    w.wait(2500)
    w.page.evaluate('__put(false)')
    w.drive(ms=30000)
    return w


def t_notable(b, e):
    '''The functions are there and the table is not: a line that breaks once does not shut the step away.'''
    fresh(takes=3000, broken=['builds'], cuts=[{'kind': 'ask', 'at': 300}])
    w = Phone(b, e)
    w.start()
    w.drive('look', 20000)
    # The very first Stop on a phone, before a word has come back, is told to our server too.
    w.ctx.close()
    fresh(takes=20000, slowStart=1000)
    w = Phone(b, e)
    w.start()
    ok(until(lambda: any(x[1] == 'ask' for x in server()['sent']), 8000, 0.02), 'it never began')
    w.page.click('button[aria-label="Stop"]')
    ok(until(lambda: server()['ai'] and server()['ai'][0][1], 12000), 'the AI goes on writing for nobody after the first Stop')
    return w


TESTS = {k[2:]: v for k, v in list(globals().items()) if k.startswith('t_')}


def shots(b, to):
    """What a person sees of all this in the iPhone app."""
    pathlib.Path(to).mkdir(parents=True, exist_ok=True)
    for size in SIZES:
        for dark in [m == 'dark' for m in said('mode', ['light', 'dark'])]:
            def shot(name):
                w.page.screenshot(path=f"{to}/{name}-{size[0]}x{size[1]}-{'dark' if dark else 'light'}.png")
            fresh(takes=700)
            w = Phone(b, 'chromium', ios=True, size=size, dark=dark)
            w.start()
            w.drive('opt')
            server({'takes': 20000})
            w.drive('keep')
            until(lambda: any(k == 'code' for k, *_ in server()['ai']))
            w.wait(600)
            w.open()
            until(lambda: w.where() == 'keep')
            w.wait(500)
            shot('1-switched-off-and-on')
            w.wait(2600)
            server({'off': True, 'hangup': True})
            w.page.evaluate('__online = false')
            until(lambda: 'Waiting for your connection' in w.text())
            shot('2-no-signal')
            w.page.evaluate('__online = true')
            def begin():
                fresh(takes=700)
                asking.stop(w.page) if w.page.locator('[aria-label="Stop"]').count() else w.page.click('button[aria-label="Back"]')
                w.open('start')
                w.wait(700)
            begin()
            w.start()
            w.drive('opt')
            until(lambda: any(k == 'design' for k, *_ in server()['ai']))
            server({'settings': {'daily_usd': 0}})
            w.drive('lost')
            w.wait(400)
            shot('3-the-day-is-full-half-way')
            begin()
            server({'settings': {'daily_usd': 0}})
            w.start()
            w.drive('lost')
            w.wait(400)
            shot('4-the-day-is-full')
            w.page.click('text=Change what I asked for')
            w.drive('box')
            w.wait(500)
            shot('5-back-in-the-box')
            begin()
            server({'off': True})
            w.start()
            w.drive('lost')
            w.wait(400)
            shot('6-nothing-answers')
            w.ctx.close()


class Files(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass

    def translate_path(self, path):
        p = path.split('?')[0].split('#')[0]
        for name, folder in (('/web/', WEB), ('/ios/', IOS)):
            if p.startswith(name):
                return str(folder / p[len(name):])
        return str(WEB / 'nothing')


def main():
    if '--list' in sys.argv:
        return print(' '.join(TESTS))
    ok((WEB / 'index.html').exists() and (IOS / 'index.html').exists(), f'two builds are needed, in {WEB} and {IOS}: see the top of this file')
    files = http.server.ThreadingHTTPServer(('127.0.0.1', PORT), Files)
    threading.Thread(target=files.serve_forever, daemon=True).start()
    ours = subprocess.Popen(['node', str(ROOT / 'scripts/hold-check.mjs'), f'--serve={PORT + 1}'], cwd=ROOT, stdout=subprocess.PIPE, text=True)
    ok('listening' in ours.stdout.readline(), 'the stand-in for our server did not start')
    bad = ran = 0
    try:
        with sync_playwright() as pw:
            if said('shots', None):
                shots(pw.chromium.launch(), said('shots', None)[0])
                ours.terminate()
                os._exit(0)
            for e in ENGINES:
                WHOLE.clear()
                browser = getattr(pw, e).launch()
                for k, t in TESTS.items():
                    if ONLY and k not in ONLY:
                        continue
                    t0, w, why = time.time(), None, ''
                    ran += 1
                    try:
                        w = t(browser, e)
                        errs = w.page.evaluate('window.__errs || []') if w else []
                        why = 'errors on the page: ' + ' | '.join(errs[:3]) if errs else 'something asked for an address outside: ' + w.strangers[0] if w and w.strangers else ''
                    except Exception as x:
                        said_, _, log = str(x).partition('Call log:')
                        why = (said_.strip()[:600] or repr(x)) + (' | ' + ' '.join(log.split())[:300] if log else '')
                        if SHOTS and browser.contexts and browser.contexts[-1].pages:
                            try: browser.contexts[-1].pages[-1].screenshot(path=f'{SHOTS}/FAIL-{k}-{e}.png')
                            except Exception: pass
                    bad += bool(why)
                    print(f"{'FAIL' if why else 'ok  '} {e:8} {k:9} {time.time() - t0:5.1f}s  {why}", flush=True)
                    for c in browser.contexts:
                        try: c.close()
                        except Exception: pass
                browser.close()
    finally:
        ours.terminate()
    print(f'SURVIVE {ran} test(s): {bad} failed')
    print('EXIT', 1 if bad else 0)
    os._exit(1 if bad else 0)


if __name__ == '__main__':
    main()
