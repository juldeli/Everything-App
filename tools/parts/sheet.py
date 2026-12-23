#!/usr/bin/env python3
# A sheet of the pictures in their tiles, at the real size (x2 to see it as a phone shows it), light over dark, for the eye.
#   python3 tools/parts/sheet.py OUT.png [--tile 118x83] [--cols 6] [--names] i:chart i:trend calories:macros ...
# With no names: every icon word. "calories" alone: all the parts of that app. Needs no browser.
import json
import os
import re
import subprocess
import sys

from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
PUB = os.path.join(ROOT, 'public', 'choices')
F = '/usr/share/fonts/opentype/inter/Inter-SemiBold.otf'
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import draw  # noqa: E402
import look  # noqa: E402


def tile(path, tint, w, h, k, on=False):
    im = Image.new('RGBA', (w * k * 2, h * k * 2), (0, 0, 0, 0))
    ImageDraw.Draw(im).rounded_rectangle((0, 0, w * k * 2 - 1, h * k * 2 - 1), 12 * k * 2, fill=tint)
    im = im.resize((w * k, h * k), Image.LANCZOS)
    p = Image.open(path).convert('RGBA')
    z = min(w * k / p.width, h * k / p.height)
    p = p.resize((round(p.width * z), round(p.height * z)), Image.LANCZOS)
    over = Image.new('RGBA', im.size, (0, 0, 0, 0))
    over.paste(p, ((w * k - p.width) // 2, (h * k - p.height) // 2))
    im.alpha_composite(look.shadowed(over, k=k))
    return im


def main():
    a = sys.argv[1:]
    out = a.pop(0)
    w, h, cols, k = 118, 83, 6, 2
    if '--tile' in a:
        i = a.index('--tile'); w, h = map(int, a[i + 1].split('x')); del a[i:i + 2]
    if '--cols' in a:
        i = a.index('--cols'); cols = int(a[i + 1]); del a[i:i + 2]
    if '--k' in a:
        i = a.index('--k'); k = int(a[i + 1]); del a[i:i + 2]
    lst = {}
    p = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'made.json')
    if os.path.exists(p):
        lst = json.load(open(p))
    items = []
    for x in a or ['i:' + x for x in draw.words()]:
        if x.startswith('i:'):
            items.append((x[2:], 'i-' + x[2:], draw.tints(draw.ACCENT[x[2:]])))
        else:
            kind, _, part = x.partition(':')
            for q in ([part] if part else list(lst.get(kind, {}))):
                e = lst[kind][q]
                items.append((f'{kind}:{q}', f'{kind}-{q}', e['tint']))
    rows = (len(items) + cols - 1) // cols
    cw, ch = (w + 10) * k, (h + 24) * k
    im = Image.new('RGB', (cols * cw * 1, rows * ch * 2 + 6), 'white')
    d = ImageDraw.Draw(im)
    d.rectangle((0, rows * ch, im.width, im.height), fill='#000')
    f = ImageFont.truetype(F, 11 * k)
    for half in (0, 1):
        for i, (name, base, tint) in enumerate(items):
            x, y = (i % cols) * cw + 5 * k, half * rows * ch + (i // cols) * ch + 5 * k
            path = os.path.join(PUB, base + '-d.webp')
            if not half or not os.path.exists(path):
                path = os.path.join(PUB, base + '.webp')
            if os.path.exists(path):
                t = tile(path, tint[half], w, h, k)
                im.paste(t, (x, y), t)
            d.text((x + w * k / 2, y + (h + 9) * k), name.replace('i:', ''), font=f, fill='#eee' if half else '#111', anchor='mm')
    im.save(out)
    print(out, im.size, len(items))


main()
