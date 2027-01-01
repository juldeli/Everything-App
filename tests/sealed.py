"""What a sealed mini app must still be able to do (22 December 2026; the other half of tests/escape.py, which proves what it
cannot). In Chrome and in WebKit, the iPhone's engine, on the real app in dist/ with every server stood in for:

  - our own running app is told where the phone is, after a yes for that app; an app the AI wrote never is
  - each app is asked about once before it may ask the AI, and nothing goes out on a "Not now"
  - a helpline tapped in the quit app reaches the phone's dialler; a helpline an app dials by itself does not
  - an app that asks to keep the screen on gets it while it is open, and loses it when it is closed
  - a file box opens our own photo sheet
  - a font the person picked and our 3D pictures still load; what an app saves is there after a reload
  - an app that never finishes starting does not stop Everything twice: the next start shows the library, and it can be removed

  python3 tests/sealed.py [--engine=webkit] [--only=hang]      (needs a build in dist/, or DIST=...)"""
import functools, http.server, json, os, pathlib, sys, threading, time
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
DIST = pathlib.Path(os.environ.get('DIST', ROOT / 'dist'))
PORT = int(os.environ.get('PORT', '8797'))
ENGINES = next((a.split('=', 1)[1].split(',') for a in sys.argv if a.startswith('--engine=')), ['chromium', 'webkit'])
ONLY = next((a.split('=', 1)[1].split(',') for a in sys.argv if a.startswith('--only=')), None)
SITE = f'http://127.0.0.1:{PORT}/index.html'


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass

    def end_headers(self):
        self.send_header('Access-Control-Allow-Origin', '*')  # as GitHub Pages does: a sealed frame's font needs it
        super().end_headers()


STORE = """async (jobs) => {
  const db = await new Promise((res, rej) => { const q = indexedDB.open('keyval-store'); q.onupgradeneeded = () => q.result.createObjectStore('keyval'); q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error); });
  const out = {};
  for (const [k, v] of jobs) {
    if (v === undefined || v === null) out[k] = await new Promise((res, rej) => { const q = db.transaction('keyval').objectStore('keyval').get(k); q.onsuccess = () => res(q.result === undefined ? null : q.result); q.onerror = () => rej(q.error); });
    else await new Promise((res, rej) => { const t = db.transaction('keyval', 'readwrite'); t.objectStore('keyval').put(v, k); t.oncomplete = () => res(); t.onerror = () => rej(t.error); });
  }
  return out;
}"""


def app(body, script='', name='Test App', head=''):
    return f'<!doctype html><!-- NAME: {name} IDEA: For a test. PALETTE: #ffffff, #0a7d4b, #111111 --><html lang="en"><head><meta charset="utf-8"><title>{name}</title>{head}</head><body style="font:17px system-ui;margin:0;padding:80px 20px;background:#fff;color:#111">{body}<p>Padding so the page is long enough to count as a whole app. Nothing here matters to the test at all, it only has to be there.</p><script>{script}</script></body></html>'


def tool(id, name):
    return {'v': 1, 'id': id, 'def': 'app', 'name': name, 'look': {'hue': 'leaf', 'mode': 'auto', 'emoji': '✨', 'shape': 1}, 'made': int(time.time() * 1000), 'a': {}, 'o': {}, 'cfg': {'kind': 'app', 'wish': 'a test app'}}


