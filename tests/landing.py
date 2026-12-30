#!/usr/bin/env python3
"""The first landing screen, ?land=1 or 3 until LANDING (src/config.ts) is on: an app that fills the phone, one line, one button, and every three
seconds its cards and buttons turn into the next app's (Julian picked this change on 23 December 2026). The question behind the button is
tests/first.py. Every server is stood in for.

  npm run build && python3 tests/landing.py [PART ...] [--dist=DIR] [--shots=DIR] [--size=375x667|402x874] [--engine=chrome|webkit]

  list     the twelve apps: three that help and then a surprise, the budget never first, no two of three neighbours in one colour, no health, quit
           or fasting app; no picture of an app the screen has not, and all of them under 900 KB
  look     each of the twelve at 375x667 and 402x874, light and dark: only the app, one line and one button; no broken law of layout; the line
           belongs to the app; its first words are near the top, or just under the phone's clock; the round corners cut nothing but colour
  turn     every change, frame by frame, in Chromium and in Safari's engine: a new app every 3 seconds; it begins and ends on the very picture
           that stands there; no flash and no piece that jumps; at most 14 pieces; no words upside down; only transform and opacity move
  button   it works from the first moment, in the middle of a change and from every app, and leads to the question and three apps
  still    out of sight everything stops, and nothing is drawn while an app stands there; less motion: a soft fade and nothing else; a picture
           that will not come: the app that is there stays; frames that come late: fewer pieces, then a soft fade; only two apps are fetched first
  island   no phone drawn anywhere has an island, and what is in it stays clear of its round corners
  frames   how many frames come late with the processor slowed four times, and in WebKit (a report: this machine has no graphics chip)"""
import colorsys, io, json, os, pathlib, re, sys, time

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
ARGS = [a for a in sys.argv[1:] if not a.startswith('--')]
OPT = dict(a[2:].split('=', 1) if '=' in a else (a[2:], '1') for a in sys.argv[1:] if a.startswith('--'))
os.environ.setdefault('PORT', '9133')
DIST = OPT.get('dist') or os.environ.get('WEB') or os.path.join(ROOT, 'dist')
sys.argv = [sys.argv[0]]
sys.path[:0] = [HERE, os.path.join(ROOT, 'tools', 'land')]
import film  # noqa: E402  (its page: the clock and every movement moved on by hand)
import first as F  # noqa: E402  (the words no screen may say)
import laws as L  # noqa: E402

PORT = film.PORT
SAID = open(os.path.join(ROOT, 'src', 'pieces', 'land', 'apps.ts'), encoding='utf-8').read()
APPS = re.findall(r"^  app\('(\w+)', '([^']+)', '(#[0-9a-f]{6})'", SAID, re.M)
LINES = {k: line for k, line, _ in APPS}
KEYS = list(LINES)
CUTS = json.loads(open(os.path.join(ROOT, 'src', 'lib', 'land-cuts.ts'), encoding='utf-8').read().split('Cuts> = ', 1)[1].rsplit(';', 1)[0])
SIZES = [('375x667', (375, 667), 0, 0), ('402x874', (402, 874), 59, 34)]
MOST = 14
STATE = """() => ({ app: document.querySelector('.ld-app.is-on')?.dataset.app, line: document.querySelector('.ld-line')?.textContent, over: document.getAnimations().some((a) => a.__go) })"""
yes = F.yes


def shot(p, clip=None):
    from PIL import Image
    return Image.open(io.BytesIO(p.screenshot(**({'clip': clip} if clip else {})))).convert('RGB')


def keep(p, name):
    if OPT.get('shots'):
        os.makedirs(OPT['shots'], exist_ok=True)
        p.screenshot(path=os.path.join(OPT['shots'], name + '.png'))


def window(p):
    return p.evaluate("() => { const r = document.querySelector('.ld-win').getBoundingClientRect(); return { x: 0, y: 0, width: r.width, height: r.height } }")


def apart(a, b):
    """How different two pictures are, 0 to 255, on average."""
    from PIL import ImageChops, ImageStat
    return sum(ImageStat.Stat(ImageChops.difference(a, b)).mean) / 3


