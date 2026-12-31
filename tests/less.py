#!/usr/bin/env python3
"""How much stands between a person and their first app: taps, questions and words of ours, counted in the real built app
(23 December 2026, Julian: "remove stuff that would make it more uncomfortable, irritating, displeasing").

  python3 tests/less.py                       every walk, against the numbers in CAPS (two builds needed, below)
  python3 tests/less.py --only=iphone-made    one walk (or several, with commas)
  python3 tests/less.py --words               prints every screen of ours, one by one, with its words
  python3 tests/less.py --shots=DIR           and a picture of each (--size=402x874, --dark)
  python3 tests/less.py --engine=webkit       the iPhone's own engine (the usual one; chromium works too)

  npx vite build --outDir /tmp/less/web ; VITE_NATIVE=1 npx vite build --outDir /tmp/less/ios
  DIST=/tmp/less/web IOS=/tmp/less/ios PORT=9461 python3 tests/less.py

The walks, each on a phone that has never had the app on it:
  iphone-made    the iPhone app, a wish that the AI makes            web-made   the same on the web link
  iphone-ours    a wish for one of our 32 (a to do list)             web-ours   the same
  iphone-ready   one of our 32 with no AI: from the list that comes after "Not now"
and then, not on the way to the first app:
  iphone-home, web-home     the first minute in it and the first time back in the library: the tips, and what is asked there
  iphone-day     the next day: opened again, and the app opened again
  iphone-using   an app the AI made that looks one thing up, asks Claude three things and takes two photos: what comes over it

What is counted. A TAP is a finger on the screen, the fewest a person can get by with who takes the first thing offered (the keyboard is not
counted). A QUESTION is anything they have to answer before they can go on. A WORD is a word of ours that can be seen without scrolling,
on every screen, sheet, note and tip they pass; the words of the mini app itself are not ours to count, but its first-time tips are.

NONE OF THE THREE MAY RISE WITHOUT A REASON. When one has to, raise its number in CAPS and write the line in WHY, with the date and whose
word it was. When one falls, bring the number down with it: the test asks for that too, so the ground that was won is kept.

Our server is stood in for by the real app writer with a made-up AI (as in tests/reviewer.py): nothing here can reach the live app, and the
AI always asks the same four questions (two for one of our own), so a change in these numbers is a change in our screens."""
import json, os, pathlib, re, subprocess, sys, time

ROOT = pathlib.Path(__file__).resolve().parent.parent
os.environ.setdefault('PORT', '9461')  # and the one after it, for the stand-in of our server
os.environ.setdefault('IOS', '/tmp/less/ios')
os.environ.setdefault('DIST', '/tmp/less/web')
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
OPT = dict(a[2:].split('=', 1) if '=' in a else (a[2:], '1') for a in sys.argv[1:] if a.startswith('--'))
sys.argv = sys.argv[:1]  # the walk whose phone this is reads flags of the same names
import native, ready, reviewer as R  # noqa: E402

ENGINE, SIZE, DARK = OPT.get('engine', 'webkit'), tuple(map(int, OPT.get('size', '375x667').split('x'))), 'dark' in OPT
SHOTS = OPT.get('shots', '')

