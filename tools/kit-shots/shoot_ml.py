"""Walk Calories. python3 shoot_ml.py OUTDIR [WxH] [dark]"""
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
HOST = r'''
(() => {
  const thumb = 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 120"><rect width="160" height="120" fill="#d9cdb8"/><ellipse cx="80" cy="66" rx="58" ry="44" fill="#fff"/><path d="M40 70c10-26 60-34 82-6-14 22-62 30-82 6z" fill="#c0703a"/><path d="M52 64c14-8 40-10 56-2" stroke="#7cc36b" stroke-width="6" stroke-linecap="round" fill="none"/><circle cx="96" cy="58" r="7" fill="#e5484d"/></svg>');
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  window.host = {
    photo: async () => { await wait(80); return { id: 'p1', thumb, w: 640, h: 480 }; },
    food: async (q) => { await wait(400); return { items: [], total: { kcal: 2440, protein: 128, carbs: 210, fat: 112 }, sure: 'medium', barcode: '', note: '' }; },
    ai: async (q, o) => { await wait(500); return { title: 'Creamy garlic mushroom pasta', serves: 2, minutes: 20, ingredients: ['200 g tagliatelle', '250 g chestnut mushrooms', '2 garlic cloves', '150 ml double cream', '30 g parmesan', '1 tbsp olive oil', 'handful of parsley'], steps: ['Cook the pasta for 10 minutes.', 'Fry the sliced mushrooms in the oil for 6 minutes until golden.', 'Add the garlic for 1 minute, then the cream and parmesan.', 'Toss through the pasta with a splash of the cooking water and the parsley.'], meal: 'dinner', source: 'a cooking video' }; },
    web: async (src, p) => { await wait(200); if (src === 'image' && window.__img) return { found: true, image: thumb, credit: 'A. Cook, CC BY-SA 4.0, Wikimedia Commons' }; if (src === 'image') return { found: false }; return null; }
  };
})();
'''

