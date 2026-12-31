"""A change is never turned away for being big (23 December 2026). Julian asked for his reminders app to be "much more simpler, with just this
priority matrix and dates" and was told that it was too big a change. Ten big changes to made apps with things saved in them, in the real app
against the real server function, with a stand-in for the AI (scripts/hold-check.mjs --serve): nothing leaves this machine, nothing is paid for.

  npx vite build --outDir /tmp/change/web
  python3 tests/change.py                      ten changes, the ones that go wrong, the servers old and new, the sheets' scrolling
  python3 tests/change.py --only=ten,scroll    some of the parts: ten, wrong, servers, scroll, own, care, older
  python3 tests/change.py --only=own --part=1/4    a quarter of our own 32, in the App Store version: changed, changed again, undone (row 7.2)
  python3 tests/change.py --only=care          a change that takes out a helpline or a limit, or hides one; a big one; Running's map
  python3 tests/change.py --only=ten --case=todo   one of the ten
  python3 tests/change.py --engine=webkit      or chromium (webkit is the usual one here: it is the iPhone's)
  python3 tests/change.py --shots=DIR          pictures of the wait and of the change, at two sizes, light and dark
  WEB=/a/build OLDWEB=/a/build/from/before OLDSERVER=/a/copy/of/supabase/from/before PORT=9401 (and the four after it)

OLDSERVER and OLDWEB: the server and the phone's app before all this. Without them the part "servers" says so and leaves its half out.
A phone here hides that it is an automated one, so sheets and screens move as they do for a person. Ends with EXIT 0 when all is well."""
from shares import mine
import functools, gzip, http.server, json, os, pathlib, re, signal, subprocess, sys, threading, time, traceback, urllib.request
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / 'tests'))
import looks as L  # noqa: E402
import native as N  # noqa: E402  its store and its apps

said = lambda flag, usual: next((a.split('=', 1)[1] for a in sys.argv if a.startswith(f'--{flag}=')), usual)
WEB = pathlib.Path(os.environ.get('WEB', '/tmp/change/web'))
OLDWEB = os.environ.get('OLDWEB', '')
OLDSERVER = os.environ.get('OLDSERVER', '')
PORT = int(os.environ.get('PORT', '9401'))
ENGINE = said('engine', 'webkit')
ONLY = [x for x in said('only', '').split(',') if x]
SHOTS = said('shots', '')
SE, PRO = (375, 667), (402, 874)
SAVES = json.load(gzip.open(ROOT / 'tests/health-saves.json.gz'))
bad = []


def ok(cond, what):
    if not cond:
        bad.append(what)
        print('  FAULT', what, flush=True)
    return bool(cond)


# ---------------------------------------------------------------------------------------------------- the servers and the phone
def files(folder, port):
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    s = http.server.ThreadingHTTPServer(('127.0.0.1', port), functools.partial(Quiet, directory=str(folder)))
    threading.Thread(target=s.serve_forever, daemon=True).start()


started = []


class Server:
    """Our real server function on this machine, with the AI and the database stood in for."""
    def __init__(self, port, folder=''):
        self.at = f'http://127.0.0.1:{port}'
        self.run = subprocess.Popen(['node', 'scripts/hold-check.mjs', f'--serve={port}'], cwd=ROOT, stdout=subprocess.PIPE, env={**os.environ, **({'SUPABASE_DIR': folder} if folder else {})})
        started.append(self.run)
        assert b'listening' in self.run.stdout.readline(), 'the stand-in server did not start'

    def tell(self, o=None):
        r = urllib.request.Request(self.at + '/test', data=json.dumps(o).encode() if o is not None else None)
        return json.loads(urllib.request.urlopen(r, timeout=30).read())

    def fresh(self, page='', edit='<!--rewrite-->', takes=400, most=28000, **o):
        end = time.time() + 20
        while self.tell()['locks'] and time.time() < end: time.sleep(0.1)
        # "other" is what the AI writes when it may write 28,000 tokens: a whole page, as the live setting change_max has it.
        self.tell({'forget': True, 'takes': takes, 'texts': {'edit': edit, 'other': page, 'change': page}, 'settings': {'change_max': most} if most else {}, **o})

    def asked(self):
        """What the AI was asked, in order: [the step, its question]."""
        return [[k, json.loads(m)[0]['content']] for k, _, m in self.tell()['ai']]

    def post(self, b):
        r = urllib.request.Request(self.at + '/functions/v1/make', data=json.dumps({'code': 'web-tester', 'device': 'dev-' + str(time.time()), **b}).encode())
        try:
            return 200, urllib.request.urlopen(r, timeout=60).read().decode()
        except urllib.error.HTTPError as e:
            return e.code, e.read().decode()


PAGE = """(() => { if (window !== top) return; Object.defineProperty(Navigator.prototype, 'webdriver', { configurable: true, get: () => undefined });
  window.__errs = []; addEventListener('error', (e) => __errs.push(String(e.message)));
  const real = window.fetch.bind(window); window.fetch = (u, o) => { try { const b = JSON.parse(o && o.body || '{}'); (window.__sent ||= []).push(b); } catch (e) {} return real(String(u).replace('https://wzlxbzkpatcvcgdozpmt.supabase.co', '%s'), o); }; })()"""
VIEW = """(() => { if (window !== top || !window.visualViewport) return; const vv = window.visualViewport; window.__vh = 0; window.__vt = 0;
  const h = Object.getOwnPropertyDescriptor(VisualViewport.prototype, 'height'), t = Object.getOwnPropertyDescriptor(VisualViewport.prototype, 'offsetTop');
  Object.defineProperty(vv, 'height', { get: () => window.__vh || h.get.call(vv) }); Object.defineProperty(vv, 'offsetTop', { get: () => window.__vt || t.get.call(vv) });
  window.__keys = (up) => { window.__vh = up ? innerHeight - Math.round(innerHeight * 0.4) : 0; vv.dispatchEvent(new Event('resize')); }; })()"""


def tool(id, name, wish='a test app', days=3):
    return {**N.tool(id, name), 'made': int((time.time() - days * 86400) * 1000), 'cfg': {'kind': 'app', 'wish': wish}, 'o': {'given': name}}


