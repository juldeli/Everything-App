import asyncio, os
from playwright.async_api import async_playwright
OUT = '/home/claude/sim/misc'; os.makedirs(OUT, exist_ok=True)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for route in ['make', 'you', 'new']:
            for dark in (False,):
                ctx = await b.new_context(viewport={'width': 393, 'height': 852}, device_scale_factor=2, color_scheme='dark' if dark else 'light', is_mobile=True, has_touch=True)
                await ctx.route('**/functions/v1/ai', lambda r: r.fulfill(status=200, content_type='application/json', body='{"ok":true,"key":true,"ai":true}'))
                pg = await ctx.new_page()
                await pg.goto(f'http://localhost:5199/?i=chk-x#/{route}?k=1')
                await pg.wait_for_timeout(1800)
                await pg.screenshot(path=f'{OUT}/{route}.png')
                await ctx.close()
        await b.close()
asyncio.run(main())
