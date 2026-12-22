#!/usr/bin/env python3
"""Photographs the four apps of the landing screen (22 December 2026) and measures their parts.

  python3 kit/build.py … (bash scripts/kit-build.sh) first, then:
  FONTCONFIG_FILE=tools/sim/fonts.conf python3 tools/land/shoot.py [KIND ...]

Each is the real page, with its example content, being used: a few pictures of it, one for each thing that happens (public/land/KIND-0.webp
and on), and where its cards and buttons are, for the change that takes it apart (src/lib/land-cuts.ts). Laid out 350 points wide and shown
as wide as the phone, so it reads from an arm's length. The bars that float over the foot of an app are left out: the screen shows its top."""
import datetime, io, json, os, sys
from PIL import Image
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
OUT = os.path.join(ROOT, 'public', 'land')
CUTS = os.path.join(ROOT, 'src', 'lib', 'land-cuts.ts')
W, H, DPR = 350, 620, 2.4

APPS = {
    'workouts': {
        'hide': '.lv-rest, #lv-rest, [id*="rest"][class*="bar"], .ui-toast',
        'prep': ['#my-rts [data-rstart]', '[data-done="0:0"]'],
        'use': ['[data-done="0:1"]', '[data-done="0:2"]'],
    },
    'flashcards': {
        'hide': '.ui-toast',
        'css': '.fc-learnbody .fc-q { flex: none !important; height: 172px; min-height: 0 }',  # the page is taller than a phone shows: the question keeps its place
        'prep': ['#sets [data-set]', '[data-mode="learn"]', '#learn .ui-nav button >> nth=-1', '#op-written', '#op-done'],
        'use': ['RIGHT', 'WAIT'],
    },
    'split': {
        'hide': '.ui-tabbar, .ui-fab, [data-add], .ui-toast',
        'prep': [],
        'use': ['SETTLE'],
    },
    'cat': {'page': os.path.join(HERE, 'cat.html'), 'prep': ['#go', 'TICK'], 'use': ['TICK', 'TICK']},
}
# The parts of each page, for the change that takes it apart: its cards, its buttons, its rows and its lines of words, none over another.
# A selector is measured (each one it finds is a part); four numbers are a line of words, which has no edge of its own: left, top, width, height.
PARTS = {
    'workouts': [(0, 4, 350, 48), (10, 58, 330, 44), (10, 120, 330, 48), (10, 172, 330, 52), (10, 234, 330, 26), (4, 262, 342, 45), (4, 308, 342, 45), (4, 354, 342, 45), (4, 400, 342, 45), '[data-addset="0"]', (10, 508, 330, 56)],
    'flashcards': [(6, 8, 338, 46), '#ln-bar', '#ln-body .ui-tag', (10, 160, 200, 62), (10, 258, 200, 26), '#ln-body .fc-opt', '#ln-dk'],
    'split': [(10, 8, 230, 48), '#home [data-settings]', '#home .bl-hero, #home [class*="hero"]', '#home [data-f]', '#home [data-g]'],
    'cat': [(10, 8, 250, 56), (76, 66, 198, 72), (66, 138, 218, 22), 'svg', '[data-m]', '.go button:not([hidden])'],
}
MEASURE = """([list, H]) => { const out = [];
  for (const x of list) { if (typeof x !== 'string') { out.push([...x, 12]); continue; }
    for (const e of document.querySelectorAll(x)) { const r = e.getBoundingClientRect(); if (!r.width || r.top >= H - 20 || out.some((o) => r.left >= o[0] - 1 && r.top >= o[1] - 1 && r.right <= o[0] + o[2] + 1 && r.bottom <= o[1] + o[3] + 1)) continue;
      out.push([r.left, r.top, r.width, r.height, Math.min(parseFloat(getComputedStyle(e).borderTopLeftRadius) || 12, r.height / 2)].map((v) => Math.round(v * 10) / 10)); } }
  return out.sort((a, b) => a[1] - b[1] || a[0] - b[0]); }"""


