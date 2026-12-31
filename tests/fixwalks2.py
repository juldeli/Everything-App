"""What the second reviewer walk stopped at on 22 December 2026 (the report walker-b), each measured so that it cannot come back.

  VITE_NATIVE=1 npx vite build --outDir /tmp/reviewer/ios      and      npx vite build --outDir /tmp/reviewer/web
  python3 tests/fixwalks2.py                      every part, at 375x667 and 402x874, in Chromium (a few minutes)
  python3 tests/fixwalks2.py --only=camera,plans  these parts (their names are the functions below)
  python3 tests/fixwalks2.py --phone=se --engine=webkit --mode=dark --shots=DIR
  IOS=... WEB=... PORT=9051 (and the one after it)

The phone, the made-up server and the made-up AI are those of tests/reviewer2.py: nothing leaves this machine. A part that stops half way
is a fault. Ends with EXIT 0 when there is none."""
from shares import mine
import os, pathlib, sys, time

ARGS = sys.argv[1:]
said = lambda flag, usual: next((a.split('=', 1)[1].split(',') for a in ARGS if a.startswith(f'--{flag}=')), usual)
os.environ.setdefault('PORT', '9051')
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
sys.argv = sys.argv[:1] + ['--shots=' + said('shots', ['/tmp/fixwalks2/shots'])[0]]
import reviewer2 as R  # noqa: E402
from reviewer2 import N, WISH, ask, flat, fresh, one_app, shop, until, used  # noqa: E402
from playwright.sync_api import sync_playwright  # noqa: E402

OFF = 'The camera is off for this app.'
YES = lambda: {'ai-ok-3': True, 'terms-ok': dict(N.YES).get('terms-ok')}
SAID = 'Some apps open without it'


def pic(k, name):
    """A picture, with no look by machine: that is the walk's own work (tests/reviewer2.py)."""
    R.SHOTS.mkdir(parents=True, exist_ok=True)
    k.at.page.screenshot(path=str(R.SHOTS / f'{k.part}-{name}-{k.size}{"-dark" if k.dark else ""}.png'))


def whole(w, sel):
    """Words that are not cut: as wide and as tall as the box they are in."""
    return w.page.evaluate("(s) => { const e = document.querySelector(s); return !!e && e.scrollWidth <= e.clientWidth + 1 && e.scrollHeight <= e.clientHeight + 1; }", sel)


def meal(w):
    """Calories, at its sheet of ways to log food."""
    f = w.ready('calories', tips=False)
    w.press(f, 'Later')
    w.tips(f)
    w.press(f, 'Log food')
    return f


def camera(k):
    """1. No to the phone's own question about the camera: said at the next tap, and as its black screen closes; and not once it is on again."""
    fresh()
    w = k.phone()
    w.grow()
    opened = []
    w.page.on('filechooser', lambda c: opened.append(1))
    w.press(meal(w), 'Snap a photo', exact=False)
    until(lambda: w.has('I agree'), 6000)
    w.tap('I agree', wait=900)  # Claude's question, once, and then the camera from the same tap (26 December 2026)
    k.must(len(opened) == 1 and not w.has('Add a photo'), 'with the camera allowed "Snap a photo" does not go straight to it')
    w.page.evaluate("window.__may = false; document.querySelector('input[capture]').dispatchEvent(new Event('cancel', { bubbles: true }))")  # the phone's own question, and a no
    until(lambda: w.has('Add a photo'), 3000)
    k.must(w.has(OFF), 'the camera was just refused, and nothing says so')
    w.on('Take a photo').click(delay=90)  # a finger, which is not as quick as a test
    w.wait(700)
    pic(k, 'refused')
    k.must(w.has(OFF) and len(opened) == 1, f'the camera was just refused: the next tap says nothing (opened {len(opened)} times)')
    w.page.evaluate("window.__may = true; window.dispatchEvent(new Event('focus'))")
    w.wait(300)
    k.must(not w.has(OFF), 'switched on again in Settings, and it still says that the camera is off')
    w.page.evaluate("window.__may = false; document.querySelector('input[capture]').dispatchEvent(new Event('cancel', { bubbles: true }))")
    k.must(until(lambda: w.has(OFF), 2000), 'the camera closed with no photo, and nothing says that it is off')