def lists(pw):
    yes(len(KEYS) == 12 and set(CUTS) == set(KEYS), f'twelve apps, each with its pictures: {KEYS}, {list(CUTS)}')
    yes([k for i, k in enumerate(KEYS) if i % 4 == 3] == ['cat', 'heap', 'tiers'], 'three that help, then a surprise, and round again')
    yes(KEYS[0] != 'budget', 'the budget is never first')
    yes(not set(KEYS) & {'periods', 'pregnancy', 'sleep', 'weight', 'calories', 'fasting', 'quit', 'water', 'baby', 'meditate', 'skincare', 'running'}, 'no health, quit or fasting app')
    hue = {k: colorsys.rgb_to_hsv(*(int(c[i:i + 2], 16) / 255 for i in (1, 3, 5)))[0] * 360 for k, _, c in APPS}
    for i in range(0, 12, 4):
        three = KEYS[i:i + 3]
        for a, b in ((0, 1), (1, 2), (0, 2)):
            d = abs(hue[three[a]] - hue[three[b]])
            yes(min(d, 360 - d) >= 35, f'{three[a]} and {three[b]} are close together and share a colour: {hue[three[a]]:.0f} and {hue[three[b]]:.0f} degrees')
    for k, line, _ in APPS:
        F.words_ok(k, line)
        yes(len(line) <= 34, f'{k}: the line is short: {len(line)} letters')
        yes(4 <= len(CUTS[k]['first']) <= 20, f'{k}: has pieces to take apart: {len(CUTS[k]["first"])}')
    here = {f.name: f.stat().st_size for f in pathlib.Path(DIST, 'land').iterdir()}
    want = {f'{k}-{i}.webp' for k in KEYS for i in range(len(CUTS[k]['pics']))} | {f'{k}-art{i}.webp' for k in KEYS for i in range(len(CUTS[k].get('art', [])))}
    yes(set(here) == want, f'the pictures are the ones the screen asks for, no more and no fewer: {sorted(set(here) ^ want)}')
    yes(sum(here.values()) < 900_000, f'all the pictures are under 900 KB: {sum(here.values()) / 1000:.0f}')
    print(f'  twelve apps, {len(here)} pictures, {sum(here.values()) / 1000:.0f} KB, the first two {sum(v for f, v in here.items() if f.split("-")[0] in KEYS[:2]) / 1000:.0f} KB')


def look(pw):
    n = 0
    for tag, size, top, foot in SIZES:
        if OPT.get('size', tag) != tag:
            continue
        for dark in (False, True):
            s = film.Page(pw, size, top, foot, dark, dpr=1)
            p = s.p
            p.add_script_tag(content=L.CHECK)
            for key in KEYS[1:] + KEYS[:1]:
                s.open(key)
                s.on(1850)  # its last picture is up, and the next change has not begun
                name = f'{key} {tag} {"dark" if dark else "light"}'
                st = p.evaluate(STATE)
                yes(st == {'app': key, 'line': LINES[key], 'over': False}, f'{name}: {st}')
                seen = p.evaluate("() => [...document.querySelectorAll('.ld-app')].filter((e) => getComputedStyle(e).opacity !== '0').map((e) => e.dataset.app)")
                yes(seen == [key], f'{name}: only that app can be seen: {seen}')
                text = p.locator('.ld').inner_text().split('\n')
                yes([t for t in text if t.strip()] == [LINES[key], 'Make one for me'], f'{name}: only the line and the button are written on it: {text}')
                F.words_ok(name, '\n'.join(text))
                yes('ready now' not in ' '.join(text).lower(), f'{name}: “Ready now” is gone')
                yes(p.locator('.ld button, .ld a, .ld input, .ld textarea').count() == 1, f'{name}: one thing to tap')
                m = p.evaluate("""() => { const r = (q) => document.querySelector(q).getBoundingClientRect(); const w = r('.ld-win'), g = r('.ld-app.is-on .ld-page'), b = r('.ld-go'), i = document.querySelector('.ld-app.is-on img');
                  return { win: [w.left, w.top, w.width, w.height], button: [b.height, b.bottom], pics: [...document.querySelectorAll('.ld-app.is-on img')].every((x) => x.complete && x.naturalWidth > 0 && x.classList.contains('is-on')), wide: i.naturalWidth, ratio: i.naturalWidth / i.naturalHeight / (g.width / g.height), foot: g.bottom, round: parseFloat(getComputedStyle(document.querySelector('.ld-win')).borderBottomLeftRadius), over: document.querySelector('.ld').scrollHeight - innerHeight } }""")
                yes(m['win'][:3] == [0, 0, size[0]] and m['win'][3] > size[1] * 0.66, f'{name}: the app fills most of the screen: {m["win"]}')
                yes(m['button'][0] >= 50 and m['button'][1] <= size[1] - foot - 10 and m['over'] <= 0, f'{name}: the button is whole and big: {m}')
                yes(m['pics'] and abs(m['ratio'] - 1) < 0.01 and m['wide'] > 1000, f'{name}: its pictures are here, sharp, and never squashed: {m}')
                yes(m['foot'] >= m['win'][3], f'{name}: its picture reaches the foot of the window: {m["foot"]:.0f} of {m["win"][3]:.0f}')
                # Like a normal picture (Julian, 23 December): its first words are near the top, and never under the phone's clock.
                im = shot(p, window(p))
                first = next(y for y in range(im.height) if max(hi - lo for lo, hi in im.crop((16, y, im.width - 16, y + 1)).getextrema()) > 60)
                yes((top or 9) + 3 <= first <= (top or 9) + 15, f'{name}: its first words are {first} points down, {"under a clock that ends at " + str(top) if top else "with no clock"}')
                # The corners cut nothing but the app's own colour: the rows they reach into are one colour from side to side.
                r = m['round']
                low = im.crop((round(r), im.height - 11, im.width - round(r), im.height - 2))
                yes(max(hi - lo for lo, hi in low.getextrema()) <= 10, f'{name}: a round corner cuts into something: {low.getextrema()}')
                keep(p, f'{KEYS.index(key) + 1:02d}-{key}-{tag}-{"dark" if dark else "light"}')
                # Last, because it finishes every movement on the page to look at it, also the change that is waiting for its turn.
                for f in L.check(p, '.ld'):
                    F.no(f"{name}: law {f['law']}: {f['say'][:170]}")
                n += 1
            s.b.close()
    print(f'  {n} looks')


