"""The App Store version's own screens round a mini app (22 December 2026): rows 1.5, 1.6, 2.6, 3.1, 3.2, 3.3, 3.5, 7.2 and 8.3 of
tests/launch.md, tried in a browser on the built app with every server stood in for.

  python3 tests/sheets.py                 everything (needs a build in dist/, or DIST=...; about four minutes)
  python3 tests/sheets.py --only=list     parts whose name starts with this: list, safe, photo, once, beside, menu, report, blocked,
                                          refused, hold, repair, customise, undo, mic, laws, iphone, web
  python3 tests/sheets.py --shots=DIR     only saves a picture of every new screen, at two sizes, light and dark, with apps the AI really wrote
  python3 tests/sheets.py --engine=webkit in the iPhone's own engine
  DIST=/some/dist IOS=/some/dist-ios OLD=/a/dist/from/before python3 tests/sheets.py

IOS is the iPhone app's build (VITE_NATIVE=1); without one the part "iphone" is left out and says so. OLD is a build of the code
before these screens: with it, the part "web" checks that a tester on the web link sees the very same pictures as before.

Every address but our own is stopped, and what our server would say is played by the test: nothing here can reach the live app."""
import traceback
import functools, http.server, json, os, pathlib, re, socketserver, sys, threading, time
import looks

ROOT = pathlib.Path(__file__).resolve().parent.parent
DIST = pathlib.Path(os.environ.get('DIST', ROOT / 'dist'))
IOS = pathlib.Path(os.environ.get('IOS', ROOT / 'dist-ios'))
OLD = pathlib.Path(os.environ['OLD']) if os.environ.get('OLD') else None
PORT = int(os.environ.get('PORT', '8881'))
BASE = f'http://127.0.0.1:{PORT}/'
ONLY = next((a.split('=', 1)[1] for a in sys.argv if a.startswith('--only=')), '')
ENGINE = next((a.split('=', 1)[1] for a in sys.argv if a.startswith('--engine=')), 'chromium')
SHOTS = next((a.split('=', 1)[1] for a in sys.argv if a.startswith('--shots=')), '')
SE, PRO, PAD = (375, 667), (402, 874), (820, 1180)
EMAIL = re.search(r'mailto:([^"?]+)', (ROOT / 'public/support.html').read_text()).group(1)
bad, waits = [], []


def fault(where, what):
    bad.append(f'{where}: {what}')
    print(f'  FAULT {where}: {what}', flush=True)


def wait_for(where, what):
    """Something that is done, and shows once a line in a file that is not ours is in (reports/sheets.patch)."""
    waits.append(f'{where}: {what}')
    print(f'  WAITS {where}: {what}', flush=True)


BEFORE = 0  # how many faults there were when this part began


def say(line):
    """What a part found to be so: said only when it did find it so."""
    n = len(bad) - BEFORE
    print(f'{line.split(":")[0]}: {n} fault(s), above' if n else line, flush=True)


class Quiet(http.server.SimpleHTTPRequestHandler):
    """The web build at /, the iPhone build at /ios/, the one from before at /old/."""
    def log_message(self, *a): pass

    def translate_path(self, path):
        p = path.split('?')[0].split('#')[0]
        for at, d in (('/ios/', IOS), ('/old/', OLD)):
            if p.startswith(at) and d: return str(d / (p[5:] or 'index.html'))
        return super().translate_path(path)


class Server(socketserver.ThreadingTCPServer):
    allow_reuse_address = daemon_threads = True

    def handle_error(self, request, address):
        """A page that is closed while a file is on its way to it is not worth a line."""
        if not isinstance(sys.exc_info()[1], (BrokenPipeError, ConnectionResetError)): super().handle_error(request, address)


def serve():
    s = Server(('127.0.0.1', PORT), functools.partial(Quiet, directory=str(DIST)))
    threading.Thread(target=s.serve_forever, daemon=True).start()


def page_of(name):
    """One of our own ready-made apps, as it comes in the build."""
    return (ROOT / 'kit' / 'models' / f'{name}.html').read_text()


def app(body='', script='', name='Plant Diary', colours='#f3f7ec, #3b7d3a, #1c2b17'):
    """An app the AI wrote, small."""
    bg, _, ink = [c.strip() for c in colours.split(',')]
    return (f'<!doctype html>\n<!-- NAME: {name}\nIDEA: What needs water, and when.\nSHORT: What needs water today\nPALETTE: {colours}\n-->\n<html lang="en"><head><meta charset="utf-8"><title>{name}</title></head>'
            f'<body style="font:17px/1.4 system-ui;margin:0;padding:12px 20px;background:{bg};color:{ink}">{body}<p>{"The fern by the window likes a little every few days, and the cactus once a month is plenty. " * 5}</p><script>{script}</script></body></html>')


NOW = int(time.time() * 1000)
# The Terms accepted, as they are on every phone once it has said its age (src/lib/terms.ts): without them no question about AI is a yes.
TERMS = ROOT / 'src/lib/terms.ts'
TERMS = {'v': re.search(r"TERMS_VERSION = '([^']+)'", TERMS.read_text()).group(1) if TERMS.exists() else '', 'at': NOW}
DAY = 86400000


def tool(id, name, days=0, given=None, wish='a plant diary'):
    return {'v': 1, 'id': id, 'def': 'app', 'name': name, 'look': {'hue': 'leaf', 'mode': 'auto', 'emoji': '✨', 'shape': 1}, 'made': NOW - days * DAY - 1000, 'a': {}, 'o': {'given': given or name}, 'cfg': {'kind': 'app', 'wish': wish}}


PUT = """(things) => new Promise((ok, no) => { const q = indexedDB.open('keyval-store'); q.onerror = () => no(q.error);
  q.onupgradeneeded = () => q.result.createObjectStore('keyval');
  q.onsuccess = () => { const t = q.result.transaction('keyval', 'readwrite'); for (const [k, v] of Object.entries(things)) t.objectStore('keyval').put(v, k); t.oncomplete = () => { q.result.close(); ok(); }; t.onerror = () => no(t.error); }; })"""
GET = """(key) => new Promise((ok, no) => { const q = indexedDB.open('keyval-store'); q.onerror = () => no(q.error);
  q.onsuccess = () => { const g = q.result.transaction('keyval').objectStore('keyval').get(key); g.onsuccess = () => { q.result.close(); ok(g.result === undefined ? null : g.result); }; g.onerror = () => no(g.error); }; })"""
OPEN = {'access-control-allow-origin': '*'}
ASK_LINES = '\n'.join(json.dumps(o) for o in [
    {'t': 'app', 'name': 'Tally', 'alt': ['Clicker', 'Rep Jar', 'Hundred'], 'kind': 'tap counter', 'like': ''},
    *({'t': 'look', 'id': f'l{i}', 'name': n, 'line': 'Calm and plain', 'bg': b, 'card': '#ffffff', 'ink': '#1d1a16', 'acc': a, 'acc2': a, 'font': 'grotesk', 'corner': 'soft'}
      for i, (n, b, a) in enumerate([('Paper', '#f7f3ea', '#d1372c'), ('Sunrise', '#fff1dc', '#c2410c'), ('Mint', '#e9f7f0', '#0b7a55'), ('Sky', '#e8f1fb', '#1d4ed8')]))]) + '\n'


class Phone:
    """One phone with its own store. `make` says what the app writer answers for each step (a reason to be turned away with, a page,
    or a function of what was sent); `net` the same for look-ups and Claude; `report` whether a report gets through."""

    def __init__(self, browser, tools=(), pages=None, size=PRO, dark=False, at='', query='?i=t-secret&apple=1', things=None, make=None, net=None, report=True, permissions=(), reduce=True, ping=None, touch=False):
        self.sent, self.wrong, self.busy = [], [], []
        self.ping = ping or {'ok': True, 'key': True, 'ai': True}
        self.make, self.net, self.report = make or {}, net or (lambda b: {'ok': True, 'data': 'An answer.'}), report
        self.ctx = browser.new_context(viewport={'width': size[0], 'height': size[1]}, color_scheme='dark' if dark else 'light', device_scale_factor=2, geolocation={'latitude': 51.5, 'longitude': -0.6}, permissions=list(permissions), reduced_motion='reduce' if reduce else 'no-preference', has_touch=touch)
        self.ctx.route(re.compile(r'^(?!' + re.escape(BASE) + ')'), self.outside)
        self.ctx.route(BASE + 'seed', lambda r: r.fulfill(status=200, content_type='text/html', body='<!doctype html><title>seed</title>'))
        self.page = self.ctx.new_page()
        self.page.set_default_timeout(12000)
        if SHOTS and ENGINE == 'chromium':  # a picture leaves room for the clock and the home bar, as a real iPhone does
            top, foot = (59, 34) if size[1] > 700 else (20, 0)
            self.ctx.new_cdp_session(self.page).send('Emulation.setSafeAreaInsetsOverride', {'insets': {'top': top, 'topMax': top, 'bottom': foot, 'bottomMax': foot, 'left': 0, 'leftMax': 0, 'right': 0, 'rightMax': 0}})
        self.page.on('pageerror', lambda e: 'planted fault' in str(e) or self.wrong.append(str(e)[:200]))
        self.page.goto(BASE + 'seed')
        self.page.evaluate(PUT, {'tools': list(tools), 'settings': {'invite': 't-secret', 'seen': True, 'help': 'no', 'share': 'no', 'track': False, 'sound': False, 'age': 'adult' if at == 'ios/' else ''}, 'ai-ok-2': True, 'ai-ok-3': True, 'terms-ok': TERMS, **{'app:' + k: v for k, v in (pages or {}).items()}, **(things or {})})
        self.url = BASE + at + 'index.html' + query
        self.page.goto(self.url)
        self.page.wait_for_selector('#app .scr')

    def outside(self, route):
        url = route.request.url
        try: b = json.loads(route.request.post_data or '{}')
        except Exception: b = {}
        fn = re.search(r'/functions/v1/([a-z-]+)', url)
        if not fn: return route.abort('internetdisconnected')
        fn = fn.group(1)
        self.sent.append((fn, b))
        def js(o, status=200): route.fulfill(status=status, content_type='application/json', headers=OPEN, body=json.dumps(o))
        if fn == 'ai': return js(self.ping, 200 if self.ping.get('ok') else 403)
        if fn == 'net': return js(self.net(b))
        if fn == 'report': return js({'ok': True}) if self.report else route.abort('internetdisconnected')
        if fn.startswith('make'):
            said = self.make.get(b.get('kind'))
            if callable(said): said = said(b)
            if said is None and b.get('kind') in ('design', 'code', 'build'): return self.busy.append(route)  # still being made: no part here waits for it
            if said is None: said = {'ok': True, 'safe': True, 'passed': True} if b.get('kind') == 'check' else {'ok': False, 'why': 'off'}
            if isinstance(said, dict): return js(said, 200 if said.get('ok') else 403)
            return route.fulfill(status=200, content_type='text/plain; charset=utf-8', headers=OPEN, body=said)
        js({'ok': True})

    def to(self, fn, kind=None):
        """What was sent to one of our functions."""
        return [b for f, b in self.sent if f.startswith(fn) and (kind is None or b.get('kind') == kind)]

    def read(self, key):
        self.page.wait_for_timeout(60)
        return self.page.evaluate(GET, key)

    def go(self, where):
        self.page.evaluate('(h) => { location.hash = h; }', '#/' + where)
        self.page.wait_for_timeout(250)

    def enter(self, id):
        """Opens an app, and gives its own sealed frame."""
        self.go('t/' + id)
        self.page.wait_for_selector('.ap-frame.is-loaded', timeout=9000)
        self.page.wait_for_timeout(500)
        return self.inner()

    def inner(self):
        return self.page.query_selector('.ap-frame').content_frame()

    def tap(self, f, what):
        """A real tap in the app, on a control of its own."""
        f.locator(what).click()
        self.page.wait_for_timeout(350)

    def sheet(self):
        q = next((q for q in ('.k-sheet', '.mn-sheet') if self.page.locator(q).count()), None)  # (an app's settings are a page of their own, and a sheet can stand over them)
        return re.sub(r'\s+', ' ', self.page.locator(q).first.inner_text()).strip().replace('\u2011', '-') if q else ''

    def press(self, name, exact=True):
        b = next((b for b in (self.page.locator(q).get_by_role('button', name=name, exact=exact) for q in ('.k-sheet', '.mn-sheet')) if b.count()), None)
        (b or self.page.locator('.k-sheet, .mn-sheet').get_by_role('button', name=name, exact=exact)).first.click()
        self.page.wait_for_timeout(350)

    def words(self, what='.scr:visible'):  # (under an open app the library stays put up, unseen)
        return re.sub(r'\s+', ' ', self.page.locator(what).first.inner_text()).strip()

    def done(self, where):
        for w in self.wrong: fault(where, 'the page threw: ' + w)
        for r in self.busy:
            try: r.abort()
            except Exception: pass  # the page has let go of it already
        self.ctx.close()


YES = {'ok': True, 'data': 'An answer.'}
# An app that asks for whatever it is told to, on a tap, and says what came back in its title.
ASKS = """window.said={};function ask(name,fn){document.body.insertAdjacentHTML('afterbegin','<button id="'+name+'" style="font:600 17px system-ui;height:44px;padding:0 16px;margin:0 8px 8px 0;border:0;border-radius:12px;background:#3b7d3a;color:#fff">'+name+'</button>');document.getElementById(name).onclick=function(){Promise.resolve(fn()).then(function(v){said[name]=v===undefined?'undefined':v;document.title=name+' '+JSON.stringify(v)})}}
ask('look',function(){return host.web('weather',{place:'Leeds'})});ask('claude',function(){return host.ai('How often does a fern need water?',{job:'explain'})});ask('photo',function(){return host.photo()});ask('adult',function(){return host.adult()});ask('place',function(){return new Promise(function(r){host.location.start(r)})});ask('odd',function(){return new Promise(function(r){addEventListener('message',function h(e){if(e.data&&e.data.id===4242){r(e.data.v)}});parent.postMessage({__host:1,id:4242,op:'contacts',v:''},'*');setTimeout(function(){r('silence')},900)})});ask('remind',function(){parent.postMessage({__host:1,op:'remind'},'*');return 'asked'});"""


