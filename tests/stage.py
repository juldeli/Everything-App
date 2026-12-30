#!/usr/bin/env python3
"""The one iPhone over the build's questions (pieces/ShowPhone.tsx, lib/show-run.js, pieces/AskPics.tsx), 26 December 2026. Julian on what was there
before: "it looks like the preview is literally clicking stuff in the app as if theyre a user", then "it looks confusing because it looks like youre
choosing between the screens, its not clear that thats just a preview". So it is one phone of a real iPhone's shape that never moves, nothing in sight on
it is a bar to press, what changes on it changes by a dissolve, and an app the AI writes has no phone until its design is there.

  python3 tests/stage.py                       everything (needs kit/out and a build in dist/, or DIST=...; PORT=9537)
  python3 tests/stage.py --only=pages,walk     pages: every ready-made app, walk: the questions themselves; made: apps the AI writes
  python3 tests/stage.py --engine=chromium --apps=calories,water --pictures=DIR"""
import os, pathlib, sys, time, traceback

os.environ.setdefault('PORT', '9537')
OPT = dict(a[2:].split('=', 1) if '=' in a else (a[2:], '1') for a in sys.argv[1:] if a.startswith('--'))
ENGINE = OPT.get('engine', 'webkit')
sys.argv = sys.argv[:1] + [f'--engine={ENGINE}']
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import askpics as A  # noqa: E402  (its phone, its answers, its server)

S = A.S
ROOT = S.ROOT
fault, say = S.fault, S.say
RUN = (ROOT / 'src/lib/show-run.js').read_text()
SIGHT = 0.6  # of the phone, from its top: the rest is under the tray

# What is in sight on the phone, asked of the page in a way of its own and not in the words of show-run.js.
SEE = r"""(low) => {
  const seen = (e) => { const r = e.getBoundingClientRect(); return r.width > 2 && r.height > 2 && r.top < low - 4 && r.bottom > 4 && r.left < innerWidth - 4 && r.right > 4 && e.checkVisibility({ visibilityProperty: true, opacityProperty: true }); };
  const out = [], say = (e) => (e.className.baseVal ?? e.className) + ' "' + (e.innerText || '').trim().slice(0, 30) + '"';
  for (const e of document.querySelectorAll('.ui-tabbar,.ui-sheet:not([hidden]),.ui-toast,.ui-backdrop')) if (seen(e)) out.push('in sight: ' + say(e));
  let words = 0; const w = document.createTreeWalker(document.body, 4);
  // The band under the island, and the app's own bar when it is down: no line of words may be cut in two there.
  const bar = [...document.querySelectorAll('.ui-nav.float')].filter((e) => seen(e) && +getComputedStyle(e).opacity > .5)[0], edge = bar ? bar.getBoundingClientRect().bottom : 54;
  const sc = [...document.querySelectorAll('*')].some((e) => e.scrollTop > 8) || scrollY > 8;
  while (w.nextNode()) { const e = w.currentNode.parentElement; if (!w.currentNode.nodeValue.trim() || /SCRIPT|STYLE/.test(e.tagName) || !seen(e)) continue; words++;
    const g = document.createRange(); g.selectNodeContents(w.currentNode);
    // What a box around it cuts away is not drawn: the big quotation mark in the corner of a quote begins above its card (Books, 30 December 2026).
    let from = -1e4; for (let a = e; a && a !== document.body; a = a.parentElement) if (/hidden|clip/.test(getComputedStyle(a).overflowY)) from = Math.max(from, a.getBoundingClientRect().top);
    if (sc && !(bar && bar.contains(e)) && [...g.getClientRects()].some((r) => Math.max(r.top, from) < edge - 5 && r.bottom > edge + 5 && (getComputedStyle(e).overflowY !== 'hidden' || r.top < e.getBoundingClientRect().bottom - 4))) out.push('cut in two at the top: ' + w.currentNode.nodeValue.trim().slice(0, 30) + ' [' + [...g.getClientRects()].map((r) => Math.round(r.top) + '-' + Math.round(r.bottom)).join(' ') + '; its box to ' + Math.round(e.getBoundingClientRect().bottom) + ', ' + getComputedStyle(e).display + ' ' + getComputedStyle(e).overflowY + ' ' + getComputedStyle(e).webkitLineClamp + '; edge ' + Math.round(edge) + '; ' + [...document.querySelectorAll('*')].filter((e) => e.scrollTop > 8).map((e) => Math.round(e.scrollTop) + ' of ' + (e.scrollHeight - e.clientHeight)).join() + ']'); }
  return { out: out.slice(0, 4), words }; }"""


