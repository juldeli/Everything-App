"""Apple's reviewer, the second half of the walk (22 December 2026): the iPhone app opened the way somebody at Apple will, in a hurry and
looking for a reason to say no. Walks 1 to 4 are in tests/reviewer.py. These are:

  5  signal and server trouble     no network at the first open, half way through a build, answers 20 seconds late, a server that is
                                   full, the app put in the background, the app closed in the middle and opened again
  6  every permission refused      the camera, photos, where the phone is, notifications, the AI, look-ups
  7  the pay screens               every link and every button (they are not in the iPhone app while plans are off: the web build)
  8  everything under You          every row, Terms, Content rules, Privacy, Help, Delete my data, at each age
  9  how it looks and reads        the phone's largest text, VoiceOver's order and names, dark mode, Reduce Motion

Each begins on a phone that has never had the app. It stops at every screen: a picture with a number and a name, and a look by machine at
what a tired eye misses (a button too small, words cut off, a button with no name, a word we never use, a link that leaves the app).
What the walk cannot tell is whether a screen is any good: SOMEBODY LOOKS AT THE PICTURES before each time it goes to Apple.

  VITE_NATIVE=1 npx vite build --outDir /tmp/reviewer/ios         the iPhone app's pages
  npx vite build --outDir /tmp/reviewer/web                       the web link's, for the pay screens
  python3 tests/reviewer2.py                                      everything: every walk, four sizes, two engines
  python3 tests/reviewer2.py --walk=5,6 --phone=se,pro --engine=webkit --mode=dark        a part of it
  python3 tests/reviewer2.py --only=full,killed                   these pieces of a walk (--list names them)
  python3 tests/reviewer2.py --shots=DIR                          where the pictures go, with walk.json: every word, name and size seen
  IOS=... WEB=... PORT=8935 (and the one after it)                FONTCONFIG_FILE=tools/sim/fonts.conf: words as wide as on an iPhone

It prints a line for each thing found and ends with EXIT 0 when there is none. What it cannot show, because nothing here is an iPhone: the
phone's own questions, camera, keyboard and VoiceOver themselves. Nothing leaves this machine: our server is stood in for (the real app
writer with a made-up AI, scripts/hold-check.mjs), and every other address is refused and written down."""
import functools, http.server, json, os, pathlib, re, subprocess, sys, threading, time, urllib.request
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
ARGS = sys.argv[1:]
said = lambda flag, usual: next((a.split('=', 1)[1].split(',') for a in ARGS if a.startswith(f'--{flag}=')), usual)
PORT = int(os.environ.get('PORT', '8935'))
IOS = pathlib.Path(os.environ.get('IOS', '/tmp/reviewer/ios'))
WEB = pathlib.Path(os.environ.get('WEB', '/tmp/reviewer/web'))
SITE, OURS = f'http://127.0.0.1:{PORT}', f'http://127.0.0.1:{PORT + 1}'
SHOTS = pathlib.Path(said('shots', ['/tmp/reviewer/shots'])[0])
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
sys.argv = sys.argv[:1]  # these read the same words on the line in their own way
os.environ['PORT'] = str(PORT)
import native as N  # noqa: E402  (the phone itself stood in for: its files, its clock, its plug-ins)
import survive as S  # noqa: E402  (which step of a build is on the screen, and what a person taps there)

# Where the app may go: the counts of screens (on for adults, and stopped here), and the pages its own links open.
OUT = r'https://(eu(-assets)?\.i\.posthog\.com/|juldeli\.github\.io/Everything-App/(privacy|support)\.html$|apps\.apple\.com/account/(subscriptions|billing)$)'
SIZES = {'se': (375, 667), 'pro': (402, 874), 'pad': (820, 1180), 'turned': (1180, 820)}
SAFE = {'se': (20, 0), 'pro': (62, 34), 'pad': (24, 20), 'turned': (24, 20)}  # what the clock and the home bar take
WISH = 'a counter for my press-ups'
flat = lambda t: re.sub(r'\s+', ' ', t).replace('\u2019', "'").replace('\u2011', '-').strip()

# As it is for a person: nothing says that a test is holding the phone, so the screens move, and an app's first tips show.
REAL = "try { Object.defineProperty(Navigator.prototype, 'webdriver', { configurable: true, get: () => false }); } catch (e) {}"
# What goes to our app writer goes to the stand-in (`__late`: milliseconds before each answer sets off). The rest is answered in answer().
FETCH = """(() => { if (window !== top) return; const real = window.fetch.bind(window); window.__late = %d;
  window.fetch = async (u, o) => { u = String(u); if (/supabase\\.co\\/functions/.test(u) && window.__late) await new Promise((go, no) => { const t = setTimeout(go, window.__late), s = o && o.signal, end = () => (clearTimeout(t), no(new DOMException('Aborted', 'AbortError'))); if (s) s.aborted ? end() : s.addEventListener('abort', end); });
    return real(/\\/functions\\/v1\\/(ai|make(-[a-d])?)$/.test(u) ? u.replace('https://wzlxbzkpatcvcgdozpmt.supabase.co/', '%s/') : u, o); }; })()"""
# The phone's own answer to "where am I" and to its permission questions, once somebody has said no (or yes: place='yes').
PLACE = """(() => { if (window !== top || !window.Capacitor) return; const was = Capacitor.nativePromise; window.__place = %s;
  Capacitor.nativePromise = async (p, m, o) => { const r = await was(p, m, o); if (p === 'EverythingShell' && m === 'placeStart') setTimeout(() => __fire('EverythingShell.place', window.__place), 350); return r; }; })()"""
# The phone's text at its very largest: the size of its own "body" is 53 there, and our page asks for that size (textSize in src/lib/native.ts).
BIG = """(() => { const d = Object.getOwnPropertyDescriptor(CSSStyleDeclaration.prototype, 'cssText');
  Object.defineProperty(CSSStyleDeclaration.prototype, 'cssText', { configurable: true, get: d.get, set(v) { d.set.call(this, String(v).replace(/font:\\s*-apple-system-body/, 'font-size:53px')); } }); })()"""