# --------------------------------------------------------------------------------------------------------------- row 1.5
def part_list(browser):
    """What is not on the list gets no answer; the age and where the phone is are only for our own apps with no AI in them."""
    ours, run = page_of('skincare'), page_of('running')
    changed = run.replace('</body>', '<!-- one word of the AI -->\n</body>')
    p = Phone(browser, permissions=['geolocation'], tools=[tool('aiapp001', 'Plant Diary'), tool('skinapp1', 'Skincare Routine'), tool('runapp01', 'Running'), tool('runapp02', 'My Runs', given='Running')],
              pages={'aiapp001': app('<h1>Plants</h1>', ASKS), 'skinapp1': ours, 'runapp01': run, 'runapp02': changed})
    f = p.enter('aiapp001')
    p.tap(f, '#odd')
    p.page.wait_for_timeout(900)
    if f.evaluate('said.odd') != 'silence': fault('list', f'something that is not on the list was answered: {f.evaluate("said.odd")}')
    p.tap(f, '#adult')
    if f.evaluate('said.adult') is not None or p.sheet(): fault('list', f'an app the AI wrote was told the age: {f.evaluate("said.adult")}, sheet "{p.sheet()[:40]}"')
    p.tap(f, '#place')
    if f.evaluate('said.place') != {'error': 'denied'} or p.sheet(): fault('list', f'an app the AI wrote was not told no about where the phone is: {f.evaluate("said.place")}, "{p.sheet()[:40]}"')
    f = p.enter('skinapp1')
    f.evaluate('() => { window.__a = "waiting"; host.adult().then((v) => { window.__a = v; }); }')  # in braces: the test must not wait for the answer it is about to give
    p.page.wait_for_timeout(300)
    if '18 or over' not in p.sheet(): fault('list', f'our own skincare app cannot ask the age: "{p.sheet()[:60]}"')
    else: p.press('Yes, 18 or over')
    if f.evaluate('window.__a') is not True: fault('list', f'our own skincare app was told {f.evaluate("window.__a")}')
    for id, name, want in (('runapp01', 'our own running app', True), ('runapp02', 'our running app with one word of the AI in it', False)):
        f = p.enter(id)
        f.evaluate('() => { window.__f = null; if (!host.location) window.__f = { error: \'denied\' }; else host.location.start((v) => { window.__f = v; }); }')
        p.page.wait_for_timeout(500)
        asked = 'where you are' in p.sheet()
        if want and asked: p.press('Yes, for this app')
        p.page.wait_for_timeout(600)
        got = f.evaluate('window.__f')
        if want and not (asked and got and abs(got.get('lat', 0) - 51.5) < 0.01): fault('list', f'{name} did not get where the phone is after a yes: asked {asked}, {got}')
        if not want and (asked or got != {'error': 'denied'}): fault('list', f'{name} was not told no about where the phone is: asked {asked}, {got}')
    p.done('list')
    say('list: what is not on it gets no answer; the age and the place go to our own apps as they came, and to no other')


def rows_in_code():
    """The ops in src/lib/host.ts, in order."""
    src = (ROOT / 'src/lib/host.ts').read_text()
    return re.findall(r"\{ op: '([a-z]+)'", src)


def part_safe(browser):
    """The page about safety shows every row of the list, says the decided words, and lies over an app without stopping it."""
    p = Phone(browser, tools=[tool('aiapp001', 'Plant Diary')], pages={'aiapp001': app('<h1>Plants</h1><p id="n">0</p>', "setInterval(() => { document.getElementById('n').textContent = 1 + +document.getElementById('n').textContent }, 100)")})
    p.go('safe')
    p.page.wait_for_selector('.sf')
    on_page = p.page.evaluate("[...document.querySelectorAll('.sf-row')].map((r) => r.dataset.op)")
    # And two that no app asks our page for: the phone's units, handed to every page, and on an iPhone the alerts our own page leaves (30 December 2026).
    if 'units' not in on_page: fault('safe', 'nothing says that an app is told your units and currency')
    on_page = [op for op in on_page if op not in ('units', 'alerts')]
    if sorted(on_page) != sorted(rows_in_code()): fault('safe', f'the page shows {on_page} and the list holds {rows_in_code()}')
    empty = p.page.evaluate("[...document.querySelectorAll('.sf-row')].filter((r) => !r.querySelector('b').textContent.trim() || !r.querySelector('b + span').textContent.trim()).map((r) => r.dataset.op)")
    if empty: fault('safe', f'rows with no words: {empty}')
    lead = 'A mini app can use what you save in it, a photo or a list you hand it each time, look-ups through our server, and Claude when you ask it something. It can’t read anything else on your phone.'
    if lead not in p.words('.sf'): fault('safe', 'the decided opening lines are not there, word for word')
    p.page.evaluate("document.querySelector('.sf-scr .scr-body').scrollTop = 1e6")
    f = p.enter('aiapp001')
    before = int(f.evaluate("document.getElementById('n').textContent"))
    p.page.locator('.hb-gear').click()
    p.page.wait_for_timeout(200)
    p.press('How your apps are kept safe')
    if lead not in p.sheet(): fault('safe', "an app's menu does not lead to the page")
    p.page.wait_for_timeout(500)
    p.press('Close')
    if int(p.inner().evaluate("document.getElementById('n').textContent")) <= before: fault('safe', 'reading the page started the app again')
    p.go('you')
    p.page.wait_for_selector('.y2')
    if p.page.get_by_text('How your apps are kept safe').count():
        p.page.get_by_text('How your apps are kept safe').click()
        p.page.wait_for_selector('.sf', timeout=3000)
        if not p.page.locator('.sf').count(): fault('safe', 'the row in You does not lead to the page')
    else: wait_for('safe', 'the way to it from You (You.tsx)')
    p.done('safe')
    say(f'safe: {len(on_page)} rows, one for each thing our page answers; it opens over an app and the app goes on')


# --------------------------------------------------------------------------------------------------------------- row 1.6
def part_photo(browser):
    """The photo sheet names the app that asks, in the decided words, each time."""
    p = Phone(browser, tools=[tool('aiapp001', 'Plant Diary')], pages={'aiapp001': app('<h1>Plants</h1>', ASKS)})
    f = p.enter('aiapp001')
    want = 'Plant Diary wants a photo, for example of your meal or a page. If the app reads it, the photo is sent to Claude (Anthropic), which deletes it within 30 days unless it is flagged or the law needs it kept longer.'
    for n in range(2):
        p.tap(f, '#photo')
        if want not in p.sheet(): fault('photo', f'the sheet says "{p.sheet()[:120]}"')
        p.press('Close')
        p.page.wait_for_timeout(800)
    if f.evaluate('said.photo') is not None: fault('photo', 'closing the sheet gave the app something')
    p.done('photo')
    say('photo: the sheet names the app, in the decided words, each time it asks')


def send(p, where):
    """What an app made with AI is about to send stands on the screen (row 5.10, tests/privacy2.py): on it goes."""
    if 'Send this to Claude?' in p.sheet(): p.press('Send')
    else: fault(where, f'what goes to Claude is not shown first: "{p.sheet()[:60]}"')


# Who answers each look-up, as our server names them (src/lib/widest.ts): an answer from anybody else is none.
BY = {'weather': 'Open-Meteo', 'wiki': 'Wikipedia', 'books': 'Open Library'}


def part_once(browser):
    """An app made with AI asks once, before the first thing it looks up or asks Claude, and one yes covers both."""
    script = ASKS + "Promise.all([host.web('weather',{place:'Leeds'}),host.web('wiki',{q:'fern'}),host.web('books',{q:'ferns'})]).then(function(r){window.first=r});"
    p = Phone(browser, net=lambda b: {'ok': True, 'data': {'say': 'about ' + b['src'], 'source': BY[b['src']]} if b.get('src') else 'about ' + str(b.get('kind'))}, tools=[tool('aiapp001', 'Plant Diary'), tool('aiapp002', 'Fern Facts'), tool('booksap1', 'Books')],
              pages={'aiapp001': app('<h1>Plants</h1>', script), 'aiapp002': app('<h1>Ferns</h1>', ASKS), 'booksap1': page_of('books')})
    f = p.enter('aiapp001')
    title = 'Let Plant Diary use look-ups and Claude?'
    if title not in p.sheet() or 'Only what it searches for is sent' not in p.sheet() or 'An AI made by Anthropic' not in p.sheet().replace('an AI', 'An AI'): fault('once', f'as it opens and looks something up: "{p.sheet()[:140]}"')
    if p.to('net'): fault('once', f'sent before anyone said yes: {p.to("net")}')
    p.press('Not now')
    if f.evaluate('window.first') != [None, None, None]: fault('once', f'a no should answer all three with nothing: {f.evaluate("window.first")}')
    f.evaluate("() => { host.web('weather',{place:'York'}).then((v) => { window.again = v === null }); }")
    p.page.wait_for_timeout(1200)
    if p.sheet() or f.evaluate('window.again') is not True or p.to('net'): fault('once', f'after a no, the app brought the question back by itself: "{p.sheet()[:40]}"')
    p.tap(f, '#look')
    if title not in p.sheet(): fault('once', 'a tap that needs a look-up should ask again after a no')
    p.press('Yes, for this app')
    p.page.wait_for_timeout(300)
    if f.evaluate('(said.look || {}).say') != 'about weather' or len(p.to('net', 'web')) != 1: fault('once', f'after a yes: {f.evaluate("said.look")}, sent {p.to("net")}')
    p.tap(f, '#claude')
    send(p, 'once')
    if p.sheet() or f.evaluate('said.claude') != 'about ai': fault('once', f'the same yes should cover Claude: "{p.sheet()[:40]}", {f.evaluate("said.claude")}')
    if p.read('app-ai:aiapp001') != 'both': fault('once', f'kept as {p.read("app-ai:aiapp001")}')
    # Another app has said nothing yet. It asks Claude first: the same one sheet, and then its look-ups go too.
    f = p.enter('aiapp002')
    if p.sheet(): fault('once', 'an app that has asked for nothing should not ask the person anything')
    p.tap(f, '#claude')
    if 'Let Fern Facts use look-ups and Claude?' not in p.sheet(): fault('once', f'the second app: "{p.sheet()[:60]}"')
    p.press('Yes, for this app')
    p.page.wait_for_timeout(300)
    send(p, 'once')
    p.tap(f, '#look')
    if p.sheet() or f.evaluate('(said.look || {}).say') != 'about weather': fault('once', 'one yes should be enough for the second app too')
    # One of ours looks things up without a question of its own, and asks before Claude in the sheet it has always had.
    n = len(p.to('net', 'web'))
    f = p.enter('booksap1')
    f.evaluate("() => { host.web('books',{q:'Middlemarch'}).then((v) => { window.got = v }); }")
    p.page.wait_for_timeout(500)
    if p.sheet() or f.evaluate('(window.got || {}).say') != 'about books' or len(p.to('net', 'web')) != n + 1: fault('once', f'our own app was asked about for a look-up: "{p.sheet()[:40]}"')
    p.done('once')
    say('once: asked once for each app made with AI, before anything goes; a no holds until a tap; one yes covers look-ups and Claude; ours look things up without it')


# --------------------------------------------------------------------------------------------------------------- row 3.1
MODELS = sorted(f.stem for f in (ROOT / 'kit/models').glob('*.html') if not f.stem.endswith(('-v1', '-draw')))


SWITCHES = "() => [...document.querySelectorAll('.y2 [role=switch]')].map((s) => s.getAttribute('aria-label') + ' ' + s.getAttribute('aria-checked')).join(', ')"
UP = "() => !!document.querySelector('.k-sheet-wrap:not(.is-out)')"


def part_beside(browser):
    """A tap beside an open sheet closes it and does nothing else (30 December 2026): one tap, a held one, two and three quick ones, with less motion too, over
    a switch of ours, over an open app, and beside a sheet of the kit. What is tapped a moment later works, and a sheet pulled and put back stays."""
    script = "window.hits=0;document.addEventListener('click',function(e){if(e.target.id==='wide')window.hits++});"
    wide = '<button id="wide" style="position:fixed;left:0;right:0;top:60px;height:240px">Everything here is a button</button>'
    kit = '<div class="ui-sheet" id="%s" hidden><div class="ui-sheet-grab"></div><div class="ui-sheet-body"><p>Words</p></div></div>'
    body = f'<div class="ui-app"><div class="ui-screen" id="s1">{wide}</div></div>{kit % "sh"}{kit % "sh2"}'
    said = {'invite': 't-secret', 'seen': True, 'help': 'no', 'share': '', 'track': True, 'sound': False, 'age': 'adult'}
    n = 0
    for reduce in (False, True):
        for how, many, hold in (('one tap', 1, 0), ('a held one', 1, 500), ('two quick ones', 2, 0), ('three quick ones', 3, 0)):
            where = f'beside, {how}{", less motion" if reduce else ""}'
            p = Phone(browser, query='?i=t-secret&apple=1&moves=1#/you', reduce=reduce, touch=True, tools=[tool('aiapp001', 'Plant Diary')], pages={'aiapp001': app(body, script).replace('<html ', '<html data-kit="1" ').replace('</head>', '<!--KIT--></head>')}, things={'settings': said})
            cdp = p.ctx.new_cdp_session(p.page) if ENGINE == 'chromium' else None

            def press(x, y, many=many, hold=hold):
                for i in range(many):
                    if i: p.page.wait_for_timeout(110 if many == 2 else 60)  # timing: how long the finger is down
                    if not cdp:
                        p.page.touchscreen.tap(x, y)
                        continue
                    cdp.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [{'x': x, 'y': y}]})
                    p.page.wait_for_timeout(hold or 25)  # timing: how long the finger is down
                    cdp.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []})

            p.page.wait_for_selector('.y2')
            p.page.wait_for_timeout(900)  # timing: the move this test watches is over by then
            was, delete, share = p.page.evaluate(SWITCHES), p.page.locator('.y-row:has-text("Delete my data")'), p.page.locator('[role=switch][aria-label="Share how I use it"]')
            delete.click()
            p.page.wait_for_timeout(700)  # timing: the move this test watches is over by then
            b = share.bounding_box()
            x, y = b['x'] + b['width'] / 2, b['y'] + b['height'] / 2
            if not 0 < y < p.page.locator('.k-sheet').bounding_box()['y'] - 10: fault(where, 'the switch is under the sheet itself, so this proves nothing')
            press(x, y)
            p.page.wait_for_timeout(800)  # timing: the move this test watches is over by then
            if p.page.evaluate(UP): fault(where, f'a sheet is open: "{p.sheet()[:60]}"')
            elif p.page.evaluate(SWITCHES) == was:
                # The next tap is a real one: half a second after the one that closed it. The switch itself asks first, and says to whom.
                delete.click()
                p.page.wait_for_timeout(700)  # timing: the move this test watches is over by then
                press(x, y, 1, 0)
                p.page.wait_for_timeout(400)  # timing: the move this test watches is over by then
                press(x, y, 1, 0)
                p.page.wait_for_timeout(700)  # timing: the move this test watches is over by then
                if 'PostHog' not in p.sheet(): fault(where, 'half a second later a tap is still taken away, or sharing starts with no question')
            if p.page.evaluate(SWITCHES) != was: fault(where, f'the switches were {was} and are {p.page.evaluate(SWITCHES)}')
            # Over an open app: our photo sheet, then two sheets of the kit's own, one on the other.
            p.page.goto(p.url.split('#')[0] + '#/t/aiapp001')
            p.page.reload()
            p.page.wait_for_selector('.ap-frame.is-loaded')
            p.page.wait_for_timeout(900)  # timing: the move this test watches is over by then
            f = p.inner()
            top = p.page.locator('.ap-frame').bounding_box()['y'] + 100
            f.evaluate('() => { host.photo(); }')
            p.page.wait_for_timeout(700)  # timing: the move this test watches is over by then
            if not p.page.evaluate(UP): fault(where, 'the photo sheet did not open, so this proves nothing')
            press(200, top)
            p.page.wait_for_timeout(800)  # timing: the move this test watches is over by then
            if p.page.evaluate(UP) or f.evaluate('window.hits'): fault(where, f'beside our photo sheet: open {p.page.evaluate(UP)}, and {f.evaluate("window.hits")} taps reached the app')
            f.evaluate('() => { window.hits = 0; }')
            press(200, top, 1, 0)
            p.page.wait_for_timeout(200)  # timing: the move this test watches is over by then
            if f.evaluate('window.hits') != 1: fault(where, 'after the photo sheet a real tap in the app is lost')
            f.evaluate("() => { window.hits = 0; UI.sheet('sh'); UI.sheet('sh2'); }")
            p.page.wait_for_timeout(700)  # timing: the move this test watches is over by then
            for left in ('sh', ''):
                press(200, top)
                p.page.wait_for_timeout(700)  # timing: the move this test watches is over by then
                still = f.evaluate("() => ['sh', 'sh2'].filter((i) => document.getElementById(i).classList.contains('is-open')).join()")
                if still != left or f.evaluate('window.hits'): fault(where, f"beside a sheet of the kit's: \"{still}\" is left open and not \"{left}\", {f.evaluate('window.hits')} taps went through")
            f.evaluate('() => { window.hits = 0; }')
            press(200, top, 1, 0)
            p.page.wait_for_timeout(200)  # timing: the move this test watches is over by then
            if f.evaluate('window.hits') != 1: fault(where, "after the kit's sheet a real tap is lost")
            n += 1
            p.done(where)
    # Drawn by its head: down a little and back, and up and out beside it. It stays, both times.
    p = Phone(browser, query='?i=t-secret&apple=1&moves=1#/you', reduce=False)
    p.page.wait_for_selector('.y2')
    p.page.wait_for_timeout(900)  # timing: the move this test watches is over by then
    p.page.locator('.y-row:has-text("Delete my data")').click()
    p.page.wait_for_timeout(700)  # timing: the move this test watches is over by then
    b = p.page.locator('.k-sheet-head').bounding_box()
    for to in (b['y'] + 50, b['y'] - 80):
        p.page.mouse.move(120, b['y'] + 20)
        p.page.mouse.down()
        p.page.mouse.move(120, to, steps=6)
        p.page.wait_for_timeout(200)  # timing: the move this test watches is over by then
        p.page.mouse.up()
        p.page.wait_for_timeout(700)  # timing: the move this test watches is over by then
        if not p.page.evaluate(UP):
            fault('beside', f'a sheet drawn {"down" if to > b["y"] else "up"} a little and let go of has closed')
            break
        if abs(p.page.locator('.k-sheet-head').bounding_box()['y'] - b['y']) > 1: fault('beside', 'it did not go back to its place')
    p.done('beside')
    say(f'beside: {n} ways of tapping beside a sheet change nothing behind it, and the next tap works')


