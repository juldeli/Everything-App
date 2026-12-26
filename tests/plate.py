#!/usr/bin/env python3
"""The calorie app's plate (25 December 2026): the ring says what the number says, and undo, water, the week and the frozen day are still there.

python3 tests/plate.py [--engine=webkit]   (needs kit/out: bash scripts/kit-build.sh)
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


def part(g): return float(g.evaluate("getComputedStyle(document.querySelector('#ring')).getPropertyValue('--p')") or 0)
def num(g, sel): return int(''.join(c for c in g.inner_text(sel) if c.isdigit()) or 0)


def right(g, when):
    """The ring is as full as eaten is of what may be eaten. The number shows one of the two at a time, so it is turned over and back."""
    left = num(g, '#hero-n'); g.evaluate("document.querySelector('#hero-btn').click()"); g.wait_for_timeout(900)  # timing: the number counts to where it stops
    eaten = num(g, '#hero-n'); ok('eaten' in g.inner_text('#hero-l'), f'{when}: a tap on the ring does not turn it over')
    ok(abs(part(g) - eaten / (left + eaten)) < .01, f'{when}: the ring is at {part(g):.2f}, eaten is {eaten} of {left + eaten}')
    g.evaluate("document.querySelector('#hero-btn').click()"); g.wait_for_timeout(900)  # timing: and back


with sync_playwright() as p:
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=OUT))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    b = getattr(p, ENGINE).launch()
    for w, h, calm in ((402, 874, False), (375, 667, False), (320, 568, True)):
        c = b.new_context(viewport={'width': w, 'height': h}, has_touch=True, reduced_motion='reduce' if calm else 'no-preference')
        c.add_init_script("Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false })")  # or the kit holds everything still
        g = c.new_page(); g.on('pageerror', lambda e: ok(False, f'{w}: {e}'))
        g.goto(f'http://127.0.0.1:{srv.server_port}/calories-demo.html')
        g.wait_for_function("[...document.querySelectorAll('#home img[src*=\"cal-\"]')].every((i) => i.complete && i.naturalWidth)")
        settle = lambda: g.wait_for_timeout(2300)  # timing: the flight and the spring after it are what is looked at
        settle(); right(g, f'{w}: as it opens'); was = num(g, '#hero-n')
        ok(g.locator('#week .frz svg.ui-i').count() == 1, f'{w}: no snowflake on the frozen day')
        ok(g.evaluate("[...document.querySelectorAll('#hero-btn, #trio > *')].every((e) => { const r = e.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth; })"), f'{w}: the ring or what is under it runs off the screen')
        g.evaluate("document.querySelector('[data-again=d]').click()")
        if calm: ok(not g.locator('body > img').count(), f'{w}: something flies under Reduce Motion')
        else: g.wait_for_selector('body > img', timeout=1000)
        settle(); ok(num(g, '#hero-n') < was, f'{w}: a meal changed nothing')
        ok(not g.locator('body > img').count(), f'{w}: the food that flew is still there')
        g.locator('.ui-toast button').first.click(); settle(); right(g, f'{w}: after Undo'); ok(num(g, '#hero-n') == was, f'{w}: Undo did not bring it back')
        g.evaluate("document.querySelector('[data-again=d]').click()"); settle(); right(g, f'{w}: after a meal')
        had = g.inner_text('#water b'); g.evaluate("document.querySelector('#water [data-w=\"1\"]').click()"); ok(g.inner_text('#water b') != had, f'{w}: a glass of water changed nothing')
        g.evaluate("document.querySelector('#home-scroll').scrollTop = 520"); g.evaluate("document.querySelector('[data-again=s]').click()"); settle()
        at = g.evaluate("(() => { const s = document.querySelector('#home-scroll'); return [s.scrollTop, s.scrollHeight - s.clientHeight]; })()"); ok(at[0] > min(400, at[1] - 40), f'{w}: adding food from further down took the page away: at {at[0]} of {at[1]}'); right(g, f'{w}: added from further down')
        g.evaluate("document.querySelector('#hero-btn').click()"); settle(); ok('eaten' in g.inner_text('#hero-l'), f'{w}: a tap on the plate does not switch')
        g.locator('#week [data-d]').nth(5).click(); settle(); ok(g.locator('#to-today').is_visible(), f'{w}: no way back to today'); ok(part(g) > 0, f'{w}: another day has an empty ring')
        c.close()
    b.close()
print(f'The plate: {len(bad)} problems')
sys.exit(1 if bad else 0)
