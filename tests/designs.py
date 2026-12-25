"""The finished designs (25 December 2026; src/lib/designs.ts, kit/plan/designs). `python3 tests/plan.py --set=designs` opens, measures and taps them.
This holds each to the sizes taken from the app it follows, so a later change cannot let one drift, and walks the link Julian judges them on.

  python3 tests/designs.py                  needs a build in dist (or DIST=)
  python3 tests/designs.py --engine=webkit

  sizes  each part is as wide, high and round as in the app it follows, within a point or two, and none is missing
  faulty the same measuring finds a part made ten points bigger, so it does measure
  link   ?designs=1 shows every one, finished, in a row; the one picked opens, works, and is not kept on the phone"""
import functools, http.server, os, re, sys, threading
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DIST = os.environ.get('DIST', os.path.join(ROOT, 'dist'))
PORT = int(os.environ.get('DESIGNS_PORT', '8836'))
arg = {a.split('=')[0]: a.split('=', 1)[1] if '=' in a else '1' for a in sys.argv[1:]}
problems = []
# What is measured, on a phone 390 wide: the part, then its width, height, corner and the size of its words; None is not held.
# Rooms and Today: Planta. Big photos: Hotels.com. Shelf: Libby. One number: Rocket Money. The five after them say theirs (sizes: docs/notes/making-apps.md, "The finished designs").
SIZES = {
    'rooms': [('.dg-m', 336, None, None, None), ('.dg-seg', 336, 44, 22, None), ('.ui-fab', 44, 44, 22, None)],
    # its flat first screen is measured by tests/plan.py; on this link it stands in front of the lit table, after another app's third picture (scene 370, rows 79)
    'today': [('.sc-touch', 390, 359, None, None), ('.sc-now', 356, None, 21, None), ('.sc-row', 356, 79, 21, None), ('.sc-h', None, None, None, 21)],
    'cards': [('.dg-cd', 346, None, None, None)],
    'shelf': [('.dg-act', None, 36, 18, 15), ('.dg-h1', None, None, None, 33)],
    'number': [('.dg-big', 356, None, 24, None), ('.dg-n strong', None, None, None, 34), ('.dg-ch', None, 91, None, None), ('.dg-rg', 324, 44, None, None), ('.dg-wd', 38, 38, 19, None)],
    # Habit Tracker, Microsoft To Do, Daylio, GameChanger and StepsApp (their margins of 8 and 12 are our 16)
    'habits': [('.dg-hb', 356, None, 16, None), ('.dg-hp span', 34, 34, None, None), ('.dg-wk i', 36, 36, None, 14)],
    'list': [('.dg-tk', 358, 58, 9, None), ('.dg-tn', None, None, None, 17), ('.dg-addb', 358, 56, 28, None)],
    'entries': [('.dg-en', 358, None, 16, None), ('.dg-ec > b', None, None, None, 22)],
    'results': [('.dg-gm', 390, None, None, None), ('.dg-tm > span', 70, 70, None, None), ('.dg-gm > i', 24, 24, None, 13)],
    'bigring': [('.dg-rn', 287, 287, None, None), ('.dg-rn strong', None, None, None, 58), ('.dg-radd', 350, 50, 25, 17)],
}

WORKS = {
    'habits': ('one more glass of water', '.dg-hp', "()=>/^6 of 8/.test(document.querySelector('.dg-ht small').innerText)"),
    'list': ('ticking a thing off', '.dg-tk .dg-o', "()=>document.querySelectorAll('.dg-tk.is-done').length===4"),
    'bigring': ('the button that adds', '.dg-radd', "()=>!!document.querySelector('.ui-sheet.is-open')"),
}


def bad(where, what):
    problems.append(f'{where}: {what}')
    print('   x', f'{where}: {what}'[:260], flush=True)


