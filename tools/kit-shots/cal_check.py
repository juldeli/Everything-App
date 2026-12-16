import functools, http.server, threading
from playwright.sync_api import sync_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory='/home/claude/everything-app/kit/out'))
threading.Thread(target=srv.serve_forever, daemon=True).start()
with sync_playwright() as pw:
    b = pw.chromium.launch(); p = b.new_page(viewport={'width': 390, 'height': 784})
    p.goto(f'http://127.0.0.1:{srv.server_address[1]}/habits-demo.html'); p.wait_for_timeout(500)
    p.locator('#quits [data-q]').first.click(); p.wait_for_timeout(600)
    print(p.evaluate("() => [...document.querySelectorAll('#q-cal .ui-cal-d')].slice(10,16).map(e => e.className + ' | ' + getComputedStyle(e.firstChild).backgroundColor)"))
    b.close()
srv.shutdown()
