#!/usr/bin/env python3
"""Films the posters of Make another (scenes.js), one frame at a time: public/posters/<idea>.webp, the still, and <idea>.mp4, four seconds that end
where they began, both 744 by 990, which is the card's size on an iPhone's screen.

  python3 tools/posters/record.py [IDEA ...]          films them
      --look=FILE.png      only a sheet of the stills (--at=SECONDS for another moment, --card with the card's own dusk, name and plus on them)

Movement is Motion's (motion 15.0.3, MIT), stopped and stepped by hand, so a film is smooth however busy the machine is. Needs Playwright and ffmpeg."""
import functools, http.server, io, json, os, re, subprocess, sys, threading

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
OUT = os.path.join(ROOT, 'public', 'posters')
ARGS = [a for a in sys.argv[1:] if not a.startswith('--')]
OPT = dict(a[2:].split('=', 1) if '=' in a else (a[2:], '1') for a in sys.argv[1:] if a.startswith('--'))
PORT = int(os.environ.get('PORT', '9515'))
FPS, SECS = 30, 4
CARD = '#card{position:absolute;left:0;top:0;width:248px;height:330px;color:#fff}' + ''.join(re.findall(r'^\.lb-(?:dusk|title|plus)[^\n]*', open(os.path.join(ROOT, 'src', 'lib2.css'), encoding='utf-8').read(), re.M)).replace('var(--h-brandf)', 'Inter,system-ui')
NAMES = {m[0]: m[1][0].upper() + m[1][1:] for m in re.findall(r"key: '([\w-]+)'[^\n]*? words: '([^']+)'", open(os.path.join(ROOT, 'src', 'lib', 'ideas.ts'), encoding='utf-8').read())}


class Site(http.server.BaseHTTPRequestHandler):
    def log_message(self, *a): pass

    def do_GET(self):
        f = {'/': ('stage.html', 'text/html'), '/scenes.js': ('scenes.js', 'text/javascript')}.get(self.path)
        if self.path == '/motion.js': body, kind = open(os.path.join(ROOT, 'node_modules/motion/dist/motion.js'), 'rb').read(), 'text/javascript'
        elif re.fullmatch(r'/objects/[\w-]+\.webp', self.path): body, kind = open(os.path.join(HERE, self.path[1:]), 'rb').read(), 'image/webp'
        elif f: body, kind = open(os.path.join(HERE, f[0]), 'rb').read(), f[1]
        else: return self.send_error(404)
        self.send_response(200)
        self.send_header('Content-Type', kind + '; charset=utf-8')
        self.end_headers()
        self.wfile.write(body)


def main():
    from PIL import Image
    from playwright.sync_api import sync_playwright
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', PORT), Site)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    with sync_playwright() as pw:
        b = pw.chromium.launch(args=['--no-sandbox', '--force-color-profile=srgb'])
        p = b.new_page(viewport={'width': 248, 'height': 330}, device_scale_factor=1 if OPT.get('look') and not OPT.get('big') else 3)
        p.on('pageerror', lambda e: print('ERROR', str(e)[:300]))
        p.goto(f'http://127.0.0.1:{PORT}/')
        keys = ARGS or p.evaluate('() => Object.keys(SCENES)')
        if OPT.get('look'):
            ims = []
            for k in keys:
                try: p.evaluate('([k, t]) => { show(k); at(t); }', [k, float(OPT.get('at', 0))]); p.wait_for_load_state('networkidle')
                except Exception as e: print(k, str(e)[:200])
                if OPT.get('card'): p.evaluate('([c, w]) => { let e = document.querySelector("#card"); if (!e) { e = document.createElement("div"); e.id = "card"; document.body.append(e); const s = document.createElement("style"); s.textContent = c; document.head.append(s); } e.innerHTML = `<div class="lb-dusk"></div><div class="lb-title">${w}</div><div class="lb-plus"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg></div>`; }', [CARD, NAMES.get(k, k)])
                ims.append(Image.open(io.BytesIO(p.screenshot())).convert('RGB'))
            cols, (w, h) = int(OPT.get('cols', 10)), ims[0].size
            s = Image.new('RGB', (cols * (w + 8), (len(ims) + cols - 1) // cols * (h + 8)), (247, 247, 248))
            for i, im in enumerate(ims): s.paste(im, (i % cols * (w + 8), i // cols * (h + 8)))
            s.save(OPT['look'])
            return
        os.makedirs(OUT, exist_ok=True)
        total = 0
        for k in keys:
            p.evaluate('(k) => show(k)', k)
            p.wait_for_function("() => performance.getEntriesByType('resource').length && document.querySelectorAll('image').length")
            p.wait_for_load_state('networkidle')
            if OPT.get('stills'):
                Image.open(io.BytesIO(p.screenshot())).convert('RGB').save(os.path.join(OUT, k + '.webp'), 'WEBP', quality=85, method=6)
                continue
            enc = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', str(FPS), '-c:v', 'mjpeg', '-i', '-', '-vf', 'scale=744:990:out_color_matrix=bt709:out_range=tv,format=yuv420p', '-c:v', 'libx264',
                                    '-profile:v', 'high', '-preset', 'slow', '-tune', 'animation', '-crf', OPT.get('crf', '19'), '-g', '120', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', '-an', '-movflags', '+faststart', os.path.join(OUT, k + '.mp4')], stdin=subprocess.PIPE)
            for i in range(FPS * SECS):
                p.evaluate('(t) => at(t)', i / FPS)
                enc.stdin.write(p.screenshot(type='jpeg', quality=98))
                if i == 0: Image.open(io.BytesIO(p.screenshot())).convert('RGB').save(os.path.join(OUT, k + '.webp'), 'WEBP', quality=85, method=6)
            enc.stdin.close()
            enc.wait()
            a, c = (os.path.getsize(os.path.join(OUT, k + e)) for e in ('.webp', '.mp4'))
            total += a + c
            print(f'{k}: {a // 1000} + {c // 1000} KB', flush=True)
        print(f'{len(keys)} posters, {total / 1e6:.2f} MB')
        b.close()


if __name__ == '__main__':
    main()
