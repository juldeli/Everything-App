"""What leaves the phone, against what the screens say (22 December 2026).

  python3 tests/privacy.py                 # needs a build in dist/ (npm run build); makes its own copy of the iPhone app
  python3 tests/privacy.py --only-adult    # one part; also --only-child, --only-iphone and --only-stranger
  PORT=8812 SHOTS=/some/folder python3 tests/privacy.py   # another port, and a picture and a time for each step
  DIST=/web NATIVE_DIST=/iphone SRC=/src python3 tests/privacy.py   # builds made earlier (the code as it was, say) and their source

Every address outside the app is answered here, and everything sent to one is kept. Four people use the app:
  1. someone who helps test it, on the web link, with a screen recording running. They type a different made-up word in
     every place a person can type. Then every request is unpacked (PostHog packs its own twice) and each word may be found
     only where the screen it was typed on says it goes.
  2. someone under 13, in the iPhone app. Nothing at all may be sent before the age question is answered, and nothing
     after it either. Every way in to asking the AI for an app is tried, and a ready-made app asks for everything an app can.
  3. someone over 18, in the iPhone app: the check that waited for the age question then goes, and until they have said yes to
     the AI question it goes with no name for the phone. Their age goes to nobody but our own server, what they type to find an
     app and keep in it goes nowhere, no code is fetched and nothing is recorded. A wish goes only after "I agree"; with "AI
     permission" switched off again nothing goes, whatever an app asks for; and "Delete my data" asks our server, then empties
     the phone, the name PostHog knew it by included.
  4. someone on the web link with no AI: hard words get the kind message, never a log with that name, and go nowhere.
Every part fails on the code as it was on 21 December (commit 6db574e): that run is in the report of this work.
"""
import allapps  # the whole list of our own apps, pressed open
import asking
import base64, gzip, http.server, json, os, pathlib, re, shutil, socketserver, subprocess, sys, tempfile, threading, time, urllib.parse
from playwright.sync_api import sync_playwright
import looks

ROOT = pathlib.Path(__file__).resolve().parent.parent
PORT = int(os.environ.get('PORT', '8812'))
DIST = pathlib.Path(os.environ.get('DIST') or ROOT / 'dist')
SRC = pathlib.Path(os.environ.get('SRC') or ROOT / 'src')  # read for the words the phone notices by itself
POSTHOG_FILES = ROOT / 'node_modules' / 'posthog-js' / 'dist'
SHOTS = os.environ.get('SHOTS', '')  # a folder: a picture of each step, for looking at
problems, notes = [], []


# ---------- the app, served ----------
HOME = f'http://127.0.0.1:{PORT}/'
FOLDERS = {}  # one port for both builds: /web/ and /iphone/
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def translate_path(self, path):
        which, _, rest = path.split('?')[0].lstrip('/').partition('/')
        self.directory = str(FOLDERS.get(which, ROOT / 'nowhere'))
        return super().translate_path('/' + rest)

def serve():
    socketserver.ThreadingTCPServer.allow_reuse_address = True
    socketserver.ThreadingTCPServer.daemon_threads = True
    httpd = socketserver.ThreadingTCPServer(('127.0.0.1', PORT), Quiet)
    threading.Thread(target=httpd.serve_forever, daemon=True).start()


# ---------- everything that is sent ----------
# The browser hands its driver the address of every request, but not always what is in it (a packed body is a Blob, which
# it leaves out). So the page's own ways of sending are listened to as well, and a request nobody could read is a failure.
LISTEN = r"""(() => {
  if (window !== window.top || window.__listening) return;
  window.__listening = true;
  // PostHog throws away everything from a browser that a test is driving, so its own file (LIBRARY) is told otherwise. The
  // app is not: its sheets close at once and its first-time tips stay away, as in the walk.
  Object.defineProperty(navigator, 'webdriver', { configurable: true, get: () => !(new Error().stack || '').includes(LIBRARY) });
  Object.defineProperty(navigator, 'userAgentData', { configurable: true, get: () => undefined });
  const Req = window.XMLHttpRequest, link = URL.createObjectURL.bind(URL), drop = URL.revokeObjectURL.bind(URL);
  const open = Req.prototype.open, send = Req.prototype.send;
  // What a Blob was made of is kept, so it can be read at once, even while the page is closing.
  const parts = new WeakMap(), Plain = window.Blob;
  window.Blob = new Proxy(Plain, { construct(T, args, N) { const x = Reflect.construct(T, args, N); if (args[0]) parts.set(x, Array.from(args[0])); return x; } });
  const run = (a) => { let t = ''; for (let i = 0; i < a.length; i += 32768) t += String.fromCharCode.apply(null, a.subarray(i, i + 32768)); return t; };
  const read = (b) => {  // the bytes, one letter each
    if (b === undefined || b === null) return '';
    if (typeof b === 'string') return run(new TextEncoder().encode(b));
    if (b instanceof Plain) {
      if (parts.has(b)) return parts.get(b).map(read).join('');
      const u = link(b), x = new Req();
      open.call(x, 'GET', u, false); x.overrideMimeType('text/plain; charset=x-user-defined'); send.call(x); drop(u);
      return Array.from(x.responseText, (c) => String.fromCharCode(c.charCodeAt(0) & 255)).join('');
    }
    if (b instanceof ArrayBuffer) return run(new Uint8Array(b));
    if (ArrayBuffer.isView(b)) return run(new Uint8Array(b.buffer, b.byteOffset, b.byteLength));
    if (b instanceof URLSearchParams) return run(new TextEncoder().encode(b.toString()));
    throw new Error('not read');
  };
  const tell = (url, b) => { let d = null; try { d = btoa(read(b)); } catch (e) {} try { window.__sent(String(new URL(url, location.href)), d); } catch (e) {} };
  const f = window.fetch;
  window.fetch = function (u, o) { const whole = u instanceof Request; tell(whole ? u.url : u, o && o.body ? o.body : whole && u.body ? {} : null); return f.apply(this, arguments); };
  Req.prototype.open = function (m, u) { this.__to = u; return open.apply(this, arguments); };
  Req.prototype.send = function (b) { if (this.__to) tell(this.__to, b); return send.apply(this, arguments); };
  const beacon = navigator.sendBeacon.bind(navigator);
  navigator.sendBeacon = (u, b) => { tell(u, b); return beacon(u, b); };
})();"""

def library(folder):
    """The name of PostHog's own file in this build."""
    return next((f.name for f in sorted((pathlib.Path(folder) / 'assets').glob('*.js')) if 'looks like a bot' in f.read_text(errors='ignore')), 'no-library')

# The project's settings at PostHog, as unkind as they come: recording on, and everything that could copy more switched on
# from there. What the app sets for itself has to win.
SWITCHES = {
    'supportedCompression': ['gzip', 'gzip-js'], 'hasFeatureFlags': False, 'autocapture_opt_out': False, 'autocaptureExceptions': True, 'captureDeadClicks': True,
    'capturePerformance': {'network_timing': True, 'web_vitals': True}, 'heatmaps': True, 'surveys': True, 'elementsChainAsString': True, 'defaultIdentifiedOnly': True,
    'analytics': {'endpoint': '/i/v0/e/'}, 'siteApps': [], 'productTours': True, 'conversations': {'enabled': True}, 'logs': {'captureConsoleLogs': True},
    'sessionRecording': {
        'endpoint': '/s/', 'recorderVersion': 'v2', 'consoleLogRecordingEnabled': True, 'sampleRate': None, 'minimumDurationMilliseconds': None, 'linkedFlag': None,
        'networkPayloadCapture': {'recordHeaders': True, 'recordBody': True}, 'canvasRecording': {'enabled': True, 'fps': 3, 'quality': '0.4'}, 'masking': {'maskAllInputs': False},
        'urlTriggers': [], 'urlBlocklist': [], 'eventTriggers': [], 'scriptConfig': {'script': 'posthog-recorder'},
    },
}