def part_menu(browser):
    """Report and Remove are in our own menu for every app, whatever its page says. "Made for you with AI." is in the menu of what the AI wrote or changed and of nothing of ours, and no card, bar or list says which is which (22 December 2026)."""
    # An app that says it has settings of its own used to take our button over, so ours never opened.
    sly = app('<h1>Plants</h1>', "parent.postMessage({__host:1,op:'menu',v:[{id:'x1',label:'Settings'}]},'*')")
    tools = [tool(f'{m[:7]:x<7}1', m.capitalize(), days=i) for i, m in enumerate(MODELS)] + [tool('aiapp001', 'Plant Diary'), tool('slyapp01', 'Sly'), tool('chgapp01', 'My Water', given='Water')]
    pages = {f'{m[:7]:x<7}1': page_of(m) for m in MODELS} | {'aiapp001': app('<h1>Plants</h1>'), 'slyapp01': sly, 'chgapp01': page_of('water').replace('Tap a cup to log a drink', 'Tap a cup to log a drink of tea', 1)}
    p = Phone(browser, tools=tools, pages=pages)
    p.page.wait_for_selector('.h-ban')
    p.page.wait_for_timeout(900)
    MARK = "document.querySelectorAll('.sh-ai').length || /AI-made|made (for you )?(with|by) AI/i.test(document.querySelector('.app').innerText + [...document.querySelectorAll('[aria-label]')].map((e) => e.getAttribute('aria-label')).join(' ')) ? 1 : 0"
    for id in ('aiapp001', 'chgapp01', tools[MODELS.index('water')]['id']):  # what is said under a held card, too
        hold(p, id)
        if p.page.evaluate(MARK): fault('menu', f'the library says who made {id}')
        let_go(p)
    marked = ['aiapp001', 'chgapp01', 'slyapp01']
    n = 0
    for t in tools:
        p.go('t/' + t['id'])
        p.page.wait_for_selector('.ap-frame.is-loaded', timeout=9000)
        p.page.wait_for_timeout(120)
        ai = t['id'] in marked
        if p.page.locator('.sh-ai').count() or 'AI' in p.words('.hb-id'): fault('menu', f"{t['name']}: its bar says who made it")
        p.page.locator('.hb-gear').click()
        p.page.wait_for_selector('.mn-sheet', timeout=3000)
        have = looks.menu_rows(p.page)
        if 'Report this app' not in have or 'Remove this app' not in have: fault('menu', f"{t['name']}: our menu holds {have}")
        else: n += 1
        line = p.page.evaluate("[...document.querySelectorAll('.mn-sheet .sh-ai')].map((e) => e.innerText)")
        if line != (['Made for you with AI.'] if ai else []): fault('menu', f"{t['name']}: the line in its menu is {line}")
        p.press('Back')
    if not p.page.evaluate("document.querySelector('.ap-frame') !== null"): fault('menu', 'the app went away')
    # The app's own settings are still one row away.
    p.enter('running1')
    p.page.locator('.hb-gear').click()
    p.page.wait_for_timeout(200)
    if not p.page.locator('.mn-sheet').get_by_role('button', name='App settings').count(): fault('menu', 'the way to the running app’s own settings is gone')
    else:
        p.press('App settings')
        p.page.wait_for_timeout(500)
        if not p.inner().evaluate("(() => { const s = document.querySelector('.ui-settings'); return !!s && s.offsetHeight > 0 && !s.hidden })()"): fault('menu', 'App settings does not open them')
    # The library's cards say nothing of it either, and a removed app is gone after two taps.
    p.go('')
    p.page.wait_for_selector('.h-ban')
    p.page.wait_for_timeout(900)
    if p.page.evaluate(MARK): fault('menu', 'the library says which apps AI made')
    p.enter('aiapp001')
    p.page.locator('.hb-gear').click()
    p.page.wait_for_timeout(200)
    p.press('Remove this app')
    p.press('Remove it')
    if any(t['id'] == 'aiapp001' for t in p.read('tools')): fault('menu', 'Remove left the app in the library')
    p.done('menu')
    say(f'menu: Report and Remove in our own menu of {n} of {len(tools)} apps, all {len(MODELS)} of ours among them; the mark on {len(marked)} and on none of ours')


# --------------------------------------------------------------------------------------------------------------- row 3.2
REASONS = ['Something harmful or upsetting', 'Gives medical advice', 'Copies someone’s work', 'It does not work properly', 'Something else']


def report_from(p, id):
    p.enter(id)
    if not p.page.locator('.mn-sheet').count(): p.page.locator('.hb-gear').click()  # (after "Keep it" its settings still stand)
    p.page.wait_for_timeout(200)
    p.press('Report this app')


def part_idea(browser):
    """Send feedback: in every app's settings and on You, never a button of its own in a bar (1 January 2027), one box, and it goes with the app's own name and nothing saved."""
    page = app('<h1>Plants</h1>', "host.set('note','Gerald the fern')")
    p = Phone(browser, tools=[tool('aiapp001', 'Nan’s Ferns', given='Plant Diary')], pages={'aiapp001': page})
    for where, name in (('t/aiapp001', 'Plant Diary'), ('you', '')):
        p.go(where)
        if p.page.locator('[aria-label="Suggest an improvement"]').count(): fault('idea', f'a button for it is back in the bar at "{where}"')
        if name: p.page.locator('.hb-gear').click()
        b = p.page.get_by_role('button', name='Send feedback')
        b.wait_for(timeout=6000)
        box = b.bounding_box()
        if box['width'] < 36 or box['height'] < 36: fault('idea', f'the button is {box["width"]:.0f} by {box["height"]:.0f}')
        b.click()
        room = p.page.evaluate("document.querySelector('.k-sheet textarea').getBoundingClientRect().top - document.querySelector('.k-sheet .k-sheet-head').getBoundingClientRect().bottom")
        if room < 10: fault('idea', f'its question stands {room:.0f} points from the box under it')
        p.page.locator('.k-sheet textarea').fill('A bigger plus button')
        n = len(p.to('report'))
        p.press('Send')
        p.page.wait_for_timeout(400)
        got = p.to('report')[n:]
        if len(got) != 1 or got[0].get('note') != 'A bigger plus button' or not str(got[0].get('name', '')).startswith('Idea, ') or (name and not got[0]['name'].endswith(name)): fault('idea', f'what went: {got}')
        if 'Nan' in json.dumps(got, ensure_ascii=False) or 'Gerald' in json.dumps(got): fault('idea', 'something of theirs went with it')
        if p.page.locator('.k-sheet').count(): fault('idea', 'the box stays open')
        p.page.wait_for_selector('.pn', timeout=4000)
        p.page.wait_for_selector('.pn', state='detached', timeout=9000)
    low = p.page.viewport_size['height'] - 40  # this sheet hangs from the top
    # The second of two quick taps falls on the dark beside the sheet: it came and went (2 January 2027). A tap there later shuts it.
    p.page.get_by_role('button', name='Send feedback').click()
    p.page.wait_for_selector('.k-sheet', timeout=3000)
    p.page.mouse.click(190, low)
    p.page.wait_for_timeout(600)  # timing: why: a sheet that is shut slides away for 280 ms
    if not p.page.locator('.k-sheet-wrap:not(.is-out)').count(): fault('idea', 'two quick taps open the sheet and shut it again')
    p.page.mouse.click(190, low)
    p.page.wait_for_timeout(600)  # timing: why: a sheet that is shut slides away for 280 ms
    if p.page.locator('.k-sheet-wrap:not(.is-out)').count(): fault('idea', 'a tap beside the sheet no longer shuts it')


def part_report(browser):
    """The new reasons, our email and what goes; a harmful one hides the app at once, and nothing saved in it goes or is lost."""
    secret = 'My diary: the fern is called Gerald'
    page = app('<h1>Plants</h1><p id="was"></p>', "host.get('note').then(function(v){document.getElementById('was').textContent='saved: '+v})")
    p = Phone(browser, tools=[tool('aiapp001', 'Nan’s Ferns', given='Plant Diary'), tool('aiapp002', 'Fern Facts')], pages={'aiapp001': page.replace('Plant Diary', 'Nan’s Ferns'), 'aiapp002': app('<h1>Ferns</h1>', name='Fern Facts')}, things={'d:aiapp001': {'note': secret}})
    report_from(p, 'aiapp001')
    have = p.page.evaluate("[...document.querySelectorAll('.k-sheet .t-menu button')].map((b) => b.innerText.trim())")
    if have != REASONS: fault('report', f'the reasons are {have}')
    s = p.sheet()
    if EMAIL in s or 'Never what you saved in it' not in s or 'the app itself, your reason and a random number for this phone' not in s: fault('report', f'what is sent is not said, or an email is in the way: "{s}"')
    p.press('Something harmful or upsetting')
    p.page.wait_for_timeout(300)
    if 'Thanks. We’ve hidden it and will look within 24 hours.' not in p.sheet(): fault('report', f'after a harmful one: "{p.sheet()}"')
    got = p.to('report')
    if len(got) != 1 or got[0].get('reason') != 'harm' or got[0].get('what') != 'app' or '<h1>Plants</h1>' not in got[0].get('body', ''): fault('report', f'what went: {[{k: str(v)[:60] for k, v in g.items()} for g in got]}')
    if secret in json.dumps(got, ensure_ascii=False) or 'Gerald' in json.dumps(got): fault('report', 'what they saved in the app went with the report')
    if 'Nan' in json.dumps(got, ensure_ascii=False): fault('report', 'the name they typed for the app went with the report')
    if p.page.locator('.ap-frame').count(): fault('report', 'the app is still running behind the sheet')
    p.press('Done')
    if 'Hidden after your report' not in p.words() or 'What you saved in it is still on your phone' not in p.words(): fault('report', f'in its place: "{p.words()[:90]}"')
    if (p.read('d:aiapp001') or {}).get('note') != secret or 'Plants' not in (p.read('app:aiapp001') or ''): fault('report', 'hiding it touched what was saved')
    p.go('')
    p.page.wait_for_selector('.h-ban')
    p.page.wait_for_timeout(1500)
    if p.page.locator('[data-tid="aiapp001"] .h-peek-still').count() != 1 or p.page.locator('[data-tid="aiapp001"] iframe').count(): fault('report', 'its card in the library is not a still')
    if p.page.locator('[data-tid="aiapp002"] .h-peek-still').count(): fault('report', 'the other app is a still too')
    p.page.reload()  # and it stays hidden when Everything is opened again
    p.page.wait_for_selector('.h-ban')
    p.go('t/aiapp001')
    p.page.wait_for_selector('.sh-no', timeout=4000)
    p.page.get_by_role('button', name='Show again').click()
    p.page.wait_for_selector('.ap-frame.is-loaded')
    p.page.wait_for_timeout(500)
    if secret not in p.inner().evaluate("document.getElementById('was').textContent"): fault('report', 'shown again, the app has lost what was saved')
    # The two newer reasons go in a way the server there is now takes, and say themselves.
    for label, kind in (('Gives medical advice', 'medical'), ('Copies someone’s work', 'copied')):
        report_from(p, 'aiapp002')
        p.press(label)
        p.page.wait_for_timeout(200)
        r = p.to('report')[-1]
        if r.get('reason') != 'other' or r.get('note') != label or r.get('kind') != kind: fault('report', f'{label} went as {r.get("reason")}, {r.get("kind")}, "{r.get("note")}"')
        if 'Thanks. We’ll look within 24 hours.' not in p.sheet() or p.read('hidden-apps') not in (None, {}): fault('report', f'after "{label}": "{p.sheet()[:80]}", hidden {p.read("hidden-apps")}')
        p.press('Keep it')
    if not p.page.locator('.ap-frame').count(): fault('report', '"Keep it" did not keep it')
    report_from(p, 'aiapp002')
    p.press('Something else')
    p.page.locator('.k-sheet textarea').fill('It shouts at me')
    p.press('Send report')
    p.page.wait_for_timeout(200)
    if p.to('report')[-1].get('note') != 'It shouts at me': fault('report', f'their words went as {p.to("report")[-1].get("note")}')
    p.press('Hide it')
    if 'Hidden after your report' not in p.words(): fault('report', '"Hide it" did not hide it')
    # No connection: they are told, the harmful one is hidden all the same, and it goes by itself once there is one, once, and never the page in what is kept.
    p.page.get_by_role('button', name='Show again').click()
    p.report = False
    report_from(p, 'aiapp002')
    n = len(p.to('report'))
    p.press('Something harmful or upsetting')
    p.page.wait_for_timeout(400)
    if 'We’ve hidden it. Your report has not gone yet.' not in p.sheet() or 'Thanks' in p.sheet(): fault('report', f'with no connection: "{p.sheet()[:90]}"')
    if 'There is no connection' in p.sheet(): fault('report', 'our server was not there, and they are told it is their connection')
    p.press('Done')
    kept = p.read('to-send') or []
    if len(kept) != 1 or kept[0].get('id') != 'aiapp002' or '<h1>' in json.dumps(kept): fault('report', f'what is kept until it can go: {json.dumps(kept)[:120]}')
    if p.page.locator('.pn').count(): fault('report', 'the plane flew though nothing was sent')
    p.report = True
    p.page.evaluate("() => window.dispatchEvent(new Event('online'))")
    p.page.wait_for_selector('.pn', timeout=4000, state='attached')
    if len(p.to('report')) != n + 2 or p.to('report')[-1].get('reason') != 'harm' or '<h1>Ferns</h1>' not in p.to('report')[-1].get('body', '') or p.read('to-send'): fault('report', f'once there is a connection: {len(p.to("report")) - n} sent, {p.read("to-send")} left')
    p.done('report')
    say('report: five reasons and what goes; harmful hides it at once and for the next start, the rest offer it; nothing saved in it goes or is lost; with no connection it waits on the phone and goes by itself')


