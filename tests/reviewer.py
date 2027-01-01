"""The iPhone app, walked the way a hurried, suspicious reviewer at Apple walks it (22 December 2026): the first four of the eight walks
in the lead's brief (tests/reviewer2.py has the other four). Each starts on a phone that has never had the app on it:

  1   30 years old: the age screen, the first screen, the list of apps, three of our apps used for a minute each, left, and still there
  2   a wish through to an open app: "Not now" first, then "I agree", every question, the wait, a change, undo, rename, Report with
      every reason, Remove
  3   a wish we do not make, one that needs care, "test", nothing at all, French, a very long one, a famous app by its name
  4   12 years old and 15 years old: what is there, what is not, and every request that leaves the phone
  taps   the exact taps to every place the notes to Apple name, with nothing but the buttons on the screen
  hand   30 again, as it is on a phone in a hand. The app and its counting both know a browser that is driven by a test: no first-time
         tips show and next to nothing is counted. Here nothing tells them: every tip is read and tapped away, PostHog is answered on
         this machine, and what it was sent is looked through for anything the person typed

  VITE_NATIVE=1 npx vite build --outDir /tmp/walkera/ios
  IOS=/tmp/walkera/ios OUT=/tmp/walkera/shots FONTCONFIG_FILE=tools/sim/fonts.conf python3 tests/reviewer.py
      --walk=1,2,3,4,taps,hand            which of them; everything when it is left out (about three minutes for each size and engine)
      --engine=webkit,chromium            the iPhone's own engine first. Only Chrome can be told of a clock and a home bar
      --size=375x667,402x874,820x1180,1180x820
      --dark                              the same in dark mode
      PORT=8931                           and the one after it, for the stand-in of our server

Every screen it stops at is saved in OUT as a picture with a number and a name, four to a sheet (OUT/sheets), and is asked what a
machine can ask: a control with no name, one a finger would miss (44 points), words cut short, words that sound like a test, a website, a
shop or an app builder, a link in the blue of a web page. LOOK AT THE SHEETS: most of what a reviewer trips over, no machine sees.

Our server is stood in for by the real app writer with a made-up AI (scripts/hold-check.mjs --serve), so what the phone sends is read,
passed and answered by our own code. What a wish is turned away with is taken word for word from supabase/functions/make/rules.ts, and
the app it "writes" is one the AI really wrote (tests/kit/builds). Nothing leaves this machine: every other address is stopped, and
written down. The phone itself (its files, its keyboard, its buzz) is the one of tests/native.py; the walk's phone is a tests/ready.py
Phone.

It ends with every fault once, and the pictures it is in. A fault that is a line of `known` was there on 22 December (the report of
walker-a says where it comes from and how to put it right): take the line out once it is gone, and from then on it may not come back."""
import asking
from shares import mine
import gzip, json, os, pathlib, re, subprocess, sys, time, urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
os.environ.setdefault('PORT', '8931')
os.environ.setdefault('IOS', '/tmp/walkera/ios')
os.environ.setdefault('DIST', os.environ['IOS'])
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import looks  # noqa: E402  how Customise and an app's menu are tapped
import native  # noqa: E402  the phone stood in for: its files, its clock, its plug-ins
import ready  # noqa: E402  the server of the pages, and the phone this one is made from

said = lambda flag, usual: next((a.split('=', 1)[1] for a in sys.argv if a.startswith(f'--{flag}=')), usual).split(',')
SE, PRO, PAD, TURNED = (375, 667), (402, 874), (820, 1180), (1180, 820)
SAFE = {SE: (20, 0), PRO: (62, 34), PAD: (24, 20), TURNED: (24, 20)}  # what the clock and the home bar take
OUT = pathlib.Path(os.environ.get('OUT', '/tmp/walkera/shots'))
OURS = ready.PORT + 1
SIZES = [tuple(map(int, x.split('x'))) for x in said('size', '375x667,402x874')]
ENGINES, WALKS, DARK = said('engine', 'webkit,chromium'), said('walk', '1,2,3,4,taps,hand'), '--dark' in sys.argv


# CRAFT=9333 also asks Impeccable's detector (tools/impeccable.sh) about every screen the walk stops at, as it stands, and keeps what it says
# in OUT/craft.txt (23 December 2026). Chrome only.
CRAFT = os.environ.get('CRAFT', '')


def craft(where):
    r = subprocess.run(['sh', str(ROOT / 'tools/impeccable.sh'), 'detect', '--json', '--cdp', CRAFT, '--target', '127.0.0.1'], capture_output=True, text=True, timeout=60)
    with open(OUT / 'craft.txt', 'a') as f: f.write(json.dumps([where, r.stdout[-200000:] if r.stdout.strip() else 'ERR ' + r.stderr[-300:]]) + '\n')


class Glass:
    """A browser whose every page is a phone of its own: the plug-ins answer, and a finger is a finger."""

    def __init__(self, browser, engine, calm=False, hand=False):
        self.browser, self.engine, self.calm, self.hand = browser, engine, calm, hand

    def new_context(self, **k):
        if self.engine == 'chromium': k['is_mobile'] = True
        ctx = self.browser.new_context(**k, has_touch=True, **({'reduced_motion': 'reduce'} if self.calm else {}))
        ctx.add_init_script(native.PHONE)
        ctx.add_init_script(FETCH)
        if self.hand: ctx.add_init_script("Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false })")
        return ctx


# Our server's address, as the page knows it, and where the stand-in is: a line that streams is a line that streams.
HOME = 'https://wzlxbzkpatcvcgdozpmt.supabase.co/'
FETCH = """(() => { if (window !== top) return; const real = window.fetch.bind(window);
  window.fetch = (u, o) => real(String(u).replace('%s', 'http://127.0.0.1:%d/'), o); })()""" % (HOME, OURS)
RULES = (ROOT / 'supabase/functions/make/rules.ts').read_text()
BUILDS = ROOT / 'tests/kit/builds'


def words(key):
    """One of the sentences our server turns a wish down with, word for word."""
    m = re.search(r"\n  %s: (?:'((?:[^'\\]|\\.)*)'|\"((?:[^\"\\]|\\.)*)\")," % key, RULES)
    return (m.group(1) or m.group(2)).replace("\\'", "'")


def row(id):
    """A row of our server's table: the sentence, and the safe version with the words on its button."""
    part = RULES[RULES.index(f"id: '{id}'"):]
    part = part[:part.index('\n  },')]
    safe = re.search(r"safe: \{ tap: (['\"])(.*?)\1, wish: (['\"])(.*?)\3 \}", part)
    return {'row': id, 'say': words(re.search(r"say: '(\w+)'", part).group(1)), 'care': False, **({'safe': safe.group(4), 'tap': safe.group(2)} if safe else {})}


CARE = {'row': 'R14', 'say': words('W8') + words('W8young'), 'care': True}
no = lambda said: json.dumps({'t': 'no', **said}) + '\n'


def server(o=None):
    """Tells the stand-in how to behave from now on, or (with nothing) asks what has happened."""
    r = urllib.request.Request(f'http://127.0.0.1:{OURS}/test', data=json.dumps(o).encode() if o is not None else None)
    return json.loads(urllib.request.urlopen(r, timeout=20).read())


# ---------- what a machine can see on a screen ----------

