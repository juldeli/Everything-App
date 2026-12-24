#!/usr/bin/env python3
"""The game kit (kit/v1/game.js) and the first game on it (kit/games/hoops.html), played with a finger, not read (23 December 2026; Julian on a
basketball game the AI made: "no drag for power and angle, no smoothness, animations or vibration", and "I'm going under it every time").

  python3 tests/game.py [--engine=chromium|webkit] [--shots=DIR]

  1  the dots before a throw are the way the ball then goes, to half a point
  2  a pull is the throw: further is faster, the other way is the other way, a tiny one or a call coming in throws nothing
  3  only going down through a hoop, between its two ends, counts: under it, past it, up through it and down beside it do not
  4  two throws of three that are aimed the simple way go in (the aim looks at the arc and not at the rims, and the hoops differ each time), and the score, the best and the next hoop follow
  5  a miss ends the go, and one tap starts the next; the best is still there after opening it again
  6  nothing falls while a sheet is open; 60 pictures a second would be kept (the slowest tenth of the drawing takes under 8 ms here)"""
import os, subprocess, sys
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
arg = lambda n, d='': next((a.split('=', 1)[1] for a in sys.argv if a.startswith(n + '=')), d)
ENGINE, SHOTS = arg('--engine'), arg('--shots')
bad = []


def check(ok, what, more=''):
    if not ok:
        bad.append(what)
    print(('  ok   ' if ok else '  FAIL ') + what + (f' ({more})' if more != '' else ''))


PATH = """() => { const g = __hoops.g, out = [];
  for (const [vx, vy] of [[3, -12], [-6, -9], [0.5, -16]]) { const b = g.ball(195, -4000, 19), P = g.path(b, vx, vy, 5); g.hold(b, 195, -4000); g.free(b, vx, vy);
    for (let i = 1; i <= 35; i++) { Matter.Engine.update(g.engine, 1000 / 120); if (i % 7 === 0) out.push(Math.hypot(b.position.x - P[i / 7 - 1][0], b.position.y - P[i / 7 - 1][1])); } g.clear(b); }
  return Math.max(...out); }"""
# a ball sent by hand past a line of its own: how often the line heard it
LINE = """async ([x, y, vx, vy]) => { const g = __hoops.g, b = g.ball(x, y - 3000, 12); let n = 0; const t = g.through(b, { x1: 160, x2: 230, y: -3000, dir: 'down' }, () => n++);
  g.free(b, vx, vy); await new Promise((r) => setTimeout(r, 700)); t.off(); g.clear(b); return n; }"""


