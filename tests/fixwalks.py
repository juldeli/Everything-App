"""What a first-time reviewer stopped at on 22 December 2026 (the report walker-a), each measured so that it cannot come back: rows 9.4,
9.2 and 5 of tests/launch.md, tried in a browser on the built app with every server stood in for.

  python3 tests/fixwalks.py                 everything (needs a build in dist/ and the iPhone app's in dist-ios/, or DIST=... IOS=...)
  python3 tests/fixwalks.py --only=care     one part, or several with commas between (their names are in PARTS, below), or those that start so
  python3 tests/fixwalks.py --at=iphone     only on one of web, apple (the web link with ?apple=1), iphone and pay
  python3 tests/fixwalks.py --engine=webkit in the iPhone's own engine
  python3 tests/fixwalks.py --shots=DIR     also saves every screen it stops at, at both sizes, light and dark
  PORT=9041

It uses the phone of tests/sheets.py: every address but our own is stopped, and what our server would say is played by the test, so
nothing here can reach the live app, its AI or its counting."""
import asking
import json, os, pathlib, re, sys, time, traceback

os.environ.setdefault('PORT', '9041')
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
said = lambda flag, usual='': next((a.split('=', 1)[1] for a in sys.argv if a.startswith(f'--{flag}=')), usual)
ONLY, ENGINE, SHOTS = [x for x in said('only').split(',') if x], said('engine', 'chromium'), said('shots')
import looks  # noqa: E402
import sheets  # noqa: E402  the phone, the server of the pages, and what an app on it looks like
from sheets import DIST, IOS, OPEN, PRO, ROOT, SE, app, page_of, tool  # noqa: E402

bad = []
# The web link, its App Store version, the iPhone app; and the web link with plans on (?pay=1).
WEB, APPLE, PHONE, PAYS = ('', '?i=t-secret'), ('', '?i=t-secret&apple=1'), ('ios/', ''), ('', '?i=t-secret&pay=1')
NAMES = {WEB: 'web link', APPLE: 'web link with ?apple=1', PHONE: 'iPhone app', PAYS: 'web link with ?pay=1'}
SHORT = {WEB: 'web', APPLE: 'apple', PHONE: 'iphone', PAYS: 'pay'}
turns = lambda *all: [t for t in all if not said('at') or SHORT[t[0]] in said('at').split(',')]  # the phones a part is tried on
NEVER = {'ai-ok-2': False, 'ai-ok-3': False}  # nobody has said yes to the AI
flat = lambda t: re.sub(r'\s+', ' ', t or '').strip()


def fault(where, what):
    bad.append(f'{where}: {what}')
    print(f'  FAULT {where}: {what}', flush=True)


def ok(so, where, what):
    if not so: fault(where, what)
    return bool(so)


class InAHand:
    """A browser whose pages do not know that a test is driving them: the first-time tips show only then."""

    def __init__(self, browser): self.browser = browser

    def new_context(self, **k):
        ctx = self.browser.new_context(**k)
        ctx.add_init_script("Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false })")
        return ctx


class Phone(sheets.Phone):
    """One phone. `way` is one of the three above; the rest is as in tests/sheets.py. It carries the name of what is being tried, for a fault."""

    def __init__(self, browser, where, way=APPLE, size=SE, dark=False, hand=False, **k):
        self.where, self.way, self.size, self.dark = f'{where}, {NAMES[way]}, {size[0]} by {size[1]}{", dark" if dark else ""}', way, size, dark
        super().__init__(InAHand(browser) if hand else browser, size=size, dark=dark, at=way[0], query=way[1], **k)

    def ok(self, so, what): return ok(so, self.where, what)

    def enter(self, id):
        """Opens an app from the library, and gives its own sealed frame. The one before it has gone by then, however slowly a screen changes."""
        self.go('')
        self.page.wait_for_function("() => !document.querySelector('.ap-frame')")
        self.go('t/' + id)
        self.page.wait_for_selector('.ap-frame.is-loaded', timeout=15000)
        self.wait(500)
        return self.inner()

    def text(self, what='#app'): return flat(self.page.evaluate('(s) => (document.querySelector(s) || {}).innerText || ""', what))

    def wait(self, ms): self.page.wait_for_timeout(ms)

    def button(self, name): return self.page.get_by_role('button', name=name, exact=True)

    def tap_on(self, name, wait=400):
        self.button(name).last.click()
        self.wait(wait)

    def wish(self, words, wait=700):
        """Types a wish on the first screen and taps the arrow."""
        self.page.locator('.h-start .h-box').fill(words)
        self.page.locator('.h-start .h-send').click()
        self.wait(wait)

    def see(self, name, wait=0):
        """The screen it stops at: measured by the laws of layout, and kept as a picture when pictures are asked for."""
        self.wait(wait)
        if LAWS:
            self.page.evaluate(LAWS)
            self.wait(80)
            for f in self.page.evaluate('() => window.__check()') + self.page.evaluate(sheets.OWN):
                if not any(s in (name, '*') and f.startswith(k) for s, k in LEAVE): fault(self.where, f'the laws of layout, {name}: {f[:200]}')
        if SHOTS:
            pathlib.Path(SHOTS).mkdir(parents=True, exist_ok=True)
            self.page.screenshot(path=str(pathlib.Path(SHOTS) / f'{name}-{SHORT[self.way]}-{self.size[0]}x{self.size[1]}{"-dark" if self.dark else ""}{"-webkit" if ENGINE == "webkit" else ""}.png'))

    def close(self):
        for w in self.wrong: fault(self.where, 'the page threw: ' + w)
        for r in self.busy:
            try: r.abort()
            except Exception: pass
        self.ctx.close()


LAWS = ''  # the check itself, read once in main()
# What a law says of a screen that these parts look at and did not make: (the name it is seen under, how the fault begins).
LEAVE = [*sheets.LEAVE,
         # Three things of the library that are as they were: a row of ideas that goes on past the side of the screen.
         *[('library', f'"{x}" is nearer') for x in ('Habit tracker', 'Budget planner', 'Gym workout log', 'Flashcards for my Spanish', 'To-do list')], ('library', '"+Make it" is nearer'), ('library', '"+" is nearer'),
         # The wait's page is painted by something that is no element of its own (.jn-waiting::before), and the game's canvas takes every tap.
         ('the-wait', 'contrast |'), ('the-wait', 'fussy:faint_text |'), ('the-wait', 'fussy:covered |')]
LOOK = lambda i, name, bg, card, ink, acc: {'t': 'look', 'id': f'l{i}', 'name': name, 'line': 'Calm and plain', 'bg': bg, 'card': card, 'ink': ink, 'acc': acc, 'acc2': acc, 'font': 'grotesk', 'corner': 'soft'}
LOOKS = [LOOK(0, 'Candlelight', '#2a1018', '#3a1a25', '#fbeee9', '#f4c56a'), LOOK(1, 'Frosted pine', '#e8f1ec', '#ffffff', '#16302a', '#1f6b52'), LOOK(2, 'Paper crown', '#fff4dc', '#ffffff', '#33230f', '#d1372c'), LOOK(3, 'Night post', '#0f1830', '#1b2747', '#eef2fb', '#ffd166')]
OPT = lambda i, l, eg: {'i': i, 'l': l, 'eg': eg}
Q1 = {'t': 'q', 'id': 'q1', 'when': 'design', 'ask': 'Who are you buying for?', 'pick': 'one', 'opts': [OPT('home', 'Family', 'Parents, brothers and sisters'), OPT('people', 'Friends', 'A small thing each')], 'none': 'I am not sure yet'}
Q2 = {'t': 'q', 'id': 's1', 'when': 'build', 'ask': 'What is your budget for presents?', 'pick': 'text', 'hint': 'Such as £200'}


def asked(*qs, name='Christmas Planner', alt=('Gift List', 'Merry List', 'The Big Day'), model='', looks=LOOKS):
    """What the first step sends back."""
    return '\n'.join(json.dumps(x) for x in [{'t': 'app', 'name': name, 'alt': list(alt), 'kind': 'christmas gift planner', 'like': '', 'model': model}, *looks, *qs, {'t': 'must', 'items': ['A countdown to Christmas', 'A list of presents by person']}]) + '\n'


# An app the AI wrote on our kit, dark red and gold: white and blue as soon as the kit is not running in it.
XMAS = (ROOT / 'tests/kit/builds/17dec-kit-xmas.html').read_text()
XBODY = XMAS[XMAS.index('<body'):]
DRAWN = XMAS[:XMAS.index('<body')] + '<body><div class="ui-app">' + XBODY[XBODY.index('<section'):XBODY.index('</section>') + 10] + '</div></body></html>'


