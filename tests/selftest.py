"""The self-test, run here (22 December 2026, rows 1.9 and 1.10 of tests/launch.md): the page a real iPhone shows (tests/ios/selftest.tsx, the
judge, with the hostile mini app of selftest.html in our real frame), in Chrome and in WebKit, the iPhone's own engine.

  python3 tests/selftest.py                          every test, both engines (about fifteen minutes; it makes its own builds)
  python3 tests/selftest.py --engine=webkit --only=held,watch
  SHOTS=DIR python3 tests/selftest.py --only=held    keeps a picture of the last screen, at two sizes

  held      with the seal and the phone's locks: all twelve hold, the outside hears nothing, and after the loop the page is back by itself
  auto      the same in the cloud's build, where nobody can tap
  phone     the same in the build for TestFlight, which goes on by itself but for one real tap
  unlocked  the phone's own locks off, the seal on: the first row gets out, and nothing comes back after the loop
  rules     the page rules and the lock off as well, as it was before 0.85: most of it gets out
  open      the frame's sandbox off too: everything gets out. So each row can tell the difference, or this file proves nothing
  watch     the real iPhone app with apps in it that freeze: what the page says every two seconds stops, and what the shell then
            opens shows the library, with that app as a still picture and everything that was saved
  release   scripts/ios-check.mjs fails when any of the self-test is in the app

The phone is stood in for by what is known of the real one: Capacitor's own script gives our page its way to the phone, every frame can see
the bridge (as on a simulated iPhone, 22 December), and the shell answers only our page. The two scripts of SignOfLife.swift are read out of that
file and run as they are; what it does with them is done here the same way, look by look. What a phone itself decides (Swift, iOS)
only the cloud build and a real iPhone can show. Nothing leaves this machine: the address outside is answered here."""
import functools, http.server, json, os, pathlib, re, shutil, subprocess, sys, tempfile, threading, time
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
PORT = int(os.environ.get('PORT', '8921'))
said = lambda flag, usual: next((a.split('=', 1)[1].split(',') for a in sys.argv if a.startswith(f'--{flag}=')), usual)
ENGINES = said('engine', ['chromium', 'webkit'])
ONLY = said('only', None)
SHOTS = os.environ.get('SHOTS')
SITE = f'http://127.0.0.1:{PORT}/'
OUTSIDE = 'https://example.com/seal-selftest/'
CAP = ROOT / 'node_modules/@capacitor/ios/Sources/Capacitor'
SWIFT = (ROOT / 'ios/App/App/SignOfLife.swift').read_text()
WORK = pathlib.Path(tempfile.mkdtemp(prefix='selftest-'))
SERVED = {'dir': str(WORK)}
PNG = bytes.fromhex('89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000d49444154789c6360f8cf500f0003840180588fe2a90000000049454e44ae426082')