# Every piece in the air, as it is drawn at this moment: where its middle is, whether the side one sees has its words the right way up (its own
# up and down on the screen, as a share of its size: under 0 is upside down), how far it is stretched, and which way it faces.
AIR = """() => { const fades = new Set(document.getAnimations().filter((a) => a.effect.getKeyframes().some((k) => 'opacity' in k)).map((a) => a.effect.target)), out = [];
    const all = [...document.querySelectorAll('.ld-over > i')]; for (let at = 0; at < all.length; ) { const paired = !fades.has(all[at]), two = all.slice(at, at + (paired ? 2 : 1)); at += two.length; const seen = []; let x, y;
      for (const i of two) { const m = new DOMMatrix(getComputedStyle(i).transform), p = (x, y, z) => m.transformPoint({ x, y, z, w: 0 }); x = i.offsetLeft + i.offsetWidth / 2 + m.m41; y = i.offsetTop + i.offsetHeight / 2 + m.m42;
        if (p(0, 0, 1).z > 0) seen.push({ up: p(0, 1, 0).y, side: p(1, 0, 0).x, sx: Math.hypot(m.m11, m.m12, m.m13), sy: Math.hypot(m.m21, m.m22, m.m23) }); }
      out.push({ x, y, paired, seen }); } return out; }"""
MOVED = """() => { const bad = new Set(); for (const a of document.getAnimations()) if (a.__own) for (const k of a.effect.getKeyframes()) for (const p in k) if (!['offset', 'easing', 'composite', 'computedOffset', 'transform', 'opacity'].includes(p)) bad.add(p); return [...bad]; }"""


