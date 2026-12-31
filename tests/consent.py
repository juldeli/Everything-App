"""What we ask, what we say, and what a person can switch off or delete (22 December 2026): rows 3.4, 5.1, 5.2, 5.3, 5.6, 5.8, 5.9
and 8.4 of tests/launch.md, tried in a browser on both built apps.

  python3 tests/consent.py                everything (needs dist/ and dist-ios/; about four minutes)
  python3 tests/consent.py --only=ask     parts whose name starts with this: words, age, ask, app, you, first, erase, web, laws
  python3 tests/consent.py --shots=DIR    pictures of every screen as well, at 375x667 and 402x874, light and dark
  python3 tests/consent.py --engine=webkit    in the iPhone's own browser engine
  DIST=/some/dist IOS=/some/dist-ios python3 tests/consent.py     other builds (IOS: made with VITE_NATIVE=1)
  FONTCONFIG_FILE=tools/sim/fonts.conf    words as wide as on an iPhone, for the laws and the pictures

Every address but our own is blocked, and what our server would say is played by the test: nothing here can reach the live app's
server, its AI or its tracking. The phone, its storage and the laws of layout are those of tests/ready.py.

THE WORDS OF THE QUESTION ARE DECIDED (docs of 22 December, "The AI question"). They stand below letter for letter: a change to
them is Julian's, and needs a new key in src/lib/consent.ts, so that everyone is asked again. (Seven words of ours are in them, "unless you
ask Claude about it": without those the last sentence of the third paragraph is not true of a flashcard somebody asks about.)"""
import json, os, pathlib, re, sys, time

os.environ.setdefault('PORT', '8871')
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import looks  # noqa: E402
import ready  # noqa: E402

ROOT, IOS = ready.ROOT, ready.IOS
SE, PRO = ready.SE, ready.PRO
SAFE = {SE: (20, 0), PRO: (62, 34)}  # what the clock and the home bar take on each phone
ONLY, SHOTS, say, fault = ready.ONLY, ready.SHOTS, ready.say, ready.fault
SRC = lambda f: (ROOT / f).read_text()
flat = lambda t: re.sub(r'\s+', ' ', t).replace('\u2019', "'").strip()

HEADING = 'Can we send this to Claude?'
QUESTION = [
    'When we make or change an app for you, what you type and tap goes to Claude, an AI made by Anthropic, a company in the United States. A change sends the app too, but not what you saved in it.',
    'If an app reads a photo or answers a question, that is sent too. A look-up sends only what you search for.',
    'It goes through our own server. We add nothing that says who you are. What you save stays on this phone, unless you ask Claude about it.',
    "Anthropic deletes it within 30 days, unless it is flagged for breaking Anthropic's rules or the law needs it kept longer. It is not used to train Claude.",
    "Claude can get things wrong. Leave out passwords and other people's private details.",
]
UNDER = [
    'Do you agree to Everything sending this to Anthropic?',
    'I agree',
    'Not now',
    'Not now sends nothing. Some apps open without it. You can change this at any time in You, AI permission.',
    'Privacy Policy',
]
AGE_LINE = 'By tapping an answer you accept the Terms of Use and the Content rules.'
OFF_WORDS = 'Nothing is sent to Claude. Your apps and our ready-made ones still work. Making a new one from scratch, or asking for a change, waits until you turn this on.'
NEEDS = 'This needs your OK to send it to Claude'
# Untrue, or from the test phase (rows 5.8 and 8.4), or replaced by decided words: in no file of the iPhone app.
GONE = [
    'Nothing you put inside', 'Everything you make stays on this phone', 'right way for you. Your answer stays', 'sent to the AI once and not kept there', 'Nothing is kept anywhere else',
    'What is real', 'Help test it', 'While it is being tested', 'while helping test it', 'sees your apps', 'Delete what I sent', 'Delete what you sent', 'It goes straight to',
    'Before anything leaves your phone', 'Agree and carry on', 'Reset the app', 'Link code', 'Put it on my home screen', 'You are helping test this', 'then Add to Home Screen',
]
# The same, but in a file somebody else is changing (22 December 2026): said, not failed. Move a line up once it is gone.
WAITS = {'does not see it': 'src/screens/Make.tsx', 'reads every report': 'src/screens/ToolHost.tsx'}


def const(file, name):
    return re.search(r"\b" + name + r"\b[^=\n]*= '([^']*)'", SRC(file)).group(1)


# An app of the test's own: one button asks Claude, one looks something up, and what comes back is written under them. A second one
# looks something up by itself as it opens, twice, as the morning brief does.
PAGE = """<!doctype html>
<!--
NAME: %s
IDEA: Asks and looks things up.
PALETTE: #f7f3ea, #d1372c, #ffffff
-->
<html><head><meta charset="utf-8"><title>%s</title><style>body{font:18px system-ui;margin:0;padding:80px 24px 24px;background:#f7f3ea;color:#1d1a16}button{display:block;font:inherit;height:52px;margin:0 0 12px;padding:0 20px;border:0;border-radius:26px;background:#d1372c;color:#fff}</style></head>
<body><h1>%s</h1><button id="ask">Ask Claude</button><button id="look">Look it up</button><button id="own">Add one</button><p id="out">Tap one of these to try it.</p><p id="n">0</p>
<script>
const say = (t) => { document.getElementById('out').textContent = t; };
const ask = async () => { say('waiting'); const r = await host.ai('How long do I boil an egg?', { job: 'explain' }); say('ai ' + JSON.stringify(r)); };
const look = async () => { say('waiting'); const r = await host.web('weather', { place: 'Leeds' }); say('web ' + JSON.stringify(r)); };
document.getElementById('ask').onclick = ask; document.getElementById('look').onclick = look;
document.getElementById('own').onclick = () => { const n = document.getElementById('n'); n.textContent = +n.textContent + 1; };
%s
</script></body></html>"""
TRIES = PAGE % (('Egg Timer',) * 3 + ('',))
BRIEF = PAGE % (('Morning Page',) * 3 + ('setTimeout(async () => { await look(); await look(); }, 300);',))


def tool(id, name):
    return {'v': 1, 'id': id, 'def': 'app', 'name': name, 'look': {'hue': 'tomato', 'mode': 'auto', 'emoji': '\u2728', 'shape': 1}, 'made': int(time.time() * 1000), 'a': {}, 'o': {'given': name}, 'cfg': {'kind': 'app', 'wish': 'a test app'}}


