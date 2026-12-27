#!/usr/bin/env python3
"""Five games as the AI would write them on the game kit (tests/games/kit-*.html), one for each control: tap, swipe, steer, pull back and let go, and pick up and put down. Each
is opened in the app itself, in its sealed frame, with the kit written in by the phone (src/lib/kit.ts), and played with a finger until it scores and ends.
(24 December 2026, Julian: what he says of one app is about every app of its kind. Until then only our basketball page had any of it.)

  DIST=dist PORT=9591 python3 tests/play.py [--engine=chromium|webkit] [--only=tap,swipe] [--shots=DIR]"""
import http.server, json, functools, os, pathlib, sys, threading, time
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
OPT = dict(a[2:].split('=', 1) if '=' in a else (a[2:], '1') for a in sys.argv[1:] if a.startswith('--'))
DIST, PORT = os.environ.get('DIST', 'dist'), int(os.environ.get('PORT', 9591))
GAMES = {k: f'{i}aaaaaaa-0000-4000-8000-00000000000{i}' for i, k in enumerate(('tap', 'swipe', 'steer', 'sling', 'carry'), 1)}
HEAD = {'access-control-allow-origin': '*'}
bad = []
no = lambda s: (bad.append(s), print('  FAULT', s, flush=True))


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass


def tap(P):
    """Keeps the plane near the middle of the next gap."""
    P.finger(195, 300); at = P.at()
    if at['v'] > -200: no(f'{P.tag}: a tap does not lift it at once: {at["v"]}')
    end = time.time() + 14
    while time.time() < end:
        at = P.at()
        if at['state'] == 'over' or at['score'] >= 3: break
        nxt = next((t for t in at['towers'] if t[0] > 80), None)
        if at['y'] > (nxt[1] + nxt[2] * .62 if nxt else at['H'] * .5): P.finger(195, 300)
        P.wait(16)
    if at['score'] < 3: no(f'{P.tag}: three gaps flown through, and the score is {at["score"]} ({at["state"]})')


def swipe(P):
    r, was = P.box, P.at()
    P.drag(195, 300, 60, 0, up=False); seen = []
    for _ in range(10): seen.append(json.dumps(P.at()['where'])); P.wait(12)
    P.pg.mouse.up(); P.wait(250)
    now = P.at()
    if now['cells'] == was['cells']:
        P.drag(195, 300, 0, 60); P.wait(300); now = P.at()
    if now['cells'] == was['cells']: no(f'{P.tag}: a swipe moves nothing')
    rows = [now['cells'][i * 4:i * 4 + 4] for i in range(4)]
    for i in range(60):
        way = [(60, 0), (0, 60), (-60, 0), (0, -60)][i % 4]
        P.drag(195, 300, *way); P.wait(200)
        if P.at()['score'] >= 12: break
    if P.at()['score'] < 4: no(f'{P.tag}: sixty swipes, and nothing has become one')
    n = P.f.evaluate("""() => new Promise((ok) => { const g = __game.g, a = { x: 0 }, s = []; g.to(a, { x: 100 }, 160, () => ok(s)); const f = () => { s.push(a.x); if (a.x < 100) requestAnimationFrame(f); }; requestAnimationFrame(f); })""")
    if not any(5 < x < 95 for x in n): no(f'{P.tag}: a soft move jumps: {n}')


def steer(P):
    P.pg.mouse.move(P.box['x'] + 160, P.box['y'] + 200); P.pg.mouse.down(); P.wait(60)
    a = P.at()['x']
    P.pg.mouse.move(P.box['x'] + 160 + 100 * P.k, P.box['y'] + 210, steps=6); P.wait(180)
    b = P.at()['x']
    if abs(a - 195) > 2: no(f'{P.tag}: it jumps to the finger as it is put down: {a}')
    if abs(b - a - 100) > 3: no(f'{P.tag}: the finger went 100 and the basket {b - a:.0f}')
    end = time.time() + 14
    while time.time() < end:
        at = P.at()
        if at['score'] >= 4 or at['state'] == 'over': break
        good = sorted((f for f in at['falling'] if not f[2]), key=lambda f: -f[1])
        if good: P.pg.mouse.move(P.box['x'] + 160 + (max(48, min(342, good[0][0])) - a) * P.k, P.box['y'] + 210)
        P.wait(60)
    P.pg.mouse.up()
    if P.at()['score'] < 4: no(f'{P.tag}: four apples under the basket, and the score is {P.at()["score"]}')


