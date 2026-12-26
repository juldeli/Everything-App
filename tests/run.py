"""Walks the whole app at phone sizes and fails on anything that scrolls, clips or breaks.

  python3 tests/run.py            # build must exist in dist/ (npm run build)
  python3 tests/run.py --shots    # also save screenshots to tests/shots/
  python3 tests/run.py --only-main | --only-logs | --only-live | --only-ai   # one part of the walk
  PORT=8792 python3 tests/run.py --only-logs                  # a second run at the same time

It serves dist/ on a local port, then drives Chrome with Playwright.
"""
import re as _re_empty
import datetime, http.server, json, os, re, socketserver, sys, tempfile, threading, time, functools, pathlib
from playwright.sync_api import sync_playwright
import looks

ROOT = pathlib.Path(__file__).resolve().parent.parent
DIST = ROOT / ('dist-preview' if '--preview' in sys.argv else os.environ.get('WEB') or 'dist')
SHOTS = ROOT / 'tests' / 'shots'
WANT_SHOTS = '--shots' in sys.argv
# Public sources the app reads straight from the phone (the brief, food search); the walk cannot reach them.
OUTSIDE = ('wikipedia.org', 'espn.com', 'coingecko.com', 'frankfurter', 'open-meteo.com', 'algolia.com', 'openfoodfacts.org')
PORT = int(os.environ.get('PORT', '8791'))  # set PORT to run parts side by side
problems = []
shot_n = [0]

class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass


# The empty-space check of tests/apps.py, used on Everything's own screens too (0.43).
EMPTY_JS = _re_empty.search(r'EMPTY = r"""(.*?)"""', open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'apps.py')).read(), _re_empty.S).group(1)

def to_describe(page):
    """The library's Make me a bar opens the make page (0.39); the describe page is one step on from there."""
    page.get_by_role('button', name='Make me a').click(); page.wait_for_timeout(350)
    assert page.locator('.h-start').count() == 1, 'the library bar should open the make page with the examples'
    page.evaluate("location.hash = '#/make?k=' + Math.random().toString(36).slice(2)"); page.wait_for_timeout(350)


def serve():
    handler = functools.partial(Quiet, directory=str(DIST))
    # One connection at a time let a single idle connection (a browser's preconnect) hold up every page after it (21 Dec).
    socketserver.ThreadingTCPServer.allow_reuse_address = True
    socketserver.ThreadingTCPServer.daemon_threads = True
    httpd = socketserver.ThreadingTCPServer(('127.0.0.1', PORT), handler)
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd

FIT_JS = """
() => {
  const app = document.getElementById('app');
  if (!app) return ['no app'];
  const out = [];
  const r = app.getBoundingClientRect();
  if (app.scrollHeight > app.clientHeight + 1) out.push('app scrolls ' + app.scrollHeight + '>' + app.clientHeight);
  if (document.documentElement.scrollHeight > window.innerHeight + 1) out.push('page scrolls');
  const vis = (el) => { const s = getComputedStyle(el); return s.visibility !== 'hidden' && s.display !== 'none' && el.getClientRects().length > 0; };
  // The top-most layer is what the person sees: a sheet if one is open, else the screen.
  const sheets = app.querySelectorAll('.k-sheet');
  const sess = app.querySelector('.fc-sess');
  const scope = sheets.length ? sheets[sheets.length - 1] : (sess || app);
  for (const el of scope.querySelectorAll('button, a, input, textarea, h1, h2, .big, .r-title, .b-opt-label')) {
    if (!vis(el)) continue;
    if (el.closest('.h-bans, .lb-scroll, .y2-list, .y2-under')) continue; // (You is one page that scrolls, over the library held still: tests/you2.py)
    // the library's list of cards scrolls when there are more than fit (0.43): never a grid like a home screen
    if (el.closest('[data-drift]')) continue; // a strip that moves sideways on purpose (the wall of apps): only it may run past the edges
    const b = el.getBoundingClientRect();
    if (b.width === 0 || b.height === 0) continue;
    const name = (el.getAttribute('aria-label') || el.textContent || el.className || '').trim().slice(0, 30);
    if (b.bottom > r.bottom + 1.5) out.push('below screen: ' + el.tagName + ' "' + name + '" by ' + Math.round(b.bottom - r.bottom));
    if (b.top < r.top - 1.5) out.push('above screen: ' + el.tagName + ' "' + name + '"');
    if (b.right > r.right + 1.5) out.push('off right: ' + el.tagName + ' "' + name + '" by ' + Math.round(b.right - r.right));
    if (b.left < r.left - 1.5) out.push('off left: ' + el.tagName + ' "' + name + '"');
  }
  // Any element that is cut off inside a non-scrolling box.
  for (const el of scope.querySelectorAll('.scr-body, .k-sheet-body, .k-sheet, .b-grid, .scr-foot, .tr-hero, .fc-home, .br-story, .hb-grid, .lg-hero, .lg-tiles, .lg-panel, .lg-top, .lg-chart, .lg-dots, .lg-opts')) {
    if (!vis(el) || el.matches('.lb-scroll')) continue; // (the library on trial is a page that scrolls)
    if (el.scrollHeight > el.clientHeight + 2) out.push('clipped: .' + el.className.split(' ')[0] + ' ' + el.scrollHeight + '>' + el.clientHeight);
    if (el.scrollWidth > el.clientWidth + 2) out.push('wide: .' + el.className.split(' ')[0] + ' ' + el.scrollWidth + '>' + el.clientWidth);
  }
  // Buttons whose own text does not fit inside them.
  for (const el of scope.querySelectorAll('.k-slab, .k-chip, .k-tab')) {
    if (!vis(el)) continue;
    // An icon's button reaches further than it looks (44 points, a ::before in styles.css, 22 December 2026): there its own contents are measured.
    const wide = el.classList.contains('k-icon') ? [...el.children].some((c) => c.getBoundingClientRect().width > el.getBoundingClientRect().width + 2) : el.scrollWidth > el.clientWidth + 2;
    if (wide) out.push('text too wide in button: "' + (el.textContent || '').trim().slice(0, 30) + '"');
  }
  return out;
}
"""

# Reads and writes the app's own storage (idb-keyval's default database), for the tests that need
# to plant something a person could not do by tapping. Ends inside an async function: add the body and "}".
STORE_JS = """async () => {
  const db = await new Promise((res, rej) => { const q = indexedDB.open('keyval-store'); q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error); });
  const get = (k) => new Promise((res, rej) => { const q = db.transaction('keyval').objectStore('keyval').get(k); q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error); });
  const put = (k, v) => new Promise((res, rej) => { const t = db.transaction('keyval', 'readwrite'); t.objectStore('keyval').put(v, k); t.oncomplete = () => res(); t.onerror = () => rej(t.error); });
"""

class Run:
    def __init__(self, page, tag):
        self.page = page
        self.tag = tag
        self.errors = []
        # The brief's public sources cannot be reached from here: the network either refuses them (ERR_) or answers with a
        # page of its own, which the browser reports as a CORS refusal. Either way it is the network, not the app.
        page.on('console', lambda m: self.errors.append(m.text) if m.type == 'error' and 'favicon' not in m.text and 'Failed to load resource' not in m.text and 'ERR_' not in m.text and 'example.com' not in m.text and not ('blocked by CORS policy' in m.text and any(h in m.text for h in OUTSIDE)) else None)
        page.on('pageerror', lambda e: self.errors.append('PAGEERROR ' + str(e)) if 'oops is not defined' not in str(e) else None)  # the walk's own broken app, made to be repaired

    def check(self, label, shot=True):
        self.page.wait_for_timeout(260)
        issues = self.page.evaluate(FIT_JS)
        for i in issues:
            problems.append(f'[{self.tag}] {label}: {i}')
        if self.errors:
            for e in self.errors:
                problems.append(f'[{self.tag}] {label}: console: {e[:200]}')
            self.errors.clear()
        if WANT_SHOTS and shot:
            shot_n[0] += 1
            d = SHOTS / self.tag
            d.mkdir(parents=True, exist_ok=True)
            safe = ''.join(c if c.isalnum() else '-' for c in label)[:40]
            self.page.screenshot(path=str(d / f'{shot_n[0]:03d}-{safe}.png'))

    def tap(self, selector_or_text, exact=False, nth=0):
        loc = self.page.locator(selector_or_text) if selector_or_text[:1] in '.#[' or ' >> ' in selector_or_text else self.page.get_by_role('button', name=selector_or_text, exact=exact)
        loc.nth(nth).click()

    def text(self):
        return self.page.locator('#app').inner_text()

    # ---- builder ----
    def q(self):
        return self.page.locator('.b-q').first.inner_text()

    def build(self, plan, label, typed=None, shots=()):
        """plan: {question substring: choice}. choice = option text, list of option texts, or ('other', text)."""
        p = self.page
        # The first screen of a link with AI has no way into the tap builder any more (0.15.0): open it by its address.
        self.tap('Make my first tool') if p.get_by_role('button', name='Make my first tool').count() else self.tap('Make a tool', nth=0) if p.locator('.scr-foot').get_by_role('button', name='Make a tool').count() else p.evaluate("location.hash = '#/new?k=' + Date.now()") if p.locator('.h-v2').count() else None
        steps = 0
        seen_q = []
        while True:
            p.wait_for_timeout(330)
            if p.locator('.b-wait').count():  # the AI is working out a typed wish
                self.check(f'{label} thinking', shot='think' in shots)
                p.wait_for_selector('.b-wait', state='detached', timeout=20000)
                continue
            if p.locator('.b-build').count():
                p.wait_for_selector('.t-name', timeout=15000)
                break
            if p.get_by_role('button', name='Build it').count():
                self.check(f'{label} review', shot=True)
                self.tap('Build it')
                p.wait_for_timeout(200)
                self.check(f'{label} building', shot='build' in shots)
                continue
            question = self.q()
            seen_q.append(question)
            steps += 1
            if steps > 30:
                problems.append(f'[{self.tag}] {label}: builder did not finish; last question {question!r}')
                return 0
            self.check(f'{label} q {question[:24]}', shot=True)
            choice = None
            for key, val in plan.items():
                if key.lower() in question.lower():
                    choice = val
                    break
            grid = p.locator('.b-grid > button')
            multi = p.locator('.scr-foot .k-slab.sz-lg').count() > 0
            # Too much choice puts people off: one-answer questions show five options at most
            # ("something else" included), pick-several lists six plus "something else".
            if not p.locator('.b-grid.is-swatch, .b-grid.is-emoji').count() and grid.count() > (7 if multi else 5):
                problems.append(f'[{self.tag}] {label}: {grid.count()} options on "{question[:40]}"')
            if isinstance(choice, tuple) and choice[0] == 'other':
                grid.last.click()
                p.wait_for_timeout(250)
                self.check(f'{label} other sheet {question[:16]}')
                if p.locator('.k-sheet input, .k-sheet textarea').count():
                    p.locator('.k-sheet input, .k-sheet textarea').first.fill(choice[1])
                else:
                    for ch in choice[1]:
                        p.locator('.k-sheet .k-key', has_text=ch).first.click()
                p.locator('.k-sheet .k-slab.sz-lg').last.click()
                if multi:
                    p.wait_for_timeout(150)
                    p.locator('.scr-foot .k-slab.sz-lg').click()
                continue
            if multi:
                picks = choice if isinstance(choice, list) else ([choice] if choice else None)
                if picks is None:
                    n = min(2, grid.count())
                    for i in range(n):
                        grid.nth(i).click()
                else:
                    for t in picks:
                        p.locator('.b-grid > button', has_text=t).first.click()
                p.wait_for_timeout(120)
                self.check(f'{label} picked {question[:20]}', shot=False)
                p.locator('.scr-foot .k-slab.sz-lg').click()
            else:
                if choice is None:
                    grid.first.click()
                elif isinstance(choice, int):
                    grid.nth(choice).click()
                else:
                    p.locator('.b-grid > button', has_text=choice).first.click()
        p.wait_for_timeout(900)
        self.check(f'{label} tool open')
        return steps

    def home(self):
        self.page.get_by_role('button', name='Home').click()
        self.page.wait_for_timeout(250)

# The opener's taps. T('Food and drink', 'Calorie tracker') is: Make me a tracker, for food and drink, a calorie tracker.
def T(group, tool): return {'Make me': 'tracker', 'tracker for what': group, 'want to track': tool}
def PL(tool): return {'Make me': 'planner', 'kind of planner': tool}
def ST(tool): return {'Make me': 'study tool', 'kind of study': tool}
BRIEF = {'Make me': 'daily brief'}
def WISH(text): return {'Make me': ('other', text)}

def tile(page, label):
    """The number on the small tile with this label."""
    return page.locator('.lg-tile', has_text=label).first.locator('b').inner_text().strip()


def keypad(page, digits):
    for ch in digits:
        page.locator('.k-sheet .k-key', has_text=ch).first.click()

def swipe(page, cdp, sel, dx):
    box = page.locator(sel).bounding_box()
    x = box['x'] + box['width'] / 2; y = box['y'] + box['height'] / 2
    cdp.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [{'x': x, 'y': y}]})
    for i in range(1, 9):
        cdp.send('Input.dispatchTouchEvent', {'type': 'touchMove', 'touchPoints': [{'x': x + dx * i / 8, 'y': y}]})
        page.wait_for_timeout(12)
    cdp.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []})
    page.wait_for_timeout(420)

def scenario(browser, tag, width, height, dark):
    ctx = browser.new_context(viewport={'width': width, 'height': height}, has_touch=True, is_mobile=True, device_scale_factor=2, color_scheme='dark' if dark else 'light')
    page = ctx.new_page()
    cdp = ctx.new_cdp_session(page)
    r = Run(page, tag)
    ctx.route('**/functions/v1/ai', no_ai)
    kept1 = []
    ctx.route('**/functions/v1/keep', lambda route: (kept1.append(route.request.post_data or ''), route.fulfill(status=200, content_type='application/json', headers={'access-control-allow-origin': '*'}, body='{"ok":true}')))
    page.goto(f'http://127.0.0.1:{PORT}/index.html?i=test1')
    page.wait_for_selector('#app .scr')
    if '--preview' not in sys.argv:
        # The helping question (0.18) is never asked before they have an app (21 December): it comes when they first come
        # back to their library with one, and is answered no here (checked at the reset below).
        page.wait_for_timeout(600)
        assert not page.locator('.scr.help').count(), 'nothing should be asked before they have made an app'
        answer_help(page)
    r.check('home first run')

    # 1. Calorie tracker, every food path.
    n = r.build({**T('Food and drink', 'Calorie tracker'), 'aiming': 'Lose weight', 'daily target': '2,000', 'eye on': ['Protein', 'Carbs', 'Fat'],
                 'add food': ['common foods', 'packaged', 'Typing', 'photo'], 'meals': 'Breakfast', 'coming back': 'A streak', 'called': 'Fuel', 'face': 0, 'colour': 0, 'Light or dark': 'Match'}, 'calories', shots=('build',))
    assert n >= 11, f'calorie builder had only {n} steps'
    page.get_by_role('button', name='Add food').click(); page.wait_for_timeout(300)
    r.check('food sheet common')
    page.locator('.k-sheet .r-row').first.click(); page.wait_for_timeout(250)
    r.check('food portion')
    page.get_by_role('button', name='More', exact=True).click()
    page.locator('.k-sheet .k-slab.sz-lg').first.click(); page.wait_for_timeout(350)
    r.check('calories after banana')
    assert '158' in r.text() or '157' in r.text(), 'banana x1.5 should log about 158 kcal: ' + r.text()[:200]
    page.get_by_role('button', name='Add food').click(); page.wait_for_timeout(250)
    page.locator('.k-chip', has_text='Type it').click(); page.wait_for_timeout(200)
    r.check('food type')
    page.locator('.k-sheet input').first.fill('Chicken curry and rice from the canteen')
    keypad(page, '650')
    page.locator('.k-sheet .k-slab.sz-lg').click(); page.wait_for_timeout(350)
    page.get_by_role('button', name='Add food').click(); page.wait_for_timeout(250)
    page.locator('.k-chip', has_text='Packaged').click(); page.wait_for_timeout(200)
    r.check('food packaged')
    page.get_by_role('button', name='Close').click(); page.wait_for_timeout(200)
    r.check('calories today with two entries')
    page.locator('.scr-body .r-row').first.click(); page.wait_for_timeout(250)
    r.check('entry sheet')
    page.get_by_role('button', name='Close').click()
    page.locator('.k-tab', has_text='History').click(); page.wait_for_timeout(300)
    r.check('calories history')
    page.get_by_role('button', name='Not quite').click(); page.wait_for_timeout(250)
    r.check('fit sheet')
    page.get_by_role('button', name='Close').click()
    page.get_by_role('button', name='Change or remove').click(); page.wait_for_timeout(250)
    r.check('tool menu')
    page.locator('.k-sheet .k-slab', has_text='Change how it works').click(); page.wait_for_timeout(450)
    r.check('edit review')
    page.locator('.b-rev-row', has_text='Daily target').click(); page.wait_for_timeout(400)
    r.check('edit target step')
    page.locator('.b-grid > button').last.click(); page.wait_for_timeout(250)
    r.check('target keypad')
    keypad(page, '1000')
    r.check('target keypad too low')
    page.locator('.k-sheet .k-key').last.click(); page.locator('.k-sheet .k-key').last.click(); page.locator('.k-sheet .k-key').last.click(); page.locator('.k-sheet .k-key').last.click()
    keypad(page, '2350')
    page.locator('.k-sheet .k-slab.sz-lg').click(); page.wait_for_timeout(500)
    page.get_by_role('button', name='Save changes').click(); page.wait_for_timeout(500)
    assert '2,350' in r.text(), 'edited target should show 2,350: ' + r.text()[:300]
    r.check('calories after edit')
    r.home(); r.check('home one tool')

    # 2. Water with quick buttons and a custom target.
    r.build({**T('Food and drink', 'Water tracker'), 'much a day': ('other', '1800'), 'drink from': ['A glass', 'A small bottle', 'A big bottle'], 'coming back': 'A plant', 'called': ('other', 'Wet stuff'), 'face': 1, 'colour': 5, 'Light or dark': 'Dark'}, 'water')
    page.locator('.tr-quick .k-slab').nth(1).click(); page.wait_for_timeout(200)
    page.locator('.tr-quick .k-slab').nth(2).click(); page.wait_for_timeout(200)
    page.locator('.tr-quick .k-slab').nth(2).click(); page.wait_for_timeout(1300)
    r.check('water target hit')
    assert 'Target hit' in r.text(), 'water should hit target'
    r.home()

    # 3. Habits.
    r.build({**PL('Habit tracker'), 'kind': 'Health', 'which ones': ['Work out', '8 hours', 'Stretch'], 'which days': 'Every day', 'coming back': 'week of dots', 'nudge': 'Morning', 'called': 'Habits', 'face': 2, 'colour': 3, 'Light or dark': 'Light'}, 'habits')
    rows = page.locator('.hb-row')
    assert rows.count() == 3, f'expected 3 habits, got {rows.count()}'
    rows.nth(0).click(); page.wait_for_timeout(150); rows.nth(1).click(); page.wait_for_timeout(150); rows.nth(2).click(); page.wait_for_timeout(1300)
    r.check('habits all done')
    assert '3 of 3' in r.text().replace('\n', ' '), 'habits count: ' + r.text()[:200]
    page.get_by_role('button', name='Set it').click(); page.wait_for_timeout(250)
    r.check('nudge sheet')
    page.get_by_role('button', name='Close').click()
    page.locator('.k-tab', has_text='Week').click(); page.wait_for_timeout(250)
    r.check('habits week')
    r.home()

    # 4. Flashcards: ready deck, flip with real touch swipes, then multiple choice.
    r.build({**ST('Flashcards'), 'learning': 'Humanities', 'which subject': 'Economics', 'cards coming from': 'Micro', 'coming back': 'A streak', 'called': 'Economics', 'face': 1, 'colour': 6, 'Light or dark': 'Match'}, 'cards')
    assert '16' in page.locator('.fc-due .big').inner_text(), 'with no limit on new cards, all 16 of the ready-made deck are there to study: ' + page.locator('.fc-due').inner_text()
    r.check('cards home: today and the sets')
    assert 'Your sets' in r.text() and 'Micro' in r.text(), 'the flashcards home should be the library of sets: ' + r.text()[:300]
    page.locator('.fc-go').click(); page.wait_for_timeout(350)
    r.check('flip front')
    page.locator('.fc-card').last.click(); page.wait_for_timeout(250)
    r.check('flip back')
    # A star on the card in hand, from the top bar: outside the swipe area, so it can never start a swipe.
    page.locator('.scr-top .fc-star').click(); page.wait_for_timeout(150)
    assert page.locator('.scr-top .fc-star.is-on').count() == 1, 'tapping the star should star the card in hand'
    swipe(page, cdp, '.fc-stage', 220)
    swipe(page, cdp, '.fc-stage', -220)
    # leave mid-drag, come back: swiping must still work (a bug a tester hit)
    box = page.locator('.fc-stage').bounding_box()
    cdp.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [{'x': box['x'] + 150, 'y': box['y'] + 150}]})
    cdp.send('Input.dispatchTouchEvent', {'type': 'touchMove', 'touchPoints': [{'x': box['x'] + 190, 'y': box['y'] + 150}]})
    page.evaluate("() => { window.dispatchEvent(new Event('blur')); document.dispatchEvent(new Event('visibilitychange')); }")
    cdp.send('Input.dispatchTouchEvent', {'type': 'touchCancel', 'touchPoints': []})
    page.wait_for_timeout(300)
    before = page.locator('.scr-top .small').inner_text()
    swipe(page, cdp, '.fc-stage', 220)
    after = page.locator('.scr-top .small').inner_text() if page.locator('.fc-end').count() == 0 else 'end'
    assert before != after, f'swipe after an interrupted drag did nothing ({before} -> {after})'
    for _ in range(20):
        if page.locator('.fc-end').count(): break
        page.get_by_role('button', name='Knew it', exact=True).click(); page.wait_for_timeout(330)
    page.wait_for_selector('.fc-end', timeout=4000)
    r.check('flip end')
    page.get_by_role('button', name='Done').click(); page.wait_for_timeout(250)
    r.check('cards study after session')
    # A set has a page of its own, laid out like Quizlet's: the ways to study it, how much is known, its cards.
    page.locator('.fc-setrow').first.click(); page.wait_for_timeout(300)
    r.check('set page', shot=True)
    t = r.text()
    assert all(w in t for w in ('Flashcards', 'Learn', 'Test', 'Match', 'known', 'learning', 'not started')), 'a set page should offer every mode and show progress: ' + t[:300]
    page.locator('.fc-cardrow .r-row').first.click(); page.wait_for_timeout(300)
    r.check('deck sheet')
    assert page.locator('.k-sheet .fc-star.is-on').count() == 1, 'the card starred while studying should show its star in the deck'
    page.get_by_role('button', name='Paste a list').click(); page.wait_for_timeout(250)
    r.check('paste sheet')
    page.locator('.k-sheet textarea').fill('elasticity - responsiveness\nscarcity\tlimited resources\nutility, satisfaction from consuming')
    page.get_by_role('button', name='Add these').click(); page.wait_for_timeout(300)
    assert '19 cards' in page.locator('.k-sheet').last.inner_text() or page.locator('.k-sheet .r-row').count() > 0
    page.get_by_role('button', name='Add a card').click(); page.wait_for_timeout(250)
    r.check('add card sheet')
    page.get_by_role('button', name='Close').last.click(); page.wait_for_timeout(150)
    page.get_by_role('button', name='Close').last.click(); page.wait_for_timeout(150)
    assert '19 cards' in r.text(), 'paste should add 3 cards: ' + r.text()[:200]
    page.locator('.fc-back').click(); page.wait_for_timeout(250)
    assert 'Your sets' in r.text(), 'the way back from a set should be the library: ' + r.text()[:200]
    page.get_by_role('button', name='New set').click(); page.wait_for_timeout(250)
    r.check('new deck sheet')
    page.get_by_role('button', name='Close').click()
    # How you study: a pace only if you want one, and the starred cards by themselves.
    page.get_by_role('button', name='How you study').click(); page.wait_for_timeout(250)
    r.check('study options, every switch', shot=True)
    row = lambda words: page.locator('.fc-optrow', has_text=words)
    assert row('New cards a day: no limit').count() == 1, 'a new tool should have no limit on new cards: ' + page.locator('.k-sheet').last.inner_text()[:300]
    row('New cards a day').click(); page.wait_for_timeout(150)
    assert row('New cards a day: 10').count() == 1, 'the pace switch should go to 10 a day'
    row('Every card, starred or not').click(); page.wait_for_timeout(150)
    assert row('Only your 1 starred card').count() == 1, 'the star switch should narrow to the one starred card'
    page.get_by_role('button', name='Close').last.click(); page.wait_for_timeout(200)
    assert 'Starred cards only' in r.text(), 'the study screen should say it is showing starred cards only: ' + r.text()[:300]
    r.check('study starred only')
    r.home()

    # 4b. What people pay Quizlet for. A set pasted the way Quizlet exports it (a tab between the sides, commas and
    #     dashes inside them), then Learn, a marked Test and a game of Match, and the switches for how you study.
    SET = {'le chien, la chienne': 'dog', 'être': 'to be, to exist', "l'école": 'school', 'le garçon': 'boy (young)', 'vert - verte': 'green', 'la mer': 'sea', 'le pain': 'bread', 'huit': 'eight'}
    TYPED = {'dog': 'Dog', 'to be, to exist': 'to be', 'school': ' school ', 'boy (young)': 'boy', 'green': 'green', 'sea': 'SEA', 'bread': 'bread.', 'eight': 'eight'}
    r.build({**ST('Flashcards'), 'learning': 'A language', 'which': 'French', 'cards coming from': 'A set I already have', 'coming back': 'A streak', 'called': 0, 'face': 1, 'colour': 2, 'Light or dark': 'Match'}, 'quiz set')
    # Asked for "a set I already have", so the tool opens with the paste box already up: no hunting for it.
    page.wait_for_selector('.k-sheet textarea', timeout=4000)
    r.check('quiz set opens on paste', shot=True)
    page.locator('.k-sheet textarea').fill('\n'.join(f'{k}\t{v}' for k, v in SET.items()))
    page.get_by_role('button', name='Add these').click(); page.wait_for_timeout(300)
    t = page.locator('.k-sheet').last.inner_text()
    assert 'le chien, la chienne' in t and 'vert - verte' in t, 'a pasted line with a tab should split at the tab only: ' + t[:300]
    page.get_by_role('button', name='Close').last.click(); page.wait_for_timeout(200)
    assert '8 cards' in page.locator('.fc-sethead').inner_text(), 'after pasting, it should land on the page of the new set with its 8 cards: ' + r.text()[:200]
    r.check('quiz set study', shot=True)
    assert all(w in r.text() for w in ('Flashcards', 'Learn', 'Test', 'Match')), 'the set page should offer Flashcards, Learn, Test and Match: ' + r.text()[:300]

    # Learn: each card is picked from four, then typed. One wrong pick and one wrong typed answer come back.
    page.locator('.fc-mini', has_text='Learn').click(); page.wait_for_timeout(350)
    slips, shots, steps = {'pick': 1, 'type': 1}, set(), 0
    while page.locator('.fc-end').count() == 0:
        steps += 1
        assert steps < 60, 'Learn never finished'
        if page.locator('.fc-opts').count():
            want = SET[page.locator('.fc-prompt .fc-card-tx').inner_text().strip()]
            texts = [x.strip() for x in page.locator('.fc-opt').all_inner_texts()]
            assert want in texts and len(texts) == 4, f'the right answer should be one of four: {want} / {texts}'
            pick = next(x for x in texts if x != want) if slips['pick'] else want
            slips['pick'] = 0
            if 'pick' not in shots: r.check('learn pick'); shots.add('pick')
            page.locator('.fc-opt').nth(texts.index(pick)).click(); page.wait_for_timeout(200)
            page.locator('.fc-opts .k-slab.is-acc').click(); page.wait_for_timeout(250)
        else:
            want = SET[page.locator('.fc-ask .fc-card-tx').inner_text().strip()]
            wrong = bool(slips['type']); slips['type'] = 0
            page.locator('.fc-in').fill('cat' if wrong else TYPED[want])
            if 'type' not in shots: r.check('learn type'); shots.add('type')
            page.get_by_role('button', name='Check', exact=True).click(); page.wait_for_timeout(250)
            res = page.locator('.fc-res').inner_text()
            assert ('Not quite' in res and want in res) if wrong else 'Right' in res, f'typed answer marked wrongly ({want}): {res}'
            if wrong: r.check('learn type wrong', shot=True)
            page.get_by_role('button', name='Next', exact=True).click(); page.wait_for_timeout(250)
    r.check('learn end', shot=True)
    assert '6 of 8' in r.text(), 'two cards were missed on the way, so 6 of 8 first time: ' + r.text()[:200]
    page.get_by_role('button', name='Done').click(); page.wait_for_timeout(250)

    # How you study: turn the cards round, so the English is shown and the French is typed. A missing accent is forgiven.
    page.get_by_role('button', name='How you study').click(); page.wait_for_timeout(250)
    r.check('study options', shot=True)
    page.locator('.fc-optrow').first.click(); page.wait_for_timeout(200)
    assert 'You see the back' in page.locator('.k-sheet').last.inner_text(), 'the first switch should turn the cards round'
    page.get_by_role('button', name='Close').last.click(); page.wait_for_timeout(200)
    BACK = {v: k for k, v in SET.items()}
    plain = lambda x: x.replace('ê', 'e').replace('é', 'e').replace('ç', 'c').split(',')[0]

    def sit(miss):
        """Sits a test. Misses the first question if asked to. Returns how many questions there were."""
        n = 0
        while page.locator('.fc-end').count() == 0:
            n += 1
            assert n < 30, 'the test never finished'
            kinds.add('pick' if page.locator('.fc-opts').count() else 'tf' if page.locator('.fc-tf').count() else 'type')
            slip = miss and n == 1
            if page.locator('.fc-opts').count():
                want = BACK[page.locator('.fc-prompt .fc-card-tx').inner_text().strip()]
                texts = [x.strip() for x in page.locator('.fc-opt').all_inner_texts()]
                if n == 1: r.check('test pick', shot=True)
                page.locator('.fc-opt').nth(texts.index(next(x for x in texts if x != want) if slip else want)).click()
            elif page.locator('.fc-tf').count():
                both = [x.strip() for x in page.locator('.fc-prompt .fc-card-tx').all_inner_texts()]
                truth = BACK[both[0]] == both[1]
                if 'tf' not in shots: r.check('test true or false', shot=True); shots.add('tf')
                page.locator('.fc-ctl .k-slab', has_text='Yes' if truth != slip else 'No').click()
            else:
                want = BACK[page.locator('.fc-ask .fc-card-tx').inner_text().strip()]
                page.locator('.fc-in').fill('chat' if slip else plain(want))
                if 'ttype' not in shots: r.check('test type', shot=True); shots.add('ttype')
                page.get_by_role('button', name='Next', exact=True).click()
            page.wait_for_timeout(220)
        return n

    # The test is set up the way Quizlet's is: how many questions, and which kinds.
    kinds = set()
    page.locator('.fc-mini', has_text='Test').click(); page.wait_for_timeout(350)
    r.check('test setup', shot=True)
    t = page.locator('.k-sheet').last.inner_text()
    assert 'All 8' in t and t.count('On') == 3, 'a first test offers every card and all three kinds of question: ' + t[:300]
    page.get_by_role('button', name='Start the test').click(); page.wait_for_timeout(350)
    assert sit(True) == 8, 'a set of 8 should make a test of 8'
    assert kinds == {'pick', 'tf', 'type'}, f'a test with every kind on should ask every kind: {kinds}'
    r.check('test end', shot=True)
    t = r.text()
    assert '88%' in t and '7 of 8 right' in t and 'What to look at again' in t, 'one miss in eight is 88%, with the miss listed: ' + t[:300]
    page.get_by_role('button', name='Test me on the one I missed').click(); page.wait_for_timeout(300)
    assert sit(False) == 1, 'the retest should be the one missed card'
    assert '100%' in r.text(), 'the retest was answered right: ' + r.text()[:200]
    page.get_by_role('button', name='Done').click(); page.wait_for_timeout(250)
    assert 'Last: 100%' in r.text(), 'the study screen should remember the last test: ' + r.text()[:300]
    # Typing switched off for the test: no typed question is asked, and the choice is remembered.
    page.locator('.fc-mini', has_text='Test').click(); page.wait_for_timeout(350)
    page.locator('.fc-optrow', has_text='Type the answer').click(); page.wait_for_timeout(150)
    assert 'Off' in page.locator('.fc-optrow', has_text='Type the answer').inner_text(), 'the typed kind should switch off'
    page.get_by_role('button', name='Start the test').click(); page.wait_for_timeout(350)
    kinds = set()
    assert sit(False) == 8 and 'type' not in kinds, f'a test with typing off should ask no typed question: {kinds}'
    page.get_by_role('button', name='Done').click(); page.wait_for_timeout(250)

    # Match: six pairs against the clock. One wrong pair costs a second.
    page.locator('.fc-mini', has_text='Match').click(); page.wait_for_timeout(350)
    r.check('match start', shot=True)
    texts = [x.strip() for x in page.locator('.fc-tile').all_inner_texts()]
    assert len(texts) == 12, f'Match should deal 12 tiles, not {len(texts)}'
    other = lambda x: SET.get(x) or BACK[x]
    a = texts[0]; wrong = next(x for x in texts[1:] if x != other(a))
    page.locator('.fc-tile').nth(0).click(); page.locator('.fc-tile').nth(texts.index(wrong)).click(); page.wait_for_timeout(600)
    done = set()
    for i, x in enumerate(texts):
        if i in done: continue
        j = texts.index(other(x))
        page.locator('.fc-tile').nth(i).click(); page.locator('.fc-tile').nth(j).click(); page.wait_for_timeout(120)
        done |= {i, j}
    page.wait_for_selector('.fc-end', timeout=3000)
    r.check('match end', shot=True)
    assert 'Your fastest yet' in r.text(), 'a first full game should be the fastest yet: ' + r.text()[:200]
    page.get_by_role('button', name='Done').click(); page.wait_for_timeout(250)
    assert 'Best:' in r.text(), 'the study screen should remember the fastest game: ' + r.text()[:300]
    r.check('quiz set study after', shot=True)
    r.home()

    # 5. To-do with today, soon, later.
    r.build({**PL('To-do'), 'sort': 'Today, soon', 'called': 'To do', 'face': 3, 'colour': 4, 'Light or dark': 'Match'}, 'todo')
    for text, when in (('Reply to Sam', 'Today'), ('Book the dentist', 'This week'), ('Sort the garage out properly this time', 'Later')):
        page.get_by_role('button', name='Add a to-do').click(); page.wait_for_timeout(250)
        page.locator('.k-sheet input').fill(text)
        page.get_by_role('button', name='Next').click(); page.wait_for_timeout(250)
        r.check('todo when sheet', shot=(when == 'Today'))
        page.locator('.k-sheet .k-slab', has_text=when).first.click(); page.wait_for_timeout(250)
    r.check('todo list')
    page.locator('.td-row').first.locator('button').first.click(); page.wait_for_timeout(300)
    assert '1 done' in r.text(), 'done count missing'
    page.get_by_role('button', name='1 done').click(); page.wait_for_timeout(250)
    r.check('todo done sheet')
    page.get_by_role('button', name='Close').click()
    r.home()

    # 6. Countdown with a typed thing and a picked date.
    r.build({**PL('Countdown'), 'counting down': ('other', 'Driving test'), 'when is it': 'In a month', 'steps': 'No, just', 'called': 0, 'face': 0, 'colour': 1, 'Light or dark': 'Match'}, 'countdown')
    assert '30' in r.text() and 'Driving test' in r.text(), 'countdown text: ' + r.text()[:200]
    r.home()

    # 7. Spending by month with labels and notes.
    r.build({**T('Money and work', 'Spending'), 'which money': 'Pounds', 'week or the month': 'month', 'how much': '£300', 'spend on': ['Food and drink', 'Going out', 'Transport', 'Shopping', 'Bills', 'Other'], 'called': 'Spending', 'face': 0, 'colour': 2, 'Light or dark': 'Match'}, 'spend')
    page.get_by_role('button', name='Add', exact=True).click(); page.wait_for_timeout(250)
    r.check('spend amount')
    keypad(page, '12.50')
    page.get_by_role('button', name='Next').click(); page.wait_for_timeout(250)
    r.check('spend category sheet')
    page.locator('.k-sheet .k-slab', has_text='Going out').click(); page.wait_for_timeout(250)
    r.check('spend note sheet')
    page.locator('.k-sheet input').fill('Cinema with Tom')
    page.locator('.k-sheet .k-slab.sz-lg').click(); page.wait_for_timeout(300)
    r.check('spend after entry')
    assert '£287.50' in r.text(), 'spend remaining should be £287.50: ' + r.text()[:200]
    page.locator('.k-tab', has_text='History').click(); page.wait_for_timeout(250)
    r.check('spend history')
    r.home()

    # 8. Weight: latest value and trend.
    r.build({**T('Body and sleep', 'Weight log'), 'kilos or pounds': 'Kilograms', 'heading': 'Down', 'how often': 'Every day', 'coming back': 'Nothing extra', 'called': 'Weight', 'face': 0, 'colour': 7, 'Light or dark': 'Match'}, 'weight')
    for val in ('82.4', '81.9'):
        page.get_by_role('button', name='Log it').click(); page.wait_for_timeout(250)
        for _ in range(6): page.locator('.k-sheet .k-key').last.click()
        keypad(page, val)
        page.locator('.k-sheet .k-slab.sz-lg').click(); page.wait_for_timeout(300)
    r.check('weight today')
    page.locator('.k-tab', has_text='Trend').click(); page.wait_for_timeout(250)
    r.check('weight trend')
    r.home()

    # 11. Brief (network is blocked here, so this checks the loading and failure states).
    r.build({**BRIEF, 'be in it': ['Weather', 'Top headlines', 'Tech', 'Football', 'Markets', 'On this day'], 'weather for': 'London', 'league': 'Premier', 'prices': ['Bitcoin', 'Pound to dollar'], 'how long': 'About a minute', 'go through': 'One at a time', 'want it': 'Morning', 'called': 'Brief', 'face': 0, 'colour': 2, 'Light or dark': 'Match'}, 'brief')
    page.wait_for_timeout(1500)
    r.check('brief state')
    r.home()

    r.check('home many tools')
    page.get_by_role('button', name='You and settings').click(); page.wait_for_timeout(250)
    r.check('you')
    page.get_by_role('button', name='What is real').click(); page.wait_for_timeout(250)
    r.check('you real sheet')
    page.get_by_role('button', name='Got it').click()
    page.get_by_role('switch', name='Share how I use it').click(); page.wait_for_timeout(150)
    r.check('you sharing off', shot=False)

    # Reload: everything is still there.
    page.goto(f'http://127.0.0.1:{PORT}/index.html?i=test1#/'); page.reload(); page.wait_for_selector('#app .scr'); page.wait_for_timeout(400)
    names = page.locator('.h-item-name').all_inner_texts()
    for want in ('Fuel', 'Wet stuff', 'Habits', 'Economics', 'To do', 'Spending', 'Weight', 'Brief'):
        assert want in names, f'{want} missing after reload: {names}'
    page.locator('.h-item', has_text='Fuel').click(); page.wait_for_timeout(400)
    assert '650' in r.text(), 'calorie entries lost on reload'
    r.check('calories after reload')

    # A saved tool this version cannot read is set aside, never thrown away, and comes back as it
    # was once it can be read again. Here "Wet stuff" is spoiled where it is stored (its recipe gets
    # a kind no version knows), then mended in the place it was set aside.
    r.home()
    spoiled = page.evaluate(STORE_JS + """
      const tools = await get('tools');
      const i = tools.findIndex((t) => t.name === 'Wet stuff');
      const was = JSON.stringify(tools[i].cfg);
      tools[i] = { ...tools[i], cfg: { kind: 'from-the-future' } };
      await put('tools', tools);
      return { n: tools.length, was };
    }""")
    page.reload(); page.wait_for_selector('#app .scr'); page.wait_for_timeout(400)
    names = [n for n in page.locator('.h-item-name').all_inner_texts() if n != 'Make a tool']
    assert 'Wet stuff' not in names and len(names) == spoiled['n'] - 1 and 'Fuel' in names, f'a tool that cannot be read should be off the home screen and the rest untouched: {names}'
    r.check('home with a tool set aside')
    held = page.evaluate(STORE_JS + """
      const held = (await get('tools-held')) || [];
      const data = await get('d:' + held[0]?.id);
      return { names: held.map((t) => t.name), stored: (await get('tools')).length, hasData: data !== undefined };
    }""")
    assert held['names'] == ['Wet stuff'] and held['stored'] == spoiled['n'] - 1 and held['hasData'], f'the tool should be set aside whole, with what was logged in it left alone: {held}'
    page.evaluate(STORE_JS + """
      const held = await get('tools-held');
      held[0] = { ...held[0], cfg: JSON.parse(WAS) };
      await put('tools-held', held);
    }""".replace('WAS', json.dumps(spoiled['was'])))
    page.reload(); page.wait_for_selector('#app .scr'); page.wait_for_timeout(400)
    names = [n for n in page.locator('.h-item-name').all_inner_texts() if n != 'Make a tool']
    assert 'Wet stuff' in names and len(names) == spoiled['n'], f'once it can be read again the tool should be back: {names}'
    left = page.evaluate(STORE_JS + """ return ((await get('tools-held')) || []).length; }""")
    assert left == 0, 'nothing should stay set aside once it is back'
    page.locator('.h-item', has_text='Wet stuff').click(); page.wait_for_timeout(400)
    assert 'Target hit' in r.text(), 'the tool that came back should open with what was logged in it: ' + r.text()[:200]
    r.check('tool back after being set aside')

    # Reset the app, under You: asks first, and "Keep my tools" changes nothing. "Remove everything"
    # takes every tool and everything logged, and starts again from the first screen. The link code
    # stays, and so does the choice not to share (switched off earlier in this walk).
    r.home()
    before = len(page.locator('.h-item-name').all_inner_texts())
    page.get_by_role('button', name='You and settings').click(); page.wait_for_timeout(250)
    r.check('you with reset', shot=True)
    # The privacy and help pages Apple asks for, linked from the app and served with it.
    links = {a.inner_text().strip(): a.get_attribute('href') or '' for a in page.locator('.y-links a, .y2 a.y-row').all()}
    assert links.get('Privacy', '').endswith('/privacy.html') and links.get('Help and contact', '').endswith('/support.html'), 'You should link to the privacy and help pages: ' + str(links)
    # Both give an email to write to (Apple asks for a way to reach us; the privacy page needs one for deleting records).
    for doc, words in (('privacy.html', 'Anthropic'), ('support.html', 'Report this app'), ('privacy.html', 'mailto:'), ('support.html', 'mailto:')):
        got = page.request.get(f'http://127.0.0.1:{PORT}/{doc}')
        assert got.ok and words in got.text(), f'{doc} should be served with the app and say "{words}"'
    page.get_by_role('button', name='Reset the app').click(); page.wait_for_timeout(250)
    assert 'every tool you have made' in page.locator('.k-sheet').last.inner_text(), 'the reset should say what it removes before doing it'
    r.check('you reset sheet', shot=True)
    page.get_by_role('button', name='Keep my tools').click(); page.wait_for_timeout(250)
    page.get_by_role('button', name='Back', exact=True).click(); page.wait_for_timeout(250)
    assert len(page.locator('.h-item-name').all_inner_texts()) == before, '"Keep my tools" should change nothing'
    page.get_by_role('button', name='You and settings').click(); page.wait_for_timeout(250)
    page.get_by_role('button', name='Reset the app').click(); page.wait_for_timeout(250)
    page.get_by_role('button', name='Remove everything').click()
    page.wait_for_selector('text=Make my first tool', timeout=8000); page.wait_for_timeout(400)
    left = page.evaluate(STORE_JS + """
      const all = await new Promise((res, rej) => { const q = db.transaction('keyval').objectStore('keyval').getAllKeys(); q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error); });
      const s = (await get('settings')) || {};
      return { tools: ((await get('tools')) || []).length, data: all.filter((k) => String(k).startsWith('d:')).length, held: all.includes('tools-held'), invite: s.invite, track: s.track, seen: s.seen };
    }""")
    assert left['tools'] == 0 and left['data'] == 0 and not left['held'], f'after a reset no tool and nothing logged should be left on the device: {left}'
    assert left['invite'] == 'test1' and left['track'] is False, f'the link code and the choice not to share should survive a reset: {left}'
    r.check('home after reset', shot=True)
    page.reload(); page.wait_for_selector('#app .scr'); page.wait_for_timeout(300)
    assert page.get_by_role('button', name='Make my first tool').count() == 1, 'after a reset and a reload the app should still be at its first screen'
    assert not page.locator('.scr.help').count(), 'a reset must not ask the question at the start again'
    if '--preview' not in sys.argv:
        seen = json.loads(page.evaluate("sessionStorage.getItem('help-seen') || 'null'") or 'null')
        assert seen, 'the helping question should have come once they had an app'
        assert 'Help make Everything better?' in seen['t'] and 'never sees what you put in your apps' in seen['t'] and '13 or over' in seen['t'] and 'you just made' not in seen['t'], 'the question should say what is seen, what never is and the age (and nothing about an app just made: tools made by tapping hold nothing): ' + seen['t'][:300]
        assert seen['same'], 'yes and no must look the same, so neither is pushed'
        assert page.evaluate("sessionStorage.getItem('help-n')") == '1', 'once answered, the helping question should never come back'
        assert page.evaluate(STORE_JS + "return await get('keep-held'); }") is None, 'after a no, nothing held from before the question may stay on the phone'
    assert not kept1, f'nothing may be kept for someone who said no to helping test it: {kept1[:1]}'
    ctx.close()

