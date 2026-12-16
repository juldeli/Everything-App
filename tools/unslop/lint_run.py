import sys, json, glob, os
from playwright.sync_api import sync_playwright
files = sys.argv[1:]
with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(viewport={'width': 390, 'height': 720}, device_scale_factor=1)
    ctx.add_init_script("window.addEventListener('message', e => { if (e.data && e.data.__lint) window.__faults = e.data.faults; });")
    for f in files:
        pg = ctx.new_page()
        pg.goto('file://' + os.path.abspath(f))
        try:
            pg.wait_for_function('() => window.__faults !== undefined', timeout=6000)
            fl = pg.evaluate('window.__faults')
        except Exception as e:
            fl = [{'id': 'TIMEOUT', 'say': str(e)[:80]}]
        print(os.path.basename(f).ljust(28), ' '.join(x['id'] for x in fl))
        if os.environ.get('SAY'):
            for x in fl: print('     ', x['id'], ':', x['say'][:220])
        pg.close()
    b.close()
