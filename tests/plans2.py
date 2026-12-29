"""Ready-made apps against made ones, and the plans' words (22 December 2026): rows 6.2 to 6.4, 6.6, 6.8, 6.9 and 7.6 of tests/launch.md,
tried in a browser with the shop, the phone and our server played by tests/pay.py. Nobody can be charged by it.

  python3 tests/plans2.py                everything (needs dist/; about eight minutes on a quiet machine)
  python3 tests/plans2.py --only=NAME    parts whose name starts with this: free, all32, own, room, dates, fresh, noai, pick, words, counts
  DIST=... SELLS=... PORT=... as in tests/pay.py. SELLS (the iPhone app with plans on) is needed by "fresh" and is built when it is not there."""
import asking
import datetime, json, os, pathlib, re, sys, time

os.environ.setdefault('PORT', '9111')
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import native  # noqa: E402
import pay  # noqa: E402
import ready  # noqa: E402

ROOT, SE, PRO, DAY, ONLY = ready.ROOT, ready.SE, ready.PRO, pay.DAY, ready.ONLY
say, fault, day = ready.say, ready.fault, pay.day
WISH = 'a tally of jokes my dad tells'
SAFE = json.dumps({'ok': True, 'safe': True, 'why': ''})
SAVES = native.CODE.replace('textContent = String(++n);', "textContent = String(++n); host.set('n', n);")


def writer(sent=None, **texts):
    """Our app writer, played: a whole app from any wish. `sent` hears what it was asked."""
    said = {'ask': native.LOOKS + native.QS('a', 'b'), 'design': native.DRAWN, 'code': SAVES, 'edit': '<!--none-->', 'check': SAFE, 'pick-up': json.dumps({'ok': True, 'state': 'failed', 'why': 'none'}), 'drop': '{"ok":true}', **texts}
    def answer(b):
        if sent is not None: sent.append(b)
        return said.get(b.get('kind'), '{"ok":true}')
    return answer


def card():
    """The 32: id -> (name, the plain wish for it), from the source."""
    src = (ROOT / 'src/lib/models.ts').read_text()
    return {i: (n, a) for i, n, a in re.findall(r"^  (\w+): \{ name: '([^']+)', line: .*? ask: '([^']+)'", src, re.M)}


def drive(p, ms=90000):
    """Goes through whatever stands on the way until the made app is open."""
    end = time.time() + ms / 1000
    while time.time() < end:
        try:
            if p.page.locator('.ap-reveal .ap-rv-go').count(): p.page.locator('.ap-rv-go').click(timeout=2000)
            if p.page.locator('.ap-frame').count(): return p.wait(900) or True
            if p.page.locator('.pv, .pl-have, .pl-locked').count(): return False
            if p.page.locator('.q-look:not(.jn-ghost)').count(): asking.take(p.page, '.q-look', 1)
            elif p.page.locator('.q-font').count(): asking.take(p.page, '.q-font')
            elif p.page.locator('.q-opts .q-opt').count(): p.page.locator('.q-opt').first.click(timeout=2000)
            elif p.page.locator('.jn-fonts').count(): p.page.locator('.q-foot button:not(.k-icon)').last.click(timeout=2000)
            elif p.page.locator('.q-foot button:not(.k-icon)').count(): p.page.locator('.q-foot button:not(.k-icon)').last.click(timeout=2000)
        except Exception: pass  # the screen moved on under the finger
        p.wait(150)
    return False


def ask(p, words):
    p.go('start')
    p.page.wait_for_selector('.h-box')
    p.wait(250)
    p.page.locator('.h-box').first.fill(words)
    p.press('Make it')


def inside(p):
    return p.page.query_selector('.ap-frame').content_frame()


def many(made, ours=()):
    """A library: `made` apps that count, and these ready-made ones, as they came."""
    lib = pay.tools(made)
    for i, m in enumerate(ours):
        lib['tools'].append({**pay.tools(1)['tools'][0], 'id': f'our{i:02d}', 'name': card()[m][0], 'made': int(time.time() * 1000) - 1000 * i, 'cfg': {'kind': 'app', 'wish': m}})
        lib[f'app:our{i:02d}'] = pay.model(m)
    return lib


