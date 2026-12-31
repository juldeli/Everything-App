"""What a hand-made app says on day one, on a good run, after a missed day, and when a lookup brings nothing (22 December 2026).
Real taps in Chromium, on a clock that is moved from day to day, on the ready-made pages in kit/out. Five parts:

  runs     every app whose row in src/lib/brings.ts has a streak: something logged on five days, one day missed, logged
           again: the run is kept and the missed day is drawn as a freeze. Two days missed in one week: it ends, the best run
           is still shown, and the count starts again at 1. The small sheet comes at 3 and at 7 days, once each, never as the
           app opens and never in an app with milestones of its own
  old      what an earlier version saved opens unchanged: its days still count, and nothing slides up for days long passed
  open     no app greets anyone with a nought: opened new, and straight after its set-up, no figure of 20px or more is 0, 0%
           or £0 (Julian's pick A: the target shows until the first entry). Then every one of its tabs opens
  nothing  every lookup answered with nothing, as after "Not now" or with no signal: no grey loading block is left three
           seconds later, and the brief says so in one line that asks again when it is tapped. The same line comes when an
           answer never arrives, and the brief fills in once the answers do
  small    the small faults of the 20 December review that can be measured, on the example pages

  python3 tests/streaks.py [--only=runs,old,open,nothing,small] [app ...]      (needs scripts/kit-build.sh; about three minutes)"""
import datetime, functools, http.server, json, os, pathlib, re, sys, threading
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
PAGES = pathlib.Path(os.environ.get('KIT_OUT', ROOT / 'kit' / 'out'))
PORT = int(os.environ.get('PORT', '8859'))
ONLY = next((a.split('=', 1)[1].split(',') for a in sys.argv[1:] if a.startswith('--only=')), ['runs', 'old', 'open', 'nothing', 'small'])
NAMES = [a for a in sys.argv[1:] if not a.startswith('-')]
ALL = sorted(p.stem for p in (ROOT / 'kit' / 'models').glob('*.html') if not p.stem.endswith(('-v1', '-draw')))
bad, good = [], 0


def check(ok, what):
    global good
    if ok:
        good += 1
    else:
        bad.append(what)
        print('  FAULT', what)


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass


class Phone:
    """One phone with one app on it. What the app saves stays from day to day; each day it is opened afresh."""
    def __init__(self, browser, app, saved=None, host=None):
        self.app = app
        self.ctx = browser.new_context(viewport={'width': 390, 'height': 784}, has_touch=True, timezone_id='Europe/London', locale='en-GB')
        if host:
            self.ctx.add_init_script(host)
        if saved:
            self.ctx.add_init_script("if(!localStorage.getItem('__put')){const s=%s;for(const k in s)localStorage.setItem('ui:'+k,JSON.stringify(s[k]));localStorage.setItem('__put','1')}" % json.dumps(saved))
        self.pg = None

    def open(self, day, hour=12):
        if self.pg:
            self.pg.close()
        self.day = day
        self.pg = self.ctx.new_page()
        self.pg.on('pageerror', lambda e: check(False, f'{self.app}: the page broke on {day} December: {str(e)[:160]}'))
        self.pg.clock.install(time=datetime.datetime(2026, 12, day, hour, 40, tzinfo=datetime.timezone.utc))
        self.pg.goto(f'http://127.0.0.1:{PORT}/{self.app}.html')
        self.wait(1500)
        return self

    def wait(self, ms):
        self.pg.clock.run_for(ms)
        self.pg.wait_for_timeout(90)

    def tap(self, sel, ms=700):
        try:
            self.pg.locator(sel).locator('visible=true').first.click(timeout=12000)
        except Exception as e:
            why = [x.strip(' -') for x in str(e).splitlines() if re.search('intercepts|not stable|not visible|detached|outside|not enabled', x)]
            raise Exception(f'nothing to tap at {sel} on {self.day} December ({(why or str(e).splitlines())[0][:200]})')
        self.wait(ms)

    def fill(self, sel, text):
        try:
            self.pg.locator(sel).locator('visible=true').first.fill(text, timeout=12000)
        except Exception as e:
            raise Exception(f'nothing to type in at {sel} on {self.day} December ({str(e).splitlines()[0]})')
        self.wait(300)

    def js(self, code, arg=None):
        return self.pg.evaluate(code, arg)

    def text(self, sel):
        return self.js("(s) => { const e = document.querySelector(s); return e && !e.closest('[hidden]') ? e.textContent.replace(/\\s+/g, ' ').trim() : ''; }", sel)

    def saved(self):
        return self.js("() => { const o = {}; for (const k of Object.keys(localStorage)) if (k.startsWith('ui:')) o[k.slice(3)] = JSON.parse(localStorage.getItem(k)); return o; }")

    def sheet(self):
        """The small sheet at 3, 7, 30 and 100 days, if it is up."""
        return self.js("() => { const e = document.querySelector('#ui-mile'); return e && !e.hidden && e.classList.contains('is-open') ? e.textContent.replace(/\\s+/g, ' ').trim() : ''; }")

    def close(self):
        self.ctx.close()


iso = lambda d: '2026-12-%02d' % d
num = lambda pattern, text: int((re.search(pattern, text) or [0, 0])[1])
# this week as seven dots, or a week strip whose days can be tapped: what one day is drawn as
DOTS = "([s, k]) => { const e = document.querySelector(s), d = (new Date(k + 'T12:00').getDay() + 6) % 7; return e && e.children[d] ? e.children[d].className.split(' ')[0] : 'no dots'; }"
STRIP = "([s, k]) => { const b = document.querySelector(s + ' [data-d=\"' + k + '\"]'); return !b ? 'no day' : b.classList.contains('frz') ? 'freeze' : b.querySelector('circle.b') ? 'done' : 'missed'; }"