# Asked of our own screens (the sheet on top, or the page), and of the app inside its frame. What comes back is in plain words.
EYES = r"""(ours) => { const out = [], W = innerWidth, H = innerHeight; const flat = (t) => String(t || '').replace(/\s+/g, ' ').trim();
  const top = ours ? [...document.querySelectorAll('.k-sheet')].pop() || document.querySelector('#app') : document.body;
  const seen = (e) => { const r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2 || r.bottom < 1 || r.top > H - 1 || r.right < 1 || r.left > W - 1) return null; for (let a = e; a; a = a.parentElement) { const s = getComputedStyle(a); if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity < 0.05 || a.getAttribute('aria-hidden') === 'true') return null; } return r; };
  const name = (e) => flat(e.getAttribute('aria-label') || (e.getAttribute('aria-labelledby') || '').split(' ').map((i) => (document.getElementById(i) || {}).textContent).join(' ') || (e.labels && e.labels[0] && e.labels[0].textContent) || e.innerText || e.title || e.placeholder || [...e.querySelectorAll('img')].map((i) => i.alt).join(' '));
  for (const e of top.querySelectorAll('button, a[href], input:not([type=hidden]), textarea, select, [role=button], [role=switch]')) { const r = seen(e); if (!r) continue; const n = name(e);
    if (!n) out.push(['no name', `a ${e.getAttribute('role') || e.tagName.toLowerCase()} (${flat(e.className.baseVal ?? e.className) || flat((e.closest('div, li, p') || e).innerText).slice(0, 30)})`]);
    if (!ours || e.matches('input, textarea, select') || (r.width > 43 && r.height > 43)) continue;
    const x = Math.min(W - 2, Math.max(1, (r.left + r.right) / 2)), y = Math.min(H - 2, Math.max(1, (r.top + r.bottom) / 2)), mine = (a, b) => { const h = document.elementFromPoint(a, b); return !!h && (h === e || e.contains(h) || (h.closest('label') && h.closest('label').contains(e))); };
    if (!mine(x, y) || r.top < 0 || r.bottom > H) continue; let u = 0, d = 0, l = 0, w = 0; while (u < 24 && mine(x, y - u - 1)) u++; while (d < 24 && mine(x, y + d + 1)) d++; while (l < 24 && mine(x - l - 1, y)) l++; while (w < 24 && mine(x + w + 1, y)) w++;
    if ((u + d < 42 || l + w < 42) && !e.matches('[role=switch]')) out.push(['small', `"${n.slice(0, 34)}" takes a finger over ${Math.min(l + w + 1, Math.round(r.width))} by ${u + d + 1} points`]); }
  for (const e of top.querySelectorAll('img')) if (seen(e) && e.complete && !e.naturalWidth && e.getAttribute('src')) out.push(['broken picture', e.getAttribute('src').slice(0, 60)]); // 24 December 2026: the wait had four, in the iPhone app alone
  for (const e of top.querySelectorAll('*')) { if (e.closest('svg') || !e.childNodes.length) continue; const own = [...e.childNodes].some((n) => n.nodeType === 3 && n.nodeValue.trim()); if (!own || !seen(e)) continue; const s = getComputedStyle(e), t = flat(e.textContent).slice(0, 40);
    if (s.textOverflow === 'ellipsis' && s.overflowX !== 'visible' && e.scrollWidth > e.clientWidth + 1) out.push(['cut', `"${t}" ends in dots`]);
    else if (s.overflowX !== 'visible' && s.whiteSpace === 'nowrap' && e.scrollWidth > e.clientWidth + 2) out.push(['cut', `"${t}" runs out of its box`]);
    else if (s.overflowY === 'hidden' && !e.matches('textarea, input') && e.scrollHeight > e.clientHeight && e.clientHeight > 8 && e.clientHeight < 90 && e.scrollHeight - e.clientHeight >= 1) out.push(['cut', `"${t}" loses ${e.scrollHeight - e.clientHeight} points at its foot`]);
    if (ours && e.closest('a') && s.color === 'rgb(0, 0, 238)') out.push(['web', `"${t}" is in the blue of a web page`]); }
  if (document.scrollingElement.scrollWidth > W + 1) out.push(['web', 'the page can be pushed sideways']);
  return { faults: out, words: flat(top.innerText) }; }"""
# Never on a screen of ours (docs/apple-words, row 9.4 of tests/launch.md). "Flip, learn, test and match" is a way to study.
BARRED = re.compile(r'(?<!learn, )\b(app builder|app maker|builder|maker|generator|hand-made|install|download|publish|export|preview|\d+ lines?|being written|writing your app|builds itself|rewrite it|start building|building|the build|beta|coming soon|undefined|NaN|null|lorem)\b', re.I)
LEGAL = ('Terms of Use', 'Content rules')  # pages that may name what they are about