def part_pages(b):
    """every ready-made app: each part of it, asked for, stands in sight with nothing cut and no bar to press; and its other screens too"""
    have = [p.stem[:-5] for p in sorted((ROOT / 'kit/out').glob('*-demo.html')) if '-plain' not in p.stem and '-v1' not in p.stem]
    if OPT.get('apps'): have = OPT['apps'].split(',')
    if len(have) < 30 and not OPT.get('apps'): fault('pages', f'only {len(have)} apps in kit/out: bash scripts/kit-build.sh')
    ctx = b.new_context(viewport={'width': 390, 'height': 847}, reduced_motion='reduce')
    ctx.add_init_script("addEventListener('message', (e) => { if (e.data && e.data.stands) window.__stands = 1; if (e.data && e.data.worn !== undefined) window.__worn = e.data.worn; })")
    n = 0
    for id in have:
        html = (ROOT / f'kit/out/{id}-demo.html').read_text()
        p = ctx.new_page()
        p.route('http://stage.test/', lambda r, _: r.fulfill(content_type='text/html', body=html.replace('</head>', '<script>' + RUN + '</script></head>', 1)))
        p.goto('http://stage.test/')
        try: p.wait_for_function('() => window.__stands', timeout=6000)
        except Exception: fault('pages', f'{id}: it never stood'); p.close(); continue
        asks = [('top', '')] + [('part', x) for x in p.evaluate("() => JSON.parse(document.getElementById('ui-features')?.textContent || '[]').map((f) => f.id)")] + [('next', '')] * 3
        for k, (go, part) in enumerate(asks, 1):
            p.evaluate("([k, go, id, part]) => postMessage({ aqs: 1, wear: { off: [] }, k, go, id, part }, '*')", [k, go, part, SIGHT])
            try: p.wait_for_function('(k) => window.__worn === k', arg=k, timeout=6000)
            except Exception: fault('pages', f'{id}, {go} {part}: no answer'); break
            p.wait_for_timeout(60)  # timing: why — the page has drawn what it stands on
            got = p.evaluate(SEE, round(847 * SIGHT))
            for _ in range(5):
                if got['words'] >= 5 and not got['out']: break
                p.wait_for_timeout(200); got = p.evaluate(SEE, round(847 * SIGHT))  # timing: why — its own bar is still coming down, or it is still drawing: a second at the most
            if OPT.get('pictures'): pathlib.Path(OPT['pictures']).mkdir(parents=True, exist_ok=True); p.screenshot(path=f"{OPT['pictures']}/{id}-{k:02d}-{go}-{part}.png", clip={'x': 0, 'y': 0, 'width': 390, 'height': round(847 * SIGHT)})
            for x in got['out']: fault('pages', f'{id}, {go} {part}: {x}')
            if got['words'] < 3: fault('pages', f"{id}, {go} {part}: next to nothing in sight ({got['words']} words)")
            n += 1
        p.close()
    ctx.close()
    say(f'pages: {n} screens of {len(have)} apps')


BOX = """() => { const f = document.querySelector('.aq-phone').getBoundingClientRect(), t = document.querySelector('.aq-tray').getBoundingClientRect(); return { at: [f.left, f.top, f.width, f.height].map((x) => Math.round(x * 2) / 2), shape: f.height / f.width, sight: (t.top - f.top) / f.height, frames: document.querySelectorAll('.aq-screen iframe').length }; }"""
SHADE = "() => getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() + getComputedStyle(document.body).backgroundColor"


