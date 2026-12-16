"""Walk the quit tracker. python3 shoot_qt.py OUTDIR [WxH] [dark]"""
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
HOST = """window.host = { photo: async () => ({ id: 'p1', thumb: 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="200" height="150"><rect width="200" height="150" fill="#8fb8a0"/><circle cx="150" cy="40" r="18" fill="#f6d36b"/><path d="M0 150 70 70l50 50 30-30 50 60z" fill="#4c7d63"/></svg>'), w: 200, h: 150 }) };"""
with sync_playwright() as pw:
    b = pw.chromium.launch()
    ctx = b.new_context(viewport={'width': W, 'height': H}, device_scale_factor=2, has_touch=True, color_scheme='dark' if DARK else 'light')
    ctx.add_init_script(HOST)
    page = ctx.new_page()
    page.on('console', lambda m: m.type == 'error' and errors.append(m.text))
    page.on('pageerror', lambda e: errors.append('uncaught: ' + str(e)))
    mood = "document.documentElement.setAttribute('data-mood', 'dark'); UI.theme();"
    page.goto(BASE + '/quit.html'); page.wait_for_timeout(300)
    if DARK: page.evaluate(mood)
    shot(page, '00-first', 900)
    page.locator('#presets [data-pr="0"]').click(); shot(page, '01-edit', 900)
    page.locator('#e-when [data-v="pick"]').click(); page.locator('#e-date').fill('2026-12-01T21:30'); page.locator('#e-cost').fill('4.5'); page.locator('#e-mins').fill('40')
    shot(page, '02-edit-filled', 300)
    page.locator('#e-save').click(); shot(page, '03-home', 1100)
    page.locator('#pledge').click(); shot(page, '04-pledged', 700)
    page.locator('#check').click(); page.wait_for_timeout(500); page.locator('#c-how [data-how="urge"]').click(); page.locator('#c-mood [data-md="4"]').click(); shot(page, '05-check', 300)
    page.locator('#c-save').click(); page.wait_for_timeout(600)
    page.locator('#why-new').click(); page.wait_for_timeout(500); page.locator('#w-text').fill('Breathe properly on the pitch again'); page.locator('#w-save').click(); page.wait_for_timeout(500)
    page.locator('#why-new').click(); page.wait_for_timeout(500); page.locator('#w-text').fill('Save for Lisbon'); page.locator('#w-photo').click(); page.wait_for_timeout(300); page.locator('#w-save').click(); page.wait_for_timeout(500)
    scroll(page, '#home .ui-scroll', 420); shot(page, '06-home-down')
    scroll(page, '#home .ui-scroll', 0)
    page.locator('#sos').click(); shot(page, '07-sos', 1200); page.wait_for_timeout(4200); shot(page, '07b-sos-in', 200)
    scroll(page, '#sosb .ui-sheet-body', 600); shot(page, '08-sos-down', 300)
    page.locator('#s-ok').click(); shot(page, '09-urge-ok', 800)
    page.locator('#sos').click(); page.wait_for_timeout(600); page.locator('#s-slip').click(); page.wait_for_timeout(700)
    page.locator('#l-trig [data-tg="Stress"]').click(); page.locator('#l-trig [data-tg="Late at night"]').click(); shot(page, '10-slip', 300)
    page.locator('#l-save').click(); shot(page, '11-after-slip', 900)
    page.locator('#home [data-tab="prog"]').click(); shot(page, '12-prog', 1000)
    scroll(page, '#prog .ui-scroll', 640); shot(page, '13-prog-2')
    scroll(page, '#prog .ui-scroll', 1300); shot(page, '14-prog-3')
    scroll(page, '#prog .ui-scroll', 5000); shot(page, '15-prog-4')
    page.locator('#prog [data-tab="home"]').click(); page.wait_for_timeout(500)
    page.locator('#home .qt-rb').click(); shot(page, '16-settings', 900)
    page.evaluate("() => localStorage.clear()")
    page.goto(BASE + '/quit-demo.html'); page.wait_for_timeout(300)
    if DARK: page.evaluate(mood)
    shot(page, '20-demo', 1100)
    scroll(page, '#home .ui-scroll', 500); shot(page, '21-demo-down')
    scroll(page, '#home .ui-scroll', 5000); shot(page, '22-demo-bottom')
    page.locator('#home [data-tab="prog"]').click(); shot(page, '23-demo-prog', 1000)
    scroll(page, '#prog .ui-scroll', 640); shot(page, '24-demo-prog-2')
    scroll(page, '#prog .ui-scroll', 1300); shot(page, '25-demo-prog-3')
    scroll(page, '#prog .ui-scroll', 5000); shot(page, '26-demo-prog-4')
    b.close()
srv.shutdown()
print('errors:', errors)
