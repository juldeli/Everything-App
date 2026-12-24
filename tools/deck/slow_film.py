"""Films of our screens for a deck, smooth however slow this machine is (24 December 2026): the page's whole time runs K times slower (its clock,
its timers, every animation the browser runs by itself, view transitions too) while pictures are taken at their own pace, and the film is
played back at its true speed. It shows how something moves, never how fast a phone draws it.

    f = Slow(playwright, 'name', out_dir); f.p is the page (open and set up what is wanted), f.on(); f.wait(1.2); f.tap(selector, nth, 0.9); f.save()"""
import pathlib, subprocess, time

K, FPS = 7, 30
CLOCK = """(() => { if (window.__slow) return; const K = %d; let on = 0, p0 = 0, d0 = 0, base = 0; const pn = performance.now.bind(performance), dn = Date.now, D = Date, st = window.setTimeout.bind(window), raf = window.requestAnimationFrame.bind(window);
  const now = () => on ? p0 + (pn() - p0) / K : pn(); window.__slow = (v) => { if (v && !on) { p0 = pn(); d0 = dn(); on = 1; } };
  performance.now = now; Date.now = () => on ? d0 + (dn() - d0) / K : dn();
  window.setTimeout = (f, ms, ...a) => st(f, (ms || 0) * (on ? K : 1), ...a);
  window.requestAnimationFrame = (f) => raf(() => f(now()));
  addEventListener('message', (e) => { if (e.data && e.data.__slow) window.__slow(1); }, true);
  if (parent !== window) try { parent.postMessage({ __slowask: 1 }, '*'); } catch (x) {}
  addEventListener('message', (e) => { if (e.data && e.data.__slowask && on) e.source.postMessage({ __slow: 1 }, '*'); }, true);
})()""" % K
DOT = """(x, y, k) => { const d = document.createElement('i'); d.style.cssText = `position:fixed;left:${x - 22}px;top:${y - 22}px;width:44px;height:44px;border-radius:50%;background:rgba(60,60,67,.34);box-shadow:0 0 0 1px rgba(255,255,255,.5);z-index:2147483647;pointer-events:none`; document.documentElement.append(d); d.animate([{ opacity: 0, transform: 'scale(1.5)' }, { opacity: 1, transform: 'scale(1)', offset: .35 }, { opacity: 1, transform: 'scale(.86)', offset: .6 }, { opacity: 0, transform: 'scale(1.1)' }], { duration: 520 }).onfinish = () => d.remove(); }"""


class Slow:
    def __init__(self, pw, name, out, size=(402, 874)):
        self.name, self.out = name, pathlib.Path(out)
        self.dir = pathlib.Path('/tmp/slow-film') / name
        self.dir.mkdir(parents=True, exist_ok=True)
        for f in self.dir.iterdir(): f.unlink()
        self.b = pw.chromium.launch(args=['--disable-features=IsolateSandboxedIframes', '--hide-scrollbars'])
        self.size, self.n, self.going, self.t0 = size, 0, False, 0
        self.out.mkdir(parents=True, exist_ok=True)

    def new_context(self, **k):  # stands in for a browser, so that a test's own phone can be made from it
        k.update(viewport={'width': self.size[0], 'height': self.size[1]}, device_scale_factor=2, has_touch=True, is_mobile=True)
        self.ctx = self.b.new_context(**k)
        self.ctx.add_init_script(CLOCK)
        self.ctx.add_init_script("Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => undefined })")
        return self.ctx

    def on(self, page):
        self.p = page
        self.cdp = self.ctx.new_cdp_session(page)
        self.cdp.send('Animation.enable')
        self.cdp.send('Animation.setPlaybackRate', {'playbackRate': 1 / K})
        for f in page.frames:
            try: f.evaluate('() => window.__slow && window.__slow(1)')
            except Exception: pass
        self.t0, self.going = time.time(), True

    def wait(self, seconds):
        end = self.n + round(seconds * FPS)
        while self.n < end:
            due = self.t0 + self.n * K / FPS
            late = time.time() - due
            if late < 0: self.p.wait_for_timeout(-late * 1000)
            self.p.screenshot(path=str(self.dir / f'{self.n:05d}.jpg'), type='jpeg', quality=92)
            self.n += 1
            if late > K / FPS * 1.5: self.t0 += late  # a slow picture: the film waits, the page has gone on by a hair

    def tap(self, sel, nth=0, after=1.0):
        r = self.p.locator(sel).nth(nth).bounding_box()
        x, y = r['x'] + r['width'] / 2, r['y'] + r['height'] / 2
        self.p.evaluate(f'([x, y]) => ({DOT})(x, y)', [x, y])
        self.wait(.3)
        self.p.touchscreen.tap(x, y)
        self.wait(after)

    def save(self, most=6_000_000):
        to = self.out / f'{self.name}-2x.mp4'
        colour = 'in_range=pc:out_color_matrix=bt709:out_range=tv:flags=bicubic+accurate_rnd+full_chroma_int+full_chroma_inp,format=yuv420p'
        for crf in range(20, 42, 3):
            subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', str(FPS), '-i', str(self.dir / '%05d.jpg'), '-vf', f'scale={self.size[0] * 2}:{self.size[1] * 2}:{colour}', '-c:v', 'libx264', '-profile:v', 'high', '-preset', 'medium', '-crf', str(crf), '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', '-an', '-movflags', '+faststart', str(to)], check=True)
            if to.stat().st_size < most: break
        print(f'{self.name}: {self.n / FPS:.1f} s, {to.stat().st_size // 1000} KB', flush=True)
        self.b.close()
        return to