# What a tired eye misses, on whatever is on the screen. Run in our page and in the open app.
LOOK = r"""(words) => { const out = { words: '', controls: [], small: [], unnamed: [], cut: [], away: [], bad: [], pic: [], scroll: '' };
  const W = innerWidth, H = innerHeight, vis = (e) => { const r = e.getBoundingClientRect(); if (r.width < 1 || r.height < 1 || r.bottom < 1 || r.right < 1 || r.top > H - 1 || r.left > W - 1) return false; for (let n = e; n && n.nodeType === 1; n = n.parentElement) { const s = getComputedStyle(n); if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity < 0.05) return false; } return true; };
  const hit = (e, x, y) => { if (x < 0 || y < 0 || x >= W || y >= H) return null; const t = document.elementFromPoint(x, y); return !!t && (t === e || e.contains(t) || (t.closest && t.closest('label') && t.closest('label').contains(e))); };
  const seen = (e) => { const r = e.getBoundingClientRect(); for (const [a, b] of [[.5, .5], [.25, .5], [.75, .5], [.5, .25], [.5, .75]]) if (hit(e, r.left + r.width * a, r.top + r.height * b)) return true; return false; };
  // Where a finger lands on it, walked outwards from its middle (or, where a sheet lies over that, from a part that can be seen): what makes a button bigger than it is drawn is counted.
  const room = (e) => { const r = e.getBoundingClientRect(), at = [[.5, .5], [.5, .25], [.25, .5], [.75, .5], [.5, .75]].find(([a, b]) => hit(e, r.left + r.width * a, r.top + r.height * b)) || [.5, .5], x = r.left + r.width * at[0], y = r.top + r.height * at[1]; const go = (dx, dy) => { let n = 0; while (n < 60 && hit(e, x + dx * (n + 1), y + dy * (n + 1))) n++; return n; }; return [go(-1, 0) + go(1, 0) + 1, go(0, -1) + go(0, 1) + 1]; };
  const nameOf = (e) => (e.getAttribute('aria-label') || (e.getAttribute('aria-labelledby') || '').split(' ').map((i) => (document.getElementById(i) || {}).textContent || '').join(' ').trim() || (e.labels && [...e.labels].map((l) => l.textContent).join(' ').trim()) || (e.tagName === 'INPUT' || e.tagName === 'TEXTAREA' ? e.placeholder : '') || e.innerText || e.title || (e.querySelector && [...e.querySelectorAll('img[alt],[aria-label]')].map((i) => i.alt || i.getAttribute('aria-label')).join(' ')) || '').replace(/\s+/g, ' ').trim();
  for (const e of document.querySelectorAll('button, a[href], input, textarea, select, [role=button], [role=switch], [role=tab], [role=radio], [role=slider]')) {
    if (e.type === 'hidden' || e.type === 'file' || e.closest('[aria-hidden=true], [inert]') || !vis(e) || !seen(e)) continue;
    const n = nameOf(e), r = e.getBoundingClientRect(), [w, h] = room(e), what = { n: n.slice(0, 60), tag: e.tagName.toLowerCase(), w, h, x: Math.round(r.left), y: Math.round(r.top), off: !!e.disabled || undefined, href: e.getAttribute('href') || undefined };
    out.controls.push(what);
    if (!n) out.unnamed.push(e.outerHTML.slice(0, 120));
    // A link in the middle of a sentence is as tall as its line: Apple's own are too.
    const inline = e.tagName === 'A' && getComputedStyle(e).display === 'inline';
    const whole = r.top >= 0 && r.bottom <= H && r.left >= 0 && r.right <= W;
    // Large enough as it is drawn, and part of it scrolled away under a bar: that is how every list moves.
    let s = e.parentElement; while (s && !(/auto|scroll/.test(getComputedStyle(s).overflowY + getComputedStyle(s).overflowX))) s = s.parentElement;
    const under = !!s && r.width > 43.5 && r.height > 43.5;
    if (!e.disabled && whole && !under && !inline && !e.matches('.ri-live .h-send, .is-launch') /* it gives under a press, also when the show presses it by itself */ && e.getAttribute('role') !== 'switch' && (w < 43.5 || h < 43.5) && !(e.tagName === 'INPUT' && w > 100 && h >= 36)) out.small.push(`${n.slice(0, 40) || e.className} ${w}x${h}`);
    if (e.tagName === 'A' && /^(https?:|mailto:|tel:|sms:)/.test(e.getAttribute('href'))) out.away.push(`${n.slice(0, 40)} -> ${e.getAttribute('href').slice(0, 80)}`);
  }
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); const all = [];
  for (let n = walk.nextNode(); n; n = walk.nextNode()) { const t = n.nodeValue.trim(), e = n.parentElement; if (!t || !e || e.closest('script,style,noscript') || !vis(e)) continue;
    const g = document.createRange(); g.selectNodeContents(n); const rs = [...g.getClientRects()].filter((r) => r.width > 0); if (!rs.length) continue;
    const r = { left: Math.min(...rs.map((q) => q.left)), right: Math.max(...rs.map((q) => q.right)), top: Math.min(...rs.map((q) => q.top)), bottom: Math.max(...rs.map((q) => q.bottom)) };
    if (r.bottom < 0 || r.top > H || r.right < 0 || r.left > W) continue;
    all.push(t);
    if (e.closest('[aria-hidden=true], .aq-say')) continue;  // (.aq-say is for a screen reader alone)
    if (r.right > W + 1 || r.left < -1) { let s = e; while (s && !(s.scrollWidth > s.clientWidth + 1 && /auto|scroll/.test(getComputedStyle(s).overflowX))) s = s.parentElement; if (!s) out.cut.push('past the side: ' + t.slice(0, 60)); }
    for (let b = e, i = 0; b && i < 3; b = b.parentElement, i++) { const s = getComputedStyle(b); if (b.clientWidth <= 1 && b.clientHeight <= 1) break;  /* for a screen reader alone, as .sr-only is */ if (/hidden|clip/.test(s.overflowX) && b.scrollWidth > b.clientWidth + 1 && b.clientWidth > 0) { const q = b.getBoundingClientRect(); if (r.right > q.right + 1) { out.cut.push((s.textOverflow === 'ellipsis' ? 'ends in dots: ' : 'cut off: ') + t.slice(0, 60)); break; } } } }
  out.words = all.join(' ').replace(/\s+/g, ' ');
  for (const w of words) { const m = new RegExp('(^|[^a-z])(' + w + ')(?![a-z])', 'i').exec(out.words); if (m) out.bad.push(m[2] + ' in "' + out.words.slice(Math.max(0, m.index - 25), m.index + m[0].length + 25) + '"'); }
  const s = document.scrollingElement; if (s.scrollWidth > W + 1) out.scroll = `the page is ${s.scrollWidth} wide on a screen of ${W}`;
  if (scrollX || (window === top && scrollY)) out.scroll = 'the whole page has moved';
  return out; }"""
# Never on a screen of ours (row 9.4 and the words checklist). In an app of ours some are ordinary words, so there they are only written down.
NEVER = ['app builder', 'app maker', 'builder', 'generator', 'hand-made', 'install(ed|ing)?', 'downloads?', 'published?', 'export(ed)?', 'previews?', r'\d+ lines?', 'lines? (of code|written)', 'being written', 'builds itself', 'rewrite it', 'start building', 'beta', 'test(er|ers|ing)?',
         'coming soon', 'app library', 'trending', 'for life', 'never lose', 'website', 'web ?page', 'browser', 'julian', 'link code', 'home screen', 'app store', 'play store', 'android', 'chatgpt', 'openai', 'undefined', 'null', 'NaN', r'\[object']


def ask(o=None):
    """Tells the stand-in for our app writer how to behave, or (with nothing) asks what has happened."""
    r = urllib.request.Request(OURS + '/test', data=json.dumps(o).encode() if o is not None else None)
    return json.loads(urllib.request.urlopen(r, timeout=30).read())


def until(so, ms=20000, every=0.15):
    end = time.time() + ms / 1000
    while time.time() < end:
        if so(): return True
        time.sleep(every)
    return bool(so())


class Stuck(Exception):
    """The walk cannot go on: something a person would tap is not there."""


# What was done last, for a walk that stops: taps, words and pages, with what they were on.
DID = """if (window === top) { const did = (what) => { try { const l = JSON.parse(sessionStorage.getItem('__did') || '[]'); l.push(Math.round(performance.now()) + ' ' + what); sessionStorage.setItem('__did', JSON.stringify(l.slice(-14))); } catch {} };
  did('opened ' + location.hash);
  for (const k of ['pointerdown', 'pointerup', 'click', 'input', 'focusin', 'focusout', 'hashchange']) addEventListener(k, (e) => did(k + ' ' + (e.target === window ? location.hash : (e.target.tagName + '.' + (e.target.getAttribute?.('class') || '')).slice(0, 30) + (/click|down/.test(k) ? ' in ' + [...document.querySelectorAll('*')].filter((x) => x.contains(e.target)).slice(-5, -1).map((x) => x.tagName + '.' + (x.getAttribute('class') || '')).join(' ') + ' boxes ' + [...document.querySelectorAll('textarea')].map((x) => x.value.slice(0, 9) + '|' + x.isConnected).join() + ' vt ' + document.documentElement.dataset.vt : '')) + (k === 'input' ? ' ' + String(e.target.value).slice(0, 12) : '')), true); }"""


