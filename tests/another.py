#!/usr/bin/env python3
"""Make another, the library as the list of every mini app, and the way to the apps that open without us (23 December 2026), on the built iPhone app with
a finger, screen changes on, and our server stood in for (tests/ready.py). What Julian said is what is measured:

  row     "I don't see why it wouldn't be like basically infinite": every idea there is comes once before any comes again, then they go round
          in the same order, and thirty swipes find no end; every swipe ends with a card 20 from the left, to a point, and the next one
          looking in at the right; at two sizes, with 0, 1, 2, 3, 5 and 12 apps
  phones  one picture and one name on each card: no name is cut, on two lines, or runs into the card beside it, whichever idea it is, at
          nine sizes and every number of rows; and the phones on the app cards above it are whole or plainly a top half (tests/run.py)
  tap     one of our own apps opens at once: no question, nothing sent, saved like any other; any other card starts its build, and no
          card says which is which
  gone    "Ready now" and the three lines: neither the buttons nor the words, on the first screen and in the library
  you     the library is the list of every mini app: in the App Store version a finger that holds a card finds what it is, when it came, what it
          can use, and Report; You has no row for a list, there or on the web link, where the menu is as it was
  where   the list of apps shows with no signal, under 13 and when the AI is refused, and there is no way to it otherwise

  VITE_NATIVE=1 npx vite build --outDir dist-ios && python3 tests/another.py          about two minutes
  python3 tests/another.py --engine=webkit      the iPhone's own engine
  python3 tests/another.py --only=row           one part     --shots=DIR  pictures, light and dark (--only=shots: those alone)
  IOS=/some/dist-ios DIST=/some/dist PORT=9431 python3 tests/another.py"""
import allapps  # the whole list of our own apps, pressed open
import ast, os, pathlib, re, sys

import library as L  # its libraries of our own apps
import ready
from ready import PRO, SE, fault, say

ONLY = [x for x in ready.ONLY.split(',') if x]
CHROME = ready.ENGINE == 'chromium'
SHOW = {'375': SE, '402': PRO}


