# Pictures of one of our hand-made apps for side-by-side study with the leaders: the empty first open, then the
# example-filled app's first screen scrolled to the end, then any extra steps, as one contact sheet.
# Usage: FONTCONFIG_FILE=tools/sim/fonts.conf python3 tools/study/ours.py APP [OUTDIR] [--steps "click:#sel|shot:name|scroll:#sel:y|wait:ms|key:Escape|eval:js"]
import functools, http.server, os, sys, threading
from playwright.sync_api import sync_playwright
from PIL import Image, ImageDraw, ImageFont

app = sys.argv[1]
out = sys.argv[2] if len(sys.argv) > 2 and not sys.argv[2].startswith('--') else f'/home/claude/study/ours/{app}'
steps = sys.argv[sys.argv.index('--steps') + 1].split('|') if '--steps' in sys.argv else []
os.makedirs(out, exist_ok=True)
for f in os.listdir(out):
    if f.endswith('.png'): os.remove(os.path.join(out, f))
ROOT = os.environ.get('KITOUT', '/home/claude/everything-app/kit/out')
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=ROOT))
threading.Thread(target=srv.serve_forever, daemon=True).start()
BASE = f'http://127.0.0.1:{srv.server_address[1]}'
shots, errs = [], []
def shot(pg, name, wait=700):
    pg.wait_for_timeout(wait)
    p = f'{out}/{len(shots):02d}-{name}.png'
    pg.screenshot(path=p)
    shots.append(p)
with sync_playwright() as pw:
    b = pw.chromium.launch()
    ctx = b.new_context(viewport={'width': 390, 'height': 784}, device_scale_factor=2, has_touch=True)
    if '--host' in sys.argv:  # a stand-in phone, so parts that need the AI show
        ctx.add_init_script("window.host = { ai: async function (q) { return 'Your Sunday nights are your shortest, about 50 minutes under the rest, because you go to bed later after a weekend lie-in. Try getting up at your usual time on Sunday, and aim for lights out by 22:45 that night.'; } };")
    pg = ctx.new_page()
    pg.on('pageerror', lambda e: errs.append(str(e)[:160]))
    pg.goto(f'{BASE}/{app}.html'); shot(pg, 'empty', 1200)
    pg.evaluate('localStorage.clear()')
    pg.goto(f'{BASE}/{app}-demo.html'); shot(pg, 'demo', 1300)
    # Scroll the first screen's scroll area down to its end.
    for i in range(1, 6):
        moved = pg.evaluate("""(i) => { const s = [...document.querySelectorAll('.ui-screen:not([hidden]) .ui-scroll')].find(e => e.offsetParent); if (!s) return false; const y = s.scrollTop; s.scrollTo(0, y + innerHeight * 0.82); return s.scrollTop > y; }""", i)
        if not moved: break
        shot(pg, f'down{i}', 500)
    pg.evaluate("""() => { const s = [...document.querySelectorAll('.ui-screen:not([hidden]) .ui-scroll')].find(e => e.offsetParent); if (s) s.scrollTo(0, 0); }""")
    for st in steps:
        k, _, v = st.partition(':')
        try:
            if k == 'click': pg.locator(v).first.click(timeout=3000)
            elif k == 'shot': shot(pg, v)
            elif k == 'wait': pg.wait_for_timeout(int(v))
            elif k == 'key': pg.keyboard.press(v)
            elif k == 'eval': pg.evaluate(v)
            elif k == 'scroll':
                sel, y = v.rsplit(':', 1); pg.locator(sel).first.evaluate(f'e => e.scrollTo(0, {y})')
        except Exception as e:
            errs.append(f'{st}: {str(e)[:120]}')
    b.close()
srv.shutdown()
ims = [Image.open(p).convert('RGB').resize((300, 603)) for p in shots]
font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 15)
S = Image.new('RGB', (len(ims) * 308 + 8, 640), (240, 240, 244))
d = ImageDraw.Draw(S)
for i, (im, p) in enumerate(zip(ims, shots)):
    S.paste(im, (8 + i * 308, 30)); d.text((8 + i * 308, 8), os.path.basename(p)[:-4], fill=(20, 20, 20), font=font)
S.save(f'{out}/sheet.jpg', quality=86)
print(f'{out}/sheet.jpg', S.size, 'errors:', errs)
