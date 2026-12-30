#!/usr/bin/env python3
"""The run-up to the price with a feel of its own (?feel=runup; order H, 22 December 2026), on a build, with the pretend shop of ?pay=1
and every server blocked. Nobody can be charged by it.

  npm run build && python3 tests/feelc.py              everything (about twenty minutes on a quiet machine)
  python3 tests/feelc.py states dates turn             any of the parts
      --dist=DIR           another build (dist by default)
      --before=DIR         a build from before all this, for "off"
      --iphone=DIR[,DIR]   builds of the iPhone app (VITE_NATIVE=1), with plans off and with plans on (--mode tests-pay), for "iphone"
      --size=402x874       only that size            --shots=DIR   a picture of every state
      --off                without the pages that need the switch, for "picks" on a build from before
      --engine=webkit      in the iPhone's own browser engine (states, turn, comes, goes, calm)
      --only=WORDS         only the places whose name holds these ("off")
  python3 tests/feelc.py film --out=DIR                the film and the stills for the deck, and the same pages as they are today

  states  every page in every state at three sizes, light and dark: the laws of layout, the drawn phone, the rules of the pay screens,
          and one frame: the phone, the button, the small row and "Not now" in the same place on every page, a sheet of one height
  words   what each page says and in what letters, against the same page without the switch: the two days are all that is added
  trial   without free days there is no word of them, on the page or waiting out of sight on it
  dates   the second day against a calendar of the test's own, and against the page after paying and the key facts: across the end of a
          month and a year, a leap day, clocks going back and forward, seven time zones, midnight with the page up
  turn    from page to page only the words move; no page waits; a double tap never buys
  comes   the app shrinks into the drawn phone in step with its frame, the page can be tapped from the first moment, nothing is left over
  goes    with a plan the phone grows to the whole screen; a no, a failure and leaving in the middle keep the page as it was
  picks   for everybody, switch or not, versions a, b and c: picking the other plan moves neither plan, nor the picture above them
  calm    with less motion asked for: fades, the line already drawn, and everything in the same place as without
  pay     the rules of tests/pay.py for prices, free days, the shop, the key facts and what is locked, with the switch on
  off     with no switch nothing differs: the picture, the page and the files asked for (needs --before). Only a page with Monthly
          picked is not compared: there the plans now stay where they are ("picks")
  iphone  none of it in the iPhone app (needs --iphone)
"""
from shares import mine
import datetime, functools, http.server, io, json, os, pathlib, re, shutil, socketserver, subprocess, sys, threading, time, zoneinfo

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parent
ARGS = [a for a in sys.argv[1:] if not a.startswith('--')]
OPT = dict(a[2:].split('=', 1) if '=' in a else (a[2:], '1') for a in sys.argv[1:] if a.startswith('--'))
os.environ.setdefault('PORT', '8971')
if OPT.get('dist'):
    os.environ['DIST'] = OPT['dist']
sys.argv = sys.argv[:1] + [a for a in sys.argv[1:] if a.startswith('--engine=')]  # ready.py reads the command line for itself
sys.path.insert(0, str(HERE))
import pay  # noqa: E402  (the pretend shop, and what every pay screen keeps to)
import ready  # noqa: E402  (the phone and its storage)

fault, say = ready.fault, ready.say
SHOTS, WEBKIT = OPT.get('shots'), ready.ENGINE == 'webkit'
SIZES = [ready.SE, ready.PRO, ready.PAD]  # the last is a tablet's window: the web link shows a phone in the middle of it
if OPT.get('size'):
    SIZES = [s for s in SIZES if f'{s[0]}x{s[1]}' == OPT['size']]
UK, FR, US = ('', '£39.99', '£6.99'), ('fr', '39,99 €', '6,99 €'), ('us', '$39.99', '$6.99')
AWAKE = "Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false });"  # a browser that is not told it is tested moves


class Phone(pay.Phone):
    """The web link with ?pay=1 and the switch. `awake`: changes of screen move, as for anybody. `calm`: less motion is asked for.
    `now` and `zone`: what the phone's clock says, and where it is."""

    def __init__(self, browser, feel='runup', awake=False, calm=False, now=None, zone='', init='', tag=True, **k):
        self.feel, self.awake, self.calm, self.now, self.zone, self.init, self.tag = feel, awake, calm, now, zone, init, tag
        super().__init__(browser, **k)

    def put(self, things):  # its page is there, and has not opened anything yet
        if self.awake: self.ctx.add_init_script(AWAKE)
        if self.init: self.ctx.add_init_script(self.init)
        if self.calm: self.page.emulate_media(reduced_motion='reduce')
        if self.zone: self.ctx.new_cdp_session(self.page).send('Emulation.setTimezoneOverride', {'timezoneId': self.zone})
        if self.now: self.page.clock.install(time=self.now)
        super().put(things)

    def link(self, at=''):
        a, _, h = super().link(at).partition('#')
        return a + (f'&feel={self.feel}' if self.feel else '') + ('#' + h if h else '')

    def step(self):
        return self.page.evaluate("document.querySelector('.ru-pane[data-on]')?.dataset.step || ''")

    def drawn(self, wait=350):
        """The app in the drawn phone has drawn itself, and nothing is on its way any more."""
        try: self.page.wait_for_function("() => { const h = document.querySelector('.ru-hero .h-peek, .pv-hero .h-peek'); return !h || !!h.querySelector('iframe.is-shown'); }", timeout=9000)
        except Exception: pass
        self.wait(wait)
        return self


# Where everything stands, from the corner of the page.
PLACES = """() => { const f = document.querySelector('.ru'); if (!f) return null; const o = f.getBoundingClientRect(); const q = (s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left - o.left, r.top - o.top, r.width, r.height]; };
  return { page: [o.width, o.height], phone: q('.ru-hero .h-peek'), screen: q('.ru-hero .h-peek-screen'), paper: q('.ru-paper'), button: q('.pv-go'), row: q('.pv-legal'), no: q('.pv-x'), facts: !!document.querySelector('.ru-pane[data-on] .pv-facts'),
    long: f.hasAttribute('data-long'), over: ((e) => (e ? e.scrollHeight - e.clientHeight : 0))(document.querySelector('.ru-pane[data-on]')), panes: [...document.querySelectorAll('.ru-pane')].map((e) => ({ step: e.dataset.step, on: e.hasAttribute('data-on'), x: e.getBoundingClientRect().left - o.left, seen: getComputedStyle(e).visibility === 'visible', faded: +getComputedStyle(e).opacity })) }; }"""
# The same, once for each frame that is drawn, from the moment something is done.
RECORD = """([ms, act]) => new Promise((ok) => { const all = [], t0 = performance.now(), look = (""" + PLACES + """); (0, eval)(act); (function f() { const l = look(); if (l) all.push({ t: performance.now() - t0, ...l }); performance.now() - t0 < ms ? requestAnimationFrame(f) : ok(all); })(); })"""
TAP = "document.querySelector('.pv-go').click()"


def near(a, b, by=0.6):
    return a is not None and b is not None and all(abs(x - y) <= by for x, y in zip(a, b))


def shot(p, name):
    if SHOTS:
        os.makedirs(SHOTS, exist_ok=True)
        p.page.screenshot(path=os.path.join(SHOTS, re.sub(r'[^\w-]+', '-', name).strip('-') + '.png'))