class Phone:
    def __init__(self, browser, server, tools, things, size=PRO, dark=False, query='?i=web-tester', site=PORT):
        self.ctx = browser.new_context(viewport={'width': size[0], 'height': size[1]}, color_scheme='dark' if dark else 'light', has_touch=True, service_workers='block', device_scale_factor=2)
        self.ctx.add_init_script(PAGE % server.at)
        self.ctx.add_init_script(VIEW)
        self.ctx.route(re.compile(r'^(?!http://127\.0\.0\.1:\d+/|data:|blob:)'), lambda r: r.abort())
        self.page = self.ctx.new_page()
        Phone.last = self.page
        self.page.set_default_timeout(15000)
        self.site = f'http://127.0.0.1:{site}/'
        self.page.goto(self.site + 'privacy.html')
        self.page.evaluate(N.STORE, [['settings', {'invite': 'web-tester', 'seen': True, 'help': 'no', 'share': 'no', 'track': False, 'sound': False, 'age': ''}], *N.YES, ['ai-last', {'code': 'web-tester', 'ok': True}],
                                     ['tools', tools], *[['app-tour:' + t['id'], 'off'] for t in tools], *things])
        self.page.goto('about:blank')
        self.page.goto(self.site + 'index.html' + query)
        self.page.wait_for_selector('.scr:visible')

    def open(self, id):
        self.page.evaluate("(id) => { location.hash = '#/t/' + id }", id)
        self.page.wait_for_selector('.ap-frame.is-loaded')
        self.page.wait_for_timeout(1500)
        self.asked()
        repairs = [b.get('err') for b in self.page.evaluate('window.__sent || []') if b.get('kind') == 'repair']
        ok(not repairs, f'the app as it was does not open with what the test saved in it: {repairs}')

    def read(self, key):
        self.page.wait_for_timeout(80)
        return self.page.evaluate(N.STORE, [[key, None]])[key]

    def inner(self):
        return self.page.query_selector('.ap-frame').content_frame()

    def words(self, sel='.scr:visible'):
        return ' '.join(self.page.inner_text(sel).split())

    def sheet(self):
        """Customise, where a change is typed: one screen since 23 December 2026, the app above it."""
        if self.site.endswith(f':{PORT + 3}/'):  # a phone from before (OLDWEB): the two sheets there were
            self.page.locator('.hb-change').tap()
            self.page.wait_for_selector('.k-sheet')
            if self.page.locator('.ap-parts-ask').count(): self.page.locator('.ap-parts-ask').tap()
            self.page.wait_for_selector('.k-sheet textarea')
            return
        L.customise(self.page, tap=True)

    def change(self, ask):
        self.sheet()
        if self.site.endswith(f':{PORT + 3}/'):
            self.page.locator('.k-sheet textarea').fill(ask)
            self.page.locator('.k-sheet').get_by_role('button', name=re.compile('^(Rewrite|Change) it$')).tap()
            return self.page.wait_for_function("() => !document.querySelector('.ap-frame')")
        L.say(self.page, ask, tap=True)
        self.page.wait_for_selector('.cu.is-making')
        ok(L.heading(self.page) == 'Making the change', f'while it is made the sheet says "{L.heading(self.page)}"')

    def end(self, ms=60000):
        """'app' when the change is in the app and Customise is closed, or the words it failed with. The app was on the screen all the while."""
        if self.site.endswith(f':{PORT + 3}/'): self.page.wait_for_function("() => document.querySelector('.ap-frame.is-loaded') || document.querySelector('.mk .k-empty p')", timeout=ms)
        else:
            self.page.wait_for_function("(made) => (0, eval)(made)() || [...document.querySelectorAll('.cu-make .k-empty p')].some((e) => getComputedStyle(e).visibility === 'visible')", arg=L.MADE, timeout=ms, polling=100)
            shown = self.page.evaluate("() => [...document.querySelectorAll('.mk-stage')].some((e) => getComputedStyle(e).visibility === 'visible')")
            ok(not shown, 'the writing screen is over the app')
        p = self.page.query_selector('.mk .k-empty p')
        if p: return p.inner_text()
        if self.page.locator('.cu').count(): L.close(self.page, tap=True)
        self.asked()
        return 'app'

    def asked(self):
        """In the App Store version an app AI wrote asks once before it looks anything up, and one of ours that has been changed is such an app: Brief
        and the like ask as they open. Answered with yes."""
        if 'apple=1' not in self.page.url: return
        self.page.wait_for_timeout(900)
        yes = self.page.get_by_role('button', name='Yes, for this app')
        if yes.count():
            yes.tap()
            self.page.wait_for_function("() => !document.querySelector('.k-sheet')")

    def undo(self):
        """At the top of Customise on the web link; in the App Store version by its other way, the app's menu."""
        if 'apple=1' in self.page.url and self.page.locator('.hb-gear').count():
            L.menu(self.page, tap=True)
            self.page.evaluate("() => { document.querySelector('.ap-frame').dataset.was = '1'; }")
            L.row(self.page, 'Undo the last change').tap()
            self.page.wait_for_function("() => { const f = document.querySelector('.ap-frame.is-loaded'); return f && !f.dataset.was && !document.querySelector('.k-sheet'); }")
        else:
            L.customise(self.page, tap=True)
            L.undo(self.page, tap=True)
            L.close(self.page, tap=True)

    def close(self):
        errs = self.page.evaluate('window.__errs')
        ok(not errs, f'the page of ours had an error: {errs[:2]}')
        self.ctx.close()


# ------------------------------------------------------------------------------------------------------- what the AI "writes"
def made(key, name, title, more='', opens='', kit=True):
    """A small new page, as one comes back: it reads what is saved, shows it, and adds to it with a tap. `opens`: what it does as it opens."""
    kit = kit and '<!--KIT-->' or ''
    return f"""<!doctype html>
<!-- NAME: {name}
IDEA: Only what matters.
SHORT: Only what matters
PALETTE: #ffffff, #0a7d4b, #111111 -->
<html lang="en-GB" data-kit="1" data-seed="#0a7d4b" data-mood="light" data-corners="soft" data-density="regular"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{name}</title>
{kit}
<style>.zz-row{{padding:12px 16px;border-bottom:1px solid var(--line);font:400 17px/24px var(--ui-font);overflow-wrap:anywhere}}</style></head>
<body><div class="ui-app"><section class="ui-screen" id="home"><div class="ui-scroll"><div class="ui-pad"><h1 class="ui-largetitle">{title}</h1><button class="ui-btn block" id="add">Add one</button></div><div id="list"></div></div></section></div>
<script>(async function () {{ var KEY = '{key}', S = null;
try {{ S = await window.host.get(KEY); }} catch (e) {{}}
S = S && typeof S === 'object' ? S : {{}};
{opens}
var save = function () {{ window.host.set(KEY, S); }};
function all(v, out) {{ if (typeof v === 'string') {{ if (/[a-z]{{3}}/i.test(v) && !/^data:|^[a-z0-9]{{8}}$/.test(v)) out.push(v); }} else if (Array.isArray(v)) v.forEach(function (x) {{ all(x, out); }}); else if (v && typeof v === 'object') Object.keys(v).forEach(function (k) {{ all(v[k], out); }}); return out; }}
function draw() {{ document.getElementById('list').innerHTML = all(S, []).slice(0, 60).map(function (t) {{ return '<div class="zz-row">' + UI.esc(t) + '</div>'; }}).join(''); }}
document.getElementById('add').onclick = function () {{ {more or "S.zz = (S.zz || []).concat({ t: 'Added after the change' });"} save(); draw(); }};
draw(); }})();</script></body></html>"""


