import asyncio, os
from playwright.async_api import async_playwright
import sys
OUT = sys.argv[1] if len(sys.argv)>1 else '/home/claude/sim/start'
os.makedirs(OUT, exist_ok=True)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for (w, h, name) in [(393, 852, 'p16'), (375, 667, 'se'), (430, 932, 'max')]:
            for dark in (False, True):
                ctx = await b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=2, color_scheme='dark' if dark else 'light', is_mobile=True, has_touch=True)
                await ctx.route('**/functions/v1/ai', lambda r: r.fulfill(status=200, content_type='application/json', body='{"ok":true,"key":true,"ai":true}'))
                await ctx.route('**posthog**', lambda r: r.abort())
                pg = await ctx.new_page()
                await pg.goto('http://localhost:5199/index.html?owner=1&i=chk-x#/start')
                await pg.wait_for_timeout(1800)
                fn = f"{OUT}/{name}-{'dark' if dark else 'light'}.png"
                await pg.screenshot(path=fn)
                print(fn, await pg.evaluate('[document.querySelector(".scr-body")?.scrollHeight, document.querySelector(".scr-body")?.clientHeight]'))
                await ctx.close()
        await b.close()
asyncio.run(main())
