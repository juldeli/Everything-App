"""What our own 32 apps say about the body, what they send to Claude, and whether they open what people saved in them before
(22 December 2026, rows 2.5, 2.8, 4.3 and 5.4 of tests/launch.md). Chromium, on the ready-made pages in kit/out, on a clock that
stands at one moment. Eight parts:

  saved    every one of the 32 opened with what an older version of it saved: a few weeks in each, kept from the pages as they
           were before this round (tests/health-saves.json.gz), and the shapes from further back that are written out below. Every
           tab and Settings are opened. Afterwards nothing that was saved is gone or is another value, and the words the person
           typed stand on the screens they stood on before
  words    the health apps: every tab and Settings, each kind of button tapped once and what it opens read. No score of skin,
           sleep or body, no band that judges a weight, no chance of pregnancy, no claim (the list is the one in
           scripts/check-catalog.mjs), and no other company's name
  asks     each place that asks Claude, with an app full of saved things: what is sent names one of the server's jobs, holds the
           typed words (or the photo) and nothing that is saved. Then what the screen says to a good answer, to one that says no,
           and to no answer at all
  lookups  "Not now" to a look-up, or no signal: the three apps that find a picture say that nothing was looked up, never that none
           was found, and offer it again
  sources  Settings, then Sources, in each app that states a health fact: every row is on the fixed list (src/lib/sources.ts) and a
           tap sends its id and nothing else; where nothing can open a page the rows are plain text

  growth   the baby app as the App Store version opens it (data-growth="plain", forWhom in src/lib/host.ts): no centile, no line to hold a
           baby against and no question about a girl or a boy, on any screen; the weights and lengths typed in still stand on a plain
           chart. And as the web link opens it: all of that is there, as it was

  fertile  the period app: no guessed fertile day in the App Store version, whatever was saved, and as ever on the web link

  screen   Sleep keeps the screen on while a sound or a reading plays, because a phone that locks stops both, and lets go when it ends, is stopped,
           paused or closed; and nobody is offered "All night", also not somebody who had it saved

  python3 tests/health.py [--only=saved,words,asks,lookups,sources,growth,fertile,screen] [app ...]      (needs scripts/kit-build.sh; about four minutes)
  KIT_OUT=/some/pages python3 tests/health.py                 other pages, such as the ones from before
  python3 tests/health.py --links                             asks every address in src/lib/sources.ts whether it is still there (curl)
  python3 tests/health.py --keep=/pages/as/they/were          writes what those pages save into tests/health-saves.json.gz"""
import datetime, functools, gzip, http.server, json, os, pathlib, re, subprocess, sys, threading

ROOT = pathlib.Path(__file__).resolve().parent.parent
PAGES = pathlib.Path(os.environ.get('KIT_OUT', ROOT / 'kit' / 'out'))
PORT = int(os.environ.get('PORT', '8908'))
arg = lambda name: next((a.split('=', 1)[1] for a in sys.argv[1:] if a.startswith(f'--{name}=')), '')
ONLY = arg('only').split(',') if arg('only') else ['saved', 'words', 'asks', 'lookups', 'sources', 'growth', 'fertile', 'screen']
NAMES = [a for a in sys.argv[1:] if not a.startswith('-')]
ALL = sorted(p.stem for p in (ROOT / 'kit' / 'models').glob('*.html') if not p.stem.endswith(('-v1', '-draw')))
SAVES = ROOT / 'tests' / 'health-saves.json.gz'
NOW = datetime.datetime(2026, 12, 22, 12, 40, tzinfo=datetime.timezone.utc)
HEALTH = ['periods', 'weight', 'calories', 'fasting', 'water', 'sleep', 'quit', 'skincare', 'baby', 'pregnancy', 'workouts', 'meditate']
SOURCES = {m[0]: (m[1], m[2], m[3]) for m in re.findall(r"^  '([\w-]+)': \{ by: '((?:[^'\\]|\\.)*)', title: '((?:[^'\\]|\\.)*)', url: '([^']+)' \}", (ROOT / 'src/lib/sources.ts').read_text(), re.M)}
# The words no health app may hold, as scripts/check-catalog.mjs has them: one list, read here and run in the page as it is written.
NEVER = re.search(r'const NEVER = (\[[\s\S]*?\n    \]);', (ROOT / 'scripts/check-catalog.mjs').read_text()).group(1)
_ios = (ROOT / 'scripts/ios-check.mjs').read_text()
OTHERS = '[[new RegExp("(?<![\\\\w-])(?:%s)(?![\\\\w-])", "i"), "another company\'s name"], [/(?<![\\w-])(?:%s)(?![\\w-])/, "another company\'s name"]]' % (re.search(r'const ANY = "([^"]+)"', _ios).group(1), re.search(r"const CASED = '([^']+)'", _ios).group(1).replace('/', r'\/'))
bad, good = [], 0


def check(ok, what):
    global good
    if ok: good += 1
    else:
        bad.append(what)
        print('  FAULT', what, flush=True)


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass


# What the phone does for an app, played by the test: nothing leaves this machine. What is asked of Claude is kept in __sent.
HOST = """window.__sent = []; window.host = { photo: async () => ({ id: 'photo-1', thumb: 'data:image/gif;base64,R0lGODlhAQABAAAAACw=', w: 1, h: 1 }), food: async (o) => { __sent.push(['food', o]); return window.__answer ? JSON.parse(window.__answer) : null; },
  ai: async (a, o) => { __sent.push(['ai', a, o || null]); return window.__answer ? JSON.parse(window.__answer) : null; }, web: async () => null, importRows: async () => null, adult: async () => true%s };"""
