#!/usr/bin/env python3
# Usage: python3 scripts/gallery-shot.py <screenshot.png> public/gallery/<name>.webp [--bare]   (see CLAUDE.md, "The wall")
# Turns a 500x992 screenshot of a written app into a gallery picture: a phone's status bar (time, island, signal,
# wifi, battery) drawn on top in the app's own top colour, then scaled to 360 wide as WebP. --bare leaves the status
# bar off (Julian, 12 December: no time, wifi, battery or signal in the previews).
import sys
from collections import Counter
from PIL import Image, ImageDraw, ImageFont
FONT = ImageFont.truetype('/usr/share/fonts/opentype/inter/Inter-SemiBold.otf', 17)
def bar_colour(im):
    px = [im.getpixel((x, y)) for y in range(0, 5) for x in range(0, im.width, 4)]
    return Counter(px).most_common(1)[0][0]
def bare(src, out):
    im = Image.open(src).convert('RGB')
    w = 360
    im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    im.save(out, 'WEBP', quality=84, method=6)
    print(out, im.size)
def make(src, out, crop_top=0):
    im = Image.open(src).convert('RGB')
    if crop_top: im = im.crop((0, crop_top, im.width, im.height))
    bg = bar_colour(im)
    lum = 0.2126 * bg[0] + 0.7152 * bg[1] + 0.0722 * bg[2]
    ink = (255, 255, 255) if lum < 140 else (18, 18, 22)
    H = 46
    W = im.width
    can = Image.new('RGB', (W, im.height + H), bg)
    can.paste(im, (0, H))
    S = 3  # draw large, then shrink, for smooth edges
    top = Image.new('RGBA', (W * S, H * S), bg + (255,))
    d = ImageDraw.Draw(top)
    f = ImageFont.truetype('/usr/share/fonts/opentype/inter/Inter-SemiBold.otf', 17 * S)
    cy = 24 * S
    d.text((44 * S, cy), '9:41', font=f, fill=ink, anchor='lm')
    # the island
    iw, ih = 112 * S, 30 * S
    d.rounded_rectangle(((W * S - iw) // 2, cy - ih // 2, (W * S + iw) // 2, cy + ih // 2), radius=ih // 2, fill=(0, 0, 0))
    # battery
    bx = W * S - 44 * S - 25 * S
    d.rounded_rectangle((bx, cy - 6 * S, bx + 25 * S, cy + 6 * S), radius=4 * S, outline=ink, width=int(1.3 * S))
    d.rounded_rectangle((bx + 2 * S, cy - 4 * S, bx + 19 * S, cy + 4 * S), radius=2 * S, fill=ink)
    d.rounded_rectangle((bx + 26 * S, cy - 2 * S, bx + 28 * S, cy + 2 * S), radius=1 * S, fill=ink)
    # wifi: three arcs and a dot
    wx = bx - 13 * S
    for r in (10, 6.5):
        d.arc((wx - r * S, cy + 4 * S - r * S, wx + r * S, cy + 4 * S + r * S), 225, 315, fill=ink, width=int(2.2 * S))
    d.pieslice((wx - 3 * S, cy + 1 * S - 3 * S + 3 * S, wx + 3 * S, cy + 1 * S + 3 * S + 3 * S), 225, 315, fill=ink)
    # signal: four bars
    sx = wx - 32 * S
    for k in range(4):
        h = (4 + k * 2.6) * S
        d.rounded_rectangle((sx + k * 5 * S, cy + 5 * S - h, sx + k * 5 * S + 3.3 * S, cy + 5 * S), radius=1 * S, fill=ink)
    top = top.resize((W, H), Image.LANCZOS).convert('RGB')
    can.paste(top, (0, 0))
    w = 360
    can = can.resize((w, round(can.height * w / W)), Image.LANCZOS)
    can.save(out, 'WEBP', quality=82, method=6)
    print(out, can.size)
if __name__ == '__main__':
    (bare if '--bare' in sys.argv[3:] else make)(sys.argv[1], sys.argv[2])