class Phone(ready.Phone):
    def looks(self, where):
        """One of ours, made as anything else is: its looks to pick from, at once."""
        try: self.page.wait_for_selector('.q-step:has-text("Pick its look")', timeout=8000)
        except Exception as e: fault(where, f'the looks did not come: {str(e)[:80]}')
        self.page.wait_for_timeout(500)  # timing: anything it sends would have gone by then

    def boxed(self, where):
        """The words of a card stand in the first screen's box, and nothing has begun."""
        try: self.page.wait_for_function("() => /start/.test(location.hash) && (document.querySelector('.h-start .h-box') || {}).value?.length > 5", timeout=8000)
        except Exception as e: fault(where, f'a card does not put its words in the box: {str(e)[:80]}')
        self.page.wait_for_timeout(900)  # timing: the box stands still, or the finger misses its arrow

    """The phone of tests/ready.py with a finger, and with the browser's own mark of a test taken away, which turns the screen changes off."""

    def __init__(self, browser, size=SE, dark=False, ping='on', make='down', seed=None, address='', site='ios/'):
        self.ping, self.make, self.asked, self.held, self.wrong = ping, make, [], [], []
        self.ctx = browser.new_context(viewport={'width': size[0], 'height': size[1]}, color_scheme='dark' if dark else 'light', device_scale_factor=2, has_touch=True, is_mobile=CHROME)
        self.ctx.add_init_script("Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => undefined })")
        self.ctx.route(re.compile(r'^(?!' + re.escape(ready.BASE) + ')'), self.outside)
        self.ctx.route(ready.BASE + 'seed', lambda r: r.fulfill(status=200, content_type='text/html', body='<!doctype html><title>seed</title>'))
        allapps.whole(self.ctx)
        self.page = self.ctx.new_page()
        self.page.on('pageerror', lambda e: self.wrong.append(str(e)[:200]))
        if seed is not None: self.put(seed)
        self.at = ready.BASE + site
        self.page.goto(self.at + address)

    def finger(self, sel, n=0):
        """A tap where the middle of it is, as a finger would."""
        at = self.page.locator(sel).nth(n)
        at.wait_for(state='visible', timeout=9000)
        b = at.bounding_box()
        self.page.touchscreen.tap(b['x'] + min(b['width'] / 2, self.page.viewport_size['width'] - b['x'] - 12 - (b['width'] / 2 if b['x'] < 0 else 0)), b['y'] + b['height'] / 2)

    def hold(self, sel, n=0):
        """A finger that stays on it for 600 ms. Playwright can only do that in Chromium; in WebKit it is the mouse's button."""
        b = self.page.locator(sel).nth(n).bounding_box()
        x, y = b['x'] + 60, b['y'] + b['height'] / 2
        if CHROME:
            s = self.ctx.new_cdp_session(self.page)
            s.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [{'x': x, 'y': y}]})
            self.page.wait_for_timeout(600)
            s.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []})
            s.detach()
        else:
            self.page.mouse.move(x, y)
            self.page.mouse.down()
            self.page.wait_for_timeout(600)
            self.page.mouse.up()
        self.page.wait_for_selector('.h-hold', timeout=3000)
        self.page.wait_for_timeout(700)

    def swipe(self, y, by=-200):
        """A finger drawn along the row. Playwright can only do that in Chromium; in WebKit the row is rolled by as much, which goes through
        the same scrolling and comes to rest by the same rule."""
        w = self.page.viewport_size['width']
        x = w * .8 if by < 0 else w * .2
        if CHROME:
            s = self.ctx.new_cdp_session(self.page)
            touch = lambda kind, at: s.send('Input.dispatchTouchEvent', {'type': kind, 'touchPoints': [] if at is None else [{'x': at, 'y': y}]})
            touch('touchStart', x)
            for k in range(1, 11):
                touch('touchMove', x + by * k / 10)
                self.page.wait_for_timeout(12)
            touch('touchEnd', None)
            s.detach()
        else:
            self.page.mouse.move(w / 2, y)
            for _ in range(8):
                self.page.mouse.wheel(-by / 8, 0)
                self.page.wait_for_timeout(16)
        # until it has come to rest
        was, same = None, 0
        for _ in range(60):
            self.page.wait_for_timeout(50)
            now = self.page.evaluate("() => document.querySelector('.h-next-list').scrollLeft")
            same = same + 1 if now == was else 0
            was = now
            if same >= 5: return


LIST32 = any("h-next-all" in f.read_text(errors="ignore") for f in pathlib.Path(os.environ.get("IOS", "dist-ios")).glob("assets/*.js"))  # src/config.ts: in this build or not
ROW = """() => { const l = document.querySelector('.h-next.is-plain'), b = document.querySelector('.h-bans'); if (!l) return null;
  const c = [...l.querySelectorAll('.h-next-item')], own = [...document.querySelectorAll('.h-bans .h-ban')].map((e) => e.getBoundingClientRect().bottom), all = l.querySelector('.h-next-all'), f = document.querySelector('.h-foot').getBoundingClientRect();
  const box = (e) => { const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)]; };
  const cut = (e) => { const g = document.createRange(), w = e.querySelector('.h-next-words'); g.selectNodeContents(w); return g.getBoundingClientRect().right > w.getBoundingClientRect().right + 0.5 || g.getClientRects().length > 1; };
  return { n: c.length, keys: c.map((e) => e.dataset.key), words: c.map((e) => e.querySelector('.h-next-words').textContent), boxes: c.map(box), cut: c.filter(cut).map((e) => e.textContent), icons: c.filter((e) => e.querySelector('svg')).length,
           pics: l.querySelectorAll('img, video').length + [...l.querySelectorAll('*')].filter((e) => getComputedStyle(e).backgroundImage !== 'none').length,
           colours: [...new Set(c.map((e) => getComputedStyle(e.querySelector('svg')).color + getComputedStyle(e).backgroundColor))].length,
           all: all ? [all.textContent.trim(), ...box(all)] : null, under: Math.max(...own), scroll: b.scrollHeight - b.clientHeight, foot: Math.round(f.top) }; }"""


def people(n):
    return L.library(n) if n else {'settings': L.SETTINGS}