# ------------------------------------------------------------------------------------------------------------------------- 6.8
def part_free(browser):
    """Three ready-made apps, then one that is made: it is made, and the plans show after its first save."""
    sent = []
    p = pay.Phone(browser, apps=0, seen=False, sw='&shelf=1', writer=writer(sent), at='ready')
    for name, m in (('Water', 'water'), ('Habits', 'habits'), ('Sleep', 'sleep')):
        p.go('ready')
        p.page.wait_for_selector('.rd')
        p.wait(400)
        p.tap(m)
        if not p.opened('free', m): return
        if p.page.locator('.k-toast', has_text='Try it').count(): fault('free', f'{name}, a ready-made app, is said to be on trial')
        p.go('')
        p.wait(1200)
        if 'pay' in p.hash(): return fault('free', f'the paywall comes after {name}, a ready-made app')
    if len(p.store('tools')) != 3: fault('free', f'{len(p.store("tools"))} apps are in the library, not three')
    ask(p, WISH)
    if not drive(p): return fault('free', f'with three ready-made apps, the first one to be made is not made: {p.hash()} {p.text()[:160]}')
    if not any(b.get('kind') == 'code' for b in sent): fault('free', 'the app writer was never asked')
    p.wait(1500)
    if 'pay' in p.hash(): fault('free', 'the plans show before the made app has been used')
    t = time.time()
    inside(p).locator('#b').click()
    try: p.page.wait_for_function("() => location.hash.includes('w=first') && !!document.querySelector('.pv')", timeout=25000)
    except Exception: return fault('free', f'the plans do not show after its first save: {p.hash()}')
    if not 8 < time.time() - t < 22: fault('free', f'the plans came {time.time() - t:.0f} seconds after the save, not ten')
    # A second one takes a plan, and what the shelf has still does not count.
    p.press('Not now')
    p.wait(500)
    ask(p, WISH + ' too')
    if not p.has('.pv', 6000): fault('free', f'a second made app does not lead to the plans: {p.text()[:120]}')
    p.done('free')
    say('free: three ready-made apps use nothing; the first one to be made is made after them, and the plans show ten seconds after its first save')


def part_room(browser):
    """The 10 and the 20 count made apps alone."""
    now = int(time.time() * 1000)
    for tier, n in (('month', 10), ('year', 20)):
        plan = {'plan-demo': {'tier': tier, 'at': now, 'demo': True}}
        p = pay.Phone(browser, more={**many(n - 1, ('habits', 'sleep', 'budget')), **plan}, at='pay?w=plan', writer=writer())
        p.wait(500)
        if f'Apps {n - 1} of {n}' not in p.text(): fault('room', f'{n - 1} made and 3 ready-made: {p.text()[:200]}')
        ask(p, WISH)
        p.wait(1200)
        if 'pay' in p.hash() or p.page.locator('.pl-locked').count(): fault('room', f'with {n - 1} made and 3 ready-made there is no room for one more on {tier}: {p.text()[:120]}')
        p.done('room')
        p = pay.Phone(browser, more={**many(n, ('habits',)), **plan}, sw='&shelf=1', at='pay?w=more')
        p.wait(500)
        if f'You have {n} of {n} apps' not in p.text(): fault('room', f'{n} made and one ready-made: {p.text()[:200]}')
        p.go('ready')
        p.page.wait_for_selector('.rd')
        p.wait(400)
        p.tap('sleep')
        if not p.opened('room', 'sleep'): fault('room', 'with a full library a ready-made app does not open')
        p.done('room')
    say('room: with ready-made apps beside them, 9 made leave room for one more on Monthly and 19 on Yearly, and a full library still opens a ready-made one')


