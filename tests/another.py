#!/usr/bin/env python3
"""Make another, the list of every mini app and the way to the apps that open without us (23 December 2026), on the built iPhone app with
a finger, screen changes on, and our server stood in for (tests/ready.py). What Julian said is what is measured:

  row     "There's only three… that just doesn't make any sense": ten cards at least in a row, every swipe ends with a card 20 from the
          left, to a point, and the next one looking in at the right, to the last card; at two sizes, with 0, 1, 2, 3, 5 and 12 apps
  phones  the phone drawn on a card is an iPhone's shape, and whole or at most 60% of one, clear of its words and its button, at eight sizes
          and every number of rows (the checks of tests/run.py)
  tap     one of our own apps opens at once: no question, nothing sent, saved like any other; any other card starts its build, and no
          card says which is which
  gone    "Ready now" and the three lines: neither the buttons nor the words, on the first screen and in the library
  you     "All your mini apps" is one row in You in the App Store version, opens the list, and Back comes back to You
  where   the list of apps shows with no signal, under 13 and when the AI is refused, and there is no way to it otherwise

  VITE_NATIVE=1 npx vite build --outDir dist-ios && python3 tests/another.py          about two minutes
  python3 tests/another.py --engine=webkit      the iPhone's own engine
  python3 tests/another.py --only=row           one part     --shots=DIR  pictures, light and dark (--only=shots: those alone)
  IOS=/some/dist-ios DIST=/some/dist PORT=9431 python3 tests/another.py"""
import ast, os, re, sys

import library as L  # its libraries of our own apps
import ready
from ready import PRO, SE, fault, say

ONLY = [x for x in ready.ONLY.split(',') if x]
CHROME = ready.ENGINE == 'chromium'
SHOW = {'375': SE, '402': PRO}


class Phone(ready.Phone):
    """The phone of tests/ready.py with a finger, and with the browser's own mark of a test taken away, which turns the screen changes off."""

    def __init__(self, browser, size=SE, dark=False, ping='on', make='down', seed=None, address='', site='ios/'):
        self.ping, self.make, self.asked, self.held, self.wrong = ping, make, [], [], []
        self.ctx = browser.new_context(viewport={'width': size[0], 'height': size[1]}, color_scheme='dark' if dark else 'light', device_scale_factor=2, has_touch=True, is_mobile=CHROME)
        self.ctx.add_init_script("Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => undefined })")
        self.ctx.route(re.compile(r'^(?!' + re.escape(ready.BASE) + ')'), self.outside)
        self.ctx.route(ready.BASE + 'seed', lambda r: r.fulfill(status=200, content_type='text/html', body='<!doctype html><title>seed</title>'))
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


ROW = """() => { const l = document.querySelector('.h-next-list'); if (!l) return null; const W = innerWidth, list = l.getBoundingClientRect();
  const rows = getComputedStyle(l).gridTemplateRows.split(' ').length, c = [...l.children].map((e) => { const r = e.getBoundingClientRect(); return { key: e.dataset.key, x: r.left, r: r.right, y: Math.round(r.top) }; });
  const top = c.filter((e) => e.y === c[0].y); const at = top.reduce((a, b) => (Math.abs(b.x - 20) < Math.abs(a.x - 20) ? b : a));
  const next = top[top.indexOf(at) + 1];
  return { n: c.length, rows, across: top.length, keys: c.map((e) => e.key), words: [...l.querySelectorAll('.h-next-words')].map((e) => e.textContent), at: top.indexOf(at), x: Math.round(at.x * 10) / 10,
           peek: next ? Math.round(W - next.x) : null, whole: at.r <= W, y: list.top + 50, foot: Math.round(list.bottom), gap: Math.round(top[1].x - top[0].r) }; }"""


def people(n):
    return L.library(n) if n else {'settings': L.SETTINGS}