class World:
    """One phone: its storage lasts for as long as the test wants, as on a real one."""
    def __init__(self, browser, engine, net=None, **place):  # place: timezone_id, locale
        self.engine = engine
        self.ctx = browser.new_context(viewport={'width': 390, 'height': 844}, geolocation={'latitude': 51.5, 'longitude': -0.6}, permissions=['geolocation'], **place)
        self.ctx.add_init_script("""if (window === top) { window.__errs = []; addEventListener('error', (e) => __errs.push(e.message));
          window.__awake = { on: 0, off: 0 };
          try { Object.defineProperty(Navigator.prototype, 'wakeLock', { configurable: true, get: () => ({ request: async () => { __awake.on++; return { release: async () => { __awake.off++; } }; } }) }); } catch (e) {} }""")
        self.sent = []
        self.net = net or (lambda b: {'ok': True, 'data': 'An answer.'})
        self.page = self.open()

    def open(self):
        page = self.ctx.new_page()
        cors = {'access-control-allow-origin': '*', 'access-control-allow-headers': '*'}
        def answer(route):
            u = route.request.url
            try:
                b = json.loads(route.request.post_data or '{}')
            except Exception:
                b = {}
            self.sent.append((u, b))
            body = {'ok': True, 'key': True, 'ai': True} if u.endswith('/v1/ai') else self.net(b) if u.endswith('/v1/net') else {'ok': True}
            route.fulfill(status=200, content_type='application/json', headers=cors, body=json.dumps(body))
        page.route('**/functions/v1/**', answer)
        page.route('**/*posthog.com/**', answer)
        return page

    def plant(self, items, more=()):
        """A library of these apps, put straight into the phone's storage, as if they had been made here."""
        self.page.goto(SITE + '?i=t-secret&ask=1')
        self.page.wait_for_timeout(500)
        jobs = [['tools', [tool(i, n) for i, n, _ in items]], ['settings', {'invite': 't-secret', 'seen': True, 'help': 'no', 'track': False, 'sound': False}], ['ai-ok-2', True]]
        jobs += [['app:' + i, h] for i, _, h in items] + list(more)
        self.page.evaluate(STORE, jobs)
        self.page.goto(SITE + '?i=t-secret&ask=1#/')
        self.page.reload()
        self.page.wait_for_selector('.h-ban', timeout=8000)

    def read(self, key):
        return self.page.evaluate(STORE, [[key, None]])[key]

    def enter(self, name=''):
        self.page.wait_for_timeout(700)
        self.page.locator('.h-ban', has_text=name).first.click()
        self.page.wait_for_selector('.ap-frame', timeout=8000)
        self.page.wait_for_timeout(1100)
        return self.inner()

    def inner(self):
        """The open app's own frame. A preview in the library may be closing at the same moment, so a frame that goes is passed over."""
        for _ in range(30):
            for f in list(self.page.frames):
                try:
                    if f.parent_frame == self.page.main_frame and 'ap-frame' in (f.frame_element().get_attribute('class') or ''):
                        return f
                except Exception:
                    continue
            self.page.wait_for_timeout(100)
        raise AssertionError('no app is open')

    def sheet(self):
        self.page.wait_for_timeout(500)
        t = self.page.locator('.k-sheet')
        return t.first.inner_text().split('\n')[0] if t.count() else ''

    def press(self, name):
        self.page.locator('.k-sheet').get_by_role('button', name=name).first.click()
        self.page.wait_for_timeout(500)


def model(name):
    return (ROOT / 'kit' / 'models' / (name + '.html')).read_text()


def t_place(b, e):
    w = World(b, e)
    asks = "host.location.start(f => { document.title = JSON.stringify(f) });"
    w.plant([('aiapp1', 'Walk Log', app('<h1>Walks</h1>', asks, 'Walk Log')), ('runapp', 'Running', model('running'))])
    f = w.enter('Walk Log')
    assert not w.sheet(), 'an app the AI wrote opened a question about where the phone is: ' + w.sheet()
    assert 'denied' in f.evaluate('document.title'), 'an app the AI wrote was not told no: ' + f.evaluate('document.title')
    w.page.evaluate("location.hash='#/'")
    w.page.wait_for_selector('.h-ban')
    f = w.enter('Running')
    f.evaluate("window.__fix = null; window.host.location.start((f) => { window.__fix = f; })")
    assert 'Running' in w.sheet() and 'where you are' in w.sheet(), 'our running app was not asked about by name: ' + w.sheet()
    assert f.evaluate('window.__fix') is None, 'the running app was told where the phone is before anyone said yes'
    w.press('Yes, for this app')
    w.page.wait_for_timeout(900)
    got = f.evaluate('window.__fix')
    assert got and abs(got.get('lat', 0) - 51.5) < 0.01, 'the running app was not told where the phone is after a yes: ' + str(got)
    # And the place it was told never leaves in a lookup or a question.
    lookups = lambda: [x for u, x in w.sent if u.endswith('/v1/net')]
    n = len(lookups())
    r = f.evaluate("Promise.all([host.web('weather', { lat: 51.5, lon: -0.6 }), host.web('wiki', { q: 'x 51.5001,-0.6002' }), host.web('place', { q: 'Leeds' })])")
    sent = lookups()[n:]
    assert r[0] is None and r[1] is None and len(sent) == 1 and sent[0].get('q', {}).get('q') == 'Leeds', 'a lookup carried where the phone is: ' + str(sent)
    f.evaluate("window.host.location.stop()")
    return w