# --------------------------------------------------------------------------------------------------------------- states
def states(browser, size, dark):
    """Every page in every state: the phone, a name, what will be charged ('' where no price is due), whether free days are named, and
    whether it is the first of its run, which the rest have to stand like."""
    k = {'size': size, 'dark': dark}
    p = Phone(browser, v='a', at='pay?w=first', **k).drawn()
    yield p, 'uk, the app', '', True, True
    p.press('See plans')
    p.wait(1500)
    yield p, 'uk, what it will cost', UK[1], True, False
    p.press('Continue')
    p.wait(600)
    yield p, 'uk, yearly', UK[1], True, False
    p.page.locator('.pv-big button').first.click()
    p.wait(450)
    yield p, 'uk, monthly', UK[2], 'other', False
    p.done('states')
    for shop, year, month in (FR, US):
        if shop == 'us' and (dark or size != ready.PRO): continue
        p = Phone(browser, shop=shop, at='pay?w=first', **k).drawn(1500)
        yield p, f'{shop}, what it will cost', year, True, True
        p.press('Continue')
        p.wait(600)
        yield p, f'{shop}, yearly', year, True, False
        p.page.locator('.pv-big button').first.click()
        p.wait(450)
        yield p, f'{shop}, monthly', month, 'other', False
        p.done('states')
    p = Phone(browser, shop='nofree', at='pay?w=first', **k).drawn(700)
    yield p, 'uk, no free days', UK[1], False, True
    for name, shop, at, billed, trial in (('fr, no free days', 'fr,nofree', 'pay?w=first', FR[1], False), ('uk, from a locked app', '', 'pay?w=open&t=app00', UK[1], True), ('fr, from a locked app', 'fr', 'pay?w=open&t=app00', FR[1], True),
                                          ('fr, one more change', 'fr', 'pay?w=fix&t=app00', FR[1], True), ('no prices', 'none', 'pay?w=first', '', True), ('prices on their way', 'slow,fr', 'pay?w=first', '', True)):
        p.open(at, shop=shop)
        p.drawn(700)
        yield p, name, billed, trial, True
    p.done('states')


def stands(p, where, first):
    """One frame: everything but the words is where it was on the first page of the run, and it keeps to the sizes asked for."""
    s = p.page.evaluate(PLACES)
    if not s: return fault(where, 'the frame that stands still is not there'), first
    W, H = s['page']
    least = 385 if H <= 700 else 421
    if s['paper'][3] < least - 0.6: fault(where, f'the sheet is {s["paper"][3]:.0f} high, under {least}')
    if abs(s['paper'][1] + s['paper'][3] - H) > 0.6 or abs(s['paper'][0]) > 0.6 or abs(s['paper'][2] - W) > 0.6: fault(where, f'the sheet does not stand on the foot of the screen from side to side: {s["paper"]}')
    if s['long']: fault(where, f'the words do not fit, and scroll by {s["over"]:.0f}')
    if s['no'][1] + s['no'][3] > s['paper'][1] - 1: fault(where, f'the sheet comes up to "Not now": {s["paper"][1]:.0f}, {s["no"][1] + s["no"][3]:.0f}')
    shows = s['paper'][1] - s['phone'][1] if s['phone'] else 0
    if s['phone'] and 0 < shows < s['phone'][2] * 0.4: fault(where, f'only a sliver of the drawn phone shows: {shows:.0f} points of one {s["phone"][2]:.0f} wide')
    if first:
        for part in ('button', 'row', 'no'):
            if not near(s[part], first[part]): fault(where, f'the {part} is at {s[part]}, and was at {first[part]}')
        if s['phone'] and shows > 0 and not near(s['phone'], first['phone']): fault(where, f'the phone is at {s["phone"]}, and was at {first["phone"]}')
        if not s['facts'] and not near(s['paper'], first['paper']): fault(where, f'the sheet is {s["paper"][3]:.0f} high, and was {first["paper"][3]:.0f}')
    return None, first or s


def part_states(browser):
    laws, pv, phones, n = ready.laws_js(), pay.const('PV_JS'), pay.const('PHONES_JS'), 0
    # On a tablet the web link shows a phone in a window, and the sheet runs from side to side of it: its shadow ends there, which the law
    # of shadows takes for a box that cuts it off. Today's sheet has the same shadow in the same place: that is looked at first, and only
    # then is it let off.
    let_off = False
    if ready.PAD in SIZES:
        p = Phone(browser, feel='', size=ready.PAD, shop='fr', at='pay?w=open&t=app00').drawn(500)
        p.page.evaluate(laws)
        p.wait(80)
        found = p.page.evaluate('() => window.__check()')
        let_off = any(f.startswith('cut_shadow | ' + p.page.evaluate("document.querySelector('.pv-sheet').textContent").strip()[:20]) for f in found)
        p.done('states, today')
    for size in SIZES:
        for dark in (False, True):
            first = None
            for p, name, billed, trial, begins in states(browser, size, dark):
                where = f'{size[0]}x{size[1]}{" dark" if dark else ""}, {name}'
                _, first = stands(p, where, None if begins else first)
                if billed: pay.prices(p, where, billed, trial)
                pay.leaving(p, where)
                for f in p.page.evaluate(phones): fault(where, f'a drawn phone: {f}')
                if 'on their way' not in name:
                    for f in p.page.evaluate(pv): fault(where, f)
                shot(p, f'{size[0]}x{size[1]} {name} {"dark" if dark else "light"}')
                p.page.evaluate(laws)
                p.wait(80)
                for f in p.page.evaluate('() => window.__check()'):
                    # White on Julian's coral is his pick; the key facts on the smallest iPhone are sentences of one paragraph (tests/pay.py).
                    if re.match(r'contrast \| (Continue|Try again|See plans|Save 52%) \|', f) or (f.startswith('overlap |')): continue
                    if let_off and size == ready.PAD and f.startswith('cut_shadow | ' + p.page.evaluate("document.querySelector('.ru-paper').textContent").strip()[:20]): continue
                    fault(where, f[:260])
                n += 1
    say(f'states: {n} still pages looked at')


# ---------------------------------------------------------------------------------------------------------------- words
SAID = r"""() => { const root = document.querySelector('.pv'), out = [];
  for (const e of root.querySelectorAll('*')) { if (e.closest('.h-peek')) continue; const s = getComputedStyle(e), r = e.getBoundingClientRect(); if (s.visibility === 'hidden' || r.width < 1 || r.height < 1) continue;
    const t = [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join('').replace(/\s+/g, ' ').trim(); if (t) out.push([t, parseFloat(s.fontSize), +s.fontWeight, s.color]); }
  return out; }"""


def part_words(browser):
    """The words and their letters, page by page, with the switch and without it."""
    n = 0
    for size in (ready.SE, ready.PRO):
        for shop, _, _ in (UK, FR, US):
            got = {}
            for feel in ('', 'runup'):
                p = Phone(browser, feel=feel, size=size, shop=shop, at='pay?w=first').drawn(700)
                pages = [p.page.evaluate(SAID)]
                p.press('Continue')
                p.wait(700)
                pages.append(p.page.evaluate(SAID))
                p.page.locator('.pv-big button').first.click()
                p.wait(500)
                pages.append(p.page.evaluate(SAID))
                p.open('pay?w=open&t=app00')
                p.drawn(500)
                pages.append(p.page.evaluate(SAID))
                got[feel] = pages
                p.done('words')
            small = 15 if size == ready.SE else 17
            # What the order asks of this page: its two promises stand in bold beside their days, and "Cancel any time" is quieter.
            asked = {'No payment due now': ((small, 400), (17, 700)), 'We’ll remind you before it ends': ((small, 400), (17, 700)), 'Cancel any time in Your plan': ((small, 400), (15, 400))}
            for page, was, now in zip(('what it will cost', 'yearly', 'monthly', 'from a locked app'), got[''], got['runup']):
                if page == 'what it will cost': continue  # today's page has a day beside each of its four lines since row 6.2 (tests/plans2.py), this one beside two
                where = f'words, {size[0]}, {shop or "uk"}, {page}'
                was, now = ([(re.sub(r', \d\d:\d\d and', ', HH:MM and', x[0]), *x[1:]) for x in l] for l in (was, now))  # the two were read a minute apart
                old = sorted(asked[t][1] + (t,) if t in asked and (s, w) == asked[t][0] else (s, w, t) for t, s, w, _ in was)
                new = sorted((s, w, t) for t, s, w, _ in now)
                more = [x for x in new if x not in old]
                less = [x for x in old if x not in new]
                days = [(13, 700, 'Today'), (13, 700, pay.day(1))] if page == 'what it will cost' else []
                if less: fault(where, f'gone, or in other letters: {less}')
                if sorted(more) != sorted(days): fault(where, f'added: {more}, not {days}')
                n += 1
    say(f'words: {n} pages say what they say today, in the same letters; only the two days are new')


