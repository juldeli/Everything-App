"""Buying (22 December 2026): rows 6.1 to 6.6 of tests/launch.md, tried in a browser with Apple's shop stood in for. Nobody can be
charged by it: the web link has a shop of its own that only pretends (?pay=1), and in the iPhone app's pages the shop's plug-in,
the phone's notes and our server are played by this test.

  python3 tests/pay.py                   everything (needs dist/; about twelve minutes on a quiet machine)
  python3 tests/pay.py --only=prices     parts whose name starts with this: prices, wish, trial, shop, facts, locks, small, plan,
                                         count, phone, ipad, off, laws (or some of them, with commas between)
  python3 tests/pay.py --shots=DIR       pictures of every screen in every state as well, on two phones, light and dark, and an iPad
  python3 tests/pay.py --engine=webkit   in the iPhone's own browser engine
  DIST=/some/dist IOS=/some/dist-ios SELLS=/some/other python3 tests/pay.py
  FONTCONFIG_FILE=tools/sim/fonts.conf   words as wide as on an iPhone, for the laws and the pictures

IOS is the iPhone app as it is sent to Apple while plans are off (VITE_NATIVE=1). SELLS is the same app with plans on (and --mode
tests-pay). Whichever is not there is built first, into a folder that is thrown away.

What opens and what is locked in each case, the words of every price and what our server counts are worked out without a browser, in
the last block of scripts/check-catalog.mjs. The phone, its storage and the laws of layout are those of tests/ready.py."""
import ast, atexit, datetime, json, os, pathlib, re, shutil, subprocess, sys, tempfile, time

os.environ.setdefault('PORT', '8911')
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import looks  # noqa: E402
import native  # noqa: E402  (the phone's shell, stood in for)
import ready  # noqa: E402

ROOT = ready.ROOT
SE, PRO, PAD = ready.SE, ready.PRO, ready.PAD
SIZES = [SE, PRO]  # an iPad is tried in the iPhone app (part "ipad"): the web link shows a phone in a window of that size
ONLY, SHOTS, say, fault = ready.ONLY, ready.SHOTS, ready.say, ready.fault
SAFE = {SE: (20, 0), PRO: (62, 34), PAD: (24, 20)}  # what the clock and the home bar take
DAY = 86_400_000


def built(name, usual, *mode):
    """A build of the app: the one that is named or already there, or one made now."""
    said = os.environ.get(name)
    if said: return pathlib.Path(said)
    if usual and (usual / 'index.html').exists(): return usual
    to = pathlib.Path(tempfile.mkdtemp(prefix='pay-test-'))
    atexit.register(shutil.rmtree, to, True)
    subprocess.run(['npx', 'vite', 'build', '--logLevel', 'error', '--outDir', str(to / 'app'), '--emptyOutDir', *mode], cwd=ROOT, env={**os.environ, 'VITE_NATIVE': '1'}, check=True)
    return to / 'app'


def const(name):
    """A check that tests/run.py holds as text, so there is one of it."""
    tree = ast.parse((ROOT / 'tests/run.py').read_text())
    return next(ast.literal_eval(n.value) for n in tree.body if isinstance(n, ast.Assign) and getattr(n.targets[0], 'id', '') == name)


def model(name):
    return (ROOT / 'kit/models' / (name + '.html')).read_text()


LONG = ['Water', 'Workouts', 'Sleep', 'Budget', 'Books', 'Habits', 'Journal', 'Weight', 'Golf', 'Meals', 'Focus', 'Savings', 'Quit', 'Running', 'Subs', 'Skincare', 'Chores', 'Planner', 'Fasting', 'Todo']
# Our own ready-made apps never count (row 6.8), so these are ones the AI has changed: the same pages with a word more in them.
changed = lambda page: page.replace('</body>', '<!-- something added for them --></body>')
PAGES = {n: changed(model(n.lower())) for n in LONG[:4]}


def tools(n, old=0):
    """n apps that were made, oldest first."""
    at = int(time.time() * 1000)
    out = {'tools': [{'v': 1, 'id': f'app{i:02d}', 'def': 'app', 'name': LONG[i], 'look': {'hue': 'sky', 'mode': 'auto', 'emoji': '\u2728', 'shape': 1}, 'made': at - (n - i) * DAY - old, 'a': {}, 'o': {}, 'cfg': {'kind': 'app', 'wish': LONG[i].lower()}} for i in range(n)]}
    for i in range(n): out[f'app:app{i:02d}'] = PAGES.get(LONG[i], PAGES['Water'])
    return out


# A page the AI wrote. (One of our own costs nothing, so our server does not count it.)
WRITTEN = native.app('<h1 id="v">Egg timer</h1><button id="b">Add one</button><p>Something to read while the eggs boil, and how long each one has had so far today.</p>' + '<p>Soft takes six minutes from the boil, and hard takes ten.</p>' * 4, "b.onclick = () => host.set('n', 1)", 'Egg Timer')

GROWN = {'settings': {'age': 'adult', 'share': 'no', 'seen': True, 'invite': 'test-link', 'track': False, 'help': 'no', 'sound': False}, 'ai-ok-2': True, 'ai-ok-3': True}
SEEN = {'pay-demo-first': True}


def plain(t):
    """Words as they are compared here: a time of day is HH:MM, because it is that of the test (tests/plans2.py looks at the time itself)."""
    return re.sub(r', \d\d:\d\d\b', ', HH:MM', re.sub(r'\s+', ' ', t)).replace('\u2019', "'").strip()


class Phone(ready.Phone):
    """The web link with ?pay=1 and its shop that only pretends. `shop`, `as_` and `keep` are its switches (src/lib/shop.ts), and `v`
    asks for one of the paywalls that are not in the iPhone app."""

    def __init__(self, browser, size=PRO, dark=False, apps=1, shop='', as_='', keep='', v='', at='', more=None, seen=True, writer=None, sw='', **k):
        self.shop, self.as_, self.keep, self.v, self.writer, self.sw = shop, as_, keep, v, writer, sw
        seed = {**GROWN, **tools(apps), **(SEEN if seen else {}), **(more or {})}
        super().__init__(browser, size=size, dark=dark, ping='on', seed=seed, address=self.link(at), safe=SAFE.get(size) if ready.ENGINE == 'chromium' else None, **k)
        self.page.set_default_timeout(9000)
        self.page.wait_for_selector('#app .scr')

    def outside(self, route):
        """`writer` answers for the app writer: what was asked of it -> the words it sends back, or why it turns that away."""
        if self.writer and re.search(r'/functions/v1/make(-[a-d])?$', route.request.url):
            r = self.writer(json.loads(route.request.post_data or '{}'))
            if isinstance(r, dict): return route.fulfill(status=402, content_type='application/json', headers=ready.OPEN, body=json.dumps(r))
            return route.fulfill(status=200, content_type='text/plain; charset=utf-8', headers=ready.OPEN, body=r)
        super().outside(route)

    def link(self, at=''):
        return '?i=test-link&pay=1' + (f'&shop={self.shop}' if self.shop else '') + (f'&as={self.as_}' if self.as_ else '') + (f'&keep={self.keep}' if self.keep else '') + (f'&v={self.v}' if self.v else '') + self.sw + ('#/' + at if at else '')

    def open(self, at='', **say):
        """The same phone, opened again at another address."""
        for k, v in say.items(): setattr(self, k, v)
        self.page.goto('about:blank')
        self.page.goto(self.at + self.link(at))
        self.page.wait_for_selector('#app .scr')
        return self

    def go(self, at):
        self.page.evaluate("(h) => { location.hash = '#/' + h; }", at)

    def hash(self):
        return self.page.evaluate("location.hash.replace(/^#\\/?/, '')")

    def text(self, sel='#app .scr:visible'):
        return plain(self.page.inner_text(sel))

    def has(self, sel, wait=4000):
        try:
            self.page.wait_for_selector(sel, timeout=wait)
            return True
        except Exception:
            return False

    def press(self, name, exact=True):
        b = self.page.get_by_role('button', name=name, exact=exact)
        (b if b.count() else self.page.get_by_role('link', name=name, exact=exact)).first.click()

    def toast(self):
        try:
            self.page.wait_for_selector('.k-toast', timeout=4000)
            return self.text('.k-toast')
        except Exception:
            return ''

    def wait(self, ms=350):
        self.page.wait_for_timeout(ms)


def day(n, short=False):
    """The day n days from now, as the app writes it."""
    d = datetime.datetime.now() + datetime.timedelta(days=n)
    far = d.year != datetime.datetime.now().year and abs((d - datetime.datetime.now()).days) > 60  # as dayOf in src/lib/shop.ts
    return f'{d.day} {d:%B}' + (f' {d.year}' if far else '') if short or far else f'{d:%A} {d.day} {d:%B}'


# ------------------------------------------------------------------------------------------------------------- the prices
# Every bit of text on the screen that says what something costs or that it is free, with the size of its letters and where it is.
MONEY = r"""() => { const root = document.querySelector('.pv, .pw'); if (!root) return null;
  const seen = (e) => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 1 && r.height > 1 && s.visibility !== 'hidden' && +s.opacity > 0.05; };
  const out = [];
  for (const e of root.querySelectorAll('*')) { if (e.closest('.k-sheet, .h-peek, .pw-test') || !seen(e)) continue;
    const t = [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join(' ').replace(/\s+/g, ' ').trim(); if (!t) continue;
    const money = (t.match(/[£$€¥]\s?\d[\d.,]*|\d[\d.,]*\s?€|\d+[p¢] a day/g) || []).map((x) => x.replace(/[.,]$/, ''));
    if (money.length || /\bfree\b|\bsave\b/i.test(t)) out.push({ t, money, size: parseFloat(getComputedStyle(e).fontSize), top: Math.round(e.getBoundingClientRect().top), small: !!e.closest('.pv-terms') }); }
  return out; }"""