def part_row(browser):
    """In the App Store version the ideas are a plain list: a small line icon and a name on each row, and the way to all of ours last. Apple read large coloured
    cards with product names on them as the front of a shop (30 December 2026)."""
    for tag, size in SHOW.items():
        for n in (0, 1, 2, 3, 5, 12):
            where = f'row {tag}, {n} apps'
            p = Phone(browser, size=size, seed=people(n))
            p.page.wait_for_selector('.h-bans .h-ban' if n else '.h-start .h-box', timeout=9000)
            p.page.wait_for_timeout(1300)
            r = p.page.evaluate(ROW) if n else None
            if n == 0:
                if p.page.locator('.h-next').count(): fault(where, 'ideas on the first screen')
                p.done(where)
                continue
            if not r and not LIST32: p.done(where); continue  # nothing left to offer, and this build has no line to all of ours
            if not r:
                fault(where, 'no ideas and no way to all of ours in the library')
                p.done(where)
                continue
            if r['pics']: fault(where, f'{r["pics"]} pictures among the ideas')
            if r['colours'] > 1: fault(where, 'the ideas have colours of their own')
            if r['icons'] != r['n']: fault(where, f'{r["icons"]} icons for {r["n"]} ideas')
            if r['n'] > 6 or (n == 1 and r['n'] < 2): fault(where, f'{r["n"]} ideas')
            text = p.page.inner_text('#app')
            if ('Ideas for you' in text) != (r['n'] > 0) or 'Make another' in text: fault(where, 'the ideas are not called "Ideas for you"')
            if len(set(r['keys'])) != r['n'] or len(set(r['words'])) != r['n']: fault(where, f'an idea twice: {r["words"]}')
            if r['cut']: fault(where, f'a name is cut or on two lines: {r["cut"]}')
            twice = [k for k in r['keys'] if k.replace('kit-', '') in set(L.IDS[:n])]
            if twice: fault(where, f'they have {twice} already')
            if any(b[3] - b[1] < 44 for b in r['boxes']) or (r['all'] and r['all'][4] - r['all'][2] < 44): fault(where, 'a row under 44 points')
            if not LIST32:
                if r['all']: fault(where, 'the way to all of ours is there in a build made without it')
                p.done(where)
                say(f'row: {tag}, {n} apps: {r["n"]} plain ideas')
                continue
            if not r['all'] or r['all'][0] != 'See all 32 tools': fault(where, f'the last row says {r["all"]}')
            elif r['n'] and r['all'][4] > r['foot'] + 1: fault(where, f'the way to all of ours ends at {r["all"][4]}, behind the bar at {r["foot"]}')
            if r['n'] and r['scroll'] > 0: fault(where, f'the page scrolls by {r["scroll"]}, for ideas nobody asked for')
            if ready.SHOTS: os.makedirs(ready.SHOTS, exist_ok=True); p.page.screenshot(path=f'{ready.SHOTS}/row-{tag}-{n}.png')
            p.page.locator('.h-next-all').scroll_into_view_if_needed()  # with five apps the page is longer than the phone
            p.page.wait_for_timeout(200)
            p.finger('.h-next-all')
            p.page.wait_for_selector('.rd-row', timeout=5000)
            p.page.wait_for_timeout(500)
            if p.page.locator('.rd-row').count() != 32: fault(where, f'"See all" shows {p.page.locator(".rd-row").count()} of 32')
            p.done(where)
            say(f'row: {tag}, {n} apps: {r["n"]} plain ideas, and all 32 one tap away')


