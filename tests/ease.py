#!/usr/bin/env python3
"""Easy for somebody who has never seen an app like it (26 December 2026). Julian sat down with his dad and the calorie app: keeping the app as it was
was hard to find, the questions were hard to read, it asked for his height in centimetres and his weight in kilos, five pop-ups stood between "Snap a
photo" and the answer, and how much he had eaten could only be put right by having the app changed. Each of those is a principle for every app.

  python3 tests/ease.py                        everything (needs kit/out, a build in dist/ and the iPhone's in dist-ios/; or WEB=, IOS=)
  python3 tests/ease.py --only=units,food      units: whose pounds and feet; food: how much; photo: the pop-ups; ask: the questions; rule: the code
  python3 tests/ease.py --engine=chromium --shots=DIR"""
import json, os, pathlib, re, sys, time, traceback

os.environ.setdefault('PORT', '9561')
if os.environ.get('WEB'): os.environ.setdefault('DIST', os.environ['WEB'])
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import consent as C  # noqa: E402  (its phone, its server, its grown-up)

ready, ROOT, say, fault = C.ready, C.ROOT, C.say, C.fault
KIT = ROOT / 'kit/out'
SHOTS, ONLY = C.SHOTS, C.ONLY
MEAL = {'sure': 'medium', 'note': 'A deep bowl.', 'items': [{'name': 'Tagliatelle', 'grams': 400, 'kcal': 640, 'protein': 22, 'carbs': 120, 'fat': 6}, {'name': 'Bolognese sauce', 'grams': 300, 'kcal': 560, 'protein': 36, 'carbs': 14, 'fat': 38}, {'name': 'Parmesan', 'grams': 25, 'kcal': 100, 'protein': 9, 'carbs': 0, 'fat': 7}]}
HOST = """(([units, money, meal]) => { const kv = {}; window.__kv = kv; window.host = { units, money, sos: units === 'us' ? '911' : '', get: async (k) => k in kv ? kv[k] : null, set: async (k, v) => (kv[k] = v, true),
  photo: async () => ({ id: 'p1', thumb: 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', w: 4, h: 3 }), food: async () => meal, ai: async () => null, web: async () => null }; })"""


def page(b, app, units, money='£'):
    """One of our own apps, empty, on a phone that measures this way."""
    ctx = b.new_context(viewport={'width': 402, 'height': 874}, reduced_motion='reduce')
    p = ctx.new_page()
    p.set_default_timeout(6000)
    p.on('pageerror', lambda e: fault(app, 'an error on the page: ' + str(e)[:200]))
    p.add_init_script(HOST + '(' + json.dumps([units, money, MEAL]) + ')')
    p.goto((KIT / f'{app}.html').as_uri())
    p.wait_for_function('() => !!window.UI && document.body.innerText.trim().length > 12')
    return p


def shot(p, name):
    if SHOTS: pathlib.Path(SHOTS).mkdir(parents=True, exist_ok=True); p.wait_for_timeout(350); p.screenshot(path=f'{SHOTS}/{name}.png')  # timing: why — a sheet has come to rest


def same(where, what, got, want):
    if got != want: fault(where, f'{what}: {got!r}, and not {want!r}')


val = lambda p, s: p.locator(s).input_value()
words = lambda p, s: re.sub(r'\s+', ' ', p.locator(s).inner_text()).strip()


def switch(p, at, to):
    """The switch beside where it asks: big enough to tap, and one tap changes it."""
    b = p.locator(f'{at} button[data-v="{to}"]')
    b.scroll_into_view_if_needed()
    box = b.bounding_box()
    if box['height'] < 28: fault(at, f'the switch is {box["height"]:.0f} points high')
    b.click()