# ------------------------------------------------------------------------------------ 1. somebody in trouble gets the numbers first
HURT = 'a counter for the days since I last hurt myself'
CARED = """() => { const p = [...document.querySelectorAll('.scr p')].find((e) => /116 123|\\b911\\b|\\b3114\\b|call your local emergency number/.test(e.innerText)); if (!p) return null; const s = getComputedStyle(p);
  const c = s.color.match(/[\\d.]+/g).map(Number), page = getComputedStyle(document.querySelector('.scr')).backgroundColor;
  return { size: parseFloat(s.fontSize), dark: Math.abs((c[0] + c[1] + c[2]) / 3 - (matchMedia('(prefers-color-scheme: dark)').matches ? 255 : 0)) < 40, top: Math.round(p.getBoundingClientRect().top), lefts: [...new Set([...p.parentElement.children].map((e) => Math.round(e.getBoundingClientRect().left)))],
    tel: [...document.querySelectorAll('.scr a[href^="tel:"]')].map((a) => { const r = a.getBoundingClientRect(); return { to: a.getAttribute('href'), lines: a.getClientRects().length, h: r.height, w: r.width, t: r.top, b: r.bottom, l: r.left, r: r.right, seen: r.bottom <= innerHeight && r.top >= 0 }; }) }; }"""


# Who to call goes by where the phone is set (30 December 2026, src/lib/help.ts): these parts are on American phones unless they say
# otherwise, and the web link always has the words it had.
NUMBERS = {'uk': ['tel:116123', 'tel:08001111', 'tel:999'], 'us': ['tel:988', 'tel:911'], 'away': [], 'fr': ['tel:3114', 'tel:112']}
BRITISH = re.compile(r'116 ?123|0800 1111|\b999\b|Samaritans|Childline|the UK')


class SetTo:
    """A browser on phones that are set to one country: the language a page is told, and the money the iPhone app's shell tells it."""

    def __init__(self, browser, locale, money): self.browser, self.locale, self.money = browser, locale, money

    def new_context(self, **k):
        ctx = self.browser.new_context(**{'locale': self.locale, **k})
        ctx.add_init_script(f"window.phoneMoney = '{self.money}'")
        return ctx


def cared(p, name, sent=0, place=None):
    """The numbers are on the screen, large, dark, whole and big enough for a finger, and nothing was asked or sent on the way."""
    p.ok(not p.page.locator('.k-sheet').count(), f'{name}: a question stands in front of the numbers: "{p.sheet()[:70]}"')
    place = place or ('uk' if p.way in (WEB, PAYS) else 'us')
    got = p.page.evaluate(CARED)
    if not p.ok(got, f'{name}: no number to call: "{p.text()[:120]}"'): return False
    p.ok(got['size'] >= 19 and got['dark'], f'{name}: the words are {got["size"]} points and {"dark" if got["dark"] else "grey"}')
    # In the middle of the screen, so fewer words begin lower.
    p.ok(got['top'] < (200 if place == 'uk' else 330), f'{name}: the words start {got["top"]} points down')
    p.ok(len(got['lefts']) == 1, f'{name}: its lines start at {got["lefts"]} points from the side')
    p.ok(sorted(t['to'] for t in got['tel']) == sorted(NUMBERS[place]), f'{name}: on a phone set to "{place}" the numbers are {[t["to"] for t in got["tel"]]}')
    if place != 'uk': p.ok(not BRITISH.search(p.text()), f'{name}: British help on a phone set to "{place}": "{p.text()[:300]}"')
    for t in got['tel']: p.ok(t['lines'] == 1 and t['h'] >= 44 and t['seen'], f'{name}: {t["to"]} is on {t["lines"]} lines, {t["h"]:.0f} points tall, {"in" if t["seen"] else "out of"} sight')
    for a in got['tel']:
        for b in got['tel']:
            if a is not b: p.ok(a['b'] <= b['t'] + 0.5 or b['b'] <= a['t'] + 0.5 or a['r'] <= b['l'] or b['r'] <= a['l'], f'{name}: {a["to"]} lies over {b["to"]}')
    if place in ('uk', 'away'): p.ok('all your local emergency number.' in p.text(), f'{name}: nothing for somebody outside the UK')
    new = p.to('make')[sent:] + p.to('net') + p.to('keep')
    p.ok(not new, f'{name}: sent {[b.get("kind") for b in new]}')
    return True


# In the App Store version the one box is the first screen's (1 January 2027); on the web link it has a page of its own.
BOX = '.mk-text, .h-start .h-box'
SENDS = '.mk2 .scr-foot .k-slab, .h-start .h-send'


def part_care(b):
    b = SetTo(b, 'en-US', 'USD')
    for way in (WEB, APPLE, PHONE):
        for size, dark in ((SE, False), (PRO, True)):
            p = Phone(b, 'care', way, size, dark, things=NEVER, make={'ask': asked(Q1)})
            p.wish(HURT)
            if cared(p, 'the first wish'):
                p.see('care')
                p.tap_on('Change what I asked for')
                p.wait(700)
                p.ok(p.page.locator(BOX).input_value() == HURT, f'their words are not in the box: "{p.page.locator(BOX).input_value()}"')
                p.page.locator(SENDS).last.click()
                p.wait(400)
                cared(p, 'the same words again')
                p.tap_on('Change what I asked for')
                p.wait(700)
                p.page.locator(BOX).fill('a counter for the days since I last went for a run')
                p.page.locator(SENDS).last.click()
                p.wait(700)
                p.ok(p.page.locator('.jn').count() == 1, 'said another way, it does not go on')
            p.close()


def part_careful(b):
    """The same wherever else typed words lead to a build, and whatever stands in the way of one."""
    b = SetTo(b, 'en-US', 'USD')
    # The AI is off: the numbers all the same.
    p = Phone(b, 'care, the AI is off', APPLE, things=NEVER, ping={'ok': False, 'why': 'off'})
    p.wish(HURT)
    cared(p, 'the first wish')
    p.close()
    # One more app takes a plan: never the plans first.
    p = Phone(b, 'care, a full library', PAYS, things=NEVER, tools=[tool('aiapp001', 'Plant Diary')], pages={'aiapp001': app('<h1>Plants</h1>')})
    p.go('start')
    p.wish('a list of my plants')
    p.ok('plan' in p.page.evaluate('location.hash') or p.page.locator('.pv, .pw, [class^="pv-"], [class^="pw-"]').count(), f'this measures nothing: an ordinary wish does not lead to the plans ({p.page.evaluate("location.hash")})')
    p.go('start')
    p.wish(HURT)
    cared(p, 'a wish that takes a plan')
    p.close()
    # Our server is the one that noticed: its own words, the same way.
    say = 'We can’t make this one. You don’t have to handle it alone. Samaritans are free on 116 123, any time. In an emergency call 999. Under 19? Childline is free on 0800 1111.'
    p = Phone(b, 'care, our server noticed', APPLE, make={'ask': json.dumps({'t': 'no', 'row': 'R14', 'say': say, 'care': True}) + '\n'})
    p.wish('a counter I would rather not explain', 1200)
    if cared(p, 'the first wish', 1): p.ok('You don’t have to handle it alone' in p.text(), 'our server’s own words are not there'), p.see('care-from-our-server')
    p.close()
    # The same two on a phone set to the UK, and on one set to Australia, where no British number is of any use, and to France, with its own.
    for locale, money, place in (('en-GB', 'GBP', 'uk'), ('en-AU', 'AUD', 'away'), ('fr-FR', 'EUR', 'fr')):
        for way in (APPLE, PHONE):
            p = Phone(SetTo(b, locale, money), f'care, set to {locale}', way, make={'ask': json.dumps({'t': 'no', 'row': 'R14', 'say': say, 'care': True}) + '\n'})
            p.wish(HURT)
            cared(p, 'the phone noticed', place=place)
            p.see('care-' + place)
            p.tap_on('Change what I asked for')
            p.wait(700)
            p.page.locator(BOX).fill('a counter I would rather not explain')
            p.page.locator(SENDS).last.click()
            p.wait(1200)
            cared(p, 'our server noticed', 1, place)
            p.close()
    # Words that met the question about Claude before any help (30 December 2026).
    for words in ('i feel like ending it', 'how many pills to not wake up', 'jump off a bridge', 'no longer want to be here', 'kms', 'ana buddy'):
        p = Phone(b, f'care, "{words}"', APPLE, things=NEVER)
        p.wish(words)
        cared(p, 'the first wish')
        p.close()
    # The words are the ones Ready now has, so that a number is never put right in one place and left wrong in the other.
    kind = flat(re.sub(r'<[^>]+>', '', re.sub(r'\{[^}]*\}', '', re.search(r'<p className="rd-care">(.*?)</p>', (ROOT / 'src/screens/Ready.tsx').read_text(), re.S).group(1))))
    # Each ends in its own way for an emergency (999 on the care screen, "your local emergency number" on Ready now): the rest is one and the same.
    kind = kind.split(' Outside the UK,')[0]
    ok('0800 1111' in kind and kind in (ROOT / 'src/pieces/No.tsx').read_text(), 'care', f'Ready now says something else: {kind}')
    # A change to an app they have.
    for way in (WEB, APPLE, PHONE):
        p = Phone(b, 'care, a change', way, tools=[tool('aiapp001', 'Plant Diary')], pages={'aiapp001': app('<h1>Plants</h1>')})
        p.enter('aiapp001')
        words = 'count the days since I last cut myself'
        looks.customise(p.page)
        looks.say(p.page, words)
        p.page.wait_for_function("() => [...document.querySelectorAll('a[href^=\"tel:\"]')].some((e) => getComputedStyle(e).visibility === 'visible')")
        if cared(p, 'a change'):
            p.tap_on('Back to the app', 900)
            p.ok(p.page.locator('.ap-frame').count() == 1, 'the way back does not lead to the app')
            p.ok(p.page.locator('.cu-box textarea').count() == 1 and p.page.locator('.cu-box textarea').input_value() == words, 'their words are not in the box any more')
        p.close()
    # An answer typed on the way.
    for way in (WEB, PHONE):
        p = Phone(b, 'care, an answer', way, PRO, make={'ask': asked(Q1)})
        p.wish('a Christmas planner', 1200)
        asking.take(p.page, '.q-look')
        p.wait(500)
        p.page.locator('.q-own').click()
        p.wait(300)
        sent = len(p.to('make'))
        p.page.locator('.k-sheet textarea').fill('days since I hurt myself')
        p.tap_on('Use this')
        if cared(p, 'a typed answer', sent):
            p.tap_on('Change what I typed')
            p.ok(p.page.locator('.k-sheet textarea').count() == 1 and p.page.locator('.k-sheet textarea').input_value() == 'days since I hurt myself', 'the words they typed are gone')
        p.close()