# ---------- each app with a streak: how it is set up, how something is logged, and where the run is shown ----------
class App:
    sheet = False            # does its row in brings.ts allow the small sheet
    least = 1                # the first count it shows
    week = ('dots', '#run-dots')
    def setup(self, p): pass
    def log(self, p): raise NotImplementedError
    def look(self, p): pass  # go to where the run is shown, if that is not the first screen
    def n(self, p): raise NotImplementedError
    def best(self, p): return None  # the best run, where the app shows it
    def day(self, p, d): return p.js(DOTS if self.week[0] == 'dots' else STRIP, [self.week[1], iso(d)])


class Water(App):
    sheet = True
    least = 2  # since 30 December 2026: a day in a row is said from the second
    def log(self, p): p.tap("#cups [data-cup='1']")
    def n(self, p): return num(r'(\d+) day', p.text('#streak'))
    def day(self, p, d):  # the seven small glasses say it aloud
        say = p.js("k => (document.querySelector(`#week [data-day='${k}']`) || { getAttribute: () => 'no day' }).getAttribute('aria-label')", iso(d))
        return 'freeze' if 'a freeze' in say else 'missed' if 'nothing logged' in say else say if say == 'no day' else 'done'
    def best(self, p):
        p.tap('#home [data-tab=hist]')
        return num(r'(\d+) ?best run', p.text('#hist'))


class Calories(App):
    sheet = True
    week = ('strip', '#week')
    def setup(self, p): p.tap('#ob-later')
    def log(self, p):
        p.tap('#home #fab'); p.tap('[data-more=quick]', 1200); p.fill('#q-kcal', '250'); p.tap('#q-add')
    def n(self, p): return num(r'(\d+)', p.text('#streak'))
    def best(self, p):
        p.tap('#home [data-tab=prog]')
        return num(r'Best: (\d+) days', p.text('#p-streak'))


class Journal(App):
    sheet = True
    def log(self, p): p.tap("#ask [data-quick='5']", 1000); p.tap('#nw-save')
    def n(self, p): return num(r'(\d+) days?$', p.text('#streak'))
    def best(self, p):
        p.tap('#en [data-tab=st]')
        return num(r'Best run ever ?(\d+)', p.text('#st'))


class Flashcards(App):
    def setup(self, p): p.tap('text=Find a ready-made set', 900); p.tap('[data-libadd=cells]', 900); p.open(p.day)
    def log(self, p):
        p.tap('#sets [data-set]', 900); p.tap('#modes [data-mode=flash]', 1200)
        b = p.pg.locator('#fl-wrap').bounding_box(); x, y = b['x'] + b['width'] / 2, b['y'] + b['height'] / 2
        p.pg.mouse.move(x, y); p.pg.mouse.down()
        for i in range(1, 9): p.pg.mouse.move(x + i * 22, y)
        p.pg.mouse.up(); p.wait(900); p.open(p.day, 13)
    def n(self, p): t = p.text('#stat-streak'); return 0 if 'Best' in t else num(r'(\d+)', t)
    def best(self, p):
        p.tap('#stat-streak'); return num(r'Best run: (\d+)', p.text('#sk-head'))


class Books(App):
    week = ('strip', '#stk-week')
    def setup(self, p):
        p.tap('.bk-rbs [data-add]', 1200); p.fill('#e-t', 'A long book'); p.tap('#e-status [data-st=reading]'); p.tap('#e-save', 900)
    def log(self, p): p.tap('#stk-btn')
    def n(self, p): return num(r'(\d+) days? in a row', p.text('#streak'))
    def best(self, p): return num(r'Your best is (\d+)', p.text('#streak'))


class Meditate(App):
    def log(self, p):
        p.tap("#path [data-s='1']", 1500)
        for _ in range(3): p.wait(12000)
        p.tap('#pl-end', 900); p.tap('#pl-done', 900)
    def n(self, p): t = p.text('#figs'); return 0 if 'best run' in t else num(r'(\d+) ?days? in a row', t)
    def best(self, p):
        p.tap('#home [data-tab=prog]')
        return num(r'(\d+) ?best run', p.text('#p-figs'))


class Skincare(App):
    sheet = True
    least = 2
    week = ('strip', '#t-week')
    def setup(self, p): p.tap('[data-tpl=basic]', 900)
    def log(self, p): p.tap('#t-body .sk-step:not(.done) [data-tick]')
    def n(self, p): return num(r'(\d+)', p.text('#t-streak'))


class Habits(App):
    week = ('dots', '#d-dots')
    def setup(self, p): p.tap("#popular [data-pop='5']")
    def log(self, p): p.tap('.hb-act')
    def look(self, p): p.tap('#home [data-tab=over]'); p.tap('#o-cards [data-open]', 900)
    def n(self, p): return num(r'(\d+) ?days? in a row', p.text('#d-body .hb-dband'))
    def best(self, p): return num(r'(\d+) ?Best run', p.text('#d-body'))


APPS = {'water': Water(), 'calories': Calories(), 'journal': Journal(), 'flashcards': Flashcards(), 'books': Books(), 'meditate': Meditate(), 'skincare': Skincare(), 'habits': Habits()}


