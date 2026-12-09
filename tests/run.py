"""Walks the whole app at phone sizes and fails on anything that scrolls, clips or breaks.

  python3 tests/run.py            # build must exist in dist/ (npm run build)
  python3 tests/run.py --shots    # also save screenshots to tests/shots/
  python3 tests/run.py --only-main | --only-logs | --only-live   # one part of the walk
  PORT=8792 python3 tests/run.py --only-logs                  # a second run at the same time

It serves dist/ on a local port, then drives Chrome with Playwright.
"""
import http.server, json, os, re, socketserver, sys, threading, time, functools, pathlib
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
DIST = ROOT / ('dist-preview' if '--preview' in sys.argv else 'dist')
SHOTS = ROOT / 'tests' / 'shots'
WANT_SHOTS = '--shots' in sys.argv
PORT = int(os.environ.get('PORT', '8791'))  # set PORT to run parts side by side
problems = []
shot_n = [0]

class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass

def serve():
    handler = functools.partial(Quiet, directory=str(DIST))
    socketserver.TCPServer.allow_reuse_address = True
    httpd = socketserver.TCPServer(('127.0.0.1', PORT), handler)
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
    if (!vis(el)) continue;
    if (el.scrollHeight > el.clientHeight + 2) out.push('clipped: .' + el.className.split(' ')[0] + ' ' + el.scrollHeight + '>' + el.clientHeight);
    if (el.scrollWidth > el.clientWidth + 2) out.push('wide: .' + el.className.split(' ')[0] + ' ' + el.scrollWidth + '>' + el.clientWidth);
  }
  // Buttons whose own text does not fit inside them.
  for (const el of scope.querySelectorAll('.k-slab, .k-chip, .k-tab')) {
    if (!vis(el)) continue;
    if (el.scrollWidth > el.clientWidth + 2) out.push('text too wide in button: "' + (el.textContent || '').trim().slice(0, 30) + '"');
  }
  return out;
}
"""

class Run:
    def __init__(self, page, tag):
        self.page = page
        self.tag = tag
        self.errors = []
        page.on('console', lambda m: self.errors.append(m.text) if m.type == 'error' and 'favicon' not in m.text and 'Failed to load resource' not in m.text and 'ERR_' not in m.text else None)
        page.on('pageerror', lambda e: self.errors.append('PAGEERROR ' + str(e)))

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
        self.tap('Make my first tool') if p.get_by_role('button', name='Make my first tool').count() else self.tap('Make a tool', nth=0) if p.locator('.scr-foot').get_by_role('button', name='Make a tool').count() else None
        steps = 0
        seen_q = []
        while True:
            p.wait_for_timeout(330)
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
    page.goto(f'http://127.0.0.1:{PORT}/index.html?i=test1')
    page.wait_for_selector('#app .scr')
    r.check('home first run')

    # 1. Calorie tracker, every food path.
    n = r.build({**T('Food and drink', 'Calorie tracker'), 'aiming': 'Lose weight', 'daily target': '2,000', 'eye on': ['Protein', 'Carbs', 'Fat'],
                 'add food': ['common foods', 'packaged', 'Typing', 'photo'], 'meals': 'Breakfast', 'coming back': 'A streak', 'called': 'Fuel', 'face': 0, 'colour': 0, 'Light or dark': 'Match'}, 'calories', shots=('build',))
    assert n >= 11, f'calorie builder had only {n} steps'
    page.get_by_role('button', name='Add food').click(); page.wait_for_timeout(300)
    r.check('food sheet common')
    page.locator('.k-sheet .r-row').first.click(); page.wait_for_timeout(250)
    r.check('food portion')
    page.get_by_role('button', name='More').click()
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
    r.build({**ST('Flashcards'), 'learning': 'Humanities', 'which subject': 'Economics', 'ready-made': 'Micro', 'want to study': ['Flipping', 'Multiple'], 'new cards': '5 a day', 'coming back': 'A streak', 'called': 'Economics', 'face': 1, 'colour': 6, 'Light or dark': 'Match'}, 'cards')
    assert '5' in page.locator('.fc-due .big').inner_text(), 'should have 5 new cards due'
    page.locator('.fc-mode').first.click(); page.wait_for_timeout(350)
    r.check('flip front')
    page.locator('.fc-card').last.click(); page.wait_for_timeout(250)
    r.check('flip back')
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
    for _ in range(6):
        if page.locator('.fc-end').count(): break
        page.get_by_role('button', name='Knew it', exact=True).click(); page.wait_for_timeout(330)
    page.wait_for_selector('.fc-end', timeout=4000)
    r.check('flip end')
    page.get_by_role('button', name='Done').click(); page.wait_for_timeout(250)
    r.check('cards study after session')
    page.locator('.fc-mode').nth(1).click(); page.wait_for_timeout(350)
    r.check('choice question')
    page.locator('.fc-opt').first.click(); page.wait_for_timeout(250)
    r.check('choice answered')
    page.get_by_role('button', name='Stop').click(); page.wait_for_timeout(200)
    page.locator('.k-tab', has_text='Cards').click(); page.wait_for_timeout(250)
    r.check('cards decks')
    page.locator('.scr-body .r-row').first.click(); page.wait_for_timeout(300)
    r.check('deck sheet')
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
    page.get_by_role('button', name='Add a deck').click(); page.wait_for_timeout(250)
    r.check('new deck sheet')
    page.get_by_role('button', name='Close').click()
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
    page.goto(f'http://127.0.0.1:{PORT}/index.html?i=test3')
    page.wait_for_selector('#app .scr')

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
    page.goto(f'http://127.0.0.1:{PORT}/index.html?i=test4')
    page.wait_for_selector('#app .scr')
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
        page.get_by_role('button', name='Skip and save').click(); page.wait_for_timeout(450)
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
            page.get_by_role('button', name='Skip and save').click()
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
        page.get_by_role('button', name='Skip and save').click(); page.wait_for_timeout(450)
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
    page.get_by_role('button', name='Skip and save').click(); page.wait_for_timeout(600)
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

def iphone_first_run(browser):
    """An iPhone in Safari sees the 'home screen first' hint: it must still fit a small phone."""
    ua = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1'
    ctx = browser.new_context(viewport={'width': 375, 'height': 667}, has_touch=True, is_mobile=True, device_scale_factor=2, user_agent=ua)
    page = ctx.new_page()
    r = Run(page, 'iphone-375x667')
    page.goto(f'http://127.0.0.1:{PORT}/index.html?i=test2')
    page.wait_for_selector('#app .scr')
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
        for tag, w, h, dark in sizes:
            try:
                if '--only-live' not in sys.argv and '--only-logs' not in sys.argv: scenario(browser, tag, w, h, dark)
            except Exception as e:  # keep going so one break does not hide the others
                problems.append(f'[{tag}] STOPPED: {type(e).__name__}: {str(e)[:500]}')
            try:
                if '--only-live' not in sys.argv and '--only-main' not in sys.argv: logs(browser, tag, w, h, dark)
            except Exception as e:
                problems.append(f'[{tag}-logs] STOPPED: {type(e).__name__}: {str(e)[:500]}')
            if '--preview' not in sys.argv:  # the preview build has live data switched off
                try:
                    if '--only-logs' not in sys.argv and '--only-main' not in sys.argv: live_data(browser, tag, w, h, dark)
                except Exception as e:
                    problems.append(f'[{tag}-live] STOPPED: {type(e).__name__}: {str(e)[:500]}')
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