def t_ai(b, e):
    w = World(b, e)
    w.plant([('coach1', 'Sleep Coach', app('<button id="ask">Ask</button><button id="later">Later</button>', "document.getElementById('ask').onclick = () => host.ai('How did I sleep?').then((r) => { document.title = JSON.stringify(r) }); document.getElementById('later').onclick = () => setTimeout(() => host.ai('And again, by myself?').then((r) => { document.title = 'alone ' + JSON.stringify(r) }), 9000)", 'Sleep Coach'))])
    f = w.enter()
    asked = lambda: [x for u, x in w.sent if u.endswith('/v1/net') and x.get('kind') == 'ai']
    f.locator('#ask').click()
    assert 'Sleep Coach' in w.sheet() and 'Claude' in w.sheet(), 'no question before the app first asked the AI: ' + w.sheet()
    assert not asked(), 'the question went out before anyone said yes'
    w.press('Not now')
    assert f.evaluate('document.title') == 'null' and not asked(), 'a "Not now" should send nothing and answer nothing: ' + f.evaluate('document.title') + str(asked())
    w.page.wait_for_timeout(900)
    f.locator('#ask').click()
    w.page.wait_for_timeout(300)
    w.press('Yes, for this app')
    w.page.wait_for_timeout(500)
    assert len(asked()) == 1 and 'An answer' in f.evaluate('document.title'), 'a yes should send the question and bring the answer: ' + str(asked())
    f.locator('#ask').click()
    w.page.wait_for_timeout(700)
    assert not w.sheet() and len(asked()) == 2, 'an app that was allowed should not be asked about again: ' + w.sheet()
    # Left open, it cannot go on asking by itself: two minutes after the last tap nothing goes out.
    w.page.evaluate("setTimeout(() => { const d = Date.now; Date.now = () => d.call(Date) + 120000 }, 7000)")
    f.locator('#later').click()
    time.sleep(10.5)
    assert len(asked()) == 2 and f.evaluate('document.title') == 'alone null', 'an app asked the AI by itself, long after the last tap'
    return w


def t_opens(b, e):
    """Opening an app is a tap: one that asks the AI as it opens gets an answer the first time, straight after it was made. A test's
    own evaluate counts as a tap for five seconds, so the page is left alone here and its own timer opens the app."""
    w = World(b, e)
    w.ctx.add_init_script("if (window === top && sessionStorage.getItem('go')) setTimeout(() => { location.hash = '#/t/news1' }, 8000)")
    w.plant([('news1', 'Price Note', app('<h1>Today</h1>', "host.ai('In a line?').then((r) => { document.title = JSON.stringify(r) })", 'Price Note'))], [['app-ai:news1', True]])
    w.page.evaluate("sessionStorage.setItem('go', '1')")
    w.page.reload()
    time.sleep(12.5)
    assert 'An answer' in w.inner().evaluate('document.title'), 'an app that asks the AI as it opens was told: ' + w.inner().evaluate('document.title')
    return w


def t_back(b, e):
    """An app that moves by its address, or by pushState, goes back with history.back(), and our own app stays where it is."""
    w = World(b, e)
    go = """const show = () => { document.title = location.hash || 'home' }; addEventListener('hashchange', show); addEventListener('popstate', show);
      document.getElementById('in').onclick = () => { location.hash = 'detail' }; document.getElementById('deep').onclick = () => { location.hash = 'more' };
      document.getElementById('push').onclick = () => { history.pushState({ a: 1 }, ''); document.title = 'pushed' }; document.getElementById('out').onclick = () => history.back(); show()"""
    w.plant([('hash1', 'Steps', app('<button id="in">In</button><button id="deep">Deeper</button><button id="push">Push</button><button id="out">Back</button>', go, 'Steps'))])
    f = w.enter('Steps')
    said = []
    for tap in ('in', 'deep', 'out', 'out', 'out', 'push', 'out', 'in', 'out'):
        f.locator('#' + tap).click()
        w.page.wait_for_timeout(250)
        said.append(f.evaluate('document.title'))
    assert said == ['#detail', '#more', '#detail', 'home', 'home', 'pushed', 'home', '#detail', 'home'], 'the steps went: ' + str(said)
    assert w.page.locator('.ap-frame').count() == 1 and '/t/' in w.page.url, 'going back in the app moved ours: ' + w.page.url
    return w


