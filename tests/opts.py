"""Nothing is cut off on a build question (Julian, on his iPhone, 23 December 2026: "Protein, carbs and fat: what is left of each..." did not fit
its box on "What should it do?"). Every ready-made kind's own questions, walked to the end, at the smallest iPhones and with the words drawn
a fifth larger: no words taller or wider than their box, none half hidden, none in dots.

  FONTCONFIG_FILE=tools/sim/fonts.conf python3 tests/opts.py [kind ...]     DIST=, PORT=, SHOTS=folder

Why the walk missed it: it only asked whether the page scrolled or a word stood outside the SCREEN; a tile hides what runs over, so nothing
stood outside anything."""
import json, os, pathlib, re, subprocess, sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
argv, sys.argv = sys.argv[1:], sys.argv[:1]
import run  # noqa: E402  its stand-in for our server
from playwright.sync_api import sync_playwright  # noqa: E402

ROOT = pathlib.Path(__file__).resolve().parent.parent
SHOTS = os.environ.get('SHOTS')
SIZES = [(320, 568, 1), (375, 667, 1), (375, 667, 1.2), (402, 874, 1)]
# What each kind is asked for in a person's words: the first words of its own list (src/lib/ideas.ts).
words = dict(re.findall(r"key: 'kit-([\w-]+)', words: '([^']+)'", (ROOT / 'src/lib/examples.ts').read_text() + (ROOT / 'src/lib/top-ten.ts').read_text() + (ROOT / 'src/lib/ideas.ts').read_text()))
KINDS = argv or sorted(p.stem for p in (ROOT / 'kit/models').glob('*.html') if not p.stem.endswith('-draw'))
CUT = """() => { const out = []; const app = document.querySelector('.app').getBoundingClientRect();
  document.querySelectorAll('.jn-q button, .jn-q .jn-ask').forEach((t) => { const look = t.matches('.jn-look'), r = look ? { left: t.getBoundingClientRect().left - 4, right: t.getBoundingClientRect().right + 4, top: t.getBoundingClientRect().top, bottom: t.getBoundingClientRect().bottom + 4 } : t.getBoundingClientRect(); // a look's words stand at its very edge, on the page itself
    if (r.right - r.left < 2) return;
    if (r.right > app.right + 1 || r.left < app.left - 1) out.push('off the side: ' + t.textContent.trim().slice(0, 40));
    t.querySelectorAll('b, span, small, p').forEach((x) => { const own = [...x.childNodes].some((n) => n.nodeType === 3 && n.nodeValue.trim()); if (!own) return; const s = getComputedStyle(x), q = x.getBoundingClientRect(); if (q.width < 3 || s.display === 'none' || s.visibility === 'hidden') return;
      const g = document.createRange(); g.selectNodeContents(x); const w = g.getBoundingClientRect(), say = x.textContent.trim().slice(0, 50);
      if (w.bottom > r.bottom - 3 || w.top < r.top - 1) out.push('taller than its box: ' + say);
      if (w.right > r.right - 3 || w.left < r.left - 1) out.push('wider than its box: ' + say);
      if (x.scrollHeight > x.clientHeight + 2 && s.overflow !== 'visible' && x.clientHeight) out.push('cut off: ' + say); }); });
  return [...new Set(out)]; }"""
bad, looked = [], 0


