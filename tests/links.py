"""A web address for each mini app (22 December 2026, row 3.6 of tests/launch.md, src/lib/links.ts). While it is off (APP_LINKS in src/config.ts)
this builds the app twice: as it is, to see that none of it is there, and from a copy with the switch turned over, to try all of it. Once it
is on, the app as it is gets tried.

  python3 tests/links.py                 everything (about ten minutes on a quiet machine)
  python3 tests/links.py --only=ours     parts whose name starts with this: off, files, lists, ours, made, samples, odd, quiet, home, age,
                                         phone, plans, laws, pages, both (or some of them, with commas between)
  python3 tests/links.py --shots=DIR     only saves pictures of every screen of it, on two phones, light and dark
  python3 tests/links.py --engine=webkit in the iPhone's own engine
  python3 tests/links.py --list          prints every mini app that comes in the build, with its link: the list for the notes Apple's reviewer reads
  WEB=/some/dist IOS=/some/dist-ios python3 tests/links.py      the two builds as they are, when there are some (tests/all.sh)
  ON=/folder python3 tests/links.py      a build of the copy, made earlier: a folder with dist/ and dist-ios/ in it. At a build from before
                                         this work, every part that opens a link fails.

The web link is opened at its real address, as the link that was copied says it, and the iPhone app at the address its shell gives it.
Every file comes from the build and every other address is stopped and written down: nothing here can reach the live app, or anything."""
import atexit, json, mimetypes, os, pathlib, plistlib, re, shutil, subprocess, sys, tempfile, time

os.environ.setdefault('PORT', '8941')  # only for the part that counts what is sent (tests/privacy.py keeps its own server)
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import native  # noqa: E402  (the phone's own shell, stood in for)

ROOT = pathlib.Path(__file__).resolve().parent.parent
SITE = re.search(r"export const SITE = '([^']+)'", (ROOT / 'src/config.ts').read_text()).group(1)
SHELL = 'http://localhost/'  # the iPhone app's own pages
said = lambda flag, usual='': next((a.split('=', 1)[1] for a in sys.argv if a.startswith(f'--{flag}=')), usual)
ONLY, ENGINE, SHOTS = said('only'), said('engine', 'chromium'), said('shots')
SE, PRO = (375, 667), (402, 874)
PRIVATE = 'This mini app is private. It lives only on the phone it was made on.'
bad = []


def fault(where, what):
    bad.append(f'{where}: {what}')
    print(f'  FAULT {where}: {what}', flush=True)


BEFORE = 0


def say(line):
    """What a part found to be so: said only when it did find it so."""
    n = len(bad) - BEFORE
    print(f'{line.split(":")[0]}: {n} fault(s), above' if n else line, flush=True)


# ---------------------------------------------------------------------------------------------------------------- the builds
IS_ON = 'export const APP_LINKS = true;\n' in (ROOT / 'src/config.ts').read_text()


def build(at, into):
    vite = [str(at / 'node_modules/vite/bin/vite.js'), 'build', '--logLevel', 'error', '--emptyOutDir', '--outDir']
    for out, env in (('dist', {}), ('dist-ios', {'VITE_NATIVE': '1'})):
        subprocess.run(['node', *vite, str(into / out)], cwd=at, env={**os.environ, **env}, check=True)


def turned_on():
    """This very code with the one switch turned over, in a folder that is thrown away: what the day it is turned on will build."""
    to = pathlib.Path(tempfile.mkdtemp(prefix='links-on-'))
    atexit.register(shutil.rmtree, to, True)
    for n in ('src', 'kit', 'public', 'supabase', 'ios', 'scripts'):
        shutil.copytree(ROOT / n, to / n, ignore=shutil.ignore_patterns('out', 'node_modules', '*.pyc'))
    for n in ('index.html', 'package.json', 'tsconfig.json', 'vite.config.ts', 'capacitor.config.ts'): shutil.copy(ROOT / n, to / n)
    (to / 'node_modules').symlink_to((ROOT / 'node_modules').resolve())
    c = to / 'src/config.ts'
    t = c.read_text()
    if t.count('export const APP_LINKS = false;\n') != 1: sys.exit('src/config.ts has no line "export const APP_LINKS = false;"')
    c.write_text(t.replace('export const APP_LINKS = false;\n', 'export const APP_LINKS = true;\n'))
    return to


# ------------------------------------------------------------------------------------------------------------------- a phone
PUT = """(things) => new Promise((ok, no) => { const q = indexedDB.open('keyval-store'); q.onerror = () => no(q.error);
  q.onupgradeneeded = () => q.result.createObjectStore('keyval');
  q.onsuccess = () => { const t = q.result.transaction('keyval', 'readwrite'); for (const [k, v] of Object.entries(things)) t.objectStore('keyval').put(v, k); t.oncomplete = () => { q.result.close(); ok(); }; t.onerror = () => no(t.error); }; })"""
GET = """(key) => new Promise((ok, no) => { const q = indexedDB.open('keyval-store'); q.onerror = () => no(q.error);
  q.onsuccess = () => { const g = q.result.transaction('keyval').objectStore('keyval').get(key); g.onsuccess = () => { q.result.close(); ok(g.result === undefined ? null : g.result); }; g.onerror = () => no(g.error); }; })"""
# The shell keeps a link that opened the app until somebody listens, and then gives it once (CAPPlugin.m, sendRetainedArgumentsForEvent). It
# can also be asked for the last one it was given, for as long as the app runs.
KEPT = """(() => { if (window !== top || !window.Capacitor) return; const C = window.Capacitor, was = C.nativeCallback, does = C.nativePromise;
  C.PluginHeaders.find((p) => p.name === 'App').methods.push({ name: 'getLaunchUrl', rtype: 'promise' });
  C.nativePromise = async (p, m, o) => { if (p + '.' + m === 'App.getLaunchUrl') { window.__asked = (window.__asked || 0) + 1; return { url: localStorage.getItem('__last') || '' }; } return does(p, m, o); };
  C.nativeCallback = async (p, m, o, cb) => { const id = await was(p, m, o, cb); if (p === 'App' && o && o.eventName === 'appUrlOpen') { const k = localStorage.getItem('__waits'); localStorage.removeItem('__waits'); if (k) setTimeout(() => cb({ url: k }), 0); } return id; }; })()"""
NOW = int(time.time() * 1000)
TERMS = ROOT / 'src/lib/terms.ts'
YES = {'ai-ok-2': True, 'ai-ok-3': True, 'terms-ok': {'v': re.search(r"TERMS_VERSION = '([^']+)'", TERMS.read_text()).group(1), 'at': NOW}}


def page_of(name):
    return (ROOT / 'kit/models' / f'{name}.html').read_text()


def written(name='Plant Diary', body='<h1>Plants</h1>'):
    """An app the AI wrote, small."""
    return (f'<!doctype html>\n<!-- NAME: {name}\nIDEA: What needs water, and when.\nSHORT: What needs water today\nPALETTE: #f3f7ec, #3b7d3a, #1c2b17\n-->\n<html lang="en"><head><meta charset="utf-8"><title>{name}</title></head>'
            f'<body style="font:17px/1.4 system-ui;margin:0;padding:12px 20px;background:#f3f7ec;color:#1c2b17">{body}<p>{"The fern by the window likes a little every few days, and the cactus once a month is plenty. " * 5}</p></body></html>')


def tool(id, name, days=0, given=None, wish='a plant diary'):
    return {'v': 1, 'id': id, 'def': 'app', 'name': name, 'look': {'hue': 'leaf', 'mode': 'auto', 'emoji': '✨', 'shape': 1}, 'made': NOW - days * 86400000 - 1000, 'a': {}, 'o': {'given': given or name}, 'cfg': {'kind': 'app', 'wish': wish}}