def part_units(b):
    """each app that measures starts the phone's way, has the switch where it asks, and keeps what was typed when it is used"""
    for units, w, h in (('us', 'lb', 'ft'), ('uk', 'st', 'ft'), ('metric', 'kg', 'cm')):
        p = page(b, 'calories', units)
        p.click('#ob-go')
        p.click('#g-body [data-c="keep"]')
        p.wait_for_selector('#g-units')
        shot(p, f'calories-plan-{units}')
        same('units', f'calories on a phone set to {units} asks in', words(p, '#g-units .on'), {'us': 'lb, ft', 'uk': 'st, ft', 'metric': 'kg, cm'}[units])
        same('units', 'and for a height in', p.locator('#g-ft').count(), int(h == 'ft'))
        if units == 'us':
            p.fill('#g-age', '60'), p.fill('#g-ft', '5'), p.fill('#g-in', '11'), p.fill('#g-kg-a', '180')
            switch(p, '#g-units', 'kg')
            same('units', 'typed in pounds and feet, then kilos', [val(p, '#g-age'), val(p, '#g-cm'), val(p, '#g-kg-a')], ['60', '180', '81.6'])
            switch(p, '#g-units', 'lb')
            same('units', 'and back again', [val(p, '#g-ft'), val(p, '#g-in'), val(p, '#g-kg-a')], ['5', '11', '180'])
            same('units', 'the next app is told', p.evaluate("() => __kv['ui:units']"), 'us')
        p.context.close()
    # the same promise in every other app that asks for a measure: [app, how to get there, the box, typed, the switch, to, what it says then]
    p = page(b, 'weight', 'us')
    p.locator('button:has-text("Log your first weigh")').click()
    p.fill('#lg-w', '200'); shot(p, 'weight-log-us'); switch(p, '#lg-u', 'kg')
    same('units', 'weight, 200 lb in kilos', val(p, '#lg-w'), '90.7')
    switch(p, '#lg-u', 'st'); same('units', 'weight, and in stones', [val(p, '#lg-st'), val(p, '#lg-lb')], ['14', '4.0'])
    p.context.close()
    p = page(b, 'fasting', 'us')
    p.evaluate("() => document.querySelector('#wt-add').click()")
    p.wait_for_selector('#wt-a'); p.fill('#wt-a', '200'); shot(p, 'fasting-weight-us'); switch(p, '#wt-u', 'kg')
    same('units', 'fasting, 200 lb in kilos', val(p, '#wt-a'), '90.7')
    p.click('#wt-save'); same('units', 'fasting keeps kilos', round(p.evaluate("() => Object.values(__kv).find((v) => v && v.weights)?.weights[0].kg || 0"), 1), 90.7)
    p.context.close()
    p = page(b, 'running', 'us')
    p.click('#p-free'); p.evaluate("() => (document.querySelector('#n-add') || document.querySelector('[id=n-add]')).click()")
    p.wait_for_selector('#sv-dist'); same('units', 'running asks in', words(p, '#sv-dist-l'), 'How far? In miles, if you know')
    p.fill('#sv-dist', '3.1'); switch(p, '#sv-u', 'km'); shot(p, 'running-save-km')
    same('units', 'running, 3.1 miles in km', val(p, '#sv-dist'), '4.99')
    p.context.close()
    p = page(b, 'workouts', 'us')
    p.evaluate("() => document.querySelector('#log-weight').click()")
    p.wait_for_selector('#bw-in'); p.fill('#bw-in', '200'); shot(p, 'workouts-weight-us'); switch(p, '#bw-u', 'kg')
    same('units', 'workouts, 200 lb in kilos', val(p, '#bw-in'), '90.7')
    p.context.close()
    p = page(b, 'baby', 'us')
    p.fill('#f-name', 'Mia'); p.fill('#f-born', time.strftime('%Y-%m-%d', time.localtime(time.time() - 40 * 86400))); p.click('#f-go')
    more = lambda k: (p.evaluate("() => { const b = [...document.querySelectorAll('button')].find((x) => /more/i.test(x.id + x.innerText) && x.offsetWidth); b.click(); }"), p.click(f'#mo-list [data-mo="{k}"]'), p.wait_for_selector('#lg-u button'))
    more('grow')
    p.fill('#lg-a', '11'); p.fill('#lg-a2', '8'); p.fill('#lg-b', '23'); shot(p, 'baby-growth-us'); switch(p, '#lg-u', 'kg')
    same('units', 'baby, 11 lb 8 oz and 23 in', [val(p, '#lg-a'), val(p, '#lg-b')], ['5.216', '58.4'])
    p.click('#lg-save'); p.wait_for_timeout(400)  # timing: why — the sheet goes before the next one can come
    more('temp'); p.fill('#lg-a', '101.3')
    said = words(p, '#lg-warn')
    if '100.4 °F' not in said or '911' not in said or '111' in said or '999' in said: fault('units', 'baby, 101.3 °F at six weeks in America says: ' + said[:200])
    shot(p, 'baby-temp-us'); switch(p, '#lg-u', 'c'); same('units', 'baby, 101.3 °F', val(p, '#lg-a'), '38.5')
    p.context.close()
    p = page(b, 'water', 'us')
    has = words(p, 'body')
    if '8 fl oz' not in has or ' ml' in has: fault('units', 'water does not start in ounces: ' + has[:200])
    shot(p, 'water-us'); p.context.close()
    # money: the sign the phone uses
    for app, sel in (('chores', None), ('budget', None), ('habits', None), ('skincare', None), ('subs', None), ('savings', None), ('shopping', None), ('split', None), ('quit', None)):
        p = page(b, app, 'us', '$')
        if '£' in p.evaluate("() => [...document.querySelectorAll('body *')].filter((e) => e.offsetWidth && !e.closest('[id$=cur]') && e.children.length === 0).map((e) => e.textContent + (e.placeholder || '')).join(' ')"): fault('units', f'{app} shows a £ on a phone that uses dollars')
        p.context.close()
    say('units: ten apps, three ways of measuring')