def begun(k):
    """2. "Still being made" only of a step under way, and only after the yes."""
    fresh(takes=2500)
    w = k.phone()
    w.grow()
    w.page.fill('.h-start .h-box', WISH)
    w.tap('Make it', wait=900)
    until(lambda: w.has('.k-consent'), 9000)
    w.reopen()
    k.must(not until(lambda: w.has('still being made'), 2500, .05), 'closed at the question about Claude: opened again it says that the app is still being made')
    w.ctx.close()
    fresh()
    w = k.phone()
    R.begin(k, w, 'opt')
    until(lambda: any(x[0] == 'design' for x in ask()['ai']))
    ask({'settings': {'daily_usd': 0}})
    w.drive('lost', 60000)
    n = len(ask()['ai'])
    w.reopen()
    saw = until(lambda: w.has('still being made'), 2500, .05)
    pic(k, 'opened-again')
    k.must(not saw, 'it had stopped, the day being full: opened again it says that the app is still being made')
    ask({'settings': {'daily_usd': 50}})
    if until(lambda: w.has('Try again'), 9000): w.tap('Try again')
    w.drive('app', 90000)
    k.must(len(ask()['ai']) > n, 'and it cannot be gone on with')
    w.ctx.close()
    fresh(takes=6000)
    w = k.phone()
    w.grow()
    w.wish()
    until(lambda: ask()['ai'], 9000)
    w.reopen()
    k.must(until(lambda: w.has('still being made'), 3500, .05), 'a step really is under way, and it is no longer said')


def place(k):
    """3. The sentence that asks for the place is whole."""
    fresh()
    w = k.phone()
    w.grow()
    f = w.ready('running')
    w.press(f, 'Just log my runs')
    w.press(f, 'Start a run', wait=1200)
    pic(k, 'running')
    k.must(w.has('Running measures how far you go') and whole(w, '.k-sheet .k-sheet-head .h2'), 'the sentence that asks where they are is cut off')


def slow(k):
    """4. Every answer 20 seconds late: no word against it, and an app can be begun. No answer at all: the arrow still begins one."""
    fresh()
    w = k.phone(late=20000)
    w.grow()
    w.page.fill('.h-start .h-box', WISH)
    w.wait(10000)
    pic(k, 'ten-seconds')
    k.must(not w.has('.mg-line'), 'ten seconds in, it says that no app can be made: ' + (w.text('.mg-line') if w.has('.mg-line') else ''))
    w.tap('Make it', wait=600)
    k.must(until(lambda: w.has('.k-consent'), 2000), 'on a slow line the arrow does nothing')
    w.ctx.close()
    fresh()
    w = k.phone(late=40000)
    w.grow()
    until(lambda: w.has('.mg-line'), 28000)
    w.page.fill('.h-start .h-box', WISH)
    w.tap('Make it', wait=600)
    k.must(until(lambda: w.has('.k-consent'), 2500), 'no answer came, which is all there is against it, and the arrow does nothing')


def full(k):
    """5. The day's AI is used up: said on the first screen, before anything is asked, and Ready now does not offer it."""
    fresh(settings={'daily_usd': 0})
    w = k.phone()
    w.grow()
    k.must(until(lambda: w.has('No more new apps can be made today.'), 5000), 'the day is full, and the first screen does not say so')
    pic(k, 'first')
    w.page.fill('.h-start .h-box', WISH)
    w.tap('See apps that still open')
    pic(k, 'ready')
    k.must(not w.has('Make it with AI'), 'the day is full, and Ready now offers "Make it with AI"')
    w.tap('Describe my own tool')
    k.must(w.has('.mg-line') and w.page.input_value('.h-start .h-box') == WISH, 'the way back does not lead to the reason, with their words in the box')
    w.ctx.close()
    fresh()  # filled up since they came: what the app writer said is heard in Ready now too
    w = k.phone()
    w.grow()
    ask({'settings': {'daily_usd': 0}})
    w.wish()
    w.drive('lost', 30000)
    w.tap('See apps that still open')
    k.must(not w.has('Make it with AI'), 'just turned away because the day is full, and Ready now offers "Make it with AI"')
    w.ctx.close()
    fresh()  # and a phone that has only not said its name yet is still told yes
    w = k.phone()
    w.grow()
    w.wait(1500)
    k.must(not w.has('.mg-line'), 'on an ordinary day the first screen says that no app can be made')