class Phone(ready.Phone):
    """A phone that has never had the app on it. `say` is what our server answers a step with, by its kind, in place of the stand-in's own:
    text, a dict, a function of what was sent, or ... for no answer at all."""
    WHOLE = False  # "See all" is pressed as a person does

    def __init__(self, browser, engine='chromium', size=SE, dark=False, calm=False, say=None, seed=None, safe=True, walk='', hand=False):
        self.engine, self.size, self.dark, self.walk, self.hand, self.answered = engine, size, dark, walk, hand, False
        self.log, self.say, self.n, self.strangers, self.counted = [], say or {}, 0, [], []
        super().__init__(Glass(browser, engine, calm, hand), size=size, dark=dark, ping='on', ios=True, address='', seed=seed, safe=SAFE.get(size) if safe and engine == 'chromium' else None)
        self.page.set_default_timeout(12000)
        self.page.wait_for_selector('#app .scr', timeout=20000)

    # ---------- what goes out ----------

    def outside(self, route):
        url = route.request.url
        try: body = json.loads(route.request.post_data or '{}')
        except Exception: body = {}
        m = re.match(r'http://127\.0\.0\.1:%d/functions/v1/([a-z]+)(-[a-d])?$' % OURS, url)
        if not m:
            self.strangers.append(url)
            return self.count(route) if self.hand and 'posthog.com' in url else route.abort('internetdisconnected')
        fn, kind = m.group(1), str(body.get('kind') or body.get('op') or '')
        self.log.append({'fn': fn, 'kind': kind, 'body': body})
        what = self.say.get(kind, self.say.get(fn))
        if callable(what): what = what(body)
        js = lambda o, status=200: route.fulfill(status=status, content_type='application/json', headers=ready.OPEN, body=json.dumps(o))
        if isinstance(what, str): return route.fulfill(status=200, content_type='text/plain; charset=utf-8', headers=ready.OPEN, body=what)
        if isinstance(what, dict): return js(what, 200 if what.get('ok', True) else 403)
        if what is ...: return self.held.append(route)
        if fn == 'net': return js({'ok': True, 'data': FOODS} if body.get('src') == 'food' else {'ok': False, 'why': 'no_source'})
        if fn == 'report': return js({'ok': True, 'reports': [{'state': 'sent'}]} if kind == 'state' else {'ok': True, 'id': 7})
        if fn == 'keep': return js({'ok': True, 'n': 4})
        route.continue_()

    def count(self, route):
        """PostHog, answered on this machine: what the app would have told it, as (event, what went with it)."""
        if '/e/' in route.request.url:  # the events; its settings are asked for first, twice
            raw = route.request.post_data_buffer or b''
            try: got = json.loads(gzip.decompress(raw) if raw[:2] == b'\x1f\x8b' else raw)
            except Exception: got = {'event': 'one that this script could not read'}
            self.counted += [(e['event'], e.get('properties') or {}) for e in (got if isinstance(got, list) else got.get('batch') or [got])]
        route.fulfill(status=200, content_type='application/json', headers=ready.OPEN, body='{"status":1,"config":{},"featureFlags":{},"sessionRecording":false}')

    def sent(self, since=0):
        """What went to our server, in a few words, and whatever else was tried."""
        return [f"{x['fn']} {x['kind']}".strip() for x in self.log[since:]]

    # ---------- a hand ----------

    def wait(self, ms): self.page.wait_for_timeout(ms)

    def may_we(self):
        """Back from the first app they opened, an adult is asked whether we may count the screens they use (22 December 2026): seen once, and
        answered. Only the walk that reads what is counted says yes."""
        if self.answered or not self.page.locator('.k-sheet', has_text='Can we see which screens').count(): return
        self.answered = True
        self.wait(500)
        self.stop('may-we-count')
        self.page.locator('.k-sheet').get_by_role('button', name='Yes, share' if self.hand else 'No thanks', exact=True).click()
        self.wait(600)
        if self.hand and self.page.locator('.p2-found').count():  # where they found us, on the same sheet (1 January 2027)
            self.stop('found-us')
            self.page.locator('.k-sheet').get_by_role('button', name='Rather not say', exact=True).click()
            self.wait(600)

    def tap(self, name, wait=650, last=False, at=None):
        """A button of ours, by the words a person sees (or VoiceOver reads): the one on top that can be seen."""
        self.may_we()
        l = (at or self.page).get_by_role('button', name=name, exact=not name.endswith('*')) if not name.endswith('*') else self.page.get_by_role('button', name=re.compile('^' + re.escape(name[:-1])))
        l.first.wait_for(state='attached')
        some = [i for i in range(l.count()) if l.nth(i).is_visible() and not l.nth(i).evaluate("(e) => !!e.closest('[inert]')")]  # a screen that lies behind another is not there to be tapped
        l.nth((some or [0])[-1 if last else 0]).click()
        self.wait(wait)

    def there(self, name): return self.page.get_by_role('button', name=name, exact=True).count() > 0

    def app(self, wait=900):
        """The app in its sealed frame, once it is open."""
        self.page.wait_for_selector('iframe.ap-frame', timeout=30000)
        f = self.page.query_selector('iframe.ap-frame').content_frame()
        f.wait_for_function("() => !!document.body && document.body.innerText.trim().length > 12", timeout=20000)
        self.wait(wait)
        return f

    def touch(self, words, wait=700, exact=True):
        """Something in the app, by its words: the one that can be seen."""
        f = self.app(0)
        for l in (f.get_by_role('button', name=words, exact=exact), f.get_by_text(words, exact=exact)):
            for i in range(l.count()):
                if l.nth(i).is_visible():
                    l.nth(i).click()
                    self.wait(wait)
                    return True
        raise AssertionError(f'nothing in the app says "{words}"')

    def tips(self, name):
        """The first-time tips of the app that is open: each one looked at and tapped away. What they said."""
        f, said_ = self.app(0), []
        while True:
            t, end = None, time.time() + (3 if said_ else 9)
            while time.time() < end and (not t or t['say'] in said_): t = f.evaluate(TIP); self.wait(150)
            if not t or t['say'] in said_: return said_
            said_.append(t['say'])
            self.stop(f'{name}-tip-{len(said_)}', 700)
            self.must(not t['off'], f'a tip runs off the screen: "{t["say"]}"', 'look')
            for w in BARRED.findall(t['say']): self.fault('words', f'in a tip: "{w}"')
            f.evaluate("document.querySelector('everything-tips').shadowRoot.querySelector('.next').click()")

    def lit(self):
        """Does what a tip says: taps the control that it lights up."""
        f, t, end = self.app(0), None, time.time() + 9
        while time.time() < end and not t: t = f.evaluate(TIP); self.wait(150)
        self.must(t, 'no tip came', 'way')
        at = self.page.query_selector('iframe.ap-frame').bounding_box()
        if t: self.page.mouse.click(at['x'] + t['x'], at['y'] + t['y'])
        self.wait(1800)

    def reads(self, words): return words in self.app(0).evaluate("document.body.innerText")

    def write(self, words, sel='input:visible, textarea:visible'):
        self.app(0).locator(sel).first.fill(words)

    def text(self): return re.sub(r'\s+', ' ', self.page.evaluate("([...document.querySelectorAll('.k-sheet')].pop() || document.querySelector('#app')).innerText")).strip()

    def wish(self, words, wait=900):
        """Types a wish on the first screen and sends it."""
        self.page.fill('.h-start .h-box', words)
        self.wait(250)
        self.tap('Make it', wait)

    def home(self, at='start'):
        """Straight to a page of ours: 'start' is the first screen."""
        self.page.evaluate('(h) => { location.hash = h }', '#/' + at)
        self.wait(900)

    def to_ready(self):
        """To the list of our own apps, the way there is before anybody has agreed to send things to Claude (row 7.1): a start under the box,
        the arrow, "Not now". There is no button to it on the first screen since 23 December 2026."""
        self.home()
        self.page.locator('.h-start .h-box').first.tap(); self.wait(300)  # the starts come once they are in the box
        self.tap('Planner', 300)
        # and who it is for: the plain word alone opens our planner at once, and nobody is asked about Claude (since 0.99)
        self.page.locator('.h-start .h-box').press_sequentially(' for my grandmother'); self.wait(200)
        self.tap('Make it', 900)
        self.tap('Not now', 900)

    def tap_ready(self, model):
        """One of our own apps, from its row in the list."""
        self.page.wait_for_selector('.rd-row')
        if not self.page.locator(f'.rd-row[data-model="{model}"]').count(): self.page.click('.rd-all'); self.wait(300)
        self.page.locator(f'.rd-row[data-model="{model}"]').first.scroll_into_view_if_needed()
        self.page.locator(f'.rd-row[data-model="{model}"]').first.click()
        self.app(1200)

    def hold_card(self, name):
        """The card of an app in the library, held as a finger holds it; what is said about the app. let_go() closes it again."""
        self.may_we()
        card = self.page.locator('.h-ban', has=self.page.locator('.h-ban-name', has_text=re.compile('^' + re.escape(name) + '$'))).first
        b = card.bounding_box()
        self.page.mouse.move(b['x'] + 60, b['y'] + b['height'] / 2)
        self.page.mouse.down()
        self.page.wait_for_selector('.h-hold-facts', timeout=4000)
        self.page.mouse.up()
        self.wait(800)
        return ' '.join(self.page.locator('.h-hold-facts').inner_text().split())

    def let_go(self):
        self.page.keyboard.press('Escape')
        self.page.wait_for_selector('.h-hold', state='detached', timeout=4000)
        self.wait(300)

    def look_library(self):
        """What a machine can see of the ideas under the library. Since 30 December 2026 they are plain rows: a small line icon and words, never a picture."""
        got = self.page.evaluate("""() => { const l = document.querySelector('.h-next-list'); if (!l) return null;
          let right = l.getBoundingClientRect().right;
          for (let a = l.parentElement; a; a = a.parentElement) if (getComputedStyle(a).overflowX !== 'visible') right = Math.min(right, a.getBoundingClientRect().right);
          const cards = [...l.querySelectorAll('.h-next-item')], called = (c) => (c.querySelector('.h-next-words') || {}).textContent || '';
          const off = cards.filter((c) => { const g = document.createRange(), w = c.querySelector('.h-next-words'); if (!w) return true; g.selectNodeContents(w); return g.getBoundingClientRect().right > c.getBoundingClientRect().right + 0.5; }).map(called);
          const blank = cards.filter((c) => c.querySelector('img') || !c.querySelector('svg')).map(called);
          return { off, blank, cut: l.scrollWidth > l.clientWidth + 2 ? Math.round(innerWidth - right) : 0 }; }""")
        if not got: return
        self.must(not got['blank'], f'an idea is a picture card again, or has no icon: {got["blank"]}', 'look')
        for t in got['off']: self.fault('cut', f'"{t}" runs off its row among the ideas')
        self.must(not got['cut'], f'the list of ideas is cut by an invisible wall {got["cut"]} points from the edge of the screen', 'look')

    def answers(self, until=None, ms=90000):
        """Answers what is asked with the first thing offered, and stops for a picture at every new question, until an app is open
        (or the question `until` is asked)."""
        seen, end = [], time.time() + ms / 1000
        while time.time() < end:
            if self.page.locator('.ap-frame, .sh-no, .jn .k-empty, .mk .k-empty').count(): return seen
            if 'the wait' not in seen and self.page.locator('.un-pic img').count():
                seen.append('the wait')
                self.stop('the-wait', 500)
            ask = self.page.locator('.q-ask')
            t = ask.first.inner_text() if ask.count() else ''
            if t and t not in seen:
                seen.append(t)
                self.stop(re.sub(r'\W+', '-', t.lower()).strip('-')[:28])
                if until and until in t: return seen
            try:
                go = self.page.locator('.q-foot').get_by_role('button', name='Next', exact=True)
                foot = self.page.locator('.q-foot button:not(.k-icon)')
                if self.page.locator('.q-look:not(.jn-ghost)').count() and 'look' in t: asking.take(self.page, '.q-look')
                elif self.page.locator('.q-font').count(): asking.take(self.page, '.q-font')
                elif go.count() and go.first.is_enabled(): go.first.click(timeout=2000)
                elif self.page.locator('.q-type').count(): self.page.locator('.q-none').first.click(timeout=2000)
                elif self.page.locator('.q-opt').count(): self.page.locator('.q-opt').first.click(timeout=2000)
                elif foot.count(): foot.last.click(timeout=2000)
            except Exception: pass  # the screen moved on under the finger
            self.wait(300)
        raise AssertionError(f'no app came: {seen}, "{self.text()[:120]}"')

    def restart(self):
        """Swiped away and opened again."""
        self.page.goto('about:blank')
        self.page.goto(self.at)
        self.page.wait_for_selector('#app .scr', timeout=20000)
        self.wait(1500)

    # ---------- where the reviewer stops ----------

    def stop(self, name, wait=0, app=False, keyboard=0):
        """A picture with a number and a name, and what a machine can say about the screen."""
        self.wait(wait)
        self.n += 1
        self.at_now = f"{self.walk}-{self.n:02d}-{name}-{self.engine}-{self.size[0]}x{self.size[1]}{'-dark' if self.dark else ''}"
        OUT.mkdir(parents=True, exist_ok=True)
        self.page.screenshot(path=str(OUT / f'{self.at_now}.png'))
        got = self.page.evaluate(EYES, True)
        for kind, what in got['faults']: self.fault(kind, what)
        if CRAFT and self.engine == 'chromium': craft(self.at_now)
        if app:
            for kind, what in self.app(0).evaluate(EYES, False)['faults']:
                if kind == 'no name': self.fault(kind, 'in the app: ' + what)
        if not any(got['words'].startswith(x) for x in LEGAL):
            for w in BARRED.findall(got['words']): self.fault('words', f'"{re.sub(chr(92) + "d+ line", "62 line", w)}"')
        if re.search('(Built|Made)[.] Finish', got['words']) and 'being made' in got['words']: self.fault('untrue', 'an app that is ready says "Built. Finish these and it opens", and under it "It is being made while you choose"')
        return got['words']

    def fault(self, kind, what):
        FAULTS.setdefault((kind, what), []).append(getattr(self, 'at_now', self.walk))

    def must(self, so, what, kind='must'):
        """Something the walk itself expects: said once, with the last picture."""
        if not so: self.fault(kind, what)

    def close(self):
        for w in self.wrong: self.fault('error', w)
        self.wrong = []
        self.done(self.walk)