def sling(P):
    for vx, vy in ((95, 98), (110, 90), (100, 104), (118, 84), (90, 110), (104, 96), (112, 100), (125, 80)):
        at = P.at()
        if at['score'] or at['state'] == 'over': break
        x, y = P.box['x'] + at['ball'][0] * P.k, P.box['y'] + at['ball'][1] * P.k
        # aimed with the kit's own dots at the middle tin still standing
        to = next(t for t in at['tins'] if not t[2])
        v = P.f.evaluate("""([tx, ty]) => { const g = __game.g; let best = null, miss = 1e9; const b = { position: { x: __game.at().ball[0], y: __game.at().ball[1] } };
          for (let a = -10; a > -24; a -= .4) for (let h = 2; h < 14; h += .3) { if (Math.hypot(a, h) > 22) continue; for (const q of g.path(b, h, a, 34)) { const d = Math.hypot(q[0] - tx, q[1] - ty); if (d < miss) { miss = d; best = [h, a]; } } } return best; }""", to[:2])
        P.pg.mouse.move(x, y); P.pg.mouse.down()
        P.pg.mouse.move(x - v[0] / .15 * P.k, y - v[1] / .15 * P.k, steps=8); P.wait(80); P.shot('pull'); P.pg.mouse.up(); P.wait(120)
        if P.at()['ball'][1] >= at['ball'][1]: no(f'{P.tag}: let go, and the ball does not fly')
        for _ in range(150):
            P.wait(60)
            if P.at()['state'] != 'fly': break
    if not P.at()['score']: no(f'{P.tag}: eight aimed throws, and no tin is down')


def carry(P):
    m = P.pg.mouse; X = lambda x: P.box['x'] + x * P.k; Y = lambda y: P.box['y'] + y * P.k
    at = P.at(); x, y, w, h = at['shelf'][0]
    m.move(X(x), Y(y)); m.down(); m.move(X(x), Y(y - 100)); P.wait(260); up = P.at()['shelf'][0]
    if abs(up[1] - (y - 148)) > 3: no(f'{P.tag}: a parcel taken 100 up should stand 48 clear of the thumb: {up[1] - y:.0f}')
    m.move(X(20), Y(y - 40)); m.up(); P.wait(400); home = P.at()['shelf'][0]
    if P.at()['score'] or abs(home[0] - x) > 1 or abs(home[1] - y) > 1: no(f'{P.tag}: a parcel put down where it does not fit should glide home: {home}')
    for _ in range(40):
        at = P.at()
        if at['score'] >= 12 or at['state'] == 'over': break
        S, van = at['S'], at['van']; go = None
        for x, y, w, h in at['shelf']:
            cw, ch = round(w / S), round(h / S)
            for c in range(20):
                cx, cy = c % 4, c // 4
                if cx + cw <= 4 and cy + ch <= 5 and not any(van[(cy + b) * 4 + cx + a] for a in range(cw) for b in range(ch)): go = go or (x, y, at['X'] + cx * S + w / 2, at['Y'] + cy * S + h / 2)
        if not go: no(f'{P.tag}: nothing fits, and it does not end'); break
        m.move(X(go[0]), Y(go[1])); m.down(); m.move(X(go[2]), Y(go[3] + 48), steps=5); P.wait(180); P.shot('carrying'); m.up(); P.wait(80)
        if P.at()['score'] == at['score']: no(f'{P.tag}: a parcel put where it fits does not go in'); break
    if P.at()['score'] < 8: no(f'{P.tag}: the van should be filling: {P.at()["score"]}')


class Phone:
    def __init__(self, b, engine, name, size=(402, 874)):
        self.tag = f'{name}, {engine}'; self.errs = []
        ctx = b.new_context(viewport={'width': size[0], 'height': size[1]}, device_scale_factor=2, has_touch=True)
        self.pg = pg = ctx.new_page()
        pg.on('pageerror', lambda e: self.errs.append(str(e)))
        html = (ROOT / f'tests/games/kit-{name}.html').read_text()
        pg.route('**/functions/v1/**', lambda r: r.fulfill(status=200, content_type='application/json', headers=HEAD, body=json.dumps({'ok': True, 'key': True, 'ai': True, 'wish': 'a game', 'html': html})))
        pg.goto(f'http://127.0.0.1:{PORT}/index.html?i=test7&look={GAMES[name]}')
        pg.wait_for_selector('.h-ban', timeout=15000); pg.wait_for_timeout(500)  # timing: the app has come in, and stands still for the finger
        pg.locator('.h-ban').first.click(); pg.wait_for_selector('.ap-frame.is-loaded', timeout=20000)
        self.f = pg.locator('.ap-frame').element_handle().content_frame()
        self.f.wait_for_function('window.__game'); pg.wait_for_timeout(900)  # timing: the app has come in, and stands still for the finger
        self.box = pg.frame_locator('.ap-frame').locator('#stage canvas').bounding_box(); self.k = self.box['width'] / 390
        self.name, self.ctx = name, ctx

    def at(self): return self.f.evaluate('__game.at()')
    def wait(self, ms): self.pg.wait_for_timeout(ms)  # timing: the game's own clock is what is waited for
    def finger(self, x, y): self.pg.mouse.click(self.box['x'] + x * self.k, self.box['y'] + y * self.k)

    def drag(self, x, y, dx, dy, up=True):
        m = self.pg.mouse; m.move(self.box['x'] + x, self.box['y'] + y); m.down(); m.move(self.box['x'] + x + dx, self.box['y'] + y + dy, steps=4)
        if up: m.up()

    def shot(self, what):
        if OPT.get('shots'): os.makedirs(OPT['shots'], exist_ok=True); self.pg.screenshot(path=f"{OPT['shots']}/{self.name}-{what}.png")


