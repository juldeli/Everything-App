"""The plant app in front of a lit table (25 December 2026; kit/plan/scene, ?designs=1 "Today"). Opened as Julian opens it, and used:
  python3 tests/scene.py [--engine=webkit]      needs a build in dist (or DIST=)

  stands   four plants on the table, each drawn, nothing runs off the side, the page itself is small
  water    a tap fills the bar, is saved, and can be taken back; feeding is there too; all of them at once
  turn     a finger across turns the plant in front, and one behind comes forward when it is tapped
  tabs     Plants, Calendar and the plus each do what they say; a new plant stands there
  hard     a very long name, a small phone, less motion, nothing kept yet"""
import functools
import http.server
import os
import re
import sys
import threading

from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
arg = dict(a.split('=', 1) for a in sys.argv[1:] if '=' in a)
DIST = os.environ.get('DIST') or os.path.join(ROOT, 'dist')
PORT = int(os.environ.get('SCENE_PORT', '4479'))
problems = []
HOME = '#s-today '


def bad(where, say):
    problems.append(where)
    print(f'  {where}: {say}')


def table(f):
    try:
        return f.evaluate("!!document.querySelector('.sc-now, .sc-none')")
    except Exception:
        return False  # the frame is still coming


def opened(b, errs, w=402, h=874, calm=False, edit=None):
    c = b.new_context(viewport={'width': w, 'height': h}, has_touch=True, reduced_motion='reduce' if calm else 'no-preference')
    g = c.new_page()
    g.on('pageerror', lambda e: errs.append(str(e)[:200]))
    if edit:
        g.route('**/plants.demo*.js', lambda r: r.fulfill(body=edit(r.fetch().text()), content_type='text/javascript'))
    g.goto(f'http://127.0.0.1:{PORT}/index.html?designs=1')
    g.locator('.ds-card[aria-label="Today"]').click(timeout=20000)
    g.locator('.ds-go').click()
    g.locator('.ds').wait_for(state='detached', timeout=10000)
    for _ in range(100):
        f = next((x for x in g.frames[1:] if table(x)), None)
        if f:
            f.wait_for_function("() => !document.querySelector('.sc-p') || document.querySelector('.sc-p').getBoundingClientRect().width > 0", timeout=10000)
            return g, f
        g.wait_for_timeout(200)  # timing: the app starts in its own frame, looked at five times a second
    raise SystemExit('the plant app did not open')


# The page may not read its own canvases (they hold pictures from a file), so scene.js writes on each which picture of the turn it shows.
DRAWN = "() => document.querySelectorAll('#s-today .sc-p canvas[data-at]').length"
OFF = """() => [...document.querySelectorAll('.ui-screen:not([hidden]):not(.is-under) .ui-scroll *')].filter((e) => { const r = e.getBoundingClientRect(); return r.width && !e.closest('.sc-t, .sc-pots, .sc-touch, .ui-chips.scroll') && (r.right > innerWidth + .5 || r.left < -.5); }).map((e) => e.className + ' ' + (e.innerText || '').slice(0, 30)).slice(0, 4)"""
SPIN = "() => document.querySelector('#s-today .sc-p[style*=\"z-index: 5\"] canvas').dataset.at"
DONE = '() => PLAN.state().e.done.length'


def go(f, say, js, why, ms=9000):
    try:
        f.wait_for_function(js, timeout=ms)
        return True
    except Exception:
        bad(say, why)
        return False


