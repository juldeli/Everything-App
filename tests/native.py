"""The iPhone app must feel like an iPhone app (22 December 2026, the Apple approval order). Its pages are built as they are for
the phone and opened in Chrome and in WebKit, the iPhone's own engine, with the phone itself stood in for: every plug-in call is
written down, and the keyboard, the clock and a stop in the network are sent as the phone would send them.

  VITE_NATIVE=1 npx vite build --outDir /tmp/native-dist      the iPhone app's pages
  npx vite build --outDir /tmp/web-dist                       the web link's, for what must NOT have changed there (WEB=...)
  python3 tests/native.py [--engine=webkit] [--size=402x874] [--only=font,swipe]      (DIST=..., PORT=... to change them)

What it cannot show, because nothing here is an iPhone: what a phone does with what it is told (the buzz itself, the colour of
the clock, the grey bar, the screen staying on), and how much room it says it keeps at its edges.

Nothing leaves this machine: every request that is not for the test's own server is answered here or refused."""
import allapps  # the whole list of our own apps, pressed open
import asking
import datetime, functools, http.server, json, os, pathlib, re, subprocess, sys, threading, time, traceback
from playwright.sync_api import sync_playwright
import looks

ROOT = pathlib.Path(__file__).resolve().parent.parent
DIST = pathlib.Path(os.environ.get('DIST', '/tmp/native-dist'))
WEB = pathlib.Path(os.environ.get('WEB', '/tmp/web-dist'))
PORT = int(os.environ.get('PORT', '8841'))
said = lambda flag, usual: next((a.split('=', 1)[1].split(',') for a in sys.argv if a.startswith(f'--{flag}=')), usual)
ENGINES = said('engine', ['chromium', 'webkit'])
SIZES = [tuple(map(int, s.split('x'))) for s in said('size', ['375x667', '402x874'])]
ONLY = said('only', None)
SHOTS = os.environ.get('SHOTS')
SITE = f'http://127.0.0.1:{PORT}/index.html'


class Quiet(http.server.SimpleHTTPRequestHandler):
    """As the iPhone app's own file server: no header saying anyone may have a file, which is what a sealed frame's font needs."""
    def log_message(self, *a): pass

    def translate_path(self, path):
        # the web link's build, for what must not have changed there, beside the phone's
        if path.startswith('/web/'):
            return super().translate_path(path[4:]).replace(str(DIST), str(WEB), 1)
        return super().translate_path(path)


# The phone, stood in for: the same way in that Capacitor's own script gives a page, with every call written down. What is kept
# in files lasts through a reload, as it does on a phone.
PHONE = r"""(() => {
  if (window !== top) return;
  const calls = window.__calls = [], subs = {}, F = '__files';
  const all = () => JSON.parse(localStorage.getItem(F) || '{}'), put = (o) => localStorage.setItem(F, JSON.stringify(o));
  window.__errs = [];
  addEventListener('error', (e) => __errs.push(String(e.message)));
  addEventListener('unhandledrejection', (e) => __errs.push('promise: ' + String((e.reason && e.reason.message) || e.reason)));
  let reading = 0; window.__together = 0;
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const does = {
    'Filesystem.readdir': () => ({ files: Object.keys(all()).map((n) => ({ name: n, type: 'file', size: 1 })) }),
    'Filesystem.readFile': async (o) => { window.__together = Math.max(window.__together, ++reading); await wait(4); reading--; const n = o.path.split('/').pop(), a = all(); if (!(n in a)) throw new Error('no file'); return { data: a[n] }; },
    'Filesystem.writeFile': (o) => { const a = all(); a[o.path.split('/').pop()] = o.data; put(a); return { uri: o.path }; },
    'Filesystem.deleteFile': (o) => { const a = all(); delete a[o.path.split('/').pop()]; put(a); return {}; },
    'LocalNotifications.checkPermissions': () => ({ display: window.__may === false ? 'denied' : localStorage.getItem('__unasked') ? 'prompt' : 'granted' }), // (__unasked: a phone that has never been asked)
    'LocalNotifications.requestPermissions': () => (localStorage.removeItem('__unasked'), { display: window.__may === false ? 'denied' : 'granted' }),
    'LocalNotifications.getPending': () => ({ notifications: Object.values(JSON.parse(localStorage.getItem('__left') || '{}')) }), // what the phone holds
    'LocalNotifications.schedule': (o) => { const a = JSON.parse(localStorage.getItem('__left') || '{}'); for (const n of o.notifications) a[n.id] = n; localStorage.setItem('__left', JSON.stringify(a)); return {}; },
    // What has rung and still stands on the phone's list: a test puts it in __rung.
    'LocalNotifications.getDeliveredNotifications': () => ({ notifications: JSON.parse(localStorage.getItem('__rung') || '[]') }),
    'LocalNotifications.removeDeliveredNotificationsById': (o) => (localStorage.setItem('__rung', JSON.stringify(JSON.parse(localStorage.getItem('__rung') || '[]').filter((n) => !o.ids.includes(n.id)))), {}),
    'LocalNotifications.removeAllDeliveredNotifications': () => (localStorage.setItem('__rung', '[]'), {}),
    'LocalNotifications.cancel': (o) => { const a = JSON.parse(localStorage.getItem('__left') || '{}'); for (const n of o.notifications) delete a[n.id]; localStorage.setItem('__left', JSON.stringify(a)); return {}; },
    'EverythingAllows.camera': () => ({ off: window.__may === false }),
    'EverythingAllows.screen': () => ({ ios: '27.1', hz: 120, low: window.__low === true }),
  };
  const P = (name, methods) => ({ name, methods: [...methods.split(' ').map((m) => ({ name: m, rtype: 'promise' })), { name: 'addListener', rtype: 'callback' }, { name: 'removeListener', rtype: 'promise' }, { name: 'removeAllListeners', rtype: 'promise' }] });
  const run = async (plugin, method, o) => { calls.push([plugin + '.' + method, o || {}, Math.round(performance.now())]); const f = does[plugin + '.' + method]; return f ? f(o || {}) : {}; };
  window.Capacitor = {
    PluginHeaders: [P('App', 'getInfo toggleEdgeGestureHandler'), P('Filesystem', 'readdir readFile writeFile deleteFile'), P('Haptics', 'impact notification vibrate selectionStart selectionChanged selectionEnd'), P('Keyboard', 'setAccessoryBarVisible hide setResizeMode setScroll'),
      P('LocalNotifications', 'checkPermissions requestPermissions schedule cancel getPending getDeliveredNotifications removeDeliveredNotificationsById removeAllDeliveredNotifications'), P('SystemBars', 'setStyle show hide'), P('EverythingShell', 'awake stars placeStart placeStop'), P('EverythingAllows', 'camera cover screen opened'), P('EverythingBell', 'ring hush')],
    nativePromise: run,
    nativeCallback: async (plugin, method, o, cb) => {
      calls.push([plugin + '.' + method, { ...(o || {}) }, Math.round(performance.now())]);
      if (method === 'addListener') (subs[plugin + '.' + o.eventName] = subs[plugin + '.' + o.eventName] || []).push(cb);
      return 'cb' + calls.length;
    },
  };
  Object.defineProperty(window, 'webkit', { configurable: true, value: { messageHandlers: { bridge: { postMessage() {} } } } });
  window.__fire = (what, d) => (subs[what] || []).forEach((f) => f(d));
  window.__online = true;
  Object.defineProperty(Navigator.prototype, 'onLine', { configurable: true, get: () => window.__online });
  window.__hidden = false;
  Object.defineProperty(Document.prototype, 'hidden', { configurable: true, get: () => window.__hidden });
  Object.defineProperty(Document.prototype, 'visibilityState', { configurable: true, get: () => (window.__hidden ? 'hidden' : 'visible') });
  addEventListener('pagehide', () => (window.__hidden = true), true); // a page being left is hidden, as on a phone: the guard (lib/guard.ts) goes by it
  window.__put = (away) => { window.__hidden = away; document.dispatchEvent(new Event('visibilitychange')); };
  // Our server takes its time, as it does: long enough for the screen to show that it is being waited for.
  const real = window.fetch; window.fetch = async (u, o) => { if (/\/v1\/make/.test(String(u))) await wait(700); return real(u, o); };
  window.__tones = 0;
  const O = window.AudioContext && AudioContext.prototype.createOscillator; if (O) AudioContext.prototype.createOscillator = function () { window.__tones++; return O.call(this); };
})()"""

STORE = """async (jobs) => {
  const db = await new Promise((res, rej) => { const q = indexedDB.open('keyval-store'); q.onupgradeneeded = () => q.result.createObjectStore('keyval'); q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error); });
  const out = {};
  for (const [k, v] of jobs) {
    if (v === undefined || v === null) out[k] = await new Promise((res, rej) => { const q = db.transaction('keyval').objectStore('keyval').get(k); q.onsuccess = () => res(q.result === undefined ? null : q.result); q.onerror = () => rej(q.error); });
    else await new Promise((res, rej) => { const t = db.transaction('keyval', 'readwrite'); t.objectStore('keyval').put(v, k); t.oncomplete = () => res(); t.onerror = () => rej(t.error); });
  }
  return out;
}"""

# Their yes to the AI and to the terms, under every name it has been kept, so that no question stands in front of what is looked at.
TERMS = ROOT / 'src/lib/terms.ts'
YES = [['ai-ok-2', True], ['ai-ok-3', True]] + ([['terms-ok', {'v': re.search(r"TERMS_VERSION = '([^']+)'", TERMS.read_text()).group(1), 'at': 1}]] if TERMS.exists() else [])

# A finger, where nothing can put a real one on the glass: Chrome takes real touches, WebKit is handed the same events.
FINGER = """([kind, x, y, sel]) => { const t = window.__on || document.elementFromPoint(x, y) || document.body;
  const p = [{ identifier: 1, target: t, clientX: x, clientY: y, pageX: x, pageY: y, screenX: x, screenY: y }], e = new Event(kind, { bubbles: true, cancelable: true });
  Object.defineProperty(e, 'touches', { value: kind === 'touchend' ? [] : p }); Object.defineProperty(e, 'changedTouches', { value: p }); Object.defineProperty(e, 'targetTouches', { value: kind === 'touchend' ? [] : p });
  window.__on = kind === 'touchend' ? null : t; t.dispatchEvent(e); }"""


def app(body, script='', name='Test App', head='', style='padding:20px;background:#fff;color:#111'):
    return f'<!doctype html><!-- NAME: {name} IDEA: For a test. PALETTE: #ffffff, #0a7d4b, #111111 --><html lang="en"><head><meta charset="utf-8"><title>{name}</title>{head}</head><body style="font:17px var(--font, system-ui);margin:0;{style}">{body}<p>Padding so the page is long enough to count as a whole app. Nothing here matters to the test at all, it only has to be there.</p><script>{script}</script></body></html>'


def tool(id, name, mode='auto'):
    return {'v': 1, 'id': id, 'def': 'app', 'name': name, 'look': {'hue': 'leaf', 'mode': mode, 'emoji': '✨', 'shape': 1}, 'made': int(time.time() * 1000), 'a': {}, 'o': {}, 'cfg': {'kind': 'app', 'wish': 'a test app'}}


def model(name):
    return (ROOT / 'kit' / 'models' / (name + '.html')).read_text()


class Phone:
    """One phone with the app on it. `server` answers for ours: (which, body) -> a dict, text, or None for no answer at all."""
    def __init__(self, browser, engine, size, server=None, dark=False, site=SITE, phone=True):
        self.engine, self.size, self.site = engine, size, site
        self.ctx = browser.new_context(viewport={'width': size[0], 'height': size[1]}, has_touch=True, color_scheme='dark' if dark else 'light', service_workers='block', **({'is_mobile': True, 'device_scale_factor': 2} if engine == 'chromium' else {}))
        if phone:
            self.ctx.add_init_script(PHONE)
        allapps.whole(self.ctx)
        self.sent, self.strangers, self.held = [], [], []
        self.server = server
        self.ctx.route('**/*', self.answer)
        self.page = self.ctx.new_page()
        self.cdp = self.ctx.new_cdp_session(self.page) if engine == 'chromium' else None

    def answer(self, route):
        u = route.request.url
        if u.startswith(self.site.rsplit('/', 1)[0] + '/') or u.startswith(('data:', 'blob:')):
            return route.continue_()
        if '/functions/v1/' not in u:
            self.strangers.append(u)
            return route.abort()
        which = u.rsplit('/', 1)[1].split('?')[0]
        try:
            b = json.loads(route.request.post_data or '{}')
        except Exception:
            b = {}
        self.sent.append((which, b))
        r = self.server(which, b) if self.server else ({'ok': True, 'key': True, 'ai': True} if which == 'ai' else {'ok': True})
        if r is None:
            return route.abort()
        if r is ...:
            return self.held.append(route)  # never answered: the screen that waits for it stays
        try:
            route.fulfill(status=200, content_type='text/plain' if isinstance(r, str) else 'application/json', headers={'access-control-allow-origin': '*', 'access-control-allow-headers': '*'}, body=r if isinstance(r, str) else json.dumps(r))
        except Exception:
            pass  # the page had gone, or had given up on it

    def plant(self, items=(), more=(), settings=None, hash=''):
        """A library of these apps, put straight into the phone's storage (and its files, which the iPhone app reads first), as if
        they had been made here. Done from a page that does not run the app, so nothing is saved over it."""
        self.page.goto(self.site.replace('index.html', 'privacy.html'))
        ok(self.page.evaluate("!!(window.Capacitor && window.Capacitor.PluginHeaders)"), 'the phone is not stood in for: the script that does it did not run')
        jobs = [['settings', {'invite': 'app-ios', 'seen': True, 'help': 'no', 'share': 'no', 'track': False, 'sound': False, 'age': 'adult', **(settings or {})}], *YES, ['ai-last', {'code': 'app-ios', 'ok': True}]]
        if items:
            jobs.append(['tools', [t if isinstance(t, dict) else tool(t[0], t[1]) for t in items]])
        jobs += [['app:' + t[0], t[2]] for t in items if not isinstance(t, dict)] + list(more)
        self.page.evaluate(STORE, jobs)
        self.page.evaluate("(jobs) => localStorage.setItem('__files', JSON.stringify(Object.fromEntries(jobs.map(([k, v]) => [encodeURIComponent(k) + '.json', JSON.stringify(v)]))))", jobs)
        self.page.goto(self.site + '#/' + hash)
        self.page.wait_for_selector('.scr', timeout=15000)
        self.wait(500)
        return self

    def read(self, key):
        return self.page.evaluate(STORE, [[key, None]])[key]

    def calls(self, what=''):
        return [c for c in self.page.evaluate('window.__calls || []') if c[0].startswith(what)]

    def style(self):
        """What the clock was last told: DARK is white, for over something dark."""
        got = self.calls('SystemBars.setStyle')
        return got[-1][1].get('style') if got else None

    def wait(self, ms=400):
        self.page.wait_for_timeout(ms)

    def go(self, hash):
        self.page.evaluate("(h) => { location.hash = '#/' + h }", hash)
        self.wait(600)

    def hash(self):
        return self.page.evaluate("location.hash.replace(/^#\\/?/, '')")

    def enter(self, id):
        self.go('t/' + id)
        self.page.wait_for_selector('.ap-frame', timeout=15000)
        self.wait(900)
        return self.inner()

    def inner(self):
        for _ in range(40):
            for f in list(self.page.frames):
                try:
                    if f.parent_frame == self.page.main_frame and 'ap-frame' in (f.frame_element().get_attribute('class') or ''):
                        return f
                except Exception:
                    continue
            self.wait(100)
        raise AssertionError('no app is open')

    def keyboard(self, h):
        self.page.evaluate("(h) => h ? __fire('Keyboard.keyboardWillShow', { keyboardHeight: h }) : __fire('Keyboard.keyboardWillHide')", h)
        try:  # the page moves with it: a quarter of a second on a phone, longer on a busy machine
            self.page.wait_for_function("(h) => Math.abs((document.querySelector('.h-ri > .scr-foot') || document.getElementById('app')).getBoundingClientRect().bottom - (innerHeight - h)) < 1", arg=h, timeout=5000)
        except Exception:
            pass  # said by the test that looks
        self.wait(450)

    def drag(self, x0, y0, x1, y1, ms=220, frame=None):
        """A finger across the glass, in the page's own points."""
        n = 8
        at = [(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n) for i in range(n + 1)]
        if self.cdp:
            self.cdp.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [{'x': x0, 'y': y0}]})
            for x, y in at[1:]:
                time.sleep(ms / n / 1000)
                self.cdp.send('Input.dispatchTouchEvent', {'type': 'touchMove', 'touchPoints': [{'x': x, 'y': y}]})
            self.cdp.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []})
        else:
            on, dx, dy = self.page, 0, 0
            if frame:
                b = frame.frame_element().bounding_box()
                on, dx, dy = frame, b['x'], b['y']
            on.evaluate(FINGER, ['touchstart', x0 - dx, y0 - dy, ''])
            for x, y in at[1:]:
                time.sleep(ms / n / 1000)
                on.evaluate(FINGER, ['touchmove', x - dx, y - dy, ''])
            try:
                on.evaluate(FINGER, ['touchend', x1 - dx, y1 - dy, ''])
            except Exception as e:
                if 'detached' not in str(e) and 'destroyed' not in str(e) and 'closed' not in str(e):
                    raise  # the app was closed by it, which is the point
        self.wait(650)

    def swipe(self, frame=None, y=None, far=None):
        """In from the left edge, as a thumb does it."""
        W, H = self.size
        self.drag(6, y or H * 0.55, far or W * 0.6, (y or H * 0.55) + 6, frame=frame)

    def shot(self, name):
        if SHOTS:
            self.page.screenshot(path=f'{SHOTS}/{name}-{self.engine}-{self.size[0]}.png')


def ok(cond, why):
    assert cond, why


# ---------- the tests: one for each thing on the list ----------

def till(w, there, most=60):
    """The page is let go of and goes there on a spring of half a second, and a busy machine takes longer to say that it is over."""
    w.wait(400)  # timing: why: it has only just been let go of
    for _ in range(most):
        if there(): return
        w.wait(100)  # timing: why: asked again until it is there, six seconds at most