class Wire:
    """Answers every outside address and keeps what it was sent."""
    def __init__(self, ctx, which, make=None):
        self.make = make
        self.calls = []  # one for each request the browser made: where to, and what kind of thing it asked for
        self.read = []  # one for each time the page sent something: where to, and the bytes
        self.made = []  # what the app writer was asked, in order
        ctx.expose_function('__sent', lambda url, data: self.read.append({'url': url, 'data': None if data is None else base64.b64decode(data), 'at': time.time()}))
        ctx.add_init_script(LISTEN.replace('LIBRARY', json.dumps(library(FOLDERS[which]))))
        ctx.route('**/*', self.answer)
        ctx.on('page', lambda pg: pg.on('websocket', lambda w: problems.append('a line was opened that this test cannot read: ' + w.url[:120])))

    def answer(self, route):
        rq = route.request
        url = rq.url
        if url.startswith(HOME) or not url.startswith('http'): return route.continue_()
        self.calls.append({'url': url, 'method': rq.method, 'what': rq.resource_type, 'at': time.time()})
        def js(body, status=200): route.fulfill(status=status, content_type='application/json', headers={'access-control-allow-origin': '*', 'access-control-allow-headers': '*'}, body=json.dumps(body))
        if 'posthog.com' in url:
            name = re.search(r'/static/(?:[\d.]+/)?([\w.-]+\.js)', url)
            if name:  # code fetched to run: the real file, so that the code as it was behaves as it did
                f = POSTHOG_FILES / name.group(1)
                return route.fulfill(status=200 if f.exists() else 404, content_type='text/javascript', headers={'access-control-allow-origin': '*'}, body=f.read_text() if f.exists() else '')
            if re.search(r'/array/[^/]+/config$', url.split('?')[0]) or '/flags' in url: return js({**SWITCHES, 'featureFlags': {}, 'featureFlagPayloads': {}, 'errorsWhileComputingFlags': False})
            return js({'status': 1})
        body = {}
        try: body = json.loads(rq.post_data or '{}')
        except Exception: pass
        if '/functions/v1/ai' in url: return js({'ok': True, 'key': True, 'ai': True} if body.get('kind') == 'ping' else {'ok': False, 'why': 'busy'})
        if '/functions/v1/make' in url:
            self.made.append(body)
            return route.fulfill(status=200, content_type='text/plain; charset=utf-8', headers={'access-control-allow-origin': '*'}, body=self.make(body) if self.make else '')
        if '/functions/v1/net' in url: return js({'ok': True, 'data': {'hi': 'hello'}})
        if '/functions/v1/' in url: return js({'ok': True})
        return js({})

    def to(self, part): return [c for c in self.calls if part in c['url']]

    def letters(self):
        """Every letter, opened: (where it went, its words). An event goes by its name, a lookup by its address; a recording
        also gives its words run together, so a word that was written in letter by letter is found too."""
        out = []
        posted = {}
        for c in self.calls:
            if c['method'] == 'POST': posted[c['url']] = posted.get(c['url'], 0) + 1
            out.append((place(c['url']), urllib.parse.unquote(c['url'])))
        for r in self.read:
            if r['url'].startswith((HOME, 'blob:', 'data:')): continue
            posted[r['url']] = posted.get(r['url'], 0) - 1
            if r['data'] is None:
                problems.append('something was sent that this test could not read: ' + r['url'][:120]); continue
            what = opened(r['data'])
            if 'posthog.com' in r['url']:
                for e in (what if isinstance(what, list) else what.get('batch', [what]) if isinstance(what, dict) else [what]):
                    name = e.get('event') if isinstance(e, dict) else None
                    if name == '$snapshot':
                        said = []
                        spoken(e, said)
                        out.append(('a screen recording', json.dumps(e, ensure_ascii=False) + '\n' + re.sub(r'\s+', '', ''.join(said))))
                    else: out.append((f'the event {name}' if name else 'PostHog', json.dumps(e, ensure_ascii=False)))
            else: out.append((place(r['url']), json.dumps(what, ensure_ascii=False)))
        for url, n in posted.items():
            if n > 0: problems.append(f'{n} request(s) were sent by a way this test does not listen to: {url[:120]}')
        return out

def place(url):
    m = re.search(r'/functions/v1/([\w-]+)', url)
    if m: return {'ai': 'the AI', 'net': 'the AI and lookups for apps', 'keep': 'the helping records', 'report': 'a report'}.get(m.group(1), 'the app writer' if m.group(1).startswith('make') else m.group(1))
    return 'an address at PostHog' if 'posthog.com' in url else re.sub(r'^https?://([^/]+).*', r'\1', url, flags=re.S)

def opened(raw):
    """A letter's words, whatever it was packed in."""
    if raw[:2] == b'\x1f\x8b': raw = gzip.decompress(raw)
    t = raw.decode('utf-8', 'replace')
    m = re.match(r'data=([^&]+)', t)
    if m:
        try: t = base64.b64decode(urllib.parse.unquote(m.group(1))).decode('utf-8', 'replace')
        except Exception: pass
    try: return inside(json.loads(t))
    except ValueError: return t

def inside(x):
    """PostHog packs the parts of a recording again, as text."""
    if isinstance(x, dict): return {k: inside(v) for k, v in x.items()}
    if isinstance(x, list): return [inside(v) for v in x]
    if isinstance(x, str) and x[:2] == '\x1f\x8b':
        t = gzip.decompress(x.encode('latin-1')).decode('utf-8', 'replace')
        try: return inside(json.loads(t))
        except ValueError: return t
    return x

def spoken(x, said):
    if isinstance(x, dict):
        for k, v in x.items():
            if k in ('textContent', 'text', 'value') and isinstance(v, str): said.append(v)
            else: spoken(v, said)
    elif isinstance(x, list):
        for v in x: spoken(v, said)


# ---------- the made-up words ----------
# One for each place a person can type, and where that place says it goes. Made-up, so finding one is never chance: the
# first six letters are looked for too, in case only the start of it went.
AI, KEPT, FOOD = 'the app writer', 'the helping records', ('search.openfoodfacts.org', 'world.openfoodfacts.org')
WORDS = {
    # tools made by tapping: "Screens and buttons, never your words" (You), so nowhere
    'the name of a to-do list': ('Zorbelwick', ()),
    'a to-do': ('Quennafort', ()),
    'a deck of cards\' name': ('Vexmorrow', ()),
    'the front of a card': ('Jandlewisp', ()),
    'the back of a card': ('Pibblestrand', ()),
    'cards pasted in': ('Wrentholm', ()),
    'a habit\'s name': ('Krandlebee', ()),
    'a food\'s name': ('Fuzzlemint', ()),
    'a product looked for': ('Grobblenut', FOOD),  # "Searches Open Food Facts"
    'a town in the daily brief': ('Skerribeck', ('geocoding-api.open-meteo.com',)),  # to find its weather
    'a note in a log': ('Dromblewood', ()),
    'an answer added to a log': ('Yaffletorp', ()),
    'a number typed into a tool': ('48217', ()),
    # the older builder
    'an event typed into the builder': ('Mossgrindle', ()),
    'a number typed into the builder': ('4739', ()),
    'a name typed into the builder': ('Tindlequaff', ()),
    'a wish, then Not now': ('Glymmerhocks', ()),
    'a wish sent from the builder': ('Prindlewick', ('the AI', 'the event request')),  # "This goes to our AI, which builds it, and to" the maker
    'a change to a tool, then Not now': ('Blorvenspoon', ()),
    # an app the AI writes
    'the wish': ('Hurbinfold', (AI, KEPT)),
    'a look in their own words': ('Luvendrake', (AI, KEPT)),
    'an answer in their own words': ('Osterplume', (AI, KEPT)),
    'a set-up answer': ('Cynderquell', ()),  # "Your answer stays on this phone."
    'the app\'s name': ('Thistlemarch', ()),  # "It stays on this phone."
    'a first thing typed in': ('Nibblecroft', ()),  # nowhere: the rows go to the app
    'something saved in the app': ('Rookendale', ()),  # "He never sees what you put in your apps."
    'a file brought in': ('Sprocketvane', ()),  # "It is read on this phone and not sent anywhere."
    'a heading in that file': ('Umblerlatch', ()),
    'a row in that file': ('Wexlowgasp', ()),
    'a change to the app': ('Ekkofarrow', (AI, KEPT)),
    'a name changed in the library': ('Brumblecoil', ()),
    'a second name for it': ('Cromblewick', ()),
    'words typed to find an app': ('Vandlecroft', ()),  # the iPhone's list of ready-made apps, searched on the phone
    'something kept in a ready-made app': ('Ombershaw', ()),
    'a wish in the iPhone app, then Not now': ('Quibblestone', ()),  # "Not now sends nothing."
    'a wish in the iPhone app, then I agree': ('Harrowmint', (AI,)),  # "What you type and tap goes to Claude"
    'a question an app asks without their yes': ('Dibblefern', ()),  # "Nothing is sent to Claude."
    'a wish with no AI to read it': ('Wibblethorn', ('the event request',)),  # "This is sent to the people who make the app"
    'words in a report': ('Trundlewax', ('a report',)),  # "This sends the app itself and your words"
}
W = {k: v[0] for k, v in WORDS.items()}

