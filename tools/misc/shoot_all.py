import functools, http.server, threading, datetime, os, sys, subprocess
from playwright.sync_api import sync_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory='/tmp/shotsrc'))
threading.Thread(target=srv.serve_forever, daemon=True).start()
B = f'http://127.0.0.1:{srv.server_address[1]}'
apps = sorted(f[:-10] for f in os.listdir('/tmp/shotsrc') if f.endswith('-demo.html'))
out = {}
with sync_playwright() as pw:
    b = pw.chromium.launch()
    for a in apps:
        ctx = b.new_context(viewport={'width': 390, 'height': 774}, device_scale_factor=2, has_touch=True)
        pg = ctx.new_page(); pg.clock.install(time=datetime.datetime(2026, 12, 15, 12, 40))
        pg.goto(f'{B}/{a}-demo.html'); pg.clock.run_for(2500); pg.wait_for_timeout(700)
        p = f'/home/claude/picker/full/{a}.png'; pg.screenshot(path=p); ctx.close()
        glow = subprocess.run(['python3', '/home/claude/everything-app/scripts/example-shot.py', p, f'/home/claude/picker/ex/kit-{a}.webp'], capture_output=True, text=True).stdout.strip()
        out[a] = glow; print(a, glow, flush=True)
    b.close()
import json; json.dump(out, open('/home/claude/picker/glows.json', 'w'))