def main():
    server = http.server.ThreadingHTTPServer(('127.0.0.1', PORT), functools.partial(Quiet, directory=DIST)); threading.Thread(target=server.serve_forever, daemon=True).start()
    with sync_playwright() as pw:
        for engine in (OPT.get('engine') or 'chromium,webkit').split(','):
            b = getattr(pw, engine).launch(**({'executable_path': '/usr/bin/google-chrome'} if engine == 'chromium' else {}))
            for name in GAMES:
                if OPT.get('only') and name not in OPT['only'].split(','): continue
                P = Phone(b, engine, name)
                if not P.f.evaluate("!!document.querySelector('script[data-kit-game]') && !!UI.game"): no(f'{P.tag}: the phone did not write the game kit in')
                P.shot('start'); globals()[name](P); P.shot('playing')
                # Words that jump up at the side of the field are whole, and white ones have a dark edge ("Not the fish" ran off the cat game, 27 December 2026).
                if name == 'tap':
                    cut = P.f.evaluate("""() => new Promise((ok) => { const g = __game.g, C = CanvasRenderingContext2D.prototype, was = C.fillText, edge = C.strokeText, W = g.W, cv = document.querySelector('#stage canvas'); let seen = 0, edged = 0, out = 0;
                      C.strokeText = function (t) { if (/fish/.test(t)) edged++; return edge.apply(this, arguments); };
                      C.fillText = function (t, x) { if (/fish/.test(t)) { const m = this.getTransform(), w = this.measureText(t).width * m.a / 2, at = m.e + x * m.a; seen++; out = Math.max(out, at + w - cv.width, w - at); } return was.apply(this, arguments); };
                      g.say(W - 12, 200, 'Not the fish, −3'); g.say(8, 260, 'Not the fish, −3'); setTimeout(() => { C.fillText = was; C.strokeText = edge; ok([seen, edged, Math.round(out)]); }, 500); })""")
                    if cut[0] < 6 or cut[1] < 6 or cut[2] > 0: no(f'{P.tag}: words at the side of the field should be whole, with a dark edge: {cut}')
                # it ends, says so, and starts again at once
                best = P.at()['score']
                P.f.evaluate("document.getElementById('end').hidden && __game.g.stop()")
                if P.f.evaluate("document.getElementById('end').hidden"): P.f.evaluate("document.getElementById('end').hidden = false")
                P.pg.frame_locator('.ap-frame').locator('#again').click(); P.wait(250)
                at = P.at()
                if at['score'] or not P.f.evaluate("document.getElementById('end').hidden"): no(f'{P.tag}: "Play again" does not start a new go: {at}')
                if best and P.f.evaluate('__game.g.best()') < best: no(f'{P.tag}: the best is not kept')
                # Behind Customise the game stands still, and goes on when that has gone (24 December 2026: the pancake tower fell while the change was typed).
                clock = lambda: P.f.evaluate('__game.g.time')
                P.pg.get_by_role('button', name='Customise').click(); P.pg.wait_for_selector('[role=dialog]'); P.wait(500); t0 = clock(); P.wait(900)
                if clock() - t0 > .02: no(f'{P.tag}: it plays on behind Customise, {clock() - t0:.2f} s of it')
                P.shot('held')
                P.pg.keyboard.press('Escape'); P.pg.wait_for_selector('[role=dialog]', state='detached'); P.wait(300); t0 = clock(); P.wait(600)
                if clock() - t0 < .2: no(f'{P.tag}: it does not go on once Customise has gone')
                for e in P.errs: no(f'{P.tag}: {e}')
                print(f'  {engine:8} {name}: {best} scored', flush=True); P.ctx.close()
            b.close()
    server.shutdown()
    print(f'{len(bad)} faults'); return bool(bad)


if __name__ == '__main__': sys.exit(main())