def lookups(k):
    """6. The weather is asked about by itself, is no yes to Claude, and can be taken back."""
    fresh()
    w = k.phone()
    w.grow()
    f = w.ready('brief')
    w.press(f, "Get today's weather and news", wait=1500)
    if w.has('This needs your OK'): w.tap('Review')  # asked at once when they tapped for it (23 December 2026)
    pic(k, 'question')
    sheet = w.text('.k-sheet')
    want = 'It sends what you search for, or the town you type for the weather, to our own server, which asks the source for it. We add nothing that says who you are.'
    k.must('Can apps here look things up?' in sheet and want in sheet and 'Claude' not in sheet, f'a look-up brings "{sheet[:80]}"')
    k.must(whole(w, '.k-sheet .k-sheet-head .h2'), 'its heading is cut')
    if not w.has('Can apps here look things up?'): return
    k.must(not [x for x in w.sent if x[0] == 'net'], 'something was looked up before the yes')
    w.tap('Yes', wait=1500)
    k.must([x for x in w.sent if x[0] == 'net'], 'after the yes nothing is looked up')
    k.must(not w.read('ai-ok-3'), 'the yes to look-ups counts as one to Claude')
    f = meal(w)
    w.press(f, 'Describe it', exact=False)
    f.locator('#say-in').fill('two eggs on toast')
    w.press(f, 'Work it out', wait=1500)
    # Asked at once when they have just tapped for it in one of our own apps (26 December 2026: one pop-up fewer).
    k.must(w.has('Can we send this to Claude?') and not [x for x in w.sent if x[1].get('kind') in ('ai', 'food')], 'after a yes to look-ups, Claude is asked with no yes of its own')
    w.tap('Not now')
    w.page.evaluate("location.hash = '#/you'")
    w.wait(900)
    s = w.page.get_by_role('switch', name='Look-ups')
    k.must(s.count() and s.get_attribute('aria-checked') == 'true', 'You does not show the yes to look-ups')
    pic(k, 'you')
    s.click()
    w.wait(500)
    k.must(s.get_attribute('aria-checked') == 'false' and not w.read('look-ok'), 'and it cannot be taken back there')
    w.tap('AI permission')
    w.tap('I agree')
    k.must(not s.count(), 'with a yes to Claude, look-ups still have a switch, which would do nothing')
    f = w.ready('brief', tips=False)
    n = len([x for x in w.sent if x[0] == 'net'])
    w.press(f, "Get today's weather and news", wait=1500)
    k.must(not w.has('.nk') and len([x for x in w.sent if x[0] == 'net']) > n, 'a yes to Claude no longer covers look-ups')


def safe(k):
    """7. The safety page says one thing about websites."""
    w = k.phone(planted=used('app-ios'))
    w.page.evaluate("location.hash = '#/safe'")
    w.wait(700)
    k.must(w.has('Open any website but the pages in Sources') and not w.has('Open a website'), 'the safety page says that no app opens a website, and that Sources does')


