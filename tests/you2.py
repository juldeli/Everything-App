#!/usr/bin/env python3
"""The new You, matched to a real one (23 December 2026, src/screens/You2.tsx): ?you=1 to Cash App's account screen, ?you=2 to the side
screen of Apple's Journal. The first is everybody's since 24 December 2026; ?you=0 is the one before, on the web link.

  npm run build && python3 tests/you2.py          every part, in the iPhone's engine and in Chrome (about four minutes)
  python3 tests/you2.py --only=rows,pull          parts: off rows measure touch pull pages covers count sizes fps
  python3 tests/you2.py --engine=chromium         one engine
  python3 tests/you2.py --only=sizes --quick      two sizes, light, as it comes and with larger text
  python3 tests/you2.py --shots=DIR               pictures of every state it looks at
  DIST=/some/dist PORT=9491 python3 tests/you2.py  another build
  IOS=/some/dist-ios                              also looks which of them is in the iPhone app

  off      with no switch You is the new one, and the file of the one before is never fetched; the iPhone app has the new one only
  rows     every row, switch and sentence of today's You, word for word and in its order, in both versions, in the App Store version and on
           the web link, grown up, under 13 and with plans; each switch, page, link and sheet does what it does today
  measure  ours beside theirs, piece by piece: each within two points, or it says why not (THEIRS, below)
  touch    a finger is answered in the frame it lands; everything that can be tapped is 44 points or more and has a name
  pull     the sheet goes down with a finger, gives less the further it goes, springs back, and is caught again on its way; a scroll is not a
           pull
  pages    a page inside comes in from the right, follows a finger out from anywhere on it, goes back if it is let go early, and the address
           and the browser's Back agree with it; less motion: it fades in its place
  count    the number rolls up once, and again only when there are more apps
  sizes    the laws of layout at three sizes, light and dark, and with larger text; nothing cut, nothing sideways, the last row reached
  fps      the moves change nothing but transform and opacity; and how long their frames took here
"""
import datetime, io, json, os, pathlib, re, sys, time

os.environ.setdefault('PORT', '9491')
OPT = dict(a[2:].split('=', 1) if '=' in a else (a[2:], '1') for a in sys.argv[1:] if a.startswith('--'))
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import ready  # noqa: E402  (a phone with a clean store, every outside address blocked, and a small server)
import laws as L  # noqa: E402

ROOT, BASE = ready.ROOT, ready.BASE
SHOTS = OPT.get('shots')
ONLY = [x for x in OPT.get('only', '').split(',') if x]
bad = []
ENGINE = ''

# Width, height, and what the clock and the bar at the foot take.
SE, MID, PRO, MAX, PLUS = (375, 667, 20, 0), (393, 852, 59, 34), (402, 874, 62, 34), (440, 956, 62, 34), (430, 932, 59, 34)
SETTINGS = {'age': 'adult', 'seen': True, 'invite': 'app-ios', 'track': False, 'help': 'no', 'share': 'no', 'sound': False}


def no(what):
    bad.append(what)
    print('  NO ', ENGINE, what, flush=True)


def yes(ok, what):
    if not ok: no(what)
    return ok


def const(file, name):
    return re.search(r'\b' + name + r"\b[^=\n]*= '([^']*)'", (ROOT / file).read_text()).group(1)


USED = datetime.datetime(2026, 12, 15, 9, 41)  # the day the entries of tests/lib2.py's apps are of


def used(b, *kinds, last=None):
    """These apps as somebody has them after a while, with what is in them saved as they save it (seeds in tests/lib2.py). For Phone(..., clock=USED)."""
    s = library(*kinds, last=last, demo=False)
    keep = json.load(open('/tmp/lib2-seeds.json')) if os.path.exists('/tmp/lib2-seeds.json') else {}
    for i, t in enumerate(s['tools']):
        t['made'] = int(USED.timestamp() * 1000) - (3 + len(kinds) - i) * 3600000
        s['d:' + t['id']] = keep.get(kinds[i], {})
    return s


def library(*kinds, last=None, demo=True, days=0):
    """These ready-made apps, each with a week of somebody's entries in it. The last named was made last."""
    out = {'settings': SETTINGS, 'tools': [], 'terms-ok': {'v': const('src/lib/terms.ts', 'TERMS_VERSION'), 'at': 1}, 'ai-ok-3': True, 'ai-ok-2': True}
    now = int(time.time() * 1000)
    for i, m in enumerate(kinds):
        page = (ROOT / f'kit/out/{m}{"-demo" if demo else ""}.html').read_text()
        name = re.search(r'NAME\s*:\s*([^\n]*)', page).group(1).strip()
        # These have the kit written into them, as no saved app has, and the kit speaks of a PIN: no picture is kept of an app that can be locked
        # (LOCKS in src/lib/still.ts). One of the few that can be is seeded with its own words.
        if m != 'journal': page = re.sub(r'\bPINs?\b|\bpasscode\b', 'code', page.replace('host.cover', 'host.kover'))
        out['tools'].append({'v': 1, 'id': f'y{i}{m}', 'def': 'app', 'name': name, 'look': {'hue': 'leaf', 'mode': 'auto', 'emoji': '\u2728', 'shape': 1}, 'made': now - (days * 86400000 if i == 0 else 0) - (len(kinds) - i) * 60000, 'a': {}, 'o': {}, 'cfg': {'kind': 'app', 'wish': 'a ' + name.lower()}})
        out[f'app:y{i}{m}'] = page
        out[f'app-tour:y{i}{m}'] = ['off']
        if m == last: out['last-open'] = f'y{i}{m}'
    return out


FOUR = ('habits', 'journal', 'flashcards', 'water')

ROOM = """([t, b]) => { const put = () => { const s = document.createElement('style'); s.textContent = `:root{--st:${t}px !important;--sb:${b}px !important}`; (document.head || document.documentElement).append(s); };
  if (document.documentElement) put(); else new MutationObserver((_, o) => { if (document.documentElement) { o.disconnect(); put(); } }).observe(document, { childList: true }); }"""


