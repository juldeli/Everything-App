#!/usr/bin/env python3
"""Films the first screen's loops from our own ready-made apps (22 December 2026).

  python3 tools/loops/record.py film [KIND ...]     the three beats: they say it, it gets made, they use it
  python3 tools/loops/record.py peek [KIND ...]     a few seconds of the app in use, for a suggestion's card
      --look        only a sheet of a few frames, in /tmp/loops/look (quick, to check a script)
      --again       encode again from the frames kept in /tmp/loops, without filming

Each film is one phone screen, 390 by 844, with nothing round it: no phone, no clock, no island. The top 54 points are
empty, in the app's own colour, where the clock goes. The app in it is the real one, with its example content, being used.
Nothing is recorded in real time: the page's clock and every animation are moved on by hand, one frame at a time, and each
frame is photographed, so the film is smooth however busy the machine is. Saved to public/loops as KIND.mp4 (H.264, no
sound) with KIND.webp, the still for when a film will not play; peeks as s-KIND.mp4 and s-KIND.webp.

Needs Playwright's Chromium and ffmpeg. On a shared machine run it behind the lock:
  flock /tmp/heavy.lock nice -n 12 python3 tools/loops/record.py film calories"""
import base64, datetime, functools, http.server, io, json, os, subprocess, sys, threading, time

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, os.path.join(ROOT, 'kit'))
from build import build  # noqa: E402  (kit/build.py: the kit written into a ready-made app, as the phone does it)

PORT = int(os.environ.get('PORT', '8817'))
TMP = '/tmp/loops'
OUT = os.path.join(ROOT, 'public', 'loops')
DEEP = {'calories', 'habits', 'meals'}  # the apps whose depth and 3D pictures are on (src/lib/depth.ts)
FPS = 30
T = {'said': 1720, 'press': 1900, 'sent': 2060, 'made': 3650, 'end': 7600, 'out': 7850}  # as in stage.html
M = T['made']

# ---------- The six films ----------
# Steps, each at its own millisecond: aim (the finger goes there and presses), tap (the press itself), type, slide,
# cam (the camera opens), fast (the app's own clock runs on), run (a line of script, only to get to the right screen).


def tap(t, sel, n=0, seen=True, dy=0):
    """seen=False: no finger (the control is out of sight). dy: the finger lands this far below the middle, off the words."""
    return ([(t - 230, 'aim', sel, n, t, dy)] if seen else []) + [(t, 'tap', sel, n)]


def typed(t, sel, text, each=120):
    return [(t + i * each, 'type', sel, text[: i + 1]) for i in range(len(text))]


FILMS = {
    'calories': {
        'says': 'I want to lose 5 kg but I hate weighing food',
        'host': 'food',
        'use': [(M + 120, 'cam', M + 120)] + tap(M + 470, '#fab', seen=False) + tap(M + 620, '#log-opts [data-opt="snap"]', seen=False) + tap(M + 2550, '#est-log'),
        'still': M + 3700,
    },
    'budget': {
        'says': 'My money is gone by the 20th',
        'use': tap(M + 260, '#pl [data-add]') + typed(M + 760, '#ad-amt', '8.50', 130) + tap(M + 1600, '#ad-rec [data-p="0"]') + tap(M + 2350, '#ad-go'),
        'still': M + 3650,
    },
    'workouts': {
        'says': 'I never know what to lift at the gym',
        'use': tap(M + 260, '#my-rts [data-rstart]') + tap(M + 1250, '[data-done="0:0"]') + tap(M + 1900, '[data-done="0:1"]') + tap(M + 2500, '[data-done="0:2"]') + tap(M + 3100, '[data-done="0:3"]'),
        'still': M + 2300,
    },
    'flashcards': {
        'says': 'I keep forgetting my Spanish verbs',
        'prep': [('tap', '#sets [data-set]', 0)],
        'use': tap(M + 400, '#peek .fc-pk', 0, dy=62) + [(M + 1250, 'slide', '#peek', 'x', 'next', 380)] + tap(M + 1950, '#peek .fc-pk', 1, dy=62) + [(M + 2750, 'slide', '#peek', 'x', 'next', 380)] + tap(M + 3300, '#peek .fc-pk', 2, dy=62),
        'still': M + 1000,
    },
    'meals': {
        'says': 'What’s for dinner, every single night',
        'demo': False,
        'day': (14, 8, 40),  # a Monday morning, so the week that fills starts with today
        'use': tap(M + 520, '#pl-fill') + [(M + 1350, 'slide', '#pl .ui-scroll', 'y', 236, 1100)] + tap(M + 3000, '#pl-body .ml-meal .tick', 0),
        'still': M + 2700,
    },
    'focus': {
        'says': 'I can’t stay off my phone when I revise',
        'high': 700,
        # Time runs fast in this one, so the clock and the ring must not wait for their own easing at every step.
        'css': '#time { animation: none !important } #ringb { transition: none !important }',
        'prep': [('tap', '#home [data-garden]', 0), ('tap', '#g-plants [data-pl="sunflower"]', 0), ('tap', '#gdn [data-back]', 0), ('tap', '#lens [data-len="25"]', 0)],
        'use': tap(M + 260, '#go') + [(M + 620, 'fast', 24 * 60 * 1000, 2700)],
        'still': M + 3500,
    },
}

