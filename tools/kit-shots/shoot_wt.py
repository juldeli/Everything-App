"""Walk the weight app. python3 shoot_wt.py OUTDIR [WxH] [dark] [st]"""
import json, os, sys, functools, http.server, threading
from playwright.sync_api import sync_playwright
OUT = sys.argv[1]
SIZE = next((a for a in sys.argv[2:] if 'x' in a), '390x784'); W, H = map(int, SIZE.split('x'))
DARK = 'dark' in sys.argv[2:]; ST = 'st' in sys.argv[2:]
os.makedirs(OUT, exist_ok=True)
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory='/home/claude/everything-app/kit/out'))
threading.Thread(target=srv.serve_forever, daemon=True).start()
BASE = f'http://127.0.0.1:{srv.server_address[1]}'
errors = []
def shot(page, name, wait=650): page.wait_for_timeout(wait); page.screenshot(path=f'{OUT}/{name}.png')
def scroll(page, sel, y): page.locator(sel).evaluate(f'e => e.scrollTo(0, {y})')
DARKJS = "var r=document.documentElement; r.setAttribute('data-mood','dark'); UI.theme();"
with sync_playwright() as pw:
    b = pw.chromium.launch()
    ctx = b.new_context(viewport={'width': W, 'height': H}, device_scale_factor=2, has_touch=True, color_scheme='dark' if DARK else 'light')
    page = ctx.new_page()
    page.on('console', lambda m: m.type == 'error' and errors.append(m.text))
    page.on('pageerror', lambda e: errors.append('uncaught: ' + str(e)))
    page.goto(BASE + '/weight.html'); page.wait_for_timeout(300)
    if DARK: page.evaluate(DARKJS)
    shot(page, '00-empty', 900)
    page.locator('#su-body [data-log2]').click(); shot(page, '01-log', 900)
    page.locator('#lg-w').fill('82.4'); page.locator('#lg-note').fill('After a run'); shot(page, '02-log-filled', 300)
    page.locator('#lg-go').click(); shot(page, '03-first', 1200)
    page.locator('#su-body [data-log]').first.click() if page.locator('#su-body [data-log]').count() else page.locator('#su [data-log]').first.click()
    page.wait_for_timeout(600); page.locator('#lg-prev').click(); page.locator('#lg-plus').click(); page.locator('#lg-plus').click(); shot(page, '04-log-yesterday', 400)
    page.locator('#lg-go').click(); page.wait_for_timeout(800)
    page.locator('#go-goal').click(); shot(page, '05-goal', 900)
    page.locator('#gl-adult [data-v="y"]').click(); page.wait_for_timeout(200)
    page.locator('#gl-cm').fill('178'); page.locator('#gl-g').fill('55'); page.locator('#gl-save').click(); shot(page, '06-goal-too-low', 500)
    page.locator('#gl-g').fill('76'); page.locator('#gl-save').click(); shot(page, '07-goal-saved', 1200)
    scroll(page, '#su .ui-scroll', 5000); shot(page, '08-summary-down')
    page.locator('#su [data-tab="lb"]').click(); shot(page, '09-logbook', 800)
    page.locator('#lb [data-tab="set"]').click(); shot(page, '10-settings', 800)
    page.evaluate("() => localStorage.clear()")
    page.goto(BASE + '/weight-demo.html'); page.wait_for_timeout(300)
    if DARK: page.evaluate(DARKJS)
    if ST:
        page.evaluate("() => {}")
    shot(page, '20-demo', 1500)
    scroll(page, '#su .ui-scroll', 520); shot(page, '21-demo-2', 400)
    scroll(page, '#su .ui-scroll', 1100); shot(page, '22-demo-3', 400)
    scroll(page, '#su .ui-scroll', 5000); shot(page, '23-demo-4', 400)
    scroll(page, '#su .ui-scroll', 0); page.wait_for_timeout(300)
    page.locator('#pr-k [data-v="pace"]').click() if page.locator('#pr-k [data-v="pace"]').count() else None
    scroll(page, '#su .ui-scroll', 1100); shot(page, '24-demo-pace', 500)
    page.locator('#su [data-tab="rp"]').click(); shot(page, '25-reports', 1000)
    scroll(page, '#rp .ui-scroll', 600); shot(page, '26-reports-2', 400)
    page.locator('#rng [data-v="0"]').click(); scroll(page, '#rp .ui-scroll', 0); shot(page, '27-reports-all', 800)
    page.locator('#rp [data-tab="lb"]').click(); shot(page, '28-logbook', 900)
    page.locator('#lb-body .wt-row').nth(2).click(); shot(page, '29-edit', 900)
    page.locator('[data-close="sh-log"]').click(); page.wait_for_timeout(500)
    page.locator('#lb [data-tab="set"]').click(); page.wait_for_timeout(500)
    page.locator('#s-u [data-v="st"]').click(); page.wait_for_timeout(300)
    page.locator('#set [data-tab="su"]').click(); shot(page, '30-stones', 1300)
    page.locator('#su [data-log]').first.click(); shot(page, '31-stones-log', 900)
    page.locator('[data-close="sh-log"]').click(); page.wait_for_timeout(500)
    page.locator('#go-goal').click(); shot(page, '32-stones-goal', 900)
    b.close()
srv.shutdown()
print(json.dumps({'errors': errors[:20]}))
