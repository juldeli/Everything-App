#!/usr/bin/env python3
"""Photographs the eight apps of the first screen (src/pieces/Rise.tsx), each taken apart into the cards, rows and buttons it really has.

  bash scripts/kit-build.sh first, then:
  FONTCONFIG_FILE=tools/sim/fonts.conf python3 tools/rise/shoot.py [APP ...]      APP-us: the same app on an American phone (AMERICA in apps.py)

For each: the page with its parts taken out (public/rise/APP.webp), and one picture of all its parts, each on nothing at all, with what changes as the app is
used (APP-p.webp). Where each lies goes into src/lib/rise-cuts.ts. The page is 360 points wide and as tall as an iPhone, with the room a phone keeps clear
at its top."""
import datetime, io, json, os, re, subprocess, sys, tempfile
from collections import Counter
from PIL import Image, ImageChops
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, HERE)
from apps import AMERICA, APPS, NEVER_OLD  # noqa: E402

OUT, CUTS = os.path.join(ROOT, 'public', 'rise'), os.path.join(ROOT, 'src', 'lib', 'rise-cuts.ts')
W, H, D = 360, 773, 2
DAY = datetime.datetime(2026, 12, 15, 17, 40)  # a Tuesday
DATA = json.load(open(os.path.join(ROOT, 'design', 'examples', 'data.json')))
HOST = "(()=>{const D=%s;window.host=new Proxy({get:k=>Promise.resolve(D[k]??null)},{get:(t,k)=>k in t?t[k]:(k==='then'?undefined:Object.assign(()=>Promise.resolve(null),{}))})})()"
# No date on the first screen may look old: it said "Tuesday, December 15" and "Christmas, 10 days to go" to whoever came in January (30 December 2026).
# So a day has only its name, a date without one has no year, and what an example says by the season is something else (NEVER_OLD in apps.py).
DATELESS = "(() => { const real = Date.prototype.toLocaleDateString; Date.prototype.toLocaleDateString = function (l, o) { if (!o || !o.month) return real.call(this, l, o); const { weekday, year, ...rest } = o; return real.call(this, l, weekday ? { weekday } : rest); }; })()"
CSS = ':root{--safe-top:26px!important;--safe-bottom:8px!important}.ui-toast,.vp-toast,::-webkit-scrollbar{display:none!important}*{caret-color:transparent!important}'
WITH_KIT = """import { readFileSync, writeFileSync } from 'node:fs'; import { createServer } from 'vite';
const s = await createServer({ configFile: false, logLevel: 'error', appType: 'custom', server: { middlewareMode: true, hmr: false, ws: false }, optimizeDeps: { noDiscovery: true, include: [] } });
const { withKit } = await s.ssrLoadModule('/src/lib/kit.ts');
for (const k of process.argv.slice(2)) writeFileSync(`${process.argv[1]}/${k}.html`, withKit(readFileSync(`design/examples/${k}.html`, 'utf8')));
await s.close();"""


def never_old(name, html):
    for was, now in NEVER_OLD.get(name, []):
        if was not in html:
            raise SystemExit(f'{name}: "{was}" is not in the page')
        html = html.replace(was, now)
    return html


ON_SCREEN = "() => { const w = document.createTreeWalker(document.body, 4), r = document.createRange(), all = []; for (let n; (n = w.nextNode()); ) { r.selectNodeContents(n); const b = r.getBoundingClientRect(); if (b.width && b.top < innerHeight && b.bottom > 0 && b.left < innerWidth && b.right > 0 && n.parentElement.checkVisibility({ visibilityProperty: true })) all.push(n.data); } return all.join(' ') }"


def looks_old(name, words):
    m = re.search(r'\b20\d\d\b|christmas|\b(?:mon|tue|wed|thu|fri|sat|sun)[a-z]*,? (?:\d+ )?(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\b', words, re.I)
    if m:
        raise SystemExit(f'{name}: "{m.group(0)}" will look old')