# ------------------------------------------------------------------------------------------------------------------------- 7.6
def part_all32(browser):
    """Each of the 32, asked for in words by somebody whose free app is used: it says so, opens, and never locks."""
    all_ = card()
    if len(all_) != 32: fault('all32', f'{len(all_)} ready-made apps were read, not 32')
    sent = []
    p = pay.Phone(browser, apps=1, sw='&small=all', writer=writer(sent), at='start')
    for m, (name, words) in all_.items():
        ask(p, words)
        if not p.has('.pl-have', 6000):
            fault('all32', f'"{words}" does not say that {name} is ready: {p.hash()} {p.text()[:100]}')
            continue
        text = p.text()
        if name not in text or 'It is free, and it opens straight away.' not in text: fault('all32', f'"{words}" says: {text}')
        p.press('Open it')
        p.opened('all32', m)
        if p.page.locator('.pl-locked, .pv').count(): fault('all32', f'{name} is locked')
    if sent: fault('all32', f'the app writer was asked for {[b.get("kind") for b in sent][:5]}')
    if len(p.store('tools')) != 33: fault('all32', f'{len(p.store("tools"))} apps in the library, not 33')
    # Opened again after "Not now", they are all open, and the one that was made is not.
    p.open('', sw='&small=all')
    p.page.wait_for_selector('.h-ban')
    p.wait(1200)
    if p.page.eval_on_selector_all('.h-ban', "(l) => l.filter((b) => b.querySelector('.pl-lock')).map((b) => b.dataset.tid)") != ['app00']: fault('all32', 'the library locks a ready-made app, or not the made one')
    # One they have is not opened a second time.
    ask(p, all_['habits'][1])
    p.page.wait_for_selector('.pl-have')
    if 'You have this one' not in p.text(): fault('all32', f'one they have already: {p.text()}')
    p.press('Open it')
    p.opened('all32', 'habits')
    if len(p.store('tools')) != 33: fault('all32', 'a second, empty one was made of an app they have')
    p.done('all32')
    # As the setting is until Julian says: before the first paywall each opens, and the free app is still there after.
    p = pay.Phone(browser, apps=0, seen=False, writer=writer(), at='start')
    ask(p, all_['habits'][1])
    p.page.wait_for_selector('.pl-have')
    if 'is not counted as your free app' not in p.text() or 'It is free' in p.text(): fault('all32', f'with the setting off: {p.text()}')
    p.press('Open it')
    p.opened('all32', 'habits')
    p.wait(1200)
    if p.page.locator('.k-toast', has_text='Try it').count(): fault('all32', 'a ready-made app is on trial')
    ask(p, WISH)
    p.wait(1000)
    if 'pay' in p.hash(): fault('all32', 'a ready-made app used the free one')
    p.done('all32')
    say('all32: a wish for each of the 32 says that it is ready and opens it, with nothing asked of the app writer, nothing counted and nothing locked')


def part_own(browser):
    """"Make my own version" goes on to one that is made, even where the AI would have chosen the ready-made one."""
    with_model = (native.LOOKS + native.QS('a', 'b')).replace('"model": ""', '"model": "habits"')
    if '"model": "habits"' not in with_model: fault('own', 'the test does not name a model')
    sent = []
    p = pay.Phone(browser, apps=0, seen=False, writer=writer(sent, ask=with_model), at='start')
    ask(p, 'a habit tracker')
    p.page.wait_for_selector('.pl-have')
    p.press('Make my own version')
    if not drive(p): return fault('own', f'their own version is not made: {p.hash()} {p.text()[:160]}')
    if not {'design', 'code'} <= {b.get('kind') for b in sent}: fault('own', f'the app writer was asked only for {[b.get("kind") for b in sent]}')
    made = p.store('app:' + p.store('tools')[0]['id'])
    if 'Add one' not in made: fault('own', 'the ready-made page opened in the place of their own')
    p.go('')
    if not p.has('.pv', 6000): fault('own', 'their own version is not the app the plans come after')
    p.done('own')
    # Back leaves their words in the box.
    p = pay.Phone(browser, apps=0, seen=False, writer=writer(), at='start')
    ask(p, 'a habit tracker')
    p.page.wait_for_selector('.pl-have')
    p.press('Back')
    p.wait(500)
    if p.page.locator('textarea').first.input_value() != 'a habit tracker': fault('own', 'Back loses what they typed')
    p.done('own')
    # With the free one used it takes a plan, the wish is held, and once there is one it goes straight on.
    sent = []
    p = pay.Phone(browser, apps=1, sw='&small=all', writer=writer(sent, ask=with_model), at='start')
    ask(p, 'a habit tracker')
    p.page.wait_for_selector('.pl-have')
    p.press('Make my own version')
    if not p.has('.pv'): return fault('own', f'their own version, with the free app used, does not lead to the plans: {p.text()[:120]}')
    p.wait(500)
    p.press('Continue')
    p.page.wait_for_selector('.pw-done')
    p.press('Make your habit tracker')
    p.wait(1500)
    if p.page.locator('.pl-have').count() or not any(b.get('kind') == 'ask' for b in sent): fault('own', f'after paying, it asks again about the ready-made one: {p.text()[:120]}')
    p.done('own')
    say('own: "Make my own version" is made by the app writer though it is told of a ready-made one, counts as the free app, and is remembered over the plans')