def prices(p, where, billed, trial):
    """The rules of row 6.2 for whatever pay screen is up. `billed`: what Apple would charge for the plan that is chosen. `trial`: it
    starts with free days (True), it does not and the other plan does ('other'), or this person can have none (False)."""
    got = p.page.evaluate(MONEY)
    if not got: return fault(where, 'there is no pay screen')
    big = max((g for g in got if billed in g['money']), key=lambda g: g['size'], default=None)
    if not big: return fault(where, f'the price that will be charged, {billed}, is not on it: {[g["t"] for g in got]}')
    for g in got:
        if g is big: continue
        if g['size'] >= big['size'] and g['money'] != [billed]: fault(where, f'"{g["t"]}" is in letters of {g["size"]:g}, and the price that will be charged, {billed}, in {big["size"]:g}')
        if ('a day' in g['t'] or 'save' in g['t'].lower()) and g['top'] <= big['top'] and not g['small']: fault(where, f'"{g["t"]}" stands above the price that will be charged')
    text = p.text('.pv, .pw')
    lines = re.findall(r'\d+ (?:days?|weeks?) free, then .{0,40}', text)
    for x in lines:
        if trial is True and not re.search(r'free, then ' + re.escape(billed) + r' a year(?! \(that is)|free, then ' + re.escape(billed) + r' a year \(that is [^)]+ a month\)', x): fault(where, f'what follows the free days is not what will be charged: "{x}"')
    if trial is True and not lines: fault(where, f'the free days and what follows them are not said: {text[:160]}')
    if trial == 'other': text = ' '.join(p.text(s) for s in ('.pv-plansub', '.pv-terms') if p.page.locator(s).count())
    free = re.search(r'\bfree\b|\btrial\b|no payment due|remind you', text, re.I)
    if trial is not True and free: fault(where, f'free days are named, and there are none: "{text[max(0, free.start() - 30):free.end() + 30]}"')
    return big['size']


def leaving(p, where):
    """"Not now" is there at once, in words, 44 points, and goes straight back with nothing offered after it. And the three links."""
    b = p.page.get_by_role('button', name='Not now', exact=True)
    if not b.count(): return fault(where, '"Not now" is not there in words')
    box = b.first.bounding_box()
    if b.first.inner_text().strip() != 'Not now': fault(where, 'the way out is a picture, not the words "Not now"')
    if box['height'] < 44 or box['width'] < 44: fault(where, f'"Not now" is {box["width"]:.0f} by {box["height"]:.0f}, under 44')
    for name in ('Restore purchases', 'Terms of Use', 'Privacy Policy'):
        x = p.page.get_by_role('button', name=name, exact=True)
        x = x if x.count() else p.page.get_by_role('link', name=name, exact=True)
        if not x.count(): fault(where, f'"{name}" is not there')
        elif x.first.bounding_box()['height'] < 44: fault(where, f'"{name}" is under 44 points')


def part_prices(browser):
    """Every pay screen on two sizes of phone, for a buyer in the United Kingdom, France and the United States."""
    pv, phones, n, sizes = const('PV_JS'), const('PHONES_JS'), 0, set()
    for size in SIZES:
        for shop, year, month in (('', '£39.99', '£6.99'), ('fr', '39,99 €', '6,99 €'), ('us', '$39.99', '$6.99')):
            if shop == 'us' and size != PRO: continue
            tag = f'prices, {size[0]}, {shop or "uk"}'
            p = Phone(browser, size=size, shop=shop, at='pay?w=first')
            def look(name, billed, trial, plans=True):
                nonlocal n
                n += 1
                p.wait(750)
                where = f'{tag}, {name}'
                sizes.add(prices(p, where, billed, trial))
                leaving(p, where)
                if p.page.locator('.pv-go').inner_text() != 'Continue': fault(where, f'the button says "{p.page.locator(".pv-go").inner_text()}"')
                if plans:
                    terms = p.text('.pv-terms')
                    if billed not in terms or not re.search(r'[Rr]enews every (year|month) until you cancel', terms): fault(where, f'the line by the button does not name the price and that it renews: {terms}')
                for f in p.page.evaluate(pv): fault(where, f)
                for f in p.page.evaluate(phones): fault(where, f'a drawn phone: {f}')
            look('one page before the plans', year, True, plans=False)
            for line in ('Today No payment due now', f"{day(1, True)} We'll remind you", f'Cancel before {day(2, True)}, HH:MM and you pay nothing', f'{day(3, True)} First charge'):
                if p.page.locator('.ru-days').count(): break  # with ?feel=runup (tests/feelc.py) that page has two days of its own
                if line not in p.text('.pv-perks'): fault(tag, f'"{line}" is not on the page before the plans: {p.text(".pv-perks")}')
            p.press('Continue')
            if not p.has('.pv-p2'): fault(tag, 'after one page, the plans do not come')
            look('the plans, yearly', year, True)
            p.page.locator('.pv-big button').first.click()
            look('the plans, monthly', month, 'other')
            for w, name in (('more', 'a second app'), ('open', 'from a locked app'), ('fix', 'one more change'), ('up', 'a larger plan')):
                p.go('pay?w=' + w + ('&t=app00' if w in ('open', 'fix') else ''))
                p.wait(300)
                look(name + ', yearly', year, True)
                p.page.locator('.pv-big button').first.click()
                look(name + ', monthly', month, 'other')
            # A no is a no: back to their apps, at once, with nothing offered after it.
            t = time.time()
            p.press('Not now')
            p.page.wait_for_function("!location.hash.includes('pay')", timeout=3000)
            took = time.time() - t
            p.wait(1500)
            if p.page.locator('.pv, .pw, .k-sheet').count() or 'pay' in p.hash(): fault(tag, 'something is offered after "Not now"')
            if took > 1.5: fault(tag, f'"Not now" took {took:.1f} seconds')
            p.done(tag)
    # With words of their own there is no picture of what they asked for: their own app stands in front, and never a hole.
    p = Phone(browser, size=PRO, shop='fr', at='start')
    p.page.locator('.h-box').first.fill('an app for my dog walks and who took her out last')
    p.press('Make it')
    if not p.has('.pv-c', 9000): fault('prices, their own words', f'a second app in their own words leads to {p.text()[:120]}')
    elif p.page.locator('.pv-fan-card.is-mid > *').count() != 1: fault('prices, their own words', 'there is a hole between the two phones of the second paywall')
    p.done('prices, their own words')
    say(f'prices: {n} pay screens on two sizes of phone, in three kinds of money: the price that will be charged has the largest letters of any price ({", ".join(f"{s:g}" for s in sorted(x for x in sizes if x))} points)')


# --------------------------------------------------------------------------------------------- what they said about themselves
def part_wish(browser):
    """A wish from the new first screens has a second line, "In my own words: ..." (lib/first.ts). The pay screens name the app they
    asked for and never say the rest back to them; it still goes to the app writer once they have paid."""
    mine = re.search(r"const MINE = '(.+?)';", (ROOT / 'src/lib/first.ts').read_text()).group(1).replace('\\n', '\n')
    for v, sel in (('', '.pv-c'), ('a', '.pv-a'), ('b', '.pv-b'), ('0', '.pw')):
        where, sent = f'wish, paywall {v or "as it ships"}', []
        p = Phone(browser, size=SE, v=v, at='start', writer=lambda b: sent.append(b) or '')
        p.page.locator('.h-box').first.fill('A calorie tracker.' + mine + 'I am vegetarian and want to lose 5 kg')
        p.press('Make it')
        if not p.has(sel, 9000): fault(where, f'it leads to {p.text()[:120]}')
        p.wait(700)
        said = [p.text()]
        if 'calorie tracker' not in said[0]: fault(where, f'the app they asked for is not named: {said[0][:120]}')
        if not v:
            p.press('Continue')
            p.page.wait_for_selector('.pw-done')
            p.wait(300)
            said.append(p.text())
        for x in said:
            if mine.strip() in x or 'vegetarian' in x: fault(where, f'what they said about themselves is on it: {x[:200]}')
        if not v:
            p.press('Make your calorie tracker')
            if p.has('.pl-have', 6000): p.press('Make a different one')  # we have one ready, and with a plan it opens: that is said first (row 7.6)
            else: fault(where, f'the calorie app we have ready is not offered: {p.text()[:120]}')
            for _ in range(30):
                if sent: break
                p.wait(300)
            if not any('vegetarian' in json.dumps(b) for b in sent): fault(where, f'once they have paid, the app writer is not told what they said: {str(sent)[:300]}')
        p.done(where)
    say('wish: what somebody said about themselves is on no pay screen, before buying or after, and still reaches the app writer once they have paid')