# walk: (taps, questions, words). WebKit, 375x667, 23 December 2026, after the free cuts were joined. On 0.89.0, before them:
#   iphone-made 15, 11, 712; web-made 13, 9, 580; iphone-ours 14, 10, 709; web-ours 12, 8, 567; iphone-ready 4, 2, 158;
#   iphone-home 4, 1, 74; web-home 4, 1, 141; iphone-day 2, 0, 44; iphone-using 6, 6, 262.
CAPS = {
    'iphone-made': (14, 10, 426),
    'web-made': (12, 8, 351),
    'iphone-ours': (14, 9, 340),
    'web-ours': (12, 7, 271),
    'iphone-ready': (7, 3, 271),
    'iphone-home': (4, 1, 95),
    'web-home': (4, 1, 148),
    'iphone-day': (1, 0, 29),
    'iphone-using': (6, 6, 262),
}
SLACK = 44  # words: the ideas in the library and the line beside the bar are not the same few words every time, and a slow machine is caught on one more screen of the wait
# Every time a number above went up: (date, walk, what, from, to, why, whose word).
WHY = [
    ('29 December 2026', 'iphone-ready', 'taps', 6, 7, 'the four starts stand on the first screen only once somebody is in the box, so using one takes a tap on the box first; typing a wish takes no more than before', 'Julian picked the screen ("yes do 10"), which has one place to start; the extra tap follows from it and is ours, he was not asked about it by itself'),
    ('26 December 2026', 'iphone-ours, web-ours', 'taps', '13, 11', '14, 12', 'with their app on the phone they try looks and fonts, and "Use this look" takes one', 'Julian: "Yes, build it", on a film and the line "It adds one tap each on the look and the font"'),
    ('23 December 2026', 'iphone-ready', 'taps, questions and words', '4, 2, 158', '6, 3, 271', 'the "Ready now" button went from the first screen, so the list comes after "Not now" to Claude', 'Julian: "it just looks shitty to have that when we don\'t need it"'),
    ('23 December 2026', 'iphone-home', 'words', 74, 95, 'the question about counting names PostHog and links to the Privacy Policy (14 words); the rest is longer ideas under "Make another"', "Apple's reviewer skill (4a6c1c3d)"),
]

# Every word of ours on the screen now: the sheet or note on top when there is one, else the page. Never what is in an app's own frame.
SEEN = r"""() => { const sheet = [...document.querySelectorAll('.k-sheet, .nk')].filter((e) => e.getBoundingClientRect().height > 8).pop(), top = sheet || document.querySelector('#app'), out = [];
  const shows = (e, r) => { if (!r || r.width < 2 || r.height < 2 || r.bottom < 3 || r.top > innerHeight - 3 || r.right < 3 || r.left > innerWidth - 3) return false;
    for (let a = e; a; a = a.parentElement) { const s = getComputedStyle(a); if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity < 0.05) return false;
      if (a !== e && /auto|scroll|hidden|clip/.test(s.overflowY)) { const b = a.getBoundingClientRect(); if (r.top > b.bottom - 3 || r.bottom < b.top + 3 || r.left > b.right - 3 || r.right < b.left + 3) return false; } } return true; };
  const w = document.createTreeWalker(top, NodeFilter.SHOW_TEXT);
  for (let n = w.nextNode(); n; n = w.nextNode()) { if (!n.nodeValue.trim() || n.parentElement.closest('style, script, svg, .h-mk, .h-icon2-mark')) continue; const g = document.createRange(); g.selectNodeContents(n); if (shows(n.parentElement, g.getBoundingClientRect())) out.push(n.nodeValue.trim()); }
  for (const e of top.querySelectorAll('input, textarea')) if (!e.value && e.placeholder && !e.matches('.h-box') && shows(e, e.getBoundingClientRect())) out.push(e.placeholder);
  return { sheet: !!sheet, words: out.join(' ').replace(/\s+/g, ' ').trim() }; }"""
# The next day, for the page and every app in it.
TOMORROW = """(() => { const D = Date, on = 26 * 3600e3; const T = function (...a) { return new.target ? (a.length ? new D(...a) : new D(D.now() + on)) : new D(D.now() + on).toString(); };
  T.prototype = D.prototype; T.UTC = D.UTC; T.parse = D.parse; T.now = () => D.now() + on; window.Date = T; })()"""


class Glass(R.Glass):
    """The web link's phone: a finger, and none of the iPhone app's plug-ins."""

    def new_context(self, **k):
        if self.engine == 'chromium': k['is_mobile'] = True
        ctx = self.browser.new_context(**k, has_touch=True)
        ctx.add_init_script(R.FETCH)
        ctx.add_init_script("Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => undefined })")
        return ctx


LAST = []  # the phone that walks now: where it stopped, when it stops


