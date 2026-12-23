#!/usr/bin/env python3
"""The new look of three of our apps (row 4.3 of tests/launch.md, 22 December 2026): Calories, Flashcards and Focus were each
measured against one known app and came out looking like it. This writes kit/models/<app>-draw.html from kit/models/<app>.html, so a
fix made to an app reaches its new look too: run it after changing one of the three, and commit what it writes.

  python3 kit/draw.py            writes the three pages
  python3 kit/draw.py --check    fails when a page is not what this would write

Only how they look and the words about their drawing change. What is kept, and what every tap does, is the app's own code, untouched.
Shown on the web link with ?draw=1 (DRAW in src/config.ts), never in the iPhone app. When Julian picks one: copy its -draw page over the
app's own, take its part out of here and run node scripts/ours.mjs."""
import importlib.util, os, sys

here = os.path.dirname(os.path.abspath(__file__))
APPS = [a for a in ('calories', 'flashcards', 'focus') if os.path.exists(os.path.join(here, 'draw', a + '.py'))]


def edits(app):
    spec = importlib.util.spec_from_file_location(app, os.path.join(here, 'draw', app + '.py'))
    m = importlib.util.module_from_spec(spec)
    sys.dont_write_bytecode = True
    spec.loader.exec_module(m)
    return m


def page(app):
    src = open(os.path.join(here, 'models', app + '.html'), encoding='utf-8').read()
    m = edits(app)
    for e in m.EDITS:
        old, new, times = (*e, 1)[:3]
        if src.count(old) != times:
            raise SystemExit(f'{app}: {src.count(old)} places, not {times}, say: {old[:110]!r}')
        src = src.replace(old, new)
    if src.count('</style>') != 1:
        raise SystemExit(f'{app}: more than one style')
    return src.replace('</style>', '\n/* ---------- the new look (kit/draw) ---------- */\n' + m.CSS.strip() + '\n</style>')


if __name__ == '__main__':
    bad = 0
    for app in APPS:
        f = os.path.join(here, 'models', app + '-draw.html')
        out = page(app)
        same = os.path.exists(f) and open(f, encoding='utf-8').read() == out
        if '--check' in sys.argv:
            bad += not same
            print(app, 'as written' if same else 'NOT what kit/draw.py writes: run it')
        elif not same:
            open(f, 'w', encoding='utf-8').write(out)
            print(f, len(out))
    sys.exit(1 if bad else 0)
