#!/usr/bin/env python3
"""The stress test (Julian, 23 December 2026: "Stress test this app hella, with a bunch of bots who just press a bunch of buttons, then
screen record everything", so that "users never encounter any of this shit"). Bots with a seed each tap, double tap, hold, swipe, scroll,
type, go back in the middle of a move, turn the phone, put the app away and lose the signal, in the real built app, web and iPhone, in the
iPhone's own engine and in Chrome, with the moves between screens ON and our server stood in for (slow, cut off, saying no). What goes wrong
is measured, never guessed; each fault has its seed, its step, a picture, a film and the shortest list of steps that brings it back.

  python3 tests/bots.py --round             one whole round, two bots at a time, then the shortest steps and the table (about 25 minutes)
  python3 tests/bots.py --part=2/6          one sixth of a round (under five minutes); --table afterwards puts the parts together
  python3 tests/bots.py --bots=168,175      only these
  python3 tests/bots.py --shorten[=20]      the shortest steps for the round's faults, 20 of them at most
  python3 tests/bots.py --table             writes tests/bots/rounds.md from what the parts left in OUT
  python3 tests/bots.py --seed=114          one bot again, with every step said. --steps=3,7,9 does only those of the steps it took last time,
                                            in 10 seconds or so; --film keeps the film whatever happens
  python3 tests/bots.py --prove             plants faults in a copy of the build and shows that each is caught, and none on screens that are right
  python3 tests/bots.py --list              the bots: seed, screen, build, engine

  DIST= the web build, IOS= the iPhone app's (VITE_NATIVE=1), OUT= where films and pictures go (/tmp/bots/out), ROUND= its name, PORT= the
  first of the ports it may use (9451). The seeds never change, so that rounds can be compared: a new bot goes at the END of JOBS.

What it cannot say: whether an iPhone draws 60 frames a second. This machine draws without a graphics chip; Chrome keeps 60 on a still
screen here and the iPhone's engine about 25, so late frames are counted apart, against what the same bot had on a still screen."""
import functools, http.server, io, json, os, pathlib, random, re, shutil, socketserver, subprocess, sys, threading, time

ROOT = pathlib.Path(__file__).resolve().parent.parent
HERE = ROOT / 'tests' / 'bots'
DIST = pathlib.Path(os.environ.get('DIST', ROOT / 'dist'))
IOS = pathlib.Path(os.environ.get('IOS', ROOT / 'dist-ios'))
OUT = pathlib.Path(os.environ.get('OUT', '/tmp/bots/out'))
ROUND = os.environ.get('ROUND', '1')
PORT = int(os.environ.get('PORT', '9451'))
OPT = dict(a[2:].split('=', 1) if '=' in a else (a[2:], '1') for a in sys.argv[1:] if a.startswith('--'))
sys.argv = sys.argv[:1]  # the files borrowed from read the command line too
sys.path.insert(0, str(ROOT / 'tests'))
SE, PRO = (375, 667), (402, 874)
KINDS = {'gone': 'entries lost', 'stuck': 'stuck screen', 'frozen': 'app stopped answering', 'blank': 'blank screen', 'flash': 'blank for a moment', 'half': 'half drawn', 'sheet': 'sheet will not close', 'handle': 'sheet not closed by its handle',
         'dead': 'tap does nothing', 'lost tap': 'first tap ignored', 'late': 'tap answered late', 'scroll': 'scroll sticks', 'jump': 'jumps by itself', 'rolls': 'scrolls by itself', 'twice': 'opened twice', 'words': 'words covered or cut', 'error': 'page error', 'slow': 'slow frames'}

# ------------------------------------------------------------------------------------------------------------------------ the bots
MODELS = [p.stem for p in sorted((ROOT / 'kit/models').glob('*.html')) if not re.search('-(v1|draw)$', p.stem)]


def jobs():
    """Every bot, in a fixed order. (place, build, engine, size, dark, query, hash, how the server behaves, begin)"""
    out, W, C = [], 'webkit', 'chromium'
    def add(place, at='', engine=W, size=PRO, dark=False, q='', hash='', how='mix', begin='', steps=0): out.append(dict(seed=101 + len(out), place=place, at=at, engine=engine, size=size, dark=dark, q=q, hash=hash, how=how, begin=begin, steps=steps))
    for i, m in enumerate(MODELS): add('app ' + m, 'ios/' if i % 2 else '', C if i % 3 == 2 else W, SE if i % 5 == 4 else PRO, i % 7 == 3, hash='t/' + m)
    for e in (W, C):
        add('library', engine=e); add('library', 'ios/', e, SE); add('library full', 'ios/', e); add('library full', engine=e, dark=True)
        add('first visit', engine=e); add('first visit', 'ios/', e)
        add('start', engine=e, hash='start'); add('start', 'ios/', e, SE, hash='start')
        add('you', engine=e, hash='you'); add('you', 'ios/', e, hash='you')
        add('make', engine=e, how='ok', begin='wish'); add('make', 'ios/', e, how='slow', begin='wish')
        add('the wait', 'ios/', e, how='slow', begin='wait'); add('the wait', engine=e, how='cut', begin='wait')
        add('reveal', engine=e, how='ok', begin='wait', q='&feel=1'); add('made app', 'ios/', e, how='ok', hash='t/aiapp001')
        add('change', engine=e, how='ok', hash='t/aiapp001', begin='change')
        add('landing', engine=e, q='&land=3'); add('landing', engine=e, q=f'&land={1 if e == W else 2}')
        add('pay', engine=e, q='&pay=1&v=' + ('a' if e == W else 'b'), begin='pay')
        add('ready-made list', 'ios/', e, hash='ready'); add('held card', 'ios/', e, begin='held')
    add('make', how='refuse', begin='wish'); add('safe page', 'ios/', hash='safe'); add('pay', q='&pay=1&v=c', begin='pay'); add('described app', q='&design=b', how='ok', begin='wait')
    return out


JOBS = jobs()
WISHES = ['a planner for Christmas', 'something to keep track of my plants', 'count my press-ups each day', 'a list of films to watch with Sam', 'test']
FRUIT = ['Plum', 'Quince', 'Damson', 'Medlar', 'Greengage']
spelt = lambda n: ''.join('ba de fi go hu ka le mi no pu'.split()[int(d)] for d in str(n))
UNDO = re.compile(r'delete|remove|clear|reset|undo|cancel|discard|edit|bin\b|trash|start (again|over|afresh)|erase|forget|replace|change|untick|\bnew\b|minus|less|take off|\u2212|×|✕|save|done|next|back', re.I)


# ---------------------------------------------------------------------------------------------------------------------- the server
class Files(http.server.SimpleHTTPRequestHandler):
    """The web build at /, the iPhone app's at /ios/, a build with planted faults at /planted/."""
    def log_message(self, *a): pass
    def end_headers(self): self.send_header('access-control-allow-origin', '*'); super().end_headers()
    def translate_path(self, path):
        p = path.split('?')[0].split('#')[0]
        for at, d in (('/ios/', IOS), ('/planted/', OUT / 'planted')):
            if p.startswith(at): return str(d / (p[len(at):] or 'index.html'))
        return super().translate_path(path)


