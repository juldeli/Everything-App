# Puts each screenshot in a drawn iPhone built from Apple's published measurements:
#   iPhone 17 Pro: body 71.9 x 150.0 mm, screen 2622x1206 px at 460 ppi (66.59 x 144.78 mm, 402x874 pt),
#   iPhone SE (3rd gen): body 67.3 x 138.4 mm, screen 1334x750 px at 326 ppi (58.44 x 103.94 mm, 375x667 pt).
import os, sys, base64, io
from PIL import Image
from playwright.sync_api import sync_playwright

PRO = dict(sw=402, sh=874, mm=402/66.59, bw=71.9, bh=150.0, sr=62)
SE = dict(sw=375, sh=667, mm=375/58.44, bw=67.3, bh=138.4, sr=0)

def lum(im, box):
    # mean relative luminance of a box (x0,y0,x1,y1 in points, 2x image)
    x0, y0, x1, y1 = [int(v*2) for v in box]
    px = im.crop((x0, y0, x1, y1)).convert('RGB').resize((16, 4))
    vals = []
    for r, g, b in px.getdata():
        c = [v/255 for v in (r, g, b)]
        c = [v/12.92 if v <= 0.04045 else ((v+0.055)/1.055)**2.4 for v in c]
        vals.append(0.2126*c[0] + 0.7152*c[1] + 0.0722*c[2])
    return sum(vals)/len(vals)

SIGNAL = '<svg width="18" height="12" viewBox="0 0 18 12"><rect x="0" y="7.6" width="3.2" height="4.4" rx="1"/><rect x="4.8" y="5.4" width="3.2" height="6.6" rx="1"/><rect x="9.6" y="2.9" width="3.2" height="9.1" rx="1"/><rect x="14.4" y="0" width="3.2" height="12" rx="1"/></svg>'
WIFI = '<svg width="16" height="12" viewBox="0 0 16 12"><path d="M8 2.4c2.3 0 4.4.9 6 2.4l1.2-1.3C13.3 1.6 10.8.5 8 .5S2.7 1.6.8 3.5L2 4.8c1.6-1.5 3.7-2.4 6-2.4zm0 3.6c1.3 0 2.5.5 3.4 1.3l1.2-1.3C11.4 4.9 9.8 4.2 8 4.2s-3.4.7-4.6 1.8l1.2 1.3c.9-.8 2.1-1.3 3.4-1.3zm0 3.6c.4 0 .8.2 1.1.4L8 11.5 6.9 10c.3-.2.7-.4 1.1-.4z"/></svg>'
def battery(w=25, h=12):
    return (f'<svg width="{w+3}" height="{h}" viewBox="0 0 {w+3} {h}">'
            f'<rect x=".5" y=".5" width="{w-1}" height="{h-1}" rx="3.4" fill="none" stroke="currentColor" stroke-opacity=".38"/>'
            f'<rect x="2.2" y="2.2" width="{w-4.4}" height="{h-4.4}" rx="2"/>'
            f'<path d="M{w+.8} {h/2-2}v4c.9-.3 1.5-1.1 1.5-2s-.6-1.7-1.5-2z" fill-opacity=".45"/></svg>')