# --------------------------------------------------------------------------------------------------------------- row 3.3
BLOCKED = 'You can’t make new apps on this phone'
NO = {'ok': False, 'why': 'blocked'}


def part_blocked(browser):
    """A blocked phone is told so in one screen's words, with our email and the way back, from a build, a change and an app's own question."""
    page = app('<h1>Plants</h1>', ASKS)
    p = Phone(browser, make={k: NO for k in ('ask', 'edit', 'change', 'check', 'repair')}, net=lambda b: NO, tools=[tool('aiapp001', 'Plant Diary')], pages={'aiapp001': page}, things={'app-ai:aiapp001': 'both'})

    def said_no(where, text):
        for w in (BLOCKED, 'The apps you have are kept', 'Back to my apps'):
            if w not in text: fault('blocked', f'{where}: "{w}" is not said ("{text[:90]}")')
    p.go('start')
    p.page.fill('.h-start .h-box', 'a counter for my press-ups')
    p.page.click('.h-send')
    p.page.wait_for_timeout(900)
    if p.page.locator('.sh-no').count():
        said_no('a build', p.words())
        phone = p.read('device')
        if p.page.locator('.sh-no a[href^=mailto]').count() or phone not in p.words(): fault('blocked', 'there is an email to write, or the phone’s number is not said')
        p.page.get_by_role('button', name='Ask us to look again').click()
        p.page.wait_for_selector('.pn', timeout=4000, state='attached')
        if p.to('report')[-1].get('device') != phone or 'look at this phone again' not in p.to('report')[-1].get('note', '') or 'Sent. We’ll take another look.' not in p.words(): fault('blocked', f'asked to look again, this went: {json.dumps(p.to("report")[-1:])[:200]}')
        p.page.get_by_role('button', name='Back to my apps').click()
        p.page.wait_for_selector('.h-ban', timeout=3000)
    else: wait_for('blocked', 'a build that is turned away (one line in Journey.tsx: it shows its own words, "' + p.words('.k-empty')[:60] + '")')
    f = p.enter('aiapp001')
    looks.customise(p.page)
    p.page.locator('.cu-box textarea').fill('make it blue')
    if p.page.locator('.cu').get_by_role('button', name='Make this change').count() != 1 or 'ewrite' in p.words('.cu'): fault('blocked', f'Customise still speaks of rewriting: "{p.words(".cu")[:200]}"')
    p.page.locator('.cu-go.is-on').click()
    p.page.wait_for_selector('.sh-no', timeout=5000)
    p.page.wait_for_function("(w) => document.querySelector('.cu-make')?.innerText.includes(w)", arg='Ask us to look again', timeout=5000)  # the last of its words: they are seen a moment after the screen is there
    said_no('a change', p.words('.cu-make'))
    if p.read('app:aiapp001') != page: fault('blocked', 'the app was changed all the same')
    f = p.enter('aiapp001')
    p.tap(f, '#claude')
    send(p, 'blocked')
    p.page.wait_for_timeout(300)
    said_no('an app’s own question', p.sheet())
    p.press('Carry on with this app')
    if p.sheet() or not p.page.locator('.ap-frame').count() or f.evaluate('said.claude') is not None: fault('blocked', 'the app does not go on')
    # A look-up it does by itself says nothing over the app: the app shows its own words for one that did not work.
    f.evaluate("() => { host.web('weather',{place:'Leeds'}); }")
    p.page.wait_for_timeout(500)
    if p.sheet(): fault('blocked', 'a look-up brought the sheet up by itself')
    p.done('blocked')
    # Opened afresh, a blocked phone is told so by the box on the first screen (pieces/Making.tsx), and "Why?" there has the button.
    p = Phone(browser, ping=NO)
    p.go('start')
    p.page.wait_for_timeout(700)
    line = p.words('.mg-line') if p.page.locator('.mg-line').count() else ''
    if BLOCKED not in line: fault('blocked', f'opened afresh, the line by the box says "{line[:90]}"')
    why = p.page.get_by_role('button', name='Why?')
    if why.count():
        why.click()
        p.page.wait_for_timeout(300)
        for w in (BLOCKED, 'Ask us to look again', 'The apps you have are kept'):
            if w not in p.sheet(): fault('blocked', f'opened afresh: "{w}" is not said ("{p.sheet()[:120]}")')
        p.press('Carry on')
        if p.sheet(): fault('blocked', 'the sheet does not let them go on')
        if 'my apps' in p.words(): fault('blocked', 'a phone with no apps is told of them')
    else: wait_for('blocked', 'our address when Everything is opened afresh (a few lines in pieces/Making.tsx)')
    p.done('blocked')
    say('blocked: the words, a button that asks us to look again, and the way back, after a change and after a question of an app’s own; the apps go on')


# --------------------------------------------------------------------------------------------------------------- row 2.6
def part_refused(browser):
    """Every reason draws its screen; a wish that says nothing gets a question, and nothing is sent for it."""
    wish = 'a drinking game for my flat'
    for why, words in (('declined', 'That is not something this app will make.'), ('adult', 'This kind of app is for over-18s.')):
        p = Phone(browser, make={'ask': {'ok': False, 'why': why}}, tools=[tool('aiapp001', 'Plant Diary')], pages={'aiapp001': app('<h1>Plants</h1>')})
        p.go('start')
        p.page.fill('.h-start .h-box', wish)
        p.page.click('.h-send')
        p.page.wait_for_selector('.sh-no', timeout=6000)
        t = p.words()
        if words not in t or 'Think we got this wrong? Tell us' not in t or 'Sends us what you asked for.' not in t: fault('refused', f'{why}: "{t[:120]}"')
        if len(p.read('tools')) != 1 or p.read('plan-edits'): fault('refused', f'{why}: something was used up')
        # "Tell us": one button, no email (Julian, 25 December 2026), and the line by it says what goes.
        p.page.get_by_role('button', name='Tell us').click()
        p.page.wait_for_selector('.pn', timeout=4000, state='attached')
        got = p.to('report')
        if len(got) != 1 or got[0].get('body') != wish or 'no was wrong' not in got[0].get('note', ''): fault('refused', f'this went: {json.dumps(got)[:160]}')
        if p.page.locator('a[href^=mailto]').count(): fault('refused', 'there is still an email to write')
        p.page.wait_for_selector('.pn', state='detached', timeout=6000)
        if 'Sent. We’ll take another look.' not in p.words(): fault('refused', f'after it went: "{p.words()[:160]}"')
        p.page.get_by_role('button', name='Change what I asked for').click()
        p.page.wait_for_selector('.h-start .h-box')
        p.page.wait_for_timeout(600)
        if p.page.locator('.h-start .h-box').input_value() != wish: fault('refused', 'their words are not in the box any more')
        p.done('refused')
    # The words about hurting themselves or not eating stay as they were, with the numbers of the place the phone is set to (the others: tests/fixwalks.py).
    p = Phone(browser, make={'ask': {'ok': False, 'why': 'declined_care'}})
    p.page.fill('.h-start .h-box', 'a countdown to when it ends')
    p.page.click('.h-send')
    p.page.wait_for_selector('.k-empty', timeout=6000)
    t = p.words()
    if 'talking to someone can help' not in t or p.page.locator('a[href="tel:116123"]').count() != 1 or p.page.locator('a[href="tel:999"]').count() != 1 or p.page.locator('a[href="tel:988"]').count(): fault('refused', f'the care screen: "{t[:120]}"')
    p.done('refused')
    # A reason of the server's own, and something near it that we do make, in one tap.
    no = {'t': 'no', 'row': 'R1', 'say': "We don't make drinking games. Here's one that needs no drink.", 'tap': 'A party game with forfeits', 'safe': 'a party game with silly forfeits and no drinking', 'care': False}
    p = Phone(browser, make={'ask': lambda b: json.dumps(no) + '\n' if 'drinking game' in b.get('wish', '') else ASK_LINES})
    p.page.fill('.h-start .h-box', wish)
    p.page.click('.h-send')
    p.page.wait_for_selector('.sh-no', timeout=6000)
    if 'We don’t make drinking games.' in p.words():
        if p.page.locator('.sh-say').inner_text() != 'We don’t make drinking games.' or 'Here’s one that needs no drink.' not in p.words(): fault('refused', f'the reason is not a heading and a line under it: "{p.words()[:120]}"')
        p.page.get_by_role('button', name='A party game with forfeits').click()
        try: p.page.wait_for_selector('.q-step', timeout=6000)
        except Exception: fault('refused', 'the safe version does not start a build')
        for _ in range(40):  # on a quick machine the questions can be on the screen before the browser has told us what was sent
            if len(p.to('make', 'ask')) > 1: break
            p.page.wait_for_timeout(50)
        if p.to('make', 'ask')[-1].get('wish') != no['safe']: fault('refused', f'the safe version sent {p.to("make", "ask")[-1].get("wish")}')
    else: wait_for('refused', 'the server’s own reason and its safe version (three lines in lib/make.ts)')
    p.done('refused')
    # A wish with nothing in it: a question on the phone, before anything is sent.
    for w in ('test', 'asdf', 'a', 'make me an app'):
        p = Phone(browser, make={'ask': ASK_LINES})
        p.page.fill('.h-start .h-box', w)
        p.page.click('.h-send')
        p.page.wait_for_timeout(500)
        t = p.words()
        if 'Say in a few words what it should do.' not in t or p.page.locator('.h-start .h-box').input_value() != w: fault('refused', f'"{w}": "{t[:160]}"')
        if p.to('make'): fault('refused', f'"{w}" was sent')
        if w == 'test':
            p.page.fill('.h-start .h-box', 'a shopping list sorted by aisle')
            p.page.click('.h-send')
            p.page.wait_for_selector('.q-step', timeout=6000)
            for _ in range(40):
                if p.to('make', 'ask'): break
                p.page.wait_for_timeout(50)
            if p.to('make', 'ask')[-1:][0].get('wish') != 'a shopping list sorted by aisle': fault('refused', f'an example sent {p.to("make", "ask")}')
        p.done('refused')
    # A real wish, however short, is never asked about.
    p = Phone(browser, make={'ask': ASK_LINES})
    p.page.fill('.h-start .h-box', 'gym')
    p.page.click('.h-send')
    p.page.wait_for_selector('.q-step', timeout=6000)
    p.done('refused')
    say('refused: turned down, for over-18s and care each draw their screen; "Tell us" is a button, says what it sends, and the plane flies when it has gone; "test", "asdf", one letter and "make me an app" get a question and nothing is sent')


# --------------------------------------------------------------------------------------------------------------- row 3.5
# Where everything of the menu stands once it has come to rest: the card, what is said about the app, and the buttons with their words.
HELD = """() => { const rgb = (c) => (c.match(/[\\d.]+/g) || []).slice(0, 3).map((v) => (v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
  const clear = (a, b) => { const [x, y] = [rgb(a), rgb(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
  const on = (e) => { const r = e.getBoundingClientRect(), h = document.elementFromPoint((r.left + r.right) / 2, (r.top + r.bottom) / 2); return !!h && (e.contains(h) || h.contains(e)) && !!h.closest('.h-hold'); };
  const at = (e) => { const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom }; };
  const card = document.querySelector('.h-ban.is-held'), facts = document.querySelector('.h-hold-facts'), menu = document.querySelector('.h-hold');
  return { card: card && at(card), id: card && card.dataset.tid, lift: card && getComputedStyle(card).transform, facts: facts && at(facts), ground: facts && getComputedStyle(facts).backgroundColor,
           said: facts ? [...facts.children].map((e) => e.textContent.trim()) : [], read: facts ? Math.min(...[...facts.children].map((e) => clear(getComputedStyle(e).color, getComputedStyle(facts).backgroundColor))) : 0, page: document.querySelector('.h-lib2').getBoundingClientRect().top + document.querySelector('.h-lib2').scrollTop, cut: facts ? facts.scrollWidth > facts.clientWidth + 1 : false, inside: !!menu && menu.contains(document.activeElement),
           acts: [...document.querySelectorAll('.h-hold-act')].map((e) => ({ ...at(e), name: e.textContent.trim(), free: on(e.querySelector('.h-hold-dot')) && on(e.querySelector('.h-hold-lab')) })) }; }"""


def hold(p, id, where='nearest'):
    """A card held as a finger holds it: pressed for longer than a tap. `where` in the list it is scrolled to first."""
    card = p.page.locator(f'.h-ban[data-tid="{id}"]')
    # Only the list is rolled: scrollIntoView moves the page round it as well, which no finger can.
    card.evaluate("""(e, w) => { const l = e.closest('.h-bans'), a = e.getBoundingClientRect(), b = l.getBoundingClientRect(), up = a.top - b.top, down = a.bottom - b.bottom;
      l.scrollTop += w === 'start' ? up : w === 'end' ? down : w === 'center' ? (up + down) / 2 : up < 0 ? up : Math.max(0, Math.min(down, up)); }""", where)
    p.page.wait_for_timeout(200)
    b, list_ = card.bounding_box(), p.page.locator('.h-bans').bounding_box()
    top, foot = max(b['y'], list_['y']), min(b['y'] + b['height'], list_['y'] + list_['height'])
    p.page.mouse.move(b['x'] + 60, (top + foot) / 2)
    p.page.mouse.down()
    p.page.wait_for_selector('.h-hold', timeout=3000)
    p.page.mouse.up()
    p.page.wait_for_timeout(750)
    return p.page.evaluate(HELD)


