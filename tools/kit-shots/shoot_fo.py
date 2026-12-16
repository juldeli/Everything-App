"""Walk the focus timer. python3 shoot_fo.py OUTDIR [WxH] [dark]"""
import os, sys, functools, http.server, threading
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
with sync_playwright() as pw:
    b = pw.chromium.launch()
    ctx = b.new_context(viewport={'width': W, 'height': H}, device_scale_factor=2, has_touch=True, color_scheme='dark' if DARK else 'light')
    page = ctx.new_page()
    page.on('console', lambda m: m.type == 'error' and errors.append(m.text))
    page.on('pageerror', lambda e: errors.append('uncaught: ' + str(e)))
    page.clock.install()
    mood = "document.documentElement.setAttribute('data-mood', 'dark'); UI.theme();"
    page.goto(BASE + '/focus.html'); page.clock.run_for(400)
    if DARK: page.evaluate(mood)
    page.clock.run_for(900); shot(page, '00-first', 100)
    page.locator('#lens [data-len="15"]').click(); page.clock.run_for(300)
    page.locator('#go').click(); page.clock.run_for(5 * 60 * 1000); shot(page, '01-running-5', 200)
    page.clock.run_for(5 * 60 * 1000); shot(page, '02-running-10', 200)
    page.clock.run_for(5 * 60 * 1000 + 2000); page.clock.run_for(1000); shot(page, '03-done', 200)
    page.locator('#d-close').click(); page.clock.run_for(800)
    page.locator('#tagbtn').click(); page.clock.run_for(700); shot(page, '04-tags', 100)
    page.locator('#t-list [data-tg="work"]').click(); page.locator('#t-done').click(); page.clock.run_for(700)
    page.locator('#go').click(); page.clock.run_for(3 * 60 * 1000); page.locator('#go').click(); page.clock.run_for(1000); shot(page, '05-gaveup', 200)
    page.locator('#d-close').click(); page.clock.run_for(800)
    page.locator('#mode [data-v="pomo"]').click(); page.clock.run_for(400); shot(page, '06-pomo', 200)
    page.locator('#go').click(); page.clock.run_for(25 * 60 * 1000 + 1500); page.clock.run_for(1000); shot(page, '07-pomo-done', 200)
    page.locator('#d-break').click(); page.clock.run_for(2 * 60 * 1000); shot(page, '08-break', 200)
    page.locator('#go').click(); page.clock.run_for(800); shot(page, '09-round2', 200)
    page.locator('#home [data-tab="gdn"]').click(); page.clock.run_for(1000); shot(page, '10-garden', 100)
    scroll(page, '#gdn .ui-scroll', 600); page.clock.run_for(600); shot(page, '11-garden-2', 100)
    scroll(page, '#gdn .ui-scroll', 5000); page.clock.run_for(600); shot(page, '12-garden-3', 100)
    page.locator('#gdn [data-tab="home"]').click(); page.clock.run_for(600)
    page.locator('#home .fo-rb').click(); page.clock.run_for(900); shot(page, '13-settings', 100)
    page.evaluate("() => localStorage.clear()")
    page.goto(BASE + '/focus-demo.html'); page.clock.run_for(400)
    if DARK: page.evaluate(mood)
    page.clock.run_for(900); shot(page, '20-demo', 100)
    page.locator('#home [data-tab="gdn"]').click(); page.clock.run_for(1000); shot(page, '21-demo-garden', 100)
    scroll(page, '#gdn .ui-scroll', 600); page.clock.run_for(600); shot(page, '22-demo-garden-2', 100)
    scroll(page, '#gdn .ui-scroll', 1250); page.clock.run_for(600); shot(page, '23-demo-garden-3', 100)
    scroll(page, '#gdn .ui-scroll', 5000); page.clock.run_for(600); shot(page, '24-demo-garden-4', 100)
    scroll(page, '#gdn .ui-scroll', 0); page.locator('#g-per [data-v="month"]').click(); page.clock.run_for(900); shot(page, '25-demo-month', 100)
    b.close()
srv.shutdown()
print('errors:', errors)