# ---- stand-ins for the outside sources ----
# This machine cannot reach other sites, so the brief and the packaged-food search are fed
# made-up answers in the same shape as the real ones. Headlines are long on purpose: real
# news is, and it still has to fit. Shapes were checked against the real sources on 9 Dec 2026.
LIVE = re.compile(r'^https://(geocoding-api\.open-meteo\.com|api\.open-meteo\.com|en\.wikipedia\.org|hn\.algolia\.com|site\.api\.espn\.com|api\.coingecko\.com|api\.frankfurter\.dev|search\.openfoodfacts\.org|world\.openfoodfacts\.org)/')
NEWS = [
    'A magnitude 7.4 earthquake strikes off the coast of a long-named province, leaving at least 1,200 people dead, thousands injured and several coastal towns without power or clean water',
    'In association football, a club with an unusually long name wins the intercontinental final after extra time and a penalty shoot-out that went to fourteen kicks each',
    'The government of a small country resigns after weeks of protests over a new law, and the president calls an early election for the first week of February',
    'Scientists announce the first direct image of a planet forming around a young star, taken by a telescope that was switched on only four months ago',
    'A cargo ship runs aground in a busy strait, blocking traffic in both directions and holding up hundreds of vessels for a third day',
]
FOOD_NEW = {'hits': [
    {'product_name': 'Weetabix', 'brands': ['xx:weetabix'], 'serving_quantity': 37.5, 'nutriments': {'energy-kcal_100g': 362, 'proteins_100g': 12, 'carbohydrates_100g': 69, 'fat_100g': 2}},
    {'product_name': 'Weetabix', 'brands': ['xx:weetabix'], 'nutriments': {'energy-kcal_100g': 362, 'proteins_100g': 12, 'carbohydrates_100g': 69, 'fat_100g': 2}},
    {'product_name': 'Weetabix with no numbers', 'brands': ['xx:weetabix']},
    {'product_name': 'Weetabix Crispy Minis Chocolate Chip Wholegrain Cereal Family Pack Limited Edition', 'brands': ['xx:weetabix-food-company', 'xx:Weetabix Food Company'], 'serving_quantity': 40, 'nutriments': {'energy-kcal_100g': 389.4, 'proteins_100g': 10, 'carbohydrates_100g': 71, 'fat_100g': 5.4}},
] + [{'product_name': f'Wheat biscuits own brand {i}', 'nutriments': {'energy-kcal_100g': 350 + i, 'proteins_100g': 11, 'carbohydrates_100g': 68, 'fat_100g': 2}} for i in range(1, 12)]}
FOOD_OLD = {'products': [{'product_name': 'Porridge oats from the older search', 'brands': 'Quaker, PepsiCo', 'serving_quantity': '40', 'nutriments': {'energy-kcal_100g': 374, 'proteins_100g': 11, 'carbohydrates_100g': 60, 'fat_100g': 8}}]}

def fake_live(route, calls, state):
    u = route.request.url
    def js(obj, status=200):
        route.fulfill(status=status, content_type='application/json', headers={'access-control-allow-origin': '*'}, body=json.dumps(obj))
    if 'geocoding-api' in u:
        calls['geo'].append(u)
        # The real worldwide search puts Windsor, Ontario first and has no UK Windsor in its top ten.
        if 'countryCode=GB' in u:
            return js({'results': [{'name': 'Windsor', 'latitude': 51.48, 'longitude': -0.6, 'country_code': 'GB', 'country': 'United Kingdom', 'population': 31560}]})
        return js({'results': [{'name': 'Windsor', 'latitude': 42.3, 'longitude': -83.02, 'country_code': 'CA', 'country': 'Canada', 'population': 229660}]})
    if 'api.open-meteo.com' in u:
        calls['forecast'].append(u)
        return js({'current': {'temperature_2m': 12.2, 'weather_code': 96, 'wind_speed_10m': 15.1}, 'daily': {'weather_code': [96, 86], 'temperature_2m_max': [13.4, 9.1], 'temperature_2m_min': [7.2, -2.4], 'precipitation_probability_max': [100, 45]}})
    if 'wikipedia.org' in u:
        if 'In_the_news' in u:
            # As on the real page: the main link is bold and sits inside the sentence, and a "(pictured)" note follows.
            rows = ''.join(f'<li><b><a href="/wiki/Thing_{i}">{t[:24]}</a></b>{t[24:]} (<i>example pictured</i>).</li>' for i, t in enumerate(NEWS))
        else:
            rows = ''.join(f'<li><a href="/wiki/{y}">{y}</a> – {t}</li>' for y, t in zip(('1425', '1882', '1905', '1968', '2016'), NEWS))
        return js({'parse': {'text': f'<div class="mw-parser-output"><p>Intro</p><ul>{rows}</ul></div>'}})
    if 'hn.algolia.com' in u:
        return js({'hits': [{'title': f'Show HN: {t[:120]}', 'points': 1234 + i, 'num_comments': 567, 'url': f'https://example.com/{i}', 'objectID': str(i)} for i, t in enumerate(NEWS + NEWS[:3])]})
    if 'site.api.espn.com' in u:
        def ev(state_, home, away, hs, as_, detail):
            return {'date': '2026-12-12T15:00Z', 'status': {'type': {'state': state_, 'shortDetail': detail}}, 'links': [{'href': 'https://www.espn.com/soccer/match/_/gameId/1'}],
                    'competitions': [{'competitors': [{'homeAway': 'home', 'score': hs, 'team': {'shortDisplayName': home}}, {'homeAway': 'away', 'score': as_, 'team': {'shortDisplayName': away}}]}]}
        return js({'events': [ev('pre', 'Fulham', 'Brentford', '0', '0', '12/12 - 3:00 PM'), ev('post', "Nott'm Forest", 'Brighton & Hove Albion', '3', '3', 'FT'), ev('in', 'Wolverhampton', 'Crystal Palace', '1', '0', "67'")]})
    if 'api.coingecko.com' in u:
        return js({'bitcoin': {'gbp': 38848, 'gbp_24h_change': 8.36}})
    if 'api.frankfurter.dev' in u:
        return js({'amount': 1, 'base': 'GBP', 'date': '2026-12-09', 'rates': {'USD': 1.3047}})
    if 'search.openfoodfacts.org' in u:
        calls['food_new'].append(u)
        return js({}, 503) if state['new_down'] else js(FOOD_NEW)
    if 'world.openfoodfacts.org' in u:
        calls['food_old'].append(u)
        return js({}, 503) if state['old_down'] else js(FOOD_OLD)
    route.abort()

def live_data(browser, tag, width, height, dark):
    """The brief with every topic, and the packaged-food search, fed stand-in data (see above)."""
    ctx = browser.new_context(viewport={'width': width, 'height': height}, has_touch=True, is_mobile=True, device_scale_factor=2, color_scheme='dark' if dark else 'light')
    calls = {'geo': [], 'forecast': [], 'food_new': [], 'food_old': []}
    state = {'new_down': False, 'old_down': False}
    ctx.route(LIVE, lambda route: fake_live(route, calls, state))
    page = ctx.new_page()
    r = Run(page, tag + '-live')
    ctx.route('**/functions/v1/ai', no_ai)
    page.goto(f'http://127.0.0.1:{PORT}/index.html?i=test3')
    page.wait_for_selector('#app .scr')
    answer_help(page)

    # The brief. The town is typed, which is the path that has to look the place up.
    r.build({**BRIEF, 'be in it': ['Weather', 'Top headlines', 'Tech', 'Football', 'Markets', 'On this day'], 'weather for': ('other', 'Windsor'), 'league': 'Premier',
             'prices': ['Bitcoin', 'Pound to dollar'], 'how long': 'A proper read', 'go through': 'One at a time', 'want it': 'Morning', 'called': 'Brief', 'face': 0, 'colour': 2, 'Light or dark': 'Match'}, 'live brief')
    page.wait_for_selector('.br-story .br-title', timeout=8000)
    n = page.locator('.br-segs i').count()
    assert n >= 20, f'the brief should have at least 20 stories with every topic on, got {n}'
    seen = []
    for i in range(n + 1):  # every story, then the "that is everything" screen
        r.check(f'live brief story {i + 1}', shot=i in (0, 3, 4, 12, 16, n))
        seen.append(page.locator('.br-story').inner_text())
        page.locator('.scr-foot').get_by_role('button', name='Next').click() if i < n else None
        page.wait_for_timeout(90)
    every = '\n'.join(seen)
    assert 'Weather, Windsor' in every and 'Canada' not in every, 'the weather should be for Windsor in the UK: ' + seen[0][:120]
    assert calls['forecast'] and all('latitude=51.48' in u for u in calls['forecast']), f'forecast asked for the wrong place: {calls["forecast"][:1]}'
    assert len(calls['geo']) == 2, f'the place should be looked up once (two requests), got {len(calls["geo"])}'
    for want in ('thunderstorms with hail', 'In the news', 'On this day in 1882', 'Fulham v Brentford', "Nott'm Forest 3, Brighton & Hove Albion 3", 'Bitcoin is £38,848', '£1 buys $1.30', 'You are up to date'):
        assert want in every, f'missing from the brief: {want!r}'
    assert 'pictured' not in every, 'the "(pictured)" note should be cut from headlines'
    page.locator('.k-tab', has_text='All on a page').click(); page.wait_for_timeout(300)
    r.check('live brief on a page')
    page.locator('.scr-body .r-row').nth(3).click(); page.wait_for_timeout(250)
    r.check('live brief story sheet')
    page.get_by_role('button', name='Close').click()
    r.home()
    page.locator('.h-item', has_text='Brief').click(); page.wait_for_timeout(500)
    assert len(calls['geo']) == 2, 'coming back should not look the place up again'
    r.home()

    # Packaged food: the newer search, then the older one when the newer is down, then both down.
    r.build({**T('Food and drink', 'Calorie tracker'), 'aiming': 'Lose weight', 'daily target': '2,000', 'eye on': ['Protein', 'Carbs', 'Fat'],
             'add food': ['common foods', 'packaged', 'Typing', 'photo'], 'meals': 'Breakfast', 'coming back': 'A streak', 'called': 'Fuel', 'face': 0, 'colour': 0, 'Light or dark': 'Match'}, 'live calories')
    def search(term):
        box = page.get_by_label('Search packaged food')
        box.fill(term); box.press('Enter'); page.wait_for_timeout(500)
    page.get_by_role('button', name='Add food').click(); page.wait_for_timeout(250)
    page.locator('.k-chip', has_text='Packaged').click(); page.wait_for_timeout(200)
    search('weetabix')
    r.check('food results')
    rows = page.locator('.k-sheet .r-row')
    names = rows.all_inner_texts()
    assert len(calls['food_new']) == 1 and not calls['food_old'], 'the newer search should answer on its own'
    assert sum(1 for t in names if t.strip().startswith('Weetabix\n') or t.strip() == 'Weetabix') <= 1, f'the same product is listed twice: {names[:4]}'
    assert not any('no numbers' in t for t in names), 'a product with no calories should be left out'
    assert 'Weetabix Food Company' in page.locator('.k-sheet').inner_text(), f'the brand should read as words, not as a tag: {names[:3]}'
    rows.first.click(); page.wait_for_timeout(250)
    r.check('food result portion')
    page.locator('.k-sheet .k-slab.sz-lg').first.click(); page.wait_for_timeout(350)
    assert 'Weetabix' in r.text(), 'the packaged food should be logged: ' + r.text()[:200]
    r.check('calories after packaged food')
    state['new_down'] = True
    page.get_by_role('button', name='Add food').click(); page.wait_for_timeout(250)
    page.locator('.k-chip', has_text='Packaged').click(); page.wait_for_timeout(200)
    search('oats')
    assert 'older search' in page.locator('.k-sheet').inner_text(), 'the older search should step in when the newer one is down'
    assert len(calls['food_old']) == 1
    r.check('food results from the older search')
    state['old_down'] = True
    search('beans')
    assert 'Could not reach the food database' in page.locator('.k-sheet').inner_text(), 'both searches down should say so'
    r.check('food search down')
    ctx.close()

def add_own(page, text):
    """In a log's "tap an answer" step: add a new answer of your own."""
    page.locator('.k-sheet .lg-opt', has_text='Add your own').click(); page.wait_for_timeout(250)
    page.locator('.k-sheet input').last.fill(text)
    page.locator('.k-sheet .k-slab.sz-lg').last.click(); page.wait_for_timeout(300)

def logs(browser, tag, width, height, dark):
    """Tools made of blocks: each should open looking like its own thing, log in a few taps, and show its own numbers."""
    ctx = browser.new_context(viewport={'width': width, 'height': height}, has_touch=True, is_mobile=True, device_scale_factor=2, color_scheme='dark' if dark else 'light')
    page = ctx.new_page()
    r = Run(page, tag + '-logs')
    ctx.route('**/functions/v1/ai', no_ai)
    page.goto(f'http://127.0.0.1:{PORT}/index.html?i=test4')
    page.wait_for_selector('#app .scr')
    answer_help(page)
    look = {'called': 0, 'face': 0, 'colour': 0, 'Light or dark': 'Match'}

    # A typed wish, the way Julian first tried it: who, how bad, a few words, and "days since the last one".
    r.build({**WISH('Disrespect'), 'note each time': ['Who was involved', 'How strong', 'A few words'], 'does a 5 mean': 'The worst', 'see first': 'Days since', **look, 'face': 10}, 'wish log', shots=('build',))
    r.check('wish log empty')
    assert 'since the last one' in r.text() and 'Who comes up most' in r.text(), 'the wish log should lead with days since and a table of names: ' + r.text()[:200]
    page.get_by_role('button', name='Log one').click(); page.wait_for_timeout(250)
    r.check('wish who, nobody yet')
    add_own(page, 'Dan')
    r.check('wish how strong')
    page.locator('.lg-rate .k-slab').nth(3).click(); page.wait_for_timeout(250)
    r.check('wish words')
    page.get_by_role('button', name='Write a few words').click(); page.wait_for_timeout(250)
    page.locator('.k-sheet input').last.fill('Laughed at my idea in front of everyone at lunch')
    r.check('wish typing')
    page.locator('.k-sheet .k-slab.sz-lg').last.click(); page.wait_for_timeout(600)
    r.check('wish after one')
    for who, n in (('Dan', 2), ('Mr Smith', 5), ('Dan', 3)):
        page.get_by_role('button', name='Log one').click(); page.wait_for_timeout(250)
        if page.locator('.k-sheet .lg-opt', has_text=who).count(): page.locator('.k-sheet .lg-opt', has_text=who).first.click()
        else: add_own(page, who)
        page.wait_for_timeout(200)
        page.locator('.lg-rate .k-slab').nth(n - 1).click(); page.wait_for_timeout(200)
        page.get_by_role('button', name='Save without it').click(); page.wait_for_timeout(450)
    r.check('wish after four')
    t = r.text()
    assert '0\ndays' in t.replace(' ', '\n') or '0' in t.split('since the last one')[0][-12:], 'days since the last one should be 0: ' + t[:160]
    assert 'Dan' in t and '3' in t and 'Mr Smith' in t, 'the table should count Dan 3 and Mr Smith 1: ' + t[:400]
    assert '3.5' in t, 'average strength of 4, 2, 5, 3 is 3.5: ' + t[:300]
    page.locator('.k-tab', has_text='Insights').click(); page.wait_for_timeout(250)
    r.check('wish insights 1')
    while page.get_by_role('button', name='Next chart').is_enabled():
        page.get_by_role('button', name='Next chart').click(); page.wait_for_timeout(200)
        r.check('wish insights more')
    page.locator('.k-tab', has_text='History').click(); page.wait_for_timeout(250)
    r.check('wish history')
    page.locator('.scr-body .r-row').last.click(); page.wait_for_timeout(250)
    r.check('wish entry sheet')
    assert 'Laughed at my idea' in page.locator('.k-sheet').inner_text()
    page.get_by_role('button', name='Remove this one').click(); page.get_by_role('button', name='Tap again').click(); page.wait_for_timeout(300)
    assert page.locator('.scr-body .r-row').count() == 3, 'one entry should be gone'
    r.home()

    # Sleep: a target ring on the weekly average, how rested, and what got in the way.
    r.build({**T('Body and sleep', 'Sleep log'), 'aiming for': '8 hours', 'each morning': ['How rested', 'What got in the way'], 'coming back': 'A streak', 'nudge': 'Morning', **look, 'colour': 6}, 'sleep')
    r.check('sleep empty')
    page.get_by_role('button', name='Log last night').click(); page.wait_for_timeout(250)
    r.check('sleep how long')
    page.locator('.k-sheet .k-chip', has_text='7 h').click()
    page.get_by_role('button', name='More', exact=True).click(); page.wait_for_timeout(120)
    r.check('sleep 7 h 30')
    page.get_by_role('button', name='Next', exact=True).click(); page.wait_for_timeout(250)
    r.check('sleep rested')
    page.locator('.lg-rate .k-slab').nth(2).click(); page.wait_for_timeout(250)
    r.check('sleep in the way')
    page.locator('.k-sheet .lg-opt', has_text='My phone').click(); page.wait_for_timeout(600)
    r.check('sleep after one night')
    t = r.text()
    assert '7h 30m' in t and '30 min to go' in t, 'sleep should show 7h 30m against an 8 hour target: ' + t[:300]
    page.locator('.k-tab', has_text='Insights').click(); page.wait_for_timeout(250)
    r.check('sleep insights')
    r.home()

    # Gym: a weekly target of sessions; three sessions should hit it.
    r.build({**T('Fitness and sport', 'Gym log'), 'do you train': ['Chest', 'Back', 'Legs', 'Shoulders', 'Arms', 'Cardio'], 'sessions a week': '3 a week', 'each session': ['How long', 'top lift'], 'coming back': 'Nothing extra', 'nudge': 'No nudges', **look, 'colour': 1}, 'gym')
    r.check('gym empty')
    for part, lift in (('Legs', '100'), ('Chest', '62.5'), ('Legs', None)):
        page.get_by_role('button', name='Log a session').click(); page.wait_for_timeout(250)
        r.check('gym what', shot=part == 'Legs' and lift == '100')
        page.locator('.k-sheet .lg-opt', has_text=part).first.click(); page.wait_for_timeout(200)
        page.get_by_role('button', name='Next', exact=True).click(); page.wait_for_timeout(200)
        if lift:
            r.check('gym lift', shot=lift == '100')
            keypad(page, lift)
            page.get_by_role('button', name='Save', exact=True).click()
        else:
            page.get_by_role('button', name='Save without it').click()
        page.wait_for_timeout(500)
    r.check('gym after three')
    t = r.text()
    assert 'Target reached' in t and '100 kg' in t and 'Legs' in t, 'gym should have hit 3 of 3, with a 100 kg best: ' + t[:300]
    r.home()

    # Golf: lower is better; the course list is the person's own.
    r.build({**T('Fitness and sport', 'Golf scores'), 'usually play': 'A mix', 'each round': ['The course', 'Putts'], **look, 'colour': 3}, 'golf')
    for score, course in (('91', 'Wentworth'), ('84', 'Sunningdale')):
        page.get_by_role('button', name='Log a round').click(); page.wait_for_timeout(250)
        keypad(page, score)
        page.get_by_role('button', name='Next', exact=True).click(); page.wait_for_timeout(200)
        page.locator('.k-sheet .lg-opt', has_text='18 holes').click(); page.wait_for_timeout(200)
        add_own(page, course)
        r.check('golf putts', shot=score == '91')
        page.get_by_role('button', name='Save without it').click(); page.wait_for_timeout(450)
    r.check('golf after two')
    t = r.text()
    assert '84' in t and 'your best round' in t and '87.5' in t, 'golf best should be 84 and the average 87.5: ' + t[:300]
    r.home()

    # Sales: money first, and tables that add up money, not counts.
    r.build({**T('Money and work', 'Sales log'), 'which money': 'Pounds', 'target for the month': '£500', 'each sale': ['What you sold', 'Where it came from'], 'coming back': 'Nothing extra', **look, 'colour': 2}, 'sales')
    for amount, what, src in (('45', 'Hoodie', 'Instagram'), ('120.50', 'Custom order', 'Word of mouth'), ('45', 'Hoodie', 'Instagram')):
        page.get_by_role('button', name='Log a sale').click(); page.wait_for_timeout(250)
        keypad(page, amount)
        page.get_by_role('button', name='Next', exact=True).click(); page.wait_for_timeout(200)
        if page.locator('.k-sheet .lg-opt', has_text=what).count(): page.locator('.k-sheet .lg-opt', has_text=what).first.click()
        else: add_own(page, what)
        page.wait_for_timeout(200)
        page.locator('.k-sheet .lg-opt', has_text=src).click(); page.wait_for_timeout(450)
    r.check('sales after three')
    t = r.text()
    assert '£210.50' in t and '£289.50 to go' in t, 'sales should total £210.50 of £500: ' + t[:300]
    page.locator('.k-tab', has_text='Insights').click(); page.wait_for_timeout(250)
    page.get_by_role('button', name='Next chart').click(); page.wait_for_timeout(200)
    r.check('sales where from')
    assert '£90.00' in r.text() and '£120.50' in r.text(), 'the table should add up money by where it came from: ' + r.text()[:300]
    r.home()

    # Hours by client, a saving pot, protein, and a wish typed one level down (a tracker for: videos).
    r.build({**T('Money and work', 'Hours worked'), 'work for': 'A few clients', 'target for the week': '10 hours', 'each time': [], 'coming back': 'Nothing extra', **look, 'colour': 4}, 'hours')
    page.get_by_role('button', name='Log some time').click(); page.wait_for_timeout(250)
    page.locator('.k-sheet .k-chip', has_text='2 h').click()
    page.get_by_role('button', name='Next', exact=True).click(); page.wait_for_timeout(200)
    add_own(page, 'Acme Ltd')
    page.wait_for_timeout(300)
    r.check('hours after one')
    assert '8h to go' in r.text() and 'Acme Ltd' in r.text(), 'hours should show 2h of 10, by client: ' + r.text()[:300]
    r.home()
    r.build({**T('Money and work', 'Saving pot'), 'which money': 'Pounds', 'do you need': '£500', 'where each bit': 'Yes', 'coming back': 'A plant', **look, 'colour': 7}, 'savings')
    page.get_by_role('button', name='Add to the pot').click(); page.wait_for_timeout(250)
    r.check('savings amount')
    page.locator('.k-sheet .tr-quick .k-slab', has_text='£20').click(); page.wait_for_timeout(200)
    page.locator('.k-sheet .lg-opt', has_text='A job').click(); page.wait_for_timeout(500)
    r.check('savings after one')
    assert '£480.00 to go' in r.text(), 'the pot should have £20 of £500: ' + r.text()[:300]
    r.home()
    r.build({**T('Food and drink', 'Protein'), 'daily target': '120 g', 'coming back': 'A streak', **look}, 'protein')
    r.home()
    r.build({'Make me': 'tracker', 'tracker for what': ('other', 'Videos'), 'note each time': ['What kind', 'A number'], 'measured in': 'Just a number', 'see first': 'this week', **look}, 'placeholder log')
    r.check('placeholder log empty')
    r.home()
    r.check('home with nine block tools')

    # The most anyone can ask of golf and of sales: every extra switched on.
    # Six things to record each time and eight things to show. (These two did not build at first.)
    r.build({**T('Fitness and sport', 'Golf scores'), 'usually play': 'A mix', 'each round': ['The course', 'Putts', 'Who you played with', 'A few words'], **look, 'called': 2, 'colour': 5}, 'golf full')
    page.get_by_role('button', name='Log a round').click(); page.wait_for_timeout(250)
    keypad(page, '88')
    page.get_by_role('button', name='Next', exact=True).click(); page.wait_for_timeout(200)
    page.locator('.k-sheet .lg-opt', has_text='9 holes').click(); page.wait_for_timeout(200)
    add_own(page, 'Royal St Georges Club')
    r.check('golf full putts')
    keypad(page, '31')
    page.get_by_role('button', name='Next', exact=True).click(); page.wait_for_timeout(200)
    add_own(page, 'Maximilian and Theodor')
    r.check('golf full words', shot=True)
    page.get_by_role('button', name='Write a few words').click(); page.wait_for_timeout(250)
    page.locator('.k-sheet input').last.fill('Wind off the sea all day. Putted well, lost two balls on the 14th and still broke 90 for the first time.')
    page.locator('.k-sheet .k-slab.sz-lg').last.click(); page.wait_for_timeout(600)
    r.check('golf full after one', shot=True)
    assert '88' in r.text() and 'your best round' in r.text(), 'golf with every extra should show the round: ' + r.text()[:300]
    page.locator('.k-tab', has_text='Insights').click(); page.wait_for_timeout(250)
    charts = 1
    r.check('golf full chart 1')
    while page.get_by_role('button', name='Next chart').is_enabled():
        page.get_by_role('button', name='Next chart').click(); page.wait_for_timeout(200)
        charts += 1
        r.check(f'golf full chart {charts}')
    assert charts == 4, f'golf with every extra should have four charts, not {charts}'
    page.locator('.k-tab', has_text='History').click(); page.wait_for_timeout(250)
    r.check('golf full history')
    page.locator('.scr-body .r-row').first.click(); page.wait_for_timeout(250)
    r.check('golf full entry sheet', shot=True)
    sheet = page.locator('.k-sheet').inner_text()
    assert all(x in sheet for x in ('88', '9 holes', 'Royal St Georges Club', '31', 'Maximilian and Theodor', 'broke 90')), 'the round should list all six things: ' + sheet[:400]
    page.get_by_role('button', name='Close').click(); page.wait_for_timeout(200)
    r.home()

    r.build({**T('Money and work', 'Sales log'), 'which money': 'Pounds', 'target for the month': ('other', '2500'), 'each sale': ['What you sold', 'Where it came from', 'Who bought it', 'A few words'], 'coming back': 'A streak', **look, 'called': 2, 'colour': 6}, 'sales full')
    page.get_by_role('button', name='Log a sale').click(); page.wait_for_timeout(250)
    keypad(page, '1249.99')
    page.get_by_role('button', name='Next', exact=True).click(); page.wait_for_timeout(200)
    add_own(page, 'Custom leather jacket')
    page.locator('.k-sheet .lg-opt', has_text='Word of mouth').click(); page.wait_for_timeout(200)
    add_own(page, 'Bartholomew Fitzgerald')
    page.get_by_role('button', name='Save without it').click(); page.wait_for_timeout(600)
    r.check('sales full after one', shot=True)
    assert '£1,249.99' in r.text(), 'the sale should show in full: ' + r.text()[:300]
    page.locator('.k-tab', has_text='Insights').click(); page.wait_for_timeout(250)
    charts = 1
    r.check('sales full chart 1')
    while page.get_by_role('button', name='Next chart').is_enabled():
        page.get_by_role('button', name='Next chart').click(); page.wait_for_timeout(200)
        charts += 1
        r.check(f'sales full chart {charts}')
    assert charts == 4, f'sales with every extra should have four charts, not {charts}'
    r.home()
    r.check('home with eleven block tools')

    page.reload(); page.wait_for_selector('#app .scr'); page.wait_for_timeout(400)
    page.locator('.h-item', has_text='Disrespect').first.click(); page.wait_for_timeout(400)
    assert 'Mr Smith' in r.text(), 'the wish log lost its entries on reload'
    r.check('wish log after reload')
    ctx.close()

