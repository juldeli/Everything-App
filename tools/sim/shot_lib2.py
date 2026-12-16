"""Library, first screen and You, light and dark, seeded with apps like Julian's.

  python3 /home/claude/sim/shot_lib2.py OUTDIR [PORT]
"""
import asyncio, os, sys
from playwright.async_api import async_playwright

OUT = sys.argv[1] if len(sys.argv) > 1 else '/tmp/lib2'
PORT = sys.argv[2] if len(sys.argv) > 2 else '5199'
os.makedirs(OUT, exist_ok=True)
ONE = [('k1', 'Clean Streak', 'a streak for staying clean', '#141a35', '#7a1fff', 'A calm streak counter with a sunrise that grows as the days add up.', None)]
MANY = ONE + [
    ('a1', 'Plate', 'calorie counter', '#f5f1e8', '#2d6a4f', 'A calm food diary.', 'newsreader'),
    ('a2', 'Lune', 'period tracker', '#fbeef0', '#c2456b', 'A soft cycle diary.', 'youngserif'),
    ('a4', 'Ironbook', 'gym log', '#111214', '#e4ff3a', "A lifter's logbook.", 'jetbrains'),
    ('a7', 'Layers', 'quizlet but cake themed', '#fff3e8', '#e2477a', 'Every set is a cake.', 'fredoka'),
    ('a9', 'Felt', 'poker', '#0f2a1f', '#e8c46a', 'A bankroll ledger.', 'plex'),
    ('b1', 'Reef Log', 'aquarium', '#062b3a', '#3fd0c9', 'Water tests.', 'onest'),
]
SEED = """async (apps) => {
  const db = await new Promise((res, rej) => { const q = indexedDB.open('keyval-store'); q.onupgradeneeded = () => q.result.createObjectStore('keyval'); q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error); });
  const put = (k, v) => new Promise((res, rej) => { const t = db.transaction('keyval', 'readwrite'); t.objectStore('keyval').put(v, k); t.oncomplete = res; t.onerror = () => rej(t.error); });
  const tools = apps.map(([id, name, wish], i) => ({ v: 1, id, def: 'app', name, look: { hue: 'leaf', mode: 'auto', emoji: '✨', shape: i }, made: Date.now() - (10 - i) * 86400000, a: {}, o: {}, cfg: { kind: 'app', wish } }));
  await put('tools', tools);
  for (const [id, name, wish, bg, acc, idea, font] of apps) {
    await put('app:' + id, `<!doctype html>\\n<!--\\nNAME: ${name}\\nIDEA: ${idea}\\nPALETTE: ${bg}, ${acc}, #333333\\n-->\\n<html><head><title>${name}</title></head><body>x</body></html>`);
    if (font) await put('app-font:' + id, font);
  }
  await put('last-open', apps[0][0]);
  await put('settings', { track: true, rec: false, sound: true, invite: 'chk-x', owner: false, seen: true, age: '', help: 'no' });
  return tools.length;
}"""


async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for label, apps in (('one', ONE), ('many', MANY)):
            for dark in (False, True):
                ctx = await b.new_context(viewport={'width': 393, 'height': 852}, device_scale_factor=2, color_scheme='dark' if dark else 'light', is_mobile=True, has_touch=True)
                await ctx.route('**/functions/v1/ai', lambda r: r.fulfill(status=200, content_type='application/json', body='{"ok":true,"key":true,"ai":true}'))
                await ctx.route('**posthog**', lambda r: r.abort())
                pg = await ctx.new_page()
                await pg.goto(f'http://127.0.0.1:{PORT}/index.html#/x')
                await pg.wait_for_timeout(600)
                await pg.evaluate(SEED, [list(a) for a in apps])
                await pg.goto(f'http://127.0.0.1:{PORT}/index.html?i=chk-x#/')
                await pg.reload()
                await pg.wait_for_timeout(1800)
                mode = 'dark' if dark else 'light'
                await pg.screenshot(path=f'{OUT}/lib-{label}-{mode}.png')
                if label == 'one':
                    await pg.goto(f'http://127.0.0.1:{PORT}/index.html?i=chk-x#/start')
                    await pg.wait_for_timeout(1500)
                    await pg.screenshot(path=f'{OUT}/start-{mode}.png')
                    await pg.goto(f'http://127.0.0.1:{PORT}/index.html?i=chk-x#/you')
                    await pg.wait_for_timeout(900)
                    await pg.screenshot(path=f'{OUT}/you-{mode}.png')
                await ctx.close()
        await b.close()
    print('done', OUT)

asyncio.run(main())
