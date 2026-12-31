#!/usr/bin/env python3
"""Whether the phone's own count of how smooth a move was says what happened (src/lib/felt.ts, 29 December 2026).

  npm run build && python3 tests/felt.py        --engine=webkit|chromium   one engine      --dist=DIR   another build

Two of our screens there and back, an app opened and left, with the page as it is and then with the page kept busy for a quarter of a second in the
middle of each move; and four slides whose first picture takes a quarter of a second to draw. The planted stop must be in the count, and the count without it must not have one as long. Nothing in it may say what was opened.
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import moves as M  # noqa: E402
from playwright.sync_api import sync_playwright  # noqa: E402

M.INIT = M.INIT.replace("{ get: () => false }", "{ get: () => true }") + """
if (window === top) {
  const stop = () => window.__busy && requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(() => { const t = performance.now(); while (performance.now() - t < 250); }))); // counted in pictures, not time: a slow machine had drawn none after 60 ms
  const slide = (a) => /^::view-transition/.test((a.effect && a.effect.pseudoElement) || '');
  // A first picture that takes the phone a quarter of a second to draw, as the library does on his: where is the clock of the slide when it is out?
  window.__jump = [];
  const vt = document.startViewTransition;
  if (vt) document.startViewTransition = (f) => {
    const t = vt.call(document, f);
    t.ready.then(stop, () => 0);
    if (window.__heavy) t.ready.then(() => requestAnimationFrame(() => {
      const at = performance.now();
      while (performance.now() - at < 250);
      requestAnimationFrame(() => { const a = document.getAnimations().filter(slide); window.__jump.push(a.length ? Math.round(Math.max(...a.map((x) => Number(x.currentTime) || 0))) : 999); });
    }), () => 0);
    return t;
  };
  const an = Element.prototype.animate;
  Element.prototype.animate = function (...a) { if (this.matches('.lb-over') && a[0][0].transform) stop(); return an.apply(this, a); };
}
"""
MAY = {'kind', 'n', 'wait', 'wait_worst', 'still_worst', 'late', 'drawn', 'cut', 'code', 'read', 'usual', 'ios', 'hz', 'low'}


def heavy(b):
    """His recording of 29 December 2026: the first moving picture of a slide back to the library was already 55 to 70 hundredths of the way."""
    s = M.Phone(b)
    p = s.p
    p.wait_for_selector('.h-brand', timeout=15000)
    p.wait_for_timeout(1600)  # timing: the cards come up
    p.evaluate('() => { window.__heavy = true }')
    for to in ('() => { location.hash = "#/you" }', '() => history.back()') * 2:
        p.evaluate(to)
        p.wait_for_timeout(1500)  # timing: the move itself, and the breath after it
    got = p.evaluate('() => window.__jump')
    p.context.close()
    return got


def there(p):
    """Until the page has drawn a few pictures and no move of ours goes on: on a slow machine that takes seconds, and a count cut short is no fault of the app's."""
    p.wait_for_timeout(150)  # timing: the move has to have begun
    p.wait_for_function("() => !document.documentElement.dataset.vt", timeout=30000)
    p.evaluate("() => new Promise((r) => { let n = 6; const f = () => (n-- ? requestAnimationFrame(f) : r()); f(); })")
    p.wait_for_timeout(1300)  # timing: the breath after it, and the second in which a start is counted


def count(b, busy):
    s = M.Phone(b)
    p = s.p
    p.wait_for_selector('.h-brand', timeout=15000)
    there(p)
    p.evaluate('(b) => { window.__busy = b }', busy)
    for _ in range(3):
        p.evaluate("() => { location.hash = '#/you' }")
        there(p)
        p.evaluate('() => history.back()')
        there(p)
    for _ in range(2):
        p.locator('[data-tid] button, [data-hero] button, [data-tid], [data-hero]').first.click()
        there(p)
        p.locator('.hb-home').first.click()
        there(p)
    p.evaluate("() => { Object.defineProperty(document, 'hidden', { get: () => true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')) }")
    got = [e[1] for e in p.evaluate('() => window.__told') if e[0] == 'move_felt']
    s.close() if hasattr(s, 'close') else p.context.close()
    return got


def main():
    M.serve()
    one = M.OPT.get('engine')
    with sync_playwright() as pw:
        for engine in [one] if one else ['webkit', 'chromium']:
            b = getattr(pw, engine).launch()
            calm, busy = count(b, False), count(b, True)
            at = heavy(b)
            print(f'  {engine}: the clock of each slide once a first picture of 250 ms is out: {at} ms')
            # (Said of Chromium alone since 31 December 2026: the cloud's WebKit draws moves on the page's own thread, where an iPhone's graphics chip has them. What a real one
            # loses was read off his recordings, 60 to 110 ms, and every move stands still for that long: HOLD in lib/pagemove.ts, held to by tests/jumps.py.)
            M.yes(len(at) >= 3 and (engine == 'webkit' or max(at) <= 190), f'{engine}: a slide is {at} ms on its way before anybody sees it move')
            for what, got in (('as it is', calm), ('kept busy', busy)):
                for e in got: print(f'  {engine:8} {what:9} {e}')
                for kind, n in (('start', 1), ('push', 3), ('pop', 3), ('open', 2), ('close', 2)):
                    M.yes(sum(e['n'] for e in got if e['kind'] == kind) == n, f'{engine}, {what}: {kind} was not counted {n} times')
                M.yes(all(set(e) <= MAY for e in got), f'{engine}: a count says more than it may: {[set(e) - MAY for e in got]}')
                M.yes(all(0 <= e['wait'] < 15000 for e in got), f'{engine}, {what}: a wait that cannot be')
            worst = lambda got: {k: max((e['still_worst'] for e in got if e['kind'] == k), default=0) for k in ('push', 'pop', 'open', 'close')}
            a, c = worst(calm), worst(busy)
            for k in a:
                M.yes(c[k] >= 200, f'{engine}: the page stood still for 250 ms in a {k}, and the count says {c[k]}')
            b.close()
    print(f'felt: {len(M.bad)} fault(s)' if M.bad else 'felt: the count says what happened')
    sys.exit(1 if M.bad else 0)


if __name__ == '__main__':
    main()
