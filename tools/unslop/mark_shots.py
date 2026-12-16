import sys
from playwright.sync_api import sync_playwright
from PIL import Image
times = [700, 820, 900, 980, 1050, 1120, 1200, 1300, 1600, 2000, 2200, 2400]
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 200, 'height': 200}, device_scale_factor=2)
    pg.goto('file:///home/claude/unslop/mark/boot.html'); pg.wait_for_timeout(100)
    ims = []
    for t in times:
        pg.evaluate(f"document.getAnimations().forEach(a => {{ a.pause(); a.currentTime = {t}; }})")
        pg.wait_for_timeout(30)
        pg.screenshot(path=f'mark/t{t}.png'); ims.append(Image.open(f'mark/t{t}.png'))
    W = ims[0].width; sh = Image.new('RGB', (W*len(ims)//2+W, ims[0].height*2), 'white')
    for i, im in enumerate(ims): sh.paste(im, ((i % 6)*W, (i//6)*im.height))
    sh.save('mark/sheet.png')
    b.close()