class Server(socketserver.ThreadingTCPServer):
    allow_reuse_address = daemon_threads = True
    def handle_error(self, *a): pass  # a page that is closed while a file is on its way to it


def serve(port):
    s = Server(('127.0.0.1', port), functools.partial(Files, directory=str(DIST)))
    threading.Thread(target=s.serve_forever, daemon=True).start()
    return s


def laws_js():
    js = lambda path, name: re.search(r'export const ' + name + r' = String\.raw`(.*?)`;\s*$', (ROOT / path).read_text(), re.S | re.M).group(1)
    # Two bold words in one sentence that breaks over lines have boxes that cross, and nothing is wrong with them: "overlap" is not for those.
    return '() => { ' + js('src/lib/laws.ts', 'LAWS_JS') + """
const flows = (n) => [...document.querySelectorAll('b,strong,a,em,i,span')].some((e) => e.getClientRects().length > 1 && getComputedStyle(e).display === 'inline' && (window.__eyes ? __eyes.name(e) : e.textContent).slice(0, 24).trim() === n.trim());
return lawsCheck(window.__eyes ? __eyes.layer() : null).filter((f) => ['overlap', 'covered_words', 'cut_off', 'offscreen'].includes(f.law) && !(f.law === 'overlap' && (f.say.match(/"([^"]*)"/g) || []).some((q) => flows(q.slice(1, -1))))).map((f) => [f.law, f.at, f.say]); }"""


