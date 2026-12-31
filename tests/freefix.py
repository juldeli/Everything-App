"""The one free fix, in reach while they try their first app (orders B, 21 December 2026; built on the 22nd): "Not quite right?" on the strip
over the app, one question, the app put right, and the try begun again on it. Tried in a browser with the shop and our server played by
tests/pay.py.

  python3 tests/freefix.py               everything (needs dist/; about four minutes on a quiet machine)
  python3 tests/freefix.py --only=NAME   parts whose name starts with this: strip, sheet, fixed, not, own, off, counted
  python3 tests/freefix.py --shots=DIR   pictures of the strip and the sheet as well
  BASE=/some/dist                        a build from before all this: with plans off, not one pixel may differ from it (part "off")"""
import base64, json, os, pathlib, re, sys, time

os.environ.setdefault('PORT', '9111')
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import looks as L  # noqa: E402
import pay  # noqa: E402
import plans2  # noqa: E402
import privacy  # noqa: E402
import ready  # noqa: E402

ROOT, SE, PRO, ONLY, SHOTS = ready.ROOT, ready.SE, ready.PRO, ready.ONLY, ready.SHOTS
say, fault, many = ready.say, ready.fault, plans2.many
BASE = os.environ.get('BASE')
PAGE = pay.WRITTEN
EGGS = '<<<<<<< SEARCH\n<h1 id="v">Egg timer</h1>\n=======\n<h1 id="v">Eggs</h1>\n>>>>>>> REPLACE\n'


def served(edit=EGGS, safe=True, hold=None):
    def answer(b):
        kind = b.get('kind')
        if kind == 'edit':
            if hold is not None: hold.append(b)
            return edit
        if kind == 'check': return json.dumps({'ok': True, 'safe': safe, 'why': '' if safe else 'harm'})
        return '<!--rewrite-->'
    return answer


def first(browser, size=PRO, dark=False, page=PAGE, at='t/app00', **k):
    """Somebody on their first made app, before any paywall."""
    p = pay.Phone(browser, size=size, dark=dark, seen=False, more={'app:app00': page, 'try-hint:app00': True, **k.pop('more', {})}, writer=k.pop('writer', served()), at=at, **k)
    p.page.wait_for_selector('.ap-frame')
    p.wait(900)
    return p


word = lambda p: re.sub(r'\s+', ' ', p.page.locator('.hb-change').evaluate("(b) => [...(b.children.length ? b.children : [b])].filter((e) => getComputedStyle(e).visibility !== 'hidden').map((e) => e.innerText).join(' ')")).strip()
WHERE = "() => Object.fromEntries(['.hb-name', '.hb-cap', '.hb-change', '.hb-gear', '.hb-home', '.ap-wrap'].map((s) => { const r = document.querySelector(s).getBoundingClientRect(); return [s, [r.left, r.top, r.width, r.height].map((x) => Math.round(x * 10) / 10)]; }))"


def fix(p, words='it should say Eggs', then=L.MADE):
    """Said in Customise, with the app above it. `then`: until this; the sheet is closed once the app is put right."""
    L.customise(p.page)
    L.say(p.page, words)
    if then:
        p.page.wait_for_function(then, timeout=30000)
        if then == L.MADE: L.close(p.page)


def shot(p, name, size, dark):
    if not SHOTS: return
    pathlib.Path(SHOTS).mkdir(parents=True, exist_ok=True)
    p.page.screenshot(path=f'{SHOTS}/{name} {size[0]}x{size[1]} {"dark" if dark else "light"}.png')


