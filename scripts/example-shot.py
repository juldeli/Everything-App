#!/usr/bin/env python3
"""Turns a phone-width picture of a written app (500 x 992, from try.html?id=...&w=390 in a 500-wide browser)
or a 780 x 1548 one (390 x 774 at 2x), into the first screen's example picture: the top three quarters of the app, as webp. Prints a soft glow colour taken from
the app's own colours. Usage: example-shot.py <in.png> <out.webp>"""
import colorsys, sys
from PIL import Image

src, out = sys.argv[1], sys.argv[2]
im = Image.open(src).convert('RGB')
w, h = im.size
top = im.crop((0, 0, w, round(h * 0.75)))  # the top three quarters (0.16: tall enough that the phone always runs into the fade)
if w > 500:  # a 2x picture (390 x 774 points at 2x, 0.19.2): the same framing at the showcase's 500 wide
    top = top.resize((500, round(top.height * 500 / w)), Image.LANCZOS)
top.save(out, 'WEBP', quality=82, method=6)
# The glow: the most colourful of the main colours in the top half, made soft.
q = im.crop((0, 0, w, round(h * 0.45))).resize((120, 108)).quantize(colors=10, method=Image.Quantize.MEDIANCUT)
pal = q.getpalette()
best, score = (200, 200, 220), -1
for count, idx in q.getcolors():
    r, g, b = pal[idx * 3: idx * 3 + 3]
    hh, ll, ss = colorsys.rgb_to_hls(r / 255, g / 255, b / 255)
    if not 0.18 < ll < 0.88:
        continue
    sc = ss * (count ** 0.5)
    if sc > score:
        best, score = (r, g, b), sc
hh, ll, ss = colorsys.rgb_to_hls(*(c / 255 for c in best))
r, g, b = colorsys.hls_to_rgb(hh, 0.68, min(max(ss, 0.45), 0.78))
print('#%02x%02x%02x' % (round(r * 255), round(g * 255), round(b * 255)))