MATRIX = """<!doctype html>
<!-- NAME: To Do
IDEA: What to do first, in four boxes.
SHORT: What to do first
PALETTE: #fbfaf9, #dc4c3e, #ffffff, #202020 -->
<html lang="en-GB" data-kit="1" data-seed="#dc4c3e" data-mood="light" data-corners="soft" data-density="regular"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>To Do</title>
<!--KIT-->
<style>.mx-g{display:grid;grid-template-columns:1fr 1fr;gap:10px;padding:12px var(--side)}.mx-b{min-height:200px;padding:12px;border-radius:16px;background:var(--surface)}.mx-b h2{margin:0 0 8px;font:600 15px/20px var(--ui-font)}.mx-t{display:block;width:100%;min-height:44px;text-align:left;font:400 15px/20px var(--ui-font);overflow-wrap:anywhere}.mx-t small{display:block;color:var(--ink2);font:400 13px/18px var(--ui-font)}</style></head>
<body><div class="ui-app"><section class="ui-screen" id="home"><div class="ui-scroll"><div class="mx-g" id="g"></div><div class="ui-pad"><button class="ui-btn block" id="add">Add a task</button></div></div></section></div>
<script>(async function(){var KEY='todo:v1',S=await UI.store.get(KEY);S=S&&typeof S==='object'?S:{};S.tasks=Array.isArray(S.tasks)?S.tasks:[];
var save=function(){UI.store.set(KEY,S)},soon=UI.ymd(new Date(Date.now()+864e5)),urg=function(t){return !!t.due&&t.due<=soon},imp=function(t){return t.pri<3||t.star};
function draw(){document.getElementById('g').innerHTML=[['Do now',1,1],['Plan',0,1],['Quick ones',1,0],['Later',0,0]].map(function(q){return '<div class="mx-b"><h2>'+q[0]+'</h2>'+S.tasks.filter(function(t){return !t.done&&urg(t)==q[1]&&imp(t)==q[2]}).map(function(t){return '<button class="mx-t" data-i="'+t.id+'">'+UI.esc(t.t)+(t.due?'<small>'+new Date(t.due).toLocaleDateString('en-GB',{day:'numeric',month:'short'})+'</small>':'')+'</button>'}).join('')+'</div>'}).join('');
[].forEach.call(document.querySelectorAll('.mx-t'),function(b){b.onclick=function(){var t=S.tasks.filter(function(x){return x.id===b.dataset.i})[0];t.done=Date.now();save();draw()}})}
document.getElementById('add').onclick=function(){S.tasks.push({id:'zz'+Date.now(),t:'Added after the change',notes:'',due:null,time:null,pri:4,list:null,rep:null,subs:[],done:null,star:false,at:Date.now()});save();draw()};draw()})();</script></body></html>"""

NIGHT = 1797384600000
SLEEP = {'nights': [{'id': 1, 'bed': NIGHT, 'up': NIGHT + 28800000, 'lat': 15, 'wk': 1, 'aw': 10, 'feel': 3, 'tags': [], 'note': 'Read about Zanzibar until late'}, {'id': 2, 'bed': NIGHT + 86400000, 'up': NIGHT + 86400000 + 27000000, 'lat': 20, 'wk': 0, 'aw': 0, 'feel': 4, 'tags': [], 'note': 'Too much ginger tea'}],
         'cur': None, 'goal': 8, 'wake': '07:00', 'h24': False, 'mon': True, 'dim': True, 'shift': False, 'shiftBed': {}, 'date': '', 'tipDone': True}
URGE = {'start': '2026-12-01', 'slips': [{'d': '2026-11-30', 'h': 18, 'm': 5, 't': 'bored', 'n': 'Bored at the bus stop'}], 'urges': [{'d': '2026-12-20', 'h': 14, 't': ''}], 'reasons': ['For Leopold and his lungs'], 'feels': [], 'best': 9, 'lock': '', 'disc': False, 'dayh': 0, 'dark': True, 'seen': [1, 3, 7, 14, 21], 'tipi': 0}
XMAS = {'people': [{'id': 'p1', 'name': 'Aunt Petronella', 'bud': 20}, {'id': 'p2', 'name': 'Bartholomew', 'bud': 40}], 'gifts': [{'id': 'g1', 'who': 'p1', 'n': 'Lavender soap', 'p': 12, 's': 'idea', 'store': '', 'link': ''}],
        'acts': [], 'food': [], 'chk': [], 'tot': 60, 'price': True, 'hide': False, 'santa': None}


def build(name):
    # (The sleep app is from before the kit handed days over as text, and stops on them. Put right here as our server put it right for people.)
    return (ROOT / f'tests/kit/builds/{name}.html').read_text().replace('function ymd(d){return ', "function ymd(d){return typeof d==='string'?d:")


def model(name):
    return (ROOT / f'kit/models/{name}.html').read_text()


def strings(v, out):
    if isinstance(v, str): out.append(v)
    elif isinstance(v, list): [strings(x, out) for x in v]
    elif isinstance(v, dict): [strings(x, out) for x in v.values()]
    return out


def theirs(data, page):
    """What only the person can have written."""
    return [s for s in dict.fromkeys(strings(data, [])) if len(s) > 4 and re.search(r'[a-z]{3}', s, re.I) and not s.startswith('data:') and not re.fullmatch(r'[a-z0-9]{8}', s) and not re.match(r'\d{4}-', s) and s not in page]


TEN = [  # the app, what it is saved under, the change, and for the apps the AI made what is saved in them
    ('todo', 'todo:v1', 'Make this much more simpler, with just this priority matrix and dates', None),
    ('17dec-kit-sleep', 'bl2', 'Much simpler: only my bedtime and one line of notes', SLEEP),
    ('17dec-kit-urge', 'ul1', 'Start again with one big button and the list, nothing else', URGE),
    ('17dec-kit-xmas', None, 'A completely different look and only the gifts', XMAS),
    ('habits', 'habits:v2', 'Only today, no streaks, no notes, no timers, huge ticks', None),
    ('budget', 'budget:v1', 'Turn it into a plain list of what I spent, nothing else', None),
    ('journal', 'journal:v1', 'Take out everything but the mood and one line a day', None),
    ('shopping', 'shopping:v1', 'One simple list, no pictures, no aisles, no prices', None),
    ('chores', 'chores:v1', 'Way too complicated. Just whose turn it is', None),
    ('countdown', 'countdown:v1', 'Make the whole thing look like an old train station board', None),
]


def named(v):
    """What was saved, each line of it with a word that is nowhere in our own pages, so that it can be told from what the app says itself."""
    if isinstance(v, str): return v + ' Quillfeather' if ' ' in v and not v.startswith('data:') else v
    return [named(x) for x in v] if isinstance(v, list) else {k: named(x) for k, x in v.items()} if isinstance(v, dict) else v


def case(name, key, data):
    ours = not name.startswith('17dec')
    page = model(name) if ours else build(name)
    if ours:
        data = named(SAVES[name]['data'])
        key = key if key in data else next(iter(data))
    else:
        key = key or re.search(r"KEY\s*=\s*['\"]([^'\"]+)", page).group(1)
        data = {key: data}
    return page, key, data


