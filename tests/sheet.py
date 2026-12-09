"""Glue screenshots into contact sheets so many screens can be checked at a glance.
   python3 tests/sheet.py <tag> [start] [count] [cols]"""
import sys, pathlib
from PIL import Image, ImageDraw
tag = sys.argv[1]; start = int(sys.argv[2]) if len(sys.argv) > 2 else 0; count = int(sys.argv[3]) if len(sys.argv) > 3 else 8; cols = int(sys.argv[4]) if len(sys.argv) > 4 else 4
files = sorted((pathlib.Path(__file__).parent / 'shots' / tag).glob('*.png'))[start:start + count]
if not files: print('no shots'); sys.exit()
ims = [Image.open(f) for f in files]
scale = 0.5
w = int(ims[0].width * scale); h = int(ims[0].height * scale)
rows = (len(ims) + cols - 1) // cols
sheet = Image.new('RGB', (cols * (w + 8) + 8, rows * (h + 26) + 8), '#888')
d = ImageDraw.Draw(sheet)
for i, (im, f) in enumerate(zip(ims, files)):
    x = 8 + (i % cols) * (w + 8); y = 8 + (i // cols) * (h + 26)
    sheet.paste(im.resize((w, h)), (x, y + 18))
    d.text((x, y + 2), f.stem[:44], fill='#fff')
out = pathlib.Path(__file__).parent / 'shots' / f'sheet-{tag}-{start}.png'
sheet.save(out); print(out, len(files), 'of', len(sorted((pathlib.Path(__file__).parent / 'shots' / tag).glob('*.png'))))
