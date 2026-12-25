#!/usr/bin/env python3
"""Julian's page for the testers (public/testers.html), and the two sheets only the TestFlight build has (pieces/TesterSheets.tsx). 24 December 2026.

  IOS=/a/testflight/build python3 tests/testers.py [--shots=DIR]      IOS: VITE_NATIVE=1 VITE_LINK_CODE=app-tf-... npx vite build
What the server does behind both is tried on a real database: scripts/abuse-check.mjs, "the testers". Nothing here reaches the live app."""
import json, os, re, sys
os.environ.setdefault('PORT', '9581')
import pathlib
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
SHOTS = next((a.split('=', 1)[1] for a in sys.argv if a.startswith('--shots=')), '')
sys.argv = [a for a in sys.argv if not a.startswith('--shots')]
import sheets as S  # noqa: E402
from sheets import fault, say  # noqa: E402

KEY = 'a-key-of-twenty-letters'
PEOPLE = [{'no': 3, 'name': '<img src=x onerror=window.bad=1>', 'paused': False, 'last': '2026-12-23T22:00:00Z', 'say': None, 'seen': False, 'apps': 7, 'changes': 12, 'today': 3.41, 'total': 9.2},
          {'no': 7, 'name': '', 'paused': False, 'last': '2026-12-23T20:00:00Z', 'say': 'Take it easy today, please.', 'seen': True, 'apps': 1, 'changes': 0, 'today': 0.4, 'total': 0.4}]


def page(b, dark=False, size=(402, 874)):
    asked, state = [], {'people': json.loads(json.dumps(PEOPLE)), 'credit': None}
    ctx = b.new_context(viewport={'width': size[0], 'height': size[1]}, device_scale_factor=2, color_scheme='dark' if dark else 'light', has_touch=True)
    def server(route):
        q = json.loads(route.request.post_data)
        asked.append(q)
        head = {'Access-Control-Allow-Origin': '*'}
        if q.get('key') != KEY: return route.fulfill(status=403, headers=head, content_type='application/json', body='{"ok":false,"why":"no"}')
        who = next((p for p in state['people'] if p['no'] == q.get('no')), None)
        if q['op'] == 'tester' and q['what'] == 'say': who.update(say=q['words'], seen=False)
        if q['op'] == 'tester' and q['what'] in ('pause', 'go'): who['paused'] = q['what'] == 'pause'
        if q['op'] == 'tester' and q['what'] == 'credit': state['credit'] = float(q['words'])
        route.fulfill(status=200, headers=head, content_type='application/json', body=json.dumps({'ok': True, 'today': 3.81, 'week': 14.2, 'month': 163.55, 'tests': 1.2, 'credit': state['credit'], 'credit_at': '2026-12-23T22:00:00Z', 'push': False, 'people': state['people']}))
    ctx.route('**/functions/v1/**', server)
    p = ctx.new_page()
    p.set_default_timeout(8000)
    return ctx, p, asked


def part_page(b):
    ctx, p, asked = page(b)
    p.goto(S.BASE + 'testers.html')
    p.wait_for_selector('#keyform:not([hidden])')
    if asked: fault('page', 'it asked our server with no key')
    p.fill('#key', 'not-the-right-key-at-all'); p.locator('#keyform button').click()
    p.wait_for_timeout(300)
    if 'not right' not in p.inner_text('#note') or p.locator('.card').count(): fault('page', 'a wrong key is not turned away')
    p.goto('about:blank')
    p.goto(S.BASE + 'testers.html#k=' + KEY)
    p.wait_for_selector('section.card')
    if KEY in p.url: fault('page', 'the key stays in the address')
    if p.evaluate('window.bad') or p.locator('main img').count(): fault('page', 'a name somebody typed is read as a page')
    words = p.inner_text('main')
    for w in ('$3.81', '$14.20', '$163.55', 'Tester 7', '7 apps', '12 changes', '1 app ', '0 changes', 'Seen: “Take it easy today, please.”', 'Alerts to your phone are off.'):
        if w not in words: fault('page', f'"{w}" is not on it')
    first = p.locator('section.card').first
    first.get_by_role('button', name='Pause new apps').tap()
    p.wait_for_selector('text=New apps are paused. The ones')
    first.get_by_role('button', name='Let them make apps').tap()
    p.wait_for_function("() => !document.body.innerText.includes('New apps are paused. The ones')")
    last = p.locator('section.card').last
    last.get_by_role('button', name='Send a message').tap()
    p.locator('textarea').fill('Hello')
    if SHOTS: p.screenshot(path=SHOTS + '/page-say.png', full_page=True)
    p.get_by_role('button', name='Send to Tester 7').tap()
    p.wait_for_selector('text=Not seen yet: “Hello”')
    p.locator('input[inputmode=decimal]').fill('$48.20'); p.get_by_role('button', name='Set').tap()
    p.wait_for_selector('text=about $48.20')
    if [(q.get('what'), q.get('no')) for q in asked if q['op'] == 'tester'] != [('pause', 3), ('go', 3), ('say', 7), ('credit', None)]: fault('page', f'its buttons asked for {asked}')
    for size in ((402, 874), (320, 568)):
        p.set_viewport_size({'width': size[0], 'height': size[1]})
        if p.evaluate('document.documentElement.scrollWidth > innerWidth'): fault('page', f'wider than the phone at {size[0]}')
        low = p.evaluate("[...document.querySelectorAll('button, input')].filter((e) => e.offsetHeight && e.offsetHeight < 44).length")
        if low: fault('page', f'{low} buttons under 44 points')
    ctx.close()
    if SHOTS:
        for dark in (False, True):
            ctx, p, _ = page(b, dark)
            PEOPLE[0]['name'] = 'Sam'
            p.goto(S.BASE + 'testers.html#k=' + KEY); p.wait_for_selector('section.card'); p.wait_for_timeout(200)
            p.screenshot(path=f"{SHOTS}/page-{'dark' if dark else 'light'}.png", full_page=True); ctx.close()
    say('page: nothing without the key; the sums, the rows and all four buttons; a name is only ever words')