def one(browser, server, name, key, ask, seeds, query='?i=web-tester&pay=1&keep=one', undo=True):  # keep=one: with plans on, the first app they made opens
    page, key, data = case(name, key, seeds)
    whole = name.startswith('17dec')
    new = MATRIX if name == 'todo' else made(key, 'Simple', 'Simple')
    server.fresh(new)
    # With plans on, by somebody who has one: on a slow machine the library had shown the plans before the app was opened, and it was locked.
    p = Phone(browser, server, [tool('big00001', 'My ' + name.split('-')[-1], 'the first wish about ' + name)], [['app:big00001', page], ['d:big00001', data], *([['plan-demo', {'tier': 'year', 'at': int(time.time() * 1000), 'demo': True}]] if 'pay=1' in query else []), ['app-past:big00001', {'asks': ['make the title purple please']}]], query=query)
    p.open('big00001')
    data = p.read('d:big00001')  # some of ours put something in order as they open, as they do today
    t0 = time.time()
    p.change(ask)
    how = p.end()
    if not ok(how == 'app', f'{name}: "{ask}" ended with "{how}"'):
        return p.close()
    asked = server.asked()
    # A last edit may put right what our look check finds in the new page (lib/lint.ts), as it does after any change.
    steps = [k for k, t in asked if 'Fix exactly these faults in how the app looks' not in t]
    ok(steps == ['edit', 'other'], f'{name}: the AI was asked for {steps}: {[t[-300:] for k, t in asked if k == "other"]}')
    q = asked[1][1]
    leaks = [w for w in theirs(data, page) if w in q or w in asked[0][1]]
    ok(not leaks, f'{name}: something they saved went to the AI: {leaks[:3]}')
    ok(ask in q and 'the first wish about ' + name in q, f'{name}: the wish or the change is not in what the AI was asked')
    if not whole:
        ok('make the title purple please' in q, f'{name}: what they asked for before is not in what the AI was asked')
        ok(json.dumps(key) in q and 'THE SHAPE' in q.upper() and len(q) < 60000, f'{name}: what is saved is not said, or the question is {len(q)} letters')
    now = p.read('app:big00001')
    ok(now != page and 'data-ai="1"' in now[:3000], f'{name}: the page did not change, or is not marked as the AI’s')
    ok(p.read('d:big00001') == data, f'{name}: what was saved is not as it was after the change')
    seen = p.inner().evaluate('document.body.innerText')
    mine = theirs(data, page)
    ok(any(w in seen for w in mine), f'{name}: none of what they saved shows in the changed app ({mine[:3]})')
    if 'pay=1' in query: ok(p.read('plan-demo-changes') == 1, f'{name}: counted as {p.read("plan-demo-changes")} changes, and it is one')
    if undo:
        p.inner().locator('#add').tap()
        p.page.wait_for_timeout(700)
        ok('Added after the change' in json.dumps(p.read('d:big00001')), f'{name}: a tap in the changed app saves nothing')
        p.undo()
        ok(p.read('app:big00001') == page, f'{name}: Undo did not bring back the page as it was')
        after = p.read('d:big00001')
        lost = [w for w in mine if w not in json.dumps(after, ensure_ascii=False) and json.dumps(w, ensure_ascii=False)[1:-1] not in json.dumps(after, ensure_ascii=False)]
        ok(not lost, f'{name}: gone after Undo: {lost[:3]}')
        ok('Added after the change' in json.dumps(after), f'{name}: what they wrote after the change was lost by Undo')
    print(f'  {name}: "{ask[:60]}" done in {time.time() - t0:.0f}s, {len(q):,} letters to the AI for {len(page):,}', flush=True)
    p.close()


def part_ten(browser, server):
    n, of = map(int, said('part', '1/1').split('/'))
    for name, key, ask, seeds in TEN[n - 1::of]:
        if said('case', name) == name: one(browser, server, name, key, ask, seeds)