def t_many(b, e):
    """What an app saves and reads back is never dropped, however much of it there is: a dropped one was never answered."""
    w = World(b, e)
    n = 2500
    w.plant([('many1', 'Words', app('<button id="save">Save</button><button id="read">Read</button>', """const N = %d; const all = (f) => Promise.all([...Array(N).keys()].map(f));
      document.getElementById('save').onclick = () => all((i) => host.set('w:' + i, { f: 'mot ' + i })).then((r) => { document.title = 'saved ' + r.filter(Boolean).length });
      document.getElementById('read').onclick = () => all((i) => host.get('w:' + i)).then((r) => { document.title = 'read ' + r.filter(Boolean).length });""" % n, 'Words'))])
    f = w.enter('Words')
    for tap, want in (('save', f'saved {n}'), ('read', f'read {n}')):
        f.locator('#' + tap).click()
        for _ in range(150):
            if f.evaluate('document.title') == want: break
            w.page.wait_for_timeout(200)
        assert f.evaluate('document.title') == want, f'{tap}: ' + f.evaluate('document.title')
    return w


def t_call(b, e):
    w = World(b, e)
    w.plant([('quitapp', 'Quit', app('<a id="call" href="tel:116123">Call Samaritans</a><a id="bad" href="tel:*21*0900#">Odd</a>', "setTimeout(() => parent.postMessage({ __host: 1, op: 'call', v: 'tel:0900123456' }, '*'), 7000)", 'Quit'))])
    # What the shell does with it: the address it goes to, caught before the browser would try to dial.
    w.page.evaluate("window.__tracked = []")
    w.page.locator('.h-ban').first.click()
    time.sleep(8.5)
    f = w.inner()
    rang = lambda: [x for x in w.page.evaluate('window.__tracked || []') if x == 'app_call']
    assert not rang(), 'an app dialled a number by itself, with no tap'
    f.locator('#bad').click()
    w.page.wait_for_timeout(300)
    assert not rang(), 'a number that is a phone code was dialled'
    f.locator('#call').click()
    w.page.wait_for_timeout(400)
    assert len(rang()) == 1, 'a helpline tapped in an app did not reach the phone'
    assert w.page.locator('.ap-frame').count() == 1 and w.page.url.startswith(SITE), 'dialling moved our app away'
    return w


def t_awake(b, e):
    w = World(b, e)
    w.plant([('timer1', 'Intervals', app('<button id="on">On</button><button id="off">Off</button>', "let L; document.getElementById('on').onclick = async () => { L = await navigator.wakeLock.request('screen'); document.title = L.type + ' ' + L.released }; document.getElementById('off').onclick = async () => { await L.release(); document.title = 'released ' + L.released }", 'Intervals'))])
    f = w.enter()
    f.locator('#on').click()
    w.page.wait_for_timeout(300)
    assert w.page.evaluate('__awake') == {'on': 1, 'off': 0} and f.evaluate('document.title') == 'screen false', 'the screen was not kept on: ' + str(w.page.evaluate('__awake')) + f.evaluate('document.title')
    f.locator('#off').click()
    w.page.wait_for_timeout(300)
    assert w.page.evaluate('__awake') == {'on': 1, 'off': 1}, 'the screen was not let go: ' + str(w.page.evaluate('__awake'))
    f.locator('#on').click()
    w.page.wait_for_timeout(300)
    w.page.evaluate("location.hash='#/'")
    w.page.wait_for_selector('.h-ban')
    w.page.wait_for_timeout(300)
    assert w.page.evaluate('__awake') == {'on': 2, 'off': 2}, 'closing the app should let the screen sleep again: ' + str(w.page.evaluate('__awake'))
    return w


