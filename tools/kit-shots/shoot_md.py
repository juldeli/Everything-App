"""Walk the meditation app. python3 shoot_md.py OUTDIR [WxH]"""
import os, sys, functools, http.server, threading, datetime
from playwright.sync_api import sync_playwright
OUT = sys.argv[1]
SIZE = next((a for a in sys.argv[2:] if 'x' in a), '390x784'); W, H = map(int, SIZE.split('x'))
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
    for demo in (True, False):
        ctx = b.new_context(viewport={'width': W, 'height': H}, device_scale_factor=2, has_touch=True)
        page = ctx.new_page()
        page.clock.install(time=datetime.datetime(2026, 12, 15, 8, 40))
        page.on('console', lambda m: m.type == 'error' and errors.append(m.text))
        page.on('pageerror', lambda e: errors.append('uncaught: ' + str(e)))
        if not demo:
            page.goto(BASE + '/meditate.html'); shot(page, '50-first', 900)
            ctx.close(); continue
        page.goto(BASE + '/meditate-demo.html'); shot(page, '00-home', 1200)
        scroll(page, '#home .ui-scroll', 600); shot(page, '01-home-down')
        scroll(page, '#home .ui-scroll', 0)
        page.locator('#path [data-s="0"]').click(); shot(page, '02-guided', 2600)
        page.clock.run_for(30000); shot(page, '03-guided-30s', 900)
        page.locator('#pl-pause').click(); shot(page, '04-paused', 400)
        page.locator('#pl-end').click(); shot(page, '05-end', 600)
        page.locator('#faces [data-v="4"]').click(); shot(page, '06-face', 300)
        page.locator('#pl-done').click(); shot(page, '07-home-after', 900)
        page.locator('#path [data-s="1"]').click(); page.clock.run_for(3500); shot(page, '08-breathe', 1500)
        page.clock.run_for(5000); shot(page, '09-breathe-out', 900)
        page.locator('#pl-x').click(); page.wait_for_timeout(500)
        page.locator('#home [data-tab="explore"]').click(); shot(page, '10-explore', 900)
        scroll(page, '#explore .ui-scroll', 500); shot(page, '11-explore-down')
        scroll(page, '#explore .ui-scroll', 0)
        page.locator('#cats [data-c="breathe"]').click(); shot(page, '12-breathe-list', 700)
        page.locator('#cats [data-c="sleep"]').click(); shot(page, '13-sleep', 700)
        page.locator('#cats [data-c="timer"]').click(); shot(page, '14-timer', 700)
        page.locator('#t-sound [data-v="rain"]').click(); page.locator('#t-go').click(); page.clock.run_for(62000); shot(page, '15-timer-run', 900)
        page.locator('#pl-end').click(); page.wait_for_timeout(500); page.locator('#pl-done').click(); page.wait_for_timeout(600)
        page.locator('#explore [data-tab="prog"]').click(); shot(page, '16-prog', 900)
        scroll(page, '#prog .ui-scroll', 700); shot(page, '17-prog-down')
        scroll(page, '#prog .ui-scroll', 3000); shot(page, '18-prog-end')
        page.locator('#prog [data-tab="home"]').click(); page.wait_for_timeout(500)
        page.locator('#home [data-settings]').click(); shot(page, '19-settings', 900)
        scroll(page, '#set .ui-scroll', 900); shot(page, '20-settings-down', 300)
        ctx.close()
    b.close()
print('errors:', errors[:8])
