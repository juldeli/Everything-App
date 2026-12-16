"""Walk the hand-made Flashcards app on the kit and take pictures of every screen.
python3 shoot.py OUTDIR [dark] [WxH]"""
import json, os, subprocess, sys, time, functools, http.server, threading
from playwright.sync_api import sync_playwright

OUT = sys.argv[1]
DARK = 'dark' in sys.argv[2:]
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

def shot(page, name):
    page.wait_for_timeout(650)
    page.screenshot(path=f'{OUT}/{name}.png')

def store(page):
    return page.evaluate("() => JSON.parse(localStorage.getItem('ui:cards:v1') || 'null')")

def answer_for(page, prompt):
    s = store(page)
    for st in s['sets']:
        for c in st['cards']:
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
    ctx = b.new_context(viewport={'width': W, 'height': H}, device_scale_factor=2, color_scheme='dark' if DARK else 'light', has_touch=True)
    page = ctx.new_page()
    page.on('console', lambda m: m.type == 'error' and errors.append(m.text))
    page.on('pageerror', lambda e: errors.append('uncaught: ' + str(e)))

    # empty first
    page.goto(BASE + '/flashcards.html'); shot(page, '00-empty')
    page.evaluate("() => localStorage.clear()")
    page.goto(BASE + '/flashcards-demo.html'); shot(page, '01-home')
    page.locator('#sets [data-set]').first.click(); shot(page, '02-set')
    page.locator('#set .ui-scroll').evaluate('e => e.scrollTo(0, 420)'); shot(page, '02b-set-cards')
    page.locator('#set .ui-scroll').evaluate('e => e.scrollTo(0, 0)')

    # flashcards
    page.locator('#modes [data-mode="flash"]').click(); shot(page, '03-flash')
    page.locator('#flash-wrap').click(); shot(page, '04-flash-flipped')
    box = page.locator('#flash-wrap').bounding_box()
    x, y = box['x'] + box['width'] / 2, box['y'] + box['height'] / 2
    page.mouse.move(x, y); page.mouse.down()
    for i in range(1, 7):
        page.mouse.move(x + 22 * i, y + 3 * i); page.wait_for_timeout(12)
    page.wait_for_timeout(200); page.screenshot(path=f'{OUT}/05-flash-swiping.png')
    page.mouse.move(x + 200, y + 20); page.mouse.up(); page.wait_for_timeout(450)
    shot(page, '05b-flash-next')
    n = len(store(page)['sets'][0]['cards'])
    for i in range(n - 1):
        swipe(page, '#flash-wrap', 180 if i % 3 else -180)
    shot(page, '06-flash-done')
    page.locator('#flash [data-opts]').click(); shot(page, '06b-options')
    page.locator('#opts-done').click(); page.wait_for_timeout(500)
    page.locator('#flash [data-back]').click(); page.wait_for_timeout(500)

    # learn, played right
    page.locator('#modes [data-mode="learn"]').click(); shot(page, '07-learn-mc')
    seen = set(); k = 0
    for step in range(60):
        if page.locator('#learn-more').count():
            if 'round' not in seen:
                shot(page, '09-learn-round'); seen.add('round')
            page.locator('#learn-more').click(); page.wait_for_timeout(400); continue
        if page.locator('#lf-test').count():
            shot(page, '10-learn-finished'); break
        prompt = page.locator('#learn-body .fc-ask .say').inner_text()
        ans = answer_for(page, prompt)
        if page.locator('#learn-in').count():
            if 'wr' not in seen:
                shot(page, '08-learn-typed'); seen.add('wr')
                page.locator('#learn-in').fill('no idea'); page.locator('#learn-check').click(); shot(page, '08b-learn-wrong')
                page.locator('#learn-next').click(); page.wait_for_timeout(300); continue
            page.locator('#learn-in').fill(ans or 'x'); page.locator('#learn-check').click(); page.wait_for_timeout(250)
            if 'wrok' not in seen:
                shot(page, '08c-learn-right'); seen.add('wrok')
            page.locator('#learn-next').click(); page.wait_for_timeout(300)
        else:
            choice = page.locator('#learn-body .ui-choice', has_text=ans).first if ans else page.locator('#learn-body .ui-choice').first
            choice.click(); page.wait_for_timeout(200)
            if 'mcok' not in seen:
                shot(page, '07b-learn-picked'); seen.add('mcok')
            page.wait_for_timeout(1000)
            if page.locator('#learn-next').count():
                page.locator('#learn-next').click(); page.wait_for_timeout(300)
    page.locator('#learn [data-back]').click(); page.wait_for_timeout(500)

    # test
    page.locator('#modes [data-mode="test"]').click(); shot(page, '11-test-setup')
    page.locator('#ts-go').click(); shot(page, '12-test')
    page.locator('#test-body [data-q] .ui-choice').first.click()
    page.locator('#test-body .ui-scroll, #test-body').first.evaluate('e => e.scrollTo(0, 900)'); shot(page, '12b-test-mid')
    for el in page.locator('#test-body [data-in]').all()[:3]:
        el.fill('to speak')
    page.locator('#test-submit').click(); page.wait_for_timeout(900); shot(page, '13-test-score')
    page.locator('#test [data-back]').click(); page.wait_for_timeout(500)

    # match, played with one miss
    page.locator('#modes [data-mode="match"]').click(); shot(page, '14-match')
    s = store(page); pairs = {}
    for c in s['sets'][0]['cards']:
        pairs[c['t']] = c['d']
    tiles = page.locator('#match-grid .ui-tile')
    texts = [tiles.nth(i).inner_text() for i in range(tiles.count())]
    terms = [t for t in texts if t in pairs]
    tiles.nth(texts.index(terms[0])).click(); page.wait_for_timeout(120)
    wrong = next(i for i, t in enumerate(texts) if t != pairs[terms[0]] and t not in pairs)
    tiles.nth(wrong).click(); page.wait_for_timeout(120); page.screenshot(path=f'{OUT}/14b-match-miss.png')
    page.wait_for_timeout(400)
    for i, t in enumerate(terms):
        tiles.nth(texts.index(t)).click(); page.wait_for_timeout(60)
        if i == 1:
            page.screenshot(path=f'{OUT}/14c-match-picked.png')
        tiles.nth(texts.index(pairs[t])).click(); page.wait_for_timeout(260)
    shot(page, '15-match-done')
    page.locator('#match [data-back]').click(); page.wait_for_timeout(500)

    # edit
    page.locator('#set-edit').click(); shot(page, '16-edit')
    page.locator('#edit-cancel').click(); page.wait_for_timeout(500)
    page.locator('#set [data-back]').click(); page.wait_for_timeout(500); shot(page, '17-home-after')
    page.locator('#home-import').click(); page.wait_for_timeout(500)
    page.locator('#imp-text').fill('la mesa\tthe table\nla silla\tthe chair\nel libro\tthe book'); shot(page, '18-import')
    page.locator('#imp-add').click(); page.wait_for_timeout(900); shot(page, '19-imported-set')
    b.close()
srv.shutdown()
print(json.dumps({'errors': errors[:20]}))