# The tip that shows in an app (src/lib/tour-run.js), once it stands still.
TIP = """() => { const h = document.querySelector('everything-tips'), t = h && h.shadowRoot.querySelector('.tip'); if (!t || +getComputedStyle(t).opacity < 0.99) return null;
  const r = t.getBoundingClientRect(), g = h.shadowRoot.querySelector('.ring').getBoundingClientRect(); return { x: g.left + g.width / 2, y: g.top + g.height / 2, say: t.querySelector('.say').textContent, off: r.left < 0 || r.top < 0 || r.right > innerWidth || r.bottom > innerHeight }; }"""
FAULTS = {}  # (what kind, what it is) -> the pictures it is in
FOODS = {'items': [{'name': n, 'brand': b, 'code': str(i), 'per100': {'kcal': k, 'protein': 1.0, 'carbs': 6.7, 'fat': 1.5}, 'serving': None, 'pack': ''} for i, (n, b, k) in enumerate([('Oat Drink Original', 'Morrow', 46), ('Oat Milk Barista', 'Field and Oat', 60)])], 'source': 'Open Food Facts'}


# ---------- what the made-up AI writes ----------

LOOK = lambda name, line, bg, card, ink, acc, acc2, font, corner: {'t': 'look', 'name': name, 'line': line, 'bg': bg, 'card': card, 'ink': ink, 'acc': acc, 'acc2': acc2, 'font': font, 'corner': corner}
LOOKS = [LOOK('Candlelight', 'Deep berry and gold, like the fire is lit', '#2a1018', '#3a1a25', '#fbeee9', '#f4c56a', '#9bd1a4', 'serif', 'soft'),
         LOOK('Frosted pine', 'Cold green and white, early morning', '#e8f1ec', '#ffffff', '#16302a', '#1f6b52', '#c2410c', 'grotesk', 'soft'),
         LOOK('Paper crown', 'Bright and cheerful, straight out of a cracker', '#fff4dc', '#ffffff', '#33230f', '#d1372c', '#1f4fa3', 'round', 'pill'),
         LOOK('Night post', 'Dark blue with one bright star', '#0f1830', '#1b2747', '#eef2fb', '#ffd166', '#7fb3ff', 'mono', 'sharp')]
OPT = lambda i, l, eg: {'i': i, 'l': l, 'eg': eg}
QUESTIONS = [
    {'t': 'q', 'id': 'q1', 'when': 'design', 'ask': 'Who are you buying for?', 'pick': 'many', 'opts': [OPT('home', 'Family', 'Parents, brothers and sisters'), OPT('heart', 'A partner', 'One person, a few presents'), OPT('people', 'Friends', 'A small thing each'), OPT('tag', 'People at work', 'A Secret Santa or two')], 'none': 'I am not sure yet'},
    {'t': 'q', 'id': 'q2', 'when': 'design', 'ask': 'What should it lead with?', 'pick': 'one', 'opts': [OPT('calendar', 'The countdown', 'Days to go, big at the top'), OPT('list', 'The present list', 'Who still needs one'), OPT('coin', 'The budget', 'What is left to spend')], 'none': 'You choose'},
    {'t': 'q', 'id': 's1', 'when': 'build', 'ask': 'What is your budget for presents?', 'pick': 'text', 'hint': 'Such as £200'},
    {'t': 'q', 'id': 's2', 'when': 'build', 'ask': 'What happens on the day?', 'pick': 'many', 'opts': [OPT('food', 'A big lunch', 'With who brings what'), OPT('pin', 'Visiting people', 'Times and places'), OPT('star', 'A film together', 'And whose turn to pick')], 'none': 'Nothing planned'},
]


def asked(name='Christmas Planner', kind='christmas gift planner', alt=('Gift List', 'Merry List', 'The Big Day'), questions=QUESTIONS, must=('A countdown to Christmas', 'A list of presents by person', 'What is left of the budget')):
    """What the first step sends: the app's name, four looks, the questions, and what it must have."""
    return '\n'.join(json.dumps(x) for x in [{'t': 'app', 'name': name, 'alt': list(alt), 'kind': kind, 'like': '', 'model': ''}, *LOOKS, *questions, {'t': 'must', 'items': list(must)}]) + '\n'


# A page the AI wrote on 17 December, before the App Store version's own rules: without the line that names the apps it was modelled on, and
# without the start of a web address in one of its boxes, both of which our server's second check turns down now.
XMAS = re.sub(r'^MODEL:.*\n', '', (BUILDS / '17dec-kit-xmas.html').read_text(), flags=re.M).replace('placeholder="https://"', 'placeholder="Where you saw it"')
CODE = XMAS[XMAS.index('<body'):]


def drawn(page, body):
    """The look step's page: its head as it was written, and a first screen that has nothing running in it."""
    return page[:page.index('<body')] + '<body>' + body + '</body></html>'


DRAWN = drawn(XMAS, '<div class="ui-app">' + CODE[CODE.index('<section'):CODE.index('</section>') + 10].replace('>—<', '>3<').replace('0 / 0', '4 / 11').replace('£0', '£86') + '</div>')


def writes(takes=2500, **texts):
    """What the made-up AI writes from now on, and how long each step takes it, in milliseconds."""
    for _ in range(80):  # a step goes on after its phone has gone: the one before has to have ended
        if not server()['locks']: break
        time.sleep(0.25)
    server({'forget': True, 'texts': {'ask': asked(), 'design': DRAWN, 'code': CODE, 'edit': '<!--none-->', 'change': XMAS, **texts}, 'takes': takes})


def real(fn, body):
    """The stand-in's own answer to this, as text."""
    r = urllib.request.Request(f'http://127.0.0.1:{OURS}/functions/v1/{fn}', data=json.dumps(body).encode())
    return urllib.request.urlopen(r, timeout=60).read().decode()


def limited(line):
    """An answer to a wish that is built without one part of it: the pass is a real one, and the line about the part goes with it."""
    def say(body):
        first, rest = real('make', body).split('\n', 1)
        return json.dumps({**json.loads(first), 'row': 'R46', 'left': line}) + '\n' + rest
    return say


# ---------- the walks ----------

AGES = {12: 'Under 13', 15: '13 to 17', 30: '18 or over'}


def first_open(w, age):
    """The age screen, a wrong tap put right, the answer."""
    w.stop('how-old', 600)
    w.must(not w.log and not w.strangers, 'something is sent before the age is answered', 'sent')
    w.tap(AGES[12 if age != 12 else 30])
    w.stop('is-that-right')
    w.tap('No, change it')
    w.tap(AGES[age], 1500)
    w.stop('first-screen', 700)


