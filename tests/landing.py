#!/usr/bin/env python3
"""The first landing screen on trial, ?land=1, 2 and 3 (22 December 2026): an app that fills the phone, one line, one button, and three ways
one app turns into the next. The question behind the button is tests/first.py. Every server is stood in for.

  npm run build && python3 tests/landing.py [PART ...] [--dist=DIR] [--shots=DIR]

  look     each style and each app at 375x667 and 402x874, light and dark: only the app, one line and one button; no broken law of layout;
           nothing of the app under the phone's clock; the line belongs to the app on show
  turn     a new app every 3 seconds, the change just under one of them; the window is never empty; the change begins on the very picture that
           was there and ends on the very one that comes; round to the first again
  button   it works from the first moment, in the middle of a change too, and leads to the question and three apps in all three styles
  still    out of sight everything stops; less motion: a soft fade and nothing else; no graphics chip: the same; a picture that will not
           come: the app that is there stays
  island   no phone drawn anywhere has an island, and what is in it stays clear of its round corners
  frames   how many frames come late with the processor slowed four times, and in WebKit (a report: this machine has no graphics chip)"""
import io, os, pathlib, re, sys, time

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
ARGS = [a for a in sys.argv[1:] if not a.startswith('--')]
OPT = dict(a[2:].split('=', 1) if '=' in a else (a[2:], '1') for a in sys.argv[1:] if a.startswith('--'))
os.environ.setdefault('PORT', '9133')
DIST = OPT.get('dist', os.path.join(ROOT, 'dist'))
sys.argv = [sys.argv[0]]
sys.path[:0] = [HERE, os.path.join(ROOT, 'tools', 'land')]
import film  # noqa: E402  (its page: the clock and every movement moved on by hand)
import first as F  # noqa: E402  (the words no screen may say)
import laws as L  # noqa: E402

PORT = film.PORT
LINES = {'workouts': 'Know what you lifted last time', 'flashcards': 'Get ready for your Spanish test', 'split': 'See who owes what', 'cat': 'A cat that naps while you work'}
KEYS = list(LINES)
SIZES = [('375x667', (375, 667), 0, 0), ('402x874', (402, 874), 59, 34)]
STATE = """() => ({ app: document.querySelector('.ld-app.is-on')?.dataset.app, line: document.querySelector('.ld-line')?.textContent, over: !!document.querySelector('.ld-over.is-on') })"""
yes = F.yes


def shot(p, clip=None):
    from PIL import Image
    return Image.open(io.BytesIO(p.screenshot(**({'clip': clip} if clip else {})))).convert('RGB')


def keep(p, name):
    if OPT.get('shots'):
        os.makedirs(OPT['shots'], exist_ok=True)
        p.screenshot(path=os.path.join(OPT['shots'], name + '.png'))


def look(pw):
    n = 0
    for tag, size, top, foot in SIZES:
        for dark in (False, True):
            for style in '123':
                s = film.Page(pw, style, size, top, foot, dark, dpr=1)
                p = s.p
                p.add_script_tag(content=L.CHECK)
                for key in (KEYS[1:] + KEYS[:1]) if style == '1' else KEYS[1:2]:  # they stand there the same in all three
                    s.open(key)
                    s.on(900)
                    name = f'{key} {tag} {"dark" if dark else "light"}, style {style}'
                    st = p.evaluate(STATE)
                    yes(st == {'app': key, 'line': LINES[key], 'over': False}, f'{name}: {st}')
                    for f in L.check(p, '.ld'):
                        F.no(f"{name}: law {f['law']}: {f['say'][:170]}")
                    text = p.locator('.ld').inner_text().split('\n')
                    yes([t for t in text if t.strip()] == [LINES[key], 'Make one for me'], f'{name}: only the line and the button are written on it: {text}')
                    F.words_ok(name, '\n'.join(text))
                    yes(p.locator('.ld button, .ld a, .ld input, .ld textarea').count() == 1, f'{name}: one thing to tap')
                    m = p.evaluate("""() => { const r = (q) => document.querySelector(q).getBoundingClientRect(); const w = r('.ld-win'), g = r('.ld-app.is-on .ld-page'), b = r('.ld-go'), i = document.querySelector('.ld-app.is-on img.is-on');
                      return { win: [w.left, w.top, w.width, w.height], page: g.top, button: [b.height, b.bottom], pics: [...document.querySelectorAll('.ld-app.is-on img')].every((x) => x.complete && x.naturalWidth > 700), ratio: i.naturalWidth / i.naturalHeight / (g.width / g.height), over: document.querySelector('.ld').scrollHeight - innerHeight } }""")
                    yes(m['win'][:3] == [0, 0, size[0]] and m['win'][3] > size[1] * 0.66, f'{name}: the app fills most of the screen: {m["win"]}')
                    yes(m['page'] >= max(top, 10), f'{name}: nothing of it is under the clock: it starts at {m["page"]}')
                    yes(m['button'][0] >= 50 and m['button'][1] <= size[1] - foot - 10 and m['over'] <= 0, f'{name}: the button is whole and big: {m}')
                    yes(m['pics'] and abs(m['ratio'] - 1) < 0.01, f'{name}: its pictures are here, and never squashed: {m}')
                    if style == '1':
                        keep(p, f'{key}-{tag}-{"dark" if dark else "light"}')
                    n += 1
                s.b.close()
    print(f'  {n} looks')