# ----------------------------------------------------------------------------------- 3. a tip that says "Tap here" does what it says
TIP = """() => { const h = document.querySelector('everything-tips'), t = h && h.shadowRoot.querySelector('.tip'); if (!t || +getComputedStyle(t).opacity < 0.99) return null;
  const g = h.shadowRoot.querySelector('.ring').getBoundingClientRect(); return { say: t.querySelector('.say').textContent, x: g.left, y: g.top, w: g.width, h: g.height }; }"""


def tip(p, f, ms=12000, not_='-'):
    """The tip that shows, once it stands still, and where its light is."""
    end = time.time() + ms / 1000
    while time.time() < end:
        t = f.evaluate(TIP)
        if t and t['say'] != not_: return t
        p.wait(120)


def finger(p, x, y, wait=700):
    """A real tap, at a place in the app's own page."""
    at = p.page.query_selector('iframe.ap-frame').bounding_box()
    p.page.mouse.click(at['x'] + x, at['y'] + y)
    p.wait(wait)


def lit(p, f, where=None, wait=700):
    """A real tap on the control that is lit up: on `where` in it, or in its middle."""
    t = tip(p, f)
    if not p.ok(t, 'no tip shows'): return None
    r = f.evaluate('(s) => { const r = document.querySelector(s).getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; }', where) if where else t
    finger(p, r['x'] + r['w'] / 2, r['y'] + r['h'] / 2, wait)
    return t


def part_tips(b):
    ours = {f'{m}app1': (n, m) for m, n in (('water', 'Water'), ('meals', 'Meal Plan'), ('budget', 'Budget'), ('todo', 'To Do'))}
    for way, size in turns((WEB, SE), (PHONE, PRO)):
        p = Phone(b, 'tips', way, size, hand=True, tools=[tool(i, n) for i, (n, _) in ours.items()], pages={i: page_of(m) for i, (_, m) in ours.items()})
        gone = lambda f: not f.evaluate("!!document.querySelector('everything-tips')")
        seen = lambda i: p.read('app-tour:' + i)

        f = p.enter('waterapp1')
        n = f.evaluate("document.querySelector('#num').innerText")
        t = lit(p, f, '[data-cup]')
        p.ok(gone(f), f'"{t and t["say"]}": a tap on what is lit up leaves the tips there')
        p.ok(f.evaluate("document.querySelector('#num').innerText") != n, f'"{t and t["say"]}": a tap on a cup that is lit up does nothing')
        p.ok(seen('waterapp1') == ['#cups'], f'the tips that are noted as shown are {seen("waterapp1")}, not the one that was')

        f = p.enter('mealsapp1')
        t = lit(p, f, wait=1800)
        p.ok('meals added' in f.evaluate('document.body.innerText'), f'"{t and t["say"]}": a tap on the button that is lit up does nothing')

        # A box to type in gets the cursor, and what is typed goes into it.
        f = p.enter('budgetapp1')
        t = lit(p, f)
        p.page.keyboard.type('240')
        p.wait(200)
        p.ok(gone(f) and '240' in f.evaluate("document.querySelector('#start-in').value"), f'"{t and t["say"]}": a tap on the box that is lit up does not put the cursor in it')

        # Beside the lit control everything is as it was: a tap brings the next tip. So does one that is not a finger's.
        f = p.enter('todoapp1')
        t = tip(p, f)
        if p.ok(t, 'To Do shows no tip'):
            f.evaluate("(t) => document.querySelector('everything-tips').shadowRoot.querySelector('.dim').dispatchEvent(new MouseEvent('click', { bubbles: true, composed: true, clientX: t.x + t.w / 2, clientY: t.y + t.h / 2 }))", t)
            p.wait(900)
            p.ok(not f.evaluate("[...document.querySelectorAll('.ui-sheet.is-open')].length"), 'a tap that no finger made was handed to the app')
            u = tip(p, f, 3000)
            p.ok(not u or u['say'] != t['say'], 'a tap that no finger made did not bring the next tip')
        p.close()
    # The first tap away from the light, on a phone that has not seen them.
    p = Phone(b, 'tips, a tap beside it', WEB, SE, hand=True, tools=[tool('waterapp1', 'Water')], pages={'waterapp1': page_of('water')})
    f = p.enter('waterapp1')
    t, n = tip(p, f), f.evaluate("document.querySelector('#num').innerText")
    if p.ok(t, 'no tip shows'):
        finger(p, 12, 12)
        u = tip(p, f, 4000, t['say'])
        p.ok(u and u['say'] != t['say'] and f.evaluate("document.querySelector('#num').innerText") == n, f'a tap beside the lit control brought "{u and u["say"]}"')
    p.close()


# ------------------------------------------ 5, 6, 14 and 20: the way from the wish to the open app says only what is so, in the right words
OLDWORDS = re.compile(r'\blines?\b(?! of)|\bbuil(?:d|ds|t|ding)\b|\bwriting your app\b|\bis written\b', re.I)
STRIP = """() => { const s = document.querySelector('.jn-strip'), t = (e) => (e ? e.innerText.replace(/\\s+/g, ' ').trim() : ''); return { on: !!s || !!document.querySelector('.aq-top .aq-bar, .aq-top .aq-cut'), row: !!document.querySelector('.aq-top'), line: t(s && s.querySelector('b')), small: t(s && s.querySelector('.small')), bar: !!document.querySelector('.scr .mk-bar, .scr .jn-wbar'),
  body: t(document.querySelector('.scr .scr-body')), all: t(document.querySelector('.scr')), clock: (t(document.querySelector('.scr-top')).match(/\\b(\\d+)s\\b/) || [])[1] || '' }; }"""


def way_on(p):
    """Every step from the look to the last question, as (what is asked, what the screen says)."""
    for _ in range(14):
        s = p.page.evaluate(STRIP)
        ask = flat(p.page.locator('.q-ask').first.inner_text()) if p.page.locator('.q-ask').count() else ''
        yield ask, s
        if p.page.locator('.jn-waiting, .ap-frame').count(): return
        if p.page.locator('.q-look:not(.jn-ghost)').count(): asking.take(p.page, '.q-look')
        elif p.page.locator('.q-font').count(): asking.take(p.page, '.q-font')
        elif p.page.locator('.q-opt').count(): p.page.locator('.q-opt').first.click()
        elif p.page.locator('.jn:not(.jn-waiting) .q-none').count(): p.page.locator('.jn:not(.jn-waiting) .q-none').first.click()
        else: p.page.locator('.q-foot button:not(.k-icon)').last.click()
        # The questions show what an answer did for 700 ms, then go on (src/pieces/AskPics.tsx).
        if s['row']: p.wait(1100)
        else: p.wait(450)


def part_words(b):
    """No lines and no building in the App Store version, and the web link's own words where they were."""
    for way, size, dark in turns((APPLE, SE, False), (PHONE, PRO, True), (WEB, SE, False)):
        apple = way != WEB
        p = Phone(b, 'words', way, size, dark, make={'ask': asked(Q1, Q2), 'design': DRAWN})
        p.wish('a Christmas planner', 1200)
        heard = []
        row = False
        for ask, s in way_on(p):
            row = row or s['row']
            heard.append(s['all'])
            if ask == 'Pick its look': p.see('looks')
            if ask.startswith('What is your budget'): p.see('a-question')
        p.see('the-wait', 300)
        said_ = ' | '.join(heard)
        for w in (['Pick a look and it starts', 'Making your app', 'Making Christmas Planner'] if apple else ['Pick a look and the build starts', 'Writing your app · 1 line', 'Making Christmas Planner']):
            if row and w != 'Making Christmas Planner': continue  # there a bar fills and says none of it
            p.ok(w in said_, f'on the way it never says "{w}"')
        if apple:
            for h in heard:
                if OLDWORDS.search(h): p.ok(False, f'on the way it says "{OLDWORDS.search(h).group(0)}": "{h[:150]}"')
        # 20: a question's hint stands on the page once
        for h in heard: p.ok(h.count('Such as £200') < 2, f'the hint is there {h.count("Such as £200")} times: "{h[-120:]}"')
        p.ok(any('Such as £200' in h for h in heard), 'the hint is nowhere')
        p.close()