class Phone:
    """One phone with a store of its own. `iphone`: the app from the App Store, in its shell. `apps`: what is on it, as (id, name, page),
    with None for the page of one that is kept as a description. `new`: nothing is on it at all, not even that Everything was ever there."""

    def __init__(self, browser, at='', iphone=False, apps=(), size=PRO, dark=False, settings=None, things=None, query='?i=t-secret&apple=1', folder=None, waits='', new=False):
        self.iphone, self.home = iphone, (SHELL if iphone else SITE)
        self.files = (folder or ON) / ('dist-ios' if iphone else 'dist')
        self.query = '' if iphone else query
        self.sent, self.wrong = [], []
        self.ctx = browser.new_context(viewport={'width': size[0], 'height': size[1]}, color_scheme='dark' if dark else 'light', device_scale_factor=2, reduced_motion='reduce', service_workers='block',
                                       permissions=['clipboard-read', 'clipboard-write'] if ENGINE == 'chromium' else [])
        if iphone:
            self.ctx.add_init_script(native.PHONE)
            self.ctx.add_init_script(KEPT)
        self.ctx.route('**/*', self.answer)
        self.page = self.ctx.new_page()
        self.page.set_default_timeout(12000)
        if ENGINE == 'chromium' and (SHOTS or iphone):  # room for the clock and the home bar, as on a real iPhone
            top, foot = (59, 34) if size[1] > 700 else (20, 0)
            self.ctx.new_cdp_session(self.page).send('Emulation.setSafeAreaInsetsOverride', {'insets': {'top': top, 'topMax': top, 'bottom': foot, 'bottomMax': foot, 'left': 0, 'leftMax': 0, 'right': 0, 'rightMax': 0}})
        # (A sealed frame has no service workers to keep out, and the line that keeps them out trips over that: the test's own doing.)
        self.page.on('pageerror', lambda e: None if re.search(r"service worker is disabled because the context is sandboxed", str(e), re.I) else self.wrong.append(str(e)[:200]))
        keep = {'settings': {'invite': 'app-ios' if iphone else 't-secret', 'seen': True, 'help': 'no', 'share': 'no', 'track': False, 'sound': False, 'age': 'adult' if iphone else '', **(settings or {})}, **YES,
                'tools': [tool(a[0], a[1], len(apps) - i, *a[3:]) for i, a in enumerate(apps)], **{'app:' + a[0]: a[2] for a in apps if a[2]}, **(things or {})}
        if new: keep = {}
        self.page.goto(self.home + 'seed')
        self.page.evaluate(PUT, keep)
        if iphone:
            self.page.evaluate("([k, w]) => { localStorage.setItem('__files', JSON.stringify(Object.fromEntries(Object.entries(k).map(([a, v]) => [encodeURIComponent(a) + '.json', JSON.stringify(v)])))); if (w) { localStorage.setItem('__waits', w); localStorage.setItem('__last', w); } }", [keep, waits])
        self.sent.clear()
        self.open(at)

    def answer(self, route):
        url = route.request.url
        if url.startswith(self.home):
            path = url[len(self.home):].split('?')[0].split('#')[0] or 'index.html'
            if path == 'seed': return route.fulfill(status=200, content_type='text/html', body='<!doctype html><title>seed</title>')
            f = self.files / path
            if f.is_file(): return route.fulfill(status=200, content_type={'.js': 'text/javascript', '.webp': 'image/webp', '.woff2': 'font/woff2'}.get(f.suffix) or mimetypes.guess_type(f.name)[0] or 'application/octet-stream', body=f.read_bytes())
            self.sent.append((url, ''))
            return route.fulfill(status=404, body='')
        if url.startswith(('data:', 'blob:', 'about:')): return route.continue_()
        self.sent.append((url, route.request.post_data or ''))
        if url.endswith('/functions/v1/ai'): return route.fulfill(status=200, content_type='application/json', headers={'access-control-allow-origin': '*'}, body='{"ok":true,"key":true,"ai":true}')
        route.abort('internetdisconnected')

    def open(self, at='', wait=True):
        """The page is opened afresh at this address, as when a link is tapped in another app."""
        self.page.goto('about:blank')
        self.page.goto(self.home + self.query + ('#/' + at if at else ''))
        if wait: self.page.wait_for_selector('#app .scr')
        return self

    def go(self, at):
        """The same page, at another of its addresses (a link tapped while it is open)."""
        self.page.evaluate('(h) => { location.hash = h; }', '#/' + at)
        self.wait(120)

    def tapped(self, url):
        """The shell hands a tapped link over (Capacitor's appUrlOpen)."""
        self.page.evaluate("(u) => { localStorage.setItem('__last', u); __fire('App.appUrlOpen', { url: u, iosSourceApplication: '', iosOpenInPlace: '' }); }", url)
        self.wait(120)

    def follow(self, name):
        """A link, however this phone takes one in."""
        self.tapped(SITE + '#/m/' + name) if self.iphone else self.go('m/' + name)

    def wait(self, ms=300): self.page.wait_for_timeout(ms)

    def read(self, key):
        self.wait(60)
        return self.page.evaluate(GET, key)

    def tools(self): return self.read('tools') or []

    def hash(self): return self.page.evaluate("location.hash.replace(/^#\\/?/, '')")

    def words(self, sel='#app .scr'):
        return re.sub(r'\s+', ' ', self.page.locator(sel).first.inner_text()).replace('’', "'").strip()

    def press(self, name, exact=True):
        self.page.get_by_role('button', name=name, exact=exact).first.click()
        self.wait(200)

    def toast(self):
        try:
            self.page.wait_for_selector('.k-toast', timeout=4000)
            return self.words('.k-toast')
        except Exception:
            return ''

    def opened(self, where, key='', name=''):
        """An app is open and running in its sealed frame: the ready-made one with this key, or the one with this name. Its id, or ''."""
        # From one app to another the first one's frame is still there for a moment: looked at again until the right one stands there.
        END, WHY, got, f = time.time() + 12, '', '', None
        KEY = "() => { const m = /\\bKEY\\s*=\\s*'([a-z]+):v/.exec(document.documentElement.innerHTML); return m ? (m[1] === 'cards' ? 'flashcards' : m[1]) : ''; }"
        while time.time() < END:
            try:
                self.page.wait_for_selector('.scr.ap iframe.ap-frame.is-loaded', timeout=4000)
                f = self.page.query_selector('.scr.ap iframe.ap-frame').content_frame()
                f.wait_for_function("() => document.body && document.body.innerText.trim().length > 8", timeout=4000)
                got, WHY = f.evaluate(KEY), ''
                if (not key or got == key) and (not name or self.words('.hb-name') == name): break
            except Exception as e:
                WHY = str(e).splitlines()[0][:90]
            self.page.wait_for_timeout(100)
        if WHY:
            fault(where, f'no app opened ({WHY}); on the screen: {self.words()[:90]!r}')
            return ''
        if key and got != key: fault(where, f'{got or "something else"} opened, not {key}')
        if name and self.words('.hb-name') != name: fault(where, f'{self.words(".hb-name")!r} opened, not {name!r}')
        m = re.match(r't/([a-z0-9]+)', self.hash())
        if not m: fault(where, f'the address is {self.hash()!r}')
        return m.group(1) if m else ''

    def private(self, where):
        """Our plain page, word for word, with the way to the ready-made apps."""
        try: self.page.wait_for_selector('.sh-mid h1', timeout=6000)
        except Exception: return fault(where, f'no page that says it is private; on the screen: {self.words()[:120]!r}')
        got = self.words('.sh-mid')
        if got != PRIVATE + ' Go to Ready now': fault(where, f'it says {got!r}')
        if self.page.locator('.ap-frame').count(): fault(where, 'an app is on the screen as well')

    def outside(self):
        """What was asked of anybody, but for the question every start asks (may this phone use the AI?)."""
        return [u for u, _ in self.sent if not u.endswith('/functions/v1/ai')]

    def done(self, where):
        for w in dict.fromkeys(self.wrong): fault(where, 'the page threw: ' + w)
        self.ctx.unroute_all(behavior='ignoreErrors')
        self.ctx.close()


MODELS = re.findall(r"'([a-z]+)'", re.search(r'export const MODEL_IDS[^=]*= \[(.*?)\];', (ROOT / 'src/lib/models.ts').read_text(), re.S).group(1))
LINKS = (ROOT / 'src/lib/links.ts').read_text()
SAMPLES = [dict(zip(('id', 'name', 'line', 'acc', 'ask'), m)) for m in re.findall(r"\{ id: '(sample-\d)', name: '([^']+)', line: '([^']+)', acc: '(#[0-9a-f]{6})', ask: '([^']+)', page: sample\d \}", LINKS)]
SAMPLE_PAGE = {s['id']: (ROOT / 'kit/samples' / (s['id'] + '.html')).read_text() for s in SAMPLES}
OURS = re.compile(re.escape(SITE) + r'#/m/([a-z0-9-]+)$')