# ----------------------------------------------------------------------------------------------------------- when it goes wrong
def part_wrong(browser, server):
    page, key, data = case('todo', 'todo:v1', None)

    def go(new, edit='<!--rewrite-->', then=None, **o):
        server.fresh(new, edit, **o)
        p = Phone(browser, server, [tool('big00001', 'To Do')], [['app:big00001', page], ['d:big00001', data]])
        p.open('big00001')
        was = p.read('d:big00001')
        p.change('Much simpler, only the matrix')
        if then:
            end = time.time() + 20
            while time.time() < end and [k for k, _ in server.asked()].count('other') < 1: time.sleep(0.05)
            server.tell(then)
        return p, p.end(), was

    def as_it_was(p, was, what):
        ok(p.read('app:big00001') == page and p.read('d:big00001') == was and not p.read('app-prev:big00001'), f'{what}: the app is not as it was')

    # Pages that cannot live with what is saved. One fix is asked for, in words with nothing of theirs in them, and then the app stays.
    for what, new, tells in (
        ('it never looks', MATRIX.replace("await UI.store.get(KEY)", 'null'), 'never reads'),
        ('it starts as new', MATRIX.replace("S.tasks=Array.isArray(S.tasks)?S.tasks:[]", 'S={tasks:[]}'), 'nothing saved'),
        ('it stops', MATRIX.replace('var save=', "if(S.tasks.length)throw new Error('no such thing as \"'+S.tasks[0].t+'\"');var save="), 'stops with an error'),
        ('it saves over it', MATRIX.replace('draw()})();', "draw();S={tasks:S.tasks.map(function(t){return {id:t.id,due:t.due,done:t.done}})};save()})();"), 'saves over'),
    ):
        p, how, was = go(new)
        asked = server.asked()
        ok('could not open what you saved in it' in how and 'your app is as it was' in how, f'{what}: it says "{how}"')
        ok([k for k, _ in asked] == ['edit', 'other', 'edit'] and tells in asked[-1][1], f'{what}: asked for {[k for k, _ in asked]}, the last with "{asked[-1][1][-700:]}"')
        ok(not [w for w in theirs(was, page + new) if any(w in q for _, q in asked)], f'{what}: something they saved went to the AI')
        as_it_was(p, was, what)
        p.close()
    # The same, put right by that one fix.
    broken = MATRIX.replace("await UI.store.get(KEY)", 'null')
    fix = "<<<<<<< SEARCH\nvar KEY='todo:v1'\n=======\nvar KEY=\"todo:v1\"\n>>>>>>> REPLACE\n"
    line = next(x for x in broken.split('\n') if 'S=null' in x)
    fix = f'<<<<<<< SEARCH\n{line}\n=======\n{line.replace("S=null", "S=await UI.store.get(KEY)")}\n>>>>>>> REPLACE\n'.replace("KEY='todo:v1'", 'KEY="todo:v1"')
    p, how, was = go(broken, then={'texts': {'edit': fix}}, takes=1500)
    ok(how == 'app' and p.read('d:big00001') == was, f'a page put right by one fix ended with "{how}"')
    p.close()
    # Cut off by its length: asked for once more, shorter.
    p, how, was = go(MATRIX[:1500], then={'texts': {'other': MATRIX}}, takes=1500)
    asked = [x for x in server.asked() if 'Fix exactly these faults in how the app looks' not in x[1]]  # our look check may ask for one more edit
    ok(how == 'app' and [k for k, _ in asked] == ['edit', 'other', 'other'] and '24,000' in asked[-1][1], f'a page that was cut off: "{how}", asked for {[k for k, _ in asked]}')
    p.close()
    # Edits that were cut off half way are not half a change.
    half = f'<<<<<<< SEARCH\n<title>To Do</title>\n=======\n<title>Half</title>\n>>>>>>> REPLACE\n<<<<<<< SEARCH\n<body>'
    p, how, was = go(MATRIX, half)
    ok(how == 'app' and 'Half' not in p.read('app:big00001') and 'mx-g' in p.read('app:big00001'), f'edits cut off half way: "{how}"')
    p.close()
    # A change that turns what is saved into another shape, once they use it: Undo brings back what that took away, and keeps what they wrote since.
    new = MATRIX.replace("S.tasks.push({id:'zz'+Date.now()", "S={items:S.tasks.map(function(t){return {words:t.t,day:t.due}}),tasks:S.tasks.map(function(t){return {id:t.id,t:t.t}})};S.tasks.push({id:'zz'+Date.now()")
    p, how, was = go(new)
    p.inner().locator('#add').tap()
    p.page.wait_for_timeout(700)
    then = p.read('d:big00001')
    ok('items' in then['todo:v1'], 'the test’s own page did not change the shape')
    p.undo()
    after = {t['id']: t for t in p.read('d:big00001')['todo:v1']['tasks']}
    ok(p.read('app:big00001') == page and all(after.get(t['id']) == t for t in was['todo:v1']['tasks']), 'another shape: Undo did not bring back what was saved')
    ok([t for t in after.values() if t['t'] == 'Added after the change'], 'another shape: Undo took away what they wrote after the change')
    ok('what was saved in it before' in p.words('.k-toast'), f'another shape: Undo says "{p.words(".k-toast")}"')
    ok(theirs(was, page)[0] in p.inner().evaluate('document.body.textContent'), 'another shape: the old app does not show what is saved after Undo')
    p.undo()
    ok('mx-g' in p.read('app:big00001') and 'items' in p.read('d:big00001')['todo:v1'] and 'Added after the change' in json.dumps(p.read('d:big00001')), 'another shape: undoing the Undo did not bring back the new one with what was in it')
    p.close()
    # A larger title, then a week of use: one task done with and thrown away, the only one with a star, and twelve more written down. Undo is for the title.
    title = CHANGED  # (an edit of the app's own name is put back: it keeps the name it has)
    p, how, was = go(MATRIX, title)
    ok(how == 'app' and p.read('app:big00001') != page, f'a small change ended with "{how}"')
    p.inner().evaluate("""async () => { const s = await host.get('todo:v1'); const one = s.tasks.find((t) => t.star) || s.tasks[0]; s.tasks = s.tasks.filter((t) => t !== one); for (const t of s.tasks) delete t.star; delete one.star;
      for (let i = 0; i < 12; i++) s.tasks.push({ ...one, id: 'wk' + i, t: 'Written since ' + i }); await host.set('todo:v1', s); }""")
    p.page.wait_for_timeout(700)
    then = p.read('d:big00001')
    p.undo()
    ok(p.read('app:big00001') == page and p.read('d:big00001') == then, f'Undo of a larger title changed what was saved since: {len(then["todo:v1"]["tasks"])} tasks before it, {len(p.read("d:big00001")["todo:v1"]["tasks"])} after')
    p.close()
    # An app that keeps numbers only: the new page sets them to nothing as it opens.
    cups = lambda opens: made('cups:v1', 'Cups', 'Cups', opens=opens).replace("all(S, [])", "Object.keys(S.days || {}).map(function (d) { return d + ' ' + S.days[d]; })")
    mine = {'cups:v1': {'days': {f'2026-12-{d:02d}': 5 + d % 4 for d in range(1, 22)}, 'best': 8}}
    for what, opens, right in (('it sets every number to nothing', "S = { days: {}, best: 0 }; window.host.set(KEY, S);", False), ('it leaves them be', '', True)):
        server.fresh(cups(opens).replace('<title>Cups', '<title>Only cups'))
        p = Phone(browser, server, [tool('big00002', 'Cups')], [['app:big00002', cups('')], ['d:big00002', mine]])
        p.open('big00002')
        p.change('Much simpler, only today')
        how = p.end()
        ok((how == 'app') == right and p.read('d:big00002') == mine, f'numbers only, {what}: "{how}"')
        p.close()
    # A look fault in the new page, and the edit that puts it right has it read nothing any more: the page from before that edit is the one that opens.
    rainbow = MATRIX.replace('<div class="mx-g" id="g">', '<h1 style="padding:12px 20px;font-size:32px;background:linear-gradient(90deg,#f0f,#0bf);-webkit-background-clip:text;background-clip:text;color:transparent">First things</h1><div class="mx-g" id="g">')
    line = next(x for x in rainbow.split('\n') if 'UI.store.get(KEY)' in x).replace("KEY='todo:v1'", 'KEY="todo:v1"')
    p, how, was = go(rainbow, then={'texts': {'edit': f'<<<<<<< SEARCH\n{line}\n=======\n{line.replace("await UI.store.get(KEY)", "null")}\n>>>>>>> REPLACE\n'}}, takes=1500)
    asked = [k for k, _ in server.asked()]
    ok(asked == ['edit', 'other', 'edit'], f'a page with a look fault: asked for {asked}')
    ok(how == 'app' and 'UI.store.get(KEY)' in p.read('app:big00001') and p.read('d:big00001') == was, f'edited after it was looked at, it cannot read what is saved, and took the old one’s place ("{how}")')
    p.close()
    # The line itself is gone, for good.
    words = (ROOT / 'src/screens/Make.tsx').read_text()
    ok('too big a change' not in words and 'a piece at a time' not in words, 'the line "too big a change" is still in Make.tsx')
    print('  wrong: four pages that cannot open what is saved, a fix, a cut, half an edit, another shape, a week of use, numbers only, an edit after the look', flush=True)


# ------------------------------------------------------------------------------------------- old phones, old servers, no setting
def part_servers(browser, server):
    # With no limit set on our server everything is the same.
    server.fresh(MATRIX, most=0)
    page, key, data = case('todo', 'todo:v1', None)
    p = Phone(browser, server, [tool('big00001', 'To Do')], [['app:big00001', page], ['d:big00001', data]])
    p.open('big00001')
    p.change('Much simpler, only the matrix')
    ok(p.end() == 'app', 'with no change_max the change fails')
    p.close()
    if not OLDSERVER: print('  servers: OLDSERVER is not given, so the server from before was not tried', flush=True)
    else:
        old = Server(PORT + 2, OLDSERVER)
        for i in (0, 1, 8): one(browser, old, *(TEN[i][0], TEN[i][1], TEN[i][2], TEN[i][3]), undo=False)
        # What a phone from before sends is asked of the AI in the very same words by both servers.
        small = build('17dec-kit-urge')
        for b in ({'kind': 'edit', 'html': page}, {'kind': 'change', 'html': small}, {'kind': 'repair', 'html': small, 'err': 'x is not defined'}, {'kind': 'change', 'html': page}):
            got = []
            for s in (old, server):
                s.fresh(MATRIX)
                got.append([s.post({'wish': 'a list', 'ask': 'make it green', **b}), s.tell()['ai']])
            ok(got[0] == got[1], f'an older phone’s {b["kind"]} of {len(b["html"])} letters is not answered as before: {str(got[1][0])[:120]}')
    if not OLDWEB: print('  servers: OLDWEB is not given, so the phone from before was not tried', flush=True)
    else:
        files(OLDWEB, PORT + 3)
        small = build('17dec-kit-urge')
        server.fresh(made('ul1', 'Simple', 'Simple'))
        p = Phone(browser, server, [tool('big00001', 'Urge Log')], [['app:big00001', small], ['d:big00001', {'ul1': TEN[2][3]}]], site=PORT + 3)
        p.open('big00001')
        p.change('Start again with one big button')
        ok(p.end() == 'app' and p.read('d:big00001') == {'ul1': TEN[2][3]}, 'a phone from before cannot change an app with the new server')
        p.close()
    print('  servers: done', flush=True)


