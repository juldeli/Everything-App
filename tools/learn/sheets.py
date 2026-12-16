"""One contact sheet per video: frames spread evenly through it, three across, numbered.

Usage: python3 -I sheets.py <videos folder> <out folder> [frames]
"""
import json
import os
import subprocess
import sys
import tempfile

from PIL import Image, ImageDraw

src, out = sys.argv[1], sys.argv[2]
n = int(sys.argv[3]) if len(sys.argv) > 3 else 9
os.makedirs(out, exist_ok=True)
files = sorted(f for f in os.listdir(src) if f.endswith('.mp4'))
index = []
W = 300
for k, f in enumerate(files, 1):
    path = os.path.join(src, f)
    dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path], capture_output=True, text=True).stdout.strip() or 0)
    tiles = []
    with tempfile.TemporaryDirectory() as tmp:
        for i in range(n):
            t = dur * (i + 0.5) / n
            jpg = os.path.join(tmp, f'{i}.jpg')
            subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-ss', f'{t:.2f}', '-i', path, '-frames:v', '1', '-vf', f'scale={W}:-2', '-q:v', '3', jpg], check=False)
            if os.path.exists(jpg):
                tiles.append((t, Image.open(jpg).convert('RGB')))
    if not tiles:
        continue
    th = tiles[0][1].height
    cols = 3
    rows = (len(tiles) + cols - 1) // cols
    sheet = Image.new('RGB', (cols * W + (cols + 1) * 6, rows * (th + 6) + 6), (40, 40, 40))
    d = ImageDraw.Draw(sheet)
    for i, (t, im) in enumerate(tiles):
        x, y = 6 + (i % cols) * (W + 6), 6 + (i // cols) * (th + 6)
        sheet.paste(im, (x, y))
        d.rectangle([x, y, x + 44, y + 18], fill=(0, 0, 0))
        d.text((x + 4, y + 3), f'{t:.0f}s', fill=(255, 255, 0))
    name = f'{k:02d}.jpg'
    sheet.save(os.path.join(out, name), quality=82)
    index.append({'n': k, 'file': f, 'sheet': name, 'secs': round(dur, 1)})
    print(k, f[:60], flush=True)
json.dump(index, open(os.path.join(out, 'index.json'), 'w'), ensure_ascii=False, indent=1)
print('SHEETS DONE')
