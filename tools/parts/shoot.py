#!/usr/bin/env python3
# Set 1: a picture of each part of our own ready-made apps (the ui-features notes in kit/models/*.html), photographed from
# the page itself with its example entries. Run it again after any change to a page (23 December 2026).
#
#   python3 tools/parts/shoot.py                       every part that changed (its page, the kit or its line in list.py)
#   python3 tools/parts/shoot.py calories budget:bills only these
#   python3 tools/parts/shoot.py --all                 all of them, changed or not
#   python3 tools/parts/shoot.py --finish              no browser: cut, size and save again from the photographs kept
#
# What each part is photographed from (what to tap, what to crop, what to hide) is tools/parts/list.py. The photographs go to
# --raw (/tmp/choice-parts), the pictures to public/choices/<kind>-<part>.webp and -d.webp (dark), and what was made to
# tools/parts/made.json, which choices.py turns into src/lib/choice-pics.ts.
import argparse
import datetime
import functools
import hashlib
import http.server
import importlib.util
import json
import os
import re
import sys
import threading
import time

from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import look  # noqa: E402

ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
OUT = os.path.join(ROOT, 'public', 'choices')
PORT = 9502
DEPTH = {'calories', 'habits', 'meals'}  # the three that open with the depth layer (src/lib/depth.ts)
SCALE = 4


def load(name, path):
    spec = importlib.util.spec_from_file_location(name, path)
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m


build = load('kitbuild', os.path.join(ROOT, 'kit', 'build.py'))


def parts_of(kind: str) -> list:
    src = open(os.path.join(ROOT, 'kit', 'models', kind + '.html'), encoding='utf-8').read()
    return json.loads(re.search(r'<script type="application/json" id="ui-features">([\s\S]*?)</script>', src).group(1))


def kinds() -> list:
    src = open(os.path.join(ROOT, 'src', 'lib', 'models.ts'), encoding='utf-8').read()
    return re.findall(r"'(\w+)'", re.search(r'MODEL_IDS[^=]*= \[([^\]]*)\]', src).group(1))


# In the page: only what was picked is seen, on nothing. Moving things stand at their end. On a dark phone the page's cards are
# nearly black, darker than the tile they would lie on, so here they are the grey of the drawn ones (draw.py).
QUIET = '''*,*::before,*::after{animation-duration:.001s!important;animation-delay:0s!important;transition:none!important;caret-color:transparent!important}'''
ALONE = ''':root[data-dark][data-dark]{--surface:#393942!important;--surface2:#404049!important;--fill:#4b4b55!important;--fill2:#5a5a66!important;--line:#50505b!important}
html,body{background:transparent!important;background-image:none!important}
body *{visibility:hidden!important}
.px-on,.px-on *{visibility:visible!important}
#px-stage#px-stage .px-gone,.px-gone.px-gone.px-gone.px-gone{display:none!important}
.px-blank,.px-blank *{visibility:hidden!important}
#px-stage,#px-stage *{visibility:visible!important}
#px-stage .px-blank,#px-stage .px-blank *{visibility:hidden!important}
#px-stage{position:fixed;left:20px;top:20px;z-index:2147483000;width:max-content;font-family:var(--font,inherit)}
.px-card{background:var(--surface);border-radius:14px;padding:12px;box-shadow:inset 0 0 0 .5px color-mix(in srgb,var(--ink) 9%,transparent)}
.px-row{display:flex;gap:10px;align-items:center}.px-col{display:flex;flex-direction:column;gap:8px}
.px-line{height:7px;border-radius:4px;background:color-mix(in srgb,var(--ink) 15%,transparent)}'''
SHOW = r'''(p) => {
  const all = (s) => { try { return [...document.querySelectorAll(s)]; } catch (e) { return []; } };
  const seen = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  const st = document.createElement('style'); st.id = 'px-css'; st.textContent = p.alone + '\n' + (p.css || ''); document.head.appendChild(st);
  let els = [];
  if (p.html) {
    const box = document.createElement('div'); box.id = 'px-stage'; if (p.w) box.style.width = p.w + 'px';
    const miss = [];
    box.innerHTML = p.html.replace(/\{\{(.+?)\}\}/g, (_, s) => {
      const m = /^(.*?)(?:@(\d+))?$/.exec(s.trim()); const l = all(m[1]); const v = l.filter(seen); const e = (v.length ? v : l)[+(m[2] || 0)];
      if (!e) { miss.push(s); return ''; }
      return e.outerHTML;
    });
    ((p.in && document.querySelector(p.in)) || document.body).appendChild(box);
    if (miss.length) return { error: 'not on the page: ' + miss.join(' | ') };
    els = [box];
  } else {
    for (const s of [].concat(p.pick)) {
      const m = /^(.*?)(?:@(\d+))?$/.exec(s); const v = all(m[1]).filter(seen);
      if (!v.length) return { error: 'not on screen: ' + s };
      els.push(...(m[2] ? [v[+m[2]]].filter(Boolean) : p.every ? v : [v[0]]));
    }
  }
  els.forEach((e) => e.classList.add('px-on'));
  const root = p.html ? els[0] : document;
  for (const s of [].concat(p.hide || [])) { try { root.querySelectorAll(s).forEach((e) => e.classList.add('px-gone')); } catch (e) { return { error: 'a bad selector: ' + s }; } }
  for (const s of [].concat(p.blank || [])) root.querySelectorAll(s).forEach((e) => e.classList.add('px-blank'));
  if (!p.html) els[0].scrollIntoView({ block: 'center' });
  return { n: els.length };
}'''
BOX = '''() => { const r = [...document.querySelectorAll('.px-on')].map((e) => e.getBoundingClientRect()).filter((r) => r.width && r.height);
  const x = Math.min(...r.map((q) => q.left)), y = Math.min(...r.map((q) => q.top)); return [x, y, Math.max(...r.map((q) => q.right)) - x, Math.max(...r.map((q) => q.bottom)) - y]; }'''
