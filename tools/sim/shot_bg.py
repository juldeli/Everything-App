"""The library with live peeks: 1, 2, 4 and 6 apps, light and dark, at 393x852 (and 375x667 for 4).

  python3 /home/claude/sim/shot_lib3.py OUTDIR [PORT]
"""
import asyncio, json, os, sys, time
from playwright.async_api import async_playwright

OUT = sys.argv[1] if len(sys.argv) > 1 else '/tmp/lib3'
PORT = sys.argv[2] if len(sys.argv) > 2 else '5199'
os.makedirs(OUT, exist_ok=True)
MOCK = '/home/claude/sim/mock'
streak = open(f'{MOCK}/streak.html').read()
water = open(f'{MOCK}/water.html').read()
now = int(time.time() * 1000)
APPS = {
    'k1': ('Clean Streak', streak, {'state': {'start': now - int(3.2 * 86400000), 'best': 5, 'total': 9}}, None),
    'w1': ('Sip Log', water, {'today': 1250}, None),
    'a1': ('Plate', '<!doctype html>\n<!--\nNAME: Plate\nIDEA: A calm food diary.\nPALETTE: #f5f1e8, #2d6a4f\n-->\n<html><head><title>Plate</title></head><body style="margin:0;background:#f5f1e8;font:17px system-ui;padding:20px"><h1 style="margin:0">Plate</h1><p>1,240 kcal left</p></body></html>', {}, 'newsreader'),
    'a4': ('Ironbook', '<!doctype html>\n<!--\nNAME: Ironbook\nIDEA: A lifter\'s logbook.\nPALETTE: #111214, #e4ff3a\n-->\n<html><head><title>Ironbook</title></head><body style="margin:0;background:#111214;color:#fff;font:17px system-ui;padding:20px"><h1 style="margin:0">Ironbook</h1><p>Push day</p></body></html>', {}, 'jetbrains'),
    'a7': ('Layers', '<!doctype html>\n<!--\nNAME: Layers\nIDEA: Every set is a cake.\nPALETTE: #fff3e8, #e2477a\n-->\n<html><head><title>Layers</title></head><body style="margin:0;background:#fff3e8;font:17px system-ui;padding:20px"><h1 style="margin:0">Layers</h1></body></html>', {}, 'fredoka'),
    'a9': ('Felt', '<!doctype html>\n<!--\nNAME: Felt\nIDEA: A bankroll ledger.\nPALETTE: #0f2a1f, #e8c46a\n-->\n<html><head><title>Felt</title></head><body style="margin:0;background:#0f2a1f;color:#fff;font:17px system-ui;padding:20px"><h1 style="margin:0">Felt</h1></body></html>', {}, 'plex'),
}
SETS = {'one': ['k1'], 'two': ['k1', 'w1'], 'four': ['k1', 'w1', 'a1', 'a4'], 'six': ['k1', 'w1', 'a1', 'a4', 'a7', 'a9']}
SEED = """async ([apps]) => {
  const db = await new Promise((res, rej) => { const q = indexedDB.open('keyval-store'); q.onupgradeneeded = () => q.result.createObjectStore('keyval'); q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error); });
  const put = (k, v) => new Promise((res, rej) => { const t = db.transaction('keyval', 'readwrite'); t.objectStore('keyval').put(v, k); t.oncomplete = res; t.onerror = () => rej(t.error); });
  const tools = apps.map(([id, name], i) => ({ v: 1, id, def: 'app', name, look: { hue: 'leaf', mode: 'auto', emoji: '✨', shape: i }, made: Date.now() - (10 - i) * 86400000, a: {}, o: {}, cfg: { kind: 'app', wish: name } }));
  await put('tools', tools.slice().reverse());
  for (const [id, name, html, data, font] of apps) {
    await put('app:' + id, html);
    await put('d:' + id, data);
    if (font) await put('app-font:' + id, font);
  }
  await put('last-open', apps[0][0]);
  await put('settings', { track: true, rec: false, sound: true, invite: 'chk-x', owner: false, seen: true, age: '', help: 'no' });
  return tools.length;
}"""



VARS = {
 'v0-now': '',
 'v1-glow': """(()=>{const b=[...document.querySelectorAll('.h-ban')];const c=getComputedStyle(b[0]).backgroundColor;const s=document.querySelector('.h-lib2');s.style.background=`radial-gradient(140% 75% at 50% -5%, ${c} 0%, color-mix(in srgb, ${c} 40%, transparent) 40%, transparent 80%), var(--paper, #000)`;})()""",
 'v2-tint': """(()=>{const b=[...document.querySelectorAll('.h-ban')];const c=getComputedStyle(b[0]).backgroundColor;const s=document.querySelector('.h-lib2');s.style.background=`linear-gradient(180deg, color-mix(in srgb, ${c} 70%, #000) 0%, color-mix(in srgb, ${c} 35%, #000) 60%, color-mix(in srgb, ${c} 18%, #000) 100%)`;})()""",
 'v3-all': """(()=>{const b=[...document.querySelectorAll('.h-ban')];const cs=b.map(x=>getComputedStyle(x).backgroundColor);const pos=['15% 5%','90% 25%','10% 60%','85% 90%'];const s=document.querySelector('.h-lib2');s.style.background=cs.map((c,i)=>`radial-gradient(75% 50% at ${pos[i%4]}, color-mix(in srgb, ${c} 85%, transparent) 0%, transparent 75%)`).join(',')+', #000';})()""",
}
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for label in ['two']:
          for name, js in VARS.items():
            ctx = await b.new_context(viewport={'width': 393, 'height': 852}, device_scale_factor=2, color_scheme='dark', is_mobile=True, has_touch=True)
            await ctx.route('**/functions/v1/ai', lambda r: r.fulfill(status=200, content_type='application/json', body='{"ok":true,"key":true,"ai":true}'))
            await ctx.route('**posthog**', lambda r: r.abort())
            pg = await ctx.new_page()
            await pg.goto(f'http://127.0.0.1:{PORT}/index.html#/x')
            await pg.wait_for_timeout(500)
            apps = [[i, *APPS[i]] for i in SETS[label]]
            await pg.evaluate(SEED, [apps])
            await pg.goto(f'http://127.0.0.1:{PORT}/index.html?i=chk-x#/')
            await pg.reload()
            await pg.wait_for_timeout(2200)
            if js: await pg.evaluate(js)
            await pg.wait_for_timeout(300)
            await pg.screenshot(path=f"{OUT}/{label}-{name}.png")
            await ctx.close()
        await b.close()
asyncio.run(main())