def t_pull(b, e, s):
    """7b: the page comes along under the finger and can be put back (30 December 2026: nothing moved until the finger had lifted): You goes off to the right with the
    library under it, and the library comes in from the right over the first screen (1 January 2027). The address changes there and then, never as a step of the
    phone's own history, which an iPhone took a moment later: You came back whole and slid away a second time (his recording, 7:09)."""
    w = Phone(b, e, s).plant([('water1', 'Water', model('water'))])
    W, H = s
    see = """() => { const p = document.querySelector('#app > .scr'), l = document.querySelector('#app > .lb-stage'), x = (n) => n && getComputedStyle(n).visibility !== 'hidden' ? Math.round(n.getBoundingClientRect().left) : null; return [x(p), x(l)]; }"""
    def finger(kind, x, y=H * 0.5):
        if w.cdp: return w.cdp.send('Input.dispatchTouchEvent', {'type': kind, 'touchPoints': [] if kind == 'touchEnd' else [{'x': x, 'y': y}]})
        w.page.evaluate(FINGER, [kind.lower(), x, y, ''])
    x0 = lambda where, x: W - x if where == 'start' else x
    def pull(to, where):
        finger('touchStart', x0(where, 6))
        at = []
        for i in range(1, 9):
            finger('touchMove', x0(where, 6 + (to - 6) * i / 8))
            time.sleep(0.02)  # timing: the move this test watches is over by then
            at.append((6 + (to - 6) * i / 8, *w.page.evaluate(see)))
        time.sleep(0.15)  # timing: the finger has stopped, so it is no flick
        return at
    for where in ('you', 'start'):
        w.go(where)
        if where == 'start':
            w.page.fill('.h-ask textarea', 'a plant diary')
            w.wait(900)  # timing: no keyboard comes here, and the page keeps its room for 0.7 seconds; while one is up no swipe back is taken, on a phone either
        w.page.evaluate("() => { window.__took = 0; if (!window.__hears) addEventListener('hashchange', (e) => { if (e.isTrusted) window.__took++; }), (window.__hears = 1); }")
        at = pull(W * 0.35, where)
        if where == 'start': at = [(x, None if l is None else W - l, None if p is None else p) for x, p, l in at]  # the library is what the finger has, mirrored
        far = [round(x - p) for x, p, _ in at[2:] if p is not None]
        ok(len(far) == 6 and max(far) - min(far) <= 3 and 0 <= min(far) and max(far) < 50, f'{where}: the page does not stay under the finger: finger, page, library {at}')
        ok(all(l is not None and -0.28 * W - 1 <= l < 0 for _, _, l in at[2:]), f'{where}: the other one does not move behind: {at}')
        ok(w.hash() == where, f'{where}: the address changed under the finger')
        finger('touchEnd', 0)
        till(w, lambda: w.page.evaluate(see) == [0, None])
        ok(w.hash() == where and w.page.evaluate(see) == [0, None], f'{where}: let go of before half way it should go back, not to {w.hash()!r}, {w.page.evaluate(see)}')
        if where == 'start': ok(w.page.input_value('.h-ask textarea') == 'a plant diary', 'what was typed is gone after half a swipe')
        # Past half way: the library, in its place, and nothing of the swipe left behind.
        pull(W * 0.75, where)
        finger('touchEnd', 0)
        till(w, lambda: w.hash() == '' and w.page.evaluate(see) == [None, 0])
        left = w.page.evaluate("() => [document.getElementById('app').hasAttribute('data-edge'), document.querySelector('.lb-stage').style.transform, document.querySelectorAll('#app > .scr').length]")
        ok(w.hash() == '' and w.page.evaluate(see) == [None, 0] and left == [False, '', 0], f'{where}: pulled past half way: {w.hash()!r}, {w.page.evaluate(see)}, {left}')
        ok(not w.page.evaluate('window.__took'), f'{where}: the way back is a step of the history, which an iPhone takes a moment later')
        # A short quick one goes back as well, and the next finger is heard at once.
        w.go(where)
        finger('touchStart', x0(where, 6))
        for x in (20, 60, 110, 160): finger('touchMove', x0(where, x))
        finger('touchEnd', 0)
        finger('touchStart', W / 2)
        w.wait(100)
        ok(w.hash() == '' and w.page.evaluate(see) == [None, 0], f'{where}: a flick, and a finger down again: {w.hash()!r}, {w.page.evaluate(see)}')
        finger('touchMove', W / 2 + 60)
        finger('touchEnd', 0)
        w.wait(400)
    return w


def t_ourbuzz(b, e, s):
    """14: a buzz goes out of one of our own apps."""
    w = Phone(b, e, s).plant([('water1', 'Water', re.sub(r'\nMODEL:[^\n]*-->', '\n-->', model('water')).strip())])
    f = w.enter('water1')
    # A buzz: firm from 12 up, light under it, the longest of a pattern, and none for the 1 some pages wake the phone with.
    n = len(w.calls('Haptics'))
    for p, want in (('8', 'LIGHT'), ('12', 'MEDIUM'), ('[20, 40, 20]', 'MEDIUM'), ('[0, 30, 6]', 'LIGHT'), ('1', None), ('0', None), ('[]', None)):
        ok(f.evaluate(f'navigator.vibrate({p})') is True, 'navigator.vibrate should say yes')
        w.wait(90)
        got = [c[1].get('style') for c in w.calls('Haptics')[n:]]
        ok(got == ([want] if want else []), f'vibrate({p}) reached the phone as {got}, not {want}')
        n += len(got)
    # The kit's three (UI.feel, 1 January 2027): a tick is what the phone plays as a wheel turns, a tap is light, a goal is the heaviest there is.
    for how, want in (('tick', ['selectionStart', 'selectionChanged', 'selectionEnd']), ('tap', ['LIGHT']), ('goal', ['HEAVY'])):
        f.evaluate(f"UI.feel('{how}')")
        w.wait(260)
        got = [c[1].get('style') or c[0].split('.')[-1] for c in w.calls('Haptics')[n:]]
        ok(got == want, f'UI.feel({how!r}) reached the phone as {got}')
        n += len(got)
    f.evaluate('for (let i = 0; i < 30; i++) navigator.vibrate(10)')
    w.wait(200)
    ok(len(w.calls('Haptics')) - n == 1, f"thirty buzzes at once should be one, not {len(w.calls('Haptics')) - n}")
    return w


def t_messages(b, e, s):
    """12, 14, 15, 6: a buzz goes out of an app; the keyboard, a tap on the clock and larger text go in."""
    w = Phone(b, e, s).plant([('aiapp1', 'Words', app('<div id="list" style="height:300px;overflow-y:auto">' + '<p>line</p>' * 60 + '</div><input id="box">', "window.__sized = 0; addEventListener('resize', () => __sized++)", 'Words', style='padding:0 20px'))])
    f = w.enter('aiapp1')
    # The phone's buzz is ours to give to our own apps only (4.7.2; 23 December 2026): one an AI wrote is told yes, and nothing happens.
    n = len(w.calls('Haptics'))
    for p in ('8', '12'): ok(f.evaluate(f'navigator.vibrate({p})') is True, 'navigator.vibrate should say yes')
    w.wait(150)
    ok(len(w.calls('Haptics')) == n, 'an app that an AI wrote reached the phone\'s buzz')
    # The keyboard: the page knows, and the foot of the screen is no longer the phone's.
    ok(not f.evaluate("document.documentElement.classList.contains('kb')"), 'the keyboard is not up yet')
    w.keyboard(300)
    ok(f.evaluate("document.documentElement.classList.contains('kb') && document.documentElement.style.getPropertyValue('--foot') === '0px'"), 'the app was not told the keyboard is up')
    w.keyboard(0)
    ok(not f.evaluate("document.documentElement.classList.contains('kb')"), 'the app was not told the keyboard has gone')
    # The clock.
    f.evaluate("document.getElementById('list').style.height = innerHeight + 'px'; document.getElementById('list').scrollTop = 900")
    w.page.evaluate("window.dispatchEvent(new Event('statusTap'))")
    w.wait(900)
    ok(f.evaluate("document.getElementById('list').scrollTop") == 0, 'a tap on the clock did not take the list in the app to its top')
    # Larger text, and the page told to measure itself again.
    was = f.evaluate('__sized')
    w.page.evaluate("document.querySelector('.ap-frame').contentWindow.postMessage({ __host: 1, op: 'size', v: 115 }, '*')")
    w.wait(200)
    ok(f.evaluate("document.body.style.getPropertyValue('-webkit-text-size-adjust') + ' ' + document.body.style.getPropertyPriority('-webkit-text-size-adjust')") in ('115% important', ' '), 'the app did not take the larger text')
    ok(f.evaluate('__sized') > was, 'the app was not told to measure itself again')
    # Only our page is listened to, never the app itself or a page inside it.
    f.evaluate("window.postMessage({ __host: 1, op: 'kb', v: true }, '*')")
    w.wait(150)
    ok(not f.evaluate("document.documentElement.classList.contains('kb')"), 'an app took its own word for the keyboard')
    return w


def t_font(b, e, s):
    """17: a picked font shows inside a sealed app, though the server gives no leave for it."""
    page = app('<h1 id="h" style="font-family:var(--display)">Hamburgefonstiv 0123</h1>', '', 'Fonts')
    w = Phone(b, e, s).plant([('fonted', 'Fonts', page)], [['app-font:fonted', 'departure']])
    f = w.enter('fonted')
    w.wait(400)
    got = f.evaluate("document.fonts.ready.then(() => [...document.fonts].map((x) => x.family.replace(/['\"]/g, '') + ' ' + x.status))")
    ok('ea-departure loaded' in got, f'the picked font did not load in the app: {got}')
    wide = f.evaluate("""() => { const h = document.getElementById('h'), m = (ff) => { const s = document.createElement('span'); s.style.cssText = 'position:absolute;white-space:nowrap;font-size:40px;font-family:' + ff; s.textContent = h.textContent; document.body.append(s); const w = s.offsetWidth; s.remove(); return w; }; return [m("'ea-departure',monospace"), m('monospace'), m('var(--display)')]; }""")
    ok(wide[0] != wide[1] and wide[2] == wide[0], f'the words are not drawn in it: {wide}')
    ok(w.page.evaluate("document.querySelector('.ap-frame').srcdoc.includes('font-src data:;')"), 'the app may load a font from somewhere')
    ok(f.evaluate("window.host.get('x').then(() => performance.timeOrigin)") == f.evaluate('performance.timeOrigin'), 'the app started again')
    return w