errors = []
def shot(page, name, wait=650): page.wait_for_timeout(wait); page.screenshot(path=f'{OUT}/{name}.png')
def scroll(page, sel, y): page.locator(sel).evaluate(f'e => e.scrollTo(0, {y})')
DARKJS = "var r=document.documentElement; r.setAttribute('data-mood','dark'); UI.theme();"
with sync_playwright() as pw:
    b = pw.chromium.launch()
    ctx = b.new_context(viewport={'width': W, 'height': H}, device_scale_factor=2, has_touch=True, color_scheme='dark' if DARK else 'light')
    ctx.add_init_script("(() => { const T = new Date(); T.setHours(13, 20, 0, 0); const RealDate = Date; const off = T.getTime() - RealDate.now(); class D extends RealDate { constructor(...a) { if (a.length) super(...a); else super(RealDate.now() + off); } static now() { return RealDate.now() + off; } } window.Date = D; })();")
    ctx.add_init_script(HOST)
    page = ctx.new_page()
    page.on('console', lambda m: m.type == 'error' and errors.append(m.text))
    page.on('pageerror', lambda e: errors.append('uncaught: ' + str(e)))
    page.goto(BASE + '/meals.html'); page.wait_for_timeout(300)
    if DARK: page.evaluate(DARKJS)
    shot(page, '00-plan-empty', 900)
    page.locator('#pl-one').click(); shot(page, '01-pick', 900)
    page.locator('#pk-list [data-r]').first.click(); shot(page, '02-plan-one', 900)
    page.locator('#pl-fill').click(); shot(page, '03-filled', 900)
    scroll(page, '#pl .ui-scroll', 420); shot(page, '03b-filled-2', 400)
    scroll(page, '#pl .ui-scroll', 0); page.wait_for_timeout(300)
    page.locator('#pl-shop').click(); shot(page, '04-shopped', 700)
    page.locator('#pl-body [data-meal]').first.click(); shot(page, '05-recipe', 1000)
    scroll(page, '#rp .ui-scroll', 520); shot(page, '06-recipe-2', 400)
    page.locator('#rp-up').click(); page.locator('#rp-up').click(); shot(page, '06b-scaled', 400)
    scroll(page, '#rp .ui-scroll', 1100); shot(page, '07-method', 400)
    page.locator('#rp-cook').click(); shot(page, '08-cook', 800)
    page.locator('#ck-next').click(); page.locator('#ck-next').click(); shot(page, '09-cook-3', 600)
    if page.locator('#ck-t').count(): page.locator('#ck-t').click(); shot(page, '09b-timer', 1300)
    page.locator('#ck-x').click(); page.wait_for_timeout(500)
    page.locator('#rp-plan').click(); shot(page, '10-addplan', 800)
    page.evaluate("() => UI.close('sh-plan')"); page.wait_for_timeout(400)
    page.locator('#rp-back').click(); page.wait_for_timeout(500)
    page.locator('#pl [data-tab="gr"]').click(); shot(page, '11-groceries', 900)
    scroll(page, '#gr .ui-scroll', 600); shot(page, '11b-groceries-2', 400)
    scroll(page, '#gr .ui-scroll', 0); page.wait_for_timeout(300)
    page.locator('#gr-in').fill('6 eggs'); page.locator('#gr-go').click(); page.wait_for_timeout(400)
    page.locator('#gr-body .ml-gi').first.click(); shot(page, '12-ticked', 900)
    page.locator('#gr [data-tab="dc"]').click(); shot(page, '13-discover', 900)
    scroll(page, '#dc .ui-scroll', 560); shot(page, '13b-discover-2', 400)
    scroll(page, '#dc .ui-scroll', 0); page.wait_for_timeout(300)
    page.locator('#dc-f [data-f="protein"]').click(); shot(page, '14-filter', 700)
    page.locator('#dc-list [data-open]').first.click(); page.wait_for_timeout(700)
    page.locator('#rp-save').click(); shot(page, '15-saved', 700)
    page.locator('#rp-back').click(); page.wait_for_timeout(500)
    page.locator('#dc [data-tab="rc"]').click(); shot(page, '16-recipes', 900)
    page.locator('#rc-add').click(); shot(page, '17-addmenu', 700)
    page.locator('#mn-list [data-mi]').first.click(); page.wait_for_timeout(500)
    page.locator('#ps-x').fill('Creamy garlic mushroom pasta. Serves 2. 200g tagliatelle, 250g mushrooms, 2 garlic cloves, 150ml double cream, 30g parmesan. Cook pasta 10 min, fry mushrooms, add garlic, cream, parmesan.'); shot(page, '18-paste', 400)
    page.locator('#ps-go').click(); shot(page, '19-editor', 1400)
    page.locator('#ed-est').click(); shot(page, '19b-estimated', 900)
    page.locator('#ed-save').click(); shot(page, '20-own-recipe', 1300)
    page.locator('#rp-back').click(); page.wait_for_timeout(500)
    page.locator('#rc-have').click(); page.locator('#hv-q').fill('chicken, rice'); page.locator('#hv-go').click(); shot(page, '21-have', 900)
    page.evaluate("() => { window.__img = 1; }")
    page.evaluate("() => localStorage.clear()")
    page.goto(BASE + '/meals-demo.html'); page.wait_for_timeout(300)
    page.evaluate("() => { window.__img = 1; }")
    if DARK: page.evaluate(DARKJS)
    shot(page, '30-demo-plan', 1400)
    scroll(page, '#pl .ui-scroll', 500); shot(page, '31-demo-plan-2', 500)
    scroll(page, '#pl .ui-scroll', 0); page.wait_for_timeout(300)
    page.locator('#pl [data-tab="gr"]').click(); shot(page, '32-demo-groceries', 900)
    page.locator('#gr [data-tab="rc"]').click(); shot(page, '33-demo-recipes', 1200)
    page.locator('#rc-body [data-open]').first.click(); shot(page, '34-demo-recipe', 1200)
    page.locator('#rp-back').click(); page.wait_for_timeout(400)
    page.locator('#rc [data-tab="dc"]').click(); shot(page, '35-demo-discover', 1200)
    page.locator('#dc [data-tab="pl"]').click(); page.wait_for_timeout(400)
    page.locator('#pl-set').click(); shot(page, '36-settings', 900)
    b.close()
srv.shutdown()
print(json.dumps({'errors': errors[:20]}))