# ---------- the AI builder, with the server stood in for ----------
PLANS = ROOT / 'tests' / 'plans'
def plan_file(name): return json.loads((PLANS / name).read_text())['plan']

def fit(text, n):
    """A realistic sentence cut to exactly n letters, to fill a label to its limit."""
    return (text * 6)[:n].rstrip() or text[:n]

STRESS_WISH = 'the longest wish that anybody could ever type in this box now'[:60]
def stress_plan():
    """Everything at its limit: the longest labels, the most options, every kind of block."""
    f = lambda t, i, label, **x: {'t': t, 'id': i, 'label': fit(label, 30), 'skip': False, **x}
    v = lambda kind, i, label, **x: {'v': kind, 'id': i, 'label': fit(label, 30), **x}
    o = lambda label, eg, add, **x: {'label': fit(label, 34), 'eg': fit(eg, 46), 'emoji': '🧪', 'add': add, **x}
    return {
        'kind': 'log', 'def': '', 'why': '', 'private': False,
        'say': fit('This sentence is as long as the words under the first question are ever allowed to be, and not a letter more than that. ', 120),
        'noun': 'measurement', 'nouns': 'measurements', 'add': fit('Log a measurement now ', 22),
        'fields': [
            f('pick', 'place', 'Where exactly did it happen? ', opts=[fit(x, 22) for x in ('At home in the kitchen ', 'At school in the hall ', 'Somewhere on the bus ', 'Out with good friends ', 'At work in the office ', 'Away on a long holiday ')], more=True),
            f('num', 'amount', 'How many kilometres was it? ', unit='km/week', dp=2, quick=[12.25, 150.5, 1000, 25000]),
            f('mins', 'time', 'How long did the whole thing go', quick=[15, 45, 90, 240]),
            f('rate', 'feel', 'How strongly did you feel it? ', max=10, low=fit('hardly at all ', 14), high=fit('overwhelmingly', 14)),
            f('yes', 'again', 'Would you do it all over again'),
            f('text', 'note', 'Anything at all worth adding? ', skip=True),
        ],
        'views': [
            v('ring', 'ring', 'Kilometres covered this month ', fn='sum', f='amount', span='month', goal=1000, dir='reach'),
            v('big', 'total', 'kilometres covered in all time', fn='sum', f='amount', span='all'),
            v('tile', 't1', 'Average feeling this month ', fn='avg', f='feel', span='month'),
            v('tile', 't2', 'Longest single measurement ', fn='max', f='time', span='all'),
            v('tile', 't3', 'Total distance so far this yr', fn='sum', f='amount', span='year'),
            v('top', 'topplace', 'Distance covered at each place', by='place', f='amount', span='all'),
            v('top', 'topagain', 'Whether you would do it again ', by='again', span='all'),
            v('trend', 'perweek', 'Kilometres covered each week ', fn='sum', f='amount', by='week'),
            v('dots', 'cal', 'Days with a measurement logged'),
        ],
        'base': ['amount', 'place', 't3', 'cal'],
        'questions': [
            {'q': fit('What would you like to note down each time? ', 48), 'line': fit('Each measurement has', 20), 'many': True, 'skip': False, 'opts': [
                o('How long the whole thing took you ', 'A stepper and one-tap lengths, as on a timer ', ['time', 't2']),
                o('How strongly you felt it at the end', 'A tap from one to ten, with words at each end ', ['feel', 't1']),
                o('Whether you would do it over again', 'A plain yes or no, counted up in a table for you', ['again', 'topagain']),
                o('A few words about how it all went ', 'Anything worth remembering about this one later', ['note']),
                o('A table of the places it happened ', 'Your own list of places, one tap after the first', ['topplace']),
            ]},
            {'q': fit('How much are you aiming for each month? ', 48), 'line': 'Monthly target', 'many': False, 'skip': False, 'opts': [
                o('Five hundred kilometres a month ', 'About seventeen kilometres every single day ', ['ring'], goal=500),
                o('A thousand kilometres every month', 'About thirty-three kilometres every single day', ['ring'], goal=1000),
                o('Twenty thousand, for the very keen', 'About six hundred and fifty kilometres each day', ['ring'], goal=20000),
                o('No target, just show me the total ', 'The running total since the day you started ', ['total']),
            ]},
            {'q': fit('And which chart do you want to see first? ', 48), 'line': 'First chart', 'many': False, 'skip': False, 'opts': [
                o('Kilometres covered week by week ', 'Eight bars, one for each of the last eight weeks', ['perweek']),
                o('The month as a calendar of dots ', 'A dot on every day that has a measurement in it', ['cal']),
            ]},
        ],
        'keep': True,
        'names': [fit('The longest name a tool can have ', 28), 'Measurements', 'Distance log'],
        'emojis': ['🧪', '📏', '🛣️', '🏁', '📈', '🎯'],
    }

def matches_with_assists():
    """What the AI sends back when asked to add assists to the match log: the same plan, one more question and one more number."""
    p = plan_file('matches.json')
    p['say'] = 'Added assists to each match.'
    at = [f['id'] for f in p['fields']].index('goals') + 1  # asked straight after the goals
    p['fields'].insert(at, {'t': 'num', 'id': 'assists', 'label': 'How many assists?', 'unit': 'assists', 'quick': [0, 1, 2, 3], 'skip': False})
    p['views'] = [v for v in p['views'] if v['id'] != 'avgrating'] + [{'v': 'tile', 'id': 'assistsall', 'label': 'Assists so far', 'fn': 'sum', 'f': 'assists', 'span': 'all'}]
    for q in p['questions']:
        for o in q['opts']: o['add'] = [i for i in o['add'] if i != 'avgrating']
    p['base'] = [i for i in p['base'] if i != 'inarow'] + ['assists', 'assistsall']
    return p

def sleep_with_caffeine(had):
    """What the AI sends back when one of the app's own logs is to be changed: the tool as it was sent, one more question in it, and questions of its own."""
    assert had.get('fields') and had.get('views') and not had.get('questions'), 'a built-in log should arrive with what it records and shows, and no questions'
    p = json.loads(json.dumps(had))
    p.update({'kind': 'log', 'say': 'Added a caffeine question to each night.', 'names': ['Sleep log'], 'emojis': ['😴']})
    p['fields'] = p['fields'] + [{'t': 'yes', 'id': 'caffeine', 'label': 'Caffeine after 4pm?', 'skip': False}]
    # first among the small numbers, so it is one of the three a tool shows
    p['views'] = [{'v': 'tile', 'id': 'cafnights', 'label': 'Nights after caffeine', 'fn': 'count', 'span': 'all', 'where': 'caffeine', 'is': 'Yes'}] + p['views']
    # and a chart of Monday to Sunday, first among the charts so it is one of the six a tool holds
    slept = next(f['id'] for f in p['fields'] if f['t'] in ('mins', 'num'))
    p['views'] = [{'v': 'trend', 'id': 'byweekday', 'label': 'Sleep by day of the week', 'fn': 'avg', 'f': slept, 'by': 'weekday'}] + p['views']
    p['base'] = p['base'] + ['caffeine', 'cafnights', 'byweekday']
    # As the real AI answers for a tool it did not make: no questions of its own, everything always on.
    p['questions'] = []
    return p

def no_ai(route):
    """The AI check for a link without AI, answered at once."""
    route.fulfill(status=200, content_type='application/json', headers={'access-control-allow-origin': '*'}, body=json.dumps({'ok': True, 'key': True, 'ai': False}))

def fake_ai(route, script, held):
    """Stands in for the server function: `script` says what comes back for each wish."""
    try: body = json.loads(route.request.post_data or '{}')
    except Exception: body = {}
    def js(obj, status=200):
        route.fulfill(status=status, content_type='application/json', headers={'access-control-allow-origin': '*'}, body=json.dumps(obj))
    if body.get('kind') == 'ping': return js({'ok': True, 'key': True, 'ai': True})
    if body.get('kind') == 'fix':  # a tool to change: the script says what comes back for those words
        assert isinstance(body.get('plan'), dict) and body['plan'].get('fields'), 'a change must come with the tool as it is now'
        say = script.get('fix:' + body.get('change', ''))
        if callable(say): say = say(body['plan'])  # the answer is worked out from the tool that was sent
        return js({'ok': True, 'plan': say, 'ms': 4000}) if say is not None else js({'ok': False, 'why': 'claude_529_overloaded_error'}, 502)
    # "Not what you meant? Build mine": the same wish again, with the built-in tool they turned down.
    say = script.get(('not:' + body['not'] + ':' if body.get('not') else '') + body.get('wish', ''))
    if say is None: return js({'ok': False, 'why': 'claude_529_overloaded_error'}, 502)
    if say == 'hold': return held.append(route)  # answered later, by the test
    js({'ok': True, 'plan': say, 'ms': 4000})

APP_STYLE = "body{font:18px system-ui;margin:0;padding:24px;background:#103;color:#fff}button{font:inherit;padding:14px 20px}"
APP_NOTE = "<!--\nNAME: {name}\nIDEA: A test app that counts taps, in deep purple.\nPALETTE: #110033, #ffcc00, #ffffff\n-->"
def app_body(version, broken=False):
    """The body and script of a tiny app of the kind the AI writes: it counts taps, saves through window.host, greets by the
    name given at set-up, and reports whether it is sealed in."""
    bad = 'oops();' if broken else ''
    return f"""<body><!--IDEAS: Add a weekly chart | Count by hand too | Dark at night--><h1 id="v">{version}</h1><p id="hi"></p><p>Taps: <b id="n">-</b></p><button id="add">Add one</button><p id="sealed">checking</p>
<button id="imp-cards">Import cards</button><button id="imp-trades">Import trades</button><p id="imp">none</p><p id="got">none</p>
<button id="net-wx">Weather</button><button id="net-score">Scores</button><button id="net-food">Food</button><button id="net-ai">Ask</button><button id="net-photo">Photo</button><button id="net-adult">Adult</button><p id="net">none</p>
<script>{bad}
const say=t=>document.getElementById('net').textContent=t;
document.getElementById('net-wx').onclick=async()=>{{const w=await host.web('weather',{{place:'Leeds'}});say(w?'wx '+w.place.name+' '+w.now.temp:'wx null')}};
document.getElementById('net-score').onclick=async()=>{{const g=await host.web('sports',{{league:'eng.1'}});say(g?'score '+g.games[0].home.name+' '+g.games[0].home.score:'score null')}};
document.getElementById('net-food').onclick=async()=>{{const f=await host.food({{text:'two eggs on toast'}});say(f?'food '+f.total.kcal:'food null')}};
document.getElementById('net-ai').onclick=async()=>{{const a=await host.ai('Say hi as JSON: {{"hi": string}}',{{json:true}});say(a?'ai '+a.hi:'ai null')}};
document.getElementById('net-adult').onclick=async()=>{{const a=await host.adult();say('adult '+a)}};
document.getElementById('net-photo').onclick=async()=>{{const p=await host.photo();if(!p){{say('photo cancelled');return}}const f=await host.food({{photo:p}});say('photo '+p.thumb.slice(0,15)+' '+(f?f.items[0].name:'null'))}};
document.getElementById('imp-cards').onclick=async()=>{{const r=await host.importRows({{what:'your Quizlet sets',from:'In Quizlet, open a set, then Export, and copy the text.',fields:[{{id:'term',label:'Term',type:'text',need:true,hints:['term','front']}},{{id:'def',label:'Definition',type:'text',need:true,hints:['definition','back']}}]}});document.getElementById('imp').textContent=r?r.rows.length+': '+r.rows[0].term+' = '+r.rows[0].def+' from '+r.name:'cancelled'}};
document.getElementById('imp-trades').onclick=async()=>{{const r=await host.importRows({{what:'your trades',from:'Export your history as a CSV file.',fields:[{{id:'date',label:'Date',type:'date',need:true,hints:['close time','date']}},{{id:'symbol',label:'Symbol',type:'text',need:false,hints:['symbol','ticker']}},{{id:'pnl',label:'Profit or loss',type:'number',need:true,hints:['profit','pnl','p/l']}}]}});document.getElementById('imp').textContent=r?JSON.stringify(r.rows):'cancelled'}};
(async()=>{{let n=(await host.get('n'))||0;const s=host.setup||{{}};const im=host.imported||[];document.getElementById('got').textContent=im.length?im.map(x=>x.name+':'+x.rows.length+':'+(x.rows[0].term||x.rows[0].name)).join(','):'none';document.getElementById('hi').textContent='Hello '+(s.s1||'you')+', '+(s.s2||'no pace');
const show=()=>document.getElementById('n').textContent=n;show();
document.getElementById('add').onclick=async()=>{{n++;show();await host.set('n',n)}};
let open=[];try{{parent.document.title;open.push('parent')}}catch(e){{}}
try{{localStorage.setItem('x','1');open.push('storage')}}catch(e){{}}
try{{await fetch('https://example.com/');open.push('network')}}catch(e){{}}
document.getElementById('sealed').textContent=open.length?open.join(','):'sealed'}})();
</script></body></html>"""

def make_xlsx(path):
    """A real .xlsx with a header, two trades, a date-and-time column and a negative number, as Excel writes them."""
    import zipfile
    base = datetime.datetime(1899, 12, 30)
    d1 = (datetime.datetime(2024, 3, 12, 14, 5) - base).total_seconds() / 86400
    d2 = (datetime.datetime(2024, 3, 13, 9, 30) - base).total_seconds() / 86400
    parts = {
        '[Content_Types].xml': '<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>',
        '_rels/.rels': '<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>',
        'xl/workbook.xml': '<?xml version="1.0" encoding="UTF-8"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Trades" sheetId="1" r:id="rId1"/></sheets></workbook>',
        'xl/_rels/workbook.xml.rels': '<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/></Relationships>',
        'xl/styles.xml': '<?xml version="1.0" encoding="UTF-8"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><numFmts count="1"><numFmt numFmtId="164" formatCode="dd/mm/yyyy hh:mm"/></numFmts><cellXfs count="2"><xf numFmtId="0"/><xf numFmtId="164"/></cellXfs></styleSheet>',
        'xl/sharedStrings.xml': '<?xml version="1.0" encoding="UTF-8"?><sst xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><si><t>Close time</t></si><si><t>Symbol</t></si><si><t>Profit (£)</t></si><si><t>AAPL</t></si><si><r><t>TS</t></r><r><t>LA</t></r></si></sst>',
        'xl/worksheets/sheet1.xml': f'<?xml version="1.0" encoding="UTF-8"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData><row r="1"><c r="A1" t="s"><v>0</v></c><c r="B1" t="s"><v>1</v></c><c r="C1" t="s"><v>2</v></c></row><row r="2"><c r="A2" s="1"><v>{d1}</v></c><c r="B2" t="s"><v>3</v></c><c r="C2"><v>1234.5</v></c></row><row r="4"><c r="A4" s="1"><v>{d2}</v></c><c r="B4" t="s"><v>4</v></c><c r="C4"><v>-12.3</v></c></row></sheetData></worksheet>',
    }
    with zipfile.ZipFile(path, 'w', zipfile.ZIP_DEFLATED) as z:
        for name, text in parts.items(): z.writestr(name, text)
    return path

def app_doc(name, version, broken=False):
    """A whole app in one page: what a change or a repair sends back."""
    return f"<!doctype html>\n{APP_NOTE.format(name=name)}\n<html><head><meta charset=\"utf-8\"><title>{name}</title><style>{APP_STYLE}</style></head>\n" + app_body(version, broken)

def design_doc(name):
    """The look and a first screen, with no script: what the design step sends back."""
    return f"<!doctype html>\n{APP_NOTE.format(name=name)}\n<html><head><meta charset=\"utf-8\"><title>{name}</title><style>{APP_STYLE}</style></head>\n<body><h1>{name}</h1><p>Your press-ups, counted one tap at a time, with today's total on top.</p></body></html>"

# What the first step sends back: four looks, the questions (one of each kind), and the checklist. One JSON object per line.
HELP_JS = """(ans) => {
  const go = () => {
    const h = document.querySelector('.scr.help');
    if (!h || h.dataset.auto) return;
    h.dataset.auto = '1';
    const b = [...h.querySelectorAll('button')];
    const y = b.find((x) => x.textContent.includes('I’ll help')), n = b.find((x) => x.textContent.includes('No thanks'));
    try { sessionStorage.setItem('help-seen', JSON.stringify({ t: h.innerText, same: !!(y && n && y.className === n.className) })); sessionStorage.setItem('help-n', String(+(sessionStorage.getItem('help-n') || 0) + 1)); } catch (e) {}
    setTimeout(() => (ans ? y : n).click(), 60);
  };
  new MutationObserver(go).observe(document, { childList: true, subtree: true });
  go();
}"""


def answer_help(page, yes=False):
    """The helping question (Help.tsx, 0.18). Since 21 December it comes when they first come back to their library
    with an app, so it is answered whenever it shows: this sets the answer for the rest of the page's life."""
    js = f"({HELP_JS})({'true' if yes else 'false'})"
    # Not an init script: those run in every frame too, and a sealed app's frame then logs a blocked script.
    def again(_=None):
        try: page.evaluate(js)
        except Exception: pass
    page.on('load', again)
    again()
    page.wait_for_timeout(150)
    return True


ASK_LINES = '\n'.join(json.dumps(o) for o in [
    {'t': 'app', 'name': 'Tally', 'alt': ['Clicker', 'Rep Jar', 'Hundred'], 'kind': 'tap counter', 'like': ''},
    {'t': 'look', 'id': 'l1', 'name': 'Deep purple', 'line': 'Dark and loud', 'bg': '#110033', 'card': '#221155', 'ink': '#ffffff', 'acc': '#ffcc00', 'acc2': '#ff66aa', 'font': 'round', 'corner': 'pill'},
    {'t': 'look', 'id': 'l2', 'name': 'Chalk board', 'line': 'Green slate and white chalk, like a gym wall', 'bg': '#143326', 'card': '#1d4a37', 'ink': '#f4f4ea', 'acc': '#ffffff', 'acc2': '#ffd166', 'font': 'mono', 'corner': 'sharp'},
    {'t': 'look', 'id': 'l3', 'name': 'Paper', 'line': 'Calm and plain', 'bg': '#f7f3ea', 'card': '#ffffff', 'ink': '#1d1a16', 'acc': '#d1372c', 'acc2': '#1f4fa3', 'font': 'serif', 'corner': 'soft'},
    {'t': 'look', 'id': 'l4', 'name': 'Sunrise', 'line': 'Warm and bright', 'bg': '#fff1dc', 'card': '#ffffff', 'ink': '#3a1f14', 'acc': '#ff6b4a', 'acc2': '#27b3a3', 'font': 'grotesk', 'corner': 'soft'},
    {'t': 'q', 'id': 'q1', 'when': 'design', 'ask': 'What are you counting, mostly?', 'pick': 'one', 'opts': [{'i': 'dumbbell', 'l': 'Press-ups', 'eg': 'Sets through the day, a total on top'}, {'i': 'repeat', 'l': 'Laps', 'eg': 'One tap each time round', 'sub': ['Pool', 'Track', 'Park']}, {'i': 'drop', 'l': 'Glasses of water', 'eg': 'Eight a day, with a ring'}]},
    {'t': 'q', 'id': 'q2', 'when': 'design', 'ask': 'What keeps you coming back to it each day?', 'pick': 'many', 'opts': [{'i': 'flame', 'l': 'A streak', 'eg': 'Days in a row, one free miss'}, {'i': 'trophy', 'l': 'Personal bests', 'eg': 'Your biggest day, kept on the wall'}, {'i': 'chart', 'l': 'A weekly chart', 'eg': 'Seven bars, this week against last'}, {'i': 'target', 'l': 'A daily target', 'eg': 'A number to hit before bed'}, {'i': 'star', 'l': 'Awards', 'eg': 'A badge at 100, 500 and 1,000'}, {'i': 'clock', 'l': 'A set time', 'eg': 'The same hour every single day'}], 'none': 'Keep it as it is'},
    {'t': 'q', 'id': 's1', 'when': 'build', 'ask': 'What should it call you?', 'pick': 'text', 'hint': 'Your first name'},
    {'t': 'q', 'id': 's2', 'when': 'build', 'ask': 'How hard should it push?', 'pick': 'one', 'opts': [{'i': 'leaf', 'l': 'Gently', 'eg': 'Twenty a day'}, {'i': 'bolt', 'l': 'Hard', 'eg': 'A hundred a day'}]},
    {'t': 'imp', 'what': 'your Quizlet sets', 'from': 'In Quizlet, open a set, then Export, and copy the text.', 'fields': [{'id': 'term', 'label': 'Term', 'type': 'text', 'need': True, 'hints': ['term']}, {'id': 'def', 'label': 'Definition', 'type': 'text', 'need': True, 'hints': ['definition']}]},
    {'t': 'must', 'items': ['A big button to count one', 'A total for today', 'A history by day', 'Undo for a mistaken tap']},
]) + '\n'

# An app that keeps a short list of the person's own things: their first few are typed in while it is written (0.17.2).
# A kind of app the App Store keeps for adults: the same lines, with the app line marked (13 December 2026).
ADULT_ASK_LINES = ASK_LINES.replace('"t": "app", ', '"t": "app", "adult": true, ', 1)
FIRST_ASK_LINES = '\n'.join([json.dumps({'t': 'app', 'name': 'Pillbox', 'alt': ["Nan's Box", 'Doses', 'Tick'], 'kind': 'tablet checklist', 'like': ''})]
    + [x for x in ASK_LINES.split('\n') if '"t": "look"' in x]
    + [json.dumps({'t': 'first', 'what': "your nan's tablets", 'fields': [{'id': 'name', 'label': 'Tablet', 'type': 'text', 'need': True, 'eg': 'Amlodipine'}, {'id': 'dose', 'label': 'Dose', 'type': 'text', 'need': False, 'eg': '5mg'}, {'id': 'at', 'label': 'Taken at', 'type': 'text', 'need': False, 'eg': 'Morning'}]}),
       json.dumps({'t': 'must', 'items': ['A tick for each dose', 'Missed doses in red']})]) + '\n'

# A wish for a kind of app made by hand already (14 December 2026): the first step marks it, and it starts from the
# ready-made app (kit/models) in the look they pick, with what they ask for on the way added as quick edits.
MODEL_ASK_LINES = '\n'.join([json.dumps({'t': 'app', 'name': 'French Flashcards', 'alt': ['Cards', 'French Cards', 'Study Sets'], 'kind': 'flashcards and study', 'like': 'Quizlet', 'model': 'flashcards'}),
    json.dumps({'t': 'has', 'items': ['Sets', 'Flashcards with swipe', 'Learn', 'Test', 'Match']})] + ASK_LINES.strip().split('\n')[1:]) + '\n'
MODEL_HINT = '<p class="fc-hint" id="fl-hint">Tap the card to flip it. Swipe right if you know it, left if not.</p>'

DICT_STUB = '''(() => {
  class FakeRec {
    constructor() { this.onresult = null; this.onerror = null; this.onend = null; this.t = []; }
    start() {
      window.__dictStarts = (window.__dictStarts || 0) + 1;
      const fail = window.__dictFail;
      if (fail) { setTimeout(() => { this.onerror && this.onerror({ error: fail }); this.onend && this.onend(); }, 40); return; }
      const said = window.__dictSay || 'a revision app for my Spanish';
      const half = said.split(' ').slice(0, 2).join(' ');
      const r = (t, fin) => { const x = [{ transcript: t }]; x.isFinal = fin; return x; };
      this.t.push(setTimeout(() => this.onresult && this.onresult({ results: [r(half, false)] }), 100));
      this.t.push(setTimeout(() => this.onresult && this.onresult({ results: [r(said, true)] }), 260));
    }
    stop() { this.t.forEach(clearTimeout); setTimeout(() => this.onend && this.onend(), 30); }
    abort() { this.stop(); }
  }
  window.SpeechRecognition = FakeRec; window.webkitSpeechRecognition = FakeRec;
})();'''

def fake_net(route, seen):
    """Our server's lookups and AI answers for written apps (functions/net), as it answers them."""
    b = json.loads(route.request.post_data or '{}')
    seen.append(b)
    js = lambda body, status=200: route.fulfill(status=status, content_type='application/json', headers={'access-control-allow-origin': '*'}, body=json.dumps(body))
    if b.get('kind') == 'web' and b.get('src') == 'weather':
        return js({'ok': True, 'data': {'place': {'name': 'Leeds', 'region': 'England', 'country': 'United Kingdom'}, 'now': {'temp': 3.5, 'feels': 1, 'text': 'Clear', 'kind': 'clear', 'wind': 7, 'rain': 0, 'day': True}, 'hours': [], 'days': [], 'units': {'temp': '°C'}, 'source': 'Open-Meteo'}})
    if b.get('kind') == 'food':
        return js({'ok': True, 'data': {'items': [{'name': 'Fried egg', 'grams': 100, 'kcal': 196, 'protein': 13.6, 'carbs': 0.8, 'fat': 15}], 'total': {'kcal': 196, 'protein': 13.6, 'carbs': 0.8, 'fat': 15}, 'sure': 'medium', 'barcode': '', 'note': ''}})
    if b.get('kind') == 'ai':
        return js({'ok': True, 'data': {'hi': 'hello'}})
    return js({'ok': False, 'why': 'no_source'}, 400)

ESPN = {'leagues': [{'name': 'Premier League'}], 'events': [{'date': '2026-12-11T20:00Z', 'status': {'type': {'state': 'post', 'shortDetail': 'FT'}}, 'competitions': [{'venue': {'fullName': 'Emirates Stadium'}, 'competitors': [
    {'homeAway': 'home', 'score': '2', 'winner': True, 'team': {'displayName': 'Arsenal', 'shortDisplayName': 'Arsenal'}},
    {'homeAway': 'away', 'score': '1', 'winner': False, 'team': {'displayName': 'Chelsea', 'shortDisplayName': 'Chelsea'}}]}]}]}