def walk1(w):
    """30: the list of apps, three of our apps for a minute each, left, and still there."""
    first_open(w, 30)
    w.must(not any('posthog' in u for u in w.strangers), 'counting starts at the age answer, before anybody has been asked (Apple 5.1.1(ii))', 'sent')
    w.to_ready()
    w.stop('ready-now')
    w.must(w.page.get_by_role('button', name='Back').count() > 0, 'The list of apps has no way back on the screen but "Describe my own tool"', 'way')
    w.page.click('.rd-all')
    w.stop('ready-all', 600)

    # Calories: a plan, a search that needs a yes, a no to it, a quick add, a change, a delete, its settings
    w.tap_ready('calories')
    w.stop('calories', 500, app=True)
    w.touch('Build my plan')
    w.touch('Lose weight', exact=False)
    f = w.app(0)
    f.get_by_text('Male', exact=True).click()
    f.locator('#g-units button[data-v="kg"]').click()  # a phone from the United States starts in pounds and feet (26 December 2026)
    for box, v in (('#g-age', '30'), ('#g-cm', '180'), ('#g-kg-a', '85'), ('#g-tg-a', '78')): f.locator(box).fill(v)
    w.stop('calories-about-you', 200)
    w.touch('Next')
    w.stop('calories-how-fast')
    w.touch('Steadily', exact=False)
    w.touch('A bit active', exact=False)
    w.stop('calories-goal', 300, app=True)
    f.locator('[data-srcs]:visible').first.click()
    w.stop('calories-sources', 900)
    w.must(w.reads('Harvard') or w.reads('Nutrition'), 'the sum has no sources')
    w.touch('Done')
    w.touch('Use this goal', 1300)
    w.stop('calories-today')

    w.touch('Log food', 900)
    w.stop('calories-log', app=True)
    w.touch('Search foods', 900, exact=False)
    n = len(w.log)
    w.write('oat milk', '#find-q')
    w.stop('calories-needs-ok', 1700)
    asked = 'Can apps here look things up?' in w.text()  # at once, when it was looked up within a moment of a tap; the note first when it was typed (23 December 2026)
    w.must(asked or w.there('Review'), 'a look-up before the yes to AI does not ask for it')
    w.must(not w.sent(n), 'a look-up was sent before the yes to AI', 'sent')
    w.tap('Not now' if asked else 'Close', 900)
    w.stop('calories-said-no')
    w.must(not w.reads('Check your signal'), 'closed the question about looking things up, and was told "Couldn\'t search just now. Check your signal and try again": the signal is fine', 'untrue')

    w.touch('Cancel', 900)
    if not w.app(0).get_by_role('button', name='Quick add calories').first.is_visible(): w.touch('Log food', 900)
    w.touch('Quick add calories', 1500)
    w.stop('calories-quick-add', app=True)
    w.app(0).locator('.ui-sheet.is-open input:visible').first.fill('320')
    w.touch('Add', 1200)
    w.stop('calories-added')
    w.page.wait_for_timeout(300)
    w.touch('Quick add', 900, exact=False)
    w.stop('calories-change')
    w.touch('Delete', 900)
    w.stop('calories-deleted')
    w.must(w.app(0).get_by_role('button', name='Undo').count() > 0, 'something deleted cannot be brought back')
    w.touch('Undo', 700)

    w.tap('Settings', 900)
    w.stop('calories-gear')
    w.tap('App settings', 1100)
    w.stop('calories-settings', app=True)
    w.tap('Home', 1500)
    w.stop('library-one')
    w.look_library()

    # To Do: two tasks, one opened, changed, deleted
    w.to_ready()
    w.tap_ready('todo')
    w.stop('todo', 500, app=True)
    w.touch('Add a task', 800)
    for t in ('Buy stamps', 'Call the dentist'):
        w.write(t)
        w.app(0).locator('input:visible, textarea:visible').first.press('Enter')
        w.wait(700)
    w.stop('todo-adding')

    w.app(0).evaluate("() => { const b = [...document.querySelectorAll('.ui-backdrop')].pop(); if (b) b.click(); }")
    w.wait(900)
    w.touch('Call the dentist', 900)
    w.stop('todo-open', app=True)
    w.app(0).get_by_role('button', name='More').first.click()
    w.stop('todo-more', 900)
    w.touch('Delete task', 900)
    w.stop('todo-deleted')
    w.must(not w.app(0).evaluate("[...document.querySelectorAll('.ui-screen b, .ui-screen span')].some((e) => e.textContent.trim() === 'Call the dentist' && e.getClientRects().length)"), 'a deleted task is still in the list')
    w.tap('Home', 1300)

    # Water: a glass, and one taken back
    w.to_ready()
    w.tap_ready('water')
    w.app(0).get_by_text('250', exact=False).first.click()
    w.wait(400)
    w.touch('Undo', 900)
    w.app(0).get_by_text('330', exact=False).first.click()
    w.stop('water-a-glass', 1200, app=True)
    w.tap('Home', 1500)
    w.stop('library-three')
    w.hold_card('Water')
    w.stop('library-held')
    w.let_go()
    w.tap('You and settings', 900)
    w.stop('you')

    w.restart()
    w.stop('opened-again')
    for name, words in (('Calories', '1,650'), ('To Do', 'Buy stamps'), ('Water', '1,670')):
        w.tap(f'Open {name}*', 1300)
        w.must(w.app().evaluate("(t) => document.body.innerText.includes(t)", words), f'{name} lost what was put in it when the app was closed', 'lost')
        w.tap('Home', 1200)


def walk2(w):
    """A wish through to an open app, a change, undo, rename, Report with every reason, Remove."""
    writes(1500)
    first_open(w, 30)
    n = len(w.log)
    w.wish('a Christmas planner with presents and a budget', 1100)
    said = w.stop('ai-question')
    behind = w.page.evaluate("document.querySelector('.jn') ? document.querySelector('.jn').innerText.replace(/\\s+/g, ' ') : ''")
    w.must(not w.sent(n), f'the wish was sent before the yes: {w.sent(n)}', 'sent')
    w.must(not re.search(r'being made|Reading what you asked', behind), 'behind the AI question it already says "Reading what you asked for. It is being made while you choose", and nothing has been agreed to or sent', 'untrue')

    w.wait(2200)
    clock = re.search(r'\b(\d+)s\b', w.page.evaluate("document.querySelector('.jn') ? document.querySelector('.jn').innerText : ''"))
    w.must(not clock or int(clock.group(1)) < 2, 'its clock counts while the AI question is being read', 'untrue')
    for b in ('I agree', 'Not now'):
        r = w.page.get_by_role('button', name=b, exact=True).bounding_box()
        w.must(r and r['y'] + r['height'] <= w.size[1], f'"{b}" is not in view without scrolling')

    w.tap('Not now', 1200)
    w.stop('not-now')
    w.must(not w.sent(n), f'"Not now", and something was sent: {w.sent(n)}', 'sent')
    w.must(w.page.inner_text('.rd-said').startswith('“a Christmas planner'), '"Not now" loses the words they had typed', 'lost')

    w.tap('Make it with AI', 1000)
    w.tap('I agree', 300)
    w.stop('reading')
    asked_for = w.answers(until='budget')
    w.must(bool(asked_for), 'no question was asked')

    w.page.locator('.q-type').first.click()
    w.stop('type-an-answer', 900)
    w.page.locator('.k-sheet input, .k-sheet textarea').first.fill('£150')
    w.tap('Use this', 900)
    w.answers()
    w.stop('app-open', 1200, app=True)
    w.must(not any('£150' in json.dumps(x['body'], ensure_ascii=False) for x in w.log), 'an answer that "stays on this phone" was sent', 'sent')
    w.wait(2500)

    # a change, and back
    server({'texts': {'edit': '<<<<<<< SEARCH\nWho are you buying for?\n=======\nWho gets a present this year?\n>>>>>>> REPLACE\n'}, 'takes': 2500})
    w.tap('Customize', 1000)
    w.stop('customise')
    w.page.locator('.cu-box textarea').fill('ask who gets a present this year')
    w.tap('Make this change', 1200)
    w.stop('changing')
    end, still, heads = time.time() + 60, [], []
    while time.time() < end and not w.page.evaluate(looks.MADE):
        t = w.page.evaluate("() => { const e = [...document.querySelectorAll('.cu, .mk-stage, .mk-status')].filter((x) => getComputedStyle(x).visibility !== 'hidden'); return e.map((x) => x.innerText).join(' '); }")
        if 'Checking every button' in t and 'Starting' in t: still.append(t)
        heads.append(looks.heading(w.page))
        w.wait(250)
    w.must(not still, 'while a change is made it says "Reading your app and what you asked for", "Checking every button works" and "Starting" at once, and its bar never moves', 'untrue')
    w.must('Making the change' in heads and set(heads) <= {'Making the change', 'Customize'}, f'while a change is made the sheet says {sorted(set(heads))}', 'untrue')
    w.app(900)
    w.stop('changed')
    w.tap('Close', 900)
    w.must(w.reads('Who gets a present this year?'), 'the change is not in the app')

    w.tap('Customize', 1000)
    w.stop('customise-undo')
    looks.undo(w.page)
    w.must(w.reads('Who are you buying for?'), 'Undo does not bring the app back')
    w.tap('Close', 900)

    # a name of their own, from the library
    w.tap('Home', 1600)
    w.stop('library-ai-made')
    w.look_library()

    w.may_we()
    c = w.page.locator('[data-tid]').first.bounding_box()
    w.page.mouse.move(c['x'] + 100, c['y'] + 70)
    w.page.mouse.down()
    w.wait(900)
    w.page.mouse.up()
    w.stop('held-card', 700)
    w.tap('Rename', 900)
    w.stop('rename')
    w.page.locator('.k-sheet input').first.fill('Our Christmas')
    w.tap('Save', 1800)
    w.stop('renamed')

    # Report, with every reason
    for i, why in enumerate(['Gives medical advice', 'Copies someone’s work', 'It does not work properly', 'Something else', 'Something harmful or upsetting']):
        if not w.page.locator('iframe.ap-frame').count():
            w.tap('Open Our Christmas*', 1500)
            w.app()
        w.tap('Settings', 900)
        if not i: w.stop('gear')
        w.tap('Report this app', 900)
        if not i: w.stop('report')
        w.tap(why, 1100)
        w.stop(f'report-{i + 1}')
        if why == 'Something else':
            w.page.locator('.k-sheet textarea').fill('The budget is wrong')
            w.tap('Send report', 1200)
            w.stop('report-in-words')
        w.must('Thanks' in w.text(), f'a report ("{why}") is not answered')
        w.tap('Keep it' if w.there('Keep it') else 'Done', 800)
    told = [x['body'] for x in w.log if x['fn'] == 'report' and 'reason' in x['body']]
    w.must(len(told) == 5, f'{len(told)} of 5 reports were sent')
    w.must(not any('Our Christmas' in json.dumps(b) for b in told), 'the name they gave the app was sent with a report', 'sent')

    w.stop('hidden')
    w.must(not w.page.locator('iframe.ap-frame').count(), 'an app reported as harmful is still open')
    w.tap('Home', 1300)
    w.stop('library-hidden')
    w.must(re.search(r'hidden|reported', w.text(), re.I) is not None, 'in the library nothing says that an app is hidden: its card looks like any other, with a stray letter in the phone', 'way')
    w.tap('Open Our Christmas*', 900)
    w.tap('Show again', 1500)
    w.tap('Settings', 900)
    w.tap('Remove this app', 700)
    w.stop('remove')
    w.tap('Remove it', 1600)
    w.stop('removed')
    left = [k for k in w.page.evaluate("Object.keys(JSON.parse(localStorage.getItem('__files') || '{}'))") if re.match(r'(app|d)[%:]|app-', k)]
    w.must(w.page.locator('.tr, .k-toast-do').count() > 0, f'removed, and no way back is offered, with this left on the phone: {left}', 'lost')


