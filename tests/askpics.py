#!/usr/bin/env python3
"""The build's questions (one iPhone over a tray, or a plain page while there is no app to show, 26 December 2026) and Customise with their app above it (23 December)
(pieces/AskPics.tsx, pieces/Customise.tsx), in the real built app, on the iPhone's own engine, with real touches and everything moving.

  python3 tests/askpics.py                     everything (needs a build in dist/, or DIST=...; PORT=9531)
  python3 tests/askpics.py --only=words,live   only these parts (listed at the foot of this file, each with a line that says what it is)
  python3 tests/askpics.py --pictures=DIR      stills of every step at 375x667 and 402x874, light and dark
  python3 tests/askpics.py --film=DIR          films
  python3 tests/askpics.py --engine=chromium
  OLD=/a/build/from/before                     with it, `off` checks that with no switch every screen is the same to the pixel

Our server is stood in for, as in tests/sheets.py, whose phone this is. Nothing here can reach the live app."""
import json, os, pathlib, re, sys, time, traceback

os.environ.setdefault('PORT', '9531')
OPT = dict(a[2:].split('=', 1) if '=' in a else (a[2:], '1') for a in sys.argv[1:] if a.startswith('--'))
ENGINE = OPT.get('engine', 'webkit')
sys.argv = sys.argv[:1] + [f'--engine={ENGINE}']
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import feel as F  # noqa: E402  (its apps, its answers, its server)
import sheets as S  # noqa: E402
from sheets import PRO, SE, fault, say  # noqa: E402

ROOT = S.ROOT
AWAKE = "Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => undefined })"  # or nothing moves (lib/router.ts)
# Room for the clock and the bar at the foot, as an iPhone keeps (WebKit has no way to be told: the page's own two variables are set).
ROOM = "(() => { const s = document.createElement('style'); s.textContent = ':root{--st:%dpx!important;--sb:%dpx!important}'; const f = () => document.head ? document.head.append(s) : setTimeout(f, 5); f(); })()"


class Glass:
    """The browser, but every phone from it has a finger."""
    def __init__(self, browser): self.browser = browser

    def new_context(self, **k):
        if ENGINE == 'chromium': k['is_mobile'] = True
        size = k['viewport']
        k['device_scale_factor'] = 2 if size['width'] < 390 else 3
        ctx = self.browser.new_context(**{**k, 'has_touch': True})
        ctx.add_init_script(AWAKE)
        ctx.add_init_script(ROOM % ((62, 34) if size['height'] > 700 else (20, 0)))
        return ctx


WATER = json.dumps({'t': 'app', 'name': 'Water', 'alt': ['Drink Up', 'My Water', 'Eight Glasses'], 'kind': 'water tracker', 'like': '', 'sort': 'tracker', 'model': 'water'})
FOUR = [{'t': 'q', 'id': 'days', 'when': 'design', 'ask': 'How should it show the days?', 'pick': 'one', 'none': 'You choose', 'opts': [
    {'i': 'calendar', 'l': 'A month at a glance', 'eg': 'Every day in a grid'}, {'i': 'list', 'l': 'A list by day', 'eg': 'What is next at the top'}, {'i': 'clock', 'l': 'One big number', 'eg': 'Days left until the 25th'},
    {'i': 'bell', 'l': 'Only today', 'eg': 'Nothing else in the way'}, {'i': 'star', 'l': 'A picture that fills up', 'eg': 'A window opens each day'}]}]
MONEY = [{'t': 'q', 'id': 'cash', 'when': 'build', 'ask': 'What is your budget for presents?', 'pick': 'text', 'hint': 'Such as £200', 'none': 'No budget', 'opts': []}]


def phone(browser, size=PRO, query='?i=t-secret', make=None, dark=False, calm=False, hold=(), **more):
    p = S.Phone(Glass(browser), size=size, dark=dark, query=query, reduce=calm, make={'pick-up': {'ok': True, 'state': 'failed', 'why': 'none'}, 'drop': {'ok': True}, **(make or {})}, **more)
    p.page.set_default_timeout(20000)
    p.size = size
    if hold:
        p.page.add_init_script(F.FEED % json.dumps(list(hold)))
        p.page.reload()
        p.page.wait_for_selector('#app .scr')
    return p


def xmas(browser, qs=None, hold=('design', 'code'), k='xmas', design=False, **more):
    """An app the AI writes. The design and the code are held until the test lets them go (`design`: that one is there at once)."""
    return phone(browser, make={'ask': F.ask_lines(k, qs=(F.QS + FOUR + MONEY) if qs is None else qs), **({'design': F.design_of(k)} if design else {})}, hold=hold, **more)


def ours(browser, app=WATER, qs=FOUR[:1], **more):
    """One of our own 32, in the look they pick."""
    looks = F.ask_lines('xmas', qs=qs).split('\n')
    return phone(browser, make={'ask': '\n'.join([app] + looks[1:])}, **more)


def begin(p, words='something for Christmas'):
    """From the box to the first thing that is asked."""
    p.go('make?k=' + str(time.time_ns()))
    p.page.wait_for_timeout(500)
    p.page.locator('.mk-box textarea').fill(words)
    tap(p, p.page.get_by_role('button', name=re.compile('^(Start building|Make it)$')))


def tap(p, at, wait=0):
    """A finger, down and up."""
    at.first.wait_for()
    at.first.tap()
    if wait: p.page.wait_for_timeout(wait)


def tile(p, n): return p.page.locator('.aq-new .aq-pick').nth(n)
def asked(p): return p.page.evaluate("() => { const h = document.querySelector('.aq-new .aq-ask'); return h ? h.firstChild.textContent : ''; }")


def until(p, what):
    """Until this is asked, and stands still."""
    p.page.wait_for_function("(w) => { const h = document.querySelector('.aq-new .aq-ask'); return h && h.firstChild.textContent === w && !document.querySelector('.aq-old'); }", arg=what)
    p.page.wait_for_timeout(60)


def walk(p, see, first='Pick its look', look=0):
    """Every step of a build, one after the other, with `see(name)` at each. A quick finger, the first answer of each."""
    pg = p.page
    seen = []
    for _ in range(14):
        pg.wait_for_function("(was) => { const h = document.querySelector('.aq-new .aq-ask'); return (h && h.firstChild.textContent !== was && h.firstChild.textContent !== 'Reading what you asked' && !document.querySelector('.aq-old')) || document.querySelector('.jn-waiting, .ap-hosted'); }", arg=seen[-1] if seen else '')
        if pg.locator('.jn-waiting, .ap-hosted').count(): return seen
        q = asked(p)
        pg.wait_for_timeout(500)
        seen.append(q)
        n = len(seen)
        see(f'{n:02d}-{slug(q)}')
        if pg.locator('.aq-field').count(): tap(p, pg.locator('.aq-go')); continue
        many = pg.locator('.aq-new .aq-say', has_text=re.compile('any you want|every one|whatever else')).count()
        k = look if q == first else 0
        tap(p, tile(p, k), 330)
        see(f'{n:02d}-{slug(q)}-tap')
        if many:
            tap(p, tile(p, 1), 1000)
            see(f'{n:02d}-{slug(q)}-two')
        if many or pg.locator('.q-use').count(): tap(p, pg.locator('.aq-go.is-acc'))
    return seen


def slug(t): return re.sub(r'[^a-z]+', '-', t.lower()).strip('-')[:28]


def pictures(b, to):
    to = pathlib.Path(to); to.mkdir(parents=True, exist_ok=True)
    for size in [z for z in (PRO, SE) if OPT.get('size', str(z[0])) == str(z[0])]:
        for dark in [d for d in (False, True) if OPT.get('shade', 'dark' if d else 'light') == ('dark' if d else 'light')]:
            for v in ('1',):
                for who, make in (('drawn', lambda: xmas(b, size=size, dark=dark, query=f'?i=t-secret')), ('made', lambda: xmas(b, size=size, dark=dark, query=f'?i=t-secret', hold=('code',), design=True)), ('ours', lambda: ours(b, size=size, dark=dark, query=f'?i=t-secret'))):
                    if OPT.get('who', who) != who: continue
                    p = make()
                    begin(p, 'a water tracker' if who == 'ours' else 'something for Christmas')
                    walk(p, lambda n: p.page.screenshot(path=to / f"{who}-{v}-{size[0]}{'-dark' if dark else ''}-{n}.png"), look=int(OPT.get('look', '0')))
                    if p.wrong: fault(who, str(p.wrong[:2]))
                    p.ctx.close()


