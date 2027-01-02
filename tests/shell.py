"""Four things about the iPhone app's shell (22 December 2026): Apple's own age question beside ours (row 2.4 of tests/launch.md), an
iPad's window (9.1), how many questions a wish gets (60b), and the ready-made apps at each age (7.1), also in the build without the four
health apps (VITE_NO_HEALTH=1, scripts/without-health.mjs).

  VITE_NATIVE=1 npx vite build --outDir /tmp/native-dist
  VITE_NATIVE=1 VITE_NO_HEALTH=1 npx vite build --outDir /tmp/four-dist
  npx vite build --outDir /tmp/web-dist
  python3 tests/shell.py                      (DIST=, FOUR=, WEB= and PORT= to change them; about four minutes)
  python3 tests/shell.py --only=age           age, count, wide, laws, five, four
  python3 tests/shell.py --engine=webkit
  python3 tests/shell.py --shots=DIR          five screens on an iPad, into DIR

The phone is stood in for as in tests/native.py. What Apple's sheet looks like, and whether iOS answers us at all, only a real iPhone
with the right in its signing can show."""
import asking
import functools, http.server, json, os, pathlib, sys, threading, time

argv, sys.argv = sys.argv[1:], sys.argv[:1]
os.environ.setdefault('PORT', '9221')
import native as n  # its phone, its stand-in for our server, its ready answers
import ready        # the laws, as it runs them on our own screens
from playwright.sync_api import sync_playwright

said = lambda flag, usual='': next((a.split('=', 1)[1] for a in argv if a.startswith(f'--{flag}=')), usual)
ONLY, ENGINE, SHOTS = said('only').split(',') if said('only') else None, said('engine', 'chromium'), said('shots')
FOUR = pathlib.Path(os.environ.get('FOUR', '/tmp/four-dist'))
PRO, PAD = (402, 874), (820, 1180)
HEALTH = ('periods', 'pregnancy', 'sleep', 'quit')
bad = []

# The phone has Apple's question too: window.__age is what it says ('error', 'wait' until __answer is called, or the range).
n.PHONE = n.PHONE.replace("P('EverythingShell',", "P('EverythingAge', 'range'), P('EverythingShell',").replace(
    "'EverythingAllows.camera': ", "'EverythingAge.range': async () => { const a = window.__age; if (a === 'error') throw new Error('notAvailable'); if (a === 'wait') return new Promise((r) => { window.__answer = r; }); return a || {}; },\n    'EverythingAllows.camera': ")
assert 'EverythingAge.range' in n.PHONE and "P('EverythingAge'" in n.PHONE, 'the phone in tests/native.py has changed: Apple\'s question is not stood in for'


def fault(where, what):
    bad.append(f'{where}: {what}')
    print(f'  FAULT {where}: {what}', flush=True)


def is_(where, got, want):
    if got != want: fault(where, f'{got}, not {want}')



def new(b, size=PRO, server=None, age=None, site=None, dark=False):
    """A phone with nothing on it yet: the first open."""
    w = n.Phone(b, ENGINE, size, server, dark=dark, **({'site': site} if site else {}))
    if age is not None: w.ctx.add_init_script(f'window.__age = {json.dumps(age)};')
    return w


def close(w, where):
    errs = w.page.evaluate('window.__errs || []')
    if errs: fault(where, 'errors on the page: ' + ' | '.join(errs[:2]))
    if w.strangers: fault(where, 'asked for an address outside: ' + w.strangers[0])
    w.ctx.close()


def answer(w, ours):
    w.page.click(f'button:has-text("{ours}")')
    w.page.click('button:has-text("Yes, that is right")')


kept = lambda w: (w.read('settings') or {}).get('age')
asked = lambda w: len(w.calls('EverythingAge.range'))