def part_phones(browser):
    """On the web link, whose row still holds every idea there is. A name is on one line whatever the idea and however narrow its card (Julian's pick C of 23 December 2026, made simpler)."""
    walk = ast.parse((ready.ROOT / 'tests/run.py').read_text())  # the checks that walk holds as text, so there is one of each
    looks = {k: next(ast.literal_eval(x.value) for x in walk.body if isinstance(x, ast.Assign) and getattr(x.targets[0], 'id', '') == k) for k in ('NAMES_JS', 'PHONES_JS', 'CARDS_JS', 'PREVIEW_JS')}
    seen = []
    for size in ((375, 667), (390, 700), (360, 780), (390, 844), (402, 874), (430, 932), (440, 956), (820, 1180), (1280, 800)):
        for n in (1, 2, 3):
            where = f'phones {size[0]}x{size[1]}, {n} apps'
            p = Phone(browser, size=size, seed=people(n), site='', address='?i=test-link')
            p.page.wait_for_selector('.h-bans .h-ban', timeout=9000)
            p.page.wait_for_timeout(1500)
            if p.page.locator('.h-next-item').count():
                for k, js in looks.items():
                    for x in p.page.evaluate(js)[:2]: fault(where, f'{k}: {x}')
                if p.page.locator('.h-next-phone, .h-next-go').count(): fault(where, 'a phone or a button is back on the cards')
                # (On a wide window the app is a column: a card past its edge is never seen, and Safari's engine does not fetch its picture.)
                seen_ = "() => [...document.querySelectorAll('.h-next-item')].filter((e) => { const r = e.getBoundingClientRect(), i = e.querySelector('img'); return r.left < e.closest('.app').getBoundingClientRect().right && !(i && i.complete && i.naturalWidth > 1); }).length === 0"
                try: p.page.wait_for_function(seen_, timeout=9000)  # a crowded machine had not read them all from its disk after a second and a half
                except Exception: pass
                blank = p.page.evaluate("() => [...document.querySelectorAll('.h-next-item')].filter((e) => { const r = e.getBoundingClientRect(), i = e.querySelector('img'); return r.left < e.closest('.app').getBoundingClientRect().right && !(i && i.complete && i.naturalWidth > 1); }).map((e) => e.dataset.key)")
                if blank: fault(where, f'no picture for {blank}')
                if ready.SHOTS and (size[0] in (375, 402, 440)): os.makedirs(ready.SHOTS, exist_ok=True); p.page.screenshot(path=f'{ready.SHOTS}/phones-{size[0]}-{n}.png')
                # And every other idea there is: the row is rolled until the first comes again.
                for _ in range(30):
                    keys = p.page.evaluate("() => { const l = document.querySelector('.h-next-list'); l.scrollLeft = l.scrollWidth; return [...l.children].map((e) => e.dataset.key); }")
                    if len(set(keys)) < len(keys): break
                    p.page.wait_for_timeout(120)
                if len(set(keys)) == len(keys): fault(where, f'only {len(keys)} ideas could be read')
                for x in p.page.evaluate(looks['NAMES_JS'])[:3]: fault(where, x)
                seen.append(f'{size[0]}x{size[1]} with {n}: {len(set(keys))}')
            p.done(where)
    say('phones: every name whole, on one line and clear of the next; ideas read: ' + ', '.join(seen))


def part_tap(browser):
    p = Phone(browser, size=SE, seed=people(1))
    p.page.wait_for_selector('.h-next-item', timeout=9000)
    p.page.wait_for_timeout(1500)
    cards = p.page.evaluate("() => [...document.querySelectorAll('.h-next-item')].map((e) => [e.dataset.key, e.innerText.replace(/\\s+/g, ' ')])")
    told = [w for _, w in cards if re.search(r'ready|by hand|open|make it', w, re.I)]
    if told: fault('tap', f'a card says what sort it is: {told}')
    asked = len(p.ours())
    key = cards[0][0]
    if not key.startswith('kit-'): fault('tap', f'the first card, {key}, is not one of ours: nothing to try')
    p.finger('.h-next-item')
    p.boxed('tap')
    if len(p.store('tools')) != 1: fault('tap', 'a card made an app before anybody had said yes to it')
    p.finger('.h-start .h-send')
    p.looks('tap')
    if len(p.ours()) != asked: fault('tap', f'opening one of ours asked our server: {p.ours()[asked:]}')
    if p.page.locator('.k-consent:visible').count(): fault('tap', 'one of ours asks about Claude, and nothing goes to it')
    p.done('tap')
    # With no signal at all, too.
    p = Phone(browser, size=SE, seed={**people(1), 'ai-last': {'code': 'app-ios', 'ok': True}}, ping='down')
    p.page.wait_for_selector('.h-next-item', timeout=12000)
    p.page.wait_for_timeout(1200)
    p.finger('.h-next-item')
    p.boxed('tap, no signal')
    p.finger('.h-start .h-send')
    p.looks('tap, no signal')
    p.done('tap, no signal')
    # One the AI writes: its build starts, with its words.
    p = Phone(browser, size=PRO, seed=people(1))
    p.page.wait_for_selector('.h-next-item', timeout=9000)
    p.page.wait_for_timeout(1200)
    n = p.page.evaluate("() => [...document.querySelectorAll('.h-next-item')].findIndex((e) => !e.dataset.key.startsWith('kit-'))")
    if n < 0: fault('tap', 'no idea for the AI among the cards: nothing to try')
    else:
        p.page.locator('.h-next-item').nth(n).evaluate("(e) => e.scrollIntoView({ inline: 'start', block: 'nearest' })")
        p.page.wait_for_timeout(700)
        p.finger('.h-next-item', n)
        p.boxed('tap')
        p.finger('.h-start .h-send')
        p.page.wait_for_timeout(1900)
        if '#/make' not in p.page.url or not p.page.locator('.k-consent').count(): fault('tap', f'a card for the AI leads to {p.page.url} with no question about Claude first')
    p.done('tap')
    say('tap: a card puts its words in the box, to be added to (Julian, 1 January 2027); sent, one of ours goes straight to its looks with nothing sent, with no signal too, and one for the AI starts its build')