CLEAN = '''() => { document.getElementById('px-css')?.remove(); document.getElementById('px-stage')?.remove(); document.querySelectorAll('.px-on,.px-gone,.px-blank').forEach((e) => e.classList.remove('px-on', 'px-gone', 'px-blank')); }'''


def page_of(kind: str, mood: str) -> str:
    src = open(os.path.join(ROOT, 'kit', 'models', kind + '.html'), encoding='utf-8').read()
    return build.build(src, demo=True, depth='/kit3d/' if kind in DEPTH else '')


def step(page, s: str):
    """One line of "do": tap SELECTOR, tab NAME, js CODE, wait MS, fill SELECTOR = WORDS."""
    verb, _, rest = s.partition(' ')
    if verb == 'tab':
        page.locator(f'[data-tab="{rest}"]:visible').first.evaluate('e => e.click()')
    elif verb == 'tap':
        m = re.match(r'^(.*?)(?:@(\d+))?$', rest)
        page.locator(m.group(1)).locator('visible=true').nth(int(m.group(2) or 0)).evaluate('e => e.click()', timeout=2500)
    elif verb == 'js':
        page.evaluate('() => { ' + rest + ' }')
    elif verb == 'fill':
        sel, _, words = rest.partition(' = ')
        page.locator(sel).locator('visible=true').first.fill(words, timeout=2500)
    elif verb == 'wait':
        page.clock.run_for(int(rest))
    else:
        raise ValueError('unknown step: ' + s)
    page.wait_for_timeout(50)
    page.clock.run_for(700)
    page.wait_for_timeout(30)