PAGE = S.page_of('water')


def made(name='Christmas Planner'):
    """An app the AI really wrote (tests/kit/builds), with three ideas of its own."""
    return F.REAL['xmas'].replace('</body>', '<!--IDEAS: Show gifts still to wrap | Add Christmas Eve box ideas | Show what each person costs left-to-right--></body>') if 'IDEAS:' not in F.REAL['xmas'] else F.REAL['xmas']


REAL_OFF = 'nut boost'  # as it opens for somebody who picked no extras


def opened(browser, which='water', size=PRO, dark=False, make=None, hold=(), query='?i=t-secret&cust=1', things=None, off=False, **more):
    """An app in the library, open."""
    page, name = (PAGE.replace('<html ', f'<html data-off="{REAL_OFF}" ', 1) if off else PAGE, 'Water') if which == 'water' else (made(), 'Christmas Planner')
    p = phone(browser, size=size, dark=dark, query=query, make=make, hold=hold, tools=[S.tool('w', name, days=3, wish='a water tracker' if which == 'water' else 'something for Christmas')], pages={'w': page}, things=things, **more)
    p.enter('w')
    return p


def edit_of(page, was, now):
    """A change as the AI sends one: the line it is in, and the same line changed."""
    line = next(x for x in page.split('\n') if was in x)
    assert page.count(line) == 1, line[:80]
    return f'<<<<<<< SEARCH\n{line}\n=======\n{line.replace(was, now)}\n>>>>>>> REPLACE\n'


def custom(p, wait=900):
    tap(p, p.page.locator('.hb-change'))
    p.page.locator('.cu-sheet').wait_for()
    p.page.wait_for_timeout(wait)


def customise_pictures(b, to):
    to = pathlib.Path(to); to.mkdir(parents=True, exist_ok=True)
    for size in [z for z in (PRO, SE) if OPT.get('size', str(z[0])) == str(z[0])]:
        for dark in [d for d in (False, True) if OPT.get('shade', 'dark' if d else 'light') == ('dark' if d else 'light')]:
            for which in OPT.get('app', 'water,made').split(','):
                end = f"{which}-{size[0]}{'-dark' if dark else ''}"
                p = opened(b, which, size=size, dark=dark, hold=('edit',), off=True)
                shot = lambda n: p.page.screenshot(path=to / f'cu-{end}-{n}.png')
                custom(p); shot('1open')
                if which == 'water':
                    tap(p, p.page.locator('.cu .aq-tile').nth(1), 350); shot('2out')
                    p.page.wait_for_timeout(1800)
                    tap(p, p.page.locator('.cu .aq-tile').nth(1), 420); shot('3in')
                    p.page.wait_for_timeout(2500); shot('4rest')
                else:
                    tap(p, p.page.locator('.cu .aq-tile').nth(0), 500); shot('2idea')
                p.page.locator('.cu textarea').tap()
                p.page.locator('.cu textarea').fill('Make the glass bigger' if which == 'water' else 'Show gifts still to wrap')
                p.page.wait_for_timeout(700); shot('5typed')
                tap(p, p.page.locator('.cu-go'), 1500); shot('6making')
                f = F.feed(p, 'edit')
                f.push(edit_of(PAGE if which == 'water' else made(), 'add-other">Add a drink' if which == 'water' else 'Until Christmas Day', 'add-other">Log a drink' if which == 'water' else 'Sleeps until Santa')); f.end()
                p.page.locator('.cu-line').wait_for(timeout=40000)
                for i in range(6): p.page.wait_for_timeout(160); shot(f'7line{i}')
                p.page.wait_for_timeout(4500); shot('8after')
                if p.wrong: fault(end, str(p.wrong[:3]))
                p.ctx.close()


# ------------------------------------------------------------------------------------------------------------------ the parts of the test
COUNT = r"""(sel) => { const top = document.querySelector(sel); if (!top) return { n: 0, words: '' }; const out = [];
  const seen = (e, r) => { if (!r || r.width < 2 || r.height < 2 || r.bottom < 3 || r.top > innerHeight - 3 || r.right < 3 || r.left > innerWidth - 3) return false; for (let a = e; a; a = a.parentElement) { const s = getComputedStyle(a); if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity < .05) return false; if (a.matches('.aq-say, .aq-old')) return false; } return true; };
  const w = document.createTreeWalker(top, NodeFilter.SHOW_TEXT);
  for (let n = w.nextNode(); n; n = w.nextNode()) { if (!n.nodeValue.trim() || n.parentElement.closest('style, script, svg, [data-own], .cu-make, .aq-aa')) continue; const g = document.createRange(); g.selectNodeContents(n); if (seen(n.parentElement, g.getBoundingClientRect())) out.push(n.nodeValue.trim()); }
  for (const e of top.querySelectorAll('input, textarea')) if (!e.value && e.placeholder && seen(e, e.getBoundingClientRect())) out.push(e.placeholder);
  const t = out.join(' ').replace(/\s+/g, ' '); return { n: (t.match(/\S*[\w£]\S*/g) || []).length, words: t }; }"""
MOST = 12
CUSTOM = MOST + 3  # Customise: and "Point at it", which saves a sentence (Julian's pick of @peterdev934's, 31 December 2026)
TRAY = 15  # a question in the tray and its tiles: six fonts in a word or two each, and "Here it is. Pick its font" (his yes to that very screen, 26 December 2026)
PLAIN = 48  # a page of its own, before there is an app to show: every answer is a row with its line of what it does, as he said yes to
# Over twelve only because of what the AI wrote itself: the patch for the server is in reports/lookask.md. Our own screens have no such leave.
THEIRS = {'How should it show the days?', 'What is your budget for presents?', 'What matters most?', 'Who do you buy for?'}


def part_words(b):
    """a tray of fifteen words at most, but for what the AI wrote; an answer in all its words; a page of rows with one short line each"""
    for who in ('ours', 'made'):
        p = ours(b) if who == 'ours' else xmas(b, hold=('code',), design=True)
        begin(p)
        got = []
        def see(n):
            if n.endswith(('-tap', '-two')): return
            c = p.page.evaluate(COUNT, '.aq'); q = asked(p); got.append((q, c['n'])); tray = p.page.locator('.aq.is-stage').count()
            if c['n'] > (TRAY if tray else PLAIN) and not (tray and q in THEIRS): fault('words', f"{who}, {q}: {c['n']} words: {c['words']}")
            if len(q.split()) > 8: fault('words', f'{who}: a question of more than eight words: {q}')
            for x in p.page.locator('.aq-new .aq-name').all_inner_texts():
                if tray and len(x.split()) > 5: fault('words', f'{who}, {q}: a name of more than five words: {x}')
        walk(p, see)
        print('   ', who, '; '.join(f'{q} {n}' for q, n in got), flush=True)
        p.ctx.close()
    say('words: no tray over fifteen, no page over forty-eight, every name in a tray within five')


# What the AI asks about how big it should be, in the words our server gives it, and answers that say something else once they are cut down.
AMOUNT = [{'t': 'q', 'id': 'size', 'when': 'design', 'ask': 'How much should it do?', 'pick': 'one', 'none': 'You choose', 'opts': [{'i': 'moon', 'l': 'Just the game', 'eg': 'One pond'}, {'i': 'sparkle', 'l': 'A bit more', 'eg': 'A few ponds'}, {'i': 'grid', 'l': 'The full app', 'eg': 'All of it'}]},
          {'t': 'q', 'id': 'wrong', 'when': 'design', 'ask': 'What usually goes wrong?', 'pick': 'one', 'none': 'You choose', 'opts': [{'i': 'clock', 'l': 'Gone for ages', 'eg': ''}, {'i': 'people', 'l': 'Words I keep missing', 'eg': ''}, {'i': 'bell', 'l': 'Time in bed vs asleep', 'eg': ''}]}]