# ------------------------------------------------------------------------------------------------------------------------ one bot
class Bot:
    def __init__(self, browser, job, port, film=True, loud=False, plant=''):
        import sheets as S, native as N, feel as F
        self.S, self.job, self.loud, self.seed = S, job, loud, job['seed']
        self.rng, self.ios, self.engine, self.size = random.Random(job['seed']), job['at'] == 'ios/', job['engine'], tuple(job['size'])
        self.base = f'http://127.0.0.1:{port}/'
        self.faults, self.errors, self.frames, self.steps, self.looked, self.marks, self.lost, self.skip = [], [], {}, [], set(), {}, set(), []
        self.tapped, self.tried, self.same, self.last, self.n, self.offline, self.turned, self.had, self.view = [], {}, (0, 0), '', 0, False, False, None, None
        self.dir = OUT / f'r{ROUND}'; self.dir.mkdir(parents=True, exist_ok=True)
        self.raw = OUT / 'raw' / f'{os.getpid()}-{time.time_ns()}'
        look = {'viewport': {'width': self.size[0], 'height': self.size[1]}, 'has_touch': True, 'is_mobile': True, 'device_scale_factor': 1, 'color_scheme': 'dark' if job['dark'] else 'light', 'reduced_motion': 'no-preference', 'locale': 'en-GB'}
        if film: look.update(record_video_dir=str(self.raw), record_video_size={'width': self.size[0], 'height': self.size[1]})
        self.ctx = browser.new_context(**look)
        said = {'ask': F.ask_lines('xmas'), 'design': F.design_of('xmas'), 'code': F.code_of('xmas'), 'build': F.REAL['xmas'], 'change': F.REAL['xmas'], 'repair': F.REAL['xmas'], 'plan': (ROOT / 'kit/plan/plans/christmas.json').read_text(), 'replan': (ROOT / 'kit/plan/plans/christmas.json').read_text(), 'edit': '<!--rewrite-->'}
        self.ctx.add_init_script("Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false });")  # the moves between screens stay on
        if self.ios: self.ctx.add_init_script(N.PHONE)
        self.ctx.add_init_script((HERE / 'server.js').read_text().replace('__SAID__', json.dumps(said)).replace('__HOW__', json.dumps(job['how'])).replace('__SEED__', str(job['seed'])))
        self.ctx.add_init_script((HERE / 'eyes.js').read_text())
        self.ctx.route(re.compile(r'^(?!' + re.escape(self.base) + ')https?:'), lambda r: r.abort())
        self.ctx.route(self.base + 'seed', lambda r: r.fulfill(status=200, content_type='text/html', body='<!doctype html><title>seed</title>'))
        self.t0 = time.time()
        self.page = self.ctx.new_page()
        self.ctx.on('page', self.popup)
        self.page.set_default_timeout(6000)
        self.page.on('pageerror', lambda e: self.errors.append(str(e)[:220]))
        self.page.on('console', lambda m: m.type == 'error' and self.console(m.text))
        self.page.on('dialog', lambda d: d.dismiss())
        self.cdp = self.ctx.new_cdp_session(self.page) if self.engine == 'chromium' else None
        # What is on the phone
        T, P = S.tool, S.page_of
        ai = [T('aiapp001', 'Christmas Planner', 1)]; pages = {'aiapp001': F.REAL['xmas']}
        place = job['place']
        if place.startswith('app '): m = place[4:]; tools = [T(m, m.title(), 2)] + ai; pages[m] = P(m)
        elif place in ('first visit', 'landing'): tools, pages = [], {}
        else:
            some = MODELS[self.seed % 5::5][:4] if place != 'library full' else MODELS[self.seed % 2::2][:14]
            tools = [T(m, m.title(), i + 2) for i, m in enumerate(some)] + ai; pages.update({m: P(m) for m in some})
        self.tools = [t['id'] for t in tools]
        first = place in ('first visit', 'landing')
        code = 'app-ios' if self.ios else 't-secret'
        settings = {'invite': code, 'seen': not first, 'help': 'no', 'share': 'no', 'track': False, 'sound': False, **({'age': 'adult'} if self.ios and not first else {})}
        things = {'tools': tools, 'settings': settings, **({} if first else {'ai-ok-2': True, 'ai-ok-3': True, 'terms-ok': S.TERMS}), 'ai-last': {'code': code, 'ok': True}, **{'app:' + k: v for k, v in pages.items()}}
        self.page.goto(self.base + 'seed')
        self.page.evaluate(S.PUT, things)
        if self.ios: self.page.evaluate("(j) => localStorage.setItem('__files', JSON.stringify(Object.fromEntries(Object.entries(j).map(([k, v]) => [encodeURIComponent(k) + '.json', JSON.stringify(v)]))))", things)
        self.url = self.base + ('planted/' if plant else job['at']) + 'index.html' + ('' if self.ios else '?i=t-secret' + job['q'] + ('&plant=' + plant if plant and plant != '-' else ''))
        self.enter(self.url + ('#/' + job['hash'] if job['hash'] else ''))
        self.page.wait_for_selector('#app .scr, #app [class]', timeout=15000)
        self.wait(700)
        self.begin(job['begin'])
        self.errors_after()
        self.ready = time.time() - self.t0
        a = self.now(); self.wait(900); s = self.top('([a, z]) => __eyes.frames(a, z)', [a, self.now()]) or {}
        self.still = {'late': round(s.get('s60', 0) / max(1, s.get('n', 1)), 2), 'fps': round(s.get('n', 0) / max(.1, s.get('ms', 1) / 1000))}

    # ---- small things
    def wait(self, ms): self.page.wait_for_timeout(ms)
    def now(self): return self.top('() => __eyes.now()') or 0
    def popup(self, p):
        if p != getattr(self, 'page', p):
            try: p.close()
            except Exception: pass
    def console(self, t):
        if not re.search(r'Failed to load resource|ERR_|net::|due to access control|Content Security Policy|posthog|Could not connect|not allowed by|internet connection appears|Refused to|WebGL|AudioContext|Permissions policy|sandbox', t, re.I): self.errors.append('console: ' + t[:220])

    def top(self, js, arg=None):
        try: return self.page.evaluate(js, arg)
        except Exception as e:
            if 'closed' in str(e): raise
            return None  # it was on its way to another page
    def frame(self):
        """The mini app that is open, and where it lies."""
        o = self.top("() => { const f = [...document.querySelectorAll('.ap-frame.is-loaded')].pop(); if (!f) return null; const r = f.getBoundingClientRect(); return r.width > 40 ? { id: f.__bot || (f.__bot = 1e6 + Math.floor(__eyes.now())), x: r.left, y: r.top } : null; }")
        return self.framed(o)
    def framed(self, o):
        if not o: return None, 0, 0
        try:
            if not self.had or self.had[0] != o['id'] or self.had[1].is_detached():
                els = self.page.query_selector_all('.ap-frame.is-loaded')
                f = els[-1].content_frame() if els else None
                if not f: return None, 0, 0
                self.had = (o['id'], f)
            return self.had[1], o['x'], o['y']
        except Exception: return None, 0, 0
    def snap(self, a=0, more=True):
        """What is on the screen now, and what moved since a."""
        t = self.top('([a, m]) => __eyes.all(a, m)', [a, more])
        for _ in range(20):
            if t: break
            self.wait(100); t = self.top('([a, m]) => __eyes.all(a, m)', [a, more])
        t = t or dict(now=0, where='?', sees={'words': 9, 'pics': 9}, busy=False, sheet=None, look='', jumps=[], rolls=[], controls=[], frames=None, hash='', half=False)
        f, dx, dy = self.framed(t.get('app'))
        i = self.inside('([a, m]) => __eyes.all(a, m)', [a, more], f) if f else None
        self.view = dict(t=t, i=i, f=f if i else None, dx=dx, dy=dy, where=self.named(t['where'], t['hash'], i and i['where']))
        return self.view
    def inside(self, js, arg=None, f=None):
        f = f or self.frame()[0]
        try: return f.evaluate(js, arg) if f else None
        except Exception: return None

    def named(self, a, hash, inner):
        if a.startswith('app'):
            t = (hash or '').split('/')[-1].split('?')[0]
            a = a.replace('app', 'made app' if t not in MODELS else 'app ' + t, 1) + (': ' + inner if inner else '')
        return a
    def enter(self, url):
        """In place of the page that filled the phone, so that Back never leads there."""
        try: self.page.evaluate('(u) => location.replace(u)', url)
        except Exception: pass
        self.page.wait_for_url(lambda u: 'index.html' in u, timeout=15000)
    def back(self):
        """Back, as the browser's button or the edge of the phone does it. On the first page of all there is nothing behind."""
        self.top('() => { if (!window.navigation || navigation.canGoBack) history.back(); }')
        self.wait(60)
        if not self.page.url.startswith(self.base): self.page.goto(self.url); self.wait(900)
    def where(self):
        a = self.top('() => [__eyes.where(), location.hash]') or ['?', '']
        return self.named(a[0], a[1], self.inside('() => __eyes.where()') if a[0].startswith('app') else None)

    def fault(self, kind, thing, say, shot=True, at=None, screen=None):
        screen = screen or self.where()
        key = f'{kind}|{re.sub(chr(92) + "d+", "#", screen)}|{re.sub(chr(92) + "d+", "#", thing)[:50]}'
        if any(f['key'] == key for f in self.faults): return
        f = dict(kind=kind, screen=screen, thing=thing[:80], say=say[:400], key=key, step=self.n, t=round(time.time() - self.t0, 1), pic='')
        if shot:
            f['pic'] = f'{self.seed}-{len(self.faults)}-{kind.replace(" ", "-")}.png'
            try:
                from PIL import Image, ImageDraw
                im = Image.open(io.BytesIO(self.page.screenshot(timeout=5000))).convert('RGB')
                if at: ImageDraw.Draw(im).ellipse([at[0] - 22, at[1] - 22, at[0] + 22, at[1] + 22], outline=(255, 0, 90), width=4)
                im.save(self.dir / f['pic'])
            except Exception: f['pic'] = ''
        self.faults.append(f)
        if self.loud: print(f'   FAULT {KINDS[kind]}: {screen}: {thing}: {say[:200]}', flush=True)

    def errors_after(self):
        for e in dict.fromkeys(self.errors):
            if self.offline and re.search('Importing|module script|dynamically imported|Load failed|fetch', e): e = 'with no signal: ' + e
            self.fault('error', e.split('\n')[0], e, shot=False)
        self.errors.clear()

    # ---- the way in, always the same
    def begin(self, how):
        p = self.page
        if how in ('wish', 'wait'):
            p.evaluate("location.hash = '#/make?k=b" + str(self.seed) + "'"); self.wait(500)
            p.locator('.mk-box textarea').fill('a planner for Christmas'); p.get_by_role('button', name=re.compile('^(Start building|Make it)$')).click(); self.wait(900)
        if how == 'wait':
            end = time.time() + 40
            while time.time() < end and not p.locator('.fl-board, .kp, .jn-bigphone').count():
                self.top("""() => { const q = (s) => [...document.querySelectorAll(s)].find((e) => e.offsetWidth && !e.disabled), b = q('.q-use') || q('.q-look') || q('.q-font') || q('.q-none') || [...document.querySelectorAll('button')].find((e) => /^(Keep|You choose|Next|Skip|Make my own version)/.test(e.textContent.trim())); if (b) b.click(); }""")
                self.wait(500)
        if how == 'change':
            p.wait_for_selector('.ap-frame.is-loaded', timeout=9000); p.locator('.hb-change').click(); self.wait(500)
        if how == 'held':
            p.locator('.h-ban').first.dispatch_event('contextmenu'); p.wait_for_selector('.h-hold-facts', timeout=9000); self.wait(500)
        if how == 'pay':
            b = p.get_by_role('button', name=re.compile('plan|Unlock|Go further', re.I))
            p.evaluate("location.hash = '#/pay?w=plan'"); self.wait(600)

    # ---- doing one step. What it does is written down whole, so that it can be done again.
    def see(self, k, i, where):
        """A control by its name, where it is now."""
        f, dx, dy = self.frame() if where == 'app' else (None, 0, 0)
        got = (self.inside('() => __eyes.controls()', f=f) if f else self.top('() => __eyes.controls()')) or []
        same = [c for c in got if c['k'] == k]
        c = next((c for c in same if c['i'] == i), same[0] if same else None)
        return (c['x'] + dx, c['y'] + dy, c) if c else None

    def arm(self, x, y):
        a = self.top('([x, y]) => __eyes.arm(x, y)', [x, y]); f, dx, dy = None, 0, 0
        if a and a['frame']:
            f, dx, dy = self.frame()
            if f: a = self.inside('([x, y]) => __eyes.arm(x, y)', [x - dx, y - dy], f)
        self.armed = f
        return a
    def did(self):
        a = [d for d in (self.top('() => __eyes.did()'), self.inside('() => __eyes.did()', f=self.armed) if self.armed else None) if d]
        return min(a, key=lambda d: d['ms']) if a else None
    def after(self, ms):
        end = time.time() + ms / 1000
        while True:
            d = self.did()
            if d or time.time() > end: return d
            self.wait(50)

    def tap(self, x, y, judge=True):
        calm = not self.top('() => __eyes.busy()')
        a = self.arm(x, y)
        h0, n0 = self.top('() => location.hash'), len(self.ctx.pages)
        self.page.touchscreen.tap(x, y)
        if not judge or not a or not a['looks'] or a['off'] or a['already'] or a['file'] or a['type'] in ('range', 'date', 'time') or a['tag'] == 'select' or self.offline: self.wait(120); return a
        d = self.after(900)
        if d or not calm:
            if d and d['ms'] > 500 and calm and self.engine == 'chromium': self.fault('late', a['name'], f'"{a["name"]}" was answered {d["ms"]} ms after the tap ({d["what"]})', at=(x, y))
            return a
        self.wait(500)
        if self.did() or self.top('() => location.hash') != h0 or len(self.ctx.pages) != n0: return a  # late, and only this machine knows why
        screen = self.where()
        self.arm(x, y); self.page.touchscreen.tap(x, y); d = self.after(1200)
        if d: self.fault('lost tap', a['name'], f'"{a["name"]}" did nothing on the first tap and answered the second ({d["what"]} {d["on"]})', at=(x, y), screen=screen)
        else: self.fault('dead', a['name'], f'"{a["name"]}" ({a["tag"]}.{a["cls"]}) looks as if it can be tapped; two taps did nothing at all', at=(x, y), screen=screen)
        return a

    def drag(self, pts, ms, hold=0):
        """A finger across the glass: a real one in Chrome, the same events in the iPhone's engine."""
        x, y = pts[0]
        if self.cdp:
            n = max(6, int(ms / 16)); send = lambda k, p: self.cdp.send('Input.dispatchTouchEvent', {'type': k, 'touchPoints': [{'x': p[0], 'y': p[1]}] if p else []})
            send('touchStart', pts[0]); t = time.time() + hold / 1000
            while time.time() < t: self.wait(30)
            for i in range(1, n + 1):
                f = i / n * (len(pts) - 1); j = min(len(pts) - 2, int(f)); a, b = pts[j], pts[j + 1]
                send('touchMove', (a[0] + (b[0] - a[0]) * (f - j), a[1] + (b[1] - a[1]) * (f - j)))
                time.sleep(max(0, ms / n / 1000 - .002))
            send('touchEnd', None); self.wait(350)
            return {}
        fr = self.top("([x, y]) => { const e = document.elementFromPoint(x, y); return !!e && e.tagName === 'IFRAME' }", [x, y])
        f, dx, dy = self.frame() if fr else (None, 0, 0)
        js = '([p, ms, h]) => Promise.race([__eyes.finger(p, ms, h), new Promise((r) => setTimeout(() => r({ rolled: false }), ms + h + 2500))])'
        return (self.inside(js, [[[a - dx, b - dy] for a, b in pts], ms, hold], f) if f else self.top(js, [pts, ms, hold])) or {}

    def scroll(self, s):
        x, y, by = s['x'], s['y'], s['by']
        fr = self.top("([x, y]) => { const e = document.elementFromPoint(x, y); return !!e && e.tagName === 'IFRAME' }", [x, y])
        f, dx, dy = self.frame() if fr else (None, 0, 0)
        ask = lambda js, a=None: self.inside(js, a, f) if f else self.top(js, a)
        ask('() => { __eyes.fx.length = 0; __eyes.armed = __eyes.now(); }')
        r = ask('([x, y]) => __eyes.mark(x, y)', [x - dx, y - dy])
        h0 = self.top('() => location.hash')
        self.drag([[x, y], [x + 4, y - by / 2], [x + 6, y - by]], 260)
        self.wait(150)
        if not r or not r['may'] or self.turned: return
        room = r['more'] if by > 0 else r['top']
        if room < abs(by) * .8 or self.top('() => location.hash') != h0: return
        went = ask('() => __eyes.marks()')
        if went is None or (went - r['top']) * (1 if by > 0 else -1) > abs(by) * .3: return
        # Once more: something may have closed, or a row may have been picked up, on the first.
        w0 = ask('() => __eyes.marks()')
        self.drag([[x, y], [x + 4, y - by / 2], [x + 6, y - by]], 320); self.wait(250)
        w1 = ask('() => __eyes.marks()')
        if w1 is not None and w0 is not None and abs(w1 - w0) < abs(by) * .3 and self.top('() => location.hash') == h0: self.fault('scroll', r['on'], f'a finger moved {abs(by)} points {"up" if by > 0 else "down"} twice, there were {room:.0f} to go, and the page went {w1 - r["top"]:.0f}', at=(x, y))

    def close(self, s):
        """Every way there is to close the sheet that is open."""
        def now():
            t = self.top('() => __eyes.sheet()')
            if t: return t, None, 0, 0
            f, dx, dy = self.frame(); t = self.inside('() => __eyes.sheet()', f=f) if f else None
            return t, f, dx, dy
        t, f, dx, dy = now()
        if not t: return
        tried, screen = [], self.where()
        same = lambda a: a and (a['name'], a['id']) == (t['name'], t['id'])
        for way in s['ways']:
            c, f, dx, dy = now()
            if not same(c): return
            p = c['grab'] if way == 'pull' else c['dark'] if way == 'dark' else c['close']
            if not p: continue
            x, y = p[0] + dx, p[1] + dy
            if way == 'pull': self.drag([[x, y], [x, y + c['r'][3] * .35], [x, min(self.size[1] - 4, y + c['r'][3] * .8)]], 240)
            else: self.page.touchscreen.tap(x, y)
            for _ in range(12):
                self.wait(100)
                if not same(now()[0]): break
            else:
                tried.append({'pull': 'pulled down by its handle', 'dark': 'the dark above it tapped', 'close': f'"{c["closeName"]}" tapped'}[way])
                if way == 'pull': self.fault('handle', c['name'], f'"{c["name"]}" has a handle, and pulling it down leaves it open', at=(x, y), screen=screen)
        if tried and same(now()[0]): self.fault('sheet', t['name'], f'"{t["name"]}" stays open: {", ".join(tried)}', screen=screen)

    def look(self): return (self.top('() => __eyes.look()') or '') + (self.inside('() => __eyes.look()') or '')

    def way_out(self):
        """Nothing has changed for five seconds of taps: everything there is to tap, then Back."""
        was = self.look()
        got = [(c['x'], c['y']) for c in self.top('() => __eyes.controls()') or []]
        f, dx, dy = self.frame()
        got += [(c['x'] + dx, c['y'] + dy) for c in (self.inside('() => __eyes.controls()', f=f) or [])] if f else []
        self.rng.shuffle(got)
        for x, y in got[:10]:
            self.page.touchscreen.tap(x, y); self.wait(350)
            if self.look() != was: return
        self.back(); self.wait(1200)
        if self.look() == was: self.fault('stuck', 'no way on', f'nothing changed in five seconds of taps; then {min(10, len(got))} controls and Back changed nothing either')

    def do(self, s):
        """One step. Gives False when what it is about is not there."""
        d, p = s['do'], self.page
        if 'k' in s:
            c = self.see(s['k'], s['i'], s['in'])
            if not c: return False
            x, y = c[0], c[1]; name = s['k'].split('|')[1]
            self.tapped.append((self.n, name))
        if d == 'tap': self.tap(x, y)
        elif d == 'double': self.top('() => { __eyes.doubles.length = 0; }'); p.touchscreen.tap(x, y); p.touchscreen.tap(x, y); self.wait(700); self.twice(name)
        elif d == 'hold': self.drag([[x, y], [x, y + 1]], 60, 700)
        elif d == 'tap-back': p.touchscreen.tap(x, y); self.wait(s['ms']); self.back()
        elif d == 'tap-tap': p.touchscreen.tap(x, y); self.wait(s['ms']); p.touchscreen.tap(*s['then'])
        elif d == 'type':
            p.touchscreen.tap(x, y); self.wait(200)
            if c[2]['type'] == 'select': return True
            if s.get('mark'): self.marks[s['mark']] = [self.n, None]
            p.keyboard.type(s['words'], delay=8)
            if s['enter']: p.keyboard.press('Enter')
        elif d == 'scroll': self.scroll(s)
        elif d == 'swipe': self.drag(s['pts'], s['ms'])
        elif d == 'back': self.back()
        elif d == 'back-back': self.back(); self.wait(s['ms']); self.back()
        elif d == 'close': self.close(s)
        elif d == 'way out': self.way_out()
        elif d == 'rest': self.wait(s['ms'])
        elif d == 'go': self.top('(h) => { location.hash = h; }', '#/' + s['to'])
        elif d == 'turn':
            a = time.time() - self.t0; self.turned = True
            p.set_viewport_size({'width': self.size[1], 'height': self.size[0]}); self.wait(s['ms'])
            p.set_viewport_size({'width': self.size[0], 'height': self.size[1]}); self.wait(400); self.turned = False
            self.skip.append((a - .3, time.time() - self.t0 + .5))
        elif d == 'away':
            self.top('() => __eyes.hide(true)'); self.wait(s['ms']); self.top('() => { __eyes.slept = __eyes.now(); __eyes.hide(false); }'); self.inside('() => { __eyes.slept = __eyes.now(); }')
        elif d == 'signal':
            self.offline = not s['on']
            if self.ios: self.top("(on) => { window.__online = on; dispatchEvent(new Event(on ? 'online' : 'offline')); }", s['on'])
            else: self.ctx.set_offline(not s['on'])
        self.wait(s.get('then_ms', 350))
        return True

    def twice(self, name):
        d = self.top('() => __eyes.doubles')
        if d: self.fault('twice', name, f'a double tap on "{name}" opened the same screen twice ({d[0][1]}), so Back seems to do nothing')

    # ---- looking, after every step
    def watch(self, s, a):
        if not self.page.url.startswith(self.base):  # Back, pressed on the first page of all, walked out of the app into the browser's own empty page
            self.page.goto(self.url); self.wait(900); a = 0
        v = self.snap(a); t, i, f, where = v['t'], v['i'], v['f'], v['where']
        self.errors_after()
        got = t['frames']
        if got and got['n'] and s['do'] not in ('away', 'turn'):
            r = self.frames.setdefault(where.split(' + ')[0], {'n': 0, 's60': 0, 's20': 0, 'most': 0})
            for k in ('n', 's60', 's20'): r[k] += got[k]
            r['most'] = max(r['most'], got['most'])
            work = max(t.get('work') or 0, (i or {}).get('work') or 0); r['work'] = max(r.get('work', 0), work)
            if work >= 150: self.fault('slow', s['do'], f'the page was busy for {work} ms in one go after a {s["do"]}; {got["s20"]} frames came later than 1/20 of a second, the longest wait {got["most"]} ms', shot=False, screen=where)
        for o in (t, i):
            for j in o and o['jumps'] or []: self.fault('jump', j['went'][0][0], f'{j["n"]} things moved by themselves, in one go: ' + '; '.join(f'"{n}" {x:+}, {y:+}' for n, x, y in j['went']), screen=where)
            for j in o and o['rolls'] or []: self.fault('rolls', j['on'], f'it scrolled {j["by"]} points with no finger on it', screen=where)
        if t['half'] and not self.offline:
            self.wait(2500)
            if self.top("() => __eyes.all(0).half"): self.fault('half', 'the app', 'three seconds after it was opened the app is not drawn')
        bare = lambda o: o and o['sees']['words'] < 4 and o['sees']['pics'] == 0
        if bare(t) or bare(i):
            self.wait(900); v = self.snap()
            if bare(v['t']) or bare(v['i']): self.fault('blank', 'nothing to see', f'on the screen {v["t"]["sees"]}, in the app {v["i"] and v["i"]["sees"]}, for a second')
        # Words covered or cut off, once on each screen, when it stands still
        if where not in self.looked and not self.turned and not v['t']['busy'] and not (v['i'] and v['i']['busy']):
            self.looked.add(where)
            bad = (self.inside(LAWS, f=v['f']) if v['f'] and not v['t']['sheet'] else self.top(LAWS)) or []
            for law, at, say in bad[:4]: self.fault('words', f'{law}: {at}', say, screen=where)
        # Nothing changes at all
        now = t['look'] + (i['look'] if i else '')
        if now != self.last: self.last, self.same = now, (0, time.time())
        elif s['do'] in ('tap', 'double', 'back', 'scroll', 'swipe', 'tap-tap'): self.same = (self.same[0] + 1, self.same[1])
        if self.marks and (s.get('mark') or self.n % 4 == 0): self.keep()

    def keep(self, end=False):
        """What was typed and kept is still kept, unless something that takes it away was tapped."""
        k = self.top('(m) => __eyes.kept(m)', list(self.marks))
        if not k: return None
        have = {m: w for m, w in k['marks']}
        for m, v in self.marks.items():
            if m in have: v[0], v[1] = self.n, have[m]
            elif v[1] and m not in self.lost:
                since = [n for i, n in self.tapped if i > v[0]]
                self.lost.add(m)
                if v[1] in k['tools'] and not any(UNDO.search(n) for n in since) and not any(x['do'] in ('type', 'swipe', 'hold') for x in self.steps[v[0] + 1:self.n + 1]): self.fault('gone', 'an entry', f'"{m}" was kept in {v[1]} at step {v[0]} and is not any more; tapped since: {since}')
        return k

    # ---- choosing
    def choose(self):
        r, place = self.rng, self.job['place']
        W, H = self.size
        v = self.view or self.snap(); f = v['f']; t = v['t']['sheet']; ins = v['i'] and v['i']['sheet']
        then = {'then_ms': r.choice([80, 250, 350, 350, 600])}
        if self.offline and r.random() < .4: return {'do': 'signal', 'on': True, **then}
        if self.same[0] >= 5 and time.time() - self.same[1] > 5: self.same = (0, time.time()); return {'do': 'way out'}
        if place.startswith('app ') and not v['t']['hash'].startswith('#/t/') and r.random() < .6: return {'do': 'go', 'to': self.job['hash'], 'then_ms': 900}
        if (t or ins) and r.random() < .22: ways = ['close', 'dark', 'pull']; r.shuffle(ways); return {'do': 'close', 'ways': ways, **then}
        got = [('top', c) for c in v['t']['controls'] or []] + [('app', c) for c in (v['i'] or {}).get('controls') or []]
        got = [(w, c) for w, c in got if c['type'] != 'file' and not c['out']]
        def pick(few=None):
            all = [g for g in got if few is None or few(g[1])]
            if not all: return None
            w, c = r.choices(all, [(1 / (1 + 3 * self.tried.get(c['k'], 0))) * (.25 if w == 'top' and f and not t else 1) for w, c in all])[0]
            self.tried[c['k']] = self.tried.get(c['k'], 0) + 1
            return {'k': c['k'], 'i': c['i'], 'in': w, 'type': c['type'], 'mode': c['mode']}
        x = r.random()
        text = lambda c: c['type'] in ('text', 'search', 'number', 'area', 'tel', 'email', 'url')
        if any(text(c) for _, c in got) and x < .22:
            c = pick(text); num = c['type'] in ('number', 'tel') or c['mode'] in ('numeric', 'decimal')
            mark = '' if num else f'{r.choice(FRUIT)} {spelt(self.seed)}{spelt(self.n)}'  # no numbers: "Plum 77" is 77 plums to a shopping list
            words = str(r.choice([1, 7, 12, 250])) if num else r.choice(WISHES) if c['in'] == 'top' and c['type'] == 'area' else mark
            return {'do': 'type', **c, 'words': words, **({'mark': mark} if mark and words == mark and c['in'] == 'app' else {}), 'enter': r.random() < .5, **then}
        if x < .62 and got: return {'do': 'tap', **pick(), **then}
        if x < .67 and got: return {'do': 'double', **pick(), **then}
        if x < .71 and got: return {'do': 'hold', **pick(), **then}
        if x < .75 and got: return {'do': 'tap-back', **pick(), 'ms': r.choice([40, 120, 220]), **then}
        if x < .78 and got: return {'do': 'tap-tap', **pick(), 'ms': r.choice([60, 160]), 'then': [r.randint(20, W - 20), r.randint(90, H - 40)], **then}
        if x < .88: by = r.choice([1, 1, -1]) * r.choice([160, 260, 380]); return {'do': 'scroll', 'x': r.randint(60, W - 60), 'y': int(H * (.75 if by > 0 else .35)), 'by': by, **then}
        if x < .91: y = r.randint(int(H * .25), int(H * .8)); return {'do': 'swipe', 'pts': [[6, y], [W * .7, y + 8]], 'ms': r.choice([140, 260]), **then}
        if x < .94: y = r.randint(int(H * .25), int(H * .8)); s = r.choice([1, -1]); return {'do': 'swipe', 'pts': [[W / 2 + s * 120, y], [W / 2 - s * 120, y + 6]], 'ms': r.choice([140, 260]), **then}
        if x < .945: return {'do': 'back', **then}
        if x < .962: return {'do': 'rest', 'ms': 2700}  # nobody touches it: whatever moves now moves by itself
        if x < .967: return {'do': 'back-back', 'ms': r.choice([50, 150]), **then}
        if x < .98: return {'do': 'away', 'ms': r.choice([200, 1200, 2500]), **then}
        if x < .988 and not self.ios: return {'do': 'turn', 'ms': r.choice([500, 1100]), **then}  # the iPhone app does not turn (Info.plist)
        return {'do': 'signal', 'on': False, **then}

    def one(self, s, i):
        self.n = i
        self.view = self.view or self.snap(); a = self.view['t']['now']
        if self.loud: print(f'{i:3} {self.view["where"][:70]:70} {json.dumps({k: v for k, v in s.items() if k not in ("type", "mode", "then_ms")})[:150]}', flush=True)
        t = time.time(); ok = self.do(s); z = time.time()
        self.watch(s, a)
        if self.loud: print(f'      {z - t:.1f} s to do, {time.time() - z:.1f} s to look', flush=True)
        return ok

    def run(self, seconds, most):
        end, i = time.time() + seconds, 0
        while time.time() < end and i < most:
            s = self.choose(); self.steps.append(s); self.one(s, i); i += 1
        self.finish()

    def replay(self, steps, only=None, until=None):
        """Some of the steps again. until: the fault being looked for, and then True as soon as it is there."""
        self.steps = steps
        for i, s in enumerate(steps):
            if only is not None and i not in only: continue
            self.one(s, i)
            if until and any(f['key'] == until for f in self.faults): return True
        if until and until.startswith('gone'): self.finish()
        return bool(until) and any(f['key'] == until for f in self.faults)

    def finish(self):
        """Signal back, put away, opened again: everything that was kept is there."""
        self.n = len(self.steps)
        if self.offline: self.do({'do': 'signal', 'on': True})
        self.wait(300)
        shown = [m for m in self.marks if self.inside("(m) => { const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) if (n.nodeValue.toLowerCase().includes(m.toLowerCase()) && n.parentElement.getClientRects().length && !n.parentElement.closest('script,style,textarea,input')) return true; return false; }", m)]
        self.skip.append((time.time() - self.t0 - 1.2, 1e9))  # from here on it is loaded again, which is white for a moment by our own doing
        self.top('() => __eyes.hide(true)'); self.wait(900)
        a = self.keep()
        if not a: return
        for m in shown:
            if not self.marks[m][1]: self.fault('gone', 'an entry on the screen', f'"{m}" shows in the app, and after it was put away it is not kept', shot=False)
        self.page.goto(self.base + 'seed'); self.wait(50)
        self.enter(self.url); self.page.wait_for_selector('#app .scr, #app [class]', timeout=15000); self.wait(500)
        b = self.keep()
        if b:
            for t in a['tools']:
                if t not in b['tools']: self.fault('gone', 'an app', f'the app {t} is not there after it was opened again', shot=False)
            for t, v in a['d'].items():
                if t in b['d'] and b['d'][t]['n'] < v['n'] * .7 - 1: self.fault('gone', 'entries', f'{t} kept {v["n"]} things, and {b["d"][t]["n"]} after it was opened again', shot=False)
        self.errors_after()

    def film(self, keep=False):
        """Looks through the film for a moment when the screen was empty, and keeps ten seconds before and three after each fault."""
        v = self.page.video
        self.ctx.close()
        if not v: return
        src = pathlib.Path(v.path())
        try:
            if not src.exists(): return
            for a, z, pic in blanks(src, self.size, self.ready, self.skip):
                n = f'{self.seed}-{len(self.faults)}-flash.png'
                key = f'flash|{self.job["place"]}'
                if any(f['key'] == key for f in self.faults): continue
                pic.save(self.dir / n)
                self.faults.append(dict(kind='flash', screen=self.job['place'], thing='the whole screen', say=f'nothing on the screen for {int((z - a) * 1000)} ms, {a:.1f} s into the film', key=key, step=-1, t=round(a, 1), pic=n))
            said = []
            for f in self.faults:
                if len(said) >= 4 and not keep: break
                if f['kind'] in ('words', 'slow'): continue
                near = next((s for s in said if abs(s[0] - f['t']) < 3), None)
                if near: f['film'] = near[1]; continue
                f['film'] = f'{self.seed}-{int(f["t"])}s.mp4'; said.append((f['t'], f['film']))
                cut(src, max(0, f['t'] - 10), f['t'] + 3, self.dir / f['film'])
            if keep: cut(src, 0, 999, self.dir / f'{self.seed}-whole.mp4')
        finally: shutil.rmtree(self.raw, ignore_errors=True)