def turn(pw):
    from PIL import ImageChops, ImageStat
    apart = lambda a, b: sum(ImageStat.Stat(ImageChops.difference(a, b)).mean) / 3
    for style in '123':
        for tag, size, top, foot in SIZES:
            s = film.Page(pw, style, size, top, foot, dpr=1)
            p = s.p
            s.open('flashcards')
            win = p.evaluate("() => { const r = document.querySelector('.ld-win').getBoundingClientRect(); return { x: 0, y: 0, width: r.width, height: r.height } }")
            seen = []
            s.on(60)
            near = 5 if style == '3' else 1.6  # the shards are a frame's movement on by the first picture that can be taken of them, all over the window
            for key in ('split', 'cat', 'workouts', 'flashcards'):
                # Up to the last moment of the app that is there.
                t = 0
                before = None
                while not p.evaluate(STATE)['over'] and t < 4000:
                    if t >= 1840:
                        before = shot(p, win)
                    s.on(20)
                    p.wait_for_timeout(8)
                    t += 20
                begun = t
                start = shot(p, win)
                yes(apart(before, start) < near, f'style {style} {tag}, to {key}: it begins on the picture that was there: {apart(before, start):.2f} apart')
                empty = 0
                end = start
                while p.evaluate(STATE)['over'] and p.evaluate(STATE)['app'] != key and t < 6000:
                    end = shot(p, win)
                    lo, hi = zip(*end.getextrema())
                    empty += max(hi[i] - lo[i] for i in range(3)) < 60
                    s.on(20)
                    t += 20
                s.on(60)
                now = shot(p, win)
                st = p.evaluate(STATE)
                yes(st['app'] == key and st['line'] == LINES[key], f'style {style} {tag}: {key} came with its line: {st}')
                yes(empty == 0, f'style {style} {tag}, to {key}: the window was empty in {empty} frames')
                yes(apart(end, now) < near + 0.2, f'style {style} {tag}, to {key}: it ends on the app that stands there: {apart(end, now):.2f} apart')
                yes(2850 <= t + 60 <= 3250 and 850 <= t - begun <= 1080, f'style {style} {tag}: {key} after {t + 60} ms, {t - begun} of them the change')
                seen.append((t + 60, t - begun))
            print(f'  style {style} {tag}: a new app after {", ".join(str(a) for a, _ in seen)} ms; the change {seen[0][1]} ms')
            s.b.close()


def button(pw):
    for style in '123':
        s = film.Page(pw, style, dpr=1)
        p = s.p
        while not p.evaluate(STATE)['over']:
            s.on(30)
            p.wait_for_timeout(8)
        s.on(300)
        p.locator('.ld-go').click(timeout=1500)
        p.wait_for_selector('.fi .fi-area', timeout=3000)
        yes(p.locator('.fi-head').inner_text().replace('\n', ' ') == 'What do you want help with?' and p.locator('.ld').count() == 0, f'style {style}: the button works in the middle of a change')
        s.on(600)
        keep(p, f'question-{style}')
        p.get_by_role('button', name='Back').click()
        p.wait_for_selector('.ld-go', timeout=3000)
        p.locator('.ld-go').click(timeout=1500)  # the first moment
        p.wait_for_selector('.fi .fi-area', timeout=3000)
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
        yes(p.locator('.fi-card').count() == 3 and 'Budget' in p.locator('.fi-card').first.inner_text(), f'style {style}: what they say brings three apps')
        s.b.close()
    print('  the button in the middle of a change, and at once; the question; three apps')