MEASURE = """(sel)=>{const e=[...document.querySelectorAll(sel)].find(x=>x.offsetWidth);if(!e)return null;const c=getComputedStyle(e);
  return [e.offsetWidth,e.offsetHeight,Math.min(parseFloat(c.borderTopLeftRadius)*(/%/.test(c.borderTopLeftRadius)?e.offsetWidth/100:1),e.offsetHeight/2),parseFloat(c.fontSize)]}"""


def seen(f, sel):
    try:
        return f.evaluate("(s)=>innerWidth>=370&&!!document.querySelector(s)&&!document.documentElement.hasAttribute('data-still')", sel)
    except Exception:
        return False


LAWS = '()=>{' + re.search(r'export const LAWS_JS = String\.raw`(.*?)`;\s*$', open(os.path.join(ROOT, 'src/lib/laws.ts')).read(), re.S | re.M).group(1) + '\nwindow.lawsCheck=lawsCheck;}'


def ready(f):
    try:  # the row's small copies go away while the app comes in
        return f.evaluate("()=>innerWidth>=380&&!!window.PLAN&&!!document.querySelector('[data-part=\"body\"] *')&&!document.documentElement.hasAttribute('data-still')")
    except Exception:
        return False


def measure(fr, name, say=True):
    n = 0
    for sel, *want in SIZES[name]:
        got = fr.evaluate(MEASURE, sel)
        if not got:
            n += 1
            say and bad(name, f'{sel} is not there')
            continue
        for what, w, g in zip(('width', 'height', 'corner', 'words'), want, got):
            if w is not None and abs(w - g) > 2:
                n += 1
                say and bad(name, f'{sel} {what} is {g:.0f}, and {w} in the app it follows')
    return n