# -------------------------------------------------------------------------------------------------------------------- 6.2, 6.6
def part_dates(browser):
    """The reminder, the last moment to cancel and the day it charges are the same on every pay screen."""
    stamp = lambda ms, long=False: (lambda d: (f'{d:%A} ' if long else '') + f'{d.day} {d:%B}, {d:%H:%M}')(datetime.datetime.fromtimestamp(ms / 1000))
    seen = {}
    raw = lambda: re.sub(r'\s+', ' ', p.page.inner_text('#app')).replace('\u2019', "'")
    def look(where):
        text = raw()
        got = sorted({re.sub(r'^\w+day ', '', x) for x in re.findall(r'Cancel before (.{5,40}?) and you pay nothing', text)})
        seen[where] = got
        if len(got) != 1 or not re.fullmatch(r'\d+ \w+( \d{4})?, \d\d:\d\d', got[0]): fault('dates', f'{where}: "Cancel before" says {got}: {text[:260]}')
        charge = re.findall(r'First charge on (\d+ [A-Z][a-z]+(?: \d{4})?)|(\d+ [A-Z][a-z]+(?: \d{4})?) First charge|Free until (?:[A-Z][a-z]+ (?=\d))?(\d+ [A-Z][a-z]+(?: \d{4})?)|stay open until (?:[A-Z][a-z]+ (?=\d))?(\d+ [A-Z][a-z]+(?: \d{4})?)', text)
        if not charge or {next(x for x in c if x) for c in charge} != {day(3, True)}: fault('dates', f'{where}: the day it charges is {charge}, not {day(3, True)}')
    t0 = time.time() * 1000
    p = pay.Phone(browser, at='pay?w=first', seen=False)
    p.wait(700)
    look('before the plans')
    if f"{day(1, True)} We'll remind you" not in raw(): fault('dates', f'the reminder’s day: {raw()[:200]}')
    p.press('Continue')
    p.wait(700)
    look('the plans')
    for w in ('more', 'open', 'fix', 'up'):
        p.go(f'pay?w={w}&t=app00')
        p.wait(800)
        look(w)
        if f'on {day(1, True)}.' not in raw(): fault('dates', f'{w}: the reminder’s day is not in the key facts')
    before = {x for v in seen.values() for x in v}
    if len(before) != 1: fault('dates', f'the pay screens name different moments: {seen}')
    elif next(iter(before)) not in {stamp(t0 + 2 * DAY + i * 60000) for i in range(3)}: fault('dates', f'{before} is not 24 hours before the end')
    p.go('pay?w=more')
    p.wait(600)
    p.press('Continue')
    p.page.wait_for_selector('.pw-done')
    p.wait(400)
    until = p.store('plan-demo')['until']
    seen.clear()
    look('after paying')
    p.go('pay?w=plan')
    p.wait(500)
    look('the plan page')
    p.page.locator('.y-row', has_text='Cancel').click()
    p.wait(500)
    look('cancelling')
    if {x for v in seen.values() for x in v} != {stamp(until - DAY)}: fault('dates', f'once bought, the shop’s own end less a day is {stamp(until - DAY)}, and the screens say {seen}')
    p.done('dates')
    say(f'dates: the page before the plans, five paywalls, the page after paying, the plan page and cancelling name one reminder, one last moment ({stamp(until - DAY)}) and one day of the charge')