def part_sheets(b):
    said = {'ok': True, 'key': True, 'ai': True, 'tester': {'ask': True, 'paused': False}}
    p = S.Phone(b, at='ios/', query='', tools=[S.tool('waterap1', 'Water')], pages={'waterap1': S.page_of('water')}, ping=said)
    p.page.wait_for_selector('text=What should we call you?')
    p.page.wait_for_timeout(500)
    if SHOTS: p.page.screenshot(path=SHOTS + '/name.png')
    p.page.locator('.k-sheet input').fill('Sam')
    p.ping = {**said, 'tester': {'ask': False, 'paused': False, 'say': 'Take it easy today, please.\nThank you.', 'id': 2}}
    p.press('Save')
    p.page.wait_for_selector('text=A message for you')
    pings = [q for f, q in p.sent if f == 'ai']
    if pings[-1].get('name') != 'Sam' or 'name' in pings[0]: fault('sheets', f'the name went as {pings}')
    p.page.wait_for_timeout(500)
    if SHOTS: p.page.screenshot(path=SHOTS + '/message.png')
    p.press('OK')
    p.page.wait_for_timeout(500)
    if [q for f, q in p.sent if f == 'ai'][-1].get('seen') != 2: fault('sheets', 'it does not say that the message was seen')
    if p.page.locator('.k-sheet').count(): fault('sheets', 'a sheet stays')
    p.page.reload(); p.page.wait_for_selector('#app .scr'); p.page.wait_for_timeout(1500)
    if p.page.locator('.k-sheet').count(): fault('sheets', f'it is asked, or shown, again: {p.sheet()[:60]}')
    p.done('sheets')
    say('sheets: the name once, the message once, and our server is told of both')


def part_designs(b):
    """New designs, under You in the TestFlight build alone (25 December 2026: Julian uses TestFlight only). A visit: his own library is as it was."""
    said = {'ok': True, 'key': True, 'ai': True, 'tester': {'ask': False, 'paused': False}}
    p = S.Phone(b, at='ios/', query='', tools=[S.tool('waterap1', 'Water')], pages={'waterap1': S.page_of('water')}, ping=said)
    g = p.page
    g.wait_for_selector('#app .scr')
    g.evaluate("location.hash = '#/you'")
    g.locator('text=New designs').first.click()
    g.wait_for_selector('.ds-card', timeout=20000)
    names = g.locator('.ds-card').evaluate_all("l => l.map(x => x.getAttribute('aria-label'))")
    if SHOTS:
        g.wait_for_timeout(2500)  # timing: only for the picture
        g.screenshot(path=SHOTS + '/designs.png')
    for n in names:
        g.locator(f'.ds-card[aria-label="{n}"]').click(); g.locator('.ds-go').click()
        g.locator('.ds').wait_for(state='detached', timeout=10000)
        fr = None
        for _ in range(50):
            fr = next((f for f in g.frames[1:] if f.url == 'about:srcdoc' and f.evaluate("() => document.body.innerText.trim().length > 40 && [...document.images].some(i => i.naturalWidth && i.offsetWidth > 60)")), None)
            if fr: break
            g.wait_for_timeout(200)  # timing: the app starts in its own frame, looked at five times a second
        if not fr: fault('designs', f'{n} did not open with its pictures'); break
        g.wait_for_timeout(800)  # timing: the last of its pictures
        lost = fr.evaluate("() => [...document.images].filter(i => i.offsetWidth && i.complete && !i.naturalWidth).map(i => i.src.slice(-40))")
        if lost: fault('designs', f'{n}: pictures that are not in the build: {lost[:3]}')
        if SHOTS: g.screenshot(path=f'{SHOTS}/design-{n}.png')
        g.go_back(); g.wait_for_selector('.ds-card', timeout=10000)
    g.locator('text=Back to my apps').click()
    g.wait_for_function("() => !document.querySelector('.ds') && document.body.innerText.includes('Water')", timeout=15000)
    if 'Plant Care' in g.inner_text('body'): fault('designs', 'the example library stands where his own should')
    kept = g.evaluate('''async () => JSON.stringify(localStorage) + (await Promise.all((await indexedDB.databases()).map(d => new Promise(done => { const r = indexedDB.open(d.name); r.onsuccess = () => { const o = [...r.result.objectStoreNames]; if (!o.length) return done(''); let out = '', n = o.length; const t = r.result.transaction(o); o.forEach(x => { const k = t.objectStore(x).getAllKeys(); k.onsuccess = () => { out += d.name + x + JSON.stringify(k.result); if (!--n) done(out) } }) }; r.onerror = () => done('') })))).join('')''')
    if ':lk' in kept or '%3Alk' in kept: fault('designs', 'a design he tried stayed on the phone')
    p.done('designs')
    say(f'designs: {", ".join(names)}: the row under You, each opens with its pictures, and his own apps are there after')


if __name__ == '__main__':
    from playwright.sync_api import sync_playwright
    S.serve()
    with sync_playwright() as pw:
        for engine in ('webkit', 'chromium'):
            b = getattr(pw, engine).launch()
            for part in (part_page, part_sheets, part_designs): part(b)
            b.close()
    print(f'{len(S.bad)} faults')
    sys.stdout.flush()
    os._exit(1 if S.bad else 0)