def let_go(p):
    p.page.keyboard.press('Escape')
    p.page.wait_for_selector('.h-hold', state='detached', timeout=3000)
    p.page.wait_for_timeout(300)


EVERY = ['Open', 'Rename', 'Copy link', 'Report', 'Remove']


def stands(where, h, size, top, foot):
    """Nothing of the menu off the screen, under the clock or the home bar, and nothing on anything else."""
    if not h['card'] or h['lift'] != 'matrix(1.035, 0, 0, 1.035, 0, 0)': return fault(where, f'the card is not lifted as it was: {h["card"]}, {h["lift"]}')
    if not h['facts']: return fault(where, 'nothing is said about the app')
    got = [a['name'] for a in h['acts']]
    if got != EVERY: fault(where, f'the buttons are {got}')
    for name, r in [('what is said', h['facts'])] + [(a['name'], a) for a in h['acts']]:
        if r['l'] < 8 or r['r'] > size[0] - 8 or r['t'] < top or r['b'] > size[1] - foot: fault(where, f'{name} is off the screen: {r}')
    row = {'t': min(a['t'] for a in h['acts']), 'b': max(a['b'] for a in h['acts'])}
    order = [h['card'], h['facts'], row] if h['facts']['t'] > h['card']['t'] else [row, h['facts'], h['card']]
    for (one, two), what in zip(zip(order, order[1:]), ('card and words' if order[0] is h['card'] else 'buttons and words', 'words and buttons' if order[0] is h['card'] else 'words and card')):
        if two['t'] - one['b'] < 5: fault(where, f'{what} are {two["t"] - one["b"]:.0f} apart')
    for a, b in zip(h['acts'], h['acts'][1:]):
        if b['l'] - a['r'] < 4: fault(where, f'{a["name"]} and {b["name"]} are {b["l"] - a["r"]:.0f} apart')
    under = [a['name'] for a in h['acts'] if not a['free']]
    if under: fault(where, f'{under} lie under something')
    if h['page']: fault(where, f'the page itself has moved by {h["page"]}')
    if h['read'] < 4.5: fault(where, f'the words stand out {h["read"]:.1f} to 1')
    if h['cut']: fault(where, 'what is said is cut off')
    if not re.match(r'rgb\(', h['ground'] or ''): fault(where, f'the blurred page shows through under the words: {h["ground"]}')


def part_hold(browser):
    """The library is the list Apple asks for (4.7.4): every app on the phone is a card, and a held card says what it is, when it came and what
    it can use, with Report beside Open, Rename and Remove (Julian, 23 December 2026: "from the mini app library, not from the settings page")."""
    tools = [tool('waterap1', 'Water', 9), tool('runapp01', 'Morning Runs', 40, given='Running'), tool('aiapp001', 'Plant Diary', 2), tool('chgapp01', 'Workout Log', 1), tool('longapp1', 'A Very Long Name For An App', 0)]
    pages = {'waterap1': page_of('water'), 'runapp01': page_of('running').replace('<title>Running</title>', '<title>Morning Runs</title>').replace('NAME: Running', 'NAME: Morning Runs'), 'aiapp001': app('<h1>Plants</h1>'), 'chgapp01': page_of('workouts').replace('</body>', '<p>More</p></body>'), 'longapp1': app('<h1>Long</h1>', name='A Very Long Name For An App')}
    p = Phone(browser, tools=tools, things={'hidden-apps': {'aiapp001': NOW}}, pages=pages)
    p.page.wait_for_selector('.h-ban')
    p.page.wait_for_timeout(900)
    cards = p.page.evaluate("[...document.querySelectorAll('.h-ban')].map((e) => e.dataset.tid)")
    if sorted(cards) != sorted(t['id'] for t in tools): fault('hold', f'not every app is in the library: {cards}')
    d = lambda n: 'Added ' + time.strftime('%-d %B', time.localtime((NOW - n * DAY - 1000) / 1000)) + (time.strftime(' %Y', time.localtime((NOW - n * DAY - 1000) / 1000)) if time.localtime((NOW - n * DAY - 1000) / 1000).tm_year != time.localtime().tm_year else '')
    ai = 'Can keep what you save, see photos you pick, look things up and ask Claude'
    want = {'waterap1': ['Drink enough, one tap a cup', d(9), 'Can keep what you save'], 'chgapp01': ['Log every set, beat last time', d(1), ai],
            'aiapp001': ['What needs water today', 'Hidden, because you reported it', d(2), ai], 'longapp1': ['What needs water today', d(0), ai]}
    for id in cards:
        h = hold(p, id)
        stands(f'hold, {id}', h, PRO, 0, 0)
        if h['id'] != id: fault('hold', f'holding {id} lifts {h["id"]}')
        if id in want and h['said'] != want[id]: fault('hold', f'{id} says {h["said"]}, wanted {want[id]}')
        if id == 'runapp01' and (h['said'][-2:] != [d(40), 'Can keep what you save and see where you are'] or len(h['said']) != 3): fault('hold', f'the running app says {h["said"]}')
        if re.search(r'\bget\b|★|☆|£|\bfree\b|\brating|made (for you )?(with|by) AI', ' '.join(h['said']), re.I): fault('hold', f'it reads like a shop, or says who made it: {h["said"]}')
        let_go(p)
    # Somebody who cannot hold: a button after each card, named, that is not seen and that no finger finds; the same menu, and back to where they were.
    opts = p.page.evaluate("[...document.querySelectorAll('.h-opt')].map((e) => { e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(), c = e.previousElementSibling, q = c.getBoundingClientRect(), hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return { name: e.getAttribute('aria-label'), of: c.dataset.tid, seen: getComputedStyle(e).clipPath, hit: !!hit && !!hit.closest('.h-opt'), on: r.top >= q.top && r.bottom <= q.bottom && r.right <= q.right && r.left >= q.left }; })")
    names = {t['id']: t['name'] for t in tools}
    if [o['of'] for o in opts] != cards or any(o['name'] != 'Options for ' + names[o['of']] for o in opts): fault('hold', f'the buttons for somebody who cannot hold are {opts}')
    if any(o['hit'] or 'inset(50%' not in o['seen'] or not o['on'] for o in opts): fault('hold', f'they are seen, or a finger finds them, or they do not lie on their card: {opts}')
    for id in cards:
        b = p.page.get_by_role('button', name='Options for ' + names[id], exact=True)
        b.focus()
        p.page.keyboard.press('Enter')
        p.page.wait_for_timeout(750)
        h = p.page.evaluate(HELD)
        if h['id'] != id or not h['inside']: fault('hold', f'"Options for {names[id]}" opens the menu of {h["id"]}, with VoiceOver in it: {h["inside"]}')
        stands(f'hold, by its button, {id}', h, PRO, 0, 0)
        went = []
        for _ in range(len(EVERY) + 1):
            p.page.keyboard.press('Tab')
            went.append(p.page.evaluate("() => (document.activeElement.closest('.h-hold') || { }) && document.activeElement.textContent.trim()"))
        if went != EVERY + ['Open']: fault('hold', f'a keyboard goes through {went}')
        let_go(p)
        if p.page.evaluate("() => document.activeElement.getAttribute('aria-label')") != 'Options for ' + names[id]: fault('hold', 'closing the menu does not lead back to the button it came from')
    # Report from it, and the card says so.
    hold(p, 'waterap1')
    p.page.locator('.h-hold-act', has_text='Report').click()
    p.page.wait_for_selector('.k-sheet')
    p.page.wait_for_timeout(400)
    if p.page.locator('.h-hold, .h-ban.is-held').count(): fault('hold', 'the menu stands under the report sheet')
    p.press('It does not work properly')
    p.page.wait_for_timeout(250)
    if not p.to('report') or p.to('report')[-1].get('name') != 'Water': fault('hold', 'Report from the library sent nothing, or not that app')
    p.press('Hide it')
    h = hold(p, 'waterap1')
    if 'Hidden, because you reported it' not in h['said'] or 'Hidden after your report' not in p.words('.h-ban[data-tid="waterap1"]'): fault('hold', f'a hidden app is not said to be hidden: {h["said"]}')
    let_go(p)
    # Remove still asks twice, and takes its button with it.
    hold(p, 'chgapp01')
    p.page.locator('.h-hold-act', has_text='Remove').click()
    p.page.wait_for_timeout(200)
    if p.read('app:chgapp01') is None: fault('hold', 'Remove does not ask twice')
    p.page.locator('.k-sheet').get_by_role('button', name='Remove it').click()
    p.page.wait_for_timeout(1300)
    if any(t['id'] == 'chgapp01' for t in p.read('tools')) or p.page.locator('.h-ban').count() != 4 or p.page.locator('.h-opt').count() != 4: fault('hold', 'Remove did not take the app away, card and button')
    hold(p, 'longapp1')
    p.page.locator('.h-hold-act', has_text='Open').click()
    p.page.wait_for_selector('.ap-frame', timeout=5000)
    # The page and the row it had are gone for good (31 December 2026): the library is the list, and a held card copies the link.
    p.go('mine')
    p.page.wait_for_selector('.h-ban', timeout=5000)
    if p.page.locator('.mi-row').count(): fault('hold', '#/mine still opens a page of its own')
    p.go('you')
    p.page.wait_for_selector('.y-row')
    if 'mini apps' in p.words('.y2'): fault('hold', 'You still has a row for the list')
    p.done('hold')
    # At the top, in the middle and at the foot of the list, on three phones with their clock and home bar.
    n = 0
    many = [tool(f'plant{i:03d}', f'Plant Diary {i}', i) for i in range(12)]
    for size, top, foot in ((SE, 20, 0), (PRO, 59, 34), ((440, 956), 62, 34)):
        for dark in (False, True):
            p = Phone(browser, size=size, dark=dark, tools=many, pages={t['id']: app('<h1>Plants</h1>', name=t['name']) for t in many}, things={'hidden-apps': {'plant006': NOW}})
            p.page.evaluate("([t, b]) => { const s = document.documentElement.style; s.setProperty('--st', t + 'px'); s.setProperty('--sb', b + 'px'); }", [top, foot])
            p.page.wait_for_selector('.h-ban')
            p.page.wait_for_timeout(900)
            ids = p.page.evaluate("[...document.querySelectorAll('.h-ban')].map((e) => e.dataset.tid)")
            sides = set()
            # The first, the hidden one (it says the most) wherever the list can put it, and the last.
            for id, at in ((ids[0], 'start'), ('plant006', 'start'), ('plant006', 'center'), ('plant006', 'end'), (ids[-1], 'end')):
                h = hold(p, id, at)
                stands(f'hold {size[0]}x{size[1]}{", dark" if dark else ""}, {id} at {at}', h, size, top, foot)
                if h['facts'] and h['card']: sides.add(h['facts']['t'] > h['card']['t'])
                n += 1
                let_go(p)
            if len(sides) != 2: fault(f'hold {size[0]}x{size[1]}', 'the menu never went over a card: this measures nothing')
            p.done('hold')
    # The web link: the menu it has always had.
    p = Phone(browser, query='?i=t-secret', tools=tools, pages=pages)
    p.page.wait_for_selector('.h-ban')
    p.page.wait_for_timeout(900)
    h = hold(p, 'waterap1')
    if [a['name'] for a in h['acts']] != ['Open', 'Rename', 'Remove'] or h['facts'] or p.page.locator('.h-opt').count(): fault('hold', f'the web link’s menu has changed: {h}')
    p.done('hold')
    say(f'hold: all {len(tools)} apps in the library, each with its line, date, what it can use and Report under its held card, by a finger and by a button of its own; {n} places on three phones; the web link as it was')


# --------------------------------------------------------------------------------------------------------------- row 8.3
def part_repair(browser):
    """An app made with AI that faults as it starts sends nothing until they tap; the repaired page is read before it opens."""
    # The browser's own message about a fault can quote what somebody saved, so this one does.
    broken = app('<h1 id="v">Plants</h1>', "document.getElementById('v').textContent='half';host.get('note').then(function(v){throw new Error('planted fault: \"'+v+'\" is not a plant')})")
    whole = app('<h1 id="v">mended</h1>', "document.getElementById('v').dataset.ok='1'")
    line = 'This app did not start properly. Fix it?'
    p = Phone(browser, make={'repair': whole}, tools=[tool('aiapp001', 'Plant Diary')], pages={'aiapp001': broken}, things={'d:aiapp001': {'note': 'Gerald the fern'}})
    p.enter('aiapp001')
    p.page.wait_for_timeout(700)
    if line not in p.words('.ap-wrap'): fault('repair', f'no line about it: "{p.words(".ap-wrap")[:80]}"')
    if p.to('make'): fault('repair', f'sent before the tap: {[b.get("kind") for b in p.to("make")]}')
    p.page.get_by_role('button', name='Not now').click()
    p.page.wait_for_timeout(300)
    if p.page.locator('.ap-fault').count() or p.to('make'): fault('repair', '"Not now" did not leave it alone')
    p.go('')
    p.enter('aiapp001')
    p.page.wait_for_timeout(500)
    if p.page.locator('.ap-fault').count(): fault('repair', 'asked again about the same version straight after a "Not now"')
    p.page.reload()
    p.enter('aiapp001')
    p.page.wait_for_timeout(700)
    p.page.get_by_role('button', name='Fix it').click()
    p.page.wait_for_function("() => { const f = document.querySelector('.ap-frame'); return f && !document.querySelector('.ap-mend') }", timeout=8000)
    p.page.wait_for_timeout(800)
    kinds = [b.get('kind') for b in p.to('make')]
    if kinds != ['repair', 'check']: fault('repair', f'a tap on "Fix it" sent {kinds}: the repaired page has to be read before it opens')
    said = p.to('make', 'repair')[0].get('err', '') if p.to('make', 'repair') else ''
    if 'planted fault' not in said or 'Gerald' in json.dumps(p.to('make', 'repair')): fault('repair', f'the fault went as "{said}": it should say what went wrong, and none of what they saved')
    if p.inner().evaluate("document.getElementById('v').textContent") != 'mended' or p.read('app:aiapp001') != whole: fault('repair', 'the repaired page is not in its place')
    p.done('repair')
    # Repaired into something that is not allowed: it never opens, and it is said.
    p = Phone(browser, make={'repair': whole, 'check': {'ok': True, 'safe': False, 'why': 'harm'}}, tools=[tool('aiapp001', 'Plant Diary')], pages={'aiapp001': broken})
    p.enter('aiapp001')
    p.page.wait_for_timeout(700)
    p.page.get_by_role('button', name='Fix it').click()
    p.page.wait_for_timeout(1200)
    if p.read('app:aiapp001') != broken: fault('repair', 'a repaired page that was turned down took the app’s place')
    if not p.page.locator('.k-toast').count() or not p.page.locator('.ap-fault').count(): fault('repair', 'a repair that failed says nothing')
    p.done('repair')
    # Every new page has a fault too: it is offered twice and then no more, so a stubborn one is not paid for over and over.
    tries = []
    p = Phone(browser, make={'repair': lambda b: tries.append(1) or broken.replace('Plants', f'Plants, try {len(tries)}')}, tools=[tool('aiapp001', 'Plant Diary')], pages={'aiapp001': broken}, things={'d:aiapp001': {'note': 'x'}})
    p.enter('aiapp001')
    for _ in range(3):
        p.page.wait_for_timeout(1100)
        if p.page.locator('.ap-fault').count(): p.page.get_by_role('button', name='Fix it').click()
    p.page.wait_for_timeout(1100)
    if len(tries) != 2 or p.page.locator('.ap-fault').count(): fault('repair', f'a fault that comes back every time was sent {len(tries)} times, and the line is {"still" if p.page.locator(".ap-fault").count() else "not"} there')
    p.done('repair')
    # One of ours that a change broke cannot be written again: the change is taken back, and that needs nobody.
    water = page_of('water')
    p = Phone(browser, tools=[tool('chgapp01', 'Water')], pages={'chgapp01': water.replace('</body>', "<script>throw new Error('planted fault')</script></body>")}, things={'app-prev:chgapp01': water})
    p.enter('chgapp01')
    p.page.wait_for_timeout(700)
    if 'Undo the last change?' not in p.words('.ap-wrap'): fault('repair', 'one of ours that a change broke is not offered its undo')
    else:
        p.page.get_by_role('button', name='Undo it').click()
        p.page.wait_for_timeout(700)
        if p.read('app:chgapp01') != water or p.to('make') or p.page.locator('.ap-fault').count(): fault('repair', 'Undo did not put it back by itself')
    p.done('repair')
    # The web link goes on mending by itself.
    p = Phone(browser, make={'repair': whole}, query='?i=t-secret', tools=[tool('aiapp001', 'Plant Diary')], pages={'aiapp001': broken})
    p.enter('aiapp001')
    p.page.wait_for_timeout(1500)
    if [b.get('kind') for b in p.to('make')] != ['repair', 'check'] or p.page.locator('.ap-fault').count(): fault('repair', f'on the web link: sent {[b.get("kind") for b in p.to("make")]}')
    p.done('repair')
    say('repair: nothing goes until "Fix it"; the repaired page is read first and one that is turned down never opens; the web link mends by itself as before')