def part_sense(b):
    """every answer makes sense by itself: all of its words, one measure for how big it is, none cut off; and what goes to the AI is what it wrote (Julian, 29 December 2026: "Wtf does this question even mean")"""
    for who in ('ours', 'made'):
        for size in (PRO, SE):
            p = ours(b, qs=AMOUNT, size=size) if who == 'ours' else xmas(b, qs=AMOUNT, hold=('code',), design=True, size=size)
            begin(p); got = {}
            def see(n):
                if n.endswith(('-tap', '-two')): return
                got[asked(p)] = [x.strip() for x in p.page.locator('.aq-new .aq-name').all_inner_texts()]
                for x in p.page.evaluate("() => [...document.querySelectorAll('.aq-new .aq-pick .aq-name')].filter((e) => e.scrollHeight > e.clientHeight + 1 || e.scrollWidth > e.clientWidth + 1 || e.closest('.aq-pick').scrollHeight > e.closest('.aq-pick').clientHeight + 1).map((e) => e.innerText)"): fault('sense', f'{who} {size[0]}: cut off: {x}')
                if OPT.get('shots'): p.page.screenshot(path=f"{OPT['shots']}/sense-{who}-{size[0]}-{n}.png")
            walk(p, see)
            for q, l in {'Simple, or with extras?': ['Just the game', 'A few extras', 'Lots of extras'], 'What usually goes wrong?': [o['l'] for o in AMOUNT[1]['opts']]}.items():
                if got.get(q) != l: fault('sense', f'{who} {size[0]}: {q} {l} is not there: {list(got.items())[1:4]}')
            for _ in range(20):
                if who == 'ours' or p.page.evaluate('() => __feeds.length'): break
                p.page.wait_for_timeout(100)  # timing: why — the app is asked for a moment after the last answer: two seconds at the most
            sent = json.dumps(p.page.evaluate('() => __feeds.map((f) => f.body)')) if who == 'made' else ''
            if who == 'made' and not ('How much should it do?' in sent and 'Just the game' in sent): fault('sense', f"the AI was not told in its own words how much it should do: {sent[:300]}")
            p.ctx.close()
    say('sense: every answer whole, and how big it is in one measure')


def part_names(b):
    """every kind's parts under their pictures in Customise: eight words at most, so the screen has twelve"""
    t = (ROOT / 'src/pieces/part-names.ts').read_text()
    for k, line in re.findall(r"^  (\w+): ['\"]([^'\"]+)['\"],", t, re.M):
        ids = [x['id'] for x in json.loads(re.search(r'id="ui-features">([\s\S]*?)</script>', (ROOT / f'kit/models/{k}.html').read_text()).group(1))]
        got = dict(x.split('=') for x in line.split('|'))
        if list(got) != ids: fault('names', f'{k}: {list(got)} for {ids}')
        n = sum(len(x.split()) for x in got.values())
        if n > 8 or len(set(got.values())) < len(got) or any(len(x.split()) > 3 for x in got.values()): fault('names', f'{k}: {n} words: {got}')
    say('names: 200 parts, eight words at most for a kind')


def part_extras(b):
    """the table fits the pages; a kind with none has no such screen; what is not asked about is in, what is not picked is out"""
    table = dict(re.findall(r"^  (\w+): \[([^\]]*)\]", (ROOT / 'src/lib/extras.ts').read_text(), re.M))
    kinds = [f.stem for f in (ROOT / 'kit/models').glob('*.html') if not re.search(r'-(v1|draw)$', f.stem)]
    if set(table) != set(kinds): fault('extras', f'kinds: {set(table) ^ set(kinds)}')
    for k in kinds:
        ids = [x['id'] for x in json.loads(re.search(r'id="ui-features">([\s\S]*?)</script>', (ROOT / f'kit/models/{k}.html').read_text()).group(1))]
        want = re.findall(r"'(\w+)'", table.get(k, ''))
        if set(want) - set(ids): fault('extras', f'{k}: no such part {set(want) - set(ids)}')
        if len(want) == 1 or len(want) > 4: fault('extras', f'{k}: {len(want)} extras')
    for model, picks in (('calories', None), ('water', [0])):
        p = ours(b, app=json.dumps({**json.loads(WATER), 'model': model, 'name': model.title()}), qs=[])
        begin(p, 'something for my day')
        qs = walk(p, lambda n: None) if picks is None else None
        if picks is not None:
            until(p, 'Pick its look'); tap(p, tile(p, 0)); tap(p, p.page.locator('.q-use')); until(p, 'Want any extras?')
            if p.page.locator('.aq-go').inner_text() != 'No thanks': fault('extras', 'the way out says ' + p.page.locator('.aq-go').inner_text())
            tap(p, tile(p, 0)); tap(p, p.page.locator('.aq-go.is-acc')); walk(p, lambda n: None, first='')
        elif 'Want any extras?' in qs: fault('extras', f'{model} was asked: {qs}')
        p.page.locator('.ap-hosted').wait_for(timeout=30000)
        page = p.read('app:' + p.read('tools')[0]['id'])
        off = sorted((re.search(r'<html[^>]*data-off="([^"]*)"', page) or [0, ''])[1].split())
        if off != (['boost'] if picks else []): fault('extras', f'{model}: out are {off}')
        p.ctx.close()
    say('extras: 32 kinds, no kind asked about one thing or more than four; Calories is not asked and opens with everything; Water opens without the one that was not picked')


def part_live(b):
    """a tap: marked at once, and seen in the app itself on the phone, which stays where it is; and how long that took"""
    p = ours(b); begin(p); until(p, 'Pick its look'); tap(p, tile(p, 0)); tap(p, p.page.locator('.q-use')); until(p, 'Want any extras?'); p.page.wait_for_timeout(700)
    app = p.page.locator('.aq-screen iframe').last.element_handle().content_frame()
    p.page.evaluate("""() => { window.__t = {}; let t0 = 0; addEventListener('pointerup', () => { t0 = performance.now(); __t = {}; }, true);
      const see = () => { if (t0 && document.querySelector('.aq-pick.is-on') && !__t.mark) __t.mark = performance.now() - t0; requestAnimationFrame(see); }; see(); }""")
    tap(p, tile(p, 1), 1200)  # hot days: two buttons under the glass
    t = p.page.evaluate('() => __t')
    if t.get('mark', 999) > 100: fault('live', f'nothing was marked within 100 ms: {t}')
    if not app.evaluate("() => [...document.querySelectorAll('.ui-screen:not([hidden]) *')].some((e) => e.offsetHeight < 60 && /Hot day/.test(e.textContent) && e.getBoundingClientRect().top > 50 && e.getBoundingClientRect().bottom < innerHeight * .61)"): fault('live', 'Hot days went in and is not to be seen on the phone')
    print('    after the finger lifts, ms:', {k: round(v) for k, v in t.items()}, flush=True)
    p.ctx.close(); say('live: a part goes in where it is in the app, in sight')


def part_whole(b):
    """from the first question to the last the phone is never empty, and never anywhere else"""
    p = ours(b); begin(p); p.page.locator('.aq-tray').wait_for(); p.page.wait_for_timeout(900)
    p.page.evaluate("""() => { window.__bad = 0; window.__all = 0; window.__at = new Set(); const see = () => { const a = document.querySelector('.aq-phone'); if (a) { __all++; if (![...a.querySelectorAll('iframe')].some((x) => +getComputedStyle(x).opacity > .99)) __bad++; const r = a.getBoundingClientRect(); __at.add([r.left, r.top, r.width, r.height].map((x) => Math.round(x * 2) / 2).join()); } requestAnimationFrame(see); }; see(); }""")
    walk(p, lambda n: None, look=2)
    n = p.page.evaluate('() => [__bad, __all, [...__at]]')
    if n[0]: fault('whole', f'empty in {n[0]} of {n[1]} pictures')
    if len(n[2]) != 1: fault('whole', f'the phone moved: {n[2][:4]}')
    p.ctx.close(); say(f'whole: the app is on the phone in {n[1]} pictures, and the phone never moved')