def turn(pw):
    from PIL import ImageChops
    for engine, sizes in (('chrome', SIZES), ('webkit', SIZES[1:])):
        if OPT.get('engine', engine) != engine:
            continue
        for tag, size, top, foot in sizes:
            if OPT.get('size', tag) != tag:
                continue
            s = film.Page(pw, size, top, foot, dpr=1, engine=engine)
            p = s.p
            win = window(p)
            worst = {'start': 0, 'end': 0, 'pieces': 0, 'jump': 0, 'stretch': 1, 'up': 1, 'flash': 0}
            times = []
            s.open(KEYS[1])  # from the second: how long the first has stood there depends on how fast the page came
            now = KEYS[1]
            t = 0
            for key in KEYS[2:] + KEYS[:2]:
                name = f'{engine} {tag}, {now} to {key}'
                while not p.evaluate(STATE)['over'] and t < 4000:
                    if t >= 1960:
                        before = shot(p, win)
                    s.on(20)
                    p.wait_for_timeout(3)
                    t += 20
                begun = t
                # What the change starts on, before anything has moved. (The step that started it has moved it on by one frame.)
                p.evaluate("() => document.getAnimations().forEach((a) => { if (a.__own) a.currentTime = 0 })")
                pics = [shot(p, win)]
                d = apart(before, pics[0])
                worst['start'] = max(worst['start'], d)
                yes(d < 0.02, f'{name}: it begins on the picture that stood there: {d:.3f} apart')
                yes(p.evaluate(MOVED) == [], f'{name}: only transform and opacity move: {p.evaluate(MOVED)}')
                was = p.evaluate(AIR)
                worst['pieces'] = max(worst['pieces'], len(was))
                yes(sum(1 for x in was if x['paired']) >= 6 and len(was) <= MOST, f'{name}: {len(was)} pieces, {sum(1 for x in was if x["paired"])} of them become a piece of the next')
                step = film.LENGTH / 46  # 20 thousandths of a second
                for i in range(1, 47):
                    p.evaluate("(t) => document.getAnimations().forEach((a) => { if (a.__own) a.currentTime = t })", min(film.LENGTH - 0.0001, i * step))
                    p.clock.run_for(20)  # the line under it changes by the clock
                    air = p.evaluate(AIR)
                    for a, b in zip(was, air):
                        if a['paired']:
                            j = ((a['x'] - b['x']) ** 2 + (a['y'] - b['y']) ** 2) ** 0.5
                            worst['jump'] = max(worst['jump'], j)
                            yes(j < size[1] * 0.075, f'{name}: a piece jumps {j:.0f} points in one frame, {i} of 46')
                            if i in (1, 46):
                                yes(j < 2.5, f'{name}: a piece jumps at the {"start" if i == 1 else "end"}: {j:.1f} points')
                            for f in b['seen']:
                                worst['up'] = min(worst['up'], f['up'])
                                yes(f['up'] > -0.15 and f['side'] > -0.15,  # a thing on its edge leans a hair past it for one frame
                                     f'{name}: words upside down or back to front at frame {i}: {f}')
                                worst['stretch'] = max(worst['stretch'], f['sx'], f['sy'], 1 / max(f['sx'], 0.01), 1 / max(f['sy'], 0.01))
                    was = air
                    if i % 2 == 0 or i > 42:
                        pics.append(shot(p, win))
                # A flash: a frame unlike the one before it and the one after it, when those two are alike.
                for i in range(1, len(pics) - 1):
                    a, b, c = apart(pics[i - 1], pics[i]), apart(pics[i], pics[i + 1]), apart(pics[i - 1], pics[i + 1])
                    worst['flash'] = max(worst['flash'], min(a, b) - c)
                    yes(min(a, b) < c + 6, f'{name}: a flash at picture {i}: {a:.1f} and {b:.1f} from its neighbours, which are {c:.1f} apart')
                    lo, hi = zip(*pics[i].getextrema())
                    yes(max(hi[k] - lo[k] for k in range(3)) > 60, f'{name}: the window is empty at picture {i}')
                p.evaluate("() => document.getAnimations().forEach((a) => { if (a.__own) a.finish() })")
                t += 920  # what the clock was moved on by, over the 46 frames
                for i in range(120):  # the page hears of the end in its own time, which on a busy machine is not ten thousandths of a second: its clock goes on only now and then
                    if p.evaluate(STATE)['app'] == key:
                        break
                    p.wait_for_timeout(10)
                    if i % 6 == 5:
                        p.clock.run_for(5)
                        t += 5
                st = p.evaluate(STATE)
                # The finger and the cat's breath have begun by themselves while we looked: back to their first moment.
                p.evaluate("() => document.getAnimations().forEach((a) => { if (!a.__own) { a.pause(); a.currentTime = 0 } })")
                stands = shot(p, win)
                d = apart(pics[-1], stands)
                yes(st['app'] == key and st['line'] == LINES[key] and not st['over'], f'{name}: {key} came with its line: {st}')
                # All but the rows of the two round corners: their edge is drawn a hair softer while a layer lies over another there.
                body = lambda im: im.crop((0, 0, im.width, im.height - 38))
                most = max(hi for _, hi in ImageChops.difference(body(pics[-1]), body(stands)).getextrema())
                worst['end'] = max(worst['end'], most)
                yes(most <= 8 and d < 0.1, f'{name}: its last picture is the app as it stands: {most} of 255 apart at most, {d:.3f} on average')
                yes(2900 <= t <= 3120, f'{name}: a new app after {t} thousandths of a second')
                times.append(t)
                now, t = key, 0
            print(f'  {engine} {tag}: a new app after {min(times)} to {max(times)} ms; at worst {worst["pieces"]} pieces, {worst["start"]:.3f} apart at the start and {worst["end"]} of 255 at the end, {worst["jump"]:.0f} points between two frames, stretched {worst["stretch"]:.1f} times, tipped to {worst["up"]:.2f}, flash {worst["flash"]:.1f}', flush=True)
            s.b.close()