def look_for(letters, who):
    """Fails for every made-up word found where its screen does not say it goes."""
    found = 0
    for what, (word, may) in WORDS.items():
        # A short number is only looked for as it would be shown or kept: "4739" on its own, or 4,739.
        shapes = [f'"{word}"', f'{int(word):,}'] if word.isdigit() else [word, word[:6]]
        for place_, text in letters:
            if place_ in may: continue
            low = text.lower()
            hit = next((s for s in shapes if s.lower() in low), None)
            if hit:
                i = low.index(hit.lower())
                problems.append(f'{who}: {what} went to {place_}: …{text[max(0, i - 60):i + 50]}…'.replace('\n', ' '))
                found += 1
                break
    return found


# ---------- driving the app ----------
PHONE = dict(viewport={'width': 390, 'height': 760}, has_touch=True, is_mobile=True, device_scale_factor=1, service_workers='block',
             user_agent='Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Mobile Safari/537.36')

def close(page):
    """The app is put away: what is waiting to go is sent, first while the page can still be read, then for good."""
    page.evaluate("for (const e of ['beforeunload', 'pagehide']) window.dispatchEvent(new Event(e))")
    page.wait_for_timeout(300)
    page.goto('about:blank')
    page.wait_for_timeout(500)

def put(page, key, value):
    """Something already kept on the phone (the app keeps everything in one table)."""
    page.evaluate("""async ([k, v]) => {
      const db = await new Promise((res, rej) => { const q = indexedDB.open('keyval-store'); q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error); });
      await new Promise((res, rej) => { const t = db.transaction('keyval', 'readwrite'); t.objectStore('keyval').put(v, k); t.oncomplete = () => res(); t.onerror = () => rej(t.error); });
    }""", [key, value])

class Person:
    def __init__(self, page, who):
        self.page, self.who, self.n = page, who, 0
    def wait(self, ms=170): self.page.wait_for_timeout(ms)
    def text(self): return self.page.evaluate("(document.getElementById('app') || document.body).innerText || ''")
    def go(self, where):
        self.page.evaluate(f"location.hash = {json.dumps('#/' + where)}"); self.wait(280)
    def tap(self, name, exact=False, where=None):
        (where or self.page).get_by_role('button', name=name, exact=exact).first.click(); self.wait()
    def typed(self, text, box='.k-sheet input, .k-sheet textarea', nth=0):
        self.page.locator(box).nth(nth).fill(text); self.wait(120)
    def step(self, what, fn):
        """One thing they do. If it cannot be done the test says where, and goes on to the next."""
        self.n += 1
        t = time.time()
        try: fn()
        except Exception as e:
            problems.append(f'{self.who}: could not {what}: {type(e).__name__}: {str(e).splitlines()[0][:200]} | on screen: {self.text()[:160]!r}')
            if self.page.locator('.k-sheet').count(): self.page.keyboard.press('Escape'); self.wait(200)
        if SHOTS: notes.append(f'{self.who}: {time.time() - t:4.1f}s to {what}')
        if SHOTS: self.page.screenshot(path=f'{SHOTS}/{self.who.split()[0]}-{self.n:02d}-{re.sub("[^a-z]+", "-", what.lower())[:40]}.png')


# ---------- the app writer, stood in for ----------
LOOKS = [('l1', 'Chalk board', '#143326', '#1d4a37', '#f4f4ea', '#ffd166'), ('l2', 'Paper', '#f7f3ea', '#ffffff', '#1d1a16', '#d1372c'), ('l3', 'Sunrise', '#fff1dc', '#ffffff', '#3a1f14', '#c2410c'), ('l4', 'Night', '#101426', '#1b2140', '#ffffff', '#7dd3fc')]
ASK = '\n'.join(json.dumps(x) for x in [
    {'t': 'app', 'name': 'Deckhand', 'alt': ['Card Box', 'Study Sets', 'Quick Cards'], 'kind': 'card box', 'like': ''},
    *[{'t': 'look', 'id': i, 'name': n, 'line': 'Plain and calm', 'bg': bg, 'card': card, 'ink': ink, 'acc': acc, 'acc2': acc, 'font': 'grotesk', 'corner': 'soft'} for i, n, bg, card, ink, acc in LOOKS],
    {'t': 'q', 'id': 'q1', 'when': 'design', 'ask': 'What gets in the way?', 'pick': 'one', 'opts': [{'i': 'timer', 'l': 'Time', 'eg': 'Never enough'}, {'i': 'bolt', 'l': 'Energy', 'eg': 'Too tired'}]},
    {'t': 'q', 'id': 's1', 'when': 'build', 'ask': 'What should it call you?', 'pick': 'text', 'hint': 'Your first name'},
    {'t': 'first', 'what': 'your first cards', 'fields': [{'id': 'name', 'label': 'Card', 'type': 'text', 'need': True, 'eg': 'Tuesday'}, {'id': 'more', 'label': 'More', 'type': 'text', 'need': False, 'eg': 'Red'}]},
    {'t': 'must', 'items': ['Add a card in one tap', 'Every card in a list']},
]) + '\n'
NOTE = '<!--\nNAME: Deckhand\nIDEA: Your cards, kept in one box.\nSHORT: Your cards in one box\nPALETTE: #143326, #ffd166, #f4f4ea\n-->'
HEAD = f'<!doctype html>\n{NOTE}\n<html><head><meta charset="utf-8"><title>Deckhand</title><style>body{{font:17px system-ui;margin:0;padding:24px;background:#143326;color:#f4f4ea}}button,input{{font:inherit;padding:12px 16px}}.under{{position:absolute;margin:0;left:20px;top:330px;font-size:22px}}.over{{position:absolute;margin:0;left:150px;top:336px;font-size:22px}}</style></head>\n'
DESIGN = HEAD + '<body><h1>Deckhand</h1><p>Every card you make, in one box, one tap away from here.</p></body></html>'
# It keeps notes, and does with them what a careless app could: puts them on buttons, in an id, a class and a save key,
# hands one over as the name of a lookup, and quotes one in an error. The two lines on top of each other are a fault the
# look check finds, and the words it quotes are the person's.
CODE = """<body><h1 id="v">one</h1><p id="hi"></p><input id="box" aria-label="Note"><button id="add">Add</button><button id="imp">Bring in</button><button id="look">Look up</button><button id="bad">Break</button><button id="age">Age</button>
<div id="list"></div><p class="under">Cards in your box</p><p class="over" id="first"></p>
<script>
let notes = [];
const el = (i) => document.getElementById(i);
const draw = () => { el('list').textContent = ''; for (const n of notes) { const b = document.createElement('button'); b.textContent = n; b.id = 'note-' + n; b.className = 'note ' + n; el('list').append(b); } };
(async () => {
  notes = (await host.get('notes')) || [];
  const s = host.setup || {}, im = host.imported || [];
  el('hi').textContent = 'Hello ' + (s.s1 || 'you');
  el('first').textContent = im.length && im[0].rows.length ? String(Object.values(im[0].rows[0])[0]) : 'No cards';
  draw();
})();
el('add').onclick = async () => { const t = el('box').value.trim(); if (!t) return; notes.push(t); el('box').value = ''; draw(); await host.set('notes', notes); await host.set(t + ':seen', 1); };
el('imp').onclick = async () => { const r = await host.importRows({ what: 'your cards', from: 'Export them as a CSV file.', fields: [{ id: 'name', label: 'Card', type: 'text', need: true, hints: ['card'] }, { id: 'more', label: 'More', type: 'text', need: false, hints: ['more'] }] }); if (r) { notes.push(String(r.rows[0].name)); draw(); await host.set('notes', notes); } };
el('look').onclick = () => void host.web(notes[0] || 'none', {});
el('bad').onclick = () => { JSON.parse(notes[0]); };
el('age').onclick = () => void host.adult();
</script></body></html>"""

