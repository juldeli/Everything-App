# Deck pictures taken as a real iPhone shows them: the screen size and safe areas
# of an iPhone 17 Pro (402x874 pt, status bar inset 62, home bar 34) and of an
# iPhone SE (375x667 pt, inset 20), from Apple's and useyourloaf's published figures.
import sys, json, re, os
sys.path.insert(0, '/home/claude/everything-app/tests')
import run
from playwright.sync_api import sync_playwright
OUT = os.environ.get('OUT', '/tmp/deck-raw/')
run.serve(); os.makedirs(OUT, exist_ok=True)
BASE = f'http://127.0.0.1:{run.PORT}/index.html'
DEV = {'pro': (402, 874, 62, 34), 'se': (375, 667, 20, 0)}
only = set(sys.argv[1:])

def ctx(b, dev, dark=False):
    w, h, top, bot = DEV[dev]
    c = b.new_context(viewport={'width': w, 'height': h}, is_mobile=True, has_touch=True,
                      device_scale_factor=2, color_scheme='dark' if dark else 'light')
    pg = c.new_page()
    s = c.new_cdp_session(pg)
    s.send('Emulation.setSafeAreaInsetsOverride', {'insets': {'top': top, 'bottom': bot, 'left': 0, 'right': 0}})
    return c, pg

def stub_all(pg, ai=True):
    body = json.dumps({'ok': True, 'key': 'k', 'ai': ai})
    pg.route('**/functions/v1/**', lambda r: r.fulfill(status=200, content_type='application/json',
             headers={'access-control-allow-origin': '*'}, body=body))

def hide_test(pg):
    pg.add_style_tag(content='.pw-test{display:none!important}')

FAULTS = []
def shot(pg, name):
    # Every drawn phone in the picture is an iPhone's shape and either whole or plainly its top part (the walk's own
    # check, run on every deck picture before it is taken, 20 Dec).
    bad = pg.evaluate(run.PHONES_JS)
    if bad: FAULTS.append((name, bad)); print('PHONE FAULT', name, bad, flush=True)
    pg.screenshot(path=os.path.join(OUT, name + '.png'))
    print('shot', name, flush=True)

def want(*names):
    return not only or any(n in only for n in names)

with sync_playwright() as p:
    b = p.chromium.launch()
    # Paywalls, as before: habits on the Pro, calories on the SE, water in dark.
    for v in 'abc':
        for dev, dark, tag, look in [('pro', False, '', 'habits'), ('se', False, '-small', 'calories'), ('pro', True, '-dark', 'water')]:
            if not want(f'{v}{tag}', v, 'pay'): continue
            c, pg = ctx(b, dev, dark)
            stub_all(pg)
            pg.goto(f'{BASE}?i=test7&look={look}&pay=1&v={v}')
            pg.wait_for_selector('.pv'); pg.wait_for_timeout(1800); hide_test(pg); pg.wait_for_timeout(250)
            shot(pg, f'{v}-first{tag}')
            if v != 'c' and tag == '':
                pg.locator('.pv-go').click(); pg.wait_for_selector('.pv-p2'); pg.wait_for_timeout(1600)
                shot(pg, f'{v}-plans{tag}')
            if tag == '':
                pg.evaluate("location.hash = '#/'"); pg.wait_for_selector('.h-next-item'); pg.wait_for_timeout(600)
                pg.locator('.h-next-item').nth(1).click(); pg.wait_for_selector('.pv-p2'); pg.wait_for_timeout(1600); hide_test(pg)
                shot(pg, f'{v}-second')
            c.close()
    # The library: two apps on the Pro, a long name on the SE.
    for dev, look, name in [('pro', 'shopping,running', 'lib1'), ('se', 'skincare,subs', 'lib2')]:
        if not want(name, 'lib'): continue
        c, pg = ctx(b, dev)
        stub_all(pg)
        pg.goto(f'{BASE}?owner=1&i=x&look={look}'); pg.wait_for_timeout(3200)
        shot(pg, name)
        c.close()
    # The wait, with the code step held so the wait stays on screen.
    for n in range(4):
        name = f'wait-look{n}'
        if not want(name, 'wait'): continue
        held = []
        def mk(route):
            try: body = json.loads(route.request.post_data or '{}')
            except Exception: body = {}
            k = body.get('kind')
            t = lambda d: route.fulfill(status=200, content_type='text/plain; charset=utf-8', headers={'access-control-allow-origin': '*'}, body=d)
            if k == 'ask': return t(run.ASK_LINES)
            if k == 'design': return t(run.design_doc('Tally'))
            held.append(route)
        c, pg = ctx(b, 'pro')
        stub_all(pg)
        pg.route(re.compile(r'.*/functions/v1/make(-[a-d])?$'), mk)
        pg.goto(f'{BASE}?owner=1&i=x'); pg.wait_for_timeout(1500)
        pg.evaluate("location.hash = '#/make?k=' + Math.random().toString(36).slice(2)"); pg.wait_for_timeout(600)
        pg.locator('.mk-text').fill('a tally counter for my press-ups')
        pg.get_by_role('button', name='Start building').click(); pg.wait_for_timeout(600)
        if pg.get_by_role('button', name='Agree and carry on').count(): pg.get_by_role('button', name='Agree and carry on').click()
        for i in range(30):
            pg.wait_for_timeout(450)
            if pg.locator('.jn-wait').count(): break
            inp = pg.locator('.jn input[type=text], .jn input:not([type])')
            if inp.count() and inp.first.is_visible() and not inp.first.input_value(): inp.first.fill('Sam')
            if pg.locator('.jn-look:not(.jn-ghost)').count():
                pg.locator('.jn-look:not(.jn-ghost)').nth(n if 'Pick its look' in pg.inner_text('body') else 0).click(); continue
            if pg.locator('.jn-none').count(): pg.locator('.jn-none').first.click(); continue
            for nm in ('Next', 'Not now', 'Add later', 'Done', 'Keep its own', 'Keep it'):
                bb = pg.get_by_role('button', name=nm, exact=True)
                if bb.count() and bb.first.is_enabled(): bb.first.click(); break
        pg.wait_for_timeout(2600)
        shot(pg, name)
        try: c.close()
        except Exception: pass
    b.close()
if FAULTS:
    print(len(FAULTS), 'pictures with a phone fault: fix them before they go in a deck')
    sys.exit(1)