def t_file(b, e):
    w = World(b, e)
    choosers = []
    w.plant([('pics1', 'Pictures', app('<label>Add a picture <input id="pic" type="file" accept="image/*"></label>', '', 'Pictures'))])
    w.page.on('filechooser', lambda c: choosers.append(c))
    f = w.enter()
    f.locator('#pic').click()
    assert w.sheet(), "a picture box should open our own photo sheet"
    assert not choosers, "the phone's own picker opened without our sheet"
    return w


def t_bring(b, e):
    """What somebody brings in arrives as plain words, a web page they saved included (row 1.7 of tests/launch.md): nothing in a cell is
    ever run, by our own page or by the app that asked."""
    w = World(b, e)
    ask = "document.getElementById('go').onclick = async () => { const r = await host.importRows({ what: 'your words', from: 'Paste them.', fields: [{ id: 'a', label: 'Word', type: 'text', need: true }, { id: 'b', label: 'Meaning', type: 'text' }] }); window.got = r; document.getElementById('out').textContent = r ? r.rows.map((x) => x.a + '=' + x.b).join('|') : 'nothing'; };"
    w.plant([('brg1', 'Words', app('<button id="go">Bring in</button><p id="out"></p>', ask, 'Words'))])
    f = w.enter()
    nasty = '<img src=x onerror="window.top.postMessage(1);document.title=\'ran\'">'
    f.locator('#go').click()
    w.page.wait_for_selector('.im-paste')
    w.page.fill('.im-paste', 'hello\t<script>document.title="ran"</script>\nbye\t' + nasty)
    w.press('Use this')
    w.page.wait_for_timeout(400)
    rows = f.evaluate('window.got && window.got.rows')
    soft = lambda x: x.replace('<', '‹').replace('>', '›')  # plainText in lib/table.ts: no app can take it for a tag, however it writes it
    assert rows == [{'a': 'hello', 'b': soft('<script>document.title="ran"</script>')}, {'a': 'bye', 'b': soft(nasty)}], 'pasted cells did not arrive as plain words: ' + str(rows)
    # The same in a page saved from a website: its table is read, its marks and its code are not.
    f.locator('#go').click()
    w.page.wait_for_selector('.im-paste')
    html = '<html><body><script>window.__ran=1</script><table><tr><th>Word</th><th>Meaning</th></tr><tr><td>one<script>window.__ran=2</script></td><td><img src=x onerror="window.__ran=3"><b>eins</b></td></tr></table></body></html>'
    w.page.set_input_files('input[aria-label="Choose a file"]', {'name': 'saved.html', 'mimeType': 'text/html', 'buffer': html.encode()})
    w.page.wait_for_timeout(600)
    if w.page.locator('.k-sheet >> text=Bring in 1').count(): w.press('Bring in 1')
    rows = f.evaluate('window.got && window.got.rows')
    assert len(rows) == 1 and rows[0]['b'] == 'eins' and '<' not in rows[0]['a'], 'a saved web page did not arrive as plain words: ' + str(rows)
    assert w.page.evaluate('window.__ran === undefined'), 'code in a saved web page ran in our own page'
    assert f.evaluate("document.title") != 'ran', 'a pasted cell ran in the app'
    return w


def t_bring_ours(b, e):
    """And one of our own apps shows such a cell as the words it is: flashcards, the app people bring the most into."""
    w = World(b, e)
    w.plant([('crd1', 'Flashcards', model('flashcards'))], [['app-tour:crd1', ['off']]])
    f = w.enter()
    nasty = '<img src=x onerror="document.title=\'ran\'">'
    f.evaluate("(x) => host.set('__probe', x)", 1)
    f.evaluate("""() => { const b = [...document.querySelectorAll('button')].find((x) => /bring|import/i.test(x.innerText + ' ' + (x.getAttribute('aria-label') || '') + ' ' + x.id)); if (b) b.click(); }""")
    w.page.wait_for_timeout(700)
    if not w.page.locator('.im-paste').count():
        f.evaluate("""() => { const b = [...document.querySelectorAll('button')].filter((x) => x.offsetParent && /bring|import|paste/i.test(x.innerText + ' ' + (x.getAttribute('aria-label') || '') + ' ' + x.id)).pop(); if (b) b.click(); }""")
        w.page.wait_for_timeout(700)
    w.page.wait_for_selector('.im-paste', timeout=5000)
    w.page.fill('.im-paste', nasty + '\tun\nzwei\t<b onclick="1">two</b>')
    w.press('Use this')
    w.page.wait_for_timeout(1500)
    assert f.evaluate("document.title") != 'ran' and not f.evaluate("document.querySelectorAll('img[src=x], b[onclick]').length"), 'a card that was brought in is read as code, not as words'
    assert 'onerror' in f.evaluate("document.body.innerText") or 'onerror' in str(f.evaluate("JSON.stringify([...document.querySelectorAll('input,textarea')].map((x) => x.value))")), 'the cards did not come in at all: ' + f.evaluate("document.body.innerText")[:200]
    return w