# --------------------------------------------------------------------------------------------- somebody who cannot have free days
def part_trial(browser):
    p = Phone(browser, size=SE, shop='nofree', at='pay?w=first', seen=False)
    p.wait(700)
    if not p.has('.pv-p2'): fault('trial', 'with no free days, the page that promises them comes first')
    for where, at in (('after the first app', 'pay?w=first'), ('a second app', 'pay?w=more'), ('from a locked app', 'pay?w=open&t=app00')):
        p.go(at)
        p.wait(700)
        prices(p, f'trial, {where}', '£39.99', False)
    p.press('Continue')
    if not p.has('.pw-done'): fault('trial', 'buying without free days did not end on the page that says so')
    p.wait(1800)
    if re.search(r'\bfree\b|remind', p.text(), re.I): fault('trial', f'after buying, free days are named: {p.text()}')
    p.go('pay?w=plan')
    p.wait(500)
    if re.search(r'\bfree\b', p.text(), re.I): fault('trial', f'the plan page names free days: {p.text()}')
    if f'Renews on {day(365)}.' not in p.text(): fault('trial', f'the plan page does not say when it renews: {p.text()}')
    p.done('trial')
    say('trial: for somebody the shop will not give free days to, there is no word of them on any screen, before buying or after')


# --------------------------------------------------------------------------------------- the shop: waiting, nothing, and each answer
def part_shop(browser):
    p = Phone(browser, size=SE, shop='slow,fr', at='pay?w=more')
    t = time.time()
    p.wait(500)
    if p.page.locator('.pv-wait').count() != 2 or p.page.evaluate(MONEY): fault('shop', f'while the prices are on their way there is no quiet space for them: {p.text()}')
    if p.page.locator('.pv-go').is_enabled(): fault('shop', 'something can be bought before its price is there')
    if not p.page.get_by_role('button', name='Not now', exact=True).count(): fault('shop', 'no way out while the prices are on their way')
    p.page.wait_for_selector('.pv-lost', timeout=14000)
    took = time.time() - t
    if not 8 < took < 13: fault('shop', f'"Try again" came after {took:.0f} seconds, not ten')
    if 'Try again' not in p.text('.pv-go'): fault('shop', 'after ten seconds there is no "Try again"')
    p.press('Try again')
    p.wait(300)
    if p.page.locator('.pv-wait').count() != 2: fault('shop', '"Try again" does not ask again')
    p.done('shop')
    p = Phone(browser, size=PRO, shop='none', at='pay?w=first')
    p.wait(600)
    if p.page.evaluate(MONEY) or 'Try again' not in p.text('.pv'): fault('shop', f'with nothing on the shelf the screen says {p.text()}')
    p.done('shop')
    # What comes of trying to buy. A no to Apple's own sheet is an answer: nothing is said to it.
    for word, want in (('stop', ''), ('wait', 'It needs a yes from a parent or carer'), ('away', 'We could not reach Apple'), ('shut', "Buying is switched off in this phone's settings"), ('fail', 'That did not go through')):
        p = Phone(browser, size=PRO, shop=word, at='pay?w=more')
        p.wait(500)
        p.press('Continue')
        p.wait(300)
        if p.page.locator('.pv-go').is_enabled(): fault('shop', 'the button can be tapped twice')
        p.wait(1300)
        got = p.toast() if want else (p.text('.k-toast') if p.page.locator('.k-toast').count() else '')
        if want not in got or (not want and got): fault('shop', f'after "{word}" it says "{got}"')
        if not p.page.locator('.pv').count() or p.store('plan-demo'): fault('shop', f'after "{word}" there is a plan')
        p.done('shop')
    # Restore: nothing, no signal, and a plan bought on another phone.
    for word, want in (('', 'There is no plan to restore on this Apple Account'), ('away', 'We could not reach Apple'), ('had', 'Your plan is back')):
        p = Phone(browser, size=PRO, shop=word, at='pay?w=more')
        p.wait(500)
        p.press('Restore purchases')
        if word == 'had': p.page.wait_for_selector('.pn-w', timeout=6000); SHOTS and (p.wait(1300), p.page.screenshot(path=f'{SHOTS}/lock.png'))  # a padlock opens (0.96), and says it
        got = p.text('.pn') if word == 'had' else p.toast()
        if want not in got: fault('shop', f'Restore says "{got}", not "{want}"')
        p.wait(500)
        if (p.store('plan-demo') is not None) != (word == 'had') or ('pay' not in p.hash()) != (word == 'had'): fault('shop', f'Restore, "{word}": the plan is {p.store("plan-demo")} and the screen {p.hash()}')
        p.done('shop')
    # Our terms open over the paywall, and the privacy policy is a link.
    p = Phone(browser, size=PRO, at='pay?w=more')
    p.wait(400)
    p.press('Terms of Use')
    if not p.has('.k-sheet') or len(p.text('.k-sheet')) < 1500: fault('shop', 'the Terms of Use do not open')
    if 'privacy' not in (p.page.get_by_role('link', name='Privacy Policy', exact=True).get_attribute('href') or ''): fault('shop', 'the Privacy Policy is not a link to it')
    p.done('shop')
    say('shop: a quiet wait, "Try again" after ten seconds or when there is nothing, and plain words for each way a purchase or Restore can end')


# --------------------------------------------------------------------------------------------- the key facts, for every buyer
def part_facts(browser):
    want = ['Yearly: up to 20 apps kept.', f'3 days free, then £39.99 a year (that is £3.33 a month). First charge on {day(3, True)}.', 'Renews every year until you cancel. The least you will pay is £39.99.',
            f'Cancel any time in Your plan or in your Apple subscriptions. Cancel before {day(2, True)}, HH:MM and you pay nothing. No notice period.', f'We remind you with a note on this phone, if you allow it, on {day(1, True)}.',
            'You can change your mind within 14 days of starting, within 14 days of the first charge and within 14 days of each yearly renewal. Details in the Terms.']
    for size in SIZES:
        for w in ('first', 'more', 'open'):
            where = f'facts, {size[0]}, {w}'
            p = Phone(browser, size=size, at=f'pay?w={w}&t=app00')
            p.wait(400)
            if w == 'first': p.press('Continue')
            p.wait(700)
            got = p.text('.pv-facts') if p.page.locator('.pv-facts').count() else ''
            for line in want:
                if line not in got: fault(where, f'the key facts do not say "{line}": {got}')
            box, go = p.page.locator('.pv-facts').first.bounding_box(), p.page.locator('.pv-go').bounding_box()
            if not 0 < go['y'] - (box['y'] + box['height']) < 30: fault(where, 'the key facts are not right above the button')
            p.page.locator('.pv-big button').first.click()
            p.wait(400)
            got = p.text('.pv-facts')
            if 'Monthly: up to 10 apps kept. £6.99 a month. First charge today.' not in got or 'The least you will pay is £6.99.' not in got or re.search(r'free|remind|pay nothing|yearly renewal', got): fault(where, f'the key facts of Monthly: {got}')
            p.done(where)
    # Nobody is asked which country's shop they are in: the same screens, whatever the money.
    was = {}
    for shop in ('', 'us', 'fr'):
        for w in ('first', 'more', 'open'):
            p = Phone(browser, size=PRO, shop=shop, at=f'pay?w={w}&t=app00')
            p.wait(500)
            if w == 'first': p.press('Continue')
            p.wait(700)
            got = re.sub(r'[£$]\s?(\d+)\.(\d+)|(\d+),(\d+)\s?€', lambda m: f'<{m[1] or m[3]}.{m[2] or m[4]}>', p.text('.pv'))
            got = re.sub(r'about (?:\d+[p¢]|0,\d\d €|<[\d.]+>) a day', 'about a day', got)
            if was.setdefault(w, got) != got: fault('facts', f'{w}: a buyer in "{shop}" reads another screen: {got} / {was[w]}')
            p.done('facts')
    say('facts: the block of key facts is there for every buyer, right above the button on both sizes, and the screens for the United Kingdom, the United States and France differ in nothing but the money')


# ---------------------------------------------------------------------------------------------------- what is open and what is locked
# state: (is a plan open, the page in a locked app's place, the line at the top of the library, what the plan page says). In the
# free days the library says the day only while there is no note on the phone, as here; part "phone" has both.
STATES = {
    'never': (False, 'is saved', '', 'No plan A plan opens your apps, and you keep up to 20.'),
    'trial': (True, '', f'Your free days end on {day(2)}.', f'Yearly Free until {day(2)}. Then £39.99 a year. Cancel before {day(1)}, HH:MM and you pay nothing.'),
    'trial-off': (True, '', '', f'Yearly You have cancelled, and you will not be charged. Your apps stay open until {day(2)}. Your apps are kept on this phone, with everything in them.'),
    'trial-over': (False, f'Your free days have ended They ended on {day(-2)}.', 'Your plan has ended. Your apps are kept.', f'No plan Your free days ended on {day(-2)}. Your apps are kept'),
    'paid': (True, '', '', f'Yearly Renews on {day(325)}.'),
    'month': (True, '', '', f'Monthly Renews on {day(20)}.'),
    'off': (True, '', '', f'Yearly Open until {day(325)}. It will not renew.'),
    'lapsed': (False, f'Your plan has ended It ended on {day(-5)}.', 'Your plan has ended. Your apps are kept.', f'No plan Your plan ended on {day(-5)}.'),
    'late': (True, '', 'Your last payment did not go through. Apple is trying again.', f'Yearly Your last payment did not go through. Apple is trying again, and your apps stay open until {day(14)}. Check how you pay'),
    'unpaid': (False, f'A payment did not go through So your plan ended on {day(-20)}.', 'Your plan has ended. Your apps are kept.', f'No plan Your plan ended on {day(-20)}, because a payment did not go through.'),
    'refunded': (False, 'Your plan was refunded So it has ended.', 'Your plan has ended. Your apps are kept.', 'No plan Your plan was refunded, so it has ended.'),
    'offline': (True, '', f'We could not check your plan. Connect to the internet before {day(4)}.', f'Yearly We could not check your plan. Connect to the internet before {day(4)} and nothing changes.'),
    'stale': (False, 'We could not check your plan Connect to the internet, and', 'We could not check your plan. Connect to the internet.', 'No plan We could not check your plan for some time.'),
}


