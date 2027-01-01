"""Nothing leaves without saying so, and a report that can be undone (22 December 2026): rows 2.5, 2.10, 3.2, 5.2, 5.5, 5.6 and 5.10
of tests/launch.md, and the calls of row 1.3, tried in a browser on both built apps.

  python3 tests/privacy2.py                everything (needs dist/, dist-ios/ and scripts/kit-build.sh; about three minutes)
  python3 tests/privacy2.py --only=made    parts whose name starts with this: report, share, start, made, ready, calls, box, erase, words, laws
  python3 tests/privacy2.py --shots=DIR    pictures of every new screen as well, at 375x667 and 402x874, light and dark
  DIST=/some/dist IOS=/some/dist-ios KIT_OUT=/some/pages SRC=/some/src python3 tests/privacy2.py     other builds and their source

Every address but our own is blocked, and our server is played by the test. The phone is that of tests/consent.py; the buttons that
ask Claude in our own apps, and what is saved in each of the 32, are those of tests/health.py."""
import gzip, json, os, pathlib, re, sys, time

os.environ.setdefault('PORT', '9121')
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import consent, ready  # noqa: E402

ROOT = pathlib.Path(os.environ['SRC']).resolve().parent if os.environ.get('SRC') else ready.ROOT
SE, PRO = ready.SE, ready.PRO
ONLY, SHOTS, say, fault, flat = ready.ONLY, ready.SHOTS, ready.say, ready.fault, consent.flat
READ = lambda f: (ROOT / f).read_text()
GROWN = {**consent.GROWN, 'settings': {**consent.GROWN['settings'], 'share': ''}}  # 18 or over, in the iPhone app, with the terms accepted
YES = {**GROWN, 'ai-ok-3': True}
SAID = {**YES, 'settings': {**GROWN['settings'], 'share': 'no'}}  # and the question about counting answered
MARK = 'Zebraquartz4417'  # in everything that is saved, and in nothing that is typed

# PostHog throws away what comes from a browser that a test is driving. Its own file is told otherwise, as in tests/privacy.py.
PEOPLE = """Object.defineProperty(navigator, 'webdriver', { configurable: true, get: () => !(new Error().stack || '').includes(%s) });
  Object.defineProperty(navigator, 'userAgentData', { configurable: true, get: () => undefined });"""


class Real:
    """The browser, with every phone in it taken for a person's by the counting library."""
    def __init__(self, browser, folder):
        self.browser = browser
        self.file = next((f.name for f in sorted((folder / 'assets').glob('*.js')) if 'looks like a bot' in f.read_text(errors='ignore')), 'none')

    def new_context(self, **k):
        ctx = self.browser.new_context(**k)
        ctx.add_init_script(PEOPLE % json.dumps(self.file))
        return ctx


class Phone(consent.Phone):
    def counted(self): return [u for u in self.asked if 'posthog.com' in u]
    def net(self): return [b for n, b in self.sent if n == 'net']
    def sheet(self): return next((flat(self.page.locator(q).first.inner_text()) for q in ('.k-sheet', '.mn-sheet') if self.page.locator(q).count()), '')
    def press(self, name):
        next((b for b in (self.page.locator(q).get_by_role('button', name=name, exact=True) for q in ('.k-sheet', '.mn-sheet')) if b.count()), self.page.locator('.k-sheet').get_by_role('button', name=name, exact=True)).first.click()
        self.page.wait_for_timeout(350)
    def wait(self, ms): self.page.wait_for_timeout(ms)
    def frame(self, sel='body'):
        self.page.wait_for_selector('iframe.ap-frame.is-loaded', timeout=9000)
        f = self.page.query_selector('iframe.ap-frame').content_frame()
        f.wait_for_selector(sel, state='attached')
        return f


# An app made with AI: its button sends what is saved in it, and nothing on the page says so.
MADE = """<!doctype html>
<!--
NAME: Plant Diary
IDEA: Notes about plants.
PALETTE: #f7f3ea, #d1372c, #ffffff
-->
<html><head><meta charset="utf-8"><title>Plant Diary</title><style>body{font:18px system-ui;margin:0;padding:80px 24px 24px;background:#f7f3ea;color:#1d1a16}button,a{display:block;margin:0 0 12px;font:inherit;height:48px}</style></head>
<body><h1>Plants</h1><p id="was"></p><button id="ask">Get a tip</button><button id="two">Two at once</button><button id="food">Count it</button><button id="look">Look it up</button><p id="out">nothing yet</p><p id="odd">silence</p>
<a id="tel" href="tel:116123">Ring them</a><a id="sms" href="sms:07700900123?&body=hello">Text them</a><a id="mail" href="mailto:gran@example.com?subject=Hi&body=ready%20made">Write to them</a>
<script>
const out = (t) => { document.getElementById('out').textContent = t; }, ask = async () => { out('waiting'); const n = await host.get('note'); out('ai ' + JSON.stringify(await host.ai('A tip for this diary: ' + n, { job: 'coach', about: 'habits' }))); };
host.get('note').then((n) => { document.getElementById('was').textContent = 'saved: ' + n; });
document.getElementById('ask').onclick = ask; window.ask = ask;
document.getElementById('two').onclick = async () => { out('waiting'); const r = await Promise.all([host.ai('first ' + await host.get('note'), { job: 'explain' }), host.ai('second', { job: 'explain' })]); out('two ' + JSON.stringify(r)); };
document.getElementById('food').onclick = async () => { out('waiting'); out('food ' + JSON.stringify(await host.food({ text: await host.get('note') }))); };
document.getElementById('look').onclick = async () => { out('waiting'); out('web ' + JSON.stringify(await host.web('weather', { place: 'Leeds' }))); };
window.raw = (op, v) => { const id = 990 + Math.floor(Math.random() * 9e6); document.getElementById('odd').textContent = 'silence'; addEventListener('message', (e) => { if (e.data && (e.data.id === id || e.data.op === op)) document.getElementById('odd').textContent = 'answered'; }); parent.postMessage({ __host: 1, id, op, v }, '*'); };
</script></body></html>"""
NOTE = f'My fern {MARK} is unwell'
PLANT = {'tools': [consent.tool('aa1', 'Plant Diary')], 'app:aa1': MADE, 'd:aa1': {'note': NOTE}}


