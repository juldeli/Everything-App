#!/usr/bin/env python3
"""Photographs our ready-made apps for their cards in Make another (23 December 2026): the top three quarters of each, with its example
entries in it, the size of the first screen's pictures (scripts/example-shot.py). Saved as public/gallery/card-kit-<app>.webp, and prints the
colour at its top and at its foot, which go beside it in CARDS (src/lib/examples.ts).

  bash scripts/kit-build.sh && FONTCONFIG_FILE=$PWD/tools/sim/fonts.conf python3 scripts/card-shot.py [app ...]"""
import io, pathlib, sys
from collections import Counter

from PIL import Image
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
IDS = sys.argv[1:] or ['baby', 'books', 'brief', 'chores', 'countdown', 'golf', 'intervals', 'planner', 'savings', 'skincare', 'split']


def side(im, y):
    """The page's own colour at that height, read along its two sides, as for the other pictures (src/lib/example-tops.ts)."""
    return '#%02x%02x%02x' % Counter(im.getpixel((x, y)) for x in [*range(1, 6), *range(im.width - 6, im.width - 1)]).most_common(1)[0][0]


with sync_playwright() as pw:
    b = pw.chromium.launch(args=['--no-sandbox'])
    for id in IDS:
        p = b.new_page(viewport={'width': 390, 'height': 774}, device_scale_factor=2, reduced_motion='reduce', color_scheme='light')
        p.clock.install(time='2026-12-15T09:41:00')
        p.goto(f'file://{ROOT}/kit/out/{id}-demo.html')
        p.clock.run_for(3000)
        p.wait_for_timeout(500)
        im = Image.open(io.BytesIO(p.screenshot())).convert('RGB')
        im = im.crop((0, 0, 780, 1161)).resize((500, 744), Image.LANCZOS)
        im.save(ROOT / f'public/gallery/card-kit-{id}.webp', 'WEBP', quality=82, method=6)
        print(f"  'kit-{id}': ['{side(im, 1)}', '{side(im, 742)}'],")
        p.close()
    b.close()