class Phone(ready.Phone):
    """One iPhone, with fingers, that does not say it is driven by a test: so everything moves as it does for a person."""

    def __init__(self, browser, size=PRO, dark=False, address='?i=test-link&apple=1&you=1#/you', seed=None, calm=False, film=None, clock=None):
        w, h, top, foot = size
        self.w, self.h, self.size = w, h, size
        self.ping, self.make, self.asked, self.held, self.wrong = 'on', 'down', [], [], []
        self.ctx = browser.new_context(viewport={'width': w, 'height': h}, color_scheme='dark' if dark else 'light', device_scale_factor=2, has_touch=True, is_mobile=True, reduced_motion='reduce' if calm else 'no-preference', locale='en-GB', **({'record_video_dir': film, 'record_video_size': {'width': w, 'height': h}} if film else {}))
        self.ctx.add_init_script("Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => undefined });")
        self.ctx.add_init_script(f'({ROOM})([{top}, {foot}])')
        self.ctx.route(re.compile(r'^(?!' + re.escape(BASE) + ')'), self.outside)
        self.ctx.route(BASE + 'seed', lambda r: r.fulfill(status=200, content_type='text/html', body='<!doctype html><title>seed</title>'))
        self.page = self.ctx.new_page()
        self.page.set_default_timeout(9000)
        if clock: self.page.clock.install(time=clock)
        self.page.on('pageerror', lambda e: self.wrong.append(str(e)[:200]))
        self.got = []
        self.page.on('request', lambda r: self.got.append(r.url))
        if seed: self.put(seed)
        self.at = BASE
        self.page.goto(BASE + address)

    def js(self, code, arg=None):
        return self.page.evaluate(code, arg)

    def wait(self, sel, ms=9000):
        try:
            self.page.wait_for_selector(sel, timeout=ms)
            return True
        except Exception:
            return no(f'{sel} never came') or False

    def quiet(self, ms=0):
        """Until nothing of ours moves, and the picture in the card is up."""
        if ms: self.page.wait_for_timeout(ms)
        try: self.page.wait_for_function("() => !document.documentElement.dataset.vt && !document.getAnimations().some((a) => a.playState === 'running')", timeout=7000)
        except Exception: no('something never came to rest: ' + str(self.js("() => document.getAnimations().filter((a) => a.playState === 'running').map((a) => (a.animationName || '') + ' ' + (a.effect.target?.className || '')).slice(0, 4)")))
        self.page.wait_for_timeout(320)

    def via(self):
        """To You from the library, as everybody comes: the library has taken a picture of every app by then."""
        self.wait('.h-lib2 .h-ban')
        ask = "() => new Promise((ok) => { const q = indexedDB.open('everything-stills'); q.onerror = () => ok(-1); q.onsuccess = () => { const d = q.result; if (!d.objectStoreNames.contains('stills')) return d.close(), ok(0); const g = d.transaction('stills').objectStore('stills').count(); g.onsuccess = () => { d.close(); ok(g.result); }; }; })"
        want, t = self.js("() => document.querySelectorAll('.h-lib2 .h-ban').length"), time.time()
        while self.js(ask) < min(want, 2) and time.time() - t < 15: self.page.wait_for_timeout(200)  # the first ones first, and those off a small screen not at all
        if time.time() - t >= 15: no('the library never took its pictures')
        self.page.wait_for_timeout(250)
        self.page.locator('[aria-label="You and settings"]').first.tap()
        self.wait('.y2-row')
        self.quiet(200)

    def finger(self, kind, x, y, sel=None):
        """One touch event, as the phone sends it: down, move or up. The element is the one that was touched, all the way."""
        return self.js("""([k, x, y, sel]) => {
          if (k === 'down') window.__on = sel ? document.querySelector(sel) : document.elementFromPoint(x, y);
          const t = window.__on; if (!t) return null;
          const touch = { identifier: 1, target: t, clientX: x, clientY: y, pageX: x, pageY: y, screenX: x, screenY: y, radiusX: 10, radiusY: 10, force: 1 };
          let ev;
          const type = { down: 'touchstart', move: 'touchmove', up: 'touchend', lost: 'touchcancel' }[k];
          const over = k === 'up' || k === 'lost';
          try { const o = new Touch(touch); ev = new TouchEvent(type, { bubbles: true, cancelable: true, composed: true, touches: over ? [] : [o], targetTouches: over ? [] : [o], changedTouches: [o] }); }
          catch (e) { ev = new Event(type, { bubbles: true, cancelable: true, composed: true }); const l = [touch]; Object.defineProperties(ev, { touches: { value: over ? [] : l }, targetTouches: { value: over ? [] : l }, changedTouches: { value: l } }); }
          t.dispatchEvent(ev);
          return { stopped: ev.defaultPrevented, on: t.className && String(t.className).slice(0, 40) };
        }""", [kind, x, y, sel])

    def drag(self, path, hold=False, step=16):
        """A finger down at the first place and along the others, a frame at a time."""
        self.finger('down', *path[0])
        out = []
        for a, b in zip(path, path[1:]):
            n = max(1, round(max(abs(b[0] - a[0]), abs(b[1] - a[1])) / 12))
            for i in range(1, n + 1):
                out.append(self.finger('move', a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n))
                self.page.wait_for_timeout(step)
        if not hold: self.finger('up', *path[-1])
        return out

    def shot(self, name):
        if not SHOTS: return
        os.makedirs(SHOTS, exist_ok=True)
        self.page.screenshot(path=os.path.join(SHOTS, name + '.png'))


Y = "() => { const s = document.querySelector('.y2-sheet, .y2-all'); return new DOMMatrixReadOnly(getComputedStyle(s).transform).m42; }"
X = "() => { const s = document.querySelector('.y2-in'); return s ? new DOMMatrixReadOnly(getComputedStyle(s).transform).m41 / innerWidth : null; }"

# ---------------------------------------------------------------- off

def part_off(b):
    p = Phone(b, address='?i=test-link#/you', seed=library(*FOUR))
    p.wait('.y2.is-1'); p.page.wait_for_timeout(500)
    yes(not p.js("() => !!document.querySelector('.scr.you')"), 'the You from before is there with no switch')
    yes(not [u for u in p.got if re.search(r'/You-', u)], f'with no switch the file of the one before is fetched: {[u for u in p.got if "/You-" in u]}')
    p.done('off')
    p = Phone(b, address='?i=test-link&you=0#/you', seed=library(*FOUR))
    p.wait('.scr.you')
    p.page.goto('about:blank'); p.page.goto(BASE + '?i=test-link#/you')
    yes(p.wait('.scr.you'), 'the switch is not kept for the tab')
    p.page.goto('about:blank'); p.page.goto(BASE + '?i=test-link&you=1#/you')
    yes(p.wait('.y2.is-1'), '?you=1 does not end it')
    p.done('off')
    said = 'off: with no switch it is the new You, and nothing of the one before is fetched'
    ios = os.environ.get('IOS')
    if ios:
        text = [f.read_text(errors='ignore') for f in pathlib.Path(ios).rglob('*') if f.suffix in ('.js', '.css', '.html')]
        yes(any('you-count' in t for t in text), 'the iPhone app does not have the new You')
        yes(not any('y-me-sub"' in t or '"y-stats' in t for t in text), 'the iPhone app holds the You from before')
        said += '; the iPhone app has the new one only'
    return said


# ---------------------------------------------------------------- rows

ROWS = """() => [...document.querySelectorAll('.you .y-row, .y2 .y2-row:not(.is-extra)')].map((r) => { const t = r.querySelector('.r-title'), s = r.querySelector('[role=switch]'), u = [...r.querySelectorAll('.r-sub')].filter((x) => getComputedStyle(x).display !== 'none').map((x) => x.innerText.trim()).join(' | ');
  return { t: t.innerText.trim(), sub: u, href: r.getAttribute('href') || '', on: s ? s.getAttribute('aria-checked') : '', name: s ? s.getAttribute('aria-label') : '', val: r.querySelector('.y-val') ? r.querySelector('.y-val').innerText.trim() : '', tag: r.tagName, link: r.getAttribute('target') || '' }; })"""
FOOT = "() => [...document.querySelectorAll('.y-foot, .y2-foot')].map((x) => x.innerText.replace(/\\s+/g, ' ').trim()).join(' ')"
SHEET = "() => { const s = document.querySelector('.k-sheet-wrap:not(.is-out) .k-sheet'); return s ? s.innerText.replace(/\\s+/g, ' ').trim() : ''; }"
flat = lambda t: re.sub(r'\s+', ' ', t).replace('\u2019', "'").strip()