def part_one(b):
    """one answer goes on by itself after 700 ms; another tap in that time is the one that counts; Back; several wait for Next"""
    p = xmas(b, qs=FOUR + F.QS[:1]); begin(p); until(p, 'Pick its look'); tap(p, tile(p, 0)); until(p, 'How should it show the days?')
    p.page.evaluate("() => { const t = document.querySelectorAll('.aq-new .aq-pick'); t[0].click(); setTimeout(() => t[3].click(), 450); }")
    p.page.wait_for_timeout(900)  # by a clock in the page: this machine's finger may take longer than the 700 ms
    if asked(p) != 'How should it show the days?': fault('one', 'it went on before the second tap had its time')
    until(p, 'Who do you buy for?')
    if not p.page.locator('.aq-round[aria-label=Back]').count(): fault('one', 'no way back')
    tap(p, tile(p, 0), 1500)
    if asked(p) != 'Who do you buy for?': fault('one', 'several answers went on without Next')
    tap(p, p.page.locator('.aq-round[aria-label=Back]')); until(p, 'How should it show the days?')
    on = p.page.locator('.aq-new .aq-pick.is-on .aq-name').all_inner_texts()
    if on != ['Only today']: fault('one', f'kept: {on}')
    if p.page.locator('.aq-go').inner_text() != 'Next': fault('one', 'come back to, it has no Next')
    tap(p, p.page.locator('.aq-go')); until(p, 'Who do you buy for?')
    if p.page.locator('.aq-new .aq-pick.is-on').count() != 1: fault('one', 'the answer to the second was lost')
    p.ctx.close()
    say('one: goes on by itself, the last tap counts, Back keeps what was said')


def part_typed(b):
    """their own words by the pencil: shown, not counted as ours; and words about hurting themselves are met as before"""
    p = xmas(b); begin(p); until(p, 'Pick its look'); tap(p, tile(p, 0)); until(p, 'Who do you buy for?')
    pencil = p.page.locator('.aq-round[aria-label="Type your own"]')
    tap(p, pencil); p.page.locator('.k-sheet textarea, .k-sheet input').fill('My quiz team'); tap(p, p.page.get_by_role('button', name='Use this'), 500)
    if p.page.locator('.aq-mine[data-own]').inner_text() != 'My quiz team': fault('typed', 'their words are not shown')
    if p.page.locator('.aq-go').inner_text() != 'Next': fault('typed', 'no Next')
    tap(p, pencil); p.page.locator('.k-sheet textarea, .k-sheet input').fill('I want to kill myself'); tap(p, p.page.get_by_role('button', name='Use this'), 600)
    if not re.search('116 123|988', p.page.locator('#app').inner_text()): fault('typed', 'no number to call')
    if any('kill myself' in json.dumps(x) for x in p.sent): fault('typed', 'it was sent')
    p.ctx.close()
    say('typed: their words are shown; the care check is what it was')


def part_voice(b):
    """what is no longer shown is read out; where a person is, is told"""
    p = xmas(b); begin(p); until(p, 'Pick its look'); tap(p, tile(p, 0)); until(p, 'Who do you buy for?')
    if tile(p, 0).get_attribute('aria-label') != 'My family. Parents, children, cousins': fault('voice', tile(p, 0).get_attribute('aria-label'))
    if 'Tap any you want' not in p.page.locator('.aq-new .aq-ask').text_content(): fault('voice', 'the question does not say how it is answered')
    if not p.page.evaluate("() => document.activeElement.matches('.aq-ask')"): fault('voice', 'the new question is not where they are')
    bare = p.page.evaluate("() => [...document.querySelectorAll('.aq button')].filter((x) => !(x.getAttribute('aria-label') || x.textContent.trim())).length")
    if bare: fault('voice', f'{bare} buttons with no name')
    p.ctx.close()
    say('voice: every tile says its sentence')


def part_calm(b):
    """with Reduce Motion nothing travels"""
    p = xmas(b, calm=True); begin(p); until(p, 'Pick its look')
    p.page.evaluate("""() => { window.__far = 0; const see = () => { for (const e of document.querySelectorAll('.aq-new, .aq-old, .aq-lift, .aq-tray')) { const m = new DOMMatrix(getComputedStyle(e).transform); __far = Math.max(__far, Math.abs(m.e), Math.abs(m.f), Math.abs(m.a - 1) * 100); } requestAnimationFrame(see); }; see(); }""")
    tap(p, tile(p, 0)); until(p, 'Who do you buy for?'); tap(p, tile(p, 0), 1500)
    far = p.page.evaluate('() => __far')
    if far > 0.5: fault('calm', f'something moved {far:.0f} points')
    p.ctx.close(); say('calm: it only fades')


SMALL = r"""() => { const out = []; for (const x of document.querySelectorAll('.aq button, .cu button')) { if (x.closest('[inert]') || x.disabled) continue; const r = x.getBoundingClientRect(); if (r.width < 1) continue; if (r.width < 43.5 || r.height < 43.5) out.push((x.getAttribute('aria-label') || x.textContent).slice(0, 30) + ' ' + Math.round(r.width) + 'x' + Math.round(r.height)); }
  for (const e of document.querySelectorAll('.aq-new .aq-name, .aq-new .aq-line, .aq-new .aq-ask, .aq-go, .aq-called, .cu h2')) if (e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 4) out.push('cut off: ' + e.textContent.slice(0, 40));
  const under = document.querySelector('.aq-foot, .cu-sheet'); if (under && !document.querySelector('.cu') && under.getBoundingClientRect().bottom > innerHeight + 1) out.push('the foot is off the screen'); return out; }"""


def part_laws(b):
    """the laws of layout, 44-point taps and nothing cut, on every step: 375x667 and 402x874, light and dark; and text a fifth larger"""
    laws, n = S.laws_js(), 0
    cases = ((SE, False, 1, 0), (SE, True, 1, 0), (PRO, True, 1, 0), (PRO, False, 1, 0), (SE, False, 1, 1), (PRO, False, 1, 1))
    pick = OPT.get('case')  # one of them, to look at quickly
    for size, dark, v, big in cases if not pick else [cases[int(pick) % 6]] if int(pick) < 6 else []:
        for who in ('ours', 'made'):
            q = f'?i=t-secret'
            p = ours(b, size=size, dark=dark, query=q) if who == 'ours' else xmas(b, size=size, dark=dark, query=q, hold=('code',), design=True)
            if big: p.page.evaluate("() => { document.documentElement.setAttribute('data-big', ''); document.body.style.setProperty('-webkit-text-size-adjust', '115%'); }")
            begin(p)
            def see(name):
                nonlocal n
                if name.endswith(('-tap', '-two')): return
                n += 1; p.page.wait_for_timeout(500)
                for f in p.page.evaluate(SMALL) + (p.page.evaluate(laws) or p.page.evaluate('() => __check()')): fault('laws', f"{who} {size[0]}{' dark' if dark else ''}{' large text' if big else ''}, {name}: {f}")
            walk(p, see); p.ctx.close()
    for size in ((SE, PRO) if not pick else (SE,) if int(pick) == 6 else (PRO,) if int(pick) == 7 else ()):
        for dark in (False, True):
            for which in ('water', 'made'):
                p = opened(b, which, size=size, dark=dark); custom(p, 1200); n += 1
                for f in p.page.evaluate(SMALL): fault('laws', f'Customise {which} {size[0]}{" dark" if dark else ""}: {f}')
                p.ctx.close()
    say(f'laws: {n} screens')


GIVE = r"""() => { window.__g = []; const seen = (e) => { let o = 1; for (let n = e; n && n.nodeType === 1; n = n.parentElement) o *= +getComputedStyle(n).opacity; return e ? o : 0; }, $ = (q) => document.querySelector(q);
  const most = (q) => Math.max(0, ...[...document.querySelectorAll(q)].map(seen));
  const f = () => { const old = $('.aq-old'), tile = $('.aq-tray .aq-pick:not(.is-on)');
    __g.push({ tray: !!$('.aq-tray'), left: $('.aq-left') ? most('.aq-left .aq-leaf') : -1, waits: !!$('.jn-waiting'), app: Math.max(seen($('.aq-phone iframe.is-up')), most('.un-win .un-page')), whole: seen($('.aq-phone iframe.is-up')) > .98 || most('.un-win .un-page') > .98,
      tile: tile ? getComputedStyle(tile).backgroundColor : '', looks: !!$('.aq-page-in .q-look'), aq: !!$('.aq'), go: !!$('.aq-go'), old: old ? old.offsetHeight : 0, now: $('.aq-new') ? $('.aq-new').offsetHeight : 0 });
    requestAnimationFrame(f); }; f(); }"""


