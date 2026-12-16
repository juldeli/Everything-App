"""Walk the planner. python3 shoot_pl.py OUTDIR [WxH] [dark] [ai]"""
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
DARKJS = "var r=document.documentElement; r.setAttribute('data-mood','dark'); UI.theme();"
# a stand-in AI that plans a day
AIHOST = """window.host = { ai: function (q, o) { return new Promise(function (r) { setTimeout(function () { r({ tasks: [
  { title: 'Gym', start: '17:30', mins: 60, icon: 'dumbbell' }, { title: 'Call Mum', start: '19:00', mins: 20, icon: 'phone' },
  { title: 'Finish the essay', start: '15:00', mins: 120, icon: 'pen' }, { title: 'Food shop', start: '18:40', mins: 15, icon: 'cart' } ] }); }, 400); }); } };"""
with sync_playwright() as pw:
    b = pw.chromium.launch()
    ctx = b.new_context(viewport={'width': W, 'height': H}, device_scale_factor=2, has_touch=True, color_scheme='dark' if DARK else 'light')
    ctx.add_init_script(AIHOST)
    ctx.add_init_script("(() => { const T = new Date(); T.setHours(13, 20, 0, 0); const RealDate = Date; const off = T.getTime() - RealDate.now(); class D extends RealDate { constructor(...a) { if (a.length) super(...a); else super(RealDate.now() + off); } static now() { return RealDate.now() + off; } } window.Date = D; })();")
    page = ctx.new_page()
    page.on('console', lambda m: m.type == 'error' and errors.append(m.text))
    page.on('pageerror', lambda e: errors.append('uncaught: ' + str(e)))
    page.goto(BASE + '/planner.html'); page.wait_for_timeout(300)
    if DARK: page.evaluate(DARKJS)
    shot(page, '00-empty', 900)
    page.locator('#rt-go').click(); shot(page, '01-routine', 900)
    page.locator('#tl [data-add]').click(); shot(page, '02-new', 900)
    page.locator('#tk-n').fill('Gym session'); page.locator('#tk-s').fill('17:30'); page.locator('#tk-s').dispatch_event('change'); page.wait_for_timeout(200)
    page.locator('#tk-dur [data-m="60"]').click(); shot(page, '03-new-filled', 400)
    page.locator('#tk-rep [data-v="weekly"]').click(); page.locator('#tk-days [data-day="3"]').click(); shot(page, '04-weekly', 400)
    scroll(page, '#sh-task .ui-sheet-body', 5000); shot(page, '05-sheet-down', 300)
    page.locator('#tk-go').click(); shot(page, '06-added', 1000)
    page.locator('#tl-body [data-done]').first.click(); shot(page, '07-ticked', 600)
    page.locator('#tl [data-tab="ai"]').click(); page.wait_for_timeout(400)
    page.locator('#ai-q').fill('gym after work, call mum, finish the essay, food shop'); page.locator('#ai-go').click(); shot(page, '08-ai', 1200)
    page.locator('#ai-add').click(); shot(page, '09-ai-added', 1200)
    page.locator('#tl [data-tab="ib"]').click(); page.wait_for_timeout(300)
    page.locator('#ib-q').fill('Renew passport'); page.locator('#ib-add').click(); shot(page, '10-inbox', 700)
    page.locator('#ib [data-tab="set"]').click(); shot(page, '11-settings', 700)
    page.evaluate("() => localStorage.clear()")
    page.goto(BASE + '/planner-demo.html'); page.wait_for_timeout(300)
    if DARK: page.evaluate(DARKJS)
    shot(page, '20-demo', 1300)
    scroll(page, '#tl .ui-scroll', 600); shot(page, '21-demo-2', 400)
    scroll(page, '#tl .ui-scroll', 1300); shot(page, '22-demo-3', 400)
    scroll(page, '#tl .ui-scroll', 0); page.wait_for_timeout(300)
    page.locator('#tl-body .bd').nth(4).click(); shot(page, '23-demo-task', 900)
    page.locator('#tk-ic').click(); shot(page, '24-demo-icons', 500)
    page.locator('[data-close="sh-task"]').click(); page.wait_for_timeout(500)
    page.locator('#week [data-d]').nth(6).click(); shot(page, '25-demo-sunday', 800)
    page.locator('#d-mon').click(); shot(page, '26-month', 900)
    page.locator('[data-close]').first.evaluate('e => 0'); page.keyboard.press('Escape'); page.wait_for_timeout(300)
    b.close()
srv.shutdown()
print(json.dumps({'errors': errors[:20]}))