# ---------------------------------------------------------------------------------------------------- 6.2, 6.3, 6.6 in the iPhone app
def part_fresh(browser):
    """In the iPhone app: what the shop says now, not what it said before; and paying counts at once."""
    # The free days were there when the prices were first asked for, and have been used on another phone since.
    p = pay.Iphone(browser, more=[['app:app00', pay.WRITTEN]], at='t/app00')
    p.page.wait_for_selector('.ap-frame')
    p.wait(1200)
    if not p.names('Purchases.getProducts'): fault('fresh', 'the prices are not asked for ahead')
    n = len(p.names('Purchases.checkTrial'))
    p.page.evaluate('__set({ free: 1 })')
    p.go('')
    p.page.wait_for_selector('.pv', timeout=6000)
    p.wait(900)
    if len(p.names('Purchases.checkTrial')) <= n: fault('fresh', 'the shop is not asked again whether they can have free days')
    if re.search(r'\bfree\b|remind|no payment due', p.text('.pv'), re.I): fault('fresh', f'free days they can no longer have are promised: {p.text(".pv")[:240]}')
    pay.shut_down(p, 'fresh')

    # A parent's yes comes while the plans are on the screen: no tap, and it is open.
    p = pay.Iphone(browser, shop={'how': 'parent'}, more=[['pay-first', True]], at='t/app00')
    p.page.wait_for_selector('.pl-locked')
    p.press('See plans')
    p.page.wait_for_selector('.pv')
    p.wait(600)
    p.press('Continue')
    p.wait(500)
    p.page.evaluate("async () => { __buy('com.juldeli.everything.yearly'); const { customerInfo } = await Capacitor.nativePromise('Purchases', 'getCustomerInfo', {}); __tell(customerInfo); }")
    if not p.page.locator('.pw-done').count():
        try: p.page.wait_for_selector('.pw-done', timeout=4000)
        except Exception: fault('fresh', f'the yes came, and the paywall stays: {p.text()[:120]}')
    pay.shut_down(p, 'fresh')

    # A gap at a renewal: the shop's last word was that it had ended; it renews while the locked page is up, and the app opens with no tap.
    old = {'id': 'com.juldeli.everything.monthly', 'purchaseDate': '2026-10-01T10:00:00Z', 'expiresDate': '2026-10-31T10:00:00Z', 'periodType': 'NORMAL', 'willRenew': False, 'unsubscribeDetectedAt': '2026-10-20T10:00:00Z', 'billingIssuesDetectedAt': None, 'gracePeriodExpiresDate': None, 'refundedAt': None}
    was = {'tier': 'month', 'at': 1, 'until': int(time.time() * 1000) - DAY, 'renews': False, 'seen': int(time.time() * 1000) - 3600_000}
    p = pay.Iphone(browser, shop={'sub': old}, more=[['pay-first', True], ['plan', was]], at='t/app00')
    p.page.wait_for_selector('.pl-locked')
    p.wait(600)
    p.page.evaluate("__buy('com.juldeli.everything.monthly')")
    try: p.page.wait_for_selector('.ap-frame', timeout=26000)
    except Exception: fault('fresh', 'the plan renewed while the locked page was up, and the app does not open by itself')
    # And every time they come back to the app the shop is asked afresh.
    n = len(p.names('Purchases.getCustomerInfo'))
    for i in range(2):
        p.page.evaluate('() => { __put(true); __put(false); }')
        p.wait(500)
    if len(p.names('Purchases.getCustomerInfo')) < n + 2 or len(p.names('Purchases.invalidateCustomerInfoCache')) < 2: fault('fresh', f'back in the app twice, the shop was asked {len(p.names("Purchases.getCustomerInfo")) - n} times')
    pay.shut_down(p, 'fresh')

    # Two storefronts: the same screens, and nobody asks which.
    said = {}
    for where in ('GBR', 'USA'):
        p = pay.Iphone(browser, shop={'where': where}, more=[['pay-first', True]], at='pay?w=open&t=app00')
        p.page.wait_for_selector('.pv-facts')
        p.wait(700)
        said[where] = p.text('.pv')
        if p.names('Purchases.getStorefront'): fault('fresh', 'the shop was asked which country it is')
        pay.shut_down(p, 'fresh')
    if said['GBR'] != said['USA']: fault('fresh', f'the screens differ: {said}')
    say('fresh: the free days are the shop’s word for this visit; a yes that comes later and a renewal after a gap open things with no tap; each return to the app asks the shop; two storefronts, one screen')