OPEN = ", open: (id) => { __sent.push(['open', id]); }"
# What a person can see: the top page and what is open over it, with the words of the boxes.
SEEN = """() => { const show = (e) => { const s = getComputedStyle(e); return s.display !== 'none' && s.visibility !== 'hidden'; }; const out = [];
  const walk = (n) => { if (n.nodeType === 3) { if (n.nodeValue.trim()) out.push(n.nodeValue.replace(/\\s+/g, ' ').trim()); return; } if (n.nodeType !== 1 || /^(SCRIPT|STYLE)$/.test(n.tagName) || !show(n)) return;
    if (/^(INPUT|TEXTAREA)$/.test(n.tagName)) { if (n.value) out.push(String(n.value)); if (n.placeholder) out.push(n.placeholder); }
    const l = n.getAttribute('aria-label'); if (l) out.push(l); n.childNodes.forEach(walk); }; walk(document.body); return out.join('\\n'); }"""
SAVED = "() => { const o = {}; for (const k of Object.keys(localStorage)) if (k.startsWith('ui:')) o[k.slice(3)] = JSON.parse(localStorage.getItem(k)); return o; }"
SHUT = """() => { for (let i = 0; i < 6; i++) { const s = [...document.querySelectorAll('.ui-sheet')].filter((e) => !e.hidden && e.id !== 'ui-mile' && getComputedStyle(e).display !== 'none'); if (!s.length) break; for (const e of s.reverse()) try { UI.close(e.id); } catch (x) {} } }"""


VIEWS = {'brief': ['#wx-open'], 'subs': ['[data-v="list"]', '[data-v="spend"]', '[data-v="cal"]'], 'chores': ['[data-pick]']}


class Phone:
    def __init__(self, browser, app, saved=None, page=None, opens=True, host=True, usa=False):
        self.app, self.page = app, page or app
        self.ctx = browser.new_context(viewport={'width': 402, 'height': 874}, has_touch=True, timezone_id='Europe/London', locale='en-GB', reduced_motion='reduce')
        if host: self.ctx.add_init_script(HOST % (OPEN if opens else ''))
        if host and usa: self.ctx.add_init_script("window.host.sos = '911'; window.host.us = true;")
        if saved: self.ctx.add_init_script("if(!localStorage.getItem('__put')){const s=%s;for(const k in s)localStorage.setItem('ui:'+k,JSON.stringify(s[k]));localStorage.setItem('__put','1')}" % json.dumps(saved))
        self.pg = self.ctx.new_page()
        self.pg.on('pageerror', lambda e: check(False, f'{self.app}: the page broke: {str(e)[:180]}'))
        self.pg.clock.install(time=NOW)
        self.open()

    def open(self):
        self.pg.goto(f'http://127.0.0.1:{PORT}/{self.page}.html')
        self.wait(1200)
        return self

    def wait(self, ms=450):
        self.pg.clock.run_for(ms)
        self.pg.wait_for_timeout(40)

    def js(self, code, a=None): return self.pg.evaluate(code, a)
    def seen(self): return self.js(SEEN)

    def tap(self, sel, ms=450, must=True):
        """A tap on the first of these that is there; where several are, the one on the page that is up."""
        hit = self.js("(s) => { const all = [...document.querySelectorAll(s)]; const e = all.find((x) => x.offsetParent) || all[0]; if (e) e.click(); return !!e; }", sel)
        if must: check(hit, f'{self.app}: nothing to tap at {sel}')
        self.wait(ms)
        return hit

    def says(self, words, ms=450):
        """A tap on the button that starts with these words."""
        hit = self.js("(w) => { const e = [...document.querySelectorAll('button, a, [role=button]')].find((x) => x.offsetParent && x.textContent.trim().startsWith(w)); if (e) e.click(); return !!e; }", words)
        check(hit, f'{self.app}: no button says "{words}"')
        self.wait(ms)

    def type(self, sel, text):
        ok = self.js("([s, t]) => { const e = document.querySelector(s); if (!e) return false; e.value = t; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); return true; }", [sel, text])
        check(ok, f'{self.app}: no box at {sel}')
        self.wait(200)

    def tabs(self): return self.js("() => [...new Set([...document.querySelectorAll('.ui-screen:not([hidden]) [data-tab]')].filter((e) => e.offsetParent).map((e) => e.dataset.tab))]")

    def settings(self):
        """Opens the app's settings, wherever its button is; False when it has none."""
        for s in ('[data-settings]', '#open-set', '[data-tab=set]', '[aria-label=Settings]'):
            if self.js("(s) => { const e = [...document.querySelectorAll(s)].find((x) => x.offsetParent); if (e) e.click(); return !!e; }", s):
                self.wait()
                return True
        return False

    def everything(self):
        """The words on every tab and in Settings."""
        out = [self.seen()]
        for t in self.tabs():
            self.tap(f'.ui-screen:not([hidden]) [data-tab="{t}"]')
            out.append(self.seen())
            for i in range(self.js("() => [...document.querySelectorAll('.ui-screen:not([hidden]) [aria-expanded=false]')].filter((e) => e.offsetParent).length")):  # a card that is shut shows its words once it is opened
                self.js("(i) => { const e = [...document.querySelectorAll('.ui-screen:not([hidden]) [aria-expanded=false]')].filter((x) => x.offsetParent)[i]; if (e) e.click(); }", i)
                self.wait(400)
                out.append(self.seen())
        if VIEWS.get(self.app): self.open()
        for v in VIEWS.get(self.app, []):  # and the other ways of looking at the same page
            if self.tap(f'.ui-screen:not([hidden]) {v}', must=False): out.append(self.seen())
        self.open()
        if self.settings(): out.append(self.seen())
        return '\n'.join(out)

    def close(self): self.ctx.close()


# ---------- saved ----------