# ---------------------------------------------------------------------------------------------------------------- trial
def part_trial(browser):
    free = re.compile(r'\bfree\b|\btrial\b|no payment due|remind you|\btoday\b(?! *\.)', re.I)
    for size in (ready.SE, ready.PRO):
        for shop in ('nofree', 'fr,nofree', 'us,nofree'):
            where = f'trial, {size[0]}, {shop}'
            p = Phone(browser, size=size, shop=shop, at='pay?w=first').drawn(500)
            if p.step() != 'plans' or p.page.locator('.ru-pane').count() != 1: fault(where, f'the run is {p.page.locator(".ru-pane").count()} pages long and begins with "{p.step()}"')
            for i in range(2):
                text = re.sub(r'\s+', ' ', p.page.evaluate("[...document.querySelectorAll('.ru-pane, .ru-foot, .pv-x')].map((e) => e.textContent).join(' ')"))
                text = re.sub(r'(First charge|is charged) today', '', text)
                m = free.search(text)
                if m: fault(where, f'free days are named: "{text[max(0, m.start() - 40):m.end() + 40]}"')
                if not i: p.page.locator('.pv-big button').first.click(), p.wait(300)
            p.done(where)
    # Somebody who has had them: bought, ended, and here again.
    p = Phone(browser, shop='fr', as_='lapsed', at='pay?w=open&t=app00').drawn(400)
    if 'free' in p.text('.pv').lower(): fault('trial', f'somebody whose plan has ended is told of free days again: {p.text(".pv")[:200]}')
    p.done('trial')
    say('trial: with no free days the run is the plans alone, and there is no word of them anywhere in it')


# ---------------------------------------------------------------------------------------------------------------- dates
def as_day(t, now, short=False):
    """A day as the app writes it, worked out by Python's own calendar."""
    far = t.year != now.year and abs((t.date() - now.date()).days) >= 60
    return f'{t.day} {t:%B}' + (f' {t.year}' if far else '') if short or far else f'{t:%A} {t.day} {t:%B}'


CLOCKS = [
    ('Europe/London', '2026-12-22 10:55', 'Wednesday 23 December', 'an ordinary day'),
    ('Europe/London', '2026-12-30 21:00', 'Thursday 31 December', 'the last day but one of the year'),
    ('Europe/London', '2026-12-31 09:00', 'Friday 1 January', 'the end of a year'),
    ('Europe/London', '2027-01-31 20:00', 'Monday 1 February', 'the end of a month'),
    ('Europe/London', '2027-02-28 12:00', 'Monday 1 March', 'the end of February'),
    ('Europe/London', '2028-02-28 12:00', 'Tuesday 29 February', 'a leap day'),
    ('Europe/London', '2026-10-24 23:30', 'Sunday 25 October', 'the night the clocks go back'),
    ('Europe/London', '2026-10-25 00:30', 'Sunday 25 October', 'half an hour into the day of 25 hours: a day later is still that day'),
    ('Europe/London', '2027-03-27 23:30', 'Monday 29 March', 'the night the clocks go forward: a day later is past the next midnight'),
    ('America/New_York', '2026-10-31 23:45', 'Sunday 1 November', 'the clocks and the month, in New York'),
    ('America/Los_Angeles', '2026-12-31 16:30', 'Friday 1 January', 'already another year in London'),
    ('Asia/Tokyo', '2027-01-01 00:10', 'Saturday 2 January', 'still last year in London'),
    ('Pacific/Kiritimati', '2026-12-31 23:59', 'Friday 1 January', 'the first place to see a new year'),
    ('Pacific/Pago_Pago', '2026-11-30 00:01', 'Tuesday 1 December', 'the last place to see a new month'),
    ('Asia/Kathmandu', '2026-12-22 23:50', 'Wednesday 23 December', 'a clock that is a quarter of an hour off'),
]


def part_dates(browser):
    for zone, at, want, why in CLOCKS:
        where = f'dates, {why} ({zone}, {at})'
        now = datetime.datetime.fromisoformat(at).replace(tzinfo=zoneinfo.ZoneInfo(zone))
        later = lambda h: (now.astimezone(datetime.timezone.utc) + datetime.timedelta(hours=h)).astimezone(now.tzinfo)  # hours that pass, whatever the clocks do
        if as_day(later(24), now) != want: fault(where, f"the test's own two calendars differ: {as_day(later(24), now)}, {want}")
        p = Phone(browser, now=now, zone=zone, at='pay?w=first')
        p.page.wait_for_selector('.ru-days')
        got = [re.sub(r'\s+', ' ', x) for x in p.page.locator('.ru-day').all_inner_texts()]
        if got != ['Today', want]: fault(where, f'the days are {got}, not Today and {want}')
        p.press('Continue')
        p.wait(500)
        facts = p.text('.pv-facts')
        for line in (f'if you allow it, on {as_day(later(24), now, True)}.', f'First charge on {as_day(later(72), now, True)}.', f'Cancel before {as_day(later(48), now, True)}, HH:MM and you pay nothing'):
            if line not in facts: fault(where, f'the key facts do not say "{line}": {facts}')
        # Bought there and then: the page after paying says the day the reminder is really booked for (remindTrial, lib/plan.ts).
        p.press('Continue')
        p.page.wait_for_selector('.pw-done')
        done = p.text('.pw-done')
        if f"We'll remind you on {want}, with a note on this phone." not in done: fault(where, f'after paying it says: {done}')
        p.done(where)
    # Midnight with the page up, and a phone that has slept through it.
    start = datetime.datetime(2026, 12, 22, 23, 59, 30, tzinfo=zoneinfo.ZoneInfo('Europe/London'))
    p = Phone(browser, now=start, zone='Europe/London', at='pay?w=first')
    p.page.wait_for_selector('.ru-days')
    day = lambda: re.sub(r'\s+', ' ', p.page.locator('.ru-day').last.inner_text())
    if day() != 'Wednesday 23 December': fault('dates, before midnight', day())
    p.page.clock.run_for(45_000)
    if day() != 'Thursday 24 December': fault('dates, after midnight', f'the page is a day behind: {day()}')
    p.page.clock.fast_forward(26 * 3_600_000)  # to two in the morning of the 24th
    p.page.evaluate("document.dispatchEvent(new Event('visibilitychange'))")
    p.wait(100)
    if day() != 'Friday 25 December': fault('dates, after a night asleep', f'the page is a day behind: {day()}')
    p.press('Continue')
    p.wait(500)
    if 'if you allow it, on 25 December' not in p.text('.pv-facts') or 'First charge on 27 December' not in p.text('.pv-facts'): fault('dates, after a night asleep', f'the plans are a day behind: {p.text(".pv-facts")}')
    p.done('dates')
    # The page and the booking work it out by one sum, so the one cannot be changed without the other.
    src = {f: (ROOT / 'src' / f).read_text() for f in ('screens/PayV.tsx', 'screens/Pay.tsx', 'lib/plan.ts')}
    for f, sum_ in (('screens/PayV.tsx', 'dayOf(remindAt(now, firstCharge(year, now)), now)'), ('screens/Pay.tsx', 'dayOf(remindAt(getPlan().at, a.until))'), ('lib/plan.ts', 'at: remindAt(getPlan().at, a.until)')):
        if sum_ not in src[f]: fault('dates', f'{f} no longer works the day out as {sum_}')
    say(f'dates: {len(CLOCKS)} moments in {len({c[0] for c in CLOCKS})} places: the day on the page is the calendar’s, the key facts’ and the one the reminder is booked for, and it moves on at midnight')