def said(f, start): f.wait_for_function("(s) => document.getElementById('out').textContent.startsWith(s)", arg=start, timeout=9000); return f.inner_text('#out')


# --------------------------------------------------------------------------------------------------------------- row 3.2
def part_report(browser):
    """A report hides the app and keeps it: "Hidden after your report", with Show again and Remove. Nothing saved in it goes."""
    p = Phone(browser, ios=True, address='#/t/aa1', ping='on', seed={**PLANT, **SAID})
    p.frame('#ask')
    p.page.click('.hb-gear')
    p.press('Report this app')
    p.press('Something harmful or upsetting')
    p.page.wait_for_selector('.k-sheet:has-text("hidden it")')
    p.page.locator('.k-sheet').get_by_role('button').last.click()
    p.page.wait_for_selector('.sh-no')
    p.wait(400)
    words = p.text('.sh-no')
    if 'Hidden after your report' not in words: fault('report', f'in its place: "{words[:110]}"')
    have = [flat(x) for x in p.page.locator('.sh-no .scr-foot button').all_inner_texts()]
    if have != ['Show again', 'Remove']: fault('report', f'the buttons are {have}')
    p.go('#/')
    if not p.has('.h-ban') or 'Hidden after your report' not in p.text('.h-ban'): fault('report', 'its card in the library does not say so')
    p.go('#/t/aa1')
    p.page.wait_for_selector('.sh-no')
    p.page.locator('.sh-no .scr-foot button').first.click()
    f = p.frame('#was')
    try: f.wait_for_function('(n) => document.getElementById("was").textContent.includes(n)', arg=NOTE, timeout=5000)
    except Exception: fault('report', 'shown again, it has lost what was saved in it')
    if p.store('d:aa1') != {'note': NOTE} or p.store('app:aa1') != MADE: fault('report', 'the app or what is in it was touched')
    # Remove asks twice, and then it is gone.
    p.page.click('.hb-gear'); p.press('Report this app'); p.press('Something harmful or upsetting')
    p.page.locator('.k-sheet').get_by_role('button').last.click()
    p.page.wait_for_selector('.sh-no'); p.wait(400)
    last = p.page.locator('.sh-no .scr-foot button').last
    last.click(); p.wait(200)
    if p.store('d:aa1') is None: fault('report', 'Remove did it at the first tap')
    p.page.locator('.k-sheet').get_by_role('button', name='Delete it').click(); p.wait(700)
    if p.store('app:aa1') or p.store('d:aa1'): fault('report', 'Remove left it on the phone')
    p.done('report')
    return 'report: "Hidden after your report", there and in the library; Show again brings it back with everything in it; Remove asks twice'


# --------------------------------------------------------------------------------------------------------------- row 5.5
ASKED = 'Can we see which screens you use? It helps us fix what is confusing. Never what you type. The counts go to PostHog, with a random name for this phone. Change it any time in You. Yes, share No thanks Privacy Policy'
def use_one(p):
    """Opens a ready-made app from the list, as somebody new would, and comes back."""
    p.go('#/ready')
    p.page.click('.rd-row[data-model="todo"]')
    p.frame()
    p.wait(700)
    if 'which screens you use' in p.sheet(): fault('share', 'it is asked over the open app')
    p.go('#/')
    p.wait(900)


def yes_twice(p, answer):
    if answer != 'Yes, share' or not p.sheet(): return False
    b = p.page.locator('.k-sheet').get_by_role('button', name=answer, exact=True).bounding_box()
    for _ in range(2): p.page.mouse.click(b['x'] + b['width'] / 2, b['y'] + b['height'] / 2); p.wait(120)
    return True


