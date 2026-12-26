"""The first screen's pictures of our ready-made apps, all taken again from the apps as they are (23 December 2026; the reviewer's walk names any that
are older than their app). It writes the edge colours in src/lib/example-tops.ts itself.

  bash scripts/kit-build.sh && FONTCONFIG_FILE=$PWD/tools/sim/fonts.conf python3 scripts/example-all.py"""
import io, pathlib, sys
from PIL import Image
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
have=[p.stem[7:] for p in sorted((ROOT/'public/gallery').glob('ex-kit-*.webp'))]  # only those the table in src/lib/ranked.ts shows: never a new one
ids=[x for x in sys.argv[1:] if x in have] if sys.argv[1:] else have
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--no-sandbox'])
    for i,id in enumerate(ids):
        p=b.new_page(viewport={'width':390,'height':774},device_scale_factor=2,reduced_motion='reduce',color_scheme='light')
        p.clock.install(time='2026-12-15T13:41:00' if id=='meditate' else '2026-12-15T09:41:00')
        p.goto(f'file://{ROOT}/kit/out/{id}-demo.html')
        if id == 'quit': p.evaluate("() => document.documentElement.style.setProperty('--safe-top', '18px')")  # its first row stands where a drawn phone's corner turns
        p.clock.run_for(3000); p.wait_for_timeout(400)
        if id == 'water':  # one glass leaves the water under the card's edge: most of a day's shows it
            for _ in range(2): p.get_by_text('500', exact=True).first.click(); p.clock.run_for(6000)
        im=Image.open(io.BytesIO(p.screenshot())).convert('RGB').crop((0,0,780,1161)).resize((500,744),Image.LANCZOS)
        im.save(ROOT / f'public/gallery/ex-kit-{id}.webp', 'WEBP', quality=82, method=6); p.close()
    b.close()

# What stands above and below each picture, read from its own edges, and which app each was taken from: scripts/check-catalog.mjs fails when an app
# has changed since its picture (26 December 2026: 22 pictures still showed the looks before the calm ones).
import hashlib, json, re
from collections import Counter
TOPS = ROOT / 'src/lib/example-tops.ts'
OF = ROOT / 'design/example-pictures.json'
def edge(im, y):
    px = [im.getpixel((x, y)) for x in range(im.width)]
    c, n = Counter(px).most_common(1)[0]
    if n < im.width * 0.15: c = tuple(sorted(p[i] for p in px)[len(px) // 2] for i in range(3))  # a photograph: the middle of its colours
    return '#%02x%02x%02x' % c
s = TOPS.read_text(); of = json.loads(OF.read_text()) if OF.exists() else {}
for id in ids:
    im = Image.open(ROOT / f'public/gallery/ex-kit-{id}.webp').convert('RGB')
    for name, y in (('EXAMPLE_TOP', 0), ('EXAMPLE_BOTTOM', im.height - 1)):
        s, n = re.subn(rf'({name}: Record<string, string> = \{{[^}}]*?"kit-{id}": ")#[0-9a-f]{{6}}', lambda m: m[1] + edge(im, y), s)
        if n != 1: print(f'{name} has no line for kit-{id}')
    of[id] = hashlib.sha256((ROOT / f'kit/models/{id}.html').read_bytes()).hexdigest()[:16]
TOPS.write_text(s); OF.write_text(json.dumps(of, indent=1, sort_keys=True) + '\n')
