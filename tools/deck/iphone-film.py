# Puts a film of the app in the same drawn iPhone as iphone-frame.py, so a film in a deck is a whole phone too and can
# never be stretched. The film must be 402x874 points (804x1748) with an iPhone 17 Pro's safe areas (59 top, 34 foot).
#   python3 tools/deck/iphone-film.py FILM.mp4 OUT.mp4 [SLIDE_COLOUR] [WIDTH]
# SLIDE_COLOUR is the colour of the slide behind it (default FAFAF7); WIDTH the whole phone's width in pixels (default 640).
# Beside OUT.mp4 it writes OUT.png, the film's middle frame in the phone, for the slide's still.
import os, subprocess, sys, importlib.util
import cv2, numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location('iphone_frame', os.path.join(HERE, 'iphone-frame.py'))
fr = importlib.util.module_from_spec(spec); spec.loader.exec_module(fr)

def layers():
    """the empty phone, the shape of its screen and the clock and signal, as three pictures of one size"""
    white = Image.new('RGB', (804, 1748), (255, 255, 255))
    html = fr.page_html('', 'pro', white)
    shots = {}
    with sync_playwright() as p:
        b = p.chromium.launch()
        pg = b.new_page(viewport={'width': 600, 'height': 1000}, device_scale_factor=2)
        for name, css in {
            'body': '.scr{visibility:hidden}',
            'shape': '.body,.btn{visibility:hidden}.scr>*{display:none!important}',
            'bar': '.body,.btn{visibility:hidden}.scr{background:transparent!important}.scr img{display:none!important}',
        }.items():
            pg.set_content(html.replace('</style>', css + '</style>'))
            pg.wait_for_timeout(150)
            shots[name] = cv2.imdecode(np.frombuffer(pg.locator('.wrap').screenshot(omit_background=True), np.uint8), cv2.IMREAD_UNCHANGED)
        b.close()
    return shots

def main(film, out, colour='FAFAF7', width=640):
    width = int(width) // 2 * 2
    L = layers()
    H, W = L['body'].shape[:2]
    back = np.full((H, W, 3), [int(colour[i:i+2], 16) for i in (4, 2, 0)], np.uint8)
    def over(under, layer):
        a = layer[:, :, 3:4].astype(np.float32) / 255
        return (under * (1 - a) + layer[:, :, :3] * a).astype(np.uint8)
    base = over(back, L['body'])
    shape = L['shape'][:, :, 3]
    ys, xs = np.where(shape > 127)
    y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    m = (shape[y0:y1, x0:x1, None].astype(np.uint16))
    bar = L['bar'][y0:y1, x0:x1]
    ba = bar[:, :, 3:4].astype(np.uint16)
    height = round(H * width / W / 2) * 2
    cap = cv2.VideoCapture(film)
    fps = cap.get(cv2.CAP_PROP_FPS) or 30
    n = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
    fw, fh = int(cap.get(3)), int(cap.get(4))
    if abs(fw / fh - 804 / 1748) > .0015: sys.exit(f'{film} is {fw}x{fh}: film it at 804x1748, or the phone would be stretched')
    enc = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{width}x{height}', '-r', str(fps),
        '-i', '-', '-an', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '21', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out], stdin=subprocess.PIPE)
    under = base[y0:y1, x0:x1].astype(np.uint16)
    k = 0
    while True:
        ok, f = cap.read()
        if not ok: break
        f = cv2.resize(f, (x1 - x0, y1 - y0), interpolation=cv2.INTER_AREA).astype(np.uint16)
        s = (under * (255 - m) + f * m) // 255
        s = (s * (255 - ba) + bar[:, :, :3].astype(np.uint16) * ba) // 255
        whole = base.copy(); whole[y0:y1, x0:x1] = s.astype(np.uint8)
        small = cv2.resize(whole, (width, height), interpolation=cv2.INTER_AREA)
        enc.stdin.write(small.tobytes())
        if k == n // 2: cv2.imwrite(os.path.splitext(out)[0] + '.png', small)
        k += 1
    enc.stdin.close(); enc.wait()
    print(os.path.basename(out), f'{width}x{height}', f'{k} frames', f'{k / fps:.1f} s', f'{os.path.getsize(out) / 1e6:.2f} MB', 'shape', round(height / width, 4))

if __name__ == '__main__':
    main(*sys.argv[1:])