def part_locks(browser):
    for keep in ('none', 'one'):
        for state, (is_open, head, line, _) in STATES.items():
            if keep == 'one' and is_open: continue  # with a plan open there is nothing to choose
            n = 1 if state == 'never' else 3  # several apps and never a plan: made before there were plans, and they stay open
            where = f'locks, {state}, keep {keep}'
            p = Phone(browser, size=PRO, apps=n, as_=state, keep=keep)
            p.page.wait_for_selector('.h-ban')
            p.wait(350)
            locked = [f'app{i:02d}' for i in range(n) if not is_open and not (keep == 'one' and i == 0)]
            got = sorted(p.page.eval_on_selector_all('.h-ban', "(l) => l.filter((b) => b.querySelector('.pl-lock')).map((b) => b.dataset.tid)"))
            if got != locked: fault(where, f'the library shows a lock on {got}, not on {locked}')
            told = sorted(p.page.eval_on_selector_all('.h-ban[aria-describedby]', "(l) => l.filter((b) => document.getElementById(b.getAttribute('aria-describedby')).textContent.trim() === 'Locked').map((b) => b.dataset.tid)"))
            if told != locked: fault(where, f'somebody who cannot see the lock is told of {told}, not of {locked}')
            if p.page.locator('.h-ban').count() != n: fault(where, 'an app has gone from the library')
            said = p.text('.pl-line') if p.page.locator('.pl-line').count() else ''
            if said != line: fault(where, f'the line at the top of the library says "{said}", not "{line}"')
            for i in range(n):
                p.go(f't/app{i:02d}')
                p.page.wait_for_selector('.pl-locked, .ap-frame')
                shut = p.page.locator('.pl-locked').count() > 0
                if shut != (f'app{i:02d}' in locked): fault(where, f'{LONG[i]} is {"locked" if shut else "open"}')
                if shut and i == n - 1:
                    text = p.text('.pl-locked')
                    if head not in text: fault(where, f'the locked page says "{text}"')
                    if not re.search(r'[Ee]verything in it', text) or 'kept on this phone' not in text: fault(where, f'the locked page does not say that the app and what is in it are kept: {text}')
                    for b in ('See plans', 'Restore purchases'):
                        if not p.page.get_by_role('button', name=b, exact=True).count(): fault(where, f'the locked page has no "{b}"')
                    if keep == 'one' and 'Water stays open.' not in text: fault(where, 'the locked page does not say which app stays open')
                    p.press('See plans')
                    if not p.has('.pv-a.pv-p2'): fault(where, '"See plans" does not lead to the plans')
            if p.store(f'app:app{n - 1:02d}') is None: fault(where, 'what was in an app is gone')
            p.done(where)
    # Three apps and never a plan: they were made before there were plans, and stay open.
    p = Phone(browser, size=PRO, apps=3, as_='never')
    p.page.wait_for_selector('.h-ban')
    if p.page.locator('.pl-lock').count(): fault('locks', 'apps from before there were plans are locked')
    p.done('locks')
    # A plan opens a locked app at once, from the paywall it led to, and the app is as it was.
    p = Phone(browser, size=PRO, apps=1, more={'d:app00': {'glasses': 5}}, at='t/app00')
    p.page.wait_for_selector('.pl-locked')
    p.press('See plans')
    p.page.wait_for_selector('.pv-p2')
    p.wait(400)
    p.press('Continue')
    p.page.wait_for_selector('.pw-done')
    p.go('t/app00')
    if not p.has('.ap-frame'): fault('locks', 'an app does not open once there is a plan')
    if (p.store('d:app00') or {}).get('glasses') != 5: fault('locks', 'what was saved in it is gone')
    p.done('locks')
    say(f'locks: {len(STATES)} states, with both answers to which apps stay open: each opens or locks the right ones, says why, and keeps what is in them')


def part_small(browser):
    """With ?small=1 (SMALL_OPEN in lib/plan.ts, off until Julian says): five small ready-made apps are open to everybody and never count."""
    page = {'app:shop1': model('shopping')}
    small = lambda at: {'v': 1, 'id': 'shop1', 'def': 'app', 'name': 'Shopping List', 'look': {'hue': 'leaf', 'mode': 'auto', 'emoji': '\u2728', 'shape': 1}, 'made': at, 'a': {}, 'o': {}, 'cfg': {'kind': 'app', 'wish': 'a shopping list'}}
    lib = tools(1)
    lib['app:app00'] = changed(model('water'))
    at = lib['tools'][0]['made']
    more = {**lib, **page, 'tools': [small(at - DAY), *lib['tools']]}
    p = Phone(browser, size=PRO, more=more, sw='&small=1&shelf=1')
    p.page.wait_for_selector('.h-ban')
    p.wait(400)
    got = p.page.eval_on_selector_all('.h-ban', "(l) => l.filter((b) => b.querySelector('.pl-lock')).map((b) => b.dataset.tid)")
    if got != ['app00']: fault('small', f'after "Not now" the library shows a lock on {got}, not on the one app that counts')
    p.go('t/shop1')
    if not p.has('.ap-frame'): fault('small', 'the shopping list does not open')
    p.go('t/app00')
    if not p.has('.pl-locked') or 'Shopping List stays open.' not in p.text('.pl-locked'): fault('small', f'the locked page does not say what stays open: {p.text()[:200]}')
    # From the list of ready-made apps: another small one opens at once, and one that is not open to everybody leads to the plans.
    p.go('ready')
    p.page.wait_for_selector('.rd')
    p.wait(300)
    for name, opens in (('Split', True), ('Sleep', False)):
        row = p.page.locator('.rd button', has_text=name).first
        if not row.count():
            fault('small', f'the list has no {name}: {p.text()[:300]}')
            continue
        row.click()
        if opens != p.has('.ap-frame', 9000 if opens else 2500): fault('small', f'{name} {"does not open" if opens else "opens"}: {p.hash()}')
        p.go('ready')
        p.page.wait_for_selector('.rd')
        p.wait(300)
    p.done('small')
    # A small one is no first app to pay for: no try and no paywall after it.
    p = Phone(browser, size=PRO, apps=0, more={'tools': [small(at)], **page}, seen=False, sw='&small=1', at='t/shop1')
    p.page.wait_for_selector('.ap-frame')
    p.wait(1200)
    p.go('')
    p.wait(1500)
    if 'pay' in p.hash() or p.page.locator('.k-toast', has_text='Try it').count(): fault('small', f'the paywall comes after an app that is open to everybody: {p.hash()}')
    p.done('small')
    # With a plan, it takes no place.
    p = Phone(browser, size=PRO, more=more, as_='paid', sw='&small=1', at='pay?w=plan')
    p.wait(600)
    if 'Apps 1 of 20' not in p.text(): fault('small', f'the plan page counts it: {p.text()[:200]}')
    p.done('small')
    # Off, as it is until he says: it opens with the apps they made, and locks with them. It counts for nothing either way (tests/plans2.py).
    p = Phone(browser, size=PRO, more=more, at='t/shop1')
    if not p.has('.pl-locked'): fault('small', 'with the switch off, the shopping list is open after "Not now"')
    p.done('small')
    say('small: five small ready-made apps are open to everybody and count for nothing, and only when it is switched on')


# ------------------------------------------------------------------------------------------------------- the plan page and Cancel
def part_plan(browser):
    for state, (is_open, _, _, says) in STATES.items():
        where = f'plan, {state}'
        p = Phone(browser, size=SE, apps=2, as_=state, at='you')
        p.page.wait_for_selector('.y2')
        row = p.page.locator('.y-row', has_text='Your plan')
        if not row.count(): fault(where, 'You has no "Your plan"')
        row.first.click()
        p.page.wait_for_selector('.pw-page')
        p.wait(300)
        text = p.text('.pw-card')
        if not text.startswith(says): fault(where, f'the plan page says "{text}", not "{says}"')
        if not p.page.get_by_role('button', name='Restore purchases', exact=True).count(): fault(where, 'the plan page has no Restore')
        cancel = p.page.locator('.y-row', has_text='Cancel')
        goes_on = state in ('trial', 'paid', 'month', 'late', 'offline')
        if bool(cancel.count()) != goes_on: fault(where, f'Cancel is {"there, with nothing to cancel" if cancel.count() else "not there"}')
        if goes_on:
            # Two taps: Cancel, then Apple's own page. The reason is there to give, and is not asked for.
            cancel.first.click()
            p.page.wait_for_selector('.k-sheet')
            p.wait(450)
            sheet = p.text('.k-sheet')
            to = p.page.locator('.k-sheet a.pw-cont')
            if to.count() != 1 or to.get_attribute('href') != 'https://apps.apple.com/account/subscriptions': fault(where, 'the second tap does not lead to Apple’s own page')
            elif not to.is_visible(): fault(where, 'the button to Apple’s page is not on the screen')
            if re.search(r'half price|% off|special|offer|wait', sheet, re.I): fault(where, f'something is offered on the way out: {sheet}')
            end = {'trial': 2, 'paid': 325, 'month': 20, 'late': 14, 'offline': 4}[state]
            if f'Your apps stay open until {day(end)}.' not in sheet: fault(where, f'the day it ends is not said: {sheet}')
            if p.page.locator('.k-sheet').evaluate("(s) => { const b = s.querySelector('.pl-leave'); return b.scrollHeight > b.clientHeight + 1 }"): fault(where, 'cancelling does not fit on one screen')
            if p.page.locator('.pw-opt').count() != 4 or p.page.locator('.pw-opt[aria-pressed="true"]').count(): fault(where, 'the four reasons are not there to give, or one is given already')
            p.press('Keep my plan')
            p.wait(500)
            if p.page.locator('.k-sheet').count(): fault(where, '"Keep my plan" does not close it')
        p.done(where)
    say(f'plan: "Your plan" is in You in all {len(STATES)} states and says each in words with its day; Cancel leads to Apple’s own page in two taps, on one screen')