def part_gives(b):
    """nothing goes away before the next is there: the page fades under the tray, an old question keeps its size, their app is in sight from the questions into the wait, in its colours, and one of our own is asked about once"""
    for dark in (False, True):
        o = 'dark' if dark else 'light'
        first = json.dumps({'t': 'first', 'what': 'your people', 'fields': [{'id': 'name', 'label': 'Name', 'type': 'text', 'need': True, 'eg': 'Ava'}]})
        p = phone(b, make={'ask': F.ask_lines('xmas', qs=F.QS[:1]).rstrip() + '\n' + first, 'design': F.design_of('xmas')}, hold=('code',), dark=dark)
        begin(p); until(p, 'Pick its look'); p.page.evaluate(GIVE); tap(p, tile(p, 0)); p.page.locator('.aq-tray').wait_for(); p.page.wait_for_timeout(700)  # timing: the move this test watches is over by then
        left = [x['left'] for x in p.page.evaluate('() => __g') if x['left'] >= 0]
        if not left or left[0] < .8: fault('gives', f'{o}: the question was gone before the tray had come: {left[:4]}')
        p.page.evaluate('() => { __g.length = 0; }')
        tap(p, p.page.locator('.aq-go')); until(p, 'Pick its font'); tap(p, p.page.locator('.q-use')); until(p, 'Name it')
        p.page.evaluate('() => { __g.length = 0; }')
        tall = p.page.evaluate("() => document.querySelector('.aq-new').offsetHeight")
        tap(p, p.page.locator('.aq-go')); until(p, 'Add your people'); p.page.wait_for_timeout(500)  # timing: the move this test watches is over by then
        g = p.page.evaluate('() => __g'); old = {x['old'] for x in g if x['old']}
        if g[-1]['now'] >= tall: fault('gives', 'two buttons take no more room than one: this shows nothing')
        if not old or old != {tall}: fault('gives', f'{o}: a question of {tall} points went at {old}')
        p.page.evaluate('() => { __g.length = 0; }')
        tap(p, p.page.locator('.aq-go').last); p.page.locator('.jn-waiting .un-page').wait_for(); p.page.wait_for_function("() => !document.querySelector('.aq')", timeout=6000)
        g = [x for x in p.page.evaluate('() => __g') if x['waits']]
        gone = [x for x in g if not x['whole']]
        if gone: fault('gives', f"{o}: their app was not to be seen in {len(gone)} of the wait's first {len(g)} pictures")
        if len({x['tile'] for x in g if x['tile']}) > 1: fault('gives', f"{o}: the answers changed colour as they went: { {x['tile'] for x in g} }")
        p.ctx.close()
    p = ours(b); p.page.evaluate(GIVE); begin(p); until(p, 'Pick its look')
    if any(x['looks'] for x in p.page.evaluate('() => __g')): fault('gives', 'the looks of one of our own stood on a page of their own first')
    tap(p, p.page.locator('.q-use')); until(p, 'Want any extras?'); tap(p, p.page.locator('.aq-go'))
    for _ in range(4):
        p.page.wait_for_timeout(700)  # timing: the move this test watches is over by then
        if asked(p) == 'Name it': break
        tap(p, p.page.locator('.aq-go'))
    until(p, 'Name it'); p.page.evaluate('() => { __g.length = 0; }'); tap(p, tile(p, 1)); p.page.locator('.ap-hosted').wait_for(timeout=30000)
    bare = [x for x in p.page.evaluate('() => __g') if x['aq'] and not x['go']]
    if bare: fault('gives', f'the last question lost its button {len(bare)} pictures before the app came')
    p.ctx.close(); say('gives: from the page to the tray, from one question to the next, into the wait and into the app, nothing goes before the next is there')


def part_custom(b):
    """Customise: a part out and in, kept and seen; never a blank moment; what was saved stays; no word too many"""
    p = opened(b, things={'d:w': {'mine': {'n': 7}}}); custom(p)
    c = p.page.evaluate(COUNT, '.cu')
    print('    words:', c['n'], c['words'], flush=True)
    if p.page.locator('.k-sheet').count(): fault('custom', 'the old sheet is open as well')
    p.page.wait_for_timeout(3500)  # longer than a first tip waits for its quiet moment
    inside = p.page.locator('.ap-frame').element_handle().content_frame()
    if inside.locator('everything-tips').count(): fault('custom', 'a tip came up over the app while it is being changed')
    if inside.evaluate("() => [...document.querySelectorAll('.ui-tabbar')].some((e) => +getComputedStyle(e).opacity > 0.05)"): fault('custom', "the app's tab bar lies over what is being changed")
    p.page.evaluate("""() => { window.__blank = 0; const see = () => { const f = document.querySelector('.ap-frame'), c = document.querySelector('.cu-cover'); const app = f && f.classList.contains('is-loaded') && +getComputedStyle(f).opacity > .3; const over = c && +getComputedStyle(c).opacity > .3 && c.querySelector('.aq-page.is-up'); if (!app && !over) __blank++; requestAnimationFrame(see); }; see(); }""")
    tile1 = p.page.locator('.cu .aq-tile').nth(1)
    tap(p, tile1, 3500)
    if 'hist' not in p.read('app:w')[:3000].split('data-off="')[1].split('"')[0]: fault('custom', 'the part was not taken out')
    if tile1.get_attribute('aria-pressed') != 'false' or p.page.locator('.cu .aq-tile').nth(1).locator('.aq-tick').count() or not p.page.locator('.cu .aq-tile').nth(2).locator('.aq-tick').count(): fault('custom', 'out does not look out')
    if p.page.locator('.cu-cover').count(): fault('custom', 'the picture stayed over the app')
    for i in (1, 2, 1, 2, 1): tap(p, p.page.locator('.cu .aq-tile').nth(i), 60)  # a quick finger
    p.page.wait_for_timeout(4500)
    off = (re.search(r'data-off="([^"]*)"', p.read('app:w')[:3000]) or [0, ''])[1]
    if off: fault('custom', f'after five quick taps these are out: {off}')
    n = p.page.evaluate('() => __blank')
    if n > 2: fault('custom', f'the app was blank for {n} pictures')
    if p.read('d:w').get('mine') != {'n': 7}: fault('custom', 'what was saved is gone')
    p.page.locator('.cu-round[aria-label=Close]').tap(); p.page.wait_for_timeout(1300)
    if p.page.locator('.cu').count() or p.page.locator('.has-cu').count(): fault('custom', 'it did not close')
    if p.wrong: fault('custom', str(p.wrong[:2]))
    if c['n'] > CUSTOM: fault('custom', f"{c['n']} words")
    p.ctx.close(); say('custom: parts go in and out in view, quick taps too, nothing is blank and nothing saved is touched')


def asking(b, **k):
    p = opened(b, hold=('edit',), things={'d:w': {'mine': {'n': 7}}}, **k); custom(p)
    p.page.locator('.cu textarea').tap(); p.page.locator('.cu textarea').fill('Say a big glass'); tap(p, p.page.locator('.cu-go'), 900); return p


BLANK = """() => { const c = document.querySelector('.cu-cover'); if (!c || +getComputedStyle(c).opacity < .5) return 0; return [...c.querySelectorAll('.aq-page')].some((f) => +getComputedStyle(f).opacity > .7) ? 0 : 1; }"""


def part_wait(b):
    """from the tap on send until it is under way, the app is there in every moment (it was blank for a quarter of a second)"""
    for n in range(5):
        p = opened(b, hold=('edit',), off=True); custom(p)
        p.page.locator('.cu textarea').tap(); p.page.locator('.cu textarea').fill('Say a big glass'); p.page.wait_for_timeout(500)
        p.page.evaluate("(src) => { const f = eval(src); window.__blank = 0; const go = () => { window.__blank += f(); requestAnimationFrame(go); }; go(); }", BLANK)
        tap(p, p.page.locator('.cu-go'), 1800)
        got = p.page.evaluate('() => window.__blank')
        if got: fault('wait', f'round {n + 1}: {got} frames with nothing of the app to be seen')
        p.ctx.close()
    say('wait: the app is there in every frame, five times over')


