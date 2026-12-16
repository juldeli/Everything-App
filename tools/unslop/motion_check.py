import sys
from playwright.sync_api import sync_playwright
from PIL import Image, ImageChops
names = sys.argv[1:]
with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(viewport={'width': 390, 'height': 784}, device_scale_factor=1)
    ctx.add_init_script("Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false });")
    for n in names:
        pg = ctx.new_page(); pg.goto(f'file:///home/claude/everything-app/kit/out/{n}.html')
        pg.wait_for_timeout(700); pg.screenshot(path=f'mo/{n}-a.png')
        pg.wait_for_timeout(2300); pg.screenshot(path=f'mo/{n}-b.png')
        still = pg.evaluate("document.documentElement.classList.contains('ui-still')")
        anims = pg.evaluate("document.getAnimations().filter(a => a.playState === 'running').map(a => (a.animationName||'') ).join(',')")
        d = ImageChops.difference(Image.open(f'mo/{n}-a.png').convert('RGB'), Image.open(f'mo/{n}-b.png').convert('RGB'))
        bbox = d.getbbox()
        print(n.ljust(12), 'still' if still else 'moving', 'changed area', bbox, anims[:90])
        pg.close()
    b.close()