class Phone(R.Phone):
    def __init__(self, browser, walk, web=False, seed=None):
        self.taps, self.questions, self.screens, self.web = 0, 0, [], web
        LAST[:] = [self]
        if not web: super().__init__(browser, ENGINE, SIZE, dark=DARK, seed=seed, walk=walk, hand=True)
        else:
            self.engine, self.size, self.dark, self.walk, self.hand, self.answered = ENGINE, SIZE, DARK, walk, True, False
            self.log, self.say, self.n, self.strangers, self.counted = [], {}, 0, [], []
            ready.Phone.__init__(self, Glass(browser, ENGINE), size=SIZE, dark=DARK, ping='on', address='?i=web-tester', seed=seed)
            self.page.set_default_timeout(12000)
            self.page.wait_for_selector('#app .scr', timeout=20000)
        self.wait(900)

    def finger(self, at, wait=650):
        """One tap."""
        at.scroll_into_view_if_needed()
        at.tap()
        self.taps += 1
        self.wait(wait)

    def press(self, name, wait=650):
        l = self.page.get_by_role('button', name=re.compile('^' + re.escape(name[:-1])) if name.endswith('*') else name, exact=not name.endswith('*') or None)
        l.first.wait_for(state='attached')
        some = [i for i in range(l.count()) if l.nth(i).is_visible()]
        self.finger(l.nth((some or [0])[-1]), wait)

    def see(self, name, q=False, words=None):
        """A screen of ours: its words, a picture, and whether it asks something."""
        got = self.page.evaluate(SEEN)['words'] if words is None else words
        self.questions += q
        self.screens.append((name, len(re.findall(r"\S*[\w£]\S*", got)), q, got))
        if SHOTS:
            pathlib.Path(SHOTS).mkdir(parents=True, exist_ok=True)
            self.page.screenshot(path=f'{SHOTS}/{self.walk}-{len(self.screens):02d}-{name}-{SIZE[0]}{"-dark" if DARK else ""}.png')
        return got

    def sum(self): return self.taps, self.questions, sum(s[1] for s in self.screens)

    def frame(self): return self.app(600)


def age(w):
    w.see('how-old', q=True)
    w.press('18 or over', 900)
    if w.page.get_by_role('button', name='Yes, that is right', exact=True).count():
        w.see('is-that-right', q=True)
        w.press('Yes, that is right', 1300)


def wish(w, words):
    """The first screen, the wish, and everything that is asked until the app is open."""
    w.see('first-screen')
    w.finger(w.page.locator('.h-start .h-box').first, 300)
    w.page.keyboard.type(words)
    w.wait(200)
    w.press('Make it', 1200)
    ask = w.page.locator('.k-sheet').get_by_role('button', name=re.compile('^(I agree|Agree and carry on)$'))
    try: ask.first.wait_for(timeout=9000)  # on a busy machine it is later than the wait above
    except Exception: pass
    w.wait(300)
    if ask.count():
        w.see('send-to-claude', q=True)
        w.finger(ask.first, 500)
    seen, end = [], time.time() + 100
    while time.time() < end and not w.page.locator('iframe.ap-frame').count():
        # Read in one go: asked for and then read, it can be gone in between, when the app opens.
        t = w.page.evaluate("() => { const h = document.querySelector('.q-ask'); return h ? h.innerText : ''; }")
        reading = w.page.locator('.q-reading').count()
        at = 'reading' if reading else t
        if not at or at in seen or 'making' in str([s for s in seen]) and t.startswith(('Making ', 'Building ', 'Opening ')):
            w.wait(120)
            continue
        waiting = t.startswith(('Making ', 'Building ', 'Opening '))
        w.wait(450)
        if w.page.locator('iframe.ap-frame').count(): break
        now = w.page.evaluate("() => { const h = document.querySelector('.q-ask'); return h ? h.innerText : ''; }")
        if not reading and now != t: continue  # it moved on while it came in
        seen.append('making' if waiting else at)
        name = 'the-wait' if waiting else re.sub(r'\W+', '-', at.lower()).strip('-')[:32]
        # The looks can come while "Reading" is looked at, and they are counted as a screen of their own next: 351 or 401 words, by the machine (31 December 2026).
        w.see(name, q=not reading and not waiting, words=w.page.evaluate(SEEN)['words'].split('Pick its look')[0] if reading else None)
        if reading or waiting: continue
        foot = w.page.locator('.q-foot button:not(.k-icon)')
        looks = w.page.locator('.q-look:not(.jn-ghost)')
        if 'look' in t:
            # From here each step takes the AI a while, as it does in life, so what is said beside the questions is always the same.
            R.server({'takes': 11000})
            w.finger(looks.first, 500)
            if w.page.locator('.q-use').count(): w.finger(w.page.locator('.q-use').first, 500)
        elif w.page.locator('.q-use').count(): w.finger(w.page.locator('.q-use').first, 500)
        elif w.page.locator('.q-font').count(): w.finger(w.page.locator('.q-font').first, 500)
        elif foot.count() and re.match('Keep', foot.last.inner_text()): w.finger(foot.last, 500)
        elif w.page.locator('.q-type').count(): w.finger(w.page.locator('.jn:not(.jn-waiting) .q-none').first, 500)
        elif w.page.locator('.q-opt').count():
            w.finger(w.page.locator('.q-opt').first, 500)
            go = w.page.locator('.q-foot').get_by_role('button', name='Next', exact=True)
            if go.count() and w.page.locator('.q-ask').first.inner_text() == t: w.finger(go.first, 500)
        elif foot.count(): w.finger(foot.last, 500)
    w.frame()