def runs(browser, name):
    a, p = APPS[name], Phone(browser, name)
    def morning(day, setup=False):
        """Opens on a day, looks at the run, then logs something. -> (run before, that day's drawing of the days before, sheet, run after)"""
        p.open(day)
        if setup:
            a.setup(p)
            n0, drawn = 0, {}
        else:
            p.wait(2500)
            check(not p.sheet(), f'{name}: the sheet came up by itself on opening, {day} December: {p.sheet()}')
            a.look(p); n0 = a.n(p); drawn = {d: a.day(p, d) for d in range(day - (day - 7) % 7, day)}
            if type(a).look is not App.look: p.open(day)
        a.log(p); p.wait(4500)
        up = p.sheet()
        if up: p.tap('#ui-mile .ui-btn', 900)
        check(not p.sheet(), f'{name}: the sheet closes with its button')
        a.look(p); n1 = a.n(p)
        return n0, drawn, up, n1
    shown = lambda n: n if n >= a.least else 0
    seen = {}
    for i, day in enumerate([7, 8, 9, 10, 11]):  # Monday to Friday
        n0, drawn, seen[day], n1 = morning(day, setup=i == 0)
        check((n0, n1) == (shown(i), shown(i + 1)), f'{name}: {shown(i)} then {shown(i + 1)} days in a row on {day} December, not {n0} then {n1}')
    n0, drawn, seen[13], n1 = morning(13)  # Saturday the 12th was missed
    check((n0, n1) == (5, 6), f'{name}: one missed day keeps the run: 5 then 6, not {n0} then {n1}')
    check(drawn.get(12) == 'freeze' and drawn.get(11) == 'done', f'{name}: the missed Saturday is drawn as a freeze and Friday as done, not {drawn}')
    n0, drawn, seen[14], n1 = morning(14)
    check((n0, n1) == (6, 7), f'{name}: 6 then 7 on Monday, not {n0} then {n1}')
    # Tuesday and Wednesday missed, both in one week
    p.open(17); a.look(p)
    check(a.n(p) == 0, f'{name}: two missed days in one week end the run, but it says {a.n(p)}')
    drawn = {d: a.day(p, d) for d in (14, 15, 16)}
    check(drawn == {14: 'done', 15: 'freeze', 16: 'missed'}, f'{name}: Monday done, Tuesday a freeze, Wednesday missed, not {drawn}')
    n0, drawn, seen[17], n1 = morning(17)
    check(n1 == shown(1), f'{name}: the count starts again at {shown(1)}, not {n1}')
    p.open(17, 14); a.look(p)
    if type(a).best is not App.best:
        # (flashcards shows its best only until the new run begins, so it is read on the next missed day below)
        if name != 'flashcards':
            top = a.best(p)
            check(top == 7, f'{name}: the best run of 7 is kept, not {top}')
    for day in (18, 19): _, _, seen[day], n1 = morning(day)
    check(n1 == 3, f'{name}: 3 days again by Saturday, not {n1}')
    if name == 'flashcards':
        p.open(22); now, top = a.n(p), a.best(p)
        check((now, top) == (0, 7), f'{name}: the best run of 7 is kept after the next one ends, not {now} and {top}')
    want = {9: '3 days', 14: '7 days'} if a.sheet else {}
    for day, up in seen.items():
        check(up.startswith(want[day]) if day in want else not up, f'{name}: on {day} December the sheet should {"say " + want[day] if day in want else "not come"}, and it was "{up[:60]}"')
    print(f'  {name}: sheets {[(d, u[:24]) for d, u in seen.items() if u]}, badges and history kept')
    p.close()


