"""Screenshots of every Everything screen (not the mini apps), light and dark, for a design check.

  PORT=8799 python3 /home/claude/sim/shot_shell.py OUTDIR [--sizes 393x852,375x667] [--dark-only|--light-only]

Uses the walk's stand-in servers, so the journey runs on fake looks and questions.
"""
import json, os, sys, pathlib
sys.path.insert(0, '/home/claude/everything-app/tests')
os.environ.setdefault('PORT', '8799')
import run as R
from playwright.sync_api import sync_playwright

OUT = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 and not sys.argv[1].startswith('--') else '/tmp/shell-shots')
OUT.mkdir(parents=True, exist_ok=True)
sizes = [(393, 852)]
for a in sys.argv:
    if a.startswith('--sizes='):
        sizes = [tuple(int(x) for x in s.split('x')) for s in a.split('=', 1)[1].split(',')]
modes = [False, True]
if '--dark-only' in sys.argv: modes = [True]
if '--light-only' in sys.argv: modes = [False]
only = [a.split('=', 1)[1] for a in sys.argv if a.startswith('--only=')]
only = only[0].split(',') if only else None

def want(name): return not only or any(name.startswith(o) for o in only)

def ctx_page(b, w, h, dark):
    ctx = b.new_context(viewport={'width': w, 'height': h}, has_touch=True, is_mobile=True, device_scale_factor=2, color_scheme='dark' if dark else 'light')
    ctx.add_init_script(R.DICT_STUB)
    page = ctx.new_page()
    made_seen, made_held = [], []
    page.route('**/functions/v1/make*', lambda route: R.fake_make(route, made_seen, made_held))
    page.route('**/functions/v1/ai', lambda route: route.fulfill(status=200, content_type='application/json', headers={'access-control-allow-origin': '*'}, body='{"ok":true,"key":true,"ai":true}'))
    page.route('**/functions/v1/keep', lambda route: route.fulfill(status=200, content_type='application/json', headers={'access-control-allow-origin': '*'}, body='{"ok":true}'))
    page.route('**/functions/v1/net', lambda route: R.fake_net(route, []))
    page.route('**posthog**', lambda route: route.abort())
    return ctx, page

def snap(page, tag, name):
    if not want(name): return
    page.wait_for_timeout(250)
    page.screenshot(path=str(OUT / f'{tag}-{name}.png'))

def walk(b, w, h, dark):
    tag = f'{w}x{h}-{"dark" if dark else "light"}'
    ctx, page = ctx_page(b, w, h, dark)
    port = os.environ['PORT']
    # A fresh phone: the helping question first.
    page.goto(f'http://127.0.0.1:{port}/index.html?i=look1')
    page.wait_for_selector('#app .scr')
    page.wait_for_timeout(500)
    if page.locator('.scr.help').count(): snap(page, tag, '00-help')
    R.answer_help(page, yes=False)
    page.wait_for_timeout(900)
    snap(page, tag, '01-start')
    page.locator('.h-chip', has_text='Timer').click(); page.wait_for_timeout(200)
    page.locator('.h-chip', has_text='for studying').click(); page.wait_for_timeout(500)
    snap(page, tag, '02-start-words')
    page.locator('.h-box').fill('')
    # The describe screen and the journey.
    page.evaluate("location.hash = '#/make?k=1'"); page.wait_for_timeout(700)
    snap(page, tag, '03-describe')
    page.locator('.mk-text').fill('a tally counter for my press-ups')
    page.get_by_role('button', name='Start building').click(); page.wait_for_timeout(600)
    if page.get_by_role('button', name='Agree and carry on').count():
        snap(page, tag, '04-consent')
        page.get_by_role('button', name='Agree and carry on').click(); page.wait_for_timeout(900)
    snap(page, tag, '05-looks')
    page.locator('.jn-look').nth(1).click(); page.wait_for_timeout(800)
    snap(page, tag, '06-q-one')
    page.locator('.jn-opt').nth(0).click(); page.wait_for_timeout(450)
    page.locator('.jn-opt').nth(0).click(); page.locator('.jn-opt').nth(2).click(); page.wait_for_timeout(200)
    snap(page, tag, '07-q-many')
    page.get_by_role('button', name='Next').click(); page.wait_for_timeout(800)
    snap(page, tag, '08-setup-text')
    page.locator('.jn-type').click(); page.wait_for_timeout(300)
    page.locator('.k-sheet input').fill('Sam')
    snap(page, tag, '09-sheet')
    page.get_by_role('button', name='Use this').click(); page.wait_for_timeout(350)
    page.locator('.jn-opt').nth(1).click(); page.wait_for_timeout(500)
    snap(page, tag, '10-font')
    page.locator('.jn-font').first.click(); page.wait_for_timeout(300)
    snap(page, tag, '11-colour')
    page.locator('.jn-looks.six .jn-look').nth(1).click(); page.wait_for_timeout(300)
    snap(page, tag, '12-name')
    page.locator('.jn-name').nth(2).click(); page.wait_for_timeout(400)
    snap(page, tag, '13-bring-in')
    page.get_by_role('button', name='Skip', exact=True).click()
    page.wait_for_selector('.ap-frame', timeout=8000); page.wait_for_timeout(900)
    snap(page, tag, '14-written-app')
    page.get_by_role('button', name='Undo or remove').click(); page.wait_for_timeout(350)
    snap(page, tag, '15-app-menu')
    page.keyboard.press('Escape'); page.wait_for_timeout(200)
    if page.locator('.k-sheet').count():
        page.locator('.k-sheet').get_by_role('button', name='Close').first.click(); page.wait_for_timeout(300)
    page.get_by_role('button', name='Change', exact=True).click(); page.wait_for_timeout(350)
    snap(page, tag, '16-change')
    page.locator('.k-sheet').get_by_role('button', name='Close').first.click(); page.wait_for_timeout(300)
    page.get_by_role('button', name='Home').click(); page.wait_for_timeout(900)
    snap(page, tag, '17-library')
    page.evaluate("location.hash = '#/you'"); page.wait_for_timeout(700)
    snap(page, tag, '18-you')
    page.evaluate("location.hash = '#/new?k=2'"); page.wait_for_timeout(700)
    snap(page, tag, '19-builder')
    page.evaluate("location.hash = '#/start'"); page.wait_for_timeout(900)
    snap(page, tag, '20-start-with-apps')
    ctx.close()

httpd = R.serve()
with sync_playwright() as p:
    b = p.chromium.launch()
    for (w, h) in sizes:
        for dark in modes:
            try:
                walk(b, w, h, dark)
            except Exception as e:
                print('STOPPED', w, h, dark, type(e).__name__, str(e)[:300])
    b.close()
httpd.shutdown()
print('shots in', OUT)