APPS = {'tools': [tool('aa1', 'Egg Timer'), tool('bb2', 'Morning Page')], 'app:aa1': TRIES, 'app:bb2': BRIEF, 'd:aa1': {'eggs': 3}}
TERMS = {'v': const('src/lib/terms.ts', 'TERMS_VERSION') if (ROOT / 'src/lib/terms.ts').exists() else '', 'at': 1}
GROWN = {'settings': {'age': 'adult', 'seen': True, 'invite': 'app-ios', 'track': False, 'help': '', 'share': 'no'}, 'terms-ok': TERMS}  # share: the question about counting has been answered (tests/privacy2.py asks it)


class Phone(ready.Phone):
    """One phone. `keep` is what our server says to "delete my data": 'yes', 'old' (one that does not know the question) or 'down'."""

    def __init__(self, browser, keep='yes', size=SE, **k):
        self.keep, self.sent = keep, []  # sent: what went to our server, as (the function, what was in it)
        safe = k.pop('safe', SAFE.get(size))  # only Chrome can be told of a clock and a home bar
        super().__init__(browser, size=size, safe=safe if ready.ENGINE == 'chromium' else None, **k)
        self.page.set_default_timeout(8000)

    def outside(self, route):
        m = re.search(r'/functions/v1/([a-z]+)(-[a-d])?$', route.request.url)
        if not m: return super().outside(route)
        body = json.loads(route.request.post_data or '{}')
        self.sent.append((m.group(1), body))
        ok = lambda j, status=200: (self.asked.append(route.request.url), route.fulfill(status=status, content_type='application/json', headers=ready.OPEN, body=json.dumps(j)))
        if m.group(1) == 'net': return ok({'ok': True, 'data': 'Seven minutes'} if body.get('kind') == 'ai' else {'ok': True, 'data': {'place': 'Leeds', 'source': 'Open-Meteo'}})
        if m.group(1) == 'keep' and self.keep != 'down': return ok({'ok': True, 'n': 4}) if self.keep == 'yes' else ok({'ok': False, 'why': 'bad_kind'}, 400)
        super().outside(route)

    def of(self, *names):
        """What went to these functions, the start-up check apart."""
        return [(n, b) for n, b in self.sent if n in names and b.get('kind') != 'ping']

    def text(self, sel):
        return flat(self.page.inner_text(sel))

    def has(self, sel, wait=4000):
        try:
            self.page.wait_for_selector(sel, timeout=wait)
            return True
        except Exception:
            return False

    def go(self, at):
        self.page.evaluate('(h) => { location.hash = h; }', at)

    def drag_up(self):
        """Scrolls as a person does. (Playwright's own way also moves a page that nobody could scroll.)"""
        self.page.mouse.move(self.page.viewport_size['width'] // 2, 420)
        self.page.mouse.wheel(0, 3000)
        try: self.page.wait_for_function("() => { const e = document.querySelector('.scr-body, .y2-list'); return e.scrollTop > 0 && e.scrollTop + e.clientHeight >= e.scrollHeight - 1; }", timeout=2500)
        except Exception: pass  # nothing to scroll, or it does not: what is in view says which

    def app(self):
        self.page.wait_for_selector('iframe.ap-frame')
        f = self.page.query_selector('iframe.ap-frame').content_frame()
        f.wait_for_selector('#ask')
        return f

    def wish(self, words):
        self.page.fill('.h-start .h-box', words)
        self.page.click('.h-send')


TO_END = "() => { const l = document.querySelector('.y2-list'); if (l) l.scrollTop = l.scrollHeight; }"
# You scrolls in a list of its own (screens/You2.tsx).
IN_VIEW = """(sel) => [...document.querySelectorAll(sel)].map((b) => { const r = b.getBoundingClientRect(), x = r.left + r.width / 2; const hit = (y) => { const e = document.elementFromPoint(x, y); return !!e && (e === b || b.contains(e)); };
  return { t: b.innerText.trim(), whole: r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth && hit(r.top + 3) && hit(r.bottom - 3), h: Math.round(r.height) }; })"""


def part_words(browser):
    """The words in the files themselves: what may not be in the iPhone app, and what the pages must say."""
    js = '\n'.join(flat(f.read_text()) for f in sorted((IOS / 'assets').glob('*.js')) + [IOS / 'index.html'])
    for w in GONE:
        if flat(w) in js: fault('words', f'the iPhone app still has "{w}"')
    for w, f in WAITS.items():
        if flat(w) in js: say(f'   NOT YET: the iPhone app still has "{w}" ({f})')
    for w in [HEADING, OFF_WORDS, NEEDS, 'I agree', 'Your apps live on this phone.']:
        if flat(w) not in js: fault('words', f'the iPhone app does not have "{w}"')
    v = const('src/config.ts', 'VERSION')
    if re.search(r'Version\W{0,12}' + re.escape(v), js): fault('words', f'the iPhone app shows the version of the web link, {v}')
    page = flat(re.sub(r'<[^>]+>', ' ', (ready.DIST / 'privacy.html').read_text()))
    for w in ['within 30 days', 'not used to train', 'AI permission', 'Delete my data', 'read once more', 'Open Food Facts', 'under 13', 'PostHog', 'juliandelorenzo1@gmail.com']:
        if w.lower() not in page.lower(): fault('words', f'the privacy page says nothing of "{w}"')
    for w in ['Nothing you put inside your apps is sent', 'once and not kept there', 'none of it is sent to us', 'No name, email, contacts, location']:
        if w.lower() in page.lower(): fault('words', f'the privacy page still says "{w}"')
    return f'words: {len(GONE)} lines that were untrue or from the test phase looked for in the iPhone app, and the privacy page read'


def part_age(browser):
    """Row 3.4: the line on the age screen, both pages from it, a wrong tap put right once, and the yes kept before anything is made."""
    p = Phone(browser, ios=True, address='', ping='on')
    p.page.wait_for_selector('.age')
    said = flat(p.page.text_content('.age'))  # as it is written: WebKit leaves out the space where a line ends before a link
    if AGE_LINE not in said: fault('age', f'does not say "{AGE_LINE}"')
    if 'stays on this phone' in said: fault('age', 'says the answer stays on this phone, and the age group goes to our server')
    for name, first in [('Terms of Use', 'These are the terms between you and us'), ('Content rules', 'These are the things it does not make')]:
        if not p.page.locator(f'.age a:has-text("{name}")').count():
            fault('age', f'no link to the {name}')
            continue
        p.page.click(f'.age a:has-text("{name}")')
        if not p.has('.pg-text') or p.text('.pg h1') != name or first not in p.text('.pg-text'): fault('age', f'the {name} do not open inside the app')
        p.page.click('.pg [aria-label="Back"]')
        if not p.has('.age'): fault('age', f'no way back from the {name}')
    if p.asked: fault('age', f'something was sent before the question was answered: {p.asked[:2]}')
    # a thumb on the wrong answer: put right once, then it counts
    p.page.click('button:has-text("Under 13")')
    if not p.has('text=Under 13. Is that right?', 1500): fault('age', 'a wrong tap cannot be put right')
    else:
        if (p.store('settings') or {}).get('age') or p.store('terms-ok'): fault('age', 'the first tap was kept before it was confirmed')
        p.page.click('button:has-text("No, change it")')
        p.page.click('button:has-text("18 or over")')
    if not p.has('.h-start, .rd'): fault('age', 'the second answer does not count at once')
    s, yes = p.store('settings') or {}, p.store('terms-ok') or {}
    if s.get('age') != 'adult': fault('age', f'kept as {s.get("age")!r}')
    # Counting starts by itself only as SHARE_FIRST says, and never below 18.
    first = re.search(r"SHARE_FIRST[^=\n]*= '(\w+)'", SRC('src/config.ts'))
    if first and (s.get('track') is not False) != (first.group(1) == 'adult'): fault('age', f'18 or over: sharing starts as {s.get("track")}, and SHARE_FIRST is {first.group(1)}')
    if yes.get('v') != TERMS['v'] or time.time() * 1000 - yes.get('at', 0) > 60000: fault('age', f'the yes to the terms is kept as {yes}, not with the version {TERMS["v"]!r} and the time')
    p.done('age')
    p = Phone(browser, ios=True, address='', ping='on')
    p.page.click('button:has-text("Under 13")')
    if p.has('text=Is that right?', 1500): p.page.click('button:has-text("Yes, that is right")')
    if not p.has('.rd-row'): fault('age', 'under 13: the ready-made apps do not show')
    if p.asked: fault('age', f'under 13: something was sent: {p.asked[:2]}')
    p.done('age')
    p = Phone(browser, ios=True, address='', ping='on')
    p.page.click('button:has-text("13 to 17")')
    if p.has('text=Is that right?', 1500): p.page.click('button:has-text("Yes, that is right")')
    if not p.has('.rd-row') or (p.store('settings') or {}).get('track') is not False: fault('age', '13 to 17: the ready-made apps do not show, or sharing starts on')
    if p.has('.h-start', 300) or p.of('make'): fault('age', '13 to 17: there is a way to the AI')
    p.done('age')
    # Nothing is made without that yes: never said, and said to terms that have changed since.
    for what, terms in [('never said', None), ('said to older terms', {'v': '2025-01-01', 'at': 1})]:
        seed = {**GROWN, 'ai-ok-3': True, 'terms-ok': terms}
        p = Phone(browser, ios=True, address='', ping='on', make='lines', seed=seed)
        p.wish('a counter for my press-ups')
        if not p.has('.k-sheet:has-text("Our terms")'): fault('age', f'the yes to the terms {what}: nothing asks for it')
        elif p.of('make', 'ai', 'net'): fault('age', f'the yes to the terms {what}: the wish was sent')
        else:
            p.page.click('button:has-text("I accept both")')
            if not p.has('.q-look'): fault('age', f'the yes to the terms {what}: saying it now does not carry on')
            if (p.store('terms-ok') or {}).get('v') != TERMS['v']: fault('age', 'accepting the terms is not kept')
        p.done('age')
    return 'age: the line and its two pages, a wrong tap put right once, the yes kept with its version, and nothing made without it'


def question(p, where):
    """The question is on the screen, whole: every word in its order, and both buttons in view with nothing scrolled."""
    if not p.has('.k-consent'):
        fault(where, 'the question does not show')
        return False
    p.page.wait_for_function("() => { const s = document.querySelector('.k-consent').closest('.k-sheet'); return !s || !s.getAnimations().some((a) => a.playState === 'running'); }", timeout=3000)  # it comes up from under the screen
    title = p.text('.k-sheet-head h2')
    if title != HEADING: fault(where, f'the heading is "{title}"')
    want = QUESTION + UNDER
    got = p.text('.k-consent')
    at = 0
    for w in want:
        i = got.find(flat(w), at)
        if i < 0: fault(where, f'not as decided, or not in its place: "{w[:70]}"')
        else: at = i + len(flat(w))
    extra = got
    for w in want: extra = extra.replace(flat(w), '', 1)
    # The five headings of the new look (23 December 2026) say what each paragraph is about, and nothing more: those, in this order, and no other word.
    heads = ['What you type', 'Photos and questions', 'Not who you are', 'How long it is kept', 'It can be wrong']
    if re.sub(r'\s+', ' ', extra).strip() != ' '.join(heads): fault(where, f'says more than was decided: "{extra.strip()[:120]}"')
    for b in p.page.evaluate(IN_VIEW, '.k-consent button'):
        if not b['whole']: fault(where, f'"{b["t"]}" is not in view without scrolling')
        if b['h'] < 44: fault(where, f'"{b["t"]}" is {b["h"]} points tall')
    return True


def part_ask(browser):
    """Rows 5.1 and 5.2: the question, and what a no and a yes do."""
    for ios, name, address in [(True, 'the iPhone app', ''), (False, 'the web link with ?apple=1', '?i=test-link&apple=1')]:
        # An old yes, to the question before this one, does not count.
        p = Phone(browser, ios=ios, address=address, ping='on', make='lines', seed={**GROWN, **({} if ios else {'settings': {'help': 'no', 'share': 'no'}}), 'ai-ok-2': True})
        p.page.wait_for_selector('.h-start .h-box')
        p.page.wait_for_timeout(300)
        pings = [b for n, b in p.sent if n == 'ai' and b.get('kind') == 'ping']
        if not pings: fault(name, 'the start-up check never went')
        if any(b.get('device') for b in pings) or p.store('device'): fault(name, 'the start-up check carries a name for this phone before the yes')
        ways = [('Not now', lambda: p.page.click('.k-consent button:has-text("Not now")')), ('the cross', lambda: p.page.click('.k-sheet-head [aria-label="Close"]')), ('a tap beside it', lambda: p.page.mouse.click(180, 30)), ('Escape', lambda: p.page.keyboard.press('Escape'))]
        p.wish('a counter for my press-ups')
        for i, (way, no) in enumerate(ways):
            if not question(p, f'{name}, {way}' if i else name): break
            no()
            if not p.has('.rd-said'):
                fault(name, f'{way}: nowhere to go on from')
                break
            if p.page.inner_text('.rd-said') != '“a counter for my press-ups”': fault(name, f'{way}: the wish was not kept')
            if p.of('make', 'ai', 'net', 'keep', 'report'): fault(name, f'{way}: something was sent: {p.of("make", "ai", "net", "keep", "report")[0][0]}')
            if p.store('ai-ok-3') is not None: fault(name, f'{way}: the no was kept, as {p.store("ai-ok-3")}')
            p.page.wait_for_timeout(250)
            if p.page.locator('.k-consent').count(): fault(name, f'{way}: asked again by itself')
            p.page.click('.rd .scr-foot button')  # the next try
        else:
            if question(p, f'{name}, the next try'):
                p.page.click('.k-consent button:has-text("I agree")')
                if not p.has('.q-look'): fault(name, 'I agree: the app is not started')
                sent = p.of('make')
                if not sent or 'press-ups' not in json.dumps(sent[0][1]): fault(name, 'I agree: the wish did not go')
                elif not sent[0][1].get('device'): fault(name, 'I agree: it goes without the name our server counts by')
                if p.store('ai-ok-3') is not True: fault(name, f'I agree: kept as {p.store("ai-ok-3")!r}')
        p.done(name)
        # and once only
        p = Phone(browser, ios=ios, address=address, ping='on', make='lines', seed={**GROWN, **({} if ios else {'settings': {'help': 'no', 'share': 'no'}}), 'ai-ok-3': True})
        p.wish('a counter for my press-ups')
        if not p.has('.q-look'): fault(name, 'someone who agreed is asked again, or stopped')
        p.done(name)
    return 'ask: every word as decided, both buttons in view at 375 by 667; four ways to say no send nothing, keep the wish and are not kept; a yes goes on'


def part_app(browser):
    """Row 5.3: with the permission off, or never given, an open app sends nothing, says what it needs, and works."""
    for ios, name, address in [(True, 'an app, iPhone', ''), (False, 'an app, ?apple=1', '?i=test-link&apple=1')]:
        for off, key in [('switched off', {'ai-ok-3': False}), ('never given', {})][0 if ios else 1:]:
            where = f'{name}, permission {off}'
            p = Phone(browser, ios=ios, address=address + '#/t/aa1', ping='on', seed={**APPS, **GROWN, **({} if ios else {'settings': {'help': 'no', 'share': 'no'}}), **key})
            f = p.app()
            # Its AI part
            f.click('#ask')
            if not p.has('.nk') or NEEDS not in p.text('.nk'): fault(where, f'its AI part does not say "{NEEDS}"')
            if p.page.locator('.k-consent').count(): fault(where, 'the whole question came up over the app by itself')
            f.click('#own')
            if f.inner_text('#n') != '1': fault(where, 'the app does not go on working under the note')
            if not p.page.locator('.nk button:has-text("Review")').count():
                fault(where, 'no "Review"')
                p.done(where)
                continue
            p.page.click('.nk button:has-text("Review")')
            if question(p, where): p.page.click('.k-consent button:has-text("Not now")')
            f.wait_for_function("() => document.getElementById('out').textContent !== 'waiting'")
            if f.inner_text('#out') != 'ai null': fault(where, f'after "Not now" the app is told {f.inner_text("#out")!r}')
            p.page.wait_for_timeout(3200)
            # A look-up says what it is, and never that it goes to Claude.
            f.click('#look')
            if not p.has('.nk'): fault(where, 'a look-up is not asked about')
            elif 'Claude' in p.text('.nk'): fault(where, 'a look-up says it goes to Claude')
            elif p.page.locator('.k-sheet').count(): fault(where, 'a look-up brings the whole question up over the app by itself')  # 23 December 2026
            else: p.page.click('.nk [aria-label="Close"]')
            f.wait_for_function("() => document.getElementById('out').textContent !== 'waiting'")
            if f.inner_text('#out') != 'web null': fault(where, f'after it is closed the app is told {f.inner_text("#out")!r}')
            if p.of('make', 'ai', 'net', 'keep'): fault(where, f'something was sent: {p.of("make", "ai", "net", "keep")}')
            if any(b.get('device') for _, b in p.sent): fault(where, 'the start-up check carries a name for this phone')
            # A change to it waits too. "Not now" there leaves the app as it was.
            looks.customise(p.page)
            looks.say(p.page, 'make it blue')
            if question(p, where + ', a change'): p.page.click('.k-consent button:has-text("Not now")')
            f = p.app()
            if p.of('make', 'ai', 'net', 'keep') or p.store('app:aa1') != TRIES: fault(where, 'a change to it was sent, or it was changed')
            if not p.has('.cu:not(.is-making) .cu-box textarea', 2000) or p.page.input_value('.cu-box textarea') != 'make it blue': fault(where, 'the words of the change were not kept in the box')
            else: looks.close(p.page)
            # Closed while it waits: nothing is left over the library.
            p.page.wait_for_timeout(3200)
            f.click('#ask')
            p.page.wait_for_selector('.nk')
            p.go('#/')
            p.page.wait_for_timeout(400)
            if p.page.locator('.nk').count(): fault(where, 'the note stays when the app is closed')
            # And a yes gives the app its answer.
            p.go('#/t/aa1')
            f = p.app()
            p.page.wait_for_timeout(3200)
            f.click('#ask')
            p.page.click('.nk button:has-text("Review")')
            p.page.click('.k-consent button:has-text("I agree")')
            # The question each app has of its own there, and on the web link once the App Store version's sheets have it too.
            if ios or p.has('.k-sheet:has-text("Yes, for this app")', 900): p.page.click('.k-sheet button:has-text("Yes, for this app")')
            # What an app made with AI sends is shown first, every time (row 5.10).
            if p.has('.k-sheet:has-text("Send this to Claude?")', 2000): p.page.click('.k-sheet button:text-is("Send")')
            else: fault(where, 'what it sends is not shown before it goes')
            try: f.wait_for_function("() => /Seven minutes/.test(document.getElementById('out').textContent)", timeout=15000)
            except Exception: fault(where, f'after "I agree" the app is told {f.inner_text("#out")!r}')
            p.done(where)
        # They get on with something else under the note: it goes, and the app has its no (30 December 2026: it stayed over every screen, over Back too).
        # The same asked for again keeps it, and so does the second tap of a double one.
        where = f'{name}, carrying on under the note'
        p = Phone(browser, ios=ios, address=address + '#/t/aa1', ping='on', seed={**APPS, **GROWN, **({} if ios else {'settings': {'help': 'no', 'share': 'no'}})})
        f = p.app()
        f.click('#look')
        p.page.wait_for_selector('.nk')
        f.click('#own')
        p.page.wait_for_timeout(700)  # timing: the move this test watches is over by then
        if not p.page.locator('.nk').count(): fault(where, 'a tap in the same moment takes the note away')
        f.click('#look')
        p.page.wait_for_timeout(700)  # timing: the move this test watches is over by then
        if not p.page.locator('.nk').count(): fault(where, 'asked for again, the note goes')
        f.click('#own')
        p.page.wait_for_timeout(900)  # timing: the move this test watches is over by then
        if p.page.locator('.nk').count(): fault(where, 'the note stays over the app')
        if f.inner_text('#out') != 'web null': fault(where, f'the app is still waiting: {f.inner_text("#out")!r}')
        p.page.wait_for_timeout(700)  # timing: the move this test watches is over by then
        f.click('#look')
        if not p.has('.nk'): fault(where, 'the next look-up is not asked about')
        p.done(where)
        # One that looks things up as it opens: one note, and closing it is the end of it until they do something.
        where = f'{name}, looks things up as it opens'
        p = Phone(browser, ios=ios, address=address + '#/t/bb2', ping='on', seed={**APPS, **GROWN, **({} if ios else {'settings': {'help': 'no', 'share': 'no'}})})
        f = p.app()
        if p.has('.nk'): p.page.click('.nk [aria-label="Close"]')
        else: fault(where, 'nothing is said')
        p.page.wait_for_timeout(1200)
        if p.page.locator('.nk').count() or p.page.locator('.k-consent').count(): fault(where, 'closing the note brings it straight back')
        if p.of('net'): fault(where, 'something was sent')
        p.done(where)
    return 'app: with the permission off or never given an open app sends nothing, says what it needs, gives a way to the question, and works'


ROWS = """() => [...document.querySelectorAll('.y2 .y-row')].map((r) => ({ t: (r.querySelector('.r-title') || r).innerText.trim(), sub: r.querySelector('.r-sub') && getComputedStyle(r.querySelector('.r-sub')).display !== 'none' ? r.querySelector('.r-sub').innerText.trim() : '', href: r.getAttribute('href') || '', on: r.querySelector('[role=switch]') ? r.querySelector('[role=switch]').getAttribute('aria-checked') : '' }))"""


def part_you(browser):
    """Rows 5.3, 5.8 and 8.4: the rows of You, the switch, the version the App Store shows, our address in letters."""
    p = Phone(browser, ios=True, address='#/you', ping='on', seed={**APPS, **GROWN})
    p.page.wait_for_selector('.y2')
    rows = p.page.evaluate(ROWS)
    want = ['AI permission', 'Share how I use it', 'Buzzes', 'How your apps are kept safe', 'Privacy Policy', 'Terms of Use', 'Content rules', 'Help and contact', 'Delete my data']
    # "Look-ups" is there only while the AI is off (22 December 2026): a yes to Claude covers them.
    if not p.page.locator('.y-row:has-text("AI permission") [aria-checked="true"]').count(): want.insert(1, 'Look-ups')
    if [r['t'] for r in rows] != want: fault('you', f'the rows are {[r["t"] for r in rows]}')
    by = {r['t']: r for r in rows}
    ai = by.get('AI permission') or {}
    if ai.get('on') != 'false' or flat(ai.get('sub', '')) != OFF_WORDS: fault('you', f'AI permission before any yes: {ai}')
    said = p.text('.y2')
    if 'Your apps live on this phone.' not in said: fault('you', 'the foot does not say where their apps are')
    if const('src/lib/contact.ts', 'EMAIL') not in said: fault('you', 'our address is not there in letters')
    store = set(re.findall(r'MARKETING_VERSION = ([\d.]+);', SRC('ios/App/App.xcodeproj/project.pbxproj')))
    if store != {(re.search(r'Version ([\d.]+)', said) or [0, ''])[1]}: fault('you', f'shows version {re.findall(r"Version [^ ]*", said)}, and the App Store shows {store}')
    for w in GONE + ['Julian', 'your plan', 'Restore purchases']:
        if flat(w).lower() in said.replace(const('src/lib/contact.ts', 'EMAIL'), '').lower(): fault('you', f'says "{w}"')
    # Everything can be reached: the last row, on the smallest phone.
    p.drag_up()
    if not all(b['whole'] for b in p.page.evaluate(TO_END) or p.page.evaluate(IN_VIEW, '.y2 .y-danger')): fault('you', 'the last row cannot be scrolled to')
    # On puts the question; only a yes there turns it on. Off takes it back at once.
    flip = '[role=switch][aria-label="AI permission"]'
    for answer, on in [('Not now', 'false'), ('I agree', 'true')]:
        p.page.click(flip)
        if question(p, 'you, AI permission'): p.page.click(f'.k-consent button:has-text("{answer}")')
        p.page.wait_for_timeout(200)
        if p.page.get_attribute(flip, 'aria-checked') != on: fault('you', f'after "{answer}" the switch is {p.page.get_attribute(flip, "aria-checked")}')
    if p.store('ai-ok-3') is not True: fault('you', 'the yes is not kept')
    if OFF_WORDS in p.text('.y2'): fault('you', 'says nothing is sent when it is on')
    p.page.click(flip)
    p.page.wait_for_timeout(200)
    if p.store('ai-ok-3') is not False or p.page.get_attribute(flip, 'aria-checked') != 'false' or OFF_WORDS not in p.text('.y2'): fault('you', 'switching it off does not take the yes back')
    for row, first in [('Terms of Use', 'These are the terms between you and us'), ('Content rules', 'These are the things it does not make')]:
        p.page.click(f'.y-row:has-text("{row}")')
        if not p.has('.pg-text') or first not in p.text('.pg-text'): fault('you', f'{row} does not open inside the app')
        p.page.click('.pg [aria-label="Back"]')
        if not p.has('.y2'): fault('you', f'no way back from {row}')
    p.page.click('.y-row:has-text("How your apps are kept safe")')
    if not p.has('.sf-lead'): fault('you', '"How your apps are kept safe" does not open')
    if p.of('make', 'ai', 'net', 'keep', 'report'): fault('you', f'something was sent: {p.sent}')
    p.done('you')
    # With it off, a new app waits: the question comes at the next try, and nothing goes.
    p = Phone(browser, ios=True, address='', ping='on', make='lines', seed={**GROWN, 'ai-ok-3': False})
    p.wish('a counter for my press-ups')
    if not question(p, 'you, off, then a wish') or p.of('make'): fault('you', 'switched off, and a wish goes anyway')
    p.done('you')
    # Under 13 there is nothing to switch. Below 18 sharing starts off.
    p = Phone(browser, ios=True, address='#/you', ping='on', seed={**GROWN, 'settings': {**GROWN['settings'], 'age': 'u13'}})
    p.page.wait_for_selector('.y2')
    got = [r['t'] for r in p.page.evaluate(ROWS)]
    if 'AI permission' in got or 'Share how I use it' in got: fault('you', f'under 13 the rows are {got}')
    p.done('you')
    # The plan and "Restore purchases" are there only when plans can be bought at all.
    p = Phone(browser, address='?i=test-link&apple=1&pay=1#/you', ping='on', seed={'settings': {'help': 'no'}})
    p.page.wait_for_selector('.y2')
    got = [r['t'] for r in p.page.evaluate(ROWS)]
    if got[:2] != ['Your plan', 'Restore purchases']: fault('you', f'with plans on the rows start {got[:4]}')
    p.done('you')
    return 'you: nine rows in their words, the switch and its question, the App Store\'s version, our address, and the two pages'


KEYS = """() => new Promise((ok) => { const q = indexedDB.open('keyval-store'); q.onsuccess = () => { const g = q.result.transaction('keyval').objectStore('keyval').getAllKeys(); g.onsuccess = () => ok(g.result.map(String)); }; })"""


def part_first(browser):
    """The AI permission, our pages and our address can be reached from the first open, before there is any app; and the box where a
    change is asked for has nothing lying over its button."""
    for what, k in [('the first screen', dict(ping='on', address='')), ('the ready-made apps', dict(ping='down', address='#/ready')), ('under 13', dict(ping='on', address=''))]:
        p = Phone(browser, ios=True, seed={**GROWN, 'settings': {**GROWN['settings'], 'age': 'u13' if 'under' in what else 'adult'}}, **k)
        p.page.wait_for_selector('.h-start' if what == 'the first screen' else '.rd-row', timeout=12000)
        if not p.page.locator('[aria-label="You and settings"]').count(): fault('first', f'{what}: no way to You')
        else:
            p.page.click('[aria-label="You and settings"]')
            if not p.has('.y2'): fault('first', f'{what}: the button does not lead to You')
        p.done('first')
    p = Phone(browser, address='?i=test-link#/t/aa1', ping='on', size=ready.SMALL, seed={**APPS, 'app-prev:aa1': TRIES.replace('Look it up', 'Look up'), 'settings': {'help': 'no'}, 'ai-ok-2': True})
    p.app()
    looks.customise(p.page)
    p.page.fill('.cu-box textarea', 'make it blue')
    over = p.page.evaluate("""() => { const b = document.querySelector('.cu-go.is-on'), r = b.getBoundingClientRect(); let n = 0; for (let x = r.left + 12; x < r.right - 12; x += 8) for (const y of [r.top + 6, r.top + r.height / 2, r.bottom - 6]) { const e = document.elementFromPoint(x, y); if (!e || !(e === b || b.contains(e))) n++; } return n; }""")
    if over: fault('first', f'something lies over the button that sends a change, at {over} places')
    p.done('first')
    # Where a wish is typed, a phone that has not said yes to Claude is not told that its words go there: one of our own apps may be all it takes.
    for ok, want in ((False, 'If this needs Claude, an AI made by Anthropic, we ask you first.'), (True, 'What you type goes to Claude, an AI made by Anthropic, unless one of our own apps does it.')):
        p = Phone(browser, ios=True, address='#/make', ping='on', seed={**GROWN, 'ai-ok-3': ok})
        p.page.wait_for_selector('.mk-ask')
        if want not in p.text('.mk-ask'): fault('first', f'where a wish is typed, with the yes to Claude {"given" if ok else "not given"}: "{p.text(".mk-ask")[:200]}"')
        p.done('first')
    return 'first: You can be opened before there is any app, and nothing lies over the button that sends a change'


def part_erase(browser):
    """Row 5.6: our server's rows, then the phone. If our server cannot do it, nothing is deleted and it says so."""
    mine = {**APPS, **GROWN, 'device': 'phone-abc123', 'ai-ok-3': True, 'settings': {**GROWN['settings'], 'track': False}}
    for keep in ('down', 'old', 'yes'):
        where = f'delete my data, our server {dict(down="cannot be reached", old="does not know the question", yes="answers")[keep]}'
        p = Phone(browser, ios=True, address='#/you', ping='on', keep=keep, seed={**mine, 'settings': {**mine['settings'], 'share': 'no' if keep == 'old' else 'yes'}})
        p.page.wait_for_selector('.y2')
        if not p.page.locator('.y-row:has-text("Delete my data")').count():
            fault(where, 'there is no such row')
            p.done(where)
            continue
        p.page.click('.y-row:has-text("Delete my data")')
        p.page.wait_for_selector('.k-sheet')
        p.page.wait_for_timeout(600)  # it slides up: on a quick machine its foot was measured on the way
        if p.of('keep'): fault(where, 'it goes before it is confirmed')
        said = p.text('.k-sheet')
        if 'plan' in said: fault(where, 'speaks of a plan to somebody who has none')
        if 'our server' not in said or 'cannot be undone' not in said or 'counts' not in said: fault(where, f'does not say what goes and what stays: {said[:200]}')
        for b in p.page.evaluate(IN_VIEW, '.k-sheet button'):
            if not b['whole'] and b['t']: fault(where, f'"{b["t"]}" is not in view')
        p.page.click('.k-sheet button:has-text("Delete everything")', delay=1000)
        if keep != 'yes':
            if not p.has('.k-sheet .y-bad'): fault(where, 'it does not say that it failed')
            elif 'nothing was deleted' not in p.text('.y-bad'): fault(where, f'says "{p.text(".y-bad")}"')
            for k, v in mine.items():
                if p.store(k) != v and k != 'settings': fault(where, f'"{k}" was not left as it was')
            p.keep = 'yes'
            p.page.click('.k-sheet button:has-text("Try again")', delay=1000)
        if not p.has('.h-start, .rd'): fault(where, 'does not start again from the first screen')
        p.page.wait_for_timeout(400)
        asked = p.of('keep')
        if not asked or asked[-1][1] != {'kind': 'forget-all', 'code': 'app-ios', 'device': 'phone-abc123'}: fault(where, f'our server is asked {asked}')
        left = p.page.evaluate(KEYS)
        if [k for k in left if k.startswith(('app', 'd:', 'tools', 'ai-ok'))] and (p.store('tools') or p.store('app:aa1') or p.store('d:aa1') or p.store('ai-ok-3')): fault(where, f'still on the phone: {left}')
        s = p.store('settings') or {}
        if s.get('age') != 'adult' or s.get('track') is not False or (p.store('terms-ok') or {}).get('v') != TERMS['v']: fault(where, f'the age answer, the yes to the terms or the choice not to share is gone: {s}')
        if s.get('share') != ('no' if keep == 'old' else ''): fault(where, f'a yes to counting outlives what was deleted, or a no does not: {s.get("share")!r}')
        p.done(where)
    # A phone our server has never heard of: nothing to ask it.
    p = Phone(browser, ios=True, address='#/you', ping='on', keep='down', seed={k: v for k, v in {**APPS, **GROWN}.items()})
    if p.has('.y-row:has-text("Delete my data")'):
        p.page.click('.y-row:has-text("Delete my data")')
        p.page.click('.k-sheet button:has-text("Delete everything")', delay=1000)
        if not p.has('.h-start, .rd'): fault('delete my data, never sent anything', 'does not finish with no signal')
        if p.of('keep'): fault('delete my data, never sent anything', 'our server is asked about a phone it does not know')
    p.done('delete my data, never sent anything')
    # Somebody with a plan is told that it goes on.
    p = Phone(browser, address='?i=test-link&apple=1&pay=1#/you', ping='on', seed={'settings': {'help': 'no'}, 'plan-demo': {'tier': 'year', 'at': 1, 'demo': True}})
    p.page.wait_for_selector('.y2')
    if p.page.locator('.y-row:has-text("Delete my data")').count():
        p.page.click('.y-row:has-text("Delete my data")')
        if 'Yearly' in p.text('.y2') and 'Apple keeps billing you' not in p.text('.k-sheet'): fault('delete my data, with a plan', 'does not say that Apple keeps billing')
        if 'Yearly' not in p.text('.y2'): fault('delete my data, with a plan', 'not tried: the test could not give the phone a plan')
    p.done('delete my data, with a plan')
    return 'erase: confirmed once, our server asked in the agreed shape, then the phone; an old server or none leaves everything as it was and says so'


def part_web(browser):
    """The web link without ?apple=1: the question, its key and You as they were for testers, with the untrue lines put right."""
    p = Phone(browser, address='?i=test-link', ping='on', make='lines', seed={'settings': {'help': 'no'}})
    p.wish('a counter for my press-ups')
    p.page.wait_for_selector('.k-consent')
    if p.text('.k-sheet-head h2') != 'Before anything leaves your phone': fault('web', f'the question is headed "{p.text(".k-sheet-head h2")}"')
    p.page.click('.k-consent button:has-text("Agree and carry on")')
    if not p.has('.q-look'): fault('web', 'the journey does not start')
    if p.store('ai-ok-2') is not True or p.store('ai-ok-3') is not None: fault('web', 'the yes is kept under another key')
    if not all(b.get('device') for n, b in p.sent): fault('web', 'the start-up check has changed')
    p.done('web')
    p = Phone(browser, address='?i=test-link#/you', ping='on', size=PRO, seed={**APPS, 'settings': {'help': 'no'}})
    p.page.wait_for_selector('.y2')
    got = [r['t'] for r in p.page.evaluate(ROWS) if r['t'] != 'Buzzes']  # there only where a page can buzz: not on an iPhone
    if got != ['Help test it', 'Share how I use it', 'Delete what I sent', 'Put it on my home screen', 'What is real so far', 'Privacy', 'Help and contact', 'Reset the app']: fault('web', f'the rows are {got}')
    said = p.text('.y2')
    if 'Everything you make stays on this phone' in said: fault('web', 'still says that everything stays on this phone')
    if 'Records your screen' not in said: fault('web', '"Help test it" does not say that the screen is recorded')
    # Every row can be reached: on a tall iPhone the last ones were below the screen, on a page that did not scroll.
    p.drag_up()
    if not all(b['whole'] for b in p.page.evaluate(TO_END) or p.page.evaluate(IN_VIEW, '.y2 .y-danger')): fault('web', '"Reset the app" is below the screen and cannot be reached')
    p.page.click('button:has-text("What is real")')
    p.page.wait_for_selector('.k-sheet')
    if 'Nothing you put inside your apps is sent anywhere' in p.text('.k-sheet'): fault('web', '"What is real" still says that nothing is sent')
    p.page.click('.k-sheet button:has-text("Got it")')
    for at in ('#/page/terms', '#/page/rules'):
        p.go(at)
        p.page.wait_for_timeout(200)
        if p.page.locator('.pg-text').count(): fault('web', f'{at} opens')
    p.done('web')
    # On the two small sizes the line about the recording is there and can be brought into view.
    for size in (SE, ready.SMALL):
        p = Phone(browser, address='?i=test-link#/you', ping='on', size=size, safe=None, seed={**APPS, 'settings': {'help': 'no'}})
        p.page.wait_for_selector('.y2')
        if 'Records your screen' not in p.text('.y2'): fault('web', f'at {size} "Help test it" does not say that it records the screen')
        elif not all(b['whole'] for b in p.page.evaluate(TO_END) or p.page.evaluate(IN_VIEW, '.y2 .y-danger')): fault('web', f'at {size} the last row cannot be scrolled to')
        p.done('web')
    return 'web: the question, its key, the start-up check and the rows of You are as they were'


def states(browser, size, dark):
    """Every new screen, one after another."""
    k = dict(size=size, dark=dark, ping='on')
    p = Phone(browser, ios=True, address='', **k)
    p.page.wait_for_selector('.age')
    yield p, 'age'
    p.page.click('button:has-text("13 to 17")')
    p.page.wait_for_selector('text=Is that right?')
    yield p, 'age-sure'
    p.done('laws')
    for id in ('terms', 'rules'):
        p = Phone(browser, ios=True, address=f'#/page/{id}', **k)
        p.page.wait_for_selector('.pg-text')
        yield p, id
        p.page.evaluate("() => { const e = document.querySelector('.pg-text'); e.scrollTop = e.scrollHeight; }")
        yield p, id + '-end'
        p.done('laws')
    p = Phone(browser, ios=True, address='', make='lines', seed=GROWN, **k)
    p.wish('a counter for my press-ups')
    p.page.wait_for_selector('.k-consent')
    yield p, 'question'
    p.page.evaluate("() => { const e = document.querySelector('.ck-words'); e.scrollTop = e.scrollHeight; }")
    yield p, 'question-end'
    p.page.click('.k-consent button:has-text("Not now")')
    p.page.wait_for_selector('.rd-said')
    p.page.wait_for_timeout(900)
    yield p, 'not-now'
    p.done('laws')
    p = Phone(browser, ios=True, address='#/you', seed={**APPS, **GROWN, 'ai-ok-3': False}, **k)
    p.page.wait_for_selector('.y2')
    yield p, 'you-off'
    p.page.locator('.y2-foot').last.scroll_into_view_if_needed()
    yield p, 'you-end'
    p.keep = 'down'
    p.put_name()
    p.page.click('.y-row:has-text("Delete my data")')
    p.page.wait_for_selector('.k-sheet')
    yield p, 'delete'
    p.page.click('.k-sheet button:has-text("Delete everything")', delay=1000)
    p.page.wait_for_selector('.y-bad')
    yield p, 'delete-failed'
    p.done('laws')
    p = Phone(browser, ios=True, address='#/you', seed={**GROWN, 'ai-ok-3': True}, **k)
    p.page.wait_for_selector('.y2')
    yield p, 'you-on'
    p.done('laws')
    p = Phone(browser, address='?i=test-link&apple=1&pay=1#/you', seed={'settings': {'help': 'no'}, 'terms-ok': TERMS, 'plan-demo': {'tier': 'year', 'at': 1, 'demo': True}}, **k)
    p.page.wait_for_selector('.y2')
    yield p, 'you-plans'
    p.page.click('.y-row:has-text("Delete my data")')
    p.page.wait_for_selector('.k-sheet')
    yield p, 'delete-with-a-plan'
    p.done('laws')
    p = Phone(browser, address='?i=test-link&apple=1', make='lines', seed={'settings': {'help': 'no'}}, **k)
    p.wish('a counter for my press-ups')
    p.page.wait_for_selector('.k-sheet:has-text("Our terms")')
    yield p, 'terms-asked'
    p.page.click('.k-sheet button:has-text("Content rules")')
    p.page.wait_for_selector('.k-sheet .pg-text')
    yield p, 'terms-asked-rules'
    p.done('laws')
    p = Phone(browser, ios=True, address='#/t/aa1', seed={**APPS, **GROWN, 'ai-ok-3': False}, **k)
    f = p.app()
    f.click('#ask')
    p.page.wait_for_selector('.nk')
    yield p, 'needs-ok'
    p.page.click('.nk [aria-label="Close"]')
    p.page.wait_for_timeout(3200)
    f.click('#look')
    p.page.wait_for_selector('.nk')
    yield p, 'needs-ok-look-up'
    p.done('laws')
    # What changed on the web link too, words only.
    p = Phone(browser, address='?i=test-link#/you', seed={**APPS, 'settings': {'help': 'yes'}}, **k)
    p.page.wait_for_selector('.y2')
    yield p, 'web-you'
    for row, name in [('What is real', 'web-real'), ('Reset the app', 'web-reset'), ('Delete what I sent', 'web-forget')]:
        p.page.click(f'.y-row:has-text("{row}")')
        p.page.wait_for_selector('.k-sheet')
        yield p, name
        p.page.click('.k-sheet-head [aria-label="Close"]')
        p.page.wait_for_timeout(60)
    p.done('laws')
    p = Phone(browser, address='?i=test-link', make='lines', seed={'settings': {'help': 'no'}}, **k)
    p.wish('a counter for my press-ups')
    p.page.wait_for_selector('.k-consent')
    yield p, 'web-question'
    p.done('laws')
    p = Phone(browser, address='?i=test-link', seed={**APPS, 'settings': {'help': ''}}, **k)
    p.page.wait_for_selector('.help')
    yield p, 'web-help'
    p.done('laws')
    p = Phone(browser, ios=True, address='#/ready', ping='down', size=size, dark=dark, seed={**GROWN, 'ai-ok-3': True})
    p.shelf(9500)
    p.tap('calories')
    p.page.wait_for_selector('iframe.ap-frame')
    g = p.page.query_selector('iframe.ap-frame').content_frame()
    g.wait_for_function("() => !!window.host && !!window.UI")
    g.evaluate("() => { const b = document.createElement('button'); b.id = 'zz-photo'; b.textContent = 'Photo'; b.style.cssText = 'position:fixed;left:40%;top:50%;z-index:99999;width:90px;height:60px'; b.onclick = () => { b.remove(); host.photo(); }; document.body.appendChild(b); }")
    # Our own apps go straight to the phone's camera from a tap (26 December 2026); asked for with no tap, the sheet comes as it does in an app made with AI
    p.page.evaluate("() => Object.defineProperty(navigator, 'userActivation', { value: { isActive: false } })")
    g.click('#zz-photo')
    p.page.wait_for_selector('.k-sheet:has-text("Add a photo")')
    yield p, 'photo'
    p.done('laws')


def put_name(self):
    """Gives the phone the random name our server would know it by, while the app is open."""
    self.page.evaluate("""() => new Promise((ok) => { const q = indexedDB.open('keyval-store'); q.onsuccess = () => { const t = q.result.transaction('keyval', 'readwrite'); t.objectStore('keyval').put('phone-abc123', 'device'); t.oncomplete = () => { q.result.close(); ok(); }; }; })""")
    self.page.reload()
    self.page.wait_for_selector('.y2')
    self.page.locator('.y2-foot').last.scroll_into_view_if_needed()


Phone.put_name = put_name


# What the laws find on screens that are not this work's: the bar above an open app, and on the web link the rows of You on a short
# phone (42 points) and the phone's own red. All of it is as it was.
RED = [f'contrast | {w}' for w in ('Reset the app', 'Remove everything', 'Delete it and stop')]
OLD = {'needs': ['corner | Home'], 'photo': ['corner | Home'], 'web': ['tap_crowded | '] + RED}


def part_laws(browser):
    """The laws of layout on every new screen, on two iPhones, light and dark. With --shots a picture of each."""
    js, n = ready.laws_js(), 0
    to = pathlib.Path(SHOTS) if SHOTS else None
    if to: to.mkdir(parents=True, exist_ok=True)
    for size, name in [(SE, '375x667'), (PRO, '402x874')]:
        for dark in (False, True):
            for i, (p, state) in enumerate(states(browser, size, dark)):
                p.page.wait_for_timeout(150)
                if to: p.page.screenshot(path=str(to / f'{i + 1:02d}-{state}-{name}-{"dark" if dark else "light"}.png'))
                p.page.evaluate(js)
                p.page.wait_for_timeout(80)
                for f in p.page.evaluate('() => window.__check()'):
                    if any(x in f for x in OLD.get(state.split('-')[0], [])): continue
                    fault(f'laws, {name}{", dark" if dark else ""}, {state}', f[:260])
                n += 1
    return f'laws: {n} screens measured on two iPhones, light and dark' + (f', with pictures in {to}' if to else '')


def main():
    from playwright.sync_api import sync_playwright
    ready.serve()
    with sync_playwright() as pw:
        browser = pw.webkit.launch() if ready.ENGINE == 'webkit' else pw.chromium.launch(executable_path='/usr/bin/google-chrome' if os.path.exists('/usr/bin/google-chrome') else None, args=['--no-sandbox'])
        for name, part in [('words', part_words), ('age', part_age), ('ask', part_ask), ('app', part_app), ('you', part_you), ('first', part_first), ('erase', part_erase), ('web', part_web), ('laws', part_laws)]:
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