# ---------- what the version before this one saved (de0d30d): the same taps on ten days, 5 to 14 December, kept word for word ----------
OLD = json.loads(r'''{
  "water": {"water:v1":{"goal":2000,"unit":"ml","drinks":[{"id":"bsmyd8z9","t":1796474402153,"ml":250,"k":"water"},{"id":"3ern76da","t":1796560802216,"ml":250,"k":"water"},{"id":"8o0v7odf","t":1796647201943,"ml":250,"k":"water"},{"id":"hkyj1ggg","t":1796733602073,"ml":250,"k":"water"},{"id":"pjrqp6qq","t":1796820002055,"ml":250,"k":"water"},{"id":"72o5v6sa","t":1796906401978,"ml":250,"k":"water"},{"id":"sii1ipbp","t":1796992802157,"ml":250,"k":"water"},{"id":"ffrroxmz","t":1797079202017,"ml":250,"k":"water"},{"id":"k6xncnm0","t":1797165602168,"ml":250,"k":"water"},{"id":"cj8csnqp","t":1797252002323,"ml":250,"k":"water"}],"cups":[150,250,330,500],"boost":{},"ch":{},"won":[],"caff":400,"prof":{}}},
  "calories": {"calories:v1":{"days":{"2026-12-05":{"items":[{"id":"x3mm3iyl","meal":"l","name":"Quick add","k":250,"p":0,"c":0,"f":0,"amt":"","src":"quick","at":1796474406648}],"burn":[],"water":0},"2026-12-06":{"items":[{"id":"8eqremw1","meal":"l","name":"Quick add","k":250,"p":0,"c":0,"f":0,"amt":"","src":"quick","at":1796560805242}],"burn":[],"water":0},"2026-12-07":{"items":[{"id":"wc262zfr","meal":"l","name":"Quick add","k":250,"p":0,"c":0,"f":0,"amt":"","src":"quick","at":1796647204923}],"burn":[],"water":0},"2026-12-08":{"items":[{"id":"4g3eoqhk","meal":"l","name":"Quick add","k":250,"p":0,"c":0,"f":0,"amt":"","src":"quick","at":1796733605192}],"burn":[],"water":0},"2026-12-09":{"items":[{"id":"or1zdino","meal":"l","name":"Quick add","k":250,"p":0,"c":0,"f":0,"amt":"","src":"quick","at":1796820005257}],"burn":[],"water":0},"2026-12-10":{"items":[{"id":"xcs7fbsa","meal":"l","name":"Quick add","k":250,"p":0,"c":0,"f":0,"amt":"","src":"quick","at":1796906405035}],"burn":[],"water":0},"2026-12-11":{"items":[{"id":"k90s24en","meal":"l","name":"Quick add","k":250,"p":0,"c":0,"f":0,"amt":"","src":"quick","at":1796992805099}],"burn":[],"water":0},"2026-12-12":{"items":[{"id":"jx243rmc","meal":"l","name":"Quick add","k":250,"p":0,"c":0,"f":0,"amt":"","src":"quick","at":1797079205490}],"burn":[],"water":0},"2026-12-13":{"items":[{"id":"fwlkrswj","meal":"l","name":"Quick add","k":250,"p":0,"c":0,"f":0,"amt":"","src":"quick","at":1797165605199}],"burn":[],"water":0},"2026-12-14":{"items":[{"id":"2lplfl9s","meal":"l","name":"Quick add","k":250,"p":0,"c":0,"f":0,"amt":"","src":"quick","at":1797252005390}],"burn":[],"water":0}},"foods":{},"weights":{},"units":{"e":"kcal","w":"kg","h":"cm"},"water":{"goal":2000,"glass":250},"opt":{"burn":true,"show":"left"},"goal":null,"ob":1}},
  "journal": {"journal:v1":{"entries":[{"id":"tlnpum2f","at":1796474402376,"mood":5,"acts":[],"feels":[],"note":"","photos":[]},{"id":"8a5dc42p","at":1796560802265,"mood":5,"acts":[],"feels":[],"note":"","photos":[]},{"id":"npcewtgb","at":1796647201857,"mood":5,"acts":[],"feels":[],"note":"","photos":[]},{"id":"o0br7man","at":1796733601826,"mood":5,"acts":[],"feels":[],"note":"","photos":[]},{"id":"73rxocpi","at":1796820001929,"mood":5,"acts":[],"feels":[],"note":"","photos":[]},{"id":"8nwyn9cg","at":1796906402117,"mood":5,"acts":[],"feels":[],"note":"","photos":[]},{"id":"b1e40qqt","at":1796992801906,"mood":5,"acts":[],"feels":[],"note":"","photos":[]},{"id":"bks1j7zu","at":1797079201799,"mood":5,"acts":[],"feels":[],"note":"","photos":[]},{"id":"42n2luqf","at":1797165601906,"mood":5,"acts":[],"feels":[],"note":"","photos":[]},{"id":"tnruof5z","at":1797252001851,"mood":5,"acts":[],"feels":[],"note":"","photos":[]}],"mine":[],"hidden":[],"opt":{"guide":true,"prompt":true},"goals":[],"lock":""}},
  "flashcards": {"cards:v2":{"sets":[{"id":"fl6ca6as","lib":"cells","title":"Cells and transport","tl":"en-GB","dl":"en-GB","made":1796474403757,"cards":[{"id":"z2r25vih","t":"Nucleus","d":"Holds the genetic material and controls what the cell does","star":false},{"id":"kz89qutl","t":"Cytoplasm","d":"Jelly-like liquid where most of the cell’s chemical reactions happen","star":false},{"id":"e5rn35py","t":"Cell membrane","d":"Controls what goes into and out of the cell","star":false},{"id":"u49fyuu8","t":"Mitochondria","d":"Where aerobic respiration releases energy","star":false},{"id":"75v9mnud","t":"Ribosomes","d":"Where proteins are made","star":false},{"id":"pthl6i71","t":"Cell wall","d":"Made of cellulose; strengthens and supports plant cells","star":false},{"id":"1fdz2bg8","t":"Chloroplasts","d":"Absorb light for photosynthesis","star":false},{"id":"yrqa0kjo","t":"Permanent vacuole","d":"Full of cell sap; keeps a plant cell firm","star":false},{"id":"64jgg2ka","t":"Plasmids","d":"Small rings of DNA found in bacteria","star":false},{"id":"c35rthqi","t":"Diffusion","d":"Particles spreading out from where there are more of them to where there are fewer","star":false},{"id":"st7nxww8","t":"Osmosis","d":"Water moving across a partially permeable membrane from a dilute solution to a more concentrated one","star":false},{"id":"g4m7v7dc","t":"Active transport","d":"Moving substances against a concentration gradient, using energy from respiration","star":false}],"lastMode":"flash","studied":1797252007719}],"prog":{"z2r25vih":{"k":1}},"days":{"2026-12-05":1,"2026-12-06":1,"2026-12-07":1,"2026-12-08":1,"2026-12-09":1,"2026-12-10":1,"2026-12-11":1,"2026-12-12":1,"2026-12-13":1,"2026-12-14":1},"ach":{"first":1796474403759,"streak3":1796650800281,"streak7":1796996400222},"last":"fl6ca6as","opt":{"front":"term","shuffle":false,"starred":false,"say":false,"mc":true,"written":true,"smart":true,"round":7,"test":{"n":20,"with":"def","tf":true,"mc":true,"wr":true},"newDay":20,"goal":20},"srs":{},"log":{"2026-12-05":{"n":1,"t":3,"r":1,"w":0},"2026-12-06":{"n":1,"t":3,"r":1,"w":0},"2026-12-07":{"n":1,"t":3,"r":1,"w":0},"2026-12-08":{"n":1,"t":3,"r":1,"w":0},"2026-12-09":{"n":1,"t":3,"r":1,"w":0},"2026-12-10":{"n":1,"t":3,"r":1,"w":0},"2026-12-11":{"n":1,"t":3,"r":1,"w":0},"2026-12-12":{"n":1,"t":3,"r":1,"w":0},"2026-12-13":{"n":1,"t":4,"r":1,"w":0},"2026-12-14":{"n":1,"t":3,"r":1,"w":0}},"newOn":{"d":"2026-12-14","n":{},"x":{}}}},
  "books": {"books:v1":{"books":[{"id":"cy3tdve4","title":"A long book","author":"","pages":0,"status":"reading","page":0,"rating":0,"added":1796474406779,"done":"","sessions":[],"quotes":[],"note":"","photo":"","lists":[],"started":"2026-12-05"}],"goal":12,"shelf":"reading","days":{"2026-12-05":1,"2026-12-06":1,"2026-12-07":1,"2026-12-08":1,"2026-12-09":1,"2026-12-10":1,"2026-12-11":1,"2026-12-12":1,"2026-12-13":1,"2026-12-14":1},"lists":[],"daily":null,"snd":{"id":"off"},"won":{},"qi":0}},
  "meditate": {"meditate:v1":{"list":[{"id":"e8c943lk","t":1796474441571,"kind":"breathe","ref":"calm","title":"Calm breathing","secs":38,"mood":null},{"id":"sl5d0p3g","t":1796560841706,"kind":"breathe","ref":"quick","title":"One minute","secs":38,"mood":null},{"id":"64bs1pwk","t":1796647241086,"kind":"breathe","ref":"calm","title":"Calm breathing","secs":38,"mood":null},{"id":"ue46x8lo","t":1796733641290,"kind":"breathe","ref":"quick","title":"One minute","secs":38,"mood":null},{"id":"k8cxrwy7","t":1796820041607,"kind":"breathe","ref":"calm","title":"Calm breathing","secs":38,"mood":null},{"id":"st71881g","t":1796906441488,"kind":"breathe","ref":"quick","title":"One minute","secs":38,"mood":null},{"id":"i4lu0oui","t":1796992842121,"kind":"breathe","ref":"calm","title":"Calm breathing","secs":38,"mood":null},{"id":"p8aomcda","t":1797079241622,"kind":"breathe","ref":"quick","title":"One minute","secs":38,"mood":null},{"id":"ikqh99gj","t":1797165641494,"kind":"breathe","ref":"calm","title":"Calm breathing","secs":38,"mood":null},{"id":"majlk2kj","t":1797252041556,"kind":"breathe","ref":"quick","title":"One minute","secs":37,"mood":null}],"voice":true,"bells":true,"buzz":true,"rate":0.9,"goal":10,"timer":{"mins":10,"sound":"none","bell":0},"course":{},"fav":[],"aim":""}},
  "skincare": {"skincare:v1":{"set":{"skin":"","ease":true,"conc":[],"preg":false},"checks":[],"chat":[],"prods":[{"id":"qcgbzvhs","name":"Cleanser","brand":"","type":"cleanser","act":[],"am":true,"pm":true,"days":"all","start":"2026-12-05","opened":null,"pao":null,"price":null,"status":"use"},{"id":"f85q1k4t","name":"Moisturiser","brand":"","type":"moisturiser","act":[],"am":true,"pm":true,"days":"all","start":"2026-12-05","opened":null,"pao":null,"price":null,"status":"use"},{"id":"n1pdamtq","name":"Sunscreen","brand":"","type":"spf","act":[],"am":true,"pm":false,"days":"all","start":"2026-12-05","opened":null,"pao":null,"price":null,"status":"use"}],"done":{"2026-12-05":{"am":["qcgbzvhs"],"pm":[]},"2026-12-06":{"am":["qcgbzvhs"],"pm":[]},"2026-12-07":{"am":["qcgbzvhs"],"pm":[]},"2026-12-08":{"am":["qcgbzvhs"],"pm":[]},"2026-12-09":{"am":["qcgbzvhs"],"pm":[]},"2026-12-10":{"am":["qcgbzvhs"],"pm":[]},"2026-12-11":{"am":["qcgbzvhs"],"pm":[]},"2026-12-12":{"am":["qcgbzvhs"],"pm":[]},"2026-12-13":{"am":["qcgbzvhs"],"pm":[]},"2026-12-14":{"am":["qcgbzvhs"],"pm":[]}},"diary":{}}},
  "habits": {"habits:v2":{"habits":[{"id":"b1hwvlqd","kind":"build","name":"Make my bed","icon":"bed","color":"#d99a00","type":"check","goal":1,"unit":"","step":1,"freq":"daily","days":[1,2,3,4,5],"n":3,"part":"morning","start":"2026-12-05","made":1796474402144,"order":0}],"done":{"b1hwvlqd":{"2026-12-05":true,"2026-12-06":true,"2026-12-07":true,"2026-12-08":true,"2026-12-09":true,"2026-12-10":true,"2026-12-11":true,"2026-12-12":true,"2026-12-13":true,"2026-12-14":true}},"slips":{},"urges":{},"ach":{"first":1796474402144,"perfect":1796474403142,"week":1796474403142,"run7":1796992802083},"notes":{},"showDone":true,"weekStart":1}}
}''')


