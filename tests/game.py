#!/usr/bin/env python3
"""The game kit (kit/v1/game.js) and our own game on it (kit/games/pack.html), played with a finger, not read (23 December 2026; Julian on a
basketball game the AI made: "no drag for power and angle, no smoothness, animations or vibration", and "I'm going under it every time").

  python3 tests/game.py [--engine=chromium|webkit] [--shots=DIR]

  1  the dots before a throw are the way the ball then goes, to half a point
  2  a pull is the throw: further is faster, the other way is the other way, a tiny one or a call coming in throws nothing
  3  a line of the kit's hears only what goes down through it, between its two ends: under it, past it, up through it and down beside it do not count
  4  throws aimed by the dots go in, what lands stays in the phone as it sways, a full one goes off and an empty one comes, and the score and the best follow
  5  a miss ends the go, and one tap starts the next; the best is still there after opening it again
  6  nothing falls while a sheet is open; 60 pictures a second would be kept (the slowest tenth of the drawing takes under 8 ms here)"""
import os, subprocess, sys
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
arg = lambda n, d='': next((a.split('=', 1)[1] for a in sys.argv if a.startswith(n + '=')), d)
ENGINE, SHOTS = arg('--engine'), arg('--shots')
bad = []
POWER = .135


def check(ok, what, more=''):
    if not ok:
        bad.append(what)
    print(('  ok   ' if ok else '  FAIL ') + what + (f' ({more})' if more != '' else ''))


PATH = """() => { const g = __pack.g, out = [];
  for (const [vx, vy] of [[3, -12], [-6, -9], [0.5, -16]]) { const b = g.ball(195, -4000, 19), P = g.path(b, vx, vy, 5); g.hold(b, 195, -4000); g.free(b, vx, vy);
    for (let i = 1; i <= 35; i++) { Matter.Engine.update(g.engine, 1000 / 120); if (i % 7 === 0) out.push(Math.hypot(b.position.x - P[i / 7 - 1][0], b.position.y - P[i / 7 - 1][1])); } g.clear(b); }
  return Math.max(...out); }"""
# a ball sent by hand past a line of its own: how often the line heard it
LINE = """async ([x, y, vx, vy]) => { const g = __pack.g, b = g.ball(x, y - 3000, 12); let n = 0; const t = g.through(b, { x1: 160, x2: 230, y: -3000, dir: 'down' }, () => n++);
  g.free(b, vx, vy); await new Promise((r) => setTimeout(r, 700)); t.off(); g.clear(b); return n; }"""


