# Opens each tap-check copy (from walkdocs.mjs) at 390 by 720 and prints what it found.
# Usage: python3 tools/walk/walk_run.py page.html...   (SAY=1 prints each instruction)
import sys, os, json
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(viewport={'width': 390, 'height': 720}, device_scale_factor=1)
    ctx.add_init_script("window.addEventListener('message', e => { if (e.data && e.data.__walk) window.__walk = e.data; });")
    for f in sys.argv[1:]:
        pg = ctx.new_page()
        pg.goto('file://' + os.path.abspath(f))
        try:
            pg.wait_for_function('() => window.__walk !== undefined', timeout=20000)
            w = pg.evaluate('window.__walk')
        except Exception as e:
            w = {'faults': [{'id': 'TIMEOUT', 'say': str(e)[:80]}]}
        print(os.path.basename(f).ljust(30), ('%5.1fs' % w.get('secs', 0)), 'taps=%s' % w.get('taps', '?'), ' '.join(x['id'] for x in w.get('faults', [])), w.get('err', ''))
        if os.environ.get('SAY'):
            for x in w.get('faults', []): print('     ', x['id'], ':', x['say'][:260])
        if os.environ.get('DBG'):
            for x in w.get('dbg', []): print('        .', x)
        pg.close()
    b.close()