def held(was, now):
    """Everything that was there is there still. An app may add to its own keeping (skincare notes what each past day had, 30 December 2026)."""
    return all(k in now and held(v, now[k]) for k, v in was.items()) if isinstance(was, dict) and isinstance(now, dict) else was == now


def old(browser, name):
    a, was = APPS[name], OLD.get(name)
    if not was:
        return check(False, f'{name}: nothing saved by the earlier version to open')
    p = Phone(browser, name, saved=was).open(15)
    p.wait(3000)
    now = p.saved()
    for k, v in was.items():
        check(held(v, now.get(k)), f'{name}: what was saved under {k} is changed by opening it')
    up = p.js("() => [...document.querySelectorAll('.ui-sheet.is-open, .ui-toast.is-open')].map((e) => e.textContent.trim().slice(0, 60))")
    check(not up, f'{name}: opening older saved things put something up: {up}')
    a.look(p)
    check(a.n(p) == 10, f'{name}: ten days saved by the earlier version still count as 10, not {a.n(p)}')
    if type(a).look is not App.look: p.open(15)
    a.log(p); p.wait(4500)
    check(not p.sheet(), f'{name}: no sheet for days passed before this version, but: {p.sheet()}')
    a.look(p)
    check(a.n(p) == 11, f'{name}: and the next one makes 11, not {a.n(p)}')
    p.close()


