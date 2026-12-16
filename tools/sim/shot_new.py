import asyncio, sys, os
from playwright.async_api import async_playwright
OUT=sys.argv[1]; os.makedirs(OUT,exist_ok=True); PORT='5199'
K='/home/claude/everything-app/kit/out'
SEED=open('/home/claude/sim/shot_lib3.py').read().split('SEED = """')[1].split('"""')[0]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch()
        for n,dark,(w,h) in ((4,False,(393,852)),(6,True,(393,852)),(6,False,(375,667))):
            ctx=await b.new_context(viewport={'width':w,'height':h},device_scale_factor=2,color_scheme='dark' if dark else 'light',is_mobile=True,has_touch=True)
            await ctx.route('**/functions/v1/ai',lambda r:r.fulfill(status=200,content_type='application/json',body='{"ok":true,"key":true,"ai":true}'))
            await ctx.route('**posthog**',lambda r:r.abort())
            pg=await ctx.new_page(); await pg.goto(f'http://127.0.0.1:{PORT}/index.html#/x'); await pg.wait_for_timeout(400)
            names=['running','countdown','quit','focus','water','books'][:n]
            await pg.evaluate(SEED,[[[a,a.capitalize(),open(f'{K}/{a}-demo.html').read(),{},None] for a in names]])
            await pg.goto(f'http://127.0.0.1:{PORT}/index.html?i=chk-x#/'); await pg.reload(); await pg.wait_for_timeout(2500)
            tag=f'{n}-{"d" if dark else "l"}-{h}'
            await pg.screenshot(path=f'{OUT}/lib-{tag}.png')
            await pg.goto(f'http://127.0.0.1:{PORT}/index.html?i=chk-x#/you'); await pg.wait_for_timeout(1200)
            await pg.screenshot(path=f'{OUT}/you-{tag}.png')
            print(tag, await pg.evaluate('(()=>{const b=document.querySelector(".scr-body");return [b.scrollHeight,b.clientHeight]})()'))
            await ctx.close()
        await b.close()
asyncio.run(main())