# ----------------------------------------------------------------------------------------------------------------- turn
def part_turn(browser):
    for size in SIZES:
        for shop in ('fr', ''):
            p = Phone(browser, size=size, shop=shop, v='a', at='pay?w=first').drawn(900)
            for name in ('the app to what it will cost', 'what it will cost to the plans'):
                where = f'turn, {size[0]}, {shop or "uk"}, {name}'
                was = p.page.evaluate(PLACES)
                all_ = p.page.evaluate(RECORD, [900, TAP])
                end = all_[-1]
                old, new = [next(i for i, x in enumerate(s['panes']) if x['on']) for s in (was, end)]
                W = was['page'][0]
                if new != old + 1: fault(where, f'the page after {old} is {new}')
                moving = [s for s in all_ if s['panes'][old]['seen'] and s['panes'][new]['seen']]
                if len(moving) < 3: fault(where, f'only {len(moving)} moments of it were drawn')
                for s in all_:
                    for part in ('button', 'row', 'no'):
                        if not near(s[part], was[part], 0.6): fault(where, f'after {s["t"]:.0f} ms the {part} has moved from {was[part]} to {s[part]}'); break
                    if not end['facts'] and not (near(s['phone'], was['phone']) and near(s['paper'], was['paper'])): fault(where, f'after {s["t"]:.0f} ms the phone or the sheet has moved: {s["phone"]}, {s["paper"]}'); break
                # The new words follow the old ones by exactly one page, and both only ever go to the left.
                gaps = [s['panes'][new]['x'] - s['panes'][old]['x'] - W for s in moving]
                if any(abs(g) > 2 for g in gaps): fault(where, f'the old and the new words are not one page apart: {[round(g) for g in gaps]}')
                for i in (old, new):
                    xs = [s['panes'][i]['x'] for s in moving]
                    if any(b > a + 0.6 for a, b in zip(xs, xs[1:])): fault(where, f'the words go back and forth: {[round(x) for x in xs]}')
                last = max((s['t'] for s in moving), default=0)
                if not 180 < last < 620: fault(where, f'it takes {last:.0f} ms, not 320')
                if abs(end['panes'][new]['x']) > 0.6 or end['panes'][old]['seen']: fault(where, f'it does not end with the new words in their place: {end["panes"]}')
                if end['facts']:
                    tops = [s['paper'][1] for s in all_]
                    if any(b > a + 0.6 for a, b in zip(tops, tops[1:])) or tops[0] - tops[-1] < 60: fault(where, f'the sheet does not come up once, with the words: {[round(t) for t in tops[:14]]}')
            # The button's word changed in its place, and there is one word on it.
            if p.page.locator('.pv-go').inner_text().strip() != 'Continue': fault('turn', f'the button says "{p.page.locator(".pv-go").inner_text()}"')
            p.done('turn')
    # Nothing waits: two taps as fast as they come go two pages on, wherever the words are by then. The button is the same one all the
    # way, so a third in the same breath, or the second half of a double tap, does not buy.
    p = Phone(browser, shop='fr', v='a', at='pay?w=first').drawn()
    p.page.evaluate(f'() => {{ {TAP}; setTimeout(() => {TAP}, 60); setTimeout(() => {TAP}, 160); }}')
    p.wait(700)
    if p.step() != 'plans': fault('turn', f'two quick taps lead to "{p.step()}"')
    s = p.page.evaluate(PLACES)
    if [x['step'] for x in s['panes'] if x['seen']] != ['plans'] or abs(s['panes'][2]['x']) > 0.6: fault('turn', f'after quick taps the words are not in their place: {s["panes"]}')
    p.wait(1300)
    if p.store('plan-demo') or not p.page.locator('.ru').count(): fault('turn', 'a third tap in the same breath bought a plan')
    p.done('turn')
    p = Phone(browser, shop='fr', at='pay?w=first').drawn()
    p.page.locator('.pv-go').dblclick()
    p.wait(1900)
    if p.step() != 'plans' or p.store('plan-demo'): fault('turn', f'a double tap on the first page leads to "{p.step() or p.hash()}"')
    p.wait(300)
    p.press('Continue')
    p.page.wait_for_selector('.pw-done', timeout=6000)
    p.done('turn')
    say('turn: only the words move, by one page, in about 320 ms; quick taps are never lost and never buy')


# ---------------------------------------------------------------------------------------------------------------- comes
# For each frame while the paywall comes, until it is over: where the app's picture is and how big, where the drawn phone's screen is, and the sheet.
COMING = """([ms, act]) => new Promise((ok) => { const all = [], root = document.documentElement, t0 = performance.now(); let been = false, done = 0; (0, eval)(act);
  (function f() { const q = (s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; };
    let g = null; if (root.dataset.ru === 'in') try { const s = getComputedStyle(root, '::view-transition-group(ru-app)'); if (s.transform !== 'none') { const m = new DOMMatrix(s.transform); g = [m.e, m.f, m.a, parseFloat(s.width), parseFloat(s.height), s.clipPath]; } } catch (e) {}
    if (root.dataset.ru === 'in') been = true, done = 0; else if (been && !done) done = performance.now();
    all.push({ t: performance.now() - t0, ru: root.dataset.ru || '', pic: g, screen: q('.ru-hero .h-peek-screen'), phone: q('.ru-hero .h-peek'), paper: q('.ru-paper'), app: !!document.querySelector('.ru-hero iframe.is-shown'), here: location.hash });
    (performance.now() - t0 < ms && !(done && performance.now() - done > 300)) ? requestAnimationFrame(f) : ok(all); })(); })"""
LEFT = """() => { const out = []; if (document.documentElement.dataset.ru) out.push('data-ru is ' + document.documentElement.dataset.ru); for (const e of document.querySelectorAll('*')) if (e.style && e.style.viewTransitionName) out.push('a name on ' + e.className);
  if (Object.prototype.hasOwnProperty.call(document, 'startViewTransition')) out.push('the browser’s own change of screens is still covered up'); const g = getComputedStyle(document.documentElement, '::view-transition-group(ru-app)').transform; if (g && g !== 'none') out.push('the picture of the app is still there'); return out; }"""