# ------------------------------------------------------------------------------------------------------------------ switched off
def part_off(browser):
    """With the switch off none of it is in either build, and the address of a link is only an address."""
    if IS_ON: return say('off: the links are on in this version, so there is nothing to look for')
    marks = re.findall(r"'((?:[^'\\]|\\.)+)'", re.search(r'const LINKS = \[(.*?)\];', (ROOT / 'scripts/ios-check.mjs').read_text()).group(1))
    marks = [m for m in marks if m != 'appUrlOpen']  # the shell's own word for it, which stands in its plug-in's file as well
    marks += ['sample-2', 'sample-3', 'Copy the link to', 'Link copied', 'axolotl', 'opens only on this phone', 'associated-domains', 'applinks']
    n = 0
    for d in ('dist', 'dist-ios'):
        for f in sorted((OFF / d).rglob('*')):
            if not f.is_file(): continue
            n += 1
            if re.search(r'sample-\d|Private-|links-|apple-app-site|well-known|entitlement', str(f.relative_to(OFF))): fault('off', f'{f.relative_to(OFF)} is in the build')
            if f.suffix in ('.js', '.css', '.html', '.json', '.webmanifest'):
                t = f.read_text(errors='ignore')
                for m in marks:
                    if m.lower() in t.lower(): fault('off', f'"{m}" is in {f.relative_to(OFF)}')
    for iphone in (False, True):
        p = Phone(browser, 'm/water', iphone=iphone, folder=OFF, apps=[('aiapp001', 'Plant Diary', written())])
        p.wait(900)
        if p.page.locator('.ap-frame').count() or len(p.tools()) != 1 or PRIVATE[:20] in p.words(): fault('off', f'the address of a link does something: {p.words()[:90]!r}')
        if iphone:
            p.go('')
            p.tapped(SITE + '#/m/water')
            p.wait(600)
            if p.hash() or len(p.tools()) != 1: fault('off', 'the iPhone app listens to links')
        p.go('mine')
        p.wait(300)
        if not p.page.locator('.mi-row').count(): fault('off', 'My mini apps does not open')
        if p.page.locator('[title="Copy its link"]').count() or 'examples' in p.words().lower(): fault('off', 'My mini apps shows a link or the examples')
        p.done('off')
    say(f'off: none of {len(marks)} pieces of it in {n} files of both builds, and the address of a link opens nothing')


def part_files(browser):
    """What Apple reads, written and not switched on: the file for our address and the right to it. And it fits our links and nothing else."""
    host = re.match(r'https://([^/]+)(/.*)$', SITE).groups()
    asks = plistlib.loads((ROOT / 'ios/App/App/App.entitlements').read_bytes())
    if asks != {'com.apple.developer.associated-domains': ['applinks:' + host[0]]}: fault('files', f'App.entitlements says {asks}')
    if b'<!--' in (ROOT / 'ios/App/App/App.entitlements').read_bytes(): fault('files', 'App.entitlements has a note in it, which has stopped a phone reading one before')
    site = json.loads((ROOT / 'ios/links/apple-app-site-association').read_text())
    details = site['applinks']['details']
    app = json.dumps(re.search(r"appId: '([^']+)'", (ROOT / 'capacitor.config.ts').read_text()).group(1))[1:-1]
    if list(site) != ['applinks'] or len(details) != 1 or not re.fullmatch(r'(?:TEAMNUMBER|[A-Z0-9]{10})\.' + re.escape(app), ''.join(details[0]['appIDs'])): fault('files', f'the file for our address names {details[0].get("appIDs")}')

    def fits(url):
        """Apple's way of reading the file (its page on applinks.Details.Components): the first row whose every part fits; * is any letters, ? is one."""
        path, _, frag = url[len('https://' + host[0]):].partition('#')
        path, _, query = path.partition('?')
        for row in details[0]['components']:
            if all(re.fullmatch(re.escape(row.get(k, '*')).replace(r'\*', '.*').replace(r'\?', '.'), v, re.S) for k, v in (('/', path), ('?', query), ('#', frag))): return not row.get('exclude')
        return False
    yes = [SITE + '#/m/' + x for x in MODELS + [s['id'] for s in SAMPLES] + ['k3f9wq7mzx2cbn8h5tpr']] + [SITE + '?i=t-secret#/m/water']
    no = [SITE, SITE + '#/', SITE + '#/mine', SITE + '#/t/abc', SITE + '?i=t-secret', SITE + 'privacy.html', SITE + 'support.html', 'https://' + host[0] + '/', 'https://' + host[0] + '/Another-Thing/#/m/water']
    for u in yes:
        if not fits(u): fault('files', f'{u} would not open the iPhone app')
    for u in no:
        if fits(u): fault('files', f'{u} would open the iPhone app')
    if 'entitlements' in (ROOT / 'ios/App/App.xcodeproj/project.pbxproj').read_text().lower() and 'APP_LINKS = false' in (ROOT / 'src/config.ts').read_text(): fault('files', 'the Xcode project already asks for the right to our address, which a free account cannot sign')
    if list((ROOT / 'public').rglob('*apple-app-site*')) or (ROOT / 'public/.well-known').exists(): fault('files', 'the file for our address is in public/, so it would go out with the web link and into the iPhone app')
    if len(yes) != 37: fault('files', f'{len(yes)} links tried, not 37')
    say(f'files: the right to {host[0]} and the file for it are written and fit all {len(yes)} links and none of {len(no)} other addresses; the Xcode project names neither')


def part_lists(browser):
    """What is written in two places says the same in both."""
    shelf = (ROOT / 'src/screens/Ready.tsx').read_text()
    for name in ('NOT_UNDER_13', 'NOT_UNDER_18'):
        a, b = (re.search(rf'const {name}: readonly ModelId\[\] = \[([^\]]*)\];', t) for t in (shelf, LINKS))
        taken = re.search(rf"import \{{[^}}]*\b{name}\b[^}}]*\}} from '\.\./screens/Ready'", LINKS)  # one list for both, better still
        if not a or not (taken or b and a.group(1) == b.group(1)): fault('lists', f'{name} is not the same on the shelf and for a link, so a link would be a way round it')
    if len(SAMPLES) != 3 or [s['id'] for s in SAMPLES] != ['sample-1', 'sample-2', 'sample-3']: fault('lists', f'{len(SAMPLES)} examples found in src/lib/links.ts')
    for s in SAMPLES:
        note = SAMPLE_PAGE[s['id']]
        note = note[note.index('<!--'):note.index('-->')]
        of = lambda k: re.search(r'\n\s*' + k + r'\s*:\s*([^\n]*)', note).group(1).strip()
        got = (s['name'], s['line'], s['acc'])
        want = (of('NAME'), of('SHORT'), re.findall(r'#[0-9a-fA-F]{6}\b', of('PALETTE'))[1].lower())
        if got != want: fault('lists', f'{s["id"]} says {got}, and its page says {want}')
        if len(s['line']) > 30: fault('lists', f'{s["id"]}: its line is {len(s["line"])} letters long, and 30 fit')
        if f'<title>{s["name"]}</title>' not in SAMPLE_PAGE[s['id']]: fault('lists', f'{s["id"]} has another name in its title')
        if re.search(r"\bKEY\s*=\s*'[a-z]+:v", SAMPLE_PAGE[s['id']]): fault('lists', f'{s["id"]} would be taken for one of our own')
    say('lists: who is not offered what is one list for the shelf and for a link, and each example has the name, line and colour of its page')