def t_things(b, e):
    w = World(b, e)
    pic = "const i = new Image(); i.onload = () => { document.body.dataset.pic = 'yes' }; i.onerror = () => { document.body.dataset.pic = 'no' }; i.src = '%s'; document.body.append(i);" % (f'http://127.0.0.1:{PORT}/kit3d/' + sorted(p.name for p in (DIST / 'kit3d').glob('*.webp'))[0])
    w.plant([('font1', 'Fonts', app('<h1 id="t" style="font-family:var(--display)">Words</h1><button id="s">Save</button>', pic + "document.getElementById('s').onclick = () => host.set('n', { a: [1, 2, 'three'] }).then((ok) => { document.title = 'saved ' + ok }); host.get('n').then((v) => { document.body.dataset.was = JSON.stringify(v) });", 'Fonts'))], [['app-font:font1', 'ebgaramond']])
    f = w.enter()
    w.page.wait_for_timeout(500)
    assert f.evaluate("document.body.dataset.pic") == 'yes', 'one of our 3D pictures did not load in a sealed app'
    fam = f.evaluate("getComputedStyle(document.getElementById('t')).fontFamily")
    faces = f.evaluate("document.fonts.ready.then(() => [...document.fonts].map((x) => x.family + ' ' + x.status))")
    assert any('loaded' in x for x in faces), 'the font the person picked did not load: ' + fam + ' ' + str(faces)
    f.locator('#s').click()
    w.page.wait_for_timeout(1200)
    assert f.evaluate('document.title') == 'saved true', 'saving did not work: ' + f.evaluate('document.title')
    w.page.reload()
    w.page.wait_for_selector('.ap-frame', timeout=8000)
    w.page.wait_for_timeout(1000)
    assert w.inner().evaluate('document.body.dataset.was') == '{"a":[1,2,"three"]}', 'what was saved is gone after a reload: ' + str(w.inner().evaluate('document.body.dataset.was'))
    return w


def t_copy(b, e):
    """A Copy button really copies: until 22 December every one failed in Chrome, because a sealed frame is refused the newer way."""
    w = World(b, e)
    w.plant([('cp1', 'Copier', app('<button id="a">Copy</button><textarea id="u"></textarea>', "document.getElementById('a').onclick = () => navigator.clipboard.writeText('Eggs, milk').then(() => { document.title = 'copied' }, (x) => { document.title = 'not copied ' + x.name })", 'Copier'))])
    f = w.enter('Copier')
    f.locator('#a').click()
    w.page.wait_for_timeout(600)
    assert f.evaluate('document.title') == 'copied', 'the app was told: ' + f.evaluate('document.title')
    f.locator('#u').focus()
    w.page.keyboard.press('Control+V')
    w.page.wait_for_timeout(300)
    assert f.evaluate("document.getElementById('u').value") == 'Eggs, milk', 'what was pasted: ' + repr(f.evaluate("document.getElementById('u').value"))
    assert f.evaluate("document.querySelectorAll('textarea').length") == 1, 'the hidden box was left behind'
    # Reading what was copied is not an app's to do: an iPhone puts up a small "Paste", and our whole page stands still until it is answered.
    said = f.evaluate("Promise.all(['readText', 'read'].map((k) => navigator.clipboard[k]().then(() => 'read it', (x) => x.name))).then((a) => [...a, document.execCommand('paste'), /native code/.test(navigator.clipboard.readText)])")
    assert said == ['NotAllowedError', 'NotAllowedError', False, False], 'reading what was copied is left to the browser: ' + str(said)
    return w