def part_comes(browser):
    slow = lambda p, by: None if WEBKIT else p.ctx.new_cdp_session(p.page).send('Animation.setPlaybackRate', {'playbackRate': by})
    for size in SIZES:
        for shop, dark in (('fr', False), ('', True)):
            where = f'comes, {size[0]}, {shop or "uk"}'
            p = Phone(browser, size=size, shop=shop, dark=dark, awake=True, seen=False, more={'app-tour:app00': 'off'}, at='t/app00')  # not asked yet: afterwards, with no plan, the app is locked
            p.page.wait_for_selector('.ap-frame.is-loaded')
            p.wait(900)
            all_ = p.page.evaluate(COMING, [9000, "location.hash = '#/pay?w=first'"])
            moving = [s for s in all_ if s['pic'] and s['screen'] and s['pic'][2] < 0.999]
            if not moving: fault(where, 'the app does not shrink into the phone'); p.done(where); continue
            # In every frame the app's picture lies exactly in the drawn phone's screen, as wide as it is.
            off = [(round(s['pic'][0] - s['screen'][0], 1), round(s['pic'][2] * s['pic'][3] - s['screen'][2], 1)) for s in moving]
            if any(abs(a) > 2.5 or abs(b) > 4 for a, b in off): fault(where, f'the picture and the drawn phone part on the way (side, width): {off[:12]}')
            end = all_[-1]
            if end['ru'] or not end['app']: fault(where, f'after nine seconds it is not over: {end}')
            # The phone is never empty: the picture stays until the app in the phone has drawn itself.
            gone = next((s for s in all_ if s['t'] > moving[0]['t'] and not s['pic']), None)
            if gone and not gone['app']: fault(where, f'the picture goes after {gone["t"]:.0f} ms and the phone is empty')
            took = next((s['t'] for s in moving if near(s['screen'], end['screen'], 0.8)), 9e9) - moving[0]['t']
            if took > 900: fault(where, f'the phone is in its place after {took:.0f} ms, not 460')
            if 'w=first' not in p.hash() or p.step() != 'cost': fault(where, f'it leads to {p.hash()}, "{p.step()}"')
            for x in p.page.evaluate(LEFT): fault(where, f'left over: {x}')
            _, first = stands(p, where, None)
            shot(p, f'{where} come')
            # And the way back is as it was.
            p.press('Not now')
            p.page.wait_for_selector('.h-bans')
            p.wait(700)
            if p.page.locator('.ru').count() or 'pay' in p.hash(): fault(where, '"Not now" does not lead back to the library')
            p.done(where)
    # Every button works while it is still on its way. (Slowed down ten times, so that the taps really are in the middle of it.)
    for name, sel, want in (('Continue', '.pv-go', 'plans'), ('Not now', '.pv-x', '')):
        p = Phone(browser, shop='fr', awake=True, seen=False, more={'app-tour:app00': 'off'}, at='t/app00')
        p.page.wait_for_selector('.ap-frame.is-loaded')
        p.wait(700)
        slow(p, 0.1)
        p.go('pay?w=first')
        # (Three frames running: between its coming and its first step it is measured where it will end, though that is never drawn, and the tap went to the page under it.)
        p.page.wait_for_function("() => { const g = document.querySelector('.ru .pv-go'); const ok = document.documentElement.dataset.ru === 'in' && !!g && g.getBoundingClientRect().top < innerHeight - 40; window.__there = ok ? (window.__there || 0) + 1 : 0; return window.__there > 2; }", timeout=9000)
        for _ in range(3):  # it is on its way: on a slow machine it can leave the finger's place between the look and the tap
            b = p.page.locator(sel).bounding_box()
            p.page.mouse.click(b['x'] + b['width'] / 2, min(b['y'] + b['height'] / 2, p.page.viewport_size['height'] - 12))
            p.wait(80)
            if p.step() != 'cost' or 'pay' not in p.hash(): break
        slow(p, 1)
        p.wait(1500)
        if p.step() != want: fault('comes', f'"{name}" tapped on the way leads to "{p.step()}"')
        if not want and not p.page.locator('.h-bans').count(): fault('comes', f'"{name}" tapped on the way leads to {p.text()[:80]}')
        p.wait(2600)
        for x in p.page.evaluate(LEFT): fault('comes', f'after "{name}" on the way, left over: {x}')
        p.done('comes')
    # From the library, where it comes by itself: their app's picture there grows into the phone.
    p = Phone(browser, shop='fr', awake=True, seen=False, more={'app-tour:app00': 'off'}, at='you')
    p.wait(500)
    all_ = p.page.evaluate(COMING, [9000, "location.hash = '#/'"])
    grown = [s for s in all_ if s['pic'] and s['phone'] and s['pic'][2] > 1.001]
    if not grown: fault('comes, from the library', f'the picture on the card does not grow into the phone: {all_[-1]}')
    elif any(abs(s['pic'][2] * s['pic'][3] - s['phone'][2]) > 4 for s in grown): fault('comes, from the library', 'the picture and the drawn phone part on the way')
    if p.step() != 'cost' or not all_[-1]['app']: fault('comes, from the library', f'it ends on "{p.step() or p.hash()}"')
    for x in p.page.evaluate(LEFT): fault('comes, from the library', f'left over: {x}')
    p.done('comes')
    # A browser that cannot do it, and the address opened by itself: the sheet comes up, and that is all.
    p = Phone(browser, shop='fr', awake=True, seen=False, init='document.startViewTransition = undefined;', at='t/app00')
    p.page.wait_for_selector('.ap-frame.is-loaded')
    p.go('pay?w=first')
    p.page.wait_for_selector('.ru')
    p.drawn(700)
    stands(p, 'comes, an older browser', None)
    p.done('comes')
    # The other pay screens come as they always have, and the router still moves the rest.
    p = Phone(browser, shop='fr', awake=True, more={'app-tour:app00': 'off'}, keep='one', at='t/app00')
    p.page.wait_for_selector('.ap-frame.is-loaded')
    p.go('pay?w=more')
    p.page.wait_for_selector('.pv-c')
    p.wait(700)
    p.go('you')
    p.page.wait_for_selector('.y2')
    p.wait(600)
    if p.page.evaluate("document.documentElement.dataset.vt || document.documentElement.dataset.ru || ''"): fault('comes', 'a change of screens is left half way')
    p.done('comes')
    say('comes: the app shrinks into the drawn phone in step with it, the phone is never empty, and Continue and Not now work on the way')


# ----------------------------------------------------------------------------------------------------------------- goes
def part_goes(browser):
    for size in SIZES:
        for shop, awake in (('', True), ('fr', False)):
            where = f'goes, {size[0]}, {shop or "uk"}'
            p = Phone(browser, size=size, shop=shop, awake=awake, at='pay?w=open&t=app00').drawn(700)
            all_ = p.page.evaluate(RECORD, [2600, TAP])
            W, H = all_[0]['page']
            big = max(all_, key=lambda s: s['screen'][2] if s['screen'] else 0)['screen']
            # (The page after paying comes in the moment it is whole, so the last picture of it can be a hair short.)
            if big[0] > 6 or big[1] > 6 or big[0] + big[2] < W - 6 or big[1] + big[3] < H - 6: fault(where, f'the phone grows to {[round(x) for x in big]}, and the screen is {W:.0f} by {H:.0f}')
            wide = [s['screen'][2] for s in all_ if s['screen']]
            if any(b < a - 0.6 for a, b in zip(wide, wide[1:])): fault(where, 'the phone does not only grow')
            p.page.wait_for_selector('.pw-done', timeout=4000)
            p.wait(400)
            if "You're on Yearly" not in p.text('.pw-done') or p.hash().split('&')[0] != 'pay?w=done': fault(where, f'after paying: {p.text()[:120]}')
            if p.page.evaluate("document.documentElement.dataset.ru || ''"): fault(where, 'a change of screens is left half way')
            p.done(where)
    # They leave while Apple's sheet is up: never dragged back. And a purchase that does not happen leaves the page as it was.
    p = Phone(browser, shop='fr', awake=True, at='pay?w=open&t=app00').drawn()
    p.press('Continue')
    p.wait(250)
    if p.page.locator('.pv-go').is_enabled() or 'One moment' not in p.page.locator('.pv-go').inner_text(): fault('goes', f'while it is being bought the button says {p.page.locator(".pv-go").inner_text()}')
    p.press('Not now')
    p.wait(2200)
    if 'pay' in p.hash() or p.page.locator('.pw-done, .ru').count(): fault('goes', f'after "Not now" in the middle they are dragged back to {p.hash()}')
    p.done('goes')
    for word in ('stop', 'fail', 'away'):
        p = Phone(browser, shop='fr,' + word, at='pay?w=open&t=app00').drawn()
        was = p.page.evaluate(PLACES)
        p.press('Continue')
        p.wait(1500)
        s = p.page.evaluate(PLACES)
        if not s or not all(near(s[k], was[k]) for k in ('phone', 'paper', 'button', 'row', 'no')) or not p.page.locator('.pv-go').is_enabled() or p.page.locator('.pv-go').inner_text().strip() != 'Continue': fault('goes', f'after "{word}" the page is not as it was')
        p.done('goes')
    say('goes: with a plan the phone grows until its screen is the whole screen, then the page after paying; without one the page stands as it was')


# ---------------------------------------------------------------------------------------------------------------- picks
CARDS = """() => { const q = (e) => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map((x) => Math.round(x * 10) / 10); }; const o = {};
  document.querySelector('.pv-big').querySelectorAll('button').forEach((e) => (o[e.dataset.plan] = q(e))); o.both = q(document.querySelector('.pv-big'));
  document.querySelectorAll('.pv [data-phone]').forEach((e, i) => { if (e.offsetWidth) o['phone ' + (i + 1)] = q(e); }); for (const [n, s] of [['sheet', '.ru-paper, .pv-sheet:not(.ru-sheet)'], ['button', '.pv-go']]) { const e = document.querySelector(s); if (e) o[n] = q(e); }
  const f = document.querySelector('.pv-facts, .pv-terms').getBoundingClientRect(), g = document.querySelector('.pv-go').getBoundingClientRect(); o.gap = g.top - f.bottom; return o; }"""