# ------------------------------------------------------------------------------------------------------------------ opening one
def part_ours(browser):
    """A link to one of our 32 opens it on a phone that has never had it, and theirs on one that has."""
    own = set()
    for iphone in (False, True):
        kind = 'in the iPhone app' if iphone else 'on the web'
        p = Phone(browser, iphone=iphone)
        first, asks = {}, {}
        for m in MODELS:
            n = len(p.outside())
            if iphone: p.follow(m)
            else: p.open('m/' + m)
            first[m] = p.opened(f'ours, {m} {kind}', m)
            if m == 'brief': p.wait(700)
            if len(p.outside()) > n: asks[m] = set(p.outside()[n:])
        have = p.tools()
        if len(have) != len(MODELS): fault('ours', f'{kind}: {len(have)} apps after {len(MODELS)} links')
        for t in have:
            if t['o'] != {'given': t['name']} or t['cfg'].get('kind') != 'app' or not (p.read('app:' + t['id']) or '').startswith('<!doctype html>') or p.read('app-setup:' + t['id']) != {}: fault('ours', f'{t["name"]} is not saved the way the shelf saves one')
            if p.read('app-link:' + t['id']) is not None: fault('ours', f'{t["name"]} was given a name for its link, and it needs none')
        for m in MODELS[::4] + ['WATER']:
            p.follow(m)
            if p.opened(f'ours, {m} again {kind}', m.lower()) != first[m.lower()]: fault('ours', f'{kind}: a second {m} was added beside theirs')
        if len(p.tools()) != len(MODELS): fault('ours', f'{kind}: {len(p.tools())} apps after the same links again')
        p.done('ours')
        # An app that looks things up by itself once it is open does so however it was opened: that is its own asking, and not the link's.
        for m, urls in asks.items():
            q = Phone(browser, 't/anyapp01', iphone=iphone, apps=[('anyapp01', m, page_of(m))])
            q.opened(f'ours, {m} with no link {kind}', m)
            q.wait(900)
            if not urls <= set(q.outside()): fault('ours', f'{kind}: a link to {m} asked {sorted(urls - set(q.outside()))}, and {m} by itself does not')
            q.done('ours')
        own |= set(asks)
    # Somebody who has never had Everything taps the link as it was sent to them, with no code in it.
    for m, name in (('water', ''), ('sample-3', 'Ride Diary')):
        p = Phone(browser, 'm/' + m, query='', new=True)
        p.opened('ours, for somebody new', '' if name else m, name)
        asked = [u for u in p.outside() if 'posthog.com' not in u]  # a phone that has not said no is counted: "quiet" reads all of that
        if len(p.tools()) != 1 or asked: fault('ours', f'for somebody new: {len(p.tools())} apps, and asked of somebody: {asked[:3]}')
        p.done('ours')
    # The newest of two, as on the shelf.
    p = Phone(browser, 'm/water', apps=[('oldwater', 'Water', page_of('water')), ('newwater', 'My Water', page_of('water'))])
    if p.opened('ours, two of them', 'water') != 'newwater': fault('ours', 'with two of the same it opens the older one')
    p.done('ours')
    say(f'ours: all {len(MODELS)} open from their links on a phone that never had them, on the web and in the iPhone app; opened again they are theirs. No link asked anybody anything{" (" + ", ".join(sorted(own)) + " looks things up by itself once it is open, however it is opened)" if own else ""}')


def copied(p):
    """The link that was copied, from the clipboard itself where the browser lets a test read it."""
    return p.page.evaluate('() => navigator.clipboard.readText()') if ENGINE == 'chromium' else p.page.evaluate('() => window.__copied || ""')


def copy(p, name):
    if ENGINE != 'chromium': p.page.evaluate("() => { Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async (t) => { window.__copied = t; } } }); }")
    p.press('Copy the link to ' + name)
    return copied(p), p.toast()


def part_made(browser):
    """An app made here has a link of its own: a name by chance, which opens it here and nothing anywhere else."""
    changed = page_of('workouts').replace('</body>', '<p>More</p></body>')
    apps = [('waterap1', 'My Water', page_of('water').replace('<title>Water</title>', '<title>My Water</title>'), 'Water'), ('chgapp01', 'Workout Log', changed), ('aiapp001', 'Plant Diary', written()), ('samepage', 'Second Diary', written('Second Diary'))]
    for iphone in (False, True):
        kind = 'in the iPhone app' if iphone else 'on the web'
        p = Phone(browser, 'mine', iphone=iphone, apps=apps)
        p.page.wait_for_selector('.mi-row')
        got = {}
        for name in ('Plant Diary', 'Second Diary', 'Workout Log', 'My Water'):
            got[name], told = copy(p, name)
            want = 'Link copied. Others get an empty one' if name == 'My Water' else 'Link copied. It opens only on this phone'
            if told != want: fault('made', f'{kind}: after copying the link to {name} it says {told!r}')
        if got['My Water'] != SITE + '#/m/water': fault('made', f'{kind}: the link to one of ours is {got["My Water"]!r}')
        names = {n: (OURS.match(u) or [None, ''])[1] for n, u in got.items()}
        for name, id in (('Plant Diary', 'aiapp001'), ('Second Diary', 'samepage'), ('Workout Log', 'chgapp01')):
            x = names[name]
            if not re.fullmatch(r'[a-km-np-z2-9]{20}', x): fault('made', f'{kind}: the link to {name} is {got[name]!r}')
            if p.read('app-link:' + id) != x: fault('made', f'{kind}: what stands in the link to {name} is not what is kept beside it')
            if id in got[name] or any(w in got[name].lower() for w in name.lower().split()): fault('made', f'{kind}: the link to {name} says something about it')
        if len(set(names.values())) != 4: fault('made', f'{kind}: two apps share a link: {names}')
        if copy(p, 'Plant Diary')[0] != got['Plant Diary']: fault('made', f'{kind}: its link is another one the second time')
        # The old way of copying, where the newer one is refused.
        p.page.evaluate("() => Object.defineProperty(navigator.clipboard, 'writeText', { configurable: true, value: () => Promise.reject(new Error('no')) })")
        if ENGINE == 'chromium':
            p.press('Copy the link to Second Diary')
            if copied(p) != got['Second Diary']: fault('made', f'{kind}: with the newer way of copying refused, {copied(p)!r} was copied')
        # Here it opens, afresh and while Everything is open.
        p.go('')
        p.follow(names['Plant Diary'])
        if p.opened(f'made, {kind}', name='Plant Diary') != 'aiapp001': fault('made', f'{kind}: its link opened another app')
        if not iphone:
            p.open('m/' + names['Workout Log'])
            if p.opened('made, a changed one of ours', 'workouts') != 'chgapp01': fault('made', 'the link to one of ours that was changed opened another')
        if len(p.tools()) != 4: fault('made', f'{kind}: a link added an app')
        # The app's own name in the store is not its link.
        p.follow('aiapp001')
        p.private(f'made, by its name in the store, {kind}')
        # Taken off the phone, its link opens nothing, and nothing of the link is left beside it.
        p.go('t/aiapp001')
        p.opened('made, to remove it', name='Plant Diary')
        p.page.locator('.hb-gear').click()
        p.wait(200)
        p.press('Remove this app')
        p.press('Tap again to remove it and everything in it')
        p.wait(600)
        if p.read('app:aiapp001') is not None or p.read('app-link:aiapp001') is not None: fault('made', f'{kind}: Remove left the app, or the name in its link, on the phone')
        if not iphone: p.open('')
        p.follow(names['Plant Diary'])
        p.private('made, once it is removed')
        p.done('made')
        # One kept as a description, which our own code draws (lib/plans.ts, the web link only as things are): the same.
        if not iphone:
            text = (ROOT / 'kit/plan/plans/pubquiz.json').read_text()
            d = Phone(browser, 'mine', apps=[('descapp1', 'Quiz Night', None)], things={'app-plan:descapp1': text})
            d.page.wait_for_selector('.mi-row')
            got, told = copy(d, 'Quiz Night')
            x = (OURS.match(got) or [None, ''])[1]
            if not re.fullmatch(r'[a-km-np-z2-9]{20}', x) or not told.endswith('only on this phone'): fault('made', f'a described app has the link {got!r}, and it says {told!r}')
            d.open('m/' + x)
            if d.opened('made, a described one', name='Quiz Night') != 'descapp1': fault('made', 'the link to a described app opened another')
            d.done('made')
        # On another phone, whatever is on that one.
        q = Phone(browser, 'm/' + names['Plant Diary'], apps=[('aiapp001', 'Plant Diary', written())]) if not iphone else Phone(browser, iphone=True, apps=[('aiapp001', 'Plant Diary', written())], waits=SITE + '#/m/' + names['Plant Diary'])
        q.private(f'made, on another phone, {kind}')
        if len(q.tools()) != 1 or q.outside(): fault('made', f'{kind}: another phone added something, or asked somebody: {q.outside()[:3]}')
        q.press('Go to Ready now')
        q.page.wait_for_selector('.rd-row', timeout=5000)
        q.done('made')
    say('made: each app made here has a link by chance that opens it here, open or shut, and says it is private anywhere else; one of ours keeps the link that opens on every phone')