def tap(p, sel):
    p.page.locator(sel).first.scroll_into_view_if_needed()
    p.page.locator(sel).first.tap()
    p.page.wait_for_timeout(260)


def shut(p):
    p.page.locator('.k-sheet-wrap:not(.is-out) [aria-label="Close"]').first.tap()
    p.page.wait_for_timeout(300)


def part_rows(b):
    young = {**SETTINGS, 'age': 'u13'}
    cases = [
        ('App Store, grown up', 'apple=1', {}),
        ('App Store, AI permission off', 'apple=1', {'ai-ok-3': False}),
        ('App Store, under 13', 'apple=1', {'settings': young}),
        ('App Store, with plans', 'apple=1&pay=1', {}),
        ('web link', 'x=1', {}),
        ('web link, helping', 'x=1', {'settings': {**SETTINGS, 'help': 'yes', 'track': True, 'invite': 'mum'}}),
        ('web link, under 13', 'x=1', {'settings': young}),
    ]
    n = 0
    for what, q, more in cases:
        seen = {}
        for v in ('0', '1', '2'):
            p = Phone(b, address=f'?i=test-link&{q}&you={v}#/you', seed={**library(*FOUR), **more})
            if not p.wait('.scr.you, .y2 .y2-row'): continue
            p.page.wait_for_timeout(700)
            rows, foot = p.js(ROWS), p.js(FOOT)
            sheets, tells = {}, {}
            store = 'apple' in q
            for r in rows:
                sel = f'.y-row:has(.r-title:text-is("{r["t"]}"))'
                if r['tag'] == 'BUTTON' and r['t'] in ('Delete my data', 'Reset the app', 'Delete what I sent', 'Put it on my home screen', 'What is real so far'):
                    tap(p, sel); sheets[r['t']] = p.js(SHEET); shut(p)
                elif v != '0' and p.js("(s) => !!document.querySelector(s)", f'.y2-row[data-id] .y2-words[data-tap]') and r['on']:
                    w = p.page.locator(f'.y2-row:has(.r-title:text-is("{r["t"]}")) .y2-words[data-tap]')
                    if w.count(): w.first.scroll_into_view_if_needed(); w.first.tap(); p.page.wait_for_timeout(260); tells[r['t']] = p.js(SHEET); shut(p)
            seen[v] = dict(rows=rows, foot=foot, sheets=sheets, tells=tells, all=flat(p.js("() => document.querySelector('.scr').innerText")))
            p.shot(f'rows-{what.replace(" ", "-").replace(",", "")}-{v}')
            p.done('rows ' + what)
        if '0' not in seen: continue
        was = seen['0']
        for v in ('1', '2'):
            if v not in seen: continue
            now, at = seen[v], f'{what}, ?you={v}:'
            key = lambda rs: [(r['t'], r['href'], r['link'], r['on'], r['name'], r['val']) for r in rs]
            yes(key(now['rows']) == key(was['rows']), f'{at} the rows are {[r["t"] for r in now["rows"]]}, and today\'s are {[r["t"] for r in was["rows"]]}' if [r['t'] for r in now['rows']] != [r['t'] for r in was['rows']] else f'{at} a row leads elsewhere, or its switch stands another way: {[a for a, c in zip(key(now["rows"]), key(was["rows"])) if a != c]}')
            for a, c in zip(was['rows'], now['rows']):
                if not a['sub'] or a['t'] != c['t']: continue
                here = flat(c['sub'] + ' ' + now['tells'].get(a['t'], ''))
                yes(all(flat(x) in here for x in a['sub'].split(' | ')), f'{at} "{a["t"]}" no longer says "{a["sub"]}" (it says "{here}")')
                n += 1
            # What a switched-off permission means is about now, so it is in view, whole (row 5.3).
            for a, c in zip(was['rows'], now['rows']):
                if a['t'] == 'AI permission': yes(flat(a['sub']) == flat(c['sub']), f'{at} AI permission says "{c["sub"]}" in view, not "{a["sub"]}"')
            for k, words in was['sheets'].items():
                yes(flat(now['sheets'].get(k, '')) == flat(words) and words, f'{at} the sheet of "{k}" says "{now["sheets"].get(k, "")[:90]}", not "{words[:90]}"')
                n += 1
            yes(flat(was['foot']) in now['foot'].replace('\u2019', "'"), f'{at} the foot says "{now["foot"]}", not "{was["foot"]}"')
            version = re.search(r'Version [\d.]+', was['all'])
            yes(version and version.group(0) in now['all'], f'{at} does not say {version and version.group(0)}')
            yes(f'{len(FOUR)}' in now['all'] and 'Your apps' in now['all'], f'{at} does not say how many apps there are')
            yes('All your mini apps' not in now['all'], f'{at} offers a list that is not there: the library is the list (23 December 2026)')
    # The permission asks, and only a yes turns it on; off takes it back at once, and nothing goes anywhere.
    for v in ('1', '2'):
        p = Phone(b, address=f'?i=test-link&apple=1&you={v}#/you', seed={**library(*FOUR), 'ai-ok-3': False})
        p.wait('.y2-row')
        flip = '[role=switch][aria-label="AI permission"]'
        for answer, on in (('Not now', 'false'), ('I agree', 'true')):
            tap(p, flip); p.wait('.k-consent'); p.page.locator(f'.k-consent button:has-text("{answer}")').tap(); p.page.wait_for_timeout(400)
            yes(p.page.get_attribute(flip, 'aria-checked') == on, f'?you={v}: after "{answer}" the switch is not {on}')
        yes(p.store('ai-ok-3') is True, f'?you={v}: the yes is not kept')
        tap(p, flip)
        yes(p.store('ai-ok-3') is False and p.page.get_attribute(flip, 'aria-checked') == 'false', f'?you={v}: switching it off does not take the yes back')
        for name, key in (('Buzzes', 'buzz'), ('Share how I use it', 'track')):
            tap(p, f'[role=switch][aria-label="{name}"]')
            if key == 'track':  # asked first, in words that name PostHog (30 December 2026)
                yes('PostHog' in p.js(SHEET) and p.page.get_attribute(f'[role=switch][aria-label="{name}"]', 'aria-checked') == 'false', f'?you={v}: sharing starts with no question')
                p.page.locator('.k-sheet button:has-text("Yes, share")').tap()
                p.page.wait_for_timeout(400)  # timing: the move this test watches is over by then
            yes((p.store('settings') or {}).get(key) is True, f'?you={v}: "{name}" switched on is not kept')
        yes(not [u for u in p.ours() if '/ai' not in u], f'?you={v}: something was sent: {p.ours()}')
        # Where they lead: the library, the app, the pages.
        p.page.locator('.y2-top, .is-count').first.scroll_into_view_if_needed()
        p.page.locator('.y2-top, .is-count').first.tap()
        yes(p.wait('.h-lib2'), f'?you={v}: "Your apps" does not lead to them')
        p.js("() => { location.hash = '#/you'; }"); p.wait('.y2-row'); p.quiet()
        p.page.touchscreen.tap(p.w * .5, p.js("() => { const r = document.querySelector('.y2-card, .is-pic').getBoundingClientRect(); return r.top + 24; }"))
        yes(p.wait('.scr.ap'), f'?you={v}: the card of the last app does not open it')
        p.done('rows')
    return f'rows: seven kinds of person, both versions: today\'s rows in today\'s order, {n} sentences and sheets word for word; the switches, links and pages do the same'