# ------------------------------------------------------------------------------------------- a full library, and changes counted
def part_count(browser):
    year = {'tier': 'year', 'at': int(time.time() * 1000), 'demo': True}
    month = {'tier': 'month', 'at': int(time.time() * 1000), 'demo': True}
    p = Phone(browser, size=PRO, apps=10, more={'plan-demo': month}, at='pay?w=more')
    p.wait(500)
    if 'You have 10 of 10 apps' not in p.text() or p.page.locator('.pv').count(): fault('count', f'a full library on Monthly: {p.text()}')
    p.press('See Yearly', exact=False)
    if not p.has('.pv-c.pv-p2'): fault('count', 'from a full library on Monthly, Yearly is not shown')
    p.done('count')
    p = Phone(browser, size=PRO, apps=20, more={'plan-demo': year}, at='pay?w=more')
    p.wait(500)
    if 'You have 20 of 20 apps' not in p.text() or 'See Yearly' in p.text(): fault('count', f'a full library on Yearly: {p.text()}')
    p.done('count')
    p = Phone(browser, size=PRO, apps=9, more={'plan-demo': month}, at='make?k=x')
    p.wait(700)
    if 'pay' in p.hash(): fault('count', 'with room for one more, making it leads to the paywall')
    p.done('count')
    # Three apps changed for others since it was last full, on Monthly: that is this month's.
    now = datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m')
    p = Phone(browser, size=PRO, apps=9, more={'plan-demo': month, 'plan-demo-full': {'month': now, 'ids': [f'app{i:02d}' for i in range(3, 9)] + ['gone1', 'gone2', 'gone3', 'gone4'], 'swaps': 0}}, at='pay?w=more')
    p.wait(500)
    if 'You have swapped 3 apps this month' not in p.text(): fault('count', f'after three swaps on Monthly: {p.text()}')
    p.done('count')
    # A change counts once, when the changed app is on the screen again. One that is turned down on the way does not count at all.
    fine = [True]
    def writer(b):
        if b.get('kind') == 'edit': return '<<<<<<< SEARCH\n<h1 id="v">' + ('Egg timer' if 'quick' in b['ask'] else 'Eggs') + '</h1>\n=======\n<h1 id="v">Eggs</h1>\n>>>>>>> REPLACE\n'
        if b.get('kind') == 'check': return json.dumps({'ok': True, 'safe': fine[0], 'why': '' if fine[0] else 'harm'})
        return '<!--rewrite-->'
    p = Phone(browser, size=PRO, more={'plan-demo': year, 'app:app00': WRITTEN}, writer=writer, at='t/app00')
    def change(words, then):
        p.page.wait_for_selector('.ap-frame')
        p.wait(500)
        looks.customise(p.page)
        looks.say(p.page, words)
        p.page.wait_for_function(then, timeout=30000)
        p.wait(700)
        return p.store('plan-demo-edits:' + now) or 0
    n = change('quick, call it Eggs', looks.MADE)
    if n != 1 or 'Eggs' not in (p.store('app:app00') or ''): fault('count', f'one change was made, and {n} are counted')
    p.go('pay?w=plan')
    p.wait(400)
    if 'Changes this month 1 of 10' not in p.text(): fault('count', f'after one change the plan page says: {p.text()}')
    fine[0] = False
    p.go('t/app00')
    n = change('make it say Eggs again', "() => [...document.querySelectorAll('.cu-make .k-empty')].some((e) => getComputedStyle(e).visibility === 'visible')")
    if n != 1: fault('count', f'a change that was turned down is counted: {n}')
    p.done('count')
    if 'needsPlanToChange' not in (ROOT / 'src/screens/Make.tsx').read_text():
        print('  left out: one more change than comes before paying (its lines are not in src/screens/Make.tsx yet)', flush=True)
    else:
        # The free change is used: the next goes to the plans first, and is made as soon as there is one, with nothing typed again.
        fine[0] = True
        p = Phone(browser, size=PRO, keep='one', more={'app:app00': WRITTEN, 'plan-demo-changes': 1}, writer=writer, at='t/app00')
        change('quick, call it Eggs', "() => location.hash.includes('w=fix') && !!document.querySelector('.pv')")
        if 'Keep changing it' not in p.text('.pv'): fault('count', f'one change more than is free leads to {p.text("#app .scr")[:120]}')
        p.press('Continue')
        p.page.wait_for_selector('.pw-done')
        p.press('Carry on with your change')
        try: p.page.wait_for_function("() => location.hash.startsWith('#/t/') && !!document.querySelector('.ap-frame')", timeout=30000)
        except Exception: fault('count', f'after paying, the change they asked for is not made: {p.text()[:160]}')
        if 'Eggs' not in (p.store('app:app00') or ''): fault('count', 'after paying, the change they asked for is lost')
        p.done('count')
        # Our server counts too. Its word that one more takes a plan leads to the plans, with what they asked for still held.
        p = Phone(browser, size=PRO, apps=0, seen=False, writer=lambda b: {'ok': False, 'why': 'plan'}, at='start')
        p.page.locator('.h-box').first.fill('a tally of jokes my dad tells')
        p.press('Make it')
        if not p.has('.pv', 15000) or 'w=more' not in p.hash(): fault('count', f'our server says it takes a plan, and the screen is {p.text()[:160]}')
        p.done('count')
    say('count: a full library says how to make room, a month’s swaps run out, there is always the way to the larger plan, and a change counts once, when it has opened')


# ------------------------------------------------------------------------------------- the iPhone app itself, with the phone played
# Apple's shop as RevenueCat's plug-in hands it over (@revenuecat/purchases-capacitor 15.4.0). window.__shop is what it holds.
SHOP = r"""(() => { if (window !== top) return; const c = window.Capacitor, was = c.nativePromise, back = c.nativeCallback, K = '__shop';
  const s = window.__shop = Object.assign({ where: 'GBR', free: 2, may: true, on: true, sub: null, how: 'yes', manage: 'keep' }, JSON.parse(localStorage.getItem(K) || '{}'));
  window.__set = (o) => { Object.assign(s, o); localStorage.setItem(K, JSON.stringify(s)); };
  window.__buy = (id) => buy(id); // somebody else says yes to it, on another phone
  const iso = (t) => new Date(t).toISOString(), D = 864e5, Y = 'com.juldeli.everything.yearly', M = 'com.juldeli.everything.monthly';
  const item = (id, price, text, per, month, intro) => ({ identifier: id, price, priceString: text, currencyCode: 'GBP', subscriptionPeriod: per, pricePerMonthString: month, introPrice: intro });
  const items = () => [item(Y, 39.99, '£39.99', 'P1Y', '£3.33', { price: 0, priceString: '£0.00', periodUnit: 'DAY', periodNumberOfUnits: 3, cycles: 1, period: 'P3D' }), item(M, 6.99, '£6.99', 'P1M', '£6.99', null)];
  const info = () => ({ requestDate: iso(Date.now()), subscriptionsByProductIdentifier: s.sub ? { [s.sub.id]: s.sub } : {} });
  const fail = (code, more) => Promise.reject(Object.assign(new Error('shop ' + code), { code: String(code) }, more));
  const buy = (id) => { const t = Date.now(), free = id === Y && s.free === 2; __set({ sub: { id, purchaseDate: iso(t), expiresDate: iso(t + (free ? 3 : id === Y ? 365 : 30) * D), periodType: free ? 'TRIAL' : 'NORMAL', willRenew: true, unsubscribeDetectedAt: null, billingIssuesDetectedAt: null, gracePeriodExpiresDate: null, refundedAt: null }, free: 1 }); };
  const does = {
    configure: () => ({}), getStorefront: () => ({ countryCode: s.where }), getProducts: () => (s.on ? { products: items() } : { products: [] }),
    checkTrialOrIntroductoryPriceEligibility: (o) => Object.fromEntries(o.productIdentifiers.map((i) => [i, { status: i === Y ? s.free : 3, description: '' }])),
    purchaseStoreProduct: (o) => { if (!s.on) return fail(10); if (s.how === 'stop') return fail(1, { userCancelled: true }); if (s.how === 'parent') return fail(20); buy(o.product.identifier); return { customerInfo: info() }; },
    restorePurchases: () => (s.on ? { customerInfo: info() } : fail(10)), getCustomerInfo: () => (s.on ? { customerInfo: info() } : fail(10)), invalidateCustomerInfoCache: () => ({}), getAppUserID: () => ({ appUserID: '$RCAnonymousID:' + 'ab12'.repeat(8) }),
  };
  c.PluginHeaders.push({ name: 'Purchases', methods: [...Object.keys(does).map((name) => ({ name, rtype: 'promise' })), { name: 'addCustomerInfoUpdateListener', rtype: 'callback' }] });
  if (s.manage !== 'none') c.PluginHeaders.find((h) => h.name === 'EverythingShell').methods.push({ name: 'managePlan', rtype: 'promise' });
  c.nativePromise = async (plugin, method, o) => {
    if (plugin === 'LocalNotifications' && /Permissions/.test(method)) { __calls.push([plugin + '.' + method, {}, 0]); if (method[0] === 'r') __set({ asked: true }); return { display: s.asked ? (s.may ? 'granted' : 'denied') : 'prompt' }; }
    if (plugin === 'EverythingShell' && method === 'managePlan') { __calls.push([plugin + '.' + method, {}, 0]); if (s.manage === 'end' && s.sub) __set({ sub: { ...s.sub, willRenew: false, unsubscribeDetectedAt: iso(Date.now()) } }); return {}; }
    if (plugin !== 'Purchases') return was(plugin, method, o);
    __calls.push([plugin + '.' + method, o || {}, Math.round(performance.now())]);
    if (!does[method]) throw new Error('the plug-in has no ' + method);
    return does[method](o || {}); };
  c.nativeCallback = async (plugin, method, o, cb) => { if (plugin !== 'Purchases') return back(plugin, method, o, cb); __calls.push([plugin + '.' + method, {}, 0]); window.__tell = typeof o === 'function' ? o : cb; return 'cb'; };
})()"""