def deleted(k):
    """8. Delete my data says that it is done, once; and what stays is said, at any age that can ask for anything."""
    fresh()
    w = k.phone(planted={**used('app-ios'), **one_app()})
    w.page.evaluate("location.hash = '#/you'")
    w.wait(900)
    w.tap('Delete my data')
    k.must(w.has('and counts with no name'), 'an adult is not told that the counts stay')
    w.page.locator('.k-sheet button', has_text='Delete everything').click(delay=1000)
    until(lambda: w.has('.h-start'), 15000)
    line = w.toast(3000)
    pic(k, 'done')
    k.must(line == 'Your data is deleted', f'after "Delete everything" it says "{line}"')
    w.reopen()
    k.must(not w.toast(1800), 'and says it again the next time')
    w.ctx.close()
    # From 13 to 17 as well: our own line for each thing asked for stays, with the name taken off, whether or not screens are counted
    # (reworded with the privacy work, 22 December 2026).
    u = used('app-ios')
    u['settings'].update(age='teen', track=False)
    w = k.phone(planted=u)
    w.page.evaluate("location.hash = '#/you'")
    w.wait(900)
    w.tap('Delete my data')
    k.must(w.has('and counts with no name'), '13 to 17: what stays is not said')
    w.ctx.close()


# What of the run's screen is on the screen: the feet of its three names, and whether each can be read.
FOOT = "() => [...document.querySelectorAll('#go .rn-ctl small')].map((e) => { const r = e.getBoundingClientRect(); return Math.round(innerHeight - r.bottom); })"


def running(k):
    """9. Running: End, Pause and Skip whole, the word about GPS on its own line, and the clock after the answer."""
    fresh()
    w = k.phone()
    w.grow()
    f = w.ready('running')
    w.press(f, 'First 5K', exact=False)
    w.press(f, 'Start')
    w.press(f, 'Start run', wait=3200)
    k.must(f.evaluate("document.querySelector('#dial .big').textContent") == '5:00', 'the clock runs while they are still being asked where they are')
    w.tap('Continue', wait=300)
    w.wait(2500)
    pic(k, 'refused')
    feet = f.evaluate(FOOT)
    k.must(len(feet) == 3 and min(feet) >= 4, f'the names of End, Pause and Skip are cut by the bottom of the screen: {feet}')
    k.must(f.evaluate("document.querySelector('#dial .big').textContent") != '5:00', 'answered, and the clock does not run')
    figs = flat(f.evaluate("document.querySelector('#g-live-figs').innerText"))
    k.must('GPS' not in figs and 'GPS not allowed' in f.evaluate('document.body.innerText'), f'the word about GPS stands as the name of the time: {figs}')
    more = f.evaluate("(() => { const s = document.querySelector('#go .ui-scroll'); return s.scrollHeight - s.clientHeight; })()")
    k.must(more <= 1, f'the run screen has to be scrolled, by {more}')
    w.press(f, 'Pause')
    was = f.evaluate("document.querySelector('#dial .big').textContent")
    w.wait(1500)
    k.must(f.evaluate("document.querySelector('#dial .big').textContent") == was, 'Pause does not stop the clock')
    w.ctx.close()
    w = k.phone(place={'nothing': 1})  # a yes, and no word from GPS for a long time: they can begin by hand
    w.page.evaluate("window.__place = null")
    w.grow()
    f = w.ready('running')
    w.press(f, 'Just log my runs')
    w.press(f, 'Start a run', wait=1200)
    w.page.evaluate("Capacitor.nativePromise = ((was) => async (p, m, o) => (m === 'placeStart' ? {} : was(p, m, o)))(Capacitor.nativePromise)")
    w.tap('Continue', wait=1200)
    pic(k, 'waiting')
    f.locator('#g-play').click()
    w.wait(2300)
    k.must(f.evaluate("document.querySelector('#dial .big').textContent") not in ('0:00',), 'GPS says nothing, and Start does not begin the run')


def voice(k):
    """10. What VoiceOver is given for a card in the library, which it cannot hold, and for a look."""
    w = k.phone(planted={**used('app-ios'), **one_app()})
    w.wait(900)
    opt = w.page.get_by_role('button', name='Options for Words', exact=True)
    k.must(opt.count() == 1, f'{opt.count()} buttons called "Options for Words" in the library')
    opt.first.evaluate('(e) => { e.focus({ preventScroll: true }); e.click(); }')
    w.wait(900)
    said = w.page.evaluate("() => { const m = document.activeElement.closest('.h-hold'); return m ? m.getAttribute('aria-label') + ' ' + document.getElementById(m.getAttribute('aria-describedby')).innerText : ''; }")
    k.must(all(x in said for x in ('Options for Words', 'Added', 'Can keep')), f'the menu of a card is read as "{said}"')
    w.ctx.close()
    fresh()
    w = k.phone()
    R.begin(k, w, 'look')
    w.page.wait_for_selector('.q-look')
    for x in w.page.locator('.aq-new .q-look').all():
        name, shown = x.get_attribute('aria-label') or '', flat(x.locator('.jn-mock b, .aq-name').first.inner_text())
        k.must(shown in name and x.get_attribute('aria-pressed') == 'false', f'the look {shown} is read as "{name}", and whether it is chosen is not said')