# (a wish that is only "a to do list" opens ours with no AI and nothing asked of Claude, since 0.99: python3 tests/askpics.py --only=known)
MADE, OURS = 'a Christmas planner with presents and a budget', 'a to do list for my jobs at home'


def writes(ours=False):
    """What the made-up AI says from now on: the Christmas planner, or that this wish is for our own To Do, with the two questions it may ask."""
    text = R.asked()
    if ours:
        text = R.asked('To Do', 'to do list', ('My List', 'Today', 'Get It Done'), [
            {'t': 'q', 'id': 'q1', 'when': 'design', 'ask': 'What is it mostly for?', 'pick': 'many', 'opts': [R.OPT('home', 'Home', 'Jobs, bills and errands'), R.OPT('tag', 'Work', 'Meetings and deadlines'), R.OPT('list', 'Studying', 'Essays and reading')], 'none': 'A bit of everything'},
            {'t': 'q', 'id': 'q2', 'when': 'design', 'ask': 'How do you plan your day?', 'pick': 'one', 'opts': [R.OPT('calendar', 'The night before', 'Tomorrow, ready'), R.OPT('star', 'As it comes', 'Add it, tick it off')], 'none': 'You choose'}],
            ('Add a task in one line', 'Dates in plain words', 'Tick it off'))
        text = text.replace('"model": ""', '"model": "todo", "sort": "list"', 1)
    R.writes(1200, ask=text)


def made(b, web=False, ours=False):
    writes(ours)
    w = Phone(b, ('web' if web else 'iphone') + ('-ours' if ours else '-made'), web)
    if not web: age(w)
    wish(w, OURS if ours else MADE)
    return w


def shelf(b):
    """The list of our own apps comes up after "Not now" to Claude: there is no button to it on the first screen since 23 December 2026."""
    w = Phone(b, 'iphone-ready')
    age(w)
    w.see('first-screen')
    w.finger(w.page.locator('.h-start .h-box').first, 400)  # the starts come once they are in the box (29 December 2026)
    w.press('Planner', 400)
    # and who it is for: the plain word alone opens our planner at once, and nobody is asked about Claude (since 0.99)
    b_ = w.page.locator('.h-box').first; b_.fill(b_.input_value().strip() + ' for my grandmother'); w.wait(200)
    w.press('Make it', 1200)
    w.see('send-to-claude', q=True)
    w.press('Not now', 1000)
    # Until the sheet has risen and stands still: on a busy machine it was counted while it was still coming up, 48 words short (25 December 2026).
    w.page.wait_for_function("""() => { const r = document.querySelector('.rd-row'); if (!r) return false; const at = r.getBoundingClientRect(); let o = 1; for (let e = r; e; e = e.parentElement) o *= +getComputedStyle(e).opacity;
      const key = at.top + ',' + o; const same = window.__rest && window.__rest.key === key; if (!same) window.__rest = { key, t: Date.now() }; return o > .99 && at.top < innerHeight - 100 && same && Date.now() - window.__rest.t > 300; }""", timeout=15000)
    w.see('our-own-apps')
    w.finger(w.page.locator('.rd-row[data-model="todo"]').first, 300)
    w.frame()
    return w