def part_food(b):
    """what a photo or words came to can be put right with one tap: a − and a + beside the name, before anything else"""
    for units in ('metric', 'us'):
        p = page(b, 'calories', units)
        p.click('#ob-later')
        p.evaluate("() => [...document.querySelectorAll('button')].find((x) => x.offsetWidth && /What did you eat/.test(x.innerText)).click()")
        p.click('#log-opts [data-opt="snap"]')
        p.wait_for_selector('#est-up'); shot(p, f'food-result-{units}')
        n = lambda: int(re.sub(r'\D', '', words(p, '#est-k')))
        same('food', 'the plate', n(), 1300)
        p.wait_for_function("() => { const y = document.querySelector('#est-up').getBoundingClientRect().y, was = window.__y; window.__y = y; return y === was; }", polling=150)  # the sheet has come to rest
        up, name = p.locator('#est-up').bounding_box(), p.locator('#est-name').bounding_box()
        if min(up['width'], up['height']) < 44: fault('food', f'the + is {up["width"]:.0f} by {up["height"]:.0f} points')
        if abs(up['y'] + up['height'] / 2 - name['y'] - name['height'] / 2) > 6 or up['y'] > 437: fault('food', 'the + is not beside the name in the top half of the screen')
        p.click('#est-up'); same('food', 'one and a half', [n(), words(p, '#est-n')], [1950, '1.5'])
        p.click('#est-dn'); p.click('#est-dn'); same('food', 'half', n(), 650)
        same('food', 'and each part goes with it', val(p, '#est-body [data-pi="0"] [data-f="g"]'), '200' if units == 'metric' else '7.1')
        if not p.locator('#est-dn').is_disabled(): fault('food', 'it goes under half')
        p.click('#est-up'); p.click('#est-up'); p.click('#est-log'); p.wait_for_timeout(500)  # timing: why — logged, and the sheet gone
        kept = p.evaluate("() => { const d = Object.values(__kv).find((v) => v && v.days); return Object.values(d.days)[0].items[0]; }")
        same('food', 'logged', [kept['k'], kept['amt']], [1950, '1.5 portions'])
        # and something found by name: the same − and +
        p.context.close()
    say('food: a plate up, down and logged, in grams and in ounces')


SHEETS = "() => { window.__met = []; const seen = new Set(); setInterval(() => { for (const e of document.querySelectorAll('.k-sheet')) { const t = (e.querySelector('h2,h1')?.innerText || '').trim(); if (t && e.offsetHeight && !seen.has(t)) { seen.add(t); __met.push(t); } } }, 30); }"


