"""Contact sheet of chosen screenshot numbers: python3 tests/pick.py <tag> 25 26 31 ..."""
import sys, pathlib
from PIL import Image, ImageDraw
tag = sys.argv[1]; nums = [int(x) for x in sys.argv[2:]]
d = pathlib.Path(__file__).parent / 'shots' / tag
files = [f for n in nums for f in sorted(d.glob(f'{n:03d}-*.png'))]
ims = [Image.open(f) for f in files]
cols = 4; scale = 0.5
w = int(ims[0].width * scale); h = int(ims[0].height * scale)
rows = (len(ims) + cols - 1) // cols
sheet = Image.new('RGB', (cols * (w + 8) + 8, rows * (h + 26) + 8), '#888')
dr = ImageDraw.Draw(sheet)
for i, (im, f) in enumerate(zip(ims, files)):
    x = 8 + (i % cols) * (w + 8); y = 8 + (i // cols) * (h + 26)
    sheet.paste(im.resize((w, h)), (x, y + 18)); dr.text((x, y + 2), f.stem[:44], fill='#fff')
out = pathlib.Path(__file__).parent / 'shots' / f'pick-{tag}-{nums[0]}.png'
sheet.save(out); print(out)
