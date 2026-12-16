"""Frame times during screen changes (rAF deltas), with view transitions on.
  python3 fps.py [PORT]"""
import asyncio, sys, re, json
from playwright.async_api import async_playwright
PORT = sys.argv[1] if len(sys.argv) > 1 else '5199'
K = '/home/claude/everything-app/kit/out'
SEED = open('/home/claude/r49/shot_scroll.py').read().split('SEED = ')[1].split('SCROLLER =')[0].strip()[3:-3]
WATCH = """() => { window.__fr = []; let last = performance.now(); const t0 = last; const step = (t) => { window.__fr.push(t - last); last = t; if (t - t0 < 900) requestAnimationFrame(step); }; requestAnimationFrame(step); }"""
async def measure(pg, act, label):
    await pg.evaluate(WATCH)
    await act()
    await pg.wait_for_timeout(1000)
    fr = await pg.evaluate('window.__fr')
    long = [round(x) for x in fr if x > 20]
    print(f'{label:14s} frames {len(fr):3d}  over 20ms: {len(long):2d}  worst {round(max(fr))}ms  {long[:8]}')
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--enable-gpu-rasterization'])
        ctx = await b.new_context(viewport={'width': 393, 'height': 852}, device_scale_factor=2, is_mobile=True, has_touch=True)
        await ctx.add_init_script("Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false });")
        await ctx.route('**/functions/v1/ai', lambda r: r.fulfill(status=200, content_type='application/json', body='{"ok":true,"key":true,"ai":true}'))
        await ctx.route('**posthog**', lambda r: r.abort())
        pg = await ctx.new_page()
        await pg.goto(f'http://127.0.0.1:{PORT}/index.html#/x'); await pg.wait_for_timeout(300)
        apps = []
        for n in ['shopping', 'calories', 'chores', 'split']:
            hh = open(f'{K}/{n}-demo.html').read(); nm = re.search(r'<title>([^<]*)</title>', hh).group(1)
            apps.append([n, nm, hh])
        await pg.evaluate(SEED, [apps])
        await pg.goto(f'http://127.0.0.1:{PORT}/index.html?i=chk-x#/start'); await pg.wait_for_timeout(2500)
        print('vt?', await pg.evaluate('typeof document.startViewTransition'), await pg.evaluate('navigator.webdriver'))
        for rep in range(2):
            await measure(pg, lambda: pg.evaluate("location.hash = '#/'"), 'start→library')
            await pg.wait_for_timeout(1500)
            await measure(pg, lambda: pg.evaluate("location.hash = '#/t/calories'"), 'library→app')
            await pg.wait_for_timeout(1500)
            await measure(pg, lambda: pg.evaluate("location.hash = '#/'"), 'app→library')
            await pg.wait_for_timeout(1500)
            await measure(pg, lambda: pg.evaluate("location.hash = '#/start'"), 'library→start')
            await pg.wait_for_timeout(1500)
        await b.close()
asyncio.run(main())