def part_samples(browser):
    """The three the AI wrote: from their links and from the quiet row at the end of My mini apps, with the mark, and the same ones again."""
    for iphone in (False, True):
        p = Phone(browser, 'mine', iphone=iphone, apps=[('waterap1', 'Water', page_of('water'))])
        p.page.wait_for_selector('.mi-row')
        last = p.page.evaluate("() => { const b = [...document.querySelectorAll('.mi-scr .scr-body > *')].pop(); return b.textContent.trim(); }")
        if last != 'Three examples made by the AI': fault('samples', f'the last thing in My mini apps is {last!r}')
        if p.page.locator('[data-sample]').count(): fault('samples', 'the examples are out before anybody asked for them')
        ids = {}
        for s in SAMPLES:
            p.press('Three examples made by the AI')
            rows = p.page.evaluate("() => [...document.querySelectorAll('[data-sample]')].map((r) => r.innerText.replace(/\\s+/g, ' ').trim())")
            want = [f'{x["name"][0]} {x["name"]} AI-made {x["line"]}' for x in SAMPLES]
            if [re.sub(r'^(\w)\.? ', r'\1 ', r) for r in rows] != want: fault('samples', f'the rows say {rows}')
            seen = p.page.evaluate("() => { const r = [...document.querySelectorAll('[data-sample]')].pop().getBoundingClientRect(); return r.bottom <= innerHeight + 1; }")
            if not seen: fault('samples', 'the rows come out under the foot of the screen')
            p.press('Open ' + s['name'])
            ids[s['id']] = p.opened('samples', name=s['name'])
            if p.words('.hb-id .sh-ai') != 'AI-made': fault('samples', f'{s["name"]} has no mark on its bar')
            t = next((t for t in p.tools() if t['id'] == ids[s['id']]), {})
            if t.get('name') != s['name'] or t.get('cfg') != {'kind': 'app', 'wish': s['ask']}: fault('samples', f'saved as {t}')
            p.go('mine')
            p.page.wait_for_selector('.mi-row')
        marks = p.page.evaluate("() => [...document.querySelectorAll('.mi-row[data-id]')].map((r) => [r.querySelector('b').textContent, !!r.querySelector('.sh-ai')])")
        if sorted(marks) != sorted([[s['name'], True] for s in SAMPLES] + [['Water', False]]): fault('samples', f'the marks in the list are {marks}')
        # Its own link, and the same one again: never a second copy.
        for s in SAMPLES:
            got, told = copy(p, s['name'])
            if got != SITE + '#/m/' + s['id'] or not told.endswith('Others get an empty one'): fault('samples', f'the link to {s["name"]} is {got!r}, and it says {told!r}')
        for s in SAMPLES:
            p.follow(s['id'])
            if p.opened('samples, again', name=s['name']) != ids[s['id']]: fault('samples', f'a second {s["name"]} was added')
        if len(p.tools()) != 4 or p.outside(): fault('samples', f'{len(p.tools())} apps, and asked of somebody: {p.outside()[:3]}')
        p.done('samples')
    # On a phone with no app at all the list is empty, and the examples are there all the same.
    p = Phone(browser, 'mine', iphone=True)
    p.press('Three examples made by the AI')
    p.press('Open ' + SAMPLES[0]['name'])
    p.opened('samples, from an empty list', name=SAMPLES[0]['name'])
    p.done('samples')
    # On a phone with nothing on it, from the link alone; then changed, when it is theirs and has a link of its own.
    for s in SAMPLES:
        p = Phone(browser, 'm/' + s['id'])
        id = p.opened(f'samples, {s["id"]} on an empty phone', name=s['name'])
        p.page.evaluate(PUT, {'app:' + id: SAMPLE_PAGE[s['id']].replace('</body>', '<p>And one more thing</p></body>')})
        p.open('mine')
        p.page.wait_for_selector('.mi-row')
        got, told = copy(p, s['name'])
        if not re.fullmatch(r'[a-km-np-z2-9]{20}', (OURS.match(got) or [None, ''])[1]) or not told.endswith('only on this phone'): fault('samples', f'a changed {s["name"]} has the link {got!r}, and it says {told!r}')
        p.open('m/' + s['id'])
        if p.opened('samples, once theirs is changed', name=s['name']) in ('', id): fault('samples', 'the example itself is not to be had once theirs was changed and has a link of its own')
        p.done('samples')
    say('samples: three rows behind one quiet one, each opens with the mark AI-made on its bar and in the list, once and no more; the same from its link on an empty phone; one that is changed gets a link of its own')


ODD = ['nothere', 'k3f9wq7mzx2cbn8h5tpr', 'x' * 100_000, '%', '%E0%A4%A', '<script>window.__got=1</script>', '%3Cimg%20src%3Dx%20onerror%3D%22window.__got%3D1%22%3E', '"><img src=x onerror="window.__got=1">', "water');window.__got=1;//", 'javascript:window.__got=1',
       '../../privacy.html', 'water/../quit', 'water/', '__proto__', 'constructor', 'toString', 'hasOwnProperty', 'undefined', 'null', '[object Object]', 'sample-0', 'sample-4', 'sample-11', 'sample-1 0123456789abcdef', '', ' ', 'https://example.com/', 'waterap1', '\u0000', '😀']


def part_odd(browser):
    """A link that names nothing, whatever it holds: our plain page, no fault, nothing added and nobody asked."""
    for iphone in (False, True):
        kind = 'in the iPhone app' if iphone else 'on the web'
        p = Phone(browser, iphone=iphone, apps=[('waterap1', 'Water', page_of('water'))])
        for x in ODD:
            what = f'odd, {x[:24]!r}, {kind}'
            p.go('')
            p.follow(x)
            p.private(what)
            if x in ODD[:12] and not iphone:  # and as the first thing the page is opened at
                try:
                    p.page.goto('about:blank')
                    p.page.goto(p.home + p.query + '#/m/' + x)
                    p.page.wait_for_selector('#app .scr', timeout=6000)
                    p.private(what + ', opened afresh')
                except Exception as e: fault(what, 'the page did not open: ' + str(e).splitlines()[0][:90])
            if len(p.hash()) > 20: fault(what, f'what it named is still in the address: {p.hash()[:60]!r}')
        if p.page.evaluate('() => window.__got'): fault('odd', f'{kind}: something in a link was run')
        if len(p.tools()) != 1 or p.outside(): fault('odd', f'{kind}: {len(p.tools())} apps, and asked of somebody: {p.outside()[:3]}')
        # Any other address of ours that is broken opens the library, as one that says nothing does.
        if not iphone:
            for x in ('%', 't/%E0%A4%A', '%zz/waterap1'):
                p.page.goto('about:blank')
                p.page.goto(p.home + p.query + '#/' + x)
                try: p.page.wait_for_selector('#app .scr', timeout=6000)
                except Exception: fault('odd', f'the address #/{x} leaves the page blank')
        if iphone:
            # An address of somebody else's, or of ours that is not a mini app's: nothing happens at all.
            p.go('mine')
            for u in ['https://example.com/#/m/quit', 'https://juldeli.github.io.example.com/Everything-App/#/m/quit', 'http://juldeli.github.io/Everything-App/#/m/quit', 'https://juldeli.github.io/#/m/quit', SITE, SITE + '#/you', SITE + '#/t/waterap1', SITE + 'privacy.html#/m/quit', 'capacitor://localhost/#/m/quit', 'javascript:1', 'not an address', '']:
                p.tapped(u)
                if p.hash() != 'mine': fault('odd', f'{u!r} moved the app to {p.hash()!r}')
            if len(p.tools()) != 1: fault('odd', "somebody else's address added an app")
        p.done('odd')
    say(f'odd: {len(ODD)} links that name nothing (made up, 100,000 letters long, broken, with code in them) show our plain page on the web and in the iPhone app, and none runs, adds or asks anything')