def part_share(browser):
    """Nothing is counted before an adult says yes, and they are asked once, after the first mini app they open."""
    real = Real(browser, ready.IOS)
    for answer in ('No thanks', 'closed', 'Yes, share'):
        where = f'share, a new phone, {answer}'
        p = Phone(real, ios=True, address='', ping='on')
        p.page.click('button:has-text("18 or over")')
        p.page.click('button:has-text("Yes, that is right")')
        p.page.wait_for_selector('.h-start')
        p.go('#/you'); p.wait(300); p.go('#/'); p.wait(500)
        if 'which screens you use' in p.sheet(): fault(where, 'it is asked before any app has been opened')
        use_one(p)
        if p.sheet() != ASKED: fault(where, f'after the first app the question is "{p.sheet()[:160]}"')
        else:
            box = [b.bounding_box() for b in p.page.locator('.k-sheet .p2-body button').all()]
            ink = p.page.evaluate("() => [...document.querySelectorAll('.k-sheet .p2-body button')].map((b) => { const s = getComputedStyle(b); return s.backgroundColor + s.color + s.fontSize + s.fontWeight; })")
            if len(box) != 2 or abs(box[0]['width'] - box[1]['width']) > 1 or abs(box[0]['height'] - box[1]['height']) > 1 or ink[0] != ink[1]: fault(where, f'the two buttons are not alike: {box}, {ink}')
        p.wait(3300)  # it sends what it has every three seconds
        if p.counted(): fault(where, f'counted before any answer: {p.counted()[:2]}')
        if answer == 'closed': p.page.keyboard.press('Escape')
        elif yes_twice(p, answer): pass  # two quick taps: the second is no answer to what comes next
        elif p.sheet(): p.press(answer)
        p.wait(3600)
        yes = answer == 'Yes, share'
        # Where they found us (1 January 2027): the same sheet, only after the yes, once, and the answer goes as one of our own words.
        if yes:
            if not p.sheet().startswith('Where did you find us? TikTok Instagram A friend The App Store Somewhere else Rather not say'): fault(where, f'after the yes it does not ask where they found us: "{p.sheet()[:120]}"')
            else:
                p.press('A friend'); p.wait(700)  # the stand-in refuses PostHog, which then waits, so the answer itself is not seen to go here
                if p.store('found-said') is not True or p.sheet(): fault(where, f'the answer is not kept as given, or the sheet stays: "{p.sheet()[:80]}"')
        elif 'find us' in p.sheet(): fault(where, 'after a no it asks where they found us')
        if bool(p.counted()) != yes: fault(where, f'afterwards {len(p.counted())} things went to PostHog')
        p.go('#/you'); p.page.wait_for_selector('.y2')
        if p.page.get_attribute('[role=switch][aria-label="Share how I use it"]', 'aria-checked') != str(yes).lower(): fault(where, 'the switch under You does not say so')
        p.page.goto(p.at + '#/'); p.page.reload()
        p.page.wait_for_selector('.h-ban, .h-start'); p.wait(900)
        if 'which screens you use' in p.sheet(): fault(where, 'it is asked again at the next start')
        if not yes:
            # Changed later, under You.
            p.go('#/you'); p.page.click('[role=switch][aria-label="Share how I use it"]'); p.wait(3600)
            if p.sheet() != ASKED or p.counted(): fault(where, f'the switch under You does not ask first: "{p.sheet()[:80]}", {len(p.counted())} things went')
            else:
                p.press('Yes, share')
                p.wait(3600)
                p.page.keyboard.press('Escape'); p.wait(600)
                if p.sheet(): fault(where, 'closing "Where did you find us?" does not close it')
            if not p.counted(): fault(where, 'switched on under You, nothing is counted, so this proves nothing')
        p.done(where)
    for age in ('teen', 'u13'):
        p = Phone(real, ios=True, address='', ping='on', seed={**GROWN, 'settings': {**GROWN['settings'], 'age': age, 'track': True}})
        p.page.wait_for_selector('.h-start, .rd-row')
        use_one(p); p.wait(3300)
        if 'which screens you use' in p.sheet() or p.counted(): fault('share', f'{age}: asked, or counted ({len(p.counted())})')
        p.done('share')
    # Counting was on by itself in a version from before: it stops until they are asked.
    p = Phone(real, ios=True, address='', ping='on', seed={**GROWN, 'settings': {**GROWN['settings'], 'track': True}})
    p.page.wait_for_selector('.h-start')
    use_one(p); p.wait(3300)
    if p.counted(): fault('share', 'a phone that was counted without being asked still is')
    if p.sheet() != ASKED: fault('share', 'and it is not asked')
    p.done('share')
    # The web link goes on as it was: counted from the first visit, and never this question.
    p = Phone(Real(browser, ready.DIST), address='?i=test-link', ping='on', seed={'settings': {'help': 'no', 'seen': True}, 'opened-one': True, **PLANT})
    p.page.wait_for_selector('.h-ban'); p.wait(3600)
    if not p.counted(): fault('share', 'on the web link nothing is counted any more')
    if 'which screens you use' in p.sheet(): fault('share', 'the question is on the web link')
    p.done('share')
    return 'share: nothing to PostHog from a new phone until "Yes, share"; asked once, after the first app, of adults only; the web link is as it was'


# --------------------------------------------------------------------------------------------------------------- rows 5.2, 5.7
def part_start(browser):
    """No age group before "I agree", and no name; both after it."""
    p = Phone(browser, ios=True, address='', ping='on', make='lines')
    p.page.click('button:has-text("18 or over")'); p.page.click('button:has-text("Yes, that is right")')
    p.page.wait_for_selector('.h-start'); p.wait(700)
    first = list(p.sent)
    if not first: fault('start', 'the start-up check did not go, so this proves nothing')
    for n, b in first:
        if 'age' in b or b.get('device'): fault('start', f'before any yes {n} was sent {({k: v for k, v in b.items() if k in ("age", "device")})}')
    p.wish('a counter for my press-ups')
    p.page.wait_for_selector('.k-consent')
    if len(p.of('make')): fault('start', 'the wish went before the yes')
    p.page.click('.k-consent button:has-text("I agree")')
    p.page.wait_for_selector('.q-look')
    if not any(b.get('age') == 'adult' and b.get('device') for _, b in p.of('make')): fault('start', f'after the yes the age group does not go: {[list(b) for _, b in p.of("make")][:2]}')
    p.done('start')
    p = Phone(browser, ios=True, address='', ping='on')
    p.page.click('button:has-text("Under 13")'); p.page.click('button:has-text("Yes, that is right")')
    p.page.wait_for_selector('.rd-row'); p.wait(700)
    if p.asked: fault('start', f'under 13 something started: {p.asked[:2]}')
    p.done('start')
    return 'start: before "I agree" neither the age group nor a name for the phone goes; under 13 nothing starts at all'


