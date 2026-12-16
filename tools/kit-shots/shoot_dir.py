"""Quick walk for a kit app: python3 shoot_any.py APP OUTDIR "action;action;..." [WxH]
Each action: shot:NAME | click:SEL | nth:SEL:N | fill:SEL:TEXT | scroll:SEL:Y | wait:MS | run:MS | first (load the empty app)"""
import os, sys, functools, http.server, threading, datetime
from playwright.sync_api import sync_playwright
APP, OUT, PLAN = sys.argv[1], sys.argv[2], sys.argv[3]
SIZE = next((a for a in sys.argv[4:] if 'x' in a), '390x784'); W, H = map(int, SIZE.split('x'))
os.makedirs(OUT, exist_ok=True)
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=os.environ.get('KITDIR', '/home/claude/everything-app/kit/out')))
threading.Thread(target=srv.serve_forever, daemon=True).start()
BASE = f'http://127.0.0.1:{srv.server_address[1]}'
errors = []
with sync_playwright() as pw:
    b = pw.chromium.launch()
    ctx = b.new_context(viewport={'width': W, 'height': H}, device_scale_factor=2, has_touch=True)
    page = ctx.new_page(); page.clock.install(time=datetime.datetime(2026, 12, 15, 12, 40))
    page.on('console', lambda m: m.type == 'error' and errors.append(m.text))
    page.on('pageerror', lambda e: errors.append('uncaught: ' + str(e)))
    steps = PLAN.split(';')
    url = BASE + '/' + APP + ('.html' if steps and steps[0] == 'first' else '-demo.html')
    page.goto(url); page.wait_for_timeout(900)
    n = 0
    for st in steps:
        if not st or st == 'first': continue
        kind, _, rest = st.partition(':')
        try:
            if kind == 'shot': n += 1; page.wait_for_timeout(600); page.screenshot(path=f'{OUT}/{n:02d}-{rest}.png')
            elif kind == 'click': page.locator(rest).first.click()
            elif kind == 'nth': sel, _, k = rest.rpartition(':'); page.locator(sel).nth(int(k)).click()
            elif kind == 'fill': sel, _, txt = rest.partition('|'); page.locator(sel).first.fill(txt)
            elif kind == 'scroll': sel, _, y = rest.rpartition(':'); page.locator(sel).first.evaluate(f'e => e.scrollTo(0, {y})')
            elif kind == 'wait': page.wait_for_timeout(int(rest))
            elif kind == 'run': page.clock.run_for(int(rest))
            elif kind == 'press': page.keyboard.press(rest)
            elif kind == 'hold': page.locator(rest).first.dispatch_event('contextmenu')
        except Exception as e:
            errors.append(f'step {st}: {str(e)[:120]}')
    b.close()
print('errors:', errors[:8])