def plans(k):
    """11. Plans on: Ready now is named as open only while an app there opens, and a plan that never went is not back."""
    base = {**used('web-tester'), 'terms-ok': YES()['terms-ok']}
    fresh()
    w = shop(k, planted=base)
    w.page.evaluate("location.hash = '#/you'")
    w.wait(900)
    w.tap('AI permission')
    pic(k, 'before')
    k.must(w.has('.k-consent') and w.has(SAID), 'before the plans Ready now is open, and the question no longer says so')
    w.ctx.close()
    w = shop(k, planted={**base, 'pay-demo-first': True, **one_app()})
    w.page.evaluate("location.hash = '#/you'")
    w.wait(900)
    w.tap('AI permission')
    k.must(w.has('.k-consent') and not w.has(SAID), 'after "Not now" to the plans nothing opens, and the question says that Ready now does')
    pic(k, 'question')
    w.tap('Not now')
    w.page.evaluate("location.hash = '#/start'")
    w.wait(900)
    ask({'answer': {'ping': {'status': 200, 'body': {'ok': True, 'ai': False, 'why': 'off'}}}})
    w.page.evaluate("document.dispatchEvent(new Event('visibilitychange'))")
    w.page.fill('.h-start .h-box', WISH)
    w.tap('Make it', wait=1500)
    if w.has('.mg-line'): k.must('still open' not in w.text('.mg-line'), 'and so does the line on the first screen')
    ask({'answer': None})
    w.ctx.close()
    w = shop(k, '&as=trial', planted={**base, 'pay-demo-first': True, **one_app()})
    w.page.evaluate("location.hash = '#/you'")
    w.wait(900)
    w.tap('Restore purchases', wait=200)
    line = w.toast()
    k.must(line == 'Your plan is on', f'the plan never went, and Restore purchases says "{line}"')


def small(k):
    """The small ones of the report."""
    fresh(takes=2500)
    w = k.phone()
    R.begin(k, w, 'opt')
    w.drive('keep')
    until(lambda: any(x[0] == 'code' for x in ask()['ai']))
    w.signal(False)
    until(lambda: w.has('Waiting for your connection'), 15000)
    w.wait(500)
    pic(k, 'no-signal')
    k.must(not w.has('It is being made'), 'with no connection it says that the app is being made now')
    w.ctx.close()
    w = k.phone(big=True, planted=used('app-ios'))
    w.page.evaluate("location.hash = '#/you'")
    w.wait(900)
    pic(k, 'largest')
    cut = w.page.evaluate("[...document.querySelectorAll('.y-row .r-title')].filter((e) => e.scrollWidth > e.clientWidth + 1).map((e) => e.textContent)")
    k.must(not cut, f'at the largest text these are cut in You: {cut}')
    w.ctx.close()
    w = k.phone()
    w.grow()
    f = meal(w)
    w.press(f, 'Describe it', exact=False)
    w.wait(600)  # the sheet has come up by then, also in WebKit
    b = f.evaluate("(() => { const r = document.querySelector('#say-go').getBoundingClientRect(); return innerHeight - r.bottom; })()")
    pic(k, 'describe')
    k.must(b >= 0, f'"Work it out" is cut by the bottom of the screen: {b:.0f}')
    f.locator('#say-in').fill('two eggs on toast')
    w.press(f, 'Work it out', wait=1500)
    w.tap('Not now', wait=1200)
    pic(k, 'calories-no')
    t = flat(f.evaluate("document.querySelector('#est').innerText"))
    k.must('another way' not in t and 'OK to ask Claude' in t, f'after a no to Claude, Calories says: {t[:140]}')
    w.ctx.close()
    w = k.phone()
    w.grow('Under 13')
    pic(k, 'under-13')
    k.must(w.has('These are all yours') and not w.has('ready-made tools'), 'under 13 it says "tools", or nothing')
    k.must(not w.page.locator('.k-toast').count(), 'and the line lies over the title')