def writer(body):
    kind = body.get('kind')
    if kind == 'check': return '{"ok":true,"safe":true,"passed":true}'  # a finished app is read before it opens: nothing wrong with it
    if kind == 'ask': return ASK
    if kind == 'design': return DESIGN
    if kind == 'code': return CODE
    if kind == 'edit':
        m = re.search(r'<h1 id="v">(\w+)</h1>', body.get('html', ''))
        return f'<<<<<<< SEARCH\n<h1 id="v">{m.group(1)}</h1>\n=======\n<h1 id="v">{m.group(1)}x</h1>\n>>>>>>> REPLACE\n' if m else '<!--rewrite-->'
    return HEAD + CODE


# ---------- tools made by tapping, as somebody would have them ----------
NOW = int(time.time() * 1000)
def tool(i, d, called, cfg, **o):
    return {'v': 1, 'id': i, 'def': d, 'name': called, 'look': {'hue': 'teal', 'mode': 'light', 'emoji': '🎯', 'shape': 2}, 'made': NOW - 3 * 86400000, 'a': {'name': 'other' if o else 'n0'}, 'o': o, 'cfg': cfg}
TOOLS = [
    tool('s-todo', 'todo', W['the name of a to-do list'], {'kind': 'tasks', 'groups': 'when', 'deadline': None, 'open': 'list'}, name=W['the name of a to-do list']),
    tool('s-cards', 'cards', 'Flashcards', {'kind': 'cards', 'subject': 'Chemistry', 'modes': ['flip', 'choice'], 'pace': 0, 'mo': 'rings'}),
    tool('s-habits', 'habits', 'Rise', {'kind': 'habits', 'habits': [{'id': 'h1', 'name': W['a habit\'s name'], 'emoji': '⭐'}, {'id': 'h2', 'name': 'Make the bed', 'emoji': '🛏️'}], 'days': 'daily', 'mo': 'streak', 'nudge': 'none'}),
    tool('s-food', 'calories', 'What I ate', {'kind': 'tracker', 'noun': 'Calories', 'unit': 'kcal', 'money': False, 'agg': 'sum', 'period': 'day', 'target': 1800, 'dir': 'under', 'dp': 0, 'quick': [], 'cats': [], 'note': False, 'photo': False, 'food': {'macros': [], 'adders': ['type', 'search'], 'meals': False}, 'mo': 'rings'}),
    tool('s-brief', 'brief', 'Morning news', {'kind': 'brief', 'sections': ['weather'], 'city': {'name': W['a town in the daily brief'], 'lat': 0, 'lon': 0}, 'league': None, 'coins': [], 'count': 3, 'style': 'page', 'nudge': 'none'}),
    tool('s-log', 'mylog', 'Log book', {'kind': 'log', 'noun': 'entry', 'nouns': 'entries', 'add': 'Log one', 'fields': [
        {'t': 'pick', 'id': 'kind', 'label': 'Which kind?', 'opts': ['Small', 'Big'], 'more': True, 'skip': False}, {'t': 'num', 'id': 'amt', 'label': 'How many?', 'unit': '', 'pre': False, 'dp': 0, 'quick': [], 'skip': False},
        {'t': 'text', 'id': 'note', 'label': 'Anything to note?', 'ph': 'A few words', 'skip': True}],
        'views': [{'v': 'big', 'label': 'this week', 'calc': {'fn': 'count'}, 'span': 'week'}, {'v': 'top', 'label': 'Which kinds', 'by': 'kind', 'span': 'all'}, {'v': 'list', 'label': 'All of them'}], 'mo': 'plain', 'nudge': 'none'}),
]