# Shapes from further back than the pages kept in the file, and choices somebody may have made that are not offered any more.
# (what it is, the app, what was saved, words that must still be on a screen, and words that may not be on any)
OLDER = [
    ('a plan of 23 hours, chosen when it was offered', 'fasting', {'fasting:v1': {'plan': 23, 'run': None, 'fasts': [{'id': 'f1', 's': 1797800000000, 'e': 1797882800000, 'goal': 23, 'feel': 'ok'}], 'weekly': 4, 'sound': True, 'water': {}, 'weights': [], 'unit': 'kg'}}, ['23']),
    ('fertile days, shown before they could be switched off', 'periods', {'periods:v1': {'periods': [{'s': '2026-11-14', 'e': '2026-11-18'}, {'s': '2026-12-11', 'e': '2026-12-15'}], 'logs': {'2026-12-20': {'sym': ['cramps']}}, 'set': {'cycle': 28, 'len': 5, 'luteal': 14, 'temp': 'c', 'fert': True, 'bbt': False}, 'setup': True}}, ['Fertile']),
    ('selfies an AI once read', 'skincare', {'skincare:v1': {'set': {'skin': 'Oily', 'ease': True, 'conc': ['breakouts'], 'preg': True}, 'adult': True, 'prods': [{'id': 'p1', 'name': 'Night drops', 'brand': '', 'type': 'treatment', 'act': ['ret'], 'am': False, 'pm': True, 'days': 'alt', 'start': '2026-11-01', 'status': 'use'}], 'done': {}, 'diary': {}, 'chat': [{'me': 1, 't': 'Can I use it every night?'}, {'me': 0, 't': 'Start with two nights a week.'}], 'checks': [{'id': 'c1', 'd': '2026-12-01', 't': 0, 'thumb': 'data:image/gif;base64,R0lGODlhAQABAIAAAMLCwgAAACH5BAAAAAAALAAAAAABAAEAAAICRAEAOw==', 'a': {'breakouts': 2}, 's': {'breakouts': 54}, 'z': ['chin'], 'light': 'good', 'type': 'oily', 'sum': 'A few spots along your chin.'}]}}, ['Night drops', 'Your last photo']),
    ('a goal worked out from a body weight', 'water', {'water:v1': {'goal': 2450, 'unit': 'ml', 'drinks': [{'id': 'd1', 't': 1797940800000, 'ml': 250, 'k': 'water'}], 'cups': [150, 250, 330, 500], 'boost': {}, 'ch': {}, 'won': [], 'caff': 200, 'prof': {'kg': 74, 'act': 1}}}, ['2,450', '250 ml']),
    ('a daily goal typed in below the floor', 'calories', {'calories:v1': {'v': 1, 'goal': {'kcal': 1100, 'p': 80, 'c': 120, 'f': 33, 'how': 'typed'}, 'days': {'2026-12-22': {'items': [{'id': 'a1', 'meal': 'b', 'name': 'Porridge with honey', 'k': 320, 'p': 9, 'c': 54, 'f': 7, 'amt': '1 portion', 'src': 'words', 'at': 1797931200000}], 'water': 500, 'burn': []}}, 'foods': {}, 'weights': {}, 'units': {'e': 'kcal', 'w': 'kg', 'h': 'cm'}, 'opt': {}, 'water': {'goal': 2000, 'glass': 250}, 'ob': 1}}, ['Porridge with honey', '1,100', '780']),
    ('one weigh-in', 'weight', {'weight:v1': {'log': [{'d': '2026-12-22', 'kg': 80.2}], 'set': {'unit': 'kg', 'adult': True, 'h': 175, 'hunit': 'cm'}}}, ['80.2'], [r'(?<![\d.])0\.0(?!\d)']),
    ('one place, from before there could be several', 'brief', {'brief:v1': {'place': {'name': 'Leeds', 'region': 'England', 'country': 'United Kingdom', 'lat': 53.8, 'lon': -1.55}, 'day': {'date': '2026-12-22', 'items': [{'id': 'a', 't': 'Book a haircut', 'done': False}]}}}, ['Book a haircut']),
    ('a way to pay that has another name on the screen now', 'subs', {'subs:v1': {'subs': [{'id': 's1', 'at': 1797943200000, 'hist': [], 'unit': 'm', 'n': 1, 'trial': False, 'tend': None, 'card': 'Debit card', 'note': 'Ask Sam', 'start': '2025-03-01', 'name': 'Film club', 'price': 9.99, 'cat': 'tv', 'next': '2026-12-28', 'via': 'play'}], 'cur': '£', 'per': 'm', 'sort': 'date'}}, ['Film club']),
]
# What may be another value after the app is opened, with the reason. Everything else must be exactly as it was.
MAY = {
    'brief': [(r'brief:v1\.place$', 'one place becomes the first of several, as it has since 17 December')],
}


def differ(a, b, at=''):
    """Every place where something that was saved is gone, or is another value. What is new does not count."""
    if isinstance(a, dict) and isinstance(b, dict): return [x for k in a for x in (differ(a[k], b[k], f'{at}.{k}' if at else k) if k in b else [f'{at}.{k} is gone'])]
    if isinstance(a, list) and isinstance(b, list):
        if len(b) < len(a): return [f'{at} had {len(a)}, and has {len(b)}']
        return [x for i, v in enumerate(a) for x in differ(v, b[i], f'{at}[{i}]')]
    if isinstance(a, (int, float)) and isinstance(b, (int, float)) and not isinstance(a, bool) and abs(a - b) < 1e-9: return []
    return [] if a == b else [f'{at} was {json.dumps(a, ensure_ascii=False)[:60]}, and is {json.dumps(b, ensure_ascii=False)[:60]}']


def opened(browser, app, what, data, words, moves=(), never=()):
    p = Phone(browser, app, saved=data)
    said = p.everything()
    p.wait(1500)
    after = p.js(SAVED)
    p.close()
    place = lambda d: re.sub(r'\[\d+\]', '[]', d.split(' ')[0])
    lost = [d for d in differ(data, after) if place(d) not in moves and not any(re.search(r, place(d)) for r, _ in MAY.get(app, []))]
    check(not lost, f'{app}, {what}: not as it was saved after opening it: {"; ".join(lost[:4])}{f" and {len(lost) - 4} more" if len(lost) > 4 else ""}')
    flat = re.sub(r'\s+', ' ', said)
    for w in never: check(not re.search(w, flat), f'{app}, {what}: shows {(re.search(w, flat) or [""])[0]!r}')
    gone = [w for w in words if w not in flat]
    check(not gone, f'{app}, {what}: no longer on any screen: {", ".join(gone[:6])}{f" and {len(gone) - 6} more" if len(gone) > 6 else ""}')