def part_strip(browser):
    """Three words, on the strip and not over the app, a finger's size, and nothing moves as they come or go."""
    js = ready.laws_js()
    for size in (SE, PRO):
        for dark in (False, True):
            tag = f'strip, {size[0]}{", dark" if dark else ""}'
            p = first(browser, size, dark)
            if word(p) != 'Not quite right?': fault(tag, f'the strip says "{word(p)}"')
            now = p.page.evaluate(WHERE)
            x, y, w, h = now['.hb-change']
            if y + h > now['.ap-wrap'][1]: fault(tag, 'the words lie over the app')
            tall = p.page.evaluate("([x, y]) => { let n = 0; for (let d = -30; d <= 30; d++) if (document.elementFromPoint(x, y + d)?.closest('.hb-change')) n++; return n; }", [x + w / 2, y + h / 2])
            if tall < 44 or w < 44: fault(tag, f'{w:g} by {tall}, under 44 points to tap')
            over = p.page.evaluate("() => { const b = document.querySelector('.hb-change').getBoundingClientRect(), r = document.createRange(); r.selectNodeContents(document.querySelector('.ff-say')); const t = r.getBoundingClientRect(); return [t.left - b.left, b.right - t.right, t.top - b.top, b.bottom - t.bottom]; }")
            if min(over) < 0: fault(tag, f'the words run out of their button: {over}')
            if p.page.get_by_role('button', name='Not quite right?', exact=True).count() != 1: fault(tag, 'somebody who cannot see it hears other words')
            p.page.evaluate(js)
            p.wait(80)
            laws = set(p.page.evaluate('() => window.__check()'))
            shot(p, 'the strip, with it', size, dark)
            p.done(tag)
            q = first(browser, size, dark, more={'plan-demo-changes': 1})
            if word(q) != 'Customise': fault(tag, f'with the fix used, the strip says "{word(q)}"')
            was = q.page.evaluate(WHERE)
            if was != now: fault(tag, f'something moved: {[(k, was[k], now[k]) for k in was if was[k] != now[k]]}')
            q.page.evaluate(js)
            q.wait(80)
            for f in laws - set(q.page.evaluate('() => window.__check()')): fault(tag, 'the laws: ' + f[:200])
            shot(q, 'the strip, before and after', size, dark)
            q.done(tag)
    say('strip: "Not quite right?" stands where Customise does, 44 points to tap, on two sizes, light and dark, and nothing moves by a tenth of a point')


def part_sheet(browser):
    ideas = PAGE.replace('<!-- NAME: Egg Timer', '<!-- IDEAS: a louder bell | a second egg -->\n<!-- NAME: Egg Timer')
    for size in (SE, PRO):
        for dark in (False, True):
            p = first(browser, size, dark, page=ideas)
            L.customise(p.page)
            if L.heading(p.page) != 'What is wrong?': fault('sheet', f'the question is: {L.heading(p.page)}')
            box = p.page.locator('.cu-box textarea')
            if (box.get_attribute('placeholder'), box.get_attribute('aria-label')) != ('Say what is wrong', 'What is wrong?'): fault('sheet', f'its box says "{box.get_attribute("placeholder")}", and "{box.get_attribute("aria-label")}" to somebody who cannot see it')
            if p.page.locator('.cu .aq-tile').count() or p.page.locator('.k-sheet').count(): fault('sheet', 'there is something else to choose from')
            shot(p, 'the sheet', size, dark)
            p.done('sheet')
    say('sheet: one question, "What is wrong?", and nothing else to choose from')


def part_fixed(browser):
    """Put right, it opens, the words are gone for good, and the try has begun again on the new one."""
    p = first(browser)
    f = p.page.query_selector('.ap-frame').content_frame()
    f.locator('#b').click()  # the ten seconds after a save have begun, and must not end the try of the app that comes after
    fix(p)
    if 'Eggs' not in p.store('app:app00'): return fault('fixed', 'the app was not put right')
    if word(p) != 'Customise': fault('fixed', f'after the fix the strip says "{word(p)}"')
    t = time.time()
    p.wait(11500)
    if 'pay' in p.hash(): return fault('fixed', f'the plans came {time.time() - t:.0f} seconds after the fix, from what was saved before it')
    if p.store('pay-demo-first'): fault('fixed', 'the first paywall counts as seen')
    p.page.query_selector('.ap-frame').content_frame().locator('#b').click()
    try: p.page.wait_for_function("() => location.hash.includes('w=first')", timeout=16000)
    except Exception: fault('fixed', 'after a save in the new version the plans do not come: the try did not begin again')
    p.open('t/app00')
    p.wait(600)
    p.done('fixed')
    # For good: opened again, still gone, and one more takes a plan.
    p = first(browser)
    fix(p)
    p.open('t/app00')
    p.page.wait_for_selector('.ap-frame')
    p.wait(700)
    if word(p) != 'Customise': fault('fixed', 'opened again, the words are back')
    fix(p, 'and again', then="() => location.hash.includes('w=fix')")
    p.done('fixed')
    say('fixed: once put right the words go for good, the try begins again on the new version, and one more change leads to the plans')


