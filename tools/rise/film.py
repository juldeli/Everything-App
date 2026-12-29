#!/usr/bin/env python3
"""Films the first screen picture by picture on a clock moved on by hand, so that no picture is missed however slow the machine is.

  python3 tools/rise/film.py OUT_FOLDER [--dist=dist] [--from=0] [--to=12] [--fps=60] [--size=393x852] [--dark] [--calm] [--scale=2]"""
import os, sys
ARGS = [a for a in sys.argv[1:] if not a.startswith('--')]
OPT = dict(a[2:].split('=', 1) if '=' in a else (a[2:], '1') for a in sys.argv[1:] if a.startswith('--'))
sys.argv = sys.argv[:1]
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
os.environ['DIST'] = os.path.abspath(OPT.get('dist', os.path.join(ROOT, 'dist')))
os.environ.setdefault('PORT', '9477')
sys.path.insert(0, os.path.join(ROOT, 'tests'))
import first as F  # noqa: E402
from playwright.sync_api import sync_playwright  # noqa: E402

STEP = """() => { const now = performance.now(); document.getAnimations().forEach((a) => { if (!a.__t) { a.__t = now; a.pause(); a.__end = a.effect.getComputedTiming().endTime; }
  const t = now - a.__t; if (a.__end !== Infinity && t >= a.__end) a.finish(); else a.currentTime = t; }); }"""


def main():
    out = ARGS[0]
    os.makedirs(out, exist_ok=True)
    w, h = map(int, OPT.get('size', '393x852').split('x'))
    fps, t0, t1 = float(OPT.get('fps', 60)), float(OPT.get('from', 0)), float(OPT.get('to', 12))
    F.serve(os.environ['DIST'], F.PORT)
    with sync_playwright() as pw:
        b = pw.chromium.launch(args=['--force-color-profile=srgb'])
        s = F.Screen(b, None, w, h, dark='dark' in OPT, calm='calm' in OPT, extra='&moves=1&apple=1', age='adult', top=0 if h < 700 else 59, foot=0 if h < 700 else 34, clock=True)
        p = s.p
        p.clock.pause_at(p.evaluate('Date.now()') + 60)
        p.wait_for_timeout(300)
        n, step = 0, 1000 / 60
        for i in range(int(t1 * 60)):
            p.clock.run_for(17 if i % 3 else 16)
            p.evaluate(STEP)
            p.wait_for_timeout(4) if i % 6 == 0 else None  # pictures being fetched
            if i / 60 >= t0 and i % round(60 / fps) == 0:
                p.screenshot(path=f'{out}/{n:04d}.jpg', type='jpeg', quality=88, scale='css' if OPT.get('scale') == '1' else 'device')
                n += 1
        print(n, 'pictures', s.errors)
        b.close()


main()
