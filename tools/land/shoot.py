#!/usr/bin/env python3
"""Photographs the twelve apps of the landing screen (23 December 2026) and measures their parts.

  bash scripts/kit-build.sh first, then:
  FONTCONFIG_FILE=tools/sim/fonts.conf python3 tools/land/shoot.py [APP ...] [--look=OUT.png]

Each is the real page being used, dressed in one of the looks people pick from. For each: one picture of it (public/land/APP-0.webp), a small
one of each thing that changes on it as it is used (-1, -2), and, for the cat and the game, what has no edges of its own, cut out
(-art0, and -art1 when it has moved). Where its cards, rows and buttons are goes into src/lib/land-cuts.ts, for the change that takes it
apart. Laid out 350 points wide and shown as wide as the phone, so it reads from an arm's length. The bars that float over the foot of an
app are left out: the screen shows its top. --look puts every picture of the named apps on one sheet, to look at, and writes nothing else."""
import datetime, io, json, os, re, shutil, sys, tempfile
from PIL import Image, ImageChops
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, os.path.join(ROOT, 'kit'))
from build import build  # noqa: E402

OUT = os.path.join(ROOT, 'public', 'land')
CUTS = os.path.join(ROOT, 'src', 'lib', 'land-cuts.ts')
W, H, DPR = 350, 580, 3
DAY = datetime.datetime(2026, 12, 15, 17, 40)  # a Tuesday

# name: page (a ready-made one of kit/models, or one of ours in this folder), look (the colours people pick from: page, card, words, the
# app's own), data (what is changed in its example entries before it opens), prep (pressed before the first picture), use (pressed
# between the pictures) and parts: its cards, its rows, its buttons and its lines of words, none over another. A part is a selector (each
# one it finds) or four numbers for a line of words, which has no edge of its own: left, top, width, height.
sys.path.insert(0, HERE)
from pages import APPS  # noqa: E402

MEASURE = """([list, H]) => { const out = [], put = (r) => { if (r[2] < 4 || r[1] >= H - 20 || out.some((o) => r[0] >= o[0] - 1 && r[1] >= o[1] - 1 && r[0] + r[2] <= o[0] + o[2] + 1 && r[1] + r[3] <= o[1] + o[3] + 1)) return; out.push(r.map((v) => Math.round(v * 10) / 10)); };
  for (const x of list) { if (typeof x !== 'string') { put([...x, 12]); continue; }
    const words = x.startsWith('WORDS ');
    for (const e of document.querySelectorAll(x.replace(/^WORDS /, ''))) { const b = e.getBoundingClientRect(); if (!b.width || !e.checkVisibility()) continue;
      if (words) { // round the letters themselves, not the box they stand in
        let r = null; const w = document.createTreeWalker(e, 4); for (let t; (t = w.nextNode()); ) { if (!t.data.trim()) continue; const g = document.createRange(); g.selectNodeContents(t); const c = g.getBoundingClientRect(); r = r ? [Math.min(r[0], c.left), Math.min(r[1], c.top), Math.max(r[2], c.right), Math.max(r[3], c.bottom)] : [c.left, c.top, c.right, c.bottom]; }
        if (r) put([r[0] - 8, r[1] - 2, r[2] - r[0] + 16, r[3] - r[1] + 4, 12]); }
      else put([b.left, b.top, b.width, b.height, Math.min(parseFloat(getComputedStyle(e).borderTopLeftRadius) || 10, b.height / 2)]); } }
  return out.sort((a, b) => a[1] - b[1] || a[0] - b[0]); }"""


def dressed(html, look):
    """The page in a look, as themeModel in src/lib/models.ts dresses the app somebody asked for."""
    if not look:
        return html
    tag = re.search(r'<html\b[^>]*>', html).group(0)
    bg, card, ink, acc, *more = look
    dark = 'dark' in more
    pins = f'bg:{bg};surface:{card};surface2:{card};ink:{ink}'
    new = tag
    for k, v in (('data-seed', acc), ('data-mood', 'dark' if dark else 'light'), ('data-corners', 'round' if 'pill' in more else 'soft'), ('data-pin-dark' if dark else 'data-pin', pins)):
        new = re.sub(rf'\s{k}="[^"]*"', '', new)[:-1] + f' {k}="{v}">'
    return html.replace(tag, new, 1)


