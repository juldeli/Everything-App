"""Real hand-made apps (demo) in the library and open: the bar at the top, at rest and scrolled, light and dark.
  python3 shot_kitbar.py OUT [PORT] [apps...]"""
import asyncio, json, sys, time
from playwright.async_api import async_playwright
OUT = sys.argv[1]; PORT = sys.argv[2] if len(sys.argv) > 2 else '5199'
APPS = sys.argv[3:] or ['quit', 'focus', 'water', 'books']
import os; os.makedirs(OUT, exist_ok=True)
K = '/home/claude/everything-app/kit/out'
SEED = open('/home/claude/sim/shot_lib3.py').read().split('SEED = """')[1].split('"""')[0]
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for dark in (False, True):
            ctx = await b.new_context(viewport={'width': 393, 'height': 852}, device_scale_factor=2, color_scheme='dark' if dark else 'light', is_mobile=True, has_touch=True)
            await ctx.route('**/functions/v1/ai', lambda r: r.fulfill(status=200, content_type='application/json', body='{"ok":true,"key":true,"ai":true}'))
            await ctx.route('**posthog**', lambda r: r.abort())
            pg = await ctx.new_page()
            await pg.goto(f'http://127.0.0.1:{PORT}/index.html#/x'); await pg.wait_for_timeout(400)
            apps = [[a, a.capitalize(), open(f'{K}/{a}-demo.html').read(), {}, None] for a in APPS]
            await pg.evaluate(SEED, [apps])
            await pg.goto(f'http://127.0.0.1:{PORT}/index.html?i=chk-x#/'); await pg.reload(); await pg.wait_for_timeout(2500)
            m = 'dark' if dark else 'light'
            await pg.screenshot(path=f'{OUT}/lib-{m}.png')
            for a in APPS:
                await pg.goto(f'http://127.0.0.1:{PORT}/index.html?i=chk-x#/t/{a}'); await pg.wait_for_timeout(1800)
                await pg.screenshot(path=f'{OUT}/{a}-{m}-top.png')
                fr = pg.frame_locator('iframe').first
                await pg.mouse.move(196, 500)
                for _ in range(6): await pg.mouse.wheel(0, 140); await pg.wait_for_timeout(60)
                await pg.wait_for_timeout(700)
                await pg.screenshot(path=f'{OUT}/{a}-{m}-scrolled.png')
            await ctx.close()
        await b.close()
asyncio.run(main())