def cut(src, a, z, to):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{a:.2f}', '-i', str(src), '-t', f'{z - a:.2f}', '-c:v', 'libx264', '-preset', 'ultrafast', '-crf', '30', '-pix_fmt', 'yuv420p', '-vf', 'pad=ceil(iw/2)*2:ceil(ih/2)*2', str(to)], capture_output=True)


def blanks(src, size, ready, skip):
    """Moments of 160 ms or more with one plain colour from edge to edge."""
    import numpy as np
    from PIL import Image
    w = 64; h = int(size[1] * w / size[0] / 2) * 2
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(src), '-vf', f'fps=25,scale={w}:{h}:flags=area,format=gray', '-f', 'rawvideo', '-'], capture_output=True).stdout
    f = np.frombuffer(raw, np.uint8); f = f[:len(f) // (w * h) * w * h].reshape(-1, h, w)
    flat = np.sort(f.reshape(len(f), -1), 1); n = flat.shape[1]
    empty = (flat[:, int(n * .997)].astype(int) - flat[:, int(n * .003)]) < 5
    out, i = [], 0
    while i < len(empty):
        j = i
        while j < len(empty) and empty[j]: j += 1
        a, z = i / 25, j / 25
        if j - i >= 4 and a > ready and not any(p <= z and a <= q for p, q in skip):
            out.append((a, z, Image.fromarray(np.concatenate([f[max(0, i - 3)], f[i + 1], f[min(len(f) - 1, j + 1)]], 1)).resize((w * 9, h * 3))))
        i = max(j, i + 1)
    return out[:2]


LAWS = laws_js()


def launch(pw, engine): return pw.webkit.launch() if engine == 'webkit' else pw.chromium.launch(args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])


