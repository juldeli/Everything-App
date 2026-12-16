import asyncio, json, os, time
from playwright.async_api import async_playwright
OUT = '/home/claude/sim/lib'; os.makedirs(OUT, exist_ok=True)
APPS = [
  ('a1','Plate','calorie counter','#f5f1e8','#2d6a4f','A calm food diary where a ring of your day fills as you log meals.','newsreader'),
  ('a2','Lune','period tracker','#fbeef0','#c2456b','A soft cycle diary that predicts what is next.','youngserif'),
  ('a3','Fretboard','learn guitar chords','#f3ebe0','#b5532a','Chords one at a time, with a streak.','sourceserif'),
  ('a4','Ironbook','gym log','#111214','#e4ff3a','A lifter\'s logbook.','jetbrains'),
  ('a5','Tome & Torch','d&d character sheet','#1b1714','#c9963f','A leather-bound adventurer\'s journal.','instrument'),
  ('a6','Parc Fermé','f1 predictions','#111316','#ff2a1a','A pit-wall prediction league.','archivo'),
  ('a7','Layers','quizlet but cake themed','#fff3e8','#e2477a','Every set is a cake.','fredoka'),
  ('a8','Chore Trail','chores','#fff6e6','#2f9e6a','A trail for the kids.','fredoka'),
  ('a9','Felt','poker','#0f2a1f','#e8c46a','A bankroll ledger.','plex'),
  ('b1','Reef Log','aquarium','#062b3a','#3fd0c9','Water tests.','onest'),
  ('b2','Crux','bouldering','#f2efe9','#e4572e','Grades.','archivo'),
  ('b3','Vows','wedding','#fbf4ef','#a8546e','A wedding planner.','youngserif'),
  ('b4','Stash','savings','#f3f6f2','#1f7a4d','Savings.','plexmono'),
]
SEED = """async (apps) => {
  const db = await new Promise((res, rej) => { const q = indexedDB.open('keyval-store'); q.onupgradeneeded = () => q.result.createObjectStore('keyval'); q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error); });
  const put = (k, v) => new Promise((res, rej) => { const t = db.transaction('keyval', 'readwrite'); t.objectStore('keyval').put(v, k); t.oncomplete = res; t.onerror = () => rej(t.error); });
  const tools = apps.map(([id, name, wish], i) => ({ v: 1, id, def: 'app', name, look: { hue: 'leaf', mode: 'auto', emoji: '✨', shape: i }, made: Date.now() - (10 - i) * 86400000, a: {}, o: {}, cfg: { kind: 'app', wish } }));
  await put('tools', tools);
  for (const [id, name, wish, bg, acc, idea, font] of apps) {
    await put('app:' + id, `<!doctype html>\\n<!--\\nNAME: ${name}\\nIDEA: ${idea}\\nPALETTE: ${bg}, ${acc}, #333333\\n-->\\n<html><head><title>${name}</title></head><body>x</body></html>`);
    await put('app-font:' + id, font);
  }
  await put('last-open', 'a1');
  return tools.length;
}"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for (w, h, name) in [(393, 852, 'p16'), (375, 667, 'se')]:
            for dark in (False, True):
                ctx = await b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=2, color_scheme='dark' if dark else 'light', is_mobile=True, has_touch=True)
                pg = await ctx.new_page()
                await ctx.route('**/functions/v1/ai', lambda r: r.fulfill(status=200, content_type='application/json', body='{"ok":true,"key":true,"ai":true}'))
                await pg.goto('http://localhost:5199/#/x')
                await pg.wait_for_timeout(600)
                n = await pg.evaluate(SEED, [list(a) for a in APPS])
                await pg.goto('http://localhost:5199/?i=chk-x#/')
                await pg.reload()
                await pg.wait_for_timeout(2200)
                fn = f"{OUT}/{name}-{'dark' if dark else 'light'}.png"
                await pg.screenshot(path=fn)
                print(fn, n, await pg.evaluate('[document.querySelector(".scr-body")?.scrollHeight, document.querySelector(".scr-body")?.clientHeight, !!document.querySelector(".h-lib2"), document.querySelectorAll(".h-card2").length]'))
                await ctx.close()
        await b.close()
asyncio.run(main())