# ---------------------------------------------------------------- measure

# Theirs, off their own pictures in the App Store on 23 December 2026, in points: Cash App's on a phone 393 wide (840 of the picture's own
# points), Journal's on one 430 wide (three to a point, so exact). `why` is said where ours is meant to differ by more than two.
THEIRS = {
    '1': [
        ('round button, across', 44.4, 'back.w'), ('round button, from the left', 16.1, 'back.x'), ('round button, from the top', 69.6, 'back.y'),
        ('card behind, from the left', 16.1, 'card.x'), ('card behind, from the top', 131.9, 'card.y'), ('card behind, corner', 17, 'card.r'),
        ('card behind, how much shows', 58.5, 'peek'),
        ('sheet, from the top', 190.5, 'sheet.y'), ('sheet, corner', 40, 'sheet.r'),
        ('label, from the left', 25.1, 'label.x'), ('label, top of its capitals', 228.4, 'label.y'), ('label, height of its capitals', 10.3, 'label.h'),
        ('number, from the left', 24.7, 'n.x'), ('number, top of its figures', 257.7, 'n.y'), ('number, height of its figures', 41.6, 'n.h'),
        ('two buttons, from the top', 400.6, 'two.y'), ('two buttons, height', 52.0, 'two.h'), ('two buttons, width of one', 174.9, 'two.w'), ('two buttons, gap', 10.4, 'two.gap'), ('two buttons, height of their capitals', 11.7, 'twot.h'),
        ('first card, from the top', 468.9, 'c1.y'), ('an app\'s card, height of their "Savings"', 128.2, 'c1.h'), ('cards, from the left', 16.1, 'c1.x'), ('cards, corner', 23.5, 'c1.r'), ('cards, words from their left', 23.8, 'c1t.dx'),
        ('between two cards', 16.4, 'c2.gap'),
        ('page under the cards, grey of 255', 240, 'grey'),
    ],
    '2': [
        ('round button, across', 45.3, 'back.w'), ('round button, from its side', 19.3, 'back.x'), ('round button, from the top', 58.5, 'back.y'),
        ('colour card, from the left', 20.0, 'count.x'), ('colour card, from the top', 113.0, 'count.y'), ('colour card, height', 136.0, 'count.h'), ('colour card, corner', 16, 'count.r'),
        ('its name, from the left', 33.7, 'name.x'), ('its name, top of its capitals', 129.3, 'name.y'), ('its name, height of its capitals', 12.0, 'name.h'),
        ('number, top of its figures', 162.2, 'n.y'), ('number, height of its figures', 46.7, 'n.h'),
        ('line under it, top of its capitals', 222.3, 'under.y'), ('line under it, height of its capitals', 11.0, 'under.h'),
        ('picture card, from the top', 265.0, 'pic.y'), ('picture card, height', 136.0, 'pic.h'),
        ('heading, from the left', 40.7, 'head.x'), ('heading, top of its capitals', 425.6, 'head.y'), ('heading, height of its capitals', 13.4, 'head.h'),
        ('rows, from the top', 454.0, 'g1.y'), ('rows, corner', 26, 'g1.r'), ('rows, height of one', 54.0, 'row.h'), ('rows, mark from the left', 41.3, 'ico.x'), ('rows, mark across', 23.4, 'ico.w'), ('rows, words from the left', 83.0, 'title.x'), ('rows, height of their capitals', 13.4, 'title.h'),
        ('page, grey of 255', 242, 'grey'),
    ],
}
WHY = {}

BOXES = """() => { const q = (s, i = 0) => [...document.querySelectorAll(s)][i]; const o = {};
  const box = (k, e) => { if (!e) return; const r = e.getBoundingClientRect(), c = getComputedStyle(e); o[k] = { x: r.left, y: r.top, w: r.width, h: r.height, r: parseFloat(c.borderTopLeftRadius) || 0 }; };
  const words = (k, e) => { if (!e) return; const w = document.createTreeWalker(e, 4); let n; while ((n = w.nextNode()) && !n.nodeValue.trim()); if (!n) return; const g = document.createRange(); g.setStart(n, 0); g.setEnd(n, 1); const r = g.getBoundingClientRect(); o[k] = { x: r.left, y: r.top, w: r.width, h: r.height, words: 1 }; };
  box('back', q('.y2-back')); box('card', q('.y2-card')); box('sheet', q('.y2-sheet')); words('label', q('.y2-label')); words('n', q('.y2-n'));
  box('two', q('.y2-two > *')); box('two2', q('.y2-two > *', 1)); words('twot', q('.y2-two > *'));
  box('c1', q('.is-1 .y2-app')); box('c2', q('.is-1 .y2-app', 1)); words('c1t', q('.is-1 .y2-app b'));
  box('count', q('.is-count')); words('name', q('.is-count .y2-name')); words('under', q('.y2-under-n')); box('pic', q('.is-pic')); words('head', q('.y2-head'));
  box('g1', q('.is-2 .y2-group')); box('row', q('.is-2 .y2-row')); box('ico', q('.is-2 .y2-ico svg')); words('title', q('.is-2 .r-title')); return o; }"""


def ink(im, r, paper):
    """The box of the first letter or figure itself, in points: what is not paper in the box a browser gives it."""
    k = 3
    x0, y0, x1, y1 = [int(round(v * k)) for v in (r['x'] - 1, r['y'], r['x'] + r['w'] + .5, r['y'] + r['h'])]
    c = im.crop((x0, y0, x1, y1)).convert('L')
    w, h = c.size
    d = c.load()
    back = d[1, 1]
    on = [(x, y) for y in range(h) for x in range(w) if abs(d[x, y] - back) > 90]
    if not on: return None
    # The letter itself, not what stands under it in the same box: up to the first line with nothing on it.
    rows = {y for _, y in on}
    y = min(rows)
    while y + 1 in rows: y += 1
    if y - min(rows) > 6 * k: on = [q for q in on if q[1] <= y]
    xs, ys = [a for a, _ in on], [a for _, a in on]
    return {'x': (x0 + min(xs)) / k, 'y': (y0 + min(ys)) / k, 'w': (max(xs) - min(xs) + 1) / k, 'h': (max(ys) - min(ys) + 1) / k}


def measures(b, v):
    from PIL import Image
    size = MID if v == '1' else PLUS
    p = Phone(b, size=size, address=f'?i=test-link&apple=1&you={v}#/you', seed={**library(*FOUR), 'you-count': 4})
    p.wait('.y2-row'); p.quiet(300)
    box = p.js(BOXES)
    p.js("() => document.querySelectorAll('.y2-n').forEach((x) => x.parentElement.classList.remove('y2-glow'))"); p.page.wait_for_timeout(120)
    im = Image.open(io.BytesIO(p.page.screenshot())).convert('RGB')
    im = im.resize((size[0] * 3, size[1] * 3), Image.LANCZOS)
    for k, r in list(box.items()):
        if r.get('words'): box[k] = ink(im, r, None) or r
    if v == '1':
        box['peek'] = box['sheet']['y'] - box['card']['y']
        if 'two2' in box: box['two']['gap'] = box['two2']['x'] - box['two']['x'] - box['two']['w']
        box['c2']['gap'] = box['c2']['y'] - box['c1']['y'] - box['c1']['h']
        box['c1t']['dx'] = box['c1t']['x'] - box['c1']['x']
        box['grey'] = im.getpixel((5 * 3, int((box['c2']['y'] - 8) * 3)))[0]
    else:
        box['grey'] = im.getpixel((5 * 3, 700 * 3))[0]
    p.shot(f'measure-{v}')
    p.done('measure')
    out = []
    for name, theirs, path in THEIRS[v]:
        if 'two2' not in box and path in ('two.w', 'two.gap'): continue  # in the App Store version without plans there is one thing to do there, and it is as wide as the page
        at = box
        for k in path.split('.'): at = at[k] if isinstance(at, dict) and k in at else None
        out.append((name, theirs, None if at is None else round(at, 1)))
    return out