def tips(w, wait=9):
    """Each first-time tip, read and tapped away."""
    f, had = w.app(0), []
    while True:
        t, end = None, time.time() + (3 if had else wait)
        while time.time() < end and (not t or t['say'] in had):
            t = f.evaluate(R.TIP)
            w.wait(150)
        if not t or t['say'] in had: return
        had.append(t['say'])
        all_ = f.evaluate("() => [...document.querySelector('everything-tips').shadowRoot.querySelectorAll('.tip *')].filter((e) => !e.children.length && e.tagName !== 'STYLE').map((e) => e.textContent.trim()).join(' ')")
        w.see(f'tip-{len(had)}', words=all_)
        f.locator('everything-tips .next').tap()
        w.taps += 1
        w.wait(700)


def home(b, web=False):
    """From the moment the first app is open: only what comes after it is counted."""
    w = made(b, web)
    w.walk = 'web-home' if web else 'iphone-home'
    w.taps, w.questions, w.screens = 0, 0, []
    tips(w)
    w.press('Home', 1900)
    asks = w.page.locator('.k-sheet, .help')
    if asks.count():
        w.see('asked-at-home', q=True)
        w.press('No thanks', 1200)
    w.see('library')
    return w


def day(b):
    """The next day."""
    w = shelf(b)
    tips(w)
    w.press('Home', 1900)
    if w.page.locator('.k-sheet').count(): w.press('No thanks', 900)
    w.walk, w.taps, w.questions, w.screens = 'iphone-day', 0, 0, []
    w.ctx.add_init_script(TOMORROW)
    w.restart()
    if w.page.locator('.k-sheet').count(): w.see('asked-as-it-opens', q=True)
    w.see('library')
    w.press('Open To Do*', 1300)
    tips(w)
    if w.page.locator('.k-sheet').count(): w.see('asked-in-the-app', q=True)
    return w


# An app of the AI's that does what it is told to on a tap.
ASKS = """window.said={};function ask(n,f){var b=document.createElement('button');b.id=n;b.textContent=n;b.style.cssText='font:600 17px system-ui;height:44px;margin:4px;padding:0 16px';document.body.prepend(b);b.onclick=function(){said[n]='';Promise.resolve(f()).then(function(v){said[n]=v?'yes':'no'})}}
ask('look',function(){return host.web('weather',{place:'Leeds'})});ask('claude',function(){return host.ai('How often does a fern need water?',{job:'explain'})});ask('photo',function(){return host.photo()});"""
PLANTS = ('<!doctype html>\n<!-- NAME: Plant Diary\nIDEA: What needs water, and when.\nSHORT: What needs water today\nPALETTE: #f3f7ec, #3b7d3a, #1c2b17\n-->\n<html lang="en"><head><meta charset="utf-8"><title>Plant Diary</title></head>'
          '<body style="font:17px/1.4 system-ui;margin:0;padding:12px 20px;background:#f3f7ec;color:#1c2b17"><p>The fern by the window likes a little every few days.</p><script>' + ASKS + '</script></body></html>')


def using(b):
    """What comes over an app that is in use, for somebody who said yes to Claude long ago."""
    now = int(time.time() * 1000)
    terms = re.search(r"TERMS_VERSION = '([^']+)'", (ROOT / 'src/lib/terms.ts').read_text()).group(1)
    t = {'v': 1, 'id': 'plantapp', 'def': 'app', 'name': 'Plant Diary', 'look': {'hue': 'leaf', 'mode': 'auto', 'emoji': '✨', 'shape': 1}, 'made': now - 3 * 86400000, 'a': {}, 'o': {'given': 'Plant Diary'}, 'cfg': {'kind': 'app', 'wish': 'a plant diary'}}
    w = Phone(b, 'iphone-using', seed={'tools': [t], 'app:plantapp': PLANTS, 'settings': {'invite': 'app-ios', 'seen': True, 'help': 'no', 'share': 'no', 'track': False, 'sound': False, 'age': 'adult'}, 'ai-ok-3': True, 'terms-ok': {'v': terms, 'at': now}})
    w.say['web'] = {'ok': True, 'data': {'source': 'Open-Meteo', 'now': 9}}
    w.say['ai'] = {'ok': True, 'data': 'Every three days or so.'}
    w.press('Open Plant Diary*', 1500)
    w.taps = 0
    f = w.frame()
    for n, what in enumerate(['look', 'claude', 'claude', 'claude', 'photo', 'photo']):
        f.locator('#' + what).tap()  # the app's own button: not ours to count
        w.wait(1300)
        for _ in range(4):
            s = w.page.locator('.k-sheet, .nk')
            if not s.count(): break
            w.see(f'{what}-{n + 1}', q=True)
            go = s.last.get_by_role('button', name=re.compile('^(Review|I agree|Yes, for this app|Yes|Send)$'))
            if not go.count():  # the photo sheet: closed again, there is no camera here
                w.page.keyboard.press('Escape')
                w.taps += 1
                w.wait(1200)
                break
            w.finger(go.last, 1300)
        if what != 'photo': w.must(f.evaluate(f'said.{what}') == 'yes', f'{what} {n + 1} got no answer')
    return w