def page_html(img_b64, dev, im):
    d = PRO if dev == 'pro' else SE
    k = d['mm']
    BW, BH = d['bw']*k, d['bh']*k
    sw, sh = d['sw'], d['sh']
    sx = (BW - sw)/2
    if dev == 'pro':
        sy = (BH - sh)/2
        top_l = lum(im, (12, 14, 128, 46)) * 0.5 + lum(im, (276, 14, 392, 46)) * 0.5
        bot_l = lum(im, (120, sh-24, 282, sh-2))
        ink = '#fff' if top_l < 0.42 else '#000'
        hink = 'rgba(255,255,255,.92)' if bot_l < 0.42 else 'rgba(0,0,0,.88)'
        br = d['sr'] + sx
        island_w, island_h, island_t = 125, 36.7, 11
        il = (sw - island_w)/2
        status = f'''
          <div class="isl" style="left:{il}px;top:{island_t}px;width:{island_w}px;height:{island_h}px"></div>
          <div class="ear" style="left:0;width:{il}px;top:{island_t}px;height:{island_h}px;color:{ink};padding-left:10px"><span class="time">9:41</span></div>
          <div class="ear" style="left:{il+island_w}px;width:{sw-il-island_w}px;top:{island_t}px;height:{island_h}px;color:{ink};gap:6px;padding-right:6px">{SIGNAL}{WIFI}{battery()}</div>
          <div class="home" style="background:{hink}"></div>'''
        buttons = [('l', .150, .186), ('l', .232, .298), ('l', .318, .384), ('r', .246, .356)]
        glass = f'<div class="glass" style="inset:6.5px;border-radius:{br-6.5}px"></div>'
        extra = ''
    else:
        sy = (BH - sh)/2
        top_l = lum(im, (4, 2, 371, 18))
        ink = '#fff' if top_l < 0.42 else '#000'
        br = 60
        status = f'''
          <div class="ear" style="left:6px;width:80px;top:0;height:20px;color:{ink};justify-content:flex-start;gap:4px;transform:scale(.72);transform-origin:left center">{SIGNAL}{WIFI}</div>
          <div class="ear" style="left:0;width:{sw}px;top:0;height:20px;color:{ink}"><span class="time" style="font-size:12px;letter-spacing:0">9:41</span></div>
          <div class="ear" style="right:6px;width:60px;top:0;height:20px;color:{ink};justify-content:flex-end;transform:scale(.8);transform-origin:right center">{battery()}</div>'''
        buttons = [('l', .108, .138), ('l', .183, .245), ('l', .268, .330), ('r', .183, .262)]
        glass = f'<div class="glass" style="inset:4px;border-radius:{br-4}px"></div>'
        cy = sy + sh + (BH - sy - sh)/2
        extra = (f'<div class="hb" style="left:{BW/2-35.3}px;top:{cy-35.3}px"></div>'
                 f'<div class="ep" style="left:{BW/2-32}px;top:{sy/2-4.8}px"></div>'
                 f'<div class="cam" style="left:{BW/2-62}px;top:{sy/2-5.5}px"></div>'
                 f'<div class="prox" style="left:{BW/2-2.5}px;top:{sy/2-22}px"></div>')
    btn = ''
    for side, a, b in buttons:
        x = -2.6 if side == 'l' else BW - 0.4
        btn += f'<div class="btn" style="left:{x+3}px;top:{a*BH}px;height:{(b-a)*BH}px"></div>'
    return f'''<!doctype html><html><head><style>
      html,body{{margin:0;background:transparent}}
      .wrap{{position:relative;width:{BW+6}px;height:{BH}px}}
      .body{{position:absolute;left:3px;top:0;width:{BW}px;height:{BH}px;border-radius:{br}px;
        background:linear-gradient(135deg,#5b5b60 0%,#2a2a2d 18%,#3c3c40 50%,#232326 82%,#55555a 100%);
        box-shadow:inset 0 0 0 1px rgba(255,255,255,.10)}}
      .glass{{position:absolute;background:#050506;box-shadow:inset 0 0 0 1px rgba(255,255,255,.05)}}
      .scr{{position:absolute;left:{sx+3}px;top:{sy}px;width:{sw}px;height:{sh}px;border-radius:{d['sr']}px;overflow:hidden;background:#000}}
      .scr img{{display:block;width:{sw}px;height:{sh}px}}
      .isl{{position:absolute;background:#000;border-radius:20px}}
      .ear{{position:absolute;display:flex;align-items:center;justify-content:center;box-sizing:border-box}}
      .ear svg{{fill:currentColor;display:block}}
      .time{{font:600 17px/1 Inter,system-ui,sans-serif;letter-spacing:-.2px}}
      .home{{position:absolute;left:{sw/2-70}px;bottom:8px;width:140px;height:5px;border-radius:3px}}
      .btn{{position:absolute;width:3.4px;border-radius:2px;background:linear-gradient(90deg,#2a2a2d,#58585d,#2a2a2d)}}
      .hb{{position:absolute;width:70.6px;height:70.6px;border-radius:50%;box-sizing:border-box;border:2.4px solid #2c2c2f;background:#060607}}
      .ep{{position:absolute;width:64px;height:9.6px;border-radius:5px;background:#18181b;box-shadow:inset 0 0 0 1px #2a2a2e}}
      .cam{{position:absolute;width:11px;height:11px;border-radius:50%;background:radial-gradient(circle at 40% 40%,#2b3550 0,#0c0f18 60%)}}
      .prox{{position:absolute;width:5px;height:5px;border-radius:50%;background:#141418}}
    </style></head><body><div class="wrap">{btn}<div class="body">{glass}{extra}</div>
      <div class="scr"><img src="data:image/png;base64,{img_b64}">{status}</div></div></body></html>'''

def frame(paths, outdir):
    with sync_playwright() as p:
        b = p.chromium.launch()
        pg = b.new_page(viewport={'width': 600, 'height': 1000}, device_scale_factor=2)
        for src in paths:
            im = Image.open(src)
            w, h = im.size
            dev = 'pro' if (w, h) == (804, 1748) else 'se' if (w, h) == (750, 1334) else None
            if not dev: print('skip', src, im.size); continue
            b64 = base64.b64encode(open(src, 'rb').read()).decode()
            pg.set_content(page_html(b64, dev, im))
            pg.wait_for_timeout(150)
            name = src.split('/')[-1]
            out = os.path.join(outdir, name)
            pg.locator('.wrap').screenshot(path=out, omit_background=True)
            fw, fh = Image.open(out).size
            print(name, dev, (fw, fh), round(fh/fw, 4))
        b.close()

if __name__ == '__main__' and sys.argv[1:2] != ['--check']:
    frame(sys.argv[2:], sys.argv[1])


# ---- The check (Julian, 20 Dec 2026, by voice: "look up what an iPhone looks like and make
# sure you fit in the parameters"). Run before any picture of an app screen goes into a deck:
#   python3 tools/deck/iphone-frame.py --check DIR_OR_FILES...
# It fails on a bare phone screenshot (a tall picture with square, filled corners), which a
# deck shows as a long card, not a phone. Put it in a phone with this file first.
def check(paths):
    import glob, os
    files = []
    for p in paths:
        files += sorted(glob.glob(os.path.join(p, '*'))) if os.path.isdir(p) else [p]
    bad = 0
    for f in files:
        if not f.lower().endswith(('.png', '.webp', '.jpg', '.jpeg')): continue
        im = Image.open(f).convert('RGBA')
        w, h = im.size
        if not (1.6 <= h / w <= 2.4): continue
        al = im.split()[-1]
        corners = [al.getpixel((1, 1)), al.getpixel((w - 2, 1)), al.getpixel((1, h - 2)), al.getpixel((w - 2, h - 2))]
        if min(corners) > 200:
            bad += 1
            print(f'NOT A PHONE: {f} ({w}x{h}) is a bare screen. Frame it: python3 tools/deck/iphone-frame.py OUTDIR {f}')
    print(f'{len(files)} pictures, {bad} bare screens')
    return bad

if __name__ == '__main__' and len(sys.argv) > 1 and sys.argv[1] == '--check':
    sys.exit(1 if check(sys.argv[2:]) else 0)
