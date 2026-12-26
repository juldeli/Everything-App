#!/usr/bin/env python3
"""The row of pictures of their app's screens, while the questions are asked (?qs=3; pieces/ShowRow.tsx, lib/show-run.js), 26 December 2026.
Julian on the one before it: "it looks like the preview is literally clicking stuff in the app as if theyre a user". So in a picture nothing can be
pressed, nothing opens and nothing moves by itself, and what it shows is really in the app.

  python3 tests/row.py                       everything (needs kit/out and a build in dist/, or DIST=...; PORT=9537)
  python3 tests/row.py --only=pages,walk     pages: every ready-made app, walk: the questions themselves; made: apps the AI writes
  python3 tests/row.py --engine=chromium --apps=calories,water --pictures=DIR"""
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
RUN = (ROOT / 'src/lib/show-run.js').read_text().replace('__MOVE__', '520ms ease-out')

# What is to be seen of a picture, asked of the page in a way of its own and not in the words of show-run.js.
SEE = r"""() => {
  const seen = (e) => { const r = e.getBoundingClientRect(); return r.width > 2 && r.height > 2 && r.top < innerHeight - 4 && r.bottom > 4 && r.left < innerWidth - 4 && r.right > 4 && e.checkVisibility({ visibilityProperty: true, opacityProperty: true }); };
  const out = [], say = (e) => (e.className.baseVal ?? e.className) + ' "' + (e.innerText || e.getAttribute('aria-label') || '').trim().slice(0, 30) + '"';
  for (const e of document.querySelectorAll('nav,[role=tablist],[role=switch],[role=slider],input,select,textarea,.ui-tabbar,.ui-fab,.ui-btn,.ui-navbtn,.ui-roundbtn,.ui-chev,.ui-stepper,.ui-seg,.ui-switch,.ui-search')) if (seen(e)) out.push('a control: ' + say(e));
  for (const u of document.querySelectorAll('use')) if (/#ui-(down|forward|back|add|settings|close|more|edit|delete|search|share)$/.test(u.getAttribute('href') || '') && seen(u.closest('svg'))) out.push('an icon to press: ' + u.getAttribute('href'));
  // A button that says nothing but what to do, however it is drawn.
  for (const e of document.querySelectorAll('button,[role=button],a')) if (seen(e) && /^(start|add|open|edit|log|done|join|play|go(?! for)|see all|save|change|swap|plan it|undo|view all|review now)\b.{0,12}$/i.test(e.innerText.trim())) out.push('a button: ' + say(e));
  for (const e of document.querySelectorAll('p,span,div,small')) if (!e.children.length && seen(e) && /\b(tap|swipe)\b/i.test(e.textContent)) out.push('words that say to press: ' + e.textContent.trim().slice(0, 40));
  let words = 0; const all = []; const w = document.createTreeWalker(document.body, 4); while (w.nextNode()) if (w.currentNode.nodeValue.trim() && !/SCRIPT|STYLE/.test(w.currentNode.parentElement.tagName) && seen(w.currentNode.parentElement)) { words++; all.push(w.currentNode.nodeValue.trim()); }
  const narrow = [...document.querySelectorAll('.ui-screen:not([hidden]) *')].filter((e) => !e.children.length && e.innerText && e.innerText.trim().length > 4 && seen(e) && e.offsetWidth < 14).map(say);
  if (narrow.length) out.push('words squeezed into a column: ' + narrow[0]);
  // Drawn up under a bar that is not there: the first words of a screen are cut by the top edge (Split, 26 December 2026).
  const cut = scrollY || [...document.querySelectorAll('*')].some((e) => e.scrollTop > 0) ? null : [...document.querySelectorAll('.ui-screen:not([hidden]) *')].find((e) => !e.children.length && e.textContent.trim() && seen(e) && e.getBoundingClientRect().top < -2);
  if (cut) out.push('words cut off at the top: ' + say(cut));
  // A white bar with nothing on it (Flashcards), a needle with no ruler (Weight).
  for (const e of document.querySelectorAll('.ui-screen:not([hidden]) :is(div,label,section)')) if (e.children.length && seen(e) && !e.innerText.trim() && [...e.children].every((c) => { const r = c.getBoundingClientRect(); return !r.width || !r.height; }) && e.offsetHeight > 16 && e.offsetWidth > 60 && !/^(rgba\(.*, 0\)|transparent)$/.test(getComputedStyle(e).backgroundColor)) { out.push('a box with nothing in it: ' + String(e.className).slice(0, 40)); break; }
  return { out: out.slice(0, 6), words, title: all.slice(0, 40).join('|') };
}"""