def screen(pg): return pg.query_selector_all('.aq-screen iframe')[-1].content_frame()


def part_walk(b):
    """the questions with one of our own apps: a real iPhone's shape, three fifths of it in sight, in one place from first to last; a look is on it before it is taken"""
    for size in (A.PRO, A.SE):
        p = A.ours(b, app=A.WATER.replace('"water"', '"calories"').replace('Water', 'Calories'), size=size)
        pg = p.page
        A.begin(p, 'a calorie counter for my dad'); A.until(p, 'Pick its look')
        pg.wait_for_function("() => document.querySelector('.aq-phone')?.dataset.up === '1' && !document.querySelector('.aq-tray[inert]')")
        was = pg.evaluate(BOX)
        if abs(was['shape'] - 149.6 / 71.5) > .02 or not .5 < was['sight'] < .625: fault('walk', f'{size[0]}: not a whole iPhone standing behind the tray: {was}')
        shade = screen(pg).evaluate(SHADE)
        A.tap(p, A.tile(p, 1), 900)  # timing: why — longer than one answer waits: a look tried is not a look taken
        if screen(pg).evaluate(SHADE) == shade: fault('walk', f'{size[0]}: the look that was tapped is not on the phone')
        if A.asked(p) != 'Pick its look': fault('walk', f'{size[0]}: it went on before they said which look')
        seen = []
        A.walk(p, lambda n: seen.append(pg.evaluate(BOX)), look=1)
        for x in seen:
            if x['at'] != was['at']: fault('walk', f"{size[0]}: the phone moved from {was['at']} to {x['at']}"); break
            if x['frames'] > 1: fault('walk', f"{size[0]}: {x['frames']} pages of the app at once")
        if p.wrong: fault('walk', str(p.wrong[:2]))
        p.ctx.close()
    say('walk: one phone, in one place, with every look tried on it')


def part_made(b):
    """apps the AI writes: no phone while there is no design, then it rises with the app on it, and a finger on its way finds nothing to press"""
    for k in ('xmas', 'sleep', 'urge'):
        p = A.phone(b, make={'ask': A.F.ask_lines(k, qs=A.F.QS[:1])}, hold=('design', 'code'))
        pg = p.page
        A.begin(p); A.until(p, 'Pick its look')
        if not pg.locator('.aq.is-page').count() or pg.locator('.aq-phone').count(): fault('made', f'{k}: a phone with nothing true on it')
        A.tap(p, A.tile(p, 0)); pg.wait_for_function("() => (document.querySelector('.aq-new .aq-ask')?.firstChild.textContent || 'Pick its look') !== 'Pick its look' && !document.querySelector('.aq-old')")
        q = A.asked(p); A.tap(p, A.tile(p, 0))
        if pg.locator('.aq-go.is-acc').count(): A.tap(p, pg.locator('.aq-go.is-acc'))
        A.until(p, 'Pick its font')
        pg.evaluate("""() => { window.__bare = 0; window.__loose = 0; const see = () => { const f = document.querySelector('.aq-phone'), t = document.querySelector('.aq-tray'); if (f && f.getBoundingClientRect().top < innerHeight - 4 && ![...f.querySelectorAll('iframe')].some((x) => +getComputedStyle(x).opacity > .9)) __bare++;
          if (t && t.getBoundingClientRect().bottom > innerHeight + 60 && !t.inert) __loose++; requestAnimationFrame(see); }; see(); }""")
        pg.evaluate("(t) => { const f = __feeds.filter((x) => x.kind === 'design').pop(); f.push(t); f.end(); }", A.F.design_of(k))
        pg.wait_for_function("() => document.querySelector('.aq.is-stage .aq-tray:not([inert])')", timeout=9000)
        pg.wait_for_timeout(500)  # timing: why — it stands
        if A.asked(p) != 'Here it is. Pick its font': fault('made', f'{k}: it says {A.asked(p)!r} as the app comes')
        got = pg.evaluate('() => [__bare, __loose]')
        if got[0]: fault('made', f'{k}: the phone came up empty ({got[0]} pictures)')
        if got[1] > 2: fault('made', f'{k}: it could be pressed while it rose ({got[1]} pictures)')
        if screen(pg).evaluate(SEE, 500)['words'] < 3: fault('made', f'{k}: next to nothing on it')
        A.tap(p, A.tile(p, 2), 900)  # timing: why — a font tried is not a font taken
        if 'font' not in A.asked(p): fault('made', f'{k}: it went on before they said which font')
        A.tap(p, pg.locator('.q-use')); A.until(p, 'Name it')
        if p.wrong: fault('made', str(p.wrong[:2]))
        p.ctx.close()
    say('made: plain pages until the design is there, then the phone with it on')


