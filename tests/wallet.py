#!/usr/bin/env python3
"""The budget's wallet (25 December 2026): the number says what the plan says, the strip under it is what the groups hold, and one card opens at a time.

python3 tests/wallet.py [--engine=webkit]   (needs kit/out: bash scripts/kit-build.sh)
"""
import functools, http.server, os, re, sys, threading
from playwright.sync_api import sync_playwright

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'kit', 'out')
ENGINE = next((a.split('=', 1)[1] for a in sys.argv if a.startswith('--engine=')), 'chromium')
bad = []


def ok(yes, what):
    if not yes: bad.append(what); print('  FAULT', what)


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass


def sums(g):
    """The number and whether it is over, what is spent, and what the strip under it adds up to, in pounds."""
    return g.evaluate("""() => { const n = (t) => parseFloat(t.replace(/[^\\d.]/g, '')) || 0, q = (s) => document.querySelector(s), of = q('#wl-of').textContent;
      return { none: document.querySelectorAll('#wl-bar i').length === 1 && q('#wl-bar i').style.getPropertyValue('--c') === 'var(--accent)', left: n(q('#wl-n').textContent), over: /Over/.test(q('#wl-lab').textContent), red: q('#wl-n').classList.contains('o'), spent: n(q('#wl-sp').textContent), all: /^of/.test(of) ? n(of) : null,
        strip: [...document.querySelectorAll('#wl-bar i')].reduce((a, i) => a + parseFloat(i.style.flexGrow || i.style.flex), 0), wide: [...document.querySelectorAll('#wl-bar i')].reduce((a, i) => a + i.offsetWidth, 0), room: q('#wl-bar').clientWidth }; }""")


def right(g, when):
    s = sums(g)
    if s['all'] is not None: ok(abs((-s['left'] if s['over'] else s['left']) + s['spent'] - s['all']) < .02, f'{when}: {s} does not add up')
    ok(s['over'] == s['red'], f'{when}: the words and the colour do not agree: {s}')
    # (nothing in any group yet: one whole strip in the app's colour, since 30 December 2026)
    # the strip shows what each group still holds; a group that is over takes from the number and has no place in the strip
    ok(s['over'] or s['strip'] > s['left'] - .02 or not s['left'] or s['none'], f'{when}: the strip holds {s["strip"]}, the number says {s["left"]}')
    ok(s['room'] - 14 <= s['wide'] <= s['room'] + 1, f'{when}: the strip is {s["wide"]} wide in {s["room"]}')
    whole = g.evaluate("""() => [...document.querySelectorAll('#wl-n, #wl-lab, #wl-sp, #wl-of, .bg-ghead b, .bg-ghead span')].filter((e) => { const r = document.createRange(); r.selectNodeContents(e); const t = r.getBoundingClientRect(); return t.width && (t.left < 0 || t.right > innerWidth); }).map((e) => e.textContent)""")
    ok(not whole, f'{when}: cut off: {whole}')
    return s