def t_across(b, e, s):
    """An app opened straight from another, as a tap on an alert does, is there each time: now and then it stayed empty (29 December 2026)."""
    w = Phone(b, e, s)
    w.plant([('one', 'One', app('<p>one</p>')), ('kitapp', 'Water', model('water')), ('two', 'Two', app('<p>two</p>'))])
    for i in range(24):
        w.go('t/' + ('one', 'kitapp', 'two')[i % 3])
        w.page.wait_for_selector('.ap-frame', timeout=8000)
        w.wait((0, 300, 900)[i // 8])
    return w


def t_insets(b, e, s):
    """1: the room at the phone's edges is counted once. No page here has any, so the frame's own page is read for it, and in
    Chrome the phone's room is put on."""
    w = Phone(b, e, s)
    if w.cdp:
        w.cdp.send('Emulation.setSafeAreaInsetsOverride', {'insets': {'top': 59, 'topMax': 59, 'bottom': 34, 'bottomMax': 34, 'left': 0, 'leftMax': 0, 'right': 0, 'rightMax': 0}})
    old = app('<div id="t" style="padding-top:max(10px, env(safe-area-inset-top, var(--x)));padding-bottom:calc(8px + env( safe-area-inset-bottom , max(4px, 1vh)))">A</div>', "document.body.dataset.js = 'env(safe-area-inset-left)'", 'Old')
    w.plant([('oldapp', 'Old', old), ('kitapp', 'Water', model('water'))])
    peek = w.page.locator('.h-peek-frame').first.get_attribute('srcdoc')
    ok('safe-area-inset' not in peek, "a picture in the library still leaves room for the phone's edges")
    f = w.enter('oldapp')
    doc = w.page.locator('.ap-frame').get_attribute('srcdoc')
    ok('safe-area-inset' not in doc, 'an app still asks the phone for the room at its edges')
    want = 34 if w.cdp else 0
    ok(f.evaluate("getComputedStyle(document.getElementById('t')).paddingTop") == '10px', 'the room at the top is counted in the app as well')
    ok(f.evaluate("getComputedStyle(document.getElementById('t')).paddingBottom") == f'{8 + want}px', "the foot of the screen is not kept clear: " + f.evaluate("getComputedStyle(document.getElementById('t')).paddingBottom"))
    w.keyboard(300)
    ok(f.evaluate("getComputedStyle(document.getElementById('t')).paddingBottom") == '8px', 'the foot is still kept clear with the keyboard over it')
    w.keyboard(0)
    ok(f.evaluate("getComputedStyle(document.getElementById('t')).paddingBottom") == f'{8 + want}px', 'the foot did not come back')
    # The page never starts again by itself, and a number that changes is told to it.
    born = f.evaluate('performance.timeOrigin')
    if w.cdp:
        w.cdp.send('Emulation.setSafeAreaInsetsOverride', {'insets': {'top': 24, 'topMax': 24, 'bottom': 20, 'bottomMax': 20, 'left': 0, 'leftMax': 0, 'right': 0, 'rightMax': 0}})
        w.page.evaluate("window.dispatchEvent(new Event('resize'))")
        w.wait(300)
        ok(f.evaluate("getComputedStyle(document.getElementById('t')).paddingBottom") == '28px', 'the app was not told of the new room at the foot')
    ok(w.inner().evaluate('performance.timeOrigin') == born, 'the app started again')
    w.go('')
    w.wait(900)
    if w.cdp:
        w.cdp.send('Emulation.setSafeAreaInsetsOverride', {'insets': {'top': 59, 'topMax': 59, 'bottom': 34, 'bottomMax': 34, 'left': 0, 'leftMax': 0, 'right': 0, 'rightMax': 0}})
        w.page.reload()
        w.page.locator('.h-peek-frame').first.wait_for()
        w.wait(900)
    # The picture on the card grows into the app: the bar at its foot has to stand where the app's own does (2 January 2027: it hopped up by 34 points).
    low = "getComputedStyle(document.documentElement).getPropertyValue('--safe-bottom').trim()"
    pic = [x for x in (h.content_frame() for h in w.page.query_selector_all('.h-peek-frame')) if x and x.evaluate("!!document.querySelector('.ui-tabbar')")]
    there = pic[0].evaluate(low) if pic else 'no picture'
    f = w.enter('kitapp')
    ok(f.evaluate("getComputedStyle(document.documentElement).getPropertyValue('--safe-top').trim()") == '0px', 'an app on the kit leaves room at its top')
    ok((there == f'{want}px') and w.page.evaluate("getComputedStyle(document.querySelector('.ap-frame')).display") != 'none' and f.evaluate("parseFloat(getComputedStyle(document.querySelector('.ui-tabbar')).paddingBottom)") == 4 + want, f"the picture of an app keeps {there} at its foot and the app {f.evaluate("getComputedStyle(document.querySelector('.ui-tabbar')).paddingBottom")}")
    return w


PLAYERS = [('intervals', "document.getElementById('run').hidden = false"), ('meditate', "document.getElementById('play').hidden = false"), ('revision', "document.getElementById('tm').hidden = false")]


def t_swipe(b, e, s):
    """7: a swipe from the edge goes back, in the shell and in apps, and never throws a build away."""
    never = lambda which, body: {'ok': True, 'key': True, 'ai': True} if which == 'ai' else {'ok': True}
    ai = app('<div id="one"><h1>First</h1><input id="r" type="range" style="position:absolute;left:0;top:300px;width:300px;margin:0"><canvas id="c" style="position:absolute;left:0;top:380px;width:300px;height:60px;touch-action:none;background:#eee"></canvas></div><div id="two" hidden style="position:fixed;inset:0;background:#fff"><button onclick="two.hidden=true" style="height:44px">‹ Back</button></div><div id="pop" role="dialog" hidden style="position:fixed;left:10px;right:10px;bottom:0;height:300px;background:#ddd">Sheet</div>', '', 'Paper')
    w = Phone(b, e, s, never).plant([('paper1', 'Paper', ai), ('water1', 'Water', model('water'))] + [(k + '1', k.title(), model(k)) for k, _ in PLAYERS])
    # The shell: from You back to the library, where there is nowhere further to go.
    for where in ('you',):
        w.go(where)
        w.swipe()
        till(w, lambda: w.hash() == '')
        ok(w.hash() == '', f'a swipe on {where} should go back to the library, not to "{w.hash()}"')
    w.swipe()
    ok(w.hash() == '' and w.page.locator('.h-ban').count() > 0, 'a swipe in the library should do nothing')
    w.go('you')
    w.drag(200, 400, 380, 404)
    ok(w.hash() == 'you', 'a swipe that starts in the middle is not a swipe back')
    w.drag(6, 200, 40, 460)
    ok(w.hash() == 'you', 'a scroll that starts at the edge is not a swipe back')
    w.page.evaluate("document.getElementById('app').insertAdjacentHTML('beforeend', '<div class=\"k-sheet-wrap\" id=\"tst\"></div>')")
    w.swipe()
    ok(w.hash() == 'you', 'a swipe with a sheet open should do nothing')
    w.page.evaluate("document.getElementById('tst').remove()")
    # An older page the AI wrote: its own Back first, an open sheet stays, a slider and a drawing keep their drags, then home.
    f = w.enter('paper1')
    f.evaluate('two.hidden = false')
    w.swipe(f)
    ok(f.evaluate('two.hidden') and w.hash() == 't/paper1', "a swipe should press the app's own Back")
    f.evaluate('pop.hidden = false')
    w.swipe(f)
    ok(w.hash() == 't/paper1', 'a swipe under an open sheet should do nothing')
    f.evaluate('pop.hidden = true')
    top = w.page.locator('.ap-frame').bounding_box()['y']
    w.swipe(f, y=top + 308)
    ok(w.hash() == 't/paper1', 'a slider dragged from the edge should not leave the app')
    w.swipe(f, y=top + 410)
    ok(w.hash() == 't/paper1', 'a drawing that takes every drag should not leave the app')
    w.swipe(f, y=top + 200)
    ok(w.hash() == '', "a swipe at the app's first screen should go home")
    # One on the kit: its own swipe while a second screen is open, once and not twice; then home.
    f = w.enter('water1')
    f.evaluate("""() => { const s = [...document.querySelectorAll('section.ui-screen')], id = s.find((x) => x.hidden && x.id); window.UI.push(id.id); }""")
    w.wait(700)
    ok(f.evaluate("document.querySelectorAll('.is-under').length") == 1, 'no second screen opened to go back from')
    w.swipe(f, far=s[0] * 0.8)
    ok(w.hash() == 't/water1' and f.evaluate("document.querySelectorAll('.is-under').length") == 0, 'the swipe on a second screen should go back one, and stay in the app')
    w.swipe(f)
    ok(w.hash() == '', 'the next one should go home')
    # A timer running, or a session playing, over the whole app stays.
    for k, show in PLAYERS:
        f = w.enter(k + '1')
        f.evaluate("document.querySelectorAll('.ui-sheet.is-open').forEach((x) => UI.close(x.id))")
        w.wait(500)
        f.evaluate(show)
        w.wait(200)
        w.swipe(f)
        ok(w.hash() == f't/{k}1', f'a swipe closed the {k} app while it was running')
        w.go('')
    return w


# What the app writer sends back for each step: a look or four, two questions, a page, its code.
LOOKS = '\n'.join(json.dumps(x) for x in [{'t': 'app', 'name': 'Tally', 'kind': 'a counter', 'like': '', 'alt': ['Taps', 'Counted', 'Clicks'], 'copy': '', 'adult': False, 'model': ''}] + [
    {'t': 'look', 'name': f'Look {i}', 'line': 'Plain', 'bg': bg, 'card': '#ffffff', 'ink': ink, 'acc': '#d1372c', 'acc2': '#2255cc', 'font': 'grotesk', 'corner': 'soft'} for i, (bg, ink) in enumerate([('#10131c', '#ffffff'), ('#ffffff', '#111111'), ('#ffe08a', '#2a1c00'), ('#0c4a3e', '#ffffff')])]) + '\n'
QS = lambda *ids: '\n'.join(json.dumps({'t': 'q', 'id': i, 'when': 'design', 'ask': f'Question {i}', 'pick': 'one', 'opts': [{'i': 'star', 'l': 'One', 'eg': ''}, {'i': 'star', 'l': 'Two', 'eg': ''}], 'hint': '', 'none': 'Not sure'}) for i in ids) + '\n' + json.dumps({'t': 'must', 'items': ['A big button']}) + '\n'
DRAWN = '<!doctype html>\n<!--\nNAME: Tally\nIDEA: Counts taps.\nPALETTE: #10131c, #d1372c, #ffffff\n-->\n<html><head><meta charset="utf-8"><title>Tally</title><style>body{font:18px system-ui;margin:0;padding:24px;background:#10131c;color:#fff}</style></head>\n<body><h1>Tally</h1><p>Your press-ups, counted one tap at a time, with the total for today on top of the page.</p></body></html>'
CODE = '<body><h1>Tally</h1><button id="b">Add one</button><p id="n">0</p><p>Your press-ups, counted one tap at a time, with the total for today on top.</p>' + '<p>Some more of the app, so that it is long enough to be a whole one.</p>' * 14 + '<script>let n = 0; document.getElementById("b").onclick = () => { document.getElementById("n").textContent = String(++n); };</script></body></html>'


class Writer:
    """Our server, step by step. `cut`: how many times each step loses the line before it answers; `down`: no line at all; `hang`:
    the steps it never answers."""
    def __init__(self, cut=None, down=False, ping=True):
        self.cut, self.down, self.ping, self.asked, self.hang = dict(cut or {}), down, ping, [], ()
        self.why = ''  # its reason, beside a no
        self.more, self.v = {}, None  # what else a ping hears, and the version it said
        self.qs = ['a', 'b']

    def __call__(self, which, b):
        if which == 'ai':
            self.asked.append('ping')
            self.v = b.get('v') or self.v
            return None if self.down or self.ping is None else {'ok': True, 'key': True, 'ai': self.ping, **({'why': self.why} if self.why else {}), **self.more}
        if not which.startswith('make'):
            return {'ok': True}
        kind = b.get('kind')
        self.asked.append(kind)
        if kind in self.hang:
            return ...
        if self.down or self.cut.get(kind, 0) > 0:
            self.cut[kind] = self.cut.get(kind, 0) - 1
            return None
        return {'ask': LOOKS + QS(*self.qs), 'design': DRAWN, 'code': CODE, 'check': '{"safe":true,"passed":true}', 'edit': '<!--none-->'}.get(kind, '{}')

    def count(self, kind):
        return self.asked.count(kind)


def start(w, words='a counter for my press-ups'):
    w.page.fill('.h-start .h-box', words)
    w.wait(200)
    w.page.click('.h-send')
    w.wait(900)


def upto(w, sel, ms=9000):
    w.page.wait_for_selector(sel, timeout=ms)


def t_net(b, e, s):
    """3: one missed answer is not a no."""
    # The web link, where there is nothing to fall back on but the old builder: "Make me a..." stays, and a no is a no.
    web = SITE.replace('index.html', 'web/index.html')
    serv = Writer(down=True)
    w = Phone(b, e, s, serv, site=web, phone=False)
    w.page.goto(web + '?i=t-link')
    upto(w, '.scr')
    w.wait(1500)
    ok(w.page.locator('.h-start .h-box').count() == 1, 'with no network at the first open, "Make me a..." went from the web link: ' + w.page.inner_text('.scr')[:60])
    w.page.fill('.h-start .h-box', 'a counter')
    serv.down = False
    n = serv.count('ping')
    w.page.evaluate("window.dispatchEvent(new Event('online'))")
    w.wait(600)
    ok(serv.count('ping') == n + 1, 'the server was not asked again when the signal came back')
    ok(w.page.input_value('.h-start .h-box') == 'a counter', 'what they were typing went')
    n = serv.count('ping')
    w.page.evaluate("window.dispatchEvent(new Event('online'))")
    w.wait(400)
    ok(serv.count('ping') == n, 'once it has answered, it is left alone')
    w.ctx.close()
    serv = Writer(ping=False)
    w = Phone(b, e, s, serv, site=web, phone=False)
    w.page.goto(web + '?i=t-link')
    w.wait(1500)
    ok(w.page.locator('.h-start .h-box').count() == 0, 'a real no should still be a no')
    w.ctx.close()
    # The iPhone app's very first open with no answer: the same first screen, with a line that says why (lib/making.ts), and what is
    # typed stays. Nothing at the foot of the ready-made apps comes and goes while there is still no answer: it did.
    serv = Writer(down=True)
    w = Phone(b, e, s, serv).plant(more=[['ai-last', {'code': 'another', 'ok': True}]])
    upto(w, '.mg-line')
    w.page.fill('.h-start .h-box', 'a counter')
    n = serv.count('ping')
    w.page.evaluate("window.dispatchEvent(new Event('online'))")
    w.wait(900)
    ok(serv.count('ping') == n + 1, f"it should have asked once when the signal came back, not {serv.count('ping') - n} times")
    ok(w.page.locator('.mg-line').count() == 1 and w.page.input_value('.h-start .h-box') == 'a counter', 'with still no answer the line or what they were typing went')
    w.go('ready')
    w.page.evaluate("""() => { const f = () => (document.querySelector('.rd .scr-foot')?.innerText || 'nothing').trim(); window.__feet = [f()];
      new MutationObserver(() => { const now = f(); if (now !== __feet[__feet.length - 1]) __feet.push(now); }).observe(document.body, { childList: true, subtree: true, characterData: true }); }""")
    w.page.evaluate("window.dispatchEvent(new Event('online'))")
    w.wait(900)
    feet = w.page.evaluate('window.__feet')
    ok(len(feet) == 1, f'with no answer from the server the foot of the ready-made apps came and went: {feet}')
    serv.down = False
    w.page.evaluate("window.dispatchEvent(new Event('online'))")
    w.wait(900)
    w.go('start')
    ok(w.page.locator('.h-start .h-box').count() == 1 and not w.page.locator('.mg-line').count(), 'the line is still there once the server has answered')
    w.ctx.close()
    # The iPhone app, which had a yes yesterday: everything stays, and it asks again when the phone is back and looked at.
    serv = Writer(down=True)
    w = Phone(b, e, s, serv).plant([('aiapp1', 'Words', app('<h1>Words</h1>', '', 'Words'))])
    w.wait(900)
    ok(w.page.locator('.h-foot .h-bar, .h-foot [aria-label^="Make me a"]').count() > 0, 'with no answer the library lost its box: ' + w.page.inner_text('.h-foot'))
    w.go('t/aiapp1')
    ok(w.page.locator('.hb-change').count() == 1, 'with no answer the app lost Customise')
    n = serv.count('ping')
    w.page.evaluate("window.__online = false; __put(true)")
    w.page.evaluate("__put(false)")
    w.wait(300)
    ok(serv.count('ping') == n, 'it asked again with no signal')
    # An answer that says it could not look it up is not a no either. The next one is, and is taken.
    serv.down, serv.ping, serv.why = False, False, 'server'
    w.page.evaluate("window.__online = true; window.dispatchEvent(new Event('online'))")
    w.wait(700)
    ok(serv.count('ping') == n + 1, 'it did not ask again when the signal came back')
    ok(w.page.locator('.hb-change').count() == 1, 'the server could not look it up, and the app lost Customise')
    serv.why = ''
    w.page.evaluate("window.dispatchEvent(new Event('online'))")
    w.wait(700)
    ok(serv.count('ping') == n + 2 and w.page.locator('.hb-change').count() == 0, 'it did not take the no it was given')
    return w


def t_grown(b, e, s):
    """"star chart for my boyfriend" (1 January 2027): ours opens with no AI, and from the first preview to its first screen nothing speaks of children."""
    w = Phone(b, e, s).plant()
    p = w.page
    w.go('')
    box = p.locator('textarea:visible').first
    box.click()
    box.fill('star chart for my boyfriend')
    p.locator('.h-send').click()
    seen = []
    for _ in range(12):
        w.wait(1500)
        said = ' '.join(p.inner_text('body').split()) + ' ' + ' '.join(' '.join((f.evaluate("() => document.body ? document.body.innerText : ''") or '').split()) for f in p.frames if f != p.main_frame)
        seen.append(said)
        if p.locator('.ap-frame').count():
            break
        go = p.locator('button:visible').filter(has_text=re.compile(r'^(Use this|Keep it|No thanks|Next)'))
        if go.count():
            go.last.click()
    bad = re.search(r'\b(Maya|Leo|Homework|Allowance|Pocket money|Kids|Add a child|school)\b', ' '.join(seen))
    ok(not bad, f'it says "{bad and bad[0]}" to somebody making it for a partner')
    ok('Add a person' in seen[-1], f'it does not open in the words for grown-ups: {seen[-1][:200]}')
    ok('Alex' in seen[0], 'the preview does not show two grown-ups')
    w.ctx.close()


def t_versions(b, e, s):
    """"Undo the last change" in an app's menu went back unseen, often days after the change. Now the two lie over each other first, and only the button changes anything."""
    now = model('water')
    was = re.sub(r'</head>', '<style>html, body { filter: grayscale(1) }</style></head>', now, count=1)
    w = Phone(b, e, s).plant([('water1', 'Water', now)], more=[('app-prev:water1', was), ('app-past:water1', {'asks': ['make it blue'], 'was': {'asks': [], 'data': {}}})])
    p = w.page
    half = lambda: p.evaluate("() => { const l = document.querySelector('.vs-line').getBoundingClientRect(), t = document.querySelector('.vs-two').getBoundingClientRect(); return (l.left + 1 - t.left) / t.width; }")
    def ask():
        if not p.locator('.mn-sheet').count(): p.click('.hb-gear')
        w.wait(600)
        p.locator('button:visible[aria-label="Undo the last change"], button:visible:has-text("Undo the last change")').first.click()
        p.wait_for_selector('.vs-line')
        p.wait_for_function("() => { const l = document.querySelector('.vs-line').getBoundingClientRect(), t = document.querySelector('.vs-two').getBoundingClientRect(); return Math.abs((l.left + 1 - t.left) / t.width - .5) < .01; }", timeout=20000)
    w.go('t/water1')
    p.locator('.ap-frame').wait_for()
    w.wait(1200)
    ask()
    w.wait(900)
    w.shot('versions')
    ok(w.read('app:water1') == now, 'looking at the one before has changed the app')
    ok('make it blue' in p.inner_text('.k-sheet'), 'it does not say what they had asked for')
    box = p.locator('.vs-two').bounding_box()
    p.mouse.move(box['x'] + box['width'] / 2, box['y'] + 200)
    p.mouse.down()
    p.mouse.move(box['x'] + box['width'] * .8, box['y'] + 230, steps=6)
    for _ in range(20):  # the line is drawn with the next picture, and the cloud's WebKit takes its time over one
        if abs(half() - .8) < .03: break
        w.wait(100)
    ok(abs(half() - .8) < .03, f'the line is not under the finger: {half():.2f}')
    p.mouse.up()
    ok(p.locator('.vs').count() == 1, 'pulling the line put the sheet away')
    p.click('.vs-tabs button:has-text("Now")')
    w.wait(900)
    ok(half() < .02 and p.locator('.vs-tabs .is-on').inner_text() == 'Now', 'Now does not show the whole of it as it is')
    p.click('.vs button:has-text("Keep it as it is")')
    w.wait(700)
    ok(w.read('app:water1') == now and not p.locator('.vs').count(), 'Keep it changed something')
    ask()
    p.click('.vs button:has-text("Go back to before")')
    w.wait(1500)
    ok(w.read('app:water1') == was and w.read('app-prev:water1') == now, 'Go back did not put the one before back')
    ask()
    w.shot('versions-again')
    p.click('.vs button:has-text("Bring the change back")')
    w.wait(1500)
    ok(w.read('app:water1') == now, 'the change can not be brought back')


def t_tray(b, e, s):
    """A removed app was gone for good, with a year of somebody's numbers in it (1 January 2027). It waits 30 days, and Undo or Put back bring it back whole."""
    w = Phone(b, e, s).plant([('water1', 'Water', model('water')), ('todo1', 'To Do', model('todo')), ('wt1', 'Weight', model('weight'))], more=[('d:wt1', {'note': 'a year'}), ('reminders', {'wt1': {'h': 8, 'm': 0}})])
    p = w.page
    ids = lambda: [t['id'] for t in w.read('tools') or []]
    gone = lambda: [g['tool']['id'] for g in w.read('tools-gone') or []]
    def take(id):
        w.go('t/' + id)
        p.locator('.ap-frame').wait_for()
        w.wait(1200)
        if not p.locator('.mn-sheet').count(): p.click('.hb-gear')
        w.wait(600)
        p.locator('button:visible', has_text='Remove this app').last.click()
        w.wait(600)
        p.click('.k-sheet button:has-text("Remove it")')
        w.wait(1200)
    w.go('')
    w.wait(900)
    ok(not p.locator('.tr').count(), 'a tray with nothing in it')
    was = ids()
    take('wt1')
    ok(ids() == ['water1', 'todo1'] and gone() == ['wt1'], f'after Remove: {ids()}, in the tray {gone()}')
    ok(w.read('reminders') == {}, 'removed, it still reminds')
    w.shot('tray-note')
    p.click('.k-toast-do')
    w.wait(900)
    ok(ids() == was and not gone() and (w.read('d:wt1') or {}).get('note') == 'a year' and w.read('app:wt1'), f'Undo did not bring it back whole: {ids()}')
    ok('wt1' in (w.read('reminders') or {}), 'its reminder did not come back')
    take('water1')
    take('wt1')
    w.shot('tray')
    ok(p.locator('.tr').count() == 1 and '2 apps' in p.inner_text('.tr'), 'the tray does not say what is in it')
    p.click('.tr')
    w.wait(700)
    w.shot('tray-open')
    ok(not p.locator('.k-toast').count(), 'the note about the app lies over its row')
    ok('30 days left' in p.inner_text('.k-sheet'), 'it does not say how long they wait')
    p.click('[aria-label="Put back Water"]')
    w.wait(600)
    ok(ids() == ['water1', 'todo1'] and gone() == ['wt1'], f'Put back: {ids()}, {gone()}')
    box = p.locator('.tr-body .k-holds').bounding_box()
    p.mouse.move(box['x'] + 100, box['y'] + 20)
    p.mouse.down()
    w.wait(1100)
    p.mouse.up()
    w.wait(900)
    left = [k for k in p.evaluate("Object.keys(JSON.parse(localStorage.getItem('__files') || '{}'))") if 'wt1' in k]
    ok(not gone() and not left, f'deleted for good, and still on the phone: {left}')
    # 31 days later the next start takes what is left
    w.ctx.close()
    old = {'tool': tool('old1', 'Old'), 'at': int(time.time() * 1000) - 31 * 86400000, 'place': 0}
    w = Phone(b, e, s).plant([('todo1', 'To Do', model('todo'))], more=[('tools-gone', [old, {**old, 'tool': tool('new1', 'New'), 'at': old['at'] + 3 * 86400000}]), ('app:old1', '<h1>Old</h1>'), ('app:new1', '<h1>New</h1>')])
    ok([g['tool']['id'] for g in w.read('tools-gone')] == ['new1'] and not w.read('app:old1') and w.read('app:new1'), 'what has waited 31 days is still there, or what has not is gone')
    w.ctx.close()


def t_old(b, e, s):
    """A version our server calls too old (1 January 2027): one line says to update, with the way there."""
    serv = Writer(ping=False)
    serv.why, serv.more = 'old', {'app': '6700000000'}
    w = Phone(b, e, s, serv).plant()
    upto(w, '.mg-line')
    said = ' '.join(w.page.inner_text('.mg-line').split())
    ok(said.startswith('Please update Everything to make new apps. The ones you have still work. Update'), f'it says: {said}')
    ok(w.page.get_attribute('.mg-line a', 'href') == 'https://apps.apple.com/app/id6700000000', 'Update does not open our page in the App Store')
    ok(re.fullmatch(r'\d+\.\d+\.\d+', serv.v or ''), f'the phone does not say its version: {serv.v}')
    w.ctx.close()
    # Anything but a plain number makes no link.
    serv = Writer(ping=False)
    serv.why, serv.more = 'old', {'app': 'https://example.com'}
    w = Phone(b, e, s, serv).plant()
    upto(w, '.mg-line')
    ok(w.page.locator('.mg-line a').count() == 0, 'an address from outside became a link')
    w.ctx.close()


def t_build(b, e, s):
    """3 and 2: a build that is cut off goes on by itself, three tries at most, with every answer kept. The screen stays on while
    something is being written, and not while it waits."""
    serv = Writer(cut={'ask': 1, 'design': 2, 'code': 1})
    w = Phone(b, e, s, serv).plant([('aiapp1', 'Words', app('<h1>Words</h1>', '', 'Words'))], hash='start')
    held = lambda: [c[1].get('on') for c in w.calls('EverythingShell.awake')]
    start(w)
    upto(w, '.q-look')
    ok(serv.count('ask') == 2, f"the first step should have gone twice, not {serv.count('ask')} times")
    ok(held()[:1] == [True], f'the screen was not kept on: {held()}')
    # The signal goes for good as the look is drawn: it says so, waits, and lets the phone sleep.
    w.page.evaluate('window.__online = false')
    asking.take(w.page, '.q-look')
    try: w.page.wait_for_function("() => /Waiting for your connection/.test(document.querySelector('.q-where')?.innerText || '')", timeout=2500)  # the look is seen in the app for 700 ms first
    except Exception: pass
    w.wait(900)
    ok('Waiting for your connection' in w.page.inner_text('.q-where'), 'nothing says that it is waiting: ' + w.page.inner_text('.q-where'))
    ok(held()[-1] is False, f'the screen is still held on with nothing being written: {held()}')
    n = serv.count('design')
    w.page.locator('.q-opt').first.click()
    w.wait(2300)
    ok(serv.count('design') == n, 'it went on trying with no signal')
    # Back, but the phone is in a pocket: still nothing. Looked at again: it goes on, and the answer given meanwhile is kept.
    w.page.evaluate('__put(true); window.__online = true')
    w.wait(2300)
    ok(serv.count('design') == n, 'it went on trying with nobody looking')
    ons = held().count(True)
    w.page.evaluate('__put(false)')
    w.wait(3500)
    ok(serv.count('design') == 3, f"the look should have been asked for three times by now, not {serv.count('design')}")
    ok('Question b' in w.page.inner_text('.q-step'), 'the answer given meanwhile was lost: ' + w.page.inner_text('.q-step')[:80])
    ok(held().count(True) > ons and held()[-1] is False, f'the screen should be held on again while it is drawn, and let go while it waits for them: {held()}')
    w.page.locator('.q-opt').first.click()
    w.page.wait_for_selector('.q-font'); asking.take(w.page, '.q-font')
    w.page.wait_for_selector('.q-name'); w.page.locator('.q-foot button').last.click()
    w.page.wait_for_selector('.ap-frame', timeout=30000)
    ok(serv.count('code') == 2, f"the writing should have gone twice, not {serv.count('code')} times")
    w.wait(500)
    ok(held()[-1] is False and w.read('build-now') is None, f"the screen is still held on, or the build still kept, once the app is there: {held()} {w.read('build-now')}")
    w.ctx.close()
    # Three tries, then the words there have always been, and a tap tries again. Other questions than before are all asked.
    serv = Writer(cut={'ask': 3})
    w = Phone(b, e, s, serv).plant([('aiapp1', 'Words', app('<h1>Words</h1>', '', 'Words'))], hash='start')
    start(w)
    upto(w, '.k-empty')
    ok(serv.count('ask') == 3 and 'It could not reach the AI' in w.page.inner_text('.k-empty'), f"after three tries: {serv.count('ask')}, {w.page.inner_text('.k-empty')}")
    w.wait(2500)
    ok(serv.count('ask') == 3, 'it went on trying after three')
    w.page.click('button:has-text("Try again")')
    upto(w, '.q-look')
    return w


def t_wish(b, e, s):
    """10: the phone ends our page while an app is being made. It opens again on the same app, at the same step, and nothing that was
    here is asked for again (tests/survive.py has the rest: every step of it, with a server that goes on by itself)."""
    serv = Writer()
    w = Phone(b, e, s, serv).plant([('aiapp1', 'Words', app('<h1>Words</h1>', '', 'Words'))], hash='start')
    start(w, 'a counter for my press-ups')
    upto(w, '.q-look')
    w.wait(700)
    n = len(serv.asked)
    w.page.reload()
    upto(w, '.q-look')
    # Said only while something is really being made (22 December 2026): here it waits for their answers.
    ok('is still being made' not in w.page.inner_text('body'), 'it says that it is still being made, and nothing is')
    w.wait(700)
    ok([x for x in serv.asked[n:] if x != 'ping'] == [], f'something that was here was asked for again: {serv.asked[n:]}')
    # Stopped by hand: the words are in the box, and the next start is a clean one.
    asking.stop(w.page)
    upto(w, '.h-start .h-box')
    ok(w.page.input_value('.h-start .h-box') == 'a counter for my press-ups', 'the wish did not come back: "' + w.page.input_value('.h-start .h-box') + '"')
    w.wait(700)
    ok(w.read('build-now') is None and w.page.evaluate("!('build-now.json' in JSON.parse(localStorage.getItem('__files')))"), 'a build stopped by hand is still remembered')
    # What an app saved a moment ago is written as it is put away, not a while later.
    f = w.enter('aiapp1')
    f.evaluate("window.host.set('note', 'kept')")
    w.page.evaluate('__put(true)')
    w.wait(60)
    got = w.page.evaluate("JSON.parse(localStorage.getItem('__files'))['d%3Aaiapp1.json'] || ''")
    ok('kept' in got, f'what an app had just saved was not written as the phone was put away: {got[:80]}')
    return w


def t_counter(b, e, s):
    """13: VoiceOver is told the stage as it changes, and nobody is told of lines."""
    serv = Writer()
    w = Phone(b, e, s, serv).plant([('aiapp1', 'Words', app('<h1>Words</h1>', '', 'Words'))], hash='start')
    live = "[...document.querySelectorAll('[role=status],[aria-live]')].map((x) => x.innerText.trim()).filter(Boolean).join(' | ')"
    start(w)
    upto(w, '.q-look')
    ok('line' not in w.page.evaluate(live) and w.page.evaluate(live), 'the journey reads out its count: ' + w.page.evaluate(live))
    # A change being written, held part way so that there is a count to read.
    w.page.evaluate("""() => { const F = window.fetch; window.fetch = async (u, o) => { if (!String(u).includes('/v1/make')) return F(u, o);
      if (JSON.parse(o.body).kind !== 'change') return new Response('<!--rewrite-->');
      return new Response(new ReadableStream({ start(c) { c.enqueue(new TextEncoder().encode('<!doctype html>\\n<!--\\nNAME: Words\\n-->\\n<html><head>\\n<style>\\nbody{}\\n')); } })); }; }""")
    w.go('t/aiapp1')
    w.wait(900)
    looks.customise(w.page)
    looks.say(w.page, 'make it green')
    upto(w, '.cu.is-making')
    w.page.wait_for_function("() => { const s = document.querySelector('.mk-status'); return s && s.textContent.trim(); }")  # unseen: the count that is not to be read out
    said = looks.heading(w.page)
    ok(said.strip() and 'line' not in said, 'the wait for a change says nothing, or speaks of lines (row 9.4): ' + said)
    said = w.page.evaluate(live)
    ok(said and 'line' not in said and 'takes a minute' not in said, 'the count is read out: ' + said)
    ok([c[1].get('on') for c in w.calls('EverythingShell.awake')][-1:] == [True], 'the screen is not kept on while a change is written')
    w.page.click('.cu-head [aria-label="Stop"]')
    looks.made(w.page)
    ok([c[1].get('on') for c in w.calls('EverythingShell.awake')][-1:] == [False], 'the screen is still kept on after Stop')
    return w


DARKAPP = app('<h1>Night</h1>', '', 'Night', style='padding:20px;background:#10131c;color:#fff').replace('#ffffff, #0a7d4b, #111111', '#10131c, #7aa2ff, #ffffff')


def answer(w, sel, last=False):
    """One answer given, and the next question there (the new questions show what it did for 700 ms first, src/pieces/AskPics.tsx)."""
    upto(w, sel)
    ask = "() => document.querySelector('.q-ask')?.innerText || ''"
    was = w.page.evaluate(ask)
    at = w.page.locator(sel)
    (at.last if last else at.first).click()
    w.page.wait_for_function("(was) => document.querySelector('.jn-waiting, .ap-frame') || (document.querySelector('.q-ask')?.innerText || was) !== was", arg=was, timeout=6000)


def t_clock(b, e, s):
    """4: the clock and battery can be read over every screen: white over something dark, black over something light."""
    for dark, home in ((False, 'LIGHT'), (True, 'DARK')):
        serv = Writer()
        w = Phone(b, e, s, serv, dark=dark).plant([('light1', 'Words', app('<h1>Words</h1>', '', 'Words')), ('night1', 'Night', DARKAPP)])
        on = 'on a phone in dark mode' if dark else 'on a phone in light mode'
        ok(w.style() == home, f'{on} the library asks for {w.style()}')
        for id, want in (('light1', 'LIGHT'), ('night1', 'DARK')):
            w.go('t/' + id)
            w.wait(700)
            ok(w.style() == want, f'{on} {id} asks for {w.style()}, not {want}')
            w.go('')
            ok(w.style() == home, f'{on} the clock did not go back after {id}: {w.style()}')
        # The wait, in the colours of the look they picked (a dark one first in the list).
        w.go('start')
        start(w)
        upto(w, '.q-look')
        serv.hang = ('code',)
        asking.take(w.page, '.q-look')
        for _ in range(2): answer(w, '.q-opt')
        for _ in range(2): answer(w, '.q-foot button:not(.k-icon)', last=True)
        upto(w, '.jn-waiting', 4000)
        w.wait(200)
        ok(w.style() == 'DARK', f'{on} the wait over a dark look asks for {w.style()}')
        w.ctx.close()
        # While an app grows out of its card and goes back into it, the library is what stands under the clock (31 December 2026: black on black for a second).
        w = Phone(b, e, s, Writer(), dark=dark)
        w.ctx.add_init_script("Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false })")
        w.plant([('light1', 'Words', app('<h1>Words</h1>', '', 'Words')), ('night1', 'Night', DARKAPP)])
        w.wait(2500)
        id, want = ('light1', 'LIGHT') if dark else ('night1', 'DARK')
        w.page.evaluate("(id) => document.querySelector(`.h-ban[data-tid=${id}]`).click()", id)
        w.page.wait_for_selector('.ap-frame', timeout=15000)
        w.wait(1500)
        ok(w.style() == want, f'{on} {id} grew out of its card, and the clock is {w.style()}, not {want}')
        got = w.page.evaluate("""async () => { const n = __calls.length; document.querySelector('.hb-home').click(); const t = performance.now(); while (performance.now() - t < 1500) { await new Promise(requestAnimationFrame);
          if (__calls.slice(n).some((c) => c[0] === 'SystemBars.setStyle')) return { ms: performance.now() - t, there: !!document.querySelector('.ap-frame') && !location.hash.startsWith('#/t/') }; } return null; }""")
        ok(got and got['there'], f'{on} the clock turned only once {id} was gone: {got}')
        w.wait(1200)
        ok(w.style() == home, f'{on} after {id} the clock is {w.style()}')
        if not dark:
            w.ctx.close()
    return w


def t_launch(b, e, s):
    """5 and 11: the phone's own paper, dark from the first screen drawn, no old logo, files read together, and no zoom."""
    seen = "(() => { if (window !== top) return; new MutationObserver((l, o) => { if (document.querySelector('.scr')) { o.disconnect(); const a = document.getElementById('app'); window.__first = [document.documentElement.dataset.dark || 'light', getComputedStyle(a).backgroundColor]; } }).observe(document, { childList: true, subtree: true }); })()"
    w = Phone(b, e, s, dark=True)
    w.ctx.add_init_script(seen)
    w.plant([(f'app{i}x', f'App {i}', app(f'<h1>App {i}</h1>', '', f'App {i}')) for i in range(6)])
    first = w.page.evaluate('window.__first')
    ok(first and first[0] == '1' and first[1] == 'rgb(0, 0, 0)', f'the first screen drawn in dark mode was {first}')
    ok(w.page.evaluate('window.__together') >= 6, f"files were read {w.page.evaluate('window.__together')} at a time")
    v = w.page.evaluate("document.querySelector('meta[name=viewport]').content")
    ok('maximum-scale=1' in v and 'user-scalable=no' in v and 'viewport-fit=cover' in v, 'the page can be left zoomed in: ' + v)
    board = (ROOT / 'ios/App/App/Base.lproj/LaunchScreen.storyboard').read_text()
    # The one picture there is our mark of today, the same that Opening.swift stands over the page with (29 December 2026): anything else would change under his eyes.
    ok(re.findall(r'image="(\w+)"', board) == ['LaunchMark'] and 'systemBackgroundColor' in board and not (ROOT / 'ios/App/App/Assets.xcassets/Splash.imageset').exists(), 'the launch screen shows something else than our mark')
    # Apple's TN3118: a picture on the launch screen has to be a PNG or a JPG. Ours was an SVG, and in the film of 29 December 2026 every start was black.
    marks = json.loads((ROOT / 'ios/App/App/Assets.xcassets/LaunchMark.imageset/Contents.json').read_text())['images']
    ok(len(marks) == 6 and all(m['filename'].endswith('.png') and (ROOT / 'ios/App/App/Assets.xcassets/LaunchMark.imageset' / m['filename']).exists() for m in marks), f'the launch screen has a picture that an iPhone leaves black: {marks}')
    ok('#boot svg { opacity: 1; animation: none; }' in (ROOT / 'dist-ios/index.html').read_text() if (ROOT / 'dist-ios/index.html').exists() else True, 'the mark builds itself again under the one of the launch screen')
    conf = '\n'.join(x for x in (ROOT / 'capacitor.config.ts').read_text().split('\n') if not x.strip().startswith('//'))
    ok('backgroundColor' not in conf and 'allowsLinkPreview: false' in conf and 'scrollEnabled: false' in conf and "Keyboard: { resize: 'none' }" in conf, 'capacitor.config.ts: ' + conf)
    ok('CapacitorKeyboard' in (ROOT / 'ios/App/CapApp-SPM/Package.swift').read_text(), 'the iPhone project does not have the keyboard plug-in')
    return w


def gear(w):
    """An app's settings, unless they still stand: a sheet opened from them closes back onto them (1 January 2027)."""
    if not w.page.locator('.mn-sheet').count(): w.page.click('.hb-gear')


def t_focus(b, e, s):
    """13: a sheet takes the focus and gives it back to its button; no ring is drawn round either after a tap."""
    w = Phone(b, e, s).plant([('water1', 'Water', model('water'))], hash='t/water1')
    w.wait(900)
    at = "(() => { const a = document.activeElement; return [a.className || a.tagName, a.textContent.trim().slice(0, 20), getComputedStyle(a).outlineStyle, a.matches(':focus-visible')]; })()"
    looks.customise(w.page, tap=True)
    a = w.page.evaluate(at)
    ok(w.page.evaluate("!!document.activeElement.closest('.cu')") and a[2] == 'none', f'Customise did not take the focus, or shows a ring: {a}')
    looks.close(w.page, tap=True)
    a = w.page.evaluate(at)
    ok('hb-change' in a[0], f'the focus did not go back to the button: {a}')
    ok(a[2] == 'none', f'a ring is drawn round the button after a tap: {a}')
    # One sheet opened from another: closing it leads back to the button that opened the first.
    w.plant([('aiapp1', 'Words', app('<h1>Words</h1>', '', 'Words'))], hash='t/aiapp1')
    w.wait(900)
    looks.menu(w.page, tap=True)
    looks.row(w.page, 'Report this app').tap()
    w.wait(500)
    ok('k-sheet' in w.page.evaluate(at)[0], f'the second sheet did not take the focus: {w.page.evaluate(at)}')
    w.page.locator('.k-sheet .k-icon').tap()
    w.wait(500)
    ok(w.page.evaluate("document.activeElement.textContent.includes('Report')"), f'after a sheet opened from the settings the focus is lost: {w.page.evaluate(at)}')
    w.page.locator('.mn-sheet').get_by_role('button', name='Back', exact=True).tap()
    w.wait(700)
    ok('hb-gear' in w.page.evaluate(at)[0], f'after the settings the focus is lost: {w.page.evaluate(at)}')
    # A box to type in keeps it: the one in Customise, which an app made with AI has. (It opens with the app in view and no keyboard.)
    looks.customise(w.page, tap=True)
    w.page.locator('.cu-box textarea').tap()
    w.page.wait_for_selector('.cu.is-typing')
    ok(w.page.evaluate('document.activeElement.tagName') == 'TEXTAREA', 'the box in the sheet lost the focus to the sheet')
    looks.close(w.page, tap=True)
    # By keyboard, the ring is there to be seen.
    w.go('you')
    for _ in range(12):
        w.page.keyboard.press('Tab')
        if 'y-forget' in w.page.evaluate('document.activeElement.className'):
            break
    if 'y-forget' in w.page.evaluate('document.activeElement.className'):
        w.page.keyboard.press('Enter')
        w.wait(400)
        w.page.keyboard.press('Escape')
        w.wait(500)
        a = w.page.evaluate(at)
        ok('y-forget' in a[0] and a[2] != 'none', f'with a keyboard, no ring says where they are: {a}')
    # Nothing on the page selects or lifts, and what is typed still does.
    got = w.page.evaluate("[...['body', '.y2-n', 'a.y-row', '.y2-covers'].map((q) => getComputedStyle(document.querySelector(q)).webkitUserSelect), getComputedStyle(document.querySelector('a.y-row')).webkitUserDrag]")
    ok(set(got) == {'none'}, f'something can still be picked up: {got}')
    w.go('start')
    ok(w.page.evaluate("getComputedStyle(document.querySelector('.h-start .h-box')).webkitUserSelect") in ('text', 'auto'), 'what is typed can no longer be selected')
    return w


def t_buzz(b, e, s):
    """12: a choice buzzes and nothing sounds, whatever the old Sounds said; with Buzzes off nothing buzzes; the web link is as it was."""
    w = Phone(b, e, s).plant([('water1', 'Water', model('water'))], hash='you')
    n = len(w.calls('Haptics'))
    w.page.locator('.y-row:has-text("Share how I use it") .k-switch').tap()
    w.wait(200)
    got = [c[1].get('style') for c in w.calls('Haptics')[n:]]
    ok('LIGHT' in got, f'a switch does not buzz: {got}')
    ok(w.page.locator('.y-row:has-text("Buzzes")').count() == 1, 'no switch for the buzzes')
    w.page.locator('.k-sheet button:has-text("No thanks")').tap()  # sharing is asked about first
    w.wait(500)
    w.go('ready')
    n = len(w.calls('Haptics'))
    w.page.locator('.scr-foot .k-slab').tap()  # a "pick"
    w.wait(300)
    got = [c[1].get('style') for c in w.calls('Haptics')[n:]]
    ok('LIGHT' in got, f'with Sounds off a button no longer buzzes: {got}')
    ok(w.page.evaluate('__tones') == 0, 'something still sounds')
    w.ctx.close()
    w = Phone(b, e, s).plant([('water1', 'Water', model('water'))], settings={'sound': True, 'buzz': False}, hash='you')
    w.go('ready')
    n = len(w.calls('Haptics'))
    w.page.locator('.scr-foot .k-slab').tap()
    w.wait(300)
    ok(len(w.calls('Haptics')) == n, 'with Buzzes off a button still buzzes')
    ok(w.page.evaluate('__tones') == 0, 'a sound is back')
    # The shell says that this one can't (an iPad): then there is nothing to switch.
    w.ctx.add_init_script('window.phoneBuzz = false')
    w.page.reload()
    w.wait(600)
    w.go('you')
    ok(w.page.locator('.y-row').count() > 4 and not w.page.locator('.y-row:has-text("Buzzes")').count(), 'an iPad has a switch for buzzes it cannot give')
    w.ctx.close()
    if not WEB.exists():
        return None
    w = Phone(b, e, s, site=SITE.replace('index.html', 'web/index.html'), phone=False)
    w.ctx.add_init_script("window.__v = 0; Object.defineProperty(Navigator.prototype, 'vibrate', { configurable: true, value: () => { window.__v++; return true; } })")
    w.page.goto(w.site.replace('index.html', 'privacy.html'))
    w.page.evaluate(STORE, [['settings', {'invite': 't-link', 'seen': True, 'help': 'no', 'track': False, 'sound': False}]])
    w.page.goto(w.site + '?i=t-link#/make')
    upto(w, '.mk-text')
    w.page.fill('.mk-text', 'a counter')
    w.page.locator('.scr-foot .k-slab').click()
    w.wait(300)
    ok(w.page.evaluate('window.__v') == 0, 'on the web link Sounds off used to mean no buzz either')
    return w


KEYS = {375: 260, 402: 336, 820: 330, 1180: 420}
VIEW = """(sel) => { const kb = parseFloat(document.documentElement.style.getPropertyValue('--kb')) || 0, foot = innerHeight - kb; return [...document.querySelectorAll(sel)].map((x) => { const r = x.getBoundingClientRect(), e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return { t: (x.innerText || x.className).slice(0, 24), top: Math.round(r.top), bottom: Math.round(r.bottom), over: !!e && x.contains(e), foot }; }); }"""


def t_keys(b, e, s):
    """6: the page ends where the keyboard begins, with the box and the main button in view; a tap away puts it away. On an iPad's
    sizes too."""
    for size in ([(820, 1180), (1180, 820), s] if s == SIZES[0] else [s]):
        K = KEYS.get(size[0], 300)
        w = Phone(b, e, size, Writer()).plant([])
        name = f'{size[0]}x{size[1]}'
        def seen(sel, what):
            got = w.page.evaluate(VIEW, sel)
            bad = [x for x in got if x['top'] < 0 or x['bottom'] > x['foot'] or not x['over']]
            ok(got and not bad, f'{name}: {what} is not in view over the keyboard: {bad or "not there"}')
        ok(['Keyboard.setAccessoryBarVisible', {'isVisible': False}] in [c[:2] for c in w.calls('Keyboard')], 'the grey bar was not turned off')
        w.go('start')
        w.page.locator('.h-start .h-box').focus()
        w.keyboard(K)
        got = w.page.evaluate("[Math.round(document.querySelector('.h-ri > .scr-foot').getBoundingClientRect().bottom), innerHeight, getComputedStyle(document.documentElement).getPropertyValue('--kb'), location.hash, document.querySelector('.scr').className]")
        ok(got[0] == size[1] - K, f'{name}: the page does not end where the keyboard begins: {got}, not {size[1] - K}')
        w.page.fill('.h-start .h-box', 'a revision planner')
        w.wait(400)
        seen('.h-start .h-box, .h-send', 'the box on the first screen')
        seen('.h-chip', 'an idea for the next word')
        # An idea tapped keeps the keyboard up; a tap on nothing puts it away; so does a drag.
        w.page.locator('.h-chip').first.tap()
        w.wait(200)
        ok(w.page.evaluate("document.activeElement.classList.contains('h-box')"), f'{name}: tapping an idea put the keyboard away')
        w.page.touchscreen.tap(size[0] / 2, 28)
        w.wait(200)
        ok(not w.page.evaluate("document.activeElement.classList.contains('h-box')"), f'{name}: a tap on nothing left the keyboard up')
        w.keyboard(0)
        w.keyboard(0)
        w.go('ready')
        ok(not w.page.locator('.rd input').count(), f'{name}: the list of our own apps has a box to type in')  # no search in the App Store version (30 December 2026)
        # In an app: a sheet at its foot stands on the keyboard, the box in it in view, and its tab bar out of the way.
        w.plant([('todo1', 'To do', model('todo'))])
        f = w.enter('todo1')
        f.evaluate("""() => { const el = document.createElement('div'); el.className = 'ui-sheet'; el.id = 'tst'; el.hidden = true; el.setAttribute('role', 'dialog'); el.innerHTML = '<div class="ui-sheet-body"><div style="height:120px">A sheet</div><input class="ui-input" id="tbox"><button class="ui-btn block" id="tsave">Save</button></div>'; document.body.append(el); UI.sheet('tst'); document.getElementById('tbox').focus(); }""")
        w.wait(500)
        w.keyboard(K)
        w.wait(400)
        r = f.evaluate("(() => { const g = (q) => document.querySelector(q).getBoundingClientRect(); return { sheet: Math.round(g('#tst').bottom), box: [Math.round(g('#tbox').top), Math.round(g('#tbox').bottom)], save: Math.round(g('#tsave').bottom), h: innerHeight, tabs: [...document.querySelectorAll('.ui-tabbar')].map((x) => getComputedStyle(x).visibility) }; })()")
        top = w.page.locator('.ap-frame').bounding_box()['y']
        ok(abs(top + r['h'] - (size[1] - K)) <= 1 and r['sheet'] <= r['h'] and r['box'][0] >= 0 and r['save'] <= r['h'], f'{name}: the sheet in the app is under the keyboard: {r}')
        ok('visible' not in r['tabs'], f'{name}: the tab bar stands on the keyboard')
        w.keyboard(0)
        if size != s:
            w.ctx.close()
    return w


def t_fill(b, e, s):
    """On an iPad the app fills its window, turned or made smaller; on a computer the web link is still drawn as a phone."""
    if s != SIZES[0]:
        return None
    w = Phone(b, e, (820, 1180), Writer()).plant([('water1', 'Water', model('water'))])
    for size in ((820, 1180), (1180, 820), (600, 700), (1366, 1024)):
        w.page.set_viewport_size({'width': size[0], 'height': size[1]})
        for where in ('', 'you', 'make', 't/water1'):
            w.go(where)
            r = w.page.evaluate("(() => { const a = document.getElementById('app'), r = a.getBoundingClientRect(), c = getComputedStyle(a); return [r.left, r.top, r.width, r.height, c.borderTopWidth, c.borderTopLeftRadius, c.clipPath]; })()")
            ok(r == [0, 0, size[0], size[1], '0px', '0px', 'none'], f'at {size[0]}x{size[1]} "{where}" is drawn in {r}')
        ok(w.page.evaluate("document.querySelector('.ap-frame').getBoundingClientRect().width") == size[0], 'an open app does not fill the width')
    if WEB.exists():
        c = Phone(b, e, (1280, 900), site=SITE.replace('index.html', 'web/index.html'), phone=False)
        c.page.goto(c.site)
        upto(c, '.scr')
        r = c.page.evaluate("(() => { const a = document.getElementById('app'), r = a.getBoundingClientRect(), c = getComputedStyle(a); return [Math.round(r.width), Math.round(r.height), c.borderTopLeftRadius, c.clipPath]; })()")
        ok(r == [390, 844, '36px', 'inset(0px round 36px)'], f'on a computer the web link is no longer drawn as a phone: {r}')
        c.ctx.close()
    return w


def t_peeks(b, e, s):
    """18: a preview in the library that has gone well off the screen is let go, and starts again on coming back. 14: a tap on the
    clock takes the library to its top. 19: an app opens in the colour it had."""
    w = Phone(b, e, s).plant([(f'app{i:02d}x', f'App {i}', app(f'<h1>App {i}</h1>', '', f'App {i}')) for i in range(24)] + [('night1', 'Night', DARKAPP.replace('background:#10131c', 'background:#123456'))])
    w.wait(6500)
    n0 = w.page.locator('.h-peek-frame').count()
    ok(n0 >= 2, f'no previews at all: {n0}')
    top = w.page.evaluate("document.querySelector('.h-peek-frame').closest('.h-ban').innerText.split('\\n')[0]")
    for y in range(400, 6400, 400):
        w.page.evaluate("(y) => { document.querySelector('.h-bans').scrollTop = y; }", y)
        w.wait(260)
    w.wait(2500)
    n1 = w.page.locator('.h-peek-frame').count()
    ok(n1 < 14, f'{n1} apps are running in the library at once, after {n0} at the top')
    ok(w.page.evaluate("(t) => ![...document.querySelectorAll('.h-peek-frame')].some((f) => f.closest('.h-ban').innerText.startsWith(t))", top), 'the first preview is still running, far off the screen')
    # 14: back up by a tap on the clock, as in any list on an iPhone.
    w.page.evaluate("window.dispatchEvent(new Event('statusTap'))")
    w.wait(3500)
    ok(w.page.evaluate("document.querySelector('.h-bans').scrollTop") == 0, 'a tap on the clock did not take the library to its top')
    try:  # they start one at a time, so on a busy machine it takes a while
        w.page.wait_for_function("(t) => [...document.querySelectorAll('.h-peek-frame')].some((f) => f.closest('.h-ban').innerText.startsWith(t))", arg=top, timeout=15000)
    except Exception:
        ok(False, 'the first preview did not start again')
    # The strip: from the note's colour to the app's own the first time, and in the app's own from the start after that.
    strip = "getComputedStyle(document.querySelector('.scr.ap')).backgroundColor"
    w.go('t/night1')
    w.wait(1500)
    ok(w.page.evaluate(strip) == 'rgb(18, 52, 86)', 'the strip does not take the colour of the app: ' + w.page.evaluate(strip))
    w.go('')
    w.page.evaluate("location.hash = '#/t/night1'")
    upto(w, '.scr.ap')
    ok(w.page.evaluate(strip) == 'rgb(18, 52, 86)', 'the strip changed colour a moment after opening: ' + w.page.evaluate(strip))
    return w


def t_text(b, e, s):
    """15: the phone's larger text, up to 135% (115% until 29 December 2026, F10), in the shell and in the app that is open; taken again on coming back."""
    w = Phone(b, e, s)
    # What the phone's own text size is, which nothing here has: asked for with a font only an iPhone knows.
    w.ctx.add_init_script("""if (window === top) { const g = window.getComputedStyle; window.__text = 17; window.getComputedStyle = (el, p) => { const c = g.call(window, el, p);
      return el.tagName === 'I' && el.style.visibility === 'hidden' && el.style.position === 'absolute' ? new Proxy(c, { get: (t, k) => k === 'fontSize' ? window.__text + 'px' : t[k] }) : c; }; }""")
    w.plant([('aiapp1', 'Words', app('<h1>Words</h1><input id="small" style="font-size:13px">', "window.__told = []; addEventListener('message', (e) => { if (e.data && e.data.op === 'size') __told.push(e.data.v); })", 'Words'))])
    f = w.enter('aiapp1')
    big = "[document.documentElement.hasAttribute('data-big'), document.body.style.getPropertyValue('-webkit-text-size-adjust')]"
    ok(w.page.evaluate(big)[0] is False and f.evaluate('__told') == [100], f"at the phone's usual size: {w.page.evaluate(big)} {f.evaluate('__told')}")
    for px, want in ((18, 106), (21, 124), (40, 135), (15, 100)):
        w.page.evaluate("(px) => { window.__text = px; __put(true); __put(false); }", px)
        w.wait(200)
        got = w.page.evaluate(big)
        ok(got[0] is (want > 100) and got[1] in (f'{want}%', '') and f.evaluate('__told').pop() == want, f"with the phone's text at {px} points: {got}, and the app was told {f.evaluate('__told')}")
    f.locator('#small').tap()  # an iPhone enlarges the page round a box with letters under 16 points
    ok(f.evaluate("getComputedStyle(document.getElementById('small')).fontSize") == '16px', 'a box of 13 points is tapped, and the phone would enlarge the page')
    return w


def t_edges(b, e, s):
    """9, on our own screens: with a real iPhone's clock and home bar nothing is out of reach or under them. Chrome only, which is
    the one that can be given them here."""
    if e != 'chromium':
        return None
    top, foot = (59, 34) if s[1] > 700 else (20, 0)
    serv = Writer()
    w = Phone(b, e, s, serv)
    w.cdp.send('Emulation.setSafeAreaInsetsOverride', {'insets': {'top': top, 'topMax': top, 'bottom': foot, 'bottomMax': foot, 'left': 0, 'leftMax': 0, 'right': 0, 'rightMax': 0}})
    w.plant([('aiapp1', 'Words', app('<h1>Words</h1>', '', 'Words'))], hash='you')
    low = "(sel) => Math.round(innerHeight - document.querySelector(sel).getBoundingClientRect().bottom)"
    w.page.evaluate("(() => { const b = document.querySelector('.y2 .y2-list'); b.scrollTop = b.scrollHeight; })()")
    w.wait(200)
    ok(w.page.evaluate(low, '.y2-foot') >= foot, f"the last line on You is {w.page.evaluate(low, '.y2-foot')} points from the foot of the screen, under the home bar or out of reach")
    ok(w.page.evaluate("document.querySelector('.y2 .y2-back').getBoundingClientRect().top") >= top, 'the top of You is under the clock')
    w.go('start')
    start(w)
    upto(w, '.q-look')
    serv.hang = ('code',)
    asking.take(w.page, '.q-look')
    for _ in range(2): answer(w, '.q-opt')
    for _ in range(2): answer(w, '.q-foot button:not(.k-icon)', last=True)
    upto(w, '.jn-waiting .un-sheet')
    # The sheet goes on behind the home bar; the last thing on it does not (it was the game, until 23 December).
    last = "() => Math.round(innerHeight - Math.max(...[...document.querySelectorAll('.un-part, .un-ans li, .jn-waiting .scr-foot button')].map((e) => e.getBoundingClientRect().bottom)))"
    ok(w.page.evaluate(last) >= foot and w.page.evaluate(low, '.un-sheet') == 0, f"the last thing on the waiting screen ends {w.page.evaluate(last)} points from the foot, under the home bar, and its sheet {w.page.evaluate(low, '.un-sheet')}")
    return w


def t_alerts(b, e, s):
    """An alert at a thing's own time (25 December 2026): a task at its day and time, a free trial two days before it ends. Done, put off or
    removed, it goes too; one tap in the menu turns them off. And "I'm no longer pregnant" takes the daily reminder away at once."""
    now = "new Date(Date.now() + %d * 864e5)"
    day = "((d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`)"
    w = Phone(b, e, s).plant([('todo1', 'To-do', model('todo')), ('subs1', 'Subscriptions', model('subs')), ('preg1', 'Pregnancy', model('pregnancy'))], more=[['reminders', {'preg1': {'h': 8, 'm': 0}}]])
    days = [w.page.evaluate(day + '(' + now % n + ')') for n in (-1, 1, 3, 9)]
    left = lambda: [n for c in w.calls('LocalNotifications.schedule') for n in c[1]['notifications'] if 'at' in n['schedule']]  # (not the daily reminder, left again: t_notes)
    w.go('t/todo1')
    w.wait(900)
    ok(not left(), 'a new to-do app left alerts with the phone')
    task = lambda i, due, time, **k: {'id': i, 't': 'Task ' + i, 'due': due, 'time': time, 'pri': 4, 'subs': [], 'done': None, 'at': 1, **k}
    tasks = [task('a', days[1], '09:30'), task('b', days[1], None), task('c', days[0], '09:30'), task('d', days[2], '18:05', done=1)]
    put = lambda k, v: (w.inner().evaluate('([k, v]) => window.host.set(k, v)', [k, v]), w.wait(900))
    put('todo:v1', {'tasks': tasks, 'lists': [], 'log': []})
    got = left()
    ok([n['body'] for n in got] == ['Task a'], f"only the task still to do, with a time that has not been, gets an alert: {[n['body'] for n in got]}")
    if got:
        at = w.page.evaluate("(t) => { const d = new Date(t); return [d.getHours(), d.getMinutes()]; }", got[0]['schedule']['at'])
        ok(at == [9, 30] and got[0]['title'] == 'To-do' and got[0]['extra'] == {'tool': 'todo1'}, f'the alert is not at the task’s own time, or does not open its app: {got[0]}')
        tasks[0]['done'] = 1
        put('todo:v1', {'tasks': tasks, 'lists': [], 'log': []})
        gone = [n['id'] for c in w.calls('LocalNotifications.cancel') for n in c[1]['notifications']]
        ok(got[0]['id'] in gone and len(left()) == 1, 'a task that is done still has its alert')
        tasks[0]['done'] = None
        put('todo:v1', {'tasks': tasks, 'lists': [], 'log': []})
    n = len(w.calls('LocalNotifications.cancel'))
    gear(w)
    w.wait(400)
    w.page.click('.mn-sheet button:has-text("Alert me at a task’s time: on")')
    w.wait(500)
    ok(len(w.calls('LocalNotifications.cancel')) == n + 1 and w.read('alerts-off') == {'todo1': True}, 'turned off in the menu, the alerts are still with the phone')
    # And that a change takes them is said before it is made (30 December 2026: they went without a word).
    w.page.evaluate("location.hash = '#/'")
    w.wait(900)
    for id, words in (('todo1', None), ('subs1', 'Once it is changed it can’t warn you before a trial ends.')):
        w.go('t/' + id)
        w.wait(900)
        looks.customise(w.page)
        w.wait(600)
        w.page.click('.cu textarea')
        w.wait(400)
        t = w.page.inner_text('.cu')
        ok((words in t) if words else 'Once it is changed' not in t, f'{id}, before a change: {t[:400]}')
        looks.close(w.page)
    # A page that is not ours word for word gets none, whatever kind it says it is: an AI's words would show on the phone's lock screen.
    w2 = Phone(b, e, s).plant([('fake1', 'To-do', model('todo').replace('</body>', '<!-- changed --></body>'))])
    w2.go('t/fake1')
    w2.wait(900)
    w2.inner().evaluate('([k, v]) => window.host.set(k, v)', ['todo:v1', {'tasks': [task('z', days[2], '09:30')], 'lists': [], 'log': [], 'over': days[1]}])
    w2.wait(900)
    ok(not w2.calls('LocalNotifications.schedule') and not w2.calls('LocalNotifications.requestPermissions'), 'a changed to-do app left words of its own with the phone')
    w.go('t/subs1')
    w.wait(900)
    n = len(left())
    put('subs:v1', {'subs': [{'id': 'x', 'name': 'Netflix', 'price': 6, 'unit': 'm', 'n': 1, 'trial': True, 'tend': days[3], 'next': days[3]}, {'id': 'y', 'name': 'Gym', 'price': 30, 'unit': 'm', 'n': 1, 'next': days[2]}]})
    ok([x['body'] for x in left()[n:]] == ['Netflix free trial ends in two days.'], f'the free trial: {left()[n:]}')
    ok(not [x['body'] for x in left() if x['body'].startswith('Your ')], 'an alert starts with Your: the phone cuts the end off, so the word that matters comes first')
    w.go('t/preg1')
    w.wait(900)
    ok(w.read('reminders') == {'preg1': {'h': 8, 'm': 0}}, 'the pregnancy app lost its reminder by being opened')
    put('pregnancy:v1', {'due': days[3], 'ask': [{'id': 'q', 'text': 'Can I swim?', 'done': False}]})
    w.page.reload()
    w.page.wait_for_selector('.ap-frame.is-loaded', timeout=15000)
    w.wait(900)
    f = w.inner()
    ok('39' in f.inner_text('#home-body') or '38' in f.inner_text('#home-body'), 'the weeks are not there to stop')
    for sel in ('#home [data-settings]', '#s-over', '#ov-go'):
        f.evaluate('(q) => document.querySelector(q).click()', sel)  # the first is in our own menu here
        w.wait(700)
    says = f.inner_text('#home')
    ok(not re.search(r'week \d|size of|to go|trimester', says, re.I) and 'we are so sorry' in says and ('0303 003 6464' in says or '800 821 6819' in says) and re.search('For my (doctor or )?midwife', says), f'after it: {says[:200]}')
    ok(not f.locator('.ui-tabbar').first.is_visible() and w.read('d:preg1')['pregnancy:v1']['ask'], 'the weeks can still be opened, or what they saved is gone')
    ok(w.read('reminders') == {}, 'no longer pregnant, and the daily reminder is still set')
    # Nor is one offered again (30 December 2026: its own settings still had the row, said that it was set, and the next opening dropped it).
    for when in ('at once', 'opened again'):
        ok(not f.locator('[data-hostop="remind"]').count(), f'{when}, its settings still offer a daily reminder')
        f.evaluate("parent.postMessage({ __host: 1, op: 'remind' }, '*')")
        w.wait(500)
        ok(not w.page.locator('.k-sheet').count(), f'{when}, our sheet for a daily reminder still comes')
        if when == 'at once':
            w.go('')
            f = w.enter('preg1')
    return w


def t_notes(b, e, s):
    """29 December 2026 (F7 and F8 of the published checklists). A timer that ends while the phone is locked is said by the phone itself: paused,
    stopped or left behind with its app, its note goes too. A reminder that the phone has lost is left with it again, and one that is not allowed says so once."""
    w = Phone(b, e, s).plant([('focus1', 'Focus', model('focus')), ('ivals1', 'Intervals', model('intervals')), ('calm1', 'Meditate', model('meditate')), ('water1', 'Water', app('<h1>Water</h1>', '', 'Water'))], more=[['reminders', {'water1': {'h': 8, 'm': 0}}]])
    sent = lambda: [n for c in w.calls('LocalNotifications.schedule') for n in c[1]['notifications']]
    held = lambda: w.page.evaluate("Object.keys(JSON.parse(localStorage.getItem('__left') || '{}')).length")
    soon = lambda n: w.page.evaluate('(t) => (new Date(t) - Date.now()) / 60000', n['schedule']['at'])
    w.go('')
    w.wait(3600)
    ok([n['schedule'].get('on') for n in sent()] == [{'hour': 8, 'minute': 0}], f'the phone had lost a reminder, and it was not left with it again: {sent()}')
    w.page.evaluate('__put(true), __put(false)')
    w.wait(500)
    ok(len(sent()) == 1 and held() == 1, 'the reminder is left with the phone each time somebody comes back')
    f = w.enter('focus1')
    f.evaluate("document.querySelector('#go').click()")
    w.wait(2200)
    n = sent()[-1]
    ok(held() == 2 and 'focus' in n['body'] and n['title'] == 'Focus' and n.get('silent') is True and n.get('sound') and 24 < soon(n) <= 25.1, f'the end of 25 minutes of focus: {n}')
    f.evaluate("document.querySelector('#pz').click()")
    w.wait(2200)
    ok(held() == 1, 'paused, the note is still with the phone')
    f.evaluate("document.querySelector('#pz').click()")
    w.wait(2200)
    ok(held() == 2, 'carried on, there is no note')
    w.enter('calm1')
    ok(held() == 2, 'focus goes on when it is left, and its note must too')
    w.page.evaluate("(n) => __fire('LocalNotifications.localNotificationReceived', n)", {'title': 'Focus', 'body': n['body'], 'extra': n['extra']})
    w.wait(300)
    ok(w.page.locator('.k-toast').count() and n['body'] in w.page.inner_text('.k-toast'), 'time was up while they were in another app, and nothing said so')
    # A minute's silence goes by the clock, not by what a sleeping page counted.
    f = w.inner()
    for sel in ('[data-tab="explore"]', '#cats [data-c="timer"]'):
        f.evaluate('(q) => { const b = document.querySelector(q); if (b) b.click(); }', sel)
        w.wait(500)
    f.evaluate("document.querySelector('#t-go').click()")
    w.wait(2200)
    ok(held() == 3 and 'minutes are up' in sent()[-1]['body'], f'the end of a silence: {sent()[-1]}')
    f.evaluate("(() => { const was = Date.now; Date.now = () => was() + 120000; })()")
    w.wait(1300)
    left = f.inner_text('#t-left').split(':')
    ok(int(left[0]) * 60 + int(left[1]) <= round(soon(sent()[-1]) * 60) - 118, f'two minutes locked, and the timer still says {left}')
    w.go('')
    w.wait(900)
    ok(held() == 2, 'the silence stopped with its app, and its note did not')
    f = w.enter('ivals1')
    f.evaluate("document.querySelector('#q-play').click()")
    w.wait(2200)
    ok(held() == 3 and 'workout is done' in sent()[-1]['body'], f'the end of a workout: {sent()[-1]}')
    f.evaluate("document.querySelector('#r-p').click()")
    w.wait(2200)
    ok(held() == 2, 'a paused workout still has its note')
    # Left just after it was carried on, with a save still waiting; then the whole app thrown away in the middle of one.
    f.evaluate("document.querySelector('#r-p').click()")
    w.wait(1150)
    w.go('')
    w.wait(3500)
    ok(held() == 2, 'a workout left in its first seconds rings all the same')
    f = w.enter('ivals1')
    f.evaluate("document.querySelector('#q-play').click()")
    w.wait(4200)
    ok(held() == 3, 'a second workout has no note')
    w.page.evaluate("(() => { history.replaceState(null, '', location.pathname + location.search); location.reload(); })()")
    w.wait(6500)
    ok(held() == 2, 'Everything was thrown away in the middle of a workout, and its end is still said')
    # Notes turned off in the phone's Settings: said once, and the menu does not say what is not so.
    w.page.evaluate('window.__may = false')
    w.enter('water1')
    ok(w.page.locator('.k-toast').count() and 'can’t reach you' in w.page.inner_text('.k-toast'), 'the reminder cannot come, and nothing says so')
    gear(w)
    w.wait(500)
    ok('Daily reminder: off' in w.page.inner_text('.mn-sheet'), 'the menu says that the reminder is on')
    w.page.keyboard.press('Escape')
    w.go('')
    w.wait(6000)
    w.enter('water1')
    ok(not w.page.locator('.k-toast').count(), 'it is said every time')
    w.enter('focus1')
    gear(w)
    w.wait(500)
    ok('Tell me when time is up: off' in w.page.inner_text('.mn-sheet'), 'the menu says that the timer’s note is on')
    return w


def t_reported(b, e, s):
    """30 December 2026. A reported app that is hidden and shown again has its daily reminder back. One that is removed before its report has gone:
    the report takes its page with it. And somebody who comes back on another day is counted once more."""
    if s != SIZES[0]:
        return None
    here = {'on': False}
    w = Phone(b, e, s, server=lambda which, body: ({'ok': True, 'id': 1} if here['on'] else None) if which == 'report' else {'ok': True, 'key': True, 'ai': True}).plant(
        [('water1', 'Water', app('<h1>Water</h1>', '', 'Water')), ('ferns1', 'Ferns', app('<h1>Ferns</h1>', '', 'Ferns'))], more=[['reminders', {'water1': {'h': 8, 'm': 0}}]])
    held = lambda: w.page.evaluate("Object.keys(JSON.parse(localStorage.getItem('__left') || '{}')).length")
    def report(id):
        w.enter(id)
        gear(w)
        w.wait(400)
        w.page.click('.mn-sheet [aria-label="Report this app"]')
        w.wait(400)
        w.page.click('.k-sheet button:has-text("Something harmful or upsetting")')
        w.wait(1200)
        w.page.click('.k-sheet button:has-text("Done")')
        w.wait(500)
    w.wait(3500)  # timing: why: the reminder is left with the phone again as Everything starts
    ok(held() == 1, 'no reminder to begin with')
    report('water1')
    ok(w.read('reminders') == {} and held() == 0, 'hidden, it still reminds')
    w.page.click('button:has-text("Show again")')
    w.wait(900)
    ok(w.read('reminders') == {'water1': {'h': 8, 'm': 0}} and held() == 1 and not w.read('reminder-was:water1'), f"shown again, its reminder is gone: {w.read('reminders')}")
    report('ferns1')
    ok('<h1>' not in json.dumps(w.read('to-send')), 'the page is kept twice while the app is there')
    w.page.click('.scr-foot button:has-text("Remove")')
    w.wait(500)
    w.page.click('.k-sheet button:has-text("Delete it")')
    w.wait(900)
    here['on'] = True
    w.page.evaluate("window.dispatchEvent(new Event('online'))")
    w.wait(1500)
    got = [x for k, x in w.sent if k == 'report']
    ok(got and '<h1>Ferns</h1>' in got[-1].get('body', ''), f"removed before its report had gone, and there is nothing to look at: {str(got[-1:])[:200]}")
    ok(not w.read('to-send'), 'the report is still waiting')
    opens = lambda: w.page.evaluate("(window.__tracked || []).filter((x) => x === 'app_open').length")
    n = opens()
    w.page.evaluate('__put(true), __put(false)')
    ok(opens() == n, 'every look away is counted as an opening')
    w.page.evaluate("(() => { const D = Date; window.Date = class extends D { constructor(...a) { super(...(a.length ? a : [D.now() + 864e5])); } }; })(); __put(true), __put(false), __put(true), __put(false)")
    ok(opens() == n + 1, f'back on the next day, it was counted {opens() - n} times')
    return w


def t_times(b, e, s):
    """30 December 2026, Julian's yes to better reminders: any time on the phone's own clock, one note for the apps that share a time, and the planner
    says a task at its time."""
    pl = {'tasks': [], 'set': {'wake': '07:00', 'sleep': '23:00'}}
    w = Phone(b, e, s).plant([('water1', 'Water', app('<h1>Water</h1>', '', 'Water')), ('ferns1', 'Ferns', app('<h1>Ferns</h1>', '', 'Ferns')), ('plan1', 'Planner', model('planner'))])
    left = lambda: w.page.evaluate("Object.values(JSON.parse(localStorage.getItem('__left') || '{}'))")
    daily = lambda: sorted((n['title'], n['schedule']['on']['hour'], n['schedule']['on']['minute']) for n in left() if n['schedule'].get('on'))
    def sheet(id):
        w.go('t/' + id)
        w.page.locator('.ap-frame').wait_for()
        w.wait(700)
        gear(w)
        w.wait(400)
        w.page.click('.mn-sheet button:has-text("Daily reminder")')
        w.wait(400)
    sheet('water1')
    box = w.page.locator('.t-any').bounding_box()
    ok(box and box['height'] >= 44 and box['y'] + box['height'] < s[1], f'another time cannot be reached: {box}')
    w.page.fill('.t-any input', '18:45')
    ok(not daily(), 'a turn of the clock sets it before Set is tapped')
    w.page.click('.t-any button')
    w.wait(500)
    ok(daily() == [('Water', 18, 45)], f'the time they picked is not the one the phone has: {daily()}')
    ok('18:45' in w.page.inner_text('.k-toast'), 'nothing says the time that was set')
    sheet('ferns1')
    w.page.fill('.t-any input', '18:45')
    w.page.click('.t-any button')
    w.wait(500)
    ok(daily() == [('Water and Ferns', 18, 45)], f'two apps at one time should share one note: {daily()}')
    ok([n['extra'] for n in left() if n['schedule'].get('on')] == [{'tools': ['water1', 'ferns1']}], 'the shared note does not know its apps')
    sheet('ferns1')
    ok('is-on' in w.page.locator('.t-any').get_attribute('class') and w.page.input_value('.t-any input') == '18:45', 'the time that is set does not stand on the sheet')
    w.page.click('.k-sheet button:has-text("No reminder")')
    w.wait(500)
    ok(daily() == [('Water', 18, 45)], f'one of the two taken away, and the other is not left alone: {daily()}')
    # The planner.
    w.go('t/plan1')
    w.wait(900)
    ok(not [n for n in left() if 'at' in n['schedule']], 'a new planner left alerts with the phone')
    day = w.page.evaluate("((d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`)(new Date(Date.now() + 864e5))")
    once = {'kind': 'once', 'every': 1}
    pl['tasks'] = [{'id': 'a', 'title': 'Dentist', 'date': day, 'start': '09:30', 'mins': 30, 'rep': once, 'done': {}}, {'id': 'b', 'title': 'Wake up', 'date': day, 'start': '07:00', 'mins': 15, 'rep': {'kind': 'daily', 'every': 1}, 'done': {}}, {'id': 'c', 'title': 'Run', 'date': day, 'start': '18:00', 'mins': 30, 'rep': {'kind': 'daily', 'every': 1}, 'done': {}}]
    w.inner().evaluate('(v) => window.host.set("planner:v1", v)', pl)
    w.wait(900)
    says = [n['body'] for n in left() if 'at' in n['schedule']]
    ok(says.count('Dentist') == 1 and says.count('Run') == 13 and len(says) == 14, f'the planner should say the dentist once and each run of two weeks: {says}')
    # A day called off in the planner (1 January 2027): the phone says nothing for the plans it had, and something for one added to it since.
    pl['offs'] = [{'from': day, 'to': day, 'ids': ['a@' + day, 'b', 'c']}]
    pl['tasks'].append({'id': 'd', 'title': 'Soup', 'date': day, 'start': '12:00', 'mins': 30, 'rep': once, 'done': {}})
    w.inner().evaluate('(v) => window.host.set("planner:v1", v)', pl)
    w.wait(900)
    says = [n['body'] for n in left() if 'at' in n['schedule']]
    ok(says.count('Dentist') == 0 and says.count('Run') == 12 and says.count('Soup') == 1, f'a day called off should be quiet but for what was added since: {says}')


def t_skip(b, e, s):
    """31 December 2026, from @peterdev934's two alarms: one day of a daily reminder can be left out, every other day comes, and Undo puts it back. The phone's
    notes are read, not the sheet alone: no note may fall on the skipped day, and each of the next 20 days has exactly one."""
    w = Phone(b, e, s).plant([('water1', 'Water', app('<h1>Water</h1>', '', 'Water')), ('ferns1', 'Ferns', app('<h1>Ferns</h1>', '', 'Ferns'))],
        more=[['reminders', {'water1': {'h': 23, 'm': 58}, 'ferns1': {'h': 23, 'm': 58}}]])
    # What rings on each of the next 20 days, worked out from the notes the phone holds, as an iPhone reads them.
    RINGS = """() => { const left = Object.values(JSON.parse(localStorage.getItem('__left') || '{}')), t = new Date();
      return Array.from({ length: 20 }, (_, i) => new Date(t.getFullYear(), t.getMonth(), t.getDate() + i, 12)).map((d) => left.filter((n) => { const o = n.schedule.on, a = n.schedule.at && new Date(n.schedule.at);
        return a ? a.toDateString() === d.toDateString() && a.getHours() === 23 && a.getMinutes() === 58 : o && o.hour === 23 && o.minute === 58 && (!o.weekday || o.weekday === d.getDay() + 1); }).map((n) => n.title).join('|')) }"""
    rings = lambda: w.page.evaluate(RINGS)
    both = 'Water and Ferns'
    w.go('t/water1')
    w.page.locator('.ap-frame').wait_for()
    w.wait(700)
    gear(w)
    w.wait(400)
    w.page.click('.mn-sheet button:has-text("Daily reminder")')
    w.wait(500)
    day = w.page.locator('.sk-day')
    ok(day.count() == 7, f'the next seven days do not stand on the sheet: {day.count()}')
    small = [x for x in w.page.evaluate("[...document.querySelectorAll('.sk-day,.sk-do')].map((e) => e.getBoundingClientRect()).map((r) => [r.width, r.height])") if x[1] < 44 or x[0] < 30]
    ok(not small, f'a day too small to tap: {small}')
    ok('Skip today' in w.page.inner_text('.sk-do'), 'the button does not name the day it skips')
    day.nth(2).click()
    w.wait(600)
    r = rings()
    ok(r == [both, both, 'Ferns'] + [both] * 17, f'one day left out for one app: {r}')
    ok(w.page.inner_text('.sk-do') == 'Undo' and day.nth(2).get_attribute('aria-pressed') == 'true', 'the day is skipped, and the sheet does not show it')
    w.page.click('.sk-do')
    w.wait(600)
    ok(rings() == [both] * 20 and w.page.evaluate("Object.keys(JSON.parse(localStorage.getItem('__left'))).length") == 1, f'Undo does not put it back as one note: {rings()}')
    # Quick taps, one on top of the other: the last one counts, and nothing of those before is left.
    for i in (0, 1, 2, 1):
        day.nth(i).click()
    w.wait(900)
    ok(rings() == ['Ferns', both, 'Ferns'] + [both] * 17, f'four quick taps: {rings()}')
    ok('Tomorrow' in w.page.inner_text('.sk-foot'), 'the next one is not said')
    # Another time keeps the days; a day that has gone by leaves one plain note the next time Everything opens.
    gone = {'water1': {'h': 23, 'm': 58, 'skip': ['2020-01-01']}, 'ferns1': {'h': 23, 'm': 58}}
    w.page.evaluate(STORE, [['reminders', gone]])
    w.page.evaluate("(g) => { const f = JSON.parse(localStorage.getItem('__files') || '{}'); f['reminders.json'] = JSON.stringify(g); localStorage.setItem('__files', JSON.stringify(f)); }", gone)
    w.page.reload()
    w.page.wait_for_selector('.scr', timeout=15000)
    w.wait(3500)  # timing: why: the reminder is left with the phone again as Everything starts
    n = w.page.evaluate("Object.values(JSON.parse(localStorage.getItem('__left')))")
    ok(len(n) == 1 and n[0]['schedule']['on'] == {'hour': 23, 'minute': 58}, f'the skipped day has gone by, and it is not one note again: {n}')


def t_point(b, e, s):
    """31 December 2026, from @peterdev934 ("Stop describing the button. Just point at it."): in Customise a tap on the app names that part in the sentence and
    presses nothing. Words that somebody saved never go into it: the box says that they stay. Left, the app works as before."""
    page = app('<h1>Friends</h1><button id="go" onclick="window.n=(window.n||0)+1">Ring them</button><div id="l" style="background:#eee;padding:20px;height:60px"></div>'
               '<script>document.getElementById("l").textContent = "Aunt " + "Odile"</script>', '', 'Friends')
    w = Phone(b, e, s).plant([('fr1', 'Friends', page)])
    w.go('t/fr1')
    w.page.locator('.ap-frame.is-loaded').wait_for()
    w.wait(900)
    f = w.inner()
    looks.customise(w.page)
    box = lambda: w.page.input_value('.cu-box textarea')
    def tap(css):
        w.page.click('.cu-aim')
        w.wait(200)
        f.locator(css).click()
        w.wait(300)
    tap('#go')
    ok(box() == 'The “Ring them” button: ', f'a tap on the button names it otherwise: {box()!r}')
    ok(not f.evaluate('window.n'), 'pointing at a button pressed it')
    ok(f.evaluate("[...document.body.children].some((x) => getComputedStyle(x).zIndex === '2147483647' && x.style.opacity === '1')"), 'nothing shows which part it is')
    chips = w.page.locator('.cu-next')
    wide = w.page.evaluate("[...document.querySelectorAll('.cu-next')].filter((x) => x.offsetWidth).map((x) => x.getBoundingClientRect()).some((r) => r.right > innerWidth - 8 || r.left < 8)")
    ok(chips.count() == 4 and not wide, 'what is most often wanted does not stand in one row')
    w.page.click('.cu-go')
    w.wait(300)
    ok(not w.page.locator('.cu.is-making').count(), 'a part with nothing said about it was sent')
    chips.first.click()
    ok(box() == 'Make the “Ring them” button bigger' and not chips.count(), f'one tap does not make a whole sentence: {box()!r}')
    w.page.fill('.cu-box textarea', 'Make')
    tap('#l')
    ok('Odile' not in box() and 'Aunt' not in box() and box() == 'Make the words under “Friends” ', f'what somebody saved went into the sentence: {box()!r}')
    w.page.click('.cu-aim')
    w.page.click('.cu-aim')
    f.locator('#go').click()
    ok(f.evaluate('window.n') == 1, 'pointing was stopped, and the app still does nothing')
    # The ring goes round the words and not across the whole row (Julian's recording, 1 January 2027, 1:41).
    tap('h1')
    ring = f.evaluate("[...document.body.children].filter((x) => getComputedStyle(x).zIndex === '2147483647').map((x) => parseFloat(x.style.width))[0]")
    ok(ring < 220, f'the ring round one word is {ring} wide')
    w.page.fill('.cu-box textarea', '')
    # Closed, the app is whole again behind the sheet before that sets out: a white band stood between them for a picture (the same recording, 1:47).
    w.page.evaluate("""() => { window.__band = []; const s = document.querySelector('.cu-sheet'), at = s.getBoundingClientRect().top; (function f() { const c = document.querySelector('.cu-sheet'); if (!c) return;
      if (c.getBoundingClientRect().top > at + 2 && document.querySelector('.has-cu')) __band.push(c.getBoundingClientRect().top - at); requestAnimationFrame(f); })(); }""")
    looks.close(w.page)
    ok(not w.page.evaluate('__band.length'), f'as Customise goes there is a bare band over it: {w.page.evaluate("__band")}')
    f.locator('#go').click()
    w.wait(200)
    ok(f.evaluate('window.n') == 2, 'Customise is closed, and the app still does nothing')


def t_refused(b, e, s):
    """A no from the phone is said in one plain line, and leaves a way on: reminders, and where the phone is."""
    w = Phone(b, e, s).plant([('water1', 'Water', app('<h1>Water</h1>', '', 'Water')), ('run1', 'Running', model('running')), ('cal1', 'Calories', model('calories'))])
    w.go('t/water1')
    w.wait(800)
    w.page.evaluate('window.__may = false')
    def remind():
        gear(w)
        w.wait(400)
        w.page.click('.mn-sheet button:has-text("Daily reminder")')
        w.wait(400)
        w.page.click('.k-sheet button:has-text("Morning, 8:00")')
        w.wait(500)
    remind()
    ok('You can turn them on in your phone’s Settings' in w.page.inner_text('.k-toast') and not w.calls('LocalNotifications.schedule'), 'nothing says that notifications are off')
    ok(w.page.locator('.ap-frame').count() == 1 and not w.page.locator('.k-sheet').count(), 'a refusal should leave them in their app')
    w.page.evaluate('window.__may = true')
    remind()
    n = w.calls('LocalNotifications.schedule')[-1][1]['notifications'][0]
    ok(n['schedule']['on'] == {'hour': 8, 'minute': 0} and n['extra'] == {'tool': 'water1'}, f'the reminder is not set for this app at eight: {n}')
    # The camera, turned off in the phone's Settings: our photo sheet comes and says so, with the other way to add one.
    f = w.enter('cal1')
    for may in (False, True):
        w.page.evaluate("(x) => { window.__may = x; window.dispatchEvent(new Event('focus')); }", may)  # back from the phone's Settings
        w.wait(200)
        opened = []
        w.page.on('filechooser', lambda c: opened.append(1))
        f.evaluate("void window.host.photo({ from: 'camera' })")
        w.wait(900)
        says = w.page.inner_text('.k-sheet') if w.page.locator('.k-sheet').count() else ''
        # On, the phone's own camera comes straight up with no sheet of ours (26 December 2026)
        ok(bool(opened) and not says if may else not opened and 'The camera is off for this app' in says and 'Choose a photo' in says, f'with the camera {"on" if may else "off"}: {says[-140:]!r} ({len(opened)} opened)')
        if says: w.page.locator('.k-sheet .k-icon').click()
        w.wait(800)
    # Where they are, turned off in the phone's Settings: one plain line, and the app is told so that it can go on without.
    f = w.enter('run1')
    f.evaluate("window.__loc = null; window.host.location.start((x) => { window.__loc = x; })")
    w.wait(500)
    # Until the phone has asked there is one way on, and it leads to the phone's question (Apple's guide to privacy; 30 December 2026).
    ok(not w.page.locator('.k-sheet-head button').count(), 'the sheet before the phone\'s own question has a cross')
    head = w.page.locator('.k-sheet-head').bounding_box()
    w.page.mouse.click(200, 40)
    w.page.keyboard.press('Escape')
    w.page.mouse.move(150, head['y'] + 20)
    w.page.mouse.down()
    w.page.mouse.move(150, head['y'] + 250, steps=5)
    w.page.mouse.up()
    w.wait(700)
    ok(w.page.locator('.k-sheet-wrap:not(.is-out) .pl-place').count() == 1 and f.evaluate('window.__loc') is None, 'the sheet before the phone\'s own question can be closed without seeing it')
    w.page.locator('.k-sheet .ad-body .k-slab').first.click()
    w.wait(400)
    ok(w.calls('EverythingShell.placeStart'), 'the phone was not asked where it is')
    w.page.evaluate("__fire('EverythingShell.place', { error: 'denied' })")
    w.wait(300)
    ok(f.evaluate('window.__loc && window.__loc.error') == 'denied', 'the app was not told')
    ok(w.page.locator('.k-toast').count() and 'Location is off for this app' in w.page.inner_text('.k-toast'), 'nothing says that location is off')
    # Left in the middle of a run and opened again: it goes on, with no second question. A run that has ended is another matter (30 December 2026).
    asks = lambda: w.page.locator('.k-sheet .pl-place').count()
    w.go('')
    f = w.enter('run1')
    f.evaluate("window.host.location.start(() => {})")
    w.wait(600)
    ok(not asks() and len(w.calls('EverythingShell.placeStart')) == 2, 'a run that was left half way is asked about again when it is opened')
    f.evaluate("window.host.location.stop()")
    w.wait(200)
    w.go('')
    f = w.enter('run1')
    f.evaluate("window.host.location.start(() => {})")
    w.wait(600)
    ok(asks(), 'the run was ended, and the next one is not asked about')
    ok(w.page.locator('.k-sheet-head [aria-label="Close"]').count() == 1, 'once the phone has asked, the sheet has no cross')  # until then Continue is the only way on
    return w


def t_rung(b, e, s):
    """Notices that have already rung hold somebody's own words ("Collect test result"): they go with the app, and with Delete my data (30 December 2026)."""
    if s != SIZES[0]:
        return None
    w = Phone(b, e, s).plant([('todo1', 'To-do', model('todo')), ('water1', 'Water', app('<h1>Water</h1>', '', 'Water'))])
    w.page.evaluate("""() => localStorage.setItem('__rung', JSON.stringify([{ id: 5, title: 'To-do', body: 'Collect test result', extra: { tool: 'todo1' } }, { id: 6, title: 'Water', body: 'Your daily reminder. Tap to open it.', extra: { tool: 'water1' } }]))""")
    rung = lambda: [n['id'] for n in w.page.evaluate("JSON.parse(localStorage.getItem('__rung') || '[]')")]
    w.enter('todo1')
    gear(w)
    w.wait(400)
    looks.row(w.page, 'Remove this app').click()
    w.wait(500)
    w.page.locator('.k-sheet button', has_text='Remove').first.click()
    w.page.wait_for_selector('.ap-frame', state='detached', timeout=9000)
    w.wait(1500)
    ok(rung() == [6], f'after the to-do app was removed the phone still shows {rung()}')
    w.go('you')
    w.page.route('**/functions/v1/keep*', lambda r: r.fulfill(status=200, content_type='application/json', headers={'access-control-allow-origin': '*'}, body='{"ok":true}'))
    w.page.locator('button', has_text='Delete my data').first.click()
    w.wait(500)
    w.page.locator('.k-sheet button', has_text='Delete').first.click(delay=1000)
    w.wait(2500)
    ok(rung() == [], f'after Delete my data the phone still shows {rung()}')
    return w


def t_words(b, e, s):
    """9: the iPhone app never calls itself a link, a page or a browser."""
    if s != SIZES[0] or e != ENGINES[0]:
        return None
    js = '\n'.join(x.read_text(errors='ignore') for x in (DIST / 'assets').glob('*.js'))
    for bad in ('This link cannot make new apps', 'links back here', 'Put the nudge in your calendar', 'Google Calendar', 'added without your link', 'Add to Home Screen', 'Your browser may send'):
        if bad in js:
            print(f'       note: the iPhone app still holds the words "{bad}" (shown or not: see below)')
    w = Phone(b, e, s, Writer(ping=False)).plant([('aiapp1', 'Words', app('<h1>Words</h1>', '', 'Words'))])
    odd = []
    for where in ('', 'you', 'start', 'ready', 't/aiapp1'):
        w.go(where)
        said = w.page.evaluate("document.getElementById('app').innerText")
        for word in ('link', 'browser', 'web page', 'website', 'Safari', 'Home Screen'):
            if word.lower() in said.lower():
                odd.append(f'{where or "library"}: {word}')
    ok(not odd, f'words that say this is a web page: {odd}')
    w.ctx.close()
    # Our own code switched off on the server: the line by the first screen's box does not blame a link either.
    w = Phone(b, e, s, lambda which, body: {'ok': True, 'key': True, 'ai': False, 'why': 'no_code'} if which == 'ai' else {'ok': True}).plant()
    upto(w, '.mg-line')
    ok('link' not in w.page.inner_text('.mg-line').lower(), 'the line by the box says: ' + w.page.inner_text('.mg-line'))
    return w


def t_renew(b, e, s):
    """A fix to one of our own apps reaches whoever has it already (lib/renew.ts): after an update its page is the newest one, with their
    name, their colours and their switched-off parts in it and all they saved untouched. One changed with AI, one the AI wrote and one
    that is open at that moment stay as they are."""
    if s != SIZES[0]:
        return None
    old = lambda name: subprocess.run(['git', '-C', str(ROOT), 'show', f'cf217e5:kit/models/{name}.html'], capture_output=True, text=True, check=True).stdout.strip()  # 0.86.0
    plain, water = old('sleep'), old('water')
    # As the iPhone app carries it (vite.config.ts): without the names of others, and without what that version has switched off.
    newest = lambda name: re.sub(r'[ \t]*/\*lines>\*/[\s\S]*?/\*<lines\*/\n?|[ \t]*<!--lines>-->[\s\S]*?<!--<lines-->\n?', '', re.sub(r'\nMODEL:[^\n]*-->', '\n-->', model(name))).strip()
    ok(plain != model('sleep').strip() and water != model('water').strip(), 'the pages of 0.86.0 are the ones of today, so this shows nothing')
    look = 'bg:#1a1030;surface:#2a1c48;surface2:#2a1c48;ink:#f4effc'
    theirs = (water.replace('<title>Water</title>', '<title>Mum’s water &amp; tea</title>').replace('<!-- NAME: Water\n', '<!-- NAME: Mum’s water & tea\n').replace('PALETTE: #eef7fc, #1e8fd6, #ffffff, #0e2a3d, #5fd0f0', 'PALETTE: #1a1030, #ff8a5c, #2a1c48, #f4effc, #5fd0f0')
              .replace('content="#eef7fc"', 'content="#1a1030"').replace('data-seed="#1e8fd6" data-mood="light"', 'data-seed="#ff8a5c" data-mood="dark"').replace(' data-kit="1">', f' data-kit="1" data-off="caffeine challenges" data-pin-dark="{look}">', 1))
    before = theirs.replace(' data-off="caffeine challenges"', '')  # the page kept for Undo: theirs, before they switched two parts off
    changed = plain.replace('Score your sleep each night', 'Your nights, by Claude')
    ok(changed != plain, 'the test changed nothing in the page')
    saved = {'sleep:v1': {'goal': 480, 'nights': [{'d': '2026-12-20', 'in': 1380, 'out': 420}]}}
    own = app('<h1>Words</h1>', '', 'Words')
    w = Phone(b, e, s).plant([('sl1', 'Sleep', plain), ('wa1', 'Mum’s water & tea', theirs), ('ch1', 'Sleep', changed), ('ai1', 'Words', own), ('op1', 'Sleep', plain)], [['d:sl1', saved], ['app-prev:wa1', before], ['app-prev:ch1', plain]], hash='t/op1')
    w.wait(3500)
    ok(w.read('app:sl1') == newest('sleep'), 'our own app still has the page of the version before')
    got, now = w.read('app:wa1'), newest('water')
    ok(got != theirs, 'an app with their own name and look was left as it was')
    for bit, what in ((f'data-pin-dark="{look}"', 'the look they picked'), ('data-seed="#ff8a5c"', 'the colour they picked'), ('data-mood="dark"', 'dark'), ('data-off="caffeine challenges"', 'the parts they switched off'), ('<title>Mum’s water &amp; tea</title>', 'its name'),
                      ('NAME: Mum’s water & tea\n', 'its name in the note'), ('PALETTE: #1a1030, #ff8a5c', 'its colours in the note'), ('content="#1a1030"', 'the colour of the top bar')):
        ok(got.count(bit) == 1, f'the newest page lost {what}, or has it {got.count(bit)} times')
    ok(got.split('<script type="application/json"')[1] == now.split('<script type="application/json"')[1], 'the rest of the page is not the newest one')
    ok(w.read('app:ch1') == changed and w.read('app:ai1') == own, 'an app that an AI wrote or changed was touched')
    ok(w.read('app:op1') == plain, 'the page of an app was changed while it was open')
    ok(before != theirs and w.read('app-prev:wa1') == got.replace(' data-off="caffeine challenges"', ''), 'Undo would put the page of the version before back')
    ok(w.read('app-prev:ch1') == newest('sleep'), 'undoing a change made with AI would put our page of the version before back')
    ok(w.read('d:sl1') == saved and w.read('app-prev:sl1') is None, 'what they saved was touched, or there is something to undo that they never did')
    w.go('')
    w.page.reload()
    w.page.wait_for_selector('.scr', timeout=15000)
    w.wait(3500)
    ok(w.read('app:op1') == newest('sleep'), 'the one that was open is not the newest the next time either')
    ok(w.read('app:wa1') == got, 'a second start changed it again')
    f = w.enter('wa1')
    ok('Mum’s water & tea' in f.evaluate('document.title'), 'it does not open')
    return w


def t_cover(b, e, s):
    """20: a journal with a PIN is a plain page among the open apps. The shell puts it there (Cover in ios/App/App/Feel.swift) once our page
    has said that the open app has one, and only one of our own apps may say so."""
    if s != SIZES[0]:
        return None
    old = re.sub(r'(id="ui-features"[^>]*>\s*\[)', r'\1{"id": "lock", "label": "PIN lock", "say": "Keep your journal private with a 4-digit PIN", "icon": "lock", "hide": "#s-lock-sec"},', model('journal'), count=1)
    old = old.replace('if (!S.lock) return;', "if (!S.lock || !UI.on('lock')) return;").replace('var on = !!S.lock;', "var on = !!S.lock && UI.on('lock');").replace('<html', '<html data-off="lock"', 1)
    liar = app('<h1>Words</h1>', "host.cover(true);parent.postMessage({__host:1,op:'cover',v:true},'*')", 'Words')
    w = Phone(b, e, s).plant([('jour1', 'Journal', model('journal')), ('jour2', 'Diary', model('journal')), ('jour3', 'Old Journal', old), ('lies1', 'Words', liar)], [[k, {'journal:v1': {'lock': '1a2b3c', 'entries': []}}] for k in ('d:jour1', 'd:jour3')])
    ok('"id": "lock"' not in model('journal') and old.count('UI.on(\'lock\')') >= 1 and 'data-off="lock"' in old, 'the older journal this test makes is not one')
    told = lambda: [c[1].get('on') for c in w.calls('EverythingAllows.cover')]
    w.enter('jour1')
    ok(told() == [True], f'with a PIN on, the shell heard {told()}')
    w.go('')
    ok(told() == [True, False], f'when the journal was left, the shell heard {told()}')
    w.enter('jour2')
    # Made before 30 December, with the lock switched off in Customise: a PIN that was set holds, and Customise has no such switch.
    f = w.enter('jour3')
    w.page.locator('.hb-change').click()
    w.wait(700)
    ok(not w.page.locator('.cu .aq-tile', has_text=re.compile('lock', re.I)).count(), 'Customise can switch the lock off, above a locked journal')
    ok(f.locator('#lock').is_visible(), 'the journal with a PIN is not locked')
    looks.close(w.page)
    n = len(told())
    w.go('')
    w.enter('lies1')
    ok(told() == [True, False, True, False], f'a journal with no PIN and an app the AI wrote made it {told()}')
    swift = (ROOT / 'ios/App/App/SceneDelegate.swift').read_text()
    ok('sceneWillResignActive' in swift and 'Cover.put(over: window)' in swift and 'Cover.takeOff()' in swift, 'the shell no longer puts the cover on, or takes it off')
    return w


def t_stars(b, e, s):
    """The star review: only a goal met in an app used on three days leads to it. The win takes the screen, stands still for two seconds, and then
    Apple's own box is asked for, once for a version. Nothing of ours speaks of stars or reviews (Apple's 5.6.1)."""
    if s != SIZES[0]:
        return None
    page = app('<h1 id="n" style="display:inline-block;margin:120px 60px 40px">8,000</h1><button id="go">Walk</button>', "document.getElementById('go').onclick=()=>{const r=document.getElementById('n').getBoundingClientRect();parent.postMessage({__host:1,op:'moment',id:'m1',v:'reached',r:[r.left,r.top,r.width,r.height],c:'#1c7ed6',t:'8,000'},'*')}", 'Steps')
    old = [(datetime.date.today() - datetime.timedelta(days=d)).strftime('%a %b %d %Y') for d in (5, 2)]
    w = Phone(b, e, s).plant([('new1', 'Water', page), ('old1', 'Steps', page), ('old2', 'Habits', page)], [['stars', {'days': {'old1': old, 'old2': old, 'new1': []}}]], settings={'age': 'adult'})
    asked = lambda: [c[2] for c in w.calls('EverythingShell.stars')]
    w.enter('new1').locator('#go').click()
    w.page.locator('.mo-ring').wait_for(timeout=4000)
    ok(not w.page.locator('.wn').count(), 'the first day in an app already gets the whole screen, and Apple is asked')
    w.go('')
    w.enter('old1').locator('#go').click()
    w.page.locator('.wn').wait_for(timeout=4000)
    t0 = w.page.evaluate('performance.now()')
    said = w.page.locator('.wn').inner_text()
    ok('8,000' in said and 'Goal met' in said and 'Steps' in said, f'the win says {said!r}')
    ok(not re.search('star|review|rat(e|ing)|enjoy', said, re.I) and not w.page.locator('.wn button').count(), f'the win speaks of the review: {said!r}')
    w.page.wait_for_function("__calls.some((c) => c[0] === 'EverythingShell.stars')", timeout=9000)
    ok(asked()[0] - t0 > 2000 and w.page.locator('.wn').count(), f'Apple was asked {round(asked()[0] - t0)} ms after the win, or when it had gone')
    w.page.locator('.wn').wait_for(state='detached', timeout=5000)
    w.go('')
    w.enter('old2').locator('#go').click()
    w.page.locator('.mo-ring').wait_for(timeout=4000)
    ok(len(asked()) == 1, f'Apple was asked {len(asked())} times by one version')
    return w


def t_web(b, e, s):
    """The web link has none of it: the same page round an app as before but for nothing picking up, and no phone in it."""
    if s != SIZES[0] or not WEB.exists():
        return None
    w = Phone(b, e, s, site=SITE.replace('index.html', 'web/index.html'), phone=False)
    w.page.goto(w.site.replace('index.html', 'privacy.html'))
    page = app('<div style="padding-bottom:env(safe-area-inset-bottom)">x</div>', '', 'Words')
    w.page.evaluate(STORE, [['settings', {'invite': 't-link', 'seen': True, 'help': 'no', 'track': False, 'sound': False}], ['tools', [tool('aiapp1', 'Words')]], ['app:aiapp1', page], ['app-font:aiapp1', 'departure']])
    w.page.goto(w.site + '?i=t-link#/t/aiapp1')
    upto(w, '.ap-frame')
    w.wait(600)
    doc = w.page.locator('.ap-frame').get_attribute('srcdoc')
    ok('env(safe-area-inset-bottom)' in doc and "post('buzz'" not in doc and '/web/fonts/departure-400.woff2' in doc and '-webkit-touch-callout:none' in doc, 'the page round an app changed on the web link')
    ok(w.page.evaluate("[document.documentElement.hasAttribute('data-native'), document.querySelector('meta[name=viewport]').content]") == [False, 'width=device-width, initial-scale=1, viewport-fit=cover'], 'the web link thinks it is the phone')
    w.swipe(w.inner())
    ok('t/aiapp1' in w.page.evaluate('location.hash'), 'a swipe from the edge moved the web link: the browser has its own')
    ok(w.read('app-top:aiapp1') is None and w.read('wish-now') is None, 'the web link keeps what only the phone needs')
    return w


def t_late(b, e, s):
    """A page that is stopped before a change has reached its file (a third of a second at most): the change is still there at the next
    start, and what was removed stays removed. The older file used to win, and an app just made was gone from the library."""
    if s != SIZES[0]:
        return None
    w = Phone(b, e, s).plant([('one1', 'First', app('<h1>First</h1>', '', 'First')), ('two2', 'Second', app('<h1>Second</h1>', '', 'Second'))])
    both = w.read('tools')
    ok(len(both) == 2, f'{len(both)} apps to begin with')
    # The files are as they were a moment ago: without the second app, and with a note that has been removed since.
    w.page.evaluate("""([one, note]) => { const k = Object.keys(localStorage).find((x) => localStorage.getItem(x).includes('tools.json')); const a = JSON.parse(localStorage.getItem(k)); a['tools.json'] = JSON.stringify(one);
      a['note1.json'] = JSON.stringify(note); localStorage.setItem(k, JSON.stringify(a)); localStorage.setItem('ea-late', JSON.stringify(['tools', 'note1'])); }""", [both[:1], 'old'])
    w.page.reload()
    w.page.wait_for_selector('.h-ban')
    w.wait(900)
    ok([t['id'] for t in w.read('tools')] == ['one1', 'two2'] and w.page.locator('.h-ban').count() == 2, 'an app made just before the page was stopped is gone')
    files = w.page.evaluate("() => { const k = Object.keys(localStorage).find((x) => localStorage.getItem(x).includes('tools.json')); return JSON.parse(localStorage.getItem(k)); }")
    ok(len(json.loads(files['tools.json'])) == 2 and 'note1.json' not in files, 'the files were not brought up to date')
    ok(w.page.evaluate("localStorage.getItem('ea-late')") is None, 'the note of what is late stays')


def t_list(b, e, s):
    """The file that lists the apps cannot be read, and iOS has cleared the web view's own copy: every app is still in the library, from the list's second
    copy, and without that from the apps' own files (the overseer, 2 January 2027: it opened empty, and the next app made wrote over the old list)."""
    if s != SIZES[0]:
        return None
    both = [('one1', 'First', app('<h1>First</h1>', '', 'First')), ('two2', 'Second', app('<h1>Second</h1>', '', 'Second'))]
    for what in ('the list', 'the list and its copy'):
        w = Phone(b, e, s).plant(both)
        w.wait(1200)
        w.page.goto(w.site.replace('index.html', 'privacy.html'))
        w.page.evaluate("""async (both) => { const a = JSON.parse(localStorage.getItem('__files')); for (const k of ['tools.json', ...(both ? ['tools-twin.json'] : [])]) a[k] = String(a[k]).slice(0, 40);
          localStorage.setItem('__files', JSON.stringify(a)); localStorage.removeItem('ea-late');
          const db = await new Promise((r) => { const q = indexedDB.open('keyval-store'); q.onsuccess = () => r(q.result); }); await new Promise((r) => { const t = db.transaction('keyval', 'readwrite'); t.objectStore('keyval').clear(); t.oncomplete = r; }); db.close(); }""", 'copy' in what)
        w.page.goto(w.site + '#/')
        w.page.wait_for_selector('.h-ban', timeout=9000)
        w.wait(900)
        files = w.page.evaluate("JSON.parse(localStorage.getItem('__files'))")
        ok(sorted(t['name'] for t in json.loads(files['tools.json'])) == ['First', 'Second'] and w.page.locator('.h-ban').count() == 2, f'{what} unreadable: an app is gone from the library')
        ok(len(json.loads(files['tools.json'])) == 2 and files['tools.json'] == files['tools-twin.json'], f'{what} unreadable: it is not put right in the files')


def t_photos(b, e, s):
    """An app with many photos (28 December 2026): they are in files of their own, and they are all there when iOS has cleared what the web view
    kept, when the page was stopped before they reached their files, and when the phone would not write (it says so)."""
    if s != SIZES[0]:
        return None
    page = app('<h1>Photos</h1>', "const pic = (n) => 'data:image/jpeg;base64,' + (n + 'x').repeat(9000).slice(0, 9000);", 'Photos')
    w = Phone(b, e, s).plant([('one1', 'Photos', page)])
    f = w.enter('one1')
    whole = "(async () => { const v = await host.get('all'); return v ? v.filter((x, i) => x.thumb === pic(i)).length : -1; })()"
    ok(f.evaluate("host.set('all', Array.from({ length: 60 }, (_, i) => ({ id: i, thumb: pic(i) })))") is True, 'sixty photos do not fit')
    w.wait(2500)
    files = w.page.evaluate("Object.entries(JSON.parse(localStorage.getItem('__files'))).map(([k, v]) => [decodeURIComponent(k), v.length])")
    size = dict(files)
    ok(size.get('d:one1.json', 1e9) < 10000 and sum(v for k, v in size.items() if k.startswith('dp:one1:')) > 500000, f'the photos are not in a file of their own: {size}')
    # iOS clears what the web view kept: the files have everything.
    clear = """async () => { const db = await new Promise((r) => { const q = indexedDB.open('keyval-store'); q.onsuccess = () => r(q.result); }); await new Promise((r) => { const t = db.transaction('keyval', 'readwrite'); t.objectStore('keyval').clear(); t.oncomplete = () => r(); }); db.close(); }"""
    w.page.evaluate(clear)
    w.page.reload()
    w.wait(1500)
    f = w.enter('one1')
    ok(f.evaluate(whole) == 60, f'photos are lost when iOS clears the web view: {f.evaluate(whole)} of 60')
    # Stopped before the files were written: they are as they were, and the note says what is late.
    before = w.page.evaluate("localStorage.getItem('__files')")
    f.evaluate("(async () => { const v = await host.get('all'); v.push({ id: 60, thumb: pic(60) }); await host.set('all', v); })()")
    w.wait(2500)
    w.page.goto(w.site.replace('index.html', 'privacy.html'))  # a page that writes nothing as it goes
    w.page.evaluate("(old) => { localStorage.setItem('__files', old); localStorage.setItem('ea-late', JSON.stringify(['d:one1'])); }", before)
    w.page.goto(w.site + '#/')
    w.wait(1500)
    f = w.enter('one1')
    ok(f.evaluate(whole) == 61, f'the last photo is lost when the page is stopped: {f.evaluate(whole)} of 61')
    # The phone is full: the person is told.
    w.page.evaluate("(() => { const real = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (k === '__files') throw new Error('no space'); return real.call(this, k, v); }; })()")
    f.evaluate("host.set('more', 1)")
    w.wait(1500)
    ok('Your phone is full' in w.page.evaluate('document.body.innerText'), 'the phone would not keep it, and nobody was told')
    return w


def t_busy(b, e, s):
    """A page that froze can still hold the browser's own store when a new one is put in its place, and then that store never answers. The new page
    opens all the same, with everything there, out of the files (23 December 2026: a simulated iPhone stood on the first picture for good)."""
    if s != SIZES[0]:
        return None
    w = Phone(b, e, s).plant([('one1', 'First', app('<h1>First</h1>', '', 'First'))])
    w.wait(900)
    other = w.ctx.new_page()
    other.goto(w.site.rsplit('/', 1)[0] + '/privacy.html')
    held = other.evaluate("""() => new Promise((ok) => { const q = indexedDB.open('keyval-store'); q.onsuccess = () => { const o = q.result.transaction('keyval', 'readwrite').objectStore('keyval'); let n = 0;
      const again = () => { const r = o.get('x'); r.onsuccess = () => { if (++n === 5) ok(true); again(); }; }; again(); }; q.onerror = () => ok(false); })""")
    ok(held, 'the store could not be held')
    t0 = time.time()
    w.page.reload(wait_until='commit')
    w.page.wait_for_selector('.h-ban', timeout=15000)
    ok(w.page.locator('.h-ban').count() == 1 and time.time() - t0 < 12, 'the library is not there')
    other.close()


def t_opening(b, e, s):
    """The first second (his recording of 29 December 2026: black, then the library half drawn, stuck, and two leaps). The shell's mark lies over the page
    (ios/App/App/Opening.swift) until our page says that its first screen is drawn, and where its full stop is. By then every card is wholly there."""
    w = Phone(b, e, s)
    w.page.add_init_script("""if (window === top) { window.__first = []; const look = () => { const c = [...document.querySelectorAll('.h-bans > .h-ban')];
      if (c.length) window.__first.push(c.map((x) => +getComputedStyle(x).opacity)); if (window.__first.length < 30) requestAnimationFrame(look); }; requestAnimationFrame(look); }""")
    w.plant([(f'app{i}', n, model(n)) for i, n in enumerate(('todo', 'water', 'budget'))])
    w.wait(1500)
    told = w.calls('EverythingAllows.opened')
    ok(len(told) == 1, f'the shell was told {len(told)} times that the first screen is there')
    r = w.page.evaluate("() => { const e = document.querySelector('.h-brand > i'), r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, d: r.width, seen: getComputedStyle(e).visibility }; }")
    at = told[0][1]
    ok(all(abs(at.get(k, -99) - r[k]) < 1 for k in 'xyd'), f'the full stop flies to {at}, and ours is at {r}')
    ok(all(0 <= at.get(k, -1) <= 255 for k in 'rgb'), f'it has no colour: {at}')
    ok(r['seen'] == 'visible', 'our own full stop is still hidden once the other has landed')
    first = w.page.evaluate('window.__first')
    ok(first and all(o == 1 for f in first for o in f), f'the cards are not wholly there in the first pictures: {first[:3]}')
    # A shell that does not know it: our full stop is seen all the same.
    w.go('you')
    w.go('')
    ok(len(w.calls('EverythingAllows.opened')) <= 1, 'told again later')
    return w


def t_behind(b, e, s):
    """The keyboard for a box in a sheet moves the sheet and nothing behind it, and no word of the sheet is read through the page's (the same recording)."""
    w = Phone(b, e, s).plant([(f'app{i}', n, model(n)) for i, n in enumerate(('todo', 'water', 'budget'))])
    p = w.page
    w.go('you')
    p.wait_for_selector('.y2')
    w.wait(900)
    foot = lambda: p.evaluate("() => ['.y2', '.y2 button'].map((q) => document.querySelector(q)).filter(Boolean).map((x) => { const r = x.getBoundingClientRect(); return [Math.round(r.top), Math.round(r.bottom)]; })")
    was = foot()
    ok(was, 'You has nothing to look at')
    p.evaluate("""() => { window.__through = []; const look = () => { const x = document.querySelector('.k-sheet-wrap'); if (x) { const s = x.querySelector('.k-sheet'); window.__through.push([+getComputedStyle(x).opacity * +getComputedStyle(s).opacity, Math.max(...[...s.children].map((c) => +getComputedStyle(c).opacity))]); }
      if (window.__through.length < 20) requestAnimationFrame(look); }; look(); }""")
    p.get_by_role('button', name='Send feedback').tap()
    p.wait_for_selector('.k-sheet textarea')
    p.locator('.k-sheet textarea').focus()
    p.evaluate("__fire('Keyboard.keyboardWillShow', { keyboardHeight: 320 })")
    w.wait(700)
    ok(foot() == was, f'the page moved behind the sheet: {was}, now {foot()}')
    t = p.evaluate("() => { const r = document.querySelector('.k-sheet').getBoundingClientRect(), b = [...document.querySelectorAll('.k-sheet .k-slab')].pop().getBoundingClientRect(); return [Math.round(r.top), Math.round(b.bottom), innerHeight]; }")
    ok(t[0] >= 0 and t[1] <= t[2] - 320, f'the sheet or its button is under the keyboard: {t}')
    # The sheet is there first, in a moment, and only then its words (0.108.0; until then it came down over the clock, as a whole).
    ok(all(o > 0.8 or words < 0.35 for o, words in p.evaluate('window.__through')), f"the sheet's words are read through the page's: {p.evaluate('window.__through')}")
    p.locator('.k-sheet [aria-label="Close"]').tap()
    w.wait(120)
    ok(foot() == was, f'the page moved as the sheet went: {was}, now {foot()}')
    p.evaluate("__fire('Keyboard.keyboardWillHide')")
    w.wait(500)
    ok(foot() == was and not p.evaluate("document.documentElement.hasAttribute('data-kbs')"), 'the page is not back as it was')
    return w


# Every picture of a move: where the parts of the first screen are seen, and what moves. The show's own things that bob are not looked at.
SEEN = r"""() => { window.__seen = []; window.__go = true; const box = (q) => { const e = document.querySelector(q); if (!e) return null; const r = e.getBoundingClientRect(); return [+r.top.toFixed(1), +r.bottom.toFixed(1)]; };
  // Looked at once the page has answered to its new sizes (a watcher of sizes of our own, heard after the page's), just before the picture is painted.
  const probe = document.body.appendChild(document.createElement('i')); probe.style.cssText = 'position:fixed;left:0;top:0;height:1px;visibility:hidden'; let n = 0;
  new ResizeObserver(() => window.__go && window.__seen.push({ t: performance.now(), name: box('.h-brand'), phone: box('.ri-phone'), words: box('.h-make'), box: box('.h-ask .h-box'), app: box('#app'), clear: +getComputedStyle(document.querySelector('.ri') || document.body).opacity, wide: document.querySelector('.h-make') && document.querySelector('.h-make').offsetTop,
    how: document.getAnimations().filter((a) => a.playState === 'running' && (a.transitionProperty === 'bottom' || a.transitionProperty === 'height')).length, vt: document.documentElement.dataset.vt || '' })).observe(probe);
  const f = () => { if (!window.__go) return probe.remove(); probe.style.width = 1 + (++n % 2) + 'px'; requestAnimationFrame(f); }; requestAnimationFrame(f); }"""


def film(w, js, ms=700):
    w.page.evaluate(SEEN)
    w.page.evaluate(js)
    w.wait(ms)
    return w.page.evaluate('() => { window.__go = false; return window.__seen; }')


def t_typing(b, e, s):
    # A machine that drops pictures shows a leap that is not one; a real one is there every time.
    for go in (1, 2, 3):
        try: return typed(b, e, s)
        except AssertionError:
            if go == 3: raise


def typed(b, e, s):
    """The first screen while the keyboard comes and goes (30 December 2026): the words leapt 136 points in one picture before anything moved, the page was laid
    out again at every picture, and the phone hung over the name. Now it is laid out once and goes there by place alone, from where it is seen, also half way."""
    w = Phone(b, e, s)
    w.ctx.add_init_script("Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false })")
    w.plant([])
    w.wait(900)
    K = KEYS.get(s[0], 300)
    # The first time of all, on a phone that has never had the keyboard up (2 January 2027, the film of a walk): the box goes up with the touch as well.
    at = [f['words'][0] for f in film(w, f"document.querySelector('.h-start .h-box').focus(); setTimeout(() => __fire('Keyboard.keyboardWillShow', {{ keyboardHeight: {K} }}), 300)", 280)]
    w.wait(700)
    rest = w.page.evaluate("document.querySelector('.h-start .h-make').getBoundingClientRect().top")
    ok(at[0] - rest > 100 and at[-1] - rest < 0.35 * (at[0] - rest), f'the first time of all the box waits for word of the keyboard: {at[:3]} to {at[-1]}, and it belongs at {rest}')
    w.page.evaluate("document.activeElement.blur(); __fire('Keyboard.keyboardWillHide')")
    w.wait(900)
    up = f"document.querySelector('.h-start .h-box').focus(); __fire('Keyboard.keyboardWillShow', {{ keyboardHeight: {K} }})"
    down = "document.activeElement.blur(); __fire('Keyboard.keyboardWillHide')"
    for what, js, way in (('up', up, -1), ('down', down, 1), ('up and down again half way', f"{up}; setTimeout(() => {{ {down} }}, 110)", 0)):
        got = [f for f in film(w, js) if f['words']]
        at = [f['words'][0] for f in got]
        total = max(at) - min(at)
        ok(total > (100 if way else 25) and len(got) > 8, f'{what}: the words did not move: {at[:6]}')
        # From one picture to the next no further than the curve goes in the time between them (its steepest is under three times the even pace).
        for a, z in zip(got, got[1:]):
            far, ms = abs(z['words'][0] - a['words'][0]), z['t'] - a['t']
            ok(far <= total * min(1, (ms + 17) / 250 * 3) + 2, f'{what}: the words leap {far:.0f} of {total:.0f} points in {ms:.0f} ms: {at}')
        if way: ok(all((z - a) * way >= -1 for a, z in zip(at, at[1:])), f'{what}: the words go back on their way: {at}')
        ok(not any(f['how'] for f in got), f'{what}: the page is laid out again while it moves')
        ok(len({f['wide'] for f in got}) <= 3, f'{what}: the words were given {len({f["wide"] for f in got})} places, not one')
        # (A phone that is more than half gone, or not yet half there, is passed by the words: it goes and comes by itself since 31 December 2026.)
        over = [f for f in got if f['clear'] > 0.4 and (f['phone'][1] > f['words'][0] + 8 or (f['phone'][1] - f['phone'][0] > 40 and f['phone'][0] < f['name'][1] - 8))]
        ok(not over, f'{what}: the phone lies over the name or the words: {over[:2]}')
        ok(all(f['app'][1] == s[1] for f in got), f'{what}: bare paper shows where the keyboard is not yet')
    # The word of the keyboard comes after the keyboard (Julian's recording, 1 January 2027: it covered the box, which then climbed out): the page goes with the touch.
    w.wait(300)
    at = [f['words'][0] for f in film(w, f"document.querySelector('.h-start .h-box').focus(); setTimeout(() => __fire('Keyboard.keyboardWillShow', {{ keyboardHeight: {K} }}), 300)", 280)]
    ok(at[0] - at[-1] > 60, f'the box waits for word of the keyboard: {at[:3]} to {at[-1]}')
    w.wait(200)
    w.page.evaluate(down)
    w.wait(900)
    # And when no keyboard comes (one of their own on an iPad), the page comes back down.
    at = [f['words'][0] for f in film(w, "document.querySelector('.h-start .h-box').focus()", 1400)]
    ok(w.page.evaluate("getComputedStyle(document.documentElement).getPropertyValue('--kb')") == '0px', 'room is kept for a keyboard that never came')
    return w


def t_pressed(b, e, s):
    """The send button pressed with the keyboard up (30 December 2026): it went down in the middle of the slide, and the next screen was laid out again at every
    picture of it. Now it goes at once, under a page that stands still, and the next screen has the whole height from its first picture."""
    w = Phone(b, e, s, lambda which, body: {'ok': True, 'key': True, 'ai': True} if which == 'ai' else ...)
    w.ctx.add_init_script("Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false })")
    w.plant([])
    w.page.locator('.h-start .h-box').focus()
    w.keyboard(KEYS.get(s[0], 300))
    w.page.fill('.h-start .h-box', 'a log of the books I read')
    w.wait(900)
    w.page.evaluate("document.querySelector('.h-start .h-box').addEventListener('blur', () => setTimeout(() => __fire('Keyboard.keyboardWillHide'), 60))")
    got = film(w, "document.querySelector('.h-send').click()", 3500)
    still = [f['words'][0] for f in got if f['words'] and not f['vt']]
    ok(still and max(still) - min(still) < 1, f'the first screen moves under the button: {still[:12]}')
    new = [f['app'][1] for f in got if not f['words']]
    ok(new and min(new) == s[1], f'the next screen grows while it slides in: {sorted(set(new))[:8]}')
    ok(w.page.evaluate("getComputedStyle(document.documentElement).getPropertyValue('--kb')") == '0px' and not w.page.evaluate("document.documentElement.hasAttribute('data-kb')"), 'the room for the keyboard stays once it has gone')
    return w


def t_agestep(b, e, s):
    """The age question (30 December 2026): its two steps and the first screen were cut together, "One moment" flashed up, and the first screen's phone was
    empty and black in its first picture. Each slides in as a screen does, and the phone comes full."""
    w = Phone(b, e, s)
    w.ctx.add_init_script("""Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false }); window.__kinds = []; const go = document.startViewTransition && document.startViewTransition.bind(document);
      if (go) document.startViewTransition = (f) => { window.__kinds.push(document.documentElement.dataset.vt); return go(f); };
      window.__said = []; addEventListener('DOMContentLoaded', () => new MutationObserver(() => { const h = document.querySelector('.age h1'); if (h) window.__said.push(h.textContent); }).observe(document.body, { childList: true, subtree: true, characterData: true }));""")
    w.plant([], settings={'age': '', 'seen': False})
    tap = lambda words: (w.page.get_by_role('button', name=words, exact=True).click(), w.wait(900))
    tap('18 or over')
    tap('No, change it')
    ok(w.page.locator('h1').inner_text() == 'How old are you?', 'it does not go back to the question')
    tap('18 or over')
    w.page.wait_for_selector('.h-start')
    ok(w.page.evaluate('window.__kinds') == ['push', 'pop', 'push'], f'the steps move as {w.page.evaluate("window.__kinds")}')
    ok('One moment' not in w.page.evaluate('window.__said'), '“One moment” flashes up with nothing to wait for')
    ok(w.read('settings')['age'] == 'adult', 'the answer is not kept')
    return w


def t_letgo(b, e, s):
    """A card that was held and is let go of stays where it is: it went out, left a hole for an eighth of a second and came up again (the same recording)."""
    w = Phone(b, e, s).plant([(f'app{i}', n, model(n)) for i, n in enumerate(('todo', 'water', 'budget'))])
    p = w.page
    p.wait_for_selector('.h-ban')
    w.wait(900)
    p.evaluate("""() => { const x = document.querySelectorAll('.h-bans > .h-ban')[1]; window.__card = x; x.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: 60, clientY: 300 })); }""")
    if not p.locator('.h-hold').count():
        r = p.locator('.h-bans > .h-ban').nth(1).bounding_box()
        p.evaluate("([x, y]) => { const e = document.elementFromPoint(x, y); e.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerId: 1, isPrimary: true, pointerType: 'touch', clientX: x, clientY: y })); }", [r['x'] + 60, r['y'] + 30])
        w.wait(900)
    ok(p.locator('.h-hold').count(), 'the menu did not come up')
    p.evaluate("() => { window.__seen = []; const look = () => { window.__seen.push(+getComputedStyle(window.__card).opacity); if (window.__seen.length < 60) requestAnimationFrame(look); }; look(); document.querySelector('.h-hold').click(); }")
    w.wait(1300)
    ok(not p.locator('.h-hold').count(), 'the menu did not go')
    ok(min(p.evaluate('window.__seen')) == 1, f"the card went out as it was let go of: {min(p.evaluate('window.__seen'))}")
    return w


TESTS = {k[2:]: v for k, v in list(globals().items()) if k.startswith('t_')}


def main():
    ok((DIST / 'index.html').exists(), f'no build in {DIST}: VITE_NATIVE=1 npx vite build --outDir {DIST}')
    handler = functools.partial(Quiet, directory=str(DIST))
    if not WEB.exists():
        print(f'no web build in {WEB}: npx vite build --outDir {WEB}  (what must not change on the web link is not looked at)')
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', PORT), handler)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    bad = ran = 0
    with sync_playwright() as pw:
        for e in ENGINES:
            browser = getattr(pw, e).launch()
            for n, s in enumerate(SIZES):
                if n:  # a browser of its own for each size
                    browser.close(); browser = getattr(pw, e).launch()
                for k, t in TESTS.items():
                    if ONLY and k not in ONLY:
                        continue
                    t0, w, why = time.time(), None, ''
                    ran += 1
                    # In the cloud the page's own process dies now and then in WebKit after many pages in one browser, on another test each time that was
                    # looked at (30 December 2026). So that is said, and the test is run once more in a fresh browser. Dead twice is a fault: an iPhone ends heavy pages too.
                    for go in (1, 2):
                        w, why = None, ''
                        try:
                            w = t(browser, e, s)
                            errs = w.page.evaluate('window.__errs || []') if w else []
                            if errs:
                                why = 'errors on the page: ' + ' | '.join(errs[:3])
                            elif w and w.strangers:
                                why = 'something asked for an address outside: ' + w.strangers[0]
                        except Exception as x:
                            said_, _, log = str(x).partition('Call log:')
                            why = (said_.strip()[:600] or repr(x)) + (' | ' + ' '.join(log.split())[:300] if log else '')
                            # Which line, and whether the browser itself is still there: a page that closes by itself (twice in the cloud, 29 December 2026) says neither.
                            lines = [f.lineno for f in traceback.extract_tb(x.__traceback__) if f.filename.endswith('native.py')]
                            why += f' | at lines {lines}, browser {"there" if browser.is_connected() else "gone"}, pages {[pg.is_closed() for c in browser.contexts for pg in c.pages]}'
                        for r in w.held if w else ():  # let go before the page closes
                            try:
                                r.abort()
                            except Exception:
                                pass
                        if why:  # what stood there instead: an app opened straight from another stayed empty now and then, in WebKit only (29 December 2026)
                            for c in browser.contexts:
                                for pg in c.pages:
                                    try:
                                        why += ' | page ' + pg.evaluate("""() => JSON.stringify({at: location.hash, vt: document.documentElement.dataset.vt || '', hid: document.hidden, errs: (window.__errs || []).slice(0, 3),
                                            up: [...document.querySelectorAll('.scr, .ap-hosted, .ap-wrap, .ap-last, .ap-frame, .k-empty')].map((e) => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return [e.className, Math.round(r.width) + 'x' + Math.round(r.height), s.visibility, s.display, e.classList.contains('k-empty') ? e.textContent.slice(0, 80) : ''].join(' ') }).slice(0, 12)})""")[:1500]
                                    except Exception as x:
                                        why += ' | page says nothing: ' + str(x)[:80]
                        if go == 2 or 'page says nothing' not in why or 'closed' not in why:
                            break
                        print(f'died {e:8} {s[0]}x{s[1]:<5} {k:9} {why[:400]}', flush=True)
                        try:
                            browser.close()
                        except Exception:
                            pass
                        browser = getattr(pw, e).launch()
                    bad += bool(why)
                    print(f"{'FAIL' if why else 'ok  '} {e:8} {s[0]}x{s[1]:<5} {k:9} {time.time() - t0:5.1f}s  {why}", flush=True)
                    for c in browser.contexts:
                        try:
                            c.close()
                        except Exception:
                            pass
            browser.close()
    print(f'NATIVE {ran} test(s): {bad} failed')
    print('EXIT', 1 if bad else 0)
    os._exit(1 if bad else 0)


if __name__ == '__main__':
    main()
