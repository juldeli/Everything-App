import sys, pathlib
from PIL import Image, ImageDraw, ImageFont
src = pathlib.Path(sys.argv[1]); out = sys.argv[2]; pat = sys.argv[3] if len(sys.argv) > 3 else '*.png'
cols = int(sys.argv[4]) if len(sys.argv) > 4 else 6
files = sorted(src.glob(pat))
w = 300
ims = []
for f in files:
    im = Image.open(f).convert('RGB'); h = int(im.height * w / im.width); ims.append((f.stem, im.resize((w, h), Image.LANCZOS)))
rows = (len(ims) + cols - 1) // cols
H = max(i.height for _, i in ims) + 24
sheet = Image.new('RGB', (cols * (w + 10) + 10, rows * H + 10), (128, 128, 128))
d = ImageDraw.Draw(sheet)
for k, (name, im) in enumerate(ims):
    x = 10 + (k % cols) * (w + 10); y = 10 + (k // cols) * H
    sheet.paste(im, (x, y + 20)); d.text((x, y + 4), name[-28:], fill=(255, 255, 255))
sheet.save(out, quality=82)
print(out, sheet.size)