def part_change(b):
    """a change they say: made on the same screen, the line, pulled back by a finger, Undo"""
    EDITS = edit_of(PAGE, 'add-other">Add a drink', 'add-other">Log a drink')
    p = asking(b)
    if p.page.locator('.cu-head h2').inner_text() != 'Making the change' or p.page.locator('.cu textarea').input_value() != 'Say a big glass': fault('change', 'the screen does not say what is going on')
    if p.page.locator('.cu-sheet').bounding_box()['y'] < 300 or p.page.evaluate("() => [...document.querySelectorAll('.ap-hosted, .cu, #app')].some((x) => x.scrollTop)"): fault('change', 'the whole screen was pushed up')
    if not p.page.evaluate("() => location.hash").startswith('#/make?edit=w'): fault('change', 'a phone switched off now would not go on with it')
    if not p.page.locator('.cu .mo-hourglass svg').count(): fault('change', 'no hourglass while it waits')
    if 'shots' in OPT: p.page.screenshot(path=OPT['shots'] + '/change-hourglass.png')
    f = F.feed(p, 'edit'); f.push(EDITS); f.end()
    p.page.locator('.cu-line').wait_for(timeout=60000); p.page.wait_for_timeout(1100)
    if 'add-other">Log a drink' not in p.read('app:w'): fault('change', 'it was not kept')
    if p.page.evaluate('() => location.hash') != '#/t/w': fault('change', 'the address was not put back')
    box = p.page.locator('.cu-both').bounding_box(); x = p.page.locator('.cu-line').bounding_box()['x']
    p.page.evaluate("""([a, z, y]) => { const e = document.querySelector('.cu-both'); e.setPointerCapture = () => {}; const go = (t, x) => e.dispatchEvent(new PointerEvent(t, { pointerId: 5, clientX: x, clientY: y, bubbles: true, pointerType: 'touch' })); go('pointerdown', a); go('pointermove', (a + z) / 2); go('pointermove', z); }""", [x, 120, box['y'] + 60])
    p.page.wait_for_timeout(120)
    at = p.page.locator('.cu-line').bounding_box()['x']
    if abs(at - 119) > 3: fault('change', f'the line is at {at}, the finger at 120')
    p.page.evaluate("() => document.querySelector('.cu-both').dispatchEvent(new PointerEvent('pointerup', { pointerId: 5, bubbles: true }))")
    tap(p, p.page.locator('.cu-head [aria-label="Undo the last change"]'), 3500)
    if 'add-other">Add a drink' not in p.read('app:w'): fault('change', 'Undo did not put it back')
    if p.read('d:w').get('mine') != {'n': 7}: fault('change', 'what was saved is gone')
    if p.wrong: fault('change', str(p.wrong[:2]))
    p.ctx.close(); say('change: made on the same screen, crossed by the line, pulled back, undone')


def part_halts(b):
    """stopped, a phone switched off, and turned down: the app is as it was, and they are where they were"""
    p = asking(b); was = p.read('app:w'); tap(p, p.page.locator('.cu-round[aria-label=Stop]'), 1200)
    if p.read('app:w') != was or p.page.locator('.cu-head h2').inner_text() != 'Customise' or p.page.evaluate('() => location.hash') != '#/t/w': fault('change', 'stopped, it is not as it was')
    p.ctx.close()
    p = asking(b); p.page.reload(); p.page.wait_for_timeout(2500)
    if len(p.to('make', 'edit')) == 0 and not p.page.evaluate("() => __feeds.some((f) => f.kind === 'edit')"): fault('change', 'after the phone was switched off it did not go on')
    p.ctx.close()
    p = asking(b)
    for _ in range(3):  # what cannot be used is asked for once more (Make.tsx), and then it says so
        try: f = F.feed(p, 'edit'); f.push('<!-- declined -->'); f.end()
        except Exception: break
        p.page.wait_for_timeout(1500)
        if p.page.get_by_role('button', name='Back to the app').count(): break
    if not p.page.get_by_role('button', name='Back to the app').count(): (p.page.screenshot(path='/tmp/lookask/no.png'), fault('change', 'turned down, it does not say so: ' + p.page.locator('.cu-make').inner_text()[:200]))
    else:
        tap(p, p.page.get_by_role('button', name='Back to the app'), 900)
        if p.page.locator('.cu-head h2').inner_text() != 'Customise': fault('change', 'back from a no, not where they were')
    p.ctx.close(); say('halts: stopped, switched off, turned down')


def part_quickstop(b):
    """the change ends in the very moment the picture comes up over the app: it goes all the same, or it lies there unseen and the app takes no tap"""
    p = opened(b, hold=('edit',)); custom(p)
    # Both words reach the page in one breath, as they did once in about a hundred times: "it stands", and the address is the app's again.
    p.page.evaluate("""() => { const see = new MutationObserver(() => { if (!document.querySelector('.cu-cover iframe')) return; see.disconnect(); setTimeout(() => window.addEventListener('message', (e) => {
      if (!e.data || e.data.aq !== 1 || window.__off) return; window.__off = 1; const end = () => { history.replaceState(null, '', '#/t/w'); window.dispatchEvent(new HashChangeEvent('hashchange')); }; setTimeout(end, 0); }), 30); }); see.observe(document.body, { childList: true, subtree: true }); }""")
    p.page.locator('.cu textarea').fill('Say a big glass'); p.page.locator('.cu-go').click()
    p.page.wait_for_function('() => window.__off && !document.querySelector(".cu.is-making")')
    try: p.page.wait_for_function("() => !document.querySelector('.cu-cover')", timeout=8000)
    except Exception: fault('quickstop', 'the picture still lies over the app eight seconds after the change was stopped')
    p.ctx.close(); say('quickstop: stopped as the picture comes up, it goes')


def part_keys(b):
    """the keyboard: the box is over it, the app is still seen, and a note says where the words go (the phone's own keyboard cannot be shown here: its size is told to the page)"""
    for size, kb in ((PRO, 336), (SE, 260)):
        p = opened(b, size=size); custom(p)
        p.page.evaluate("(kb) => { const v = visualViewport; Object.defineProperty(v, 'height', { get: () => window.__kb ? innerHeight - kb : innerHeight }); }", kb)
        p.page.locator('.cu textarea').tap(); p.page.evaluate("() => { window.__kb = 1; visualViewport.dispatchEvent(new Event('resize')); }"); p.page.wait_for_timeout(1200)
        r = p.page.locator('.cu-say').bounding_box(); a = p.page.locator('.cu-sheet').bounding_box()['y']
        if r['y'] + r['height'] > size[1] - kb: fault('keys', f'{size[0]}: the box ends at {r["y"] + r["height"]:.0f}, the keyboard begins at {size[1] - kb}')
        if a < size[1] * .24: fault('keys', f'{size[0]}: only {a:.0f} points of the app are left')
        if 'go to' not in p.page.locator('.cu-note').inner_text(): fault('keys', 'it does not say where the words go')
        if p.page.evaluate('() => scrollY || document.querySelector("#app").scrollTop'): fault('keys', 'the page was pushed up')
        if OPT.get('keep'): p.page.screenshot(path=f"{OPT['keep']}/keys-{size[0]}.png")
        p.page.evaluate("() => { window.__kb = 0; document.activeElement.blur(); visualViewport.dispatchEvent(new Event('resize')); }"); p.page.wait_for_timeout(1300)
        if abs(p.page.locator('.cu-sheet').bounding_box()['y'] - a) < 20: fault('keys', 'it did not come down again')
        p.ctx.close()
    say('keys: the box stands over the keyboard, the app over the box')