# A calm toy as the AI draws one: a scene from edge to edge, its title and its cog right at the top. No page it wrote in our kit is needed for this:
# none leaves room for an island, because opened it stands under our strip (Julian, 29 December 2026: "Touch the water" behind the island).
POND = """<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Pond</title><style>
html,body{margin:0;height:100%%;font-family:system-ui;color:#fff;background:#1d3a44}.s{position:absolute;inset:0;width:100%%;height:100%%;pointer-events:none}.t{position:absolute;top:28px;left:0;right:0;text-align:center}h1{font-size:22px;margin:0}p{margin:8px 0;font-size:15px}
.c{position:absolute;right:8px;top:8px;width:44px;height:44px;border:0;background:none;color:#fff}</style></head><body%s><!-- Pond: a calm pond. Palette #17292f #22454f #ffffff #ffd76a. -->
<svg class="s" viewBox="0 0 390 844" preserveAspectRatio="xMidYMid slice"><rect width="390" height="844" fill="#17292f"/><rect y="430" width="390" height="414" fill="#1e3a44"/><circle cx="190" cy="480" r="7" fill="#ffd76a"/></svg>
<div class="t"><h1>Touch the water</h1><p>Breathe out as each ring spreads</p><p>Slowly, and again</p></div><button class="c" aria-label="Settings"><svg width="24" height="24" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8" fill="none" stroke="#fff"/></svg></button><div><div><script>0</script></div></div></body></html>"""

# What of the page's words, small drawings and buttons is behind the island, or beside it at its height; and the colour over the page, and under it.
BEHIND = r"""(at) => { const [L, T, R, B, room] = at, out = []; const hit = (r, what) => { if (r.width > 2 && r.height > 2 && (r.top < B - 1 && r.bottom > T + 1 && r.left < R && r.right > L)) out.push('behind the island: ' + what); else if (r.width > 2 && r.height > 2 && r.top >= -20 && (r.top + r.bottom) / 2 < room - 4 && r.right > 0 && r.left < innerWidth) out.push('at the height of the island: ' + what); };
  const band = [...document.body.children].some((e) => !e.hidden && getComputedStyle(e).position === 'fixed' && getComputedStyle(e).zIndex === '999' && e.offsetHeight > 50); if (band) return out; // it is scrolled, and what is up there is under the band our own apps have
  const seen = (e) => e.checkVisibility({ visibilityProperty: true, opacityProperty: true });
  const w = document.createTreeWalker(document.body, 4); while (w.nextNode()) { const e = w.currentNode.parentElement; if (!w.currentNode.nodeValue.trim() || /SCRIPT|STYLE/.test(e.tagName) || !seen(e)) continue; const g = document.createRange(); g.selectNodeContents(w.currentNode); for (const r of g.getClientRects()) hit(r, w.currentNode.nodeValue.trim().slice(0, 24)); }
  for (const e of document.querySelectorAll('button, [role=button], svg, img')) { const r = e.getBoundingClientRect(); if (r.width <= 64 && seen(e) && !e.closest('[aria-hidden=true]')) hit(r, e.getAttribute('aria-label') || e.tagName); }
  return [...new Set(out)].slice(0, 4); }"""