def part_not(browser):
    """A fix that does not fit, is turned down, is stopped or finds no signal is not used up."""
    lost = "() => [...document.querySelectorAll('.cu-make .k-empty')].some((e) => getComputedStyle(e).visibility === 'visible')"  # it says so on its own page, over the app
    for name, w in (('does not fit', served(edit='<<<<<<< SEARCH\nnot in it\n=======\nx\n>>>>>>> REPLACE\n')), ('is turned down', served(safe=False)), ('is refused', lambda b: {'ok': False, 'why': 'declined'})):
        p = first(browser, writer=w)
        try: fix(p, then=lost)
        except Exception as e: fault('not', f'{name}: {str(e)[:120]} {p.text()[:120]}')
        if p.store('plan-demo-changes'): fault('not', f'a fix that {name} is counted')
        p.go('t/app00')
        p.page.wait_for_selector('.ap-frame')
        p.wait(900)
        if word(p) != 'Not quite right?': fault('not', f'after a fix that {name} the strip says "{word(p)}"')
        p.done('not')
    p = first(browser)
    p.page.route(re.compile(r'/functions/v1/make'), lambda r: None)  # still being made: no answer at all (a busy AI is said to be busy, 30 December 2026)
    fix(p, then=None)
    p.page.wait_for_function("() => location.hash.includes('make')")
    p.page.locator('.cu-head [aria-label="Stop"]').click()
    L.made(p.page)
    if p.page.locator('.cu-box textarea').input_value() != 'it should say Eggs': fault('not', 'stopped, the words they said are gone from the box')
    L.close(p.page)
    if p.store('plan-demo-changes') or word(p) != 'Not quite right?': fault('not', 'a fix that was stopped is used up')
    p.page.unroute_all(behavior='ignoreErrors')
    p.done('not')
    say('not: a fix that does not fit, is turned down, refused or stopped leaves the words where they were')


def part_own(browser):
    """Where it is not: a second app, a ready-made one, after the first paywall, with a plan."""
    for name, k, at in (('a second app', {**many(2), 'app:app01': PAGE}, 't/app01'), ('a ready-made app', many(0, ('habits',)), 't/our00'), ('after the first paywall, one app kept', {'pay-demo-first': True}, 't/app00'), ('with a plan', {'plan-demo': {'tier': 'year', 'at': 1, 'demo': True}}, 't/app00')):
        p = pay.Phone(browser, seen=False, keep='one', more={'app:app00': PAGE, **k}, writer=served(), at=at)
        p.page.wait_for_selector('.ap-frame')
        p.wait(900)
        if word(p) != 'Customise': fault('own', f'{name}: the strip says "{word(p)}"')
        p.done('own')
    say('own: not on a second app, a ready-made one, after the first paywall or with a plan')