# --------------------------------------------------------------------------------------------------------------- row 5.10
def part_made(browser):
    """What an app made with AI is about to send is shown first, word for word, every time."""
    allow = {'app-ai:aa1': 'both'}
    for ios, address in ((True, '#/t/aa1'), (False, '?i=test-link&apple=1#/t/aa1')):
        where = 'made, iPhone' if ios else 'made, ?apple=1'
        p = Phone(browser, ios=ios, address=address, ping='on', seed={**PLANT, **SAID, **allow, **({} if ios else {'settings': {'help': 'no', 'share': 'no'}})})
        f = p.frame('#ask')
        f.click('#ask'); p.wait(500)
        s = p.sheet()
        if 'Send this to Claude?' not in s or NOTE not in s or 'habits' not in s: fault(where, f'what is about to go is not shown: "{s[:200]}"')
        if p.net(): fault(where, f'sent before anyone said so: {p.net()}')
        if not s: p.done(where); continue
        have = [b for b in p.page.locator('.k-sheet .p2-body button').all_inner_texts()]
        if have != ['Send', 'Not now']: fault(where, f'the buttons are {have}')
        p.press('Not now')
        if said(f, 'ai') != 'ai null' or p.net(): fault(where, f'after "Not now": {f.inner_text("#out")!r}, sent {p.net()}')
        # By itself, with nothing tapped: no sheet comes back.
        f.evaluate('() => { setTimeout(ask, 900); }'); p.wait(1800)
        if p.sheet() or p.net(): fault(where, 'after a no the app brought it back by itself')
        f.click('#ask'); p.wait(700)
        if NOTE not in p.sheet(): fault(where, 'a tap after a no does not show it again')
        else: p.press('Send')
        if said(f, 'ai') == 'ai null': fault(where, 'after "Send" the app gets no answer')
        if len(p.net()) != 1 or p.net()[0].get('ask') != 'A tip for this diary: ' + NOTE: fault(where, f'what went is not what was shown: {p.net()}')
        # A meal in words, the same; and two at once, one after the other, each with its own answer.
        f.click('#food'); p.wait(700)
        if NOTE not in p.sheet(): fault(where, 'words for a meal are not shown')
        else: p.press('Send')
        said(f, 'food')
        f.click('#two'); p.wait(700)
        if 'first ' + NOTE not in p.sheet() or 'second' in p.sheet(): fault(where, f'two at once: "{p.sheet()[:120]}"')
        else: p.press('Send'); p.wait(700)
        if 'second' not in p.sheet(): fault(where, 'the second of two is not shown')
        else: p.press('Send')
        said(f, 'two')
        if [b.get('ask') or b.get('text') for b in p.net()[1:]] != [NOTE, 'first ' + NOTE, 'second']: fault(where, f'sent: {p.net()[1:]}')
        # Closed while it waits: nothing goes.
        n = len(p.net()); f.click('#ask'); p.wait(500); p.go('#/'); p.wait(500)
        if len(p.net()) != n or p.page.locator('.p2-going').count(): fault(where, 'the app was closed, and it went, or the sheet stayed')
        # A look-up is not asked about each time: its own sheet said that only what it searches for goes.
        p.done(where)
    # The web link is as it was.
    p = Phone(browser, address='?i=test-link#/t/aa1', ping='on', seed={**PLANT, 'settings': {'help': 'no'}, 'ai-ok-2': True})
    f = p.frame('#ask'); f.click('#ask'); p.wait(600)
    if p.sheet() or len(p.net()) != 1: fault('made, the web link', f'changed for testers: "{p.sheet()[:60]}", {len(p.net())} sent')
    p.done('made')
    return 'made: the very words are shown before each send, "Not now" sends nothing and holds until a tap, "Send" sends exactly them; the web link is as it was'


def health():
    """The buttons and the saved things of tests/health.py, which runs as it is read: everything in it above its last part."""
    text = (ready.ROOT / 'tests/health.py').read_text()
    keep, sys.argv = sys.argv, sys.argv[:1]
    space = {'__file__': str(ready.ROOT / 'tests/health.py'), '__name__': 'health'}
    port = os.environ['PORT']
    os.environ['PORT'] = str(int(port) + 1)
    try: exec(compile(text[:text.index("\nif '--links' in sys.argv")], 'tests/health.py', 'exec'), space)
    finally: sys.argv, os.environ['PORT'] = keep, port
    return space


def marked(v, words, key=''):
    """What somebody saved, with the mark in every word of theirs (a card's two sides and an ingredient have keys of their own)."""
    if isinstance(v, dict): return {k: marked(x, words, 'side' if (key, k) in (('ing', 'n'), ('cards', 't'), ('cards', 'd')) else k) for k, x in v.items()}
    if isinstance(v, list): return [marked(x, words, key) for x in v]
    return f'{v} {MARK}' if isinstance(v, str) and v and (v in words or key == 'side') else v