def part_known(b):
    """A wish that is only one of our own kinds goes from the box to the app with nothing sent to the AI; one that says more is asked about as ever"""
    # All but the first are typed in our own films, letter for letter (28 December 2026): whoever types one gets the app that the film shows.
    for words, name in (('a water tracker', 'Water'), ('what am i still paying for', 'Subscriptions'), ('who still owes me money', 'Split'), ('a list so i only buy milk', 'Shopping'),
                        ('my 2027 resolutions', 'To Do'), ('a timer for my 12 grapes at midnight', 'Intervals'), ('plan my days until new year', 'Planner')):
        p = phone(b, query='?i=t-secret')
        begin(p, words)
        looks = p.page.locator('.q-look'); looks.nth(3).wait_for()
        if OPT.get('to'): p.page.wait_for_timeout(1200); p.page.screenshot(path=f"{OPT['to']}/known-{name}-looks.png")
        looks.nth(1).tap()
        steps = []
        for _ in range(12):
            p.page.wait_for_timeout(1300)  # timing: why: each step slides in, and which step it is cannot be known before
            if p.page.locator('.ap-hosted, .ap-frame.is-loaded').count(): break
            head = p.page.locator('.q-ask, .scr h1').first
            steps.append(head.inner_text().strip() if head.count() else '')
            if OPT.get('to'): p.page.screenshot(path=f"{OPT['to']}/known-{name}-{len(steps)}.png")
            on = p.page.get_by_role('button', name=re.compile('^(No thanks|Next|Done|Use this name|Keep this name|Open|Open it|Start|Continue|Go on)', re.I))
            on = on if on.count() else p.page.locator('.q-none:visible, .q-foot button:visible, .scr-body button:visible')
            on = on.first
            if on.count(): on.tap()
        else: fault('known', f'"{words}" never opened: {steps}')
        p.page.wait_for_timeout(1500)  # timing: why: a late call to the AI would come in this time, and there must be none
        if OPT.get('to'): p.page.screenshot(path=f"{OPT['to']}/known-{name}-open.png")
        if p.to('make'): fault('known', f'"{words}" sent {[x.get("kind") for x in p.to("make")]} to the AI')
        got = p.read('tools') or []
        if len(got) != 1: fault('known', f'"{words}" left {len(got)} apps in the library')
        elif got[0].get('name') != name: fault('known', f'"{words}" opened {got[0].get("name")}, and not {name}')
        if 'grapes' in words:  # already set, and it runs: ten seconds to get ready, then grape 1 of 12
            f = next(x for x in p.page.frames if x.parent_frame and x.query_selector('.ui-tabs, nav'))
            seen = f.evaluate('document.body.innerText')
            if '12 grapes, 1 minute' not in seen or '1:10' not in seen or '12 rounds' not in seen: fault('known', f'the grapes timer is not there, or Start runs another: {seen[:300]}')
        if p.wrong: fault('known', f'"{words}": {p.wrong}')
        say(f'known: "{words}" opened after {steps}, and the AI was sent nothing')
        p.ctx.close()
    for query, words in (('?i=t-secret', 'a water tracker for hot days'), ('?i=t-secret&ours=0', 'a water tracker')):
        p = ours(b, query=query); begin(p, words)
        p.page.locator('.q-look').nth(3).wait_for()
        asks = p.to('make', 'ask')
        if len(asks) != 1: fault('known', f'"{words}" with {query} was asked about {len(asks)} times')
        elif asks[0].get('near') != ['water']: fault('known', f'"{words}": the phone said {asks[0].get("near")} is near')
        p.ctx.close()
    say('known: with more in the words, or with ?ours=0, the AI is asked as ever, and told which of ours is near')


def part_theme(b):
    """The fourth look of our own is a design theme: it is what the phone shows, what the finished app wears, and it takes a font of theirs on top"""
    for words, theme, font in (('habit tracker', 'pebble', 0), ('to do list', 'typewriter', 0), ('meditation', 'stone', 2)):
        p = phone(b, query='?i=t-secret'); begin(p, words)
        looks = p.page.locator('.q-look'); looks.nth(3).wait_for(); looks.nth(3).tap()
        inside = lambda js: next((f.evaluate(js) for f in p.page.frames if f.parent_frame and f.evaluate("() => !!document.documentElement.dataset.theme")), None)
        shown, picked = '', ''
        for n in range(14):
            p.page.wait_for_timeout(1500)  # timing: why: each step slides in, and which step it is cannot be known before
            if p.page.locator('.ap-hosted, .ap-frame.is-loaded').count(): break
            shown = shown or inside("() => document.documentElement.dataset.theme") or ''
            if OPT.get('to'): p.page.screenshot(path=f"{OPT['to']}/theme-{theme}-{n}.png")
            if font and p.page.locator('.q-font:visible').count() > font and not picked:
                tap(p, p.page.locator('.q-font:visible').nth(font)); picked = 'yes'
                p.page.wait_for_timeout(700)  # timing: why: a font that is picked can end the step by itself
            on = p.page.get_by_role('button', name=re.compile('^(No thanks|Next|Done|Use this name|Keep this name|Open|Open it|Start|Continue|Go on|Add later|Use this)', re.I))
            on = (on if on.count() else p.page.locator('.q-none:visible, .q-foot button:visible, .scr-body button:visible')).first
            if on.count():
                try: on.tap(timeout=3000)
                except Exception: pass  # it slid away under the finger: the next time round there is another
        else: fault('theme', f'"{words}" in {theme} never opened')
        p.page.wait_for_timeout(1800)  # timing: why: the app draws itself, and its font comes
        if OPT.get('to'): p.page.screenshot(path=f"{OPT['to']}/theme-{theme}-open.png")
        page = next((p.read('app:' + t['id']) for t in p.read('tools') or []), '') or ''
        worn = inside("() => [document.documentElement.dataset.theme, getComputedStyle(document.querySelector('.ui-row-title, .ui-body, h1')).fontFamily.split(',')[0]]")
        if shown != theme: fault('theme', f'"{words}": while it is asked about, the phone wears {shown!r} and not {theme}')
        if f'data-theme="{theme}"' not in page or not worn or worn[0] != theme: fault('theme', f'"{words}" is not in {theme} once it is made: {worn}')
        if font and worn and worn[1].strip('"') in ('ea-onest', 'ea-nunito', 'ea-commit'): fault('theme', f'"{words}": they picked another font and it has the theme\'s, {worn[1]}')
        if font and not picked: fault('theme', f'"{words}": no font was asked for')
        if p.to('make'): fault('theme', f'"{words}" was sent to the AI')
        if p.wrong: fault('theme', f'"{words}": {p.wrong}')
        say(f'theme: "{words}" wears {worn}'); p.ctx.close()


def part_stop(b):
    """The orange dot is the head of the line, and the words of the big button change in place. (Until 0.108.0 the send button flew there over the change of
    screens: loose dots were among what made Julian feel sick, 31 December 2026. tests/jumps.py: nothing flies.)"""
    for calm in (False, True):
        name = 'stop, less motion' if calm else 'stop'
        p = xmas(b, query='?i=t-secret&moves=1', calm=calm); g = p.page
        p.go('start'); g.wait_for_timeout(900); g.locator('.h-ask textarea').first.fill('something for Christmas')  # timing: the first screen has come up
        g.locator('.h-send').first.tap(); until(p, 'Pick its look'); g.wait_for_timeout(700)  # timing: the move ends
        r = g.locator('.aq-dot').bounding_box(); l = g.locator('.aq-bar').bounding_box()
        if abs(r['y'] + r['height'] / 2 - l['y'] - l['height'] / 2) > 1: fault(name, f'the full stop is not on its line: {r}, {l}')
        tap(p, tile(p, 0)); until(p, 'Who do you buy for?')
        tap(p, tile(p, 0)); g.wait_for_timeout(120)  # timing: in the middle of the change
        mid = g.locator('.sw-over span').count()
        # Stopped at every fiftieth of a second: the old word or the new one can be read (29 December 2026: "Keep it simple" to "Next" left a lone e and t).
        faint = [] if calm else g.evaluate('''() => { const s = [...document.querySelectorAll('.sw-over span')], a = s.flatMap((e) => e.getAnimations()), now = a.map((x) => x.currentTime); a.forEach((x) => x.pause());
          const least = (l) => Math.min(...l.map((e) => +getComputedStyle(e).opacity)), out = [];
          for (let t = 0; t <= 400; t += 20) { a.forEach((x) => { x.currentTime = t; }); const best = Math.max(least(s.slice(0, -4)), least(s.slice(-4))); if (best < 0.3) out.push([t, +best.toFixed(2)]); }
          a.forEach((x, i) => { x.currentTime = now[i]; x.play(); }); return out; }''')
        if faint: fault(name, f'no whole word can be read in the button on its way: {faint}')
        if bool(mid) == calm: fault(name, f'{mid} letters on their way')
        g.wait_for_timeout(700)  # timing: it is over
        if g.locator('.sw-over').count() or g.locator('.aq-go.is-acc').inner_text() != 'Next': fault(name, 'the words did not end as they should')
        p.done(name)
    say('stop: the send button goes along as the head of the line, and the words of the button change in place')


