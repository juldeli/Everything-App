"""Walk the reading tracker. python3 shoot_bk.py OUTDIR [WxH] [dark]"""
import os, sys, functools, http.server, threading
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
HOST = """window.host = { web: async (src, q) => src === 'books' ? { items: [{ title: 'The Midnight Garden', author: 'Ada Brennan', year: 2019, pages: 352 }, { title: 'Midnight Trains', author: 'Owen Clarke', year: 2021, pages: 288 }, { title: 'A Midnight Atlas', author: 'R. S. Kale', year: 2016, pages: 410 }], source: 'Open Library' } : null,
 photo: async () => null, importRows: async () => null };"""
with sync_playwright() as pw:
    b = pw.chromium.launch()
    ctx = b.new_context(viewport={'width': W, 'height': H}, device_scale_factor=2, has_touch=True, color_scheme='dark' if DARK else 'light')
    ctx.add_init_script(HOST)
    page = ctx.new_page()
    page.on('console', lambda m: m.type == 'error' and errors.append(m.text))
    page.on('pageerror', lambda e: errors.append('uncaught: ' + str(e)))
    mood = "document.documentElement.setAttribute('data-mood', 'dark'); UI.theme();"
    page.goto(BASE + '/books.html'); page.wait_for_timeout(300)
    if DARK: page.evaluate(mood)
    shot(page, '00-empty', 900)
    page.locator('#lib .bk-rb.fill').click(); page.wait_for_timeout(500); page.locator('#a-q').fill('midnight'); page.wait_for_timeout(900); shot(page, '01-search', 300)
    page.locator('#a-res [data-r="0"]').click(); shot(page, '02-edit', 900)
    page.locator('#e-status [data-st="reading"]').click(); page.locator('#e-save').click(); shot(page, '03-reading', 900)
    page.locator('#now [data-upd]').first.click(); page.wait_for_timeout(500); page.locator('#u-pg').fill('120'); page.wait_for_timeout(200); shot(page, '04-update', 300)
    page.locator('#u-save').click(); page.wait_for_timeout(700)
    page.locator('#now [data-timer]').first.click(); page.wait_for_timeout(2500); shot(page, '05-timer', 300)
    page.locator('#t-stop').click(); page.wait_for_timeout(900); page.locator('#u-pg').fill('146'); page.locator('#u-save').click(); page.wait_for_timeout(700)
    page.locator('#now [data-open]').first.click(); shot(page, '06-book', 900)
    page.locator('#b-rate [data-rt="4"]').click(); page.locator('#b-qadd').click(); page.wait_for_timeout(500); page.locator('#q-text').fill('Every garden keeps a secret for the one who waits.'); page.locator('#q-save').click(); page.wait_for_timeout(700)
    scroll(page, '#book .ui-scroll', 520); shot(page, '07-book-down')
    page.locator('#book [data-back]').click(); page.wait_for_timeout(500)
    page.locator('#lib .bk-rb.fill').click(); page.wait_for_timeout(500); page.locator('#a-own').click(); page.wait_for_timeout(700)
    page.locator('#e-t').fill('The Glass Orchard'); page.locator('#e-a').fill('Beatrix Lyle'); page.locator('#e-p').fill('402'); page.locator('#e-status [data-st="read"]').click(); page.locator('#e-save').click(); shot(page, '08-added-read', 900)
    scroll(page, '#lib .ui-scroll', 420); shot(page, '09-lib-down')
    page.locator('#lib [data-tab="st"]').click(); shot(page, '10-stats', 900)
    page.evaluate("() => localStorage.clear()")
    page.goto(BASE + '/books-demo.html'); page.wait_for_timeout(300)
    if DARK: page.evaluate(mood)
    shot(page, '20-demo', 1000)
    scroll(page, '#lib .ui-scroll', 420); shot(page, '21-demo-2')
    scroll(page, '#lib .ui-scroll', 900); shot(page, '22-demo-3')
    scroll(page, '#lib .ui-scroll', 5000); shot(page, '23-demo-4')
    page.locator('#lib [data-tab="st"]').click(); shot(page, '24-demo-stats', 900)
    scroll(page, '#st .ui-scroll', 600); shot(page, '25-demo-stats-2')
    scroll(page, '#st .ui-scroll', 5000); shot(page, '26-demo-stats-3')
    page.locator('#st [data-tab="lib"]').click(); page.wait_for_timeout(500); scroll(page, '#lib .ui-scroll', 0)
    page.locator('#now [data-open]').first.click(); shot(page, '27-demo-book', 900)
    scroll(page, '#book .ui-scroll', 560); shot(page, '28-demo-book-2')
    page.locator('#book [data-back]').click(); page.wait_for_timeout(500); page.locator('#lib [data-settings]').first.click(); shot(page, '29-settings', 800)
    b.close()
srv.shutdown()
print('errors:', errors)