JOBS = {'iphone-made': lambda b: made(b), 'web-made': lambda b: made(b, True), 'iphone-ours': lambda b: made(b, False, True), 'web-ours': lambda b: made(b, True, True), 'iphone-ready': shelf,
        'iphone-home': lambda b: home(b), 'web-home': lambda b: home(b, True), 'iphone-day': day, 'iphone-using': using}


def main():
    from playwright.sync_api import sync_playwright
    for d in (ready.IOS, ready.DIST):
        if not (d / 'index.html').exists(): sys.exit(f'less: no build in {d}. The top of this file says how to make the two.')
    want = [x for x in OPT.get('only', '').split(',') if x] or list(JOBS)
    ready.serve()
    stand_in = subprocess.Popen(['node', 'scripts/hold-check.mjs', f'--serve={R.OURS}'], cwd=ROOT, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, text=True)
    bad = []
    try:
        stand_in.stdout.readline()
        with sync_playwright() as pw:
            b = getattr(pw, ENGINE).launch()
            for name in want:
                for tries in range(2):  # a busy machine: what stops once is walked again before it is believed
                    try:
                        w = JOBS[name](b)
                        break
                    except Exception as e:
                        w = None
                        at = LAST[0].screens[-1][0] if LAST and LAST[0].screens else 'nothing'
                        try: on = LAST[0].text()[:240]
                        except Exception: on = ''
                        print(f'  {name}: stopped after "{at}" ({str(e).splitlines()[0][:160]}), on "{on}"', flush=True)
                if not w:
                    bad.append(f'{name} did not get to its end')
                    continue
                got = w.sum()
                cap = CAPS.get(name)
                # A slow machine can read a screen before its words are on it (26 December, iphone-made: 374 in the cloud, 479 here), so a fall is walked again.
                for _ in range(3):  # (twice was not enough on 30 December: 345 in the cloud, 401 here)
                    if not (cap and ENGINE == 'webkit' and got[:2] == cap[:2] and got[2] < cap[2] - SLACK): break
                    try: again = JOBS[name](b)
                    except Exception: again = None
                    if again and again.sum()[2] > got[2]: w, got = again, again.sum()
                print(f'{name}: {got[0]} taps, {got[1]} questions, {got[2]} words on {len(w.screens)} screens' + (f'   (at most {cap[0]}, {cap[1]}, {cap[2]})' if cap else ''), flush=True)
                if 'words' in OPT:
                    for n, c, q, t in w.screens: print(f'    {c:4} {"asks" if q else "    "} {n}: {t}')
                # Another size of phone shows other words of the same screen, so only the smallest is held to them.
                for what, have, most in zip(('taps', 'questions', 'words'), got, cap or got):
                    if what == 'words' and (SIZE != (375, 667) or ENGINE != 'webkit'): continue
                    room = SLACK if what == 'words' else 0
                    if have > most + room: bad.append(f'{name}: {have} {what}, and {most} was the most. Take something out, or write in WHY what it is for and who said so')
                    if have < most - room: bad.append(f'{name}: only {have} {what} now, {most} before. Good: bring CAPS down to it, so that it stays')
                try: w.close()
                except Exception: pass
            b.close()
    finally:
        stand_in.terminate()
    for (kind, what), _ in R.FAULTS.items():
        if kind in ('must', 'error'): bad.append(f'{kind}: {what}')
    for x in bad: print('FAULT ' + x)
    print(f'less: {len(want)} walks, {len(bad)} faults')
    return 1 if bad else 0


if __name__ == '__main__': sys.exit(main())