NOT_THERE = re.compile(r'ready now|ready.made', re.I)


def part_gone(browser):
    for tag, size in SHOW.items():
        for site, address in (('ios/', ''), ('', '?i=test-link'), ('', '?i=test-link&apple=1')):
            for n in (0, 1, 6):
                where = f'gone {tag} {site or address}, {n} apps'
                seed = people(n)
                p = Phone(browser, size=size, site=site, address=address, seed=seed)
                p.page.wait_for_selector('.h-bans .h-ban' if n else '.h-start .h-box', timeout=9000)
                p.page.wait_for_timeout(900)
                for screen in ('library', 'first') if n else ('first',):
                    if screen == 'first' and n:
                        p.finger('.h-brandbtn')
                        p.page.wait_for_selector('.h-start .h-box')
                        p.page.wait_for_timeout(900)
                    words = p.page.evaluate("() => document.querySelector('#app').innerText + ' ' + [...document.querySelectorAll('#app [aria-label], #app [title]')].map((e) => (e.getAttribute('aria-label') || '') + ' ' + (e.title || '')).join(' ')")
                    if NOT_THERE.search(words): fault(where, f'{screen}: still says "{NOT_THERE.search(words).group(0)}"')
                    if p.page.locator('.h-mine, .mg-ready, [aria-label="My mini apps"]').count(): fault(where, f'{screen}: an old button is still there')
                    top = p.page.locator('.h-top .h-lib:visible').count()
                    if top != (1 if screen == 'library' or n or site or 'apple' in address else 0): fault(where, f'{screen}: {top} buttons at the top right')
                p.done(where)
    say('gone: no "Ready now", no button with three lines, no words about ready-made apps, on the first screen or in the library')