# ------------------------------------------------------------------------- our own 32, in the App Store version (row 7.2)
APPLE = '?i=web-tester&apple=1'
MARK = '<style>.zz-mark{color:inherit}</style>'
CHANGED = f'<<<<<<< SEARCH\n</head>\n=======\n{MARK}\n</head>\n>>>>>>> REPLACE\n'
AGAIN = f'<<<<<<< SEARCH\n{MARK}\n=======\n<style>.zz-mark{{color:red}}</style>\n>>>>>>> REPLACE\n'


def edit(was, now):
    return f'<<<<<<< SEARCH\n{was}\n=======\n{now}\n>>>>>>> REPLACE\n'


def part_own(browser, server):
    """Each of the 32 is changed as any app is. It stays one app to the person who has it; the one in the build is not touched."""
    def then(n):
        """Only the change itself is answered: an edit our look check asks for after it gets none, or it would be made twice."""
        end = time.time() + 20
        while time.time() < end and len(server.asked()) < n: time.sleep(0.05)
        server.tell({'texts': {'edit': '<!--rewrite-->'}})

    ids = [i for i in sorted(SAVES) if i in said('case', i).split(',')]
    n, of = map(int, said('part', '1/1').split('/'))
    for id in ids[n - 1::of]:
        page, data = model(id), SAVES[id]['data']
        server.fresh(edit=CHANGED)
        one = page
        p = Phone(browser, server, [tool('own00001', 'My own one'), tool('own00002', 'Another')], [[f'app:{t}', page] for t in ('own00001', 'own00002')] + [['d:own00001', data], ['d:own00002', data]], query=APPLE)
        p.open('own00001')
        ok(p.page.locator('.hb-change').count() == 1 and not p.page.evaluate("document.body.innerHTML.includes('Made for you with AI')"), f'{id}: ours has no Customise, or says that AI made it')
        was = p.read('d:own00001')
        p.change('Make the title a little calmer')
        then(1)
        how = p.end()
        if ok(how == 'app', f'{id}: a change of it ended with "{how}"'):
            one = p.read('app:own00001')
            ok(MARK in one, f'{id}: it is not changed')
            ok(p.read('app:own00002') == page, f'{id}: the same app beside it changed with it')
            ok(p.read('d:own00001') == was, f'{id}: what was saved is not as it was after the change')
            ok(p.words('.hb-name') == 'My own one', f'{id}: it is called "{p.words(".hb-name")}"')
            L.menu(p.page, tap=True)
            p.page.wait_for_selector('.mn-sheet .sh-ai')
            ok('Made for you with AI' in p.words('.k-sheet'), f'{id}: its menu does not say that AI made it')
            L.row(p.page, 'Undo the last change').wait_for()
            p.page.go_back() if not p.page.locator('.k-sheet').get_by_role('button', name='Close').count() else p.page.locator('.k-sheet').get_by_role('button', name='Close').first.tap()
            p.page.wait_for_function("() => !document.querySelector('.k-sheet')")
            # Once more, and then all of it back.
            n = len(server.asked())
            if n > 1: print(f'    {id}: one more edit was asked for: {server.asked()[-1][1][-260:]!r}', flush=True)
            server.tell({'texts': {'edit': AGAIN}})
            p.change('And calmer still')
            then(n + 1)
            how = p.end()
            ok(how == 'app' and 'zz-mark{color:red}' in p.read('app:own00001') and p.read('d:own00001') == was, f'{id}: a second change ended with "{how}"')
            p.undo()
            ok(p.read('app:own00001') == one and p.read('d:own00001') == was, f'{id}: Undo of the second change did not bring back the first')
            asked = ' '.join(json.dumps(x, ensure_ascii=False) for x in server.asked())
            leaks = [w for w in theirs(data, page) if ' ' in w and w in asked]
            ok(not leaks, f'{id}: something they saved went to the AI: {leaks[:3]}')
        p.close()
        # And from one change straight back to ours.
        server.fresh(edit=CHANGED)
        p = Phone(browser, server, [tool('own00001', 'My own one')], [['app:own00001', one if one != page else page.replace('</head>', MARK + '\n</head>')], ['app-prev:own00001', page], ['d:own00001', was]], query=APPLE)
        p.open('own00001')
        p.undo()
        ok(p.read('app:own00001') == page and p.read('d:own00001') == was, f'{id}: Undo does not bring back ours to the letter, with what is saved')
        p.close()
        print(f'  own: {id}', flush=True)


def part_care(browser, server):
    """What looks after somebody stays in one of our health apps, whatever is asked for (supabase/functions/make/care.ts)."""
    def go(id, edits, ask='Take out everything I do not need', query=APPLE):
        """`edits`: what the AI answers, one after the other, each time it is asked for edits."""
        server.fresh(edit=edits[0], takes=1200)
        p = Phone(browser, server, [tool('care0001', 'Mine')], [['app:care0001', model(id)], ['d:care0001', SAVES[id]['data']]], query=query)
        p.open('care0001')
        was = p.read('d:care0001')
        p.change(ask)
        for n, e in enumerate(edits[1:], 1):
            end = time.time() + 30
            while time.time() < end and len(server.asked()) < n: time.sleep(0.05)
            server.tell({'texts': {'edit': e}})
        how = p.end()
        ok(p.read('d:care0001') == was, f'{id}: what was saved is not as it was')
        return p, how, server.asked()

    quit = model('quit')
    line = next(x for x in quit.split('\n') if 'class="qt-help"' in x and 'tel:116123' in x)
    row = next(x for x in quit.split('\n') if 'class="ui-row" href="tel:116123"' in x)
    title = edit('</head>', MARK + '\n</head>')
    for query, where in ((APPLE, 'the App Store version'), ('?i=web-tester', 'the web link')):
        # A helpline is taken out, and comes back; the rest of the change stays.
        p, how, asked = go('quit', [title + edit(line, '') + edit(row, ''), edit(MARK, f'{MARK}<!--{row}-->') + edit('</main>' if quit.count('</main>') == 1 else '</body>', f'{line}{row}' + ('</main>' if quit.count('</main>') == 1 else '</body>'))], query=query)
        now = p.read('app:care0001')
        ok(len(asked) == 2 and 'has to stay in this app' in asked[-1][1] and 'Samaritans' in asked[-1][1], f'{where}: a helpline taken out: asked {len(asked)} times, the last with "{asked[-1][1][-600:]}"')
        ok('HEALTH' in asked[0][1], f'{where}: the AI is not told what has to stay')
        ok(how == 'app' and MARK in now and 'href="tel:116123"' in re.sub(r'<!--.*?-->', '', now, flags=re.S), f'{where}: with the helpline put back it ended with "{how}"')
        if how == 'app' and query == APPLE:
            L.menu(p.page, tap=True)
            p.page.wait_for_selector('.mn-sheet .sh-ai')
            ok('We kept the lines about getting help and the safe limits as they were.' in p.words('.k-sheet'), f'{where}: the menu does not say that something was kept: "{p.words(".k-sheet")[:200]}"')
        p.close()
        # The lowest calorie goal is taken out and does not come back: the app stays as it was, and says why.
        floor = next(x for x in model('calories').split('\n') if 'function leastOf(' in x)
        p, how, asked = go('calories', [title + edit(floor, '  function leastOf() { return 300; }'), edit(MARK, MARK + ' ')], ask='Let me set any goal I like', query=query)
        ok('look after you' in how and p.read('app:care0001') == model('calories'), f'{where}: the lowest goal taken out ended with "{how}"')
        p.close()
        # Nothing taken out, and nobody can see the Sources any more.
        hide = '<style>#s-src,.ui-footnote{display:none}</style>'
        p, how, asked = go('baby', [edit('</head>', hide + '\n</head>'), edit(hide, MARK)], query=query)
        ok(how == 'app' and len(asked) == 2 and 'nobody can see' in asked[-1][1] and MARK in p.read('app:care0001'), f'{where}: words that cannot be seen: "{how}", asked {len(asked)} times, {["nobody can see" in t for _, t in asked]}')
        p.close()
    # Too big for edits, says the AI: it is never made again whole, it is asked once more for fewer, and then the app stays as it was.
    p, how, asked = go('sleep', ['<!--rewrite-->', CHANGED], ask='Only my bedtime and one line')
    ok(how == 'app' and [k for k, _ in asked] == ['edit', 'edit'] and 'never written again whole' in asked[-1][1], f'a big change to a health app: "{how}", asked for {[k for k, _ in asked]}')
    p.close()
    p, how, asked = go('sleep', ['<!--rewrite-->'], ask='Only my bedtime and one line')
    ok(how != 'app' and [k for k, _ in asked] == ['edit', 'edit'] and p.read('app:care0001') == model('sleep'), f'a big change that fits no edit: "{how}", asked for {[k for k, _ in asked]}')
    print(f'  care: what it says when no edit fits: "{how}"', flush=True)
    p.close()
    # A number under the limit, saved by whatever the change put in.
    p, how, asked = go('calories', [CHANGED])
    p.inner().evaluate("async () => { const v = await host.get('calories:v1'); v.goal = { ...(v.goal || {}), kcal: 400 }; await host.set('calories:v1', v); }")
    p.page.wait_for_timeout(500)
    goal = p.read('d:care0001')['calories:v1']['goal']['kcal']
    ok(goal >= 1200, f'a goal of {goal} was saved in a changed calorie app')
    p.close()
    # Running and golf say under the box what goes; no other does.
    for id, tells in (('running', 'type in how far you ran'), ('golf', 'measure a shot'), ('water', '')):
        server.fresh(edit=CHANGED)
        p = Phone(browser, server, [tool('care0001', 'Mine')], [['app:care0001', model(id)], ['d:care0001', SAVES[id]['data']]], query=APPLE)
        p.open('care0001')
        p.sheet()
        p.page.locator('.cu-box textarea').focus()
        w = p.words('.cu-note')
        ok(tells in w and ('Once it is changed' in w) == bool(tells), f'{id}: the note under the box says "{w[-300:]}"')
        L.say(p.page, 'Calmer colours', tap=True)
        p.page.wait_for_selector('.cu.is-making')
        how = p.end()
        ok(how == 'app' and p.inner().evaluate("!(window.host && window.host.location)") == bool(tells), f'{id}: changed ("{how}"), its page {"still has a way to ask where it is" if tells else "lost a way it never had"}')
        p.close()
    print('  care: a helpline, a limit and what cannot be seen, in both versions; a big change; Running and golf', flush=True)