def part_saved(browser):
    kept = json.loads(gzip.decompress(SAVES.read_bytes()))
    n = 0
    for app in NAMES or ALL:
        check(app in kept, f'{app}: nothing is kept in {SAVES.name} to open it with')
        if app not in kept: continue
        k = kept[app]
        opened(browser, app, 'a few weeks saved', k['data'], k['words'], set(k['moves']))
        n += 1
    m = 0
    for what, app, data, words, *never in OLDER:
        if NAMES and app not in NAMES: continue
        opened(browser, app, what, data, words, never=never[0] if never else [])
        m += 1
    print(f'saved: {n} apps opened with what an older version saved and {m} older shapes, every tab and Settings of each', flush=True)


def keep(browser, folder):
    """What the pages in this folder save when they fill themselves with example content, the words of it that stand on their
    screens, and the places in it that such a page changes by itself when it is only opened."""
    global PAGES
    out = {}
    for app in ALL:
        p = Phone(browser, app, page=app + '-demo')
        p.everything()
        data = p.js(SAVED)
        p.close()
        def small(v):  # a picture is kept as a dot: this is about what is read, not about pictures
            if isinstance(v, dict): return {k: small(x) for k, x in v.items()}
            if isinstance(v, list): return [small(x) for x in v]
            return 'data:image/gif;base64,R0lGODlhAQABAIAAAMLCwgAAACH5BAAAAAAALAAAAAABAAEAAAICRAEAOw==' if isinstance(v, str) and v.startswith('data:') and len(v) > 200 else v
        data = small(data)
        p = Phone(browser, app, saved=data)
        said = re.sub(r'\s+', ' ', p.everything())
        p.wait(1500)
        moves = sorted({re.sub(r'\[\d+\]', '[]', d.split(' ')[0]) for d in differ(data, p.js(SAVED))})
        p.close()
        texts = set()
        def words(v):
            if isinstance(v, dict): [words(x) for x in v.values()]
            elif isinstance(v, list): [words(x) for x in v]
            elif isinstance(v, str) and 4 <= len(v) <= 80 and re.search(r'[a-z]{3}', v, re.I) and (' ' in v or v[:1].isupper()) and not re.match(r'data:|#|\d{4}-', v): texts.add(v)
        words(data)
        out[app] = {'data': data, 'words': sorted(t for t in texts if t in said), 'moves': moves}
        print(f'{app}: {len(json.dumps(data))} letters saved, {len(out[app]["words"])} words of theirs on its screens{", it changes " + ", ".join(moves) if moves else ""}', flush=True)
    SAVES.write_bytes(gzip.compress(json.dumps(out, ensure_ascii=False, separators=(',', ':')).encode(), mtime=0))


# ---------- words ----------

FIND = "(text) => { const NEVER = %s.concat(%s); return NEVER.map(([re, why]) => { const m = re.exec(text); return m ? why + ': \"' + text.slice(Math.max(0, m.index - 40), m.index + 50).replace(/\\s+/g, ' ') + '\"' : ''; }).filter(Boolean); }" % (NEVER, OTHERS)
# Everything on the page that is up that can be tapped, one of each kind: two rows of a list that do the same count once.
KINDS = """() => { const top = [...document.querySelectorAll('.ui-screen')].filter((s) => !s.hidden && s.offsetParent !== null).pop() || document.body; const had = new Set(), out = [];
  [...top.querySelectorAll('button, a, [role=button], [role=tab], label')].forEach((e, i) => { if (!e.offsetParent || e.disabled || e.matches('[data-back], [data-tab]') || e.closest('.ui-tabbar')) return;
    const key = e.tagName + '|' + (e.id || String(e.className).split(' ').slice(0, 2).join(' ') + '|' + Object.keys(e.dataset).sort().join(',')) + '|' + (e.id ? '' : e.closest('[id]') ? e.closest('[id]').id : ''); if (had.has(key)) return; had.add(key); e.setAttribute('data-hx', String(i)); out.push(String(i)); }); return out; }"""


# Two small faults found on 22 December: a row that calls a helpline had a browser's blue underline, and a product's page had the same
# heading twice.
SMALL = """() => { const out = []; const on = (e) => e.offsetParent !== null; [...document.querySelectorAll('a.ui-row')].filter(on).forEach((a) => { if (/underline/.test(getComputedStyle(a).textDecorationLine)) out.push('a row that is a link is underlined: ' + a.textContent.trim().slice(0, 40)); });
  const top = [...document.querySelectorAll('.ui-screen')].filter((s) => !s.hidden && s.offsetParent !== null).pop(); const heads = top ? [...top.querySelectorAll('h2')].filter(on).map((h) => h.textContent.trim()).filter(Boolean) : []; heads.filter((h, i) => heads.indexOf(h) !== i).forEach((h) => out.push('the same heading twice on one page: ' + h)); return out; }"""


def part_words(browser):
    taps = 0
    for app in [a for a in NAMES or HEALTH if a in HEALTH]:
        faults = set()
        p = Phone(browser, app, page=app + '-demo')
        def read():
            said = p.seen()
            for by, title, _ in SOURCES.values(): said = said.replace(title.replace("\\'", "'"), ' ')  # a page's title is its own ("Overweight and obesity in adults")
            faults.update(p.js(FIND, said))
            faults.update(p.js(SMALL))
        read()
        bases = ['home'] + p.tabs() + ['settings']
        go = lambda b: (p.open(), p.settings() if b == 'settings' else p.tap(f'.ui-screen:not([hidden]) [data-tab="{b}"]', must=False) if b != 'home' else None)
        for base in bases:
            go(base)
            read()
            for k in p.js(KINDS):
                if not p.js("(k) => { const e = document.querySelector('[data-hx=\"' + k + '\"]'); if (!e || !e.offsetParent) return false; e.click(); return true; }", k):
                    go(base); p.js(KINDS)
                    if not p.js("(k) => { const e = document.querySelector('[data-hx=\"' + k + '\"]'); if (!e || !e.offsetParent) return false; e.click(); return true; }", k): continue
                p.wait(500)
                taps += 1
                read()
                p.js(SHUT)
                p.wait(350)
        for f in sorted(faults): check(False, f'{app}: {f}')
        check(not faults, f'{app}: {len(faults)} in all')
        p.close()
    print(f'words: {len([a for a in NAMES or HEALTH if a in HEALTH])} health apps, {taps} buttons tapped and what each opened read', flush=True)