class Iphone(native.Phone):
    """The iPhone app with plans on. What our server is told about what has opened is written down in `told`."""

    def __init__(self, browser, size=PRO, shop=None, apps=1, more=(), site=None, free=None, at='', dark=False):
        self.told, self.left = [], free
        super().__init__(browser, ready.ENGINE, size, server=self.ours, dark=dark, site=site or f'http://127.0.0.1:{ready.PORT + 1}/index.html')
        self.ctx.add_init_script(SHOP)
        self.page.set_default_timeout(9000)
        self.page.goto(self.site.replace('index.html', 'privacy.html'))
        if shop: self.page.evaluate('(o) => __set(o)', shop)
        self.plant([], [[k, v] for k, v in tools(apps).items()] + list(more), hash=at)

    def ours(self, which, b):
        if which.startswith('make') and b.get('kind') == 'free':
            self.told.append(b)
            if self.left is None: return json.dumps({'ok': True, 'on': False})
            for o in b.get('opened') or []: self.left['builds' if o['what'] == 'build' else 'fixes'] = 0
            return json.dumps({'ok': True, 'on': True, **self.left, 'plan': bool(b.get('shop'))})
        return {'ok': True, 'key': True, 'ai': True} if which == 'ai' else {'ok': True}

    def text(self, sel='#app .scr:visible'):
        return plain(self.page.inner_text(sel))

    def press(self, name):
        b = self.page.get_by_role('button', name=name, exact=True)
        (b if b.count() else self.page.get_by_role('link', name=name, exact=True)).first.click()

    def names(self, what=''):
        return [c[0] for c in self.calls(what)]


def part_phone(browser):
    # Their first app, on the screen. It counts once it has opened, and once only; the shop is asked for its prices ahead of time.
    where = 'phone'
    p = Iphone(browser, more=[['app:app00', WRITTEN]], free={'builds': 1, 'fixes': 1}, at='t/app00')
    p.page.wait_for_selector('.ap-frame')
    p.wait(1200)
    told = lambda: [o for t in p.told for o in t.get('opened') or []]
    if told() != [{'what': 'build', 'one': 'app00'}] or any(t.get('shop') for t in p.told): fault(where, f'the first app opened, and our server was told {p.told}')
    if p.read('free-left') != {'on': True, 'builds': 0, 'fixes': 1}: fault(where, f'what is left is kept as {p.read("free-left")}')
    p.page.reload()
    p.page.wait_for_selector('.ap-frame')
    p.wait(1200)
    if len(told()) != 1: fault(where, f'opened again, it was told again: {told()}')
    # They leave it for the library: the first paywall comes by itself, with the shop's own prices.
    p.go('')
    p.page.wait_for_selector('.pv', timeout=5000)
    p.wait(700)
    if 'Keep it, free for 3 days' not in p.text('.pv') or '3 days free, then £39.99 a year' not in p.text('.pv'): fault(where, f'the first paywall says: {p.text(".pv")}')
    if p.names('LocalNotifications.request'): fault(where, 'notes are asked for before anything has been bought')
    p.press('Continue')
    p.wait(700)
    if 'Yearly: up to 20 apps kept.' not in p.text('.pv'): fault(where, 'the key facts are not shown')
    p.press('Continue')
    p.page.wait_for_selector('.pw-done')
    bought = [c[1] for c in p.calls('Purchases.purchaseStoreProduct')]
    if [b.get('product', {}).get('identifier') for b in bought] != ['com.juldeli.everything.yearly']: fault(where, f'what was bought: {bought}')
    set_up = p.calls('Purchases.configure')
    if p.names('Purchases.getStorefront'): fault(where, 'the shop was asked which country it is')
    if len(set_up) != 1 or set_up[0][1].get('appUserID') or set_up[0][1].get('diagnosticsEnabled') is not False: fault(where, f'the shop was set up as {set_up}')
    if p.names('LocalNotifications.request'): fault(where, 'notes are asked for before the page that says what they are for')
    p.wait(1900)
    if len(p.names('LocalNotifications.request')) != 1: fault(where, 'after buying, the phone is not asked once for notes')
    left = [n for c in p.calls('LocalNotifications.schedule') for n in c[1]['notifications'] if (n.get('extra') or {}).get('plan')]
    if len(left) != 1: fault(where, f'the note about the free days: {left}')
    else:
        hours = p.page.evaluate("() => { const n = __calls.filter((c) => c[0] === 'LocalNotifications.schedule').flatMap((c) => c[1].notifications).find((n) => n.extra && n.extra.plan); return (new Date(n.schedule.at) - Date.now()) / 36e5; }")
        if not 22 < hours < 25: fault(where, f'the note comes after {hours:.0f} hours, not a day')
        left[0] = {k: v.replace('\u00a0', ' ') if isinstance(v, str) else v for k, v in left[0].items()}
        if left[0]['title'] != 'About your free trial' or left[0]['body'] != f'Your free trial was due to end on {day(3)}. If you have not cancelled, £39.99 a year starts then.': fault(where, f'the note says {left[0]["title"]} / {left[0]["body"]}')
    if f'Free until {day(3)}' not in p.text() or f'remind you on {day(1)}' not in p.text(): fault(where, f'after buying: {p.text()}')
    if not p.told or p.told[-1].get('shop') != '$RCAnonymousID:' + 'ab12' * 8: fault(where, f'our server is not told which buyer to ask the shop about: {p.told}')
    # The note is on the phone, so the library has nothing to say about it. Tapped a day later, it opens Your plan.
    p.go('')
    p.wait(600)
    if p.page.locator('.pl-line, .pl-lock').count(): fault(where, f'with a plan and the note on the phone the library still says "{p.text("#app .scr")[:120]}"')
    p.page.evaluate("__fire('LocalNotifications.localNotificationActionPerformed', { notification: { extra: { plan: true } } })")
    p.wait(700)
    if p.hash() != 'pay?w=plan': fault(where, f'the note about the plan opens {p.hash()}')
    # Cancel: Apple's own sheet over the app, in two taps; what they did there shows as it closes, and the note goes.
    p.page.evaluate("__set({ manage: 'end' })")
    p.page.locator('.y-row', has_text='Cancel').click()
    p.wait(500)
    p.press('Continue')
    p.wait(1200)
    if p.names('EverythingShell.managePlan') != ['EverythingShell.managePlan']: fault(where, 'Apple’s own sheet did not open')
    if f'You have cancelled, and you will not be charged. Your apps stay open until {day(3)}.' not in p.text('.pw-card'): fault(where, f'after ending it there, the plan page says: {p.text(".pw-card")}')
    if not p.calls('LocalNotifications.cancel') or [c[0] for c in p.calls('LocalNotifications')][-1] != 'LocalNotifications.cancel': fault(where, 'the note about free days that have been ended is still to come')
    # Nothing at the shop for a while: what was last known holds.
    p.page.evaluate('__set({ on: false })')
    p.page.reload()
    p.page.wait_for_selector('.scr:visible')
    p.wait(900)
    p.go('t/app00')
    p.wait(900)
    if p.page.locator('.pl-locked').count(): fault(where, 'with no signal, an app is locked')
    shut_down(p, where)

    # Notes refused: that is said there and then, and the day stands at the top of the library. It is not asked twice.
    p = Iphone(browser, shop={'may': False}, more=[['pay-first', True]])
    p.go('pay?w=open&t=app00')
    p.wait(700)
    p.press('Continue')
    p.page.wait_for_selector('.pw-done')
    p.wait(1900)
    if 'the day stands at the top of your apps until then' not in p.text(): fault('phone, no notes', f'after a no to notes: {p.text()}')
    p.go('')
    p.wait(700)
    if p.text('.pl-line') != f'Your free days end on {day(3)}.': fault('phone, no notes', 'the library does not say when the free days end')
    p.go('pay?w=done')
    p.wait(1900)
    if len(p.names('LocalNotifications.schedule')): fault('phone, no notes', 'a note was left though the phone may show none')
    shut_down(p, 'phone, no notes')

    # One of our own ready-made apps costs nothing, so it is not counted; and an app that is locked has not opened.
    p = Iphone(browser, more=[['app:app00', model('water')]], free={'builds': 1, 'fixes': 1}, at='t/app00')
    p.page.wait_for_selector('.ap-frame')
    p.wait(900)
    if [o for t in p.told for o in t.get('opened') or []]: fault('phone, counted', f'a ready-made app was counted: {p.told}')
    shut_down(p, 'phone, counted')
    p = Iphone(browser, more=[['pay-first', True], ['app:app00', WRITTEN]], free={'builds': 1, 'fixes': 1}, at='t/app00')
    p.page.wait_for_selector('.pl-locked')
    p.wait(700)
    if [o for t in p.told for o in t.get('opened') or []]: fault('phone, counted', f'a locked app was counted: {p.told}')
    shut_down(p, 'phone, counted')

    # A parent has to say yes first. That is said, nothing is open yet, and when the yes has come the app opens by itself.
    p = Iphone(browser, shop={'how': 'parent'}, more=[['pay-first', True]], at='t/app00')
    p.page.wait_for_selector('.pl-locked')
    p.press('See plans')
    p.page.wait_for_selector('.pv')
    p.wait(700)
    p.press('Continue')
    p.wait(500)
    if 'It needs a yes from a parent or carer' not in p.text('.k-toast') or p.read('plan'): fault('phone, a parent', f'with a yes still to come it says "{p.text(".k-toast")}", and the plan is {p.read("plan")}')
    p.page.evaluate("__buy('com.juldeli.everything.yearly')")
    p.page.reload()
    p.page.wait_for_selector('.scr:visible')
    p.go('t/app00')
    try: p.page.wait_for_selector('.ap-frame', timeout=5000)
    except Exception: fault('phone, a parent', f'the yes has come, and the app is still locked: {p.text()[:160]}')
    shut_down(p, 'phone, a parent')

    # Under 13: no paywall, nothing locked, and the shop is never asked for anything.
    p = Iphone(browser, apps=1, more=[['settings', {'invite': 'app-ios', 'seen': True, 'help': 'no', 'track': False, 'sound': False, 'age': 'u13'}], ['pay-first', True]])
    p.wait(1200)
    p.go('t/app00')
    p.wait(900)
    if p.page.locator('.pv, .pl-locked, .pl-line').count() or p.names('Purchases'): fault('phone, under 13', f'somebody under 13 is shown {p.text()[:120]}, and the shop was asked for {p.names("Purchases")}')
    shut_down(p, 'phone, under 13')

    # A shop with nothing in it, and no sheet of Apple's: "Try again", and Apple's address as a link.
    p = Iphone(browser, shop={'on': False, 'manage': 'none'}, more=[['pay-first', True]])
    p.go('pay?w=open&t=app00')
    p.wait(900)
    if 'Try again' not in p.text('.pv') or '£' in p.text('.pv'): fault('phone, nothing', f'with an empty shop: {p.text(".pv")}')
    p.page.evaluate('__set({ on: true })')
    p.press('Try again')
    p.wait(700)
    if '£39.99' not in p.text('.pv'): fault('phone, nothing', f'after "Try again" the prices do not come: {p.text(".pv")}')
    p.press('Continue')
    p.page.wait_for_selector('.pw-done')
    p.go('pay?w=plan')
    p.wait(400)
    p.page.locator('.y-row', has_text='Cancel').click()
    p.wait(400)
    if p.page.locator('.k-sheet a.pw-cont').get_attribute('href') != 'https://apps.apple.com/account/subscriptions': fault('phone, nothing', 'without Apple’s sheet there is no link to its page')
    shut_down(p, 'phone, nothing')
    say('phone: in the iPhone app the prices, the free days, buying, Restore, Apple’s sheet and what it changes all come from the shop; notes are asked for once, after buying')


