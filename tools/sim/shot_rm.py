"""Hold, then remove, in four apps: frames every 40 ms to see the removal move by move.
  python3 shot_rm.py OUT"""
import asyncio, sys, os
sys.argv = [sys.argv[0], '/tmp/_x']
exec(open('/home/claude/sim/shot_lib45.py').read().split('async def main')[0])
OUT = '/tmp/rm45'; os.makedirs(OUT, exist_ok=True)
async def run():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(viewport={'width': 393, 'height': 852}, device_scale_factor=1, is_mobile=True, has_touch=True)
        await ctx.route('**/functions/v1/ai', lambda r: r.fulfill(status=200, content_type='application/json', body='{"ok":true,"key":true,"ai":true}'))
        await ctx.route('**posthog**', lambda r: r.abort())
        pg = await ctx.new_page()
        await pg.goto('http://127.0.0.1:5199/index.html#/x'); await pg.wait_for_timeout(400)
        await pg.evaluate(SEED, [[[i, *APPS[i]] for i in SETS['four']]])
        await pg.goto('http://127.0.0.1:5199/index.html?i=chk-x#/'); await pg.reload(); await pg.wait_for_timeout(2500)
        card = pg.locator('.h-ban').nth(1)
        await card.click(button='right'); await pg.wait_for_timeout(450)
        await pg.screenshot(path=f'{OUT}/00-held.png')
        z = await pg.evaluate("(() => { const c = document.querySelectorAll('.h-ban')[1]; const r = c.getBoundingClientRect(); const top = document.elementFromPoint(r.left + 40, r.top + 40); return [c.className, top && (top.closest('.h-ban') === c)]; })()")
        print('held card on top:', z)
        rm = pg.locator('.h-hold-act').nth(2)
        await rm.click(); await pg.wait_for_timeout(150); await rm.click()
        for i in range(1, 22):
            await pg.wait_for_timeout(40)
            await pg.screenshot(path=f'{OUT}/{i:02d}.png')
        await pg.wait_for_timeout(800); await pg.screenshot(path=f'{OUT}/99-end.png')
        print(await pg.evaluate("[...document.querySelectorAll('.h-ban')].map(e => e.getBoundingClientRect().top|0)"))
        await b.close()
asyncio.run(run())
