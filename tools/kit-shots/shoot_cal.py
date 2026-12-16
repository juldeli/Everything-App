"""Walk Calories. python3 shoot_cal.py OUTDIR [WxH] [dark]"""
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
  const thumb = 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 120"><rect width="160" height="120" fill="#d9cdb8"/><ellipse cx="80" cy="66" rx="58" ry="44" fill="#fff"/><path d="M40 70c10-26 60-34 82-6-14 22-62 30-82 6z" fill="#e9c98f"/><path d="M52 64c14-8 40-10 56-2" stroke="#7cc36b" stroke-width="6" stroke-linecap="round" fill="none"/><circle cx="96" cy="58" r="7" fill="#e5484d"/></svg>');
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  window.host = {
    photo: async () => { await wait(80); return { id: 'p' + Math.random().toString(36).slice(2, 6), thumb, w: 640, h: 480 }; },
    food: async (q) => {
      await wait(window.__slow ? 2500 : 450);
      if (window.__barcodePhoto) return { items: [], total: { kcal: 0, protein: 0, carbs: 0, fat: 0 }, sure: 'high', barcode: '7394376616228', note: '' };
      if (q && q.photo) return { items: [{ name: 'Chicken caesar wrap', grams: 250, kcal: 520, protein: 34, carbs: 46, fat: 21 }, { name: 'Coca-Cola', grams: 330, kcal: 139, protein: 0, carbs: 35, fat: 0 }], total: { kcal: 659, protein: 34, carbs: 81, fat: 21 }, sure: 'high', barcode: '', note: '' };
      return { items: [{ name: 'Scrambled eggs', grams: 120, kcal: 240, protein: 16, carbs: 2, fat: 18 }, { name: 'Toast, buttered', grams: 60, kcal: 210, protein: 5, carbs: 26, fat: 9 }, { name: 'Flat white', grams: 240, kcal: 110, protein: 6, carbs: 9, fat: 6 }], total: { kcal: 560, protein: 27, carbs: 37, fat: 33 }, sure: 'medium', barcode: '', note: '' };
    },
    web: async (src, p) => {
      await wait(300);
      if (src === 'food') return { items: [
        { name: 'Oat drink barista', brand: 'Oatly', code: '7394376616228', per100: { kcal: 61, protein: 1, carbs: 6.6, fat: 3 }, serving: { grams: 250, label: '1 glass (250 ml)' }, pack: '1 l' },
        { name: 'Porridge oats', brand: 'Scott\'s', code: '1', per100: { kcal: 375, protein: 11, carbs: 60, fat: 8 }, serving: { grams: 40, label: '40 g' }, pack: '1 kg' },
        { name: 'Oat bar, golden syrup', brand: 'Nature Valley', code: '2', per100: { kcal: 470, protein: 7.5, carbs: 64, fat: 18 }, serving: { grams: 42, label: '1 bar (42 g)' }, pack: '5 x 42 g' },
        { name: 'Oatcakes', brand: 'Nairn\'s', code: '3', per100: { kcal: 448, protein: 10, carbs: 55, fat: 19 }, serving: null, pack: '250 g' }
      ] };
      if (src === 'barcode') return { item: { name: 'Oat drink barista', brand: 'Oatly', code: p.code, per100: { kcal: 61, protein: 1, carbs: 6.6, fat: 3 }, serving: { grams: 250, label: '1 glass (250 ml)' }, pack: '1 l' } };
      return null;
    }
  };
})();
'''
errors = []
def shot(page, name, wait=650): page.wait_for_timeout(wait); page.screenshot(path=f'{OUT}/{name}.png')
def scroll(page, sel, y): page.locator(sel).evaluate(f'e => e.scrollTo(0, {y})')
with sync_playwright() as pw:
    b = pw.chromium.launch()
    ctx = b.new_context(viewport={'width': W, 'height': H}, device_scale_factor=2, has_touch=True, color_scheme='dark' if DARK else 'light')
    ctx.add_init_script(HOST)
    page = ctx.new_page()
    page.on('console', lambda m: m.type == 'error' and errors.append(m.text))
    page.on('pageerror', lambda e: errors.append('uncaught: ' + str(e)))
    mood = "document.documentElement.setAttribute('data-mood', 'dark'); UI.theme();" if DARK else ''
    page.goto(BASE + '/calories.html'); page.wait_for_timeout(300)
    if DARK: page.evaluate(mood)
    shot(page, '00-empty', 900)
    scroll(page, '#home .ui-scroll', 600); shot(page, '00b-empty-down')
    scroll(page, '#home .ui-scroll', 0)
    page.locator('#hero [data-goal="work"]').click(); shot(page, '01-goal-aim')
    page.locator('#g-body [data-c="lose"]').click(); shot(page, '01b-goal-pace', 700)
    page.locator('#g-body [data-c="0.5"]').click(); page.wait_for_timeout(600)
    page.locator('#g-sex [data-v="f"]').click(); page.locator('#g-age').fill('29'); page.locator('#g-cm').fill('168'); page.locator('#g-kg-a').fill('72'); page.locator('#g-tg-a').fill('65')
    shot(page, '01c-goal-you')
    page.locator('#g-next').click(); page.wait_for_timeout(500)
    page.locator('#g-body [data-c="1.375"]').click(); shot(page, '01d-goal-result', 800)
    page.locator('#g-next').click(); shot(page, '02-goal-set', 900)
    page.locator('#fab').click(); shot(page, '03-log')
    page.locator('#log-opts [data-opt="say"]').click(); page.wait_for_timeout(600)
    page.locator('#say-in').fill('Two eggs on toast and a flat white'); shot(page, '04-say')
    page.evaluate('window.__slow = true')
    page.locator('#say-go').click(); shot(page, '05-est-busy', 900)
    page.evaluate('window.__slow = false'); page.wait_for_timeout(2200); shot(page, '05b-est', 300)
    page.locator('#est-log').click(); shot(page, '06-logged', 900)
    page.locator('#meals [data-add="l"]').click(); page.wait_for_timeout(500)
    page.evaluate('window.__slow = true')
    page.locator('#log-opts [data-opt="snap"]').click(); shot(page, '07-photo-busy', 900)
    page.evaluate('window.__slow = false'); page.wait_for_timeout(2200); shot(page, '07b-photo-est', 300)
    page.locator('#est-log').click(); page.wait_for_timeout(700)
    page.locator('#fab').click(); page.wait_for_timeout(500)
    page.locator('#log-opts [data-opt="find"]').click(); page.wait_for_timeout(500)
    page.locator('#find-q').fill('oat'); page.wait_for_timeout(1200); shot(page, '08-search', 200)
    page.locator('#find-body [data-off]').nth(1).click(); shot(page, '09-amount')
    page.locator('#amt-body [data-q="1.5"]').click(); shot(page, '09b-amount-15', 300)
    page.locator('#amt-add').click(); page.wait_for_timeout(800)
    page.locator('#fab').click(); page.wait_for_timeout(500)
    page.locator('#log-opts [data-opt="code"]').click(); page.wait_for_timeout(500)
    page.locator('#code-in').fill('7394376616228'); shot(page, '10-code', 300)
    page.locator('#code-go').click(); shot(page, '10b-code-amount', 1000)
    page.locator('#amt-add').click(); page.wait_for_timeout(800)
    page.locator('.cl-wbtn.add').click(); page.locator('.cl-wbtn.add').click(); page.locator('.cl-wbtn.add').click(); page.wait_for_timeout(300)
    page.locator('#fab').click(); page.wait_for_timeout(500)
    page.locator('#log-more [data-more="quick"]').click(); page.wait_for_timeout(600)
    page.locator('#q-kcal').fill('180'); page.locator('#q-name').fill('Biscuits'); shot(page, '11-quick', 300)
    page.locator('#q-add').click(); page.wait_for_timeout(800)
    page.locator('#meals [data-burn]').click(); shot(page, '12-burn')
    page.locator('#b-kind [data-k="1"]').click(); page.locator('#b-add').click(); page.wait_for_timeout(800)
    shot(page, '13-home-full', 300)
    scroll(page, '#home .ui-scroll', 520); shot(page, '13b-home-meals')
    scroll(page, '#home .ui-scroll', 5000); shot(page, '13c-home-bottom')
    page.locator('#meals [data-item]').first.click(); shot(page, '14-item')
    page.locator('#i-up').click(); shot(page, '14b-item-more', 300)
    page.locator('#i-save').click(); page.wait_for_timeout(700)
    scroll(page, '#home .ui-scroll', 0); page.wait_for_timeout(300)
    page.locator('#hero-btn').click(); shot(page, '15-eaten', 900)
    page.locator('#hero-btn').click(); page.wait_for_timeout(500)
    page.locator('#home [data-tab="prog"]').click(); shot(page, '16-progress-new', 900)
    page.locator('#prog [data-weigh]').first.click(); shot(page, '17-weigh')
    page.locator('#w-a').fill('71.4'); page.locator('#w-save').click(); page.wait_for_timeout(800)
    page.locator('#prog [data-tab="foods"]').click(); shot(page, '18-foods-new', 800)
    page.evaluate("() => localStorage.clear()")
    page.goto(BASE + '/calories-demo.html'); page.wait_for_timeout(300)
    if DARK: page.evaluate(mood)
    shot(page, '20-demo-home', 1000)
    scroll(page, '#home .ui-scroll', 560); shot(page, '21-demo-meals')
    scroll(page, '#home .ui-scroll', 5000); shot(page, '22-demo-bottom')
    scroll(page, '#home .ui-scroll', 0); page.wait_for_timeout(300)
    page.locator('#week .ui-wday').nth(0).click(); shot(page, '23-demo-past')
    page.locator('#day-pick').click(); shot(page, '24-days')
    page.locator('[data-close="days"]').click(); page.wait_for_timeout(500)
    page.locator('#home [data-tab="prog"]').click(); shot(page, '25-demo-prog', 1200)
    scroll(page, '#prog .ui-scroll', 560); shot(page, '26-demo-prog-2')
    scroll(page, '#prog .ui-scroll', 5000); shot(page, '27-demo-prog-3')
    scroll(page, '#prog .ui-scroll', 0)
    page.locator('#range [data-v="7"]').click(); shot(page, '28-prog-7', 900)
    page.locator('#range [data-v="365"]').click(); shot(page, '29-prog-year', 900)
    page.locator('#prog [data-tab="foods"]').click(); shot(page, '30-foods', 800)
    page.locator('#f-tab [data-v="mine"]').click(); shot(page, '31-foods-mine')
    page.locator('#foods [data-tab="home"]').click(); page.wait_for_timeout(600)
    page.locator('#open-set').click(); shot(page, '32-settings', 900)
    scroll(page, '#set .ui-scroll', 5000); shot(page, '33-settings-down')
    page.locator('#set [data-unit="w"] [data-v="st"]').click(); page.locator('#set [data-unit="e"] [data-v="kj"]').click(); page.wait_for_timeout(300)
    page.locator('#set [data-back]').click(); page.wait_for_timeout(600); shot(page, '34-kj-home')
    page.locator('#home [data-tab="prog"]').click(); shot(page, '35-st-prog', 1000)
    page.locator('#prog [data-tab="home"]').click(); page.wait_for_timeout(500)
    page.locator('#fab').click(); shot(page, '36-log-demo')
    b.close()
srv.shutdown()
print(json.dumps({'errors': errors[:20]}))