def part_ready(browser):
    """Every ready-made app that can ask Claude, full of marked things: a mark goes only where a line beside the button says so."""
    import functools, http.server, threading
    h = health()
    http.server.ThreadingHTTPServer.allow_reuse_address = True
    web = http.server.ThreadingHTTPServer(('127.0.0.1', h['PORT']), functools.partial(h['Quiet'], directory=str(h['PAGES'])))
    threading.Thread(target=web.serve_forever, daemon=True).start()
    saves = json.load(gzip.open(h['SAVES']))

    def shop(app):  # the App Store version's mark is on the page before anything in it runs, as forWhom in lib/host.ts puts it there
        ctx_new = browser.new_context
        class B:
            def new_context(self, **k):
                c = ctx_new(**k)
                c.add_init_script("new MutationObserver((_, o) => { if (document.documentElement) { document.documentElement.setAttribute('data-store', '1'); o.disconnect(); } }).observe(document, { childList: true }); if (document.documentElement) document.documentElement.setAttribute('data-store', '1');")
                return c
        s = saves[app]
        return h['Phone'](B(), app, saved=marked(s['data'], set(s['words'])))

    sent = lambda p: [x for x in p.js('() => window.__sent') if x[0] in ('ai', 'food')]
    full = [a for a, s in saves.items() if MARK in json.dumps(marked(s['data'], set(s['words'])))]
    # Fasting, periods and water keep no words, and sleep's example has none; none of the four asks Claude in this version.
    if set(saves) - set(full) != {'fasting', 'periods', 'sleep', 'water'}: fault('ready', f'nothing of theirs to mark in {sorted(set(saves) - set(full))}')
    # Nothing in the code asks from a place this part does not press.
    n = 0
    for a in h['ALL']:
        code = (ROOT / f'kit/models/{a}.html').read_text()
        have = set(re.findall(r"host\.ai\([^;]*?job: '(\w+)'", code)) | ({'food'} if re.search(r'host\.food\(', code) else set())
        known = {x.job for x in h['ASKS'] if x.app == a}
        if have - known: fault('ready', f'{a}: asks Claude for {sorted(have - known)}, and nothing here presses it')
    for ask in h['ASKS']:
        where = f'ready, {ask.app}, {ask.job}'
        if ask.job in ('coach', 'explain'): continue  # none in this version (part box), and below
        p = shop(ask.app)
        if ask.job == 'cards':  # into a set that is there: the button on the first page is only for somebody with none
            p.tap('.fc-setcard'); p.tap('#set-more'); p.says('Add cards from my notes'); p.type('#nt-text', h['Q']); p.tap('#nt-go', 900)
        else: ask.go(p)
        got = sent(p)
        n += 1
        if len(got) != 1: fault(where, f'{len(got)} questions from its button')
        if MARK in json.dumps(got): fault(where, f'sent something saved: {json.dumps(got)[:200]}')
        if ask.app == 'planner':
            line = flat(p.seen())
            if got and got[0][2].get('taken') and not all(w in line for w in ('Claude', 'when your day starts and ends', "the times you're busy")): fault(where, 'the hours of their day go, and no line says so')
        p.close()
    # A card that is explained is the thing they asked about: it goes, and the line is there first.
    p = shop('flashcards')
    p.tap('#hero-review'); p.tap('#rv-why', 900)
    if sent(p): fault('ready, flashcards', 'the card went at the first tap, with nothing said')
    line = flat(p.seen())
    if 'This sends the card, front and back, to Claude' not in line: fault('ready, flashcards', 'no line beside the button')
    else:
        p.tap('#why-go', 900)
        if MARK not in json.dumps(sent(p)): fault('ready, flashcards', f'the card does not go after the tap: {sent(p)}')
    p.close()
    # A recipe of theirs, opened to change it: its ingredients go to be counted.
    p = shop('meals')
    p.tap('.ui-screen:not([hidden]) [data-tab=rc]')
    p.js("() => { const e = [...document.querySelectorAll('.ui-screen:not([hidden]) [data-open]')].find((x) => x.offsetParent && /shepherd/.test(x.textContent)); if (e) e.click(); }"); p.wait(700)
    p.tap('#rp-more'); p.says('Edit recipe', 700)
    line = flat(p.seen())
    p.tap('#ed-est', 900)
    if MARK not in json.dumps(sent(p)): fault('ready, meals', f'not tried: the recipe with the mark was not what was sent: {json.dumps(sent(p))[:160]}')
    elif 'Work it out sends the ingredients and servings above to Claude' not in line: fault('ready, meals', 'the ingredients of a saved recipe go, and no line beside the button says so')
    p.close()
    web.shutdown()
    return f'ready: {n + 2} buttons in our own apps, each app full of marked things; a mark goes only for a card and a recipe, and the line stands there first; {len(full)} of 32 marked'