# ---------- asks ----------

Q = 'Zebra quartz jumping 4417'
NO = "That's one for a doctor or a pharmacist, so we can't answer it here."


class Ask:
    """One place that asks Claude: how it is reached, what is sent, a good answer and the words of it that must show."""
    def __init__(self, app, job, go, answer, shows, words='', opts=None, made=True): self.__dict__.update(locals())


def notes(p):
    p.tap('#empty-notes', must=False) or p.says('Make cards')
    p.type('#nt-text', Q)
    p.tap('#nt-go', 900)


def explain(p):
    p.tap('#hero-review')
    p.tap('#rv-why', 900)


def pack(p):
    p.tap('#home [data-tab=shelf], .ui-screen:not([hidden]) [data-tab=shelf]')
    p.js("() => { const e = [...document.querySelectorAll('.ui-screen:not([hidden]) [data-p]')].find((x) => x.offsetParent); if (e) e.click(); }")
    p.wait()
    p.tap('#pd-ing')
    p.js("() => { const e = [...document.querySelectorAll('.ui-sheet button')].find((x) => x.offsetParent && /photo/i.test(x.textContent)); if (e) e.click(); }")
    p.wait(900)


def meal(p):
    """The calorie app's own words for a meal: its + on the bar, then Describe it."""
    p.js("() => { const e = [...document.querySelectorAll('.ui-screen:not([hidden]) .ui-tabadd, .ui-screen:not([hidden]) [aria-label=\"Log food\"], .ui-screen:not([hidden]) [aria-label=\"Add\"]')].find((x) => x.offsetParent); if (e) e.click(); }")
    p.wait()


def new_recipe(p):
    p.tap('.ui-screen:not([hidden]) [data-tab=rc]')
    p.js("() => { const e = [...document.querySelectorAll('.ui-screen:not([hidden]) .ui-roundbtn')].find((x) => x.offsetParent && /add|new/i.test(x.getAttribute('aria-label') || '')); if (e) e.click(); }")
    p.wait()


EATEN = {'items': [{'name': 'lentil soup', 'grams': 300, 'kcal': 240, 'protein': 14, 'carbs': 32, 'fat': 5}], 'total': {'kcal': 240, 'protein': 14, 'carbs': 32, 'fat': 5}, 'sure': 'medium', 'barcode': '', 'note': ''}
ASKS = [
    Ask('calories', 'food', lambda p: (meal(p), p.tap('[data-opt=say]'), p.type('#say-in', Q), p.tap('#say-go', 900)), EATEN, 'Lentil soup', Q),
    Ask('calories', 'food', lambda p: (meal(p), p.tap('[data-opt=snap]', 1200)), EATEN, 'Lentil soup', '', {'photo': 'photo-1'}),
    Ask('sleep', 'coach', lambda p: (p.tap('#open-coach'), p.type('#k-in', Q), p.tap('#k-send', 900)), {'text': 'Keep the same time to get up.'}, 'Keep the same time to get up.', Q, {'about': 'sleep'}),
    Ask('quit', 'coach', lambda p: (p.tap('[data-sup=talk]'), p.type('#k-in', Q), p.tap('#k-send', 900)), {'text': 'Walk to the end of the road.'}, 'Walk to the end of the road.', Q, {'about': 'quitting'}),
    Ask('skincare', 'coach', lambda p: (p.tap('#t-ask'), p.type('#ak-q', Q), p.tap('#ak-go', 900)), {'text': 'Sunscreen goes on last.'}, 'Sunscreen goes on last.', Q, {'about': 'skin care'}),
    Ask('skincare', 'read', pack, {'found': True, 'lines': ['Aqua', 'Squalane', 'Allantoin', 'Bisabolol']}, 'Squalane', '', {'what': 'ingredients', 'photo': 'photo-1'}),
    Ask('flashcards', 'explain', explain, {'text': 'It is the powerhouse of the cell.'}, 'It is the powerhouse of the cell.', None),
    Ask('books', 'read', lambda p: (p.tap('[data-add]'), p.tap('#a-scan', 900)), {'found': True, 'lines': ['9780141036144']}, '9780141036144', '', {'what': 'number', 'photo': 'photo-1'}, made=False),
    Ask('intervals', 'steps', lambda p: (p.tap('#h-new'), p.type('#e-say', Q), p.tap('#e-sayb', 900)), {'name': 'Warm up', 'steps': [{'name': 'Stretch', 'secs': 40}, {'name': 'Jog', 'secs': 60}], 'rounds': 2, 'restEach': 10, 'restRound': 0, 'ready': 5, 'cool': 0}, 'Stretch', Q),
    Ask('meals', 'recipe', lambda p: (new_recipe(p), p.says('Paste a recipe'), p.type('#ps-x', Q), p.tap('#ps-go', 1400)),
        {'found': True, 'title': 'Lentil soup', 'serves': 4, 'minutes': 30, 'ingredients': ['200 g red lentils', '1 onion'], 'steps': ['Fry the onion.', 'Add the lentils.'], 'meal': 'lunch', 'source': ''}, 'Lentil soup', Q),
    Ask('meals', 'food', lambda p: (new_recipe(p), p.says('Type it in'), p.type('#ed-s', '4'), p.type('#ed-i', Q), p.tap('#ed-est', 900)), EATEN, 'Estimated by AI from the ingredients', 'A whole recipe that serves 4: ' + Q),
    Ask('planner', 'plan', lambda p: (p.tap('.ui-screen:not([hidden]) [data-tab=ai]'), p.type('#ai-q', Q), p.tap('#ai-go', 900)), {'tasks': [{'title': 'Swim lengths', 'start': '16:00', 'mins': 45}]}, 'Swim lengths', Q, {'from': None, 'until': None, 'taken': None}),
    Ask('shopping', 'read', lambda p: (p.says('Paste a list'), p.tap('#p-photo', 900)), {'found': True, 'lines': ['2 tins tomatoes', '6 eggs']}, 'Eggs', '', {'what': 'list', 'photo': 'photo-1'}),
    Ask('shopping', 'read', lambda p: (p.tap('#cd-add'), p.tap('#cf-read', 900)), {'found': True, 'lines': ['Corner Shop', '6339 8812 0045 1123']}, '6339881200451123', '', {'what': 'number', 'photo': 'photo-1'}),
    Ask('flashcards', 'cards', notes, {'cards': [{'term': 'Osmosis', 'definition': 'Water through a membrane.', 'wrong': []}]}, 'Water through a membrane.', Q, {'n': 20}),
]
JOBS = set(re.findall(r"^    id: '(\w+)',", (ROOT / 'supabase/functions/net/jobs.ts').read_text(), re.M))