def photograph(todo: list, raw: str, budget: float, keep, lst) -> tuple:
    from playwright.sync_api import sync_playwright
    t0, done, bad = time.time(), [], []
    pages = {}

    class Serve(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a):
            pass

        def do_GET(self):
            k = self.path.strip('/').split('?')[0]
            if k in pages:
                b = pages[k].encode()
                self.send_response(200)
                self.send_header('Content-Type', 'text/html; charset=utf-8')
                self.send_header('Content-Length', str(len(b)))
                self.end_headers()
                self.wfile.write(b)
            else:
                super().do_GET()

    srv = http.server.ThreadingHTTPServer(('127.0.0.1', PORT), functools.partial(Serve, directory=os.path.join(ROOT, 'public')))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    with sync_playwright() as pw:
        b = pw.chromium.launch()
        ctx = b.new_context(viewport={'width': 402, 'height': 1500}, device_scale_factor=SCALE, has_touch=True, reduced_motion='reduce')
        for kind, part, p in todo:
            if time.time() - t0 > budget:
                bad.append((kind, part, 'no time left'))
                continue
            if kind not in pages:
                pages[kind] = page_of(kind, 'light')
            page = ctx.new_page()
            page.add_init_script('try { localStorage.clear(); } catch (e) {}')  # its example entries afresh, whatever the last one tapped
            page.set_default_timeout(4000)
            try:
                page.clock.install(time=datetime.datetime(*p.get('at', (2026, 12, 15, 12, 40))))
                page.goto(f'http://127.0.0.1:{PORT}/{kind}', wait_until='domcontentloaded')
                page.add_style_tag(content=QUIET)
                page.wait_for_timeout(120)
                page.clock.run_for(1200)
                for s in p.get('do', []):
                    step(page, s)
                for mood in ('light', 'dark'):
                    page.evaluate('''(m) => { const r = document.documentElement; r.setAttribute('data-mood', m); if (m === 'dark') r.removeAttribute('data-pin'); window.UI && UI.theme(); }''', mood)
                    if p.get('redo') and mood == 'dark':
                        for s in p['redo']:
                            step(page, s)
                    r = page.evaluate(SHOW, {**{k: v for k, v in p.items() if k in ('html', 'pick', 'hide', 'blank', 'css', 'w', 'in', 'every')}, 'alone': ALONE + lst.KIND_CSS.get(kind, '')})
                    if r.get('error'):
                        raise ValueError(r['error'])
                    page.wait_for_timeout(p.get('settle', 60))
                    page.clock.run_for(400)
                    box = page.evaluate(BOX)
                    if not all(isinstance(v, (int, float)) and abs(v) < 1e5 for v in box):  # nothing to see: a picture of it would end the browser
                        raise ValueError('it has no size')
                    x, y, w, h = box
                    if p.get('crop'):
                        cx, cy, cw, ch = p['crop']
                        x, y, w, h = x + cx, y + cy, cw, ch
                    m = p.get('pad', 0)
                    clip = {'x': max(0, x - m), 'y': max(0, y - m), 'width': min(402, w + 2 * m), 'height': min(1500, h + 2 * m)}
                    os.makedirs(os.path.join(raw, kind), exist_ok=True)
                    page.screenshot(path=os.path.join(raw, kind, f'{part}-{mood[0]}.png'), clip=clip, omit_background=True, timeout=9000)
                    page.evaluate(CLEAN)
                done.append((kind, part))
                keep(kind, part)
            except Exception as e:  # one part that fails never stops the rest
                bad.append((kind, part, str(e).split('\n')[0][:200]))
                try:
                    page.evaluate(CLEAN)
                    page.screenshot(path=os.path.join(raw, f'FAILED-{kind}-{part}.jpg'), type='jpeg', quality=50, scale='css', timeout=5000)
                except Exception:
                    pass
            page.close()
        b.close()
    srv.shutdown()
    return done, bad


def round_off(im: Image.Image, r: float) -> Image.Image:
    from PIL import ImageDraw, ImageChops
    big = Image.new('L', (im.width * 2, im.height * 2), 0)
    ImageDraw.Draw(big).rounded_rectangle((0, 0, im.width * 2 - 1, im.height * 2 - 1), r * SCALE * 2, fill=255)
    im.putalpha(ImageChops.multiply(im.getchannel('A'), big.resize(im.size, Image.LANCZOS)))
    return im