def button(pw):
    s = film.Page(pw, dpr=1)
    p = s.p
    p.locator('.ld-go').click(timeout=1500)  # the first moment
    p.wait_for_selector('.fi .fi-area', timeout=3000)
    yes('ready now' not in p.locator('.fi').inner_text().lower(), 'the question has no “Ready now” on it')
    for i, key in enumerate(KEYS):
        p.get_by_role('button', name='Back').click()
        p.wait_for_selector('.ld-go', timeout=3000)
        for _ in range(i and 200 or 0):
            if p.evaluate(STATE)['app'] == key:
                break
            s.on(250)
            p.wait_for_timeout(4)
        if i % 2:  # half of them in the middle of a change
            while not p.evaluate(STATE)['over']:
                s.on(30)
                p.wait_for_timeout(3)
            s.on(300)
        yes(p.evaluate(STATE)['app'] == key, f'on to {key}: {p.evaluate(STATE)}')
        p.locator('.ld-go').click(timeout=1500)
        p.wait_for_selector('.fi .fi-area', timeout=3000)
        yes(p.locator('.fi-head').inner_text().replace('\n', ' ') == 'What do you want help with?' and p.locator('.ld').count() == 0, f'{key}: the button opens the question{" in the middle of a change" if i % 2 else ""}')
        yes(p.evaluate("() => document.getAnimations().filter((a) => a.__own).length") == 0, f'{key}: nothing of the change is left running')
    s.on(600)
    keep(p, 'question')
    p.locator('.fi-area').fill('my money is gone by the 20th')
    p.locator('.fi-go').click()
    for _ in range(40):
        s.on(200)
        p.wait_for_timeout(50)
        b = p.get_by_role('button', name='Agree and carry on')
        if b.count():
            b.first.click()
        if p.locator('.fi-card').count() == 3:
            break
    yes(p.locator('.fi-card').count() == 3 and 'Budget' in p.locator('.fi-card').first.inner_text(), 'what they say brings three apps')
    s.b.close()
    # Sent by a video about one of them: that one is first. Never the budget.
    for of, want in (('meals', 'meals'), ('budget', KEYS[0]), ('nothing', KEYS[0])):
        s = film.Page(pw, dpr=1, extra='&from=' + of)
        yes(s.p.evaluate(STATE)['app'] == want, f'sent by a video about {of}: {s.p.evaluate(STATE)}')
        s.b.close()
    print('  the button at once, from all twelve, in the middle of six changes; the question; three apps')