# ------------------------------------------------------------------------------------------------------------------- one process each
def child(job, port, mode, extra):
    """One bot in a program of its own, so that an app that stops answering stops only that."""
    from playwright.sync_api import sync_playwright
    s = serve(port); keep = OUT / f'r{ROUND}' / f'{job["seed"]}.json'
    with sync_playwright() as pw:
        b = launch(pw, job['engine'])
        if mode == 'run':
            t = time.time(); bot = Bot(b, job, port, loud=bool(extra.get('loud')), plant=extra.get('plant', ''))
            try: bot.run(extra.get('seconds', 24), extra.get('most', 45))
            finally: bot.film(extra.get('film', False))
            keep.write_text(json.dumps(dict(job=job, steps=bot.steps, faults=bot.faults, frames=bot.frames, still=bot.still, secs=round(time.time() - t, 1)), indent=0))
        elif mode == 'again':
            had = json.loads(keep.read_text()); bot = Bot(b, job, port, loud=True, plant=extra.get('plant', ''))
            try: bot.replay(had['steps'], extra['steps'])
            finally: bot.film(extra.get('film', False))
            print(json.dumps([[f['kind'], f['screen'], f['say'], f.get('film', '')] for f in bot.faults], indent=1))
        elif mode == 'shorten':
            had = json.loads(keep.read_text())
            for f in had['faults']:
                if f['key'] in extra['keys']:
                    f['steps'] = shortest(b, job, port, had['steps'], f, extra.get('budget', 60), extra.get('plant', '')); keep.write_text(json.dumps(had, indent=0))
        b.close()
    s.shutdown()