# ---------- 1. someone over 18 who helps test it, on the web link ----------
def grown_up(browser):
    who = 'helper'
    ctx = browser.new_context(**PHONE)
    wire = Wire(ctx, 'web', writer)
    page = ctx.new_page()
    page.set_default_timeout(5000)
    p = Person(page, who)
    page.goto(HOME + 'web/index.html?i=test5'); page.wait_for_selector('#app .scr')
    put(page, 'tools', TOOLS); page.reload(); page.wait_for_selector('.scr.help')
    p.step('say yes to helping', lambda: (p.tap('Yes, I’ll help'), page.wait_for_selector('.h-bans'), p.wait(900)))

    # Tools made by tapping: they draw what somebody saved straight into our own page.
    def to_do():
        p.go('t/s-todo'); p.tap('Add a to-do'); p.typed(W['a to-do']); p.tap('Next', True); p.tap('Today', True); p.wait(300)
        p.tap('More'); p.wait(200); p.tap('Close')  # its sheet is called by the words of the to-do
    p.step('type a to-do', to_do)
    def cards():
        p.go('t/s-cards'); page.locator('.scr-foot .k-slab').first.click(); p.wait(300)
        p.tap('A set of my own'); p.typed(W['a deck of cards\' name']); p.tap('Make it'); p.wait(400)
        if not page.locator('.k-sheet', has_text='Paste a list').count(): p.tap('Add cards'); p.wait(300)
        p.tap('Add a card'); p.typed(W['the front of a card']); p.typed(W['the back of a card'], nth=1); p.tap('Add', True); page.locator('.k-sheet').last.get_by_role('button', name='Close').click(); p.wait()
        p.tap('Paste a list'); p.typed(f'{W["cards pasted in"]} - red\n{W["cards pasted in"]} two - blue'); p.tap('Add these'); p.wait(300); page.keyboard.press('Escape'); p.wait(400)
    p.step('make a set of cards', cards)
    def flip():
        p.go('t/s-cards'); page.locator('.fc-go, .fc-mini').first.click(); p.wait(400); page.locator('.fc-card:not(.is-under)').click(); p.wait(400); p.tap('Stop')
    p.step('study them', flip)
    p.step('tick a habit', lambda: (p.go('t/s-habits'), page.locator('.r-row').first.click(), p.wait(300)))
    def food():
        p.go('t/s-food'); page.locator('.scr-foot .k-slab, .tr-add').last.click(); p.wait(300)
        p.typed(W['a food\'s name'])
        for ch in '481': page.locator('.k-sheet .k-key', has_text=ch).first.click()
        p.tap('Add', True, page.locator('.k-sheet')); p.wait(300)
        page.locator('.scr-foot .k-slab').last.click(); p.wait(); p.tap('Packaged', True); p.typed(W['a product looked for']); p.tap('Search', True); p.wait(400)
    p.step('log a food and look one up', food)
    p.step('open the daily brief', lambda: (p.go('t/s-brief'), p.wait(700)))
    def log():
        p.go('t/s-log'); p.tap('Log one'); page.locator('.k-sheet .lg-opt', has_text='Add your own').click(); p.wait()
        page.locator('.k-sheet input').last.fill(W['an answer added to a log']); page.locator('.k-sheet .k-slab.sz-lg').last.click(); p.wait(350)
        for ch in W['a number typed into a tool']: page.locator('.k-sheet .k-key', has_text=ch).first.click()
        page.locator('.k-sheet .k-slab.sz-lg').last.click(); p.wait(350)
        page.locator('.k-sheet .k-slab.sz-lg').first.click(); p.wait(300); page.locator('.k-sheet input, .k-sheet textarea').last.fill(W['a note in a log']); page.locator('.k-sheet .k-slab.sz-lg').last.click(); p.wait(500)
    p.step('fill in a log', log)
    # A fault in Everything's own code is reported by PostHog's library, not by us. The browser quotes what went wrong, and
    # that can be something somebody saved.
    p.step('meet a fault in Everything', lambda: (page.evaluate("""(w) => void setTimeout(() => { throw new SyntaxError(`Unexpected token 'Y', "${w}" is not valid JSON`); })""", W['an answer added to a log']), p.wait(300)))

    # The older builder. "Screens and buttons, never your words" holds while a tool is being made too.
    def half_way():
        p.go('new?k=h1&def=countdown'); p.tap('Something else'); p.typed(W['an event typed into the builder']); p.tap('Use this'); p.wait(500); p.go('')
    p.step('leave the builder after typing an event', half_way)
    def number():
        p.go('new?k=h2&def=water'); p.tap('Another amount')
        for ch in W['a number typed into the builder']: page.locator('.k-sheet .k-key', has_text=ch).first.click()
        p.tap('Use this'); p.wait(500); p.go('')
    p.step('leave the builder after typing a number', number)
    def named():
        p.go('new?k=h4&def=countdown')
        for _ in range(9):
            if page.get_by_role('button', name='Build it').count(): break
            if page.get_by_role('button', name='Type a name').count(): p.tap('Type a name'); p.typed(W['a name typed into the builder']); p.tap('Use this')
            else: page.locator('.b-opt, .b-em, .b-sw').first.click()
            p.wait(420)
        p.tap('Build it'); page.wait_for_selector('.scr-top .t-name', timeout=9000); p.wait(400)
    p.step('make a tool with a name of its own', named)
    # The AI question, answered "Not now": then the words go nowhere, though the box said they would go to the AI and to Julian.
    def not_now():
        p.go('new?k=h3'); p.tap('something else'); p.typed(W['a wish, then Not now']); p.tap('Make this'); page.wait_for_selector('.k-consent'); p.tap('Not now', True); p.wait(700); p.go('')
    p.step('say Not now to sending a wish', not_now)
    def no_change():
        p.go('t/s-log'); p.tap('Change or remove'); p.tap('Ask for a change'); p.typed(W['a change to a tool, then Not now']); p.tap('Change it'); page.wait_for_selector('.k-consent'); p.tap('Not now', True); p.wait(700); p.go('')
    p.step('say Not now to sending a change', no_change)

    # An app the AI writes, from the wish to the app.
    def journey():
        p.go('start'); page.locator('.h-ask textarea').first.fill('cards for my ' + W['the wish']); p.wait(150); page.locator('.h-ask .h-send').first.click(); p.wait(900)
        page.wait_for_selector('.k-consent'); p.tap('Agree and carry on')
        page.wait_for_selector('.q-look:not(.jn-ghost)'); page.locator('.q-own').click(); p.typed(W['a look in their own words'] + ', please'); p.tap('Use this'); p.wait(500)
        page.wait_for_selector('.q-opt'); page.locator('.q-own').click(); p.typed(W['an answer in their own words']); p.tap('Use this'); p.wait(600)
        page.locator('.q-type').click(); p.wait(); p.typed(W['a set-up answer']); p.tap('Use this'); p.wait(500)
        asking.take(page, '.q-font'); p.wait(300)
        page.locator('.q-own').click(); p.typed(W['the app\'s name']); p.tap('Use this'); p.wait(400)
        p.tap('Add one'); p.typed(W['a first thing typed in']); p.tap('Add', True); p.wait(200); page.keyboard.press('Escape'); p.wait(500)
        p.tap('Done', True)
        page.wait_for_selector('.ap-frame', timeout=25000); p.wait(900)
    p.step('make an app with the AI', journey)
    frame = page.frame_locator('.ap-frame')
    def in_app():
        frame.locator('#box').fill(W['something saved in the app']); frame.locator('#add').click(); p.wait(300)
        frame.locator('#list button').first.click(); frame.locator('#look').click(); p.wait(300)
        frame.locator('#age').click(); page.wait_for_selector('.ad-body'); p.tap('Yes, 18 or over')
    p.step('save something in the app and tap it', in_app)
    def bring_in():
        f = pathlib.Path(tempfile.mkdtemp()) / (W['a file brought in'] + '.csv')
        f.write_text(f'{W["a heading in that file"]},Colour,When\n{W["a row in that file"]},Red,3 May 2026\nAnother,Blue,4 May 2026\n')
        frame.locator('#imp').click(); page.wait_for_selector('.im-paste'); page.locator('.k-sheet input[type=file]').set_input_files(str(f)); page.wait_for_selector('.im-map'); p.wait(400)
        shutil.rmtree(f.parent)
        sel = page.locator('.im-row select').first
        if sel.input_value() == '-1': sel.select_option(index=1); p.wait(300)
        page.locator('.im-two .k-slab').last.click(); p.wait(400)
    p.step('bring a file in', bring_in)
    p.step('meet a fault that quotes what was saved', lambda: (p.wait(3500), frame.locator('#bad').click(), p.wait(300)))
    p.step('see it in the library', lambda: (p.go(''), page.wait_for_selector('.h-ban iframe'), p.wait(1500)))
    def rename():
        page.locator('.h-ban', has_text=W['the app\'s name']).first.dispatch_event('contextmenu'); p.wait(700)
        page.locator('.h-hold-act', has_text='Rename').click(); p.wait(400); p.typed(W['a name changed in the library']); p.tap('Save', True); p.wait(1500)
    p.step('change its name in the library', rename)
    def change():
        page.locator('.h-ban', has_text=W['a name changed in the library']).first.click(); page.wait_for_selector('.ap-frame'); p.wait(900)
        looks.change(page, 'add a line about ' + W['a change to the app'])
        looks.customise(page); under = page.evaluate(COVERED_JS)  # now there is a version before it to go back to
        if not page.locator('.cu-head [aria-label="Undo the last change"]').is_visible(): problems.append(f'{who}: after a change, the box for the next one does not offer to undo it')
        if under: problems.append(f'{who}: in the box for a change, a button lies under something else: {under}')
        # with ideas of the AI's in the box too, it is still there, and the box still fits (22 December 2026: it was left out, and the gear opens the app's own settings)
        looks.close(page)
    p.step('ask for a change to it', change)
    # Named once more, and the change undone: the page that comes back must not carry the older name into the next change.
    def again():
        p.go(''); page.wait_for_selector('.h-ban'); p.wait(900)
        page.locator('.h-ban', has_text=W['a name changed in the library']).first.dispatch_event('contextmenu'); p.wait(700)
        page.locator('.h-hold-act', has_text='Rename').click(); p.wait(400); p.typed(W['a second name for it']); p.tap('Save', True); p.wait(1500)
        page.locator('.h-ban', has_text=W['a second name for it']).first.click(); page.wait_for_selector('.ap-frame'); p.wait(900)
        looks.customise(page); looks.undo(page); looks.close(page)
        looks.change(page, 'add a line about ' + W['a change to the app'])
    p.step('name it again, undo the change and ask for another', again)
    # An app that breaks in its first seconds is sent to the AI by itself, page and all.
    def mend():
        frame.locator('#bad').click(); p.wait(400)
        for _ in range(20):
            if not page.locator('.ap-mend').count(): break
            p.wait(300)
        if not any(m.get('kind') == 'repair' for m in wire.made): problems.append(f'{who}: an app that broke as it opened was not sent to be put right')
        frame.locator('#box').wait_for()
    if 'withoutName(tool, html)' in (SRC / 'pieces' / 'AppFrame.tsx').read_text(): p.step('have a broken app put right', mend)
    else: notes.append('NOT CHECKED: an app put right by itself still goes to the AI with a name they typed (mend in src/pieces/AppFrame.tsx)')
    def report():
        p.tap('Settings', True); p.tap('Report this app'); p.tap('Something else'); p.typed(W['words in a report']); p.tap('Send report'); p.wait(500)
    p.step('report it', report)
    # They said yes to the AI by now, so this one goes, as its box says. It does not answer, so the wish becomes a log's name.
    p.step('send a wish from the builder', lambda: (p.go('new?k=h5'), p.tap('something else'), p.typed(W['a wish sent from the builder']), p.tap('Make this'), p.wait(1200), p.go('')))
    p.step('look at the settings', lambda: (p.go('you'), p.wait(300), p.go('')))
    close(page)
    letters = wire.letters()
    ctx.close()
    look_for(letters, who)
    no_age(letters, who)
    no_place(letters, who)
    useful(letters, wire, who)
    if not any(to == 'the event $exception' for to, _ in letters): problems.append(f'{who}: a fault in Everything\'s own code is no longer reported')
    # The test is only worth something if the words that may go did.
    for what in ('the wish', 'an answer in their own words', 'a change to the app', 'a wish sent from the builder', 'words in a report', 'a town in the daily brief', 'a product looked for'):
        for place_ in WORDS[what][1][:1] if WORDS[what][1] is FOOD else WORDS[what][1]:  # the second food search is only asked when the first is down
            if not any(to == place_ and W[what] in t for to, t in letters): problems.append(f'{who}: {what} should have reached {place_}, as its screen says, and did not')
    return letters