def still(pw):
    for style in '123':
        s = film.Page(pw, style, dpr=1)
        p = s.p
        s.open('flashcards')
        p.evaluate("() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => window.__away }); window.__away = true; document.dispatchEvent(new Event('visibilitychange')) }")
        for _ in range(40):
            s.on(200)
        yes(p.evaluate(STATE) == {'app': 'flashcards', 'line': LINES['flashcards'], 'over': False}, f'style {style}: out of sight nothing goes on: {p.evaluate(STATE)}')
        p.evaluate("() => { window.__raf = 0; const f = window.requestAnimationFrame; window.requestAnimationFrame = (x) => (window.__raf++, f(x)) }")
        for _ in range(20):
            s.on(200)
        yes(p.evaluate('window.__raf') == 0, f'style {style}: and nothing is drawn: {p.evaluate("window.__raf")} frames asked for')
        p.evaluate("() => { window.__away = false; document.dispatchEvent(new Event('visibilitychange')) }")
        s.open('split')
        s.b.close()
        # Out of sight in the middle of a change.
        s = film.Page(pw, style, dpr=1)
        p = s.p
        while not p.evaluate(STATE)['over']:
            s.on(30)
            p.wait_for_timeout(8)
        s.on(300)
        was = p.evaluate(STATE)['app']
        p.evaluate("() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); document.dispatchEvent(new Event('visibilitychange')) }")
        for _ in range(10):
            s.on(100)
        st = p.evaluate(STATE)
        yes(st == {'app': was, 'line': LINES[was], 'over': False}, f'style {style}: away in the middle of a change: the app stands there whole: {st}')
        s.b.close()
    # Less motion; no graphics chip; a picture that will not come.
    for name, style, how in (('less motion', '1', 'calm'), ('no graphics chip', '2', 'nogl')):
        s = film.Page(pw, style, dpr=1, **{how: True})
        p = s.p
        for key in KEYS[1:]:
            s.open(key)
            yes(p.evaluate(STATE)['line'] == LINES[key], f'{name}: {key} with its line')
        a = shot(p)
        yes(p.locator('.ld.is-plain').count() == 1 and p.locator('.ld-over').count() == 0, f'{name}: nothing is drawn over the apps')
        fades = p.evaluate("() => document.querySelector('.ld').getAnimations({ subtree: true }).map((a) => a.transitionProperty || a.animationName)")
        yes(set(fades) <= {'opacity', 'ld-fade'} | ({'ld-breathe', 'ld-tap'} if how == 'nogl' else set()), f'{name}: only a soft fade: {fades}')
        s.b.close()
    s = film.Page(pw, '1', dpr=1, block='**/land/split-*')
    s.open('flashcards')
    for _ in range(120):
        s.on(80)
        s.p.wait_for_timeout(4)
    yes(s.p.evaluate(STATE) == {'app': 'flashcards', 'line': LINES['flashcards'], 'over': False}, f'a picture that will not come: the app that is there stays: {s.p.evaluate(STATE)}')
    s.b.close()
    print('  out of sight, less motion, no graphics chip, no picture')


def island(pw):
    """Order: no drawn island in any preview, and the space at the top stays."""
    built = '\n'.join(f.read_text('utf-8', 'ignore') for f in pathlib.Path(DIST).rglob('*') if f.suffix in ('.js', '.css'))
    for w in ('h-peek-island', 'fi-island'):
        yes(w not in built, f'“{w}” is still in the app')
    s = film.Page(pw, '1', dpr=1)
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
    p.wait_for_timeout(600)
    m = p.evaluate("""() => { const e = document.querySelector('.h-peek-screen'), f = e.querySelector('iframe'); const s = new DOMMatrix(getComputedStyle(f).transform);
      return { kids: [...e.children].map((x) => x.tagName + '.' + x.className), down: s.f, round: parseFloat(getComputedStyle(e).borderTopLeftRadius) } }""")
    yes(0 <= m['down'] <= m['round'] / 2 and len(m['kids']) == 1, f'the library: the app starts {m["down"]:.1f} points down, near the top (since 23 December; tests/moves.py tops looks at the letters): {m}')
    keep(p, 'library-no-island')
    print(f'  the library: {m}')
    s.b.close()


def frames(pw):
    """Real time, as fast as this machine can: rAF gaps while a change is on. Not a phone: there is no graphics chip here."""
    WATCH = """() => new Promise((ok) => { const gaps = []; let was = 0, begun = 0, turns = 0, on = false; const step = (t) => { const now = !!document.querySelector('.ld-over.is-on'); if (now && on && was) gaps.push(t - was); if (on && !now) turns++; on = now; was = t; begun = begun || t;
      if (turns >= 3 || t - begun > 16000) ok([gaps, turns, document.querySelector('.ld').className]); else requestAnimationFrame(step); }; requestAnimationFrame(step); })"""
    for engine in ('chrome', 'webkit'):
        for style in '123':
            b = pw.webkit.launch() if engine == 'webkit' else pw.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
            c = b.new_context(viewport={'width': 402, 'height': 874}, device_scale_factor=2, has_touch=True)
            p = c.new_page()
            p.route('**/functions/v1/**', lambda r: r.fulfill(status=200, content_type='application/json', headers={'access-control-allow-origin': '*'}, body='{"ok":true,"key":true,"ai":true}'))
            p.route('**/*posthog.com/**', lambda r: r.fulfill(status=200, body='{}'))
            if engine == 'chrome':
                c.new_cdp_session(p).send('Emulation.setCPUThrottlingRate', {'rate': 4})
            p.goto(f'http://127.0.0.1:{PORT}/index.html?i=test5&land={style}')
            p.wait_for_selector('.ld-app.is-on')
            gaps, turns, cls = p.evaluate(WATCH)
            gaps.sort()
            if gaps:
                print(f'  {engine}{", processor slowed four times" if engine == "chrome" else ""}, style {style}: {turns} changes, {len(gaps)} frames, {len(gaps) / max(1, sum(gaps)) * 1000:.0f} a second; middle {gaps[len(gaps) // 2]:.0f} ms, one in twenty over {gaps[int(len(gaps) * 0.95)]:.0f} ms, worst {gaps[-1]:.0f} ms{"; gave up drawing" if "is-plain" in cls else ""}', flush=True)
            else:
                print(f'  {engine}, style {style}: nothing drawn, {cls}')
            b.close()


PARTS = {'look': look, 'turn': turn, 'button': button, 'still': still, 'island': island, 'frames': frames}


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