def shortest(b, job, port, steps, f, budget, plant=''):
    """The fewest steps that bring a fault back: the last few first, then one left out at a time. None when it never came back."""
    end = time.time() + budget
    def comes(only):
        if time.time() > end: return False
        bot = None
        try:
            bot = Bot(b, job, port, film=False, plant=plant)
            return bot.replay(steps, only, f['key'])
        except Exception: return False
        finally:
            if bot: bot.ctx.close()
    last = min(f['step'], len(steps) - 1); have = None
    for n in (0, 1, 2, 4, 8, last + 1):
        if n > last + 1: n = last + 1
        only = list(range(last + 1 - n, last + 1))
        if comes(only): have = only; break
        if n == last + 1: break
    if have is None: return None
    for i in list(have):
        less = [x for x in have if x != i]
        if comes(less): have = less
    return have


def spawn(job, port, mode, extra, limit):
    """Runs one bot. An answer after that long means the page has stopped answering."""
    arg = json.dumps([job, port, mode, extra])
    p = subprocess.Popen([sys.executable, str(pathlib.Path(__file__).resolve()), '--child=' + arg], stdout=None if extra.get('loud') or mode == 'again' else subprocess.DEVNULL, stderr=subprocess.PIPE, text=True, start_new_session=True)
    try: _, err = p.communicate(timeout=limit); late = False
    except subprocess.TimeoutExpired: os.killpg(p.pid, 9); _, err = p.communicate(); late = True
    if mode == 'run' and (late or p.returncode):
        keep = OUT / f'r{ROUND}' / f'{job["seed"]}.json'; keep.parent.mkdir(parents=True, exist_ok=True)
        why = (err or '').strip().splitlines()[-1:] or ['no reason given']
        f = dict(kind='frozen', screen=job['place'], thing='the page', key=f'frozen|{job["place"]}', step=-1, t=0, pic='', say=f'no answer in {limit} s' if late else 'the bot fell over: ' + why[0][:300])
        keep.write_text(json.dumps(dict(job=job, steps=[], faults=[f], frames={}, still={'late': 1, 'fps': 0}, secs=limit)))
        print(f'  {job["seed"]} {job["place"]}: {f["say"]}', flush=True)
    return not late and not p.returncode


