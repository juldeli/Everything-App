"""Open the stand-in streak app from the library and photograph the bar above it, light and dark."""
import asyncio, sys, time
sys.path.insert(0, '/home/claude/sim')
from playwright.async_api import async_playwright
import importlib.util
spec = importlib.util.spec_from_file_location('l3', '/home/claude/sim/shot_lib3.py')
OUT = sys.argv[1]; PORT = sys.argv[2]
src = open('/home/claude/sim/shot_lib3.py').read().split('async def main')[0].replace("OUT = sys.argv[1] if len(sys.argv) > 1 else '/tmp/lib3'", "OUT = '" + OUT + "'").replace("PORT = sys.argv[2] if len(sys.argv) > 2 else '5199'", "PORT = '" + PORT + "'")
g = {}
exec(src, g)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for dark in (False, True):
            ctx = await b.new_context(viewport={'width': 393, 'height': 852}, device_scale_factor=2, color_scheme='dark' if dark else 'light', is_mobile=True, has_touch=True)
            await ctx.route('**/functions/v1/ai', lambda r: r.fulfill(status=200, content_type='application/json', body='{"ok":true,"key":true,"ai":true}'))
            await ctx.route('**posthog**', lambda r: r.abort())
            pg = await ctx.new_page()
            await pg.goto(f'http://127.0.0.1:{PORT}/index.html#/x'); await pg.wait_for_timeout(400)
            apps = [[i, *g['APPS'][i]] for i in ['k1', 'w1']]
            await pg.evaluate(g['SEED'], [apps])
            for key, name in (('k1', 'Clean Streak'), ('w1', 'Sip Log')):
                await pg.goto(f'http://127.0.0.1:{PORT}/index.html?i=chk-x#/t/{key}'); await pg.wait_for_timeout(1500)
                await pg.screenshot(path=f"{OUT}/app-{key}-{'dark' if dark else 'light'}.png")
            await ctx.close()
        await b.close()
asyncio.run(main())
