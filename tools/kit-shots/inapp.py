"""Open the hand-made Flashcards app the way Julian will: the real Everything app (dist/), a look link, the server stood in for.
python3 inapp.py OUTDIR [dark]"""
import json, os, sys, functools, http.server, threading
from playwright.sync_api import sync_playwright

OUT = sys.argv[1]; DARK = 'dark' in sys.argv[2:]
os.makedirs(OUT, exist_ok=True)
NEW = 'bdf563df-dead-498b-b4fb-46edff368cce'
HB = '3a19233f-a66f-4de2-833a-e0e6d448366c'
OLD = '3d8af46e-4889-45f9-8e13-6867375e8ece'
APP = open('/home/claude/everything-app/kit/out/flashcards-demo.html', encoding='utf-8').read()
HBDOC = open('/home/claude/everything-app/kit/out/habits-demo.html', encoding='utf-8').read()
OLD_DOC = '<!doctype html><html><head><title>Quizlet</title><!-- NAME: Quizlet\nIDEA: stand-in\nPALETTE: #ffffff, #f4f4f4, #222222, #4255ff --></head><body style="font:17px system-ui;padding:20px"><h1>Stand-in</h1></body></html>'

class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory='/home/claude/everything-app/dist'))
threading.Thread(target=srv.serve_forever, daemon=True).start()
PORT = srv.server_address[1]
errs = []

with sync_playwright() as pw:
    b = pw.chromium.launch()
    ctx = b.new_context(viewport={'width': 393, 'height': 852}, has_touch=True, is_mobile=True, device_scale_factor=2, color_scheme='dark' if DARK else 'light')
    page = ctx.new_page()
    page.on('console', lambda m: m.type == 'error' and errs.append(m.text[:200]))
    page.on('pageerror', lambda e: errs.append('uncaught: ' + str(e)[:200]))
    ok = lambda route, body='{"ok":true}': route.fulfill(status=200, content_type='application/json', headers={'access-control-allow-origin': '*'}, body=body)
    def spike(route):
        i = route.request.url.split('id=')[-1][:36]
        doc = {NEW: APP, HB: HBDOC, OLD: OLD_DOC}.get(i)
        route.fulfill(status=200, content_type='application/json', headers={'access-control-allow-origin': '*'}, body=json.dumps({'ok': True, 'wish': 'test', 'html': doc} if doc else {'ok': False}))
    page.route('**/functions/v1/app-spike*', spike)
    page.route('**/functions/v1/ai', lambda route: ok(route, json.dumps({'ok': True, 'key': True, 'ai': True})))
    page.route('**/functions/v1/keep', lambda route: ok(route))
    page.route('**/functions/v1/net', lambda route: ok(route, '{"ok":false}'))
    page.route('**/*posthog.com/**', lambda route: ok(route, '{}'))
    page.goto(f'http://127.0.0.1:{PORT}/index.html?owner=1&i=test7&look={NEW},{HB},{OLD}')
    page.wait_for_selector('.h-bans', timeout=8000); page.wait_for_timeout(2500)
    page.screenshot(path=f'{OUT}/1-library.png')
    page.locator('.h-ban').first.click()
    page.wait_for_selector('.ap-frame', timeout=8000); page.wait_for_timeout(1500)
    page.screenshot(path=f'{OUT}/2-open.png')
    f = page.frame_locator('.ap-frame')
    f.locator('#sets [data-set]').first.click(); page.wait_for_timeout(900)
    page.screenshot(path=f'{OUT}/3-set.png')
    f.locator('#modes [data-mode="flash"]').click(); page.wait_for_timeout(900)
    f.locator('#flash-wrap').click(); page.wait_for_timeout(800)
    page.screenshot(path=f'{OUT}/4-flash.png')
    box = f.locator('#flash-wrap').bounding_box()
    x, y = box['x'] + box['width'] / 2, box['y'] + box['height'] / 2
    page.mouse.move(x, y); page.mouse.down()
    for i in range(1, 9):
        page.mouse.move(x - 25 * i, y + 2 * i); page.wait_for_timeout(15)
    page.mouse.up(); page.wait_for_timeout(700)
    learn = f.locator('#flash-learn').inner_text()
    page.screenshot(path=f'{OUT}/5-after-swipe.png')
    page.locator('.ap-top button').first.click(); page.wait_for_selector('.h-bans', timeout=8000); page.wait_for_timeout(1500)
    page.screenshot(path=f'{OUT}/6-library-again.png')
    page.locator('.h-ban').nth(1).click(); page.wait_for_selector('.ap-frame', timeout=8000); page.wait_for_timeout(1500)
    g = page.frame_locator('.ap-frame')
    g.locator('#tiles [data-tick]').first.click(); page.wait_for_timeout(700)
    page.screenshot(path=f'{OUT}/7-habits.png')
    g.locator('#quits [data-q]').first.click(); page.wait_for_timeout(900)
    page.screenshot(path=f'{OUT}/8-quit.png')
    saved = page.evaluate("() => new Promise(r => { const q = indexedDB.open('keyval-store'); q.onsuccess = () => { try { const t = q.result.transaction('keyval').objectStore('keyval').getAllKeys(); t.onsuccess = () => r(t.result); } catch (e) { r(String(e)); } }; q.onerror = () => r('none'); })")
    b.close()
srv.shutdown()
print(json.dumps({'errors': errs[:12], 'stillLearningCount': learn, 'deviceKeys': saved}, ensure_ascii=False))