# ---------- 2.4: whose answer counts ----------
def p_age(b):
    A, T, U = '18 or over', '13 to 17', 'Under 13'
    cases = [  # what they tapped, what Apple says, what is kept, what we say about it
        (A, {'from': 18}, 'adult', ''), (A, {'from': 13, 'to': 17}, 'teen', 'you are 13 to 17'), (A, {'to': 12}, 'u13', 'you are under 13'),
        (A, {'from': 16, 'to': 17}, 'teen', 'you are 13 to 17'), (A, {'from': 10, 'to': 12}, 'u13', 'you are under 13'),  # a law's own ages
        (T, {'from': 18}, 'teen', ''), (T, {'to': 12}, 'u13', 'you are under 13'), (T, {'from': 13, 'to': 17}, 'teen', ''),
        (A, {}, 'adult', ''), (A, 'error', 'adult', ''), (T, 'error', 'teen', ''), (U, {'from': 18}, 'u13', '')]
    # Apple's question is in the app only when it was built with it (VITE_APPLE_AGE=1, the day it holds the right to ask). Without it ours
    # stands alone, whatever a phone would say, and Apple is never asked (23 December 2026).
    asks = any('EverythingAge' in f.read_text() for f in (ready.IOS / 'assets').glob('*.js'))
    if not asks: cases = [(ours, apples, {A: 'adult', T: 'teen', U: 'u13'}[ours], '') for ours, apples, _, _ in cases[:3] + cases[5:7] + cases[-2:]]
    for ours, apples, want, says in cases:
        where = f'age: {ours}, Apple {apples}'
        w = new(b, age=apples)
        w.page.goto(w.site)
        answer(w, ours)
        w.page.wait_for_function("() => !document.querySelector('.scr.age')", timeout=9000)
        toast = w.page.locator('.k-toast').inner_text() if w.page.locator('.k-toast').count() else ''
        w.wait(900)
        is_(where, kept(w), want)
        if says not in toast or bool(says) != bool(toast): fault(where, f'says "{toast}"')
        is_(where + ', times Apple was asked', asked(w), 0 if ours == U or not asks else 1)
        if want == 'u13':
            if w.sent: fault(where, f'something left the phone: {w.sent[:2]}')
            is_(where + ', the ready-made apps', w.page.locator('.rd-row').count(), 26)
        elif not any(k == 'ai' for k, _ in w.sent): fault(where, 'our server was not asked whether the AI may be used')
        # Never put twice: not on the next start, and not when the age has to be asked again.
        w.page.reload()
        w.page.wait_for_selector('.scr:visible')
        w.wait(500)
        is_(where + ', opened again', (asked(w), w.page.locator('.scr.age').count()), (0, 0))
        close(w, where)
    if not asks: return print(f'age: {len(cases)} answers, and Apple is never asked in this build', flush=True)
    # While Apple's sheet is up there is no age, so nothing leaves; after ten seconds there is a way on, and a late answer still counts.
    where = "age: Apple's sheet is up"
    w = new(b, age='wait')
    w.page.goto(w.site)
    answer(w, A)
    w.wait(2500)
    is_(where, (kept(w) or '', w.sent, w.page.locator('.age .k-slab').count()), ('', [], 0))
    w.page.wait_for_selector('.age button:has-text("Continue")', timeout=12000)
    w.page.click('button:has-text("Continue")')
    w.page.wait_for_selector('.h-start', timeout=9000)
    is_(where + ', gone on', kept(w), 'adult')
    w.page.evaluate("__answer({ to: 12 })")
    w.page.wait_for_selector('.rd-row', timeout=9000)
    n_ = len(w.sent)
    w.wait(1500)
    is_(where + ', and a late "under 13"', (kept(w), w.page.locator('.rd-row').count(), w.sent[n_:]), ('u13', 26, []))
    close(w, where)
    # A phone with an answer from before is not asked anything.
    w = new(b, age={'to': 12}).plant()
    is_('age: answered before this version', (asked(w), kept(w)), (0, 'adult'))
    close(w, 'age: before')
    print(f'age: {len(cases)} pairs of answers, a slow one and an old one', flush=True)


# ---------- 7.1: how many ready-made apps ----------
ROWS = "() => [...document.querySelectorAll('.rd-row')].map((r) => r.dataset.model)"


def shelf(b, age, site=None, **k):
    w = new(b, site=site, server=k.pop('server', None)).plant(settings={'age': age}, hash='ready', **k)
    w.page.wait_for_selector('.rd-row', timeout=9000)
    return w


def p_count(b):
    for age, want in (('adult', 32), ('teen', 29), ('u13', 26)):
        w = shelf(b, age)
        got = w.page.evaluate(ROWS)
        is_(f'count: {age}', (len(got), len(set(got))), (want, want))
        close(w, f'count: {age}')
    print('count: 32 for an adult, 29 at 13 to 17, 26 under 13', flush=True)


# ---------- 9.1: an iPad's window ----------
APPS = [(k + '1', nm, k) for k, nm in (('calories', 'Calories'), ('habits', 'Habits'), ('water', 'Water'), ('todo', 'To Do'), ('budget', 'Budget'))]
BOX = """(q) => { const e = document.querySelector(q); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map(Math.round); }"""
SIZES = [(820, 1180, 2), (1180, 820, 3), (1024, 1366, 2), (1366, 1024, 3), (375, 1180, 1), (507, 1180, 1), (678, 1366, 1)]