def part_picks(browser):
    """What somebody taps never moves under the finger: with the other plan picked, both plans and the picture above them are where they
    were and as big, to the point (the picked one stands two points higher, as it always has). On an iPhone 393 wide as well: there
    "39,99 € a year" needs a second line in the larger letters, and not in the smaller."""
    n = 0
    for size in SIZES + ([(393, 852)] if not OPT.get('size') else []):
        for feel, v, at in (('', 'a', 'pay?w=open&t=app00'), ('', 'b', 'pay?w=first'), ('', 'c', 'pay?w=more'), ('runup', 'a', 'pay?w=open&t=app00')):
            if OPT.get('off') and feel: continue  # a build from before has no such page
            p = None
            for shop in ('', 'fr', 'us', 'fr,nofree'):
                where = f'picks, {size[0]}x{size[1]}, {v}{" with the switch" if feel else ""}, {shop or "uk"}'
                # (Less motion is asked for, so that nothing is on its way when it is measured.)
                p = p.open(at, shop=shop) if p else Phone(browser, feel=feel, size=size, v=v if v == 'b' else '', shop=shop, calm=True, at=at)
                p.wait(400)
                while not p.page.locator('.pv-p2').count(): p.page.locator('.pv-go').click(), p.wait(250)
                p.wait(150)
                was = p.page.evaluate(CARDS)
                for plan in ('month', 'year', 'month'):
                    p.page.locator(f'.pv-big button[data-plan="{plan}"]').first.click()
                    p.wait(150)
                    now = p.page.evaluate(CARDS)
                    if set(now) != set(was): fault(where, f'the page has other parts with {plan}: {sorted(set(now) ^ set(was))}')
                    for part in now:
                        if part == 'gap' or part not in was: continue
                        by = max(abs(x - y) for x, y in zip(now[part], was[part]))
                        if by > (2.2 if part in ('year', 'month') else 0.6): fault(where, f'picking {plan} moves the {part} by {by:.0f} points: from {was[part]} to {now[part]}')
                    if not 0 < now['gap'] < 30: fault(where, f'with {plan} the words are {now["gap"]:.0f} points from the button')
                n += 1
            p.done(f'picks, {size[0]}, {v}')
    say(f'picks: on {n} pages, in versions a, b and c, picking the other plan moves nothing but its own words')


# ----------------------------------------------------------------------------------------------------------------- calm
def part_calm(browser):
    # The page stands the same whether less motion is asked for or not. (It did not: what was measured there was the size from before.)
    for size in SIZES:
        for shop, at in (('fr', 'pay?w=first'), ('fr', 'pay?w=open&t=app00'), ('us', 'pay?w=open&t=app00'), ('', 'pay?w=open&t=app00')):
            a, b = [], []
            for calm, to in ((False, a), (True, b)):
                p = Phone(browser, size=size, shop=shop, calm=calm, at=at).drawn(900)
                to.append(p.page.evaluate(PLACES))
                if 'first' in at:
                    p.press('Continue')
                    p.wait(700)
                    to.append(p.page.evaluate(PLACES))
                p.done('calm')
            for x, y in zip(a, b):
                for part in ('phone', 'paper', 'button', 'row', 'no'):
                    if not (x[part] is None and y[part] is None) and not near(x[part], y[part]): fault(f'calm, {size[0]}, {shop or "uk"}, {at}', f'with less motion the {part} is at {y[part]}, and without at {x[part]}')
    for size in SIZES:
        where = f'calm, {size[0]}'
        p = Phone(browser, size=size, v='a', calm=True, awake=True, seen=False, more={'app-tour:app00': 'off'}, at='t/app00')
        p.page.wait_for_selector('.ap-frame.is-loaded')
        p.wait(500)
        p.go('pay?w=first')
        p.page.wait_for_selector('.ru')
        p.drawn(700)
        for i in range(2):
            was = p.page.evaluate(PLACES)
            all_ = p.page.evaluate(RECORD, [500, TAP])
            if any(abs(x['x']) > 0.6 for s in all_ for x in s['panes']): fault(where, 'the words slide')
            if any(not near(s[k], was[k]) for s in all_ for k in ('button', 'row', 'no')): fault(where, 'something else moves')
            if len({round(s['paper'][1]) for s in all_}) > 1 and i == 0: fault(where, 'the sheet moves')
            last = max((s['t'] for s in all_ if sum(x['seen'] for x in s['panes']) > 1), default=0)
            if last > 330: fault(where, f'the fade takes {last:.0f} ms, not 150')
            if i == 0:
                line = p.page.evaluate("() => [getComputedStyle(document.querySelector('.ru-days li'), '::after'), getComputedStyle(document.querySelector('.ru-days li:last-child'), '::before')].map((s) => s.animationName + ' ' + s.transform)")
                if line != ['none none', 'none none']: fault(where, f'the line is not drawn already: {line}')
        p.press('Continue')
        p.wait(300)
        all_ = p.page.evaluate(RECORD, [1500, '0'])
        if len({round(s['screen'][2]) for s in all_ if s['screen']}) > 1: fault(where, 'the phone grows')
        p.page.wait_for_selector('.pw-done', timeout=4000)
        p.wait(500)
        if p.page.evaluate("document.documentElement.dataset.ru || ''"): fault(where, 'a change of screens is left half way')
        p.done(where)
    say('calm: with less motion asked for the words fade in their place, the line is drawn already and the phone stays its size')


# ------------------------------------------------------------------------------------------------------------------ pay
def part_pay(browser):
    """What tests/pay.py asks of every pay screen, with the switch on."""
    pay.Phone = Phone
    for name in ('prices', 'wish', 'trial', 'shop', 'facts', 'locks'):
        n = len(ready.bad)
        try: dict(pay.PARTS)[name](browser)
        except Exception as e: fault('pay, ' + name, 'stopped: ' + ' '.join(str(e).split())[:400])
        print(f'  (pay, {name}: {len(ready.bad) - n} faults)', flush=True)


# ------------------------------------------------------------------------------------------------------------------ off
def serve(where, port):
    s = socketserver.ThreadingTCPServer(('127.0.0.1', port), functools.partial(ready.Quiet, directory=str(where)))
    threading.Thread(target=s.serve_forever, daemon=True).start()
    return s


OFF = [  # a name, the rest of the link, where it opens, what to do there, what to wait for
    ('what it will cost', {}, 'pay?w=first', '', '.pv-runup'), ('yearly', {}, 'pay?w=first', 'Continue', '.pv-p2'), ('from a locked app', {}, 'pay?w=open&t=app00', '', '.pv-p2'),
    ('fr, what it will cost', {'shop': 'fr'}, 'pay?w=first', '', '.pv-runup'), ('fr, yearly', {'shop': 'fr'}, 'pay?w=open&t=app00', '', '.pv-p2'), ('no free days', {'shop': 'fr,nofree'}, 'pay?w=first', '', '.pv-p2'),
    ('no prices', {'shop': 'none'}, 'pay?w=first', '', '.pv-lost'), ('prices on their way', {'shop': 'slow'}, 'pay?w=more', '', '.pv-wait'), ('one more change', {}, 'pay?w=fix&t=app00', '', '.pv-p2'),
    ('a second app', {}, 'pay?w=more', '', '.pv-c'), ('a, the app', {'v': 'a'}, 'pay?w=first', '', '.pv-perks'), ('b, the app', {'v': 'b'}, 'pay?w=first', '', '.pv-b'), ('b, the plans', {'v': 'b', 'shop': 'nofree'}, 'pay?w=first', 'See plans', '.pv-b.pv-p2'),
    ('the older one', {'v': '0'}, 'pay?w=first', '', '.pw-first'), ('the plan page', {'as_': 'trial'}, 'pay?w=plan', '', '.pw-page'), ('the page after paying', {'as_': 'trial', 'shop': 'nonote'}, 'pay?w=done', '', '.pw-done'),
    ('a locked app', {'as_': 'lapsed'}, 't/app00', '', '.pl-locked'), ('the library', {'as_': 'paid'}, '', '', '.h-ban'), ('an app', {'as_': 'paid'}, 't/app00', '', '.ap-frame.is-loaded'),
]