def part_ipad(browser):
    """The iPhone app on an iPad, which it fills from edge to edge: the same rules for every pay screen, and the key facts whatever the country."""
    pv, phones, n = const('PV_JS'), const('PHONES_JS'), 0
    for where, facts in (('GBR', True), ('FRA', True)):
        p = Iphone(browser, size=PAD, shop={'where': where}, at='t/app00')
        p.page.wait_for_selector('.ap-frame')
        p.wait(900)
        p.go('')
        p.page.wait_for_selector('.pv')
        for i, name in enumerate(('one page before the plans', 'the plans', 'a second app', 'from a locked app')):
            if i == 1: p.press('Continue')
            if i > 1: p.go('pay?w=more' if i == 2 else 'pay?w=open&t=app00')
            p.wait(900)
            tag = f'ipad, {where}, {name}'
            prices(p, tag, '£39.99', True)
            leaving(p, tag)
            for f in p.page.evaluate(pv): fault(tag, f)
            for f in p.page.evaluate(phones): fault(tag, f'a drawn phone: {f}')
            if i and bool(p.page.locator('.pv-facts').count()) != facts: fault(tag, 'the key facts are missing')
            n += 1
        shut_down(p, 'ipad')
    say(f'ipad: {n} pay screens on an iPad keep to the same rules, and every buyer is shown the key facts')


def shut_down(p, where):
    for e in p.page.evaluate('window.__errs || []'): fault(where, 'an error on the page: ' + e[:200])
    if p.strangers: fault(where, f'something else was asked: {p.strangers[:3]}')
    p.ctx.close()


# --------------------------------------------------------------------------------------- the iPhone app while plans are off: none of it
def part_off(browser):
    p = Iphone(browser, site=f'http://127.0.0.1:{ready.PORT + 2}/index.html', more=[['pay-first', True]])
    p.wait(900)
    if p.page.locator('.pv, .pw, .pl-line, .pl-lock').count(): fault('off', f'with plans off the library shows {p.text()[:120]}')
    for at in ('pay?w=first', 'pay?w=more', 'pay?w=plan'):
        p.go(at)
        p.wait(400)
        if p.page.locator('.pv, .pw').count(): fault('off', f'with plans off, {at} opens a pay screen')
    p.go('t/app00')
    p.wait(700)
    if not p.page.locator('.ap-frame').count(): fault('off', 'with plans off an app does not open')
    p.go('you')
    p.wait(500)
    if 'Your plan' in p.text(): fault('off', 'with plans off You has "Your plan"')
    if p.names('Purchases'): fault('off', f'with plans off the shop was asked for {p.names("Purchases")}')
    shut_down(p, 'off')
    left = []
    for f in sorted((IOS / 'assets').glob('*.js')):
        code = f.read_text()
        left += [f'{f.name}: "{w}"' for w in ('Renews every', 'Your free days have ended', 'No payment due now', 'remind you before', 'com.juldeli.everything.yearly', 'account/subscriptions', 'Not quite right?', 'What is not right?', 'Make a different one', 'No plan needed', 'plan-keep', 'own-version', 'Cancel your plan', 'See plans', 'plan-demo', 'You just made') if w in code]
    if left: fault('off', 'the iPhone app that goes to Apple with plans off still holds ' + ', '.join(left))
    say('off: the iPhone app while plans are off has no pay screen, no plan page, no lock and none of their words in it')