# Where an empty picture stands, for whoever reads the fault without the engine at hand.
WHERE = "() => JSON.stringify([...document.querySelectorAll('*')].filter((e) => e.scrollTop > 0 || e.hasAttribute('data-aqend')).map((e) => [e.className, e.scrollTop, e.scrollHeight, e.clientHeight, getComputedStyle(e).paddingBottom]))"


def part_pages(b):
    """every ready-made app: no picture holds anything to press, none is empty, and no two are the same"""
    have = [p.stem[:-5] for p in sorted((ROOT / 'kit/out').glob('*-demo.html')) if '-plain' not in p.stem and '-v1' not in p.stem]
    if OPT.get('apps'): have = OPT['apps'].split(',')
    if len(have) < 30 and not OPT.get('apps'): fault('pages', f'only {len(have)} apps in kit/out: bash scripts/kit-build.sh')
    ctx = b.new_context(viewport={'width': 390, 'height': 780}, reduced_motion='reduce')
    ctx.add_init_script("addEventListener('message', (e) => { if (e.data && e.data.stands) window.__stands = e.data; })")
    n = 0
    for id in have:
        f = ROOT / f'kit/out/{id}-demo.html'
        html = (f if f.exists() else ROOT / f'kit/out/{id}.html').read_text()
        of, said = 3, []
        for k in range(3):
            if k >= of: break
            p = ctx.new_page()
            p.route('http://row.test/', lambda r, _, k=k: r.fulfill(content_type='text/html', body=html.replace('</head>', '<script>' + RUN.replace('__N__', str(k)) + '</script></head>', 1)))
            p.goto('http://row.test/')
            try: p.wait_for_function('() => window.__stands', timeout=6000)
            except Exception: fault('pages', f'{id}, picture {k + 1}: it never stood'); p.close(); break
            of = min(3, p.evaluate('() => __stands.of'))
            p.wait_for_timeout(120)  # timing: why — the page has drawn what it stands on
            got = p.evaluate(SEE)
            for _ in range(10):  # an engine that turns a tab slowly has a moment with nothing on it: the row fades a picture in after that
                if got['words'] >= 5: break
                p.wait_for_timeout(200); got = p.evaluate(SEE)  # timing: why — looked at again, two seconds at the most
            if OPT.get('pictures'): pathlib.Path(OPT['pictures']).mkdir(parents=True, exist_ok=True); p.screenshot(path=f"{OPT['pictures']}/{id}-{k}.png")
            for x in got['out']: fault('pages', f'{id}, picture {k + 1}: {x}')
            if got['words'] < 5: fault('pages', f"{id}, picture {k + 1}: next to nothing on it ({got['words']} words), at {p.evaluate(WHERE)}")
            if got['title'] in said: fault('pages', f'{id}, picture {k + 1}: the same as one before it')
            said.append(got['title'])
            n += 1
            p.close()
    ctx.close()
    say(f'pages: {n} pictures of {len(have)} apps')


# How many times the row sets out, and how far, seen from outside.
WATCH = """() => { window.__row = []; let was = null, still = 0; const f = () => { const r = document.querySelector('.sr-row'); if (r) { const x = Math.round(r.getBoundingClientRect().left); if (was !== null && x !== was) { if (still > 4) __row.push([Math.round(performance.now()), was, x, r.firstElementChild.offsetWidth, (document.querySelector('.aq-ask') || {}).textContent?.slice(0, 20)]); still = 0; } else still++; was = x; } requestAnimationFrame(f); }; f(); }"""


def pics(pg): return [e.content_frame() for e in pg.query_selector_all('.sr-pic iframe')]