def part_measure(b):
    n = off = 0
    for v in ('1', '2'):
        for name, theirs, ours in measures(b, v):
            n += 1
            if ours is None: no(f'?you={v}: {name}: not there'); continue
            d = abs(ours - theirs)
            if OPT.get('table'): print(f'    {v}  {name:44} theirs {theirs:6}   ours {ours:6}   {"" if d <= 2 else "OFF by " + str(round(ours - theirs, 1))}')
            if d > 2 and name not in WHY: no(f'?you={v}: {name}: theirs {theirs}, ours {ours}')
            off += d > 2
    return f'measure: {n} measures beside theirs, {n - off} within two points' + (f', and {off} with a reason' if off else '')


# ---------------------------------------------------------------- touch

TAPS = """() => { const out = []; const seen = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  for (const e of document.querySelectorAll('.y2 button, .y2 a')) { if (!seen(e)) continue; e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect();
    const name = (e.getAttribute('aria-label') || e.innerText || '').trim(); if (!name) out.push('no name: ' + e.className);
    const cx = r.left + r.width / 2, cy = Math.min(innerHeight - 30, Math.max(0, r.top + Math.min(r.height, 58) / 2)); const hit = (x, y) => { const t = document.elementFromPoint(x, y); return !!t && (e.contains(t) || t === e); };
    if (!hit(cx, cy)) { if (!(e.matches('.y2-card'))) out.push('covered: ' + name.slice(0, 40)); continue; }
    if (!hit(cx, cy - 21) || !hit(cx, cy + 21) || !hit(cx - 21, cy) || !hit(cx + 21, cy)) out.push('under 44 points: ' + name.slice(0, 40) + ' ' + Math.round(r.width) + 'x' + Math.round(r.height)); }
  document.querySelector('.y2-list').scrollTop = 0; return out; }"""


def part_touch(b):
    n = 0
    for v, q in (('1', 'apple=1'), ('2', 'apple=1'), ('1', 'x=1'), ('2', 'x=1')):
        p = Phone(b, address=f'?i=test-link&{q}&you={v}#/you', seed={**library(*FOUR), 'ai-ok-3': False, 'you-count': 4})
        p.wait('.y2-row'); p.quiet()
        for f in p.js(TAPS): no(f'?you={v} {q}: {f}')
        # In the same moment, before the browser has drawn anything: no waiting for a click.
        slow = p.js("""() => [...document.querySelectorAll('.y2 [data-tap]')].filter((e) => { const sh = () => { const a = getComputedStyle(e, '::after').opacity, b = e.firstElementChild ? getComputedStyle(e.firstElementChild).opacity : '1'; return a + '/' + b + '/' + getComputedStyle(e).opacity; }; const was = sh();
          e.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, button: 0 })); const down = e.classList.contains('is-down') && (sh() !== was || getComputedStyle(e).transitionDuration.startsWith('0.1')); e.dispatchEvent(new PointerEvent('pointercancel', { bubbles: true })); return !down || e.classList.contains('is-down'); }).map((e) => (e.getAttribute('aria-label') || e.innerText || e.className).trim().slice(0, 40))""")
        for s in slow: no(f'?you={v} {q}: "{s}" does not answer a finger at once, or stays pressed')
        n += p.js("() => document.querySelectorAll('.y2 [data-tap], .y2 [role=switch]').length")
        heads = p.js("() => [...document.querySelectorAll('.y2 h1')].map((x) => x.innerText)")
        yes(heads == ['You'], f'?you={v}: the page\'s heading is {heads}')
        p.done('touch')
    return f'touch: {n} things to tap, each 44 points or more, with a name, and marked in the moment it is touched'


# ---------------------------------------------------------------- pull

def part_pull(b):
    far = {}
    for v in ('1', '2'):
        p = Phone(b, address=f'?i=test-link&apple=1&you={v}#/you', seed={**library(*FOUR), 'you-count': 4})
        p.wait('.y2-row'); p.quiet()
        x = p.w / 2
        at = f'?you={v}: '
        y0 = 330
        ev = p.drag([(x, y0), (x, y0 + 120)], hold=True)
        a = p.js(Y)
        yes(ev[-1] and ev[-1]['stopped'], at + 'the phone would pull the list as well')
        p.shot(f'pull-{v}')
        for d in range(12, 181, 12): p.finger('move', x, y0 + 120 + d); p.page.wait_for_timeout(10)
        c = p.js(Y)
        far[v] = (round(a), round(c))
        yes(25 < a < 90, at + f'pulled 120 it goes {a:.0f}')
        yes(a < c < 160 and (c - a) / 180 < a / 120, at + f'pulled 300 it goes {c:.0f}: it does not give less the further it goes')
        # Let go: back within the spring's own time (0.5 seconds and its tail), with no bounce, and never in one jump.
        p.js("""() => { window.__y = []; const s = document.querySelector('.y2-sheet, .y2-all'); const t0 = performance.now(); const f = () => { window.__y.push([performance.now() - t0, new DOMMatrixReadOnly(getComputedStyle(s).transform).m42]); if (performance.now() - t0 < 1100) requestAnimationFrame(f); }; f(); }""")
        p.finger('up', x, y0 + 300); p.page.wait_for_timeout(1250)
        ys = p.js('() => window.__y')
        yes(ys[-1][1] == 0 and min(q for _, q in ys) >= -0.5, at + f'it does not come to rest where it was, or goes past it: {ys[-1]}')
        yes(all(k[1] <= j[1] + .5 for j, k in zip(ys[1:], ys[2:])), at + 'it does not go straight back')
        yes(any(4 < q < c - 4 for _, q in ys), at + 'it jumps back in one go')
        yes(next((t for t, q in ys if t > 20 and q < 1), 9999) < 900, at + 'it takes too long to come back')
        # Caught on its way back.
        p.drag([(x, y0), (x, y0 + 200)]); p.page.wait_for_timeout(50)
        was = p.js(Y); p.finger('down', x, y0); p.finger('move', x, y0 + 1); now = p.js(Y)
        yes(was > 3 and abs(now - was) < 26 and now > 0, at + f'caught on its way back at {was:.0f} it jumps to {now:.0f}')
        p.finger('lost', x, y0 + 1); p.page.wait_for_timeout(900)
        yes(p.js(Y) == 0, at + 'a touch the phone takes away leaves it pulled')
        # A scroll is a scroll, and a finger going across moves nothing.
        ev = p.drag([(x, 600), (x, 480)])
        yes(p.js(Y) == 0 and not any(e and e['stopped'] for e in ev), at + 'a scroll is held up, or moves the sheet')
        p.drag([(100, 500), (260, 520)]); yes(p.js(Y) == 0, at + 'a finger going across moves the sheet')
        p.js("() => { document.querySelector('.y2-list').scrollTop = 120; }"); p.page.wait_for_timeout(80)
        p.drag([(x, 400), (x, 460)]); yes(p.js(Y) == 0, at + 'further down the list, going back up pulls the sheet')
        p.done('pull')
    return f'pull: 120 and 300 points of finger move it {far["1"][0]} and {far["1"][1]}; it comes back with no bounce, and is caught again on the way'