def still(pw):
    s = film.Page(pw, dpr=1)
    p = s.p
    first = {u.rsplit('/', 1)[1].rsplit('-', 1)[0] for u in s.got if '/land/' in u}
    yes(first == set(KEYS[:2]), f'only the first two apps are fetched at the start: {first}')
    s.open(KEYS[1])
    p.evaluate("() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => window.__away }); window.__away = true; document.dispatchEvent(new Event('visibilitychange')) }")
    for _ in range(40):
        s.on(200)
    yes(p.evaluate(STATE) == {'app': KEYS[1], 'line': LINES[KEYS[1]], 'over': False}, f'out of sight nothing goes on: {p.evaluate(STATE)}')
    p.evaluate("() => { window.__raf = 0; const f = window.requestAnimationFrame; window.requestAnimationFrame = (x) => (window.__raf++, f(x)) }")
    for _ in range(20):
        s.on(200)
    yes(p.evaluate('window.__raf') == 0, f'and nothing is drawn: {p.evaluate("window.__raf")} frames asked for')
    p.evaluate("() => { window.__away = false; document.dispatchEvent(new Event('visibilitychange')) }")
    s.on(2000)
    yes(p.evaluate('window.__raf') == 0, f'nor while an app stands there: {p.evaluate("window.__raf")} frames asked for')
    endless = p.evaluate("() => document.querySelector('.ld').getAnimations({ subtree: true }).filter((a) => a.effect.getComputedTiming().iterations === Infinity).length")
    yes(endless == 0, f'nothing on the screen moves for ever: {endless}')
    s.open(KEYS[2])
    s.b.close()
    # Out of sight in the middle of a change.
    s = film.Page(pw, dpr=1)
    p = s.p
    while not p.evaluate(STATE)['over']:
        s.on(30)
        p.wait_for_timeout(4)
    s.on(300)
    was = p.evaluate(STATE)['app']
    p.evaluate("() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); document.dispatchEvent(new Event('visibilitychange')) }")
    for _ in range(10):
        s.on(100)
    st = p.evaluate(STATE)
    yes(st == {'app': was, 'line': LINES[was], 'over': False} and p.locator('.ld-over > *').count() == 0, f'away in the middle of a change: the app stands there whole: {st}')
    s.b.close()
    # Less motion.
    s = film.Page(pw, dpr=1, calm=True)
    p = s.p
    for key in KEYS[1:4]:
        s.open(key)
        yes(p.evaluate(STATE)['line'] == LINES[key], f'less motion: {key} with its line')
        fades = p.evaluate("() => document.querySelector('.ld').getAnimations({ subtree: true }).map((a) => a.transitionProperty || a.animationName)")
        yes(set(fades) <= {'opacity', 'ld-fade', 'z-index'} and 'opacity' in fades, f'less motion: only a soft fade: {fades}')
    yes(p.locator('.ld.is-plain').count() == 1 and p.locator('.ld-over').count() == 0, 'less motion: nothing is drawn over the apps')
    s.b.close()
    # Frames that come late: fewer pieces, then a soft fade. (The page is told that each frame took three times as long as it did.)
    s = film.Page(pw, dpr=1, script="(() => { const f = window.requestAnimationFrame; window.__slow = (on) => { const g = f.bind(window); const real = window.requestAnimationFrame; window.requestAnimationFrame = on ? (x) => real((t) => x(t * 3)) : real } })()")
    p = s.p
    p.evaluate('() => window.__slow(true)')
    many = []
    for key in KEYS[1:5]:
        while not p.evaluate(STATE)['over'] and p.locator('.is-plain').count() == 0:
            s.on(30)
            p.wait_for_timeout(4)
        many.append(p.locator('.ld-over > i').count())
        s.open(key)
    yes(many[0] > many[1] and many[1] <= 14 and many[2] <= 14 and many[3] == 0 and p.locator('.ld.is-plain').count() == 1, f'frames come late: fewer pieces, and after three changes a soft fade: {many}')
    s.b.close()
    # A picture that will not come.
    s = film.Page(pw, dpr=1, block=f'**/land/{KEYS[2]}-*')
    s.open(KEYS[1])
    for _ in range(120):
        s.on(80)
        s.p.wait_for_timeout(3)
    yes(s.p.evaluate(STATE) == {'app': KEYS[1], 'line': LINES[KEYS[1]], 'over': False}, f'a picture that will not come: the app that is there stays: {s.p.evaluate(STATE)}')
    s.b.close()
    print(f'  out of sight, less motion, late frames ({many} sides of pieces), no picture, two apps at the start')


