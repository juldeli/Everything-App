"""Walk the subscriptions app. python3 shoot_sb.py OUTDIR [WxH] [light]"""
import os, sys, functools, http.server, threading, datetime
from playwright.sync_api import sync_playwright
OUT = sys.argv[1]
SIZE = next((a for a in sys.argv[2:] if 'x' in a), '390x784'); W, H = map(int, SIZE.split('x'))
LIGHT = 'light' in sys.argv[2:]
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
        page.clock.install(time=datetime.datetime(2026, 12, 15, 12, 40))
        page.on('console', lambda m: m.type == 'error' and errors.append(m.text))
        page.on('pageerror', lambda e: errors.append('uncaught: ' + str(e)))
        if LIGHT:
            page.add_init_script("document.addEventListener('DOMContentLoaded',()=>{document.documentElement.setAttribute('data-mood','light');try{UI.theme()}catch(e){}})")
        if not demo:
            page.goto(BASE + '/subs.html'); shot(page, '50-first', 900)
            page.locator('#e-add').click(); shot(page, '51-add-empty', 700)
            page.locator('#a-save').click(); shot(page, '52-need-name', 500)
            page.locator('#a-name').fill('Music streaming'); page.locator('#a-cats [data-c="music"]').click(); page.locator('#a-price').fill('11.99'); page.locator('#a-save').click(); shot(page, '53-added', 900)
            ctx.close(); continue
        page.goto(BASE + '/subs-demo.html'); shot(page, '00-home', 1100)
        scroll(page, '#home .ui-scroll', 560); shot(page, '01-home-down')
        scroll(page, '#home .ui-scroll', 3000); shot(page, '02-home-end')
        scroll(page, '#home .ui-scroll', 0)
        page.locator('#h-total').click(); shot(page, '03-year', 500)
        page.locator('#h-total').click()
        page.locator('#h-view [data-v="cal"]').click(); shot(page, '04-cal', 800)
        scroll(page, '#home .ui-scroll', 500); shot(page, '05-cal-down')
        scroll(page, '#home .ui-scroll', 0)
        page.locator('#h-body [data-k]').nth(20).click(); shot(page, '06-cal-day', 600)
        page.locator('#h-view [data-v="spend"]').click(); shot(page, '07-spend', 900)
        scroll(page, '#home .ui-scroll', 560); shot(page, '08-spend-down')
        scroll(page, '#home .ui-scroll', 3000); shot(page, '09-spend-end')
        scroll(page, '#home .ui-scroll', 0)
        page.locator('#h-view [data-v="up"]').click(); page.wait_for_timeout(400)
        page.locator('#h-body [data-open]').first.click(); shot(page, '10-sub', 900)
        scroll(page, '#sub .ui-scroll', 600); shot(page, '11-sub-down')
        page.locator('#s-edit').click(); shot(page, '12-edit', 800)
        page.locator('#a-price').fill('12.99'); page.locator('#a-save').click(); shot(page, '13-saved', 900)
        scroll(page, '#sub .ui-scroll', 3000); shot(page, '14-sub-hist')
        page.locator('#s-cancel').click(); shot(page, '15-cancelled', 900)
        page.locator('#sub [data-back]').click(); page.wait_for_timeout(500)
        page.locator('#h-add').click(); shot(page, '16-add', 800)
        page.locator('#a-name').fill('Photo editor'); page.locator('#a-cats [data-c="apps"]').click(); page.locator('#a-price').fill('49.99')
        page.locator('#a-often [data-v="y"]').click(); page.locator('#a-trial').click(); shot(page, '17-add-trial', 600)
        page.locator('#a-save').click(); shot(page, '18-after-add', 900)
        scroll(page, '#home .ui-scroll', 3000); page.wait_for_timeout(300)
        page.locator('#h-rev').click(); shot(page, '19-review', 900)
        page.locator('#r-keep').click(); page.wait_for_timeout(500); page.locator('#r-cut').click(); shot(page, '20-review-2', 900)
        for i in range(12):
            if page.locator('#r-keep').count() == 0: break
            page.locator('#r-keep').click(); page.wait_for_timeout(320)
        shot(page, '21-review-end', 700)
        page.locator('#r-done').click(); page.wait_for_timeout(500)
        page.locator('#home [data-settings]').click(); shot(page, '22-settings', 900)
        scroll(page, '#set .ui-scroll', 900); shot(page, '23-settings-down', 300)
        ctx.close()
    b.close()
print('errors:', errors[:8])