# The island and the room for the clock, in the page's own points.
ISLAND = """() => { const f = [...document.querySelectorAll('.aq-screen iframe')].pop(), r = f.getBoundingClientRect(), k = r.width / f.offsetWidth, i = document.querySelector('.aq-isl').getBoundingClientRect(), s = document.querySelector('.aq-screen').getBoundingClientRect();
  return [i.left - r.left, i.top - r.top, i.right - r.left, i.bottom - r.top].map((x) => x / k).concat((s.top - r.top) / k + 54); }"""


def part_under(b):
    """nothing of an app stands behind the island of the phone over the questions, or beside it: what the AI drew, a scene of its own in and out of our kit, and ours"""
    A.F.REAL['pond'] = POND % ''
    n = 0
    for k in ('pond', 'xmas', 'sleep', 'urge', 'ours', 'ours2'):
        if k.startswith('ours'): p = A.ours(b, app=A.WATER.replace('"water"', '"calories"') if k == 'ours2' else A.WATER)
        else: p = A.phone(b, make={'ask': A.F.ask_lines('xmas' if k == 'pond' else k, qs=(A.F.QS + A.FOUR)[:2]), 'design': A.F.design_of(k)}, hold=('code',))
        pg = p.page
        A.begin(p); A.until(p, 'Pick its look')
        seen = set()

        def see(name):
            nonlocal n
            if not pg.locator('.aq-phone[data-up="1"]').count(): return
            pg.wait_for_timeout(700)  # timing: why — one picture has turned into the next, and the page has said what colour it begins with
            if not pg.locator('.aq-screen iframe').count(): return  # the last answer: the wait has come
            n += 1
            for x in screen(pg).evaluate(BEHIND, pg.evaluate(ISLAND)):
                if x not in seen: seen.add(x); fault('under', f'{k}, {name}: {x}')
            if k == 'pond' and pg.evaluate("() => getComputedStyle(document.querySelector('.aq-screen')).backgroundColor") != 'rgb(23, 41, 47)': fault('under', f'{k}, {name}: the room over it is not the colour it begins with')
            if OPT.get('pictures'): pathlib.Path(OPT['pictures']).mkdir(parents=True, exist_ok=True); pg.screenshot(path=f"{OPT['pictures']}/under-{k}-{name}.png")
        A.walk(p, see)
        # Safari's word for "I tell you of that size one picture later", which nobody sees and which changes nothing on the screen.
        wrong = [w for w in p.wrong if 'ResizeObserver loop completed' not in str(w)]
        if wrong: fault('under', str(wrong[:2]))
        p.ctx.close()
    if n < 12: fault('under', f'only {n} screens had a phone on them')
    say(f'under: {n} screens, nothing behind the island')


PARTS = {k[5:]: f for k, f in list(globals().items()) if k.startswith('part_')}

if __name__ == '__main__':
    from playwright.sync_api import sync_playwright
    only = [x for x in OPT.get('only', '').split(',') if x]
    if (not only or 'walk' in only) and not (S.DIST / 'index.html').exists(): sys.exit(f'no build in {S.DIST}')
    S.serve()
    with sync_playwright() as pw:
        b = getattr(pw, ENGINE).launch()
        for name, part in PARTS.items():
            if only and name not in only: continue
            t = time.time()
            try: part(b)
            except Exception as x: fault(name, f'the test itself stopped at line {[t.lineno for t in traceback.extract_tb(x.__traceback__) if t.filename.endswith("stage.py")][-1]}: ' + str(x).split('\n')[0][:200])
            print(f'  {name}: {time.time() - t:.0f} s')
        b.close()
    print(f'STAGE in {ENGINE}: {len(S.bad)} fault(s)')
    print('EXIT', 1 if S.bad else 0)
    sys.stdout.flush()
    os._exit(1 if S.bad else 0)
