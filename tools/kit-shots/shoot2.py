"""Walk Flashcards v2 and take pictures of every screen.
python3 shoot2.py OUTDIR [WxH]"""
import json, os, sys, functools, http.server, threading
from playwright.sync_api import sync_playwright

OUT = sys.argv[1]
SIZE = next((a for a in sys.argv[2:] if 'x' in a), '390x784')
W, H = map(int, SIZE.split('x'))
os.makedirs(OUT, exist_ok=True)
ROOT = '/home/claude/everything-app/kit/out'

class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass

srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=ROOT))
threading.Thread(target=srv.serve_forever, daemon=True).start()
BASE = f'http://127.0.0.1:{srv.server_address[1]}'
errors = []

def shot(page, name, wait=650):
    page.wait_for_timeout(wait)
    page.screenshot(path=f'{OUT}/{name}.png')

def store(page):
    return page.evaluate("() => JSON.parse(localStorage.getItem('ui:cards:v2') || 'null')")

def cards_of(page):
    s = store(page)
    return [c for st in s['sets'] for c in st['cards']], s

def answer_for(page, prompt):
    cards, s = cards_of(page)
    for c in cards:
        front = c['d'] if s['opt']['front'] == 'def' else c['t']
        if front == prompt:
            return c['t'] if s['opt']['front'] == 'def' else c['d']
    return None

def swipe(page, sel, dx):
    box = page.locator(sel).bounding_box()
    x, y = box['x'] + box['width'] / 2, box['y'] + box['height'] / 2
    page.mouse.move(x, y); page.mouse.down()
    for i in range(1, 9):
        page.mouse.move(x + dx * i / 8, y + 4 * i / 8)
        page.wait_for_timeout(12)
    page.mouse.up()
    page.wait_for_timeout(420)