def texts(v):
    if isinstance(v, dict): return [x for y in v.values() for x in texts(y)]
    if isinstance(v, list): return [x for y in v for x in texts(y)]
    return [v] if isinstance(v, str) else []


def part_asks(browser):
    n = 0
    for a in ASKS:
        if NAMES and a.app not in NAMES: continue
        n += 1
        what = f'{a.app}, {a.job}'
        page = 'flashcards' if a.go is notes else a.app + '-demo'
        p = Phone(browser, a.app, page=page)
        saved = p.js(SAVED)
        p.js('(o) => { window.__answer = JSON.stringify(o); }', {**a.answer, 'ai': True})
        a.go(p)
        sent = [s for s in p.js('() => window.__sent') if s[0] in ('ai', 'food')]
        check(len(sent) == 1, f'{what}: {len(sent)} questions to Claude from one tap')
        if len(sent) == 1 and sent[0][0] == 'food':  # a meal has a kind of its own on the server: words or a photo, and nothing else
            o = dict(sent[0][1])
            words = o.pop('text', '')
            check(a.job == 'food', f'{what}: asked as a meal')
        elif len(sent) == 1:
            words, o = sent[0][1], sent[0][2] or {}
            check(o.get('job') == a.job and a.job in JOBS, f'{what}: the question names {o.get("job")!r}')
        if len(sent) == 1:
            if a.words is not None: check(words == a.words, f'{what}: sent {words[:120]!r}, and what was typed is {a.words!r}')
            extra = {k: v for k, v in o.items() if k not in ('job', 'about', 'what', 'n', 'photo', 'from', 'until', 'taken')}
            check(not extra, f'{what}: sent with it: {extra}')
            for k, v in (a.opts or {}).items():
                got = o.get(k)
                if k == 'photo' and isinstance(got, dict): got = got.get('id')
                if v is not None: check(got == v, f'{what}: {k} is {got!r}, not {v!r}')
            check(all(re.fullmatch(r'\d\d:\d\d-\d\d:\d\d', t) for t in o.get('taken') or []), f'{what}: when they are busy is more than times: {o.get("taken")}')
            # A word of theirs that is saved, in anything that was sent (a card that is explained is the thing they asked about).
            rest = json.dumps([words if a.words is not None else '', {k: v for k, v in o.items() if k != 'photo'}], ensure_ascii=False)
            leaks = [t for t in set(texts(saved)) if len(t) > 5 and re.search('[a-z]{3}', t, re.I) and not t.startswith('data:') and t in rest and t not in a.words] if a.words is not None else []
            check(not leaks, f'{what}: sent something that is saved: {leaks[:3]}')
        said = p.seen()
        check(a.shows in said, f'{what}: the answer does not show')
        if a.made: check(len(re.findall(r'\bAI\b', said)) >= 1 and 'can be wrong' in said, f'{what}: the screen does not say that an AI wrote it, so it can be wrong')
        p.close()
        # turned down, with the server's own sentence, and then nothing at all
        for how, answer in (('an answer that says no', {**{k: [] if isinstance(v, list) else False if isinstance(v, bool) else 0 if isinstance(v, (int, float)) else '' for k, v in a.answer.items()}, 'ai': False, 'no': NO}), ('no answer', None)):
            p = Phone(browser, a.app, page=page)
            if answer: p.js('(o) => { window.__answer = JSON.stringify(o); }', answer)
            before = p.seen()
            a.go(p)
            p.wait(300)
            said = p.seen()
            if answer: check(NO in said.replace('’', "'"), f'{what}: {how}, and its sentence is not on the screen')
            else: check(not re.search(r'(?:Reading|Making|Thinking|Looking|Working)[^\n]{0,24}…', said) and said != before, f'{what}: {how}, and the screen still waits or says nothing')
            check(a.shows not in said or a.shows in before, f'{what}: {how}, and an answer shows all the same')
            p.close()
    print(f'asks: {n} places that ask Claude, each with a good answer, one that says no and none', flush=True)


# ---------- lookups ----------

LOOKUPS = [
    ('countdown', '', lambda p: (p.js("() => { const e = [...document.querySelectorAll('.ui-screen:not([hidden]) [data-add], .ui-screen:not([hidden]) #fab, .ui-screen:not([hidden]) #h-add, .ui-screen:not([hidden]) #e-first, .ui-screen:not([hidden]) .ui-tabadd, #d-add')].find((x) => x.offsetParent) || document.querySelector('#d-add'); if (e) e.click(); }"), p.wait(), p.tap('#e-phfind'), p.type('#e-findq', 'Lisbon'), p.tap('#e-findgo', 700))),
    ('savings', '', lambda p: (p.js("() => { const e = [...document.querySelectorAll('.ui-screen:not([hidden]) [data-add], .ui-screen:not([hidden]) #fab, .ui-screen:not([hidden]) #h-add, .ui-screen:not([hidden]) #h-new, .ui-screen:not([hidden]) .ui-tabadd')].find((x) => x.offsetParent); if (e) e.click(); }"), p.wait(), p.tap('#gf-find'), p.type('#gf-q', 'Lisbon'), p.tap('#gf-go', 700))),
    ('flashcards', '-demo', lambda p: (p.tap('.fc-setcard'), p.tap('#set-more'), p.says('Edit set'), p.tap('[data-img]'), p.tap('#pc-find', 700))),
]