def part_you(browser):
    for site, address in (('ios/', ''), ('', '?i=test-link&apple=1'), ('', '?i=test-link')):
        for tag, size in SHOW.items():
            where = f'you {tag} {site or address}'
            p = Phone(browser, size=size, site=site, address=address, seed=people(2))
            p.page.wait_for_selector('.h-ban', timeout=9000)
            p.page.wait_for_timeout(900)
            store = bool(site) or 'apple' in address
            names = p.page.evaluate("() => [...document.querySelectorAll('.h-ban')].map((e) => e.dataset.tid)")
            if len(names) != 2: fault(where, f'the library holds {names}')
            for i in range(2):
                p.hold('.h-ban', i)
                got = p.page.evaluate("() => ({ acts: [...document.querySelectorAll('.h-hold-act')].map((e) => e.textContent.trim()), said: (document.querySelector('.h-hold-facts') || {}).innerText || '' })")
                if got['acts'] != (['Open', 'Rename', 'Copy link', 'Report', 'Remove'] if store else ['Open', 'Rename', 'Remove']): fault(where, f'a held card offers {got["acts"]}')
                if store and not ('Added ' in got['said'] and 'Can keep ' in got['said']): fault(where, f'a held card says {got["said"]!r}')
                if not store and got['said']: fault(where, 'the web link’s menu has changed')
                if i == 0 and store:
                    p.finger('.h-hold-act', 3)
                    p.page.wait_for_selector('.k-sheet', timeout=5000)
                    p.page.wait_for_timeout(500)
                    if 'What is wrong with it?' not in p.page.inner_text('.k-sheet'): fault(where, 'Report does not open the report sheet')
                    p.finger('.k-sheet [aria-label="Close"]')
                    p.page.wait_for_selector('.k-sheet', state='detached', timeout=5000)
                else:
                    p.page.touchscreen.tap(size[0] / 2, 12)  # beside the buttons: the menu closes, and nothing opens
                    p.page.wait_for_selector('.h-hold', state='detached', timeout=5000)
                p.page.wait_for_timeout(400)
                if '#/t/' in p.page.url: fault(where, 'holding a card opened the app')
            p.finger('.h-top .h-lib')
            p.page.wait_for_selector('.y-row', timeout=6000)
            p.page.wait_for_timeout(700)
            if p.page.locator('.y-all').count() or 'mini apps' in p.page.inner_text('.y2'): fault(where, 'You has a row for a list of the mini apps')
            if not store:
                p.page.locator('.y2 .y-danger').scroll_into_view_if_needed(); last = p.page.locator('.y2 .y-danger').bounding_box()
                if tag == '375' and last['y'] + last['height'] > size[1]: fault(where, f'"Reset the app" ends at {last["y"] + last["height"]:.0f} of {size[1]}')
            p.done(where)
    say('you: a held card in the library says what the app is and can use, with Report, in the App Store version; no row for a list in You; the web link as it was, and "Reset the app" can be reached on a small phone')


def part_where(browser):
    """The three cases, and only those."""
    wait = lambda p, sel, ms=12000: p.page.wait_for_selector(sel, timeout=ms)
    # 1. An AI that can be used: nothing says it cannot, and no large way to the list. (The one quiet line, "See all 32 tools", is in part_row and tests/nogames.py.)
    for n in (0, 1):
        p = Phone(browser, seed=people(n))
        wait(p, '.h-ban' if n else '.h-start .h-box')
        p.page.wait_for_timeout(1500)
        if p.page.locator('.mg-list, .rd, .h-foot button:has-text("Add an app")').count(): fault('where', f'a way to the list with {n} apps and an AI that works')
        p.done('where')
    # 2. No signal, and our server saying no in each of its ways: a line says why and ends in the way there. Their words go with them.
    for ping in ('down', 'full', 'off', 'blocked'):
        p = Phone(browser, seed=people(0), ping=ping)
        wait(p, '.mg-line', 30000)
        p.page.wait_for_timeout(500)
        b = p.page.locator('.mg-list').bounding_box()
        if not b or b['height'] < 43.5 or b['x'] + b['width'] > SE[0] - 19: fault(f'where, {ping}', f'the way to the list is {b}')
        p.page.locator('.h-start .h-box').fill('save money')
        p.page.evaluate('() => document.activeElement.blur()')
        p.page.wait_for_timeout(400)
        p.finger('.mg-list')
        wait(p, '.rd-row')
        p.page.wait_for_timeout(700)
        said = p.page.inner_text('.rd')
        if NOT_THERE.search(said): fault(f'where, {ping}', f'the list says "{NOT_THERE.search(said).group(0)}"')
        if p.page.inner_text('.rd-said') != '“save money”': fault(f'where, {ping}', 'their words did not come with them')
        n = p.page.evaluate("() => new Set([...document.querySelectorAll('.rd-row[data-model]')].map((r) => r.dataset.model)).size")
        if n != 32: fault(f'where, {ping}', f'{n} apps on the list')
        p.done('where')
    # 3. Under 13: the list is their first screen, and the library's button leads back to it.
    p = Phone(browser, seed={'settings': {**L.SETTINGS, 'age': 'u13'}})
    wait(p, '.rd-row')
    said = p.page.inner_text('.rd')
    if p.page.locator('.rd-row[data-model]').count() != 26 or NOT_THERE.search(said): fault('where, under 13', f'{p.page.locator(".rd-row").count()} apps; {said[:120]!r}')
    p.done('where')
    # 4. "Not now" to the question about Claude: one tap on a start, the arrow, Not now, and there it is.
    p = Phone(browser, seed=people(0))
    wait(p, '.h-start .h-box')
    p.page.wait_for_timeout(900)
    p.finger('.h-start .h-box')  # the starts come once they are in the box
    p.page.wait_for_timeout(500)  # timing: why — the box slides up to the top first, and the starts with it
    p.finger('.h-chip:has-text("Planner")')
    p.page.wait_for_timeout(300)
    # and who it is for: the plain word alone opens our planner at once, and nobody is asked about Claude (since 0.99)
    p.page.locator('.h-start .h-box').press_sequentially(' for my dad')
    p.page.wait_for_function("[...document.querySelectorAll('.h-start .h-box')].some(function (b) { return (b.value || b.innerText || '').indexOf('for my dad') >= 0; })")
    p.finger('.h-start .h-send')
    wait(p, '.k-consent')
    p.page.wait_for_timeout(700)
    p.finger('.k-consent button:has-text("Not now")')
    wait(p, '.rd-row')
    p.page.wait_for_timeout(700)
    if not p.page.inner_text('.rd-said').startswith('“planner') or NOT_THERE.search(p.page.inner_text('.rd')): fault('where, Not now', p.page.inner_text('.rd')[:120])
    asked = [u for u in p.ours() if re.search(r'/make', u)]
    if asked: fault('where, Not now', f'something was sent: {asked}')
    p.finger('.rd-row')
    p.opened('where, Not now')
    p.done('where, Not now')
    say('where: no large way to the list while the AI works; there with no signal, full, off, blocked, under 13 and after "Not now", four taps from a first open')