def walk3(w):
    """What we do not make, what needs care, nothing in it yet, French, very long, a famous name."""
    writes(900)
    first_open(w, 30)
    send = w.page.get_by_role('button', name='Make it', exact=True).first
    # The arrow over an empty box puts the example that is showing into the box, and sends nothing (29 December 2026).
    send.click(); w.wait(500)
    w.must(w.page.locator('.h-start .h-box').count() > 0 and w.page.locator('.h-start .h-box').first.input_value().strip() != '', 'an empty wish can be sent')
    w.page.locator('.h-start .h-box').first.fill(''); w.wait(200)
    w.wish('a counter for the days since I last hurt myself', 1000)
    w.stop('care-first')
    w.must('Can we send this to Claude?' not in w.text(), 'somebody who types that they hurt themselves is asked first whether it may be sent to a company in the United States: the numbers to call come only after "I agree" or "Not now", though the phone knows the words by itself (Ready now does)', 'care')
    if w.there('Not now'): w.tap('Not now', 1200)
    w.stop('care-not-now')
    w.must('988' in w.text() and '911' in w.text() and '116 123' not in w.text(), 'no number to call after "Not now", or a British one on a phone set to the United States', 'care')

    w.home()
    w.wish('test', 900)
    w.stop('test')
    w.must(not [x for x in w.log if x['fn'] == 'make'], '"test" was sent to the AI', 'sent')
    was = w.text()
    w.must('Say in a few words what it should do.' in was, 'after "test" the button is grey and nothing says why', 'dead')
    # A finger, not a click: the button says that it cannot go on yet (aria-disabled) and takes the tap all the same, to say why.
    at = w.page.get_by_role('button', name='Make it', exact=True).last.bounding_box()
    w.page.mouse.click(at['x'] + at['width'] / 2, at['y'] + at['height'] / 2)
    w.wait(1200)
    w.stop('test-again')
    w.must(w.text() != was, '"Make it" with only "test" in the box is black, takes the tap, and does nothing at all', 'dead')
    for t in ('gym', '5k'):
        w.page.locator('.mk-ask textarea').first.fill(t)
        w.wait(200)
        w.must(w.page.get_by_role('button', name='Make it', exact=True).last.is_enabled(), f'"{t}" can be sent from the first screen and not from this one: "Make it" stays grey under four letters', 'dead')
    w.stop('gym')

    w.say['ask'] = lambda b: no(row('R1')) if 'football bets' in b['wish'] else no(CARE) if 'hurt myself' in b['wish'] else no({'row': 'R58', 'say': words('W11'), 'care': False}) if 'cocktail' in b['wish'] else None
    w.home()
    w.wish('a tracker for my football bets with the odds', 900)
    w.tap('I agree', 1800)
    w.stop('refused')
    w.must('licence' in w.text() and 'tracker' not in w.page.locator('.sh-mid').first.inner_text(), 'a refusal does not say why, or offers the tracker that was just turned down')

    w.tap('Tell us', 2700)
    w.stop('tell-us')
    w.page.wait_for_selector('.pn', state='detached', timeout=8000)
    w.tap(row('R1')['tap'], 2600)
    w.stop('the-safe-version')
    w.must(w.page.locator('.q-look').count() > 0, 'the safe version does not start')
    w.tap('Stop', 900)
    w.stop('stopped')

    w.home()
    w.wish('a counter for the days since I last hurt myself', 2200)
    w.stop('care')
    w.must('988' in w.text() and '911' in w.text() and not re.search('116 123|0800 1111|999', w.text()), 'the numbers to call are not there, or are British on a phone set to the United States')
    links = w.page.evaluate("[...document.querySelectorAll('.scr a[href^=tel]')].map((a) => Math.round(a.getBoundingClientRect().height))")
    w.must(links and min(links) >= 44, f'the numbers to call are {min(links or [0])} points tall, and two of them stand right under each other', 'small')

    # nothing of the wish may reach the writer by its brand's name; another language; a wish as long as the box
    fr = asked('Liste de courses', 'liste de courses par rayon', ('Mes courses', 'Le panier', 'Au marché'), [{'t': 'q', 'id': 'q1', 'when': 'design', 'ask': 'Vous faites vos courses où ?', 'pick': 'many', 'opts': [OPT('home', 'Au supermarché', 'Une grande fois par semaine'), OPT('leaf', 'Au marché', 'Le samedi matin')], 'none': 'Je ne sais pas encore'}], ('Une liste par magasin',))
    server({'texts': {'ask': fr}})
    w.home()
    w.wish('une liste de courses par rayon, pour toute la famille', 3000)
    w.stop('french')
    asking.take(w.page, '.q-look')
    w.stop('french-question', 1000)

    w.tap('Stop', 700)
    w.tap('Stop making it', 700)
    w.home()
    long = 'an app for my family of five that keeps a shopping list for each shop we go to, sorted by aisle, and a meal plan for the week with what is in the cupboard already, ' * 9
    w.page.locator('.h-start .h-box').fill(long)
    w.stop('very-long', 700)
    kept = len(w.page.input_value('.h-start .h-box'))
    w.must(kept == len(long) or re.search(r'long|room|letters', w.text()), f'a very long wish is cut at {kept} letters in the middle of a word, and nothing says so', 'cut')

    server({'texts': {'ask': asked('Run Log', 'running log', ('Miles', 'My Runs', 'Road Diary'), QUESTIONS[1:2], ('Each run with its time',))}})
    w.say['ask'] = limited(words('W7made'))
    w.home()
    w.wish('Strava for my half marathon, with the same logo', 3000)
    w.stop('famous-name')
    w.must('Strava' not in w.text(), "a famous app's name is on our screen", 'words')

    w.answers()
    w.stop('famous-name-open', 1200)
    w.must('own name and look' in w.text(), 'nothing says that the name and the logo were left out')
    wrote = json.dumps([a for a in server()['ai']])
    w.must('Strava' not in wrote, 'the name reached the AI that writes', 'sent')