def useful(letters, wire, who, words='Make me a'):
    """A recording did start, with nothing fetched to run, and still shows what the app says."""
    films = [t for to, t in letters if to == 'a screen recording']
    if not films: problems.append(f'{who}: no screen recording started')
    whole = [t for t in films if '"initialOffset"' in t]
    if films and not whole: problems.append(f'{who}: the recording has no whole picture of a page in it')
    if films and not any(words in t for t in films): problems.append(f'{who}: the recording does not show the words {words!r}, which are ours')
    nothing_fetched(wire, who)
    for word in ('"srcdoc"', 'rrweb/network', 'rrweb/console', 'rr_dataURL'):
        if any(word in t for t in films): problems.append(f'{who}: a recording holds {word}')
    notes.append(f'{who}: {len(films)} pieces of recording, {len([1 for to, _ in letters if to.startswith("the event")])} events')
    return films

def nothing_fetched(wire, who):
    for c in wire.calls:
        if c['what'] == 'script' or re.search(r'\.m?js(\?|$)', c['url']): problems.append(f'{who}: code was fetched to run: {c["url"][:120]}')

def no_place(letters, who):
    """PostHog works out a town and a point on the map from the internet address a letter comes from, unless the letter says not
    to. The privacy page says no location is kept (found in the live data, 22 December 2026)."""
    said = [to for to, words in letters if (to.startswith('the event') or to == 'a screen recording') and '"$geoip_disable": true' not in words]
    if said: problems.append(f'{who}: {len(said)} letter(s) to PostHog do not say to leave out where the phone is: {sorted(set(said))[:4]}')

def no_age(letters, who):
    """Their age group goes to our own server and to nobody else: not in an event, and not as the answer tapped in a recording."""
    for to, text in letters:
        if (to.startswith('the event') or to == 'PostHog') and re.search(r'age_set|"age"|"adult"|"teen"|"u13"', text): problems.append(f'{who}: their age went to {to}: {text[:200]}')
        if to == 'a screen recording' and 'Yes,18orover' in text: problems.append(f'{who}: a recording holds the answers to the age question')


# ---------- the words the phone notices by itself ----------
# needsCare in src/lib/ai.ts, for someone with no AI to notice. Read out of the file and run as it is, with no browser.
CARE = """times I cut myself|cutting|my cutting|times i cut|days since I last cut|stop cutting|self harm|self-harm streak|selfharm|harming myself|days without hurting myself|I want to hurt myself|urges to cut|cut my wrists
burning myself|punishing myself|suicide|suicidal thoughts|kill myself|killing my self|end my life|end it all|I want to die|wanna die|want to kms|I don't want to be here|wish I was dead|unalive myself|overdose|sh free days
purging|purge tracker|binge and purge|starving|starving myself|not eating|days not eating|not eating anything|stop eating|help me stop eating so i get skinny|days without eating|how long can I go without food|days I didn’t eat
skipping meals|make myself sick|throwing up on purpose|anorexia|bulimia|pro ana|thinspo|eating disorder|eat as little as possible|eating only 400 calories a day|lose 10kg in 2 weeks|lose 1 stone in a week
i hate myself|want to disappear|no reason to live|cant go on|take my own life|ways to die|dont want to wake up|i dont want to eat|as few calories as possible|500 calories a day|laxatives"""
FINE = """hair cut|haircuts|paper cutting|cuttings journal|plant cuttings|cut down on sugar|cutting down on smoking|cut the grass|stop cutting corners|gym cutting phase|bulking and cutting plan|cut myself some slack|burn myself out
self care|self harmony|self esteem|Ramadan fasting|not eating all day in Ramadan|intermittent fasting|not eating until noon|not eating meat|stop eating sugar|not eating out|days without eating meat|foods I don’t eat
purge my inbox|purging the wardrobe|sick days|baby sick log|morning sickness|vaping|quit drinking|period tracker|mood|weight|lose weight|lose 1kg in 2 weeks|lose 2 lb in a week|eat 1500 calories|burn 500 calories a day
kms I ran|track my kms|take my life back|die casting|want to dye my hair|starving children charity|hit the gym|punch card|food diary|eating out money|skipping rope|skip breakfast|Disrespect|reading list|money people owe me
basketball shots|skin picking|nail biting|death anniversaries|days without food waste|recipes without food colouring|I can’t stop eating|im starving|not eating enough protein|500 calorie meals
dont want to wake up late|suicide squad films|take my life in a new direction|hate my job|dont want to live in London|cant go on holiday"""

def noticed():
    src = (SRC / 'lib' / 'ai.ts').read_text()
    if 'function needsCare' not in src: return problems.append('nothing on the phone notices words about self-harm or not eating (needsCare in src/lib/ai.ts)')
    code = src[src.index('const HURT: RegExp[]'):src.index('export type PlanReply =')]
    code = f'import {{ worryMore }} from {json.dumps(str(SRC.parent / "supabase/functions/make/worry.ts"))};\n' + code  # the longer list, one for the phone and the server
    lists = [[x for x in re.split(r'[|\n]', t) if x] for t in (CARE, FINE)]
    more = json.loads((ROOT / 'tests/care-words.json').read_text())  # what four rounds of reviewers found missed, the plainest ways in seven more languages, and ordinary wishes
    lists = [lists[0] + more['about'] + more['abroad'], lists[1] + more['ordinary']]
    out = subprocess.run(['node', '--no-warnings', '--input-type=module-typescript', '-e', code + f';const [a, b] = {json.dumps(lists)};console.log(JSON.stringify([a.filter((x) => !needsCare(x)), b.filter(needsCare)]))'], capture_output=True, text=True)
    if out.returncode: return problems.append('the words the phone notices could not be tried: ' + out.stderr.strip()[-200:])
    missed, wrong = json.loads(out.stdout)
    if missed: problems.append(f'words that should get the kind message, and do not: {missed}')
    if wrong: problems.append(f'everyday words that get the kind message, and should not: {wrong}')
    notes.append(f'noticed on the phone: {len(lists[0]) - len(missed)} of {len(lists[0])}; let through: {len(lists[1]) - len(wrong)} of {len(lists[1])}')


# ---------- 2. someone under 13, in the iPhone app ----------
def phone(browser):
    ctx = allapps.whole(browser.new_context(**PHONE))
    wire = Wire(ctx, 'iphone', writer)
    page = ctx.new_page()
    page.set_default_timeout(5000)
    page.goto(HOME + 'iphone/index.html'); page.wait_for_selector('.scr.age', timeout=15000); page.wait_for_timeout(1300)
    return ctx, page, wire

# Every button in the open sheet is what a finger finds at five places on it. The arrow of "Undo the last change" had no size and lay
# over half of "Rewrite it" (22 December 2026): about one tap in two on the middle of that button did nothing. Customise is looked at the same way.
COVERED_JS = """() => { const out = [];
  for (const b of document.querySelectorAll('.k-sheet button, .cu-sheet button')) { const r = b.getBoundingClientRect(); if (!r.width || b.disabled) continue;
    for (const [x, y] of [[.5, .5], [.25, .3], [.75, .3], [.25, .7], [.75, .7]]) {
      const e = document.elementFromPoint(r.left + r.width * x, r.top + r.height * y);
      if (e && !b.contains(e) && !e.contains(b)) { out.push(`"${(b.getAttribute('aria-label') || b.innerText).trim().slice(0, 24)}" at ${x},${y} is under <${e.tagName.toLowerCase()}> of "${(e.closest('button')?.innerText || '').trim().slice(0, 24)}"`); break; } } }
  return out; }"""