def pad(b, size, dark=False):
    return new(b, size, n.Writer(), dark=dark).plant([(i, nm, n.model(k)) for i, nm, k in APPS])


def p_wide(b):
    w = pad(b, PAD)
    for W, H, cols in SIZES:
        where = f'wide: {W}x{H}'
        w.page.set_viewport_size({'width': W, 'height': H})
        w.go('')
        w.wait(500)
        w.page.wait_for_function("() => document.querySelector('.h-bans > .h-ban') && !document.getAnimations().some((a) => a.playState === 'running' && a.effect.target?.closest?.('.h-bans') && a.effect.getComputedTiming().iterations !== Infinity)", timeout=9000)  # they have come to rest
        cards = w.page.evaluate("() => [...document.querySelectorAll('.h-bans > .h-ban')].map((e) => { const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)]; })")
        is_(where + ', cards beside each other', len({c[0] for c in cards}), cols)
        if len({(c[2], c[3]) for c in cards}) != 1: fault(where, f'the cards are not one size: {cards}')
        if min(c[0] for c in cards) != 20 or max(c[0] + c[2] for c in cards) != W - 20: fault(where, f'the cards do not reach from side to side: {cards}')
        side = lambda q: w.page.evaluate(BOX, q)
        bar = side('.h-lib2 .h-footrow')  # the bar and the suggestion button beside it, as one
        if bar[2] > 640 or abs(bar[0] * 2 + bar[2] - W) > 2: fault(where, f'"Make me a..." is at {bar}')
        for hash, q in (('start', '.h-start .h-ask'), ('ready', '.rd-row'), ('you', '.y2 .y2-group')):
            w.go(hash)
            r = side(q)
            if not r or r[2] > 640 or abs(r[0] * 2 + r[2] - W) > 2: fault(where, f'{q} is at {r}: a column of 640 at most, in the middle')
            if w.page.evaluate("() => document.scrollingElement.scrollWidth > innerWidth"): fault(where, f'{hash} is wider than the window')
        w.enter('calories1')
        is_(where + ', the open app', side('.ap-frame')[0::2], [0, W])
        w.page.locator('.ap-hb button').nth(-2).click()
        w.page.wait_for_selector('.pp-box .mn-card')  # its settings are a page since 1 January 2027: a column of 640 as every other
        w.page.wait_for_function("() => Math.abs(document.querySelector('.pp-box').getBoundingClientRect().left) < 0.1")  # it has come in from the side
        w.wait(200)
        r = side('.pp-box .mn-card')
        if r[2] > 640 or abs(r[0] * 2 + r[2] - W) > 2: fault(where, f'the rows of an app\'s settings are at {r}: a column of 640 at most, in the middle')
        w.page.get_by_text('Daily reminder', exact=True).last.click()
        w.page.wait_for_selector('.k-sheet')
        w.page.wait_for_function("() => { const r = document.querySelector('.k-sheet').getBoundingClientRect(), at = r.top + ',' + r.height; window.__same = window.__at === at ? (window.__same || 0) + 1 : 0; window.__at = at; return window.__same > 5 && !document.querySelector('.k-sheet').getAnimations().some((a) => a.playState === 'running' || a.pending); }", polling=50, timeout=9000)  # it stands still: a fixed 450 ms once measured it on its way in a slow cloud, and on 25 December WebKit held the first frame of the move, 40 px low, for 300 ms
        s = side('.k-sheet')
        if W >= 600:
            if s[2] != 540 or abs(s[0] * 2 + s[2] - W) > 2 or abs(s[1] * 2 + s[3] - H) > 3: fault(where, f'the sheet is at {s}, not 540 wide in the middle')
        elif s[2] != W or abs(s[1] + s[3] - H) > 0.6: fault(where, f'the sheet is at {s}: on a narrow window it is the phone\'s own, down to the edge')
        w.page.keyboard.press('Escape')
        w.wait(400)
        if w.page.locator('.pp-box .mn').count(): w.page.keyboard.press('Escape'); w.wait(700)
    # With the keyboard up the box and its button are in view.
    for W, H, up in ((820, 1180, 330), (1180, 820, 420)):
        w.page.set_viewport_size({'width': W, 'height': H})
        w.go('start')
        w.page.locator('.h-start .h-box').click()
        w.keyboard(up)
        for q in ('.h-start .h-ask', '.h-send'):
            r = w.page.evaluate(BOX, q)
            if not r or r[1] < 0 or r[1] + r[3] > H - up: fault(f'wide: {W}x{H}, the keyboard up', f'{q} is at {r}, under it or off the top')
        w.keyboard(0)
    close(w, 'wide')
    print(f'wide: {len(SIZES)} windows, six screens each, and the keyboard up at two', flush=True)


