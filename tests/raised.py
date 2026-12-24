#!/usr/bin/env python3
"""The kit's parts for depth (kit/v1/kit.css, "Raised"): an app written as the AI is told to (tests/looks-kit), in six colours, light and dark, empty and
with something in it, at two phone sizes, against the laws of layout; and the first open says no nought. (24 December 2026, Julian: the most important
part is the depth, for every app and not only the ones we draw.)

  python3 tests/raised.py [--engine=chromium|webkit] [--shots=DIR]"""
import os, pathlib, re, subprocess, sys, tempfile
from playwright.sync_api import sync_playwright
import laws as W

ROOT = pathlib.Path(__file__).resolve().parent.parent
OPT = dict(a[2:].split('=', 1) for a in sys.argv[1:] if a.startswith('--') and '=' in a)
SEEDS = ['#2f7f79', '#f2b134', '#1f2a5c', '#c2185b', '#111111', '#7fd1ae']
bad = []
with sync_playwright() as pw, tempfile.TemporaryDirectory() as tmp:
    for engine in (OPT.get('engine') or 'chromium,webkit').split(','):
        b = getattr(pw, engine).launch()
        for page in sorted((ROOT / 'tests/looks-kit').glob('*.html')):
            for seed in SEEDS:
                for mood in ('light', 'dark'):
                    src = re.sub(r'data-seed="[^"]*" data-mood="[^"]*"', f'data-seed="{seed}" data-mood="{mood}"', page.read_text(), count=1)
                    a, z = pathlib.Path(tmp, 'a.html'), pathlib.Path(tmp, 'z.html'); a.write_text(src)
                    subprocess.run([sys.executable, str(ROOT / 'kit/build.py'), str(a), str(z)], check=True, stdout=subprocess.DEVNULL)
                    for size in ((390, 784), (375, 667)):
                        pg = b.new_page(viewport={'width': size[0], 'height': size[1]}); errs = []
                        pg.on('pageerror', lambda e: errs.append(str(e)))
                        pg.goto(z.as_uri()); pg.add_script_tag(content=W.CHECK); pg.wait_for_function("document.querySelector('.ui-raised .ui-row')")
                        tag = f'{page.stem}, {engine}, {seed}, {mood}, {size[0]}'
                        big = pg.inner_text('.ui-bigfig')
                        if re.match(r'^\W*0\b', big): bad.append(f'{tag}: the first open says {big!r}')
                        for when in ('empty', 'with something in it'):
                            for f in pg.evaluate('__check()'): bad.append(f"{tag}, {when}: {f['law']}: {f['say'][:200]}")
                            if OPT.get('shots'): os.makedirs(OPT['shots'], exist_ok=True); pg.screenshot(path=f"{OPT['shots']}/{page.stem}-{seed[1:]}-{mood}-{size[0]}-{when[:5]}.png")
                            for x in ('#nappy', '#nap', '#feed'): pg.click(x)
                        bad += [f'{tag}: {e}' for e in errs]; pg.close()
        b.close()
for x in sorted(set(bad)): print('  FAULT', x)
print(f'raised: {len(SEEDS) * 2} dresses, {len(set(bad))} faults'); sys.exit(bool(bad))