def part_off(browser):
    """With plans off the strip and the sheet are, to the pixel, what they were. (The old sheet itself, so with ?cust=0: Customise has a look of its own since.)"""
    if not BASE: return print('  left out: BASE is not given, a build from before this', flush=True)
    pay.serve(BASE, ready.PORT + 3)
    class Off(pay.Phone):
        def link(self, at=''): return '?i=test-link' + self.sw + ('#/' + at if at else '')
    pics, n = {}, 0
    for sw in ('&cust=0', '&cust=0&apple=1'):
        for size in (SE, PRO):
            for dark in (False, True):
                for which in ('was', 'now'):
                    old = ready.BASE
                    if which == 'was': ready.BASE = f'http://127.0.0.1:{ready.PORT + 3}/'
                    try:
                        p = Off(browser, size=size, dark=dark, seen=False, sw=sw, more={'app:app00': PAGE}, writer=served(), at='t/app00')
                        p.page.wait_for_selector('.ap-frame')
                        p.wait(1500)
                        a = p.page.screenshot(animations='disabled')
                        p.page.locator('.hb-change').click()
                        p.page.wait_for_selector('.k-sheet textarea')
                        p.wait(900)
                        b = p.page.screenshot(animations='disabled', caret='hide')
                        pics[which] = (a, b)
                        p.done('off')
                    finally: ready.BASE = old
                for i, what in enumerate(('the strip', 'the sheet')):
                    n += 1
                    if pics['was'][i] != pics['now'][i]: fault('off', f'{what} differs from before, {size[0]}{", dark" if dark else ""}{", App Store version" if "apple" in sw else ""}')
    say(f'off: {n} pictures with plans off, the same to the pixel as before')


def part_counted(browser):
    """Which of the three ends came, whether the fix was used and what came after: option ids, never words."""
    def heard(end):
        p = first(browser, more={'settings': {**pay.GROWN['settings'], 'track': True}})
        sent = []
        p.ctx.expose_function('__sent', lambda url, d: sent.append(privacy.opened(base64.b64decode(d))) if d and 'posthog.com' in url else None)
        p.ctx.add_init_script(privacy.LISTEN.replace('LIBRARY', json.dumps(privacy.library(ready.DIST))) + "Object.defineProperty(navigator, 'userAgent', { get: () => 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.7 Mobile/15E148 Safari/604.1' });")
        p.ctx.route(re.compile(r'posthog\.com'), lambda r: r.fulfill(status=200, content_type='application/json', headers=ready.OPEN, body=json.dumps(privacy.SWITCHES if re.search(r'/config$', r.request.url.split('?')[0]) or 'flags' in r.request.url else {'status': 1})))
        p.page.reload()
        p.page.wait_for_selector('.ap-frame')
        p.wait(1500)
        fixed = end != 'saved'
        if fixed: fix(p, 'my very secret words')
        if end == 'left': p.go('')
        else: p.page.query_selector('.ap-frame').content_frame().locator('#b').click()
        p.page.wait_for_function("() => location.hash.includes('w=first')", timeout=20000)
        p.wait(900)
        p.press('Not now')
        p.wait(6000)
        found = []
        def dig(x):
            if isinstance(x, dict):
                if isinstance(x.get('event'), str): found.append((x['event'], x.get('properties') or {}))
                for v in x.values(): dig(v)
            elif isinstance(x, list): [dig(v) for v in x]
        dig(sent)
        if not found: fault('counted', f'this measures nothing: {len(sent)} letters')
        for x in sent:
            t = json.dumps(x)
            if 'secret' in t: fault('counted', f'their words are counted: ...{t[max(0, t.index("secret") - 300):t.index("secret") + 60]}')
        p.done('counted')
        return [(e, {k: v for k, v in o.items() if k in ('how', 'fix', 'step', 'w')}) for e, o in found if e in ('try_end', 'try_fix', 'pay_not_now')]
    for end, want in (('saved', [('try_end', {'how': 'saved', 'fix': 0}), ('pay_not_now', {'w': 'first', 'fix': 0})]),
                      ('left', [('try_fix', {'step': 'open'}), ('try_fix', {'step': 'sent'}), ('try_fix', {'step': 'done'}), ('try_end', {'how': 'left', 'fix': 1}), ('pay_not_now', {'w': 'first', 'fix': 1})])):
        got = heard(end)
        if got != want: fault('counted', f'{end}: {got}, not {want}')
    say('counted: which end the try came to, whether the fix was used, and what came after, as ids and never their words')


PARTS = [('strip', part_strip), ('sheet', part_sheet), ('fixed', part_fixed), ('not', part_not), ('own', part_own), ('off', part_off), ('counted', part_counted)]

if __name__ == '__main__':
    plans2.PARTS, plans2.__file__ = PARTS, __file__
    plans2.main()