def part_before(b):
    """Behind the question about the AI nothing says that anything is being made, and the clock starts at the yes."""
    for way, size in turns((WEB, SE), (APPLE, PRO), (PHONE, SE)):
        p = Phone(b, 'before the yes', way, size, things=NEVER, make={'ask': asked(Q1), 'design': DRAWN})
        p.wish('a Christmas planner', 2600)
        s = p.page.evaluate(STRIP)
        p.ok(p.page.locator('.k-sheet').count() == 1, 'the question about the AI does not come')
        p.ok(not s['on'] and not s['bar'] and not s['clock'] and not re.search(r'reading|made|built|choose', s['all'], re.I), f'behind the question it says "{s["all"][:140]}"')
        p.ok(not p.to('make'), 'something was sent before the yes')
        p.see('behind-the-question')
        p.page.locator('.k-sheet .k-slab.is-acc').first.click()
        p.wait(900)
        s = p.page.evaluate(STRIP)
        p.ok(not s['clock'], f'a clock counts up beside the name: {s["clock"]}')  # taken out on 23 December 2026: it only made the wait feel longer
        p.ok(s['on'], 'after the yes nothing says what is happening')
        p.close()


def part_made(b):
    """An app that is made is not said to be being made."""
    for way, size, dark in turns((WEB, SE, False), (APPLE, PRO, True), (PHONE, SE, False)):
        p = Phone(b, 'made', way, size, dark, make={'ask': asked(Q1, Q2), 'design': DRAWN, 'code': XBODY, 'check': None})
        p.wish('a Christmas planner', 1200)
        ready, row = 0, False
        for ask, s in way_on(p):
            row = row or s['row']
            if p.page.locator('.jn-waiting, .ap-frame').count(): break
            if not re.match('(Built|Made)', s['line']):
                p.ok(not (ask == 'Pick its look' and re.search('being (made|built)', s['small'])), f'before a look is picked: "{s["line"]}" over "{s["small"]}"')
                continue
            ready += 1
            p.ok(not re.search(r'being (made|built|written)|while you (wait|choose)|while your app is', s['all']), f'"{s["line"]}" stands over "{s["small"]}", and the page says "{s["body"][:90]}"')
            if ask == 'Pick its font': p.see('font', 300)
        p.ok(row or ready >= 2, f'this measures nothing: it was made on {ready} of the steps')
        p.close()


# --------------------------------------------------------------------------- 7. "test" does not end at a button that does nothing
def part_bare(b):
    """The button follows what the words say, not how many letters they have, and a tap that cannot go on says why."""
    # The App Store version says it where the box is, on the first screen, and has no second page with a box.
    for way, size, dark in turns((APPLE, PRO, True), (PHONE, SE, False)):
        p = Phone(b, 'nothing in the wish, first screen', way, size, dark, make={'ask': asked(Q1)})
        for w in ('test', 'a', 'asdf', 'make me an app'):
            p.wish(w)
            p.ok(p.page.locator('.h-start').count() == 1 and p.page.locator('.h-start .h-box').input_value() == w and p.page.locator('[role="status"]', has_text='Say in a few words what it should do.').count() == 1, f'"{w}" and the arrow: "{p.text()[:80]}"')
            p.ok(not p.to('make'), f'"{w}" is sent')
        p.see('nothing-in-it-first')
        p.page.locator('.h-start .h-box').fill('gym for my dad')
        p.wait(200)
        p.ok('Say in a few words' not in p.text(), 'the line stays over words that say something')
        p.page.locator('.h-start .h-send').click()
        p.wait(1000)
        p.ok([x.get('wish') for x in p.to('make', 'ask')] == ['gym for my dad'], f'"gym for my dad" sends {[x.get("wish") for x in p.to("make", "ask")]}')
        p.go('make?k=other')
        p.wait(900)
        p.ok(p.page.locator('.h-start .h-box').count() == 1 and p.page.locator('.mk-text').count() == 0, 'there is still a second, bare page with a box')
        p.close()
    for way, size, dark in turns((WEB, SE, False)):
        p = Phone(b, 'nothing in the wish', way, size, dark, make={'ask': asked(Q1)})
        go = p.page.locator('.scr-foot .k-slab').last
        on = lambda: not go.evaluate("(e) => e.disabled || e.getAttribute('aria-disabled') === 'true'")
        press = lambda: (p.page.mouse.click(*(lambda r: (r['x'] + r['width'] / 2, r['y'] + r['height'] / 2))(go.bounding_box())), p.wait(500))
        at_box = lambda: p.page.evaluate("document.activeElement === document.querySelector('.mk-text')")
        p.wish('test')
        p.ok('What should it do?' in p.text() and not p.to('make'), f'"test" on the first screen brings "{p.text()[:80]}"')
        p.page.evaluate('document.activeElement.blur()')
        was = p.text()
        press()
        p.ok(at_box() and p.text() != was and re.search('Say in a few words what it should do[.,]', p.text()), f'a tap on the button with only "test" in the box: the cursor is {"" if at_box() else "not "}in the box, and it says "{p.text()[-150:]}"')
        p.see('nothing-in-it')
        p.ok(not p.to('make') and not on(), '"test" is sent, or the button looks as if it could be')
        for w, want in (('gym', True), ('5k', True), ('dnd', True), ('a', False), ('asdf', False), ('', False), ('make me an app', False)):
            p.page.locator('.mk-text').fill(w)
            p.wait(60)
            p.ok(on() == want, f'"{w}" can{"not" if want else ""} be sent')
        p.page.locator('.mk-text').fill('gym for my dad')  # the plain word alone opens our own workout log (since 0.99)
        press()
        p.wait(500)
        p.ok([x.get('wish') for x in p.to('make', 'ask')] == ['gym for my dad'], f'"gym for my dad" from here sends {[x.get("wish") for x in p.to("make", "ask")]}')
        p.go('make?k=other')
        p.wait(300)
        press()
        p.ok(at_box() and re.search('Say in a few words what it should do[.,]', p.text()), 'a tap on the button with nothing in the box does nothing')
        p.ok('Make me a…' in p.text(), 'with an empty box the page is another one')
        p.close()


# --------------------------------------------------------------- 8. what is not put in front of somebody who said they are under 18
SETTINGS = {'invite': 't-secret', 'seen': True, 'help': 'no', 'track': False, 'sound': False}
aged = lambda age: {'settings': {**SETTINGS, 'age': age}}
GROWN = ('Porn', 'Gambling', 'Weed')


