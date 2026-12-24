"""The first screen's pictures of our ready-made apps, all taken again from the apps as they are (23 December 2026; the reviewer's walk names any that
are older than their app). Then set the edge colours in src/lib/example-tops.ts from them.

  bash scripts/kit-build.sh && FONTCONFIG_FILE=$PWD/tools/sim/fonts.conf python3 scripts/example-all.py"""
import io, pathlib, sys
from PIL import Image
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
ids=sys.argv[1:] or [p.stem[7:] for p in sorted((ROOT/'public/gallery').glob('ex-kit-*.webp'))]
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--no-sandbox'])
    for i,id in enumerate(ids):
        p=b.new_page(viewport={'width':390,'height':774},device_scale_factor=2,reduced_motion='reduce',color_scheme='light')
        p.clock.install(time='2026-12-15T13:41:00' if id=='meditate' else '2026-12-15T09:41:00')
        p.goto(f'file://{ROOT}/kit/out/{id}-demo.html')
        if id == 'quit': p.evaluate("() => document.documentElement.style.setProperty('--safe-top', '18px')")  # its first row stands where a drawn phone's corner turns
        p.clock.run_for(3000); p.wait_for_timeout(400)
        im=Image.open(io.BytesIO(p.screenshot())).convert('RGB').crop((0,0,780,1161)).resize((500,744),Image.LANCZOS)
        im.save(ROOT / f'public/gallery/ex-kit-{id}.webp', 'WEBP', quality=82, method=6); p.close()