def p_laws(b):
    js, seen = ready.laws_js(), 0
    for W, H, _ in SIZES[:5]:
        for dark in (False, True):
            w = pad(b, (W, H), dark)
            for hash in ('', 'ready', 'start', 'you', 'held', 'page/terms', 'sheet'):
                if hash == 'held':
                    w.go('')
                    w.wait(900)
                    w.page.locator('.h-ban').first.dispatch_event('contextmenu')
                    w.page.wait_for_selector('.h-hold-facts')
                elif hash == 'sheet':
                    w.enter('water1')
                    w.page.locator('.ap-hb button').nth(-2).click()
                else: w.go(hash)
                w.wait(900)
                w.page.evaluate(js)
                for f in w.page.evaluate('() => window.__check()'):
                    # Our strip's last button stands in a capsule: the law measures the button and not the capsule. So on every phone too.
                    if f.startswith('corner | Home |'): continue
                    fault(f'laws: {W}x{H}{", dark" if dark else ""}, {hash or "library"}', f[:230])
                seen += 1
            close(w, 'laws')
    print(f'laws: {seen} screens', flush=True)


# ---------- 60b: how many questions ----------
def nine():
    q = lambda i, when: json.dumps({'t': 'q', 'id': f'q{i}', 'when': when, 'ask': f'Is this question {i}?', 'pick': 'one', 'opts': [{'i': 'star', 'l': 'One', 'eg': ''}, {'i': 'star', 'l': 'Two', 'eg': ''}], 'hint': '', 'none': 'You choose'})
    return n.LOOKS + '\n'.join([q(i, 'design') for i in range(1, 6)] + [q(i, 'build') for i in range(6, 10)]) + '\n' + json.dumps({'t': 'must', 'items': ['A big number']}) + '\n'


class Nine(n.Writer):
    """A server that sends nine questions, whatever it was told."""
    def __call__(self, which, b):
        r = super().__call__(which, b)
        if b.get('kind') == 'ask': self.body = b
        return nine() if b.get('kind') == 'ask' else r


def questions(w):
    n.start(w)
    n.upto(w, '.q-look')
    asking.take(w.page, '.q-look')
    got = []
    for _ in range(12):
        w.wait(700)
        t = next((x for x in [w.page.locator('.q-ask').first.inner_text() if w.page.locator('.q-ask').count() else ''] if 'Is this question' in x), '')
        if not t or t in got: break
        got.append(t)
        w.page.locator('.q-opt').first.click()
    return got


def p_five(b):
    serv = Nine()
    w = new(b, server=serv).plant(hash='start')
    got = questions(w)
    is_('five: asked in the iPhone app', len(got), 5)
    is_('five: what our server is told', serv.body.get('most'), 5)
    close(w, 'five')
    if n.WEB.exists():  # the web link is as it was: up to nine, and nothing said to the server
        serv, site = Nine(), n.SITE.replace('index.html', 'web/index.html')
        w = n.Phone(b, ENGINE, PRO, serv, site=site, phone=False)
        w.ctx.add_init_script("try { localStorage.setItem('ph-off', '1') } catch {}")
        w.page.goto(site.replace('index.html', 'privacy.html'))
        w.page.evaluate(n.STORE, [['settings', {'invite': 't-link', 'seen': True, 'help': 'no', 'track': False, 'sound': False, 'age': ''}], *n.YES])
        w.page.goto(site + '?i=t-link#/start')
        w.page.wait_for_selector('.h-start .h-box', timeout=15000)
        got = questions(w)
        is_('five: asked on the web link', len(got), 9)
        is_('five: what the web link tells our server', serv.body.get('most'), None)
        w.ctx.close()
    else: print('  no web build: what must not change there is not looked at')
    print('five: a server that sends nine', flush=True)