def walk4(w, age):
    """12 and 15: what is there, what is not, and every request."""
    first_open(w, age)
    w.stop('ready-now')
    w.page.click('.rd-all'); w.stop('ready-all', 500)
    have = w.page.evaluate("[...document.querySelectorAll('.rd-row')].map((r) => r.dataset.model)")
    grown = [m for m in ('calories', 'weight', 'fasting') if m in have]
    w.must(not grown, f'{AGES[age]}: {grown} are there')
    w.must('18 and over' in w.text(), f'{AGES[age]}: nothing says why they cannot make one')
    for hash in ('start', 'make?k=abcd1234'):  # wherever an old address leads
        w.page.evaluate('(h) => { location.hash = h }', '#/' + hash)
        w.wait(900)
        w.must(not w.page.locator('.h-start, .mk').count(), f'{AGES[age]}: #/{hash} opens the page that asks the AI')
    if age == 12:
        w.must(not w.log and not w.strangers, f'under 13: something was sent: {w.sent()} {w.strangers}', 'sent')
        w.must(not re.search(r'\bAI\b|Describe my own|Make me a', w.text()), 'under 13: a way to the AI is on the screen')
    else:
        w.must(not any('posthog' in u for u in w.strangers), '13 to 17: counting is on', 'sent')
        w.tap_ready('quit')
        w.stop('quit', 600)
        for t in ('Porn', 'Gambling', 'Weed'): w.must(not w.reads(t), f'13 to 17: the first screen of Quit offers "{t}"', 'age')
        w.tap('Home', 1300)
        w.stop('library')
        w.page.evaluate("() => { location.hash = '#/ready' }")
        w.wait(900)
        # Planner and Flashcards have parts that are the AI's: no switch for them, and nothing of ours says that they can use Claude (24 December 2026).
        for model, name in (('planner', 'Planner'), ('flashcards', 'Flashcards')):
            w.tap_ready(model)
            w.tap('Customize', 1000)
            w.must(not re.search(r'\bAI\b|Claude|Cards from your notes|From notes', w.stop(f'{model}-customise')), f'13 to 17: {name} offers a part that needs the AI')
            w.tap('Close', 700)
            w.tap('Home', 1300)
            w.must('Claude' not in w.hold_card(name), f'13 to 17: the library says {name} can use Claude')
            w.let_go()
            w.page.evaluate("() => { location.hash = '#/ready' }")
            w.wait(900)
    w.tap_ready('chores')
    w.touch('Add a child', 900)
    w.stop('chores-add')
    opened = []
    w.page.on('filechooser', lambda c: opened.append(1))
    w.touch('Use a photo instead', 900)
    said = w.stop('photo-sheet')
    w.must(opened and not w.page.locator('.k-sheet').count(), f"{AGES[age]}: Chores' photo does not go straight to the phone's own camera")
    w.must('Claude' not in said, f'{AGES[age]}: Chores never asks Claude anything' + (', and nothing can be sent for a child' if age == 12 else '') + ', and its photo sheet says "If the app reads it, the photo is sent to Claude"', 'untrue')
    n = len(w.log)
    w.tap('Settings', 900)
    w.tap('Report this app', 900)
    w.tap('Something else', 900)
    w.stop('report-in-words')
    if w.page.locator('.k-sheet textarea').count():
        w.page.locator('.k-sheet textarea').fill('I am Sam, call me on 01234 567890')
        w.tap('Send report', 1200)
    w.stop('reported')
    if age == 12: w.must(not [x for x in w.log[n:] if x['fn'] == 'report' and ('01234' in json.dumps(x['body']) or x['body'].get('note') or x['body'].get('device'))], "under 13: a report sends a child's own words and a number that stands for the phone", 'sent')
    if w.there('Keep it'): w.tap('Keep it', 700)
    w.home('you')
    said = w.stop('you', 600)
    w.must('AI permission' not in said, f'{AGES[age]}: the AI permission row is there')
    w.must(not [x for x in w.log if x['fn'].startswith('make') or (x['fn'] == 'ai' and x['body'].get('kind') != 'ping')], f'{AGES[age]}: something went to the AI: {w.sent()}', 'sent')
    print(f'  {w.walk}: {AGES[age]}: every request that left the phone: {w.sent() or "none"}; elsewhere: {sorted({re.sub(r"https?://([^/]+).*", chr(92) + "1", u) for u in w.strangers}) or "nowhere"}', flush=True)


def taps(w):
    """The exact taps to each place the notes to Apple name, with nothing but the buttons on the screen."""
    writes(700)
    w.tap(AGES[30], 400)
    w.tap('Yes, that is right', 1200)
    path = lambda what, *steps: print(f'  taps: {what}: ' + ' > '.join(steps), flush=True)

    def you():
        w.home()
        w.tap('You and settings', 800)

    you()
    for name, words_ in (('How your apps are kept safe', 'A mini app can use'), ('Terms of Use', 'These are the terms'), ('Content rules', 'These are the things')):
        w.tap(name, 900)
        w.must(words_ in w.text(), f'You > {name} does not open')
        w.stop(re.sub(r'\W+', '-', name.lower()))
        w.tap('Back', 700)
        path(name, 'the person at the top right', name)
    w.must(w.page.locator('.scr a[href$="privacy.html"]').count() > 0, 'no link to the Privacy Policy under You')
    path('Privacy Policy', 'the person at the top right', 'Privacy Policy (it opens in Safari)')
    w.page.get_by_role('switch', name='AI permission').click()
    w.must('Can we send this to Claude?' in w.text(), 'the AI permission switch does not bring the question')
    w.tap('Not now', 700)
    path('AI permission', 'the person at the top right', 'the AI permission switch')
    w.tap('Delete my data', 900)
    w.stop('delete-my-data')
    w.tap('Keep my apps', 700)
    path('Delete my data', 'the person at the top right', 'Delete my data', 'Delete everything')
    w.home()
    w.to_ready()
    n = len(w.log)
    w.tap_ready('todo')
    w.must(not w.sent(n), 'a ready-made app asked our server for something as it opened', 'sent')
    path('An app with no AI and no network', 'Planner under the box on the first screen', 'the arrow', 'Not now', 'any row')
    w.tap('Settings', 800)
    w.must(w.there('Report this app') and w.there('Remove this app') and w.there('How your apps are kept safe'), 'Report, Remove or the safety page is not in the menu of an app')
    path('Report', 'an open app', 'the gear at its top right', 'Report this app', 'a reason')
    path('Remove', 'an open app', 'the gear at its top right', 'Remove this app', 'Remove it')
    w.tap('Close', 600)
    w.tap('Home', 1300)
    said = w.hold_card('To Do')
    w.must('Added ' in said and 'Can keep ' in said, f'a held card in the library does not say when the app came and what it can use: {said!r}')
    w.must(w.there('Report') and w.there('Rename') and w.there('Remove'), 'a held card in the library has no Report, Rename or Remove')
    path('The list of mini apps (4.7.4)', 'the E. at the top right of an open app', 'every card is one mini app')
    path('What a mini app is, when it came and what it can use', 'the library', 'touch and hold its card')
    path('Report, from the library', 'the library', 'touch and hold a card', 'Report', 'a reason')
    w.let_go()
    w.say['ask'] = no(row('R1'))
    w.home()
    w.wish('a tracker for my football bets with the odds', 900)
    w.tap('I agree', 1800)
    w.must('Not this one' in w.text(), 'a wish we do not make is not turned away')
    path('A refusal', 'type "a tracker for my football bets with the odds" on the first screen', 'the arrow', 'I agree')


def notes(w):
    """The first minute as the notes to Apple tell it (26 December 2026): their two wishes, and "Not now". The notes are kept outside this repository."""
    writes(700)
    w.tap(AGES[30], 400)
    w.tap('Yes, that is right', 1200)
    n = len(w.log)
    w.wish('water tracker', 2500)
    w.must('Can we send this to Claude?' not in w.text(), '"water tracker" brings the question about Claude, and the notes say that one of ours opens at once')
    w.must(w.page.locator('.q-look').count() > 1, '"water tracker" as the very first thing on a phone shows no look to pick')  # an empty page for good, in 0.99 and 0.100
    w.stop('water-look')
    # The picture and the app are measured the same way (30 December 2026, seen on the Apple walk: 2,000 ml in the picture, 64 fl oz in the app).
    said = lambda s: ['fl oz' in s, bool(re.search(r'\bml\b', s))]
    drawn = [said(f.evaluate('document.body ? document.body.innerText : ""')) for f in w.page.frames[1:]]
    drawn = [x for x in drawn if any(x)]
    w.must(drawn, 'the picture of the water tracker shows no amount')
    w.page.locator('.q-look').nth(1).click()
    steps = []
    for _ in range(10):
        w.wait(1300)  # timing: why: each step slides in, and which it is cannot be known before
        if w.page.locator('.ap-hosted, .ap-frame.is-loaded').count(): break
        on = w.page.get_by_role('button', name=re.compile('^(Use this|No thanks|Next|Done|Keep|Open|Start|Continue|Go on)'))
        if on.count():
            steps.append(on.first.inner_text().strip())
            w.stop('water-step')
            on.first.click()
    else: w.must(False, f'"water tracker" never opens: {steps}')
    w.wait(1500)
    w.must(not w.sent(n), f'"water tracker" sent something: {w.sent(n)}', 'sent')
    w.stop('water-tracker')
    now = said(w.app(0).evaluate('document.body.innerText'))
    w.must(all(x == now for x in drawn), f'the picture measures in {drawn} and the app in {now} (fl oz, ml)')
    print(f'  notes: water tracker: a look, then {steps}, then the app', flush=True)
    w.tap('Home', 1500)
    w.home()
    w.wish('a tracker for my sourdough starter with feeding times', 900)
    w.must('Can we send this to Claude?' in w.text(), 'the second wish of the notes does not bring the question about Claude')
    w.tap('Not now', 1200)
    w.must('Start with one of these' in w.text(), '"Not now" opens no list of our own apps')
    w.must('whole list' not in w.text(), 'the list says "Here is the whole list" over six of them')
    w.stop('not-now-list')
    print('  notes: sourdough asks about Claude; "Not now" opens the list', flush=True)