def t_hang(b, e):
    w = World(b, e)
    good = app('<h1>Fine</h1>', '', 'Fine')
    w.plant([('okapp1', 'Fine', good)])
    # The app that never finishes starting arrives (as a change would bring it), and the phone is opened again.
    w.page.evaluate(STORE, [['tools', [tool('stuck1', 'Stuck'), tool('okapp1', 'Fine')]], ['app:stuck1', app('<h1>Stuck</h1>', "for (;;) {}", 'Stuck')]])
    stuck = w.page
    try:
        stuck.goto(SITE + '?i=t-secret&ask=1&n=1#/', timeout=4000, wait_until='commit')
        stuck.wait_for_timeout(2500)
    except Exception:
        pass
    # Someone whose app has frozen swipes it away and opens it again.
    w.page = w.open()
    w.page.goto(SITE + '?i=t-secret&ask=1&n=2#/', timeout=15000)
    w.page.wait_for_selector('.h-ban', timeout=8000)
    w.page.wait_for_timeout(2500)
    assert w.page.locator('.h-ban').count() == 2, 'the library should show both apps'
    assert w.page.locator('.h-peek-still').count() == 1, 'the app that froze should show a still picture, not run again'
    assert w.page.evaluate("new Promise((r) => { const t = performance.now(); setTimeout(() => r(performance.now() - t), 50) })") < 1000, 'the library is frozen again'
    # And it can be taken away: hold it, Remove, and again to be sure.
    box = w.page.locator('.h-ban', has_text='Stuck').bounding_box()
    w.page.mouse.move(box['x'] + 60, box['y'] + 60)
    w.page.mouse.down()
    w.page.wait_for_timeout(700)
    w.page.mouse.up()
    w.page.get_by_role('button', name='Remove').first.click()
    w.page.wait_for_timeout(250)
    w.page.get_by_role('button', name='Remove it').first.click()
    for _ in range(40):  # it folds away first, which takes longer when the machine is busy
        if not w.page.locator('.h-ban', has_text='Stuck').count(): break
        w.page.wait_for_timeout(200)
    assert w.page.locator('.h-ban', has_text='Stuck').count() == 0, 'the app that froze could not be removed'
    assert not any(t['id'] == 'stuck1' for t in w.read('tools') or []), 'the app that froze is still in the library'
    return w


def t_gone(b, e):
    """Swiped away in the app switcher, which an iPhone tells the page nothing about, the library has its pictures next time. Opened
    again by the phone itself, as it does when a page has eaten the memory, whatever was running shows as a still picture."""
    w = World(b, e)
    w.ctx.add_init_script("for (const t of ['pagehide', 'visibilitychange']) window.addEventListener(t, (x) => { if (window.__dead) x.stopImmediatePropagation() }, true)")
    good = [('okapp%d' % i, 'Fine %d' % i, app('<h1>Fine</h1>', '', 'Fine %d' % i)) for i in (1, 2, 3)]
    w.plant(good)
    w.page.reload()
    w.page.wait_for_selector('.h-ban', timeout=8000)
    w.page.wait_for_timeout(3500)
    noted = w.page.evaluate("localStorage.getItem('ev-live')")
    assert noted and 'okapp1' in noted, 'the apps that are running should be noted: ' + str(noted)
    w.page.evaluate('window.__dead = true')
    w.page.goto('about:blank')
    w.page.goto(SITE + '?i=t-secret&ask=1#/')
    w.page.wait_for_selector('.h-ban', timeout=8000)
    w.page.wait_for_timeout(2500)
    assert w.page.locator('.h-peek-still').count() == 0, 'swiped away and opened again, the library lost its pictures'
    w.page.wait_for_timeout(1000)
    w.page.evaluate('window.__dead = true')
    w.page.reload()
    w.page.wait_for_selector('.h-ban', timeout=8000)
    w.page.wait_for_timeout(2500)
    assert w.page.locator('.h-peek-still').count() == 3, 'opened again by the phone after a stop, the apps that were running should be still pictures'
    return w


