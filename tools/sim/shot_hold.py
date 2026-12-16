import asyncio, sys
from playwright.async_api import async_playwright
OUT = sys.argv[1]; PORT = '5199'
import os; os.makedirs(OUT, exist_ok=True)
K = '/home/claude/everything-app/kit/out'
SEED = open('/home/claude/sim/shot_lib3.py').read().split('SEED = """')[1].split('"""')[0]
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for n, dark in ((4, False), (6, True)):
            ctx = await b.new_context(viewport={'width': 393, 'height': 852}, device_scale_factor=2, color_scheme='dark' if dark else 'light', is_mobile=True, has_touch=True)
            await ctx.route('**/functions/v1/ai', lambda r: r.fulfill(status=200, content_type='application/json', body='{"ok":true,"key":true,"ai":true}'))
            await ctx.route('**posthog**', lambda r: r.abort())
            pg = await ctx.new_page()
            await pg.goto(f'http://127.0.0.1:{PORT}/index.html#/x'); await pg.wait_for_timeout(400)
            names = ['quit', 'focus', 'water', 'books', 'fasting', 'baby'][:n]
            apps = [[a, a.capitalize(), open(f'{K}/{a}-demo.html').read(), {}, None] for a in names]
            await pg.evaluate(SEED, [apps])
            await pg.goto(f'http://127.0.0.1:{PORT}/index.html?i=chk-x#/'); await pg.reload(); await pg.wait_for_timeout(2500)
            el = pg.locator('.h-item').nth(1); box = await el.bounding_box()
            await pg.mouse.move(box['x'] + box['width'] / 2, box['y'] + box['height'] / 2); await pg.mouse.down(); await pg.wait_for_timeout(200)
            await pg.screenshot(path=f'{OUT}/{n}-press.png')
            await pg.wait_for_timeout(500); await pg.mouse.up(); await pg.wait_for_timeout(600)
            await pg.screenshot(path=f'{OUT}/{n}-menu.png')
            print(n, 'url', pg.url)
            await pg.locator('.h-hold-act.is-danger').click(); await pg.wait_for_timeout(400)
            await pg.screenshot(path=f'{OUT}/{n}-sure.png')
            await pg.locator('.h-hold-act').nth(1).click(); await pg.wait_for_timeout(700)
            await pg.screenshot(path=f'{OUT}/{n}-rename.png')
            await pg.keyboard.press('Control+a'); await pg.keyboard.type('My focus'); 
            await pg.get_by_role('button', name='Save').last.click(); await pg.wait_for_timeout(800)
            await pg.screenshot(path=f'{OUT}/{n}-renamed.png')
            el = pg.locator('.h-item').nth(2); box = await el.bounding_box()
            await pg.mouse.move(box['x'] + 20, box['y'] + 20); await pg.mouse.down(); await pg.wait_for_timeout(700); await pg.mouse.up(); await pg.wait_for_timeout(600)
            await pg.locator('.h-hold-act.is-danger').click(); await pg.wait_for_timeout(200); await pg.locator('.h-hold-act.is-danger').click(); await pg.wait_for_timeout(900)
            await pg.screenshot(path=f'{OUT}/{n}-removed.png')
            print(n, await pg.locator('.h-item').count(), 'left')
            await ctx.close()
        await b.close()
asyncio.run(main())