def part_row(browser):
    for tag, size in SHOW.items():
        for n in (0, 1, 2, 3, 5, 12):
            where = f'row {tag}, {n} apps'
            p = Phone(browser, size=size, seed=people(n))
            p.page.wait_for_selector('.h-bans .h-ban' if n else '.h-start .h-box', timeout=9000)
            p.page.wait_for_timeout(1300)
            r = p.page.evaluate(ROW)
            for _ in range(15):  # at rest: on a slow machine the cards are still finding their size after a second
                p.page.wait_for_timeout(300)
                was, r = r, p.page.evaluate(ROW)
                if was == r: break
            if n == 0 or n >= 5:  # no library, or no room under it: the list of their own apps scrolls instead
                if r: fault(where, f'{r["n"]} ideas where there is no room for any')
                p.done(where)
                continue
            if not r:
                if n < 3 or tag == '402': fault(where, 'no ideas under a short library')
                p.done(where)
                continue
            if r['across'] < 10 or r['n'] != r['across'] * r['rows']: fault(where, f'{r["across"]} in a row, {r["rows"]} rows, {r["n"]} cards')
            if len(set(r['keys'])) != r['n'] or len(set(r['words'])) != r['n']: fault(where, f'an idea twice: {r["words"]}')
            own = set(L.IDS[:n])
            twice = [k for k in r['keys'] if k.replace('kit-', '') in own]
            if twice: fault(where, f'they have {twice} already')
            room = p.page.evaluate("() => { const b = document.querySelector('.h-bans'), l = document.querySelector('.h-next-list').getBoundingClientRect(); return [b.scrollHeight - b.clientHeight, Math.round(b.getBoundingClientRect().bottom - l.bottom)]; }")
            if room[0] > 0: fault(where, f'the page scrolls by {room[0]}')
            if room[1] > 24: fault(where, f'{room[1]} left empty under the ideas')
            seen, last = {r['at']}, r
            if abs(r['x'] - 20) > 1: fault(where, f'the first card starts at {r["x"]}, not 20')
            # Linux's WebKit rolls the row like a mouse wheel and never lets it come to rest on a card. Only a finger does, and only Chrome can be given one here.
            if not CHROME:
                p.done(where)
                continue
            for i in range(r['across'] * 2):
                p.swipe(last['y'])
                now = p.page.evaluate(ROW)
                if abs(now['x'] - 20) > 1: fault(where, f'swipe {i + 1} ends with a card at {now["x"]}, not 20')
                if now['at'] <= last['at']: fault(where, f'swipe {i + 1} did not move on from card {last["at"] + 1}')
                if now['at'] < now['across'] - 1 and not (now['peek'] and 24 <= now['peek'] <= 160): fault(where, f'after swipe {i + 1} the next card shows {now["peek"]} points')
                if not now['whole']: fault(where, f'after swipe {i + 1} the card runs off the screen')
                seen.add(now['at'])
                last = now
                if now['at'] == now['across'] - 1 or now['at'] < 0: break
            if last['at'] != last['across'] - 1: fault(where, f'swiping ends at card {last["at"] + 1} of {last["across"]}')
            p.swipe(last['y'], 200)
            back = p.page.evaluate(ROW)
            if abs(back['x'] - 20) > 1 or back['at'] >= last['at']: fault(where, f'a swipe back ends with card {back["at"] + 1} at {back["x"]}')
            p.done(where)
            say(f'row: {tag}, {n} apps: {r["rows"]} rows of {r["across"]}, {len(seen) - 1} swipes to the last, every one at 20')