def part_home(browser):
    """The way back is home, or where they were: never the link again."""
    for iphone in (False, True):
        p = Phone(browser, iphone=iphone, apps=[('aiapp001', 'Plant Diary', written())])
        p.page.wait_for_selector('.h-ban')
        p.go('you')
        p.follow('water')
        p.opened('home', 'water')
        p.page.go_back()
        p.wait(500)
        if p.hash() != 'you': fault('home', f'Back from an app a link opened leads to {p.hash()!r}, not to where they were')
        p.follow('water')
        p.opened('home', 'water')
        p.page.locator('.hb-home').click()
        p.page.wait_for_selector('.h-ban', timeout=5000)
        if p.hash(): fault('home', f'Home leads to {p.hash()!r}')
        p.go('mine')
        p.follow('nothere')
        p.private('home')
        p.press('Back')
        p.wait(300)
        if p.hash() != 'mine': fault('home', f'Back from the plain page leads to {p.hash()!r}')
        p.done('home')
    # Opened by the link itself, with nothing before it: Back is home.
    p = Phone(browser, 'm/nothere')
    p.private('home, afresh')
    p.page.evaluate("() => Object.defineProperty(history, 'length', { value: 1 })")
    p.press('Back')
    p.wait(300)
    if p.hash(): fault('home', f'with nothing before it, Back leads to {p.hash()!r}')
    p.done('home')
    p = Phone(browser, 'm/nothere')
    p.private('home, a page loaded again')
    p.page.reload()
    p.private('home, a page loaded again')
    p.done('home')
    say('home: Home is the library, Back is where they were, and a link is never opened a second time by going back or by loading the page again')


def part_age(browser):
    """Who may not have an app on the shelf may not have it from a link, and in the iPhone app a link waits for the age question."""
    no = lambda name: [m for m in re.findall(r"'([a-z]+)'", re.search(rf'const {name}: readonly ModelId\[\] = \[([^\]]*)\]', (ROOT / 'src/screens/Ready.tsx').read_text()).group(1))]
    for age, not_for in (('u13', no('NOT_UNDER_13')), ('teen', no('NOT_UNDER_18'))):
        p = Phone(browser, iphone=True, settings={'age': age})
        for m in not_for:
            p.go('')
            p.follow(m)
            p.page.wait_for_selector('.rd-row', timeout=6000)
            told = p.toast()
            if p.hash() != 'ready' or told != 'That one is not in Ready now on this phone': fault('age', f'{age}: a link to {m} leads to {p.hash()!r} and says {told!r}')
        if p.tools(): fault('age', f'{age}: a link added {[t["name"] for t in p.tools()]}')
        for m in ('water', 'sample-1'):
            p.follow(m)
            p.opened(f'age, {age}, {m}')
        if p.sent and age == 'u13': fault('age', f'under 13, and something was asked: {p.sent[0][0]}')
        p.done('age')
    p = Phone(browser, 'm/water', things={'apps-off': {'models': ['water'], 'pages': []}})
    p.page.wait_for_selector('.rd-row', timeout=6000)
    if p.tools() or p.toast() != 'That one is not in Ready now on this phone': fault('age', 'an app that is switched off for everyone came by its link')
    p.done('age')
    # The first start of all, by a link: the question comes first, and then what they tapped.
    for name, key, title in (('water', 'water', ''), ('sample-2', '', 'Snail Races'), ('nothere', '', '')):
        p = Phone(browser, iphone=True, settings={'age': '', 'seen': False}, waits=SITE + '#/m/' + name)
        p.page.wait_for_selector('.age', timeout=8000)
        p.wait(700)
        if not p.page.locator('.age').count() or p.tools() or p.sent: fault('age', f'before the answer: {p.words()[:60]!r}, {len(p.tools())} apps, asked: {p.sent[:2]}')
        p.press('18 or over')
        p.press('Yes, that is right')
        if name == 'nothere': p.private('age, after the answer')
        else: p.opened('age, after the answer', key, title)
        p.done('age')
    say('age: what the shelf leaves off for under 13 and for 13 to 17, or what is switched off, no link brings; the age question comes before a link, which then opens')


def part_phone(browser):
    """The iPhone's half: a link that opened Everything, one while it is open, and a page that has to start again."""
    p = Phone(browser, iphone=True, apps=[('aiapp001', 'Plant Diary', written())], waits=SITE + '#/m/water')
    id = p.opened('phone, opened by a link', 'water')
    p.page.locator('.hb-home').click()
    p.page.wait_for_selector('.h-ban')
    # Its page stopped and the shell started it again (WKWebView's process gone), as it does by itself.
    p.page.reload()
    p.page.wait_for_selector('.h-ban', timeout=9000)
    p.wait(900)
    if p.hash() or len(p.tools()) != 2: fault('phone', f'after a new start the last link was opened again ({p.hash()!r}, {len(p.tools())} apps)')
    if p.page.evaluate('() => window.__asked || 0'): fault('phone', 'the shell was asked for its last link, which it gives again at every start')
    # In the middle of an app, a link opens the other one; the same link twice at once makes one app.
    p.follow('aiapp001')
    p.go('t/aiapp001')
    p.opened('phone', name='Plant Diary')
    p.page.evaluate("(u) => { for (let i = 0; i < 3; i++) __fire('App.appUrlOpen', { url: u }); }", SITE + '#/m/savings')
    p.opened('phone, three taps at once', 'savings')
    p.wait(400)
    if len(p.tools()) != 3: fault('phone', f'three taps on one link made {len(p.tools()) - 2} apps: {[(t["id"], t["name"]) for t in p.tools()]}, the first was {id}, on the screen {p.hash()!r}')
    if p.outside(): fault('phone', f'asked of somebody: {p.outside()[:3]}')
    if id and p.read('tools')[1]['id'] != id: fault('phone', 'the first link opened another app')
    p.done('phone')
    say('phone: a link opens its app when Everything was shut, open or in the middle of another app, three taps make one, and a page that starts again does not open it again')


def part_plans(browser):
    """With plans on (?pay=1, the web link's pretend shop) a link gives no more than the shelf does: one of ours opens, and takes no place, until
    the first paywall has been answered without a plan."""
    p = Phone(browser, 'm/water', query='?i=t-secret&apple=1&pay=1', apps=[('aiapp001', 'Plant Diary', written())], things={'pay-demo-first': True})
    p.wait(900)
    if not p.hash().startswith('pay') or len(p.tools()) != 1: fault('plans', f'one app more than the plan allows came by a link ({p.hash()!r}, {len(p.tools())} apps)')
    p.done('plans')
    say('plans: after the first paywall and with no plan, a link to one of ours leads to the plans, as a tap on the shelf does')