# ---------- the first thing anyone sees ----------
NOUGHTS = r"""() => {
  const out = [], w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (w.nextNode()) {
    const n = w.currentNode, e = n.parentElement, t = n.textContent.trim();
    if (!t || !e || /^(SCRIPT|STYLE|TEXTAREA|OPTION|text|tspan)$/.test(e.tagName)) continue;
    if (!/^[^\d]{0,2}0([.,:]0+)*\s*(%|[a-z]{0,8})?$/i.test(t) && !/^0 (of|\/)/.test(t)) continue;
    const r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2 || r.bottom < 0 || r.right < 0 || r.left > innerWidth || parseFloat(getComputedStyle(e).fontSize) < 20) continue;
    let on = true; for (let p = e; p; p = p.parentElement) { const s = getComputedStyle(p); if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity < .05) on = false; }
    if (on) out.push(t + ' in ' + (e.parentElement.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 50));
  }
  return out; }"""
DATE = "(v) => { const d = [...document.querySelectorAll('input[type=date]')].find((x) => x.offsetParent); d.value = v; d.dispatchEvent(new Event('input', { bubbles: true })); d.dispatchEvent(new Event('change', { bubbles: true })); }"
HEAD = ".ui-sheet.is-open .ui-sheet-head button:has-text('%s')"


def after_setup(p, name):
    """The shortest way through an app's own set-up, for those that have one."""
    if name == 'savings': p.tap('text=A holiday', 900); p.fill('.ui-sheet.is-open input[inputmode]', '500'); p.tap('#gf-save', 900)
    elif name == 'quit': p.tap('text=Vaping', 900); p.tap(HEAD % 'Start', 900)
    elif name == 'chores': p.tap('text=Add a child', 900); p.fill('.ui-sheet.is-open input', 'Mia'); p.tap(HEAD % 'Add', 900)
    elif name == 'baby': p.fill('input:not([type=date])', 'Mia'); p.js(DATE, '2026-10-01'); p.tap('text=Start', 900)
    elif name == 'running': p.tap('text=First 5K', 900); p.tap(HEAD % 'Start', 900)
    elif name == 'revision': p.tap('text=Maths', 900); p.js(DATE, '2027-01-20'); p.tap(HEAD % 'Add', 900)
    elif name == 'pregnancy': p.js(DATE, '2027-05-01'); p.tap("button:has-text('Start')", 900)
    elif name == 'periods': p.tap('text=Yesterday'); p.tap('text=Start tracking', 900)
    elif name == 'planner': p.tap('text=Add them to every day', 900)
    elif name == 'calories': p.tap('#ob-later', 900)
    elif name == 'habits': p.tap("#popular [data-pop='5']", 900)
    elif name == 'skincare': p.tap('[data-tpl=basic]', 900)
    elif name == 'flashcards': p.tap('text=Find a ready-made set', 900); p.tap('[data-libadd=cells]', 900); p.open(p.day)
    elif name == 'books': APPS['books'].setup(p)
    elif name == 'todo': p.tap('text=Use', 900)
    else: return False
    return True


def first(browser, name):
    p = Phone(browser, name).open(15)
    z = p.js(NOUGHTS)
    check(not z, f'{name}: opens on a nought: {z}')
    if after_setup(p, name):
        p.wait(5000)
        z = p.js(NOUGHTS)
        check(not z, f'{name}: a nought straight after its set-up: {z}')
        if name == 'todo':  # its set-up ends on the list that was chosen, over the tabs: back to them, as anybody would
            p.tap('#ls-back', 900)
            z = p.js(NOUGHTS)
            check(not z, f'{name}: a nought on its first screen after its set-up: {z}')
    # every tab opens for someone who has only just begun (chores' Week tab was dead until there was a first chore)
    for t in p.js("() => [...document.querySelectorAll('.ui-tab[data-tab]')].filter((b) => b.offsetParent).map((b) => b.getAttribute('data-tab'))"):
        p.tap(f'.ui-screen:not([hidden]) .ui-tab[data-tab="{t}"]', 500)
        check(p.js("(t) => !!(document.getElementById(t) || {}).offsetParent", t), f'{name}: its {t} tab does not open on day one')
    p.close()


# ---------- lookups that bring nothing ----------
def host(answer, saved=None):
    """A stand-in for Everything: what the app saves is kept, and every lookup is given the answer (a JS expression)."""
    return """(() => { const kv = Object.assign(%s, JSON.parse(localStorage.getItem('kv') || '{}')), asked = window.__asked = []; const say = (k) => async (a, b) => { asked.push([k, a, b]); return await (%s)(k, a, b); };
      window.host = { get: async (k) => kv[k] === undefined ? null : kv[k], set: async (k, v) => { kv[k] = v; localStorage.setItem('kv', JSON.stringify(kv)); return true; }, web: say('web'), ai: say('ai'), food: say('food'), photo: async () => null, setup: {} }; })()""" % (json.dumps(saved or {}), answer)


BLOCKS = r"""() => [...document.querySelectorAll('body *')].filter((e) => typeof e.className === 'string' && /(^|[\s-])(skel|shimmer|spin|sk)(\s|$)/.test(e.className) && e.offsetParent && e.getBoundingClientRect().height > 6).map((e) => e.className + ' in ' + ((e.closest('[id]') || {}).id || '?'))"""
LINE = 'Nothing was looked up. Tap to try again.'
LINES = "() => [...document.querySelectorAll('button')].filter((b) => b.offsetParent && b.textContent === '%s').map((b) => (b.closest('[id]') || {}).id)" % LINE
LEEDS = {'brief:v1': {'places': [{'name': 'Leeds', 'region': 'England', 'country': 'United Kingdom', 'lat': 53.8, 'lon': -1.55}], 'team': {'lg': 'eng.1', 'name': 'Leeds United', 'short': 'LEE'}, 'day': {'date': '2026-12-15', 'items': [{'id': 'a', 't': 'Book a haircut', 'done': False}]}}}
NEWS = "{ items: [{ text: 'A bridge opens in the north', about: [] }, { text: 'A new comet is seen', about: [] }], onthisday: [{ year: 1903, text: 'The first powered flight is made.' }], article: { title: 'Bridges', text: 'A bridge spans a gap.' } }"


