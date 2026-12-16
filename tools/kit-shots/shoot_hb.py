"""Walk the hand-made Habits app. python3 shoot_hb.py OUTDIR [dark] [WxH]"""
import json, os, sys, functools, http.server, threading
from playwright.sync_api import sync_playwright
OUT = sys.argv[1]; DARK = 'dark' in sys.argv[2:]
SIZE = next((a for a in sys.argv[2:] if 'x' in a), '390x784'); W, H = map(int, SIZE.split('x'))
os.makedirs(OUT, exist_ok=True)
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory='/home/claude/everything-app/kit/out'))
threading.Thread(target=srv.serve_forever, daemon=True).start()
BASE = f'http://127.0.0.1:{srv.server_address[1]}'
errors = []
def shot(page, name): page.wait_for_timeout(650); page.screenshot(path=f'{OUT}/{name}.png')
with sync_playwright() as pw:
    b = pw.chromium.launch()
    ctx = b.new_context(viewport={'width': W, 'height': H}, device_scale_factor=2, color_scheme='dark' if DARK else 'light', has_touch=True)
    page = ctx.new_page()
    page.on('console', lambda m: m.type == 'error' and errors.append(m.text))
    page.on('pageerror', lambda e: errors.append('uncaught: ' + str(e)))
    page.goto(BASE + '/habits.html'); shot(page, '00-empty')
    page.evaluate("() => localStorage.clear()")
    page.goto(BASE + '/habits-demo.html'); shot(page, '01-home')
    page.locator('#tiles [data-tick]').nth(1).click(); page.wait_for_timeout(250); page.screenshot(path=f'{OUT}/02-ticked.png')
    page.locator('#home .ui-scroll').evaluate('e => e.scrollTo(0, 600)'); shot(page, '03-home-down')
    page.locator('#home .ui-scroll').evaluate('e => e.scrollTo(0, 0)')
    page.locator('#week .hb-day').nth(3).click(); shot(page, '04-past-day')
    page.locator('#week .hb-day.sel').count()
    page.locator('#week .hb-day').nth(6).click(); page.wait_for_timeout(300)
    page.locator('#tiles .hb-tile .hb-tname').first.click(); shot(page, '05-habit')
    page.locator('#habit .ui-scroll').evaluate('e => e.scrollTo(0, 600)'); shot(page, '06-habit-cal')
    page.locator('#h-cal .ui-cal-d:not([disabled])').nth(2).click(); shot(page, '07-habit-cal-tap')
    page.locator('#habit [data-back]').click(); page.wait_for_timeout(500)
    page.locator('#quits [data-q]').first.click(); shot(page, '08-quit')
    page.locator('#q-urge').click(); shot(page, '09-quit-urge')
    page.locator('#quit .ui-scroll').evaluate('e => e.scrollTo(0, 700)'); shot(page, '10-quit-down')
    page.locator('#quit .ui-scroll').evaluate('e => e.scrollTo(0, 0)')
    page.locator('#q-slip').click(); shot(page, '11-quit-slip')
    page.locator('.ui-toast button').click(); page.wait_for_timeout(400)
    page.locator('#q-edit').click(); shot(page, '12-edit-quit')
    page.locator('#e-cancel').click(); page.wait_for_timeout(500)
    page.locator('#quit [data-back]').click(); page.wait_for_timeout(500)
    page.locator('#add').click(); shot(page, '13-new')
    page.locator('#e-freq button[data-v="days"]').click(); page.locator('#e-name').fill('Stretch'); shot(page, '14-new-days')
    page.locator('#e-kind button[data-v="quit"]').click(); page.locator('#e-name').fill('Energy drinks'); page.locator('#e-when [data-v="y"]').click(); shot(page, '15-new-quit')
    page.locator('#e-save').click(); page.wait_for_timeout(700)
    page.locator('#home .ui-scroll').evaluate('e => e.scrollTo(0, 900)'); shot(page, '16-after-add')
    b.close()
srv.shutdown()
print(json.dumps({'errors': errors[:20]}))