def part_off(browser):
    """With no switch: the same files are asked for, the same page is made, and not one pixel differs, in every place this touches."""
    if not OPT.get('before'): return say('off: not compared (no --before build)')
    from PIL import Image, ImageChops
    server, alike, n = serve(OPT['before'], ready.PORT + 1), 0, 0
    pixels = lambda a, b: ImageChops.difference(Image.open(io.BytesIO(a)).convert('RGB'), Image.open(io.BytesIO(b)).convert('RGB')).getbbox()
    now = datetime.datetime(2026, 12, 22, 9, 41, tzinfo=datetime.timezone.utc)
    bare = lambda u: re.sub(r'-[\w-]{8}(?=\.\w+$)', '', u.split('?')[0].split('/', 3)[-1])
    def look(port, size, dark, o, at, do, wait):
        got = []
        p = Phone.__new__(Phone)
        p.port = port
        base = ready.BASE
        ready.BASE = f'http://127.0.0.1:{port}/'
        try: Phone.__init__(p, browser, feel='', calm=True, now=now, zone='Europe/London', size=size, dark=dark, more={'app-tour:app00': 'off'}, init="(() => { let n = 7; Math.random = () => (n = (n * 16807) % 2147483647) / 2147483647 })()", at='', **{**o, 'as_': o.get('as_', '')})
        finally: ready.BASE = base
        p.page.on('request', lambda r: got.append(bare(r.url)) if '127.0.0.1' in r.url else None)
        p.open(at)
        if do: p.page.get_by_role('button', name=do).first.click()
        p.page.wait_for_selector(wait, state='attached')
        for _ in range(12): p.page.clock.run_for(250), p.wait(50)
        try: p.page.wait_for_function("() => [...document.querySelectorAll('.h-peek')].every((e) => { const r = e.getBoundingClientRect(); return !r.width || r.top > innerHeight || e.querySelector('iframe.is-shown'); })", timeout=5000)
        except Exception: pass
        p.page.clock.run_for(2000)
        p.wait(150)
        # (The unseen words of the plan that is not picked are new, for everybody, and are left out of the comparison: "picks".)
        doc = re.sub(r'(assets/[\w.]+)-[\w-]{8}\.', r'\1.', p.page.evaluate("() => { const a = document.querySelector('.app').cloneNode(true); for (const b of a.querySelectorAll('.pv-both')) b.replaceWith(...b.firstElementChild.childNodes); return a.outerHTML; }")).replace(f':{port}/', ':PORT/')
        pic = p.page.screenshot(animations='disabled')
        p.done('off')
        return doc, sorted(set(got)), pic
    noisy = own = 0
    for size, dark in [(s, False) for s in SIZES] + [(ready.PRO, True)]:
        for name, o, at, do, wait in OFF:
            label = f'off, {size[0]}{" dark" if dark else ""}, {name}'
            if OPT.get('only') and not re.search(OPT['only'], label): continue
            # A drawn phone runs an app, and on a busy machine some dots of it came out up to 4 of 255 apart (4 places of about 60). So up to
            # six pictures are taken of each, and one pair of them has to be the same to the dot: pages that really differ have no such
            # pair. How often two pictures of one build differ from each other is counted as well (own).
            old, new, same, alone = [], [], False, 0
            while not same and len(old) < 6:
                for seen, port in ((old, ready.PORT + 1), (new, ready.PORT)): seen.append(look(port, size, dark, o, at, do, wait))
                same = any(a[:2] == b[:2] and pixels(a[2], b[2]) is None for a in old for b in new)
                alone = max([alone] + [1 for i, a in enumerate(old) for c in old[:i] if pixels(a[2], c[2]) is not None])
            n += 1
            alike += same
            noisy += len(old) > 1
            own += alone
            if same: continue
            a, b = old[-1], new[-1]
            if a[0] != b[0]: fault(label, 'the page is not what it was')
            if a[1] != b[1]: fault(label, f'other files are asked for: {sorted(set(a[1]) ^ set(b[1]))[:6]}')
            if pixels(a[2], b[2]) is not None: fault(label, f'no two of {len(old)} pictures each are the same; the last two differ in {pixels(a[2], b[2])}' + (' (and so do two of the build from before)' if alone else ''))
            if SHOTS:
                os.makedirs(SHOTS, exist_ok=True)
                for tag, z in (('before', a[2]), ('now', b[2])): open(os.path.join(SHOTS, re.sub(r'\W+', '-', f'{label} {tag}') + '.png'), 'wb').write(z)
    server.shutdown()
    say(f'off: {alike} of {n} places are the same to the pixel, with the same page and the same files' + (f' ({noisy} needed more than one try; in {own} of those two pictures of the build from before differed from each other too)' if noisy else ''))


# --------------------------------------------------------------------------------------------------------------- iphone
def part_iphone(_):
    if not OPT.get('iphone'): return say('iphone: not looked at (no --iphone build)')
    for d in map(pathlib.Path, OPT['iphone'].split(',')):
        files = [f for f in d.rglob('*') if f.is_file()]
        code = '\n'.join(f.read_text('utf-8', 'ignore') for f in files if f.suffix in ('.js', '.css', '.html'))
        if len(code) < 1_000_000: fault('iphone', f'{d} is no build of it')
        # (The switch's own name in quotes comes from src/lib/feel.ts; "pv-runup" is a page everybody has.)
        for w in ('ru-paper', 'ru-pane', 'ru-days', 'ru-hero', 'ru-app', 'ru-page', 'data-tiny', '["\'`]runup["\'`]', r'\bfeelc[-.]'):
            if re.search(w, code): fault('iphone', f'the iPhone app in {d} holds "{w}"')
        if not any(b.startswith('iphone') for b in ready.bad): say(f'iphone: none of it in the {len(files)} files of {d}')


# ----------------------------------------------------------------------------------------------------------------- film
DECK = (402, 874)
EDGES = (59, 34)  # what the clock and the home bar take of an iPhone 17 Pro, as tools/deck/iphone-film.py wants it
MORNING = datetime.datetime(2026, 12, 22, 9, 41, tzinfo=datetime.timezone.utc)
# Their water app on its first morning: two drinks in it already.
USED = {'water:v1': {'goal': 2000, 'unit': 'ml', 'cups': [150, 250, 330, 500], 'drinks': [{'id': 'd1', 't': int(MORNING.timestamp() * 1000) - 7_200_000, 'ml': 500, 'k': 'water'}, {'id': 'd2', 't': int(MORNING.timestamp() * 1000) - 3_000_000, 'ml': 250, 'k': 'water'}]}}
GLASS = '#cups [data-cup="3"]'  # there once their app has drawn itself