# --------------------------------------------------------------------------------------------------------------- row 7.2
def part_customise(browser):
    """Customise on one of our own apps switches its parts, and the page stays the built-in text; below them is the way to ask for any other change
    (row 7.2, narrowed on 23 December 2026: what a change makes of it is tests/change.py --only=own,care)."""
    water = page_of('water')
    p = Phone(browser, tools=[tool('waterap1', 'Water'), tool('chgapp01', 'My Water', given='Water'), tool('booksap1', 'Books')], pages={'waterap1': water, 'chgapp01': water.replace('</body>', '<p>More</p></body>'), 'booksap1': page_of('books')})
    p.enter('waterap1')
    looks.customise(p.page)
    tiles = p.page.locator('.cu .aq-tile')
    if not p.page.locator('.cu-box textarea').count() or tiles.count() < 5 or p.sheet(): fault('customise', f'our own app: "{p.words(".cu")[:200]}"')
    for i in (0, 3):
        if tiles.nth(i).get_attribute('aria-pressed') != 'true': fault('customise', f'part {i} of our own app is out before it was tapped')
        tiles.nth(i).click()
    p.page.wait_for_function("() => [0, 3].every((i) => document.querySelectorAll('.cu .aq-tile')[i].getAttribute('aria-pressed') === 'false') && !document.querySelector('.cu-cover')")
    now = p.read('app:waterap1')
    off = re.search(r' data-off="([^"]*)"', now)
    if not off or not off.group(1).split() or now.replace(off.group(0), '') != water: fault('customise', 'after switching two parts the page is not the built-in one with only its parts mark changed')
    looks.close(p.page)
    if p.page.locator('.sh-ai').count(): fault('customise', 'our own app is marked AI-made after its parts were switched')
    # The AI's own ideas: one that is in the app by now is no idea any more, and no picture stands there twice (31 December 2026, in a real app).
    three = '<!--IDEAS: Fuel level: Tap how much petrol is left | Car wash: Show who has the sponge | Seat heights: Show how each of us likes it-->'
    w = Phone(browser, tools=[tool('carapp01', 'Car Turns', 1), tool('carapp02', 'Our Car')], pages={'carapp01': app('<h1>Cars</h1><p>Fuel level</p>' + three), 'carapp02': app('<h1>Cars</h1>' + three)})
    for id, want in (('carapp01', 2), ('carapp02', 3)):
        w.enter(id)
        looks.customise(w.page)
        got = w.page.evaluate("() => [...document.querySelectorAll('.cu .aq-tile')].map((t) => [t.innerText.trim(), (t.querySelector('svg, img') || t).outerHTML])")
        if len(got) != want or len({x[1] for x in got}) != want: fault('customise', f'ideas: {[x[0] for x in got]} with {len({x[1] for x in got})} pictures, wanted {want} of each')
        looks.close(w.page)
    w.done('customise')
    # With nothing asked for, nothing is sent and the page stays.
    p.go('make?edit=waterap1&k=1')
    p.page.wait_for_timeout(700)
    if p.to('make') or 't/waterap1' not in p.page.url: fault('customise', f'#/make?edit= led to {p.page.url}, sent {len(p.to("make"))}')
    # The box, and what is said beside it before a word is typed.
    p.enter('waterap1')
    looks.customise(p.page)
    p.page.locator('.cu-box textarea').focus()
    p.page.wait_for_selector('.cu-note')
    if 'go to Claude' not in p.words('.cu-note') or p.to('make'): fault('customise', f'the box for a change of our own app says "{p.words(".cu-note")[:300]}", sent {len(p.to("make"))}')
    looks.close(p.page)
    # The one the AI has changed can still be changed.
    p.enter('chgapp01')
    looks.customise(p.page)
    if not p.page.locator('.cu-box textarea').count(): fault('customise', 'an app the AI has changed cannot be changed any more')
    p.done('customise')
    say(f'customise: two parts of our own app switched ({off.group(1) if off else "none"}), and its page is the built-in text but for that; the box for any other change is there')


# ----------------------------------------------------------------------------------------- a fault from before, on the web link too
def part_mic(browser):
    """The microphone is in the bottom right corner of the box, on the describe page as in the change sheet, empty and with six lines in
    it, and no word runs under it. For everyone (the lead, 22 December 2026): it floated 54 points in, where the first screen's arrow is."""
    six = '\n'.join(['a log of every plant in the whole of our flat and what each one needs this week'] * 3 + ['with a photo', 'and a reminder', 'and a big button'])
    n = 0
    for query, name in (('?i=t-secret', 'the web link'), ('?i=t-secret&apple=1', 'the App Store version')):
        for size in (SE, PRO):
            p = Phone(browser, size=size, query=query, tools=[tool('aiapp001', 'Plant Diary')], pages={'aiapp001': app('<h1>Plants</h1>')})
            for where in ('the describe page', 'Customise') if 'apple' not in query else ('Customise',):  # the App Store version has one box, the first screen's
                # In Customise (23 December 2026) the box begins as one line, and the arrow takes the microphone's place once there are words.
                box, mic = ('.k-dict textarea', '.k-dict .k-mic') if where == 'the describe page' else ('.cu-box textarea', '.cu-box .cu-go')
                if where == 'the describe page':
                    p.go('make?k=1')
                    p.page.wait_for_selector('.mk-text')
                else:
                    p.enter('aiapp001')
                    looks.customise(p.page)
                if not p.page.evaluate("'SpeechRecognition' in window || 'webkitSpeechRecognition' in window"):
                    p.done('mic')
                    return say(f'mic: not measured: {ENGINE} here has no dictation, so no microphone is shown')
                for typed in ('', six):
                    p.page.locator(box).fill(typed)
                    p.page.wait_for_timeout(300)
                    at = p.page.evaluate("""([box, mic]) => { const t = document.querySelector(box), b = t.getBoundingClientRect(), w = (t.closest('.cu-box') || t).getBoundingClientRect(), m = document.querySelector(mic).getBoundingClientRect();
                      return { right: w.right - m.right, bottom: w.bottom - m.bottom, clear: m.left - (b.right - parseFloat(getComputedStyle(t).paddingRight)), says: document.querySelector(mic).getAttribute('aria-label') } }""", [box, mic])
                    here = f'{name}, {size[0]} by {size[1]}, {where}, {"six lines" if typed else "nothing"} typed'
                    if where == 'Customise' and at['says'] != ('Make this change' if typed else 'Dictate'): fault('mic', f'{here}: the button in the box is "{at["says"]}"')
                    if not (0 <= at['right'] <= 16 and 0 <= at['bottom'] <= 16): fault('mic', f'{here}: the button is {at["right"]:.0f} points from the right of its box and {at["bottom"]:.0f} from the bottom')
                    if at['clear'] < 0: fault('mic', f'{here}: words can run {-at["clear"]:.0f} points under the button')
                    n += 1
            p.done('mic')
    say(f'mic: in the bottom right corner of its box, and clear of the words, in all {n} places')


# ---------------------------------------------------------------------------------------------------------------- the laws
def js_of(path, name):
    return re.search(r'export const ' + name + r' = String\.raw`(.*?)`;\s*$', (ROOT / path).read_text(), re.S | re.M).group(1)


# As tests/laws.py and tests/ready.py run them: the laws of layout and the older measured checks, on whatever is on screen.
def laws_js():
    return '() => { ' + js_of('src/lib/laws.ts', 'LAWS_JS') + '\n' + js_of('src/lib/fussy.ts', 'FUSSY_JS') + r'''
window.__check = function () { var o = []; document.querySelectorAll('.k-confetti').forEach(function (c) { c.style.display = 'none'; }); document.getAnimations().forEach(function (a) { try { a.finish(); } catch (e) {} });
  lawsCheck(null).forEach(function (f) { o.push(f.law + ' | ' + f.at + ' | ' + f.say); });
  fussyCheck(null).forEach(function (f) { o.push('fussy:' + f.id + ' | ' + f.say); }); return o; }; }'''


# What the laws do not say about a sheet or a page here: every tap 44 points, nothing past the sides, nothing cut off by the sheet.
OWN = """() => { const out = []; const app = document.querySelector('.app').getBoundingClientRect(); const top = document.querySelector('.k-sheet') || document.querySelector('.cu-sheet') || [...document.querySelectorAll('.scr')].find((e) => getComputedStyle(e).visibility !== 'hidden');
  const seen = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.bottom > app.top && r.top < app.bottom };
  top.querySelectorAll('button, a').forEach((b) => { if (!seen(b)) return; const r = b.getBoundingClientRect(); const flat = getComputedStyle(b).display.startsWith('inline');
    const inHead = b.closest('.k-sheet-head, .scr-top, .ap-hb'); if (!inHead && !b.closest('.h-lib2 .h-bans') && (r.height < 40 || r.width < 40) && !b.matches('.k-switch')) out.push('under 44 points to tap: "' + (b.textContent.trim() || b.getAttribute('aria-label')).slice(0, 30) + '" ' + Math.round(r.width) + ' by ' + Math.round(r.height)); });
  top.querySelectorAll('*').forEach((e) => { if (e.closest('svg, iframe, .h-peek') || ![...e.childNodes].some((n) => n.nodeType === 3 && n.nodeValue.trim())) return; const r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2) return; // nothing there, or only read out: the menu's title, which is drawn as .mn-name
    let row = e.parentElement; while (row && row !== top && !(/auto|scroll/.test(getComputedStyle(row).overflowX) && row.scrollWidth > row.clientWidth + 1 && row.clientHeight < app.height * 0.55)) row = row.parentElement; const runs = row && row !== top; // a row that is swiped sideways runs off the side on purpose
    if ((r.left < app.left + 11.5 && !(runs && row.scrollLeft > 0)) || (r.right > app.right - 11.5 && !runs)) out.push('"' + e.textContent.trim().slice(0, 30) + '" is nearer than 12 points to the side');
    if (e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).textOverflow === 'ellipsis' && getComputedStyle(e).display !== 'inline') out.push('ends in dots: "' + e.textContent.trim().slice(0, 40) + '"'); });
  const s = document.querySelector('.k-sheet'); if (s) { const r = s.getBoundingClientRect(); if (r.top < app.top - 1 || r.bottom > app.bottom + 1) out.push('the sheet does not fit the screen');
    // A sheet ends on the screen's edge, and nothing to tap lies under the home bar (Julian, 23 December 2026: "It's not actually at the bottom").
    if (!s.closest('.is-top') && innerWidth < 700) { const k = s.getAnimations().length ? 'moving' : ''; if (!k && (r.bottom < app.bottom - 0.6 || r.left > app.left + 0.6 || r.right < app.right - 0.6)) out.push('the sheet floats: ' + Math.round(app.bottom - r.bottom) + ' points of the app under it, ' + Math.round(r.left - app.left) + ' beside it');
      const sb = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sb')) || 0, body = s.querySelector('.k-sheet-body'); const roll = [body, ...s.querySelectorAll('.k-sheet-body *')].find((e) => e && /auto|scroll/.test(getComputedStyle(e).overflowY) && e.scrollHeight > e.clientHeight + 1); const was = roll ? roll.scrollTop : 0; if (roll) roll.scrollTop = 1e6;
      s.querySelectorAll('button, a, input, textarea').forEach((b) => { const q = b.getBoundingClientRect(); if (q.height && q.top < app.bottom && q.bottom > app.bottom - sb + 0.6) out.push('under the home bar: "' + (b.textContent.trim() || b.getAttribute('aria-label') || b.tagName).slice(0, 30) + '"'); }); if (roll) roll.scrollTop = was; } }
  return out; }"""