# ------------------------------------------------------------------------------------------------------------------------- 6.4
def part_noai(browser):
    p = pay.Phone(browser, apps=0, seen=False, more={**many(0, ('habits', 'water')), 'ai-ok-2': False, 'ai-ok-3': False}, at='pay?w=plan')
    p.wait(600)
    text = p.text('.pw-card')
    if not text.startswith('No plan needed') or re.search(r'[£$€]|\d', p.text()) or p.page.get_by_role('button', name='See plans', exact=True).count(): fault('noai', f'without the AI, Your plan says: {p.text()}')
    p.done('noai')
    # Somebody who uses it, or who pays, sees what they have.
    for as_, want in (('never', 'No plan '), ('paid', 'Yearly')):
        p = pay.Phone(browser, apps=1, as_=as_, more={} if as_ == 'never' else {'ai-ok-2': False, 'ai-ok-3': False}, at='pay?w=plan')
        p.wait(600)
        if not p.text('.pw-card').startswith(want) or 'needed' in p.text('.pw-card'): fault('noai', f'{as_}: {p.text(".pw-card")}')
        p.done('noai')
    # Under 13 there is a row for it in You, and no paywall behind it.
    if 'plansHere' not in (ROOT / 'src/App.tsx').read_text(): print('  left out: under 13 (its lines are not in src/App.tsx and src/screens/You.tsx yet)', flush=True)
    else:
        p = pay.Phone(browser, apps=0, seen=False, more={**many(0, ('habits',)), 'settings': {**pay.GROWN['settings'], 'age': 'u13'}}, at='you')
        row = p.page.locator('.y-row', has_text='Your plan')
        if not row.count(): fault('noai', 'under 13, You has no "Your plan"')
        else:
            row.first.click()
            p.page.wait_for_selector('.pw-page')
            p.wait(400)
            if not p.text('.pw-card').startswith('No plan needed') or re.search(r'[£$€]|See plans', p.text()) or 'Restore' in p.page.locator('.pl-page').inner_text(): fault('noai', f'under 13, Your plan says: {p.text()}')
        p.go('pay?w=more')
        p.wait(500)
        if p.page.locator('.pv').count(): fault('noai', 'under 13, a paywall opens')
        p.done('noai')
    say('noai: without the AI "Your plan" says "No plan needed", with no price and nothing to buy')


# ------------------------------------------------------------------------------------------------------------------------- 6.9
def part_pick(browser):
    now = int(time.time() * 1000)
    month, year = {'tier': 'month', 'at': now, 'demo': True}, {'tier': 'year', 'at': now, 'demo': True}
    p = pay.Phone(browser, size=SE, more={**many(13, ('habits',)), 'plan-demo': month})
    p.page.wait_for_selector('.h-ban')
    p.wait(500)
    if p.text('.pl-line') != 'Choose the 10 apps that stay open.': fault('pick', f'the library says "{p.text(".pl-line")}"')
    p.go('t/our00')
    if not p.has('.ap-frame'): fault('pick', 'a ready-made app, which takes no place, is locked')
    p.go('t/app02')
    if not p.has('.pl-pick'): return fault('pick', f'an app past the ten opens before they have chosen: {p.text()[:120]}')
    rows = p.page.locator('.pl-pickrow')
    if rows.count() != 13: fault('pick', f'{rows.count()} apps to choose from, not 13')
    if p.page.locator('.pl-pickrow[aria-checked="true"]').all_inner_texts() != ['Sleep']: fault('pick', 'the app they came from is not chosen already')
    free = [i for i in range(13) if rows.nth(i).get_attribute('aria-checked') != 'true']
    for i in free[:10]: rows.nth(i).click()  # nine fit beside the one that is chosen; the tenth is told so
    if 'That is 10' not in p.toast(): fault('pick', f'an eleventh says {p.toast()!r}')
    if p.page.locator('.pl-pickrow[aria-checked="true"]').count() != 10: fault('pick', 'more or fewer than ten can be chosen')
    p.press('Keep these 10 open')
    if not p.has('.ap-frame'): fault('pick', 'the app they chose does not open')
    on = set(p.store('plan-demo-keep'))
    p.go('')
    p.page.wait_for_selector('.h-ban')
    p.wait(500)
    if p.page.locator('.pl-line').count(): fault('pick', 'once they have chosen, the library still asks')
    shut = set(p.page.eval_on_selector_all('.h-ban', "(l) => l.filter((b) => b.querySelector('.pl-lock')).map((b) => b.dataset.tid)"))
    if len(on) != 10 or shut != {f'app{i:02d}' for i in range(13)} - on: fault('pick', f'chosen {sorted(on)}, locked {sorted(shut)}')
    if len(p.store('tools')) != 14 or any(p.store(f'app:app{i:02d}') is None for i in range(13)): fault('pick', 'something was deleted')
    one = sorted(shut)[0]
    p.go('t/' + one)
    p.page.wait_for_selector('.pl-locked')
    if 'is not one of your 10' not in p.text() or 'kept on this phone, with everything in it' not in p.text(): fault('pick', f'the locked page says {p.text()}')
    p.press('Choose again')
    p.page.wait_for_selector('.pl-pick')
    if p.page.locator('.pl-pickrow[aria-checked="true"]').count() != 10: fault('pick', 'what they chose before is not there')
    p.go('pay?w=plan')
    p.wait(400)
    if not p.page.locator('.y-row', has_text='Choose which apps stay open').count(): fault('pick', 'Your plan has no way to choose again')
    p.done('pick')
    # Back on Yearly, all of them open.
    p = pay.Phone(browser, more={**many(13), 'plan-demo': year, 'plan-demo-keep': ['app00']})
    p.page.wait_for_selector('.h-ban')
    p.wait(500)
    if p.page.locator('.pl-lock, .pl-line').count(): fault('pick', 'on Yearly something is still locked')
    p.done('pick')
    say('pick: from Yearly to Monthly with 13 apps nothing is deleted; they choose the 10 that stay open, can choose again, and Yearly opens them all')