def t_gl(b, e):
    # Drawing in three dimensions (25 December 2026): a light map in half floats, a lit shape drawn with it, and the result laid on an ordinary canvas.
    w = World(b, e)
    js = """const d = document.body.dataset; try { const c = document.createElement('canvas'); c.width = c.height = 64;
      const g = c.getContext('webgl2', { antialias: true, alpha: true, preserveDrawingBuffer: true }); if (!g) throw new Error('no webgl2');
      g.getExtension('EXT_color_buffer_float') || g.getExtension('EXT_color_buffer_half_float');
      const t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA16F, 8, 8, 0, g.RGBA, g.HALF_FLOAT, null);
      g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR);
      const fb = g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER, fb); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, t, 0);
      if (g.checkFramebufferStatus(g.FRAMEBUFFER) !== g.FRAMEBUFFER_COMPLETE) throw new Error('no half floats');
      g.clearColor(0, 1, 0, 1); g.clear(g.COLOR_BUFFER_BIT); g.bindFramebuffer(g.FRAMEBUFFER, null);
      const sh = (k, src) => { const x = g.createShader(k); g.shaderSource(x, src); g.compileShader(x); if (!g.getShaderParameter(x, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(x)); return x; };
      const p = g.createProgram(); g.attachShader(p, sh(g.VERTEX_SHADER, '#version 300 es\\nvoid main(){vec2 v=vec2(float((gl_VertexID&1)*4-1),float((gl_VertexID&2)*2-1));gl_Position=vec4(v,0.,1.);}'));
      g.attachShader(p, sh(g.FRAGMENT_SHADER, '#version 300 es\\nprecision highp float;uniform sampler2D m;out vec4 o;void main(){o=texture(m,vec2(.5));}')); g.linkProgram(p); g.useProgram(p);
      g.viewport(0, 0, 64, 64); g.drawArrays(g.TRIANGLES, 0, 3);
      const f = document.createElement('canvas'); f.width = f.height = 64; const x = f.getContext('2d'); x.drawImage(c, 0, 0);
      d.gl = x.getImageData(32, 32, 1, 1).data.join(); d.url = f.toDataURL('image/webp').slice(0, 11); } catch (er) { d.gl = 'threw ' + er.message; }"""
    w.plant([('gl1', 'Depth', app('<h1>Depth</h1>', js, 'Depth'))])
    f = w.enter()
    assert f.evaluate('document.body.dataset.gl') == '0,255,0,255', 'nothing can be drawn in three dimensions in a sealed app: ' + str(f.evaluate('document.body.dataset.gl'))
    assert f.evaluate('document.body.dataset.url') == 'data:image/', 'a drawing cannot be turned into a picture in a sealed app'
    return w


TESTS = {'gl': t_gl, 'place': t_place, 'ai': t_ai, 'opens': t_opens, 'call': t_call, 'awake': t_awake, 'file': t_file, 'bring': t_bring, 'ours': t_bring_ours, 'things': t_things, 'many': t_many, 'back': t_back, 'copy': t_copy, 'hang': t_hang, 'gone': t_gone}


def main():
    http.server.ThreadingHTTPServer.allow_reuse_address = True
    s = http.server.ThreadingHTTPServer(('127.0.0.1', PORT), functools.partial(Quiet, directory=str(DIST)))
    threading.Thread(target=s.serve_forever, daemon=True).start()
    bad = 0
    with sync_playwright() as p:
        for engine in ENGINES:
            for name, t in TESTS.items():
                if ONLY and name not in ONLY:
                    continue
                b = getattr(p, engine).launch()  # a browser of its own: the frozen app takes its browser with it
                try:
                    w = t(b, engine)
                    errs = w.page.evaluate('window.__errs || []')
                    assert not errs, 'our app threw: ' + str(errs[:2])
                    print(f'{engine} {name}: ok', flush=True)
                except AssertionError as x:
                    bad += 1
                    print(f'{engine} {name}: FAIL {x}', flush=True)
                except Exception as x:
                    bad += 1
                    print(f'{engine} {name}: FAIL (the test itself) {str(x).splitlines()[0][:200]}', flush=True)
                try:
                    b.close()
                except Exception:
                    pass
    print(f'SEALED {len(ONLY or TESTS)} test(s), {len(ENGINES)} engine(s): {bad} failed')
    print('EXIT', 1 if bad else 0)
    os._exit(1 if bad else 0)


if __name__ == '__main__':
    main()