# --------------------------------------------------------------------------------------------------------- what leaves the phone
def part_quiet(browser):
    """Nothing is asked of a server by a link, and what it names is in nothing that is counted or recorded."""
    # Not counted: what goes out is what any start sends, letter for letter.
    apps, things = [('aiapp001', 'Plant Diary', written())], {'app-link:aiapp001': 'k3f9wq7mzx2cbn8h5tpr'}
    plain = Phone(browser, '', apps=apps, things=things)
    plain.wait(900)
    want = [u for u, _ in plain.sent]
    plain.done('quiet')
    for name in ('periods', 'sample-3', 'k3f9wq7mzx2cbn8h5tpr', 'nothere99'):
        p = Phone(browser, 'm/' + name, apps=apps, things=things)
        p.wait(1200)
        if [u for u, _ in p.sent] != want: fault('quiet', f'{name}: asked {[u for u, _ in p.sent]}, and a plain start asks {want}')
        if any(name in u or name in b or '#/m' in u + b for u, b in p.sent): fault('quiet', f'{name} is in something that was sent')
        p.done('quiet')
    if ENGINE != 'chromium': return say('quiet: a link asks nothing of anybody')
    # Counted and recorded, by somebody who helps test: every letter opened, as tests/privacy.py does it.
    import privacy
    privacy.FOLDERS['web'] = ON / 'dist'
    privacy.serve()
    names = ['periods', 'pregnancy', 'sample-3', 'k3f9wq7mzx2cbn8h5tpr', 'nothere99']
    ctx = browser.new_context(**privacy.PHONE)
    wire = privacy.Wire(ctx, 'web')
    page = ctx.new_page()
    page.goto(privacy.HOME + 'web/privacy.html')
    page.evaluate(PUT, {'settings': {'invite': 't-secret', 'seen': True, 'help': 'yes', 'rec': True, 'track': True, 'age': 'adult', 'share': 'yes', 'sound': False}, **YES, 'tools': [tool('aiapp001', 'Plant Diary', 1)], 'app:aiapp001': written(), 'app-link:aiapp001': names[3]})
    for i, name in enumerate(names):
        if i != 1: page.goto('about:blank')  # opened afresh; the second one is tapped while the page is open
        page.goto(privacy.HOME + 'web/index.html?i=t-secret&apple=1#/m/' + name)
        page.wait_for_selector('.sh-mid h1' if name == 'nothere99' else '.ap-frame.is-loaded', timeout=12000)
        page.wait_for_timeout(2500)
    page.evaluate("() => { location.hash = '#/you'; }")
    page.wait_for_timeout(3500)
    privacy.close(page)
    letters = wire.letters()
    ctx.close()
    for x in privacy.problems: fault('quiet', x)
    counted = [w for w, _ in letters if w.startswith('the event')]
    recorded = [w for w, _ in letters if w == 'a screen recording']
    if len(counted) < 8 or not recorded: fault('quiet', f'too little was sent for this to prove anything ({len(counted)} events, {len(recorded)} pieces of a recording)')
    for where, text in letters:
        for name in names:
            i = text.lower().find(name)
            if i >= 0: fault('quiet', f'{name} went to {where}: …{text[max(0, i - 50):i + 40]}…'.replace('\n', ' '))
        if re.search(r'#/m[/?]', text) and not re.search(r'#/m\?k=[a-z0-9]+(?!/)', text): fault('quiet', f'the address of a link went to {where}')
    asked = {re.sub(r'\?.*', '', c['url']) for c in wire.calls if 'posthog' not in c['url']}
    if any(not u.endswith('/functions/v1/ai') and '/functions/v1/keep' not in u for u in asked): fault('quiet', f'asked of somebody: {asked}')
    say(f'quiet: a link sends nothing but what every start sends; with everything counted and recorded, none of {len(names)} names is in any of {len(letters)} letters ({len(counted)} events, {len(recorded)} pieces of a recording)')


# ------------------------------------------------------------------------------------------------------------ how it looks
def screens(browser, size, dark):
    """Every screen of it, one after another, in the iPhone app."""
    p = Phone(browser, 'mine', iphone=True, size=size, dark=dark, apps=[('waterap1', 'Water', page_of('water')), ('xmasapp1', 'Christmas Planner', (ROOT / 'tests/kit/builds/17dec-kit-xmas.html').read_text())])
    p.page.wait_for_selector('.mi-row')
    p.wait(900)
    yield p, 'my-mini-apps'
    p.press('Copy the link to Christmas Planner')
    p.page.wait_for_selector('.k-toast')
    yield p, 'link-copied'
    p.page.wait_for_selector('.k-toast', state='detached', timeout=9000)
    p.press('Copy the link to Water')
    p.page.wait_for_selector('.k-toast')
    if p.page.evaluate("() => document.querySelector('.k-toast').getBoundingClientRect().height") > 48: fault('laws', f'{size[0]} wide: the line after copying takes two lines')
    yield p, 'link-copied-ours'
    p.page.wait_for_selector('.k-toast', state='detached', timeout=9000)
    p.press('Three examples made by the AI')
    p.wait(300)
    yield p, 'three-examples'
    for s in SAMPLES:
        p.follow(s['id'])
        p.opened('laws', name=s['name'])
        p.wait(900)
        yield p, 'example-' + s['name'].lower().replace(' ', '-')
    p.go('mine')
    p.follow('nothere')
    p.private('laws')
    p.wait(400)
    yield p, 'private'
    p.done('laws')
    p = Phone(browser, 'mine', iphone=True, size=size, dark=dark)
    p.wait(700)
    yield p, 'no-apps-yet'
    p.done('laws')


# A button of ours the very colour of the page behind it is only words (found by looking, 22 December 2026: no law says it).
SHAPE = """() => { const solid = (e) => { for (; e; e = e.parentElement) { const c = getComputedStyle(e).backgroundColor; if (c !== 'transparent' && !/^rgba\\(.*, 0\\)$/.test(c)) return c; } return ''; };
  return [...document.querySelectorAll('.app .k-slab:not(.is-flat)')].filter((b) => b.getClientRects().length && solid(b) === solid(b.parentElement)).map((b) => 'the button "' + b.textContent.trim() + '" has no shape: it is the colour of the page behind it'); }"""


def part_laws(browser):
    """The laws of layout on every screen of it: two phones, light and dark. (The examples themselves are in "pages".)"""
    import sheets
    js, n = sheets.laws_js(), 0
    for size in (SE, PRO):
        for dark in (False, True):
            for p, state in screens(browser, size, dark):
                p.page.evaluate(js)
                p.wait(100)
                for f in p.page.evaluate('() => window.__check()') + p.page.evaluate(sheets.OWN) + p.page.evaluate(SHAPE):
                    if f.startswith('corner | Home |'): continue  # the bar's Home button, as in tests/sheets.py
                    if state.startswith('link-copied') and f.startswith('fussy:covered'): continue  # the passing line lies over the top bar for two seconds, as everywhere
                    fault(f'laws, {size[0]} wide{", dark" if dark else ""}, {state}', f[:230])
                n += 1
    say(f'laws: {n} screens measured (375 by 667 and 402 by 874, light and dark)')


# ------------------------------------------------------------------------------------------------------------ the three pages
RULES = """import { readFileSync } from 'node:fs'; import { createServer } from 'vite';
const server = await createServer({ configFile: false, logLevel: 'error', appType: 'custom', server: { middlewareMode: true, hmr: false, ws: false }, optimizeDeps: { noDiscovery: true, include: [] } });
try { const P = await server.ssrLoadModule('/supabase/functions/make/page.ts'), C = await server.ssrLoadModule('/supabase/functions/make/check.ts'), S = await server.ssrLoadModule('/supabase/functions/make/signs.ts'), D = await server.ssrLoadModule('/supabase/functions/make/door.ts');
  const out = {}; for (const f of process.argv.slice(1)) { const html = readFileSync(f, 'utf8'), w = C.wordsOf(html); out[f] = { rules: P.scanPage(html), signs: S.signsIn(w.text, 12), names: D.knownIn(w.text), care: C.careWords(w.text), words: w.text }; } console.log('@@' + JSON.stringify(out)); } finally { await server.close(); }"""
HEALTH = re.compile(r'\b(calori|weight|fasting|period|pregnan|baby|sleep|skin|meditat|quit|medic|dose|symptom|pain|diet|bmi|heart rate|blood|pill|therap|anxi|depress)', re.I)