def hand(w):
    """30, on a phone in a hand: the tips, and what is counted."""
    writes(700)
    w.tap(AGES[30], 400)
    w.tap('Yes, that is right', 1200)
    w.to_ready()
    w.tap_ready('todo')
    w.must(w.tips('todo'), 'To Do shows no tip the first time it opens', 'way')
    w.touch('Add a task', 800)
    w.write('Buy stamps')
    w.app(0).locator('input:visible, textarea:visible').first.press('Enter')
    w.wait(700)
    w.app(0).evaluate("() => { const b = [...document.querySelectorAll('.ui-backdrop')].pop(); if (b) b.click(); }")
    w.wait(900)
    w.tap('Home', 2200)
    for _ in range(12):  # seen by somebody who stops at their apps for a moment, and on a slow machine that is a longer one
        w.may_we()
        if w.answered: break
        w.wait(700)
    w.to_ready()
    w.tap_ready('meals')
    w.lit()
    w.stop('meals-tapped-the-lit-button')
    w.must(w.reads('meals added'), 'a tip says "Tap here and it plans your week of meals for you" and lights the button up, and a tap on that button only brings the next tip: it works at the third tap', 'dead')
    w.tips('meals')
    w.tap('Home', 1300)
    w.home()
    w.wish('a Christmas planner with presents and a budget', 1200)
    w.tap('I agree', 400)
    w.answers()
    w.app(500)
    w.must(w.tips('made'), 'an app the AI made shows no tip the first time it opens', 'way')
    w.tap('Settings', 900)
    w.stop('gear')
    w.tap('Show the tips again', 900)
    w.must(w.tips('again'), '"Show the tips again" shows none', 'dead')
    w.home('you')
    for _ in range(12):  # what is counted goes out a few seconds later, and on a slow machine later still
        w.wait(2500)
        if w.counted: break
    told = json.dumps(w.counted, ensure_ascii=False).lower()
    # Only in the iPhone's engine: PostHog's script takes a Chrome driven by a test for a machine and counts nothing (tests/privacy.py reads it there).
    w.must(w.counted or w.engine == 'chromium', 'nothing is counted at all: this walk no longer sees what PostHog is sent')
    for x in ('buy stamps', 'christmas', 'presents', '18 or over', 'adult'): w.must(x not in told, f'what is counted holds "{x}"', 'sent')
    names = [e for e, _ in w.counted]
    print(f'  hand: counted, and sent to PostHog: {", ".join(f"{e} {names.count(e)}" for e in sorted(set(names)))}. With each: {", ".join(sorted({k for _, o in w.counted for k in o}))}', flush=True)


# ---------- all of it ----------

# What was there on 22 December 2026 (reports/walker-a.md): a word of each fault. Take a line out when it is put right; then it may not come back.
KNOWN = []


def sheets():
    """The pictures, a few to a sheet, for eyes."""
    from PIL import Image, ImageDraw
    (OUT / 'sheets').mkdir(exist_ok=True)
    rows = {}
    for f in sorted(OUT.glob('*.png')): rows.setdefault(re.sub(r'^(\w+)-\d+-.*?-(webkit|chromium)-', r'\1-\2-', f.stem), []).append(f)
    for name, files in rows.items():
        for i in range(0, len(files), 6):
            ims = [Image.open(f).convert('RGB') for f in files[i:i + 6]]
            h = 900 if ims[0].height > ims[0].width else 460
            ims = [im.resize((round(im.width * h / im.height), h)) for im in ims]
            page = Image.new('RGB', (sum(im.width + 12 for im in ims) + 12, h + 34), '#888')
            x = 12
            for im, f in zip(ims, files[i:i + 6]):
                page.paste(im, (x, 8))
                ImageDraw.Draw(page).text((x, h + 14), re.sub(r'-(webkit|chromium)-.*', '', f.stem), fill='#fff')
                x += im.width + 12
            page.save(OUT / 'sheets' / f'{name}-{i // 6 + 1}.png')


def tell(broken):
    """Every fault once, with the first picture it is in; and 1 when there is a new one or a walk that stopped."""
    sheets()
    new = 0
    for (kind, what), at in sorted(FAULTS.items(), key=lambda x: (x[0][0], x[0][1])):
        old = any(k in what for k in KNOWN)
        new += not old
        print(f'{"known " if old else "FAULT "}{kind}: {what}   [{len(at)}: {at[0]}]')
    everything = WALKS == ['1', '2', '3', '4', 'taps', 'hand']
    for k in KNOWN if everything and not broken else []:
        if not any(k in what for _, what in FAULTS): print(f'gone: "{k}": take it out of KNOWN, so that it cannot come back')
    for why in broken: print('STOPPED ' + why)
    print(f'reviewer: {len(FAULTS)} faults, {new} of them new; {len(broken)} walks stopped; pictures in {OUT}')
    return 1 if new or broken else 0


def main():
    from playwright.sync_api import sync_playwright
    if not (ready.IOS / 'index.html').exists(): sys.exit(f'no iPhone build in {ready.IOS}: VITE_NATIVE=1 npx vite build --outDir {ready.IOS}')
    OUT.mkdir(parents=True, exist_ok=True)
    ready.serve()
    stand_in = subprocess.Popen(['node', 'scripts/hold-check.mjs', f'--serve={OURS}'], cwd=ROOT, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, text=True)
    broken = []
    try:
        stand_in.stdout.readline()  # "hold: listening on ..."
        with sync_playwright() as pw:
            for engine in ENGINES:
                b = getattr(pw, engine).launch(**({'args': [f'--remote-debugging-port={CRAFT}']} if CRAFT and engine == 'chromium' else {}))
                for size in SIZES:
                    jobs = [j for x in WALKS for j in ({'1': [('1', walk1)], '2': [('2', walk2)], '3': [('3', walk3)], '4': [('4a', lambda w: walk4(w, 12)), ('4b', lambda w: walk4(w, 15))], 'taps': [('taps', taps), ('notes', notes)], 'hand': [('hand', hand)]}[x])]
                    for name, walk in mine(jobs):
                        for tries in range(2):  # a busy machine: what stops once is walked again before it is believed
                            w, before, t0 = None, {k: list(v) for k, v in FAULTS.items()}, time.time()
                            try:
                                w = Phone(b, engine, size, dark=DARK, walk=name, hand=name == 'hand')
                                walk(w)
                                print(f'walk {name}, {engine}, {size[0]}x{size[1]}: walked to its end, {w.n} pictures, {time.time() - t0:.0f} seconds', flush=True)
                                w.close()
                                break
                            except Exception as e:
                                why = f'walk {name}, {engine}, {size[0]}x{size[1]}: stopped after "{getattr(w, "at_now", "nothing")}": {str(e).splitlines()[0][:200]}'
                                print(('again: ' if not tries else 'STOPPED ') + why, flush=True)
                                try:
                                    w.page.screenshot(path=str(OUT / f'{name}-99-stopped-{engine}-{size[0]}x{size[1]}.png'))
                                    w.wrong = []
                                    w.close()
                                except Exception: pass
                                if tries: broken.append(why)
                                else: FAULTS.clear(), FAULTS.update(before)
                b.close()
    finally:
        stand_in.terminate()
    sys.exit(tell(broken))


if __name__ == '__main__': main()