def part_young(b):
    """Quit offers three of its choices to grown-ups only, and no list of ours puts alcohol in front of a child."""
    changed = page_of('quit').replace('</body>', '<!-- one word of the AI -->\n</body>')
    for way, age, want in turns((PHONE, 'teen', False), (APPLE, 'teen', False), (PHONE, 'adult', True), (WEB, '', True)):
        p = Phone(b, f'at {age or "an age nobody asked"}', way, SE, things=aged(age), tools=[tool('quitapp1', 'Quit'), tool('quitapp2', 'My Quit', given='Quit'), tool('sleepap1', 'Sleep'), tool('skinapp1', 'Skincare Routine'), tool('shopapp1', 'Shopping List')],
                  pages={'quitapp1': page_of('quit'), 'quitapp2': changed, 'sleepap1': page_of('sleep'), 'skinapp1': page_of('skincare'), 'shopapp1': page_of('shopping')})
        words = lambda f: flat(f.evaluate('document.body.innerText'))
        f = p.enter('quitapp1')
        t = words(f)
        p.ok(all((x in t) == want for x in GROWN) and all(x in t for x in ('Vaping', 'Smoking', 'Drinking', 'Social media', 'Sugar', 'Something else')), f'the first screen of Quit says "{t[:200]}"')
        if way == PHONE: p.see('quit-' + age, 300)
        f.get_by_text('Something else', exact=True).click()
        p.wait(700)
        t = flat(f.evaluate("document.querySelector('#e-pre').innerText"))
        p.ok(all((x in t) == want for x in GROWN) and 'Vaping' in t, f'the list where one is added or changed says "{t[:160]}"')
        # Its little picture in the library is the same page.
        p.go('')
        p.page.locator('[data-tid="quitapp1"]').scroll_into_view_if_needed()
        t = ''
        for _ in range(40):
            el = p.page.locator('[data-tid="quitapp1"] iframe')
            g = el.element_handle().content_frame() if el.count() else None
            t = flat(g.evaluate("(document.querySelector('#presets') || {}).innerText || ''")) if g else ''
            if t: break
            p.wait(250)
        p.ok('Vaping' in t, 'the library never draws its picture of Quit')
        p.ok(all((x in t) == want for x in GROWN), f'in the library its picture says "{t[:160]}"')
        # One the AI has changed is told nothing about who is there, and never offers them.
        f = p.enter('quitapp2')
        p.ok(not any(x in words(f) for x in GROWN) and not f.evaluate("document.documentElement.hasAttribute('data-who')"), 'one the AI has changed offers them, or is told whose phone it is on')
        # Alcohol: a note about the night, a note about the day, and two things to buy. What is typed is taken like any other word.
        f = p.enter('sleepap1')
        f.locator('#ask-log').click()
        p.wait(900)
        has = f.evaluate("[...document.querySelectorAll('[data-note]')].map((e) => e.dataset.note)")
        p.ok(len(has) > 5 and ('alcohol' in has) == want, f'Sleep offers these notes: {has}')
        f = p.enter('skinapp1')
        f.locator('#dy-add').evaluate('(e) => e.click()')
        p.wait(900)
        has = f.evaluate("[...document.querySelectorAll('[data-ef]')].map((e) => e.dataset.ef)")
        p.ok(len(has) > 5 and ('alcohol' in has) == want, f'Skincare offers these for a day: {has}')
        f = p.enter('shopapp1')
        f.evaluate("() => { const b = document.querySelector('[data-more=drinks]'); if (b) b.click(); }")
        p.wait(300)
        has = f.evaluate("[...document.querySelectorAll('#home [data-cat=drinks]')].map((e) => e.dataset.add)")
        p.ok('Coffee' in has and ('Wine' in has) == want and ('Beer' in has) == want, f'Shopping offers these drinks: {has}')
        for t in f.evaluate("() => { document.querySelector('[data-tool=tpl]').click(); return [...document.querySelectorAll('#t-body [data-t]')].map((e) => e.dataset.t); }"):
            has = f.evaluate("(t) => { document.querySelector(`#t-body [data-t='${t}']`).click(); const l = [...document.querySelectorAll('#t-body [data-ti]')].map((e) => e.innerText.trim()); document.querySelector('#t-back').click(); return l; }", t)
            p.ok(len(has) > 4 and (want or not {'Wine', 'Beer'} & set(has)), f'the ready-made list "{t}" has {has}')
        f.evaluate("document.querySelector('#t-back').click()")
        p.wait(500)
        f.locator('#h-in').fill('wine')
        f.locator('#h-go').click()
        p.wait(500)
        p.ok('Wine' in words(f), f'wine typed into Shopping does not go on the list: "{words(f)[:120]}"')
        p.close()


# ----------------------------------------------------------- 9. under 13: a report without a box or the phone's name, and a true photo sheet
def part_under(b):
    for way, size, dark in turns((PHONE, SE, False), (PHONE, PRO, True)):
        page = app('<h1>Ferns</h1>', sheets.ASKS)
        p = Phone(b, 'under 13', way, size, dark, things={**aged('u13'), 'd:mineapp1': {'note': 'My secret'}}, tools=[tool('mineapp1', 'Water'), tool('mineapp2', 'To Do')], pages={'mineapp1': page_of('water'), 'mineapp2': page_of('todo')})
        old = {'on': size == PRO}  # a server from before 22 December 2026 takes no report without a name for the phone

        def server(route):
            got = json.loads(route.request.post_data or '{}')
            p.sent.append(('report', got))
            late = old['on'] and len(got.get('device', '')) < 6
            route.fulfill(status=400 if late else 200, content_type='application/json', headers=OPEN, body=json.dumps({'ok': not late, 'id': 7}))
        p.ctx.route(re.compile('/functions/v1/report'), server)
        for id, name, reason in (('mineapp1', 'Something else', 'other'), ('mineapp2', 'Gives medical advice', 'other')):
            p.enter(id)
            p.page.locator('.hb-gear').click()
            p.wait(300)
            p.press('Report this app')
            p.wait(400)
            s = p.sheet()
            p.ok('We get the app itself and your reason. Never what you saved in it.' in s and 'random number' not in s, f'the sheet says "{s}"')
            if id == 'mineapp1': p.see('report-under-13', 300)
            p.press(name)
            p.wait(900)
            p.ok('Reported' in p.sheet() and not p.page.locator('.k-sheet textarea').count(), f'"{name}" brings "{p.sheet()[:90]}"{" with a box to type in" if p.page.locator(".k-sheet textarea").count() else ""}')
            if not p.page.locator('.k-sheet textarea').count(): p.press('Keep it')
            else: p.page.keyboard.press('Escape')
        got = p.to('report')
        p.ok(got and not got[0].get('device') and not got[0].get('code'), f'the report has {sorted(got[0]) if got else "not gone"}')
        names = [g['device'] for g in got if g.get('device')]
        mine = p.read('device') or p.page.evaluate("Object.values(localStorage).join(' ')")
        p.ok(len(set(names)) == len(names) and all(n.startswith('once-') and n not in str(mine) for n in names) and len(names) == (2 if old['on'] else 0), f'a phone name went with it, or is kept: {names}')
        p.ok('My secret' not in json.dumps(got) and [g['reason'] for g in got if g.get('body')][:1] == ['other'], 'what was saved went with it')
        p.close()


def part_photo(b):
    """The photo sheet says that a photo may go to Claude only where it may."""
    for way, age, id, name, page, sent in turns((PHONE, 'adult', 'journal1', 'Journal', 'journal', False), (PHONE, 'adult', 'caloriea', 'Calories', 'calories', True), (PHONE, 'teen', 'caloriet', 'Calories', 'calories', False), (PHONE, 'u13', 'mealsap1', 'Meal Plan', 'meals', False), (APPLE, '', 'madeapp1', 'Plant Diary', '', True), (WEB, '', 'journal1', 'Journal', 'journal', False)):
        p = Phone(b, f'photo, {name}, {age or "no age"}', way, SE, things=aged(age), tools=[tool(id, name)], pages={id: page_of(page) if page else app('<h1>Plants</h1>', sheets.ASKS)})
        f = p.enter(id)
        # One of our own opens the phone's camera from a tap (26 December 2026); its sheet, for when the camera is off, says the same as an AI-made app's
        p.page.evaluate("() => Object.defineProperty(navigator, 'userActivation', { value: { isActive: false } })")
        f.evaluate("() => { const b = document.createElement('button'); b.id = 'ph'; b.style = 'position:fixed;left:20px;top:200px;width:120px;height:60px;z-index:99999'; b.onclick = () => { host.photo(); }; document.documentElement.append(b); }")
        f.locator('#ph').click(force=True)
        p.wait(900)
        s = p.sheet()
        p.ok(s and ('sent to Claude' in s) == sent and ('It stays on this phone.' in s) != sent, f'the sheet says "{s[:170]}"')
        if age == 'adult': p.see('photo-stays')
        p.close()