def island(pw):
    """No drawn island in any preview, and what is in a drawn phone stays clear of its round corners."""
    built = '\n'.join(f.read_text('utf-8', 'ignore') for f in pathlib.Path(DIST).rglob('*') if f.suffix in ('.js', '.css'))
    for w in ('h-peek-island', 'fi-island'):
        yes(w not in built, f'“{w}” is still in the app')
    s = film.Page(pw, dpr=1)
    p = s.p
    p.clock.resume()
    p.locator('.ld-go').click()
    p.locator('.fi-ready').click()
    p.locator('.rd-row[data-model="budget"]').click()
    p.wait_for_selector('.ap-frame', timeout=15000)
    p.wait_for_timeout(1500)
    p.evaluate("() => (location.hash = '#/')")
    try:
        p.get_by_role('button', name='No thanks').click(timeout=5000)  # our own question after the first app
        p.wait_for_timeout(500)
        if p.locator('.h-peek').count() == 0:
            p.evaluate("() => (location.hash = '#/')")
    except Exception:
        pass
    p.wait_for_selector('.h-peek-frame.is-shown', timeout=15000)
    try: p.wait_for_function("() => !document.querySelector('.h-peek-last')", timeout=8000)  # the picture under it goes once the app has faded in, however slow the machine
    except Exception: pass
    m = p.evaluate("""() => { const e = document.querySelector('.h-peek-screen'), f = e.querySelector('iframe'); const s = new DOMMatrix(getComputedStyle(f).transform);
      return { kids: [...e.children].map((x) => x.tagName + '.' + x.className), down: s.f, round: parseFloat(getComputedStyle(e).borderTopLeftRadius) } }""")
    yes(0 <= m['down'] <= m['round'] / 2 and len(m['kids']) == 1, f'the library: the app starts {m["down"]:.1f} points down, near the top (since 23 December; tests/moves.py tops looks at the letters): {m}')
    keep(p, 'library-no-island')
    print(f'  the library: {m}')
    s.b.close()


def frames(pw):
    """Real time, as fast as this machine can: rAF gaps while a change is on. Not a phone: there is no graphics chip here."""
    WATCH = """() => new Promise((ok) => { const gaps = []; let was = 0, begun = 0, turns = 0, on = false; const step = (t) => { const now = document.getAnimations().some((a) => a.playState === 'running' && a.effect.target.closest('.ld-over')); if (now && on && was) gaps.push(t - was); if (on && !now) turns++; on = now; was = t; begun = begun || t;
      if (turns >= 4 || t - begun > 16000) ok([gaps, turns, document.querySelector('.ld').className]); else requestAnimationFrame(step); }; requestAnimationFrame(step); })"""
    for engine in ('chrome', 'webkit'):
        b = pw.webkit.launch() if engine == 'webkit' else pw.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        c = b.new_context(viewport={'width': 402, 'height': 874}, device_scale_factor=2, has_touch=True)
        p = c.new_page()
        p.route('**/functions/v1/**', lambda r: r.fulfill(status=200, content_type='application/json', headers={'access-control-allow-origin': '*'}, body='{"ok":true,"key":true,"ai":true}'))
        p.route('**/*posthog.com/**', lambda r: r.fulfill(status=200, body='{}'))
        if engine == 'chrome':
            c.new_cdp_session(p).send('Emulation.setCPUThrottlingRate', {'rate': 4})
        p.goto(f'http://127.0.0.1:{PORT}/index.html?i=test5&land=3')
        p.wait_for_selector('.ld-app.is-on')
        gaps, turns, cls = p.evaluate(WATCH)
        gaps.sort()
        if gaps:
            print(f'  {engine}{", processor slowed four times" if engine == "chrome" else ""}: {turns} changes, {len(gaps)} frames, {len(gaps) / max(1, sum(gaps)) * 1000:.0f} a second; middle {gaps[len(gaps) // 2]:.0f} ms, one in twenty over {gaps[int(len(gaps) * 0.95)]:.0f} ms, worst {gaps[-1]:.0f} ms{"; gave up drawing" if "is-plain" in cls else ""}', flush=True)
        else:
            print(f'  {engine}: nothing drawn, {cls}')
        b.close()


PARTS = {'list': lists, 'look': look, 'turn': turn, 'button': button, 'still': still, 'island': island, 'frames': frames}


def main():
    from playwright.sync_api import sync_playwright

    t0 = time.time()
    httpd = film.serve(pathlib.Path(DIST), PORT)
    with sync_playwright() as pw:
        for x in ARGS or list(PARTS):
            print(x, flush=True)
            try:
                PARTS[x](pw)
            except Exception as e:
                F.no(f'{x} STOPPED: {type(e).__name__}: {str(e)[:400]}')
    httpd.shutdown()
    print(f'{len(F.bad)} problem(s) in {time.time() - t0:.0f}s')
    for x in F.bad:
        print(' -', x)
    sys.exit(1 if F.bad else 0)


if __name__ == '__main__':
    main()