def walk(page, kind, where):  # (for somebody: the plain wish alone opens ours with no questions of the AI's, since 0.99)
    global looked
    page.evaluate("location.hash = '#/start'"); page.wait_for_selector('.h-box', timeout=6000)
    page.locator('.h-box').fill(words.get(kind, kind) + ' for my grandmother'); page.wait_for_timeout(150)
    page.get_by_role('button', name='Make it').click(); page.wait_for_timeout(500)
    agree = page.get_by_role('button', name='Agree and carry on')
    if agree.count(): agree.click()
    page.wait_for_selector('.jn-q', timeout=8000)
    heads = []
    for _ in range(60):
        page.wait_for_timeout(230)
        h = page.locator('.jn-ask').first.inner_text().strip() if page.locator('.jn-ask').count() else ''
        if h.startswith(('Building ', 'Opening ')) or page.locator('.ap-frame').count(): break
        if h and (not heads or heads[-1] != h):
            heads.append(h); looked += 1
            for f in page.evaluate(CUT): bad.append(f'{where}, "{h}": {f}'); print('  FAULT', bad[-1], flush=True)
            if SHOTS: os.makedirs(SHOTS, exist_ok=True); page.screenshot(path=f'{SHOTS}/{re.sub(chr(44) + ".*", "", kind)}-{re.sub("[^0-9x]", "", where.split(chr(44), 1)[1])}-{len(heads):02d}.png')
        if h == 'Which one?': page.locator('.jn-which .jn-none').first.click(); continue
        if h == 'Pick its look':
            if page.locator('.jn-looks .jn-look:not(.jn-ghost)').count(): page.locator('.jn-looks .jn-look').first.click()
            continue
        if h == 'Pick its font': page.get_by_role('button', name='Keep its own').click(); continue
        if h == 'What should it be called?': page.locator('.jn-name').first.click(); continue
        if page.locator('.jn-opts .jn-opt').count():
            page.locator('.jn-opts .jn-opt').first.click(); page.wait_for_timeout(120)
            go = page.locator('.scr-foot .k-slab.is-acc, .scr-foot button:has-text("Next"), .scr-foot button:has-text("Done")')
            if go.count() and go.first.is_enabled(): go.first.click()
            continue
        if page.locator('.jn-none').count(): page.locator('.jn-none').first.click(); continue
        if page.locator('.jn-ideas button, .jn-parts button').count(): page.locator('.scr-foot button').last.click(); continue
    return heads


def main():
    run.serve()
    with sync_playwright() as pw:
        b = pw.webkit.launch() if os.environ.get('ENGINE') == 'webkit' else pw.chromium.launch(**({'executable_path': '/usr/bin/google-chrome'} if os.path.exists('/usr/bin/google-chrome') else {}), args=['--no-sandbox'])
        for w, h, big in SIZES:
            for kind in KINDS:
                ctx = b.new_context(viewport={'width': w, 'height': h}, has_touch=True, is_mobile=os.environ.get('ENGINE') != 'webkit', device_scale_factor=2)
                page = ctx.new_page()
                ok = lambda route, body='{"ok":true}': route.fulfill(status=200, content_type='application/json', headers={'access-control-allow-origin': '*'}, body=body)
                page.route('**/functions/v1/**', lambda route: ok(route, '{"ok":false}'))
                page.route('**/functions/v1/ai', lambda route: ok(route, json.dumps({'ok': True, 'key': True, 'ai': True})))
                seen, held = [], []
                def make(route):  # the ready-made kind, as our server says it: then the questions are the ones about its own parts
                    b_ = json.loads(route.request.post_data or '{}')
                    if b_.get('kind') == 'ask': return route.fulfill(status=200, content_type='text/plain; charset=utf-8', headers={'access-control-allow-origin': '*'}, body=run.MODEL_ASK_LINES.replace('"model": "flashcards"', f'"model": "{kind}"'))
                    return run.fake_make(route, seen, held)
                page.route('**/functions/v1/make*', make)
                page.goto(f'http://127.0.0.1:{run.PORT}/index.html?i=test5')
                page.wait_for_selector('#app .scr'); run.answer_help(page); page.wait_for_timeout(300)
                if big != 1: page.add_style_tag(content=f'.jn-q b, .jn-q .jn-eg, .jn-q .small, .jn-q .jn-ask {{ zoom: {big}; }}')
                where = f'{kind}, {w}x{h}' + (f', letters x{big}' if big != 1 else '')
                try: heads = walk(page, kind, where)
                except Exception as e: bad.append(f'{where}: stopped: {str(e).splitlines()[0][:200]}'); print('  FAULT', bad[-1], flush=True); heads = []
                if w == 375 and big == 1: print(f'{kind}: {" / ".join(heads)}', flush=True)
                ctx.close()
        b.close()
    print(f'OPTS {looked} questions of {len(KINDS)} kinds at {len(SIZES)} sizes, {len(bad)} fault(s)\nEXIT {1 if bad else 0}')
    sys.exit(1 if bad else 0)


if __name__ == '__main__': main()