# ---------- the build without the four health apps ----------
def p_four(b):
    if not (FOUR / 'index.html').exists(): return fault('four', f'no build in {FOUR}: VITE_NATIVE=1 VITE_NO_HEALTH=1 npx vite build --outDir {FOUR}')
    names = ('Period', 'Pregnan', 'Sleep', 'Quit')
    site = n.SITE.replace('index.html', 'four/index.html')
    for age, want in (('adult', 28), ('teen', 25), ('u13', 24)):
        w = shelf(b, age, site, server=n.Writer(), more=[['ai-ok-3', False]])  # nobody has said yes to Claude yet
        got = w.page.evaluate(ROWS)
        is_(f'four: {age}', (len(got), [x for x in got if x in HEALTH]), (want, []))
        text = w.page.evaluate("() => document.querySelector('.rd').innerText.replace(/Feeds, sleeps and (nappies|diapers)/, '')")
        for x in names:
            if x.lower() in text.lower(): fault(f'four: {age}', f'the list says "{x}": {text[max(0, text.lower().index(x.lower()) - 30):][:70]!r}')
        for words in ('period tracker', 'sleep tracker', 'pregnancy', 'stop smoking'):
            # The words come with somebody from the first screen: the list has no box of its own (30 December 2026).
            if age != 'adult': break
            w.go('start')
            w.page.fill('.h-start .h-box', words)
            w.page.locator('.h-start .h-send').first.click()
            w.page.click('.k-consent button:has-text("Not now")')
            w.page.wait_for_selector('.rd-row')
            w.wait(700)
            near = [x for x in w.page.evaluate(ROWS) if x in HEALTH]
            if near or w.page.locator('text=Best match').count() and words in ('period tracker', 'pregnancy'): fault(f'four: {age}, "{words}"', f'finds {near or w.page.evaluate(ROWS)[:1]}')
        close(w, f'four: {age}')
    # The first screen and the library: every idea there is, seen by their pictures and words.
    w = new(b, PAD, n.Writer(), site=site).plant([(i, nm, n.model(k)) for i, nm, k in APPS[:1]])
    w.wait(800)
    for hash in ('', 'start', 'safe', 'page/terms', 'page/rules', 'page/privacy', 'page/help'):
        w.go(hash)
        t = w.page.evaluate("() => [...document.querySelectorAll('.scr, .scr *')].map((e) => [e.getAttribute('aria-label') || '', e.getAttribute('data-key') || '', e.placeholder || '', e.style.backgroundImage || ''].join(' ')).join(' ') + document.querySelector('.scr').innerText")
        for x in names:
            if x.lower() in t.lower(): fault(f'four: the page "{hash or "library"}"', f'says "{x}": {t[max(0, t.lower().index(x.lower()) - 40):][:90]!r}')
    # Someone who has one already keeps it, and it opens.
    w.ctx.close()
    w = new(b, server=n.Writer(), site=site).plant([(k + '1', k.title(), n.model(k)) for k in HEALTH])
    for k in HEALTH:
        f = w.enter(k + '1')
        if len(f.evaluate('() => document.body.innerText')) < 40: fault('four: ' + k, 'one that was here already no longer opens')
    close(w, 'four: theirs')
    print('four: three ages, twelve searches, seven pages, and the four themselves on a phone that has them', flush=True)


def shots(b):
    for dark in (False, True):
        for W, H in ((820, 1180), (1180, 820)):
            w = pad(b, (W, H), dark)
            w.wait(5000)
            for i, (name, hash) in enumerate((('library', ''), ('ready', 'ready'), ('first', 'start'), ('app', 't/habits1'), ('sheet', 't/calories1'))):
                w.go(hash)
                w.wait(2600)
                if name == 'sheet':
                    w.page.locator('.ap-hb button').nth(-2).click()
                    w.wait(600)
                w.page.screenshot(path=f'{SHOTS}/{said("name", "after")}-{W}x{H}{"-dark" if dark else ""}-{i + 1}-{name}.png')
            w.ctx.close()


class Files(n.Quiet):
    def translate_path(self, path):
        if path.startswith('/four/'): return http.server.SimpleHTTPRequestHandler.translate_path(self, path[5:]).replace(str(n.DIST), str(FOUR), 1)
        return super().translate_path(path)


def main():
    n.ok((n.DIST / 'index.html').exists(), f'no build in {n.DIST}')
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', n.PORT), functools.partial(Files, directory=str(n.DIST)))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    with sync_playwright() as pw:
        b = getattr(pw, ENGINE).launch()
        if SHOTS: shots(b)
        else:
            for k, f in [(k[2:], v) for k, v in list(globals().items()) if k.startswith('p_')]:
                if ONLY and k not in ONLY: continue
                t0 = time.time()
                try: f(b)
                except Exception as e: fault(k, 'stopped: ' + ' '.join(str(e).split())[:500])
                print(f'  {k}: {time.time() - t0:.0f}s', flush=True)
        b.close()
    print(f'SHELL {len(bad)} fault(s)')
    print('EXIT', 1 if bad else 0, flush=True)
    os._exit(1 if bad else 0)


if __name__ == '__main__':
    main()