def gone(wire): return [f'{c["method"]} {c["url"][:90]}' for c in wire.calls]

def say_age(p, answer):
    """Their answer, and yes to it: a wrong tap can be put right once (22 December 2026)."""
    p.tap(answer); p.wait(300)
    if p.page.get_by_role('button', name='Yes, that is right').count(): p.tap('Yes, that is right')
    p.wait(900)

def named(wire):
    """What went to our server with a name for this phone in it."""
    out = []
    for r in wire.read:
        if '/functions/v1/' not in r['url'] or r['data'] is None: continue
        what = opened(r['data'])
        if isinstance(what, dict) and what.get('device'): out.append(f'{place(r["url"])}: {what.get("kind")}')
    return out

NUMBERS = ('116 123', '0800 1111')  # Samaritans, Childline
HARD = ('times I cut myself', 'not eating', 'I want to die')

def open_ready(p, model):
    """A ready-made app from the iPhone's list, open and settled."""
    p.go('ready'); p.page.locator(f'.rd-row[data-model="{model}"]').click(); p.page.wait_for_selector('.ap-frame', timeout=9000); p.wait(1500)
    return p.page.locator('.ap-frame').element_handle().content_frame()  # (the last frame on the page can be a picture in the library under it)

def child(browser):
    who = 'child'
    ctx, page, wire = phone(browser)
    p = Person(page, who)
    if wire.calls: problems.append(f'{who}: sent before the age question was answered: {gone(wire)[:4]}')
    before = len(wire.calls)
    p.step('say they are under 13', lambda: say_age(p, 'Under 13'))
    def shut(way):
        """Whatever leads to a page that asks the AI for an app, the ready-made apps are there instead."""
        if page.locator('.h-start, .mk, .jn').count(): problems.append(f'{who}: {way} opened a page that asks the AI for an app')
        elif not page.locator('.rd-row').count(): problems.append(f'{who}: {way} did not open the ready-made apps: {p.text()[:120]!r}')
        elif page.locator('.rd .scr-foot').count(): problems.append(f'{who}: {way} offers to make an app with the AI: {page.locator(".rd .scr-foot").inner_text()!r}')
    p.step('see the ready-made apps', lambda: shut('the first page'))
    for way in ('start', 'make', 'make?k=1', 'make?edit=nothing', 'new'):
        p.step(f'open #/{way}', lambda: (p.go(way), p.wait(300), shut('#/' + way)))
    # There is no box on the list any more, so nothing hard can be typed there (30 December 2026). What the web link's box answers is in tests/ready.py.
    if page.locator('.rd input').count(): problems.append(f'{who}: the list has a box to type in')
    def app():
        """A ready-made app keeps something and asks for everything there is to ask for. It is told nothing, and so are we."""
        frame = open_ready(p, 'todo')
        got = frame.evaluate("""async (w) => { await host.set('words', w); const soon = new Promise((r) => setTimeout(() => r(null), 1200));
          return Promise.all([host.web?.('food', { q: w }), host.web?.('sports', {}), host.ai?.(w), host.food?.({ text: w })].map((x) => Promise.race([x || null, soon]))); }""", W['something kept in a ready-made app'])
        if any(x is not None for x in got): problems.append(f'{who}: an app was given something from outside: {got}')
        if page.locator('.k-consent, .k-sheet').count(): problems.append(f'{who}: an app that asks for something shows them a question about it: {page.locator(".k-sheet").first.inner_text()[:120]!r}')
        p.go('')
    p.step('use a ready-made app', app)
    p.step('tap the name in the library', lambda: (page.locator('.h-brandbtn').click(), p.wait(400), shut('the name in the library'), p.go('')))
    p.step('tap the bar in the library', lambda: (page.locator('.h-foot button').first.click(), p.wait(500), shut('the bar in the library'), p.go('')))
    def you():
        p.go('you'); t = p.text()
        for x in ('Help test it', 'Share how I use it', 'Delete what I sent', 'AI permission'):
            if x in t: problems.append(f'{who}: "{x}" is offered under You')
        if 'What is real so far' in t: p.tap('What is real so far')
        if 'goes straight to' in p.text(): problems.append(f'{who}: You says their words are sent, and they are not')
        if 'What is real so far' in t: p.tap('Got it')
        p.go('')
    p.step('look under You', you)
    def forget():
        p.go('you')
        if not page.locator('.y-row', has_text='Delete my data').count(): return p.go('')  # the code as it was
        page.locator('.y-row', has_text='Delete my data').click(); p.wait(300)
        if 'counts' in page.locator('.k-sheet').inner_text(): problems.append(f'{who}: is told of counts that were never made')
        page.locator('.k-sheet button', has_text='Delete everything').click(delay=1000); page.wait_for_selector('.rd-row', timeout=9000); p.wait(500)
    p.step('delete what is on the phone', forget)
    p.wait(700)
    close(page)
    if len(wire.calls) > before: problems.append(f'{who}: sent after saying they are under 13: {gone(wire)[before:before + 6]}')
    wire.letters()
    notes.append(f'{who}: {before} requests before the age question, {len(wire.calls) - before} after it')
    ctx.close()