# ---------------------------------------------------------------- pages

WATCH = """() => { window.__x = []; const t0 = performance.now(); const f = () => { const s = document.querySelector('.y2-in'); window.__x.push([performance.now() - t0, s ? new DOMMatrixReadOnly(getComputedStyle(s).transform).m41 / innerWidth : null, s ? +getComputedStyle(s).opacity : null]); if (performance.now() - t0 < 1000) requestAnimationFrame(f); }; f(); }"""


def part_pages(b):
    names = {'How your apps are kept safe': ('safe', 'A mini app can use what you save in it'), 'Terms of Use': ('terms', 'These are the terms between you and us'), 'Content rules': ('rules', 'These are the things it does not make')}
    for v in ('1', '2'):
        p = Phone(b, address=f'?i=test-link&apple=1&you={v}#/you', seed={**library(*FOUR), 'you-count': 4})
        p.wait('.y2-row'); p.quiet()
        at = f'?you={v}: '
        inside = lambda: p.js("() => location.hash.includes('in=')")
        for title, (id, words) in names.items():
            sel = f'.y2-row:has(.r-title:text-is("{title}"))'
            p.page.locator(sel).first.scroll_into_view_if_needed()
            p.js(WATCH); p.page.locator(sel).first.tap(); p.wait('.y2-in')
            p.page.wait_for_timeout(950)
            xs = [(t, x) for t, x, _ in p.js('() => window.__x') if x is not None]
            if p.js(X): p.page.wait_for_timeout(900)  # a busy machine
            yes(xs and p.js(X) == 0 and all(b2 <= a2 + .002 for (_, a2), (_, b2) in zip(xs, xs[1:])), at + f'"{title}" does not come in from the right, or is not in: {xs[:2]} {xs[-1:]}')
            yes(len(xs) < 5 or any(.02 < x < .98 for _, x in xs), at + f'"{title}" comes in all at once')
            yes(p.js("() => location.hash") == f'#/you?in={id}', at + f'"{title}" is at {p.js("() => location.hash")}')
            yes(words in flat(p.js("() => document.querySelector('.y2-in').innerText")), at + f'"{title}" does not say "{words}"')
            yes(p.js("() => document.querySelector('.y2-under').inert"), at + 'what is behind the page can still be reached')
            if v == '1': p.shot('page-' + id)
            p.page.locator('.y2-in [aria-label="Back"]').first.tap(); p.page.wait_for_timeout(950)
            yes(not p.js("() => !!document.querySelector('.y2-in')") and not inside() and not p.js("() => document.querySelector('.y2-under').inert"), at + f'Back does not close "{title}"')
        # With a finger, from the middle of the page.
        def open():
            p.js("() => { location.hash = '#/you?in=terms'; }"); p.wait('.y2-in'); p.page.wait_for_timeout(950)
        open()
        p.drag([(60, 420), (310, 424)], hold=True)
        x = p.js(X)
        yes(abs(x - (250 - 12) / p.w) < .05, at + f'a finger 250 points across has moved the page {x * p.w:.0f}')
        behind = p.js("() => new DOMMatrixReadOnly(getComputedStyle(document.querySelector('.y2-under')).transform).m41 / innerWidth")
        yes(abs(behind + .28 * (1 - x)) < .01, at + f'the screen behind is at {behind:.2f}')
        p.shot(f'swipe-{v}')
        p.finger('up', 310, 424); p.page.wait_for_timeout(950)
        yes(not p.js("() => !!document.querySelector('.y2-in')") and not inside(), at + 'a swipe across does not close the page')
        yes(p.wait('.y2-row') and p.js("() => { const u = document.querySelector('.y2-under'); return Math.abs(new DOMMatrixReadOnly(getComputedStyle(u).transform).m41) < .5 && !u.inert; }"), at + 'You is not back in its place')
        open(); p.drag([(60, 420), (130, 420)], hold=True); p.page.wait_for_timeout(200); p.finger('move', 131, 420); p.page.wait_for_timeout(120); p.finger('move', 131, 420); p.finger('up', 131, 420); p.page.wait_for_timeout(950)
        yes(p.js(X) == 0 and inside(), at + 'let go after a little, the page does not go back in')
        ev = p.drag([(200, 600), (204, 420)]); yes(p.js(X) == 0 and not any(e and e['stopped'] for e in ev), at + 'reading down the page moves it')
        p.page.go_back(); p.page.wait_for_timeout(950)
        yes(not p.js("() => !!document.querySelector('.y2-in')"), at + "the browser's Back does not close the page")
        # A short flick is enough: what counts is where it would coast to.
        open(); p.drag([(60, 420), (150, 421)], step=8); p.page.wait_for_timeout(950)
        yes(not p.js("() => !!document.querySelector('.y2-in')") and not inside(), at + 'a quick flick does not close the page')
        # Caught while it is still coming in.
        p.js("() => { location.hash = '#/you?in=rules'; }"); p.wait('.y2-in'); p.page.wait_for_timeout(40)
        was = p.js(X); p.finger('down', p.w - 6, 420, '.y2-in'); p.finger('move', p.w - 5, 420); now = p.js(X); p.page.wait_for_timeout(120); held = p.js(X)
        yes(was is None or abs(now - held) < .02, at + f'touched on its way in, at {was}, it does not stay under the finger ({now} then {held})')
        p.finger('up', p.w - 5, 420); p.page.wait_for_timeout(950)
        yes(p.js(X) in (0, None), at + 'and then it is stuck part of the way')
        p.done('pages')
    p = Phone(b, calm=True, seed={**library(*FOUR), 'you-count': 4})
    p.wait('.y2-row'); p.quiet()
    p.page.locator('.y2-row:has(.r-title:text-is("Terms of Use"))').scroll_into_view_if_needed()
    p.js(WATCH); p.page.locator('.y2-row:has(.r-title:text-is("Terms of Use"))').tap(); p.page.wait_for_timeout(900)
    xs = [q for q in p.js('() => window.__x') if q[1] is not None]
    yes(xs and all(q[1] == 0 for q in xs) and any(q[2] < .9 for q in xs) and xs[-1][2] == 1, f'with less motion the page does not fade in its place: {xs[:3]}')
    p.page.go_back(); p.page.wait_for_timeout(500)
    yes(not p.js("() => !!document.querySelector('.y2-in')"), 'with less motion the page does not go')
    p.done('pages')
    return 'pages: four pages come in from the right and go with Back, a finger or the browser; let go early they stay; less motion fades'


# ---------------------------------------------------------------- count