def main():
    H = functools.partial(type('H', (http.server.SimpleHTTPRequestHandler,), {'log_message': lambda *a: None, 'end_headers': lambda s: (s.send_header('access-control-allow-origin', '*'), http.server.SimpleHTTPRequestHandler.end_headers(s))[1]}), directory=DIST)
    threading.Thread(target=http.server.ThreadingHTTPServer(('127.0.0.1', PORT), H).serve_forever, daemon=True).start()
    with sync_playwright() as p:
        b = getattr(p, arg.get('--engine', 'chromium')).launch()
        ctx = b.new_context(viewport={'width': 390, 'height': 844})
        pg = ctx.new_page()
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        pg.goto(f'http://127.0.0.1:{PORT}/index.html?designs=1')
        pg.locator('.ds-card').first.wait_for(timeout=20000)
        names = pg.eval_on_selector_all('.ds-card', 'l=>l.map(x=>x.getAttribute("aria-label"))')
        if len(names) != 12:
            bad('link', f'{len(names)} looks in the row, not 12: {names}')
        pg.locator('.ds-card').nth(11).scroll_into_view_if_needed()
        for name, say in [('rooms', 'Rooms'), ('today', 'Today'), ('cards', 'Big photos'), ('shelf', 'Shelf'), ('number', 'One number'), ('habits', 'Every day'), ('list', 'Tick list'), ('entries', 'How it was'), ('results', 'Results'), ('bigring', 'Big ring')]:
            pg.locator(f'.ds-card[aria-label="{say}"]').click()
            pg.locator('.ds-go').click()
            pg.wait_for_function("()=>!!document.querySelector('.ap-frame iframe, iframe.ap-frame, iframe[srcdoc]')&&location.hash.startsWith('#/t/')", timeout=15000)
            pg.locator('.ds').wait_for(state='detached', timeout=10000)  # the row's own copies are gone
            fr = None
            for _ in range(60):
                fr = next((f for f in pg.frames[1:] if ready(f)), None)
                if fr:
                    break
                pg.wait_for_timeout(200)  # timing: the app starts in its own frame, looked at five times a second
            if not fr:
                bad(name, 'it did not open')
            else:
                measure(fr, name)
                if name in WORKS:  # one thing done in it by hand, and what must then be true
                    say_it, tap, then = WORKS[name]
                    fr.locator(tap).first.click()
                    try:
                        fr.wait_for_function(then, timeout=3000)
                    except Exception:
                        bad(name, f'{say_it} did not work')
                sel = SIZES[name][0][0]
                fr.add_style_tag(content=f'{sel}{{width:320px!important;height:77px!important;font-size:21px!important;border-radius:5px!important}}')
                if not measure(fr, name, False):
                    bad(name, 'the measuring did not see a part of the wrong size')
            pg.go_back()
            pg.locator('.ds-card').first.wait_for(timeout=10000)
            if pg.locator('.ds-card[aria-checked="true"]').get_attribute('aria-label') != say:
                bad('link', f'back from {say}, another is marked')
        # Our own apps with a new first screen (kit/next): four, each opens with its pictures, follows the laws at both sizes, and one thing works by hand.
        for w, h in ((390, 844), (375, 667)):
            pg.set_viewport_size({'width': w, 'height': h})
            pg.goto(f'http://127.0.0.1:{PORT}/index.html?designs=3&w={w}')
            pg.locator('.ds-card').first.wait_for(timeout=20000)
            for say, first, tap, then in [
                ('Countdown', '.nx-row', '.nx-row', '#one:not([hidden])'),
                ('Shopping', '.nx-r', '[data-buy]', '.nx-r.x'),
                ('Savings', '.nx-c', '#nx-other', '.nx-c .sv-week'),
                ('Focus', '.nx-pl svg', '#go', '#pz:not([hidden])'),
            ]:
                pg.locator(f'.ds-card[aria-label="{say}"]').click()
                pg.locator('.ds-go').click()
                pg.locator('.ds').wait_for(state='detached', timeout=10000)
                fr = None
                for _ in range(60):
                    fr = next((f for f in pg.frames[1:] if seen(f, first)), None)
                    if fr:
                        break
                    pg.wait_for_timeout(200)  # timing: the app starts in its own frame, looked at five times a second
                if not fr:
                    bad(say, f'it did not open at {w}')
                else:
                    pg.wait_for_timeout(900)  # timing: the way in ends and the pictures come
                    lost = fr.evaluate("()=>[...document.images].filter(i=>i.offsetWidth&&i.getBoundingClientRect().top<innerHeight&&!i.naturalWidth).length")
                    if lost:
                        bad(say, f'{lost} pictures did not come at {w}')
                    fr.evaluate(LAWS)
                    for x in fr.evaluate('()=>{const o=[];lawsCheck(null).forEach(f=>o.push(f.law+": "+f.say));return o}'):
                        bad(say, f'{w}: {x}')
                    fr.locator(tap).first.click()
                    try:
                        fr.locator(then).first.wait_for(timeout=4000)
                    except Exception:
                        bad(say, f'a tap on {tap} did nothing at {w}')
                pg.go_back()
                if not pg.locator('.ds-card').count():
                    pg.wait_for_timeout(500)  # timing: one step back may only close what the tap opened
                    if not pg.locator('.ds-card').count():
                        pg.goto(f'http://127.0.0.1:{PORT}/index.html?designs=3&w={w}b{say}')
                pg.locator('.ds-card').first.wait_for(timeout=10000)
        # Nothing of it stays: the ordinary link opens as it would on a new phone.
        pg.goto(f'http://127.0.0.1:{PORT}/index.html')
        pg.wait_for_timeout(1500)  # timing: the first screen of a new phone, and nothing on it to wait for by name
        if pg.locator('.ds').count() or 'lkrooms' in pg.evaluate('JSON.stringify(localStorage)'):
            bad('link', 'the finished designs stayed on the phone')
        for x in errs:
            bad('link', 'threw: ' + x)
        b.close()
    print(f'Finished designs: {len(problems)} problems')
    sys.exit(1 if problems else 0)


main()
