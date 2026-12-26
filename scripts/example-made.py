"""The surprises on the first screen: five apps our own AI wrote in the tests of 26 December 2026, as they came (design/examples/<key>.html, without the
kit), opened with believable things in them (data.json) and photographed. It writes public/gallery/ex-<key>.webp and their edge colours.

  FONTCONFIG_FILE=$PWD/tools/sim/fonts.conf python3 scripts/example-made.py [KEY ...]"""
import io, json, pathlib, re, subprocess, sys, tempfile
from collections import Counter
from PIL import Image
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
HERE = ROOT / 'design/examples'
DATA = json.loads((HERE / 'data.json').read_text())
IDS = [k for k in DATA if k in sys.argv[1:] or not sys.argv[1:]]
OUT = pathlib.Path(tempfile.mkdtemp())
WITH_KIT = """
import { readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
const s = await createServer({ configFile: false, logLevel: 'error', appType: 'custom', server: { middlewareMode: true, hmr: false, ws: false }, optimizeDeps: { noDiscovery: true, include: [] } });
const { withKit } = await s.ssrLoadModule('/src/lib/kit.ts');
for (const k of process.argv.slice(2)) writeFileSync(`${process.argv[1]}/${k}.html`, withKit(readFileSync(`design/examples/${k}.html`, 'utf8')));
await s.close();"""
subprocess.run(['node', '--input-type=module', '-e', WITH_KIT, str(OUT), *IDS], cwd=ROOT, check=True)
# What an app asks its frame for: only what it had saved.
HOST = "(()=>{const D=%s;window.host=new Proxy({get:k=>Promise.resolve(D[k]??null)},{get:(t,k)=>k in t?t[k]:(k==='then'?undefined:Object.assign(()=>Promise.resolve(null),{}))})})()"

def pack(p):  # the van is half full: three parcels dragged in, the way a thumb does it
    for a, b, c in ((75, 110, 330), (195, 255, 330), (75, 80, 470)):
        p.mouse.move(a, 530); p.mouse.down(); p.mouse.move(a + 5, 480, steps=5); p.mouse.move(b, c, steps=8); p.clock.run_for(300); p.mouse.up(); p.clock.run_for(2500)

def edge(im, y):
    px = [im.getpixel((x, y)) for x in range(im.width)]
    return '#%02x%02x%02x' % Counter(px).most_common(1)[0][0]

TOPS = ROOT / 'src/lib/example-tops.ts'
s = TOPS.read_text()
with sync_playwright() as pw:
    b = pw.chromium.launch(args=['--no-sandbox'])
    for k in IDS:
        p = b.new_page(viewport={'width': 390, 'height': 774}, device_scale_factor=2, reduced_motion='reduce', color_scheme='light')
        p.clock.install(time='2026-12-15T09:41:00'); p.add_init_script(HOST % json.dumps(DATA[k]))
        p.goto(f'file://{OUT}/{k}.html'); p.clock.run_for(3000); p.wait_for_timeout(400)
        if k == 'van': pack(p)
        im = Image.open(io.BytesIO(p.screenshot())).convert('RGB').crop((0, 0, 780, 1161)).resize((500, 744), Image.LANCZOS)
        im.save(ROOT / f'public/gallery/ex-{k}.webp', 'WEBP', quality=82, method=6); p.close()
        for name, y in (('EXAMPLE_TOP', 0), ('EXAMPLE_BOTTOM', im.height - 1)):
            s = re.sub(rf'({name}: Record<string, string> = \{{[^}}]*?)\n "{k}": "[^"]*",?', r'\1', s)
            s = re.sub(rf'({name}: Record<string, string> = \{{)', rf'\1\n "{k}": "{edge(im, y)}",', s)
    b.close()
TOPS.write_text(s)