def screens(browser, size, dark, show=False):
    """Every new screen, one after another, with the longest name an app can have; or, to show somebody, with apps the AI really wrote."""
    long, page = 'Our Whole Flat’s Plant Diary', app('<h1>Plants</h1>', name='Our Whole Flat’s Plant Diary')
    other, broken = 'Fern Facts', app('<h1>Plants</h1>', "throw new Error('planted fault')", name='Fern Facts')
    # To show somebody: the iPhone app itself, where there is a build of it (an app there leaves room for the clock once, not twice).
    place = {'at': 'ios/', 'query': ''} if show and (IOS / 'index.html').exists() else {}
    if show:
        build = lambda name: (ROOT / 'tests/kit/builds' / name).read_text()
        # Made on 17 December, before the check for words that lie over a drawing: its one such fault is put right here.
        long, page = 'Christmas Planner', build('17dec-kit-xmas.html').replace('grid-template-columns:1fr auto;gap:8px 12px', 'grid-template-columns:auto 1fr;gap:8px 12px')
        other, broken = 'Urge Log', build('17dec-kit-urge.html').replace('</body>', "<script>throw new Error('planted fault')</script></body>")
    # The longest of the server's sentences (supabase/functions/make/rules.ts), and a safe version beside it.
    no = json.dumps({'t': 'no', 'say': "We can't make that one. Tell us what you want to keep track of or get done, and we'll make that. Your phone's own password keeper is the safe place for those.", 'tap': 'A checklist for looking after my phone', 'safe': 'a checklist for looking after my phone', 'care': False}) + '\n'
    p = Phone(browser, size=size, dark=dark, **place, make={'ask': no}, net=lambda b: NO if b.get('kind') == 'ai' else YES, tools=[tool('waterap1', 'Water', 9), tool('runapp01', 'Running', 6), tool('aiapp002', other, 2), tool('aiapp001', long, 1)],
              pages={'aiapp001': page, 'aiapp002': broken, 'waterap1': page_of('water'), 'runapp01': page_of('running')})
    p.page.wait_for_selector('.h-ban')
    p.page.wait_for_timeout(1800)
    yield p, 'library'
    hold(p, 'aiapp001', 'start')
    yield p, 'a held card'
    let_go(p)
    p.go('safe')
    yield p, 'kept safe'
    p.page.evaluate("document.querySelector('.sf-scr .scr-body').scrollTop = 1e6")
    p.page.wait_for_timeout(150)
    yield p, 'kept safe, at its end'
    f = p.enter('aiapp001')
    yield p, 'an app’s bar'
    p.page.locator('.hb-gear').click()
    p.page.wait_for_timeout(200)
    yield p, 'the menu'
    p.press('How your apps are kept safe')
    yield p, 'kept safe, over an app'
    p.press('Close')
    p.press('Back')
    p.page.wait_for_timeout(500)  # timing: the page slides away
    f.evaluate('() => { host.photo(); }')
    p.page.wait_for_timeout(350)
    yield p, 'the photo sheet'
    p.press('Close')
    p.page.wait_for_timeout(800)
    f.evaluate("() => { host.web('weather', { place: 'Leeds' }); }")
    p.page.wait_for_timeout(350)
    yield p, 'the one question'
    p.press('Yes, for this app')
    f.evaluate("() => { host.ai('What should I get my gran?', { job: 'ideas' }); }")
    p.page.wait_for_timeout(500)
    yield p, 'what is about to be sent'
    p.press('Send')
    p.page.wait_for_timeout(300)
    yield p, 'blocked, over an app'
    p.press('Carry on with this app')
    looks.customise(p.page)
    yield p, 'the change sheet'
    looks.close(p.page)
    p.enter('waterap1')
    p.page.locator('.hb-gear').click()
    p.page.wait_for_timeout(200)
    yield p, 'the menu of one of ours'
    p.press('Back')
    p.page.wait_for_timeout(500)  # timing: the page slides away
    looks.customise(p.page)
    yield p, 'customise one of ours'
    looks.close(p.page)
    report_from(p, 'aiapp001')
    yield p, 'the report sheet'
    p.press('It does not work properly')
    p.page.wait_for_timeout(200)
    yield p, 'reported'
    p.press('Keep it')
    p.report = False
    report_from(p, 'aiapp001')
    p.press('Something harmful or upsetting')
    p.page.wait_for_timeout(300)
    yield p, 'a report that did not go'
    p.press('Done')
    yield p, 'a hidden app'
    p.enter('aiapp002')
    p.page.wait_for_timeout(700)
    yield p, 'an app that did not start'
    p.go('start')
    p.page.fill('.h-start .h-box', 'which days are safe')
    p.page.click('.h-send')
    p.page.wait_for_selector('.sh-no', timeout=6000)
    yield p, 'turned down'
    p.report = True  # there is a connection again
    p.page.get_by_role('button', name='Tell us').click()
    p.page.wait_for_selector('.pn', state='attached')
    p.page.wait_for_timeout(700)  # timing: the words of the plane stand
    yield p, 'sent'
    p.page.wait_for_selector('.pn', state='detached')
    yield p, 'told'
    p.make = {'ask': NO}
    p.go('start')
    p.page.fill('.h-start .h-box', 'a counter for my press-ups')
    p.page.click('.h-send')
    p.page.wait_for_timeout(700)
    if p.page.locator('.sh-no').count(): yield p, 'blocked'
    p.go('start')
    p.page.fill('.h-start .h-box', 'test')
    p.page.click('.h-send')
    p.page.wait_for_selector('.h-chips-say:has-text("Say in a few words")')
    p.page.wait_for_timeout(200)
    yield p, 'what should it do'
    p.done('laws')


# Allowed, each with its reason. Only what was there before these screens, and is somebody else's.
LEAVE = [
    ('*', 'corner | Home |'),                           # the bar's Home button: a point nearer the top than the side, on the web link too
    ('library', 'corner |'),                            # the round buttons at the top of the library, as they were
    ('library', 'covered_words | Make me a…'),          # the light that lies over the bar, and lets every tap and word through
    ('a held card', 'under 44 points to tap: "Everything"'),  # the same, under the menu's veil, where it cannot be tapped at all
    ('library', 'under 44 points to tap: "Everything"'),  # our name at the top: a second way to the top of the page
    ('customise one of ours', 'fussy:near_edges |'),    # "In your app" stands 2 points in from the list under it, on the web link too
    # The name on an app's bar and on its card in the library: 28 letters fit on neither, and both have always cut it.
    ('*', 'dots | Our Whole Flat’s Plant D |'), ('*', 'cut_off | Our Whole Flat’s Plant D |'), ('*', 'words_on_words | Our Whole Flat’s P |'), ('an app’s bar', 'ends in dots: "Our Whole Flat’s Plant Diary"'),
]


def part_laws(browser):
    """The laws of layout on every new screen, at three sizes, light and dark."""
    js = laws_js()
    n = 0
    told = set()
    for size, name in ((SE, '375 by 667'), (PRO, '402 by 874'), (PAD, 'iPad')):
        for dark in (False, True):
            for p, state in screens(browser, size, dark):
                if size == PRO: p.page.evaluate("() => document.documentElement.style.setProperty('--sb', '34px')")  # an iPhone with a home bar
                p.page.evaluate(js)
                p.page.wait_for_timeout(100)
                inside = p.page.evaluate("() => document.querySelector('.app').getBoundingClientRect().width < innerWidth - 1")
                for f in p.page.evaluate('() => window.__check()') + p.page.evaluate(OWN):
                    if inside and f.startswith('corner |'): continue  # measured from the window, not from the app's own frame
                    if any(s in (state, '*') and f.startswith(k) for s, k in LEAVE): continue
                    key = (state, f[:90])
                    if key in told: continue  # said once, not once for each size
                    told.add(key)
                    fault(f'laws, {name}{", dark" if dark else ""}, {state}', f[:230])
                n += 1
    say(f'laws: {n} screens measured (375 by 667, 402 by 874 and an iPad, light and dark)')


# ---------------------------------------------------------------------------------------------------- the iPhone's own build
def part_iphone(browser):
    """The same screens are simply on in the iPhone app, and only our own apps draw a reminder row."""
    if not (IOS / 'index.html').exists():
        say(f'iphone: not tried: no iPhone build in {IOS} (VITE_NATIVE=1 npx vite build --outDir dist-ios)')
        return
    code = ''.join(f.read_text() for f in (IOS / 'assets').glob('*.js'))
    for w in ('Rewrite it', 'Start building', 'reads every report', 'rewrites your app'):
        if w in code: fault('iphone', f'"{w}" is in the iPhone app')
    p = Phone(browser, at='ios/', query='', tools=[tool('waterap1', 'Water'), tool('aikitap1', 'My Water', given='Water')], pages={'waterap1': page_of('water'), 'aikitap1': page_of('water').replace('</body>', '<p>More</p></body>')})
    for id, want in (('waterap1', True), ('aikitap1', False)):
        f = p.enter(id)
        p.page.wait_for_timeout(900)
        has = f.evaluate("!!document.querySelector('[data-hostop=remind]')")
        if has != want: fault('iphone', f'{"our own app" if want else "an app the AI changed"} {"draws" if has else "does not draw"} a reminder row in its settings')
        if f.evaluate("!!document.querySelector('[data-hostop=report]')") is not True: fault('iphone', 'the kit does not draw its own Report row: this part measures nothing')
        f.evaluate("parent.postMessage({__host:1,op:'remind'},'*')")
        p.page.wait_for_timeout(300)
        if ('Daily reminder' in p.sheet()) != want: fault('iphone', f'{"our own app" if want else "an app the AI changed"}: asking for a reminder gave "{p.sheet()[:40]}"')
        if want: p.press('Close')
    if p.page.locator('.sh-ai').count(): fault('iphone', 'the bar says who made it')
    p.page.locator('.hb-gear').click()
    p.page.wait_for_timeout(200)
    if p.page.locator('.mn-sheet .sh-ai').count() != 1: fault('iphone', 'the line in the menu is not on in the iPhone app')
    have = looks.menu_rows(p.page)
    for w in ('Daily reminder', 'How your apps are kept safe', 'Report this app', 'Remove this app'):
        if w not in have: fault('iphone', f'our own menu has no "{w}"')
    p.done('iphone')
    say('iphone: on with no switch; a reminder is for our own apps to ask for, and in our own menu for every app')


# ------------------------------------------------------------------------------------------------ the web link, as testers know it
def part_undo(browser):
    """After a change, the way back is where the note says it is, whatever the app has in it (22 December 2026): on the web link under
    Customise, because the gear there opens the app's own settings. An app with ideas in it, or one of ours, had none there."""
    ideas = '<!-- IDEAS: Add a chart of the week | Sort them by last watered | A photo of each plant -->'
    now, was = [app(f'<h1 id="v">Plants {v}</h1>{ideas}') for v in ('two', 'one')]
    water = page_of('water')
    for size in (SE, PRO):
        p = Phone(browser, size=size, query='?i=t-secret', tools=[tool('aiapp001', 'Plant Diary', 1), tool('waterap1', 'Water')], pages={'aiapp001': now, 'waterap1': water}, things={'app-prev:aiapp001': was})
        where = f'undo {size[0]}x{size[1]}'
        p.enter('aiapp001')
        looks.customise(p.page)
        row = p.page.locator('.cu-head [aria-label="Undo the last change"]')
        if row.count() != 1: fault(where, 'an app with ideas in it has no way back under Customise')
        else:
            if p.page.locator('.cu .aq-tile').count() != 3: fault(where, f'{p.page.locator(".cu .aq-tile").count()} ideas stand under it, not three')
            b = row.bounding_box()
            if b['y'] + b['height'] > size[1] or min(b['height'], b['width']) < 44: fault(where, f'it is not whole on the screen, or too small to tap: {b}')
            looks.undo(p.page)
            if 'Plants one' not in p.inner().locator('body').inner_text(): fault(where, 'it does not put the version before back')
        looks.close(p.page)
        p.enter('waterap1')
        looks.customise(p.page)
        if row.count(): fault(where, 'it is there before anything was changed')
        p.page.locator('.cu .aq-tile').nth(0).click()
        p.page.wait_for_function("() => document.querySelector('.cu .aq-tile').getAttribute('aria-pressed') === 'false' && !document.querySelector('.cu-cover')")
        if row.count() != 1: fault(where, 'one of our own apps has no way back under Customise')
        else:
            looks.undo(p.page)
            if p.read('app:waterap1') != water: fault(where, 'it does not put our own app back as it was')
        p.done(where)
    # Named again in the library: an app keeps the name it has now, so the page kept for Undo is renamed with it. Left as it was, Undo put the
    # older name back inside the app, and one that somebody had typed went to the AI with the next change (22 December 2026).
    p = Phone(browser, query='?i=t-secret', tools=[tool('aiapp001', 'Mabelwort', 1, given='Plant Diary')], pages={'aiapp001': app('<h1>Two</h1>', name='Mabelwort')}, things={'app-prev:aiapp001': app('<h1>One</h1>', name='Mabelwort')})
    p.page.locator('[data-tid="aiapp001"]').first.dispatch_event('contextmenu')
    p.page.locator('.h-hold-act', has_text='Rename').click()
    p.page.wait_for_function("() => (document.querySelector('.k-sheet input') || {}).value === 'Mabelwort'")  # the box has its name in it first
    p.page.wait_for_timeout(150)
    p.page.locator('.k-sheet input').fill('Quillfern')
    p.page.locator('.k-sheet').get_by_role('button', name='Save', exact=True).click()
    p.page.wait_for_timeout(600)
    for key, what in (('app:', 'the app'), ('app-prev:', 'the page kept for Undo')):
        got = p.read(key + 'aiapp001')
        if 'Mabelwort' in got or 'Quillfern' not in got: fault('undo', f'after a new name, {what} still has the older one in it')
    p.done('undo')
    # Customise on the smallest phone: every part of it is on the screen as it stands (nothing in it scrolls since 23 December), in our own apps with the longest lists. In 28 of the 32 its last row
    # stood past the end of the sheet, and in the App Store version in four (22 December 2026).
    for q in ('?i=t-secret', '?i=t-secret&apple=1'):
        long = ('brief', 'golf', 'quit', 'savings', 'workouts')
        p = Phone(browser, size=SE, query=q, tools=[tool(m + 'app1', m.title()) for m in long], pages={m + 'app1': page_of(m) for m in long})
        for m in long:
            p.enter(m + 'app1')
            looks.customise(p.page)
            p.page.locator('.cu .aq-tile').nth(0).click()
            p.page.locator('.cu-head [aria-label="Undo the last change"]').wait_for()
            out = p.page.evaluate("() => [...document.querySelectorAll('.cu-head > button, .cu-head h2, .cu-box, .cu .aq-tile, .cu .aq-name')].filter((e) => { const r = e.getBoundingClientRect(); return r.bottom > innerHeight - 4 || r.top < 0 || r.left < 0 || r.right > innerWidth; }).map((e) => e.textContent.slice(0, 30) || e.className)")
            if out: fault('undo', f'{m} on the smallest phone, {q}: off the screen in Customise: {out}')
            looks.close(p.page)
        p.done('undo')
    say('undo: on the web link the last change is taken back from Customise, in an app with ideas and in one of ours, on two sizes of phone; everything in Customise is in sight on the smallest')