# ---------- A few seconds of each app, for the cards ----------
# The same steps, from the moment its parts have come in. Filled in by hand, app by app.
PEEKS = {}
try:
    from peeks import PEEKS  # noqa: E402,F811  (tools/loops/peeks.py)
except ImportError:
    pass

def plate():
    """Dinner on a table, from our own 3D pictures (public/kit3d): what the phone's camera is pointed at."""
    raw = open(os.path.join(ROOT, 'public', 'kit3d', 'pasta.webp'), 'rb').read()
    dish = f'<image href="data:image/webp;base64,{base64.b64encode(raw).decode()}" x="82" y="44" width="256" height="256"/>'
    svg = (
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 360" width="840" height="720"><defs>'
        '<linearGradient id="t" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c79a6b"/><stop offset="1" stop-color="#a87849"/></linearGradient>'
        '<radialGradient id="s"><stop offset=".55" stop-color="#3a2410" stop-opacity=".42"/><stop offset="1" stop-color="#3a2410" stop-opacity="0"/></radialGradient></defs>'
        '<rect width="420" height="360" fill="url(#t)"/>'
        + ''.join(f'<path d="M0 {y}h420" stroke="#8f6238" stroke-opacity=".28" stroke-width="2"/>' for y in (58, 132, 214, 296))
        + '<ellipse cx="206" cy="262" rx="142" ry="52" fill="url(#s)"/>' + dish + '</svg>'
    )
    return 'data:image/svg+xml;base64,' + base64.b64encode(svg.encode()).decode()


# What the phone would hand the calorie app: the photo, and what is on the plate.
HOST = """(() => { if (!/\\/app\\/calories/.test(location.pathname)) return;
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  window.host = {
    photo: async () => { await wait(10); return { id: 'p1', thumb: %s, w: 840, h: 720 }; },
    food: async () => { await wait(10); return { items: [{ name: 'Spaghetti bolognese', grams: 380, kcal: 560, protein: 27, carbs: 68, fat: 18 }, { name: 'Parmesan', grams: 10, kcal: 40, protein: 4, carbs: 0, fat: 3 }], total: { kcal: 600, protein: 31, carbs: 68, fat: 21 }, sure: 'high', barcode: '', note: '' }; },
    web: async () => null,
  };
})();"""


class Site(http.server.SimpleHTTPRequestHandler):
    """The stage, the apps (built with the kit as they are asked for) and their 3D pictures, all from one address."""

    def log_message(self, *a):
        pass

    def do_GET(self):
        path = self.path.split('?')[0]
        if path == '/stage':
            return self.send(open(os.path.join(HERE, 'stage.html'), 'rb').read(), 'text/html')
        if path.startswith('/app/'):
            kind = path[5:]
            src = open(os.path.join(ROOT, 'kit', 'models', kind + '.html'), encoding='utf-8').read()
            page = build(src, demo='demo=0' not in self.path, depth='/kit3d/' if kind in DEEP else '')
            return self.send(page.encode(), 'text/html')
        if path.startswith('/kit3d/') and '..' not in path:
            return self.send(open(os.path.join(ROOT, 'public', path[1:]), 'rb').read(), 'image/webp')
        self.send_error(404)

    def send(self, body, kind):
        self.send_response(200)
        self.send_header('Content-Type', kind + ('; charset=utf-8' if kind == 'text/html' else ''))
        self.send_header('Content-Length', str(len(body)))
        self.end_headers()
        self.wfile.write(body)