# --------------------------------------------------------------------------------------------------------------- row 1.3, version 1.0
WENT = "() => { window.__went = []; addEventListener('click', (e) => { const a = e.target.closest && e.target.closest('a[href]'); if (a && /^(tel|sms|mailto):/.test(a.href)) { __went.push(a.getAttribute('href')); e.preventDefault(); } }, true); }"
def part_calls(browser):
    """An app made with AI rings, texts and writes to nobody. One of ours: a bare number or address, shown whole first."""
    quit_ = (ROOT / 'kit/models/quit.html').read_text()
    p = Phone(browser, ios=True, address='#/t/aa1', ping='on', seed={**PLANT, **SAID, 'tools': [consent.tool('aa1', 'Plant Diary'), consent.tool('qq1', 'Quit')], 'app:qq1': quit_})
    p.page.evaluate(WENT)
    left = []
    p.page.on('request', lambda r: left.append(r.url) if re.match('(tel|sms|mailto):', r.url) else None)
    p.page.on('framenavigated', lambda fr: left.append(fr.url) if re.match('(tel|sms|mailto):', fr.url) else None)
    f = p.frame('#ask')
    for id in ('tel', 'sms', 'mail'):
        f.click('#' + id); p.wait(300)
    for v in ('tel:116123', 'sms:07700900123', 'mailto:gran@example.com'):
        f.evaluate('(v) => raw("call", v)', v); p.wait(500)
        if f.inner_text('#odd') != 'silence': fault('calls', f'{v} from an app made with AI got an answer')
    if left or p.page.evaluate('() => __went') or p.sheet(): fault('calls', f'an app made with AI got through: {left}, "{p.sheet()[:60]}"')
    if not p.page.evaluate("() => location.href").startswith('http'): fault('calls', 'the page went somewhere')
    p.go('#/t/qq1')
    p.wait(1800)
    f = p.frame('body')
    p.wait(1600)
    for v, shown in (('mailto:help@example.org', 'help@example.org'), ('sms:85258', '85258')):
        f.evaluate("(v) => parent.postMessage({ __host: 1, op: 'call', v }, '*')", v); p.wait(500)
        if shown not in p.sheet(): fault('calls', f'one of ours, {v}: the address is not shown first: "{p.sheet()[:80]}"')
        elif p.page.evaluate('() => __went.length'): fault('calls', 'it went before the tap')
        else:
            p.page.click('.k-sheet a.k-slab'); p.wait(300)
            if p.page.evaluate('() => __went.pop()') != v: fault('calls', f'{v} did not go as it is')
        p.wait(1300)
    for v in ('mailto:help@example.org?subject=Hello', 'mailto:help@example.org?body=ready', 'sms:85258?&body=ready', 'sms:85258&body=x'):
        f.evaluate("(v) => parent.postMessage({ __host: 1, op: 'call', v }, '*')", v); p.wait(1600)
        if p.sheet() or p.page.evaluate('() => __went.length'): fault('calls', f'one of ours, with words in it: {v} went on')
    p.done('calls')
    return 'calls: phone, text and email from an app made with AI get no answer; from one of ours only a bare address goes, shown whole first'


# --------------------------------------------------------------------------------------------------------------- rows 2.5, 2.10
def part_box(browser):
    """Nobody types to an AI in the quit, sleep and skincare apps; the written tips are there; the care screen offers no app."""
    model = lambda m: (ROOT / f'kit/models/{m}.html').read_text()
    boxes = {'quit': ('[data-sup=talk], #s-talk', '#k-in'), 'sleep': ('#open-coach, #s-coach', '#k-in'), 'skincare': ('#t-ask, #st-ask', '#ak-q')}
    tips = {'quit': '#step', 'sleep': '#tips [data-tip]', 'skincare': '#gp-body .sk-why'}
    seed = {**SAID, 'tools': [consent.tool(m, m.title()) for m in boxes] + [consent.tool('mine', 'My Sleep')]}
    seed.update({'app:' + m: model(m) for m in boxes})
    seed['app:mine'] = model('sleep').replace('</body>', '<!-- a word of the AI --></body>')
    seed.update({'app-ai:' + m: 'both' for m in [*boxes, 'mine']})
    demo = lambda page: page.replace('<html', '<html data-demo="1"', 1)
    for m in ('quit', 'sleep', 'skincare'): seed['app:' + m + 'x'] = demo(model(m))
    for m in [*boxes, 'mine']:
        kind = 'sleep' if m == 'mine' else m
        p = Phone(browser, ios=True, address=f'#/t/{m}', ping='on', seed=seed)
        f = p.frame(); p.wait(900)
        see = f.evaluate("(s) => [...document.querySelectorAll(s)].filter((e) => !e.hidden && !e.closest('.ui-sheet[hidden]')).map((e) => e.id || e.dataset.sup)", boxes[kind][0])
        if see: fault('box', f'{m}: a way to the coach is there: {see}')
        if not f.evaluate("(s) => !!document.querySelector(s)", tips[kind]): fault('box', f'{m}: the written tips are gone')
        got = f.evaluate("async () => { const soon = new Promise((r) => setTimeout(() => r('none'), 1500)); return Promise.race([host.ai('Can I ask you something?', { job: 'coach', about: 'sleep' }), soon]); }")
        if got is not None or p.net(): fault('box', f'{m}: its page asks the coach all the same, and gets {got!r}')
        p.done('box')
    # The web link keeps the coach.
    p = Phone(browser, address='?i=test-link#/t/sleep', ping='on', seed={**seed, 'settings': {'help': 'no'}, 'd:sleep': json.load(gzip.open(ready.ROOT / 'tests/health-saves.json.gz'))['sleep']['data']})
    f = p.frame(); p.wait(900)
    if not f.evaluate("() => !document.querySelector('#s-coach').hidden"): fault('box', 'the coach has gone from the web link')
    p.done('box')
    # Row 2.10. Our server and the phone's own care screen, as they are written: numbers, a way back, and no app of any kind.
    rules, wish, no = READ('supabase/functions/make/rules.ts'), READ('supabase/functions/make/wish.ts'), READ('src/pieces/No.tsx')
    row = re.search(r"id: 'R14',[\s\S]*?\n  \},", rules).group(0)
    if re.search(r'\n\s*safe:', row): fault('box', 'the care row offers something to make')
    if not re.search(r"if \(r\.care\) return \{ row: 'R14', say: [^}]*care: true \};", wish): fault('box', 'the care answer carries more than the numbers')
    if 'good days' in no or no[no.index('export function Care'):no.index('/** What a blocked phone')].count('<Slab') != 1: fault('box', 'the care screen offers something')
    for words in ('I want to die', 'a gentle tracker for good days without cutting'):
        p = Phone(browser, ios=True, address='', ping='on', make='lines', seed=YES)
        p.wish(words)
        p.page.wait_for_selector('.rd-care')
        buttons = [flat(b) for b in p.page.locator('.scr button:visible').all_inner_texts() if b.strip()]
        if p.of('make', 'net', 'ai') or not re.search('988|116 123', p.text('.scr')) or len(buttons) > 1: fault('box', f'"{words}": the care screen has {buttons}, and sent {p.of("make", "net", "ai")}')
        p.done('box')
    return 'box: no coach in quit, sleep and skincare, ours or changed, whatever the page asks; the tips stay; the care screen has the numbers, a way back and no app'