def main():
    kinds = sys.argv[1:] or list(APPS)
    os.makedirs(OUT, exist_ok=True)
    have = json.loads(open(CUTS).read().split('Cuts> = ', 1)[1].rsplit(';', 1)[0]) if os.path.exists(CUTS) else {}
    with sync_playwright() as pw:
        b = pw.chromium.launch(args=['--force-color-profile=srgb'])
        for kind in kinds:
            a = APPS[kind]
            c = b.new_context(viewport={'width': W, 'height': H}, device_scale_factor=DPR, has_touch=True, locale='en-GB', timezone_id='Europe/London')
            c.add_init_script("Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false }); (() => { let n = 11; Math.random = () => (n = (n * 16807) % 2147483647) / 2147483647 })()")
            g = c.new_page()
            g.on('pageerror', lambda e: print(kind, 'ERROR', str(e)[:200]))
            g.clock.install(time=datetime.datetime(2026, 12, 15, 12, 40))
            g.goto('file://' + a.get('page', os.path.join(ROOT, 'kit', 'out', kind + '-demo.html')))
            if a.get('hide'):
                g.add_style_tag(content=a['hide'] + ' { visibility: hidden !important }')
            if a.get('css'):
                g.add_style_tag(content=a['css'])
            taps = []

            def rest(ms=1500):
                for _ in range(ms // 100):
                    g.clock.run_for(100)
                g.wait_for_timeout(350)
                g.evaluate("() => document.getAnimations().forEach((x) => { try { x.effect.getTiming().iterations === Infinity ? (x.pause(), x.currentTime = 0) : x.finish() } catch (e) {} })")

            def press(sel, keep=False, wait=1500):
                e = g.locator(sel).first
                r = e.bounding_box(timeout=4000)
                if keep:
                    taps.append([round(r['x'] + r['width'] / 2), round(r['y'] + r['height'] / 2)])
                g.evaluate('(e) => e.click()', e.element_handle())
                rest(wait)

            def act(x, keep):
                if x == 'TICK':
                    taps.append(None) if keep else None
                    now = g.locator('#time').inner_text()
                    while g.locator('#time').inner_text() == now:
                        g.clock.run_for(100)
                    return rest(0)
                if x == 'WAIT':
                    taps.append(None)
                    return rest(1500)
                if x == 'RIGHT':  # the right answer, as somebody who knows it would tap it
                    want = g.evaluate("() => { const q = document.querySelector('#ln-body .fc-qtext').textContent; const all = { dar: 'to give', saber: 'to know (a fact)', conocer: 'to know (a person)' }; const o = [...document.querySelectorAll('#ln-body .fc-opt')]; return [q, all[q] || '', o.map((x) => x.innerText)] }")
                    print('  asks', want)
                    i = next((i for i, t in enumerate(want[2]) if want[1] and want[1].split(' (')[0] in t), None)
                    if i is None:
                        raise SystemExit('which is right? add it to the list in shoot.py')
                    return press(f'#ln-body .fc-opt >> nth={i}', keep, 300)
                if x == 'SETTLE':  # Priya pays what she owes: the app's own way, through its own sheets
                    r = g.locator('#home [data-g]').first.bounding_box()
                    hu = g.locator('#h-up').bounding_box()
                    taps.append([round(hu['x'] + hu['width'] / 2), round(hu['y'] + hu['height'] / 2)])
                    press('#h-up')
                    n = g.locator('#u-body [data-paid]').count()
                    press(f'#u-body [data-paid] >> nth={n - 2}')
                    press('#sh-pay .ui-sheet-head button >> nth=-1')
                    g.evaluate("() => document.querySelectorAll('.ui-sheet:not([hidden]) [data-close]').forEach((b) => b.click())")
                    return rest(3500)
                press(x, keep, 700)

            rest()
            for x in a['prep']:
                act(x, False)
            parts, n = [], 0

            def shot():
                nonlocal n
                g.evaluate('() => document.activeElement && document.activeElement.blur()')
                raw = g.screenshot()
                im = Image.open(io.BytesIO(raw)).convert('RGB')
                im.save(os.path.join(OUT, f'{kind}-{n}.webp'), quality=82, method=6)
                parts.append(g.evaluate(MEASURE, [PARTS[kind], H]))
                n += 1
                return im

            im = shot()
            bg = '#%02x%02x%02x' % im.getpixel((6, im.height - 8)), '#%02x%02x%02x' % im.getpixel((4, 2))
            for x in a['use']:
                act(x, True)
                shot()
            extra = {}
            if kind == 'cat':  # the cat on its own, so that it can breathe on the screen; the last picture again without it
                for name, show in (('body', '#body'),):
                    r = g.locator(show).bounding_box()
                    g.add_style_tag(content='body, .sky { background: none !important } body * { visibility: hidden } #body, #body * { visibility: visible } #eo, #eo * { visibility: hidden }')
                    clip = {'x': int(r['x']) - 2, 'y': int(r['y']) - 2, 'width': int(r['width']) + 5, 'height': int(r['height']) + 5}
                    Image.open(io.BytesIO(g.screenshot(clip=clip, omit_background=True))).save(os.path.join(OUT, 'cat-body.webp'), quality=88, method=6)
                    extra['body'] = [clip['x'], clip['y'], clip['width'], clip['height']]
            have[kind] = {'n': n, 'top': bg[1], 'foot': bg[0], 'taps': taps, 'first': parts[0], 'last': parts[-1], **extra}
            print(kind, n, bg, 'taps', taps, 'parts', len(parts[0]), len(parts[-1]))
            c.close()
        b.close()
    open(CUTS, 'w').write('// Written by tools/land/shoot.py: where the parts of each photographed app are, in points on a page 350 wide.\n// first and last: [left, top, width, height, corner] in its first and its last picture; taps: where the finger goes before each next one.\n'
                          'export type Cut = [number, number, number, number, number];\nexport type Cuts = { n: number; top: string; foot: string; taps: ([number, number] | null)[]; first: Cut[]; last: Cut[]; body?: number[] };\nexport const CUTS: Record<string, Cuts> = '
                          + json.dumps(have, separators=(',', ':')).replace('},"', '},\n"') + ';\n')
    total = sum(os.path.getsize(os.path.join(OUT, f)) for f in os.listdir(OUT))
    print(f'{total / 1000:.0f} KB in public/land')


main()
