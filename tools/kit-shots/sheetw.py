import sys, os
from PIL import Image, ImageDraw
d, out, w = sys.argv[1], sys.argv[2], int(sys.argv[3]); names = sys.argv[4:]
ims = [Image.open(os.path.join(d, n + '.png')).convert('RGB') for n in names]
h = int(ims[0].height * w / ims[0].width)
cols = min(4, len(ims)); rows = (len(ims) + cols - 1) // cols
sheet = Image.new('RGB', (cols * (w + 12) + 12, rows * (h + 34) + 12), (120, 120, 128))
dr = ImageDraw.Draw(sheet)
for i, (im, n) in enumerate(zip(ims, names)):
    x = 12 + (i % cols) * (w + 12); y = 12 + (i // cols) * (h + 34)
    sheet.paste(im.resize((w, h), Image.LANCZOS), (x, y + 22)); dr.text((x, y + 4), n, fill=(255, 255, 255))
sheet.save(out)
