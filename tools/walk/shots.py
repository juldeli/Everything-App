# Pictures of apps as a phone shows them under the strip (390 by 720): the first screen, then each tab of its tab bar.
# Usage: FONTCONFIG_FILE=tools/sim/fonts.conf python3 tools/walk/shots.py OUTDIR page.html...
# Writes OUTDIR/<folder>__<name>-0.png (first screen), -1.png... (each tab), at 2x.
import os, subprocess, sys, tempfile
from playwright.sync_api import sync_playwright

ROOT = '/home/claude/everything-app'
out = sys.argv[1]
pages = [os.path.abspath(f) for f in sys.argv[2:]]
os.makedirs(out, exist_ok=True)
fd = tempfile.mkdtemp()
subprocess.run(['node', os.path.join(ROOT, 'tools/walk/framedocs.mjs'), fd] + pages, check=True, cwd=ROOT)
TABS = """() => {
  const vis = (e) => { const r = e.getBoundingClientRect(); return r.width > 4 && r.height > 4 && r.bottom > 0 && r.top < innerHeight && getComputedStyle(e).visibility !== 'hidden'; };
  let t = [...document.querySelectorAll('.ui-tabbar [data-tab], .ui-tabbar button, [role=tablist] [role=tab]')].filter(vis);
  if (!t.length) {
    // An app's own bar along the bottom: buttons whose middles sit in the last 90 points, in a row.
    t = [...document.querySelectorAll('nav button, nav a, footer button')].filter(vis).filter((e) => e.getBoundingClientRect().top > innerHeight - 100);
  }
  const seen = new Set(); return t.filter((e) => { const k = Math.round(e.getBoundingClientRect().left); if (seen.has(k)) return false; seen.add(k); return true; }).length;
}"""
CLICK = """(i) => {
  const vis = (e) => { const r = e.getBoundingClientRect(); return r.width > 4 && r.height > 4 && r.bottom > 0 && r.top < innerHeight && getComputedStyle(e).visibility !== 'hidden'; };
  let t = [...document.querySelectorAll('.ui-tabbar [data-tab], .ui-tabbar button, [role=tablist] [role=tab]')].filter(vis);
  if (!t.length) t = [...document.querySelectorAll('nav button, nav a, footer button')].filter(vis).filter((e) => e.getBoundingClientRect().top > innerHeight - 100);
  const seen = new Set(); t = t.filter((e) => { const k = Math.round(e.getBoundingClientRect().left); if (seen.has(k)) return false; seen.add(k); return true; });
  if (t[i]) { t[i].click(); return (t[i].getAttribute('aria-label') || t[i].textContent || '').trim().slice(0, 20); }
  return null;
}"""
with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(viewport={'width': 390, 'height': 720}, device_scale_factor=2)
    for f in pages:
        name = os.path.basename(os.path.dirname(f)) + '__' + os.path.basename(f)
        stem = name[:-5]
        pg = ctx.new_page()
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)[:120]))
        pg.goto('file://' + os.path.join(fd, name))
        pg.wait_for_timeout(1800)
        pg.screenshot(path=os.path.join(out, stem + '-0.png'))
        n = pg.evaluate(TABS)
        labels = []
        for i in range(min(n, 5)):
            lab = pg.evaluate(CLICK, i)
            pg.wait_for_timeout(900)
            if i == 0 and n > 1:
                continue  # the first tab is the first screen
            pg.screenshot(path=os.path.join(out, stem + f'-{i}.png'))
            labels.append(lab)
        print(stem.ljust(22), 'tabs:', n, labels, ('ERRORS: ' + ' | '.join(errs[:2])) if errs else '')
        pg.close()
    b.close()
