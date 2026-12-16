"""Walk the journal. python3 shoot_jn.py OUTDIR [WxH] [dark]"""
import json, os, sys, functools, http.server, threading
from playwright.sync_api import sync_playwright
OUT = sys.argv[1]
SIZE = next((a for a in sys.argv[2:] if 'x' in a), '390x784'); W, H = map(int, SIZE.split('x'))
DARK = 'dark' in sys.argv[2:]
os.makedirs(OUT, exist_ok=True)
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory='/home/claude/everything-app/kit/out'))
threading.Thread(target=srv.serve_forever, daemon=True).start()
BASE = f'http://127.0.0.1:{srv.server_address[1]}'
errors = []
def shot(page, name, wait=650): page.wait_for_timeout(wait); page.screenshot(path=f'{OUT}/{name}.png')
def scroll(page, sel, y): page.locator(sel).evaluate(f'e => e.scrollTo(0, {y})')
HOST = """window.host = { photo: async () => ({ id: 'p1', thumb: 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="200" height="150"><rect width="200" height="150" fill="#8fb8a0"/><circle cx="150" cy="40" r="18" fill="#f6d36b"/><path d="M0 150 70 70l50 50 30-30 50 60z" fill="#4c7d63"/></svg>'), w: 200, h: 150 }) };"""
with sync_playwright() as pw:
    b = pw.chromium.launch()
    ctx = b.new_context(viewport={'width': W, 'height': H}, device_scale_factor=2, has_touch=True, color_scheme='dark' if DARK else 'light')
    ctx.add_init_script(HOST)
    page = ctx.new_page()
    page.on('console', lambda m: m.type == 'error' and errors.append(m.text))
    page.on('pageerror', lambda e: errors.append('uncaught: ' + str(e)))
    mood = "document.documentElement.setAttribute('data-mood', 'dark'); UI.theme();"
    page.goto(BASE + '/journal.html'); page.wait_for_timeout(300)
    if DARK: page.evaluate(mood)
    shot(page, '00-empty', 900)
    page.locator('#ask [data-quick="4"]').click(); shot(page, '01-acts', 1000)
    page.locator('#nw-2 [data-feel="calm"]').click(); page.locator('#nw-2 [data-act="walk"]').click(); page.locator('#nw-2 [data-act="friends"]').click(); page.locator('#nw-2 [data-act="sunny"]').click()
    scroll(page, '#nw-2', 5000); page.locator('#nw-note').fill('Long walk with Sam by the canal. Sun came out.'); page.locator('#nw-photo').click(); page.wait_for_timeout(400)
    shot(page, '02-acts-filled', 400)
    page.locator('#nw-save2').click(); shot(page, '03-saved', 900)
    page.locator('[data-new]').first.click(); shot(page, '04-new-mood', 900)
    page.locator('#nw-when').click(); shot(page, '04b-when', 400)
    page.locator('#nw-1 [data-mood="2"]').click(); page.wait_for_timeout(700)
    page.locator('#nw-2 [data-act="slept_badly"]').click(); page.locator('#nw-save').click(); page.wait_for_timeout(700)
    page.locator('#guide [data-guide="am"]').click(); shot(page, '05-morning', 900)
    page.locator('#gd-body input[data-q="grat"]').nth(0).fill('Coffee before anyone was up'); page.locator('#gd-body input[data-q="grat"]').nth(1).fill('A call from my sister')
    page.locator('#gd-body input[data-q="great"]').nth(0).fill('Finish the draft by lunch')
    page.locator('#gd-save').click(); shot(page, '06-entries', 900)
    scroll(page, '#en .ui-scroll', 420); shot(page, '06b-entries-down')
    page.locator('#en [data-tab="cal"]').click(); shot(page, '07-cal', 900)
    page.locator('#cal [data-tab="st"]').click(); shot(page, '08-stats', 900)
    page.evaluate("() => localStorage.clear()")
    page.goto(BASE + '/journal-demo.html'); page.wait_for_timeout(300)
    if DARK: page.evaluate(mood)
    shot(page, '10-demo', 1000)
    scroll(page, '#en .ui-scroll', 560); shot(page, '11-demo-down')
    page.locator('#en [data-tab="cal"]').click(); shot(page, '12-demo-cal', 900)
    scroll(page, '#cal .ui-scroll', 600); shot(page, '12b-demo-cal-down')
    page.locator('#cal [data-tab="st"]').click(); shot(page, '13-demo-stats', 900)
    scroll(page, '#st .ui-scroll', 640); shot(page, '14-demo-stats-2')
    scroll(page, '#st .ui-scroll', 1280); shot(page, '15-demo-stats-3')
    scroll(page, '#st .ui-scroll', 5000); shot(page, '16-demo-stats-4')
    page.locator('#st [data-tab="set"]').click(); shot(page, '17-more', 900)
    scroll(page, '#set .ui-scroll', 5000); shot(page, '17b-more-down')
    page.locator('#set [data-tab="en"]').click(); page.wait_for_timeout(500)
    page.locator('#entries [data-edit]').first.click(); shot(page, '18-edit', 1000)
    b.close()
srv.shutdown()
print(json.dumps({'errors': errors[:20]}))