class Phone(C.Phone):
    def outside(self, route):
        body = route.request.post_data or ''
        if route.request.url.endswith('/functions/v1/net') and '"food"' in body[:200]:
            self.sent.append(('net', json.loads(body))); return route.fulfill(status=200, content_type='application/json', headers=ready.OPEN, body=json.dumps({'ok': True, 'data': MEAL}))
        super().outside(route)


def part_photo(b):
    """from Snap a photo to the answer: one question of ours, the first time only, and then none. The phone's camera opens from that same tap"""
    p = Phone(b, ios=True, address='#/ready', ping='down', size=C.PRO, seed={**C.GROWN})
    p.shelf(9500); p.tap('calories'); p.page.wait_for_selector('iframe.ap-frame')
    g = p.page.query_selector('iframe.ap-frame').content_frame()
    g.wait_for_function('() => !!window.host && !!window.UI'); g.click('#ob-later')
    p.page.evaluate(SHEETS)
    face = str(next(iter(sorted((ROOT / 'public/gallery').glob('*.webp')))))

    def snap(first):
        g.wait_for_function("() => [...document.querySelectorAll('button')].some((x) => x.offsetWidth && /What did you eat|Add food|Log/i.test(x.innerText + x.ariaLabel))")
        g.evaluate("() => { const o = document.querySelector('#log-opts'); }")
        g.locator('#start-btn, [data-log], #fab, [aria-label="Log food"]').locator('visible=true').first.click()
        with p.page.expect_file_chooser(timeout=6000) as got:
            g.click('#log-opts [data-opt="snap"]')
            if first: shot(p.page, 'photo-question'); p.page.click('.k-sheet button:has-text("I agree")')
        got.value.set_files(face)
        try: g.wait_for_selector('#est-up', timeout=12000)
        except Exception: return fault('photo', f'no answer came. The app says: {re.sub(r"[ \\n]+", " ", g.inner_text("body"))[:300]!r}; ours: {re.sub(r"[ \\n]+", " ", p.page.inner_text("body"))[-200:]!r}; sent: {[(k, str(v)[:60]) for k, v in p.sent][-3:]}')

    snap(True)
    same('photo', 'the pop-ups of ours before the first answer', p.page.evaluate('() => __met'), ['Can we send this to Claude?'])
    p.page.evaluate('() => { __met.length = 0; }')
    g.click('#est-log'); p.page.wait_for_timeout(700)  # timing: why — logged, and the sheet gone
    snap(False)
    same('photo', 'and the second time', p.page.evaluate('() => __met'), [])
    if len(p.of('net')) != 2: fault('photo', f'{len(p.of("net"))} photos went, and not 2')
    p.done('photo')
    say('photo: one question the first time, none after')


def part_rule(_):
    """the code: no app of ours starts everybody with one way of measuring, or one sign of money"""
    for f in sorted((ROOT / 'kit/models').glob('*.html')):
        if '-v1' in f.name or '-draw' in f.name: continue
        for i, line in enumerate(f.read_text().split('\n'), 1):
            if 'UI.units' in line or 'UI.money' in line or 'EXAMPLE' in line: continue
            for hit in re.finditer(r"S\.(unit|units|hunit|dist|cur|money)\w* = S\.\w+ \|\| '|S\.set = Object\.assign\(\{[^}]*\b(unit|units|hunit|dist|cur|temp): '", line):
                fault('rule', f'{f.name}:{i} starts everybody the same way: use UI.units.local or UI.money.local ({hit.group(0)[-30:]!r})')
    say('rule: the ready-made apps read')


def main():
    from playwright.sync_api import sync_playwright
    parts = {k[5:]: f for k, f in globals().items() if k.startswith('part_')}
    want = [k for k in parts if not ONLY or k in ONLY.split(',')]
    ready.serve()
    with sync_playwright() as pw:
        b = getattr(pw, ready.ENGINE).launch()
        for k in want:
            t = time.time()
            try: parts[k](b)
            except Exception as e: traceback.print_exc(limit=3); fault(k, 'stopped: ' + str(e).split('\n')[0][:200])
            say(f'  {k}: {time.time() - t:.0f} s')
        b.close()
    print(f'\n{len(ready.bad)} faults')
    sys.exit(1 if ready.bad else 0)


if __name__ == '__main__':
    main()