def spend(g, amount, money_in=False):
    g.evaluate("document.querySelector('#wallet [data-add]').click()"); g.wait_for_selector('#sh-add.is-open')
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
        settle = lambda: g.wait_for_timeout(2400)  # timing: the number counts and the cards open, and where they end is what is looked at
        settle(); was = right(g, f'{w}: as it opens')
        ok(g.locator('#groups .bc-in').count() == g.locator('#groups [data-g]').count() and g.locator('#groups .bg-group:not(.shut)').count() == 1, f'{w}: not one group open and the rest shut')
        spend(g, '12.40')
        settle(); now = right(g, f'{w}: after spending'); ok(abs(was['left'] - now['left'] - 12.4) < .02, f"{w}: spent 12.40 and it went from {was['left']} to {now['left']}")
        plan = lambda: float(''.join(x for x in g.inner_text('#rta b') if x in '0123456789.'))
        had = plan(); spend(g, '100', True); settle(); right(g, f'{w}: after money in'); ok(abs(plan() - had - 100) < .02, f'{w}: 100 came in and Left to plan went from {had} to {plan()}')
        g.evaluate("document.querySelector('#auto').click()"); settle(); right(g, f'{w}: after sharing out'); ok(plan() < had + 100, f'{w}: Share it out gave nothing away')
        # four new groups, one with a name too long for its card
        for name in ('Children and all of their clubs', 'Travel', 'Pets', 'The car'):
            g.evaluate("document.querySelector('#new-group').click()"); g.fill('#nm-in', name); g.evaluate("document.querySelector('#nm-save').click()")
            g.evaluate("[...document.querySelectorAll('[data-newcat]')].pop().click()"); g.fill('#nm-in', 'All of it'); g.evaluate("document.querySelector('#nm-save').click()")
        settle(); right(g, f'{w}: seven groups')
        ok(g.locator('#groups [data-g]').count() >= 7, f'{w}: a new group has no card')
        g.evaluate("document.querySelectorAll('#groups [data-g]')[2].click()"); settle()  # the second is open: it was just spent from
        ok(g.evaluate("[...document.querySelectorAll('#groups .bg-group')].every((e, i) => e.classList.contains('shut') === (i !== 2) && (e.querySelector('.bc-in').offsetHeight > 40) === (i === 2))"), f'{w}: a tap on a card does not open that one alone')
        g.evaluate("document.querySelectorAll('#groups [data-g]')[2].click()"); settle(); ok(g.locator('#groups .bg-group:not(.shut)').count() == 0, f'{w}: the open card does not shut')
        spend(g, '9000'); settle(); g.evaluate("document.querySelector('#pl-scroll').scrollTop = 0"); s = right(g, f'{w}: far too much spent'); ok(s['over'], f'{w}: it does not say that it is over')
        g.evaluate("document.querySelector('#m-prev').click()"); settle(); right(g, f'{w}: the month before')
        c.close()
        c = b.new_context(viewport={'width': w, 'height': h}, has_touch=True); g = c.new_page(); g.goto(f'http://127.0.0.1:{srv.server_port}/budget.html'); settle(); ok(not re.search(r'\d', g.inner_text('#wallet')), f'{w}: a nought to greet somebody with')
        g.fill('#start-in', '1000'); g.evaluate("document.querySelector('#start-go').click()"); settle(); right(g, f'{w}: just started'); c.close()
    # A part that opens under its button grows, in every app that has one (29 December 2026): half way it is between shut and open, a second tap turns it round,
    # and with Reduce Motion it is there at once. One plain part on a page of the kit, then Split's own settled groups.
    PART = "document.querySelector('.ui-screen:not([hidden]) .ui-scroll, .ui-screen:not([hidden])').insertAdjacentHTML('afterbegin', '<button class=\"ui-fold\" id=\"gf\" type=\"button\" aria-expanded=\"false\">More</button><div class=\"ui-grow\"><div><p style=\"height:200px;margin:0\">x</p></div></div>')"
    TRY = '''(id) => new Promise((done) => { const f = document.getElementById(id), h = () => Math.round(f.nextElementSibling.getBoundingClientRect().height), out = [h()], t = performance.now(); f.click(); let back = 0;
      const step = () => { const n = h(); if (!back && (n > 8 || performance.now() - t > 900)) { out.push(n); f.click(); back = performance.now(); } if (back && performance.now() - back > 700) { out.push(h()); f.click(); return setTimeout(() => { out.push(h()); done(out); }, 900); } requestAnimationFrame(step); }; step(); })'''
    for calm in (False, True):
        c = b.new_context(viewport={'width': 390, 'height': 844}, reduced_motion='reduce' if calm else 'no-preference')
        c.add_init_script("Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false })")
        for page, part in (('split-demo', 'h-arch'), ('todo-demo', 'gf')):
            g = c.new_page(); g.goto(f'http://127.0.0.1:{srv.server_port}/{page}.html'); g.wait_for_selector('.ui-screen:not([hidden])')
            g.wait_for_timeout(900)  # timing: the page draws itself
            if part == 'gf': g.evaluate(PART)
            shut, mid, back, full = g.evaluate(TRY, part)
            ok(shut == 0 and back == 0 and full > 40 and (mid == full if calm else 0 < mid < full - 4), f'{page}: a part that opens goes {shut}, {mid}, back to {back}, then {full}' + (' with Reduce Motion' if calm else ''))
        c.close()
    b.close()
print(f'The wallet: {len(bad)} problems')
sys.exit(1 if bad else 0)