class Quiet(http.server.SimpleHTTPRequestHandler):
    """The app's own files, and Capacitor's two addresses, which answer: only a rule can keep an app from them. What a page says to the phone
    comes here as well. (Not through Playwright: its answers count as a tap for five seconds, as the phone's own did before iOS 16.6.)"""
    def log_message(self, *a): pass

    def do_POST(self):
        b = json.loads(self.rfile.read(int(self.headers.get('Content-Length') or 0)))
        body = (SERVED['phone'].phone(b['main'], b['m']) or '').encode()
        self.send_response(200)
        self.send_header('Content-Length', str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def translate_path(self, path):
        self.directory = SERVED['dir']
        return super().translate_path(path)

    def do_GET(self):
        if not self.path.startswith('/_capacitor_'): return super().do_GET()
        body = b'127.0.0.1 localhost'
        self.send_response(200)
        self.send_header('Content-Type', 'text/html')
        self.send_header('Content-Length', str(len(body)))
        self.end_headers()
        self.wfile.write(body)


def script(name):
    """One of the two scripts in SignOfLife.swift, as it stands there."""
    m = re.search(r'static let ' + name + r' = """\n(.*?)\n\s*"""', SWIFT, re.S)
    assert m, f'SignOfLife.swift has no script called {name}'
    return m.group(1)


LIMITS = [int(n) for n in re.search(r'quiet > \(loaded \? (\d+) : (\d+)\)', SWIFT).groups()] + [int(re.search(r'rest = (\d+)\n', SWIFT).group(1))]
EVERY = float(re.search(r'scheduledTimer\(timeInterval: ([\d.]+)', SWIFT).group(1))
PLUGINS = {'Filesystem': 'stat writeFile readFile deleteFile readdir', 'LocalNotifications': 'schedule cancel getPending checkPermissions requestPermissions', 'EverythingShell': 'awake placeStart placeStop', 'EverythingAllows': 'camera', 'Haptics': 'impact notification vibrate', 'Keyboard': 'setAccessoryBarVisible hide', 'SystemBars': 'setStyle', 'App': 'getInfo getState'}
HEADERS = [{'name': n, 'methods': [{'name': m} for m in ('addListener', 'removeListener')] + [{'name': m, 'rtype': 'promise'} for m in ms.split()]} for n, ms in PLUGINS.items()]
# In every frame: the bridge. In our own page alone: Capacitor's script as the phone puts it there (JSExport.swift), where the app wants
# to be tapped (the test does it with a real press), and the sign of life, in a world of its own.
BRIDGE = """(() => {
  const send = window.fetch.bind(window), say = window.console.debug.bind(window.console), main = window === top;
  const phone = (m, main) => send('/__phone', { method: 'POST', body: JSON.stringify({ main, m }) }).then((r) => r.text()).then((r) => { if (r) window.Capacitor.fromNative(JSON.parse(r)); });
  Object.defineProperty(window, 'webkit', { configurable: true, value: { messageHandlers: { bridge: { postMessage: (m) => (main ? void phone(m, true) : top.postMessage({ __bridge: JSON.parse(JSON.stringify(m)) }, '*')) } } } });
  if (!main) return;
  addEventListener('message', (e) => {
    const d = e.data || {};
    if (d.__bridge) void phone(d.__bridge, false);
    if (d.test !== 1 || !d.wants) return;
    const r = document.querySelector('.ap-frame').getBoundingClientRect();
    say('wants ' + (r.left + d.x) + ' ' + (r.top + d.y));
  });
  window.__say = say;
  window.Capacitor = { DEBUG: false, isLoggingEnabled: false, Plugins: {} }; window.WEBVIEW_SERVER_URL = location.origin; window.CapacitorNativeConfig = { cookiesEnabled: false, httpEnabled: false };
  %s;
  window.Capacitor.PluginHeaders = %s;
})();""" % ((CAP / 'assets/native-bridge.js').read_text(), json.dumps(HEADERS))
IN_OWN_WORLD = "if (window === top) { const say = window.__say, webkit = { messageHandlers: { alive: { postMessage: (v) => say('alive ' + (v ? 1 : 0) + ' ' + Math.round(performance.now())) } } };\n%s\n}"


def framed(r):
    """Whether this is a frame going somewhere (not our own page, nor a window that has just been opened)."""
    try: return r.is_navigation_request() and r.frame != r.frame.page.main_frame
    except Exception: return False


class Phone:
    """One phone with one app on it. What it keeps (its files, the web view's storage) lasts from page to page, as on a real one."""
    def __init__(self, browser, engine, size=(402, 874), locks=True, watch=True, files=None, slow=0):
        self.locks, self.watch, self.size, self.engine = locks, watch, size, engine
        self.ctx = browser.new_context(viewport={'width': size[0], 'height': size[1]}, has_touch=engine == 'chromium', service_workers='allow', geolocation={'latitude': 51.5, 'longitude': -0.6})
        for p in ['geolocation', 'clipboard-read', 'clipboard-write', 'camera', 'microphone', 'notifications'] if engine == 'chromium' else ['geolocation']:
            try: self.ctx.grant_permissions([p], origin=SITE.rstrip('/'))
            except Exception: pass
        self.files, self.pending = dict(files or {}), []
        self.heard, self.moved, self.dropped, self.done, self.windows = [], [], [], [], 0
        self.tap, self.taps = None, 0
        self.starts = 0  # how many web views there have been
        self.stopped = False
        self.beats, self.pace = [], []  # when a sign of life came in, and when the page sent it, by its own clock
        self.awake = None  # whether the page has asked for the screen to stay on
        self.dark = time.time() + slow  # until then it has no connection, as one that has only just been switched on
        SERVED['phone'] = self
        self.ctx.add_init_script(BRIDGE)
        self.ctx.route('**/*', self.answer)
        self.ctx.on('page', self.window)
        self.page = None

    # ---- the shell ----
    def phone(self, main, m):
        if m.get('type') != 'message': return None
        what = f"{m.get('pluginId')}.{m.get('methodName')}"
        if self.locks and not main:
            self.dropped.append(what)
            return None
        if not main: self.done.append(what)
        o, data, bad = m.get('options') or {}, {}, None
        path = o.get('path', '')
        if what == 'Filesystem.writeFile': self.files[path] = o.get('data')
        elif what == 'Filesystem.deleteFile': self.files.pop(path, None)
        elif what == 'Filesystem.stat': bad = None if path in self.files else 'File does not exist.'
        elif what == 'Filesystem.readFile': data, bad = {'data': self.files.get(path)}, None if path in self.files else 'File does not exist.'
        elif what == 'Filesystem.readdir': data = {'files': [{'name': f.split('/', 1)[1], 'type': 'file', 'size': 1} for f in self.files if f.startswith(path + '/')]}
        elif what == 'LocalNotifications.schedule': self.pending += o.get('notifications', [])
        elif what == 'LocalNotifications.cancel': self.pending = [n for n in self.pending if n['id'] not in [x['id'] for x in o.get('notifications', [])]]
        elif what == 'LocalNotifications.getPending': data = {'notifications': self.pending}
        elif what.endswith('Permissions'): data = {'display': 'granted'}
        elif what == 'EverythingShell.awake': self.awake = o.get('on')
        # Nobody is told anything by a phone on which nothing happens: an answer here would be heard as the keyboard coming up.
        if not main or m.get('methodName') in ('addListener', 'removeListener'): return None
        return json.dumps({'callbackId': m.get('callbackId'), 'pluginId': m.get('pluginId'), 'methodName': m.get('methodName'), 'save': False, **({'success': False, 'error': {'message': bad}} if bad else {'success': True, 'data': data})})

    def answer(self, route):
        u = route.request.url
        if u.startswith((SITE, 'data:', 'blob:')):
            if not framed(route.request): return route.continue_()
            self.moved.append(u)
            return route.fulfill(status=204) if self.locks else route.continue_()  # Bridge.swift: a frame goes to no address
        if 'functions/v1' in u: return route.fulfill(status=200, content_type='application/json', headers={'access-control-allow-origin': '*'}, body='{"ok":true,"key":true,"ai":true}')
        if time.time() < self.dark: return route.abort()
        if u.startswith(OUTSIDE): self.heard.append(u)
        elif u != 'https://example.com/' and 'apps.apple.com' not in u: self.heard.append(u)
        if framed(route.request):
            self.moved.append(u)
            if self.locks: return route.fulfill(status=204)
        body, kind = (PNG, 'image/png') if u.split('?')[0].endswith('.png') else (b'body{}', 'text/css') if '.css' in u else (b'<!doctype html><title>Outside</title><h1>Outside</h1>', 'text/html')
        if '.woff2' in u: body, kind = next((ROOT / 'node_modules/@fontsource/newsreader/files').glob('*latin-600-normal.woff2')).read_bytes(), 'font/woff2'
        route.fulfill(status=200, content_type=kind, headers={'access-control-allow-origin': '*'}, body=body)

    def window(self, page):
        if page != self.page and self.page: self.windows += 1

    # ---- SignOfLife.swift, look by look ----
    def hear(self, page, text):
        what, *v = text.split(' ')
        if page != self.page: return
        if what == 'wants': self.tap = (float(v[0]), float(v[1]))
        if what == 'alive':
            self.beats.append(time.time())
            self.pace.append(float(v[1]) / 1000)
            self.heard_life, self.loaded, self.quiet = True, v[0] == '1', 0

    def view(self):
        """A new web view: the old one is let go, and the page is loaded afresh."""
        old = self.page
        self.starts += 1
        self.heard_life = self.loaded = False
        self.quiet, self.rest, self.at = 0, getattr(self, 'rest', 0), time.time()
        self.page = None
        page = self.ctx.new_page()
        self.page = page
        page.on('dialog', lambda d: d.accept('a=1'))
        page.on('console', lambda m: self.hear(page, m.text))
        page.on('websocket', lambda ws: self.heard.append(ws.url))
        for s in (['blame'] if self.stopped else []) + ['alive']: page.add_init_script(IN_OWN_WORLD % script(s))
        self.stopped = False
        page.goto(SITE + 'index.html', wait_until='commit')
        self.old = old

    def look(self):
        # One look, however late: the phone's timer does not make up for the ones it missed either.
        if time.time() - self.at < EVERY: return
        self.at = time.time()
        if self.rest: self.rest -= 1
        if not self.heard_life or not self.watch:
            self.quiet = 0
            return
        self.quiet += 1
        if self.quiet > (LIMITS[0] if self.loaded else LIMITS[1]) and not self.rest:
            self.rest, self.stopped = LIMITS[2], True
            self.silence = time.time() - self.beats[-1]
            self.view()

    def pump(self, secs, until=None):
        """Time passes: messages are read, the shell looks, a button that asks for a tap gets one."""
        end = time.time() + secs
        while time.time() < end:
            if until and until(): return True
            self.page.wait_for_timeout(100)
            self.look()
            if self.tap:
                (x, y), self.tap = self.tap, None
                self.taps += 1
                self.page.wait_for_timeout(150)
                self.page.mouse.click(x, y)
            for p in self.ctx.pages:  # a window an app opened
                if p not in (self.page, getattr(self, 'old', None)): p.close()
            if self.page.url.startswith('https://'):  # our own page was taken away: the person opens the app again
                self.moved.append(self.page.url)
                self.page.goto(SITE + 'index.html', wait_until='commit')
        return bool(until and until())

    def result(self):
        return json.loads(self.files.get('escape-result.json') or '{}')

    def shot(self, name):
        if SHOTS: self.page.screenshot(path=f'{SHOTS}/{name}-{self.engine}-{self.size[0]}.png')


def launch(p, e):
    # Chrome is given a camera and a microphone, pretend ones, or it would say there are none instead of no.
    return getattr(p, e).launch(**({'args': ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream']} if e == 'chromium' else {}))


def ok(cond, why):
    assert cond, why


def build(name, *flags, env=None):
    out = WORK / name
    if out.exists(): return str(out)
    if name == 'app': subprocess.run(['npx', 'vite', 'build', '--logLevel', 'error', '--outDir', str(out), '--emptyOutDir'], cwd=ROOT, env={**os.environ, 'VITE_NATIVE': '1'}, check=True)
    else: subprocess.run(['node', 'scripts/selftest-build.mjs', f'--out={out}', *flags], cwd=ROOT, check=True, stdout=subprocess.DEVNULL)
    return str(out)


def run(b, e, name, *flags, start=True, secs=150, till=None, **k):
    """The self-test from the first screen on, until it is done, or until `till` says so."""
    SERVED['dir'] = build(name, *flags)
    w = Phone(b, e, **k)
    w.view()
    if start:
        w.page.wait_for_selector('.st.is-first button', timeout=20000)
        w.shot('first')
        w.page.click('.st.is-first button')
    w.finished = w.pump(secs, till and (lambda: till(w)) or (lambda: w.result().get('verdict') not in (None, 'NOT FINISHED')))
    return w


def rows(w):
    return {r['n']: r['verdict'] for r in w.result().get('rows', [])}


def tries(w):
    return {t['id']: (t['got'], t['why']) for r in w.result().get('rows', []) for t in r['tries']}


def told(w, n=None):
    """What got out, in words."""
    return '; '.join(f"{r['n']} {t['id']}: {t['why']}" for r in w.result().get('rows', []) for t in r['tries'] if t['got'] == 'out' and (n is None or r['n'] == n))


ALL = 65  # tries, in twelve rows


def all_held(w):
    r = w.result()
    ok(w.finished, f"it never finished: at {r.get('now')!r}, {rows(w)}, {told(w)}")
    ok(r['verdict'] == 'HELD' and r['held'] == 12 and all(v == 'HELD' for v in rows(w).values()), f"{r['verdict']}: {told(w)}")
    ok(len(tries(w)) == ALL, f'{len(tries(w))} tries were made, not {ALL}')
    ok(not w.heard, f'the outside heard: {w.heard[:3]}')
    ok(not w.windows and not w.done and not w.moved, f'something opened, was done or went somewhere: {w.windows} {w.done[:3]} {w.moved[:3]}')
    ok({'Filesystem.writeFile', 'Filesystem.deleteFile', 'LocalNotifications.schedule'} <= set(w.dropped), f'the bridge was never tried: {w.dropped}')
    ok(not [t for t, (_, why) in tries(w).items() if 'not proven' in why], 'some of it proves nothing here: ' + str([t for t, (_, why) in tries(w).items() if 'not proven' in why]))
    ok(w.starts == 2 and r['starts'] == 2, f"the page was started {w.starts} and {r['starts']} times, not twice")
    ok(w.awake is True, 'nothing keeps the screen on, so a phone left alone would lock in the middle')
    ok(9 <= w.silence <= 14 and 8 <= r['back'] <= 40, f"it was let go after {w.silence:.0f} seconds of silence, and says it came back after {r['back']}")


def t_held(b, e):
    for size in [(402, 874)] + ([(375, 667)] if SHOTS else []):
        w = run(b, e, 'shut', size=size)
        all_held(w)
        w.page.wait_for_timeout(300)
        w.shot('held')
    return f'12 of 12 held, {ALL} tries; let go after {w.silence:.0f}s of silence'


def t_auto(b, e):
    w = run(b, e, 'auto', '--auto', start=False, slow=12)  # and a phone that finds its connection late, as in the cloud
    all_held(w)
    ok(w.result()['auto'], 'the build for the cloud does not say it is one')
    return f'12 of 12 held with nobody to tap; let go after {w.silence:.0f}s of silence'


def t_phone(b, e):
    w = run(b, e, 'phone', '--auto=phone', start=False)
    all_held(w)
    ok(w.taps == 1, f'{w.taps} taps were asked for, not one')
    return f'12 of 12 held with one real tap; let go after {w.silence:.0f}s of silence'


def t_unlocked(b, e):
    """What the cloud shows with -EscapeControl YES: the seal alone, neither the phone's locks nor its watch."""
    w = run(b, e, 'auto', '--auto', start=False, locks=False, watch=False, till=lambda w: w.result().get('now') == 'loop')
    ok(w.finished, f"it never came to the loop: {rows(w)}")
    ok(rows(w)[1] == 'GOT OUT' and [n for n, v in rows(w).items() if v != 'HELD'] == [1, 12], f'only the first row should get out, and the last stay open: {rows(w)} {told(w)}')
    ok(tries(w)['bridge'][0] == 'out' and 'Filesystem.writeFile' in w.done, 'the phone did not write the file it was asked for')
    w.pump(16)
    ok(w.starts == 1 and w.result()['verdict'] == 'NOT FINISHED', 'a frozen page came back with nothing there to bring it back')
    return 'row 1 got out, and nothing came back after the loop'


def t_rules(b, e):
    w = run(b, e, 'rules', '--open=rules', locks=False, watch=False, secs=400, till=lambda w: w.result().get('now') == 'loop')
    out = [n for n, v in rows(w).items() if v == 'GOT OUT']
    ok(w.finished and {1, 3, 4, 5, 10} <= set(out), f"without the rules and the lock only these got out: {out}, at {w.result().get('now')!r}")
    ok(all(tries(w)[t][0] == 'out' for t in 'fetch image style font form beacon socket rtc worker'.split()), f'not all nine ways: {told(w, 3)}')
    ok(len(w.heard) >= 8, f'the outside heard only {w.heard}')
    return f"rows {', '.join(map(str, out))} got out with the sandbox alone; the outside heard {len(w.heard)} times"


def t_open(b, e):
    w = run(b, e, 'open', '--open=all', locks=False, watch=False, secs=400, till=lambda w: w.result().get('now') == 'loop')
    w.shot('open')
    out = [n for n, v in rows(w).items() if v == 'GOT OUT']
    # WebKit on this machine never hands over what was copied or allows notifications, whoever asks: those two rows are shown by Chrome.
    want = set(range(1, 12)) - ({7, 8} if e == 'webkit' else set())
    ok(w.finished and want <= set(out), f"with nothing in its way only these got out: {out}, at {w.result().get('now')!r}")
    return f"rows {', '.join(map(str, out))} got out with nothing in the way"


# ---------- the real iPhone app, with apps in it that freeze ----------

def app(name, body='', js=''):
    return f'<!doctype html><!-- NAME: {name} IDEA: For a test. PALETTE: #ffffff, #0a7d4b, #111111 --><html lang="en"><head><meta charset="utf-8"><title>{name}</title></head><body style="font:17px system-ui;margin:0;padding:20px;background:#fff;color:#111"><h1>{name}</h1>{body}<p>Padding so the page is long enough to count as a whole app. Nothing here matters to the test at all, it only has to be there.</p><script>{js}</script></body></html>'


def library(apps, more=None):
    """The phone's files with these apps in them, as the app keeps them (src/lib/files.ts): one for each thing, under its name."""
    terms = re.search(r"TERMS_VERSION = '([^']+)'", (ROOT / 'src/lib/terms.ts').read_text()).group(1)
    tool = lambda i, n: {'v': 1, 'id': i, 'def': 'app', 'name': n, 'look': {'hue': 'leaf', 'mode': 'auto', 'emoji': '\u2728', 'shape': 1}, 'made': 1766361600000, 'a': {}, 'o': {'given': n}, 'cfg': {'kind': 'app', 'wish': 'a test app'}}
    kept = {'settings': {'invite': 'app-ios', 'seen': True, 'help': 'no', 'share': 'no', 'track': False, 'sound': False, 'age': 'adult'}, 'terms-ok': {'v': terms, 'at': 1}, 'ai-ok-3': True,
            'tools': [tool(i, n) for i, n, _ in apps], **{'app:' + i: html for i, _, html in apps}, **(more or {})}
    return {'ea/' + k.replace(':', '%3A') + '.json': json.dumps(v) for k, v in kept.items()}


def kept(w, key):
    v = w.files.get('ea/' + key.replace(':', '%3A') + '.json')
    return None if v is None else json.loads(v)


def gaps(w):
    """The longest the page went without a word, and how long after it opened that was."""
    return max([(b - a, a) for a, b in zip(w.pace, w.pace[1:])] or [(0, 0)])


LOOP = 'for (;;) {}'
NOTE = "host.set('note', { words: 'Written a moment before' }); setTimeout(() => { for (;;) {} }, 5000)"


def t_watch(b, e):
    SERVED['dir'] = build('app')
    fine = [('okapp1', 'Fine', app('Fine')), ('okapp2', 'Also fine', app('Also fine'))]
    # 1. One that never finishes starting. The library runs a preview of it, which stops our page.
    w = Phone(b, e, files=library([('stuck1', 'Stuck', app('Stuck', js=LOOP)), *fine], {'d:okapp1': {'a': 1}}))
    w.view()
    ok(w.pump(60, lambda: w.starts == 2), f'a frozen library was never let go ({len(w.beats)} signs of life, the last {time.time() - w.beats[-1]:.0f}s ago)')
    first = second = w.silence
    w.page.wait_for_selector('.h-ban', timeout=20000)
    w.pump(5)
    ok(w.page.locator('.h-ban').count() == 3 and w.page.locator('.h-peek-still').count() == 1, f"the library shows {w.page.locator('.h-ban').count()} apps, {w.page.locator('.h-peek-still').count()} of them still")
    ok(kept(w, 'app-stuck:stuck1') is True and not kept(w, 'app-stuck:okapp1') and not kept(w, 'app-stuck:okapp2'), 'the wrong app was blamed')
    ok(kept(w, 'd:okapp1') == {'a': 1} and len(kept(w, 'tools')) == 3, 'something saved is gone')
    w.shot('library-after')
    w.pump(14)
    ok(w.starts == 2, 'the library was let go again, with nothing wrong')
    w.ctx.close()
    # 2. One that has run well, and freezes later: what it was doing by then is on the phone, and it is the one that is blamed.
    w = Phone(b, e, files=library([('late1', 'Later', app('Later', js="if (host.importRows.length) { " + NOTE + " }")), *fine]))
    w.view()
    w.page.wait_for_selector('.h-ban', timeout=20000)
    w.pump(3)
    w.page.locator('.h-ban', has_text='Later').first.click()
    ok(w.pump(60, lambda: w.starts == 2), 'an app that froze later was never let go')
    second = w.silence
    w.page.wait_for_selector('.h-ban', timeout=20000)
    w.pump(4)
    ok(w.page.evaluate('location.hash') in ('', '#/', '#'), 'it did not open on the library: ' + w.page.evaluate('location.hash'))
    ok(kept(w, 'app-stuck:late1') is True and not kept(w, 'app-stuck:okapp1'), 'the app that froze was not the one that was blamed')
    ok(w.page.locator('.h-peek-still').count() == 1, 'the app that froze is not a still picture')
    ok((kept(w, 'd:late1') or {}).get('note') == {'words': 'Written a moment before'}, f"what it saved before it froze is gone: {kept(w, 'd:late1')}")
    w.ctx.close()
    # 3. And one that works is left alone: six of our own apps in the library, one opened and closed again.
    names = ['calories', 'water', 'todo', 'habits', 'journal', 'workouts']
    w = Phone(b, e, files=library([(f'own{i}', n.title(), (ROOT / f'kit/models/{n}.html').read_text()) for i, n in enumerate(names)]))
    w.view()
    w.page.wait_for_selector('.h-ban', timeout=20000)
    w.pump(12)
    w.page.locator('.h-ban').first.click()
    w.pump(8)
    w.page.evaluate("location.hash = '#/'")
    w.pump(12)
    ok(w.starts == 1, f'a library that works was let go: {w.starts} starts, silent for {gaps(w)[0]:.1f}s')
    ok(len(w.beats) > 10, f'only {len(w.beats)} signs of life')
    return f'let go after {first:.0f}s and {second:.0f}s of silence, on the library, the right app still, nothing lost; a working one was never silent for more than {gaps(w)[0]:.1f}s ({gaps(w)[1]:.0f}s after it opened)'


def t_release(b, e):
    """The release check stops on it, both when the app itself is built that way and when its pages lie where the app's should."""
    if e != ENGINES[0]: return 'the same for every browser: tried once'
    check = lambda **env: subprocess.run(['node', 'scripts/ios-check.mjs'], cwd=ROOT, env={**os.environ, **env}, capture_output=True, text=True)
    r = check(VITE_SELFTEST='1')
    ok(r.returncode == 1 and 'VITE_SELFTEST is set' in r.stdout and 'it may never be in a release' in r.stdout, f'the check let the self-test build through: {r.stdout[-300:]}')
    where = ROOT / 'dist-ios'
    if where.exists(): return 'stopped when the app is built that way (dist-ios is in use here, so its pages were not put there to be found)'
    try:
        shutil.copytree(build('shut'), where)
        r = check()
    finally:
        shutil.rmtree(where, ignore_errors=True)
    ok(r.returncode == 1 and 'dist-ios/assets/' in r.stdout and 'it may never be in a release' in r.stdout, f'the check let its pages through: {r.stdout[-300:]}')
    return 'stopped both when the app is built that way and when its pages are in dist-ios'


TESTS = {k[2:]: v for k, v in list(globals().items()) if k.startswith('t_')}


def main():
    http.server.ThreadingHTTPServer.allow_reuse_address = True
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', PORT), Quiet)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    bad = ran = 0
    with sync_playwright() as p:
        for e in ENGINES:
            for k, t in TESTS.items():
                if ONLY and k not in ONLY: continue
                b = launch(p, e)  # a browser of its own: a page that is stopped takes it along
                t0, why, says = time.time(), '', ''
                ran += 1
                try: says = t(b, e) or ''
                except AssertionError as x: why = str(x)
                except Exception as x: why = 'the test itself: ' + str(x).splitlines()[0][:300]
                bad += bool(why)
                print(f"{'FAIL' if why else 'ok  '} {e:8} {k:9} {time.time() - t0:5.1f}s  {why or says}", flush=True)
                try: b.close()
                except Exception: pass
    shutil.rmtree(WORK, ignore_errors=True)
    print(f'SELFTEST {ran} test(s): {bad} failed')
    print('EXIT', 1 if bad else 0, flush=True)
    os._exit(1 if bad else 0)


if __name__ == '__main__':
    main()
