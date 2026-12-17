# Runs the look check (lintDoc) and the tap check (walkDoc) on every page given and prints what each found, the way
# the journey would before opening an app. For comparing test builds (before and after a change of rules).
# Usage: python3 tools/walk/measure.py page.html...   (SAY=1 prints each instruction)
import os, subprocess, sys, tempfile
from playwright.sync_api import sync_playwright

ROOT = '/home/claude/everything-app'
pages = [os.path.abspath(f) for f in sys.argv[1:]]
names = {f: os.path.basename(os.path.dirname(f)) + '/' + os.path.basename(f) for f in pages}
lout, wout = tempfile.mkdtemp(), tempfile.mkdtemp()
# Pages with the same file name in different folders: copy each under a unique name first.
src = tempfile.mkdtemp()
uniq = {}
for f in pages:
    u = names[f].replace('/', '__')
    uniq[f] = u
    open(os.path.join(src, u), 'w').write(open(f).read())
files = [os.path.join(src, uniq[f]) for f in pages]
subprocess.run(['node', os.path.join(ROOT, 'scripts/lint-docs.mjs'), lout] + files, check=True, cwd=ROOT)
subprocess.run(['node', os.path.join(ROOT, 'scripts/lint-docs.mjs'), '--walk', wout] + files, check=True, cwd=ROOT)
say = os.environ.get('SAY')
with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(viewport={'width': 390, 'height': 720})
    ctx.add_init_script("window.addEventListener('message', e => { if (e.data && e.data.__lint) window.__faults = e.data.faults; if (e.data && e.data.__walk) window.__walk = e.data; });")
    for f in pages:
        u = uniq[f]
        pg = ctx.new_page()
        pg.goto('file://' + os.path.join(lout, u))
        try:
            pg.wait_for_function('() => window.__faults !== undefined', timeout=10000)
            look = pg.evaluate('window.__faults')
        except Exception as e:
            look = [{'id': 'NO_ANSWER', 'say': str(e)[:80]}]
        pg.close()
        pg = ctx.new_page()
        pg.goto('file://' + os.path.join(wout, u))
        try:
            pg.wait_for_function('() => window.__walk !== undefined', timeout=25000)
            w = pg.evaluate('window.__walk')
        except Exception as e:
            w = {'faults': [{'id': 'NO_ANSWER', 'say': str(e)[:80]}], 'taps': '?'}
        pg.close()
        print(names[f].ljust(20), 'look:', ' '.join(x['id'] for x in look) or '(clean)', '| taps=%s:' % w.get('taps', '?'), ' '.join(x['id'] for x in w.get('faults', [])) or '(clean)')
        if say:
            for x in look + w.get('faults', []): print('     ', x['id'], ':', x.get('say', '')[:300])
    b.close()