# ----------------------------------------------------------------------------------------------------- the laws, and the pictures
def screens(browser, size, dark):
    """Every screen in every state, for the laws of layout and for pictures."""
    p = Phone(browser, size=size, dark=dark, at='pay?w=first')
    p.wait(700)
    yield p, 'a first paywall, before the plans'
    p.press('Continue')
    p.wait(700)
    yield p, 'a plans, yearly, uk'
    p.page.locator('.pv-big button').first.click()
    p.wait(450)
    yield p, 'a plans, monthly, uk'
    for name, shop, at in (('a plans, yearly, france', 'fr', 'pay?w=open&t=app00'), ('a plans, no free days', 'fr,nofree', 'pay?w=first'), ('c second app, uk', '', 'pay?w=more'), ('c second app, france', 'fr', 'pay?w=more'),
                           ('c prices on their way', 'slow,fr', 'pay?w=more'), ('a no prices', 'none', 'pay?w=first'), ('c no prices', 'none', 'pay?w=more')):
        p.open(at, shop=shop)
        p.wait(900)
        yield p, name
    p.open('', shop='fr', as_='never')
    p.page.wait_for_selector('.h-next-item')
    p.wait(500)
    ideas = p.page.locator('.h-next-item:not([data-key^="kit-"])')  # one of our own opens at once
    for _ in range(20):  # the first of them may be further along the row, which has more the further it is rolled (23 December 2026)
        if ideas.count(): break
        p.page.evaluate("() => { const l = document.querySelector('.h-next-list'); l.scrollLeft = l.scrollWidth; }")
        p.wait(150)
    ideas.first.click()
    p.page.wait_for_selector('.pl-have, .pv')
    if p.page.locator('.pl-have').count(): p.press('Make a different one')
    p.page.wait_for_selector('.pv')
    p.wait(700)
    yield p, 'c second app, one of our ideas'
    p.go('start')
    p.page.wait_for_selector('.h-box')
    p.wait(300)
    p.page.locator('.h-box').first.fill('an app for my dog walks and who took her out last')
    p.press('Make it')
    p.page.wait_for_selector('.pv')
    p.wait(700)
    yield p, 'c second app, their own words'
    p.press('Terms of Use')
    p.wait(700)
    yield p, 'the terms over the paywall'
    p.done('laws')
    p = Phone(browser, size=size, dark=dark, at='pay?w=open&t=app00')
    p.wait(500)
    p.press('Continue')
    p.page.wait_for_selector('.pw-done')
    p.wait(2300)
    yield p, 'after paying'
    p.go('pay?w=plan')
    p.wait(600)
    yield p, 'plan, trial'
    p.page.locator('.y-row', has_text='Cancel').click()
    p.wait(700)
    yield p, 'cancelling'
    p.done('laws')
    p = Phone(browser, size=size, dark=dark, shop='nonote', at='pay?w=open&t=app00')
    p.wait(500)
    p.press('Continue')
    p.page.wait_for_selector('.pw-done')
    p.wait(2300)
    yield p, 'after paying, no notes'
    p.go('')
    p.wait(1500)
    yield p, 'library, free days and no note'
    p.done('laws')
    p = Phone(browser, size=size, dark=dark, apps=3, as_='paid')
    for state in STATES:
        if state == 'trial': continue
        p.open('pay?w=plan', as_=state)
        p.wait(450)
        yield p, 'plan, ' + state
    for state in ('trial-over', 'lapsed', 'unpaid', 'refunded', 'stale'):
        p.open('t/app01', as_=state)
        p.wait(450)
        yield p, 'locked, ' + state
    p.open('t/app01', as_='lapsed', keep='one')
    p.wait(450)
    yield p, 'locked, and the first app stays open'
    for state in ('lapsed', 'late', 'offline', 'stale'):
        p.open('', as_=state)
        p.page.wait_for_selector('.h-ban')
        p.wait(1700)
        yield p, 'library, ' + state + (', one stays open' if state in ('lapsed', 'stale') else '')
    p.done('laws')
    p = Phone(browser, size=size, dark=dark, as_='never', keep='none', at='t/app00')
    p.wait(500)
    yield p, 'locked, never paid'
    p.go('')
    p.wait(1700)
    yield p, 'library, never paid'
    p.done('laws')
    p = Phone(browser, size=size, dark=dark, apps=10, more={'plan-demo': {'tier': 'month', 'at': int(time.time() * 1000), 'demo': True}}, at='pay?w=more')
    p.wait(500)
    yield p, 'a full library, monthly'
    p.go('pay?w=up')
    p.wait(700)
    yield p, 'c room for 20'
    p.done('laws')
    p = Phone(browser, size=size, dark=dark, apps=13, more={'plan-demo': {'tier': 'month', 'at': int(time.time() * 1000), 'demo': True}}, at='t/app02')
    p.page.wait_for_selector('.pl-pick')
    p.wait(500)
    yield p, 'choose the 10 that stay open'
    p.open('', more=None)
    p.wait(1700)
    yield p, 'library, the 10 to choose'
    p.done('laws')
    p = Phone(browser, size=size, dark=dark, apps=0, seen=False, more={'ai-ok-2': False, 'ai-ok-3': False}, at='pay?w=plan')
    p.wait(500)
    yield p, 'plan, no AI'
    p.open('start')
    p.page.wait_for_selector('.h-box')
    p.page.locator('.h-box').first.fill('a habit tracker')
    p.press('Make it')
    p.page.wait_for_selector('.pl-have')
    p.wait(500)
    yield p, 'we have this one ready'
    p.done('laws')


def pad_screens(browser, size, dark):
    """The same on an iPad, in the iPhone app itself."""
    p = Iphone(browser, size=PAD, at='t/app00', dark=dark)
    p.page.wait_for_selector('.ap-frame')
    p.wait(900)
    p.go('')
    p.page.wait_for_selector('.pv')
    p.wait(900)
    yield p, 'ipad, before the plans'
    p.press('Continue')
    p.wait(900)
    yield p, 'ipad, a plans'
    p.go('pay?w=more')
    p.wait(900)
    yield p, 'ipad, c second app'
    p.go('t/app00')
    p.wait(700)
    yield p, 'ipad, locked'
    p.go('')
    p.wait(1700)
    yield p, 'ipad, library'
    p.go('pay?w=open&t=app00')
    p.wait(900)
    p.press('Continue')
    p.page.wait_for_selector('.pw-done')
    p.wait(2300)
    yield p, 'ipad, after paying'
    p.go('pay?w=plan')
    p.wait(700)
    yield p, 'ipad, plan'
    p.page.locator('.y-row', has_text='Cancel').click()
    p.wait(700)
    yield p, 'ipad, cancelling'
    shut_down(p, 'laws')


# What the laws say of screens as they were before, or that a rule of Apple's or of Julian's asks for. Each with its reason.
LEAVE = [
    ('', 'contrast | Continue |'), ('', 'contrast | Try again |'), ('', 'contrast | Save 52% |'),  # white on Julian's coral, his pick for the button and the saving
    ('a plans', 'overlap |'), ('c second app', 'overlap |'), ('c room for 20', 'overlap |'),  # the key facts on the smallest iPhone: sentences of one paragraph, so their boxes meet
    ('ipad, library', 'corner |'), ('ipad, library', 'covered_words | Make me a…'), ('ipad, library', 'under 44 points to tap: "Everything"'),  # as below
    ('library', 'corner |'),  # the round buttons at the top of the library, as they were
    ('library', 'covered_words | Make me a…'),  # the light that lies over the bar, and lets every tap and word through
    ('library', 'under 44 points to tap: "Everything"'),  # our name at the top: a second way to the top of the page
]


def part_laws(browser):
    """The laws of layout on every screen, on two iPhones and an iPad, light and dark. With --shots a picture of each."""
    js, own, n, told = ready.laws_js(), None, 0, set()
    to = pathlib.Path(SHOTS) if SHOTS else None
    if to: to.mkdir(parents=True, exist_ok=True)
    pv = const('PV_JS')
    for size in [*SIZES, PAD]:
        name = f'{size[0]}x{size[1]}'
        for dark in (False, True):
            for i, (p, state) in enumerate((pad_screens if size == PAD else screens)(browser, size, dark)):
                if to:  # a drawn phone runs their app, which takes a moment to be drawn on a busy machine
                    try: p.page.wait_for_function("() => [...document.querySelectorAll('.h-peek')].every((e) => { const r = e.getBoundingClientRect(); return !r.width || r.top > innerHeight - 40 || e.querySelector('iframe.is-shown'); })", timeout=7000)
                    except Exception: pass
                    p.wait(1100)
                    p.page.screenshot(path=str(to / f'{i + 1:02d} {state} {name} {"dark" if dark else "light"}.png'))
                found = p.page.evaluate(pv) if p.page.locator('.pv').count() and not p.page.locator('.k-sheet, .pv-wait').count() else []
                p.page.evaluate(js)
                p.wait(80)
                for f in found + p.page.evaluate('() => window.__check()'):
                    if any(state.startswith(s) and f.startswith(k) for s, k in LEAVE): continue
                    if (state, f[:90]) in told: continue  # said once, not once for each size
                    told.add((state, f[:90]))
                    fault(f'laws, {name}{", dark" if dark else ""}, {state}', f[:260])
                n += 1
    say(f'laws: {n} screens measured on two iPhones and an iPad, light and dark' + (f', with pictures in {to}' if to else ''))


PARTS = [('prices', part_prices), ('wish', part_wish), ('trial', part_trial), ('shop', part_shop), ('facts', part_facts), ('locks', part_locks), ('small', part_small), ('plan', part_plan), ('count', part_count), ('phone', part_phone), ('ipad', part_ipad), ('off', part_off), ('laws', part_laws)]


def main():
    global IOS
    from playwright.sync_api import sync_playwright
    parts = [(n, f) for n, f in PARTS if not ONLY or n.startswith(tuple(ONLY.split(',')))]
    names = [n for n, _ in parts]
    ready.serve()
    if {'phone', 'ipad', 'laws'} & set(names): serve(built('SELLS', None, '--mode', 'tests-pay'), ready.PORT + 1)
    if 'off' in names:
        IOS = built('IOS', ROOT / 'dist-ios')
        serve(IOS, ready.PORT + 2)
    with sync_playwright() as pw:
        browser = pw.webkit.launch() if ready.ENGINE == 'webkit' else pw.chromium.launch(executable_path='/usr/bin/google-chrome' if os.path.exists('/usr/bin/google-chrome') else None, args=['--no-sandbox'])
        for name, part in parts:
            t, n = time.time(), len(ready.bad)
            try: part(browser)
            except Exception as e: fault(name, f'stopped at line {[x.tb_lineno for x in walk_tb(e)][-1:]}: ' + ' '.join(str(e).split())[:500])
            print(f'  ({name}: {len(ready.bad) - n} faults, {time.time() - t:.0f}s)', flush=True)
        browser.close()
    print(f'\n{len(ready.bad)} faults')
    sys.exit(1 if ready.bad else 0)


def walk_tb(e):
    """The places in this file that led to an error, the last one last."""
    t, out = e.__traceback__, []
    while t:
        if t.tb_frame.f_code.co_filename == __file__: out.append(t)
        t = t.tb_next
    return out


def serve(where, port):
    import functools, socketserver, threading
    socketserver.ThreadingTCPServer.allow_reuse_address = True
    socketserver.ThreadingTCPServer.daemon_threads = True
    s = socketserver.ThreadingTCPServer(('127.0.0.1', port), functools.partial(ready.Quiet, directory=str(where)))
    threading.Thread(target=s.serve_forever, daemon=True).start()


if __name__ == '__main__':
    main()
