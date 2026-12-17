# Downloads the leaders' App Store screenshots and makes one contact sheet per app, for studying a kind of app
# the way the calorie app was made (see the project doc "Calorie standard").
# Usage: python3 -I tools/study/leaders.py KIND RESULT_FILE [WIDTH]
#   RESULT_FILE: a saved execute_sql result of a select over an iTunes lookup (fields id, name, urls).
#   Writes /home/claude/study/KIND/<id>/NN.jpg and /home/claude/study/KIND/sheet-<id>.jpg (all its screens in a row).
import json, os, re, sys, urllib.request, io
from PIL import Image, ImageDraw, ImageFont

kind, src = sys.argv[1], sys.argv[2]
width = int(sys.argv[3]) if len(sys.argv) > 3 else 300
s = json.load(open(src))['result']
m = re.search(r'<untrusted-data-[^>]+>\s*(\[.*\])\s*</untrusted-data', s, re.S)
rows = json.loads(m.group(1))
base = f'/home/claude/study/{kind}'
os.makedirs(base, exist_ok=True)
font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 18)
for r in rows:
    urls = r['urls'] if isinstance(r['urls'], list) else json.loads(r['urls'])
    d = os.path.join(base, str(r['id']))
    os.makedirs(d, exist_ok=True)
    ims = []
    for i, u in enumerate(urls[:10]):
        u2 = re.sub(r'/[^/]+$', f'/{width}x0w.jpg', u)
        p = os.path.join(d, f'{i:02d}.jpg')
        if not os.path.exists(p):
            try:
                data = urllib.request.urlopen(u2, timeout=20).read()
                Image.open(io.BytesIO(data)).convert('RGB').save(p, quality=88)
            except Exception as e:
                print('  failed', u2[:80], e)
                continue
        ims.append(Image.open(p))
    if not ims:
        continue
    h = max(im.height for im in ims)
    W = sum(im.width for im in ims) + 8 * (len(ims) + 1)
    sheet = Image.new('RGB', (W, h + 40), (240, 240, 244))
    dr = ImageDraw.Draw(sheet)
    dr.text((8, 8), f"{r['name']}  ({len(ims)} screens)", fill=(20, 20, 20), font=font)
    x = 8
    for im in ims:
        sheet.paste(im, (x, 36))
        x += im.width + 8
    out = os.path.join(base, f"sheet-{r['id']}.jpg")
    sheet.save(out, quality=85)
    print(r['id'], r['name'], len(ims), 'screens ->', out, sheet.size)