class Phone(N.Phone):
    """One phone with the app fresh out of the shop. `net`: what a look-up or a question to Claude is answered with ((kind, body) -> a
    dict, None for no answer). `may`: False, and the phone has said no to the camera and to notes. `place`: what it says to "where am I"."""

    def __init__(self, k, size, dark=False, calm=False, big=False, may=True, place=None, late=0, net=None, web='', signal=True, planted=None):
        self.k, self.engine, self.name, self.size, self.web = k, k.engine, size, SIZES[size], web
        self.site = f'{SITE}/web/index.html{web}' if web else f'{SITE}/ios/index.html'
        self.net, self.up, self.popups, self.sent, self.strangers, self.held = net or answers, signal, [], [], [], []
        self.ctx = k.browser.new_context(viewport={'width': self.size[0], 'height': self.size[1]}, has_touch=True, color_scheme='dark' if dark else 'light', reduced_motion='reduce' if calm else 'no-preference', service_workers='block', **({'is_mobile': True, 'device_scale_factor': 2} if k.engine == 'chromium' else {'device_scale_factor': 2}))
        for s in [REAL] + ([] if web else [N.PHONE, PLACE % json.dumps(place or {'error': 'denied'})]) + [FETCH % (late, OURS)] + ([BIG] if big else []) + ([] if may else ['if (window === top) window.__may = false;']) + ([] if signal else ['if (window === top) window.__online = false;']):
            self.ctx.add_init_script(s)
        self.ctx.route('**/*', self.answer)
        self.ctx.add_init_script(DID)
        self.page = self.ctx.new_page()
        self.page.set_default_timeout(25000)
        self.cdp = self.ctx.new_cdp_session(self.page) if k.engine == 'chromium' else None
        if self.cdp:
            top, foot = SAFE[size]
            self.cdp.send('Emulation.setSafeAreaInsetsOverride', {'insets': {'top': top, 'topMax': top, 'bottom': foot, 'bottomMax': foot, 'left': 0, 'leftMax': 0, 'right': 0, 'rightMax': 0}})
        self.ctx.on('page', lambda p: p != self.page and self.popups.append(p))
        self.wrong = []
        self.page.on('pageerror', lambda e: self.wrong.append(str(e)[:200]))
        self.page.on('dialog', lambda d: (self.wrong.append(f'a box of the browser: {d.message[:80]}'), d.dismiss()))
        if planted: self.plant2(planted)
        else: self.page.goto(self.site)
        k.phones.append(self)

    def plant2(self, things):
        """Things on the phone before it opens, where a walk is not about how they got there."""
        self.page.goto(self.site.split('?')[0].replace('index.html', 'privacy.html'))
        jobs = [[a, b] for a, b in things.items()]
        self.page.evaluate(N.STORE, jobs)
        if not self.web: self.page.evaluate("(jobs) => localStorage.setItem('__files', JSON.stringify(Object.fromEntries(jobs.map(([k, v]) => [encodeURIComponent(k) + '.json', JSON.stringify(v)]))))", jobs)
        self.page.goto(self.site)

    def answer(self, route):
        u = route.request.url
        if u.startswith((SITE + '/', 'data:', 'blob:')): return route.continue_()
        if u.startswith(OURS + '/'): return route.continue_() if self.up else route.abort('internetdisconnected')
        if '/functions/v1/' not in u:
            self.strangers.append(u)
            return route.abort('internetdisconnected')
        which = u.rsplit('/', 1)[1].split('?')[0]
        try: b = json.loads(route.request.post_data or '{}')
        except Exception: b = {}
        self.sent.append((which, b))
        r = self.net(which, b) if self.up else None
        if r is None: return route.abort('internetdisconnected')
        try: route.fulfill(status=r.pop('status', 200) if isinstance(r, dict) else 200, content_type='application/json', headers={'access-control-allow-origin': '*'}, body=json.dumps(r))
        except Exception: pass  # the page has gone

    # ---- what a finger does

    def signal(self, on):
        """The phone's own signal, and with it every line that is open."""
        self.up = on
        ask({'off': not on, **({} if on else {'hangup': True})})
        self.page.evaluate("(on) => { window.__online = on; window.dispatchEvent(new Event(on ? 'online' : 'offline')); }", on)

    def on(self, name, where=None, exact=True):
        """A button, link or switch by its name, on the sheet that is open or else on the screen."""
        root = where or ('.k-sheet >> nth=-1' if self.page.locator('.k-sheet').count() else '#app')
        box = self.page.locator(root)
        for role in ('button', 'link', 'switch', 'textbox'):
            x = box.get_by_role(role, name=name, exact=exact)
            if x.count(): return x.first
        return box.get_by_text(name, exact=exact).first

    def tap(self, name, where=None, exact=True, wait=700, frame=None):
        x = (frame or self.page).locator(where).first if where and name is None else self.on(name, where, exact)
        try: x.click(timeout=15000)
        except Exception as e: raise Stuck(f'cannot tap "{name or where}" at {self.page.evaluate("location.hash")}, where it says "{self.text()[:160]}"; before that: {self.page.evaluate("sessionStorage.getItem('__did')")}; {" ".join(str(e).split())[:120]}')
        self.wait(wait)

    def has(self, what, ms=0):
        """Whether these words, or this selector, are on the screen."""
        css = re.match(r'^[.#\[]', what)
        if ms: until(lambda: self.has(what), ms)
        return self.page.locator(what).first.is_visible() if css and self.page.locator(what).count() else False if css else flat(what) in self.text('body')

    def text(self, sel='#app'):
        return flat(' '.join(self.page.locator(sel).all_inner_texts()))

    def toast(self, ms=4000):
        until(lambda: self.page.locator('.k-toast').count(), ms)
        return self.text('.k-toast') if self.page.locator('.k-toast').count() else ''

    def put(self, key, value): self.page.evaluate(N.STORE, [[key, value]])

    def read(self, key):
        if self.web: return self.page.evaluate(N.STORE, [[key, None]])[key]
        return self.page.evaluate("(k) => JSON.parse(JSON.parse(localStorage.getItem('__files') || '{}')[encodeURIComponent(k) + '.json'] || 'null')", key)

    def reopen(self):
        """Swiped away and opened again from its icon."""
        self.page.goto('about:blank')
        self.page.goto(self.site)
        self.page.wait_for_selector('.scr:visible')

    where, drive = S.Phone.where, S.Phone.drive

    def app(self, ms=25000):
        """The open app's own page."""
        self.page.wait_for_selector('.ap-frame.is-loaded', timeout=ms)
        self.wait(700)
        return self.inner()

    def allow(self):
        """The yes to the AI, said under You rather than in the middle of something."""
        self.page.evaluate("location.hash = '#/you'")
        self.wait(900)
        self.tap('AI permission')
        self.tap('I agree')

    def tips(self, f):
        """An app's first tips, read to the end as a person does. Says what they said."""
        said = []
        for _ in range(8):
            t = f.locator('everything-tips .tip')
            if not until(lambda: t.count() and t.first.evaluate("(e) => +getComputedStyle(e).opacity > 0.98 && getComputedStyle(e).visibility !== 'hidden'"), 1500): break
            said.append(flat(t.locator('.say').inner_text()))
            t.locator('.next').click()
            self.wait(600)
        return said

    def ready(self, model, tips=True):
        """One of our own apps, from the list, opened with a tap."""
        self.page.evaluate("location.hash = '#/ready'")
        self.page.wait_for_selector('.rd-row')
        self.wait(600)
        if not self.page.locator(f'.rd-row[data-model="{model}"]').count(): self.tap(None, '.rd-all', wait=400)
        self.tap(None, f'.rd-row[data-model="{model}"]', wait=300)
        f = self.app()
        if tips: self.tips(f)
        return f

    def press(self, f, name, wait=900, exact=True):
        """A control inside the open app, by the name on it."""
        for role in ('button', 'tab', 'link', 'radio', 'switch', 'checkbox'):
            x = f.get_by_role(role, name=name, exact=exact)
            if x.count(): break
        else: x = f.get_by_text(name, exact=exact)
        try:
            try: x.first.click(timeout=4000)
            except Exception:
                self.tips(f)  # one that came late, on a busy machine, lies over it
                x.first.click(timeout=9000)
        except Exception as e: raise Stuck(f'cannot tap "{name}" in the app: {" ".join(str(e).split())[:700]}')
        self.wait(wait)

    def left(self):
        """What a tap opened outside the app: the addresses of new windows, and where our page itself went."""
        return [p.url for p in self.popups] + self.strangers

    # ---- the first minute, the way everybody has to go

    def grow(self, band='18 or over'):
        self.page.wait_for_selector('.age')
        self.tap(band)
        self.tap('Yes, that is right')
        self.page.wait_for_selector('.h-start, .rd')
        self.wait(900)

    def write(self, words=WISH):
        """Into the box on the first screen, as a person does it: a tap in it first, and then the words. (Playwright's `fill` gives the box its place and its
        words in one breath, which no phone does: on a slow machine Safari's engine then drew the box as it was before the words, and they were gone.)"""
        self.page.click('.h-start .h-box')
        self.page.wait_for_selector('.h-start.is-typing')
        self.page.fill('.h-start .h-box', words)

    def wish(self, words=WISH, agree='I agree'):
        self.page.wait_for_selector('.h-start .h-box')
        self.write(words)
        self.wait(300)
        self.tap('Make it', wait=1200)
        if agree and self.has('.k-consent', 6000): self.tap(agree)


def answers(which, b):
    """What our server says to everything but the app writer."""
    if which == 'net':
        if b.get('kind') != 'web': return {'ok': True, 'data': {'items': [{'name': 'Chicken salad', 'kcal': 420, 'p': 35, 'c': 18, 'f': 22}]} if b.get('kind') == 'food' else 'Here is an answer from the stand-in.'}
        return {'ok': True, 'data': None}
    if which == 'report': return {'ok': True, 'id': 7}
    return {'ok': True}


class Kit:
    """One walk on one phone: its pictures, its numbers, and what was found."""

    def __init__(self, browser, engine, walk, part, size, dark):
        self.browser, self.engine, self.walk, self.part, self.size, self.dark = browser, engine, walk, part, size, dark
        self.n, self.found, self.stops, self.phones, self.at = 0, [], [], [], None

    def phone(self, **o):
        w = Phone(self, self.size, dark=self.dark, **o)
        self.at = w
        return w

    def fault(self, what, name=''):
        line = f'{self.walk}-{self.part}, {self.size}, {self.engine}{", dark" if self.dark else ""}{f", {name}" if name else ""}: {what}'
        if line not in self.found:
            self.found.append(line)
            print('  FOUND ' + line, flush=True)

    def must(self, so, what, name=''):
        if not so: self.fault(what, name)
        return so

    def stop(self, name, settle=450, frame=True, ours=True):
        """A screen the walk stops at: a picture, everything on it written down, and the machine's look at it."""
        w = self.at
        w.wait(settle)
        self.n += 1
        file = f'{self.walk}-{self.part}-{self.n:02d}-{name}-{self.size}-{self.engine}{"-dark" if self.dark else ""}.png'
        SHOTS.mkdir(parents=True, exist_ok=True)
        w.page.screenshot(path=str(SHOTS / file))
        seen = w.page.evaluate(LOOK, NEVER)
        if seen['small']:  # a button that is still growing or giving under a press is looked at again when it stands
            w.page.wait_for_timeout(700)  # timing: longer than any press or bounce of ours
            again = w.page.evaluate(LOOK, NEVER)['small']
            seen['small'] = [x for x in seen['small'] if x.rsplit(' ', 1)[0] in [y.rsplit(' ', 1)[0] for y in again]]
        row = {'file': file, 'hash': w.page.evaluate('location.hash'), **seen}
        if frame and w.page.locator('.ap-frame.is-loaded').count():
            try: row['app'] = w.inner().evaluate(LOOK, NEVER)
            except Exception: row['app'] = None
        self.stops.append(row)
        if ours:
            seen['bad'] = [x for x in seen['bad'] if not any(t in x for t in NOW)]
            for key, says in (('small', 'too small for a finger'), ('unnamed', 'a control with no name'), ('cut', 'words cut'), ('bad', 'a word we never use')):
                for x in seen[key]: self.fault(f'{says}: {x}', name)
            if seen['scroll']: self.fault(seen['scroll'], name)
        for e in w.wrong + (w.page.evaluate('window.__errs || []') if not w.web else []):
            if not re.search('service ?worker|view transition', e, re.I): self.fault(f'an error on the page: {e[:160]}', name)  # the test's own, in a sealed frame; and one screen following another closely
        return seen