def finish(kind: str, part: str, p: dict, raw: str) -> tuple:
    """The photographs of one part to its pictures: sized, placed and saved, and one picture where light and dark are the same."""
    ims = {}
    for m in 'ld':
        f = os.path.join(raw, kind, f'{part}-{m}.png')
        if not os.path.exists(f):
            return 0, False
        im = Image.open(f).convert('RGBA')
        if p.get('round'):
            im = round_off(im, p['round'])
        ims[m] = look.place(im, p.get('box', (98, 66)), p.get('at_', (0.5, 0.5)))
    os.makedirs(OUT, exist_ok=True)
    one = p.get('same') or ims['l'].tobytes() == ims['d'].tobytes()
    q = p.get('q', 74)
    n = look.save(ims['l'], os.path.join(OUT, f'{kind}-{part}.webp'), q)
    dark = os.path.join(OUT, f'{kind}-{part}-d.webp')
    if one:
        if os.path.exists(dark):
            os.remove(dark)
    else:
        n += look.save(ims['d'], dark, q)
    return n, not one


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument('which', nargs='*')
    ap.add_argument('--all', action='store_true')
    ap.add_argument('--finish', action='store_true')
    ap.add_argument('--raw', default='/tmp/choice-parts')
    ap.add_argument('--budget', type=float, default=255, help='seconds of browser; the rest is left for the next run')
    a = ap.parse_args()
    lst = load('partlist', os.path.join(HERE, 'list.py'))
    import draw
    os.makedirs(a.raw, exist_ok=True)
    seen_f = os.path.join(a.raw, 'seen.json')
    seen = json.load(open(seen_f)) if os.path.exists(seen_f) else {}
    kit = ''.join(open(os.path.join(ROOT, 'kit', 'v1', f), encoding='utf-8').read() for f in ('kit.css', 'kit.js', 'depth.css', 'depth.js'))
    want, todo, marks = [], [], {}
    for k in kinds():
        src = open(os.path.join(ROOT, 'kit', 'models', k + '.html'), encoding='utf-8').read()
        for f in parts_of(k):
            pid = f['id']
            if a.which and k not in a.which and f'{k}:{pid}' not in a.which:
                continue
            p = lst.PARTS.get(k, {}).get(pid)
            if not p:
                continue
            want.append((k, pid, p))
            if 'object' in p or 'svg' in p:
                continue
            marks[f'{k}:{pid}'] = hashlib.sha256((kit + src + json.dumps({x: y for x, y in p.items() if x not in ('box', 'q', 'same', 'round', 'at_')}, sort_keys=True, default=str) + lst.KIND_CSS.get(k, '') + SHOW + ALONE).encode()).hexdigest()[:16]
            if a.all or seen.get(f'{k}:{pid}') != marks[f'{k}:{pid}']:
                todo.append((k, pid, p))
    if not a.finish and todo:
        def keep(k, pid):  # noted one by one: a run that is cut off loses nothing
            seen[f'{k}:{pid}'] = marks[f'{k}:{pid}']
            with open(seen_f, 'w') as f:
                json.dump(seen, f)

        done, bad = photograph(todo, a.raw, a.budget, keep, lst)
        print(len(done), 'photographed')
        for x in bad:
            print('  NOT', f'{x[0]}:{x[1]}', x[2])
    lp = os.path.join(HERE, 'made.json')
    made = json.load(open(lp)) if os.path.exists(lp) else {}
    total = 0
    acc = dict(re.findall(r"^  (\w+): \{ name: .*?acc: '(#[0-9a-f]{6})'", open(os.path.join(ROOT, 'src', 'lib', 'models.ts'), encoding='utf-8').read(), re.M))
    for k, pid, p in want:
        n, two = draw.part(k, pid, p, OUT) if ('object' in p or 'svg' in p) else finish(k, pid, p, a.raw)
        if n:
            made.setdefault(k, {})[pid] = {'dark': two, 'tint': list(draw.tints(p.get('tint') or lst.TINT.get(k) or acc.get(k, '#3b82f6')))}
            total += n
    order = {k: {f['id']: made[k][f['id']] for f in parts_of(k) if f['id'] in made.get(k, {})} for k in kinds() if k in made}
    json.dump(order, open(lp, 'w'), indent=1)
    files = [os.path.join(OUT, f) for f in os.listdir(OUT) if not f.startswith('i-') and f.endswith('.webp')]
    print(len(want), 'asked for,', sum(len(v) for v in order.values()), 'made in all,', len(files), 'files,', round(sum(map(os.path.getsize, files)) / 1024), 'KB')
    left = [f'{k}:{f["id"]}' for k in kinds() for f in parts_of(k) if f['id'] not in order.get(k, {})]
    if left and not a.which:
        print('no picture yet:', ' '.join(left))
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