def nothing(browser, name):
    p = Phone(browser, name, host=host('() => null')).open(15)
    p.wait(1500)
    left = p.js(BLOCKS)
    check(not left, f'{name}: loading blocks still there three seconds after every lookup was answered with nothing: {left}')
    p.close()


def brief(browser):
    places = ['long', 'money', 'news', 'otd', 'sport', 'word', 'wx']
    p = Phone(browser, 'brief', host=host('() => null', LEEDS)).open(15)
    p.wait(1500)
    check(not p.js(BLOCKS), f'brief: grey blocks left with nothing looked up: {p.js(BLOCKS)}')
    check(sorted(p.js(LINES)) == places, f'brief: the line that asks again stands in every place, not in {sorted(p.js(LINES))}')
    word = p.text('#word h3')
    check('Tuesday 15 December' in p.text('#h-date') and 'Book a haircut' in p.text('#day') and word.isalpha(), f'brief: the date, their own list and the word are there without a lookup: {p.text("#h-date")} / {p.text("#day")} / {word}')
    check('up to date' not in p.text('#end'), 'brief: says it is up to date when nothing was looked up')
    was = p.js('() => window.__asked.length')
    p.tap('#news button')
    check(p.js('() => window.__asked.length') > was, 'brief: a tap on the line asks again')
    check(not p.js(BLOCKS) and p.text('.ui-toast.is-open') != '', 'brief: a second nothing is said too, and leaves no block')
    # a town looked for with no answer is not "no place by that name"
    p.tap('[data-settings]', 900); p.tap('#st-place', 900); p.fill('#pl-q', 'Whitby'); p.wait(900)
    check(p.text('#pl-list') == LINE, f'brief: looking for a town with nothing answered: {p.text("#pl-list")}')
    p.close()
    # an answer that never comes ends the same way, and what comes after a tap is drawn
    p = Phone(browser, 'brief', host=host("(k, a) => window.__now ? (a === 'news' ? %s : a === 'define' ? { word: 'sanguine', meanings: [{ part: 'adjective', defs: [{ text: 'Hopeful.' }] }] } : null) : new Promise(() => {})" % NEWS, LEEDS)).open(15)
    check(len(p.js(BLOCKS)) >= 6, f'brief: while the lookups are out their blocks are there: {p.js(BLOCKS)}')
    check(p.text('#word h3').isalpha(), 'brief: the word is there while its meaning is looked up')
    p.wait(16000)
    check(not p.js(BLOCKS) and sorted(p.js(LINES)) == places, f'brief: after fifteen seconds with no answer the line takes each place: {p.js(BLOCKS)} {sorted(p.js(LINES))}')
    p.js('() => { window.__now = true; }')
    p.tap('#money button', 1500)
    check('A bridge opens' in p.text('#news') and '1903' in p.text('#otd') and 'Hopeful' in p.text('#word') and sorted(p.js(LINES)) == ['money', 'sport', 'wx'], f'brief: what came is drawn and the rest keeps its line: {sorted(p.js(LINES))}')
    p.close()


