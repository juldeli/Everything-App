"""Walk the revision app. python3 shoot_rv.py OUTDIR [WxH]"""
import os, sys, functools, http.server, threading, datetime
from playwright.sync_api import sync_playwright
OUT = sys.argv[1]
SIZE = next((a for a in sys.argv[2:] if 'x' in a), '390x784'); W, H = map(int, SIZE.split('x'))
os.makedirs(OUT, exist_ok=True)
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory='/home/claude/everything-app/kit/out'))
threading.Thread(target=srv.serve_forever, daemon=True).start()
BASE = f'http://127.0.0.1:{srv.server_address[1]}'
errors = []
def shot(page, name, wait=650): page.wait_for_timeout(wait); page.screenshot(path=f'{OUT}/{name}.png')
def scroll(page, sel, y): page.locator(sel).evaluate(f'e => e.scrollTo(0, {y})')
with sync_playwright() as pw:
    b = pw.chromium.launch()
    for demo in (True, False):
        ctx = b.new_context(viewport={'width': W, 'height': H}, device_scale_factor=2, has_touch=True)
        page = ctx.new_page()
        page.clock.install(time=datetime.datetime(2026, 12, 15, 12, 40))
        page.on('console', lambda m: m.type == 'error' and errors.append(m.text))
        page.on('pageerror', lambda e: errors.append('uncaught: ' + str(e)))
        if not demo:
            page.goto(BASE + '/revision.html'); shot(page, '50-first', 900)
            page.locator('#t-pick [data-n="Maths"]').click(); shot(page, '51-exam-sheet', 700)
            page.locator('#x-save').click(); shot(page, '52-need-date', 500)
            page.locator('#x-date').fill('2027-01-20'); page.locator('#x-save').click(); shot(page, '53-made', 900)
            page.locator('#home [data-tab="plan"]').click(); shot(page, '54-plan', 800)
            ctx.close(); continue
        page.goto(BASE + '/revision-demo.html'); shot(page, '00-home', 1100)
        scroll(page, '#home .ui-scroll', 600); shot(page, '01-home-down')
        scroll(page, '#home .ui-scroll', 0)
        page.locator('#t-body [data-ses]').nth(1).click(); shot(page, '02-session', 800)
        page.locator('#s-done').click(); page.wait_for_timeout(400)
        page.locator('#t-body [data-start]').first.click(); shot(page, '03-timer', 900)
        page.clock.run_for(5 * 60 * 1000); shot(page, '04-timer-5m', 900)
        page.locator('#tm-p').click(); shot(page, '05-paused', 400)
        page.locator('#tm-end').click(); shot(page, '06-how', 600)
        page.locator('#tm-how [data-h="2"]').click(); page.locator('#tm-save').click(); shot(page, '07-after', 900)
        page.locator('#home [data-tab="plan"]').click(); shot(page, '08-plan', 900)
        scroll(page, '#plan .ui-scroll', 700); shot(page, '09-plan-down')
        scroll(page, '#plan .ui-scroll', 0)
        page.locator('#p-body [data-w="7"]').click(); shot(page, '10-next-week', 700)
        page.locator('#p-body [data-day]').nth(2).click(); shot(page, '11-day', 800)
        page.locator('#d-done').click(); page.wait_for_timeout(400)
        page.locator('#plan [data-tab="exams"]').click(); shot(page, '12-exams', 900)
        scroll(page, '#exams .ui-scroll', 800); shot(page, '13-exams-down')
        page.locator('#e-body [data-subj]').first.click(); shot(page, '14-subject', 900)
        scroll(page, '#subj .ui-scroll', 600); shot(page, '15-subject-down')
        page.locator('#j-new').fill('Ratio and proportion'); page.locator('#j-addt').click(); shot(page, '16-topic-added', 700)
        page.locator('#j-edit').click(); shot(page, '17-subject-edit', 700)
        page.locator('#j-cancel').click(); page.wait_for_timeout(400)
        page.locator('#subj [data-back]').click(); page.wait_for_timeout(500)
        page.locator('#e-add').click(); shot(page, '18-add-exam', 700)
        page.locator('#x-cancel').click(); page.wait_for_timeout(400)
        page.locator('#exams [data-tab="home"]').click(); page.wait_for_timeout(400)
        page.locator('#home [data-settings]').click(); shot(page, '19-settings', 900)
        scroll(page, '#set .ui-scroll', 900); shot(page, '20-settings-down', 300)
        ctx.close()
    b.close()
print('errors:', errors[:8])
