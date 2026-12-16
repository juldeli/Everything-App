# First open of every hand-made app (empty, as built), one picture each, for a contact sheet.
import sys, os, glob, datetime
from playwright.sync_api import sync_playwright
out = sys.argv[1]; os.makedirs(out, exist_ok=True)
names = sys.argv[2:] or sorted(set(os.path.basename(f)[:-5] for f in glob.glob('/home/claude/everything-app/kit/out/*.html') if 'demo' not in f and 'plain' not in f))
with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(viewport={'width': 390, 'height': 784}, device_scale_factor=1)
    ctx.clock.install(time=datetime.datetime(2026, 12, 16, 12, 40))
    for n in names:
        pg = ctx.new_page()
        pg.goto('file:///home/claude/everything-app/kit/out/%s.html' % n)
        pg.wait_for_timeout(900)
        pg.screenshot(path=f'{out}/{n}.png')
        pg.close()
    b.close()
print('ok', len(names))