def shots(browser, to):
    os.makedirs(to, exist_ok=True)
    for tag, size in SHOW.items():
        for dark in (False, True):
            for n in (0, 1, 2, 6):
                p = Phone(browser, size=size, dark=dark, seed=people(n))
                p.page.wait_for_selector('.h-bans .h-ban' if n else '.h-start .h-box', timeout=9000)
                p.page.wait_for_timeout(3000)
                p.page.screenshot(path=f'{to}/{tag}-{"dark" if dark else "light"}-{f"library-{n}" if n else "first"}.png')
                p.ctx.close()
            p = Phone(browser, size=size, dark=dark, seed=people(0), ping='down')
            p.page.wait_for_selector('.mg-list', timeout=30000)
            p.page.wait_for_timeout(900)
            p.page.screenshot(path=f'{to}/{tag}-{"dark" if dark else "light"}-first-no-signal.png')
            p.finger('.mg-list')
            p.page.wait_for_selector('.rd-row')
            p.page.wait_for_timeout(900)
            p.page.screenshot(path=f'{to}/{tag}-{"dark" if dark else "light"}-list.png')
            p.ctx.close()
            p = Phone(browser, size=size, dark=dark, seed=people(2), address='#/you')
            p.page.wait_for_selector('.y-row')
            p.page.wait_for_timeout(900)
            p.page.screenshot(path=f'{to}/{tag}-{"dark" if dark else "light"}-you.png')
            p.ctx.close()
    say(f'pictures in {to}')


def main():
    from playwright.sync_api import sync_playwright
    ready.serve()
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path='/usr/bin/google-chrome' if os.path.exists('/usr/bin/google-chrome') else None, args=['--no-sandbox']) if CHROME else pw.webkit.launch()
        for name, part in [('row', part_row), ('phones', part_phones), ('tap', part_tap), ('gone', part_gone), ('you', part_you), ('where', part_where)]:
            if ONLY and name not in ONLY: continue
            try: part(browser)
            except Exception as e: fault(name, 'stopped: ' + ' '.join(str(e).split())[:500])
        if ready.SHOTS and (not ONLY or 'shots' in ONLY): shots(browser, ready.SHOTS)
        browser.close()
    print(f'\n{len(ready.bad)} faults')
    sys.exit(1 if ready.bad else 0)


if __name__ == '__main__':
    main()