# ---------- small faults from the review of 20 December, measured ----------
BAR = "() => { const f = document.querySelector('.ui-screen:not([hidden]) .ui-fab'), b = document.querySelector('.ui-screen:not([hidden]) .ui-tabbar'); if (!f || !b) return 'no + or no tab bar'; const a = f.getBoundingClientRect(), c = b.getBoundingClientRect(); return a.top >= c.top - 1 && a.bottom <= innerHeight + 1 ? '' : `the + stands at ${Math.round(a.top)}, above the bar at ${Math.round(c.top)}`; }"
SMALL = [
    # (page, what is tapped first, what must be true, how it is measured: '' when it is)
    ('habits-demo', [], 'how long each habit has run is whole', "() => { const c = [...document.querySelectorAll('#list .hb-it small')].filter((e) => e.scrollWidth > e.clientWidth + 1); return c.length ? c[0].textContent : /days in a row/.test(document.querySelector('#list').textContent) ? '' : 'no habit says how long it has run'; }"),
    ('habits-demo', ['#add'], 'a new habit never starts in red or pink, which read as a warning', "() => { const c = getComputedStyle(document.querySelector('#e-colors .on')).backgroundColor; return /229, 72, 77|229, 80, 138/.test(c) ? c : ''; }"),
    ('calories-demo', [], 'a flat white is a cup, not a speech bubble', "() => { const e = [...document.querySelectorAll('.cl-item')].find((x) => /Flat white/.test(x.textContent)), u = e && e.querySelector('.cl-thumb use'); return !e ? 'no flat white in the example' : u && u.getAttribute('href') === '#ui-cup' ? '' : 'its picture is ' + (u ? u.getAttribute('href') : 'none'); }"),
    ('calories-demo', [], 'the + never covers the + of a meal', BAR),
    ('calories-demo', ['#home [data-tab=prog]'], 'bars have no grey caps', "() => { const c = [...document.querySelectorAll('#prog .ui-bars-col > i')].filter((i) => i.querySelector('em') && getComputedStyle(i).backgroundColor !== 'rgba(0, 0, 0, 0)'); return c.length ? c.length + ' bars with a grey cap' : ''; }"),
    ('calories-demo', ['#home [data-tab=prog]'], 'the weight chart counts in round, even steps', "() => { const n = [...document.querySelectorAll('#w-line svg text')].map((t) => t.textContent.trim()).filter((t) => /^[\\d.,]+$/.test(t)).map(Number); const by = n.slice(1).map((x, i) => +(x - n[i]).toFixed(3)); return n.length > 1 && new Set(by).size === 1 && n.every((x) => Number.isInteger(x * 2)) ? '' : 'its axis reads ' + n.join(', '); }"),
    ('meals-demo', ['#pl [data-tab=rc]'], 'the times of two recipes side by side are on one line', "() => { const by = {}; document.querySelectorAll('.ui-screen:not([hidden]) .ml-card').forEach((c) => { const t = Math.round(c.getBoundingClientRect().top), s = c.querySelector('small'); if (s) (by[t] = by[t] || []).push(Math.round(s.getBoundingClientRect().bottom)); }); const off = Object.values(by).filter((v) => Math.max(...v) - Math.min(...v) > 1); return !Object.keys(by).length ? 'no recipes on show' : off.length ? 'rows that do not line up: ' + JSON.stringify(off) : ''; }"),
    ('journal', ['#en [data-new]'], 'the first step of an entry is not a tall empty sheet', "() => { const h = document.querySelector('.ui-sheet.is-open').getBoundingClientRect().height; return h < innerHeight * .56 ? '' : Math.round(h) + ' of ' + innerHeight + ' points tall'; }"),
    ('journal-demo', ["#ask [data-quick='4']"], 'the names of two activities never touch', "() => { const r = [...document.querySelectorAll('#nw-2 .jn-act b')].map((e) => { const g = document.createRange(); g.selectNodeContents(e); return [e.textContent.trim(), g.getBoundingClientRect()]; }).filter((x) => x[1].width); const bad = []; r.forEach(([a, p]) => r.forEach(([b, q]) => { if (a !== b && Math.abs(p.top - q.top) < 8 && q.left >= p.left && q.left - p.right < 4) bad.push(a + ' and ' + b); })); return !r.length ? 'no activities found' : bad.slice(0, 3).join('; '); }"),
    ('water', ["#cups [data-cup='1']"], 'the note after a drink never covers the drinks to tap next', "() => { const t = document.querySelector('.ui-toast.is-open'), h = document.querySelector('#cups'); if (!t || !h) return 'no note or no drinks'; const a = t.getBoundingClientRect(), b = h.getBoundingClientRect(); return b.bottom <= a.top + 1 || b.top >= a.bottom - 1 ? '' : 'it covers them'; }"),
    ('todo-demo', [], 'the last task clears the bar for adding one', "() => { const s = document.querySelector('#td .ui-scroll'), b = document.querySelector('.td-adbar').getBoundingClientRect(); s.scrollTop = 1e6; const r = [...s.querySelectorAll('button')].filter((e) => e.offsetWidth).map((e) => e.getBoundingClientRect().bottom); const low = Math.max(...r); return low <= b.top ? '' : `the last thing ends at ${Math.round(low)}, the bar starts at ${Math.round(b.top)}`; }"),
    ('todo-demo', ['#td [data-tab=br]'], 'the + never covers a list', BAR),
]


def small(browser, row):
    page, taps, want, measure = row
    p = Phone(browser, page).open(15)
    for t in taps: p.tap(t, 900)
    if taps: p.wait(500); p.pg.wait_for_timeout(350)  # timing: what comes up has come to rest: half way up, the note over a heading passed by luck
    said = p.js(measure)
    check(said == '', f'{page}: {want}: {said}')
    p.close()


def meals(browser):
    """A dish whose photo was asked for and not answered is asked for again next time; one with no photo is not."""
    dot = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='
    p = Phone(browser, 'meals', host=host("(k, a) => { if (a !== 'image') return null; const n = (window.__pics = (window.__pics || 0) + 1); return n === 2 ? null : n === 3 ? { found: false } : { found: true, image: '%s', credit: 'Test' }; }" % dot)).open(15)
    p.js("() => { document.querySelector('#pl-set').click(); document.querySelector('#s-ph').click(); }"); p.wait(1200); p.js("() => UI.pop()"); p.wait(700)  # photos come once asked for
    p.tap('#pl [data-tab=dc]', 1500); p.wait(3000)
    kept = p.js("() => Object.values(JSON.parse(localStorage.getItem('kv') || '{}')).filter((v) => v && typeof v === 'object').flatMap((v) => Object.values(v)).filter((x) => x && typeof x === 'object' && 'credit' in x)")
    none = [x for x in kept if x.get('none')]
    check(len(kept) > len(none) > 0 and len(none) == 1, f'meals: of a photo with no answer, one there is none of and the rest, only the second is remembered as none: {len(kept)} kept, {len(none)} as none')
    p.close()


def main():
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', PORT), functools.partial(Quiet, directory=str(PAGES)))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    with sync_playwright() as pw:
        b = pw.chromium.launch()
        for part, fn, names in [('runs', runs, list(APPS)), ('old', old, list(APPS)), ('open', first, ALL), ('nothing', nothing, ALL)]:
            if part not in ONLY:
                continue
            print(part)
            for n in names:
                if NAMES and n not in NAMES:
                    continue
                try:
                    fn(b, n)
                except Exception as e:
                    check(False, f'{n}: {part} could not be finished: {str(e).splitlines()[0][:200]}')
        for n, fn in [('brief', brief), ('meals', meals)] if 'nothing' in ONLY else []:
            if NAMES and n not in NAMES:
                continue
            try:
                fn(b)
            except Exception as e:
                check(False, f'{n}: nothing could not be finished: {str(e).splitlines()[0][:200]}')
        for row in SMALL if 'small' in ONLY else []:
            if NAMES and row[0].split('-')[0] not in NAMES: continue
            try:
                small(b, row)
            except Exception as e:
                check(False, f'{row[0]}: {row[2]}: could not be measured: {str(e).splitlines()[0][:200]}')
        b.close()
    srv.shutdown()
    print(f'{good} checks passed, {len(bad)} faults')
    for x in bad:
        print('  ' + x)
    sys.exit(1 if bad else 0)


if __name__ == '__main__':
    main()
