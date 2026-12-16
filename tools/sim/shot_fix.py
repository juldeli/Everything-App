"""Before and after for 13 December evening: the Change sheet's corners on a computer (dark), the bar above an app,
and the library with 1, 2 and 4 apps (phone and computer).

  python3 /home/claude/sim/shot_fix.py OUTDIR PORT
"""
import asyncio, sys
from playwright.async_api import async_playwright
OUT, PORT = sys.argv[1], sys.argv[2]
src = open('/home/claude/sim/shot_lib3.py').read().split('async def main')[0]
src = src.replace("OUT = sys.argv[1] if len(sys.argv) > 1 else '/tmp/lib3'", f"OUT = '{OUT}'").replace("PORT = sys.argv[2] if len(sys.argv) > 2 else '5199'", f"PORT = '{PORT}'")
g = {}
exec(src, g)
APPS, SEED = g['APPS'], g['SEED']

async def ctx_for(b, w, h, dark):
    ctx = await b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=2, color_scheme='dark' if dark else 'light', is_mobile=w < 600, has_touch=w < 600)
    await ctx.route('**/functions/v1/ai', lambda r: r.fulfill(status=200, content_type='application/json', body='{"ok":true,"key":true,"ai":true}'))
    await ctx.route('**posthog**', lambda r: r.abort())
    return ctx

async def seed(pg, ids):
    await pg.goto(f'http://127.0.0.1:{PORT}/index.html#/x'); await pg.wait_for_timeout(400)
    await pg.evaluate(SEED, [[[i, *APPS[i]] for i in ids]])

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        # The Change sheet over a light app, on a computer, dark.
        ctx = await ctx_for(b, 1280, 900, True); pg = await ctx.new_page()
        await seed(pg, ['a1', 'k1'])
        await pg.goto(f'http://127.0.0.1:{PORT}/index.html?i=chk-x#/t/a1'); await pg.wait_for_timeout(1600)
        await pg.screenshot(path=f'{OUT}/desk-app.png')
        await pg.locator('.ap-change').click(); await pg.wait_for_timeout(900)
        box = await pg.evaluate('(() => { const r = document.querySelector(".app").getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; })()')
        x, y, w, h = box
        await pg.screenshot(path=f'{OUT}/desk-change.png', clip={'x': x - 10, 'y': y - 10, 'width': w + 20, 'height': 220})
        await pg.screenshot(path=f'{OUT}/desk-change-corner.png', clip={'x': x - 4, 'y': y - 4, 'width': 60, 'height': 60})
        await ctx.close()
        # The library on a computer, dark: one app.
        ctx = await ctx_for(b, 1280, 900, True); pg = await ctx.new_page()
        await seed(pg, ['k1'])
        await pg.goto(f'http://127.0.0.1:{PORT}/index.html?i=chk-x#/'); await pg.reload(); await pg.wait_for_timeout(2200)
        await pg.screenshot(path=f'{OUT}/desk-lib1.png')
        await ctx.close()
        # The library on a phone: 1, 2 and 4 apps, light; and the bar above an app.
        for ids, name in ((['k1'], 'one'), (['k1', 'w1'], 'two'), (['k1', 'w1', 'a1', 'a4'], 'four')):
            for dark in (False, True):
                ctx = await ctx_for(b, 393, 852, dark); pg = await ctx.new_page()
                await seed(pg, ids)
                await pg.goto(f'http://127.0.0.1:{PORT}/index.html?i=chk-x#/'); await pg.reload(); await pg.wait_for_timeout(2200)
                await pg.screenshot(path=f"{OUT}/lib-{name}-{'dark' if dark else 'light'}.png")
                if name == 'one':
                    await pg.goto(f'http://127.0.0.1:{PORT}/index.html?i=chk-x#/t/k1'); await pg.wait_for_timeout(1500)
                    await pg.screenshot(path=f"{OUT}/bar-{'dark' if dark else 'light'}.png", clip={'x': 0, 'y': 0, 'width': 393, 'height': 120})
                await ctx.close()
        await b.close()
asyncio.run(main())