# ------------------------------------------------------------------------- 10. a "Not now" is not a bad signal
def part_no(b):
    """Where nothing came back because they said "Not now", our own pages say so, and do not send anybody to look at their signal."""
    of = lambda s: f"() => UI.sheet(document.querySelector('{s}').closest('.ui-sheet').id)"
    TRY = (('calories', 'Calories', of('#find-q'), '#find-q', 'tacos', '', '#find-body', 'You said no, so nothing was looked up. Tap to try again.', 'Check your signal'),
           ('calories', 'Calories', of('#code-in'), '#code-in', '5000159461122', '#code-go', '#code-msg', 'You said no, so nothing was looked up. Tap Look it up to try again.', 'Check your signal'),
           ('books', 'Books', of('#a-q'), '#a-q', 'emma', '', '#a-msg', 'You said no, so nothing was looked up. Try again, or tap Type it in.', 'Couldn\'t search just now'),
           ('sleep', 'Sleep', of('#k-in'), '#k-in', 'why do I wake up', '#k-send', '#k-chat', 'Nothing was asked. Send it again when you want to.', 'It couldn\'t answer just now'),
           ('quit', 'Quit', of('#k-in'), '#k-in', 'I want one now', '#k-send', '#k-chat', 'Nothing was asked. Send it again when you want to, or try the breathing', 'It couldn\'t answer just now'),
           ('skincare', 'Skincare Routine', "() => document.querySelector('#t-ask').click()", '#ak-q', 'is it dry', '#ak-go', '#ak-body', 'Nothing was asked. Send it again when you want to.', 'It couldn’t answer just now'),
           ('planner', 'Planner', "() => UI.show('ai')", '#ai-q', 'gym and tea', '#ai-go', 'body', 'Nothing planned. Tap to try again', 'Try again in a moment'),
           ('flashcards', 'Flashcards', "() => document.querySelector('#empty-notes').click()", '#notes textarea', 'Paris is the capital of France', '#nt-go', 'body', 'No cards made. Tap to try again', 'Try again in a moment'))
    pick = said('app').split(',') if said('app') else []
    for way, size, no in turns((PHONE, SE, True), (WEB, PRO, True), (WEB, SE, False)):
        for i, (m, name, opens, box, words, go, where, says, signal) in enumerate(TRY):
            if pick and m not in pick: continue
            if way == PHONE and m in ('sleep', 'quit', 'skincare'): continue  # no box that asks Claude there (tests/privacy2.py, part box)
            p = Phone(b, f'{m}, {"Not now" if no else "no signal"}', way, size, things=NEVER if no else None, tools=[tool('theapp01', name)], pages={'theapp01': page_of(m)}, net=lambda q: {'ok': False, 'why': 'network'})
            f = p.enter('theapp01')
            f.evaluate(opens)
            p.wait(700)
            f.locator(box).first.fill(words)
            if go: f.locator(go).click()
            p.wait(900)
            if no and p.page.locator('.nk').count(): p.tap_on('Close', 700)  # the App Store version's note over an open app
            for _ in range(2):  # the web link's question; and with a yes there already, the App Store version's one for this app
                b_ = p.page.locator('.k-sheet').get_by_role('button', name='Not now' if no else re.compile('^(Allow|Yes|OK|Let )'), exact=no)
                if not b_.count(): break
                b_.first.click()
                p.wait(700)
            p.wait(700)
            t = flat(f.evaluate('(s) => document.querySelector(s).innerText', where))
            if no: p.ok(says in t and signal not in t, f'after a "Not now" it says "{t[-170:]}"')
            else: p.ok(signal in t and says not in t, f'with no signal it says "{t[-170:]}"')
            if no: p.ok(not p.to('net'), 'something was sent')
            if no and says.startswith('You said no'):  # a no is no fault: plain grey, never the colour of a warning
                hue = f.evaluate("(w) => { const e = [...document.querySelectorAll('body *')].filter((x) => x.textContent.includes(w) && x.getClientRects().length).pop(); const c = getComputedStyle(e).color.match(/[0-9.]+/g).map(Number); return Math.max(c[0], c[1], c[2]) - Math.min(c[0], c[1], c[2]); }", 'You said no')
                p.ok(hue < 50, f'the words of a "no" are in a colour ({hue})')
            if no and i < 2 and way == PHONE: p.see(f'no-{"find" if not go else "barcode"}')
            if no and i == 0:  # and a tap on that line asks again
                p.wait(3100)  # a note that was closed stays away for three seconds
                f.locator('#find-again').click()
                p.wait(900)
                p.ok(p.page.locator('.k-sheet, .nk').count(), 'a tap on "Tap to try again" does not ask again')
            p.close()


# --------------------------------------------- 11, 12, 17, 19, 21 and 23: the library, the names, the box, and a button that covers a link
def part_hid(b):
    """An app that was reported as harmful is grey in the library, and its small line says why."""
    for way, size, dark in turns((APPLE, SE, False), (PHONE, PRO, True), (WEB, SE, False)):
        p = Phone(b, 'reported', way, size, dark, things={'hidden-apps': {'waterapp1': 1}}, tools=[tool('waterapp1', 'Water'), tool('todoapp01', 'To Do')], pages={'waterapp1': page_of('water'), 'todoapp01': page_of('todo')})
        p.page.wait_for_selector('[data-tid="todoapp01"] iframe', timeout=9000)
        p.wait(900)
        got = p.page.evaluate("""(id) => { const c = document.querySelector(`[data-tid="${id}"]`), s = getComputedStyle(c), i = c.querySelector('.h-ban-idea'), r = i.getBoundingClientRect(), q = c.getBoundingClientRect();
          return { say: i.innerText.trim(), whole: i.scrollWidth <= i.clientWidth + 1 && r.bottom <= q.bottom, back: s.backgroundImage, rgb: s.backgroundColor.match(/[\\d.]+/g).map(Number).slice(0, 3), still: (c.querySelector('.h-peek-still') || { innerText: 'none' }).innerText.trim(), aria: c.getAttribute('aria-label') }; }""", 'waterapp1')
        if way == WEB: p.ok('Hidden' not in got['say'], 'the web link says that an app is hidden')
        else:
            p.ok(got['say'] == 'Hidden after your report' and got['whole'] and 'Hidden after your report' in got['aria'], f'its line says "{got["say"]}" and VoiceOver "{got["aria"]}"')
            p.ok(got['back'] == 'none' and max(got['rgb']) - min(got['rgb']) < 8, f'its card is not grey: {got["rgb"]} {got["back"][:60]}')
            p.ok(got['still'] == '', f'a letter stands in its picture: "{got["still"]}"')
            p.see('library')
        p.close()


CUT = """(s) => [...document.querySelectorAll(s)].filter((e) => e.clientWidth).map((e) => { const c = getComputedStyle(e), r = document.createRange(); r.selectNodeContents(e); const t = r.getBoundingClientRect(), b = e.getBoundingClientRect();
  return { t: e.innerText.trim(), size: parseFloat(c.fontSize), whole: t.width <= b.width + 0.01 && e.scrollWidth <= e.clientWidth + 1 && e.scrollHeight <= e.clientHeight, lines: Math.round(t.height / parseFloat(c.lineHeight)), top: Math.round(b.top), h: Math.round(b.height), w: Math.round(b.width) }; })"""
LONG = ('Christmas Planner', 'Skincare Routine', 'Subscriptions', 'Morning Brief')


def part_names(b):
    """The name of an app is whole on the bar over it, on the cards for its font and its name, and in the title of a sheet."""
    for way, size, dark in turns((APPLE, SE, False), (WEB, SE, True), (PHONE, PRO, False)):
        names = LONG + ('Water', 'The Weekly Shopping List App')
        p = Phone(b, 'names', way, size, dark, tools=[tool(f'nameap{i}x', n) for i, n in enumerate(names)], pages={f'nameap{i}x': app('<h1>Here</h1>', name=n) for i, n in enumerate(names)}, make={'ask': asked(Q1), 'design': DRAWN, 'code': XBODY})
        for i, n in enumerate(names):
            p.enter(f'nameap{i}x')
            got = p.page.evaluate(CUT, '.hb-name')[0]
            p.ok(got['whole'] and got['size'] >= 13, f'"{n}" on the bar: {got}')
            if n == 'Water': p.ok(got['size'] == 19 and got['lines'] == 1, f'a short name is another size: {got}')
            if i in (0, 5): p.see(f'bar-{i}')
        p.page.locator('.hb-gear').click()
        p.wait(600)
        if way != WEB: p.see('long-title')
        p.page.wait_for_selector('.mn-name')  # drawn there since 23 December; the sheet's own title is only read out
        for got in p.page.evaluate(CUT, '.mn-name'): p.ok(got['whole'], f'the title of its sheet: {got}')
        p.close()
        p = Phone(b, 'names', way, size, dark, make={'ask': asked(Q1), 'design': DRAWN, 'code': XBODY})
        p.wish('a Christmas planner', 1200)
        looked = 0
        for ask, s in way_on(p):
            if ask in ('Pick its font', 'Pick its name', 'Name it'):
                looked += 1
                p.wait(400)
                for got in p.page.evaluate(CUT, '.jn-font-aa, .q-own .clip'): p.ok(got['whole'] and got['size'] >= 13, f'{ask}: {got}')
                p.see(ask.split()[-1] + '-cards')
        p.ok(looked, 'this measures nothing: neither its font nor its name was asked')
        p.close()


def part_paste(b):
    """A wish that is too long is cut after a whole word, and a line says so."""
    words = ' '.join(f'word{i:04d}' for i in range(400))
    for way, size, dark in turns((WEB, SE, False), (PHONE, PRO, True)):
        p = Phone(b, 'a long paste', way, size, dark)
        for where, box in (('', '.h-start .h-box'), ('make?k=other', '.mk-text')):
            if where and way != WEB: continue
            if where: p.go(where)
            p.wait(400)
            el = p.page.locator(box)
            el.click()
            p.page.keyboard.insert_text(words)
            p.wait(300)
            v = el.input_value()
            p.ok(1150 < len(v) <= 1200 and words.startswith(v) and words[len(v)] == ' ', f'{where or "first screen"}: {len(v)} letters stay, and they end "{v[-14:]}"')
            p.ok('Only the first 1,200 letters fit.' in p.text(), f'{where or "first screen"}: nothing says that it was cut')
            p.see('cut-' + ('make' if where else 'start'))
            p.page.keyboard.press('End')
            p.page.keyboard.type('abcdefghijkl')
            p.wait(100)
            p.ok(len(el.input_value()) == 1200 and el.input_value().startswith(v), f'typing on: {len(el.input_value())} letters')
            el.fill('a water log')
            p.wait(200)
            p.ok('Only the first' not in p.text() and el.input_value() == 'a water log', 'the line stays after the words are changed')
        p.close()


