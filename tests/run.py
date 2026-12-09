"""Walks the whole app at phone sizes and fails on anything that scrolls, clips or breaks.

  python3 tests/run.py            # build must exist in dist/ (npm run build)
  python3 tests/run.py --shots    # also save screenshots to tests/shots/

It serves dist/ on a local port, then drives Chrome with Playwright.
"""
import http.server, json, os, socketserver, sys, threading, time, functools, pathlib
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
DIST = ROOT / ('dist-preview' if '--preview' in sys.argv else 'dist')
SHOTS = ROOT / 'tests' / 'shots'
WANT_SHOTS = '--shots' in sys.argv
PORT = 8791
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
  for (const el of scope.querySelectorAll('.scr-body, .k-sheet-body, .k-sheet, .b-grid, .scr-foot, .tr-hero, .fc-home, .br-story, .hb-grid')) {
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
    n = r.build({'want to make': 'Food and body', 'tool?': 'Calorie tracker', 'aiming': 'Lose weight', 'daily target': '2,000', 'eye on': ['Protein', 'Carbs', 'Fat'],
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
    r.build({'want to make': 'Food and body', 'tool?': 'Water tracker', 'much a day': ('other', '1800'), 'drink from': ['A glass', 'A small bottle', 'A big bottle'], 'coming back': 'A plant', 'called': ('other', 'Wet stuff'), 'face': 1, 'colour': 5, 'Light or dark': 'Dark'}, 'water')
    page.locator('.tr-quick .k-slab').nth(1).click(); page.wait_for_timeout(200)
    page.locator('.tr-quick .k-slab').nth(2).click(); page.wait_for_timeout(200)
    page.locator('.tr-quick .k-slab').nth(2).click(); page.wait_for_timeout(1300)
    r.check('water target hit')
    assert 'Target hit' in r.text(), 'water should hit target'
    r.home()

    # 3. Habits.
    r.build({'want to make': 'Habits', 'tool?': 'Habit tracker', 'kind': 'Health', 'which ones': ['Work out', '8 hours', 'Stretch'], 'which days': 'Every day', 'coming back': 'week of dots', 'nudge': 'Morning', 'called': 'Habits', 'face': 2, 'colour': 3, 'Light or dark': 'Light'}, 'habits')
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
    r.build({'want to make': 'Study', 'tool?': 'Flashcards', 'learning': 'Humanities', 'which subject': 'Economics', 'ready-made': 'Micro', 'want to study': ['Flipping', 'Multiple'], 'new cards': '5 a day', 'coming back': 'A streak', 'called': 'Economics', 'face': 1, 'colour': 6, 'Light or dark': 'Match'}, 'cards')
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
    r.build({'want to make': 'Plans', 'tool?': 'To-do', 'sort': 'Today, soon', 'called': 'To do', 'face': 3, 'colour': 4, 'Light or dark': 'Match'}, 'todo')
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
    r.build({'want to make': 'Plans', 'tool?': 'Countdown', 'counting down': ('other', 'Driving test'), 'when is it': 'In a month', 'steps': 'No, just', 'called': 0, 'face': 0, 'colour': 1, 'Light or dark': 'Match'}, 'countdown')
    assert '30' in r.text() and 'Driving test' in r.text(), 'countdown text: ' + r.text()[:200]
    r.home()

    # 7. Spending by month with labels and notes.
    r.build({'want to make': 'Money', 'tool?': 'Spending', 'which money': 'Pounds', 'week or the month': 'month', 'how much': '£300', 'spend on': ['Food and drink', 'Going out', 'Transport', 'Shopping', 'Subscriptions', 'Bills', 'Gifts', 'Other'], 'called': 'Spending', 'face': 0, 'colour': 2, 'Light or dark': 'Match'}, 'spend')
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
    r.build({'want to make': 'Fitness', 'tool?': 'Weight log', 'kilos or pounds': 'Kilograms', 'heading': 'Down', 'how often': 'Every day', 'coming back': 'Nothing extra', 'called': 'Weight', 'face': 0, 'colour': 7, 'Light or dark': 'Match'}, 'weight')
    for val in ('82.4', '81.9'):
        page.get_by_role('button', name='Log it').click(); page.wait_for_timeout(250)
        for _ in range(6): page.locator('.k-sheet .k-key').last.click()
        keypad(page, val)
        page.locator('.k-sheet .k-slab.sz-lg').click(); page.wait_for_timeout(300)
    r.check('weight today')
    page.locator('.k-tab', has_text='Trend').click(); page.wait_for_timeout(250)
    r.check('weight trend')
    r.home()

    # 9. Something else entirely, typed at the first question.
    r.build({'want to make': ('other', 'Golf scores'), 'record each time': 'A number', 'measured in': 'points', 'target': 'No target', 'anything each time': ['A short note'], 'called': 0, 'face': 10, 'colour': 3, 'Light or dark': 'Match'}, 'custom golf')
    page.get_by_role('button', name='Log it').click(); page.wait_for_timeout(250)
    keypad(page, '84')
    page.get_by_role('button', name='Next').click(); page.wait_for_timeout(250)
    page.locator('.k-sheet input').fill('Windy back nine')
    page.locator('.k-sheet .k-slab.sz-lg').click(); page.wait_for_timeout(300)
    r.check('golf after entry')
    r.home()

    # 10. An asked-for tool that falls back to a simple tracker (a rating).
    r.build({'want to make': 'Habits', 'tool?': 'Sleep log', 'record each time': 'A rating', 'anything each time': [], 'called': 0, 'face': 1, 'colour': 6, 'Light or dark': 'Dark'}, 'ask sleep')
    page.get_by_role('button', name='Log it').click(); page.wait_for_timeout(250)
    r.check('rating sheet')
    page.locator('.k-sheet .k-key', has_text='4').click(); page.wait_for_timeout(300)
    r.check('rating logged')
    r.home()

    # 11. Brief (network is blocked here, so this checks the loading and failure states).
    r.build({'want to make': 'News', 'tool?': 'Daily brief', 'be in it': ['Weather', 'Top headlines', 'Tech', 'Football', 'Markets', 'On this day'], 'weather for': 'London', 'league': 'Premier', 'prices': ['Bitcoin', 'Pound to dollar'], 'how long': 'About a minute', 'go through': 'One at a time', 'want it': 'Morning', 'called': 'Brief', 'face': 0, 'colour': 2, 'Light or dark': 'Match'}, 'brief')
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
                scenario(browser, tag, w, h, dark)
            except Exception as e:  # keep going so one break does not hide the others
                problems.append(f'[{tag}] STOPPED: {type(e).__name__}: {str(e)[:500]}')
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