EMPTY = r"""() => { const out = []; const im = [...document.querySelectorAll('.y2-cover img')]; im.forEach((x) => { if (!x.complete || !x.naturalWidth) out.push('a cover that did not come: ' + x.src.split('/').pop()); });
  document.querySelectorAll('.y2-best, .y2-covers').forEach((x) => { if (!x.querySelector('iframe, img, b')) out.push('an empty box: ' + x.className); });
  const cx = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  const lum = (c) => { cx.clearRect(0, 0, 1, 1); cx.fillStyle = c; cx.fillRect(0, 0, 1, 1); const d = cx.getImageData(0, 0, 1, 1).data; const f = (v) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); return d[3] < 250 ? null : 0.2126 * f(d[0]) + 0.7152 * f(d[1]) + 0.0722 * f(d[2]); };
  document.querySelectorAll('.is-pic').forEach((x) => { const c = getComputedStyle(x); const first = c.backgroundImage === 'none' ? c.backgroundColor : (c.backgroundImage.match(/(?:rgba?|oklch|oklab|color)\([^()]*\)|#[0-9a-f]{3,8}/i) || ['transparent'])[0]; const g = lum(first), w = lum(getComputedStyle(x.querySelector('.y2-name')).color); const r = g === null || w === null ? 0 : (Math.max(g, w) + 0.05) / (Math.min(g, w) + 0.05); if (r < 3) out.push('the words on the last app\'s card are ' + r.toFixed(1) + ' to 1 against its ground (' + first + '), 3 is the least'); });
  const n = document.querySelectorAll('.y2-under *'); const said = [...n].filter((e) => !e.children.length && e.textContent.trim() === '4' && !e.closest('.y2-roll')).length; if (said > 1) out.push('4 is said ' + said + ' times'); return out; }"""


def part_covers(b):
    """Never an empty box: an app with a picture, one that can be locked, one of no kind of ours; and how many there are is said once."""
    for v in ('1', '2'):
        for last in ('water', 'journal', 'sleep', 'own'):
            seed = {**library('habits', 'flashcards', *(['journal', 'water'] if last != 'sleep' else ['water', 'sleep']), last=None if last == 'own' else last), 'you-count': 4}
            if last == 'own':
                t = {**seed['tools'][-1], 'id': 'ownone', 'name': 'Egg Timer'}
                seed['tools'][-1] = t; seed['last-open'] = 'ownone'
                seed['app:ownone'] = '<!doctype html>\n<!--\nNAME: Egg Timer\nIDEA: Boils an egg.\nPALETTE: #f7f3ea, #d1372c, #ffffff\n-->\n<html><head><style>body{font:18px system-ui;padding:80px 24px;background:#f7f3ea}</style></head><body><h1>Eggs</h1><p>Boil it.</p></body></html>'
            for via in (False, True):
                p = Phone(b, address=f'?i=test-link&apple=1&you={v}' + ('' if via else '#/you'), seed=seed)
                if via: p.via()
                else: p.wait('.y2-row'); p.quiet(400)
                for f in p.js(EMPTY): no(f'?you={v}, {last}{", from the library" if via else ""}: {f}')
                if via and last == 'water': yes(p.js("() => !!document.querySelector('.y2-best iframe')"), f'?you={v}: its own picture is not on the card')
                p.shot(f'covers-{v}-{last}{"-via" if via else ""}')
                p.done('covers')
    return 'covers: a picture, or a drawing of its kind, or its mark, and never an empty box; the number is said once'


def part_count(b):
    # As You comes in, nothing in it changes over: the title, which shows only further down, was there for a moment (23 December 2026, on the film).
    for v in ('1', '2'):
        p = Phone(b, address=f'?i=test-link&apple=1&you={v}', seed={**library(*FOUR), 'you-count': 4})
        p.wait('.h-lib2 .h-ban'); p.page.wait_for_timeout(700)
        got = p.js("""() => new Promise((ok) => { document.querySelector('[aria-label="You and settings"]').click(); const seen = new Set(), t0 = performance.now(); const f = () => { for (const a of document.getAnimations()) { const e = a.effect && a.effect.target; if (e && e.closest && e.closest('.y2') && !a.effect.pseudoElement?.includes('view-transition')) seen.add((a.transitionProperty || a.animationName || 'moved') + ' of ' + (e.className || e.tagName)); } performance.now() - t0 < 700 ? requestAnimationFrame(f) : ok([...seen]); }; f(); })""")
        yes(p.wait('.y2-row') and not got, f'?you={v}: as it comes in these change over: {got}')
        p.done('count')
    ROLL = "() => ({ rolls: document.querySelectorAll('.y2-roll').length, first: [...document.querySelectorAll('.y2-roll')].map((r) => r.children[0].textContent + '>' + r.children[r.children.length - 1].textContent).join(' '), text: [...document.querySelectorAll('.y2-n')].map((n) => [...n.querySelectorAll('.y2-fig > span:first-child')].map((x) => x.textContent).join('') || n.textContent)[0], w: document.querySelector('.y2-n .y2-fig, .y2-n') ? [...document.querySelectorAll('.y2-fig')].reduce((a, x) => a + x.getBoundingClientRect().width, 0) : 0 })"
    for v in ('1', '2'):
        at = f'?you={v}: '
        p = Phone(b, address=f'?i=test-link&apple=1&you={v}#/you', seed=library(*FOUR))
        p.page.wait_for_selector('.y2-n'); a = p.js(ROLL)
        yes(a['rolls'] == 1 and a['first'] == '0>4' and a['text'] == '4', at + f'the first time it does not count up from nothing: {a}')
        p.quiet(300); a = p.js(ROLL)
        yes(a['rolls'] == 0 and a['text'] == '4' and p.store('you-count') == 4, at + f'when it has counted: {a}, kept {p.store("you-count")}')
        p.js("() => { location.hash = '#/'; }"); p.wait('.h-lib2'); p.page.wait_for_timeout(500); p.js("() => { location.hash = '#/you'; }"); p.page.wait_for_selector('.y2-n')
        yes(p.js(ROLL)['rolls'] == 0, at + 'it counts up every time')
        p.done('count')
    many = library('habits', 'journal', 'flashcards', 'water', 'todo', 'books', 'golf', 'sleep', 'budget', 'shopping', 'savings', 'planner')
    for was, want in ((11, '1>2'), (9, None)):
        p = Phone(b, address='?i=test-link&apple=1&you=1#/you', seed={**many, 'you-count': was})
        p.page.wait_for_selector('.y2-n'); a = p.js(ROLL)
        yes(a['text'] == '12' and a['rolls'] == 2 and (want is None or a['first'].endswith(want)), f'from {was} to 12: {a}')
        w = p.js("() => { const f = [...document.querySelectorAll('.y2-fig')].map((x) => x.getBoundingClientRect()); return f[f.length - 1].right; }")
        p.quiet(300)
        x = p.js("() => { const n = document.querySelector('.y2-n'), r = document.createRange(); r.selectNodeContents(n); return r.getBoundingClientRect().right; }")
        yes(abs(w - x) < 2.5, f'the figures move over by {x - w:.1f} when they have rolled')
        p.done('count')
    p = Phone(b, calm=True, seed=library(*FOUR)); p.page.wait_for_selector('.y2-n')
    yes(p.js(ROLL)['rolls'] == 0, 'with less motion it still rolls'); p.done('count')
    p = Phone(b, seed=library()); p.page.wait_for_selector('.y2-n'); a = p.js(ROLL)
    yes(a['text'] == '0' and a['rolls'] == 0, f'with no app it says {a}'); p.done('count')
    return 'count: up from nothing once, from the last number when there are more, never again otherwise'


# ---------------------------------------------------------------- sizes