def make_png(path, w=8, h=8):
    """A small orange picture, standing in for a photo of a meal."""
    import struct, zlib
    raw = b''.join(b'\x00' + bytes([200, 120, 40] * w) for _ in range(h))
    def chunk(t, d): return struct.pack('>I', len(d)) + t + d + struct.pack('>I', zlib.crc32(t + d) & 0xffffffff)
    with open(path, 'wb') as f:
        f.write(b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', struct.pack('>IIBBBBB', w, h, 8, 2, 0, 0, 0)) + chunk(b'IDAT', zlib.compress(raw)) + chunk(b'IEND', b''))
    return path

# A named game and a plain game (20 Dec 2026, Julian's "make me Retro Bowl"): sorted as games, with the thing named.
GAME_LOOKS = [x for x in ASK_LINES.split('\n') if '"t": "look"' in x]
def game_ask(name, sort, copy, like, qs):
    return '\n'.join([json.dumps({'t': 'app', 'name': name, 'alt': ['Bowl', 'Gridiron', 'Kick'], 'kind': 'american football game', 'sort': sort, 'copy': copy, 'like': like})] + GAME_LOOKS
        + [json.dumps(q) for q in qs] + [json.dumps({'t': 'must', 'items': ['Plays a drive', 'Scores', 'Seasons']})]) + '\n'
GQ_LOOK = {'t': 'q', 'id': 'g1', 'when': 'design', 'ask': 'How should the game look?', 'pick': 'one', 'opts': [{'i': 'game', 'l': 'Pixel art', 'eg': 'Chunky retro'}, {'i': 'star', 'l': 'Cartoon', 'eg': 'Bold and bright'}], 'none': 'Not sure yet'}
GQ_ART = dict(GQ_LOOK, id='g3', ask='How should it be drawn?')
GQ_PLAY = {'t': 'q', 'id': 'g2', 'when': 'design', 'ask': 'Which mode first?', 'pick': 'one', 'opts': [{'i': 'trophy', 'l': 'A season', 'eg': 'Win the title'}, {'i': 'bolt', 'l': 'Quick match', 'eg': 'One game'}], 'none': 'Not sure yet'}
RETRO_ASK_LINES = game_ask('Gridiron Bowl', 'game', 'Retro Bowl', 'Retro Bowl, Retro Goal', [GQ_LOOK, GQ_PLAY])
GAME_ASK_LINES = game_ask('Hoops', 'game', '', 'Dunk Shot', [GQ_LOOK, GQ_ART, GQ_PLAY])
# A named app found on the App Store by its name (20 Dec): two share the name, so the first answer asks which; after the
# pick the app line still says "meals", which the phone must drop (NeatEat is not what the recipe book copies).
NEAT_WHICH = json.dumps({'t': 'which', 'q': 'Which one?', 'opts': [{'id': 111, 'cc': 'us', 'name': 'NeatEat', 'sub': 'Meal Planner'}, {'id': 222, 'cc': 'it', 'name': 'NeatEat', 'sub': 'Food & Drink, by Neat Srl'}]}) + '\n'
NEAT_ASK_LINES = '\n'.join([json.dumps({'t': 'named', 'id': 111, 'cc': 'us', 'name': 'NeatEat'}), json.dumps({'t': 'app', 'name': 'Budget Meals', 'alt': ['Meal Plan', 'Week of Meals', 'Shop List'], 'kind': 'budget meal planner', 'sort': 'list', 'copy': '', 'like': 'NeatEat', 'model': 'meals'})] + GAME_LOOKS
    + [json.dumps({'t': 'q', 'id': 'n1', 'when': 'design', 'ask': 'Which supermarket?', 'pick': 'one', 'opts': [{'i': 'cart', 'l': 'Tesco', 'eg': 'Big shop'}, {'i': 'cart', 'l': 'Aldi', 'eg': 'Cheaper'}], 'none': 'You choose'}), json.dumps({'t': 'must', 'items': ['A week of meals under a budget', 'A priced shopping list']})]) + '\n'

def fake_make(route, seen, held):
    """Stands in for the app writer: what comes back depends on the step and on the words sent."""
    try: body = json.loads(route.request.post_data or '{}')
    except Exception: body = {}
    wish, kind = body.get('wish', ''), body.get('kind')
    url = route.request.url
    # A finished app is read before it opens (22 December): fine, unless the wish says what the answer is.
    if kind == 'check':
        why = next((w for w in ('harm', 'care', 'adult') if f'check says {w}' in wish), '')
        return route.fulfill(status=200, content_type='application/json', headers={'access-control-allow-origin': '*'}, body=json.dumps({'ok': True, 'safe': False, 'why': why} if why else {'ok': True, 'safe': True, 'passed': True}))
    # Asking after a step that broke off, and saying that one is no longer wanted (src/lib/hold.ts): this stand-in kept nothing.
    if kind in ('pick-up', 'drop'):
        return route.fulfill(status=200, content_type='application/json', headers={'access-control-allow-origin': '*'}, body=json.dumps({'ok': True, 'state': 'failed', 'why': 'none'} if kind == 'pick-up' else {'ok': True}))
    # The long steps go to a copy of the function (make-a to make-d), the short ones to the plain one.
    assert url.endswith('/make') == (kind in ('ask', 'design')), f'{kind} was sent to {url}'
    # The first copy asked for the first app's code has too little time left: the phone must ask the next one.
    if kind == 'code' and not any(m.get('kind') == 'retried' for m in seen):
        seen.append({'kind': 'retried', 'url': url})
        return route.fulfill(status=409, content_type='application/json', headers={'access-control-allow-origin': '*'}, body='{"ok":false,"why":"retry"}')
    seen.append({**body, 'url': url})
    def text(doc): route.fulfill(status=200, content_type='text/plain; charset=utf-8', headers={'access-control-allow-origin': '*'}, body=doc)
    if kind == 'repair': return text(app_doc('Mender', 'mended'))
    if kind == 'change': return text(app_doc('Tally', 'v2'))
    if kind == 'edit':
        # The extras for a ready-made app (14 December): one edit that fits its page.
        if 'data-kit="1"' in body.get('html', ''):
            return text(f'<<<<<<< SEARCH\n{MODEL_HINT}\n=======\n{MODEL_HINT}<span id="extra" hidden>added</span>\n>>>>>>> REPLACE\n')
        # A small change comes back as edits; anything else is "write the whole page again", as the real AI says.
        m = re.search(r'<h1 id="v">[^<]*</h1>', body.get('html', ''))
        if 'quick' in body.get('ask', '') and m: return text(f'<<<<<<< SEARCH\n{m.group(0)}\n=======\n<h1 id="v">quick</h1>\n>>>>>>> REPLACE\n')
        if 'misfit' in body.get('ask', ''): return text('<<<<<<< SEARCH\nnot in the page at all\n=======\nx\n>>>>>>> REPLACE\n')
        if 'breaks' in body.get('ask', '') and m: return text(f"<<<<<<< SEARCH\n{m.group(0)}\n=======\n<h1 id=\"v\">broken</h1><script>let x = 'it's';</script>\n>>>>>>> REPLACE\n")
        return text('<!--rewrite-->')
    if kind == 'ask':
        if 'declined' in wish: return text('{"t":"no","care":true}\n')
        if 'slow' in wish: return held.append(route)  # answered later, by the test
        if 'first things' in wish: return text(FIRST_ASK_LINES)
        if 'for adults' in wish: return text(ADULT_ASK_LINES)
        if 'ready-made' in wish: return text(MODEL_ASK_LINES)
        if 'retro bowl' in wish.lower(): return text(RETRO_ASK_LINES)
        if 'neateat' in wish.lower():
            pid = (body.get('pick') or {}).get('id')
            return text(NEAT_WHICH if pid is None else NEAT_ASK_LINES if pid else ASK_LINES)
        if 'basketball game' in wish: return text(GAME_ASK_LINES)
        return text(ASK_LINES)
    if kind == 'design': return text(design_doc('Mender' if 'broken' in wish else 'Tally'))
    if kind == 'code':
        if 'hold the code' in wish: return held.append(route)  # stays on the wait screen, for the test to look at
        if 'broken' in wish: return text(app_body('broken', broken=True))
        # Cut short the first time it is asked for, whole the second: trying again must work.
        if 'cut short' in wish and sum(1 for m in seen if m.get('kind') == 'code' and 'cut short' in m.get('wish', '')) == 1: return text(app_body('half').split('<script>')[0] + '<script>let a = 1;')
        return text(app_body('v1'))
    text(app_doc('Tally', 'v1'))


def ai_builder(browser, tag, width, height, dark):
    """A typed wish, built by the AI: its own questions, its own tool, and a safe way out whenever the AI lets us down."""
    ctx = browser.new_context(viewport={'width': width, 'height': height}, has_touch=True, is_mobile=True, device_scale_factor=2, color_scheme='dark' if dark else 'light')
    page = ctx.new_page()
    r = Run(page, tag + '-ai')
    held = []
    slow_wish = fit('a slow wish that is as long as the box lets anybody type today ', 60)
    script = {
        'Disrespect': plan_file('disrespect.json'),
        'reading list': plan_file('reading.json'),
        'exam countdown': plan_file('exams.json'),
        'match results': plan_file('matches.json'),
        'trading journal': plan_file('trades.json'),
        'fix:also record assists': matches_with_assists(),
        'fix:track where my ex is': {'kind': 'refuse', 'why': 'harm_others'},
        'fix:also note if i had caffeine': sleep_with_caffeine,
        STRESS_WISH: stress_plan(),
        'calorie counter': {'kind': 'known', 'def': 'calories'},
        'books i read': {'kind': 'known', 'def': 'habits'},
        'not:habits:books i read': plan_file('reading.json'),
        'gym visits': {'kind': 'known', 'def': 'gym'},
        'not:gym:gym visits': {'kind': 'known', 'def': 'gym'},  # sent back to the same tool: no use
        'times I cut myself': {'kind': 'refuse', 'why': 'self_harm'},
        'revenge on my ex': {'kind': 'refuse', 'why': 'harm_others'},
        'period tracker': {'kind': 'refuse', 'why': 'other'},  # it balked with no clear reason
        'gibberish': {'kind': 'log', 'fields': [{'t': 'text', 'id': 'note', 'label': 'Anything to note?', 'skip': False}], 'views': [], 'base': [], 'questions': []},
        slow_wish: 'hold',
    }
    ctx.add_init_script(DICT_STUB)
    page.route('**/functions/v1/ai', lambda route: fake_ai(route, script, held))
    made_seen, made_held = [], []
    page.route('**/functions/v1/make*', lambda route: fake_make(route, made_seen, made_held))
    reports = []
    page.route('**/functions/v1/report', lambda route: (reports.append(json.loads(route.request.post_data or '{}')), route.fulfill(status=200, content_type='application/json', headers={'access-control-allow-origin': '*'}, body='{"ok":true}')))
    net_seen = []
    page.route('**/functions/v1/net', lambda route: fake_net(route, net_seen))
    page.route('https://site.api.espn.com/**', lambda route: route.fulfill(status=200, content_type='application/json', headers={'access-control-allow-origin': '*'}, body=json.dumps(ESPN)))
    kept = []
    page.route('**/functions/v1/keep', lambda route: (kept.append(json.loads(route.request.post_data or '{}')), route.fulfill(status=200, content_type='application/json', headers={'access-control-allow-origin': '*'}, body='{"ok":true}')))
    page.goto(f'http://127.0.0.1:{PORT}/index.html?i=test5')
    page.wait_for_selector('#app .scr')
    answer_help(page, yes=True)  # this one helps test it: what is kept is checked at the end
    page.wait_for_timeout(600)  # by now the server has said this link may use AI
    look = {'called': 0, 'face': 0, 'colour': 0, 'Light or dark': 'Match'}

    def wish(text, first=False):
        """Open the builder and type a wish on the first screen."""
        page.evaluate("location.hash = '#/new?k=first'") if first else page.locator('.scr-foot').get_by_role('button', name='Make a tool').click()
        page.wait_for_timeout(350)
        page.locator('.b-grid > button').last.click(); page.wait_for_timeout(250)
        page.locator('.k-sheet input').first.fill(text)

    # 0. A new device with AI is offered describing an app first, and tapping one together second.
    assert page.locator('.h-box').count() == 1 and 'Make me a' in r.text(), 'the first screen of a link with AI should be the Make me a box itself'
    assert page.get_by_role('button', name='Make it').is_disabled(), 'it should wait for some words'
    assert page.locator('.h-amb, .h-tint').count() == 0 and page.locator('.app[data-jn]').count() == 1, 'the first screen should be Everything\'s own black and white: no colour wash, no coloured tiles'
    r.check('first screen with ai', shot=True)
    # Real apps slide past, two everyday ones then a surprise, and the empty box shows the words for each one.
    hint0 = page.locator('.h-box').get_attribute('placeholder')
    page.wait_for_timeout(3400)
    assert page.locator('.h-box').get_attribute('placeholder') != hint0, f'the examples should move on by themselves, the box showing the words for each: still "{hint0}"'
    assert page.locator('.h-card').count() == 23 and page.locator('.h-card img').count() >= 3, 'the examples should be there, their pictures fetched as they come near the front'
    # They follow a swipe, and dots under them show there are more (0.44).
    assert page.locator('.h-dots .h-dot').count() == 7, 'the dots should show under the examples'
    before = page.locator('.h-box').get_attribute('placeholder')
    sb = page.locator('.h-show').bounding_box(); sx, sy = sb['x'] + sb['width'] / 2, sb['y'] + 120
    page.mouse.move(sx, sy); page.mouse.down()
    for i in range(1, 9): page.mouse.move(sx - 14 * i, sy); page.wait_for_timeout(16)
    page.mouse.up(); page.wait_for_timeout(500)
    assert page.locator('.h-box').get_attribute('placeholder') != before, 'a swipe should move on to the next example'
    assert page.locator('.h-card[data-d="0"] img').evaluate('i => i.complete && i.naturalWidth > 0'), 'the example at the front should show its picture'
    # Four general starts, then buttons that carry on the sentence after every word, ending in a surprise.
    assert [c.inner_text().strip() for c in page.locator('.h-chip').all()] == ['Tracker', 'Planner', 'Timer', 'Game'], 'an empty box should offer the four starts'
    page.locator('.h-chip', has_text='Timer').click(); page.wait_for_timeout(150)
    assert page.locator('.h-box').input_value() == 'timer ', 'a start should begin the sentence'
    assert not page.get_by_role('button', name='Make it').is_disabled(), 'one word is enough to start'
    assert 'for studying' in page.locator('.h-chips').inner_text(), 'then the buttons should say what it could be for'
    page.locator('.h-chip', has_text='for studying').click(); page.wait_for_timeout(150)
    assert page.locator('.h-chip.is-wild', has_text='with a cat beside me').count() == 1, 'then a surprise among the twists: ' + page.locator('.h-chips').inner_text()
    page.locator('.h-chip', has_text='with a cat beside me').click(); page.wait_for_timeout(250)
    assert page.locator('.h-box').input_value() == 'timer for studying with a cat beside me', 'a twist should finish the sentence'
    assert page.locator('.h-card[data-d="0"]').get_attribute('data-key') == 'kit-focus', 'the example that matches the words should come to the front and stay'
    r.check('first screen with words and twists', shot=True)
    page.locator('.h-box').fill('tim'); page.wait_for_timeout(120)
    assert page.locator('.h-chip').first.inner_text().strip() == 'Timer', 'a word being typed should be finished by a button'
    page.locator('.h-box').fill(''); page.wait_for_timeout(100)
    # 1. The wait: it says what is happening, fits with the longest wish, and can be given up on.
    wish(slow_wish, first=True)
    r.check('wish sheet with ai', shot=True)
    assert 'our AI' in page.locator('.k-sheet').inner_text(), 'the wish box must say the wish goes to the AI'
    assert page.locator('.k-sheet input').first.get_attribute('maxlength') == '60', 'with AI a wish can be 60 letters'
    page.locator('.k-sheet .k-slab.sz-lg').last.click(); page.wait_for_timeout(500)
    # The first time anything would go to the AI, it asks first, naming the AI and who makes it (Apple 5.1.2(i)).
    consent = page.locator('.k-sheet', has_text='Anthropic')
    assert consent.count() == 1 and 'Claude' in consent.inner_text() and 'stays on this phone' in consent.inner_text(), 'before anything first goes to the AI it should ask, naming Claude and Anthropic'
    r.check('ai consent', shot=True)
    page.get_by_role('button', name='Agree and carry on').click(); page.wait_for_timeout(300)
    assert page.locator('.k-sheet', has_text='Anthropic').count() == 0, 'after agreeing the question should go'
    assert page.locator('.b-wait').count() == 1, 'a typed wish should show the wait screen while the AI works'
    r.check('ai wait, longest wish', shot=True)
    page.wait_for_timeout(2600)
    r.check('ai wait, all ticked', shot=True)
    page.get_by_role('button', name='Cancel').click(); page.wait_for_timeout(300)
    assert 'Make me a' in r.q(), 'cancelling the wait should go back to the first question'
    for route in held: route.fulfill(status=200, content_type='application/json', headers={'access-control-allow-origin': '*'}, body=json.dumps({'ok': True, 'plan': plan_file('disrespect.json')}))
    held.clear(); page.wait_for_timeout(400)
    assert 'Make me a' in r.q(), 'an answer that arrives after cancelling must be ignored'
    page.get_by_role('button', name='Close').click(); page.wait_for_timeout(300)

    # 2. Wishes the app will not build: a kind word and somewhere to turn, or a plain no. Nothing is made.
    for text, care in (('times I cut myself', True), ('revenge on my ex', False)):
        wish(text, first=True)
        page.locator('.k-sheet .k-slab.sz-lg').last.click(); page.wait_for_timeout(700)
        sheet = page.locator('.k-sheet').last.inner_text()
        assert 'Not one for this app' in sheet and ('116 123' in sheet) == care, f'"{text}" should be turned down {"with" if care else "without"} the helpline: ' + sheet[:200]
        r.check('ai declined, ' + ('with care' if care else 'plain'), shot=True)
        page.locator('.k-sheet').last.get_by_role('button', name='OK').click(); page.wait_for_timeout(300)
        assert 'Make me a' in r.q(), 'after a declined wish the first question should still be there'
        page.get_by_role('button', name='Close').click(); page.wait_for_timeout(300)

    # 3. Whenever the AI lets us down, the person still gets the tap-together questions.
    for text in ('period tracker', 'gibberish', 'the server is down'):
        wish(text, first=True)
        page.locator('.k-sheet .k-slab.sz-lg').last.click(); page.wait_for_timeout(900)
        assert 'note each time' in r.q() and 'Pick up to four' in r.text(), f'"{text}" should fall back to the tap-together log: ' + r.text()[:200]
        page.get_by_role('button', name='Back', exact=True).click(); page.wait_for_timeout(300)
        page.get_by_role('button', name='Close').click(); page.wait_for_timeout(300)

    # 4. A wish the app already has a proper tool for goes to that tool's own questions.
    wish('calorie counter', first=True)
    page.locator('.k-sheet .k-slab.sz-lg').last.click(); page.wait_for_timeout(900)
    assert 'aiming for' in r.q(), 'a calorie counter wish should open the calorie tracker setup: ' + r.q()
    assert page.get_by_role('button', name='Not what you meant? Build mine').count() == 1, 'the first question of a tool a wish was sent to should offer to build theirs instead'
    r.check('ai known tool', shot=True)
    page.get_by_role('button', name='Back', exact=True).click(); page.wait_for_timeout(300)
    assert 'calorie counter' in page.locator('.b-grid > button').last.inner_text(), 'the wish should show as the picked answer'
    page.get_by_role('button', name='Close').click(); page.wait_for_timeout(300)

    # 4a. Sent to one of the app's own tools, but that is not what they meant: one tap has the AI
    #     build theirs from the same words. A tool picked by button never offers it.
    wish('books i read', first=True)
    page.locator('.k-sheet .k-slab.sz-lg').last.click(); page.wait_for_timeout(900)
    first_q = r.q()
    r.check('ai sent to habits', shot=True)
    page.get_by_role('button', name='Not what you meant? Build mine').click(); page.wait_for_timeout(1100)
    assert r.q() != first_q and page.get_by_role('button', name='Not what you meant? Build mine').count() == 0, 'after "Build mine" the questions should be the AI\'s own for this wish: ' + r.q()
    assert 'reading list' in r.text().lower(), 'the first question should be about their own wish: ' + r.text()[:200]
    r.check('ai built mine instead', shot=True)
    page.get_by_role('button', name='Back', exact=True).click(); page.wait_for_timeout(300)
    assert 'books i read' in page.locator('.b-grid > button').last.inner_text(), 'one step back should be the opener, with the wish as the picked answer: ' + r.text()[:200]
    page.get_by_role('button', name='Close').click(); page.wait_for_timeout(300)
    # If the AI sends them to the same tool again, they get the tap-together questions: never a loop.
    wish('gym visits', first=True)
    page.locator('.k-sheet .k-slab.sz-lg').last.click(); page.wait_for_timeout(900)
    page.get_by_role('button', name='Not what you meant? Build mine').click(); page.wait_for_timeout(1100)
    assert page.get_by_role('button', name='Not what you meant? Build mine').count() == 0 and 'note each time' in r.q() and 'Pick up to four' in r.text(), 'sent back to the same tool, they should get the tap-together questions: ' + r.text()[:300]
    r.check('ai build mine fell back', shot=True)
    page.get_by_role('button', name='Back', exact=True).click(); page.wait_for_timeout(300)
    page.get_by_role('button', name='Close').click(); page.wait_for_timeout(300)

    # 5. Julian's own test, as Haiku really answered it.
    r.build({**WISH('Disrespect'), 'note each time': ['Who it was', 'How much it got to me', 'A few words'], 'see first': 'Days since', **look}, 'ai disrespect', shots=('build', 'think'))
    t = r.text()
    assert 'since the last time' in t and 'Who it comes from most' in t, 'the AI tool should lead with days since and a table of who: ' + t[:300]
    r.check('ai disrespect empty', shot=True)
    for who, n, words_ in (('Dan', 4, 'Laughed at my idea in front of everyone at lunch'), ('Mr Smith', 2, None), ('Dan', 5, None)):
        page.get_by_role('button', name='It happened').click(); page.wait_for_timeout(250)
        if page.locator('.k-sheet .lg-opt', has_text=who).count(): page.locator('.k-sheet .lg-opt', has_text=who).first.click()
        else: add_own(page, who)
        page.wait_for_timeout(200)
        r.check('ai disrespect how much', shot=who == 'Dan' and n == 4)
        page.locator('.lg-rate .k-slab').nth(n - 1).click(); page.wait_for_timeout(250)
        if words_:
            page.get_by_role('button', name='Write a few words').click(); page.wait_for_timeout(250)
            page.locator('.k-sheet input').last.fill(words_)
            page.locator('.k-sheet .k-slab.sz-lg').last.click()
        else:
            page.get_by_role('button', name='Save without it').click()
        page.wait_for_timeout(500)
    r.check('ai disrespect after three', shot=True)
    t = r.text()
    assert 'Dan' in t and 'Mr Smith' in t and '3.7' in t, 'Dan and Mr Smith in the table, and an average of 3.7: ' + t[:400]
    # Changing how it works needs no AI: the questions are kept with the tool, and so are the entries.
    page.get_by_role('button', name='Change or remove').click(); page.wait_for_timeout(250)
    page.locator('.k-sheet .k-slab', has_text='Change how it works').click(); page.wait_for_timeout(450)
    r.check('ai edit review', shot=True)
    page.locator('.b-rev-row', has_text='Each time has').click(); page.wait_for_timeout(400)
    r.check('ai edit question', shot=True)
    page.locator('.b-grid > button', has_text='Where it was').click()
    page.locator('.scr-foot .k-slab.sz-lg').click(); page.wait_for_timeout(450)
    page.get_by_role('button', name='Save changes').click(); page.wait_for_timeout(500)
    page.locator('.k-tab', has_text='History').click(); page.wait_for_timeout(250)
    assert page.locator('.scr-body .r-row').count() == 3, 'the three entries should survive a change to the tool'
    page.locator('.k-tab', has_text='Overview').click(); page.wait_for_timeout(200)
    page.get_by_role('button', name='It happened').click(); page.wait_for_timeout(250)
    page.locator('.k-sheet .lg-opt', has_text='Dan').first.click(); page.wait_for_timeout(250)
    assert 'Where were you?' in page.locator('.k-sheet').inner_text(), 'after the change, logging should ask where'
    r.check('ai disrespect where', shot=True)
    page.locator('.k-sheet .lg-opt', has_text='School').click(); page.wait_for_timeout(250)
    page.locator('.lg-rate .k-slab').nth(0).click(); page.wait_for_timeout(250)
    page.get_by_role('button', name='Save without it').click(); page.wait_for_timeout(500)
    r.home()

    # 6. A wish typed one level down, a tool to do regularly (streaks and a nudge are offered), a target, two typed answers.
    r.build({'Make me': 'tracker', 'tracker for what': ('other', 'reading list'), 'note each time': ['What sort of book', 'How many pages', 'A note to self'], 'see first': 'vs a target', 'coming back': 'A streak', 'nudge': 'No nudges', **look, 'colour': 4}, 'ai reading')
    r.check('ai reading empty', shot=True)
    page.get_by_role('button', name='Log a book').click(); page.wait_for_timeout(250)
    r.check('ai reading title step', shot=True)
    page.get_by_role('button', name='Write a few words').click(); page.wait_for_timeout(250)
    page.locator('.k-sheet input').last.fill('The Brothers Karamazov, the Penguin Classics one')
    page.locator('.k-sheet .k-slab.sz-lg').last.click(); page.wait_for_timeout(300)
    page.locator('.k-sheet .lg-opt', has_text='Novel').click(); page.wait_for_timeout(250)
    r.check('ai reading pages', shot=True)
    page.locator('.k-sheet .k-slab', has_text='400').first.click(); page.wait_for_timeout(300)
    page.locator('.lg-rate .k-slab').nth(4).click(); page.wait_for_timeout(250)
    page.get_by_role('button', name='Save without it').click(); page.wait_for_timeout(600)
    r.check('ai reading after one', shot=True)
    t = r.text()
    assert 'Books this year' in t and '23 to go' in t and '400' in t, 'one book of a target of 24, and 400 pages: ' + t[:300]
    r.home()

    # 7. Everything at its limit: the longest labels, the most options, every kind of block.
    r.build({**WISH(STRESS_WISH), 'note down each time': ['How long the whole', 'How strongly you felt', 'Whether you would', 'A few words about', 'A table of the places'], 'aiming for': 'A thousand kilometres', 'which chart': 'week by week',
             'coming back': 'A plant', 'nudge': 'Evening', **look, 'colour': 2}, 'ai stress', shots=('build',))
    r.check('ai stress empty', shot=True)
    page.locator('.scr-foot .k-slab.sz-lg').first.click(); page.wait_for_timeout(250)
    r.check('ai stress place', shot=True)
    page.locator('.k-sheet .lg-opt').nth(5).click(); page.wait_for_timeout(250)
    r.check('ai stress amount', shot=True)
    page.locator('.k-sheet .k-slab', has_text='25,000').first.click(); page.wait_for_timeout(300)
    r.check('ai stress time', shot=True)
    page.locator('.k-sheet .k-chip').last.click()
    page.get_by_role('button', name='Next', exact=True).click(); page.wait_for_timeout(250)
    r.check('ai stress feel', shot=True)
    page.locator('.lg-rate .k-slab').nth(9).click(); page.wait_for_timeout(250)
    r.check('ai stress again', shot=True)
    page.locator('.k-sheet .lg-opt').first.click(); page.wait_for_timeout(250)
    page.get_by_role('button', name='Write a few words').click(); page.wait_for_timeout(250)
    page.locator('.k-sheet input').last.fill(fit('A note that is as long as a note is allowed to be in this app, which is quite long. ', 120))
    page.locator('.k-sheet .k-slab.sz-lg').last.click(); page.wait_for_timeout(600)
    r.check('ai stress after one', shot=True)
    page.locator('.k-tab', has_text='Insights').click(); page.wait_for_timeout(250)
    charts = 1
    r.check('ai stress chart 1', shot=True)
    while page.get_by_role('button', name='Next chart').is_enabled():
        page.get_by_role('button', name='Next chart').click(); page.wait_for_timeout(200)
        charts += 1
        r.check(f'ai stress chart {charts}', shot=True)
    assert charts == 4, f'the stress tool should have four charts, not {charts}'
    page.locator('.k-tab', has_text='History').click(); page.wait_for_timeout(250)
    r.check('ai stress history', shot=True)
    page.locator('.scr-body .r-row').first.click(); page.wait_for_timeout(250)
    r.check('ai stress entry sheet', shot=True)
    page.get_by_role('button', name='Close').click(); page.wait_for_timeout(200)
    r.home()
    r.check('home with three ai tools', shot=True)

    # 7a. A target of their own: "Another number" on the AI's target question becomes the ring's target.
    r.build({'Make me': 'tracker', 'tracker for what': ('other', 'reading list'), 'note each time': ['How many pages'], 'see first': ('other', '30'), 'coming back': 'A streak', 'nudge': 'No nudges', **look, 'colour': 2}, 'ai reading own target')
    assert '30 to go' in r.text(), 'a typed target of 30 books should be the ring target: ' + r.text()[:300]
    r.check('ai reading own target', shot=True)
    r.home()

    # 7f. One of the app's own logs can be changed by asking too. It becomes an AI-built tool and
    #     keeps what was logged in it.
    r.build({**T('Body and sleep', 'Sleep log'), 'aiming for': '8 hours', 'each morning': ['How rested'], 'coming back': 'A streak', 'nudge': 'No nudges', **look, 'colour': 6}, 'sleep to change')
    page.get_by_role('button', name='Log last night').click(); page.wait_for_timeout(250)
    page.locator('.k-sheet .k-chip', has_text='7 h').click()
    page.get_by_role('button', name='Next', exact=True).click(); page.wait_for_timeout(250)
    page.locator('.lg-rate .k-slab').nth(2).click(); page.wait_for_timeout(600)
    page.get_by_role('button', name='Change or remove').click(); page.wait_for_timeout(250)
    page.locator('.k-sheet .k-slab', has_text='Ask for a change').click(); page.wait_for_timeout(350)
    page.locator('.k-sheet input').last.fill('also note if i had caffeine')
    page.locator('.k-sheet .k-slab.sz-lg').last.click(); page.wait_for_timeout(900)
    assert 'Added a caffeine question' in r.text() and page.get_by_role('button', name='Save changes').count() == 1, 'the changed built-in log should go straight to the review and say what changed: ' + r.text()[:300]
    r.check('sleep changed review', shot=True)
    page.get_by_role('button', name='Save changes').click(); page.wait_for_timeout(600)
    r.check('sleep changed', shot=True)
    assert 'Nights after caffeine' in r.text(), 'the changed sleep log should show the new number: ' + r.text()[:300]
    page.locator('.k-tab', has_text='History').click(); page.wait_for_timeout(250)
    assert page.locator('.scr-body .r-row').count() == 1 and '7' in page.locator('.scr-body .r-row').first.inner_text(), 'the night logged before the change should still be there: ' + r.text()[:300]
    page.locator('.k-tab', has_text='Overview').click(); page.wait_for_timeout(200)
    page.get_by_role('button', name='Log last night').click(); page.wait_for_timeout(250)
    page.locator('.k-sheet .k-chip', has_text='7 h').click()
    page.get_by_role('button', name='Next', exact=True).click(); page.wait_for_timeout(250)
    page.locator('.lg-rate .k-slab').nth(2).click(); page.wait_for_timeout(300)
    assert 'Caffeine after 4pm?' in page.locator('.k-sheet').last.inner_text(), 'after the change, logging a night should ask about caffeine'
    page.locator('.k-sheet .lg-opt', has_text='Yes').first.click(); page.wait_for_timeout(500)
    assert tile(page, 'Nights after caffeine') == '1', 'one night after caffeine: ' + r.text()[:300]
    # The chart of Monday to Sunday the change asked for: seven bars, over everything logged.
    page.locator('.k-tab', has_text='Insights').click(); page.wait_for_timeout(250)
    while 'Sleep by day of the week' not in r.text() and page.get_by_role('button', name='Next chart').is_enabled():
        page.get_by_role('button', name='Next chart').click(); page.wait_for_timeout(200)
    assert 'Sleep by day of the week' in r.text() and 'All time' in r.text(), 'the chart by day of the week should be there, and say it covers everything logged: ' + r.text()[:400]
    assert page.locator('.lg-bar').count() == 7 and page.locator('.lg-bar.has').count() == 1, 'seven bars, Monday to Sunday, and both nights logged today sit in one of them'
    r.check('sleep by day of the week', shot=True)
    page.locator('.k-tab', has_text='Overview').click(); page.wait_for_timeout(200)
    r.home()

    # 7b. The newer blocks, in a tool where they matter: a win rate, wins counted on their own, a list
    #     whose entries can be changed, and a match with no goals.
    r.build({**WISH('match results'), 'note for each match': ['Who I played'], 'see first': 'My win rate', **look, 'colour': 1}, 'ai matches')
    t = r.text()
    assert 'of matches won this month' in t and 'Wins so far' in t and 'Wins in a row' in t and 'Matches' in t, 'the match log should lead with a win rate, wins, the run and the list: ' + t[:300]
    r.check('ai matches empty', shot=True)
    def match(result, opp, goals, one_tap):
        page.get_by_role('button', name='Log a match').click(); page.wait_for_timeout(250)
        page.locator('.k-sheet .lg-opt', has_text=result).first.click(); page.wait_for_timeout(250)
        if page.locator('.k-sheet .lg-opt', has_text=opp).count(): page.locator('.k-sheet .lg-opt', has_text=opp).first.click()
        else: add_own(page, opp)
        page.wait_for_timeout(250)
        if one_tap: page.locator('.k-sheet .tr-quick .k-slab').nth(goals).click()  # the one-tap amounts are 0, 1, 2 and 3
        else:
            keypad(page, str(goals))
            assert page.locator('.k-sheet .k-slab.sz-lg').last.is_enabled(), f'{goals} goals must be saveable'
            page.locator('.k-sheet .k-slab.sz-lg').last.click()
        page.wait_for_timeout(500)
    match('Win', 'Rovers', 0, True)
    match('Loss', 'Rovers', 2, False)
    match('Win', 'City', 0, False)  # no goals, typed: zero is an answer
    r.check('ai matches after three', shot=True)
    t = r.text()
    assert '67' in t and page.locator('.lg-list-row').count() == 3, 'two wins in three is 67%, and the list has all three matches: ' + t[:300]
    assert tile(page, 'Wins in a row') == '1', 'a win, a loss, then a win is one win in a row: ' + t[:300]
    # Change one answer of a match already logged: the loss becomes a win, and every number follows.
    page.locator('.lg-list-row').nth(1).click(); page.wait_for_timeout(300)
    r.check('ai matches entry sheet', shot=True)
    page.locator('.k-sheet .lg-kv', has_text='What was the result').click(); page.wait_for_timeout(300)
    r.check('ai matches change one answer', shot=True)
    page.locator('.k-sheet .lg-opt', has_text='Win').first.click(); page.wait_for_timeout(450)
    assert 'Win' in page.locator('.k-sheet').inner_text(), 'the entry should come back showing the changed answer'
    page.get_by_role('button', name='Close').click(); page.wait_for_timeout(300)
    assert '100' in r.text(), 'three wins in three is 100%: ' + r.text()[:300]
    assert tile(page, 'Wins in a row') == '3', 'with the loss changed to a win it is three in a row: ' + r.text()[:300]
    page.locator('.k-tab', has_text='Insights').click(); page.wait_for_timeout(250)
    r.check('ai matches chart 1', shot=True)
    seen = r.text()
    while page.get_by_role('button', name='Next chart').is_enabled():
        page.get_by_role('button', name='Next chart').click(); page.wait_for_timeout(200)
        r.check('ai matches next chart', shot=True)
        seen += r.text()
    assert 'Win rate against each side' in seen and '100%' in seen and 'Most goals in a match' in seen, 'the tables of rates and bests should be there: ' + seen[:600]
    assert 'Last played each side' in seen and 'today' in seen, 'the table of how long ago each side was last played should be there: ' + seen[:600]

    # 7d. Ask the AI to change a tool it built. It is asked in a few words, its questions come
    #     back changed, what was logged is kept, and the new question is asked from then on.
    page.locator('.k-tab', has_text='Overview').click(); page.wait_for_timeout(200)
    page.get_by_role('button', name='Change or remove').click(); page.wait_for_timeout(250)
    r.check('ai matches menu', shot=True)
    page.locator('.k-sheet .k-slab', has_text='Ask for a change').click(); page.wait_for_timeout(350)
    assert 'What you have logged is kept' in page.locator('.k-sheet').last.inner_text(), 'the box should say where the words go and that entries are kept'
    page.locator('.k-sheet input').last.fill('track where my ex is')
    page.locator('.k-sheet .k-slab.sz-lg').last.click(); page.wait_for_timeout(900)
    sheet = page.locator('.k-sheet').last.inner_text()
    assert 'This app cannot make that one' in sheet, 'a change that must be declined is declined: ' + sheet[:300]
    r.check('ai matches change declined', shot=True)
    page.get_by_role('button', name='OK').click(); page.wait_for_timeout(500)
    assert page.locator('.lg-list-row').count() == 3, 'after a declined change the tool is back, as it was: ' + r.text()[:200]
    page.get_by_role('button', name='Change or remove').click(); page.wait_for_timeout(250)
    page.locator('.k-sheet .k-slab', has_text='Ask for a change').click(); page.wait_for_timeout(350)
    page.locator('.k-sheet input').last.fill('also record assists')
    r.check('ai matches ask for a change', shot=True)
    page.locator('.k-sheet .k-slab.sz-lg').last.click(); page.wait_for_timeout(900)
    assert 'Added assists to each match' in r.text(), 'the first question should say what changed: ' + r.text()[:300]
    r.check('ai matches changed first question', shot=True)
    page.locator('.b-grid > button', has_text='Who I played').click()
    page.locator('.scr-foot .k-slab.sz-lg').click(); page.wait_for_timeout(450)
    page.locator('.b-grid > button', has_text='My win rate').first.click(); page.wait_for_timeout(600)
    r.check('ai matches changed review', shot=True)
    page.get_by_role('button', name='Save changes').click(); page.wait_for_timeout(600)
    t = r.text()
    assert 'Assists so far' in t and '100' in t, 'the changed tool shows the new number and still knows its three wins: ' + t[:300]
    page.locator('.k-tab', has_text='History').click(); page.wait_for_timeout(250)
    assert page.locator('.scr-body .r-row').count() == 3, 'the three matches should survive the change'
    page.locator('.k-tab', has_text='Overview').click(); page.wait_for_timeout(200)
    page.get_by_role('button', name='Log a match').click(); page.wait_for_timeout(250)
    page.locator('.k-sheet .lg-opt', has_text='Win').first.click(); page.wait_for_timeout(250)
    page.locator('.k-sheet .lg-opt', has_text='City').first.click(); page.wait_for_timeout(250)
    page.locator('.k-sheet .tr-quick .k-slab').nth(1).click(); page.wait_for_timeout(300)
    assert 'How many assists?' in page.locator('.k-sheet').last.inner_text(), 'after the change, logging should ask for assists'
    r.check('ai matches assists step', shot=True)
    page.locator('.k-sheet .tr-quick .k-slab').nth(2).click(); page.wait_for_timeout(500)
    assert tile(page, 'Assists so far').startswith('2'), 'two assists logged: ' + r.text()[:300]

    # 7e. An entry can be moved to the day it really happened.
    page.locator('.k-tab', has_text='History').click(); page.wait_for_timeout(250)
    page.locator('.scr-body .r-row').first.click(); page.wait_for_timeout(300)
    page.get_by_role('button', name='Change the day').click(); page.wait_for_timeout(250)
    r.check('ai matches when was it', shot=True)
    page.locator('.k-sheet .k-slab', has_text='Yesterday').click(); page.wait_for_timeout(400)
    assert 'Yesterday' in page.locator('.k-sheet .k-sheet-head').last.inner_text(), 'the entry should now say it was yesterday'
    page.get_by_role('button', name='Close').last.click(); page.wait_for_timeout(250)
    rows = page.locator('.scr-body .r-row')
    assert rows.count() == 4 and 'Yesterday' in rows.last.inner_text(), 'the match moved to yesterday should now be the oldest of four: ' + r.text()[:300]
    rows.last.click(); page.wait_for_timeout(300)
    page.get_by_role('button', name='Change the day').click(); page.wait_for_timeout(250)
    # A day picked in the date box moves nothing until "Move it" is tapped: a phone reports every
    # turn of the month wheel, and a computer every part of a typed date.
    page.locator('.k-sheet input[type=date]').fill('2026-01-05'); page.wait_for_timeout(400)
    assert 'When was it?' in page.locator('.k-sheet .k-sheet-head').last.inner_text() and 'Yesterday' in rows.last.inner_text(), 'picking a day should not move the entry by itself'
    r.check('ai matches a day picked', shot=True)
    page.locator('.k-sheet input[type=date]').fill('2031-01-05'); page.wait_for_timeout(300)
    assert 'has not come yet' in page.locator('.k-sheet').last.inner_text() and page.locator('.k-sheet .k-slab', has_text='Move it').count() == 0, 'a day that has not come yet cannot be picked'
    page.locator('.k-sheet input[type=date]').fill('2026-01-05'); page.wait_for_timeout(300)
    page.get_by_role('button', name='Move it to Mon 5 Jan').click(); page.wait_for_timeout(400)
    assert '5 Jan' in page.locator('.k-sheet .k-sheet-head').last.inner_text(), 'after "Move it" the entry should say its new day'
    page.get_by_role('button', name='Close').last.click(); page.wait_for_timeout(250)
    assert '5 Jan' in page.locator('.scr-body .r-row').last.inner_text(), 'a day picked from the calendar should stick: ' + r.text()[:300]
    page.locator('.k-tab', has_text='Overview').click(); page.wait_for_timeout(200)
    r.home()

    # 7g. Things with a day of their own: an exam list that counts down to the next one and runs
    #     soonest first. A day is one tap (today, tomorrow, in a week) or picked and then confirmed.
    r.build({**WISH('exam countdown'), 'else do you want to note': ['How ready I am'], 'see first': 'Days until the next one', **look, 'colour': 4}, 'ai exams')
    assert 'until the next exam' in r.text(), 'the exam list should lead with the days until the next one: ' + r.text()[:300]
    r.check('ai exams empty', shot=True)
    def exam(name, day, ready):
        page.get_by_role('button', name='Add an exam').click(); page.wait_for_timeout(250)
        page.get_by_role('button', name='Write a few words').click(); page.wait_for_timeout(250)
        page.locator('.k-sheet input').last.fill(name)
        page.locator('.k-sheet .k-slab.sz-lg').last.click(); page.wait_for_timeout(300)
        assert 'When is it?' in page.locator('.k-sheet').last.inner_text(), 'the second question should ask for the day'
        if day in ('Today', 'Tomorrow', 'In a week'): page.locator('.k-sheet .lg-opt', has_text=day).first.click()
        else:
            assert page.locator('.k-sheet .k-slab', has_text='Use ').count() == 0, 'no day picked yet, so nothing to use'
            r.check('ai exams day step', shot=True)
            page.locator('.k-sheet input[type=date]').fill(day); page.wait_for_timeout(300)
            r.check('ai exams day picked', shot=True)
            page.locator('.k-sheet .k-slab', has_text='Use ').click()
        page.wait_for_timeout(300)
        page.locator('.k-sheet .lg-opt', has_text=ready).first.click(); page.wait_for_timeout(500)
    far = (datetime.date.today() + datetime.timedelta(days=30)).isoformat()
    exam('French oral', 'In a week', 'Getting there')
    assert re.search(r'7\s+days\s+until the next exam', r.text()), 'an exam in a week is 7 days away: ' + r.text()[:300]
    exam('Maths paper 1', far, 'Not started')
    exam('Mock', 'Tomorrow', 'Ready')
    t = r.text()
    assert re.search(r'1\s+day\s+until the next exam', t), 'with a mock tomorrow it is 1 day: ' + t[:300]
    rows = page.locator('.lg-list-row').all_inner_texts()
    assert len(rows) == 3 and 'Mock' in rows[0] and 'tomorrow' in rows[0] and 'French' in rows[1] and 'in 7 days' in rows[1] and 'Maths' in rows[2] and 'in 30 days' in rows[2], f'the list should run soonest first, each line with how far off it is: {rows}'
    assert tile(page, 'Not started') == '1', 'one exam not started: ' + t[:300]
    r.check('ai exams three', shot=True)
    # Move the furthest exam to today: it goes to the top and the countdown reads 0.
    page.locator('.lg-list-row').nth(2).click(); page.wait_for_timeout(300)
    assert 'in 30 days' in page.locator('.k-sheet').last.inner_text(), 'the entry should say when the exam is: ' + page.locator('.k-sheet').last.inner_text()[:200]
    r.check('ai exams entry sheet', shot=True)
    page.locator('.k-sheet .lg-kv', has_text='When is it?').click(); page.wait_for_timeout(300)
    page.locator('.k-sheet .lg-opt', has_text='Today').first.click(); page.wait_for_timeout(450)
    page.get_by_role('button', name='Close').last.click(); page.wait_for_timeout(300)
    rows = page.locator('.lg-list-row').all_inner_texts()
    assert 'Maths' in rows[0] and 'today' in rows[0] and re.search(r'0\s+days\s+until the next exam', r.text()), f'an exam moved to today should lead the list, with 0 days to go: {rows} ' + r.text()[:200]
    page.locator('.k-tab', has_text='History').click(); page.wait_for_timeout(250)
    r.check('ai exams history', shot=True)
    page.locator('.k-tab', has_text='Overview').click(); page.wait_for_timeout(200)
    r.home()

    # 7c. A number that can go below zero, an exact time, one total divided by another, and an answer filled in later.
    r.build({**WISH('trading journal'), 'note for each trade': ['What I risked', 'How long I held it'], 'see first': 'Profit or loss so far', **look, 'colour': 3}, 'ai trades')
    r.check('ai trades empty', shot=True)
    page.get_by_role('button', name='Log a trade').click(); page.wait_for_timeout(250)
    add_own(page, 'Gold'); page.wait_for_timeout(250)
    r.check('ai trades profit or loss step', shot=True)
    assert page.locator('.k-sheet .lg-sign').count() == 1, 'a number that can go below zero needs its sign key'
    page.locator('.k-sheet .tr-quick .k-slab').nth(1).click(); page.wait_for_timeout(250)  # one tap: made £50
    keypad(page, '25'); page.get_by_role('button', name='Next', exact=True).click(); page.wait_for_timeout(250)
    r.check('ai trades exact time step', shot=True)
    keypad(page, '1230')
    assert '12:30' in page.locator('.k-sheet').inner_text(), 'typing 1230 should read 12:30'
    page.locator('.k-sheet .k-slab.sz-lg').last.click(); page.wait_for_timeout(500)
    page.get_by_role('button', name='Log a trade').click(); page.wait_for_timeout(250)
    page.locator('.k-sheet .lg-opt', has_text='Gold').first.click(); page.wait_for_timeout(250)
    page.locator('.k-sheet .lg-sign').click(); keypad(page, '20')  # a loss of £20, typed
    r.check('ai trades a loss typed', shot=True)
    page.get_by_role('button', name='Next', exact=True).click(); page.wait_for_timeout(250)
    page.get_by_role('button', name='Leave it blank', exact=True).click(); page.wait_for_timeout(250)
    page.get_by_role('button', name='Save without it').click(); page.wait_for_timeout(500)
    r.check('ai trades after two', shot=True)
    t = r.text().replace('\n', '')
    assert '30.00' in t and '1.20' in t and '12:30' in t and '−£20.00' in t, 'made £30 in all, £1.20 per £1 risked, held 12:30 on average, worst trade a loss of £20: ' + t[:400]
    page.get_by_role('button', name='Log a trade').click(); page.wait_for_timeout(250)
    add_own(page, 'Oil'); page.wait_for_timeout(250)
    page.locator('.k-sheet .tr-quick .k-slab').nth(3).click(); page.wait_for_timeout(250)  # one tap: lost £50
    page.get_by_role('button', name='Leave it blank', exact=True).click(); page.wait_for_timeout(250)
    page.get_by_role('button', name='Save without it').click(); page.wait_for_timeout(500)
    r.check('ai trades in the red', shot=True)
    t = r.text().replace('\n', '')
    assert '−£20.00' in t and '−£50.00' in t, 'the total is now a loss of £20 and the worst trade a loss of £50: ' + t[:400]
    # An answer skipped at the time can be filled in later.
    page.locator('.k-tab', has_text='History').click(); page.wait_for_timeout(250)
    page.locator('.scr-body .r-row').first.click(); page.wait_for_timeout(300)
    page.locator('.k-sheet .lg-kv', has_text='How long did you hold it').click(); page.wait_for_timeout(300)
    keypad(page, '45')
    page.locator('.k-sheet .k-slab.sz-lg').last.click(); page.wait_for_timeout(450)
    assert '0:45' in page.locator('.k-sheet').inner_text(), 'the time left out when logging should now read 0:45'
    r.check('ai trades filled in later', shot=True)
    page.get_by_role('button', name='Close').click(); page.wait_for_timeout(250)
    page.locator('.k-tab', has_text='Insights').click(); page.wait_for_timeout(250)
    r.check('ai trades chart 1', shot=True)
    while page.get_by_role('button', name='Next chart').is_enabled():
        page.get_by_role('button', name='Next chart').click(); page.wait_for_timeout(200)
        r.check('ai trades next chart', shot=True)
    r.home()

    # 8. All of it is still there after a reload, and still changeable.
    page.reload(); page.wait_for_selector('#app .scr'); page.wait_for_timeout(500)
    page.locator('.h-item', has_text='Disrespect').first.click(); page.wait_for_timeout(400)
    assert 'Mr Smith' in r.text(), 'the AI tool lost its entries on reload'
    page.get_by_role('button', name='Change or remove').click(); page.wait_for_timeout(250)
    page.locator('.k-sheet .k-slab', has_text='Change how it works').click(); page.wait_for_timeout(450)
    assert 'Each time has' in r.text(), 'the AI tool lost its questions on reload'
    r.check('ai edit after reload')

    # 9. Describe any app. The person types one line, then builds it by tapping: four looks, then questions written
    #    for that app. The look is drawn and the app written while they answer; the last answers are its settings.
    page.evaluate("location.hash = ''"); page.wait_for_selector('.h-item')
    made = lambda kind: [m for m in made_seen if m.get('kind') == kind]

    def rush(wish_text):
        """Describe an app and leave every choice to the AI, as fast as the buttons allow."""
        to_describe(page)
        page.locator('.mk-text').fill(wish_text)
        page.get_by_role('button', name='Start building').click()
        for _ in range(12):
            page.wait_for_timeout(350)
            if page.locator('.ap-frame').count() or page.get_by_role('button', name='Try again').count() or not page.locator('.jn').count(): break
            if page.locator('.q-look[aria-pressed=true]').count(): continue  # picked, and seen in the app for a moment
            if page.locator('.q-look:not(.jn-ghost)').count():
                page.locator('.q-look:not(.jn-ghost)').first.click(); continue
            if page.locator('.q-none').count():
                page.locator('.q-none').first.click(); continue
            for name in ('Not now', 'Add later', 'Done', 'Keep its own', 'Keep it'):
                b = page.get_by_role('button', name=name, exact=True)
                if b.count() and b.first.is_enabled():
                    b.first.click(); break

    to_describe(page)
    r.check('describe your app', shot=True)
    assert 'our AI' in r.text() and page.get_by_role('button', name='Start building').is_disabled(), 'the describe screen must say where the words go, and wait for some words'
    page.locator('.mk-idea').first.click(); page.wait_for_timeout(150)
    assert len(page.locator('.mk-text').input_value()) > 10, 'tapping an idea should put its words in the box'
    # Speaking instead of typing: what is heard goes after what is in the box, and the screen says where speech goes.
    page.locator('.mk-text').fill('')
    page.get_by_role('button', name='Dictate').click(); page.wait_for_timeout(500)
    r.check('describe, dictating', shot=True)
    assert page.locator('.mk-text').input_value() == 'A revision app for my Spanish', 'what was said should land in the box: ' + page.locator('.mk-text').input_value()
    assert 'Apple or Google' in r.text(), 'while listening, the screen must say the sound may go to Apple or Google'
    page.get_by_role('button', name='Stop dictating').click(); page.wait_for_timeout(200)
    assert 'Listening' not in r.text() and page.get_by_role('button', name='Dictate').count() == 1, 'stopping should end listening'
    page.locator('.mk-text').fill('a tally counter for my press-ups, slow please')
    page.get_by_role('button', name='Start building').click(); page.wait_for_timeout(900)
    r.check('journey, reading the wish', shot=True)
    assert 'Reading what you asked for' in r.text(), 'while the wish is read the screen should say so'
    for route in made_held: route.fulfill(status=200, content_type='text/plain; charset=utf-8', headers={'access-control-allow-origin': '*'}, body=ASK_LINES)
    made_held.clear(); page.wait_for_timeout(900)
    r.check('journey looks', shot=True)
    assert page.locator('.q-look:not(.jn-ghost)').count() == 4 and 'Pick its look' in r.text(), 'four looks should be offered, drawn in their own colours'
    row = page.locator('.is-row').count() > 0  # the questions with a row of pictures of their app (?qs=3), or plain lists
    assert row or page.locator('.jn-mock').first.evaluate("e => getComputedStyle(e).backgroundColor") == 'rgb(17, 0, 51)', 'a look should be drawn in its own colours'
    assert not made('design'), 'nothing should be designed before a look is picked'

    # A look is picked: the design starts at once, and the first question about what it does comes straight after.
    page.locator('.q-look').nth(1).click(); page.wait_for_timeout(1500)  # timing: an answer is seen in the app for 700 ms, then the next question comes
    assert 'Pick its font' not in r.text(), 'the questions that shape the app come first, so it can start being written sooner'
    assert len(made('design')) == 1 and 'Chalk board' in made('design')[0]['look'] and '#143326' in made('design')[0]['look'], 'picking a look should start the design with that look: ' + str(made('design'))[:200]
    r.check('journey question, pick one', shot=True)
    assert 'What are you counting' in r.text() and page.locator('.q-opt').count() == 3, 'the first question should be the AI\'s own, with its options'
    assert page.locator('.q-opt svg').count() >= 3 and page.locator('.q-opt').first.inner_text().find('💪') < 0, 'options should carry line icons, not emoji'
    # 16 December: never "Skip" (it felt like missing out); a real choice in words that fit the question.
    assert page.get_by_role('button', name='Skip', exact=True).count() == 0 and page.locator('.q-none').inner_text().strip() == 'You choose', 'a question with no words of its own for it should offer You choose (never Not sure yet or Skip): ' + page.locator('.q-none').inner_text()
    # Everything's own screens stay black and white whatever look is picked: the look shows only in previews of their app (0.19).
    paper = ('#000', '#000000') if dark else ('#fff', '#ffffff')  # the built style sheet may shorten a colour
    assert page.evaluate("getComputedStyle(document.querySelector('.app')).getPropertyValue('--paper').trim()").lower() in paper and not page.evaluate("document.querySelector('.app').style.getPropertyValue('--paper')"), 'the builder should keep Everything\'s own look after a look is picked'
    assert page.locator('.jn-thumb iframe, .sr-pic iframe').count() >= 1, 'the corner should show the designed screen once there is one'
    page.locator('.q-opt').nth(1).click(); page.wait_for_timeout(700)  # timing: they slide in
    r.check('journey narrower choices', shot=True)
    assert page.locator('.q-chip').count() == 3 and 'Laps' in page.locator('.q-ask').inner_text(), 'a broad option should open its narrower choices'
    page.get_by_role('button', name='Back', exact=True).click(); page.wait_for_timeout(700)  # timing: they slide in
    assert 'What are you counting' in r.text() and page.locator('.q-opt').count() == 3, 'Back should close the narrower choices, not leave the question'
    page.locator('.q-opt').nth(0).click(); page.wait_for_timeout(1300)  # timing: as above
    r.check('journey question, pick several', shot=True)
    # Four at most, each a picture and a name, nothing drawn under it (Julian, 23 December; for the AI's own questions since 0.91.0): the test's server sends six.
    assert page.locator('.q-opt').count() == 4 and 'Tap every one' in r.text(), 'a pick-several question should show four options'
    assert not page.evaluate("[...document.querySelectorAll('.q-opt .jn-eg')].some((e) => e.getBoundingClientRect().width > 2)"), 'a line is drawn under a choice'
    assert page.locator('.q-none').inner_text().strip() == 'Keep it as it is', 'the AI\'s own words for having no answer should be shown: ' + page.locator('.q-none').inner_text()
    assert page.get_by_role('button', name='Next', exact=True).count() == 0, 'Next should wait until something is picked'
    page.locator('.q-opt').nth(0).click(); page.locator('.q-opt').nth(2).click(); page.wait_for_timeout(150)
    r.check('journey question, two picked', shot=True)
    # Their own words on any question, as well as or instead of the options.
    page.get_by_role('button', name='Type your own').click(); page.wait_for_timeout(300)
    assert 'our AI' in page.locator('.k-sheet').inner_text(), 'the own-words box must say where the words go'
    assert page.locator('.k-sheet').get_by_role('button', name='Dictate').count() == 1, 'the own-words box should have a microphone'
    page.locator('.k-sheet textarea').fill('and a loud cheer at every hundred')
    r.check('journey own words', shot=True)
    page.get_by_role('button', name='Use this').click(); page.wait_for_timeout(300)
    r.check('journey question, with own words', shot=True)
    assert not made('code'), 'the app should not be written until the questions that shape it are answered'
    # Back, and forward again: an earlier answer can be changed until the code is being written.
    page.get_by_role('button', name='Back', exact=True).click(); page.wait_for_function("() => document.querySelectorAll('.q-opts').length === 1")  # the one before has slid away
    page.wait_for_timeout(300)
    assert 'What are you counting' in r.text() and page.locator('.q-opt[aria-pressed=true]').count() == 1, 'going back should show the earlier question with its answer: ' + str(page.locator('.q-opt').evaluate_all('l => l.map((e) => e.textContent.slice(0, 24) + e.getAttribute("aria-pressed"))'))
    page.get_by_role('button', name='Next').click(); page.wait_for_timeout(250)
    page.get_by_role('button', name='Next').click(); page.wait_for_timeout(700)

    # The questions that shape it are answered: the app is being written, with everything they said.
    assert len(made('code')) == 1, 'answering the last question about what it does should start the writing'
    assert made('retried') and made('retried')[0]['url'] != made('code')[0]['url'], 'a server copy with too little time left should be passed over for the next one'
    sent = made('code')[0]
    assert 'Press-ups (Sets through the day' in sent['answers'] and 'A streak' in sent['answers'] and 'A weekly chart' in sent['answers'] and 'In their own words: and a loud cheer at every hundred' in sent['answers'], 'the writing must be sent every answer: ' + sent['answers'][:300]
    assert 'Personal bests' not in sent['answers'], 'an option that was not picked must not be sent as an answer'
    assert 's1: What should it call you?' in sent['setup'] and 's2: How hard should it push? [one of: Gently' in sent['setup'], 'the writing must be told the set-up questions: ' + sent['setup'][:200]
    assert '- A big button to count one' in sent['must'] and '<style>' in sent['html'] and 'Chalk board' in sent['look'], 'the writing must be sent the checklist, the designed page and the look'
    assert 'term (Term, text, always there)' in sent.get('imp', ''), 'the writing must be told what may be brought in, with its field ids: ' + str(sent.get('imp'))[:200]
    # Meanwhile: the set-up questions, whose answers the finished app is handed.
    r.check('journey set-up, a name', shot=True)
    assert 'What should it call you?' in r.text(), 'the set-up questions come while the app is written'
    assert not page.get_by_role('button', name='Back', exact=True).count() or not page.get_by_role('button', name='Back', exact=True).is_enabled(), 'once the app is being written, the answers that shaped it can no longer be changed'
    page.locator('.q-type').click(); page.wait_for_timeout(300)
    assert 'stays on this phone' in page.locator('.k-sheet').inner_text(), 'a set-up answer is not sent anywhere, and the sheet must say so: ' + page.locator('.k-sheet').inner_text()
    page.locator('.k-sheet input').fill('Sam'); page.get_by_role('button', name='Use this').click(); page.wait_for_timeout(1300)  # timing: as above
    r.check('journey set-up, pick one', shot=True)
    page.locator('.q-opt').nth(1).click(); page.wait_for_timeout(1300)  # timing: as above
    # While it is written, and with no AI: its font and its name, each seen at once.
    r.check('journey font', shot=True)
    assert 'Pick its font' in r.text() and page.locator('.q-font').count() == 6 and 'Tally' in page.locator('.q-font').first.inner_text(), 'the font step should show the app name in six fonts'
    page.locator('.q-font').first.click(); page.wait_for_timeout(1300)
    assert 'Name it' in r.text() and 'colour' not in page.locator('.q-ask').inner_text(), 'after its font comes its name: nobody is asked for a colour (Julian, 24 December 2026)'
    assert page.evaluate("getComputedStyle(document.querySelector('.app')).getPropertyValue('--acc').trim()").lower() in (('#fff', '#ffffff') if dark else ('#000', '#000000')), 'Everything should stay black and white round a coloured app'
    assert row or page.locator('.q-name').first.evaluate("e => getComputedStyle(e).backgroundColor") == 'rgb(20, 51, 38)', 'the names should be shown on their app\'s own colours'
    r.check('journey name', shot=True)
    assert 'Name it' in r.text() and [x.strip() for x in page.locator('.q-name').all_inner_texts()] == ['Tally', 'Clicker', 'Rep Jar', 'Hundred'], 'the name step should offer the AI\'s name and its three others: ' + str(page.locator('.q-name').all_inner_texts())
    page.get_by_role('button', name='Back', exact=True).click(); page.wait_for_timeout(250)
    assert 'Pick its font' in r.text(), 'Back on the name should go to the step before it, its font'
    page.locator('.q-font').first.click(); page.wait_for_timeout(1300)
    page.locator('.q-name').nth(2).click(); page.wait_for_timeout(1300)
    r.check('journey, bring things in', shot=True)
    assert 'Bring in your Quizlet sets' in r.text() and not page.locator('.ap-frame').count(), 'while it is written, it should offer to bring their things in, and not open under their thumb'
    page.get_by_role('button', name='Bring them in').click(); page.wait_for_timeout(350)
    page.locator('.im-paste').fill('la maison\tthe house\nle chien\tthe dog'); page.wait_for_timeout(1300)
    # The journey redraws every second while the app is written: what was pasted must still be there to use.
    assert page.locator('.im-paste').input_value() == 'la maison\tthe house\nle chien\tthe dog', 'a paste must survive the journey redrawing the screen'
    page.get_by_role('button', name='Use this').click(); page.wait_for_timeout(400)
    r.check('journey, brought in', shot=True)
    assert 'Set 1' in r.text() and 'Ready' in r.text(), 'what was pasted should be listed as ready: ' + r.text()[:300]
    page.get_by_role('button', name='Done', exact=True).click()
    looks.opened(page)
    r.check('written app open', shot=True)
    seen_ev = page.evaluate('window.__tracked || []')
    assert 'builder_start' in seen_ev and 'builder_done' in seen_ev, 'a finished build should send builder_start and builder_done (the share who finish building): ' + str(seen_ev[-12:])
    assert 'Rep Jar' in page.locator('.ap-hb').inner_text(), 'the app should take the name that was picked: ' + page.locator('.ap-hb').inner_text()
    assert page.locator('.ap-hb .hb-cap').evaluate("e => getComputedStyle(e).backdropFilter.indexOf('blur') >= 0"), 'the home bar should be glass floating over the app (0.43)'
    assert page.locator('.hb-home svg circle').count() == 1, 'home should be Everything\'s mark, the E and its coral dot (0.43)'
    assert page.evaluate("getComputedStyle(document.querySelector('.app')).getPropertyValue('--paper').trim()").lower() in paper, 'the frame around a written app should be Everything\'s own, not the look picked while building'
    inner = page.frame_locator('.ap-frame')
    assert inner.locator('#v').inner_text() == 'v1' and inner.locator('#n').inner_text() == '0', 'the written app should run inside its frame'
    assert inner.locator('#hi').inner_text() == 'Hello Sam, Hard', 'the app should be handed the set-up answers: ' + inner.locator('#hi').inner_text()
    assert 'ea-plexmono' in inner.locator('body').evaluate("() => getComputedStyle(document.documentElement).getPropertyValue('--font')"), 'the font they picked should be laid over the app'
    # Nobody is asked for a colour since 24 December 2026: nothing is laid over the app's own.
    assert not inner.locator('body').evaluate("() => [...document.querySelectorAll('style')].some((x) => /--accent:[^;}]*!important/.test(x.textContent))"), 'the app keeps the colour of its look, and none is laid over it'
    assert inner.locator('body').evaluate("() => document.title") == 'Rep Jar', 'the app itself should carry the name that was picked'
    assert inner.locator('#got').inner_text() == 'Set 1:2:la maison', 'the app should open with what was brought in while it was written: ' + inner.locator('#got').inner_text()
    assert inner.locator('body').evaluate("e => getComputedStyle(e).backgroundColor") == 'rgb(17, 0, 51)', 'the written half must be joined to the designed style'
    inner.locator('#add').click(); inner.locator('#add').click(); page.wait_for_timeout(700)
    assert inner.locator('#n').inner_text() == '2', 'taps inside the written app should work'
    # Sealed: no reaching the page around it, no network, no storage of its own.
    assert inner.locator('#sealed').inner_text() == 'sealed', 'a written app must not be able to reach the app around it or the network: ' + inner.locator('#sealed').inner_text()
    # The internet and the AI, through the phone (0.14.0): lookups and AI answers go through our server, scores come
    # straight to the phone, and a photo exists only after the person takes or chooses one in the phone's own sheet.
    inner.locator('#net-wx').click(); page.wait_for_timeout(500)
    assert inner.locator('#net').inner_text() == 'wx Leeds 3.5', 'an app should get the weather through the phone: ' + inner.locator('#net').inner_text()
    assert net_seen and net_seen[-1].get('kind') == 'web' and net_seen[-1].get('src') == 'weather' and net_seen[-1].get('q') == {'place': 'Leeds'} and net_seen[-1].get('code') == 'test5' and net_seen[-1].get('device'), 'a lookup should send only what it needs, with the link code and the phone\'s random name: ' + str(net_seen[-1:])
    inner.locator('#net-score').click(); page.wait_for_timeout(500)
    assert inner.locator('#net').inner_text() == 'score Arsenal 2', 'an app should get scores, read on the phone: ' + inner.locator('#net').inner_text()
    inner.locator('#net-food').click(); page.wait_for_timeout(500)
    assert inner.locator('#net').inner_text() == 'food 196' and net_seen[-1].get('kind') == 'food' and net_seen[-1].get('text') == 'two eggs on toast' and not net_seen[-1].get('image'), 'an app should be able to read a meal from words: ' + inner.locator('#net').inner_text()
    inner.locator('#net-ai').click(); page.wait_for_timeout(500)
    assert inner.locator('#net').inner_text() == 'ai hello' and net_seen[-1].get('kind') == 'ai' and net_seen[-1].get('json') is True, 'an app should be able to ask the AI for JSON: ' + inner.locator('#net').inner_text()
    assert net_seen[-1].get('adult') is not True, 'before anyone has said they are 18 or over, the AI must not be told they are'
    inner.locator('#net-photo').click(); page.wait_for_timeout(400)
    assert page.locator('.k-sheet', has_text='Add a photo').count() == 1, 'a photo should be asked for in the phone\'s own sheet, outside the app'
    r.check('photo sheet', shot=True)
    tiny = make_png(os.path.join(tempfile.gettempdir(), 'meal.png'))
    page.locator('input[aria-label="Choose a photo"]').set_input_files(tiny); page.wait_for_timeout(1200)
    got = inner.locator('#net').inner_text()
    assert got.startswith('photo data:image/jpeg') and got.endswith('Fried egg'), 'the app should get a small copy of the photo, and its reading: ' + got
    assert net_seen[-1].get('kind') == 'food' and str(net_seen[-1].get('image', '')).startswith('data:image/jpeg;base64,'), 'the photo itself should go to the server only to be read'
    inner.locator('#net-photo').click(); page.wait_for_timeout(400)
    page.locator('.k-sheet', has_text='Add a photo').get_by_role('button', name='Close').click(); page.wait_for_timeout(300)
    assert inner.locator('#net').inner_text() == 'photo cancelled', 'closing the photo sheet should tell the app there is no photo'
    # 18 or over (13 December): a looks score is for adults only. The phone asks once, in its own sheet, with two answers
    # that look the same; after a yes the app is told at once, and the AI is told too (set by the phone, never by the app).
    inner.locator('#net-adult').click(); page.wait_for_timeout(400)
    assert page.locator('.k-sheet', has_text='Are you 18 or over?').count() == 1, 'whether they are 18 or over should be asked in the phone\'s own sheet'
    r.check('18 or over', shot=True)
    yes = page.locator('.k-sheet .k-slab', has_text='Yes, 18 or over'); no = page.locator('.k-sheet .k-slab', has_text='No, under 18')
    assert yes.evaluate("e => getComputedStyle(e).backgroundColor") == no.evaluate("e => getComputedStyle(e).backgroundColor"), 'the two answers must look the same: no nudge'
    yes.click(); page.wait_for_timeout(400)
    assert inner.locator('#net').inner_text() == 'adult true', 'the app should be told they said yes: ' + inner.locator('#net').inner_text()
    inner.locator('#net-adult').click(); page.wait_for_timeout(400)
    assert inner.locator('#net').inner_text() == 'adult true' and not page.locator('.k-sheet', has_text='Are you 18 or over?').count(), 'once answered, it should never be asked again'
    inner.locator('#net-ai').click(); page.wait_for_timeout(500)
    assert net_seen[-1].get('kind') == 'ai' and net_seen[-1].get('adult') is True, 'after a yes, the AI should be told they are 18 or over'
    page.reload(); page.wait_for_selector('.ap-frame'); page.wait_for_timeout(700)
    inner = page.frame_locator('.ap-frame')
    assert inner.locator('#n').inner_text() == '2' and inner.locator('#hi').inner_text() == 'Hello Sam, Hard', 'what is saved inside a written app, and its set-up, should still be there after a reload'

    # Change it, in the person's own words: the whole app is rewritten, what was saved is kept, and it can be undone.
    # The strip shows the app's name on the left and Customise, settings and home on the right (0.45).
    assert page.locator('.ap-hb .hb-name').inner_text().strip() and page.locator('.hb-change').inner_text().strip() == 'Customise' and page.locator('.hb-gear').get_attribute('aria-label') == 'Settings', 'the strip should show the name, Customise and settings'
    # Customise has the app above it (23 December 2026): the change is made on the same screen, the app stays in view, a line crosses it,
    # and the sheet stays until it is closed. The writing screen is not shown any more.
    looks.customise(page)
    r.check('change a written app', shot=True)
    assert looks.heading(page) == 'Customise' and page.locator('.cu-go').get_attribute('aria-label') in ('Make this change', 'Dictate') and page.locator('.k-sheet').count() == 0, 'Customise should be one sheet, with a box to say a change in'
    page.locator('.cu-box textarea').focus(); page.wait_for_selector('.cu-note')
    assert 'our AI' in page.locator('.cu-note').inner_text() and 'What you saved in it does not' in page.locator('.cu-note').inner_text(), 'the change box must say where the words go, and that what is saved does not: ' + page.locator('.cu-note').inner_text()
    # What is seen while a change is made, at every frame: the app or its picture, the heading, and never the writing screen.
    watch = lambda: page.evaluate("""() => { const w = window.__cu = { heads: [], line: false, stage: 0, gone: 0, on: true };
      const see = () => { if (!w.on) return; const h = document.querySelector('.cu-head h2'), f = document.querySelector('.ap-frame'), c = document.querySelector('.cu-cover'), m = document.querySelector('.cu-make'), t = h ? h.textContent : '';
        if (t !== w.heads[w.heads.length - 1]) w.heads.push(t);
        if (document.querySelector('.cu-line')) w.line = true;
        if ([...document.querySelectorAll('.mk-stage')].some((e) => getComputedStyle(e).visibility !== 'hidden' && e.getClientRects().length)) w.stage++;
        if (!(f && f.classList.contains('is-loaded')) && !(c && +getComputedStyle(c).opacity > .3)) w.gone++;
        requestAnimationFrame(see); }; see(); }""")
    def changed(words, sent=False, line=True):
        """A change they say, from Customise to Customise; then what was seen on the way, and Close."""
        if not sent:
            if not page.locator('.cu').count(): looks.customise(page)
            watch(); looks.say(page, words)
        page.wait_for_selector('.cu.is-making', timeout=5000); looks.made(page)
        w = page.evaluate('() => (window.__cu.on = false, window.__cu)')
        assert w['heads'] == ['Customise', 'Making the change', 'Customise'] and w['line'] == line, f'"{words}": the heading should say it is being made, and a line should cross the app when it is: {w}'
        assert not w['stage'] and w['gone'] <= 2, f'"{words}": the app stays in view and the writing screen is not shown: {w}'
        assert page.locator('.cu-box textarea').input_value() == ('' if line else words) and page.locator('.cu').count() == 1, 'the sheet stays open after a change, with an empty box; when nothing came of it their words are still there'
        looks.close(page)
    changed('make it version two')
    inner = page.frame_locator('.ap-frame')
    assert inner.locator('#v').inner_text() == 'v2' and inner.locator('#n').inner_text() == '2' and 'Sam' in inner.locator('#hi').inner_text(), 'a change should rewrite the app and keep what was saved and set up'
    assert made('change')[-1]['wish'].startswith('a tally counter') and 'v1' in made('change')[-1]['html'], 'a change must send the app as it is and what was first asked for'
    looks.menu(page)
    r.check('written app menu', shot=True)
    looks.row(page, 'Undo the last change').click()
    inner.locator('#v', has_text='v1').wait_for(timeout=8000)
    page.wait_for_selector('.k-sheet', state='detached')
    # A small change is made as edits: only the edits come back, nothing is rewritten, and what was saved is kept.
    changed('a quick change to the title')
    assert inner.locator('#v').inner_text() == 'quick' and inner.locator('#n').inner_text() == '2', 'a small change should be made as edits and keep what was saved'
    assert made('edit')[-1]['ask'] == 'a quick change to the title' and not any(m.get('ask') == 'a quick change to the title' for m in made('change')), 'a change made as edits must not also be written as a whole page'
    # Edits that do not fit the page are never half applied: the whole page is written instead.
    changed('a misfit change')
    assert page.frame_locator('.ap-frame').locator('#v').inner_text() == 'v2' and made('change')[-1]['ask'] == 'a misfit change', 'edits that do not fit should fall back to writing the whole page'
    # Edits that fit but break the app's code are never kept either (0.17.3): the whole page is written instead.
    changed('a change that breaks it', line=False)  # the page written here is letter for letter the one they have, so there is nothing for the line to show
    assert page.frame_locator('.ap-frame').locator('#v').inner_text() == 'v2' and made('edit')[-1]['ask'] == 'a change that breaks it' and made('change')[-1]['ask'] == 'a change that breaks it', 'edits that break the code should fall back to writing the whole page'
    # While a page is written again, slowly, a piece at a time, the app they have stays where it is: nothing of the new one is shown until it
    # is whole, and what is drawn meanwhile passes the laws the rest of the walk is held to. No phone is drawn (it was one until 23 December).
    page.evaluate("""(doc) => { const real = window.fetch;
      window.fetch = async (u, o) => { let b = {}; try { b = JSON.parse((o && o.body) || '{}'); } catch (e) {}
        if (String(u).includes('/functions/v1/make') && b.kind === 'change' && /slow change/.test(b.ask || '')) {
          const parts = doc.match(/[\\s\\S]{1,600}/g); let i = 0;
          const stream = new ReadableStream({ pull(c) { return new Promise((res) => setTimeout(() => { if (i < parts.length) c.enqueue(new TextEncoder().encode(parts[i++])); else c.close(); res(); }, 300)); } });
          return new Response(stream, { status: 200, headers: { 'content-type': 'text/plain; charset=utf-8' } }); }
        return real(u, o); }; }""", app_doc('Tally', 'v3'))
    looks.customise(page); watch(); looks.say(page, 'a slow change, please')
    page.wait_for_selector('.cu.is-making .cu-cover .aq-page.is-up', timeout=5000)
    r.check('a change being made', shot=True)
    assert page.locator('.cu-box textarea').input_value() == 'a slow change, please' and page.locator('.cu-head [aria-label="Stop"]').is_visible() and page.locator('.cu-say').evaluate('(e) => e.inert'), 'while it is made their words stay in the box, which is shut, and there is a way to stop it'
    assert page.frame_locator('.cu-cover .aq-page.is-up').locator('#v').inner_text() == 'v2', 'the app as it was should be what is in view while the change is made'
    phones_true(page, 'a change being made')
    changed('a slow change, please', sent=True)
    assert page.frame_locator('.ap-frame').locator('#v').inner_text() == 'v3', 'the slowly written page should open when it is done'
    # Ideas the AI had while writing it: three pictures with a name in Customise, and nothing nags on the bar (0.44). Since 23 December a tap
    # puts the whole sentence in the box and sends nothing: a change takes a minute or two, so nobody starts one from three words.
    assert page.locator('.hb-more.has-ideas').count() == 0, 'no dot on the menu for ideas'
    looks.customise(page)
    ideas = page.locator('.cu .aq-tile'); idea = lambda words: page.locator('.cu').get_by_role('button', name=words, exact=True)
    assert idea('Add a weekly chart').count() == 1 and ideas.count() == 3 and page.locator('.cu-head [aria-label="Undo the last change"]').count() == 1, 'Customise should offer the three ideas, beside the way back to the app before: ' + str(ideas.all_inner_texts())
    r.check('ideas for a written app', shot=True)
    n = len(made('edit')); idea('Count by hand too').click()
    assert page.locator('.cu-box textarea').input_value() == 'Count by hand too' and looks.heading(page) == 'Customise' and len(made('edit')) == n, 'tapping an idea should put its whole sentence in the box, and send nothing'
    watch(); page.locator('.cu-go.is-on').click()
    changed('Count by hand too', sent=True)
    assert made('edit')[-1]['ask'] == 'Count by hand too', 'an idea should be sent as the change, in its own words'
    looks.customise(page)
    assert ideas.count() == 2 and idea('Count by hand too').count() == 0, 'an idea once added should not be offered again'
    looks.close(page)
    # Report it (Apple 1.2): the reason picked and the app itself go to the report function, never what was saved in it.
    looks.menu(page); looks.row(page, 'Report this app').click()
    page.locator('.k-sheet', has_text='reads every report').wait_for()
    r.check('report a written app', shot=True)
    assert 'reads every report' in page.locator('.k-sheet').inner_text(), 'the report sheet should say who reads it'
    page.locator('.k-sheet .k-slab', has_text='It does not work properly').click(); page.wait_for_timeout(600)
    assert reports and reports[-1].get('what') == 'app' and reports[-1].get('reason') == 'broken' and '<html' in reports[-1].get('body', '').lower() and reports[-1].get('device'), 'a report should send the app, the reason and the phone\'s random name: ' + str(reports[-1:])[:200]
    assert 'Sent' in page.locator('.k-toast').inner_text(), 'sending a report should say it was sent'

    # Bringing rows in. The app asks; the phone shows its own sheet outside the sealed app; the person pastes or picks
    # a file and checks which column goes where; the app gets clean rows. Nothing typed again.
    inner = page.frame_locator('.ap-frame')
    inner.locator('#imp-cards').click(); page.wait_for_timeout(450)
    r.check('import, paste or pick', shot=True)
    assert 'Bring in your Quizlet sets' in page.locator('.k-sheet').inner_text() and 'not sent anywhere' in page.locator('.k-sheet').inner_text(), 'the import sheet should say what it brings in and that nothing leaves the phone'
    page.locator('.im-paste').fill('la casa\tthe house\nel perro\tthe dog\nel gato\tthe cat')
    page.get_by_role('button', name='Use this').click(); page.wait_for_timeout(450)
    # Two plain columns for two fields (what Quizlet's Export copies) need no checking: they go straight in.
    assert not page.locator('.k-sheet').count() or not page.locator('.k-sheet').is_visible(), 'an obvious paste should not stop at the matching step'
    assert inner.locator('#imp').inner_text() == '3: la casa = the house from Pasted', 'pasted rows should reach the app: ' + inner.locator('#imp').inner_text()
    work = pathlib.Path('/tmp/ea-import'); work.mkdir(exist_ok=True)
    (work / 'trades.csv').write_text('Id,Close time,Symbol,Profit (£),Fees\n1,12/03/2024 14:05,AAPL,"1,234.50",1.00\n2,13/03/2024 09:30,TSLA,(12.30),1.00\n', encoding='utf-8')
    want = [{'date': '2024-03-12T14:05', 'symbol': 'AAPL', 'pnl': 1234.5}, {'date': '2024-03-13T09:30', 'symbol': 'TSLA', 'pnl': -12.3}]
    inner.locator('#imp-trades').click(); page.wait_for_timeout(400)
    page.locator('.k-sheet input[type=file]').set_input_files(str(work / 'trades.csv')); page.wait_for_timeout(600)
    r.check('import, a CSV matched', shot=True)
    assert page.locator('.im-row select').evaluate_all("s => s.map(x => x.options[x.selectedIndex].text)") == ['Close time', 'Symbol', 'Profit (£)'], 'columns should be matched by name: ' + str(page.locator('.im-row select').evaluate_all("s => s.map(x => x.options[x.selectedIndex].text)"))
    page.get_by_role('button', name='Bring in 2').click(); page.wait_for_timeout(450)
    assert json.loads(inner.locator('#imp').inner_text()) == want, 'a CSV should come in with dates and money cleaned: ' + inner.locator('#imp').inner_text()
    inner.locator('#imp-trades').click(); page.wait_for_timeout(400)
    page.locator('.k-sheet input[type=file]').set_input_files(str(make_xlsx(work / 'trades.xlsx'))); page.wait_for_timeout(1200)
    page.get_by_role('button', name='Bring in 2').click(); page.wait_for_timeout(450)
    assert json.loads(inner.locator('#imp').inner_text()) == want, 'an Excel file should come in the same: ' + inner.locator('#imp').inner_text()
    # Changing a column by hand, and a needed field left without one.
    inner.locator('#imp-trades').click(); page.wait_for_timeout(400)
    page.locator('.k-sheet input[type=file]').set_input_files(str(work / 'trades.csv')); page.wait_for_timeout(600)
    page.locator('.im-row select').nth(2).select_option('-1'); page.wait_for_timeout(200)
    assert 'Choose a column for Profit or loss' in page.locator('.k-sheet').inner_text() and page.get_by_role('button', name='Bring in 0').is_disabled(), 'a needed field without a column should stop the import and say which'
    page.get_by_role('button', name='Back', exact=True).click(); page.wait_for_timeout(250)
    (work / 'old.xls').write_bytes(b'\xd0\xcf\x11\xe0old')
    page.locator('.k-sheet input[type=file]').set_input_files(str(work / 'old.xls')); page.wait_for_timeout(400)
    assert 'old Excel file' in page.locator('.k-sheet').inner_text(), 'an old .xls should be explained, not read as rubbish'
    page.locator('.k-sheet').get_by_role('button', name='Close').click(); page.wait_for_timeout(400)
    assert inner.locator('#imp').inner_text() == 'cancelled', 'closing the import should tell the app nothing came in'

    # Every choice left to the AI: it still builds, and a build that comes out broken is sent back once, by itself.
    r.home()
    assert page.evaluate("document.querySelector('.app').hasAttribute('data-jn') && !document.querySelector('.app').style.getPropertyValue('--paper')"), 'home should be in Everything\'s own look, with nothing left over from a written app'
    assert page.locator('.h-ban .h-mk').count() >= 1 and page.locator('.h-ban .h-mk').first.evaluate("e => e.classList.contains('h-mk') && /^#[0-9a-f]{6}$/i.test(e.style.getPropertyValue('--acc'))"), 'a written app should sit on the home screen as an icon in its own colour (0.42: a glossy tile of its accent)'
    rush('a broken one, to be mended')
    page.wait_for_selector('.ap-frame', timeout=20000); page.wait_for_timeout(2500)
    # 16 December: a question is never skipped any more; its own way of saying no answer ("Not sure yet") is sent as that.
    assert ('no answer to this one' in made('code')[-1]['answers'] or 'left to you' in made('code')[-1]['answers']) and 'Deep purple' in made('design')[-1]['look'], 'questions with no answer should be sent as left to the AI, with the look that was tapped: ' + made('code')[-1]['answers'][:120]
    assert any('oops' in m.get('err', '') for m in made('repair')), 'a build that fails as it starts should be sent for repair with its error'
    assert page.frame_locator('.ap-frame').locator('#v').inner_text() == 'mended', 'the repaired app should replace the broken one'
    assert len(made('repair')) == 1, 'a broken build is sent for repair once, never in a loop'

    # Cut short: the person is told plainly, their answers are kept, and trying again writes it afresh.
    r.home()
    before = page.locator('.h-item').count()
    rush('one that is cut short')
    page.wait_for_timeout(500)
    r.check('app cut short', shot=True)
    assert 'ran out of time' in r.text() and page.get_by_role('button', name='Try again').count() == 1, 'a build that is cut short should say so and offer another go: ' + r.text()[:200]
    page.get_by_role('button', name='Try again').click()
    looks.opened(page)
    assert page.frame_locator('.ap-frame').locator('#v').inner_text() == 'v1' and len([m for m in made('ask') if 'cut short' in m['wish']]) == 1, 'trying again should write the app afresh without asking the questions again'
    r.home()
    assert page.locator('.h-item').count() == before + 1, 'a build that was cut short and then finished should leave exactly one app'

    # Turned down: the kind message, nothing built, nothing kept, and the words still there to change.
    to_describe(page)
    page.locator('.mk-text').fill('something that hurts me, declined')
    page.get_by_role('button', name='Start building').click(); page.wait_for_timeout(900)
    r.check('app declined with care', shot=True)
    assert 'Samaritans' in r.text() and page.get_by_role('button', name='Try again').count() == 0, 'a wish about self-harm gets the kind message and no retry: ' + r.text()[:200]
    page.get_by_role('button', name='Change what I asked for').click(); page.wait_for_timeout(250)
    assert page.locator('.mk-text').input_value() == 'something that hurts me, declined', 'going back should keep the words'
    page.evaluate("window.__dictFail = 'service-not-allowed'")
    page.get_by_role('button', name='Dictate').click(); page.wait_for_timeout(300)
    r.check('dictation refused', shot=True)
    assert 'keyboard' in r.text() and page.get_by_role('button', name='Dictate').count() == 0, 'refused dictation should point to the keyboard microphone and hide its button'
    assert page.locator('.mk-text').input_value() == 'something that hurts me, declined', 'a refused dictation must not touch the words'
    page.get_by_role('button', name='Back', exact=True).click(); page.wait_for_timeout(300)
    assert page.locator('.h-item').count() == before + 1, 'nothing should be saved from a wish that was declined'

    # For adults only (13 December): a kind of app the App Store keeps for adults is made only for someone who says they
    # are 18 or over. Asked once, in the phone's own sheet, before anything goes on; a no stops it there with nothing
    # made and no retry, and once they have said they are under 18 it stops without asking again. A yes carries on.
    def set_age(v):
        page.evaluate("""(v) => new Promise((ok, no) => { const q = indexedDB.open('keyval-store'); q.onerror = () => no(q.error);
          q.onsuccess = () => { const t = q.result.transaction('keyval', 'readwrite'); const st = t.objectStore('keyval'); const g = st.get('settings');
            g.onsuccess = () => st.put(Object.assign({}, g.result || {}, { age: v }), 'settings'); t.oncomplete = () => ok(); t.onerror = () => no(t.error); }; })""", v)
        page.reload(); page.wait_for_timeout(1200)
    def adult_wish():
        to_describe(page)
        page.locator('.mk-text').fill('a drinks log, for adults')
        page.get_by_role('button', name='Start building').click()
        for _ in range(12):
            page.wait_for_timeout(300)
            if page.locator('.k-sheet', has_text='Are you 18 or over?').count() or 'over-18s' in r.text(): break
    asked = page.locator('.k-sheet', has_text='Are you 18 or over?')
    set_age('')
    adult_wish()
    r.check('adults-only app, asked', shot=True)
    assert asked.count() == 1, 'a kind of app kept for adults should ask whether they are 18 or over first: ' + r.text()[:200]
    assert not [m for m in made('design') if 'for adults' in m.get('wish', '')], 'nothing should be designed before they have answered'
    asked.locator('.k-slab', has_text='No, under 18').click(); page.wait_for_timeout(500)
    r.check('adults-only app, under 18', shot=True)
    assert 'over-18s' in r.text() and page.get_by_role('button', name='Try again').count() == 0, 'under 18, it should say this kind of app is for over-18s, with no retry: ' + r.text()[:200]
    page.get_by_role('button', name='Change what I asked for').click(); page.wait_for_timeout(250)
    page.get_by_role('button', name='Start building').click(); page.wait_for_timeout(900)
    assert asked.count() == 0 and 'over-18s' in r.text(), 'once they have said they are under 18, it should stop without asking again: ' + r.text()[:200]
    page.get_by_role('button', name='Change what I asked for').click(); page.wait_for_timeout(250)
    page.get_by_role('button', name='Back', exact=True).click(); page.wait_for_timeout(300)
    set_age('')
    adult_wish()
    asked.locator('.k-slab', has_text='Yes, 18 or over').click()
    for _ in range(12):
        page.wait_for_timeout(300)
        if page.locator('.q-look:not(.jn-ghost)').count(): break
    assert asked.count() == 0 and page.locator('.q-look:not(.jn-ghost)').count() and 'over-18s' not in r.text(), 'after a yes, it should carry on to the looks: ' + r.text()[:200]
    page.get_by_role('button', name='Stop').first.click(); page.wait_for_timeout(300)
    page.get_by_role('button', name='Back', exact=True).click(); page.wait_for_timeout(300)
    assert page.locator('.h-item').count() == before + 1, 'nothing should be saved from an adults-only wish that was stopped or left'

    # Their first things, typed in while it is written (0.17.2): an app that keeps a short list of their own things asks
    # for the first few, nothing typed is sent anywhere, and the app opens holding them.
    to_describe(page)
    page.locator('.mk-text').fill('my nans tablets, first things')
    page.get_by_role('button', name='Start building').click()
    for _ in range(24):
        page.wait_for_timeout(350)
        if page.get_by_role('button', name='Add one', exact=True).count() or page.locator('.ap-frame').count(): break
        if page.locator('.q-look[aria-pressed=true]').count(): continue  # picked, and seen in the app for a moment
        if page.locator('.q-look:not(.jn-ghost)').count():
            page.locator('.q-look:not(.jn-ghost)').first.click(); continue
        for name in ('Keep its own', 'Keep it'):
            b = page.get_by_role('button', name=name, exact=True)
            if b.count() and b.first.is_enabled():
                b.first.click(); break
    r.check('journey, first things', shot=True)
    assert "Add your nan's tablets" in r.text() and page.get_by_role('button', name='Add later', exact=True).count() == 1 and not page.locator('.ap-frame').count(), 'an app that keeps a short list of their own things should ask for the first few, and wait: ' + r.text()[:300]
    page.get_by_role('button', name='Add one', exact=True).click(); page.wait_for_timeout(350)
    sheet = page.locator('.k-sheet')
    assert sheet.get_by_label('Tablet').count() == 1 and sheet.get_by_role('button', name='Add', exact=True).is_disabled(), 'the sheet should have a box for each field and wait for the needed one'
    sheet.get_by_label('Tablet').fill('Amlodipine'); sheet.get_by_label('Dose').fill('5mg')
    sheet.get_by_role('button', name='Add', exact=True).click(); page.wait_for_timeout(300)
    assert sheet.get_by_label('Tablet').input_value() == '' and '1 added' in sheet.inner_text(), 'adding one should clear the boxes for the next'
    sheet.get_by_label('Tablet').fill('Ramipril'); page.wait_for_timeout(1300)
    assert sheet.get_by_label('Tablet').input_value() == 'Ramipril', 'what is typed must survive the journey redrawing the screen'
    r.check('journey, first things sheet', shot=True)
    sheet.get_by_role('button', name='Done', exact=True).click(); page.wait_for_timeout(350)
    r.check('journey, first things added', shot=True)
    assert 'Amlodipine, 5mg' in r.text() and 'Ramipril' in r.text(), 'what was typed in should be listed: ' + r.text()[:300]
    assert 'Amlodipine' not in json.dumps(made_seen) and 'Ramipril' not in json.dumps(made_seen), 'what they type in must never be sent anywhere'
    assert "nan's tablets, typed in" in made('code')[-1].get('imp', '') and 'name (Tablet, text, always there)' in made('code')[-1].get('imp', ''), 'the writing should be told what they type in, with its field ids: ' + str(made('code')[-1].get('imp'))[:200]
    page.get_by_role('button', name='Done', exact=True).click()
    page.wait_for_selector('.ap-frame', timeout=20000); page.wait_for_timeout(600)
    got = page.frame_locator('.ap-frame').locator('#got').inner_text()
    assert got == "Nan's tablets:2:Amlodipine", 'the app should open holding what was typed in: ' + got
    page.frame_locator('.ap-frame').locator('#add').click(); page.wait_for_timeout(500)  # a tap and a save, sent when the app is closed
    r.home(); page.wait_for_timeout(600)

    # A ready-made app (14 December): a kind made by hand already (flashcards, from the leaders' own screens). The first
    # step marks the wish, nothing is drawn or written by the AI, the app starts from the ready-made one in the look they
    # picked, and what they asked for on the way is added to it as quick edits.
    to_describe(page)
    page.locator('.mk-text').fill('a ready-made flashcards app for my French')
    page.get_by_role('button', name='Start building').click()
    picked = False
    parted = False
    for _ in range(50):
        page.wait_for_timeout(350)
        if page.locator('.ap-frame').count(): break
        t = r.text()
        if 'Pick its look' in t and page.locator('.q-look:not(.jn-ghost)').count() >= 4:
            page.locator('.q-look:not(.jn-ghost)').nth(2).click(); continue
        # What every app of the kind has is in; only real extras are asked about (lib/extras.ts, 24 December 2026).
        if 'Add any extras?' in t and not parted and page.locator('.q-opt').count() >= 2:
            labels = [x.inner_text().split('\n')[0] for x in page.locator('.q-opt b').all()]
            assert labels == ['Match game', 'Cards from your notes'], 'the parts question should offer the real extras and nothing that every flashcards app has: ' + str(labels)
            assert 'No extras' in page.locator('.q-none').inner_text(), 'the way past the extras says so, and never Skip'
            page.locator('.q-opt').nth(0).click(); parted = True
            page.wait_for_timeout(150); continue
        if 'What are you counting' in t and page.locator('.q-opt').count():
            page.locator('.q-opt').nth(0).click(); continue
        if 'What keeps you coming back' in t and page.locator('.q-opt').count() and not picked:
            page.locator('.q-opt').nth(1).click(); picked = True; page.wait_for_timeout(200)
        clicked = False
        for name in ('Next', 'Not now', 'Add later', 'Done', 'Keep its own', 'Keep it'):
            b = page.get_by_role('button', name=name, exact=True)
            if b.count() and b.first.is_enabled():
                b.first.click(); clicked = True; break
        if not clicked and page.locator('.q-none').count():
            page.locator('.q-none').first.click()
    page.wait_for_timeout(900)
    r.check('ready-made app opened', shot=True)
    assert page.locator('.ap-frame').count(), 'the ready-made app should open: ' + r.text()[:300]
    mine = lambda kind: [m for m in made(kind) if 'ready-made' in m.get('wish', '')]
    assert not mine('design') and not mine('code'), 'a ready-made app is never drawn or written by the AI'
    ed = mine('edit')
    assert ed and 'data-kit="1"' in ed[-1].get('html', '') and '<style data-kit>' not in ed[-1].get('html', '') and 'Personal bests' in ed[-1].get('ask', ''), 'what they asked for should go as edits to the ready-made page, without the kit in it: ' + str([m.get('ask', '')[:120] for m in ed])
    fr = page.frame_locator('.ap-frame')
    assert fr.locator('style[data-kit]').count() == 1 and fr.locator('#extra').count() == 1, 'the app should run on the kit, with the extras added'
    assert fr.locator('.fc-brand').inner_text().strip() == 'French Flashcards', 'the app should show its name: ' + fr.locator('.fc-brand').inner_text()
    seed = page.evaluate("() => (document.querySelector('.ap-frame').getAttribute('srcdoc') || '').match(/data-seed=\"(#[0-9a-f]{6})\"/)[1]")
    assert seed == '#d1372c', 'the app should wear the look they picked: ' + seed
    assert fr.locator('.fc-band').count() == 1 and 'No sets yet' in fr.locator('body').inner_text(), 'it should open on its own first screen'
    # The extra they did not pick is out, everything else is in; Customise switches one back on in a tap, with no AI.
    assert parted, 'a ready-made kind with real extras should ask about them'
    offs = lambda: (re.search(r'<html[^>]*data-off="([^"]*)"', page.evaluate("() => document.querySelector('.ap-frame').getAttribute('srcdoc') || ''")) or [None, ''])[1].split()
    off = offs()
    assert off == ['notes'], 'only the extra not picked should be switched off: ' + str(off)
    looks.customise(page)
    part = page.locator('.cu .aq-tile'); pressed = part.evaluate_all("(all) => all.map((e) => e.getAttribute('aria-pressed'))")
    assert part.count() == 6 and pressed == ['true', 'true', 'true', 'true', 'true', 'false'], 'Customise should show the app\'s six parts, and which are in: ' + str(pressed)
    part.nth(5).click(); page.wait_for_function("() => document.querySelectorAll('.cu .aq-tile')[5].getAttribute('aria-pressed') === 'true' && !document.querySelector('.cu-cover')")
    off = offs()
    assert 'notes' not in off, 'a tap should put its part in straight away: ' + str(off)
    looks.close(page)
    r.home(); page.wait_for_timeout(600)

    # Helping test it (0.18): what was kept for this person, who said yes at the start. What they asked for, their answers,
    # every version of the apps, changes, ideas and how they used the apps; never what they put in the apps, never a wish
    # that was turned down.
    if '--preview' not in sys.argv:
        kinds = sorted(set(k.get('kind') for k in kept))
        for kind in ('wish', 'journey', 'app', 'change', 'idea', 'usage'):
            assert kind in kinds, f'someone helping test it should have their {kind} kept: {kinds}'
        assert all(k.get('op') == 'put' and k.get('code') == 'test5' and len(k.get('device', '')) >= 6 for k in kept), 'every kept thing should carry the link code and the phone\'s random name'
        assert page.evaluate("sessionStorage.getItem('help-n')") == '1', 'the helping question should come once, when they first come back to an app of their own'
        blob = json.dumps(kept)
        assert 'Amlodipine' not in blob and 'Ramipril' not in blob, 'what they type into their apps must never be kept'
        assert 'something that hurts me' not in blob, 'a wish the AI turned down must never be kept'
        assert any('</html>' in (k.get('html') or '') for k in kept if k.get('kind') == 'app'), 'the apps made should be kept whole'
        assert any('Count by hand too' == k.get('words') for k in kept if k.get('kind') == 'idea'), 'a tapped idea should be kept in its words'
        evs = [e for k in kept if k.get('kind') == 'usage' for e in (k.get('data') or {}).get('ev', [])]
        assert any(e.get('t') == 'tap' and e.get('id') == 'add' for e in evs), 'taps inside an app should be kept, by which control was tapped: ' + str([e for e in evs if e.get('t') == 'tap'][:3])
        saves = [e for e in evs if e.get('t') == 'save']
        assert saves and all('v' not in e for e in saves) and any(e.get('k') == 'n' for e in saves), 'saves should be kept as a key and a size, never the value: ' + str(saves[:3])
        assert any(e.get('t') == 'close' for e in evs), 'closing an app should send how long it was open'
    ctx.close()

TIP1, TIP2 = '44444444-4444-4444-8444-444444444444', '55555555-5555-4555-8555-555555555555'

def first_tips(browser, tag, width, height, dark):
    """First-time tips (0.51, a friend's feedback via Julian): small pop-outs over an app that dim the rest and point at one
    control at a time, one or two at a quiet moment, each shown once; the cross turns them off; the app's menu shows them again.
    On a look link (keeps nothing) with tours=1, as the walk turns them off everywhere else."""
    ctx = browser.new_context(viewport={'width': width, 'height': height}, has_touch=True, is_mobile=True, device_scale_factor=2, color_scheme='dark' if dark else 'light')
    page = ctx.new_page()
    r = Run(page, tag + '-tips')
    water = open(os.path.join(ROOT, 'kit', 'models', 'water.html'), encoding='utf-8').read()
    noted = app_doc('Tip Test', 'v1').replace('</body>', '<!--TOUR: [{"sel":"#add","say":"Tap here to add one."},{"sel":"<b>","say":"A bad one."}]--></body>')
    def spike(route):
        doc = {TIP1: water, TIP2: noted}.get(route.request.url.split('id=')[-1][:36])
        route.fulfill(status=200 if doc else 404, content_type='application/json', headers={'access-control-allow-origin': '*'}, body=json.dumps({'ok': True, 'wish': 'a test app', 'html': doc} if doc else {'ok': False}))
    page.route('**/functions/v1/app-spike*', spike)
    page.route('**/functions/v1/ai', lambda route: route.fulfill(status=200, content_type='application/json', headers={'access-control-allow-origin': '*'}, body=json.dumps({'ok': True, 'key': True, 'ai': True})))
    page.goto(f'http://127.0.0.1:{PORT}/index.html?i=test7&look={TIP1},{TIP2}&tours=1')
    page.wait_for_selector('.h-bans', timeout=6000); page.wait_for_timeout(500)
    def open_app(n):
        page.locator('.h-ban').nth(n).click()
        page.wait_for_selector('.ap-frame', timeout=20000)
    fr = page.frame_locator('.ap-frame')
    say = lambda: fr.locator('everything-tips .say')
    open_app(0)
    say().wait_for(timeout=9000); page.wait_for_timeout(500)
    r.check('first tip', shot=True)
    assert say().inner_text() == 'Tap a cup each time you drink.', 'the first tip should point at the cups: ' + say().inner_text()
    assert fr.locator('everything-tips .next').inner_text() == 'Next' and fr.locator('everything-tips .dots b').count() == 2, 'two tips at a time, with Next on the first'
    geo = page.frame_locator('.ap-frame').locator('body').evaluate("""() => { const h = document.querySelector('everything-tips').shadowRoot; const t = h.querySelector('.tip').getBoundingClientRect(), g = h.querySelector('.ring').getBoundingClientRect(), c = document.querySelector('#cups').getBoundingClientRect();
      return { inside: t.left >= 0 && t.right <= innerWidth && t.top >= 0 && t.bottom <= innerHeight, ring: g.left <= c.left && g.right >= c.right && g.top <= c.top && g.bottom >= c.bottom, apart: t.top >= g.bottom || t.bottom <= g.top, dark: !!h.querySelector('.dim path') && +getComputedStyle(h.querySelector('.dim')).opacity > 0.99 } }""")
    assert all(geo.values()), 'the tip should sit on screen beside the cups, with a ring round them and the rest dimmed: ' + str(geo)
    fr.locator('everything-tips .next').click(); page.wait_for_timeout(900)
    # Water's other tips (17 December: four of them): the second of the pair is whichever comes next on screen
    second = say().inner_text()
    assert second.startswith(('Had tea or juice', 'On a hot day', 'Try a challenge')) and fr.locator('everything-tips .next').inner_text() == 'Got it', 'Next should move to the second tip, the last of this pair: ' + second
    fr.locator('everything-tips .next').click(); page.wait_for_timeout(700)
    assert fr.locator('everything-tips').count() == 0, 'Got it should take the tips away'
    before = fr.locator('#num').inner_text()
    fr.locator('.wa-cup').first.click(); page.wait_for_timeout(500)
    assert fr.locator('#num').inner_text() != before, 'the app should work as before once the tips have gone'
    r.home(); page.wait_for_timeout(500)
    # The next visit: only the tip not seen yet, and the cross turns them all off.
    open_app(0)
    fr.locator('#add-other').scroll_into_view_if_needed(timeout=9000)  # on a small phone it is further down, and a tip never moves the page by itself
    say().wait_for(timeout=9000)
    third = say().inner_text()
    assert third != second and third.startswith(('Had tea or juice', 'On a hot day', 'Try a challenge')), 'a tip seen once is never shown again, one left comes next time: ' + third
    fr.locator('everything-tips .x').click(); page.wait_for_timeout(600)
    assert fr.locator('everything-tips').count() == 0, 'the cross should take the tips away'
    r.home(); page.wait_for_timeout(500)
    open_app(0); page.wait_for_timeout(4500)
    assert fr.locator('everything-tips').count() == 0, 'tips closed with the cross should not come back on their own'
    # The app's menu shows them all again (it was in Customise until 23 December 2026).
    page.locator('.hb-gear').click()
    try: looks.row(page, 'Show the tips again').click(timeout=3000)
    except Exception: problems.append(f'[{tag}-tips] Water has settings of its own, the gear opens those, and "Show the tips again" is nowhere: closed once, the tips are gone for good')
    else:
        say().wait_for(timeout=9000)
        assert say().inner_text() == 'Tap a cup each time you drink.', 'Show the tips again should start from the first tip'
        fr.locator('everything-tips .x').click(); page.wait_for_timeout(400)
    r.home(); page.wait_for_timeout(500)
    # An app the AI wrote: its own note, a bad selector left out.
    open_app(1)
    say().wait_for(timeout=9000)
    assert say().inner_text() == 'Tap here to add one.' and fr.locator('everything-tips .next').inner_text() == 'Got it', 'an app the AI wrote should show the tips in its note, leaving out a bad one'
    fr.locator('everything-tips .next').click(); page.wait_for_timeout(600)
    fr.locator('#add').click(); page.wait_for_timeout(250)
    assert fr.locator('#n').inner_text() == '1', 'the app should take taps once the tip has gone'
    r.check('tips done', shot=False)
    # ?film=1 (23 December 2026): nothing of ours over a new app until it has been left once; the tips come the next time, and by hand at once.
    page.goto(f'http://127.0.0.1:{PORT}/index.html?i=test7&look={TIP1},{TIP2}&tours=1&film=1')
    page.wait_for_selector('.h-bans', timeout=6000); page.wait_for_timeout(500)
    open_app(0); page.wait_for_timeout(2500)
    fr.locator('.wa-cup').first.click()
    for _ in range(20):
        page.wait_for_timeout(500)
        over = page.locator('.sheet.is-open, .sheet[open], [role=dialog]').count()
        assert fr.locator('everything-tips').count() == 0 and not over, 'with ?film=1 nothing of ours may come over a new app before it has been left once'
    r.home(); page.wait_for_timeout(500)
    open_app(0)
    say().wait_for(timeout=9000)
    assert say().inner_text() == 'Tap a cup each time you drink.', 'the tips held back for filming should come the next time the app is opened'
    fr.locator('everything-tips .x').click(); page.wait_for_timeout(400)
    r.home(); page.wait_for_timeout(500)
    open_app(1); page.wait_for_timeout(4500)
    assert fr.locator('everything-tips').count() == 0, 'each app waits for its own first leaving'
    ctx.close()

LOOK1, LOOK2, LOOK_GONE = '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222222', '33333333-3333-4333-8333-333333333333'

def look_link(browser, tag, width, height, dark):
    """A look link (?look=…, 0.22.6): the real app on a library of test apps from the server, first named at the top. It
    reads the device's settings but keeps nothing on it: nothing is tracked or sent, no question about helping is asked,
    and the person's own library is never touched."""
    ctx = browser.new_context(viewport={'width': width, 'height': height}, has_touch=True, is_mobile=True, device_scale_factor=2, color_scheme='dark' if dark else 'light')
    page = ctx.new_page()
    r = Run(page, tag + '-look')
    ok = lambda route, body='{"ok":true}': route.fulfill(status=200, content_type='application/json', headers={'access-control-allow-origin': '*'}, body=body)
    def spike(route):
        doc = {LOOK1: app_doc('Look One', 'v1'), LOOK2: app_doc('Look Two', 'v2')}.get(route.request.url.split('id=')[-1][:36])
        route.fulfill(status=200 if doc else 404, content_type='application/json', headers={'access-control-allow-origin': '*'}, body=json.dumps({'ok': True, 'wish': 'a test app', 'html': doc} if doc else {'ok': False}))
    page.route('**/functions/v1/app-spike*', spike)
    page.route('**/functions/v1/ai', lambda route: ok(route, json.dumps({'ok': True, 'key': True, 'ai': True})))
    net_seen, sent = [], []
    page.route('**/functions/v1/net', lambda route: fake_net(route, net_seen))
    page.route('**/functions/v1/keep', lambda route: (sent.append('keep'), ok(route)))
    page.route('**/*posthog.com/**', lambda route: (sent.append('posthog'), ok(route, '{}')))
    look_url = f'http://127.0.0.1:{PORT}/index.html?i=test7&look={LOOK1},{LOOK2},{LOOK_GONE}'
    # A fresh device: no question, only the test apps, in the order named (one that is not there is left out).
    page.goto(look_url)
    page.wait_for_selector('.h-bans', timeout=6000)
    r.check('look link library', shot=True)
    page.wait_for_timeout(900)
    # On a computer the app sits in a phone-shaped frame: it must have no light border of its own and clip everything to
    # its rounded shape, or a white sliver shows at its corners (Julian, 15 December, reported several times).
    vp = page.viewport_size
    page.set_viewport_size({'width': 1200, 'height': 900}); page.wait_for_timeout(200)
    frame = page.evaluate("() => { const s = getComputedStyle(document.querySelector('.app')); return [parseFloat(s.borderTopWidth), s.clipPath]; }")
    assert frame[0] == 0 and 'round' in frame[1], 'the frame on a computer should have no border and clip to its rounded shape: ' + str(frame)
    # ...and it is a real phone's shape, never a squat one (20 Dec 2026), on a tall window and on a short one.
    # A laptop window is often under 820 tall: from 690 the frame is still a phone's screen, between an iPhone 17 Pro's
    # (0.46) and an iPhone SE's (0.56), never the old 460-wide column (the design review of 0.78.2).
    for size in ({'width': 1200, 'height': 900}, {'width': 1280, 'height': 830}, {'width': 1280, 'height': 800}, {'width': 1024, 'height': 768}, {'width': 1100, 'height': 700}):
        page.set_viewport_size(size); page.wait_for_timeout(200)
        box = page.evaluate("() => { const r = document.querySelector('.app').getBoundingClientRect(); return [r.width, r.height]; }")
        assert 0.455 <= box[0] / box[1] <= 0.565 and 375 <= box[0] <= 390, 'the app on a computer should be shaped like an iPhone: ' + str(size) + ' ' + str(box)
    page.set_viewport_size(vp); page.wait_for_timeout(300)
    gaps = page.evaluate(EMPTY_JS)
    assert not gaps, 'the library should have no big empty stretch (0.43): ' + str(gaps)
    # Room above the name and the You button, even where there is no status bar (Julian, 16 December: "too close to the
    # bezel"), and cards that keep their size rather than stretching to fill the page.
    tops = page.evaluate("() => ['.h-brand', '.h-lib'].map((s) => Math.round(document.querySelector(s).getBoundingClientRect().top - document.querySelector('.app').getBoundingClientRect().top))")
    assert 14 <= min(tops) and max(tops) <= 30, 'the name and the You button should sit clear of the top, without a band of air above them (0.49): ' + str(tops)
    side = page.evaluate("() => { const s = document.querySelector('.h-bans'); const o = getComputedStyle(s).overflowX; return [o, s.scrollWidth, s.clientWidth]; }")
    assert side[0] in ('hidden', 'clip') or side[1] <= side[2], 'the library never drags sideways (found 20 Dec: Make another\'s row made it scroll 20 points): ' + str(side)
    hs = page.evaluate("() => [...document.querySelectorAll('.h-ban')].map((e) => Math.round(e.getBoundingClientRect().height))")
    assert max(hs) <= 180, 'with two apps the cards should keep their size, not stretch to fill the page: ' + str(hs)
    assert page.locator('.h-next-item').count() >= 10, 'the room under a short library should hold ideas for the next app'
    keys = [e.get_attribute('data-key') for e in page.locator('.h-next-item').all()]
    # Ten at least and no idea twice before the row has been swiped (Julian, 23 December 2026); that it then goes on without an end: tests/another.py.
    assert len(keys) >= 10 and len(set(keys)) == len(keys), 'Make another holds ten ideas at least, and none twice: ' + str(keys)
    names = [e.inner_text() for e in page.locator('.h-ban-name').all()]
    assert names == ['Look One', 'Look Two'], 'a look link should show the test apps it names, first at the top: ' + str(names)
    assert not page.locator('.scr.help').count(), 'a look link asks nothing about helping test it'
    page.locator('.h-ban').first.click()
    page.wait_for_selector('.ap-frame', timeout=20000); page.wait_for_timeout(600)
    r.check('look link app open', shot=True)
    assert 'Look One' in page.locator('.ap-hb').inner_text(), 'the test app should open in the real frame, with its name above it'
    inner = page.frame_locator('.ap-frame')
    assert inner.locator('#v').inner_text() == 'v1' and inner.locator('#n').inner_text() == '0', 'the test app should run in its frame'
    inner.locator('#add').click(); page.wait_for_timeout(250)
    assert inner.locator('#n').inner_text() == '1', 'saving inside a test app should work while the page is open'
    assert inner.locator('#sealed').inner_text() == 'sealed', 'a test app is sealed like any other'
    inner.locator('#net-wx').click(); page.wait_for_timeout(400)
    page.get_by_role('button', name='Agree and carry on').click(); page.wait_for_timeout(500)
    assert inner.locator('#net').inner_text().startswith('wx '), 'lookups should work in a test app: ' + inner.locator('#net').inner_text()
    assert not sent, 'a look link sends nothing to tracking or keep: ' + str(sent)
    # Their own link: nothing of that visit was kept, not even the answer to the AI question.
    page.goto(f'http://127.0.0.1:{PORT}/index.html?i=test7')
    page.wait_for_selector('#app .scr')
    assert (page.evaluate(STORE_JS + "return ((await get('settings')) || {}).help || ''; }") or '') == '', 'the visit by a look link should keep nothing: the helping question is still to come'
    answer_help(page)
    left = page.evaluate(STORE_JS + "return { look: await get('app:lk1111111111'), data: await get('d:lk1111111111'), settings: await get('settings'), ls: Object.keys(localStorage).filter((k) => k.startsWith('ea:')) }; }")
    assert left['look'] is None and left['data'] is None and not left['ls'] and 'ai-ok-2' not in json.dumps(left['settings'] or {}), 'a look link must keep nothing on the device: ' + str(left)
    # With an app of their own: a look link shows only the test apps, and leaves theirs as it was.
    mine = {'v': 1, 'id': 'mine1', 'def': 'app', 'name': 'My Own', 'look': {'hue': 'leaf', 'mode': 'auto', 'emoji': '✨', 'shape': 1}, 'made': 1765600000000, 'a': {}, 'o': {}, 'cfg': {'kind': 'app', 'wish': 'my own app'}}
    page.evaluate(STORE_JS.replace('async () =>', 'async (v) =>', 1) + "await put('tools', [v[0]]); await put('app:mine1', v[1]); }", [mine, app_doc('My Own', 'v9')])
    page.reload(); page.wait_for_selector('.h-bans')
    assert [e.inner_text() for e in page.locator('.h-ban-name').all()] == ['My Own'], 'their own app should be in their library'
    page.goto(look_url)
    page.wait_for_selector('.h-bans', timeout=6000)
    page.wait_for_timeout(800); sent.clear()  # what their own page sent as it closed is not the look link's (the fresh visit above sent nothing at all)
    assert [e.inner_text() for e in page.locator('.h-ban-name').all()] == ['Look One', 'Look Two'], 'a look link shows only the test apps'
    page.locator('.h-ban').nth(1).click()
    page.wait_for_selector('.ap-frame', timeout=20000); page.wait_for_timeout(600)
    page.frame_locator('.ap-frame').locator('#add').click(); page.wait_for_timeout(300)
    left = page.evaluate(STORE_JS + "return { tools: await get('tools'), data: await get('d:lk2222222222') }; }")
    assert [t['id'] for t in (left['tools'] or [])] == ['mine1'] and left['data'] is None, 'a look link must leave their own library as it was: ' + str(left)
    assert not sent, 'a look link sends nothing to tracking or keep: ' + str(sent)
    page.goto(f'http://127.0.0.1:{PORT}/index.html?i=test7')
    page.wait_for_selector('.h-bans')
    assert [e.inner_text() for e in page.locator('.h-ban-name').all()] == ['My Own'], 'the test apps should be gone, and their own app still there'
    r.check('own library after a look link', shot=False)
    ctx.close()

# Every phone preview starts at the top of its drawn screen, as a picture of an app does (Julian, 23 Dec 2026, of the empty band as tall
# as the round corner that was there from 20 December: "It just looks weird"). Every page has room of its own over its first words, and that
# is what keeps the corner clear of them ("the bezel of the iPhone is in conflict with the titles", 20 Dec): measured on the picture itself,
# letter by letter, by python3 tests/moves.py tops.
PREVIEW_JS = """() => {
  const out = [];
  const pairs = [['.h-peek-screen', '.h-peek-frame'], ['.h-next-pic', 'img'], ['.h-card-scr', 'img'], ['.pw-wish-phone > span', ':scope > i']];
  for (const [scr, inner] of pairs) for (const s of document.querySelectorAll(scr)) {
    const c = s.querySelector(inner); if (!c) continue;
    const a = s.getBoundingClientRect(), b = c.getBoundingClientRect();
    if (a.width < 20 || a.height < 20) continue;
    if (b.top - a.top < -0.5 || b.top - a.top > a.width * 0.07) out.push(scr + ': content starts ' + (b.top - a.top).toFixed(1) + ' below the top of a screen ' + a.width.toFixed(0) + ' wide');
  }
  return out;
}"""

# The phone on a card never reaches its words (Julian, 20 Dec: the phone covered "Calorie track…" and the line under
# "Shopping"): every word and the icon keep 12 points from the phone, measured on the letters
# themselves; nothing is cut off with dots; a name on two lines is balanced (its shorter line at least 45% of the longer).
CARDS_JS = r'''() => {
  const out = [];
  const lines = (el) => { const r = document.createRange(); r.selectNodeContents(el); return [...r.getClientRects()].filter((x) => x.width > 1); };
  const vis = (el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth; };
  const cards = [...document.querySelectorAll('.h-ban:not(.is-tool)')];
  for (const c of cards) {
    const ph = c.querySelector('.h-peek');
    if (!ph || !vis(c)) continue;
    const p = ph.getBoundingClientRect();
    const name = (c.querySelector('.h-ban-name') || {}).textContent || '?';
    const parts = [...c.querySelectorAll('.h-ban-name, .h-ban-idea, .h-ban-icon')];
    for (const el of parts) {
      const rs = /icon/.test(el.className) ? [el.getBoundingClientRect()] : lines(el);
      for (const r of rs) {
        const overV = r.bottom > p.top + 2 && r.top < p.bottom - 2;
        if (overV && r.right > p.left - 12) out.push([name, el.className.split(' ')[0], 'within ' + Math.round(p.left - r.right) + 'pt of the phone']);
      }
      if (!/icon/.test(el.className) && (el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth + 1)) out.push([name, el.className.split(' ')[0], 'cut off']);
    }
    const nm = c.querySelector('.h-ban-name');
    if (nm) {
      const ls = []; for (const r of lines(nm)) { const l = ls.find((x) => Math.abs(x.t - r.top) < 4); if (l) l.w += r.width; else ls.push({ t: r.top, w: r.width }); }
      if (ls.length === 2 && Math.min(ls[0].w, ls[1].w) < Math.max(ls[0].w, ls[1].w) * 0.45) out.push([name, 'name', 'lopsided on two lines']);
    }
  }
  return out;
}'''

# A card of Make another is a picture and a name since 23 December 2026: one line of three words at most, 11 points or more, whole, on its own
# card and clear of the next one's. Every card there is in the row, on the screen or not.
NAMES_JS = r'''() => {
  const out = [], cards = [...document.querySelectorAll('.h-next-item')];
  const words = (c) => { const r = document.createRange(); r.selectNodeContents(c.querySelector('.h-next-words')); return [...r.getClientRects()].filter((x) => x.width > 1); };
  for (const c of cards) {
    const el = c.querySelector('.h-next-words'), pic = c.querySelector('.h-next-pic'), name = el ? el.textContent.trim() : '';
    if (!name || !pic) { out.push('a card without its name or its picture: ' + c.dataset.key); continue; }
    const at = c.getBoundingClientRect(), p = pic.getBoundingClientRect(), ls = words(c), right = Math.max(...ls.map((r) => r.right));
    if (ls.length !== 1) out.push('"' + name + '" is on ' + ls.length + ' lines');
    if (name.split(/\s+/).length > 3) out.push('"' + name + '" is more than three words');
    if (right > at.right + 0.5 || el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1) out.push('"' + name + '" runs ' + Math.round(right - at.right) + ' past its card');
    const next = cards.find((x) => { const q = x.getBoundingClientRect(); return Math.abs(q.top - at.top) < 1 && q.left > at.left + 1 && q.left < at.right + 40; });
    if (next && next.getBoundingClientRect().left - right < 8) out.push('"' + name + '" stands ' + Math.round(next.getBoundingClientRect().left - right) + ' from the next card');
    if (ls.some((r) => r.top < p.bottom)) out.push('"' + name + '" lies on its picture');
    if (parseFloat(getComputedStyle(el).fontSize) < 11) out.push('"' + name + '" is under 11 points');
    if (Math.abs(p.width - at.width) > 1 || p.height < 60) out.push('the picture of "' + name + '" is ' + Math.round(p.width) + ' by ' + Math.round(p.height));
  }
  return out;
}'''

# Every phone the app draws has an iPhone's shape (Julian, 20 Dec 2026, 14:52: "never let the iphones be fucking oddly
# shaped again", after the paywall's phones came out stretched and the first screen's squat). Each drawn phone carries
# data-phone, and its own box, before any transform, is an iPhone 16 Pro's body (71.5 by 149.6 mm) to within 3.5%: its
# height comes from its width, never from the box around it. A phone seen whole has four rounded corners. Anything that
# shows an app (a running preview or an example picture) sits inside a drawn phone, so a new phone can never skip this.
PHONES_JS = r"""() => {
  const out = [], AR = 149.6 / 71.5;
  const phones = [...document.querySelectorAll('[data-phone]')].filter((el) => el.offsetWidth > 0 && el.offsetHeight > 0 && !el.closest('.jn-ghost'));
  // How much wider than tall a phone is drawn by the transforms on it and on everything around it (rotations kept, so a
  // tilted phone is still measured on its own axes): a squash or stretch anywhere up the tree changes its shape too.
  const squash = (el) => {
    let sx = 1, sy = 1;
    for (let e = el; e && e.nodeType === 1; e = e.parentElement) {
      const cs = getComputedStyle(e);
      if (cs.transform && cs.transform !== 'none') { const m = new DOMMatrix(cs.transform); sx *= Math.hypot(m.a, m.b); sy *= Math.hypot(m.c, m.d); }
      if (cs.scale && cs.scale !== 'none') { const v = cs.scale.split(/\s+/).map(parseFloat); sx *= v[0]; sy *= v.length > 1 ? v[1] : v[0]; }
    }
    return sx / sy;
  };
  // How much of a phone shows (0.78.2, after the test review): measured on its own axes, so a tilted phone is measured
  // too (a probe placed inside it goes through every transform on it and round it), in three columns, so one label
  // across the middle cannot hide a cut. Anything laid over it that can be seen through (a link, a label's empty box) is
  // looked through; anything opaque laid over it hides it, even when it lets taps through; a part faded out by a mask
  // (a linear fade from top to bottom, on the phone or round it) counts as hidden from where the fade is half way.
  // Returns null when the phone cannot be judged here: invisible, or cut by something that scrolls (a list scrolled).
  const st = document.createElement('style');
  st.textContent = '* { pointer-events: auto !important; }';
  document.head.appendChild(st);
  const cv = document.createElement('canvas'); cv.width = cv.height = 1;
  const g2 = cv.getContext('2d', { willReadFrequently: true });
  const alpha = (c) => { if (!c || c === 'transparent') return 0; g2.clearRect(0, 0, 1, 1); g2.fillStyle = '#000'; g2.fillStyle = c; g2.fillRect(0, 0, 1, 1); return g2.getImageData(0, 0, 1, 1).data[3] / 255; };
  const split = (s, sep) => { const o = []; let d = 0, cur = ''; for (const ch of s) { if (ch === '(') d++; if (ch === ')') d--; if (ch === sep && !d) { if (cur.trim()) o.push(cur.trim()); cur = ''; } else cur += ch; } if (cur.trim()) o.push(cur.trim()); return o; };
  const lenOf = (pos, H) => { const w = document.createElement('div'); w.style.cssText = 'position:absolute;left:-9999px;top:0;visibility:hidden;width:1px;height:' + H + 'px'; const k = document.createElement('div'); k.style.cssText = 'height:' + pos; w.appendChild(k); document.body.appendChild(w); const v = k.offsetHeight; w.remove(); return v; };
  const maskOf = (box) => {
    const cs = getComputedStyle(box);
    const m = cs.maskImage && cs.maskImage !== 'none' ? cs.maskImage : cs.webkitMaskImage && cs.webkitMaskImage !== 'none' ? cs.webkitMaskImage : '';
    const g = m && /^linear-gradient\((.*)\)$/.exec(m.trim());
    if (!g) return null;
    const parts = split(g[1], ',');
    let up = false;
    if (/^(to |-?[\d.]+deg)/.test(parts[0])) { const d = parts.shift(); if (d === 'to top' || d === '0deg' || d === '360deg') up = true; else if (d !== 'to bottom' && d !== '180deg') return null; }
    const r = box.getBoundingClientRect(), H = r.height, pts = [];
    for (const p of parts) {
      const mm = /^((?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\([^)]*\)|#[0-9a-f]+|[a-z]+)\s*(.*)$/i.exec(p);
      if (!mm) return null;
      const poss = mm[2] ? split(mm[2], ' ') : [];
      if (!poss.length) pts.push({ a: alpha(mm[1]), y: null }); else for (const q of poss) pts.push({ a: alpha(mm[1]), y: lenOf(q, H) });
    }
    if (pts.length < 2) return null;
    if (pts[0].y === null) pts[0].y = 0;
    if (pts[pts.length - 1].y === null) pts[pts.length - 1].y = H;
    let hi = -Infinity; for (const q of pts) if (q.y !== null) { q.y = Math.max(q.y, hi); hi = q.y; }
    for (let i = 1; i < pts.length - 1; i++) if (pts[i].y === null) { let j = i; while (pts[j].y === null) j++; for (let k = i; k < j; k++) pts[k].y = pts[i - 1].y + (pts[j].y - pts[i - 1].y) * (k - i + 1) / (j - i + 1); }
    return (y) => { const t = up ? r.bottom - y : y - r.top; if (t <= pts[0].y) return pts[0].a; for (let i = 1; i < pts.length; i++) if (t <= pts[i].y) { const a = pts[i - 1], b = pts[i]; return b.y === a.y ? b.a : a.a + (b.a - a.a) * (t - a.y) / (b.y - a.y); } return pts[pts.length - 1].a; };
  };
  const shut = new Map();
  // A canvas hides what is under it only where something is drawn on it (the confetti canvas lies over the whole app,
  // empty). One that cannot be read (a 3D one, or tainted) counts as hiding it.
  let at = [0, 0];
  const canvasAt = (e) => {
    const b = e.getBoundingClientRect();
    if (!b.width || !b.height) return false;
    try {
      const c = e.getContext('2d');
      if (!c) return true;
      const px = Math.floor((at[0] - b.left) * e.width / b.width), py = Math.floor((at[1] - b.top) * e.height / b.height);
      if (px < 0 || py < 0 || px >= e.width || py >= e.height) return false;
      return c.getImageData(px, py, 1, 1).data[3] / 255 >= 0.4;
    } catch (err) { return true; }
  };
  const opaque = (e) => {
    if (e.tagName === 'CANVAS') return canvasAt(e);
    if (shut.has(e)) return shut.get(e);
    const t = e.tagName.toUpperCase(), cs = getComputedStyle(e);
    let o = t === 'IMG' || t === 'VIDEO' || t === 'IFRAME';
    if (e instanceof SVGElement) o = t !== 'SVG' && t !== 'G' && (alpha(cs.fill) >= 0.4 || (cs.stroke !== 'none' && alpha(cs.stroke) >= 0.4));
    else if (!o) o = cs.backgroundImage !== 'none' || (!!cs.backdropFilter && cs.backdropFilter !== 'none') || alpha(cs.backgroundColor) >= 0.4;
    if (o) { let op = 1; for (let a = e; a && a.nodeType === 1; a = a.parentElement) op *= parseFloat(getComputedStyle(a).opacity) || 0; if (op < 0.35) o = false; }
    shut.set(e, o);
    return o;
  };
  const scrollsY = (a) => { const s = getComputedStyle(a); return (s.overflowY === 'auto' || s.overflowY === 'scroll') && a.scrollHeight > a.clientHeight + 1; };
  const showing = (el) => {
    let op = 1;
    for (let a = el; a && a.nodeType === 1; a = a.parentElement) op *= parseFloat(getComputedStyle(a).opacity) || 0;
    if (op < 0.15 || getComputedStyle(el).visibility === 'hidden') return null;
    // Left out when what cuts it is something that scrolls: the part it is cut to by the boxes round it (its card)
    // runs past a box that scrolls, or past the screen when the page itself scrolls.
    const r = el.getBoundingClientRect();
    let ct = r.top, cb = r.bottom;
    for (let a = el.parentElement; a && a !== document.documentElement; a = a.parentElement) {
      const b = a.getBoundingClientRect();
      if (scrollsY(a) && (ct < b.top - 1 || cb > b.bottom + 1)) return null;
      if (getComputedStyle(a).overflowY !== 'visible') { ct = Math.max(ct, b.top); cb = Math.min(cb, b.bottom); }
    }
    const doc = document.scrollingElement;
    if (doc && doc.scrollHeight > innerHeight + 1 && (ct < -1 || cb > innerHeight + 1)) return null;
    const W = el.offsetWidth, H = el.offsetHeight, ecs = getComputedStyle(el);
    const bl = parseFloat(ecs.borderLeftWidth) || 0, bt = parseFloat(ecs.borderTopWidth) || 0;
    const fix = ecs.position === 'static';
    if (fix) el.style.position = 'relative';
    const pr = document.createElement('i');
    pr.style.cssText = 'position:absolute!important;display:block!important;width:0!important;height:0!important;margin:0!important;padding:0!important;border:0!important;pointer-events:none!important;';
    el.appendChild(pr);
    const masks = [];
    for (let a = el; a && a !== document.documentElement; a = a.parentElement) { const f = maskOf(a); if (f) masks.push(f); }
    const n = Math.max(40, Math.ceil(H / 2));
    let best = 0;
    for (const fx of [0.2, 0.5, 0.8]) {
      let first = -1, last = -1;
      for (let i = 0; i <= n; i++) {
        const fy = Math.min(0.998, Math.max(0.002, i / n));
        pr.style.setProperty('left', (fx * W - bl) + 'px', 'important');
        pr.style.setProperty('top', (fy * H - bt) + 'px', 'important');
        const b = pr.getBoundingClientRect(), x = b.left, y = b.top;
        let vis = false;
        if (x >= 0 && y >= 0 && x < innerWidth && y < innerHeight) {
          at = [x, y];
          for (const hit of document.elementsFromPoint(x, y)) {
            if (hit === pr) continue;
            if (hit === el || el.contains(hit)) { vis = true; break; }
            if (hit.contains(el)) continue;
            if (opaque(hit)) break;
          }
          if (vis) for (const f of masks) if (f(y) < 0.5) { vis = false; break; }
        }
        if (vis) { if (first < 0) first = fy; last = fy; }
      }
      if (first >= 0) best = Math.max(best, last - first + 1 / n);
    }
    pr.remove();
    if (fix) el.style.position = '';
    return best;
  };
  for (const el of phones) {
    if (phones.some((o) => o !== el && o.contains(el))) continue;
    const name = el.className.toString().split(' ')[0];
    const w = el.offsetWidth * squash(el), h = el.offsetHeight;
    if (Math.abs(h / w - AR) / AR > 0.035) out.push(name + ' is drawn ' + Math.round(w) + ' by ' + h + ' (' + (w / h).toFixed(3) + ' wide for its height; an iPhone is ' + (1 / AR).toFixed(3) + ')');
    const cs = getComputedStyle(el), m = /matrix\(([^)]+)\)/.exec(cs.transform);
    const tilted = (m && Math.abs(parseFloat(m[1].split(',')[1])) > 0.01) || (cs.rotate && cs.rotate !== 'none' && parseFloat(cs.rotate) !== 0);
    const r = el.getBoundingClientRect();
    if (r.width < 4 || r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth) continue;
    // A phone meant to be seen whole across (more than three quarters of it showing) is never cut flat at a side by the box
    // around it or the screen's edge. Phones peeking in at the sides of the first screen show half or less; a row that
    // scrolls is cut on purpose, so phones in one are left out.
    if (!tilted) {
      let lo = 0, hi = innerWidth, rolls = false;
      for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) {
        const ox = getComputedStyle(a).overflowX;
        if ((ox === 'auto' || ox === 'scroll') && a.scrollWidth > a.clientWidth + 1) { rolls = true; break; }
        if (ox !== 'visible') { const b = a.getBoundingClientRect(); lo = Math.max(lo, b.left); hi = Math.min(hi, b.right); }
      }
      const cutL = Math.max(0, lo - r.left), cutR = Math.max(0, r.right - hi);
      if (!rolls && cutL + cutR > 1 && (r.width - cutL - cutR) / r.width > 0.75) out.push(name + ' is cut flat at its side by ' + Math.round(cutL + cutR) + ' points');
    }
    // A tilted phone (paywall C's side phones) is never cut by the side of the screen either, unless it only peeks in:
    // its top edge, followed along its own axis, is on screen all the way across or for three quarters at most.
    if (tilted) {
      const W = el.offsetWidth, ecs = getComputedStyle(el), bl = parseFloat(ecs.borderLeftWidth) || 0, bt = parseFloat(ecs.borderTopWidth) || 0;
      const fix = ecs.position === 'static';
      if (fix) el.style.position = 'relative';
      const pr = document.createElement('i');
      pr.style.cssText = 'position:absolute!important;display:block!important;width:0!important;height:0!important;margin:0!important;padding:0!important;border:0!important;pointer-events:none!important;';
      el.appendChild(pr);
      let on = 0;
      for (let i = 0; i <= 20; i++) {
        pr.style.setProperty('left', (i / 20 * W - bl) + 'px', 'important');
        pr.style.setProperty('top', (0.03 * el.offsetHeight - bt) + 'px', 'important');
        const x = pr.getBoundingClientRect().left;
        if (x >= 0 && x <= innerWidth) on++;
      }
      pr.remove();
      if (fix) el.style.position = '';
      if (on / 21 > 0.75 && on < 21) out.push(name + ' is cut by the side of the screen (' + Math.round(100 - on / 21 * 100) + '% of its top edge off screen)');
    }
    const vis = showing(el);
    if (vis === null) continue;
    if (vis > 0.97 && !(parseFloat(cs.borderBottomLeftRadius) > 2 && parseFloat(cs.borderBottomRightRadius) > 2))
      out.push(name + ' shows whole with a flat bottom');
    // Whole, or clearly its top part (0.78.2; Julian, 20 Dec 18:08): a phone that is nearly whole, its bottom hidden,
    // reads as a longer phone running out of sight. From its top to where it is cut or fades away, a phone shows 97% or
    // more of itself (whole) or 62% or less.
    if (vis > 0.62 && vis < 0.97)
      out.push(name + ' shows ' + Math.round(vis * 100) + '% of itself, which reads as a longer phone: show it whole or 60% at most');
  }
  st.remove();
  // Anything that shows an app on screen sits inside a drawn phone. Frames the app's own checks open off screen and
  // unseen are left out; the running app itself is the whole screen, not a picture of one. A card of the library on trial (?lib=1) shows one drawing
  // or number out of an app, cut to the card, and no phone (tests/lib2.py measures what is in it). The wait uncovers the page itself, with no phone
  // round it, and grows into the app (23 December 2026, tests/uncover.py).
  const seen = (e) => { const r = e.getBoundingClientRect(), cs = getComputedStyle(e);
    return r.width >= 16 && r.right > 0 && r.bottom > 0 && r.left < innerWidth && r.top < innerHeight && cs.visibility !== 'hidden' && parseFloat(cs.opacity) > 0; };
  for (const e of document.querySelectorAll('body *')) {
    if (e.offsetWidth < 16 || e.closest('[data-phone]')) continue;
    const pic = e.tagName === 'IFRAME' ? !e.closest('.ap-frame, .ap-wrap, .ap, .lb-shot, .lb-far, .un-stage, .un-over') : e.tagName === 'IMG' ? /\/gallery\//.test(e.src) : /\/gallery\//.test(getComputedStyle(e).backgroundImage);
    if (pic && seen(e)) out.push('an app picture outside a drawn phone: ' + e.tagName.toLowerCase() + '.' + e.className.toString().split(' ')[0]);
  }
  return out;
}"""

def phones_true(page, label):
    bad = page.evaluate(PHONES_JS)
    assert not bad, label + ': every drawn phone has an iPhone\'s shape: ' + '; '.join(bad[:5])

def previews_clear(page, label):
    phones_true(page, label)
    bad = page.evaluate(PREVIEW_JS)
    assert not bad, label + ': every preview starts near the top of its drawn screen: ' + str(bad[:4])
    bad = page.evaluate(CARDS_JS)
    assert not bad, label + ': a card\'s words stay clear of its phone, whole and balanced: ' + str(bad[:5])

def look_all(browser, tag, width, height, dark):
    """A look link of the ready-made apps (0.73.1): look=all puts every one in the library, from the app itself, in the
    order each was brought up to the calorie standard (Calories first), with its example content; demo=0 shows them as a
    new person sees them. Every card keeps its name on one line and its line under it whole: no dots, nothing pushed out."""
    ctx = browser.new_context(viewport={'width': width, 'height': height}, has_touch=True, is_mobile=True, device_scale_factor=2, color_scheme='dark' if dark else 'light')
    page = ctx.new_page()
    r = Run(page, tag + '-look-all')
    ok = lambda route, body='{"ok":true}': route.fulfill(status=200, content_type='application/json', headers={'access-control-allow-origin': '*'}, body=body)
    sent = []
    page.route('**/functions/v1/app-spike*', lambda route: (sent.append('spike'), ok(route, '{"ok":false}')))
    page.route('**/functions/v1/ai', lambda route: ok(route, json.dumps({'ok': True, 'key': True, 'ai': True})))
    page.route('**/functions/v1/net', lambda route: ok(route, '{"ok":false}'))
    page.route('**/functions/v1/keep', lambda route: (sent.append('keep'), ok(route)))
    page.route('**/*posthog.com/**', lambda route: (sent.append('posthog'), ok(route, '{}')))
    models = sorted(p.stem for p in (ROOT / 'kit' / 'models').glob('*.html') if not p.stem.endswith(('-v1', '-draw')))
    page.goto(f'http://127.0.0.1:{PORT}/index.html?i=test7&look=all')
    page.wait_for_selector('.h-bans', timeout=15000)
    page.wait_for_timeout(900)
    r.check('look link of every ready-made app', shot=True)
    previews_clear(page, 'library of every ready-made app')
    names = [e.inner_text() for e in page.locator('.h-ban-name').all()]
    assert len(names) == len(models), f'look=all should show all {len(models)} ready-made apps, got {len(names)}: {names}'
    assert names[:3] == ['Calories', 'Quit', 'Habits'], 'look=all should start with the calorie app, then quit and habits: ' + str(names[:3])
    fit = page.evaluate("""() => [...document.querySelectorAll('.h-ban')].map((b) => { const n = b.querySelector('.h-ban-name'), i = b.querySelector('.h-ban-idea');
      const line = parseFloat(getComputedStyle(n).lineHeight) || parseFloat(getComputedStyle(n).fontSize) * 1.1;
      const last = [...b.querySelectorAll('.h-ban-in > *')].reduce((m, e) => Math.max(m, e.getBoundingClientRect().bottom), 0);
      return [n.textContent, n.scrollHeight <= line * 1.4 && n.scrollWidth <= n.clientWidth + 1, !i || i.scrollHeight <= i.clientHeight + 1, Math.round(b.getBoundingClientRect().bottom - last)]; })""")
    bad = [f for f in fit if not f[1] or not f[2] or f[3] < 0]
    assert not bad, 'every card should keep its name on one line and its line whole, inside the card (0.73.1): ' + str(bad)
    page.locator('.h-ban').first.click()
    page.wait_for_selector('.ap-frame', timeout=8000); page.wait_for_timeout(1500)
    assert 'Calories' in page.locator('.ap-hb').inner_text(), 'the calorie app should open in the real frame'
    inner = page.frame_locator('.ap-frame')
    inner.locator('#ob').wait_for(state='attached', timeout=6000)
    assert not inner.locator('#ob').is_visible(), 'a ready-made app in look=all should open with its example content, not its first-run plan'
    r.check('look link ready-made app open', shot=True)
    page.goto(f'http://127.0.0.1:{PORT}/index.html?i=test7&look=calories,water&demo=0')
    page.wait_for_selector('.h-bans', timeout=15000)
    assert [e.inner_text() for e in page.locator('.h-ban-name').all()] == ['Calories', 'Water'], 'a look link can name ready-made apps, first at the top'
    # Make another's names are never cut (the design review, 18 December), whichever of the ideas they are: the row is rolled until every one
    # there is has come (it never ends, so until one comes again).
    for lib in ('calories,water', 'calories', 'habits,workouts'):
        if lib != 'calories,water':
            page.goto(f'http://127.0.0.1:{PORT}/index.html?i=test7&look={lib}&demo=0')
            page.wait_for_selector('.h-bans', timeout=15000)
        page.wait_for_timeout(700)
        previews_clear(page, 'library ' + lib + ' with Make another')
        for _ in range(30):
            keys = page.evaluate("() => { const l = document.querySelector('.h-next-list'); l.scrollLeft = l.scrollWidth; return [...l.children].map((e) => e.dataset.key); }")
            if len(set(keys)) < len(keys): break
            page.wait_for_timeout(120)
        assert len(set(keys)) < len(keys) and len(set(keys)) >= 20, f'Make another should hold every idea there is, and then begin again ({lib}): {len(keys)} cards, {len(set(keys))} ideas'
        cut = page.evaluate(NAMES_JS)
        assert not cut, f'every name under Make another should be whole, on one line and clear of the next ({lib}): ' + str(cut[:4])
    page.goto(f'http://127.0.0.1:{PORT}/index.html?i=test7&look=calories,water&demo=0')
    page.wait_for_selector('.h-bans', timeout=15000)
    page.locator('.h-ban').first.click()
    page.wait_for_selector('.ap-frame', timeout=8000); page.wait_for_timeout(1500)
    page.frame_locator('.ap-frame').locator('#ob').wait_for(state='visible', timeout=6000)
    page.goto(f'http://127.0.0.1:{PORT}/index.html?i=test7&look=calories#/start')
    page.wait_for_selector('.h-card-scr img', timeout=8000); page.wait_for_timeout(900)
    previews_clear(page, 'the first screen\'s examples')
    assert not sent, 'a look link of ready-made apps asks the server for nothing, and sends nothing to tracking or keep: ' + str(sent)
    ctx.close()

def idea_for_ai(page):
    """The first idea under Make another that is not one of our own apps. It may be further along than what is in the row to begin with, so the
    row is rolled as a finger rolls it until one has come (it never ends)."""
    ideas = page.locator('.h-next-item:not([data-key^="kit-"])')
    for _ in range(20):
        if ideas.count(): break
        page.evaluate("() => { const l = document.querySelector('.h-next-list'); l.scrollLeft = l.scrollWidth; }"); page.wait_for_timeout(150)
    return ideas.first

def pay_flow(browser, tag, width, height, dark):
    """The paywall (0.76, Julian's picks of 19 December): off everywhere, so a library with an app never shows it and a new
    build is never stopped; with ?pay=1 it shows once after the first app, page 1 then the plans as a switch (Yearly on,
    Monthly first), pretend buying, the done screen that never forces an app, the plan page and the cancel questions."""
    ctx = browser.new_context(viewport={'width': width, 'height': height}, has_touch=True, is_mobile=True, device_scale_factor=2, color_scheme='dark' if dark else 'light')
    page = ctx.new_page()
    r = Run(page, tag + '-pay')
    ok = lambda route, body='{"ok":true}': route.fulfill(status=200, content_type='application/json', headers={'access-control-allow-origin': '*'}, body=body)
    page.route('**/functions/v1/app-spike*', lambda route: ok(route, '{"ok":false}'))
    page.route('**/functions/v1/ai', lambda route: ok(route, json.dumps({'ok': True, 'key': True, 'ai': True})))
    page.route('**/functions/v1/net', lambda route: ok(route, '{"ok":false}'))
    page.route('**/functions/v1/keep', lambda route: ok(route))
    page.route('**/*posthog.com/**', lambda route: ok(route, '{}'))
    page.goto(f'http://127.0.0.1:{PORT}/index.html?i=test7&look=calories')
    page.wait_for_selector('.h-bans', timeout=15000); page.wait_for_timeout(1200)
    assert page.locator('.pw').count() == 0, 'with plans off, the library never shows the paywall'
    page.evaluate("location.hash = '#/make?k=x'"); page.wait_for_timeout(700)
    assert page.locator('.pw').count() == 0, 'with plans off, making another app is never stopped'
    page.evaluate("location.hash = '#/pay?w=more'"); page.wait_for_timeout(600)
    assert page.locator('.pw').count() == 0, 'with plans off, the paywall address shows nothing to buy'
    page.goto(f'http://127.0.0.1:{PORT}/index.html?i=test7&look=calories&pay=1')
    page.wait_for_selector('.pv.pv-a.pv-p1', timeout=8000)
    assert page.locator('.pw-first').count() == 0, 'behind the switch the first paywall is the suggestion, A (parked, 20 Dec)'
    page.evaluate("location.hash = '#/pay?w=more'"); page.wait_for_selector('.pv.pv-c.pv-p2', timeout=8000)
    page.goto(f'http://127.0.0.1:{PORT}/index.html?i=test7&look=calories&pay=1&v=0')
    page.wait_for_selector('.pw-first', timeout=8000); page.wait_for_timeout(500)
    r.check('paywall page 1 (their app)', shot=True)
    phones_true(page, 'paywall page 1')
    assert page.locator('.pw-hero .h-peek').count() == 1, 'page 1 shows their own app, big'
    assert page.locator('.pw-test').count() == 1, 'the pretend paywall says it is a test'
    page.click('text=See plans'); page.wait_for_selector('.pw-plans'); page.wait_for_timeout(500)
    tabs = [e.inner_text().split('\n')[0] for e in page.locator('.pw-switch button').all()]
    assert tabs == ['Monthly', 'Yearly'], 'monthly is seen first, yearly second: ' + str(tabs)
    assert page.locator('.pw-switch button.is-on').inner_text().startswith('Yearly'), 'yearly is on to start'
    price = page.locator('.pw-price').inner_text()
    assert '£39.99' in price and 'a day' in price, 'the billed price and the price a day show: ' + price
    big = page.evaluate("() => [parseFloat(getComputedStyle(document.querySelector('.pw-billed b')).fontSize), parseFloat(getComputedStyle(document.querySelector('.pw-per')).fontSize)]")
    assert big[0] > big[1] * 1.8, 'the billed price is the clearest price (Apple 3.1.2): ' + str(big)
    r.check('paywall plans, yearly', shot=True)
    page.locator('.pw-switch button').first.click(); page.wait_for_timeout(500)
    assert '£6.99' in page.locator('.pw-price').inner_text(), 'monthly shows its price'
    assert page.locator('.pw-perks li.is-off').count() >= 1 or page.locator('.pw-more').count() == 1, 'on monthly the yearly extras show locked'
    r.check('paywall plans, monthly', shot=True)
    page.locator('.pw-switch button').nth(1).click(); page.wait_for_timeout(300)
    # Making another app on the free plan: the plans, named after what they asked for; after paying, that wish first.
    page.evaluate("location.hash = '#/'"); page.wait_for_selector('.h-next-item', timeout=8000); page.wait_for_timeout(500)
    idea = idea_for_ai(page)  # one of our own opens at once
    words = idea.get_attribute('aria-label').removeprefix('Make: ').strip().lower()  # what is asked for; the card shows a shorter name
    idea.click(); page.wait_for_selector('.pw-plans', timeout=6000); page.wait_for_timeout(500)
    assert words in page.locator('.pw-wish').inner_text().lower(), 'the second-app paywall names what they asked for: ' + words
    r.check('paywall for a second app', shot=True)
    previews_clear(page, 'the second-app paywall')
    # Leaving by the phone's back gesture: one back is enough, and the wish never comes back later (the audit, 20 Dec).
    page.go_back(); page.wait_for_timeout(900)
    assert not page.evaluate('location.hash').startswith('#/pay'), 'one back leaves the paywall: ' + page.evaluate('location.hash')
    page.evaluate("location.hash = '#/pay?w=more'"); page.wait_for_selector('.pw-plans', timeout=6000); page.wait_for_timeout(400)
    assert page.locator('.pw-wish').count() == 0, 'a wish left behind by going back never names a later paywall'
    page.evaluate("location.hash = '#/'"); page.wait_for_selector('.h-next-item', timeout=8000); page.wait_for_timeout(500)
    idea = idea_for_ai(page)  # the row may have moved on since: what has been seen comes later (23 December 2026)
    words = idea.get_attribute('aria-label').removeprefix('Make: ').strip().lower()  # what is asked for; the card shows a shorter name
    idea.click(); page.wait_for_selector('.pw-plans', timeout=6000); page.wait_for_timeout(500)
    page.click('.pw-go'); page.wait_for_selector('.pw-done', timeout=6000); page.wait_for_timeout(600)
    assert page.locator('.pw-alt', has_text='Make something else').count() == 1, 'after paying, never forced: something else is offered'
    assert words.split()[0] in page.locator('.pw-go').inner_text().lower() or (len(re.sub(r'^(an?|the) ', '', words).split()) > 3 and page.locator('.pw-go').inner_text() == 'Make it'), 'after paying, what they asked for comes first: "' + words + '", and the button says "' + page.locator('.pw-go').inner_text() + '"'
    r.check('paywall after paying', shot=True)
    assert 'Yearly' in page.locator('.pw-title').inner_text()
    page.evaluate("location.hash = '#/you'"); page.wait_for_selector('.y2'); page.wait_for_timeout(400)
    assert 'Yearly' in page.locator('.y-row', has_text='Your plan').inner_text(), 'You shows the plan'
    page.locator('.y-row', has_text='Your plan').click(); page.wait_for_selector('.pw-page'); page.wait_for_timeout(400)
    r.check('plan page', shot=True)
    page.locator('.y-row', has_text='Cancel').click(); page.wait_for_timeout(400)
    assert page.locator('.pw-opt').count() == 4, 'cancelling asks why first'
    page.locator('.pw-opt').nth(3).click(); page.wait_for_timeout(400)
    how = page.locator('.k-sheet').inner_text()
    assert 'Apple handles the last step' in how and 'Cancel in Apple' not in how, 'the last step leads to Apple\'s own subscription page, never a Cancel in Apple button'
    assert page.locator('.k-sheet a.pw-cont').count() == 1, 'still saying no leads on to Apple\'s subscription page'
    r.check('cancel, how', shot=True)
    ctx.close()

def start_screen_checks(browser, tag, width, height, dark):
    """20 Dec 2026: on an iPhone the dictate button is never shown (it stops after a word there); the buttons under the
    box say what they are for; and no example picture on the first screen is squashed or stretched."""
    ua = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.2 Mobile/15E148 Safari/604.1'
    ctx = browser.new_context(viewport={'width': width, 'height': height}, has_touch=True, is_mobile=True, device_scale_factor=2, user_agent=ua, color_scheme='dark' if dark else 'light')
    ctx.add_init_script(DICT_STUB)
    page = ctx.new_page()
    r = Run(page, tag + '-start')
    ok = lambda route, body='{"ok":true}': route.fulfill(status=200, content_type='application/json', headers={'access-control-allow-origin': '*'}, body=body)
    page.route('**/functions/v1/**', lambda route: ok(route, '{"ok":false}'))
    page.route('**/functions/v1/ai', lambda route: ok(route, json.dumps({'ok': True, 'key': True, 'ai': True})))
    page.goto(f'http://127.0.0.1:{PORT}/index.html?i=test5')
    page.wait_for_selector('#app .scr'); answer_help(page); page.wait_for_timeout(400)
    page.evaluate("location.hash = '#/start'"); page.wait_for_selector('.h-box', timeout=6000); page.wait_for_timeout(900)
    assert page.get_by_role('button', name='Dictate').count() == 0, 'on an iPhone the dictate button is not shown (the keyboard microphone does it)'
    assert page.locator('.h-chips-say').inner_text().strip() == 'Or start with one of these', 'the four starts say what they are'
    page.locator('.h-box').fill('planner for school '); page.wait_for_timeout(200)
    assert page.locator('.h-chips-say').inner_text().strip() == 'Tap to add', 'the buttons after words say Tap to add'
    got = [c.inner_text().strip() for c in page.locator('.h-chip').all()]
    assert got == ['with my timetable', 'with homework due dates', 'with exam countdowns', 'for revision'], 'planner for school gets school things: ' + str(got)
    page.locator('.h-box').fill(''); page.wait_for_timeout(200)
    # Every example on the first screen, in proportion: none squashed or stretched at this width.
    bad = []
    for i in range(30):
        b = page.evaluate("""() => [...document.querySelectorAll('.h-card img')].map((im) => { const r = im.getBoundingClientRect(); if (!im.naturalWidth || r.width < 20 || !im.complete) return null; const fit = getComputedStyle(im).objectFit; if (fit === 'cover' || fit === 'contain') return null; const want = im.naturalWidth / im.naturalHeight, got = r.width / r.height; return Math.abs(got / want - 1) > 0.03 ? (im.closest('.h-card')?.dataset.key || '?') + ' ' + got.toFixed(3) + ' against ' + want.toFixed(3) : null; }).filter(Boolean)""")
        bad += [x for x in b if x not in bad]
        page.wait_for_timeout(350)
    assert not bad, 'example pictures out of proportion: ' + ', '.join(bad)
    r.check('first screen on an iPhone', shot=True)
    ctx.close()

def held_until_asked(browser, tag, width, height, dark):
    """The helping question comes after the first app (21 Dec 2026). Nothing is sent before it is answered, and a yes
    then sends what the first build would have kept: the wish, the journey and the app, whole."""
    ctx = browser.new_context(viewport={'width': width, 'height': height}, has_touch=True, is_mobile=True, device_scale_factor=2, color_scheme='dark' if dark else 'light')
    page = ctx.new_page()
    r = Run(page, tag + '-held')
    ok = lambda route, body='{"ok":true}': route.fulfill(status=200, content_type='application/json', headers={'access-control-allow-origin': '*'}, body=body)
    page.route('**/functions/v1/**', lambda route: ok(route, '{"ok":false}'))
    page.route('**/functions/v1/ai', lambda route: ok(route, json.dumps({'ok': True, 'key': True, 'ai': True})))
    kept = []
    page.route('**/functions/v1/keep', lambda route: (kept.append(json.loads(route.request.post_data or '{}')), ok(route)))
    seen, held = [], []
    page.route('**/functions/v1/make*', lambda route: fake_make(route, seen, held))
    page.goto(f'http://127.0.0.1:{PORT}/index.html?i=test5')
    page.wait_for_selector('#app .scr'); page.wait_for_timeout(500)
    assert not page.locator('.scr.help').count(), 'nothing should be asked before they have an app'
    answer_help(page, yes=True)
    page.locator('.h-box').fill('a tally counter for my press-ups'); page.wait_for_timeout(150)
    page.get_by_role('button', name='Make it').click(); page.wait_for_timeout(800)
    agree = page.get_by_role('button', name='Agree and carry on')
    if agree.count(): agree.click(); page.wait_for_timeout(400)
    for _ in range(60):
        page.wait_for_timeout(300)
        if page.locator('.ap-frame').count(): break
        if page.locator('.q-look:not(.jn-ghost)').count() and 'Pick its look' in r.text():
            if not page.locator('.q-look[aria-pressed=true]').count(): page.locator('.q-look').first.click()
            continue
        if page.locator('.q-none').count():
            page.locator('.q-none').first.click(); page.wait_for_timeout(120)
            nx = page.locator('.q-foot').get_by_role('button', name='Next')
            if nx.count(): nx.click()
            continue
        for lbl in ('Keep its own', 'Not now', 'Add later', 'Done'):
            b = page.get_by_role('button', name=lbl, exact=True)
            if b.count() and b.first.is_enabled(): b.first.click(); break
        if page.locator('.q-name').count(): page.locator('.q-name').first.click()
    assert page.locator('.ap-frame').count(), 'the first app should open: ' + r.text()[:200]
    page.wait_for_timeout(800)
    assert not kept, 'nothing may be sent before the helping question is answered: ' + str([k.get('kind') for k in kept])
    page.evaluate("location.hash = ''"); page.wait_for_timeout(2500)
    seen_q = json.loads(page.evaluate("sessionStorage.getItem('help-seen') || 'null'") or 'null')
    assert seen_q and 'you just made' in seen_q['t'], 'coming back to the library with an app should ask, naming the app just made'
    kinds = [k.get('kind') for k in kept]
    for kind in ('wish', 'journey', 'app'):
        assert kind in kinds, f'a yes should send what the first build held ({kind}): {kinds}'
    assert any('</html>' in (k.get('html') or '') for k in kept if k.get('kind') == 'app'), 'the held app should be sent whole, read from the phone'
    assert page.evaluate(STORE_JS + "return await get('keep-held'); }") is None, 'nothing should stay held after the yes'
    ctx.close()

def kind_questions(browser, tag, width, height, dark):
    """The questions depend on the kind of thing (20 Dec 2026, lib/kinds.ts): a named game gets no look, font or colour
    question and no look question of the AI's; a plain game no app look cards and one look question at most; an app the
    look cards, font and colour; and no question anywhere offers "Not sure yet"."""
    ctx = browser.new_context(viewport={'width': width, 'height': height}, has_touch=True, is_mobile=True, device_scale_factor=2, color_scheme='dark' if dark else 'light')
    page = ctx.new_page()
    r = Run(page, tag + '-kinds')
    ok = lambda route, body='{"ok":true}': route.fulfill(status=200, content_type='application/json', headers={'access-control-allow-origin': '*'}, body=body)
    page.route('**/functions/v1/**', lambda route: ok(route, '{"ok":false}'))
    page.route('**/functions/v1/ai', lambda route: ok(route, json.dumps({'ok': True, 'key': True, 'ai': True})))
    seen, held = [], []
    page.route('**/functions/v1/make*', lambda route: fake_make(route, seen, held))
    page.goto(f'http://127.0.0.1:{PORT}/index.html?i=test5')
    page.wait_for_selector('#app .scr')
    answer_help(page)
    page.wait_for_timeout(500)

    def journey(wish, other=False):
        page.evaluate("location.hash = '#/start'"); page.wait_for_selector('.h-box', timeout=6000)
        page.locator('.h-box').fill(wish); page.wait_for_timeout(200)
        page.get_by_role('button', name='Make it').click()
        page.wait_for_timeout(700)
        agree = page.get_by_role('button', name='Agree and carry on')
        if agree.count(): agree.click(); page.wait_for_timeout(300)
        page.wait_for_selector('.q-step', timeout=8000)
        heads, nones = [], set()
        for _ in range(80):
            page.wait_for_timeout(260)
            h = page.locator('.q-ask').first.inner_text().strip() if page.locator('.q-ask').count() else ''
            if h and (not heads or heads[-1] != h): heads.append(h)
            for b in page.locator('.q-none').all(): nones.add(b.inner_text().strip())
            # A choice's words are whole or not there, never cut in half (23 December 2026, six choices on a small iPhone)
            cut = page.evaluate("""() => [...document.querySelectorAll('.q-opts .q-opt')].flatMap((t) => { const r = t.getBoundingClientRect();
              return [...t.querySelectorAll('b,.jn-eg')].filter((x) => { const q = x.getBoundingClientRect(); return q.width > 2 && q.bottom > r.bottom - 5; }).map((x) => x.textContent.slice(0, 40)); })""")
            assert not cut, 'a choice whose words are cut in half: ' + str(cut)
            if h.startswith(('Building ', 'Opening ')) or page.locator('.ap-frame, .un').count(): break
            if h == 'Which one?':
                assert page.locator('.jn-which img, .jn-which image, .jn-which [style*="url("]').count() == 0, 'which one: names in words, never the apps\' pictures'
                r.check('which one', shot=True)
                page.locator('.q-opt' if not other else '.q-none').first.click(); continue
            if h == 'Pick its look' and page.locator('.q-look:not(.jn-ghost)').count():
                if not page.locator('.q-look[aria-pressed=true]').count(): page.locator('.q-look').first.click()
                continue
            if h == 'Pick its font': page.get_by_role('button', name='Keep its own').click(); continue
            assert h != 'Pick its colour', 'nobody is asked for a colour any more (Julian, 24 December 2026)'
            if h == 'Name it': page.locator('.q-name').first.click(); continue
            if page.locator('.q-none').count():
                page.locator('.q-none').first.click(); page.wait_for_timeout(120)
                nx = page.locator('.q-foot').get_by_role('button', name='Next')
                if nx.count(): nx.click()
                continue
            for lbl in ('Not now', 'Add later', 'Done'):
                b = page.locator('.q-foot').get_by_role('button', name=lbl)
                if b.count(): b.first.click(); break
        return heads, nones

    look_q = re.compile(r'\b(look|drawn)\b', re.I)
    h, n = journey('make me retro bowl')
    r.check('a named game, while it is made', shot=True)
    assert not any(x in h for x in ('Pick its look', 'Pick its font', 'Pick its colour')), 'a named game gets no look, font or colour question: ' + str(h)
    assert not any(look_q.search(x) for x in h), 'a named game gets none of the AI\'s look questions: ' + str(h)
    assert 'Which mode first?' in h and 'Name it' in h, 'a named game is still asked how it plays, and its name: ' + str(h)
    h, n2 = journey('a basketball game')
    assert not any(x in h for x in ('Pick its look', 'Pick its font', 'Pick its colour')), 'a game gets no app look cards, font or colour: ' + str(h)
    assert sum(1 for x in h if look_q.search(x)) == 1, 'a game is asked how it looks once at most: ' + str(h)
    # An app named to copy that two App Store apps share: asked which, in words; then built to that app, never the
    # hand-made recipe book its words sound like, with no look questions, and the app sent with the design step.
    h, _ = journey('neateat app for recipes')
    assert h[:1] == ['Which one?'], 'two apps with the name: which one is asked first: ' + str(h)
    assert not any(x in h for x in ('Pick its look', 'Pick its font', 'Pick its colour')), 'a named copy gets no look questions: ' + str(h)
    asks = [m for m in seen if m.get('kind') == 'ask' and 'neateat' in m.get('wish', '')]
    assert len(asks) == 2 and (asks[1].get('pick') or {}).get('id') == 111 and (asks[1].get('pick') or {}).get('cc') == 'us', 'the second ask carries their pick and its store: ' + str([a.get('pick') for a in asks])
    des = [m for m in seen if m.get('kind') == 'design' and 'neateat' in m.get('wish', '')]
    assert des and (des[-1].get('named') or {}).get('id') == 111 and (des[-1].get('named') or {}).get('cc') == 'us', 'the design step is sent the app they named (and is written, not the ready-made one): ' + str(des[-1].get('named') if des else None)
    cod = [m for m in seen if m.get('kind') == 'code' and 'neateat' in m.get('wish', '')]
    assert cod and (cod[-1].get('named') or {}).get('id') == 111, 'the code step is sent the app they named too'
    # "A different app": the first step runs again with no app named, and the build goes on as for any wish.
    before = len(seen)
    h, _ = journey('neateat app for recipes, not that one', other=True)
    asks = [m for m in seen[before:] if m.get('kind') == 'ask']
    assert len(asks) == 2 and (asks[1].get('pick') or {}).get('id') == 0, 'a different app asks again with no app picked: ' + str([a.get('pick') for a in asks])
    assert all(not m.get('named') for m in seen[before:] if m.get('kind') in ('design', 'code')), 'with a different app, nothing is sent as named'
    h, n3 = journey('a tally counter for my press-ups')
    assert 'Pick its look' in h and 'Pick its font' in h, 'an app still gets its look and font: ' + str(h)
    assert 'Not sure yet' not in (n | n2 | n3) and 'You choose' in (n | n2 | n3), 'no question offers "Not sure yet": ' + str(n | n2 | n3)
    # The wait while the code is written (Julian's pick B, 23 December): in the app's own colours, never a blank white page; their app big,
    # how far it really is, a bar for each step, and what they answered. No strip above it, no game and no drawn phone.
    h, _ = journey('a tally counter, hold the code')
    page.wait_for_selector('.jn-waiting .un-n number-flow', timeout=8000)
    page.wait_for_function("() => { const i = document.querySelector('.un-done iframe'); return i && +getComputedStyle(i.closest('.un-page') || i).opacity > .99; }", timeout=8000)
    r.check('the wait, in the app\'s colours', shot=True)
    w = page.evaluate("""() => { const j = document.querySelector('.jn-waiting'), un = j.querySelector('.un'), of = (s) => un.querySelector(s), box = (s) => { const e = of(s); return e ? e.getBoundingClientRect() : { width: 0, height: 0 }; };
      return { bg: getComputedStyle(j, '::before').backgroundColor, sheet: getComputedStyle(of('.un-sheet')).backgroundColor, head: of('h2').textContent, n: of('number-flow').value, words: of('.un-text').textContent.trim(), bars: un.querySelectorAll('.un-bars i').length, row: of('.un-what').textContent.trim(),
        page: Math.round(box('.un-win').width), high: Math.round(box('.un-win').height), over: [...document.querySelectorAll('.jn-waiting .kp, .jn-waiting [data-phone]')].filter((e) => e.getClientRects().length).length, strip: getComputedStyle(document.querySelector('.jn-strip')).display, stop: !!j.querySelector('.scr-top button'), w: innerWidth, h: innerHeight }; }""")
    assert w['head'].startswith('Making ') and w['words'] and w['row'] and w['strip'] == 'none' and w['stop'], 'the wait says what it makes and what is going in, with a way out and without the strip above: ' + str(w)
    assert not {'rgb(255, 255, 255)', 'rgba(0, 0, 0, 0)'} & {w['bg'], w['sheet']}, 'the wait takes the app\'s colours, never a plain page: ' + str(w)
    assert w['page'] >= w['w'] - 1 and w['high'] >= w['h'] * 0.24 and not w['over'], 'their app gets real room, from side to side, with nothing over it: ' + str(w)
    assert 0 < w['n'] < 95 and w['bars'] >= 3, 'it says how far it is, and has a bar for each step: ' + str(w)
    ctx.close()

# The clean spec for the paywall (project doc "Paywall visual research", 20 Dec 2026), measured on a cleaned version.
PV_JS = """() => {
  const root = document.querySelector('.pv'); if (!root) return ['no cleaned paywall on screen'];
  const out = [];
  const seen = (e) => { const r = e.getBoundingClientRect(); const s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.opacity !== '0'; };
  const texts = [...root.querySelectorAll('*')].filter((e) => seen(e) && [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()));
  const words = texts.filter((e) => !e.closest('.pv-legal, .pv-terms')).map((e) => [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join(' ')).join(' ').split(/\\s+/).filter((w) => /[a-z0-9£]/i.test(w));
  if (words.length > 40) out.push(words.length + ' words (40 at most): ' + words.join(' '));
  const sizes = new Set(texts.map((e) => getComputedStyle(e).fontSize));
  if (sizes.size > 5) out.push('text sizes ' + [...sizes].join(', ') + ' (five at most)');
  const weights = new Set(texts.map((e) => getComputedStyle(e).fontWeight));
  if (weights.size > 2) out.push('weights ' + [...weights].join(', ') + ' (two at most)');
  const coral = getComputedStyle(document.querySelector('.app')).getPropertyValue('--coral').trim();
  const c = document.createElement('i'); c.style.color = coral; document.body.appendChild(c); const cc = getComputedStyle(c).color; c.remove();
  for (const e of root.querySelectorAll('*')) { if (!seen(e)) continue; const s = getComputedStyle(e); if ((s.backgroundColor === cc || s.color === cc) && !e.matches('.pv-go, .pv-switch em, .pv-big em')) out.push('coral on ' + e.className); }
  if (root.scrollHeight > root.clientHeight + 1) out.push('the page scrolls by ' + (root.scrollHeight - root.clientHeight));
  const ok = [8, 12, 16, 24, 32, 40, 48];
  const st = root.querySelector('.pv-stack'), kids = [...(st ? st.children : [])].filter(seen);
  for (let i = 1; i < kids.length; i++) { const g = Math.round(kids[i].getBoundingClientRect().top - kids[i - 1].getBoundingClientRect().bottom); if (!ok.includes(g)) out.push('a gap of ' + g + ' (not on the 8-point scale)'); }
  const lefts = new Set([...root.querySelectorAll('.pv-h, .pv-sub, .pv-lines li, .pv-price, .pv-small, .pv-legal')].filter(seen).map((e) => Math.round(e.getBoundingClientRect().left)));
  if (lefts.size > 1) out.push('words on ' + lefts.size + ' left edges: ' + [...lefts].join(', '));
  // Apple 3.1.2: the renewal terms sit by the button wherever a plan can be bought; links are 44 points to tap.
  if (root.querySelector('.pv-go') && root.querySelector('.pv-switch, .pv-big') && !/[Rr]enews every (year|month) until you cancel/.test((root.querySelector('.pv-terms') || {}).textContent || '')) out.push('no renewal terms by the button');
  for (const a of root.querySelectorAll('.pv-legal a, .pv-legal button')) if (a.getBoundingClientRect().height < 44) out.push('a legal link under 44 points: ' + a.textContent);
  return out;
}"""

def pay_versions(browser, tag, width, height, dark):
    """The three paywalls of round 2 (?pay=1&v=a|b|c) each keep the spec on every screen, and their pictures keep their
    shape (Julian, 20 Dec: the deck's phones were stretched)."""
    ctx = browser.new_context(viewport={'width': width, 'height': height}, has_touch=True, is_mobile=True, device_scale_factor=2, color_scheme='dark' if dark else 'light')
    page = ctx.new_page()
    r = Run(page, tag + '-payv')
    ok = lambda route, body='{"ok":true}': route.fulfill(status=200, content_type='application/json', headers={'access-control-allow-origin': '*'}, body=body)
    page.route('**/functions/v1/**', lambda route: ok(route, '{"ok":false}'))
    page.route('**/functions/v1/ai', lambda route: ok(route, json.dumps({'ok': True, 'key': True, 'ai': True})))
    for v in 'abc':
        page.goto(f'http://127.0.0.1:{PORT}/index.html?i=test7&look=calories&pay=1&v={v}')
        page.wait_for_selector('.pv', timeout=8000); page.wait_for_timeout(700)
        def check(where):
            bad = page.evaluate(PV_JS)
            assert not bad, f'cleaned paywall {v}, {where}: ' + '; '.join(bad[:5])
            phones_true(page, f'cleaned paywall {v}, {where}')
            r.check(f'cleaned paywall {v}, {where}', shot=True)
        check('first')
        if v != 'c':
            # what they are safe from comes before any price (orders C6), then the plans with the 3-day trial on Yearly
            page.locator('.pv-go').click(); page.wait_for_selector('.pv-runup'); page.wait_for_timeout(500); check('run-up')
            assert 'No payment due now' in page.locator('.pv-runup').inner_text(), 'the run-up says nothing is due now'
            page.locator('.pv-go').click(); page.wait_for_selector('.pv-p2'); page.wait_for_timeout(500); check('plans')
            assert '3 days free' in page.locator('.pv-plansub').inner_text(), 'Yearly says it starts with 3 days free'
            page.locator('.pv-big button').first.click(); page.wait_for_timeout(400); check('monthly')
        page.evaluate("location.hash = '#/'"); page.wait_for_selector('.h-next-item', timeout=8000); page.wait_for_timeout(400)
        idea_for_ai(page).click(); page.wait_for_selector('.pv-p2', timeout=6000); page.wait_for_timeout(500); check('second app')
        page.locator('.pv-x').click(); page.wait_for_timeout(400)
        assert page.locator('.pv').count() == 0, 'the X leaves the paywall'
    ctx.close()

def phones_cases(browser):
    """The phone check itself, on made-up pages (the test review of 0.78.2): it must catch a phone that shows most of
    itself with its bottom hidden, however that is done (a sheet, a fade, a cover that lets taps through, a clear link
    laid over it, a tilt, one label across the middle, the screen's edge), and leave alone a whole phone, a phone's top
    part, a phone in a scrolled list, an invisible one, and a phone tucked behind another in a fan."""
    ph = 'position:absolute;width:100px;height:209.23px;border-radius:16px;background:#111;'
    base = '<html><body style="margin:0;width:390px;height:700px;position:relative;overflow:hidden;background:#fff">'
    sheet = '<div style="position:absolute;left:0;right:0;top:228px;bottom:0;background:#fff"></div>'
    cases = [
        ('a whole phone', base + f'<div data-phone class="ph" style="{ph}left:100px;top:50px"></div>', False),
        ('the top 55% cut by a card', base + f'<div style="position:absolute;left:50px;top:50px;width:250px;height:130px;overflow:hidden;background:#eee"><div data-phone class="ph" style="{ph}left:60px;top:15px"></div></div>', False),
        ('85% above a sheet', base + f'<div data-phone class="ph" style="{ph}left:100px;top:50px"></div>' + sheet, True),
        ('a whole phone faded out from 70%', base + f'<div style="position:absolute;left:0;top:0;width:390px;height:300px;-webkit-mask-image:linear-gradient(#000 190px, transparent 230px);mask-image:linear-gradient(#000 190px, transparent 230px)"><div data-phone class="ph" style="{ph}left:100px;top:40px"></div></div>', True),
        ('85% under a clear link', base + f'<div style="position:absolute;left:50px;top:50px;width:250px;height:178px;overflow:hidden;background:#eee"><div data-phone class="ph" style="{ph}left:60px;top:0"></div><a href="#" style="position:absolute;inset:0"></a></div>', True),
        ('a cover that lets taps through', base + f'<div data-phone class="ph" style="{ph}left:100px;top:50px"></div><div style="position:absolute;left:0;right:0;top:207px;height:200px;background:#fff;pointer-events:none"></div>', True),
        ('a whole phone tilted by rotate', base + f'<div data-phone class="ph" style="{ph}left:100px;top:150px;rotate:10deg"></div>', False),
        ('a whole phone in a rotated box', base + f'<div style="position:absolute;left:100px;top:150px;transform:rotate(-12deg)"><div data-phone class="ph" style="{ph}left:0;top:0"></div></div>', False),
        ('85% tilted 6 degrees', base + f'<div data-phone class="ph" style="{ph}left:100px;top:50px;transform:rotate(6deg)"></div><div style="position:absolute;left:0;right:0;top:232px;bottom:0;background:#fff"></div>', True),
        ('85% with a label across the middle', base + f'<div data-phone class="ph" style="{ph}left:100px;top:50px"></div><div style="position:absolute;left:135px;width:30px;top:165px;height:60px;background:#fff"></div>' + sheet, True),
        ('85% running off a screen that does not scroll', f'<html><body style="margin:0;width:390px;height:700px;overflow:hidden"><div data-phone class="ph" style="{ph}position:fixed;left:100px;top:522px"></div>', True),
        ('a phone in a scrolled list', base + f'<div style="position:absolute;left:0;top:0;width:390px;height:400px;overflow-y:auto"><div style="height:1200px;position:relative"><div data-phone class="ph" style="{ph}left:100px;top:300px"></div></div></div>', False),
        ('an invisible phone', base + f'<div data-phone class="ph" style="{ph}left:100px;top:50px;opacity:0"></div>' + sheet, False),
        ('a phone tucked behind another in a fan', base + f'<div data-phone class="ph" style="{ph}left:90px;top:100px;transform:rotate(-10deg) scale(.84);transform-origin:50% 100%"></div><div data-phone class="ph" style="{ph}left:145px;top:90px;background:#222"></div>', False),
        ('a tilted phone cut by the side of the screen', base + f'<div data-phone class="ph" style="{ph}left:300px;top:150px;transform:rotate(8deg)"></div>', True),
        ('an empty canvas over everything', base + f'<div data-phone class="ph" style="{ph}left:100px;top:50px"></div><canvas width="390" height="700" style="position:absolute;inset:0;pointer-events:none"></canvas>', False),
    ]
    page = browser.new_page(viewport={'width': 390, 'height': 700})
    for name, html, fault in cases:
        page.set_content(html)
        bad = page.evaluate(PHONES_JS)
        if bool(bad) != fault:
            problems.append(f'[phones] the phone check should {"catch" if fault else "pass"} {name}: got ' + (str(bad[:2]) if bad else 'nothing'))
    page.close()

def phones_sizes(browser, devices=None):
    """Every drawn phone at the sizes of real iPhones as well as the walk's two (the reviews of 0.78.2): an iPhone 17
    Pro (402 by 874, safe areas 62 and 34), an iPhone mini (375 by 812, 50 and 34), an iPhone 17 Pro Max (440 by 956,
    62 and 34), a common Android size (360 by 780) and a laptop window (1280 by 800, where the app is framed as a phone). On each: the library with two apps and with one (Make another under it), the
    first screen, the older paywall (v=0) and its second-app page, paywalls A, B and C with their plans and second-app
    pages, and the wait while an app is written. Every phone must be whole or show 62% of itself at most."""
    devices = devices or [('402x874', 402, 874, 62, 34, False), ('375x812', 375, 812, 50, 34, True), ('440x956', 440, 956, 62, 34, False), ('360x780', 360, 780, 24, 0, True), ('1280x800', 1280, 800, 0, 0, False)]
    ok = lambda route, body='{"ok":true,"key":"k","ai":true}': route.fulfill(status=200, content_type='application/json', headers={'access-control-allow-origin': '*'}, body=body)
    for tag, w, h, top, bot, dark in devices:
        ctx = browser.new_context(viewport={'width': w, 'height': h}, has_touch=True, is_mobile=True, device_scale_factor=1, color_scheme='dark' if dark else 'light')
        page = ctx.new_page()
        ctx.new_cdp_session(page).send('Emulation.setSafeAreaInsetsOverride', {'insets': {'top': top, 'bottom': bot, 'left': 0, 'right': 0}})
        page.route('**/functions/v1/**', lambda route: ok(route))
        page.route('**/*posthog.com/**', lambda route: ok(route, '{}'))
        def check(label):
            bad = page.evaluate(PHONES_JS)
            if bad: problems.append(f'[{tag}-phones] {label}: every drawn phone is whole or shows 62% of itself at most: ' + '; '.join(bad[:4]))
        try:
            for look in ('calories,water', 'shopping'):
                page.goto(f'http://127.0.0.1:{PORT}/index.html?owner=1&i=test7&look={look}')
                page.wait_for_selector('.h-bans', timeout=15000); page.wait_for_timeout(1500)
                check('library ' + look)
            page.evaluate("location.hash = '#/start'"); page.wait_for_selector('.h-show', timeout=8000); page.wait_for_timeout(1200)
            check('first screen')
            page.goto(f'http://127.0.0.1:{PORT}/index.html?i=test7&look=calories&pay=1&v=0')
            page.wait_for_selector('.pw-first', timeout=10000); page.wait_for_timeout(900)
            check('the older paywall')
            page.evaluate("location.hash = '#/'"); page.wait_for_selector('.h-next-item', timeout=8000); page.wait_for_timeout(500)
            idea_for_ai(page).click(); page.wait_for_selector('.pw-plans', timeout=8000); page.wait_for_timeout(900)
            check('the older second-app paywall')
            for v in 'abc':
                page.goto(f'http://127.0.0.1:{PORT}/index.html?i=test7&look=habits&pay=1&v={v}')
                page.wait_for_selector('.pv', timeout=10000); page.wait_for_timeout(1100)
                check(f'paywall {v}, first app')
                if v != 'c':
                    page.locator('.pv-go').click(); page.wait_for_selector('.pv-runup', timeout=8000); page.wait_for_timeout(1100)
                    check(f'paywall {v}, run-up')
                    page.locator('.pv-go').click(); page.wait_for_selector('.pv-p2', timeout=8000); page.wait_for_timeout(1100)
                    check(f'paywall {v}, plans')
                page.evaluate("location.hash = '#/'"); page.wait_for_selector('.h-next-item', timeout=8000); page.wait_for_timeout(500)
                idea_for_ai(page).click(); page.wait_for_selector('.pv-p2', timeout=8000); page.wait_for_timeout(1100)
                check(f'paywall {v}, second app')
            page.goto(f'http://127.0.0.1:{PORT}/index.html?pay=0')
            page.wait_for_timeout(300)
        except Exception as e:
            problems.append(f'[{tag}-phones] STOPPED: {type(e).__name__}: {str(e)[:300]}')
        ctx.close()
        # The wait, with the code step held so it stays on screen.
        ctx = browser.new_context(viewport={'width': w, 'height': h}, has_touch=True, is_mobile=True, device_scale_factor=1, color_scheme='dark' if dark else 'light')
        page = ctx.new_page()
        ctx.new_cdp_session(page).send('Emulation.setSafeAreaInsetsOverride', {'insets': {'top': top, 'bottom': bot, 'left': 0, 'right': 0}})
        page.route('**/functions/v1/**', lambda route: ok(route))
        page.route('**/*posthog.com/**', lambda route: ok(route, '{}'))
        held = []
        def mk(route):
            try: body = json.loads(route.request.post_data or '{}')
            except Exception: body = {}
            k = body.get('kind')
            txt = lambda d: route.fulfill(status=200, content_type='text/plain; charset=utf-8', headers={'access-control-allow-origin': '*'}, body=d)
            if k == 'ask': return txt(ASK_LINES)
            if k == 'design': return txt(design_doc('Tally'))
            held.append(route)
        page.route(re.compile(r'.*/functions/v1/make(-[a-d])?$'), mk)
        try:
            page.goto(f'http://127.0.0.1:{PORT}/index.html?owner=1&i=test7'); page.wait_for_timeout(1200)
            page.evaluate("location.hash = '#/make?k=' + Math.random().toString(36).slice(2)"); page.wait_for_timeout(600)
            page.locator('.mk-text').fill('a tally counter for my press-ups')
            page.get_by_role('button', name='Start building').click(); page.wait_for_timeout(600)
            if page.get_by_role('button', name='Agree and carry on').count(): page.get_by_role('button', name='Agree and carry on').click()
            for _ in range(40):
                page.wait_for_timeout(400)
                if page.locator('.jn-waiting .un').count(): break
                inp = page.locator('.jn input[type=text], .jn input:not([type])')
                if inp.count() and inp.first.is_visible() and not inp.first.input_value(): inp.first.fill('Sam')
                if page.locator('.q-look[aria-pressed=true]').count(): continue  # picked, and seen in the app for a moment
                if page.locator('.q-look:not(.jn-ghost)').count(): page.locator('.q-look:not(.jn-ghost)').first.click(); continue
                if page.locator('.q-none').count(): page.locator('.q-none').first.click(); continue
                for nm in ('Next', 'Not now', 'Add later', 'Done', 'Keep its own', 'Keep it'):
                    bb = page.get_by_role('button', name=nm, exact=True)
                    if bb.count() and bb.first.is_enabled(): bb.first.click(); break
            if not page.locator('.jn-waiting .un').count(): problems.append(f'[{tag}-phones] the wait never showed')
            else:
                page.wait_for_selector('.un-done iframe', state='attached', timeout=8000)
                page.wait_for_function("() => document.querySelectorAll('.un-bars i').length >= 3 && document.querySelector('.un-win').getBoundingClientRect().height > innerHeight * .2", timeout=8000)
                check('the wait')
                # No phone is drawn on it any more: their page stands from side to side, and the sheet under it is whole.
                bad = page.evaluate("() => { const a = document.querySelector('.app').getBoundingClientRect(), p = document.querySelector('.un-win').getBoundingClientRect(), s = document.querySelector('.un-sheet').getBoundingClientRect(), t = [...document.querySelectorAll('.un-what b, .un-text, .un-bars')].map((e) => e.getBoundingClientRect()); return [Math.abs(p.width - a.width) > 2 && 'the page is not from side to side', s.bottom > a.bottom + 1 && 'the sheet runs off the foot', t.some((r) => r.width && (r.left < a.left || r.right > a.right || r.bottom > a.bottom)) && 'words run off the screen'].filter(Boolean); }")
                if bad: problems.append(f'[{tag}-phones] the wait: ' + '; '.join(bad))
        except Exception as e:
            problems.append(f'[{tag}-phones] STOPPED in the wait: {type(e).__name__}: {str(e)[:300]}')
        for r in held:
            try: r.abort()
            except Exception: pass
        try: ctx.close()
        except Exception: pass

def iphone_first_run(browser):
    """An iPhone in Safari sees the 'home screen first' hint: it must still fit a small phone."""
    ua = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1'
    ctx = browser.new_context(viewport={'width': 375, 'height': 667}, has_touch=True, is_mobile=True, device_scale_factor=2, user_agent=ua)
    page = ctx.new_page()
    r = Run(page, 'iphone-375x667')
    ctx.route('**/functions/v1/ai', no_ai)
    page.goto(f'http://127.0.0.1:{PORT}/index.html?i=test2')
    page.wait_for_selector('#app .scr')
    answer_help(page)
    r.check('home first run on an iPhone')
    if '--preview' not in sys.argv:
        page.get_by_role('button', name='On an iPhone').click(); page.wait_for_timeout(250)
        r.check('home screen sheet')
    ctx.close()

def main():
    if not (DIST / 'index.html').exists():
        print('No build found. Run: npm run build'); sys.exit(2)
    httpd = serve()
    t0 = time.time()
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        sizes = [('390x700-light', 390, 700, False), ('375x667-dark', 375, 667, True)]
        if '--quick' in sys.argv: sizes = sizes[:1]
        for a in sys.argv:
            if a.startswith('--size='): sizes = [sizes[int(a[7:]) - 1]]  # a share of it, in the cloud (tests/part.sh)
        for tag, w, h, dark in sizes:
            only = [a for a in sys.argv if a.startswith('--only-')]
            try:
                if not only or '--only-main' in only: scenario(browser, tag, w, h, dark)
            except Exception as e:  # keep going so one break does not hide the others
                problems.append(f'[{tag}] STOPPED: {type(e).__name__}: {str(e)[:500]}')
            try:
                if not only or '--only-logs' in only: logs(browser, tag, w, h, dark)
            except Exception as e:
                problems.append(f'[{tag}-logs] STOPPED: {type(e).__name__}: {str(e)[:500]}')
            if '--preview' not in sys.argv:  # the preview build has live data switched off
                try:
                    if not only or '--only-live' in only: live_data(browser, tag, w, h, dark)
                except Exception as e:
                    problems.append(f'[{tag}-live] STOPPED: {type(e).__name__}: {str(e)[:500]}')
                try:
                    if not only or '--only-ai' in only: ai_builder(browser, tag, w, h, dark)
                except Exception as e:
                    problems.append(f'[{tag}-ai] STOPPED: {type(e).__name__}: {str(e)[:500]}')
                try:
                    if not only or '--only-ai' in only: look_link(browser, tag, w, h, dark)
                except Exception as e:
                    problems.append(f'[{tag}-look] STOPPED: {type(e).__name__}: {str(e)[:500]}')
                try:
                    if not only or '--only-ai' in only: look_all(browser, tag, w, h, dark)
                except Exception as e:
                    problems.append(f'[{tag}-look-all] STOPPED: {type(e).__name__}: {str(e)[:500]}')
                try:
                    if not only or '--only-ai' in only: kind_questions(browser, tag, w, h, dark)
                except Exception as e:
                    problems.append(f'[{tag}-kinds] STOPPED: {type(e).__name__}: {str(e)[:500]}')
                try:
                    if not only or '--only-ai' in only: held_until_asked(browser, tag, w, h, dark)
                except Exception as e:
                    problems.append(f'[{tag}-held] STOPPED: {type(e).__name__}: {str(e)[:500]}')
                try:
                    if not only or '--only-ai' in only: pay_versions(browser, tag, w, h, dark)
                except Exception as e:
                    problems.append(f'[{tag}-payv] STOPPED: {type(e).__name__}: {str(e)[:500]}')
                try:
                    if not only or '--only-ai' in only: start_screen_checks(browser, tag, w, h, dark)
                except Exception as e:
                    problems.append(f'[{tag}-startchk] STOPPED: {type(e).__name__}: {str(e)[:500]}')
                try:
                    if not only or '--only-ai' in only: pay_flow(browser, tag, w, h, dark)
                except Exception as e:
                    problems.append(f'[{tag}-pay] STOPPED: {type(e).__name__}: {str(e)[:500]}')
                try:
                    if not only or '--only-ai' in only: first_tips(browser, tag, w, h, dark)
                except Exception as e:
                    problems.append(f'[{tag}-tips] STOPPED: {type(e).__name__}: {str(e)[:500]}')
        if '--preview' not in sys.argv and (not [a for a in sys.argv if a.startswith('--only-')] or '--only-live' in sys.argv):
            try:
                phones_cases(browser)
                phones_sizes(browser)
            except Exception as e:
                problems.append(f'[phones] STOPPED: {type(e).__name__}: {str(e)[:300]}')
        try:
            iphone_first_run(browser)
        except Exception as e:
            problems.append(f'[iphone] STOPPED: {type(e).__name__}: {str(e)[:300]}')
        browser.close()
    httpd.shutdown()
    seen = set(); uniq = [x for x in problems if not (x in seen or seen.add(x))]
    print(f'{len(uniq)} problem(s) in {time.time() - t0:.0f}s')
    for x in uniq: print(' -', x)
    sys.exit(1 if uniq else 0)

if __name__ == '__main__':
    main()