def part_phones(browser):
    """Two rows of 242 showed 64% of each phone, and 75% on the widest iPhone (the cloud, 23 December 2026): neither a phone nor its top half."""
    walk = ast.parse((ready.ROOT / 'tests/run.py').read_text())  # the checks that walk holds as text, so there is one of each
    looks = {k: next(ast.literal_eval(x.value) for x in walk.body if isinstance(x, ast.Assign) and getattr(x.targets[0], 'id', '') == k) for k in ('PHONES_JS', 'CARDS_JS', 'PREVIEW_JS')}
    share = """() => [...document.querySelectorAll('.h-next-phone')].map((e) => { const p = e.getBoundingClientRect(), c = e.closest('.h-next-item').getBoundingClientRect(), g = e.closest('.h-next-item').querySelector('.h-next-go').getBoundingClientRect(); return [Math.round((c.bottom - p.top) / p.height * 100), Math.round(p.left - g.right)]; })"""
    seen = []
    for size in ((375, 667), (390, 700), (360, 780), (390, 844), (402, 874), (430, 932), (440, 956), (820, 1180), (1280, 800)):
        for n in (1, 2, 3):
            where = f'phones {size[0]}x{size[1]}, {n} apps'
            p = Phone(browser, size=size, seed=people(n), **({} if size != (1280, 800) else {'site': '', 'address': '?i=test-link'}))
            p.page.wait_for_selector('.h-bans .h-ban', timeout=9000)
            p.page.wait_for_timeout(1500)
            if p.page.locator('.h-next-item').count():
                all_ = p.page.evaluate(share)
                for s, room in all_:
                    if s > 60: fault(where, f'{s}% of a phone shows on its card')
                    if room < 6: fault(where, f'a phone stands {room} from its button')
                    if s > 60 or room < 6: break
                for k, js in looks.items():
                    for x in p.page.evaluate(js)[:2]: fault(where, f'{k}: {x}')
                seen.append(f'{size[0]}x{size[1]} with {n}: {min(s for s, _ in all_)} to {max(s for s, _ in all_)}%')
                if ready.SHOTS and (size[0] in (375, 402, 440)): os.makedirs(ready.SHOTS, exist_ok=True); p.page.screenshot(path=f'{ready.SHOTS}/phones-{size[0]}-{n}.png')
            p.done(where)
    say('phones: how much of each shows: ' + ', '.join(seen))


def part_tap(browser):
    p = Phone(browser, size=SE, seed=people(1))
    p.page.wait_for_selector('.h-next-item', timeout=9000)
    p.page.wait_for_timeout(1500)
    cards = p.page.evaluate("() => [...document.querySelectorAll('.h-next-item')].map((e) => [e.dataset.key, e.innerText.replace(/\\s+/g, ' ')])")
    told = [w for _, w in cards if re.search(r'ready|hand|open', w, re.I)] or [w for _, w in cards if not w.endswith('Make it')]
    if told: fault('tap', f'a card says what sort it is: {told}')
    asked = len(p.ours())
    key = cards[0][0]
    if not key.startswith('kit-'): fault('tap', f'the first card, {key}, is not one of ours: nothing to try')
    p.finger('.h-next-item')
    p.opened('tap', key.replace('kit-', ''))
    p.page.wait_for_timeout(700)
    if len(p.ours()) != asked: fault('tap', f'opening one of ours asked our server: {p.ours()[asked:]}')
    if p.page.locator('.k-consent:visible, .jn-q:visible').count(): fault('tap', 'opening one of ours asks something')
    if len(p.store('tools')) != 2: fault('tap', f'{len(p.store("tools"))} apps saved after opening one more')
    p.done('tap')
    # With no signal at all, too.
    p = Phone(browser, size=SE, seed={**people(1), 'ai-last': {'code': 'app-ios', 'ok': True}}, ping='down')
    p.page.wait_for_selector('.h-next-item', timeout=12000)
    p.page.wait_for_timeout(1200)
    p.finger('.h-next-item')
    p.opened('tap, no signal')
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
        p.page.wait_for_timeout(1500)
        if '#/make' not in p.page.url or not p.page.locator('.k-consent').count(): fault('tap', f'a card for the AI leads to {p.page.url} with no question about Claude first')
    p.done('tap')
    say('tap: one of ours opens at once with nothing asked or sent, with no signal too; one for the AI starts its build')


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
                    top = p.page.locator('.h-top .h-lib').count()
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
            p.finger('.h-top .h-lib')
            p.page.wait_for_selector('.y-row', timeout=6000)
            if not site and 'apple' not in address:  # there the library is the list, and one more row pushed the last one off a small phone
                p.page.wait_for_timeout(700)
                if p.page.locator('.y-all').count(): fault(where, 'the row is on the web link too')
                last = p.page.locator('.you .y-danger').bounding_box()
                if tag == '375' and last['y'] + last['height'] > size[1]: fault(where, f'"Reset the app" ends at {last["y"] + last["height"]:.0f} of {size[1]}')
                p.done(where)
                continue
            p.page.wait_for_timeout(700)
            rows = p.page.locator('.y-row', has_text='All your mini apps')
            b = rows.first.bounding_box()
            if rows.count() != 1 or b['height'] < 44 or b['y'] + b['height'] > size[1]: fault(where, f'{rows.count()} rows, at {b}')
            p.finger('.y-all')
            p.page.wait_for_selector('.mi-row', timeout=6000)
            if p.page.locator('.mi-row').count() != 2: fault(where, 'the list does not hold every app')
            p.page.wait_for_timeout(700)
            p.finger('.mi-scr .scr-top button')
            try: p.page.wait_for_selector('.y-all', timeout=5000)
            except Exception: fault(where, f'Back from the list leads to {p.page.url}')
            p.done(where)
    say('you: "All your mini apps", one tap from You and two from the library, and Back comes back; not on the web link, where "Reset the app" stays on a small phone')


