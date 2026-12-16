"""Walk the sleep app. python3 shoot_sl.py OUTDIR [WxH] [light]"""
import json, os, sys, functools, http.server, threading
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
# light: the look a person might pick, white page and a blue accent
LOOK = "var r=document.documentElement; r.setAttribute('data-mood','light'); r.setAttribute('data-pin','bg:#f5f6fa;surface:#ffffff;surface2:#ffffff;ink:#141a33;ink2:#5d6584;ink3:#9aa1bd;line:#e3e6ef;fill:#eef0f6;fill2:#e1e4ee;accent:#4f62e0;accent-soft:#e7eafc;accent-ink:#ffffff'); UI.theme();"
with sync_playwright() as pw:
    b = pw.chromium.launch()
    ctx = b.new_context(viewport={'width': W, 'height': H}, device_scale_factor=2, has_touch=True)
    page = ctx.new_page()
    page.on('console', lambda m: m.type == 'error' and errors.append(m.text))
    page.on('pageerror', lambda e: errors.append('uncaught: ' + str(e)))
    page.goto(BASE + '/sleep.html'); page.wait_for_timeout(300)
    if LIGHT: page.evaluate(LOOK)
    shot(page, '00-empty', 900)
    page.locator('#ask-log').click(); shot(page, '01-log', 900)
    page.locator('#lg-bed').fill('23:20'); page.locator('#lg-wake').fill('06:55')
    page.locator('#lg-body [data-feel="4"]').click(); page.locator('#lg-body [data-lat="15"]').click(); page.locator('#lg-body [data-awake="10"]').click()
    page.locator('#lg-body [data-note="exercise"]').click(); page.locator('#lg-body [data-note="read"]').click()
    shot(page, '02-log-filled', 400)
    scroll(page, '#sh-log .ui-sheet-body', 5000); shot(page, '02b-log-down', 300)
    page.locator('#lg-go').click(); shot(page, '03-night', 1400)
    scroll(page, '#sl .ui-scroll', 560); shot(page, '04-energy')
    scroll(page, '#sl .ui-scroll', 5000); shot(page, '05-debt')
    scroll(page, '#sl .ui-scroll', 0); page.wait_for_timeout(200)
    page.locator('#why').click(); shot(page, '06-why', 800)
    page.locator('[data-close="sh-info"]').click(); page.wait_for_timeout(500)
    page.locator('#sl [data-tab="wd"]').click(); shot(page, '07-wind', 900)
    page.locator('#br-go').click(); page.wait_for_timeout(2500); shot(page, '07b-breathing', 300)
    page.locator('#br-go').click(); page.wait_for_timeout(300)
    scroll(page, '#wd .ui-scroll', 5000); shot(page, '08-routine')
    page.evaluate("() => localStorage.clear()")
    page.goto(BASE + '/sleep-demo.html'); page.wait_for_timeout(300)
    if LIGHT: page.evaluate(LOOK)
    shot(page, '10-demo', 1400)
    scroll(page, '#sl .ui-scroll', 560); shot(page, '11-demo-energy')
    scroll(page, '#sl .ui-scroll', 5000); shot(page, '12-demo-debt')
    page.locator('#sl [data-tab="tr"]').click(); shot(page, '13-trends', 1000)
    scroll(page, '#tr .ui-scroll', 600); shot(page, '14-trends-2')
    scroll(page, '#tr .ui-scroll', 1200); shot(page, '15-trends-3')
    page.locator('#tr-seg [data-v="30"]').click(); scroll(page, '#tr .ui-scroll', 0); shot(page, '16-trends-month', 900)
    page.locator('#tr-list [data-night]').nth(2).click(); shot(page, '17-past-night', 1200)
    page.locator('#open-set').click(); shot(page, '18-settings', 900)
    b.close()
srv.shutdown()
print(json.dumps({'errors': errors[:20]}))
