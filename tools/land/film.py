#!/usr/bin/env python3
"""Films the landing screen, frame by frame (22 and 23 December 2026): smooth however slow the machine is, because the page's clock and
every movement on it are moved on by hand.

  python3 tools/land/film.py OUT.mp4 [--dist=dist] [--secs=36] [--from=0] [--size=402x874] [--fps=60]
  python3 tools/land/film.py OUT.png --sheet     whole changes, sixteen moments of each, one change to a row
      --at=0,1,2     the changes to look at (0 is from the first app to the second); --engine=webkit for Safari's engine; --dark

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
  for (const a of document.getAnimations()) { if (a.playState === 'finished' || (a.__own && !a.__go)) continue; if (!window.__had.has(a)) { window.__had.add(a); a.pause(); a.currentTime = a.currentTime || 0; }
    const end = a.effect.getComputedTiming().endTime, t = (a.currentTime || 0) + ms; if (t >= end) a.finish(); else a.currentTime = t; } }"""
# A movement of our own script waits for us from its first moment, and starts only when the page says so.
OWN = """(() => { const go = Element.prototype.animate, play = Animation.prototype.play;
  Element.prototype.animate = function (...a) { const x = go.apply(this, a); x.pause(); x.currentTime = 0; x.__own = true; return x };
  Animation.prototype.play = function () { if (this.__own) this.__go = true; else play.call(this) } })()"""


class Page:
    def __init__(self, pw, size=(402, 874), top=59, foot=34, dark=False, extra='', dpr=2, calm=False, block='', engine='chrome', script='', land='3'):
        self.got = []  # every picture and page it asked for
        self.b = pw.webkit.launch() if engine == 'webkit' else pw.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--force-color-profile=srgb', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'])
        c = self.b.new_context(viewport={'width': size[0], 'height': size[1]}, device_scale_factor=dpr, has_touch=True, is_mobile=True, color_scheme='dark' if dark else 'light', reduced_motion='reduce' if calm else 'no-preference', locale='en-GB')
        c.add_init_script(OWN + ';' + script)
        p = self.p = c.new_page()
        p.on('request', lambda r: self.got.append(r.url))
        if engine != 'webkit':  # Safari's engine has no such wish here: there it is a page in the browser, with no clock over it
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
        p.goto(f'http://127.0.0.1:{PORT}/index.html?i=test5&land={land}{extra}')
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
        read = "() => document.querySelector('.ld-app.is-on').dataset.app"
        was = self.p.evaluate(read)  # an app lands a moment after its change has ended, so also between two looks
        for _ in range(4000):
            self.on(16)
            now = self.p.evaluate(read)
            if now != was and now == key:
                return
            was = now
            if self.p.evaluate("() => !!document.querySelector('.ld-over.is-on')"):
                self.p.wait_for_timeout(5)
        raise SystemExit('never opened: ' + key)


KEYS = re.findall(r"^  app\('(\w+)'", open(os.path.join(ROOT, 'src', 'pieces', 'land', 'apps.ts'), encoding='utf-8').read(), re.M)
LENGTH = 940


def main():
    from playwright.sync_api import sync_playwright

    out = ARGS[0]
    httpd = serve(pathlib.Path(OPT.get('dist', os.path.join(ROOT, 'dist'))), PORT)
    w, h = (int(x) for x in OPT.get('size', '402x874').split('x'))
    big = h > 700
    fps = int(OPT.get('fps', 60))
    with sync_playwright() as pw:
        ats = [int(x) for x in OPT.get('at', '0').split(',')]
        s = Page(pw, (w, h), 59 if big else 0, 34 if big else 0, dark='dark' in OPT, dpr=1 if 'sheet' in OPT else 2, engine=OPT.get('engine', 'chrome'), extra=f'&from={KEYS[ats[0]]}')
        if 'sheet' in OPT:
            import io
            from PIL import Image
            rows = []
            for at in ats:
                if s.p.evaluate("() => document.querySelector('.ld-app.is-on').dataset.app") != KEYS[at]:
                    s.open(KEYS[at])
                n = 0
                while not s.p.evaluate("() => document.getAnimations().some((a) => a.__go)"):
                    s.on(20)
                    s.p.wait_for_timeout(6)
                    n += 1
                    if n > 400:
                        raise SystemExit('no change came')
                ims = []
                for i in range(16):
                    ims.append(Image.open(io.BytesIO(s.p.screenshot())).convert('RGB').crop((0, 0, w, round(h * 0.86))))
                    s.on(LENGTH // 15)
                    s.p.wait_for_timeout(10)
                rows.append(ims)
            k = float(OPT.get('scale', 0.5))
            ww, hh = round(ims[0].width * k), round(ims[0].height * k)
            sheet = Image.new('RGB', ((ww + 5) * 8, (hh + 5) * 2 * len(rows)), '#8a8a8a')
            for r, ims in enumerate(rows):
                for i, im in enumerate(ims):
                    sheet.paste(im.resize((ww, hh), Image.LANCZOS), ((i % 8) * (ww + 5), (r * 2 + i // 8) * (hh + 5)))
            sheet.save(out)
        else:
            if OPT.get('from', '0') != '0':
                s.open(KEYS[int(OPT['from'])])
            enc = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', str(fps), '-i', '-', '-an', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '16', '-pix_fmt', 'yuv420p', out], stdin=subprocess.PIPE)
            due = said = 0.0
            for _ in range(round(float(OPT.get('secs', 36)) * fps)):
                enc.stdin.write(s.p.screenshot(type='jpeg', quality=95))
                due += 1000 / fps
                ms = round(due - said)
                said += ms
                s.on(ms)
                s.p.wait_for_timeout(3)
            enc.stdin.close()
            enc.wait()
        s.b.close()
    httpd.shutdown()


if __name__ == '__main__':
    main()