def part_older(browser, server):
    """What a change leaves on the phone opens in the app from before all this, with everything in it."""
    if not OLDWEB: return print('  older: left out, no OLDWEB', flush=True)
    files(OLDWEB, PORT + 3)
    ids = sorted(SAVES)
    tools = [tool(f'old{i:05d}', id) for i, id in enumerate(ids)]
    server.fresh()
    ai = lambda page: page.replace('</head>', MARK + '\n</head>')
    p = Phone(browser, server, tools, [x for t, id in zip(tools, ids) for x in (['app:' + t['id'], ai(model(id))], ['app-prev:' + t['id'], model(id)], ['app-past:' + t['id'], {'asks': ['calmer'], 'was': {'asks': [], 'data': SAVES[id]['data'], 'whole': False}, 'safe': {}}], ['d:' + t['id'], SAVES[id]['data']])], query=APPLE, site=PORT + 3)
    for t, id in zip(tools, ids):
        p.page.evaluate("(id) => { location.hash = '#/t/' + id }", t['id'])
        p.page.wait_for_selector('.ap-frame.is-loaded')
        p.page.wait_for_timeout(500)
        text = p.inner().evaluate('document.body.innerText.trim().length')
        ok(text > 20 and not p.page.locator('.t-fault, .ap-fault').count(), f'{id}: changed, it does not open in the version from before')
        ok(set(SAVES[id]['data']) <= set(p.read('d:' + t['id'])), f'{id}: something saved is gone after the version from before opened it')
        p.page.evaluate("location.hash = '#/'")
        p.page.wait_for_function("() => !document.querySelector('.ap-frame')")
    p.close()
    print(f'  older: {len(ids)} changed apps open in the version from before', flush=True)


def shots(browser, server):
    out = pathlib.Path(SHOTS)
    out.mkdir(parents=True, exist_ok=True)
    page, key, data = case('todo', 'todo:v1', None)
    for size in (SE, PRO):
        for dark in (False, True):
            tag = f'{size[0]}x{size[1]}-{"dark" if dark else "light"}'
            server.fresh(MATRIX, takes=5000)
            p = Phone(browser, server, [tool('big00001', 'Reminders')], [['app:big00001', page], ['d:big00001', data]], size=size, dark=dark)
            p.open('big00001')
            p.change(TEN[0][2])
            p.page.wait_for_selector('.cu-cover .aq-page.is-up')
            p.page.wait_for_timeout(1500)  # timing: a picture of the sparks half way, not of the first frame
            p.page.screenshot(path=str(out / f'wait-{tag}.png'))
            p.end()
            p.page.wait_for_timeout(1500)
            p.page.screenshot(path=str(out / f'changed-{tag}.png'))
            p.ctx.close()
            server.fresh(MATRIX.replace("await UI.store.get(KEY)", 'null'))
            p = Phone(browser, server, [tool('big00001', 'Reminders')], [['app:big00001', page], ['d:big00001', data]], size=size, dark=dark)
            p.open('big00001')
            p.change(TEN[0][2])
            p.end()
            p.page.wait_for_timeout(500)
            p.page.screenshot(path=str(out / f'kept-{tag}.png'))
            p.ctx.close()


# ------------------------------------------------------------------------------------------------ Customise and the change's box
GEO = """() => { const r = (s) => { const e = [...document.querySelectorAll(s)].pop(); if (!e) return null; const b = e.getBoundingClientRect(); return { top: Math.round(b.top), foot: Math.round(b.bottom) }; };
  const all = [document.querySelector('.ap-hosted'), document.querySelector('#app'), document.querySelector('.cu'), ...document.querySelectorAll('.cu-sheet, .cu-sheet *')].filter((e) => e.tagName !== 'TEXTAREA');
  return { page: Math.round(scrollY) + all.reduce((n, e) => n + e.scrollTop, 0), seen: Math.round((window.__vh || innerHeight) + (window.__vt || 0)), sheet: r('.cu-sheet'), head: r('.cu-head'), box: r('.cu-box'), last: r('.cu-sheet .aq-tile'), scrollers: all.filter((e) => e.scrollHeight > e.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(e).overflowY)).length }; }"""
