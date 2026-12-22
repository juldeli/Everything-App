#!/usr/bin/env python3
"""Films the landing screen, frame by frame (22 December 2026): smooth however slow the machine is, because the page's clock and
every movement on it are moved on by hand.

  python3 tools/land/film.py STYLE OUT.mp4 [--dist=dist] [--secs=12] [--from=0] [--size=402x874] [--fps=60]
  python3 tools/land/film.py STYLE OUT.png --sheet     one change, sixteen moments of it, side by side
      --at=N   the change to look at (0 is from the first app to the second)

The film is 402 by 874 points with an iPhone 17 Pro's safe areas: put it in the drawn phone with tools/deck/iphone-film.py. Every server is stood in for. PORT (9131) is the port it uses."""
import json, os, pathlib, re, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, os.path.join(ROOT, 'tools', 'loops'))
from serve import serve  # noqa: E402

ARGS = [a for a in sys.argv[1:] if not a.startswith('--')]
OPT = dict(a[2:].split('=', 1) if '=' in a else (a[2:], '1') for a in sys.argv[1:] if a.startswith('--'))
PORT = int(os.environ.get('PORT', '9131'))

STEP = """(ms) => { window.__had = window.__had || new WeakSet();
  for (const a of document.getAnimations()) { if (a.playState === 'finished') continue; if (!window.__had.has(a)) { window.__had.add(a); a.pause(); a.currentTime = a.currentTime || 0; }
    const end = a.effect.getComputedTiming().endTime, t = (a.currentTime || 0) + ms; if (t >= end) a.finish(); else a.currentTime = t; } }"""


class Page:
    def __init__(self, pw, style, size=(402, 874), top=59, foot=34, dark=False, extra='', dpr=2, calm=False, nogl=False, block=''):
        # Chrome's software drawing stands in for a graphics chip (style 2).
        self.b = pw.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--force-color-profile=srgb', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'])
        c = self.b.new_context(viewport={'width': size[0], 'height': size[1]}, device_scale_factor=dpr, has_touch=True, is_mobile=True, color_scheme='dark' if dark else 'light', reduced_motion='reduce' if calm else 'no-preference', locale='en-GB')
        # A movement our own script starts waits for us from its first moment, or it would run on in real time until the next step.
        c.add_init_script("const go = Element.prototype.animate; Element.prototype.animate = function (...a) { const x = go.apply(this, a); x.pause(); x.currentTime = 0; return x }")
        if nogl:
            c.add_init_script("const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (k, ...a) { return /webgl/.test(k) ? null : g.call(this, k, ...a) }")
        p = self.p = c.new_page()
        c.new_cdp_session(p).send('Emulation.setSafeAreaInsetsOverride', {'insets': {'top': top, 'bottom': foot, 'left': 0, 'right': 0}})
        p.on('pageerror', lambda e: print('ERROR', str(e)[:300]))
        p.on('console', lambda m: print('says', m.text[:300]) if m.type == 'error' else None)
        ok = lambda r, body: r.fulfill(status=200, content_type='application/json', headers={'access-control-allow-origin': '*'}, body=body)
        p.route('**/*posthog.com/**', lambda r: ok(r, '{}'))
        p.route('**/functions/v1/**', lambda r: ok(r, '{"ok":true,"key":true,"ai":true}'))
        p.route(re.compile(r'.*/functions/v1/make(-[a-d])?$'), lambda r: r.fulfill(status=400, content_type='application/json', headers={'access-control-allow-origin': '*'}, body='{"ok":false,"why":"bad_request"}'))
        if block:
            p.route(block, lambda r: r.abort())
        p.clock.install(time=1_766_400_000)
        p.goto(f'http://127.0.0.1:{PORT}/index.html?i=test5&land={style}{extra}')
        p.wait_for_selector('.ld-app.is-on')
        p.wait_for_function("() => [...document.images].every((i) => i.complete)")
        p.evaluate('() => document.fonts.ready.then(() => 1)')
        p.clock.pause_at(1_766_400_030)
        p.wait_for_timeout(150)

    def on(self, ms):
        self.p.clock.run_for(ms)
        self.p.evaluate(STEP, ms)

    def open(self, key):
        """On to the moment an app has just opened."""
        for _ in range(4000):
            was = self.p.evaluate("() => document.querySelector('.ld-app.is-on').dataset.app")
            self.on(16)
            now = self.p.evaluate("() => document.querySelector('.ld-app.is-on').dataset.app")
            if now != was and now == key:
                return
            if self.p.evaluate("() => !!document.querySelector('.ld-over.is-on')"):
                self.p.wait_for_timeout(5)
        raise SystemExit('never opened: ' + key)


KEYS = ['workouts', 'flashcards', 'split', 'cat']


def main():
    from playwright.sync_api import sync_playwright

    style, out = ARGS
    httpd = serve(pathlib.Path(OPT.get('dist', os.path.join(ROOT, 'dist'))), PORT)
    w, h = (int(x) for x in OPT.get('size', '402x874').split('x'))
    big = h > 700
    fps = int(OPT.get('fps', 60))
    with sync_playwright() as pw:
        s = Page(pw, style, (w, h), 59 if big else 0, 34 if big else 0, dark='dark' in OPT, dpr=1 if 'sheet' in OPT else 2)
        if 'sheet' in OPT:
            import io
            from PIL import Image
            s.open(KEYS[int(OPT.get('at', 0))])
            n = 0
            while not s.p.evaluate("() => !!document.querySelector('.ld-over.is-on')"):
                s.on(20)
                s.p.wait_for_timeout(10)
                n += 1
                if n > 400:
                    raise SystemExit('no change came')
            ims = []
            for i in range(16):
                ims.append(Image.open(io.BytesIO(s.p.screenshot())))
                s.on(62)
                s.p.wait_for_timeout(20)
            k = 0.62
            ww, hh = round(w * k), round(h * k)
            sheet = Image.new('RGB', ((ww + 6) * 8, (hh + 6) * 2), '#8a8a8a')
            for i, im in enumerate(ims):
                sheet.paste(im.convert('RGB').resize((ww, hh)), ((i % 8) * (ww + 6), (i // 8) * (hh + 6)))
            sheet.save(out)
        else:
            s.open(KEYS[int(OPT.get('from', 0))])
            enc = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', str(fps), '-i', '-', '-an', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '16', '-pix_fmt', 'yuv420p', out], stdin=subprocess.PIPE)
            due = said = 0.0
            shot = lambda: enc.stdin.write(s.p.screenshot(type='jpeg', quality=95))

            def go(secs):
                nonlocal due, said
                for _ in range(round(secs * fps)):
                    shot()
                    due += 1000 / fps
                    ms = round(due - said)
                    said += ms
                    was = s.p.evaluate("() => !!document.querySelector('.ld-over.is-on')")
                    s.on(ms)
                    if not was:
                        s.p.wait_for_timeout(4)

            go(float(OPT.get('secs', 12)))
            enc.stdin.close()
            enc.wait()
        s.b.close()
    httpd.shutdown()


if __name__ == '__main__':
    main()