# ------------------------------------------------------------------------------------------------------------- the words of the limits
def part_words(browser):
    bad = []
    for f in ['Pay', 'PayV', 'Locked', 'You', 'YouStore', 'HaveIt']:
        code = re.sub(r'/\*[\s\S]*?\*/|(?m:(?<![:"\'`])//.*$)', ' ', (ROOT / f'src/screens/{f}.tsx').read_text())
        bad += [f'{f}.tsx: "{m[0]}"' for m in re.finditer(r"\b[Mm]ake (?:up to|more)\b[^'`<]{0,30}|[Rr]oom for (?:up to )?\$?\{?(?:HOLDS|room|10|20)", code) if 'Room for up' not in m[0]]
    if bad: fault('words', 'a limit is said with "make" or another word: ' + '; '.join(bad))
    p = pay.Phone(browser, at='pay?w=more', seen=False)
    for at in ('pay?w=first', 'pay?w=more', 'pay?w=up', 'pay?w=open&t=app00', 'pay?w=plan'):
        p.go(at)
        p.wait(600)
        if re.search(r'\bmake (?:up to|more)\b', p.text(), re.I): fault('words', f'{at}: {p.text()[:200]}')
    if 'keep up to 20' not in p.text(): fault('words', f'the plan page: {p.text()[:200]}')
    p.done('words')
    say('words: the limits are "keep up to 10" and "up to 20" everywhere, never what they can make')


PARTS = [('free', part_free), ('all32', part_all32), ('own', part_own), ('room', part_room), ('dates', part_dates), ('fresh', part_fresh), ('noai', part_noai), ('pick', part_pick), ('words', part_words)]


def main():
    from playwright.sync_api import sync_playwright
    parts = [(n, f) for n, f in PARTS if not ONLY or n.startswith(tuple(ONLY.split(',')))]
    ready.serve()
    if 'fresh' in [n for n, _ in parts]: pay.serve(pay.built('SELLS', None, '--mode', 'tests-pay'), ready.PORT + 1)
    with sync_playwright() as pw:
        browser = pw.webkit.launch() if ready.ENGINE == 'webkit' else pw.chromium.launch(executable_path='/usr/bin/google-chrome' if os.path.exists('/usr/bin/google-chrome') else None, args=['--no-sandbox'])
        for name, part in parts:
            t, n = time.time(), len(ready.bad)
            try: part(browser)
            except Exception as e: fault(name, 'stopped: ' + ' '.join(str(e).split())[:400] + f' (line {[x.tb_lineno for x in walk(e)][-1:]})')
            print(f'  ({name}: {len(ready.bad) - n} faults, {time.time() - t:.0f}s)', flush=True)
        browser.close()
    print(f'\n{len(ready.bad)} faults')
    sys.exit(1 if ready.bad else 0)


def walk(e):
    t, out = e.__traceback__, []
    while t:
        if t.tb_frame.f_code.co_filename == __file__: out.append(t)
        t = t.tb_next
    return out


if __name__ == '__main__':
    main()