FADE = """async () => { const b = document.querySelector('#go'), out = []; const cv = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  const rgb = (c) => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); return [...cv.getImageData(0, 0, 1, 1).data]; };
  const lum = (c) => { const f = (v) => ((v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * f(c[0]) + .7152 * f(c[1]) + .0722 * f(c[2]); };
  b.click(); const t0 = performance.now();
  while (performance.now() - t0 < 900) { await new Promise(requestAnimationFrame); const s = getComputedStyle(b); let g = rgb(s.backgroundColor); if (g[3] < 250) { let p = b.parentElement, u = [255, 255, 255, 255]; while (p) { const q = rgb(getComputedStyle(p).backgroundColor); if (q[3] > 250) { u = q; break; } p = p.parentElement; } const a = g[3] / 255; g = [0, 1, 2].map((i) => g[i] * a + u[i] * (1 - a)); }
    const x = lum(rgb(s.color)), y = lum(g); out.push([Math.round(performance.now() - t0), +((Math.max(x, y) + .05) / (Math.min(x, y) + .05)).toFixed(2), b.textContent]); }
  return out; }"""


def fade(k):
    """12. A button that changes colour can be read all the way: Fasting, from "Start 16:8 fast" to "End fast early"."""
    w = k.phone(planted=used('app-ios'))
    f = w.ready('fasting')
    f.evaluate("document.documentElement.classList.remove('ui-still')")
    seen = [x for x in f.evaluate(FADE) if x[2].startswith('End fast')]
    low = min(seen, key=lambda x: x[1]) if seen else None
    poor = [x[0] for x in seen if x[1] < 4.4]
    print(f'    {k.size}: lowest contrast {low[1] if low else None} at {low[0] if low else None} ms, under 4.4 in {len(poor)} of {len(seen)} frames', flush=True)
    k.must(seen and not poor, f'the words of the button cannot be read as it changes colour: {low}, from {poor[:1]} to {poor[-1:]} ms')


PARTS = [camera, begun, place, slow, full, lookups, safe, deleted, running, voice, plans, small, fade]


def main():
    if '--list' in ARGS: return print('\n'.join(f'{p.__name__:9} {flat(p.__doc__)}' for p in PARTS))
    only, found, server = said('only', None), [], R.serve()
    try:
        with sync_playwright() as pw:
            for engine in said('engine', ['chromium']):
                browser = getattr(pw, engine).launch()
                for part in mine(PARTS):
                    if only and part.__name__ not in only: continue
                    for size in said('phone', ['se', 'pro']):
                        for mode in said('mode', ['light']):
                            t, k = time.time(), R.Kit(browser, engine, 'f', part.__name__, size, mode == 'dark')
                            try: part(k)
                            except Exception as e:
                                k.fault('it stopped: ' + ' '.join(str(e).split())[:300])
                                try: pic(k, 'STOPPED')
                                except Exception: pass
                            for w in k.phones:
                                for e in w.wrong:
                                    if 'service' in e.lower() and 'worker' in e.lower(): continue  # the test's own, in a sealed frame
                                    k.fault('the page threw: ' + e)
                                try: w.ctx.close()
                                except Exception: pass
                            found += k.found
                            print(f'{"ok  " if not k.found else "FAIL"} {part.__name__:9} {size:4} {engine} {mode} {time.time() - t:.0f}s', flush=True)
                browser.close()
    finally:
        if server: server.terminate()
    print(f'FIXWALKS2 {len(found)} faults')
    print('EXIT', 1 if found else 0)
    os._exit(1 if found else 0)


if __name__ == '__main__':
    main()