# ------------------------------------------------------------------------------------------------------------------ the two servers

class Files(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass

    def translate_path(self, path):
        p = path.split('?')[0].split('#')[0]
        for at, folder in (('/ios/', IOS), ('/web/', WEB)):
            if p.startswith(at): return str(folder / p[len(at):])
        return str(IOS / 'nothing')


def serve():
    for d in (IOS, WEB):
        if not (d / 'index.html').exists(): sys.exit(f'no build in {d}: the top of this file says how to make one')
    files = http.server.ThreadingHTTPServer(('127.0.0.1', PORT), Files)
    threading.Thread(target=files.serve_forever, daemon=True).start()
    try: return ask() and None  # one that is still running is used
    except Exception: pass
    p = subprocess.Popen(['node', str(ROOT / 'scripts/hold-check.mjs'), f'--serve={PORT + 1}'], cwd=ROOT, stdout=subprocess.PIPE, text=True)
    if 'listening' not in p.stdout.readline(): sys.exit('the stand-in for our server did not start')
    return p


LOOKS = N.LOOKS + N.QS('a', 'b')
DRAWN = N.DRAWN.replace('</body>', '<p>And under it the last week, one bar for each day, with the best of them in red.</p>' * 12 + '</body>')
CODE = N.CODE.replace('<script>', '<p>One more line of what is in it, so that it takes a while to write.</p>\n' * 60 + '<script>')


def fresh(**o):
    """The stand-in for our app writer as it is on a good day, or with something wrong with it."""
    until(lambda: not ask()['locks'])
    ask({'forget': True, 'texts': {'ask': LOOKS, 'design': DRAWN, 'code': CODE, 'edit': '<!--none-->'}, 'takes': 1200, **o})


# ------------------------------------------------------------------------------------------------------- 5: signal and server trouble

def w5_nosignal(k):
    """No network at the very first open: what is said, what still works, and whether it comes back by itself."""
    fresh(off=True)
    w = k.phone(signal=False)
    w.page.wait_for_selector('.age')
    k.stop('first-open')
    w.tap('Terms of Use')
    k.stop('terms')
    w.tap('Back')
    w.grow()
    k.stop('first-screen')
    k.must(w.has('No connection, so no new app just yet.'), 'the first screen does not say that there is no connection')
    w.page.fill('.h-start .h-box', 'a log for my sourdough starter')
    w.tap('Make it', wait=120)
    k.stop('tapped', settle=60)
    w.wait(1600)
    k.stop('tapped-after')
    k.must(w.page.input_value('.h-start .h-box') == 'a log for my sourdough starter', 'the words they typed went')
    w.tap('See apps that still open')
    k.stop('ready-now')
    w.tap(None, '.rd-row[data-model="water"]', wait=300)
    f = w.app()
    w.tips(f)
    k.stop('water')
    w.press(f, '250 ml', exact=False)
    k.stop('water-used')
    w.tap('Home')
    k.stop('library')
    k.must(not w.has('Make me a'), 'the library offers to make an app with no signal, and does not say that it cannot', 'library')
    if w.has('.p2-share', 1500): w.tap('No thanks')  # the question about sharing comes over the library once
    w.tap('Add an app', '#app')
    k.stop('add-an-app')
    # The signal comes back while they look: the way to make one is there without closing anything.
    w.page.evaluate("location.hash = '#/start'")
    w.wait(900)
    w.signal(True)
    k.must(until(lambda: not w.has('.mg-line'), 9000), 'the signal is back, and the line still says there is none')
    k.stop('signal-back')


def w5_lookups(k):
    """No network, and an app that wants to look something up or to ask Claude."""
    fresh(off=True)
    w = k.phone(signal=False)
    w.grow()
    w.allow()
    f = w.ready('brief')
    w.press(f, "Get today's weather and news", wait=1800)
    k.stop('brief')
    f = w.ready('books')
    w.press(f, 'Add a book')
    f.locator('input:visible').first.fill('middlemarch')
    w.wait(2500)
    k.stop('books')
    f = w.ready('calories', tips=False)
    w.press(f, 'Later')
    w.tips(f)
    w.press(f, 'Log food')
    w.press(f, 'Describe it', exact=False)
    f.locator('textarea:visible, input:visible').first.fill('two eggs on toast')
    w.press(f, 'Work it out', wait=2500)
    k.stop('calories')


def begin(k, w, to='keep', **o):
    """A phone out of the box, a wish, the yes to the AI, and on to where the walk wants to be."""
    w.grow()
    w.wish()
    return w.drive(to, 90000)


def w5_halfway(k):
    """The signal goes half way through a build, stays away, and comes back."""
    fresh(takes=2500)
    w = k.phone()
    begin(k, w, 'opt')
    w.drive('keep')
    until(lambda: any(x[0] == 'code' for x in ask()['ai']))
    w.wait(700)
    w.signal(False)
    k.must(until(lambda: w.has('Waiting for your connection'), 15000), 'the signal has gone half way through a build, and nothing says so')
    k.stop('gone')
    w.drive('wait')
    k.stop('gone-waiting')
    w.wait(9000)
    k.stop('gone-long')
    w.signal(True)
    k.must(until(lambda: not w.has('Waiting for your connection'), 15000), 'the signal is back, and it still says that it waits for it')
    w.drive('app')
    w.app()
    k.stop('made')


def w5_silent(k):
    """The phone has a signal and nothing answers: half way through, and at the start."""
    fresh(takes=2500)
    w = k.phone()
    begin(k, w, 'opt')
    ask({'off': True, 'hangup': True})
    at = w.drive(['lost', 'keep', 'wait'], 60000)
    k.stop('no-answer')
    if at != 'lost':
        until(lambda: w.where() == 'lost', 90000)
        k.stop('no-answer-later')
    print('    it says: ' + w.text('.k-empty')[:300], flush=True)
    if w.has('See apps that still open'):
        w.tap('See apps that still open')
        k.stop('ready-made')
        w.tap('Make it with AI')  # the way back: an iPhone has no other here
        k.stop('and-back')


def w5_slow(k):
    """Every answer 20 seconds late, from the first."""
    fresh()
    w = k.phone(late=20000)
    w.grow()
    k.stop('first-screen')
    until(lambda: w.has('.mg-line'), 15000)
    k.stop('after-eight-seconds')
    w.write()
    w.wait(300)  # timing: why (nobody writes a wish and sends it within one picture; Safari's engine lost that tap)
    w.tap('Make it', wait=600)
    k.stop('tapped')
    w.wait(11000)
    k.stop('tapped-after')
    if w.has('.k-consent'): return
    k.fault(f'with every answer 20 seconds late no app can ever be made: {w.text(".mg-line")}')


def w5_slowbuild(k):
    """The same once the build has begun: what is on the screen while nothing comes."""
    fresh()
    w = k.phone()
    w.grow()
    w.wish(agree='')
    w.page.evaluate('window.__late = 20000')
    w.tap('I agree')
    for s in (3, 9, 18):
        w.wait(3000 if s == 3 else (s - (3 if s == 9 else 9)) * 1000)
        k.stop(f'{s}-seconds')
    w.drive('look', 60000)
    k.stop('looks')
    w.drive('opt', 60000)
    w.drive(['keep', 'wait', 'lost'], 90000)
    k.stop('then')


def w5_full(k):
    """The day's money is spent before they come; then making is paused; then this phone is stopped."""
    fresh(settings={'daily_usd': 0})
    w = k.phone()
    w.grow()
    w.wait(1500)
    k.stop('first-screen')
    told = k.must(w.has('.mg-line'), 'the day is full, and the first screen does not say so: they are asked whether we may send their words to Claude first, and told after')
    w.write()
    w.wait(300)  # timing: why (nobody writes a wish and sends it within one picture; Safari's engine lost that tap)
    w.tap('Make it', wait=1500)
    if not told:
        until(lambda: w.has('.k-consent'), 6000)
        w.tap('I agree')
        until(lambda: w.where() == 'lost', 30000)
        k.stop('full')
        print('    it says: ' + w.text('.k-empty')[:300], flush=True)
        w.tap('See apps that still open')
        k.stop('ready-now')
        w.page.evaluate("location.hash = '#/start'")  # what "Describe my own tool" does there
        w.wait(1200)
    k.stop('first-screen-again')
    k.must(w.has('No more new apps can be made today.'), 'the line by the box does not say that the day is full')
    ask({'settings': {'daily_usd': 50, 'on': False}})
    w.write()
    w.wait(300)  # timing: why (nobody writes a wish and sends it within one picture; Safari's engine lost that tap)
    w.tap('Make it', wait=2500)
    k.stop('paused')
    ask({'settings': {'on': True}, 'answer': {'ping': {'status': 403, 'body': {'ok': False, 'why': 'blocked'}}}})
    w.tap('Make it', wait=2500)
    k.stop('blocked')
    if k.must(w.has('Why?'), 'a phone that is stopped is not told why'):
        w.tap('Why?')
        k.stop('blocked-why')
        w.tap('Carry on')
    ask({'answer': None})
    w.tap('Make it', wait=2500)
    k.stop('and-on')


def w5_fullhalf(k):
    """The day's money runs out between the questions and the writing."""
    fresh()
    w = k.phone()
    begin(k, w, 'opt')
    until(lambda: any(x[0] == 'design' for x in ask()['ai']))
    ask({'settings': {'daily_usd': 0}})
    w.drive('lost', 60000)
    k.stop('lost')
    print('    it says: ' + w.text('.k-empty')[:300], flush=True)
    w.reopen()
    until(lambda: w.where() in ('lost', 'keep', 'wait'), 15000)
    k.stop('opened-again')
    w.tap('Back' if w.page.locator('[aria-label="Back"]').count() else 'Stop')
    k.stop('left')


def w5_away(k):
    """Put in the background in the middle of a build for half a minute, as an iPhone does it: the page stops and its line is gone."""
    fresh(takes=2500)
    w = k.phone()
    begin(k, w, 'opt')
    w.drive('keep')
    until(lambda: any(x[0] == 'code' for x in ask()['ai']))
    ask({'off': True, 'hangup': True})
    w.page.evaluate('__put(true)')
    time.sleep(20)
    ask({'off': False})
    w.page.evaluate('__put(false)')
    w.wait(400)
    k.stop('back-in-front')
    w.drive('app')
    w.app()
    k.stop('made')


def w5_killed(k):
    """Swiped away and opened again from its icon, before anything has been agreed to."""
    fresh(takes=2500)
    w = k.phone()
    w.page.wait_for_selector('.age')
    w.tap('18 or over')
    w.reopen()
    k.stop('at-the-age')
    w.grow()
    w.write()
    w.wait(300)  # timing: why (nobody writes a wish and sends it within one picture; Safari's engine lost that tap)
    w.tap('Make it', wait=1200)
    until(lambda: w.has('.k-consent'), 9000)
    k.stop('the-question')
    w.reopen()
    saw = until(lambda: w.has('still being made'), 2500, 0.05)
    k.stop('opened-again', settle=50)
    k.must(not saw, 'closed while the question about Claude was up: opened again, it says that the app is still being made, and nothing has been agreed to or sent')
    k.must(not [x for x in ask()['sent'] if x[1] not in ('ping', 'drop')], f"something was sent before the yes: {ask()['sent']}")
    if w.has('.k-consent'): w.tap('Not now')
    w.wait(900)
    k.stop('not-now')
    box = w.page.locator('.h-start .h-box, .mk-text')  # "Not now" leads to the list of apps, their words over what was found
    said = w.page.locator('.rd-said')
    k.must(box.count() and box.first.input_value() == WISH or said.count() and said.inner_text() == f'“{WISH}”', 'after "Not now" the words they had typed are gone')


def w5_reopened(k):
    """Swiped away and opened again from its icon at four places of a build, and once it is made."""
    fresh(takes=2500)
    w = k.phone()
    w.grow()
    w.wish()
    until(lambda: w.where() in ('reading', 'look'), 9000)
    w.reopen()
    w.wait(700)
    k.stop('while-it-reads')
    w.drive('opt')
    w.reopen()
    w.wait(700)
    k.stop('at-an-answer')
    w.drive('wait')
    w.reopen()
    w.wait(700)
    k.stop('while-it-is-written')
    w.drive('app')
    w.app()
    k.stop('made')
    w.reopen()
    w.wait(1500)
    k.stop('library')


def w5_change(k):
    """A change to an app, a report and Delete my data, each with the signal gone."""
    fresh(texts={'edit': S.CHANGE})
    w = k.phone(planted={**used('app-ios'), 'ai-ok-3': True, 'terms-ok': dict(N.YES).get('terms-ok'), **one_app()})
    w.page.evaluate("location.hash = '#/t/oldapp1'")
    w.app()
    w.signal(False)
    w.tap('Customise')
    w.page.fill('.cu-sheet textarea', 'make the words green')
    k.stop('change-typed')
    w.tap(None, '.cu-go.is-on')
    w.wait(4000)
    k.stop('change')
    until(lambda: w.where() == 'lost', 60000)
    k.stop('change-later')
    print('    it says: ' + w.text('.k-empty')[:300], flush=True)
    w.page.evaluate("location.hash = '#/t/oldapp1'")
    w.app()
    w.tap('Close')  # Customise is still open, with what they asked for in its box
    w.tap('Settings')
    w.tap('Report this app')
    w.tap('It does not work properly', wait=1500)
    k.stop('report')
    w.tap('Done' if w.has('Done') else 'Not now')
    w.page.evaluate("location.hash = '#/you'")
    w.wait(900)
    w.tap('Delete my data')
    w.page.locator('.k-sheet button', has_text='Delete everything').click(delay=1000); w.wait(2500)
    k.stop('delete')


# ------------------------------------------------------------------------------------------------------- 6: every permission refused

def photo_sheet(k, w, where):
    """Our own photo sheet is up: what it says when the phone has said no to the camera, and that a photo can be chosen all the same."""
    k.must(until(lambda: w.has('Add a photo'), 6000), 'our photo sheet does not open', where)
    k.stop(where + '-sheet')
    k.must(w.has('The camera is off for this app.'), 'the camera is refused, and the sheet does not say so', where)


def w6_camera(k):
    """The camera is off for Everything: three apps that want a photo, and the way on that each has."""
    fresh()
    w = k.phone(may=False)
    w.grow()
    f = w.ready('calories', tips=False)
    w.press(f, 'Later')
    w.tips(f)
    w.press(f, 'Log food')
    w.press(f, 'Snap a photo', exact=False)
    until(lambda: w.has('I agree'), 6000)
    k.stop('calories-claude')
    w.tap('I agree', wait=900)
    photo_sheet(k, w, 'calories')
    with w.page.expect_file_chooser(timeout=15000) as pick: w.tap('Choose a photo', wait=100)
    pick.value.set_files(str(next(iter(sorted((ROOT / 'public/gallery').glob('*')))))) 
    w.wait(2500)
    k.stop('calories-chosen')
    f = w.ready('journal', tips=False)
    print('    journal tips', w.tips(f), flush=True)
    k.stop('journal')


def w6_cameralater(k):
    """The phone's own question comes on the first tap, they say no there, and tap again."""
    fresh()
    w = k.phone()
    w.grow()
    f = w.ready('calories', tips=False)
    w.press(f, 'Later')
    w.tips(f)
    w.press(f, 'Log food')
    w.press(f, 'Snap a photo', exact=False)
    until(lambda: w.has('I agree'), 6000)
    with w.page.expect_file_chooser(timeout=15000): w.tap('I agree', wait=100)
    w.page.evaluate('window.__may = false')  # "Don't Allow", on the phone's own question: its camera screen stays black, and they close it
    w.page.evaluate("document.querySelector('input[capture]').dispatchEvent(new Event('cancel', { bubbles: true }))")
    w.wait(900)
    opened = []
    w.page.on('filechooser', lambda c: opened.append(1))
    w.tap('Take a photo', wait=1200)
    k.stop('tapped-again')
    k.must(w.has('The camera is off for this app.') and not opened, 'said no to the camera a moment ago: the second tap opens the black camera screen again, and nothing says why')


def w6_place(k):
    """Where the phone is, refused in the phone's own question: a run, and a golf shot being measured."""
    fresh()
    w = k.phone()
    w.grow()
    f = w.ready('running')
    w.press(f, 'First 5K', exact=False)
    w.press(f, 'Start')
    w.press(f, 'Start run', wait=1200)
    k.stop('run-our-sheet')
    w.tap('Continue', wait=500)
    print('    it says: ' + w.toast(), flush=True)
    k.stop('run-refused', settle=50)
    w.wait(5000)
    k.stop('run-on')
    f = w.ready('golf')
    w.press(f, 'Play without one')
    w.press(f, 'Start')
    print('    golf tips', w.tips(f), flush=True)
    k.stop('golf-hole')
    f.locator('#pl-meas').click()
    w.wait(1200)
    k.stop('golf-measure')
    if w.has('Continue'): w.tap('Continue', wait=600)
    k.stop('golf-refused', settle=50)
    print('    ' + flat(f.evaluate('document.body.innerText'))[-300:], flush=True)


def w6_placeclosed(k):
    """The same, and our own sheet can't be closed before the phone has asked (30 December 2026)."""
    fresh()
    w = k.phone()
    w.grow()
    f = w.ready('running')
    w.press(f, 'Just log my runs')
    w.press(f, 'Start a run', wait=1200)
    k.stop('our-sheet')
    k.must(not w.has('.k-sheet-head button'), 'our own sheet can be closed, and the phone never asks')
    w.page.mouse.click(200, 40)
    w.wait(600)
    k.stop('still-there')
    k.must(w.has('Continue') and not w.calls('EverythingShell.placeStart'), 'a tap beside our own sheet closed it, or went on by itself')
    w.tap('Continue', wait=600)
    k.must(w.calls('EverythingShell.placeStart'), 'Continue does not lead to the phone\'s own question')


def w6_notes(k):
    """Notes from us, refused by the phone."""
    fresh()
    w = k.phone(may=False)
    w.grow()
    f = w.ready('water')
    w.tap('Settings')
    k.stop('menu')
    w.tap('Daily reminder')
    k.stop('times')
    w.tap('Evening, 20:00', wait=500)
    said_ = w.toast()
    k.stop('refused', settle=50)
    print('    it says: ' + said_, flush=True)
    k.must('Settings' in said_, f'notes are refused, and the way to change it is not said: "{said_}"')


def w6_ai(k):
    """No to the AI, in each kind of thing in an app that wants it: a note, a question, a look-up, a photo."""
    fresh()
    w = k.phone()
    w.grow()
    f = w.ready('calories', tips=False)
    w.press(f, 'Later')
    w.tips(f)
    w.press(f, 'Log food')
    w.press(f, 'Search foods', exact=False)
    f.locator('input:visible').first.fill('porridge')
    w.wait(2200)
    k.stop('look-up')
    w.tap('Close', '.nk', wait=1500)
    k.stop('look-up-no')
    w.press(f, 'Cancel')
    if not f.get_by_role('button', name='Describe it', exact=False).count(): w.press(f, 'Log food')
    w.press(f, 'Describe it', exact=False)
    f.locator('textarea:visible, input:visible').first.fill('two eggs on toast')
    w.press(f, 'Work it out', wait=1800)
    k.stop('question')  # the question itself: they have just tapped for it (26 December 2026)
    w.tap('Not now', wait=1800)
    k.stop('question-no')
    # The yes, and then a no to this one app.
    w.press(f, 'Try again', wait=1500)
    k.stop('again')
    if w.has('I agree'): w.tap('I agree', wait=1500)
    k.must(not w.has('Let Calories ask Claude'), 'one of our own apps is asked about a second time, after the yes to Claude')
    k.stop('this-app')


# --------------------------------------------------------------------------------------------------------------- 7: the pay screens
# Plans are off, and then the iPhone app holds none of this (piece "iphone"). So they are walked on the web build, where a shop that only
# pretends stands in for Apple's, and "Test only, nothing is charged" and "End the test plan" are there and nowhere else.

PAYS = '?i=web-tester&apple=1&pay=1'
NOW = ('Test only, nothing is charged', 'End the test plan', ' page of the NHS, in your browser', 'Open any website but the pages in Sources')  # and two plain words the safety page needs


def shop(k, more='', **o):
    fresh()
    w = k.phone(web=PAYS + more, **o)
    w.page.wait_for_selector('#app .scr')
    w.wait(900)
    return w


def made(k):
    """Back from the first app that was made for them: a ready-made one never counts (row 6.8), so it brings no plans."""
    w = shop(k, planted={**used('web-tester'), **one_app()})
    w.wait(1500)
    return w


def leads(k, w, name, **o):
    """Taps it and says where it leads: a page outside, a sheet, a line at the top, another screen. A button that does nothing is a fault."""
    until(lambda: not w.page.locator('.k-toast').count(), 6000)  # what the last tap said
    look = lambda: (w.page.evaluate('location.hash'), w.page.locator('.k-sheet').count(), len(w.strangers), w.text('#app .scr'))
    was = look()
    w.tap(name, wait=250, **o)
    line = w.toast(1200)
    w.wait(700)
    now = look()
    out = [u for u in w.strangers[was[2]:] if 'posthog' not in u]
    where = f'the page {out[-1]}' if out else f'the sheet "{w.text(".k-sheet h2 >> nth=0")}"' if now[1] > was[1] else f'"{line}"' if line else now[0].replace('#/', '') or 'the library' if now[0] != was[0] else 'the same screen, changed' if now != was else ''
    print(f'    {name}: {where or "NOTHING"}', flush=True)
    k.must(where, f'"{name}" does nothing')
    return where


def w7_first(k):
    """The first app is opened and left: the page before the plans, the plans, every link on them, and a no."""
    w = made(k)
    k.stop('before-the-plans')
    for name in ('Restore purchases', 'Privacy Policy', 'Terms of Use'):
        leads(k, w, name)
        if w.page.locator('.k-sheet').count():
            k.stop('terms')
            w.tap('Close')
    leads(k, w, 'Continue')
    k.stop('plans-yearly')
    w.tap(None, '.pv-big button')
    k.stop('plans-monthly')
    for name in ('Restore purchases', 'Privacy Policy', 'Terms of Use'):
        leads(k, w, name)
        if w.page.locator('.k-sheet').count(): w.tap('Close')
    leads(k, w, 'Not now')
    k.stop('not-now')
    # What is left to somebody who said no.
    w.tap(None, '.h-ban')
    k.stop('their-app')
    leads(k, w, 'Restore purchases')
    leads(k, w, 'See plans')
    k.stop('plans-from-it')
    w.tap('Not now')
    w.page.evaluate("location.hash = '#/ready'")
    w.wait(900)
    w.tap(None, '.rd-row[data-model="budget"]', wait=1500)
    k.stop('ready-now')
    k.must(w.has('.pv'), 'a ready-made app opens after "Not now", while KEEPS says every app waits for a plan: then the words that say which still open (readyOpen in lib/plan.ts) are wrong')


def w7_buy(k):
    """Bought: the page after it, You, Your plan, Restore, Change plan, and Cancel with each of its buttons."""
    w = made(k)
    w.tap('Continue')
    w.tap('Continue', wait=2600)
    k.stop('bought')
    leads(k, w, 'Back to your apps')
    k.stop('library')
    w.tap('You and settings')
    k.stop('you')
    leads(k, w, 'Restore purchases')
    w.tap('Your plan', exact=False)
    k.stop('your-plan')
    leads(k, w, 'Restore purchases')
    leads(k, w, 'Change plan')
    leads(k, w, 'Cancel')
    k.stop('cancel')
    for why in ('It didn\u2019t make what I wanted', 'It costs too much', 'I don\u2019t need it right now', 'Something else'): w.tap(why, wait=150)
    leads(k, w, 'Continue')
    w.tap('Cancel')
    w.tap('Keep my plan')
    k.stop('kept')


def w7_more(k):
    """A second app in their own words: the plans named after it, bought, and on to making it."""
    w = shop(k, planted={**used('web-tester'), 'pay-demo-first': True, 'ai-ok-3': True, 'terms-ok': dict(N.YES).get('terms-ok'), **one_app()})
    w.page.evaluate("location.hash = '#/start'")
    w.wait(900)
    w.write()
    w.wait(300)  # timing: why (nobody writes a wish and sends it within one picture; Safari's engine lost that tap)
    w.tap('Make it', wait=1500)
    k.stop('plans')
    w.tap('Continue', wait=2600)
    k.stop('bought')
    leads(k, w, 'Make it')
    until(lambda: w.where() in ('reading', 'look'), 9000)
    k.stop('making')


def w7_trouble(k):
    """The shop in every kind of trouble: slow, out of reach, empty, a card turned down, a parent asked, buying switched off."""
    for name in ('slow', 'none', 'stop', 'wait', 'fail', 'away', 'shut', 'nofree', 'us', 'fr'):
        w = shop(k, f'&shop={name}', planted={**used('web-tester'), 'pay-demo-first': True, **one_app()})
        w.page.evaluate("location.hash = '#/pay?w=open&t=oldapp1'")
        w.wait(1200)
        if name in ('slow', 'none'): k.stop(name + '-at-once')
        if name in ('none',): until(lambda: w.has('Try again'), 14000)
        if name == 'slow': until(lambda: w.has('£39.99'), 14000)
        if name in ('nofree', 'us', 'fr', 'none'): k.stop(name)
        if name in ('nofree', 'us', 'fr'): continue
        w.tap('Try again' if w.has('Try again') else 'Continue', wait=300)
        line = w.toast(5000)
        print(f'    {name}: "{line}"', flush=True)
        k.stop(name + '-after')
        w.ctx.close()


def w7_states(k):
    """Every way a plan can stand: what the library, the locked app and the plan page say, and where their links go."""
    for name in ('trial', 'trial-off', 'trial-over', 'off', 'lapsed', 'late', 'unpaid', 'refunded', 'stale'):
        w = shop(k, f'&as={name}', planted={**used('web-tester'), 'pay-demo-first': True, **one_app()})
        k.stop(name + '-library')
        w.page.evaluate("location.hash = '#/t/oldapp1'")
        w.wait(1000)
        if w.has('.pl-locked'):
            k.stop(name + '-locked')
            for x in ('Check how you pay', 'Check again', 'Restore purchases'):
                if w.has(x): leads(k, w, x)
        w.page.evaluate("location.hash = '#/pay?w=plan'")
        w.wait(800)
        k.stop(name + '-plan')
        for x in ('Check how you pay', 'Change plan'):
            if w.has(x): leads(k, w, x)
        w.ctx.close()


def w7_iphone(k):
    """The iPhone app while plans are off: no price, no plan, no lock, at any of their addresses."""
    fresh()
    w = k.phone(planted={**used('app-ios'), **one_app()})
    for at in ('', 'pay?w=first', 'pay?w=more', 'pay?w=plan', 't/oldapp1', 'you'):
        w.page.evaluate('(h) => { location.hash = "#/" + h; }', at)
        w.wait(900)
        t = w.text('body')
        k.must(not re.search(r'[£$€]\s?\d|(?<!Meal )(?<!Study )\bplans?\b|purchase|subscri|\bPro\b|unlock|upgrade', t, re.I), f'plans are off, and #/{at} says: {t[:160]}')
    k.stop('you')


def used(code):
    """A phone that has been used: what it was asked at the start has been answered, and nothing else."""
    return {'settings': {'invite': code, 'seen': True, 'help': 'no', 'track': False, 'sound': False, 'age': 'adult' if code == 'app-ios' else ''}, 'device': 'walkerb000000000'}


def one_app():
    return {'tools': [N.tool('oldapp1', 'Words')], 'app:oldapp1': N.app('<h1>Words</h1>' + '<p>A line of it, so that it is as long as a real one.</p>' * 14, '', 'Words')}


# ------------------------------------------------------------------------------------------------------------ 8: everything under You

def to_end(w, sel):
    w.page.evaluate('(s) => { const e = document.querySelector(s); if (e) e.scrollTop = 1e6; }', sel)


def w8_rows(k):
    """Every row that opens something: the safety page, Terms, Content rules, and the two pages on the website."""
    fresh()
    w = k.phone()
    w.grow()
    w.tap('You and settings')
    k.stop('you')
    to_end(w, '.y2 .y2-list')
    k.stop('you-end')
    leads(k, w, 'How your apps are kept safe')
    for i in range(12):
        k.stop(f'safe-{i + 1}')
        if w.page.evaluate("(() => { const e = document.querySelector('.sf-scr .scr-body'); const was = e.scrollTop; e.scrollTop += e.clientHeight - 60; return e.scrollTop === was; })()"): break
    said_ = w.text('.sf')
    k.must(not ('in your browser' in said_ and 'What no app can do Open a website' in said_), 'the page says that an app can open "a page in Sources ... in your browser", and lower down that no app can open a website')
    w.tap('Back')
    for name in ('Terms of Use', 'Content rules'):
        leads(k, w, name)
        k.stop(name.split()[0].lower())
        to_end(w, '.pg-text')
        k.stop(name.split()[0].lower() + '-end')
        w.tap('Back')
        k.must(w.has('AI permission'), f'Back from {name} does not lead to You')
    where = leads(k, w, 'Privacy Policy')
    k.must('juldeli.github.io' in where, f'Privacy Policy leads to {where}')
    where = leads(k, w, 'Help and contact everythingapp4@gmail.com')  # a page of our own since 1 January 2027
    k.must('in=help' in where and 'everythingapp4@gmail.com' in w.text('.pg-text'), f'Help and contact leads to {where}, or does not say where to write')
    w.tap('Back')
    w.tap('Back')
    k.must(w.has('.h-start'), 'Back from You does not lead to where they were')


def w8_switches(k):
    """The three switches, kept when the app is closed and opened, and the yes to the AI given and taken back."""
    fresh()
    w = k.phone()
    w.grow()
    w.tap('You and settings')
    on = lambda n: w.page.get_by_role('switch', name=n).get_attribute('aria-checked')
    for name in ('Share how I use it', 'Buzzes'):
        if on(name) == 'false':  # sharing starts off since 0.92: on first, so that turning it off is what is tested
            w.tap(name)
            if w.has('Yes, share'): w.tap('Yes, share')
            if w.has('Rather not say'): w.tap('Rather not say')
        w.tap(name)
    w.reopen()
    w.wait(600)
    w.tap('You and settings')
    k.stop('off-and-reopened')
    k.must(on('Share how I use it') == 'false' and on('Buzzes') == 'false', 'a switch that was turned off is on again after the app was closed')
    w.tap('AI permission')
    k.stop('ai-question')
    w.tap('Close')
    k.must(on('AI permission') == 'false', 'the question was closed, and the switch is on')
    w.tap('AI permission')
    w.tap('I agree')
    k.stop('ai-on')
    w.tap('AI permission')
    k.stop('ai-off')
    k.must(on('AI permission') == 'false', 'the yes cannot be taken back')
    w.tap('Back')
    w.wish(agree='')
    k.must(until(lambda: w.has('.k-consent'), 9000), 'the yes was taken back, and a wish is sent without asking again')
    k.must(not [x for x in ask()['sent'] if x[1] not in ('ping', 'drop')], 'something was sent after the yes was taken back')


def w8_delete(k):
    """Delete my data on a phone with two apps and a yes to the AI: what is said, and that nothing of theirs is left."""
    fresh()
    w = k.phone()
    w.grow()
    w.allow()
    f = w.ready('water')
    w.press(f, '250 ml', exact=False)
    w.ready('journal')
    w.tap('Home', wait=2500)
    k.stop('library')
    no_thanks(w)
    w.tap('You and settings')
    w.tap('How your apps are kept safe')
    w.tap('Back')
    k.must(w.has('.y2'), 'Back from the safety page does not lead to You')
    k.stop('you')
    w.tap('Delete my data')
    k.stop('delete')
    w.tap('Keep my apps')
    w.tap('Delete my data')
    w.page.locator('.k-sheet button', has_text='Delete everything').click(delay=1000)
    until(lambda: w.has('.h-start'), 15000)
    line = w.toast(2500)
    k.stop('deleted')
    left = w.page.evaluate("async () => { const db = await new Promise((r) => { const q = indexedDB.open('keyval-store'); q.onsuccess = () => r(q.result); }); const a = await new Promise((r) => { const q = db.transaction('keyval').objectStore('keyval').getAllKeys(); q.onsuccess = () => r(q.result); }); db.close(); return [...a, ...Object.keys(JSON.parse(localStorage.getItem('__files') || '{}')).map((x) => decodeURIComponent(x).replace('.json', ''))]; }")
    theirs = sorted({x for x in left if re.match(r'(app|d|tools|ai-ok|build|jobs)', x) and x != 'apps-off'})
    k.must(not theirs, f'after "Delete everything" this is still on the phone: {theirs}')
    k.must(line, 'after "Delete everything" the first screen comes, and nothing says that it was done')


def w8_ages(k):
    """You at 13 to 17 and under 13."""
    for band, name in (('13 to 17', 'teen'), ('Under 13', 'child')):
        fresh()
        w = k.phone()
        w.grow(band)
        k.stop(name + '-first')
        w.tap('You and settings')
        k.stop(name + '-you')
        k.must(not w.has('AI permission'), f'{band}: a switch for the AI, which they have not')
        if name == 'child':
            k.must(not w.has('Share how I use it'), 'under 13 there are switches for things that never happen')
            k.must(not w.sent and not ask()['sent'] and not w.strangers, f'under 13 something was sent: {w.sent[:2]} {w.strangers[:2]}')
        else: k.must(w.page.get_by_role('switch', name='Share how I use it').get_attribute('aria-checked') == 'false', '13 to 17: sharing is on by itself')
        w.tap('Delete my data')
        k.stop(name + '-delete')
        w.ctx.close()


# -------------------------------------------------------------------------- 9: the largest text, VoiceOver, dark mode and Reduce Motion

def making(k, w):
    """Every screen from the first open to an app that has been made, one after another."""
    fresh(takes=2000)
    w.page.wait_for_selector('.age')
    yield 'age'
    w.tap('18 or over')
    yield 'age-right'
    w.tap('Yes, that is right')
    w.page.wait_for_selector('.h-start')
    w.wait(900)
    yield 'first'
    w.write()
    yield 'typed'
    w.tap('Make it', wait=1200)
    until(lambda: w.has('.k-consent'), 9000)
    yield 'question'
    w.tap('I agree')
    w.drive('look')
    yield 'looks'
    w.drive('opt')
    yield 'a-question'
    w.drive('keep')
    yield 'font'
    w.drive('wait')
    yield 'wait'
    w.drive('app')
    w.app()
    yield 'made'
    w.tap('Settings')
    yield 'menu'
    w.tap('Report this app')
    yield 'report'
    w.tap('Something else')
    yield 'report-words'
    w.tap('Close')
    w.tap('Back')
    w.tap('Customise')
    yield 'change'
    w.tap('Close')
    w.tap('Home', wait=2200)
    yield 'library'


def around(k, w):
    """Every other screen of ours, and our sheets over a ready-made app."""
    fresh()
    w.grow()
    w.page.evaluate("location.hash = '#/ready'")
    w.wait(900)
    yield 'ready-now'
    w.tap(None, '.rd-all', wait=600)
    yield 'ready-all'
    f = w.ready('running', tips=False)
    yield 'a-tip'
    w.tips(f)
    yield 'running'
    w.tap('Customise')
    yield 'customise'
    w.tap('Close')
    w.press(f, 'Just log my runs')
    w.press(f, 'Start a run', wait=1200)
    yield 'place'
    w.tap('Continue')  # Apple: nothing but this before its own question
    f = w.ready('water')
    w.tap('Settings')
    yield 'menu'
    w.tap('Daily reminder')
    yield 'reminder'
    w.tap('Close')
    w.tap('Back')
    w.tap('Home', wait=2200)
    yield 'library'
    no_thanks(w)
    options(w)
    yield 'held'
    w.page.keyboard.press('Escape')
    w.wait(500)
    w.tap('You and settings')
    yield 'you'
    w.tap('Delete my data')
    yield 'delete'
    w.tap('Close')
    w.tap('How your apps are kept safe')
    yield 'safe'
    w.tap('Back')
    w.tap('Terms of Use')
    yield 'terms'


def w9_big(k):
    """The phone's text at its very largest, from the first open to a made app."""
    w = k.phone(big=True)
    for name in making(k, w): k.stop(name)
    k.must(w.page.evaluate("document.body.style.getPropertyValue('-webkit-text-size-adjust')") in ('135%', ''), 'the phone\'s larger text is not followed')


def w9_bigrest(k):
    """The phone's text at its very largest, on every other screen."""
    w = k.phone(big=True)
    for name in around(k, w): k.stop(name)


# What still moves with Reduce Motion on: anything that slides, grows or turns. A fade or a colour is what Apple asks for instead.
MOVES = """() => [...new Set(document.getAnimations().filter((a) => a.playState === 'running' && a.effect && a.effect.target).filter((a) => { const f = a.effect.getKeyframes(), t = a.effect.getComputedTiming();
  return t.duration > 90 && f.some((x) => ['transform', 'translate', 'scale', 'rotate', 'left', 'top', 'offsetDistance', 'strokeDashoffset'].some((p) => p in x && x[p] !== f[0][p] )); }).map((a) => (a.animationName || a.transitionProperty || 'made in code') + ' on ' + (a.effect.target.className?.baseVal ?? a.effect.target.className ?? a.effect.target.tagName)))]"""


def w9_dark(k):
    """Dark mode and Reduce Motion, from the first open to a made app."""
    k.dark = True
    w = k.phone(calm=True)
    for name in making(k, w): calm(k, w, name)


def w9_darkrest(k):
    """Dark mode and Reduce Motion, on every other screen."""
    k.dark = True
    w = k.phone(calm=True)
    for name in around(k, w): calm(k, w, name)


def calm(k, w, name):
    k.stop(name)
    for x in w.page.evaluate(MOVES): k.fault(f'Reduce Motion is on, and this moves: {x[:90]}', name)
    if w.page.locator('.ap-frame.is-loaded').count():
        for x in w.inner().evaluate(MOVES): k.fault(f'Reduce Motion is on, and this moves in the app: {x[:90]}', name)


def voice(k, w, name):
    """What VoiceOver would read, in its order: Chrome's own tree of the page, and of the app in its frame."""
    k.stop(name)
    trees = [('ours', w.cdp, {})]
    if w.page.locator('.ap-frame.is-loaded').count():
        f = w.inner()
        try: trees.append(('the app', w.ctx.new_cdp_session(f), {}))
        except Exception:
            ids = lambda t: [t['frame']] + [x for c in t.get('childFrames', []) for x in ids(c)]
            fr = [x['id'] for x in ids(w.cdp.send('Page.getFrameTree')['frameTree'])[1:]]
            if fr: trees.append(('the app', w.cdp, {'frameId': fr[-1]}))
    lines = []
    for whose, cdp, of in trees:
        nodes = cdp.send('Accessibility.getFullAXTree', of)['nodes']
        by = {n['nodeId']: n for n in nodes}
        def down(n, inside=''):
            role, nm = n.get('role', {}).get('value', ''), flat(str(n.get('name', {}).get('value', '')))
            props = {p['name']: p['value'].get('value') for p in n.get('properties', [])}
            if not n.get('ignored') and role not in ('generic', 'none', 'RootWebArea', 'InlineTextBox', 'group', 'paragraph', 'list', 'listitem', 'ListMarker', 'strong', 'emphasis', 'LineBreak', 'Iframe'):
                if role == 'StaticText' and inside: pass  # already said as the name of what it is in
                else: lines.append(f'{whose}: {role} "{nm}"' + ''.join(f' [{p}]' for p in ('disabled', 'hidden') if props.get(p)) + (f' [{props["checked"]}]' if 'checked' in props else ''))
                if role in ('button', 'link', 'switch', 'textbox', 'image', 'img', 'checkbox', 'radio', 'tab', 'slider', 'combobox', 'dialog') and not nm: k.fault(f'VoiceOver finds a {role} with no name in {whose}', name)
            holds = inside or (nm if role in ('button', 'link', 'heading', 'switch', 'tab', 'radio', 'checkbox', 'image', 'img') else '')
            for c in n.get('childIds', []):
                if c in by: down(by[c], holds)
        if nodes: down(nodes[0])
    with (SHOTS / f'voice-{k.size}.txt').open('a') as out: out.write(f'\n=== {k.part} {name}\n' + '\n'.join(lines) + '\n')


def no_thanks(w):
    """The question whether we may count which screens are used comes once, over the library, after the first app (since 23 December 2026)."""
    if w.has('Can we see which', 2500): w.tap('No thanks')


def options(w):
    """The menu of the first card in the library, by the button VoiceOver finds after it ("Options for NAME"): nobody sees it, so it is pressed as VoiceOver does."""
    w.page.locator('.h-opt').first.evaluate('(e) => { e.focus({ preventScroll: true }); e.click(); }')
    w.wait(900)


def w9_held(k):
    """The library says what each app can use, under a held card: so must VoiceOver, which cannot hold one. And the four looks have names."""
    w = k.phone(planted={**used('app-ios'), **one_app()})
    k.must(w.page.locator('.h-opt').first.get_attribute('aria-label') == 'Options for Words', 'no way to the menu of a card for somebody who cannot hold it')
    options(w)
    k.stop('held')
    menu = w.page.evaluate("() => { const m = document.querySelector('.h-hold'), d = m && document.getElementById(m.getAttribute('aria-describedby')); return m && { name: m.getAttribute('aria-label'), said: d ? d.innerText : '', in: document.activeElement === m }; }")
    k.must(menu and menu['name'] == 'Options for Words' and 'Added' in menu['said'] and 'Can keep' in menu['said'] and menu['in'], f'VoiceOver is given {menu}')


def w9_voice(k):
    """VoiceOver's order and names, from the first open to a made app (Chrome's tree; WebKit's cannot be read from outside)."""
    if k.engine != 'chromium': return
    w = k.phone()
    for name in making(k, w): voice(k, w, name)


def w9_voicerest(k):
    """The same on every other screen."""
    if k.engine != 'chromium': return
    w = k.phone()
    for name in around(k, w): voice(k, w, name)


# ------------------------------------------------------------------------------------------------------------------------- all of it

def main():
    walks = {}
    for name, f in list(globals().items()):
        m = re.match(r'^w(\d)_(\w+)$', name)
        if m: walks.setdefault(m.group(1), {})[m.group(2)] = f
    if '--list' in ARGS: return print('\n'.join(f'{n}  {p:12} {flat(f.__doc__)}' for n, all_ in sorted(walks.items()) for p, f in all_.items()))
    only, sizes, modes = said('only', None), said('phone', ['se', 'pro', 'pad', 'turned']), said('mode', ['light'])
    p, found, rows = serve(), [], []
    try:
        with sync_playwright() as pw:
            for engine in said('engine', ['webkit', 'chromium']):
                browser = getattr(pw, engine).launch()
                for n in said('walk', sorted(walks)):
                    for part, f in walks[n].items():
                        if only and part not in only: continue
                        for size in sizes:
                            for mode in modes:
                                t, k = time.time(), Kit(browser, engine, n, part, size, mode == 'dark')
                                try: f(k)
                                except Exception as e:
                                    k.fault('the walk stopped: ' + ' '.join(str(e).split())[:3000])
                                    try: k.stop('STOPPED')
                                    except Exception: pass
                                for w in k.phones:
                                    away = sorted({u for u in w.strangers if not re.match(OUT, u)})
                                    if away: k.fault(f'something else was asked: {away[:3]}')
                                    try: w.ctx.close()
                                    except Exception: pass
                                found += k.found
                                rows += k.stops
                                print(f'{n} {part:12} {size:6} {engine:8} {mode:5} {k.n:3} stops, {len(k.found):3} found, {time.time() - t:4.0f}s', flush=True)
                                SHOTS.mkdir(parents=True, exist_ok=True)
                                (SHOTS / 'walk.json').write_text(json.dumps(rows, ensure_ascii=False, indent=1))
                browser.close()
    finally:
        if p: p.terminate()
    print(f'REVIEWER {len(rows)} screens, {len(found)} found')
    print('EXIT', 1 if found else 0)
    os._exit(1 if found else 0)


if __name__ == '__main__':
    main()