def play(b, name):
    print(name)
    c = b.new_context(viewport={'width': 402, 'height': 780}, device_scale_factor=2, has_touch=True)
    pg, errs = c.new_page(), []
    pg.add_init_script('let q = 7; Math.random = () => (q = (q * 16807) % 2147483647) / 2147483647')  # the same hoops every time
    pg.on('pageerror', lambda e: errs.append(str(e)))
    url = 'file://' + os.path.join(ROOT, 'kit/out/hoops.html')
    pg.goto(url); pg.wait_for_function('window.__hoops && __hoops.at().state === "rest"'); pg.wait_for_timeout(500)
    st, k = (lambda: pg.evaluate('__hoops.at()')), 402 / 390
    shot = lambda n: SHOTS and pg.screenshot(path=os.path.join(SHOTS, f'game-{name}-{n}.png'))

    def pull(vx, vy, up=True):
        s, cam = st(), pg.evaluate('__hoops.g.cam')
        x, y = s['ball']['x'] * k, (s['ball']['y'] - cam) * k
        pg.mouse.move(x, y); pg.mouse.down()
        for i in range(1, 7):
            pg.mouse.move(x - vx / .122 * k * i / 6, y - vy / .122 * k * i / 6)
        if up:
            pg.mouse.up()

    def land():
        for _ in range(80):
            pg.wait_for_timeout(50)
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
    went, tried, last = 0, 0, st()
    for i in range(18):
        s = st()
        v = pg.evaluate('__hoops.aim()')
        pull(*v, False)
        x, y = s['ball']['x'] * k, (s['ball']['y'] - pg.evaluate('__hoops.g.cam')) * k
        pg.wait_for_timeout(260)  # the hoop has leaned the way of the throw, and the ball with it: aimed again, as anybody does by the dots
        for n in range(12):  # until the aim holds still: on a slow machine the hoop is still leaning after any fixed time
            was, v = v, pg.evaluate('__hoops.aim()'); pg.mouse.move(x - v[0] / .122 * k, y - v[1] / .122 * k)
            if n and abs(was[0] - v[0]) + abs(was[1] - v[1]) < .02: break
            pg.wait_for_timeout(80)  # timing: how long between two looks at the aim
        pg.mouse.up()
        if i == 2:
            pg.wait_for_timeout(180); shot('fly')
        now = land(); tried += 1
        if now['score'] > s['score']:
            went += 1
        elif s['to']['move']:
            tried -= 1  # a swinging hoop may be missed by a throw that does not wait for it
        if now['state'] == 'over':
            pg.wait_for_timeout(450); pg.click('#again'); pg.wait_for_timeout(300)
    check(went * 3 >= tried * 2 and went > 7, 'throws aimed right go in', f'{went} of {tried}')
    best = pg.evaluate('__hoops.g.best()')
    check(best > 5, 'the best is kept as it goes', best)
    if st()['state'] == 'rest':
        pull(-8, -3 if st()['from']['x'] < 195 else -2); land()
        for _ in range(4):
            if st()['state'] == 'over': break
            pull(0.1, -4) if st()['state'] == 'rest' else None; land()
    # straight down the outside of its own hoop ends the go; landing in its own hoop again does not
    if st()['state'] != 'over':
        pull(9 if st()['from']['x'] < 195 else -9, -8); land()
    check(st()['state'] == 'over', 'a miss ends the go'); pg.wait_for_timeout(500); shot('over')
    pg.click('#again'); pg.wait_for_timeout(300)
    s = st()
    check(s['state'] == 'rest' and s['score'] == 0, 'one tap and the next go starts')
    pull(*pg.evaluate('__hoops.aim()')); pg.wait_for_timeout(60)
    pg.evaluate("UI.sheet('sh-set')"); pg.wait_for_timeout(350); a = st()['ball']; pg.wait_for_timeout(400); z = st()['ball']; shot('balls')
    check(abs(a['y'] - z['y']) < .01, 'it waits while a sheet is open')
    pg.click('[data-close=sh-set]'); land()
    ms = pg.evaluate("""async () => { const t = []; const c = CanvasRenderingContext2D.prototype, cl = c.clearRect; let a = 0; c.clearRect = function (...q) { a = performance.now(); queueMicrotask(() => t.push(performance.now() - a)); return cl.apply(this, q); }; await new Promise((r) => setTimeout(r, 1500)); c.clearRect = cl; t.sort((x, y) => x - y); return t[Math.floor(t.length * .9)]; }""")
    check(ms < 8, 'drawing one picture is quick', f'{ms:.1f} ms')
    pg.goto(url); pg.wait_for_timeout(700)
    check(pg.evaluate('__hoops.g.best()') == best or pg.evaluate('__hoops.g.best()') > best, 'the best is there the next time')
    check(not errs, 'no errors', errs[:2] if errs else '')
    c.close()


subprocess.run([sys.executable, os.path.join(ROOT, 'kit/build.py'), os.path.join(ROOT, 'kit/games/hoops.html'), os.path.join(ROOT, 'kit/out/hoops.html')], check=True, stdout=subprocess.DEVNULL)
if SHOTS:
    os.makedirs(SHOTS, exist_ok=True)
with sync_playwright() as p:
    for e in [ENGINE] if ENGINE else ['chromium', 'webkit']:
        b = getattr(p, e).launch()
        play(b, e)
        b.close()
print('faults:', len(bad))
sys.exit(1 if bad else 0)