def part_lookups(browser):
    n = 0
    for app, kind, go in LOOKUPS:
        if NAMES and app not in NAMES: continue
        n += 1
        p = Phone(browser, app, page=app + kind)
        go(p)
        said = p.seen()
        check('Nothing was looked up' in said, f'{app}: a picture that was never looked up, and it does not say so')
        check(not re.search(r'No picture found|Nothing found for that', said), f'{app}: says none was found, when nothing was looked up')
        p.close()
    print(f'lookups: {n} apps that find a picture, with no answer', flush=True)


# ---------- sources ----------

def part_sources(browser):
    n = rows = 0
    for app in [a for a in NAMES or HEALTH if a in HEALTH]:
        page = (PAGES / f'{app}.html').read_text()
        m = re.search(r'<script type="application/json" id="ui-sources">([\s\S]*?)</script>', page)
        if app == 'meditate' and not m: continue  # it states no health fact
        check(bool(m), f'{app}: no list of sources')
        if not m: continue
        every = json.loads(m.group(1))
        n += 1
        # a row marked us is only for an American phone, and one marked uk is never on it (30 December 2026)
        for opens, usa in ((True, False), (False, False)) + (((True, True),) if any(r.get('us') for r in every) else ()):
            mine = [r for r in every if not r.get('uk' if usa else 'us')]
            p = Phone(browser, app, page=app + '-demo', opens=opens, usa=usa)
            check(p.settings(), f'{app}: no way to its settings')
            hit = p.js("() => { const e = [...document.querySelectorAll('.ui-screen:not([hidden]) .ui-row, .ui-screen:not([hidden]) button, .ui-sheet:not([hidden]) button')].find((x) => /^Sources/.test(x.textContent.trim())); if (e) e.click(); return !!e; }")
            check(hit, f'{app}: no row called Sources in its settings')
            p.wait()
            said = p.js("() => { const s = document.querySelector('#sh-src'); return s && !s.hidden ? s.innerText : ''; }")
            for r in mine: check(r['title'] in said and r['by'] in said, f'{app}: Sources does not show {r["title"]}')
            check(not any(r['title'] in said for r in every if r.get('us')) or usa, f'{app}: an American source on a British phone')
            sent = p.js("() => { window.__sent = []; [...document.querySelectorAll('#sh-src .ui-row')].forEach((e) => e.click()); return window.__sent; }")
            if opens:
                check([s[:2] for s in sent] == [['open', r['id']] for r in mine], f'{app}: a tap on a source sends {str(sent)[:120]}')
                check(all(s[1] in SOURCES for s in sent), f'{app}: a source that is not on the fixed list')
                rows += len(mine)
            else: check(not sent and not p.js("() => !!document.querySelector('#sh-src a, #sh-src button.ui-row')"), f'{app}: a source looks like it can be tapped where nothing opens it')
            p.close()
    print(f'sources: {n} apps, {rows} rows, each on the fixed list of {len(SOURCES)}', flush=True)


def part_growth(browser):
    if NAMES and 'baby' not in NAMES: return
    against = re.compile(r'centile|growth chart|growth standard|girl or a boy|for the growth|outside the lines|\b(?:2nd|9th|25th|50th|75th|91st|98th)\b', re.I)
    seen = {}
    marked = lambda a: a.replace('<html', '<html data-growth="plain"', 1)
    # The iPhone app's file has nothing between its marks (withoutLines in vite.config.ts; scripts/ios-check.mjs looks at the real one).
    cut = lambda a: re.sub(r'/\*lines>\*/[\s\S]*?/\*<lines\*/|<!--lines>-->[\s\S]*?<!--<lines-->|\n\{"id":"(?:who|rcpch)-growth"[^\n]*', '', marked(a)).replace('Centile lines, and weight in', 'Weight in')
    page = {'plain': marked, 'phone': cut}
    for how in ('plain', 'phone', 'web'):
        p = Phone(browser, 'baby', page='baby-demo')
        if how in page:
            p.pg.route('**/baby*.html', lambda r: (lambda a: r.fulfill(response=a, body=page[how](a.text())))(r.fetch()))
            p.open()
        said = [p.everything()]
        p.open()
        p.tap('[data-ins]')
        said.append(p.seen())
        line = p.js("() => document.querySelectorAll('#in-grow svg').length")
        p.tap('#in-gr-open')
        shapes = {}
        for k in ('w', 'l', 'h'):
            p.tap(f'#gr-k [data-v="{k}"]')
            said.append(p.seen())
            shapes[k] = p.js("() => { const s = document.querySelector('#gr-body .bb-gchart svg'); return s ? [s.querySelectorAll('path').length, s.querySelectorAll('circle').length, document.querySelectorAll('#gr-body .bb-grow').length] : null; }")
        p.tap('#gr-body [data-srcs]')
        said.append(p.seen())
        p.close()
        first = Phone(browser, 'baby')  # nobody added yet: the question on the way in
        if how in page:
            first.pg.route('**/baby*.html', lambda r: (lambda a: r.fulfill(response=a, body=page[how](a.text())))(r.fetch()))
            first.open()
        said.append(first.seen())
        first.close()
        seen[how] = (sorted(set(m.lower() for m in against.findall('\n'.join(said)))), line, shapes)
    for how in page:
        words, line, shapes = seen[how]
        check(not words, f'baby, {how}: it still says {words}')
        check(line == 1, f'baby, {how}: no weight line in Insights')
        for k, s in shapes.items(): check(bool(s) and s[0] <= 1 and s[1] > 0 and s[1] == s[2], f'baby, {how}, {k}: the chart should be one line and a dot for each entry: {s}')
    check(len(seen['web'][0]) > 5 and all(s and s[0] > 7 for s in seen['web'][2].values()), f'baby, web link: the centile lines should be as they were: {seen["web"]}')
    print(f'growth: App Store version {seen["plain"][2]}, the iPhone\'s own file {seen["phone"][2]}, web {seen["web"][2]}', flush=True)