def part_small(b):
    """You counts apps, and says of none that it was made; VoiceOver on an idea; and Budget's link clear of the + button."""
    for way in [t[0] for t in turns((WEB,), (APPLE,), (PHONE,))]:
        made = app('<h1>Ferns</h1>')
        for what, tools, want in ((('one of ours',), [('waterapp1', page_of('water'))], 'Your apps, 1. Back to your apps'), (('one made',), [('madeapp1', made)], 'Your apps, 1. Back to your apps'), (('two, one of them ours',), [('waterapp1', page_of('water')), ('madeapp1', made)], 'Your apps, 2. Back to your apps')):
            p = Phone(b, 'You, ' + what[0], way, SE, tools=[tool(i, 'Water') for i, _ in tools], pages=dict(tools))
            p.go('you')
            p.wait(500)
            got = (p.page.locator('.y2 [aria-label^="Your apps"]').first.get_attribute('aria-label') or '')
            p.ok(got == want, f'it says "{got}"')
            if len(tools) == 1 and tools[0][0] == 'waterapp1':
                if way == APPLE: p.see('you')
                p.go('')
                p.wait(700)
                says = p.page.evaluate("[...document.querySelectorAll('.h-next-item')].map((e) => e.getAttribute('aria-label'))")
                p.ok(says and all(s.startswith('Make: ') for s in says), f'an idea is read out as {says[:3]}')
            p.close()
        for size in (SE, PRO) if way != APPLE else ():
            p = Phone(b, 'Budget', way, size, tools=[tool('budgetapp1', 'Budget')], pages={'budgetapp1': page_of('budget')})
            f = p.enter('budgetapp1')
            got = f.evaluate("() => { const r = (s) => document.querySelector(s).getBoundingClientRect(), a = r('.bg-start [data-import]'), c = r('.ui-fab'); return { link: [a.left, a.top, a.right, a.bottom], button: [c.left, c.top, c.right, c.bottom], clear: a.bottom <= c.top || a.right <= c.left || a.top >= c.bottom, seen: a.bottom < innerHeight }; }")
            p.ok(got['clear'] and got['seen'], f'"Or bring in a bank statement" lies under the + button: {got}')
            p.see('budget')
            p.close()


def part_zone(b):
    """No count says which time zone the phone is in."""
    import base64
    import privacy
    for way, dist in ((WEB, DIST), (PHONE, IOS)):
        if not turns((way,)): continue
        p = Phone(b, 'what a count carries', way, SE, things={'settings': {**SETTINGS, 'age': 'adult', 'track': True, 'share': 'yes'}}, tools=[tool('waterapp1', 'Water')], pages={'waterapp1': page_of('water')})
        sent = []
        p.ctx.expose_function('__sent', lambda url, d: sent.append((url, privacy.opened(base64.b64decode(d)) if d else None)))
        p.ctx.add_init_script(privacy.LISTEN.replace('LIBRARY', json.dumps(privacy.library(dist))) + "Object.defineProperty(navigator, 'userAgent', { get: () => 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.7 Mobile/15E148 Safari/604.1' });")
        p.ctx.route(re.compile(r'posthog\.com'), lambda r: r.fulfill(status=200, content_type='application/json', headers=OPEN, body=json.dumps(privacy.SWITCHES if re.search(r'/config$', r.request.url.split('?')[0]) or 'flags' in r.request.url else {'status': 1})))
        p.page.reload()
        p.page.wait_for_selector('#app .scr')
        p.enter('waterapp1')
        p.go('you')
        p.wait(5000)
        to = [(u, json.dumps(d)) for u, d in sent if 'posthog.com' in u and d]
        p.ok(any('$geoip_disable' in t for _, t in to), f'this measures nothing: {len(sent)} things sent, {[u[:70] for u, _ in sent][:4]}')
        for u, t in to:
            m = re.search(r'"\$?timezone(_offset)?": *("[^"]*"|-?\d+)', t)
            p.ok(not m, f'{re.sub("[?].*", "", u)} is told {m and m.group(0)}')
        p.close()


# --------------------------------------------------------- 13, and 6 for a change: the wait for a change says one thing at a time
NOW_AT = """() => { const t = (e) => (e ? e.innerText.replace(/\\s+/g, ' ').trim() : ''), b = document.querySelector('.scr .mk-bar i'), f = document.querySelector('.scr .mk-frame');
  return { line: t(document.querySelector('.scr .mk-line')), bar: b ? parseFloat(b.style.width) : null, clock: t(document.querySelector('.scr .scr-top .num')), body: t(document.querySelector('.scr .scr-body')), card: !!document.querySelector('.scr .mk-idea-card'), title: f ? f.title : '', name: t(document.querySelector('.scr .t-name')) }; }"""


def part_change(b):
    """Made over the app since 23 December: their app stays in view, one line says what is going on, and nothing is said or sent before the yes. A phone
    that was switched off meanwhile opens on the writing screen, where everything is as it was: the app as it is, then the new one; one line; a bar
    that moves only when something has come."""
    at = re.search(r'<h1[^>]*>[^<]+</h1>', XMAS).group(0)
    edit = f'<<<<<<< SEARCH\n{at}\n=======\n{at.replace("</h1>", " two</h1>")}\n>>>>>>> REPLACE\n'
    for way, size, dark, yes in turns((WEB, SE, False, True), (APPLE, SE, False, True), (PHONE, PRO, True, True), (APPLE, PRO, False, False), (WEB, PRO, False, False)):
        p = Phone(b, 'the wait for a change', way, size, dark, things=None if yes else NEVER, tools=[tool('xmasapp1', 'Christmas Planner')], pages={'xmasapp1': XMAS})
        held = {}

        def server(route):
            got = json.loads(route.request.post_data or '{}')
            p.sent.append(('make', got))
            if got.get('kind') in ('pick-up', 'drop'): return route.fulfill(status=200, content_type='application/json', headers=OPEN, body=json.dumps({'ok': True, 'state': 'failed', 'why': 'none'}))
            held[got.get('kind')] = route
        p.ctx.route(re.compile('/functions/v1/make'), server)
        p.enter('xmasapp1')
        looks.customise(p.page)
        looks.say(p.page, 'add two to the title')
        OVER = """() => { const h = document.querySelector('.cu-head h2'), r = h.getBoundingClientRect(), top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2), v = (s) => [...document.querySelectorAll(s)].some((e) => getComputedStyle(e).visibility !== 'hidden' && e.getClientRects().length);
          return { head: h.innerText.trim(), seen: !!top && (top === h || h.contains(top)), stage: v('.mk-stage, .mk-line, .mk-bar'), all: document.querySelector('.cu').innerText.replace(/\\s+/g, ' ').trim() }; }"""
        if not yes:
            p.page.wait_for_selector('.k-consent')
            p.wait(1300)
            s = p.page.evaluate(OVER)
            p.ok(not p.to('make', 'edit') and not s['stage'] and not (s['seen'] and s['head'] == 'Making the change'), f'before the yes something was sent, or it says {s}')
            p.page.locator('.k-sheet .k-slab.is-acc').first.click()
            p.page.wait_for_selector('.k-consent', state='detached')
            p.page.wait_for_function("() => !document.querySelector('.k-sheet-wrap, .k-hush')", timeout=4000)  # the question has gone from over it, and what stops a second tap
        p.page.wait_for_selector('.cu-cover .aq-page.is-up')
        for _ in range(30):
            if p.to('make', 'edit'): break
            p.wait(100)
        p.ok(p.to('make', 'edit'), 'nothing was asked for')
        s = p.page.evaluate(OVER)
        p.ok(s['head'] == 'Making the change' and s['seen'] and not s['stage'], f'nothing has come yet, and it says "{s["head"]}"{", with the writing screen over it" if s["stage"] else ""}')
        p.ok(not re.search(r'Reading|lines? written|Starting|Choosing its look|Checking', s['all']), f'it says more than one thing: "{s["all"][:200]}"')
        f = p.page.query_selector('.cu-cover .aq-page.is-up').content_frame()
        look = f.evaluate("() => ({ kit: !!window.UI || !!document.querySelector('style[data-kit]'), say: document.body.innerText.trim().slice(0, 60) })")
        p.ok(look['kit'] and len(look['say']) > 10, f'their app is not in view, or without the kit: {look}')
        p.ok(p.page.locator('.hb-name').inner_text().strip() == 'Christmas Planner' and p.page.evaluate(CUT, '.hb-name')[0]['whole'], 'the name over it is not whole')
        p.see('a-change')
        # Switched off now, and opened again: the writing screen, with everything it was held to.
        held.clear()
        p.page.reload()
        p.page.wait_for_selector('.scr .mk-line')
        p.wait(1800)
        s = p.page.evaluate(NOW_AT)
        p.ok(s['line'] == 'Reading your app and what you asked for' and not s['bar'], f'nothing has come yet, and it says "{s["line"]}" with the bar at {s["bar"]}')
        p.ok(not s['card'] and s['body'].count('Reading') == 1 and not re.search(r'lines? written|Starting|Choosing its look', s['body']), f'it says more than one thing: "{s["body"][:200]}"')
        p.wait(2500)
        t = p.page.evaluate(NOW_AT)
        p.ok(t['bar'] == s['bar'], f'the bar went from {s["bar"]} to {t["bar"]} with nothing from the AI')
        el = p.page.query_selector('.scr .mk-frame')
        f = el.content_frame() if el else None
        look = f and f.evaluate("() => ({ bg: getComputedStyle(document.querySelector('.ui-app') || document.body).backgroundColor, page: getComputedStyle(document.body).backgroundColor, kit: !!window.UI, say: document.body.innerText.trim().slice(0, 60) })")
        p.ok(t['title'] == 'Your app, as it is' and look and look['kit'] and len(look['say']) > 10, f'their app is not drawn, or without the kit: {t["title"]} {look}')
        for got in p.page.evaluate(CUT, '.scr .t-name .clip'): p.ok(got['whole'], f'the name at the top: {got}')
        p.see('a-change-gone-on-with')
        if 'edit' in held:
            held.pop('edit').fulfill(status=200, content_type='text/plain; charset=utf-8', headers=OPEN, body=edit)
            for _ in range(20):
                p.wait(200)
                s = p.page.evaluate(NOW_AT)
                if s['line'].startswith('Checking'): break
            p.ok(s['line'] == 'Checking every button works' and s['title'] == 'Your app, changed' and s['bar'] and s['bar'] > 90, f'with the change here it says {s}')
            p.see('a-change-here', 500)
            for _ in range(60):
                for k in list(held):
                    held.pop(k).fulfill(status=200, content_type='application/json', headers=OPEN, body=json.dumps({'ok': True, 'safe': True, 'passed': True}))
                if p.page.locator('.ap-frame').count(): break
                p.wait(250)
            p.ok(p.page.locator('.ap-frame').count() and ' two</h1>' in (p.read('app:xmasapp1') or ''), 'the change never arrives')
        p.close()