def shoot(browser, kind, spec, peek, look):
    """Every frame of one film, as JPEGs in /tmp/loops. Returns the folder and anything that went wrong."""
    name = ('s-' if peek else '') + kind
    folder = os.path.join(TMP, name)
    os.makedirs(folder, exist_ok=True)
    for f in os.listdir(folder):
        os.unlink(os.path.join(folder, f))
    width = 390
    ctx = browser.new_context(viewport={'width': width, 'height': 844}, device_scale_factor=1 if look else 2, has_touch=True, locale='en-GB', timezone_id='Europe/London')
    ctx.add_init_script("Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false });")  # the kit keeps still for robots
    if spec.get('host'):
        ctx.add_init_script(HOST % json.dumps(plate()))
    page = ctx.new_page()
    wrong = []
    page.on('pageerror', lambda e: wrong.append('error: ' + str(e)[:200]))
    page.clock.install(time=datetime.datetime(2026, 12, *spec.get('day', (15, 12, 40))))
    page.goto(f'http://127.0.0.1:{PORT}/stage')
    # A card's phone is drawn small, so the app in it is laid out narrower and shown larger (as the library's peeks are).
    page.evaluate('([src, high, zoom]) => new Promise((ok) => { stage.zoom(zoom, high); const f = document.querySelector("#app"); f.onload = () => ok(1); f.src = src; })', [f'/app/{kind}' + ('' if spec.get('demo', True) else '?demo=0'), spec.get('high', 790), 390 / 340 if peek else 1])
    page.evaluate('() => document.fonts.ready.then(() => 1)')

    def settle(ms):  # lets the app draw, with its own animations carried to their end
        for _ in range(max(1, ms // 100)):
            page.clock.run_for(100)
            page.evaluate('() => stage.step(100)')

    settle(1200)
    for act in spec.get('prep', []):
        if act[0] == 'tap' and not page.evaluate('([s, n]) => stage.tap(s, n)', [act[1], act[2]]):
            wrong.append('nothing to tap (before): ' + act[1])
        if act[0] == 'run':
            page.evaluate('(c) => void stage.run(c)', act[1])
        settle(900)
    if spec.get('host'):
        page.evaluate('(s) => stage.photo(s)', plate())
        page.wait_for_function('() => { const i = document.querySelector("#cam img"); return i.complete && i.naturalWidth > 0 }')
    if not peek:
        page.evaluate('(w) => stage.words(w)', spec['says'])
    info = page.evaluate('(o) => stage.prep(o)', {'peek': peek, 'dark': spec.get('dark', False), 'top': spec.get('top'), 'css': spec.get('css'), 'length': spec.get('length', 4000)})
    end = spec.get('length', 4000) if peek else T['out']
    frames = round(end * FPS / 1000)
    todo = sorted(spec.get('use', []), key=lambda a: a[0])
    slides = []  # running: (from, to, selector, axis, start, end)
    fasts = []
    each = 1000 / FPS
    said = 0.0
    keep = set(range(0, frames, max(1, frames // 15))) if look else None
    for i in range(frames):
        t = i * each
        while todo and todo[0][0] <= t:
            a = todo.pop(0)
            ok = True
            if a[1] == 'aim':
                ok = page.evaluate('([s, n, t, dy]) => stage.aim(s, n, t, dy)', [a[2], a[3], a[4], a[5] if len(a) > 5 else 0])
            elif a[1] == 'tap':
                ok = page.evaluate('([s, n]) => stage.tap(s, n)', [a[2], a[3]])
            elif a[1] == 'type':
                ok = page.evaluate('([s, x]) => stage.type(s, x)', [a[2], a[3]])
            elif a[1] == 'cam':
                page.evaluate('(t) => stage.cam(t)', a[2])
            elif a[1] == 'run':
                page.evaluate('(c) => void stage.run(c)', a[2])
            elif a[1] == 'slide':
                now = page.evaluate('([s, x]) => stage.where(s, x)', [a[2], a[3]])
                to = a[4]
                if to == 'next':  # the next card of a carousel, wherever it starts
                    to = now + page.evaluate('(s) => { const c = document.querySelector("#app").contentDocument.querySelector(s).children; return c[1].offsetLeft - c[0].offsetLeft; }', a[2])
                slides.append((now, to, a[2], a[3], t, t + a[5]))
            elif a[1] == 'fast':
                fasts.append((a[2], t, t + a[3]))
            if not ok:
                wrong.append(f'{round(t)} ms: nothing there: {a[2]}')
        for s0, s1, sel, axis, a0, a1 in slides:
            if t <= a1 + each:
                p = min(1, max(0, (t - a0) / (a1 - a0)))
                p = 4 * p ** 3 if p < 0.5 else 1 - (-2 * p + 2) ** 3 / 2
                page.evaluate('([s, x, v]) => stage.slide(s, x, v)', [sel, axis, s0 + (s1 - s0) * p])
        jump = sum(ms * each / (b - a) for ms, a, b in fasts if a <= t < b)
        if jump:
            page.clock.fast_forward(int(jump))
        due = round((i + 1) * each - said)
        said += due
        page.clock.run_for(due)
        page.evaluate('([d, t]) => { stage.step(d); stage.at(t); }', [due, t])
        if keep is None or i in keep:
            page.screenshot(path=os.path.join(folder, f'{i:04d}.jpg'), type='jpeg', quality=93, clip={'x': 0, 'y': 0, 'width': width, 'height': 844})
    ctx.close()
    if todo:
        wrong.append(f'{len(todo)} steps never came')
    return folder, info, wrong


def encode(kind, spec, peek):
    """The frames into an mp4 any phone can play, and one of them into the still."""
    name = ('s-' if peek else '') + kind
    folder = os.path.join(TMP, name)
    os.makedirs(OUT, exist_ok=True)
    mp4 = os.path.join(OUT, name + '.mp4')
    # A card's phone is small: its film shows only the top of the screen, and is smaller.
    fit = 'crop=780:1040:0:0,scale=330:440' if peek else 'scale=624:1350'
    colour = 'out_color_matrix=bt709:out_range=tv:flags=lanczos'
    for crf in (range(28, 40, 2) if not peek else range(29, 41, 2)):
        subprocess.run(
            ['ffmpeg', '-y', '-loglevel', 'error', '-framerate', str(FPS), '-i', os.path.join(folder, '%04d.jpg'),
             '-vf', f'{fit}:{colour},format=yuv420p', '-c:v', 'libx264', '-profile:v', 'high', '-preset', 'veryfast', '-crf', str(crf), '-g', '120',
             '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', '-an', '-movflags', '+faststart', mp4],
            check=True)
        if os.path.getsize(mp4) < (110_000 if peek else 395_000):
            break
    frame = os.path.join(folder, f"{min(len(os.listdir(folder)) - 1, round(spec['still'] * FPS / 1000)):04d}.jpg")
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', frame, '-vf', fit + ':flags=lanczos', '-c:v', 'libwebp', '-quality', '80', '-frames:v', '1', os.path.join(OUT, name + '.webp')], check=True)
    return os.path.getsize(mp4), crf


def sheet(kind, peek):
    from PIL import Image
    name = ('s-' if peek else '') + kind
    folder = os.path.join(TMP, name)
    files = sorted(os.listdir(folder))[:16]
    w, h = 195, 422
    im = Image.new('RGB', ((w + 6) * 8, (h + 6) * 2), '#777')
    for i, f in enumerate(files):
        im.paste(Image.open(os.path.join(folder, f)).resize((w, h)), ((i % 8) * (w + 6), (i // 8) * (h + 6)))
    os.makedirs(os.path.join(TMP, 'look'), exist_ok=True)
    im.save(os.path.join(TMP, 'look', name + '.png'))


if __name__ == '__main__':
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    if not args or args[0] not in ('film', 'peek'):
        raise SystemExit(__doc__)
    peek, look = args[0] == 'peek', '--look' in sys.argv
    table = PEEKS if peek else FILMS
    kinds = args[1:] or list(table)
    bad = 0
    if '--again' not in sys.argv:
        from playwright.sync_api import sync_playwright

        srv = http.server.ThreadingHTTPServer(('127.0.0.1', PORT), Site)
        threading.Thread(target=srv.serve_forever, daemon=True).start()
        with sync_playwright() as pw:
            browser = pw.chromium.launch(args=['--no-sandbox', '--force-color-profile=srgb'])
            for k in kinds:
                t0 = time.time()
                _, info, wrong = shoot(browser, k, table[k], peek, look)
                bad += len(wrong)
                print(k, info, f'{time.time() - t0:.0f}s', *wrong, sep='  ', flush=True)
                if look:
                    sheet(k, peek)
            browser.close()
        srv.shutdown()
    if not look:
        for k in kinds:
            size, crf = encode(k, table[k], peek)
            print(k, f'{size / 1000:.0f} KB at quality {crf}', flush=True)
    sys.exit(1 if bad else 0)