CUT = """() => { const out = [], W = innerWidth; const root = document.querySelector('.y2-in') || document.querySelector('.y2-under');
  for (const e of root.querySelectorAll('.r-title, .r-sub, .y-val, .y2-two > *, .y2-label, .y2-app b, .y2-app strong, .y2-app-t > span, .y2-chip, .y2-name, .y2-under-n, .y2-head, .y2-foot')) { const r = e.getBoundingClientRect(); if (!r.width) continue; const g = document.createRange(); g.selectNodeContents(e); const t = g.getBoundingClientRect();
    if (t.left < 0 || t.right > W + .5) out.push('off the side: ' + e.innerText.slice(0, 40)); if (e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline') out.push('cut: ' + e.innerText.slice(0, 40));
    const box = e.closest('.y2-tile, .y2-app-t, .y2-two > *, .y2-group'); if (box) { const q = box.getBoundingClientRect(); if (t.right > q.right + .5 || t.bottom > q.bottom + .5 || t.top < q.top - .5) out.push('out of its card: ' + e.innerText.slice(0, 40)); } }
  const l = root.querySelector('.y2-list'); if (l && l.scrollWidth > l.clientWidth + 1) out.push('the page goes sideways by ' + (l.scrollWidth - l.clientWidth)); return out; }"""
BIG = """() => { const els = [...document.querySelectorAll('.y2-under *')].filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.nodeValue.trim())); const s = els.map((e) => { const c = getComputedStyle(e); return [e, parseFloat(c.fontSize), parseFloat(c.lineHeight)]; }); for (const [e, f, l] of s) { e.style.setProperty('font-size', f * 1.15 + 'px', 'important'); if (l) e.style.setProperty('line-height', l * 1.15 + 'px', 'important'); } }"""
# What the laws say here and why it stays, each a choice: (version, the words it must hold).
ALLOW = []


def part_sizes(b):
    n = 0
    for v in ('1', '2'):
        for size in (SE, PRO, MAX)[:2 if OPT.get('quick') else 3]:
            for dark in (False, True)[:1 if OPT.get('quick') else 2]:
                for state in ('on', 'big') if OPT.get('quick') else ('on', 'off', 'web', 'big'):
                    if state == 'web' and size == MAX or state == 'big' and dark: continue
                    seed = {**library(*FOUR), 'you-count': 4, **({'ai-ok-3': False} if state in ('off', 'big') else {})}
                    p = Phone(b, size=size, dark=dark, address=f'?i=test-link{"" if state == "web" else "&apple=1"}&you={v}#/you', seed=seed)
                    if not p.wait('.y2-row'): continue
                    p.quiet()
                    where = f'?you={v} {size[0]}x{size[1]}{" dark" if dark else ""} {state}'
                    if state == 'big': p.js(BIG); p.page.wait_for_timeout(150)
                    p.js('() => {' + L.CHECK + '}')
                    for end in (False, True):
                        if end:
                            p.js("() => { const l = document.querySelector('.y2-list'); l.scrollTop = l.scrollHeight; }"); p.page.wait_for_timeout(420)
                            r = p.js("() => { const r = [...document.querySelectorAll('.y2-row.y-danger')].pop().getBoundingClientRect(); return [r.top, r.bottom]; }")
                            yes(r[1] <= p.h - size[3] and r[0] > size[2] + 56, f'{where}: the last row is at {r[0]:.0f} to {r[1]:.0f} of {p.h}')
                        p.shot(f'{v}-{size[0]}-{"dark" if dark else "light"}-{state}{"-end" if end else ""}')
                        for f in p.js(CUT): no(f'{where}{" end" if end else ""}: {f}')
                        for f in p.js("() => window.__check(document.querySelector('.y2-under'))"):
                            if any(a == v and w in f['law'] + ' ' + f['say'] for a, w, _ in ALLOW): continue
                            no(f'{where}{" end" if end else ""}: {f["law"]}: {f["say"][:220]}')
                        n += 1
                    p.done(where)
    return f'sizes: {n} screens at three sizes, light and dark, the AI permission on and off, the web link and larger text'


# ---------------------------------------------------------------- fps

def part_fps(b):
    css = (ROOT / 'src/you2.css').read_text()
    css = re.sub(r'/\*.*?\*/', '', css, flags=re.S)
    for t in re.findall(r'transition:\s*([^;}]+)', css):
        for one in re.split(r',(?![^(]*\))', t):
            yes(one.split()[0] in ('opacity', 'transform', 'none'), f'you2.css: a transition of {one.strip()}')
    for name, body in re.findall(r'@keyframes (\S+) \{((?:[^{}]*\{[^{}]*\})+)', css):
        yes(set(re.findall(r'([a-z-]+)\s*:', body)) <= {'opacity', 'transform'}, f'you2.css: {name} moves {re.findall(r"([a-z-]+) *:", body)}')
    p = Phone(b, seed={**library(*FOUR), 'you-count': 4})
    p.wait('.y2-row'); p.quiet()
    FR = """(what) => new Promise((ok) => { const got = new Set(), t = []; let on = true; const f = (n) => { t.push(n); for (const a of document.getAnimations()) for (const k of a.effect.getKeyframes()) for (const x of Object.keys(k)) got.add(x); on ? requestAnimationFrame(f) : ok({ props: [...got].filter((x) => !['offset', 'easing', 'composite', 'computedOffset'].includes(x)), ms: t.slice(1).map((x, i) => Math.round(x - t[i])) }); }; requestAnimationFrame(f); location.hash = what; setTimeout(() => (on = false), 560); })"""
    a = p.js(FR, '#/you?in=terms'); z = p.js(FR, '#/you')
    yes(set(a['props'] + z['props']) <= {'transform', 'opacity'}, f'the page moves by {a["props"]} {z["props"]}')
    mid = sorted(a['ms'] + z['ms'])
    p.done('fps')
    return f'fps: only transform and opacity move. On this busy machine half the frames of a page coming and going took {mid[len(mid) // 2]} ms or less, the slowest {mid[-1]}'


PARTS = [('off', part_off), ('rows', part_rows), ('measure', part_measure), ('touch', part_touch), ('pull', part_pull), ('pages', part_pages), ('covers', part_covers), ('count', part_count), ('sizes', part_sizes), ('fps', part_fps)]


def main():
    global ENGINE
    from playwright.sync_api import sync_playwright
    ready.serve()
    with sync_playwright() as pw:
        for ENGINE in ([OPT['engine']] if OPT.get('engine') else ['webkit', 'chromium']):
            b = pw.webkit.launch() if ENGINE == 'webkit' else pw.chromium.launch(executable_path='/usr/bin/google-chrome' if os.path.exists('/usr/bin/google-chrome') else None, args=['--no-sandbox'])
            for name, part in PARTS:
                if ONLY and name not in ONLY: continue
                t, was = time.time(), len(bad) + len(ready.bad)
                try: line = part(b)
                except Exception as e: no(f'{name} stopped: ' + ' '.join(str(e).split())[:500]); line = name
                new = len(bad) + len(ready.bad) - was
                print(f'{ENGINE}: {line if not new else f"{name}: {new} faults"} ({time.time() - t:.0f}s)', flush=True)
            b.close()
    n = len(bad) + len(ready.bad)
    print(f'\n{n} faults')
    sys.exit(1 if n else 0)


if __name__ == '__main__':
    main()