def part_pages(browser):
    """The three examples meet every check an app the AI writes has to meet before it opens: the server's rules for a page and its words, the look
    check and the tap check, at two sizes, light and dark. None is about health, and nobody else's name is in one."""
    files = [str(ROOT / 'kit/samples' / (s['id'] + '.html')) for s in SAMPLES]
    r = subprocess.run(['node', '--input-type=module', '-e', RULES, *files], cwd=ROOT, capture_output=True, text=True)
    if '@@' not in r.stdout: return fault('pages', 'the rules could not be read: ' + r.stderr[-300:])
    for f, x in json.loads(r.stdout.split('@@')[1]).items():
        n = pathlib.Path(f).stem
        for y in x['rules']: fault('pages', f'{n} breaks a page rule: {y}')
        for k in ('signs', 'names'):
            if x[k]: fault('pages', f'{n}: {k} {x[k]}')
        if x['care'] or HEALTH.search(x['words']): fault('pages', f'{n} is about health: {HEALTH.findall(x["words"])}')
        if re.search(r'[—–]|\w!', x['words']): fault('pages', f'{n}: a long dash or an exclamation mark')
        if len(SAMPLE_PAGE[n]) > 40_000: fault('pages', f'{n} is {len(SAMPLE_PAGE[n])} letters long')
    out = {}
    for walk in (False, True):
        d = tempfile.mkdtemp(prefix='links-pages-')
        atexit.register(shutil.rmtree, d, True)
        subprocess.run(['node', 'scripts/lint-docs.mjs', *(['--walk'] if walk else []), d, *files], cwd=ROOT, check=True)
        out[walk] = d
    n = 0
    for size in ((390, 720), (375, 611)):
        for scheme in ('light', 'dark'):
            ctx = browser.new_context(viewport={'width': size[0], 'height': size[1]}, color_scheme=scheme)
            ctx.add_init_script("addEventListener('message', (e) => { if (e.data && (e.data.__lint || e.data.__walk)) window.__told = e.data.faults; });")
            for walk, d in out.items():
                for s in SAMPLES:
                    pg = ctx.new_page()
                    pg.goto('file://' + os.path.join(d, s['id'] + '.html'))
                    try:
                        pg.wait_for_function('() => window.__told !== undefined', timeout=30000)
                        for x in pg.evaluate('() => window.__told'): fault('pages', f'{s["id"]}, {size[0]} wide, {scheme}, {"taps" if walk else "look"}: {x["id"]} | {str(x.get("say") or x.get("msg"))[:200]}')
                    except Exception as e: fault('pages', f'{s["id"]}: the check gave no answer ({str(e).splitlines()[0][:80]})')
                    pg.close()
                    n += 1
            ctx.close()
    # What each is for, done once by hand, and kept for the next time it is opened.
    p = Phone(browser, 'm/sample-1')
    p.opened('pages, the timer', name='Study Pond')
    f = p.page.query_selector('.ap-frame').content_frame()
    f.click('#go')
    p.wait(1300)
    left = f.inner_text('#time')
    if not re.fullmatch(r'24:5\d', left) or f.inner_text('#go') != 'Give up': fault('pages', f'the timer does not run: {left}, {f.inner_text("#go")!r}')
    p.page.locator('.hb-home').click()
    p.follow('sample-1')
    p.opened('pages, the timer again', name='Study Pond')
    f = p.page.query_selector('.ap-frame').content_frame()
    p.wait(700)
    if f.inner_text('#go') != 'Give up': fault('pages', 'a session that is running is lost when the app is left')
    p.follow('sample-2')
    p.opened('pages, the race book', name='Snail Races')
    f = p.page.query_selector('.ap-frame').content_frame()
    f.click('#addfirst')
    p.wait(500)
    f.fill('#sname', 'Dash')
    f.click('#ssave')
    p.wait(600)
    f.click('[data-pick]')
    f.click('#dial')
    p.wait(1200)
    f.click('#dial')
    p.wait(700)
    if '1.' not in f.inner_text('#sheet') or 'Dash' not in f.inner_text('#sheet'): fault('pages', f'a race does not finish: {f.inner_text("#sheet")[:90]!r}')
    p.follow('sample-3')
    p.opened('pages, the ride diary', name='Ride Diary')
    f = p.page.query_selector('.ap-frame').content_frame()
    f.click('#fab')
    p.wait(500)
    f.fill('#iname', 'The wooden one')
    f.fill('#ipark', 'By the sea')
    f.click('#lsave')
    p.wait(900)
    if f.inner_text('#tot') != '1' or 'By the sea' not in f.inner_text('#parks') or 'The wooden one' not in f.inner_text('#diary'): fault('pages', 'a ride is not logged')
    p.open('m/sample-3')
    p.opened('pages, the ride diary again', name='Ride Diary')
    p.wait(700)
    if p.page.query_selector('.ap-frame').content_frame().inner_text('#tot') != '1': fault('pages', 'a ride is not kept')
    if p.outside(): fault('pages', f'an example asked somebody: {p.outside()[:3]}')
    p.done('pages')
    say(f'pages: the three examples pass the page rules, the look check and the tap check ({n} runs), say nothing about health and nobody else\'s name, and each does its job and keeps it')


def part_both(browser):
    """The iPhone app's own check passes both ways, and the check of every word says nothing about what is new here. (On 22 December 2026 it
    still named 49 lines in the ready-made apps, with links off and on alike.)"""
    for at, how in ((ROOT, 'on' if IS_ON else 'off'), (COPY, 'on')):
        if not at: continue
        for script, *of in (('ios-check.mjs',), ('words-check.mjs', '--only=src/lib/links.ts,src/screens/Private.tsx,src/screens/Mine.tsx,kit/samples')):
            r = subprocess.run(['node', 'scripts/' + script, *of], cwd=at, capture_output=True, text=True)
            said_ = (r.stdout + r.stderr).strip()
            if r.returncode: fault('both', f'{script} with links {how}: {said_[-900:]}')
            if script == 'ios-check.mjs' and ('Links to mini apps are on' in said_) != (how == 'on'): fault('both', f'{script} with links {how} says: {said_[-200:]}')
    say(f'both: the iPhone check and the word check pass with links {"on" if IS_ON else "off, and with them on" if COPY else "off"}')


PARTS = {'off': part_off, 'files': part_files, 'lists': part_lists, 'ours': part_ours, 'made': part_made, 'samples': part_samples, 'odd': part_odd, 'quiet': part_quiet, 'home': part_home, 'age': part_age, 'phone': part_phone, 'plans': part_plans, 'laws': part_laws, 'pages': part_pages, 'both': part_both}


def the_list():
    cards = (ROOT / 'src/lib/models.ts').read_text()
    cards = cards[cards.index('export const MODEL_CARD'):]
    rows = [(re.search(r'^  ' + m + r": \{ name: '([^']+)'", cards, re.M).group(1), m) for m in MODELS] + [(s['name'] + ' (made by the AI)', s['id']) for s in SAMPLES]
    for name, id in rows: print(f'{name}: {SITE}#/m/{id}')


def main():
    global BEFORE, ON, OFF, COPY
    if '--list' in sys.argv: return the_list()
    from playwright.sync_api import sync_playwright
    want = [n for n in PARTS if any(n.startswith(o) for o in ONLY.split(','))]
    COPY = None
    OFF = pathlib.Path(tempfile.mkdtemp(prefix='links-as-it-is-'))
    atexit.register(shutil.rmtree, OFF, True)
    have = [os.environ.get('WEB'), os.environ.get('IOS')]
    if all(have):
        for out, at in zip(('dist', 'dist-ios'), have): (OFF / out).symlink_to(pathlib.Path(at).resolve())
    elif IS_ON or 'off' in want and not SHOTS: build(ROOT, OFF)
    if IS_ON: ON = OFF
    elif os.environ.get('ON'):
        ON = pathlib.Path(os.environ['ON'])
        COPY = ON if (ON / 'src/config.ts').exists() else None
    else:
        ON = COPY = turned_on()
        build(COPY, COPY)
    with sync_playwright() as pw:
        # Nothing has an address here, so nothing that a test forgot to stop can leave.
        b = getattr(pw, ENGINE).launch(**({'args': ['--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1, EXCLUDE localhost']} if ENGINE == 'chromium' else {}))
        if SHOTS:
            pathlib.Path(SHOTS).mkdir(parents=True, exist_ok=True)
            for size in (SE, PRO):
                for dark in (False, True):
                    for n, (p, state) in enumerate(screens(b, size, dark), 1):
                        p.page.screenshot(path=str(pathlib.Path(SHOTS) / f'{n}-{state}-{size[0]}x{size[1]}-{"dark" if dark else "light"}.png'))
            print(f'{len(list(pathlib.Path(SHOTS).glob("*.png")))} pictures in {SHOTS}')
        else:
            for name in want:
                t, BEFORE = time.time(), len(bad)
                try: PARTS[name](b)
                except Exception as e: fault(name, 'the test itself stopped: ' + str(e).split('\n')[0][:220])
                if os.environ.get('TIMES'): print(f'    ({name}: {time.time() - t:.0f} s)', flush=True)
        b.close()
    print(f'LINKS {len(want)} part(s): {len(bad)} fault(s)')
    print('EXIT', 1 if bad else 0)
    sys.stdout.flush()
    sys.exit(1 if bad else 0)


if __name__ == '__main__':
    main()