def part_walk(b):
    """the questions with one of our own apps: three pictures, the edge of the next in sight, one move for each question, and a look on every picture at once"""
    for size in (A.PRO, A.SE):
        p = A.ours(b, app=A.WATER.replace('"water"', '"calories"').replace('Water', 'Calories'), size=size, query='?i=t-secret&qs=3')
        pg = p.page
        pg.evaluate(WATCH)
        A.begin(p, 'a calorie counter for my dad')
        A.until(p, 'Pick its look')
        pg.wait_for_function("() => document.querySelector('.is-row')?.dataset.up === '3'")
        got = pg.evaluate("""() => { const pics = [...document.querySelectorAll('.sr-pic')].map((e) => e.getBoundingClientRect()), box = document.querySelector('.is-row').getBoundingClientRect();
          return { n: pics.length, gap: Math.round(pics[1].left - pics[0].right), left: Math.round(pics[0].left), edge: pics.some((r) => r.left < box.right - 12 && r.right > box.right + 12), tall: pics[0].height / pics[0].width }; }""")
        if got['n'] != 3 or got['gap'] != 10 or got['left'] != 16 or not got['edge']: fault('walk', f'{size[0]}: the row does not stand as the App Store\'s does: {got}')
        pg.wait_for_timeout(300); pg.evaluate('() => void (__row.length = 0)')  # timing: why — it stands
        shades = lambda: [f.evaluate("() => getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() + getComputedStyle(document.body).backgroundColor") for f in pics(pg)]
        was = shades()
        q = A.asked(p)  # read before the tap: on a slow machine the next one is there before this line is
        A.tap(p, A.tile(p, 1), 380)  # timing: why — before the next question, while the look they tapped is on
        now = shades()
        if len(was) != 3 or len(set(now)) != 1 or set(now) == set(was): fault('walk', f'{size[0]}: a look did not reach every picture: {was} then {now}')
        asked = 1
        for _ in range(3):
            pg.wait_for_function("(w) => { const h = document.querySelector('.aq-new .aq-ask'); return document.querySelector('.jn-waiting') || h && h.firstChild.textContent !== w && !document.querySelector('.aq-old'); }", arg=q)
            if pg.locator('.jn-waiting').count(): break
            pg.wait_for_timeout(1100)  # timing: why — a move that came by itself would be seen here
            asked += 1
            q = A.asked(p)
            A.tap(p, A.tile(p, 0), 60)
            if pg.locator('.aq-go.is-acc').count(): A.tap(p, pg.locator('.aq-go.is-acc'))
        row = pg.evaluate('() => __row'); ends = [r[1] for r in row[1:]] + [row[-1][2] if row else 0]
        moves = sum(abs(e - r[1]) > 6 for r, e in zip(row, ends))  # the last point of a spring is no move
        if not 1 <= moves <= asked: fault('walk', f'{size[0]}: {moves} moves for {asked} questions: {row}')
        if p.wrong: fault('walk', str(p.wrong[:2]))
        p.ctx.close()
    say('walk: it glides once for a question and stands still between')


def part_made(b):
    """apps the AI writes: one picture, of the design once it has come and of what they asked for until then, and what they pick is seen in it"""
    for k in ('xmas', 'sleep', 'urge'):
        for late in (False, True):
            p = A.phone(b, make={'ask': A.F.ask_lines(k, qs=A.F.QS), **({} if late else {'design': A.F.design_of(k)})}, hold=('design', 'code') if late else ('code',), query='?i=t-secret&qs=3')
            pg = p.page
            A.begin(p)
            A.until(p, 'Pick its look'); A.tap(p, A.tile(p, 0), 1200)  # timing: why — the designed page comes in over the first
            q = A.asked(p)
            pic = A.tile(p, 0)
            label = pic.get_attribute('aria-label').split('.')[0]
            A.tap(p, pic, 900)  # timing: why — the part has arrived in the picture
            f = pics(pg)
            if len(f) != 1: fault('made', f'{k}: {len(f)} pictures'); p.ctx.close(); continue
            got = f[0].evaluate(SEE)
            for x in got['out']: fault('made', f'{k}{", not designed yet" if late else ""}: {x}')
            if got['words'] < 3: fault('made', f'{k}: next to nothing on it')
            if late and label.lower() not in f[0].evaluate('() => document.body.innerText.toLowerCase()'): fault('made', f'{k}: "{label}" was picked at "{q}" and is not in the picture')
            if p.wrong: fault('made', str(p.wrong[:2]))
            p.ctx.close()
    say('made: one true picture, and what they pick is in it')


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
            except Exception as x: fault(name, f'the test itself stopped at line {[t.lineno for t in traceback.extract_tb(x.__traceback__) if t.filename.endswith("row.py")][-1]}: ' + str(x).split('\n')[0][:200])
            print(f'  {name}: {time.time() - t:.0f} s')
        b.close()
    print(f'ROW in {ENGINE}: {len(S.bad)} fault(s)')
    print('EXIT', 1 if S.bad else 0)
    sys.stdout.flush()
    os._exit(1 if S.bad else 0)