def many(list_, mode, limit):
    """Two at a time: this machine has two cores."""
    todo, lock, ok = list(list_), threading.Lock(), []
    def work(port):
        while True:
            with lock:
                if not todo: return
                job, extra = todo.pop(0)
            ok.append(spawn(job, port, mode, extra, limit))
    ts = [threading.Thread(target=work, args=(PORT + i,)) for i in range(int(OPT.get('side', '2')))]
    [t.start() for t in ts]; [t.join() for t in ts]
    return all(ok)


# ---------------------------------------------------------------------------------------------------------------------- the table
def results(): return [json.loads(p.read_text()) for p in sorted((OUT / f'r{ROUND}').glob('[0-9]*.json'))]


def simple(screen): return re.sub(r' \+ sheet.*|: .*', '', screen) or '?'


def table():
    rs = results(); book = HERE / 'rounds.json'
    all = json.loads(book.read_text()) if book.exists() else {}
    before = {s for n, r in all.items() if n != ROUND for s in r['bots']}
    faults = {}
    for r in rs:
        for f in r['faults']:
            g = faults.setdefault(f['key'], {**{k: f[k] for k in ('kind', 'screen', 'thing', 'say')}, 'seeds': [], 'steps': None, 'again': False, 'pic': f['pic'], 'film': f.get('film', ''), 'engines': []})
            g['seeds'].append(r['job']['seed']); e = r['job']['engine'] + (' iPhone app' if r['job']['at'] else ' web')
            if e not in g['engines']: g['engines'].append(e)
            g['again'] = g['again'] or 'steps' in f
            if f.get('steps') is not None and (g['steps'] is None or len(f['steps']) < len(g['steps'][1])): g['steps'] = [r['job']['seed'], f['steps']]
    frames = {}
    for r in rs:
        for w, v in r['frames'].items():
            x = frames.setdefault((r['job']['engine'], simple(w)), {'n': 0, 's60': 0, 's20': 0, 'most': 0, 'work': 0, 'still': []}); x['work'] = max(x['work'], v.get('work', 0))
            for k in ('n', 's60', 's20'): x[k] += v[k]
            x['most'] = max(x['most'], v['most']); x['still'].append(r['still']['late'])
    bots = [r['job']['seed'] for r in rs]
    all[ROUND] = dict(when=time.strftime('%d %B %Y, %H:%M', time.gmtime()), bots=bots, steps=sum(len(r['steps']) for r in rs), minutes=round(sum(r['secs'] for r in rs) / 60, 1), new=sorted(set(bots) - before) if before else [], faults=faults,
                      frames=[[e, w, v['n'], round(v['s60'] / max(1, v['n']), 3), v['s20'], v['most'], round(sum(v['still']) / len(v['still']), 3), v['work']] for (e, w), v in sorted(frames.items())])
    book.write_text(json.dumps(all, indent=1, ensure_ascii=False))
    names = list(all)
    md = ['# The bots, round by round', '', 'Written by `python3 tests/bots.py --table`: do not edit. These are flags as the bots raised them, before anybody has looked: one that did not come back is most likely this machine or the bots themselves. A flag counts once for each screen and thing it is about, however many bots met it. The seeds are the same in every round.', '',
        '| | ' + ' | '.join(f'Round {n}' for n in names) + ' |', '|---|' + '---:|' * len(names)]
    row = lambda name, fn: md.append(f'| {name} | ' + ' | '.join(str(fn(all[n])) for n in names) + ' |')
    row('When (GMT)', lambda r: r['when']); row('Bots', lambda r: len(r['bots']) if not r['new'] else f'{len(r["bots"])} ({len(r["new"])} new)'); row('Steps', lambda r: r['steps']); real = lambda r: [f for f in r['faults'].values() if f['kind'] != 'slow']
    row('**Flags, all**', lambda r: len(real(r))); row('of them, came back when played again', lambda r: sum(bool(f['steps']) for f in real(r)))
    for k, say in KINDS.items():
        if k != 'slow': row(say, lambda r: sum(f['kind'] == k for f in r['faults'].values()))
    screens = sorted({simple(f['screen']) for r in all.values() for f in real(r)})
    md += ['', '| Screen | ' + ' | '.join(f'Round {n}' for n in names) + ' |', '|---|' + '---:|' * len(names)]
    for s in screens: row(s, lambda r: sum(simple(f['screen']) == s for f in real(r)))
    md += ['', f'## Round {ROUND}: each fault', '', 'Bring one back: `python3 tests/bots.py --seed=N --steps=...`', '', '| Kind | Screen | What | Bots | Shortest steps |', '|---|---|---|---|---|']
    order = list(KINDS)
    for f in sorted((f for f in faults.values() if f['kind'] != 'slow'), key=lambda f: (order.index(f['kind']), f['screen'])):
        c = lambda t: t.replace('|', '/').replace('\n', ' ')
        md.append(f'| {KINDS[f["kind"]]} | {c(f["screen"])[:80]} | {c(f["say"])[:230]} | {", ".join(map(str, sorted(set(f["seeds"]))[:5]))} | ' + (f'`--seed={f["steps"][0]} --steps={",".join(map(str, f["steps"][1])) or "none"}`' if f['steps'] else 'did not come back' if f['again'] else 'not played again') + ' |')
    md += ['', '## Frames, apart from the faults', '', 'Late: more than 1/60 of a second after the one before. The last column is the same bots on a still screen: only what is well above it means anything, and only in Chrome.', '', '| Engine | Screen | Frames | Late | Later than 1/20 | Longest | Late on a still screen | Longest the page itself was busy |', '|---|---|---:|---:|---:|---:|---:|---:|']
    for e, w, n, l, s20, most, still, work in all[ROUND]['frames']: md.append(f'| {e} | {w} | {n} | {l:.0%} | {s20} | {most} ms | {still:.0%} | ' + (f'{work} ms |' if e == 'chromium' else 'not known |'))
    (HERE / 'rounds.md').write_text('\n'.join(md) + '\n')
    print(f'round {ROUND}: {len(rs)} bots, {all[ROUND]["steps"]} steps, {sum(f["kind"] != "slow" for f in faults.values())} faults')
    for k, say in KINDS.items():
        n = sum(f['kind'] == k for f in faults.values())
        if n: print(f'  {say}: {n}')
    print(f'  written to {HERE / "rounds.md"}')