def part_fertile(browser):
    """Period Tracker guesses fertile days on the web link, where somebody switched them on, and never in the App Store version."""
    if NAMES and 'periods' not in NAMES: return
    guess = re.compile(r'fertile|ovulation(?! (?:test|and pregnancy test))', re.I)
    days = {'periods:v1': {'periods': [{'s': '2026-10-17', 'e': '2026-10-21'}, {'s': '2026-11-14', 'e': '2026-11-18'}, {'s': '2026-12-12', 'e': '2026-12-16'}], 'logs': {}, 'setup': True, 'set': {'cycle': 28, 'len': 5, 'luteal': 14, 'temp': 'c', 'fert': True, 'bbt': False}}}
    off = lambda a: re.sub(r'<html\b', '<html data-off="fert"', a, count=1)
    cut = lambda a: re.sub(r'\{\n"id": "fert",[\s\S]*?\n\},\n', '', re.sub(r'/\*lines>\*/[\s\S]*?/\*<lines\*/', '', a))  # as vite.config.ts does for the iPhone app
    page = {'store': off, 'phone': cut, 'web': lambda a: a}
    found = {}
    for how, change in page.items():
        p = Phone(browser, 'periods', saved=days)
        p.pg.route('**/periods.html', lambda r: (lambda a: r.fulfill(response=a, body=change(a.text())))(r.fetch()))
        p.open()
        said = p.everything()
        marks = p.js("() => document.querySelectorAll('.fert, .ovu, .pd-bar i.f, .pd-bar i.o').length")
        found[how] = (sorted(set(m.lower() for m in guess.findall(said))), marks)
        p.close()
    for how in ('store', 'phone'): check(found[how] == ([], 0), f'periods, {how}: it still guesses fertile days: {found[how]}')
    check(len(found['web'][0]) > 1, f'periods, web link: the days somebody switched on should be there: {found["web"]}')
    print(f'fertile: {found}', flush=True)


def part_screen(browser):
    """Sleep and the phone's own lock (23 December 2026). It said "Playing all night", and the sound stopped when the iPhone locked itself."""
    if NAMES and 'sleep' not in NAMES: return
    p = Phone(browser, 'sleep', saved={'sleep:v1': {'nights': {}, 'set': {'goal': 8, 'wake': '07:00'}, 'snd': {'vol': {'rain': 0.4}, 'mins': 0}}})
    p.ctx.add_init_script("""window.__held = 0; const lock = { request: async () => { __held++; return { release: async () => { __held--; } }; } };
      Object.defineProperty(Navigator.prototype, 'wakeLock', { configurable: true, get: () => lock });""")
    p.open()
    def held(yes, what): check(p.js('() => window.__held') == (1 if yes else 0), f'sleep, screen: {what}: {"the screen is not kept on" if yes else "it is still kept on"}')
    p.tap('.ui-screen:not([hidden]) [data-tab=wd]')
    said = p.js("() => [...document.querySelectorAll('#snd-for button')].map((b) => b.textContent + (b.classList.contains('on') ? '*' : ''))")
    check(said == ['15 min', '30 min', '1 hour*'], f'sleep, screen: somebody who had "All night" is offered {said}')
    held(False, 'nothing plays')
    p.tap('[data-snd=rain]'); held(True, 'rain plays')
    p.tap('#snd-stop'); held(False, 'stopped')
    p.tap('[data-m="15"]'); p.tap('[data-snd=sea]'); p.wait(14 * 60000); held(True, 'waves, after 14 of 15 minutes')
    p.wait(65000); held(True, 'while it fades')
    p.wait(30000); held(False, 'faded out')
    p.tap('[data-guide=count]'); held(False, 'a reading opened and not started')
    p.tap('#gd-play'); held(True, 'a reading runs')
    p.tap('#gd-play'); held(False, 'paused')
    p.tap('#gd-play'); p.js("() => UI.close('sh-guide')"); p.wait(900); held(False, 'closed while it read')
    p.close()
    print('screen: Sleep keeps it on only while something plays', flush=True)


def part_links():
    from concurrent.futures import ThreadPoolExecutor
    ua = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130 Safari/537.36'
    go = lambda s: subprocess.run(['curl', '-sS', '-m', '40', '-L', '-A', ua, '-o', '/dev/null', '-w', '%{http_code}', s[1][2]], capture_output=True, text=True).stdout.strip()
    with ThreadPoolExecutor(6) as ex:
        for (k, s), code in zip(SOURCES.items(), ex.map(go, SOURCES.items())):
            # PubMed answers a program with a page that asks whether it is a person (203). It is never got round: look by hand.
            check(code == '200' or k == 'mifflin' and code == '203', f'{k}: {s[2]} answers {code}')
    print(f'links: {len(SOURCES)} addresses asked', flush=True)


if '--links' in sys.argv:
    part_links()
else:
    from playwright.sync_api import sync_playwright
    if arg('keep'): PAGES = pathlib.Path(arg('keep'))
    http.server.ThreadingHTTPServer.allow_reuse_address = True
    server = http.server.ThreadingHTTPServer(('127.0.0.1', PORT), functools.partial(Quiet, directory=str(PAGES)))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        if arg('keep'): keep(browser, PAGES)
        else:
            for name, part in [('saved', part_saved), ('words', part_words), ('asks', part_asks), ('lookups', part_lookups), ('sources', part_sources), ('growth', part_growth), ('fertile', part_fertile), ('screen', part_screen)]:
                if name in ONLY: part(browser)
        browser.close()
print(f'health: {good} checks held, {len(bad)} did not' + ('' if not bad else ':\n  ' + '\n  '.join(bad[:60])))
sys.exit(1 if bad else 0)