def part_where(browser):
    """The three cases, and only those."""
    wait = lambda p, sel, ms=12000: p.page.wait_for_selector(sel, timeout=ms)
    # 1. An AI that can be used: no way to the list on the first screen or in the library.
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
        if p.page.input_value('.rd-find input') != 'save money': fault(f'where, {ping}', 'their words did not come with them')
        p.page.click('.rd-clear')
        p.page.wait_for_timeout(300)
        if p.page.locator('.rd-list section .rd-row').count() != 32: fault(f'where, {ping}', f'{p.page.locator(".rd-list section .rd-row").count()} apps on the list')
        p.done('where')
    # 3. Under 13: the list is their first screen, and the library's button leads back to it.
    p = Phone(browser, seed={'settings': {**L.SETTINGS, 'age': 'u13'}})
    wait(p, '.rd-row')
    said = p.page.inner_text('.rd')
    if p.page.locator('.rd-row').count() != 26 or NOT_THERE.search(said): fault('where, under 13', f'{p.page.locator(".rd-row").count()} apps; {said[:120]!r}')
    p.done('where')
    # 4. "Not now" to the question about Claude: one tap on a start, the arrow, Not now, and there it is.
    p = Phone(browser, seed=people(0))
    wait(p, '.h-start .h-box')
    p.page.wait_for_timeout(900)
    p.finger('.h-chip:has-text("Planner")')
    p.page.wait_for_timeout(300)
    p.finger('.h-start .h-send')
    wait(p, '.k-consent')
    p.page.wait_for_timeout(700)
    p.finger('.k-consent button:has-text("Not now")')
    wait(p, '.rd-row')
    p.page.wait_for_timeout(700)
    if p.page.input_value('.rd-find input').strip() != 'planner' or NOT_THERE.search(p.page.inner_text('.rd')): fault('where, Not now', p.page.inner_text('.rd')[:120])
    asked = [u for u in p.ours() if re.search(r'/make', u)]
    if asked: fault('where, Not now', f'something was sent: {asked}')
    p.finger('.rd-row')
    p.opened('where, Not now')
    p.done('where, Not now')
    say('where: no way to the list while the AI works; there with no signal, full, off, blocked, under 13 and after "Not now", four taps from a first open')


def shots(browser, to):
    os.makedirs(to, exist_ok=True)
    for tag, size in SHOW.items():
        for dark in (False, True):
            for n in (0, 1, 2, 6):
                p = Phone(browser, size=size, dark=dark, seed=people(n))
                p.page.wait_for_selector('.h-bans .h-ban' if n else '.h-start .h-box', timeout=9000)
                p.page.wait_for_timeout(3000)
                p.page.screenshot(path=f'{to}/{tag}-{"dark" if dark else "light"}-{f"library-{n}" if n else "first"}.png')
                if n == 1 and not dark:
                    p.swipe(p.page.evaluate(ROW)['y'])
                    p.page.screenshot(path=f'{to}/{tag}-light-library-1-swiped.png')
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
            p.page.wait_for_selector('.y-all')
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