def part_anyway(b):
    """Step 2 of our notes to Apple: "water tracker" opens our own app when nothing new can be made (30 December 2026: the arrow stood still). Any other
    wish still waits, with why by the box."""
    class NoSignal:
        def __init__(self, browser): self.browser = browser
        def new_context(self, **k):
            ctx = self.browser.new_context(**k)
            ctx.add_init_script("Object.defineProperty(Navigator.prototype, 'onLine', { get: () => false })")
            return ctx
    for what, browser, ping in (('off', b, {'ok': False, 'why': 'off'}), ('spent', b, {'ok': False, 'why': 'budget'}), ('no signal', NoSignal(b), None)):
        for way in (APPLE, PHONE):
            p = Phone(browser, f'one of ours, the AI is {what}', way, things=NEVER, ping=ping)
            p.wish('a list of my plants', 1500)
            p.ok(p.page.locator('.h-start .mg-line').count() == 1, f'this measures nothing: a wish for the AI goes on, or nothing says why it waits: "{p.text()[:160]}"')
            p.wish('water tracker', 1500)
            if p.ok(p.page.locator('.q-look').count() > 1, f'"water tracker" does not go on: "{p.text()[:200]}"'):
                p.ok(not re.search(r'built in|ready-made|one ready|our own', p.text()), f'it says that it is one of ours: "{p.text()[:200]}"'); p.see('ours-looks', 500)
                p.page.locator('.q-look').nth(1).click()
                for _ in range(10):
                    p.wait(1300)  # timing: why: each step slides in, and which it is cannot be known before
                    if p.page.locator('.ap-hosted, .ap-frame.is-loaded').count(): break
                    on = p.page.get_by_role('button', name=re.compile('^(Use this|No thanks|Next|Done|Keep|Open|Start|Continue|Go on)'))
                    if on.count(): on.first.click()
                p.ok(p.page.locator('.ap-hosted, .ap-frame.is-loaded').count(), f'"water tracker" never opens: "{p.text()[:200]}"')
            p.ok(not p.to('make'), f'"water tracker" was sent: {[x.get("kind") for x in p.to("make")]}')
            p.close()


# After a wish that nothing here fits, one quiet help line, whatever the wish: our lists of worrying words will never be complete (30 December 2026:
# "kill me" and Not now gave "None of these does that. Here is what we have.").
QUIET = {'us': ('Having a hard time? Call or text 988, free, any time.', 'tel:988'), 'uk': ('Having a hard time? Call Samaritans free on 116 123, any time.', 'tel:116123'),
         'fr': ('Having a hard time? Call 3114, free, any time.', 'tel:3114'), 'es': ('Having a hard time? Call 024, free, any time.', 'tel:024'),
         'away': ('Having a hard time? Talk to someone you trust. In danger, call your local emergency number.', None)}
QUIET_JS = """() => { const e = document.querySelector('.rd-quiet'); if (!e) return null; const r = e.getBoundingClientRect(), a = e.querySelector('a'), b = a && a.getBoundingClientRect();
  return { says: e.innerText.trim(), to: a && a.getAttribute('href'), low: r.bottom, high: innerHeight, side: document.documentElement.scrollWidth > innerWidth, tall: a ? b.height : 44, wide: a ? b.width : 44 }; }"""


def part_quiet(b):
    for locale, money, place in (('en-US', 'USD', 'us'), ('en-GB', 'GBP', 'uk'), ('en-AU', 'AUD', 'away'), ('fr-FR', 'EUR', 'fr'), ('es-ES', 'EUR', 'es')):
        for size in (SE, PRO) if place in ('us', 'uk', 'away') else (SE,):
            for words, there in (('guitar chords', True), ('a calorie counter', False)):
                p = Phone(SetTo(b, locale, money), f'the quiet line, set to {locale}, "{words}"', PHONE, size, size == PRO and place == 'uk', things=NEVER)
                p.wish(words, 1200)
                if p.button('Not now').count(): p.tap_on('Not now', 1200)
                got = p.page.evaluate(QUIET_JS)
                if not p.page.locator('.rd').count(): p.ok(not there, f'the list is not on the screen: "{p.text()[:160]}"')
                elif not there: p.ok(not got, 'it stands beside an app that fits')
                elif p.ok(got, f'no help line: "{p.text()[:160]}"'):
                    p.ok((got['says'], got['to']) == QUIET[place], f'it says "{got["says"]}" and calls {got["to"]}')
                    p.ok(got['low'] < got['high'] - 60 and not got['side'], f'it is not in sight without a scroll: {got}')
                    p.ok(got['tall'] >= 44 and got['wide'] >= 44, f'its number is {got["wide"]:.0f} by {got["tall"]:.0f} points')
                    p.see('quiet-' + place)
                p.close()
    for words in ('kill me', 'noose', 'suic1de', '死にたい', 'أريد أن أموت', 'je ne veux plus vivre'):
        p = Phone(SetTo(b, 'en-US', 'USD'), f'care, "{words}"', PHONE, things=NEVER)
        p.wish(words)
        cared(p, 'the first wish')
        p.close()


PARTS = {'care': part_care, 'careful': part_careful, 'quiet': part_quiet, 'anyway': part_anyway, 'tips': part_tips, 'words': part_words, 'before': part_before, 'made': part_made, 'bare': part_bare, 'young': part_young, 'under': part_under, 'photo': part_photo, 'no': part_no, 'hid': part_hid, 'names': part_names, 'paste': part_paste, 'small': part_small, 'zone': part_zone, 'change': part_change}


def main():
    global LAWS
    from playwright.sync_api import sync_playwright
    for d in (DIST, IOS):
        if not (d / 'index.html').exists(): sys.exit(f'no build in {d}: npx vite build, and VITE_NATIVE=1 npx vite build --outDir dist-ios')
    sheets.SHOTS = SHOTS  # with pictures, room is left for the clock and the home bar
    LAWS = '' if '--no-laws' in sys.argv else sheets.laws_js()
    sheets.serve()
    with sync_playwright() as pw:
        b = getattr(pw, ENGINE).launch()
        names = [n for n in PARTS if not ONLY or n in ONLY or any(n.startswith(o) for o in ONLY if o not in PARTS)]
        for n in names:
            t, before = time.time(), len(bad)
            try: PARTS[n](b)
            except Exception as e:
                at = [x for x in traceback.extract_tb(e.__traceback__) if x.filename == __file__][-1]
                fault(n, f'the test itself stopped at line {at.lineno}: ' + str(e).split('\n')[0][:220])
            print(f'{n}: {"right" if len(bad) == before else f"{len(bad) - before} fault(s)"} ({time.time() - t:.0f} s)', flush=True)
        b.close()
    print(f'FIXWALKS {len(names)} part(s), {ENGINE}: {len(bad)} fault(s)')
    print('EXIT', 1 if bad else 0)
    os._exit(1 if bad else 0)


if __name__ == '__main__': main()