def shoot(b, tmp, name, a):
    us = name.endswith('-us')
    c = b.new_context(viewport={'width': W, 'height': H}, device_scale_factor=D, has_touch=True, is_mobile=True, locale='en-US' if us else 'en-GB', timezone_id='Europe/London', reduced_motion='reduce', color_scheme='light')
    c.add_init_script("Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false }); (() => { let n = 11; Math.random = () => (n = (n * 16807) % 2147483647) / 2147483647 })()")
    g = c.new_page()
    g.on('pageerror', lambda e: print(name, 'ERROR', str(e)[:200]))
    g.clock.install(time=DAY)
    g.add_init_script(DATELESS)
    path = os.path.join(tmp, name + '.html')
    if us:
        g.add_init_script("window.host={units:'us',money:'$',sos:'911',get:()=>Promise.resolve(null),set:()=>Promise.resolve(true)}")
        html = open(os.path.join(ROOT, 'kit', 'out', name[:-3] + '-demo.html'), encoding='utf-8').read()
        for was, now in AMERICA[name[:-3]]:
            if was not in html:
                raise SystemExit(f'{name}: "{was}" is not in the page')
            html = html.replace(was, now)
        html = never_old(name[:-3], html)
        if a.get('off'):
            html = re.sub(r'<html([^>]*)>', lambda m: f'<html{m.group(1)} data-off="{a["off"]}">', html, count=1)
        open(path, 'w', encoding='utf-8').write(html)
    elif a.get('made'):
        g.add_init_script(HOST % json.dumps(DATA[name]))
    else:
        html = open(os.path.join(ROOT, 'kit', 'out', name + '-demo.html'), encoding='utf-8').read()
        html = never_old(name, html)
        if a.get('off'):
            html = re.sub(r'<html([^>]*)>', lambda m: f'<html{m.group(1)} data-off="{a["off"]}">', html, count=1)
        open(path, 'w', encoding='utf-8').write(html)
    g.goto('file://' + path)
    g.add_style_tag(content=CSS + a.get('css', ''))

    def tick(ms=2500):
        g.clock.run_for(ms)
        g.wait_for_timeout(150)

    def press(sel):
        g.evaluate('(e) => e.click()', g.locator(sel).first.element_handle(timeout=4000))
        tick()

    g.clock.pause_at(DAY + datetime.timedelta(seconds=5))
    tick()
    home = a.get('home', '#home')
    if callable(a.get('prep')):
        a['prep'](g, tick)
    for s in a['prep'] if isinstance(a.get('prep'), list) else []:
        press(s)

    def snap(clear=False):
        return Image.open(io.BytesIO(g.screenshot(omit_background=clear)))

    def named(sel):
        return g.locator(home).locator(sel.replace(':has(', '*:has(') if sel.startswith(':has(') else sel)

    def box(e):
        r = e.evaluate('(e) => { const b = e.getBoundingClientRect(); return [b.left, b.top, b.width, b.height] }')
        x0, y0 = max(0, r[0]), max(0, r[1])
        return [x0, y0, min(W, r[0] + r[2]) - x0, min(H, r[1] + r[3]) - y0]

    # Marked once, so that a part is the same one however the page is drawn again.
    bits, parts, kinds = [], [], []
    g.evaluate("() => document.documentElement.setAttribute('data-cut', '')")
    for sel in a['parts']:
        for i in range(named(sel).count()):
            e = named(sel).nth(i)
            r = box(e)
            if r[2] < 8 or r[3] < 8 or not e.is_visible():
                continue
            e.evaluate('(e, n) => e.setAttribute("data-part", n)', str(len(parts)))
            parts.append(r)
            kinds.append(sel)
    gone_all, steps = set(), []

    def mark():  # a page that has drawn itself again since has lost its marks: put back in the order they stood
        left = {}
        for n, k in enumerate(kinds):
            if n not in gone_all:
                left.setdefault(k, []).append(n)
        g.evaluate("() => document.querySelectorAll('[data-part]').forEach((e) => e.removeAttribute('data-part'))")
        for k, ns in left.items():
            seen = [e for e in named(k).all() if (lambda r: r[2] >= 8 and r[3] >= 8)(box(e)) and e.is_visible()]
            for n, e in zip(ns, seen):
                e.evaluate('(e, n) => e.setAttribute("data-part", n)', str(n))

    looks_old(name, g.evaluate(ON_SCREEN))
    full = snap().convert('RGB')
    mark()
    s = g.add_style_tag(content='[data-part], [data-part] *:not(svg, svg *) { visibility: hidden !important }')
    bare = snap().convert('RGB')
    s.evaluate('(e) => e.remove()')
    # Each by itself on nothing. One inside another belongs to itself alone.
    for n in range(len(parts)):
        mark()
        s = g.add_style_tag(content=f'html, body {{ background: none !important }} body *:not(svg, svg *), *::before, *::after {{ visibility: hidden !important }} [data-part="{n}"], [data-part="{n}"] *:not(svg, svg *), [data-part="{n}"]::before, [data-part="{n}"]::after, [data-part="{n}"] *::before, [data-part="{n}"] *::after {{ visibility: visible !important }} [data-part="{n}"] [data-part], [data-part="{n}"] [data-part] *:not(svg, svg *) {{ visibility: hidden !important }}')
        im = snap(True).convert('RGBA')
        s.evaluate('(e) => e.remove()')
        q = im.getbbox()
        if not q:
            print(f'{name}: {kinds[n]} is empty at {parts[n]}')
            q = (0, 0, D, D)
        q = (q[0] // D * D, q[1] // D * D, min(W * D, -(-q[2] // D) * D), min(H * D, -(-q[3] // D) * D))
        bits.append((q, im.crop(q)))
    n_parts = len(bits)
    for st in a['steps']:
        o = {}
        mark()
        t = st.get('tap')
        hit = None
        if t:
            e = named(t).first
            r = box(e)
            o['at'] = [round(r[0] + r[2] / 2), round(r[1] + r[3] / 2)]
            hit = e.evaluate('(e) => { const p = e.closest("[data-part]"); return p ? +p.dataset.part : null }')
            if hit is not None:
                o['press'] = hit
        old = snap().convert('RGB')
        sw = [('TAP' if x == 'TAP' else x) for x in st.get('swap', [])]
        find = lambda x: named(t).first if x == 'TAP' else named(x).first
        was = [x if isinstance(x, list) else box(find(x)) for x in sw]
        if st.get('gone'):
            e = named(st['gone']).first
            gi = int(e.get_attribute('data-part'))
            r = box(e)
            o['gone'], o['dy'] = [gi], r[3]
            gone_all.add(gi)
            if st.get('also'):
                o['gone'].append(int(named(st['also']).first.get_attribute('data-part')))
            sel = [x.strip() for x in st['below'].split(',')]
            o['up'] = [i for i in range(n_parts) if kinds[i] in sel and i not in gone_all and parts[i][1] > parts[gi][1]]
        do = st.get('do')
        if callable(do):
            do(g, tick)
        elif t:
            press(t)
        else:
            tick(1000)
        looks_old(name, g.evaluate(ON_SCREEN))
        new = snap().convert('RGB')
        o['swap'] = []
        for x, r0 in zip(sw, was):
            if isinstance(x, list):  # a place on the page itself
                r = x
            else:
                r1 = box(named(st['tap']).first if x == 'TAP' else named(x).first)
                r = [min(r0[0], r1[0]), min(r0[1], r1[1]), 0, 0]
                r[2] = max(r0[0] + r0[2], r1[0] + r1[2]) - r[0]
                r[3] = max(r0[1] + r0[3], r1[1] + r1[3]) - r[1]
            q = (int(r[0]) * D, int(r[1]) * D, min(W * D, (int(r[0] + r[2]) + 1) * D), min(H * D, (int(r[1] + r[3]) + 1) * D))
            if ImageChops.difference(old.crop(q), new.crop(q)).getbbox() is None:
                print(name, x, 'did not change')
                continue
            o['swap'].append(len(bits))
            bits.append((q, new.crop(q).convert('RGBA')))
        o.update({k: st[k] for k in ('how', 'at') if k in st})
        steps.append(o)
    c.close()
    # All on one picture, tallest first, in rows.
    A = max(W * D, max(im.width for _, im in bits))
    at, x, y, row = {}, 0, 0, 0
    for i in sorted(range(len(bits)), key=lambda i: -bits[i][1].height):
        w, h = bits[i][1].size
        if x + w > A * 2:
            x, y, row = 0, y + row + 4, 0
        at[i] = (x, y)
        x, row = x + w + 4, max(row, h)
    sheet = Image.new('RGBA', (max(at[i][0] + bits[i][1].width for i in at), y + row))
    for i, (_, im) in enumerate(bits):
        sheet.paste(im, at[i])
    os.makedirs(OUT, exist_ok=True)
    bare.save(os.path.join(OUT, name + '.webp'), quality=84, method=6)
    sheet.save(os.path.join(OUT, name + '-p.webp'), quality=70 if name == 'books' else 86, method=6, exact=False)
    colour = lambda y: '#%02x%02x%02x' % Counter(bare.crop((0, y * D, W * D, (y + 24) * D)).get_flattened_data()).most_common(1)[0][0]
    # Put together again it is the page itself.
    whole = bare.convert('RGBA')
    for q, im in bits[:n_parts]:
        whole.alpha_composite(im, q[:2])
    d = ImageChops.difference(whole.convert('RGB'), full).convert('L').point(lambda v: 255 if v > 24 else 0)
    off = sum(1 for v in d.get_flattened_data() if v) / (d.width * d.height)
    print(f'{name}: {n_parts} parts, {len(steps)} steps, {os.path.getsize(os.path.join(OUT, name + ".webp")) // 1024} + {os.path.getsize(os.path.join(OUT, name + "-p.webp")) // 1024} KB, {off:.2%} different when put together again')
    whole.convert('RGB').save(f'/tmp/rise-{name}.png')
    return {'top': colour(4), 'foot': colour(H - 40), 'sheet': [sheet.width / D, sheet.height / D], 'n': n_parts,
            'bits': [[q[0] / D, q[1] / D, (q[2] - q[0]) / D, (q[3] - q[1]) / D, at[i][0] / D, at[i][1] / D] for i, (q, _) in enumerate(bits)], 'steps': steps}


def main():
    every = [*APPS, *(k + '-us' for k in AMERICA)]
    names = sys.argv[1:] or every
    have = json.loads(open(CUTS).read().split('RiseCut> = ', 1)[1].rsplit(';', 1)[0]) if os.path.exists(CUTS) else {}
    tmp = tempfile.mkdtemp()
    os.symlink(os.path.join(ROOT, 'public', 'kit3d'), os.path.join(tmp, 'kit3d'))
    made = [n for n in names if APPS.get(n, {}).get('made')]
    if made:
        subprocess.run(['node', '--input-type=module', '-e', WITH_KIT, tmp, *made], cwd=ROOT, check=True)
    with sync_playwright() as pw:
        b = pw.chromium.launch(args=['--force-color-profile=srgb'])
        for n in names:
            have[n] = shoot(b, tmp, n, APPS[n.removesuffix('-us')])
        b.close()
    num = lambda s: re.sub(r'(\d)\.0(?=[,\]}])', r'\1', s)
    with open(CUTS, 'w') as f:
        f.write('// Written by tools/rise/shoot.py: where every part of the eight apps on the first screen lies. Not by hand.\n'
                'export type Bit = [x: number, y: number, w: number, h: number, sx: number, sy: number];\n'
                'export type Step = { at?: number[]; press?: number; gone?: number[]; dy?: number; up?: number[]; swap: number[]; how?: string };\n'
                'export type RiseCut = { top: string; foot: string; sheet: number[]; n: number; bits: number[][]; steps: Step[] };\n'
                'export const RISE: Record<string, RiseCut> = ' + num(json.dumps({k: have[k] for k in every if k in have}, separators=(', ', ': '))) + ';\n')


main()