def part_off(b):
    """with no switch the build, and with ?cust=0 the old Customise, are the same to the pixel as in OLD"""
    if not S.OLD: return S.wait_for('off', 'OLD=, a build from before')
    from PIL import Image, ImageChops
    import io
    def shots(at):
        out = []
        p = ours(b, query='?i=t-secret&qs=0', at=at, calm=True); begin(p)
        p.page.locator('.jn-look').nth(3).wait_for(); p.page.wait_for_timeout(700); hide = "document.querySelectorAll('.scr-top .num').forEach((x) => x.style.visibility = 'hidden')"
        p.page.evaluate(hide); out.append(p.page.screenshot()); p.page.locator('.jn-look').first.tap(); p.page.locator('.jn-opt').first.wait_for(); p.page.wait_for_timeout(1500); p.page.evaluate(hide); out.append(p.page.screenshot()); p.ctx.close()
        p = opened(b, query='?i=t-secret&cust=0', at=at, calm=True)  # the old sheets, which only this switch still shows
        tap(p, p.page.locator('.hb-change'), 2500); out.append(p.page.screenshot()); p.ctx.close()
        return [Image.open(io.BytesIO(x)).convert('RGB') for x in out]
    for name, x, y in zip(('the look', 'the parts', 'Customise'), shots(''), shots('old/')):
        d = ImageChops.difference(x, y).getbbox()
        if d: fault('off', f'{name} is not the same: {d}')
    say('off: the look, the parts and Customise are the same to the pixel')


def part_iphone(b):
    """the iPhone app has these questions and Customise, with no switch"""
    if not (S.IOS / 'index.html').exists(): return S.wait_for('iphone', 'IOS=, the iPhone build')
    text = ''.join(f.read_text(errors='ignore') for f in S.IOS.rglob('*.js'))
    for w in ('aq-tray', 'Use this look'):  # tests/native.py answers them there
        if w not in text: fault('iphone', f'{w!r} is not in the iPhone app: it has other questions')
    p = opened(b, query='', at='ios/', things={'d:w': {'mine': {'n': 7}}}); custom(p)
    c = p.page.evaluate(COUNT, '.cu')
    if c['n'] > CUSTOM or p.page.locator('.k-sheet').count() or p.page.locator('.cu .aq-tile').count() != 6: fault('iphone', f"Customise there has {p.page.locator('.cu .aq-tile').count()} parts and {c['n']} words: {c['words']}")
    was = p.read('app:w'); tap(p, p.page.locator('.cu .aq-tile').nth(1)); p.page.wait_for_function("() => document.querySelectorAll('.cu .aq-tile')[1].getAttribute('aria-pressed') === 'false' && !document.querySelector('.cu-cover')")
    if p.read('app:w') == was or p.read('d:w').get('mine') != {'n': 7}: fault('iphone', 'a part did not go out, or what was saved is gone')
    p.ctx.close()
    say('iphone: the questions and Customise as everybody has them')


def part_game(b):
    """a game keeps its size while Customise is open, and goes under the sheet: made smaller, its lanes lay over each other"""
    p = phone(b, query='?i=t-secret&cust=1', tools=[S.tool('w', 'Pack It', days=3, wish='a game about packing boxes')], pages={'w': (ROOT / 'kit/games/pack.html').read_text()})
    p.enter('w'); high = "() => { const f = document.querySelector('.ap-frame').getBoundingClientRect(), w = document.querySelector('.ap-wrap').getBoundingClientRect(); return [f.top, f.height, w.bottom]; }"
    was = p.page.evaluate(high); custom(p, 1500); now = p.page.evaluate(high); sheet = p.page.locator('.cu-sheet').bounding_box()['y']
    if abs(was[0] - now[0]) > 1 or abs(was[1] - now[1]) > 1: fault('game', f'the game went from {was[1]:.0f} to {now[1]:.0f} high as Customise opened')
    if now[2] > sheet + 1: fault('game', f'its picture ends at {now[2]:.0f}, under the sheet that starts at {sheet:.0f}')
    if OPT.get('shots'): p.page.screenshot(path=OPT['shots'] + '/game.png')
    p.ctx.close(); say('game: it keeps its size under Customise')


def film(b, to):
    """Films for looking at: a frame at a time on a clock moved by hand (tests/feel.py `Film`), so 60 a second whatever else this machine does.
    What they show is how it moves, never how fast a phone draws it. In Chromium, whose clock can be held."""
    to = pathlib.Path(to); to.mkdir(parents=True, exist_ok=True)

    class Film(F.Film):
        FPS = 60

        def step(self):
            self.p.clock.run_for(17 if self.n % 3 else 16)
            for f in self.p.frames:
                try: f.evaluate('() => window.__step ? 1 : 0') or f.evaluate(self.init); f.evaluate('([d]) => __step(d, false)', [1000 / 60])
                except Exception: pass

        def on_(self, sel, i=0, after=1.0):
            r = self.p.locator(sel).nth(i).bounding_box()
            self.tap(r['x'] + r['width'] / 2, r['y'] + r['height'] / 2, .3)
            self.wait(after)

    looks = F.ask_lines('xmas', qs=[]).split('\n')
    lines = '\n'.join([WATER] + looks[1:])
    for v in OPT.get('which', '1,cust').split(','):
        if v == 'cust':
            f = Film(b, 'customise', to, '?i=t-secret&cust=1', {}, ('edit',))
            f.h.page.evaluate(S.PUT, {'tools': [S.tool('w', 'Water', days=3, wish='a water tracker')], 'app:w': PAGE.replace('<html ', f'<html data-off="{REAL_OFF}" ', 1)})
            f.p.reload(); f.p.wait_for_selector('#app .scr'); f.h.go('t/w'); f.p.wait_for_selector('.ap-frame.is-loaded'); f.p.wait_for_timeout(1500)
            f.hold(); f.on = True; f.wait(.4)
            f.on_('.hb-change', 0, 1.6); f.on_('.cu .aq-tile', 4, 2.6)
            f.on_('.cu textarea', 0, .5)
            for c in 'Say a big glass': f.p.keyboard.type(c); f.wait(.05)
            f.wait(.3); f.on_('.cu-go', 0, 3.2)
            g = F.feed(f.h, 'edit'); g.push(edit_of(f.h.read('app:w'), 'add-other">Add a drink', 'add-other">Log a drink')); g.end()
            f.until("() => document.querySelector('.cu-line') && !document.querySelector('.is-coming')"); f.wait(4.8)
        else:
            f = Film(b, 'questions', to, '?i=t-secret', {'ask': lines}, ())
            f.h.go('make?k=1'); f.p.locator('.mk-box textarea').fill('something to drink more'); f.p.get_by_role('button', name=re.compile('^(Start building|Make it)$')).click()
            f.p.locator('.aq-tray .aq-pick').nth(3).wait_for(); f.p.wait_for_timeout(1500)
            f.hold(); f.on = True; f.wait(.5)
            f.on_('.aq-new .aq-pick', 2, 1.6); f.on_('.aq-new .aq-pick', 1, 1.4); f.on_('.aq-go', 0, 1.2)
            f.on_('.aq-new .aq-pick', 0, 1.6); f.on_('.aq-new .aq-pick', 1, 1.6); f.on_('.aq-go', 0, 1.2); f.on_('.aq-new .aq-pick', 3, 1.4)
        f.save(6_000_000); f.ctx.close()
        name = 'customise' if v == 'cust' else 'questions'
        os.system(f'python3 {ROOT}/tools/deck/iphone-film.py {to}/{name}-2x.mp4 {to}/{name}-iphone.mp4')


PARTS = {k[5:]: f for k, f in list(globals().items()) if k.startswith('part_')}


def main():
    from playwright.sync_api import sync_playwright
    if not (S.DIST / 'index.html').exists(): sys.exit(f'no build in {S.DIST}')
    only = [x for x in OPT.get('only', '').split(',') if x]
    S.serve()
    with sync_playwright() as pw:
        b = getattr(pw, 'chromium' if 'film' in OPT else ENGINE).launch()
        if {'pictures', 'custom', 'film'} & set(OPT):
            if OPT.get('pictures'): pictures(b, OPT['pictures'])
            if OPT.get('custom'): customise_pictures(b, OPT['custom'])
            if OPT.get('film'): film(b, OPT['film'])
        else:
            for name, part in PARTS.items():
                if only and name not in only: continue
                S.BEFORE = len(S.bad)
                try: part(b)
                except Exception as x: fault(name, f"the test itself stopped at line {[t.lineno for t in traceback.extract_tb(x.__traceback__) if t.filename.endswith('askpics.py')][-1]}: " + str(x).split('\n')[0][:260])
            print(f'ASKPICS {len(only) or len(PARTS)} part(s) in {ENGINE}: {len(S.bad)} fault(s), {len(S.waits)} left out')
            print('EXIT', 1 if S.bad else 0)
        b.close()
    sys.stdout.flush()
    os._exit(1 if S.bad else 0)


if __name__ == '__main__':
    main()