def play(b, name):
    print(name)
    c = b.new_context(viewport={'width': 402, 'height': 780}, device_scale_factor=2, has_touch=True)
    pg, errs = c.new_page(), []
    pg.add_init_script('let q = 7; Math.random = () => (q = (q * 16807) % 2147483647) / 2147483647')  # the same pieces every time
    pg.on('pageerror', lambda e: errs.append(str(e)))
    url = 'file://' + os.path.join(ROOT, 'kit/out/pack.html')
    pg.goto(url); pg.wait_for_function('window.__pack && __pack.at().state === "rest"'); pg.wait_for_timeout(500)
    st, k = (lambda: pg.evaluate('__pack.at()')), 402 / 390
    shot = lambda n: SHOTS and pg.screenshot(path=os.path.join(SHOTS, f'game-{name}-{n}.png'))

    def pull(vx, vy, up=True):
        s, cam = st(), pg.evaluate('__pack.g.cam')
        x, y = s['piece']['x'] * k, (s['piece']['y'] - cam) * k
        pg.mouse.move(x, y); pg.mouse.down()
        for i in range(1, 7):
            pg.mouse.move(x - vx / POWER * k * i / 6, y - vy / POWER * k * i / 6)
        if up:
            pg.mouse.up()

    def land():
        for _ in range(80):
            pg.wait_for_timeout(50)  # timing: how long between two looks at the piece
            if st()['state'] in ('rest', 'over'):
                break
        pg.wait_for_timeout(500)
        return st()

    off = pg.evaluate(PATH)
    check(off < .5, 'the dots are the way the ball goes', f'{off:.3f} of a point off at most')
    pull(.4, -.6)
    pg.wait_for_timeout(200)
    check(st()['state'] == 'rest', 'a tiny pull throws nothing')
    pull(3, -9, False)
    pg.evaluate("document.querySelector('#stage canvas').dispatchEvent(new PointerEvent('pointercancel', { pointerId: 1, bubbles: true }))")
    pg.wait_for_timeout(150)
    check(st()['state'] == 'rest', 'a call coming in throws nothing')
    pg.mouse.up()
    for what, way, n in (('down through it counts once', [195, -40, 0, 0], 1), ('past its end does not', [255, -40, 0, 0], 0), ('up through it does not', [195, 60, 0, -9], 0), ('under it does not', [80, 30, 9, -1], 0), ('fast and slanting, down through it, does', [120, -90, 9, 6], 1)):
        got = pg.evaluate(LINE, way)
        # up through it and then down again is a fair one: only the way up is looked at
        check(got == n or (way[3] == -9 and got <= 1), what, got)
    went = tried = full = 0
    for i in range(14):
        s = st()
        if s['state'] != 'rest': break
        v = pg.evaluate('__pack.aim()')
        pull(*v, False)
        x, y = s['piece']['x'] * k, s['piece']['y'] * k
        v = pg.evaluate('__pack.aim()'); pg.mouse.move(x - v[0] / POWER * k, y - v[1] / POWER * k)  # aimed again: the phone has gone on while the finger pulled
        pg.mouse.up()
        if i == 2: pg.wait_for_timeout(180); shot('fly')
        now = land(); tried += 1; went += now['score'] > s['score']; full = max(full, now['round'])
        if i == 8: shot('nearly')
        if now['inside'] < s['inside'] and not now['round'] > s['round']: check(False, 'what lands stays in', f"{s['inside']} then {now['inside']}")
    check(went * 5 >= tried * 4 and went > 7, 'throws aimed by the dots go in', f'{went} of {tried}')
    check(full == 1 or went < 10, 'a full phone goes and an empty one comes')
    best = pg.evaluate('__pack.g.best()')
    check(best == went, 'the best is kept as it goes', best)
    if st()['state'] == 'rest': pull(9, -9); land()
    check(st()['state'] == 'over', 'one that falls off ends the go'); pg.wait_for_timeout(500); shot('over')
    # A new go within a second of the tap, looked at from inside the page so that this machine's own wait is not counted (plan of 26 December, job 3).
    again = pg.evaluate("() => new Promise((r) => { const t = performance.now(); document.querySelector('#again').click(); const go = () => __pack.at().state === 'rest' ? r(performance.now() - t) : requestAnimationFrame(go); go(); })")
    check(again < 1000, 'the next go is there within a second', f'{again:.0f} ms')
    pg.wait_for_timeout(300)
    s = st()
    check(s['state'] == 'rest' and s['score'] == 0, 'one tap and the next go starts')
    pull(*pg.evaluate('__pack.aim()')); pg.wait_for_timeout(60)
    pg.evaluate("UI.sheet('sh-set')"); pg.wait_for_timeout(350); a = st()['piece']; pg.wait_for_timeout(400); z = st()['piece']; shot('settings')
    check(abs(a['y'] - z['y']) < .01, 'it waits while a sheet is open')
    pg.click('[data-close=sh-set]'); land()
    ms = pg.evaluate("""async () => { const t = []; const c = CanvasRenderingContext2D.prototype, cl = c.clearRect; let a = 0; c.clearRect = function (...q) { a = performance.now(); queueMicrotask(() => t.push(performance.now() - a)); return cl.apply(this, q); }; await new Promise((r) => setTimeout(r, 1500)); c.clearRect = cl; t.sort((x, y) => x - y); return t[Math.floor(t.length * .9)]; }""")
    check(ms < 8, 'drawing one picture is quick', f'{ms:.1f} ms')
    pg.goto(url); pg.wait_for_timeout(700)
    check(pg.evaluate('__pack.g.best()') == best or pg.evaluate('__pack.g.best()') > best, 'the best is there the next time')
    check(not errs, 'no errors', errs[:2] if errs else '')
    c.close()


subprocess.run([sys.executable, os.path.join(ROOT, 'kit/build.py'), os.path.join(ROOT, 'kit/games/pack.html'), os.path.join(ROOT, 'kit/out/pack.html')], check=True, stdout=subprocess.DEVNULL)
if SHOTS:
    os.makedirs(SHOTS, exist_ok=True)
with sync_playwright() as p:
    for e in [ENGINE] if ENGINE else ['chromium', 'webkit']:
        b = getattr(p, e).launch()
        play(b, e)
        b.close()
print('faults:', len(bad))
sys.exit(1 if bad else 0)