def main():
    H = functools.partial(type('H', (http.server.SimpleHTTPRequestHandler,), {'log_message': lambda *a: None, 'end_headers': lambda s: (s.send_header('access-control-allow-origin', '*'), http.server.SimpleHTTPRequestHandler.end_headers(s))[1]}), directory=DIST)
    http.server.ThreadingHTTPServer.handle_error = lambda *a: None  # a page that closes while a picture is on its way
    threading.Thread(target=http.server.ThreadingHTTPServer(('127.0.0.1', PORT), H).serve_forever, daemon=True).start()
    with sync_playwright() as p:
        b = getattr(p, arg.get('--engine', 'chromium')).launch()
        errs = []
        g, f = opened(b, errs)
        go(f, 'stands', f'() => ({DRAWN})() === 4', 'four plants are not drawn on the table')
        if f.evaluate(OFF):
            bad('stands', f'runs off the side: {f.evaluate(OFF)}')
        size = f.evaluate('document.documentElement.outerHTML.length')
        if size > 1200000:
            bad('stands', f'the page is {size // 1024} KB: the pictures belong in files')
        n = f.evaluate(DONE)
        row = f.locator(HOME + '.sc-row:has(.sc-go)').first
        row.locator('.sc-go').click()
        if f.evaluate(DONE) != n + 1:
            bad('water', 'a tap was not saved at once')
        go(f, 'water', "() => /Watered today/.test(document.querySelector('.sc-now').innerText) || /Watered today/.test(document.querySelector('#s-today .sc-row').innerText)", 'the row does not say so')
        go(f, 'water', "() => +getComputedStyle(document.querySelector('.sc-air')).opacity > .9", 'the can did not come up')
        go(f, 'water', "() => +getComputedStyle(document.querySelector('.sc-air')).opacity === 0 && !/Calathea/.test(document.querySelector('.sc-now').innerText)", 'the next one due did not come forward')
        row.locator('.sc-go').click()
        if f.evaluate(DONE) != n:
            bad('water', 'it could not be taken back')
        if not f.locator(HOME + '.sc-go.j2').count() or f.locator('.sc-now .sc-bar.j2').count() != 1:
            bad('water', 'feeding is not there')
        due = int(re.match(r'\d+', f.locator(HOME + '.sc-h').first.inner_text())[0])
        f.locator(HOME + '.sc-h button').first.click()
        go(f, 'water', "() => /^All done/.test(document.querySelector('#s-today .sc-h').innerText) && +getComputedStyle(document.querySelector('.sc-air')).opacity === 0 && ![...document.querySelectorAll('#s-today .sc-bub')].some((e) => !e.hidden)", 'all of them at once did not finish', 25000)
        if f.evaluate(DONE) != n + due:
            bad('water', f'{f.evaluate(DONE) - n} saved, not {due}')
        g.wait_for_timeout(2200)  # timing: the last turn of all four has to end before a finger turns one
        was = f.evaluate(SPIN)
        g.mouse.move(200, 330)
        g.mouse.down()
        g.mouse.move(290, 332, steps=8)
        now = f.evaluate(SPIN)
        g.mouse.up()
        if was == now:
            bad('turn', 'a finger does not turn the plant in front')
        name = f.locator('.sc-now b').first.inner_text()
        g.wait_for_timeout(900)  # timing: it goes on turning a little when it is let go
        g.mouse.click(60, 300)
        go(f, 'turn', f"() => document.querySelector('.sc-now b').innerText !== {name!r}", 'one behind does not come forward')
        f.locator(HOME + '.ui-tab').nth(1).click()
        go(f, 'tabs', "() => document.querySelectorAll('#s-all .sc-row').length === 5", 'Plants does not show all five')
        f.locator('#s-all .ui-tab').nth(2).click()
        go(f, 'tabs', "() => { const e = document.querySelector('#s-month'); return !e.hidden && /202\\d/.test(e.innerText); }", 'Calendar does not open')
        f.locator('#s-month .ui-tab').nth(0).click()
        f.locator(HOME + '.ui-fab').click()
        f.locator('#sh-form input').first.fill('Aloe vera')
        f.locator('#sh-form .ui-navbtn.strong').click()
        go(f, 'tabs', "() => PLAN.state().e.things.some((x) => x.name === 'Aloe vera' && x.pot === 'spiky') && /Aloe vera/.test(document.querySelector('#s-today .sc-rows').innerText)", 'a new plant is not there')
        f.locator(HOME + '.sc-o', has_text='Aloe vera').first.click()
        f.locator('#pg1 .sc-pots button').nth(2).click()
        go(f, 'tabs', "() => PLAN.state().e.things.some((x) => x.name === 'Aloe vera' && x.pot === 'trailing')", 'another look is not kept')
        g.context.close()

        long = 'Grandma’s enormous striped calathea from Bournemouth'
        g, f = opened(b, errs, 320, 568, edit=lambda t: t.replace('Calathea', long).replace('Living room', 'The little room at the very top of the stairs'))
        go(f, 'hard', f'() => ({DRAWN})() === 4', 'a small phone: not all four are drawn')
        for at in ('home', 'page'):
            if at == 'page':
                f.locator('.sc-now').click()
                f.locator('#pg1 .sc-pots').wait_for(timeout=5000)
                go(f, 'hard', "() => document.querySelector('#pg1').getBoundingClientRect().left === 0", 'the page of one plant did not come all the way in')
            if f.evaluate(OFF):
                bad('hard', f'a long name on a small phone, {at}: {f.evaluate(OFF)}')
        g.context.close()
        g, f = opened(b, errs, calm=True)
        f.locator(HOME + '.sc-go').first.click()
        go(f, 'hard', "() => /Watered today/.test(document.querySelector('.sc-now').innerText)", 'less motion: the bar does not fill', 3000)
        if f.evaluate("+getComputedStyle(document.querySelector('.sc-air')).opacity"):
            bad('hard', 'less motion: the can still flies')
        g.context.close()
        g, f = opened(b, errs, edit=lambda t: re.sub(r'"?things"?\s*:\s*\[.*?\]', lambda m: m[0].split('[')[0] + '[]', t, count=1, flags=re.S))
        if not f.locator('.sc-none').count():
            bad('hard', 'nothing kept: it does not ask for the first plant')
        g.context.close()
        for e in dict.fromkeys(errs):
            bad('error', e)
        b.close()
    print(f'The lit table: {len(problems)} problems')
    sys.exit(1 if problems else 0)


main()