def shorten(most):
    want, done = {}, set()
    order = list(KINDS)
    for f, r in sorted(((f, r) for r in results() for f in r['faults']), key=lambda x: order.index(x[0]['kind'])):
        if f['key'] in done or f['kind'] in ('frozen', 'flash', 'slow') or 'steps' in f or len(done) >= most: continue
        done.add(f['key']); want.setdefault(r['job']['seed'], (r['job'], []))[1].append(f['key'])
    many([(j, {'keys': k, 'budget': 45}) for j, k in want.values()], 'shorten', 280)


def prove():
    sys.path.insert(0, str(HERE)); import plants
    global ROUND; ROUND = 'prove'
    sys.exit(plants.prove(sys.modules[__name__]))


def main():
    if 'child' in OPT: return child(*json.loads(OPT['child']))
    if 'list' in OPT:
        for j in JOBS: print(j['seed'], j['place'], '| iPhone app' if j['at'] else '| web', '|', j['engine'], j['q'], j['how'])
        return
    for d in (DIST, IOS):
        if not (d / 'index.html').exists(): sys.exit(f'no build in {d}: npx vite build --outDir {d}' + (' (with VITE_NATIVE=1)' if d == IOS else ''))
    if 'prove' in OPT: return prove()
    if 'seed' in OPT:
        j = next(j for j in JOBS if j['seed'] == int(OPT['seed']))
        steps = [int(x) for x in OPT['steps'].split(',') if x.isdigit()] if 'steps' in OPT else None
        return spawn(j, PORT, 'run' if steps is None else 'again', {'steps': steps, 'film': 'film' in OPT, 'loud': True, 'seconds': float(OPT.get('secs', 24))}, 120)
    if 'shorten' in OPT: return shorten(int(OPT['shorten']) if int(OPT['shorten']) > 1 else 24)
    if 'table' in OPT: return table()
    if 'bots' in OPT: return many([(j, {'seconds': float(OPT.get('secs', 24))}) for j in JOBS if str(j['seed']) in OPT['bots'].split(',')], 'run', 100)
    n, of = map(int, OPT.get('part', '1/1').split('/'))
    if 'part' in OPT or 'round' in OPT:
        t = time.time(); many([(j, {'seconds': float(OPT.get('secs', 24))}) for i, j in enumerate(JOBS) if i % of == n - 1], 'run', 100)
        print(f'part {n} of {of}: {time.time() - t:.0f} s', flush=True)
        if 'round' in OPT: shorten(24); table()
        return
    print(__doc__)


if __name__ == '__main__': main()