with sync_playwright() as pw:
    b = pw.chromium.launch()
    ctx = b.new_context(viewport={'width': W, 'height': H}, device_scale_factor=2, has_touch=True)
    page = ctx.new_page()
    page.on('console', lambda m: m.type == 'error' and errors.append(m.text))
    page.on('pageerror', lambda e: errors.append('uncaught: ' + str(e)))

    page.goto(BASE + '/flashcards.html'); shot(page, '00-empty', 900)
    page.locator('#home .ui-scroll').evaluate('e => e.scrollTo(0, 400)'); shot(page, '00b-empty-down')
    page.evaluate("() => localStorage.clear()")
    page.goto(BASE + '/flashcards-demo.html'); shot(page, '01-home', 900)
    page.locator('#home .ui-scroll').evaluate('e => e.scrollTo(0, 330)'); shot(page, '01b-home-down')
    page.locator('#home .ui-scroll').evaluate('e => e.scrollTo(0, 2000)'); shot(page, '01c-home-bottom')
    page.locator('#home .ui-scroll').evaluate('e => e.scrollTo(0, 0)'); page.wait_for_timeout(300)
    page.locator('#search').fill('ver'); shot(page, '01d-search')
    page.locator('#search-clr').click(); page.wait_for_timeout(300)
    page.locator('#stat-streak').click(); shot(page, '01e-streak')
    page.locator('#sk-done').click(); page.wait_for_timeout(500)
    page.locator('#badges-all').click(); shot(page, '01f-awards')
    page.locator('#awards [data-back]').click(); page.wait_for_timeout(500)

    page.locator('#sets [data-set]').first.click(); shot(page, '02-set')
    page.locator('#peek .fc-pk').first.click(); shot(page, '02a-set-peek-flipped')
    page.locator('#set .ui-scroll').evaluate('e => e.scrollTo(0, 520)'); shot(page, '02b-set-progress')
    page.locator('#set .ui-scroll').evaluate('e => e.scrollTo(0, 900)'); shot(page, '02c-set-terms')
    page.locator('#set .ui-scroll').evaluate('e => e.scrollTo(0, 0)'); page.wait_for_timeout(300)
    page.locator('#set-more').click(); shot(page, '02d-more')
    page.locator('#mo-done').click(); page.wait_for_timeout(500)

    # flashcards
    page.locator('#modes [data-mode="flash"]').click(); shot(page, '03-flash')
    page.locator('#fl-wrap').click(); shot(page, '03a-flash-flipped')
    box = page.locator('#fl-wrap').bounding_box()
    x, y = box['x'] + box['width'] / 2, box['y'] + box['height'] / 2
    page.mouse.move(x, y); page.mouse.down()
    for i in range(1, 7):
        page.mouse.move(x + 20 * i, y + 3 * i); page.wait_for_timeout(12)
    page.wait_for_timeout(200); page.screenshot(path=f'{OUT}/03b-flash-know.png')
    page.mouse.move(x + 200, y + 20); page.mouse.up(); page.wait_for_timeout(450)
    page.mouse.move(x, y); page.mouse.down()
    for i in range(1, 7):
        page.mouse.move(x - 20 * i, y + 3 * i); page.wait_for_timeout(12)
    page.wait_for_timeout(200); page.screenshot(path=f'{OUT}/03c-flash-learning.png')
    page.mouse.move(x - 200, y + 20); page.mouse.up(); page.wait_for_timeout(450)
    shot(page, '03d-flash-counts')
    n = len(store(page)['sets'][0]['cards'])
    for i in range(n - 2):
        swipe(page, '#fl-wrap', 180 if i % 3 else -180)
    shot(page, '03e-flash-done', 900)
    page.locator('#flash [data-opts]').click(); shot(page, '03f-options')
    page.locator('#op-done').click(); page.wait_for_timeout(500)
    page.locator('#flash [data-close]').click(); page.wait_for_timeout(500)

    # learn, played right (one miss on purpose)
    page.locator('#modes [data-mode="learn"]').click(); shot(page, '04-learn-first')
    seen = set()
    for step in range(90):
        if page.locator('#lf-test').count():
            shot(page, '04z-learn-finished'); break
        if page.locator('#ln-body .fc-roundlist').count():
            if 'round' not in seen:
                shot(page, '04y-learn-round'); seen.add('round')
            page.locator('#ln-next').click(); page.wait_for_timeout(450); continue
        if not page.locator('#ln-body .fc-qtext').count():
            page.wait_for_timeout(300); continue
        prompt = page.locator('#ln-body .fc-qtext').inner_text()
        ans = answer_for(page, prompt)
        if page.locator('#ln-in').count() and page.locator('#ln-in').is_enabled():
            if 'wr' not in seen:
                shot(page, '04a-learn-typed'); seen.add('wr')
                page.locator('#ln-hintbtn').click(); shot(page, '04b-learn-hint', 300)
                page.locator('#ln-in').fill('no idea'); page.locator('#ln-check').click(); shot(page, '04c-learn-wrong')
                page.locator('#ln-next').click(); page.wait_for_timeout(450); continue
            typed = ans or 'x'
            if 'close' not in seen and ans and len(ans) >= 6:
                typed = ans[:2] + ans[3] + ans[2] + ans[4:]
            page.locator('#ln-in').fill(typed); page.locator('#ln-check').click(); page.wait_for_timeout(300)
            if 'close' not in seen and typed != ans:
                shot(page, '04d-learn-close'); seen.add('close')
            page.locator('#ln-next').click(); page.wait_for_timeout(450)
        elif page.locator('#ln-body .fc-opt').count():
            if 'mc' not in seen:
                shot(page, '04e-learn-mc'); seen.add('mc')
            choice = page.locator('#ln-body .fc-opt', has_text=ans).first if ans else page.locator('#ln-body .fc-opt').first
            choice.click(); page.wait_for_timeout(250)
            if 'mcok' not in seen:
                shot(page, '04f-learn-picked', 100); seen.add('mcok')
            page.wait_for_timeout(1000)
            if page.locator('#ln-cta').is_visible() and not page.locator('#ln-body .fc-roundlist').count():
                page.locator('#ln-next').click(); page.wait_for_timeout(450)
        else:
            page.wait_for_timeout(300)
    page.locator('#learn [data-close]').click(); page.wait_for_timeout(500)

    # test
    page.locator('#modes [data-mode="test"]').click(); shot(page, '05-test-setup')
    page.locator('#tu-go').click(); shot(page, '05a-test')
    cards = page.locator('#ts-body .fc-qcard')
    for i in range(cards.count()):
        q = cards.nth(i)
        opts = q.locator('.fc-opt')
        if opts.count():
            opts.nth(i % opts.count()).click()
        else:
            q.locator('[data-in]').fill('to have')
    page.locator('#ts-body').evaluate('e => e.scrollTo(0, 1500)'); shot(page, '05b-test-mid')
    page.locator('#ts-submit').click(); shot(page, '05c-test-score', 1100)
    page.locator('#test [data-close]').click(); page.wait_for_timeout(500)

    # match, with one miss
    page.locator('#modes [data-mode="match"]').click(); shot(page, '06-match-intro')
    page.locator('#mt-start').click(); shot(page, '06a-match', 400)
    s = store(page); pairs = {}
    for c in s['sets'][0]['cards']:
        pairs[c['t']] = c['d']
    tiles = page.locator('#mt-grid .ui-tile')
    texts = [tiles.nth(i).inner_text() for i in range(tiles.count())]
    terms = [t for t in texts if t in pairs]
    tiles.nth(texts.index(terms[0])).click(); page.wait_for_timeout(120)
    wrong = next(i for i, t in enumerate(texts) if t != pairs[terms[0]] and t not in pairs)
    tiles.nth(wrong).click(); page.wait_for_timeout(120); page.screenshot(path=f'{OUT}/06b-match-miss.png')
    page.wait_for_timeout(400)
    for i, t in enumerate(terms):
        tiles.nth(texts.index(t)).click(); page.wait_for_timeout(60)
        if i == 1:
            page.screenshot(path=f'{OUT}/06c-match-picked.png')
        tiles.nth(texts.index(pairs[t])).click(); page.wait_for_timeout(260)
    shot(page, '06d-match-done', 900)
    page.locator('#match [data-close]').click(); page.wait_for_timeout(500)

    # edit, new set, import
    page.locator('#set-edit').click(); shot(page, '07-edit')
    page.locator('#ed-cancel').click(); page.wait_for_timeout(500)
    page.locator('#set [data-back]').click(); page.wait_for_timeout(500)
    page.locator('#home [data-add]').last.click(); shot(page, '08-create')
    page.locator('#ed-cancel').click(); page.wait_for_timeout(500)
    page.locator('#home-import').click(); page.wait_for_timeout(500)
    page.locator('#im-title').fill('Spanish nouns')
    page.locator('#im-text').fill('la mesa\tthe table\nla silla\tthe chair\nel libro\tthe book'); shot(page, '09-import')
    page.locator('#im-add').click(); shot(page, '09a-imported-set', 1200)
    page.locator('#set [data-back]').click(); shot(page, '10-home-after')
    b.close()
srv.shutdown()
print(json.dumps({'errors': errors[:20]}))
