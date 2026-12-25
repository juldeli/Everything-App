"""The finished designs (25 December 2026; src/lib/designs.ts, kit/plan/designs). `python3 tests/plan.py --set=designs` opens, measures and taps them.
This holds each to the sizes taken from the app it follows, so a later change cannot let one drift, and walks the link Julian judges them on.

  python3 tests/designs.py                  needs a build in dist (or DIST=)
  python3 tests/designs.py --engine=webkit

  sizes  each part is as wide, high and round as in the app it follows, within a point or two, and none is missing
  faulty the same measuring finds a part made ten points bigger, so it does measure
  link   ?designs=1 shows every one, finished, in a row; the one picked opens, works, and is not kept on the phone"""
import functools, http.server, os, sys, threading
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DIST = os.environ.get('DIST', os.path.join(ROOT, 'dist'))
PORT = int(os.environ.get('DESIGNS_PORT', '8836'))
arg = {a.split('=')[0]: a.split('=', 1)[1] if '=' in a else '1' for a in sys.argv[1:]}
problems = []
# What is measured, on a phone 390 wide: the part, then its width, height, corner and the size of its words; None is not held.
# Rooms and Today: Planta. Big photos: Hotels.com. Shelf: Libby. One number: Rocket Money (sizes: docs/notes/making-apps.md, "The finished designs").
SIZES = {
    'rooms': [('.dg-m', 336, None, None, None), ('.dg-seg', None, None, None, None), ('.ui-fab', 54, 54, 27, None)],
    'today': [('.dg-hero', 390, 160, None, None), ('.dg-card', 358, None, 24, None), ('.dg-h1', None, None, None, 28)],
    'cards': [('.dg-cd', 346, None, None, None)],
    'shelf': [('.dg-act', None, 36, 18, 15), ('.dg-h1', None, None, None, 34)],
    'number': [('.dg-big', 356, None, 24, None), ('.dg-n strong', None, None, None, 34), ('.dg-ch', None, 91, None, None), ('.dg-rg', 324, 50, 25, None), ('.dg-wd', 38, 38, 19, None)],
}


def bad(where, what):
    problems.append(f'{where}: {what}')
    print('   x', f'{where}: {what}'[:260], flush=True)


MEASURE = """(sel)=>{const e=[...document.querySelectorAll(sel)].find(x=>x.offsetWidth);if(!e)return null;const c=getComputedStyle(e);
  return [e.offsetWidth,e.offsetHeight,Math.min(parseFloat(c.borderTopLeftRadius)*(/%/.test(c.borderTopLeftRadius)?e.offsetWidth/100:1),e.offsetHeight/2),parseFloat(c.fontSize)]}"""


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
        if len(names) != 7:
            bad('link', f'{len(names)} looks in the row, not 7: {names}')
        pg.locator('.ds-card').nth(6).scroll_into_view_if_needed()
        for name, say in [('rooms', 'Rooms'), ('today', 'Today'), ('cards', 'Big photos'), ('shelf', 'Shelf'), ('number', 'One number')]:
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
                sel = SIZES[name][0][0]
                fr.add_style_tag(content=f'{sel}{{width:320px!important;height:77px!important;font-size:21px!important;border-radius:5px!important}}')
                if not measure(fr, name, False):
                    bad(name, 'the measuring did not see a part of the wrong size')
            pg.go_back()
            pg.locator('.ds-card').first.wait_for(timeout=10000)
            if pg.locator('.ds-card[aria-checked="true"]').get_attribute('aria-label') != say:
                bad('link', f'back from {say}, another is marked')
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