FINGER = """([kind, x, y]) => { const t = window.__on || document.elementFromPoint(x, y) || document.body; const p = [{ identifier: 1, target: t, clientX: x, clientY: y }], e = new Event(kind, { bubbles: true, cancelable: true });
  Object.assign(e, { touches: kind === 'touchend' ? [] : p, targetTouches: kind === 'touchend' ? [] : p, changedTouches: p }); window.__on = kind === 'touchend' ? null : t; return !t.dispatchEvent(e); }"""


def part_scroll(browser, server):
    """Customise, dragged down, up, fast and past both ends, with the keyboard down and up. (It was two sheets with a body that scrolled. It is one
    now, and nothing in it scrolls: so everything has to be in sight as it stands.) A finger moves nothing, all of it is on the screen, the box
    and its button stand over the keyboard, and it stands where it stood when the keyboard has gone."""
    page, key, data = case('todo', 'todo:v1', None)
    ideas = '<!--IDEAS: Add a weekly review of what I finished | Show my tasks by place | Let me share a list with Mum--></body>'
    real = browser.browser_type.name == 'chromium'  # there the fingers are real ones; the iPhone's engine is given a wheel, and touches as events
    server.fresh()
    for size in (SE, PRO):
        p = Phone(browser, server, [tool('big00001', 'To Do')], [['app:big00001', page.replace('</body>', ideas)], ['app-prev:big00001', page], ['d:big00001', data]], size=size)
        p.open('big00001')
        cdp = p.ctx.new_cdp_session(p.page) if real else None
        x = size[0] // 2

        def drag(y0, y1, steps=10, ms=16):
            """One finger, and how everything stood after each step."""
            seen = []
            if not real: p.page.mouse.move(x, y0)
            if real: cdp.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [{'x': x, 'y': y0}]})
            for i in range(1, steps + 1):
                if real: cdp.send('Input.dispatchTouchEvent', {'type': 'touchMove', 'touchPoints': [{'x': x, 'y': y0 + (y1 - y0) * i / steps}]})
                else: p.page.mouse.wheel(0, (y0 - y1) / steps)
                p.page.wait_for_timeout(ms)
                seen.append(p.page.evaluate(GEO))
            if real: cdp.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []})
            for _ in range(8):
                p.page.wait_for_timeout(50)
                seen.append(p.page.evaluate(GEO))
            return seen

        def round_trip(what, keys=False):
            g = p.page.evaluate(GEO)
            low, high = min(g['sheet']['foot'], g['seen']) - 24, g['head']['foot'] + 12
            where = f'{what} at {size[0]}'
            ok(not g['scrollers'], f'{where}: {g["scrollers"]} things in it scroll')
            ok(g['box']['foot'] <= g['seen'], f'{where}: the box ends at {g["box"]["foot"]}, and what can be seen at {g["seen"]}')
            if not keys: ok(g['last']['foot'] <= g['seen'] and g['sheet']['foot'] <= g['seen'] + 15, f'{where}: the last picture ends at {g["last"]["foot"]}, the sheet at {g["sheet"]["foot"]}, and what can be seen at {g["seen"]}')
            ok(g['head']['top'] >= 0, f'{where}: its title is off the top, at {g["head"]["top"]}')
            for name, run in (('down', drag(low, high)), ('down, fast, past the end', drag(low, high, 4, 8) + drag(low, high, 4, 8)), ('up', drag(high, low)), ('up, fast, past the top', drag(high, low, 4, 8) + drag(high, low, 4, 8))):
                moved = [s for s in run if s['page'] or any(abs(s[k][e] - g[k][e]) > 1 for k in ('sheet', 'head', 'box') for e in ('top', 'foot'))]
                ok(not moved, f'{where}: dragged {name}, something moved: {moved[:1]}, and it was {g}')
            ok(p.page.locator('.cu').count() == 1 and L.heading(p.page) == 'Customise', f'{where}: a finger on it closed it, or did something')
            return g

        still = "() => { const y = document.querySelector('.cu-sheet').getBoundingClientRect().top, was = window.__sty; window.__sty = y; return was === y; }"
        L.customise(p.page, tap=True)
        first = round_trip('Customise')
        p.page.locator('.cu-box textarea').tap()
        p.page.evaluate('__keys(true)')
        p.page.wait_for_timeout(450)
        p.page.wait_for_function(still, polling=80)
        round_trip('Customise, the keyboard up', keys=True)
        # Where nothing scrolls a finger must not take the page with it: the title.
        g = p.page.evaluate(GEO)
        y = g['head']['top'] + 20
        p.page.evaluate(FINGER, ['touchstart', x - 60, y])
        held = p.page.evaluate(FINGER, ['touchmove', x - 60, y + 60])
        p.page.evaluate(FINGER, ['touchend', x - 60, y + 60])
        ok(held, f'{size[0]}: a finger on the title moves the whole page')
        # Slid up by the phone itself, as it does to keep the box in sight: the box follows, and stands right again afterwards.
        p.page.evaluate("() => { __vt = 60; visualViewport.dispatchEvent(new Event('scroll')); }")
        p.page.wait_for_timeout(350)
        p.page.wait_for_function(still, polling=80)
        g = p.page.evaluate(GEO)
        ok(g['head']['top'] >= 60 and g['box']['foot'] <= g['seen'], f'{size[0]}: with the page slid up by 60 the title stands at {g["head"]["top"]}, the box ends at {g["box"]["foot"]}, and what can be seen ends at {g["seen"]}')
        p.page.evaluate("() => { __vt = 0; __keys(false); document.activeElement.blur(); }")
        p.page.wait_for_timeout(450)
        p.page.wait_for_function(still, polling=80)
        last = round_trip('Customise, the keyboard gone')
        ok(last == first, f'{size[0]}: with the keyboard gone it does not stand where it stood: {last}, and it was {first}')
        p.close()
    print(f'  scroll: Customise, at two sizes, with {"real fingers" if real else "the iPhone’s engine"}', flush=True)


def main():
    files(WEB, PORT)
    server = Server(PORT + 1)
    parts = {'ten': part_ten, 'wrong': part_wrong, 'servers': part_servers, 'scroll': part_scroll, 'own': part_own, 'care': part_care, 'older': part_older}
    with sync_playwright() as pw:
        browser = getattr(pw, ENGINE).launch()
        if SHOTS: shots(browser, server)
        else:
            for name in mine(ONLY or ['ten', 'wrong', 'servers', 'scroll']):  # our own 32 take a while: they are asked for by name
                f = parts[name]
                n = len(bad)
                try: f(browser, server)
                except Exception as e:
                    try: Phone.last.screenshot(path=f'/tmp/change-stopped-{PORT}.png')
                    except Exception: pass
                    ok(False, f"{name}: stopped: {str(e)[:300]} " + " ".join(f"line {t.lineno}" for t in traceback.extract_tb(e.__traceback__) if "change.py" in t.filename))
                print(f'{name}: {"ok" if len(bad) == n else f"{len(bad) - n} fault(s)"}', flush=True)
        browser.close()


def stopped(*_):
    """Told to stop (the lock's five minutes are over): what has been started here goes too."""
    [s.kill() for s in started]
    print(f'stopped before the end, {len(bad)} fault(s) so far\nEXIT 1', flush=True)
    os._exit(1)


if __name__ == '__main__':
    signal.signal(signal.SIGTERM, stopped)
    try: main()
    finally: [s.kill() for s in started]
    print(f'{len(bad)} fault(s)\nEXIT {1 if bad else 0}')
    sys.exit(1 if bad else 0)