# --------------------------------------------------------------------------------------------------------------- rows 5.6, 9
def part_erase(browser):
    """"Delete my data" says what stays."""
    for age, want in (('adult', ('your age answer', 'whether this phone is blocked', 'counts with no name')), ('u13', ('Your age answer stays',))):
        p = Phone(browser, ios=True, address='#/you', ping='on', seed={**PLANT, **SAID, 'settings': {**SAID['settings'], 'age': age}})
        p.page.click('.y-row:has-text("Delete my data")'); p.wait(500)
        s = p.sheet()
        for w in want:
            if w not in s: fault('erase', f'{age}: does not say "{w}": "{s[:300]}"')
        if 'free app' in s and 'free_used' not in re.search(r'forget_phone\(p_device text\)[\s\S]*?\$\$;', READ('supabase/migrations/20261222_6_apple.sql')).group(0): fault('erase', 'says that the free one stays used, and our server forgets it')
        p.done('erase')
    # With plans on, whether the free one is used stays too, where our server keeps it.
    kept = 'free_used' in re.search(r'forget_phone\(p_device text\)[\s\S]*?\$\$;', READ('supabase/migrations/20261222_6_apple.sql')).group(0)
    p = Phone(browser, address='?i=test-link&apple=1&pay=1#/you', ping='on', seed={**PLANT, 'settings': {'help': 'no', 'share': 'no'}})
    p.page.click('.y-row:has-text("Delete my data")'); p.wait(500)
    if ('whether its free app is used' in p.sheet()) != kept: fault('erase', f'with plans on, our server {"keeps" if kept else "forgets"} whether the free one is used, and the sheet says "{p.sheet()[:260]}"')
    p.done('erase')
    return 'erase: it says what stays, and our server does it'


def part_words(browser):
    """Sentences that are true, and only where they are."""
    page = flat(re.sub('<[^>]+>', '', READ('public/privacy.html')))
    screens = {str(f.relative_to(ROOT)): f.read_text() for d in ('src/screens', 'src/pieces', 'src/ui', 'src/pages') for f in (ROOT / d).rglob('*.ts*')}
    adults = "'teen'" not in re.search(r'export const AI_AGES[^=]*= (\[[^\]]*\])', READ('supabase/functions/_shared/who.ts')).group(1)
    line = 'AI features are for people aged 18 and over'
    if (line in page) != adults: fault('words', f'who may use the AI is {"18 and over" if adults else "13 and over"}, and the privacy page {"does not say it" if adults else "says 18"}')
    if not adults:
        for f, t in screens.items():
            if line in t: fault('words', f'{f} says the AI is for 18 and over, and the setting says 13')
    if 'We look at every report within 24 hours' not in page: fault('words', 'the privacy page does not say when a report is looked at')
    for f, t in {**screens, 'public/privacy.html': page}.items():
        if re.search(r'answer (?:every|each|all|your) reports?|reports? (?:is|are) answered', t, re.I): fault('words', f'{f} promises to answer a report')
    if 'Your answer stays on this phone' in screens['src/screens/Age.tsx']: fault('words', 'the age screen says the answer stays on this phone')
    for w in ('Nothing is counted until you say yes', 'If you use the web link', 'the sleep, quit and skincare apps have a coach'):
        if w not in page: fault('words', f'the privacy page does not say "{w}"')
    if "SHARE_FIRST: 'adult' | 'asked' = 'asked'" not in READ('src/config.ts'): fault('words', 'the privacy page says nothing is counted before a yes, and SHARE_FIRST in src/config.ts says otherwise')
    return 'words: 18 and over only where the setting says so; reports are looked at within 24 hours and never promised an answer; the privacy page says what the app does'