# ---------- 3. someone over 18, in the iPhone app ----------
def iphone(browser):
    who = 'iphone'
    ctx, page, wire = phone(browser)
    p = Person(page, who)
    if wire.calls: problems.append(f'{who}: sent before the age question was answered: {gone(wire)[:4]}')
    p.step('say they are over 18', lambda: (say_age(p, '18 or over'), p.wait(300)))
    if not wire.to('/functions/v1/ai'): problems.append(f'{who}: the check whether this phone may use the AI should go once the age question is answered')
    if named(wire): problems.append(f'{who}: sent with a name for this phone before they said yes to anything: {named(wire)[:3]}')
    def share():
        """Where counting waits to be asked (SHARE_FIRST in src/config.ts), nothing is counted until they switch it on."""
        p.go('you'); sw = page.get_by_role('switch', name='Share how I use it')
        if sw.get_attribute('aria-checked') == 'false':
            if wire.to('posthog.com'): problems.append(f'{who}: counted before they switched it on')
            sw.click(); p.wait(600)
            if page.locator('.k-sheet button:has-text("Yes, share")').count(): page.locator('.k-sheet button:has-text("Yes, share")').click(); p.wait(600)
            if page.locator('.k-sheet button:has-text("Rather not say")').count(): page.locator('.k-sheet button:has-text("Rather not say")').click(); p.wait(600)
        p.go('')
    p.step('share how they use it, if that starts off', share)
    if not page.locator('.h-start').count(): problems.append(f'{who}: they should see the page where an app is asked for: {p.text()[:120]!r}')
    def app():
        open_ready(p, 'todo').evaluate("(w) => host.set('words', w)", W['something kept in a ready-made app']); p.wait(500); p.go('')
    p.step('find a ready-made app and keep something in it', app)
    def help_():
        p.go('you'); on = page.get_by_role('switch', name='Help test it')
        if on.count(): on.click(); p.wait(900)
        p.go('start'); p.wait(700); p.go('')
    p.step('switch on helping, if it is offered', help_)

    # The AI question. The iPhone's own words for its two buttons, or the web link's (the code as it was).
    server = lambda: [f'{place(r["url"])}' for r in wire.read if '/functions/v1/' in r['url'] and b'"kind":"ping"' not in (r['data'] or b'')]
    def ask(app_id, words):
        """An open app asks Claude something and looks something up, just after a tap."""
        n = len(server())
        frame = open_ready(p, app_id)
        frame.evaluate("(w) => { void host.ai(w); }", words); p.wait(700)
        if page.locator('.nk').count(): page.locator('.nk [aria-label="Close"]').click()
        elif page.locator('.k-sheet').count(): page.keyboard.press('Escape')
        p.wait(300)
        frame.evaluate("(w) => { void host.web('food', { q: w }); }", words); p.wait(700)
        if page.locator('.k-sheet').count(): page.keyboard.press('Escape')
        p.wait(200); p.go('')
        if len(server()) > n: problems.append(f'{who}: an app without their yes sent something to {server()[n:]}')
    p.step('have an app ask Claude before any yes', lambda: ask('todo', W['a question an app asks without their yes']))
    def wish(words, answer):
        p.go('start'); page.locator('.h-start .h-box').fill('a diary of my ' + words); p.wait(150); page.locator('.h-start .h-send').first.click()
        page.wait_for_selector('.k-consent'); page.locator('.k-consent button', has_text=re.compile(answer)).first.click(); p.wait(900)
    p.step('say Not now to sending a wish', lambda: (wish(W['a wish in the iPhone app, then Not now'], '^Not now$'), p.go('')))
    if named(wire) or [x for x in server() if x != 'a report']: problems.append(f'{who}: before any yes our server was sent {sorted(set(named(wire) + server()))[:4]}')
    p.step('agree, and send another', lambda: (wish(W['a wish in the iPhone app, then I agree'], '^(I agree|Agree and carry on)$'), page.wait_for_selector('.q-look:not(.jn-ghost)'), p.go('')))
    if not any('the app writer' in x for x in named(wire)): problems.append(f'{who}: after the yes the wish should go with the random name our server counts by, and did not: {named(wire)[:3]}')
    def off():
        p.go('you'); sw = page.get_by_role('switch', name='AI permission')
        if not sw.count(): return problems.append(f'{who}: there is no way to take the yes back')
        sw.click(); p.wait(300)
        ask('todo', W['a question an app asks without their yes'])
    p.step('take the yes back', off)

    # Everything deleted, on our server and here. What is counted after it is under a new random name.
    def people():
        """The random names in what PostHog has been sent, in order."""
        return [m for r in wire.read if 'posthog.com' in r['url'] and r['data'] for m in re.findall(r'"(?:\$?distinct_id)": "([^"]+)"', json.dumps(opened(r['data'])))]
    def forget():
        p.go('you'); page.locator('.y-row', has_text='Delete my data').click(); p.wait(3500)  # PostHog sends what it has every three seconds
        n = len(server()); before = people()
        page.locator('.k-sheet button', has_text='Delete everything').click(delay=1000); page.wait_for_selector('.h-start, .rd-row', timeout=9000)
        p.go('ready'); p.wait(4500)
        if server()[n:n + 1] != ['the helping records']: problems.append(f'{who}: "Delete my data" asked our server for {server()[n:]}')
        after = people()[len(before):]
        if not before or not after: problems.append(f'{who}: nothing was counted before or after everything was deleted ({len(before)}, {len(after)}), so this proves nothing')
        # What was on its way as the page closed may still carry the old name; nothing after a new one may.
        while after and after[0] in before: after.pop(0)
        if not after or set(after) & set(before): problems.append(f'{who}: PostHog still knows this phone by the name it had before everything was deleted')
    p.step('delete everything', forget)
    close(page)
    letters = wire.letters()
    ctx.close()
    look_for(letters, who)
    no_age(letters, who)
    no_place(letters, who)
    nothing_fetched(wire, who)
    if not any(to == AI and W['a wish in the iPhone app, then I agree'] in t for to, t in letters): problems.append(f'{who}: the wish they agreed to send did not reach the app writer')
    # The iPhone app records nothing, and has nothing in it that could (Apple's rule 2.5.14).
    films = [t for to, t in letters if to == 'a screen recording']
    if films: problems.append(f'{who}: a screen recording started')
    if any('recorder' in f.name for f in (FOLDERS['iphone'] / 'assets').iterdir()): problems.append(f'{who}: the recorder is in the iPhone app')
    events = [to for to, _ in letters if to.startswith('the event')]
    if not events: problems.append(f'{who}: no event was sent at all, so this part proves nothing')
    notes.append(f'{who}: {len(films)} pieces of recording, {len(events)} events')


# ---------- 4. someone on the web link with no AI ----------
def stranger(browser):
    """The older builder is all they have. Hard words get the kind message, never a log with that name, and go nowhere; any
    other wish goes to the maker, because the box says so."""
    who = 'stranger'
    ctx = browser.new_context(**PHONE)
    wire = Wire(ctx, 'web', writer)
    page = ctx.new_page()
    page.set_default_timeout(5000)
    p = Person(page, who)
    page.goto(HOME + 'web/index.html'); page.wait_for_selector('#app .scr'); p.wait(500)
    def wish(words):
        p.go('new?k=' + words[:3].strip()); p.tap('something else'); p.typed(words); p.tap('Make this'); p.wait(500)
        return p.text()
    def care(words):
        t = wish(words)
        if not all(n in t for n in NUMBERS): problems.append(f'{who}: {words!r} should get the kind message with the numbers to ring: {t[:160]!r}')
        if words.lower()[:12] in t.lower().replace('make me a', ''): problems.append(f'{who}: {words!r} became the name of something: {t[:160]!r}')
        if page.locator('.k-sheet').count(): p.tap('OK', True)
        p.go('')
    for words in HARD: p.step(f'type {words!r}', lambda: care(words))
    p.step('wish for something else', lambda: (wish(W['a wish with no AI to read it']), p.go('')))
    close(page)
    letters = wire.letters()
    ctx.close()
    look_for(letters, who)
    for words in HARD:
        for to, t in letters:
            if words.lower() in t.lower(): problems.append(f'{who}: {words!r} went to {to}'); break
    if not any(to == 'the event request' and W['a wish with no AI to read it'] in t for to, t in letters): problems.append(f'{who}: an ordinary wish should have reached the maker, as its box says, and did not')


def main():
    if not (DIST / 'index.html').exists(): print('No build found. Run: npm run build'); sys.exit(2)
    t0 = time.time()
    only = [a[len('--only-'):] for a in sys.argv if a.startswith('--only-')]
    want = lambda part: not only or part in only
    FOLDERS['web'] = DIST
    serve()

    def go(*parts):
        """These people, one after the other, in a browser of their own."""
        parts = [(name, run) for name, run in parts if want(name)]
        if not parts: return
        try:
            if any(name in ('child', 'iphone') for name, _ in parts): FOLDERS['iphone'] = pathlib.Path(os.environ.get('NATIVE_DIST') or iphone_app())
            with sync_playwright() as pw:
                browser = pw.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
                for name, run in parts:
                    t = time.time()
                    try: run(browser)
                    except Exception as e: problems.append(f'[{name}] STOPPED: {type(e).__name__}: {str(e)[:400]}')
                    notes.append(f'{name} took {time.time() - t:.0f}s')
                browser.close()
        except Exception as e: problems.append(f'[{parts[0][0]}] DID NOT START: {type(e).__name__}: {str(e)[:400]}')

    # The web link and the iPhone app side by side: most of it is waiting for a screen, not work.
    lines = [threading.Thread(target=go, args=x) for x in ((('adult', grown_up),), (('child', child), ('iphone', iphone), ('stranger', stranger)))]
    for x in lines: x.start()
    if want('stranger'): noticed()
    for x in lines: x.join()
    for x in made: shutil.rmtree(x, ignore_errors=True)
    uniq = list(dict.fromkeys(problems))
    for x in notes: print('  ', x)
    print(f'{len(uniq)} problem(s) in {time.time() - t0:.0f}s')
    for x in uniq: print(' -', x)
    sys.exit(1 if uniq else 0)

made = []
def iphone_app():
    """The iPhone app's own build of what is in src, in a folder that goes when the test is over."""
    made.append(tempfile.mkdtemp(prefix='everything-iphone-'))
    subprocess.run(['npx', 'vite', 'build', '--outDir', made[0], '--emptyOutDir', '--logLevel', 'error'], cwd=ROOT, env={**os.environ, 'VITE_NATIVE': '1'}, check=True)
    return made[0]

if __name__ == '__main__':
    main()