def page_of(name, a, into):
    """The page as the phone would open it, in a folder that has the kit's 3D pictures beside it."""
    src = a.get('page', name)
    if src.endswith('.html'):
        text = open(os.path.join(HERE, src), encoding='utf-8').read()
        html = build(text) if '<!--KIT-->' in text else text
    else:
        html = open(os.path.join(ROOT, 'kit', 'out', src + '-demo.html'), encoding='utf-8').read()
        if a.get('off'):  # parts of it switched off, as somebody can under Settings
            html = re.sub(r'<html([^>]*)>', lambda m: f'<html{m.group(1)} data-off="{a["off"]}">', html, count=1)
    path = os.path.join(into, name + '.html')
    open(path, 'w', encoding='utf-8').write(dressed(html, a.get('look')))
    return path


def main():
    names = [x for x in sys.argv[1:] if not x.startswith('--')] or list(APPS)
    look = next((x.split('=', 1)[1] for x in sys.argv if x.startswith('--look=')), '')
    os.makedirs(OUT, exist_ok=True)
    have = json.loads(open(CUTS).read().split('Cuts> = ', 1)[1].rsplit(';', 1)[0]) if os.path.exists(CUTS) else {}
    have = {k: v for k, v in have.items() if k in APPS and 'pics' in v}
    tmp = tempfile.mkdtemp()
    os.symlink(os.path.join(ROOT, 'public', 'kit3d'), os.path.join(tmp, 'kit3d'))
    sheet = []
    with sync_playwright() as pw:
        b = pw.chromium.launch(args=['--force-color-profile=srgb'])
        for name in names:
            a = APPS[name]
            c = b.new_context(viewport={'width': W, 'height': H}, device_scale_factor=1.6 if look else DPR, has_touch=True, locale='en-GB', timezone_id='Europe/London')
            c.add_init_script("Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false }); (() => { let n = 11; Math.random = () => (n = (n * 16807) % 2147483647) / 2147483647 })()")
            g = c.new_page()
            g.on('pageerror', lambda e: print(name, 'ERROR', str(e)[:200]))
            g.clock.install(time=a.get('time', DAY))
            taps, pics, parts, art = [], [], [], []

            def rest(ms=1500):
                for _ in range(ms // 100):
                    g.clock.run_for(100)
                g.wait_for_timeout(250)
                g.evaluate("() => document.getAnimations().forEach((x) => { try { x.effect.getTiming().iterations === Infinity ? (x.pause(), x.currentTime = 0) : x.finish() } catch (e) {} })")

            def press(sel, keep=False, wait=900):
                e = g.locator(sel).first
                r = e.bounding_box(timeout=4000)
                if keep:
                    taps.append([round(r['x'] + r['width'] / 2), round(r['y'] + r['height'] / 2)])
                g.evaluate('(e) => e.click()', e.element_handle())
                rest(wait)

            def act(x, keep):
                if isinstance(x, tuple):  # what is done, and where the finger is shown (None: the app does it by itself)
                    taps.append(x[1]) if keep else None
                    g.evaluate(x[0])
                    return rest(x[2] if len(x) > 2 else 900)
                if x == 'TICK':  # to the next second on its clock
                    taps.append(None) if keep else None
                    read = lambda: g.evaluate("() => (document.querySelector('#time, .cd-next .dig, .dig') || document.body).innerText")
                    now = read()
                    for _ in range(40):
                        g.clock.run_for(100)
                        if read() != now:
                            break
                    return rest(0)
                if x == 'WAIT':
                    taps.append(None)
                    return rest(1500)
                if x == 'RIGHT':  # the right answer, as somebody who knows it would tap it
                    want = g.evaluate("() => { const q = document.querySelector('#ln-body .fc-qtext').textContent; const all = { dar: 'to give', saber: 'to know (a fact)', conocer: 'to know (a person)' }; const o = [...document.querySelectorAll('#ln-body .fc-opt')]; return [q, all[q] || '', o.map((x) => x.innerText)] }")
                    i = next((i for i, t in enumerate(want[2]) if want[1] and want[1].split(' (')[0] in t), None)
                    if i is None:
                        raise SystemExit(f'which is right? add it to the list in shoot.py: {want}')
                    return press(f'#ln-body .fc-opt >> nth={i}', keep, 300)
                if x == 'SETTLE':  # Priya pays what she owes: the app's own way, through its own sheets
                    hu = g.locator('#h-up').bounding_box()
                    taps.append([round(hu['x'] + hu['width'] / 2), round(hu['y'] + hu['height'] / 2)])
                    press('#h-up', wait=1500)
                    n = g.locator('#u-body [data-paid]').count()
                    press(f'#u-body [data-paid] >> nth={n - 2}', wait=1500)
                    press('#sh-pay .ui-sheet-head button >> nth=-1', wait=1500)
                    g.evaluate("() => document.querySelectorAll('.ui-sheet:not([hidden]) [data-close]').forEach((b) => b.click())")
                    return rest(3500)
                press(x, keep)

            def shot():
                g.evaluate('() => document.activeElement && document.activeElement.blur()')
                im = Image.open(io.BytesIO(g.screenshot())).convert('RGB')
                parts.append(g.evaluate(MEASURE, [a['parts'], H]))
                pics.append(im)
                got = []
                for i in range(g.locator(a['cut']).count()) if a.get('cut') and not look else []:  # what has no edges, each on nothing at all
                    e = g.locator(a['cut']).nth(i)
                    r = e.evaluate('(e) => { const b = e.getBoundingClientRect(); return { x: b.x, y: b.y, width: b.width, height: b.height } }')
                    x0, y0 = max(0, int(r['x']) - 3), max(0, int(r['y']) - 3)
                    x1, y1 = min(W, int(r['x'] + r['width']) + 4), min(H, int(r['y'] + r['height']) + 4)
                    if x1 - x0 < 8 or y1 - y0 < 8:
                        continue
                    e.evaluate("(e) => e.setAttribute('data-only', '1')")
                    st = g.add_style_tag(content='html, body { background: none !important } body * { visibility: hidden !important } [data-only], [data-only] * { visibility: visible !important } ' + a.get('only', ''))
                    im1 = Image.open(io.BytesIO(g.screenshot(omit_background=True, clip={'x': x0, 'y': y0, 'width': x1 - x0, 'height': y1 - y0}))).convert('RGBA')
                    st.evaluate('(e) => e.remove()')
                    e.evaluate("(e) => e.removeAttribute('data-only')")
                    got.append(([x0, y0, x1 - x0, y1 - y0], im1))
                art.append(got)

            url = 'file://' + page_of(name, a, tmp) + a.get('ask', '')
            g.goto(url)
            rest()
            if a.get('data'):
                key, do = a['data']
                g.evaluate("([k, f]) => { const S = JSON.parse(localStorage.getItem('ui:' + k)); new Function('S', f)(S); localStorage.setItem('ui:' + k, JSON.stringify(S)) }", [key, do])
                g.reload()
                rest()
            g.add_style_tag(content='.ui-tabbar, .ui-tabadd, .ui-fab, .ui-toast' + (', ' + a['hide'] if a.get('hide') else '') + ' { visibility: hidden !important } ' + a.get('css', ''))
            g.clock.pause_at(g.evaluate('Date.now()') / 1000 + 0.05)  # from here on nothing moves unless it is told to
            for x in a.get('prep', []):
                act(x, False)
            shot()
            for x in a.get('use', []):
                act(x, True)
                shot()
            if look:
                for i, im in enumerate(pics):
                    from PIL import ImageDraw
                    im = im.copy()
                    for x, y, w, h, *_ in parts[i] if '--parts' in sys.argv else []:
                        ImageDraw.Draw(im).rectangle([x * 1.6, y * 1.6, (x + w) * 1.6, (y + h) * 1.6], outline='#ff00c8', width=2)
                    sheet.append(im)
                print(name, [len(p) for p in parts], 'taps', taps)
                c.close()
                continue
            for f in os.listdir(OUT):
                if f.startswith(name + '-'):
                    os.remove(os.path.join(OUT, f))
            hexa = lambda p: '#%02x%02x%02x' % p
            first, where = pics[0], [[0, 0, W, H]]
            save = lambda im, tag, q: im.save(os.path.join(OUT, f'{name}-{tag}.webp'), quality=q, method=6)
            save(first, 0, a.get('q', 50))
            for i in range(1, len(pics)):  # only what is different from the one before it, on whole points
                box = ImageChops.difference(pics[i], pics[i - 1]).convert('L').point(lambda v: 255 if v > 6 else 0).getbbox() or (0, 0, DPR, DPR)
                x0, y0, x1, y1 = box[0] // DPR - 1, box[1] // DPR - 1, -(-box[2] // DPR) + 1, -(-box[3] // DPR) + 1
                x0, y0, x1, y1 = max(0, x0), max(0, y0), min(W, x1), min(H, y1)
                save(pics[i].crop((x0 * DPR, y0 * DPR, x1 * DPR, y1 * DPR)), i, a.get('q', 50))
                where.append([x0, y0, x1 - x0, y1 - y0])
            sheets = []
            for i, n in enumerate([0, -1] if a.get('moves') else [0]):  # the cut-outs on one sheet, one under the other
                got = art[n]
                if not got:
                    continue
                wide, tall, y = max(r[2] for r, _ in got), sum(r[3] + 1 for r, _ in got), 0
                page = Image.new('RGBA', (wide * DPR, tall * DPR), (0, 0, 0, 0))
                for r, im1 in got:
                    page.paste(im1, (0, y * DPR))
                    if not a.get('breathes'):
                        parts[n].append([*r, 0, 0, y])
                    y += r[3] + 1
                if not a.get('breathes'):  # only seen while they fly: two pixels a point are plenty
                    page = page.resize((wide * 2, tall * 2), Image.LANCZOS)
                page.save(os.path.join(OUT, f'{name}-art{i}.webp'), quality=82 if a.get('breathes') else 60, alpha_quality=70, method=6)
                sheets.append([wide, tall])
            for x in parts:
                x.sort(key=lambda r: (r[1], r[0]))
            # How far down its first words are: the first row that is not the page's own colour.
            top = first.getpixel((4, 2))
            strip = first.crop((14 * DPR, 0, W * DPR - 14 * DPR, 90 * DPR))
            head = next(y for y in range(strip.height) if max(hi - lo for lo, hi in strip.crop((0, y, strip.width, y + 1)).getextrema()) > 60) / DPR
            foot = first.getpixel((4 * DPR, first.height - 6))
            have[name] = {'pics': where, 'head': round(head, 1), 'top': hexa(top), 'foot': hexa(foot), 'taps': taps, 'first': parts[0], 'last': parts[-1], **({'art': sheets} if sheets else {}), **({'body': art[0][0][0][:2] + sheets[0]} if a.get('breathes') else {})}
            print(name, len(pics), hexa(top), hexa(foot), 'head', round(head, 1), 'taps', taps, 'parts', len(parts[0]), len(parts[-1]), where[1:], sheets, sum(os.path.getsize(os.path.join(OUT, f)) for f in os.listdir(OUT) if f.startswith(name + '-')) // 1000, 'KB')
            c.close()
        b.close()
    shutil.rmtree(tmp)
    if look:
        n = min(6, len(sheet))
        w, h = sheet[0].size
        o = Image.new('RGB', ((w + 8) * n, (h + 8) * -(-len(sheet) // n)), '#777')
        for i, im in enumerate(sheet):
            o.paste(im, ((i % n) * (w + 8), (i // n) * (h + 8)))
        o.save(look)
        return
    have = {k: have[k] for k in APPS if k in have}
    open(CUTS, 'w').write('// Written by tools/land/shoot.py: where the parts of each photographed app are, in points on a page 350 wide and 580 tall.\n'
                          '// pics: where each picture goes, the whole page and then what changes on it; head: how far down its first words are; taps: where the finger\n'
                          '// goes before each next one; first and last: [left, top, width, height, corner] of its parts in its first and its last picture, and for one\n'
                          '// that is cut out where it is on its sheet; art: how big those sheets are, for the first picture and the last; body: the part that breathes.\n'
                          'export type Cut = readonly number[];\nexport type Cuts = { pics: number[][]; head: number; top: string; foot: string; taps: (number[] | null)[]; first: Cut[]; last: Cut[]; art?: number[][]; body?: number[] };\nexport const CUTS: Record<string, Cuts> = '
                          + json.dumps(have, separators=(',', ':')).replace('},"', '},\n"') + ';\n')
    print(f'{sum(os.path.getsize(os.path.join(OUT, f)) for f in os.listdir(OUT)) / 1000:.0f} KB in public/land')


if __name__ == '__main__':
    main()
