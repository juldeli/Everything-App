#!/usr/bin/env python3
"""The budget's wallet (25 December 2026): it says what the plan says, coins leave nothing behind, and no more than four cards stand in it.

python3 tests/wallet.py [--engine=webkit]   (needs kit/out: bash scripts/kit-build.sh)
"""
import functools, http.server, os, sys, threading
from playwright.sync_api import sync_playwright

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'kit', 'out')
ENGINE = next((a.split('=', 1)[1] for a in sys.argv if a.startswith('--engine=')), 'chromium')
bad = []


def ok(yes, what):
    if not yes: bad.append(what); print('  FAULT', what)


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass


def sums(g):
    """The number, what is spent and what it is out of, in pounds; and how far along the slit is."""
    return g.evaluate("""() => { const n = (s) => parseFloat(document.querySelector(s).textContent.replace(/[^\\d.]/g, '')) || 0;
      const b = document.querySelector('#wl-bar'); return { left: n('#wl-n'), spent: n('#wl-sp'), all: n('#wl-of'), bar: b.offsetWidth / b.parentNode.clientWidth, over: b.className === 'o' }; }""")


def right(g, when):
    s = sums(g)
    ok(abs((-s['left'] if s['over'] else s['left']) + s['spent'] - s['all']) < .02, f'{when}: {s} does not add up')
    ok(g.locator('.wl-coin').count() == 0, f'{when}: a coin is still there')
    whole = g.evaluate("""() => [...document.querySelectorAll('.wl-card b, #wl-n, .wl-top b')].filter((e) => { const r = document.createRange(); r.selectNodeContents(e); const t = r.getBoundingClientRect(), b = (e.closest('span') || e.closest('.wl-face') || e.parentNode).getBoundingClientRect(); return t.right > b.right + 1 || t.left < 0 || t.right > innerWidth; }).map((e) => e.textContent)""")
    ok(not whole, f'{when}: cut off: {whole}')
    ok(g.evaluate("getComputedStyle(document.querySelector('#wl-n')).color") == 'rgb(255, 255, 255)', f'{when}: the number on the leather is no longer white')
    return s


def spend(g, amount, money_in=False):
    g.evaluate("document.querySelector('#pl .ui-fab').click()"); g.wait_for_selector('#sh-add.is-open')
    if money_in: g.evaluate("document.querySelector('#ad-k [data-v=in]').click()")
    g.fill('#ad-amt', amount); g.evaluate(f"document.querySelectorAll('#ad-cats [data-c]')[{0 if money_in else 5}].click(); document.querySelector('#ad-go').click()")


with sync_playwright() as p:
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=OUT))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    b = getattr(p, ENGINE).launch()
    for w, h, calm in ((402, 874, False), (375, 667, False), (320, 568, True)):
        c = b.new_context(viewport={'width': w, 'height': h}, has_touch=True, reduced_motion='reduce' if calm else 'no-preference')
        c.add_init_script("Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false })")  # or the kit holds everything still
        g = c.new_page(); g.on('pageerror', lambda e: ok(False, f'{w}: {e}'))
        g.goto(f'http://127.0.0.1:{srv.server_port}/budget-demo.html')
        g.wait_for_function("[...document.querySelectorAll('#pl img[src*=\"bud-\"]')].every((i) => i.complete && i.naturalWidth)")
        settle = lambda: g.wait_for_timeout(2400)  # timing: the coins and the spring after them are what is looked at
        settle(); was = right(g, f'{w}: as it opens')
        ok(g.locator('.wl-card').count() == 3, f'{w}: what is being saved has a card, or a group has none')
        spend(g, '12.40')
        if calm: ok(not g.locator('.wl-coin').count(), f'{w}: a coin flies under Reduce Motion')
        else: g.wait_for_selector('.wl-coin', state='attached', timeout=1500)
        settle(); now = right(g, f'{w}: after spending'); ok(abs(was['left'] - now['left'] - 12.4) < .02, f"{w}: spent 12.40 and it went from {was['left']} to {now['left']}")
        plan = lambda: float(''.join(x for x in g.inner_text('#rta b') if x in '0123456789.'))
        had = plan(); spend(g, '100', True); settle(); right(g, f'{w}: after money in'); ok(abs(plan() - had - 100) < .02, f'{w}: 100 came in and Left to plan went from {had} to {plan()}')
        g.evaluate("document.querySelector('#auto').click()"); settle(); right(g, f'{w}: after sharing out'); ok(plan() < had + 100, f'{w}: Share it out gave nothing away')
        # four new groups, one with a name too long for its card
        for name in ('Children and all of their clubs', 'Travel', 'Pets', 'The car'):
            g.evaluate("document.querySelector('#new-group').click()"); g.fill('#nm-in', name); g.evaluate("document.querySelector('#nm-save').click()")
            g.evaluate("[...document.querySelectorAll('[data-newcat]')].pop().click()"); g.fill('#nm-in', 'All of it'); g.evaluate("document.querySelector('#nm-save').click()")
        settle(); right(g, f'{w}: seven groups')
        ok(g.locator('.wl-card').count() == 4 and g.locator('.wl-card em').last.inner_text() == '4 more', f'{w}: seven groups make {g.locator(".wl-card em").all_inner_texts()}')
        g.evaluate("document.querySelectorAll('.wl-card span')[1].click()"); settle()
        ok(g.evaluate("(() => { const t = document.querySelectorAll('#groups [data-g]')[1].getBoundingClientRect().top; return t > 40 && t < 140; })()"), f'{w}: a tap on a card does not go to its group')
        spend(g, '9000'); settle(); g.evaluate("document.querySelector('#pl-scroll').scrollTop = 0"); s = right(g, f'{w}: far too much spent'); ok(s['over'] and 'Over' in g.inner_text('#wl-lab'), f'{w}: it does not say that it is over')
        g.evaluate("document.querySelector('#m-prev').click()"); settle(); right(g, f'{w}: the month before')
        c.close()
        c = b.new_context(viewport={'width': w, 'height': h}, has_touch=True); g = c.new_page(); g.goto(f'http://127.0.0.1:{srv.server_port}/budget.html'); settle(); right(g, f'{w}: nothing in it yet')
        g.fill('#start-in', '1000'); g.evaluate("document.querySelector('#start-go').click()"); settle(); right(g, f'{w}: just started'); c.close()
    b.close()
print(f'The wallet: {len(bad)} problems')
sys.exit(1 if bad else 0)