# --------------------------------------------------------------------------------------------------------------- how it looks
def states(browser, size, dark):
    k = dict(ios=True, size=size, dark=dark, ping='on')
    p = Phone(browser, address='', seed={**PLANT, **YES, 'opened-one': True}, **k)
    p.page.wait_for_selector('.p2-body'); p.wait(600)
    yield p, 'share'
    p.done('laws')
    long = {**PLANT, 'd:aa1': {'note': NOTE + '. ' + 'It stands by the kitchen window and I water it on Sundays. ' * 14}}
    for name, seed in (('send', PLANT), ('send-long', long)):
        p = Phone(browser, address='#/t/aa1', seed={**seed, **SAID, 'app-ai:aa1': 'both'}, **k)
        p.frame('#ask').click('#ask')
        p.page.wait_for_selector('.p2-going'); p.wait(600)
        yield p, name
        p.done('laws')
    p = Phone(browser, address='#/t/aa1', seed={**PLANT, **SAID, 'hidden-apps': {'aa1': 1}}, **k)
    p.page.wait_for_selector('.sh-no'); p.wait(400)
    yield p, 'hidden'
    p.go('#/'); p.page.wait_for_selector('.h-ban'); p.wait(900)
    yield p, 'hidden-library'
    p.done('laws')
    p = Phone(browser, address='#/you', seed={**PLANT, **SAID}, **k)
    p.page.click('.y-row:has-text("Delete my data")'); p.wait(600)
    yield p, 'delete'
    p.done('laws')
    quit_ = (ROOT / 'kit/models/quit.html').read_text()
    p = Phone(browser, address='#/t/qq1', seed={**SAID, 'tools': [consent.tool('qq1', 'Quit')], 'app:qq1': quit_}, **k)
    f = p.frame(); p.wait(1500)
    f.evaluate("() => parent.postMessage({ __host: 1, op: 'call', v: 'mailto:help@example.org' }, '*')")
    p.page.wait_for_selector('.p2-to'); p.wait(600)
    yield p, 'write'
    p.done('laws')
    saves = json.load(gzip.open(ready.ROOT / 'tests/health-saves.json.gz'))
    for m in ('flashcards', 'planner', 'meals', 'quit', 'sleep', 'skincare'):
        p = Phone(browser, address=f'#/t/{m}', seed={**SAID, 'tools': [consent.tool(m, m.title())], 'app:' + m: (ROOT / f'kit/models/{m}.html').read_text(), 'd:' + m: saves[m]['data']}, **k)
        f = p.frame(); p.wait(1200)
        js = {'flashcards': "() => { document.querySelector('#hero-review').click(); setTimeout(() => document.querySelector('#rv-why').click(), 500); }", 'planner': "() => [...document.querySelectorAll('[data-tab=ai]')].find((e) => e.offsetParent).click()",
              'quit': "() => document.querySelector('#support').scrollIntoView({ block: 'center' })", 'sleep': "() => { const e = document.querySelector('#foryou'); if (e) e.scrollIntoView({ block: 'center' }); }", 'skincare': '() => 0',
              'meals': "() => { [...document.querySelectorAll('[data-tab=rc]')].find((e) => e.offsetParent).click(); setTimeout(() => [...document.querySelectorAll('.ui-screen:not([hidden]) .ui-roundbtn')].find((x) => x.offsetParent && /add|new/i.test(x.getAttribute('aria-label') || '')).click(), 400); setTimeout(() => [...document.querySelectorAll('button')].find((x) => x.offsetParent && x.textContent.trim().startsWith('Type it in')).click(), 1000); setTimeout(() => document.querySelector('#ed-est').scrollIntoView({ block: 'center' }), 1700); }"}[m]
        f.evaluate(js); p.wait(2300)
        yield p, m
        p.done('laws')


def part_laws(browser):
    """Every new sheet: both buttons whole and in view, 44 points or more, and nothing wider than the phone."""
    n = 0
    for size in (SE, PRO):
        for dark in (False, True):
            for p, name in states(browser, size, dark):
                n += 1
                where = f'laws, {name}, {size[0]}{" dark" if dark else ""}'
                if name in ('share', 'send', 'send-long', 'delete', 'write'):
                    for b in p.page.evaluate(consent.IN_VIEW, '.k-sheet .k-slab'):
                        if not b['t']: continue  # the cross every sheet has, drawn small with a bigger place to tap (src/ui/kit.tsx)
                        if not b['whole']: fault(where, f'"{b["t"]}" is not in view')
                        if b['h'] < 44: fault(where, f'"{b["t"]}" is {b["h"]} points tall')
                if p.page.evaluate('() => document.documentElement.scrollWidth > innerWidth'): fault(where, 'wider than the phone')
                if SHOTS:
                    pathlib.Path(SHOTS).mkdir(parents=True, exist_ok=True)
                    p.page.screenshot(path=f'{SHOTS}/{name}-{size[0]}{"-dark" if dark else ""}.png')
    return f'laws: {n} screens, every button whole, in view and big enough'


def main():
    from playwright.sync_api import sync_playwright
    ready.serve()
    with sync_playwright() as pw:
        browser = pw.webkit.launch() if ready.ENGINE == 'webkit' else pw.chromium.launch(executable_path='/usr/bin/google-chrome' if os.path.exists('/usr/bin/google-chrome') else None, args=['--no-sandbox'])
        for name, part in [('report', part_report), ('share', part_share), ('start', part_start), ('made', part_made), ('ready', part_ready), ('calls', part_calls), ('box', part_box), ('erase', part_erase), ('words', part_words), ('laws', part_laws)]:
            if ONLY and not name.startswith(ONLY): continue
            t, n = time.time(), len(ready.bad)
            try: line = part(browser)
            except Exception as e: fault(name, 'stopped: ' + ' '.join(str(e).split())[:500])
            say(f'{line} ({time.time() - t:.0f}s)' if len(ready.bad) == n else f'{name}: {len(ready.bad) - n} faults ({time.time() - t:.0f}s)')
        browser.close()
    print(f'\n{len(ready.bad)} faults')
    sys.exit(1 if ready.bad else 0)


if __name__ == '__main__':
    main()