# --------------------------------------------------------------------------------------------------------------- 25 December 2026
def part_moments(browser):
    """The pictures that say what happened (pieces/Moment.tsx) and the note at the bottom (toast in ui/kit.tsx): the note is never over a button
    that stands still, an app that is removed goes through the shredder and leaves "Removed", a tap ends it, and in the dark the lines are white."""
    shots = os.environ.get('MOMENTS')  # a folder: pictures of each, to look at
    NOTE = """() => { const n = document.querySelector('.k-toast'); if (!n) return null; const r = n.getBoundingClientRect(), app = document.querySelector('.app').getBoundingClientRect(), over = [];
      for (const b of document.querySelectorAll('.app .scr-foot button, .app .k-sheet button')) { const q = b.getBoundingClientRect(); if (q.width && q.top < r.bottom - 1 && q.bottom > r.top + 1 && q.left < r.right && q.right > r.left && b.checkVisibility()) over.push(b.innerText || b.getAttribute('aria-label')); }
      return { top: r.top, foot: app.bottom - r.bottom, h: r.height, over }; }"""
    for size, dark in ((SE, False), (PRO, True)):
        at = f'moments, {size[0]} wide'
        pic = lambda p, name: shots and p.page.screenshot(path=f'{shots}/{name}-{size[0]}.png')
        p = Phone(browser, tools=[tool('aiapp001', 'Plant Diary'), tool('aiapp002', 'Bird Walks')], pages={i: app('<h1>Plants</h1><p>One line.</p>') for i in ('aiapp001', 'aiapp002')}, size=size, dark=dark, reduce=False,
                  make={'ask': {'ok': False, 'why': 'declined'}})
        p.go('start')
        p.page.fill('.h-start .h-box', 'a drinking game for my flat')
        p.page.click('.h-send')
        p.page.wait_for_selector('.sh-no .mo-pencil svg', timeout=6000)
        p.page.wait_for_timeout(1300)  # timing: why: the pencil writes for 0.9 seconds and must then stand still
        pic(p, 'refused')
        ink = p.page.evaluate("getComputedStyle(document.querySelector('.mo-pencil [stroke=\"rgb(0,0,0)\"]') || document.body).stroke")
        if ink != ('rgb(255, 255, 255)' if dark else 'rgb(0, 0, 0)') and not (dark and ink.startswith('rgb(2')): fault(at, f'the pencil is drawn in {ink}')
        # Deleted for good, out of the tray at the foot of the library: the shredder, then the word, and nothing of it left.
        p.enter('aiapp001')
        p.page.locator('.hb-gear').click()
        p.page.wait_for_timeout(300)
        p.press('Remove this app')
        p.page.locator('.k-sheet').get_by_role('button', name='Remove it').click()
        p.page.locator('.tr').click()
        p.page.wait_for_timeout(700)
        r = p.page.locator('.tr-body .k-holds').bounding_box()
        p.page.mouse.move(r['x'] + 90, r['y'] + 20)
        p.page.mouse.down()
        p.page.wait_for_timeout(1000)  # timing: why: the button fills in 0.9 seconds under the finger
        p.page.mouse.up()
        p.page.wait_for_selector('.pn .mo-stage svg', timeout=4000)
        p.page.wait_for_timeout(1300)  # timing: why: half way through the shredder
        pic(p, 'shredder')
        if p.page.evaluate("getComputedStyle(document.querySelector('.mo-stage')).opacity") != '1': fault(at, 'the shredder cannot be seen')
        p.page.wait_for_function("document.querySelector('.pn-w') && +getComputedStyle(document.querySelector('.pn-w')).opacity > .95", timeout=4000)
        pic(p, 'removed')
        if 'Removed' not in p.words('.pn'): fault(at, f'after it: "{p.words(".pn")}"')
        p.page.wait_for_selector('.pn', state='detached', timeout=4000)
        if [x['id'] for x in p.read('tools')] != ['aiapp002']: fault(at, 'the app is still there, or both have gone')
        # The second one, the last app there was, from You: a tap ends it.
        p.enter('aiapp002')
        p.page.locator('.hb-gear').click()
        p.page.wait_for_timeout(300)
        p.press('Remove this app')
        p.page.locator('.k-sheet').get_by_role('button', name='Remove it').click()
        p.page.wait_for_timeout(700)
        p.go('you')
        p.page.get_by_role('button', name='Recently removed').click()
        p.page.wait_for_timeout(700)
        r = p.page.locator('.tr-body .k-holds').bounding_box()
        p.page.mouse.move(r['x'] + 90, r['y'] + 20)
        p.page.mouse.down()
        p.page.wait_for_timeout(1000)  # timing: why: the button fills in 0.9 seconds under the finger
        p.page.mouse.up()
        p.page.wait_for_selector('.pn', timeout=4000)
        p.page.wait_for_timeout(400)
        p.page.locator('.pn').click()
        if p.page.locator('.pn').count(): fault(at, 'a tap does not end the shredder')
        p.done(at)
    # A goal met and a page written, from inside an app: our page draws them, once a day for each, only after a tap, and in our words.
    MINE = """<h1>Water</h1><p style="text-align:center;margin-top:120px"><b id="n" style="font-size:64px">2,000</b></p>
      <button id="g" onclick="UI.reached('#n')">Goal</button> <button id="s" onclick="UI.saved('Saved, 40 words')">Save</button>
      <script>addEventListener('load', function () { setTimeout(function () { window.asked = 1; UI.reached('#n'); }, 6500); });</script>"""
    for size, dark in ((SE, False), (PRO, True)):
        at = f'moments in an app, {size[0]} wide'
        pic = lambda p, name: shots and p.page.screenshot(path=f'{shots}/{name}-{size[0]}.png')
        p = Phone(browser, tools=[tool('aiapp001', 'Water')], pages={'aiapp001': app(MINE).replace('<html ', '<html data-kit="1" data-ai="1" data-seed="#1e8fd6" ').replace('<head>', '<head><!--KIT-->')}, size=size, dark=dark, reduce=False)
        p.page.goto(p.page.url.split('#')[0] + '#/t/aiapp001')
        # The driver's own look at a page counts as a tap for five seconds, so nothing is looked at until the app has asked by itself.
        p.page.wait_for_timeout(7900)  # timing: why: it asks 6.5 seconds after it opened, with no tap, and nothing may come
        if p.page.locator('.mo-ring').count(): fault(at, 'a goal nobody tapped for was ringed')
        fr = p.page.query_selector('.ap-frame').content_frame()
        if not fr.evaluate('window.asked'): fault(at, 'the app never asked by itself, so nothing was tried')
        fr.click('#g')
        p.page.wait_for_selector('.mo-ring svg', timeout=4000)
        p.page.wait_for_timeout(1150)  # timing: why: the marker draws for 0.94 seconds
        pic(p, 'reached')
        got = p.page.evaluate("""() => { const f = document.querySelector('.ap-frame').getBoundingClientRect(), r = document.querySelector('.mo-ring path').getBoundingClientRect(); return { l: r.left - f.left, t: r.top - f.top, r: r.right - f.left, b: r.bottom - f.top, w: f.width, tap: getComputedStyle(document.querySelector('.mo-ring')).pointerEvents }; }""")
        n = fr.evaluate("(() => { const r = document.querySelector('#n').getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom }; })()")
        if not (got['l'] < n['l'] and got['r'] > n['r'] and got['t'] < n['t'] + 8 and got['b'] > n['b'] - 8 and got['l'] >= 0 and got['r'] <= got['w'] + 1): fault(at, f'the ring is not round the number: {got} {n}')
        if got['tap'] != 'none': fault(at, 'the ring takes the taps')
        p.page.wait_for_selector('.mo-ring', state='detached', timeout=4000)
        fr.click('#g')
        p.page.wait_for_timeout(1500)  # timing: why: it would come after 0.75 seconds
        if p.page.locator('.mo-ring').count(): fault(at, 'the same goal was ringed twice in a day')
        fr.click('#s')
        p.page.wait_for_function("document.querySelector('.pn-w') && +getComputedStyle(document.querySelector('.pn-w')).opacity > .95", timeout=6000)
        pic(p, 'saved')
        if not p.words('.pn').startswith('Saved'): fault(at, f'after a page: "{p.words(".pn")}"')
        if 'words' in p.words('.pn'): fault(at, 'our page says the words of the app')
        p.page.wait_for_selector('.pn', state='detached', timeout=5000)
        fr.click('#s')
        fr.wait_for_selector('.ui-toast:has-text("40 words")', timeout=3000)  # not wait_for_function: when the first look says no it is asked again as a string, which the seal refuses
        if p.page.locator('.pn').count(): fault(at, 'a second page in a day took the screen again')
        p.done(at)
    say('moments: the refusal, the shredder, a goal ringed and a page saved, light and dark, two sizes')


def part_web(browser):
    """Without ?apple=1 nothing here shows: the same words as before, and the same pictures as a build from before."""
    tools = [tool('waterap1', 'Water', 9), tool('aiapp001', 'Plant Diary', 1)]
    pages = {'waterap1': page_of('water'), 'aiapp001': app('<h1>Plants</h1>', ASKS)}

    def walk(at):
        """The screens these changes touch, one after another, on the web link."""
        # Beside a build from before, the old screens are what is compared (their switches); by itself, what everybody has.
        p = Phone(browser, at=at, size=SE, query='?i=t-secret' + ('&cust=0&menus=0&wait=0' if OLD else ''), make={'ask': {'ok': False, 'why': 'blocked'}}, tools=tools, pages=pages)
        close = lambda: p.page.locator('.k-sheet').get_by_role('button', name='Close').click()
        rest = p.page.wait_for_timeout  # the phone's own clock, so a preview says today whenever it loads
        p.page.wait_for_selector('.h-ban')
        rest(4000)
        yield p, 'library'
        for route in ('mine', 'safe'):
            p.go(route)
            if p.page.locator('.sf, .mi-row').count(): fault('web', f'#/{route} opens a new page on the web link')
        p.go('t/aiapp001')
        p.page.wait_for_selector('.ap-frame')
        rest(2500)
        yield p, 'an app'
        f = p.inner()
        f.locator('#look').click()
        rest(600)
        yield p, 'a look-up'
        f.locator('#adult').click()
        rest(600)
        yield p, 'the age question'
        close()
        rest(900)
        f.locator('#photo').click()
        rest(600)
        yield p, 'the photo sheet'
        close()
        rest(900)
        p.page.locator('.hb-gear').click()
        rest(400)
        yield p, 'the menu'
        p.press('Report this app')
        rest(400)
        yield p, 'the report sheet'
        close()
        rest(400)
        if p.page.locator('.mn-sheet').count(): p.press('Back'); rest(500)
        p.page.locator('.hb-change').click()
        p.page.wait_for_selector('.k-sheet textarea' if OLD else '.cu-box textarea')
        if not OLD: p.page.locator('.cu-box textarea').focus()
        rest(400)
        yield p, 'the change sheet'
        close() if OLD else looks.close(p.page)
        p.go('t/waterap1')
        p.page.wait_for_selector('.ap-frame')
        rest(2500)
        p.page.locator('.hb-change').click()
        rest(400)
        yield p, 'the parts of one of ours'
        p.go('make?k=1')
        rest(400)
        yield p, 'the describe page'
        p.page.locator('.mk-text').fill('a counter for my press-ups')
        p.page.get_by_role('button', name='Start building').click()
        rest(1500)
        yield p, 'blocked'
        p.done('web')

    seen = {}
    for at in ('', 'old/') if OLD else ('',):
        for p, state in walk(at):
            text = re.sub(r'\s+', ' ', p.page.evaluate("document.getElementById('app').innerText")).strip()
            p.page.wait_for_timeout(150)
            # The one thing changed for everyone: where the microphone is in the box on the describe page (part_mic). Left out of the picture.
            # So are the films, which are never at the same moment twice, and the picture on an idea's card, which stands 3 points higher or
            # lower as the page's font comes before it or after. Three pictures, so one taken as something slides does not count.
            p.page.evaluate("document.querySelectorAll('.mk-box, video, .h-next-pic').forEach((b) => { b.style.visibility = 'hidden' })")
            shots = []
            for _ in range(3 if OLD else 1):
                shots.append(p.page.screenshot(animations='disabled', caret='hide'))
                p.page.wait_for_timeout(300)
            seen.setdefault(state, []).append((text, shots))
            p.page.evaluate("document.querySelectorAll('.mk-box, video, .h-next-pic').forEach((b) => { b.style.visibility = '' })")
    words = seen['the change sheet'][0][0]
    if any(w not in words for w in (['Rewrite it'] if OLD else ['Customise', 'Your words and the app go to our AI. What you saved in it does not.'])) or 'Julian, who reads every report' not in seen['the report sheet'][0][0]: fault('web', 'the web link’s own words have changed')
    if not OLD: return say('web: the web link has none of the new pages and its own words still; not compared with a build from before (OLD=)')
    from PIL import Image, ImageChops
    import io
    for state, both in seen.items():
        (t1, s1), (t2, s2) = both
        if t1 != t2: fault('web', f'{state}: the words differ: now "{t1[:140]}", before "{t2[:140]}"')
        pics = [[Image.open(io.BytesIO(x)).convert('RGB') for x in s] for s in (s1, s2)]
        diffs = [ImageChops.difference(a, b).convert('L').point(lambda v: 255 if v > 12 else 0) for a in pics[0] for b in pics[1]]
        diff = min(diffs, key=lambda d: d.histogram()[255])
        n = diff.histogram()[255]
        if n: fault('web', f'{state}: {n} points of the picture differ, in {diff.getbbox()}')
    say(f'web: {len(seen)} screens on the web link, word for word and point for point as they were')


PARTS = {'list': part_list, 'idea': part_idea, 'safe': part_safe, 'photo': part_photo, 'once': part_once, 'beside': part_beside, 'menu': part_menu, 'report': part_report, 'blocked': part_blocked, 'refused': part_refused, 'moments': part_moments, 'hold': part_hold, 'repair': part_repair,
         'customise': part_customise, 'undo': part_undo, 'mic': part_mic, 'laws': part_laws, 'iphone': part_iphone, 'web': part_web}


def main():
    global BEFORE
    from playwright.sync_api import sync_playwright
    if not (DIST / 'index.html').exists(): sys.exit(f'no build in {DIST}')
    serve()
    with sync_playwright() as pw:
        b = getattr(pw, ENGINE).launch()
        if SHOTS:
            pathlib.Path(SHOTS).mkdir(parents=True, exist_ok=True)
            for size in (SE, PRO):
                for dark in (False, True):
                    for n, (p, state) in enumerate(screens(b, size, dark, show=True), 1):
                        p.page.wait_for_timeout(400)
                        p.page.screenshot(path=str(pathlib.Path(SHOTS) / f'{n:02}-{re.sub("[^a-z]+", "-", state.replace("’", ""))}-{size[0]}x{size[1]}-{"dark" if dark else "light"}.png'))
            say(f'{len(list(pathlib.Path(SHOTS).glob("*.png")))} pictures in {SHOTS}')
        else:
            for name, part in PARTS.items():
                if not name.startswith(ONLY): continue
                t, BEFORE = time.time(), len(bad)
                try: part(b)
                except Exception as e: fault(name, 'the test itself stopped: ' + str(e).split('\n')[0][:200] + ', at line ' + ', '.join(str(x.lineno) for x in traceback.extract_tb(e.__traceback__) if x.filename.endswith('sheets.py')))
                if os.environ.get('TIMES'): print(f'    ({name}: {time.time() - t:.0f} s)', flush=True)
        b.close()
    print(f'SHEETS {len([n for n in PARTS if n.startswith(ONLY)])} part(s): {len(bad)} fault(s), {len(waits)} waiting for a line in a file that is not ours')
    print('EXIT', 1 if bad else 0)
    os._exit(1 if bad else 0)


if __name__ == '__main__':
    main()
