"""Hand-made apps inside Everything's strip: top of each, then the gear.  python3 shot_strip.py OUT app1 app2 ..."""
import asyncio, sys, os, time
from playwright.async_api import async_playwright
OUT = sys.argv[1]; NAMES = sys.argv[2:]; os.makedirs(OUT, exist_ok=True)
K = '/home/claude/everything-app/kit/out'
SEED = """async ([apps]) => {
  const db = await new Promise((res, rej) => { const q = indexedDB.open('keyval-store'); q.onupgradeneeded = () => q.result.createObjectStore('keyval'); q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error); });
  const put = (k, v) => new Promise((res, rej) => { const t = db.transaction('keyval', 'readwrite'); t.objectStore('keyval').put(v, k); t.oncomplete = res; t.onerror = () => rej(t.error); });
  const tools = apps.map(([id, name], i) => ({ v: 1, id, def: 'app', name, look: { hue: 'leaf', mode: 'auto', emoji: '✨', shape: i }, made: Date.now() - (10 - i) * 86400000, a: {}, o: {}, cfg: { kind: 'app', wish: name } }));
  await put('tools', tools);
  for (const [id, name, html] of apps) { await put('app:' + id, html); }
  await put('settings', { track: true, rec: false, sound: true, invite: 'chk-x', owner: false, seen: true, age: 'adult', help: 'no', 'ai-ok-2': true });
  await put('ai-ok-2', true);
}"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for dark in (False, True):
            ctx = await b.new_context(viewport={'width': 393, 'height': 852}, device_scale_factor=2, is_mobile=True, has_touch=True, color_scheme='dark' if dark else 'light')
            await ctx.route('**/functions/v1/ai', lambda r: r.fulfill(status=200, content_type='application/json', body='{"ok":true,"key":true,"ai":true}'))
            await ctx.route('**posthog**', lambda r: r.abort())
            pg = await ctx.new_page()
            await pg.goto('http://127.0.0.1:5199/index.html#/x'); await pg.wait_for_timeout(300)
            apps = []
            for n in NAMES:
                import re
                h = open(f'{K}/{n}-demo.html').read()
                nm = re.search(r'<title>([^<]*)</title>', h).group(1)
                apps.append([n, nm, h])
            await pg.evaluate(SEED, [apps])
            for n in NAMES:
                await pg.goto(f'http://127.0.0.1:5199/index.html?i=chk-x#/t/{n}'); await pg.wait_for_timeout(2600)
                tag = 'dark' if dark else 'light'
                await pg.screenshot(path=f'{OUT}/{n}-{tag}-a.png')
                if dark: continue
                await pg.locator('.hb-gear').click(); await pg.wait_for_timeout(900)
                await pg.screenshot(path=f'{OUT}/{n}-{tag}-b.png')
            await ctx.close()
        await b.close()
asyncio.run(main())