class Film(Phone):
    """A page whose time is moved on by hand, so a film of it is smooth however busy the machine is (as tools/loops/walk.py does it): its
    clock and its animations, those of the browser's own changes of screen and of the app in its frame too."""
    FPS = 30

    def __init__(self, browser, name, **k):
        sys.path.insert(0, str(ROOT / 'tools/loops'))
        from walk import INIT
        self.name, self.n, self.on, self.left = name, 0, False, 0.0
        self.folder = f'/tmp/feelc-film/{name}'
        shutil.rmtree(self.folder, ignore_errors=True)
        os.makedirs(self.folder)
        was, pay.SAFE[ready.PRO] = pay.SAFE[ready.PRO], EDGES
        # Changes of screen are left to the browser here: they are what is filmed.
        try: super().__init__(browser, size=DECK, init=INIT.replace('document.startViewTransition = undefined;', ''), now=MORNING, zone='Europe/London', **k)
        finally: pay.SAFE[ready.PRO] = was
        self.page.add_style_tag(content='.pw-test { visibility: hidden }')

    def freeze(self):
        """From here on no moment passes in the page but those the film gives it."""
        self.page.clock.pause_at(MORNING + datetime.timedelta(minutes=1))

    def tick(self):
        self.page.clock.run_for(33 if self.n % 3 else 34)
        for f in self.page.frames:
            try: f.evaluate('(d) => window.__step && __step(d, true)', 1000 / self.FPS)
            except Exception: pass  # a frame that has just gone

    def run(self, seconds):
        self.left += seconds * self.FPS
        while self.left >= 0.5:
            self.tick()
            if self.on: self.page.screenshot(path=os.path.join(self.folder, f'{self.n:05d}.jpg'), type='jpeg', quality=93)
            self.n += 1
            self.left -= 1

    def until(self, js, most=8.0):
        for _ in range(int(most * self.FPS)):
            if self.page.evaluate(js): return True
            self.run(1 / self.FPS)
        fault('film', f'never came: {js[:90]}')

    def begin(self, js):
        """Something that the browser has to get ready first (a change of screens): the film stands still until it moves."""
        self.page.evaluate(js)
        t0 = time.time()
        while time.time() - t0 < 6 and not self.page.evaluate("() => document.getAnimations().some((a) => a.effect && a.effect.pseudoElement && a.effect.pseudoElement.includes('ru-app'))"): time.sleep(0.01)

    def tap(self, sel, before=0.45, frame=None):
        b = (frame or self.page).locator(sel).first.bounding_box()
        x, y = b['x'] + b['width'] / 2, b['y'] + b['height'] / 2
        self.page.evaluate('([x, y]) => __dot(x, y)', [x, y])
        self.run(before)
        self.page.mouse.click(x, y)

    def still(self, name):
        self.page.screenshot(path=os.path.join(OPT['out'], name + '.png'))

    def save(self, most=1_450_000):
        """NAME.mp4 is 402 wide; NAME-2x.mp4 is the same one twice as sharp, for tools/deck/iphone-film.py."""
        colour = 'in_range=pc:out_color_matrix=bt709:out_range=tv:flags=bicubic+accurate_rnd+full_chroma_int+full_chroma_inp,format=yuv420p'
        for tag, size, best in (('', '402:874', 18), ('-2x', '804:1748', 22)):
            out = os.path.join(OPT['out'], self.name + tag + '.mp4')
            for crf in range(best, 38, 2):
                subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', str(self.FPS), '-i', os.path.join(self.folder, '%05d.jpg'), '-vf', f'scale={size}:{colour}', '-c:v', 'libx264', '-profile:v', 'high', '-preset', 'slow', '-crf', str(crf), '-g', '90',
                                '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', '-an', '-movflags', '+faststart', out], check=True)
                if os.path.getsize(out) < most: break
            print(f'  {self.name}{tag}: {self.n / self.FPS:.1f} seconds, {os.path.getsize(out) // 1000} KB at quality {crf}', flush=True)


def part_film(browser):
    os.makedirs(OPT['out'], exist_ok=True)
    only = OPT.get('only', 'today,mine,plans,uk,us').split(',')
    picture = lambda p, name: p.page.screenshot(path=os.path.join(OPT['out'], name + '.png'))

    def still(feel, shop, at, v=''):
        was, pay.SAFE[ready.PRO] = pay.SAFE[ready.PRO], EDGES
        try: p = Phone(browser, feel=feel, size=DECK, v=v, shop=shop, at=at, calm=True, more={'d:app00': USED}, now=MORNING, zone='Europe/London').drawn(900)
        finally: pay.SAFE[ready.PRO] = was
        p.page.add_style_tag(content='.pw-test { visibility: hidden }')
        return p
    # The same three pages as they are today, and mine, for beside each other. (The first of them shows only when a link asks for it.)
    for feel, tag in (('', 'today'), ('runup', 'mine')):
        if tag not in only: continue
        for shop, place in (('', 'uk'), ('us', 'us')):
            p = still(feel, shop, 'pay?w=first', v='a')
            for i, name in enumerate(('the-app', 'what-it-will-cost', 'the-plans')):
                if i: p.press('See plans' if i == 1 else 'Continue'), p.drawn(900)
                picture(p, f'{tag}-{place}-{i + 1}-{name}')
            p.done('film')
    # The plans with each of them picked, with the switch and without it.
    if 'plans' in only:
        for feel, tag in (('', 'plans'), ('runup', 'plans-still')):
            for shop, place in (('', 'uk'), ('fr', 'france')):
                p = still(feel, shop, 'pay?w=open&t=app00')
                for plan, name in (('year', 'yearly'), ('month', 'monthly')):
                    p.page.locator(f'.pv-big button[data-plan="{plan}"]').first.click()
                    p.wait(700)
                    picture(p, f'{tag}-{place}-{name}')
                p.done('film')
    for name, shop in (('uk', ''), ('us', 'us')):
        if name not in only: continue
        s = Film(browser, f'runup-{name}', shop=shop, seen=False, more={'d:app00': USED, 'app-tour:app00': 'off'}, at='t/app00')
        s.page.wait_for_selector('.ap-frame.is-loaded', timeout=30000)
        f = s.page.query_selector('.ap-frame').content_frame()
        f.wait_for_selector(GLASS, timeout=30000)
        s.wait(1500)
        s.freeze()
        for _ in range(20): s.tick(), time.sleep(0.03)
        s.on, s.n, s.left = True, 0, 0.0
        s.run(0.9)  # their app, as it is while they use it
        s.begin("location.hash = '#/pay?w=first'")
        s.run(0.1)
        s.still(f'moment-{name}-1-the-app-shrinks')
        s.until("() => !document.documentElement.dataset.ru", 5)
        s.run(0.3)
        s.still(f'moment-{name}-2-two-days')
        s.run(1.0)
        s.tap('.pv-go', 0.35)
        s.run(0.07)
        s.still(f'moment-{name}-3-only-the-words-move')
        s.run(1.3)
        s.tap('.pv-big button:first-child', 0.35)
        s.run(0.7)
        s.tap('.pv-big button:last-child', 0.35)
        s.run(0.7)
        s.tap('.pv-go', 0.35)
        s.until("() => document.querySelector('.ru').inert", 3)
        s.run(0.12)
        s.still(f'moment-{name}-4-the-phone-grows')
        s.until("() => !!document.querySelector('.pw-done')", 3)
        time.sleep(0.4)
        s.run(1.6)
        s.save()
        s.ctx.close()


PARTS = {'states': part_states, 'words': part_words, 'trial': part_trial, 'dates': part_dates, 'turn': part_turn, 'comes': part_comes, 'goes': part_goes, 'picks': part_picks, 'calm': part_calm, 'pay': part_pay, 'off': part_off, 'iphone': part_iphone}


def main():
    names = ARGS or mine(n for n in PARTS if not WEBKIT or n in ('states', 'turn', 'comes', 'goes', 'calm'))
    todo = {**PARTS, 'film': part_film}
    if any(n not in todo for n in names): raise SystemExit(__doc__)
    t0 = time.time()
    if names == ['iphone']:
        part_iphone(None)
    else:
        from playwright.sync_api import sync_playwright
        if not (ready.DIST / 'index.html').exists(): raise SystemExit('No build found. Run: npm run build')
        ready.serve()
        with sync_playwright() as pw:
            browser = pw.webkit.launch() if WEBKIT else pw.chromium.launch(executable_path='/usr/bin/google-chrome' if os.path.exists('/usr/bin/google-chrome') else None, args=['--no-sandbox'])
            for name in names:
                t, n = time.time(), len(ready.bad)
                try: todo[name](browser)
                except Exception as e:
                    tb = e.__traceback__
                    lines = []
                    while tb: lines.append(tb.tb_lineno) if tb.tb_frame.f_code.co_filename == __file__ else None; tb = tb.tb_next
                    fault(name, f'stopped at line {lines[-1:]}: ' + ' '.join(str(e).split())[:500])
                print(f'  ({name}: {len(ready.bad) - n} faults, {time.time() - t:.0f}s)', flush=True)
            browser.close()
    print(f'\n{len(ready.bad)} faults in {time.time() - t0:.0f}s')
    sys.exit(1 if ready.bad else 0)


if __name__ == '__main__':
    main()
