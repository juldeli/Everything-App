"""The plan engine's own test (22 December 2026; kit/plan, src/lib/planapp.ts). Twelve apps, each nothing but a description
(kit/plan/plans), are opened through the app's own code in a sealed frame that is answered the way Everything answers it.

  python3 tests/plan.py                     everything
  python3 tests/plan.py --only=sleep,birds  some of the twelve
  python3 tests/plan.py --part=open,laws    some of the parts: sums, open, use, laws, taps, look, bad
  python3 tests/plan.py --set=unseen        the six wishes drawn at random after the format was made (kit/plan/unseen): no "use"
  python3 tests/plan.py --set=filled        ten that the AI filled in, the same
  python3 tests/plan.py --set=designs       the finished designs, the same four parts (kit/plan/designs)
  python3 tests/plan.py --part=bad --cases=inject   only the hostile ones with this in their name
  python3 tests/plan.py --engine=webkit     in the iPhone's own browser engine instead of Chromium
  python3 tests/plan.py --pictures=DIR      pictures too: the first screen and two more of each, empty and in use

  sums  no browser: what the formulas work out to, against answers worked out by hand (kit/plan/sums.mjs)
  open  each app opens empty and with its example content, on every screen, with no error and nothing blank
  use   the main thing each person does is done by tapping, is what is saved, and is still there after the app is opened again
  laws  the laws of layout (src/lib/laws.ts) on every screen, at 390x784 and 375x667, at rest and scrolled to the end; the
        titles of an app's tabs in one place, and no more kinds of type than a good app has
  taps  the tap check (src/lib/walk.ts): every control does something, moves properly and breaks no law on what it opens
  look  the look check (src/lib/lint.ts) on the first screen
  app   (only when asked for; needs npm run build) the built app itself, with the twelve in its library: each opened there,
        used by tapping, and still right after the whole app is loaded again
  bad   500 broken or hostile descriptions: each is refused with a reason, or cleaned; none that is let in runs anything of
        its own, reaches outside, throws or leaves a blank screen"""
import copy, http.server, json, os, random, re, subprocess, sys, tempfile, threading, time
from datetime import datetime
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CLOCK = datetime(2026, 12, 15, 12, 40)
SIZES = [(390, 784), (375, 667)]
PORT = int(os.environ.get('PLAN_PORT', '8814'))
arg = {a.split('=')[0]: a.split('=', 1)[1] if '=' in a else '1' for a in sys.argv[1:]}
UNSEEN = arg.get('--set') == 'unseen'
FILLED = arg.get('--set') == 'filled'  # the same designs, with what the AI wrote in them (kit/plan/filled)
DESIGNS = FILLED or arg.get('--set') == 'designs'  # the finished designs (kit/plan/designs, src/lib/designs.ts)
PLANS = os.path.join(ROOT, 'kit/plan/unseen' if UNSEEN else 'kit/plan/filled' if FILLED else 'kit/plan/designs' if DESIGNS else 'kit/plan/plans')
PARTS = arg.get('--part', 'open,laws,taps,look' if UNSEEN or DESIGNS else 'sums,open,use,laws,taps,look,bad').split(',')
KEYS = arg['--only'].split(',') if '--only' in arg else sorted(f[:-5] for f in os.listdir(PLANS) if f.endswith('.json') and not f.endswith('.demo.json'))
PICS = arg.get('--pictures')
problems = []
done = []


def bad(where, what):
    problems.append(f'{where}: {what}')
    print('   x', f'{where}: {what}'[:260], flush=True)


def js_of(path, name):
    src = open(os.path.join(ROOT, path)).read()
    return re.search(r'export const ' + name + r' = String\.raw`(.*?)`;\s*$', src, re.S | re.M).group(1)


# ------------------------------------------------------------------------------------------ the frame, answered as in the app
# The page around the frame: it hands out and keeps what the app saves, brings rows in, and notes every fault passed up.
HOST = '''<!doctype html><meta charset="utf-8"><body style="margin:0"><iframe id="f" sandbox="allow-scripts allow-forms" style="border:0;width:100vw;height:100vh;display:block"></iframe><script>
var D={},E=[],ROWS=null,PWN=0;
addEventListener('message',function(e){var d=e.data,w=document.getElementById('f').contentWindow;if(d==='pwn'){PWN++;return}if(!d||d.__host!==1||e.source!==w)return;
if(d.op==='err'){E.push(JSON.stringify(d.v).slice(0,300));return}var r=null;
if(d.op==='get')r=Object.prototype.hasOwnProperty.call(D,d.k)?JSON.parse(D[d.k]):null;else if(d.op==='set'){D[d.k]=JSON.stringify(d.v);r=true}else if(d.op==='import'){r=ROWS}
if(d.id!==undefined)w.postMessage({__host:1,id:d.id,v:r},'*')});
async function openApp(n){document.getElementById('f').srcdoc=await (await fetch('/doc/'+n)).text()}
</script>'''


def serve(docs):
    class H(http.server.SimpleHTTPRequestHandler):
        def do_GET(self):
            p = self.path.split('?')[0]
            if p == '/':
                body, kind = HOST.encode(), 'text/html; charset=utf-8'
            elif p.startswith(('/doc/', '/fonts/', '/kit3d/')):
                f = os.path.join(docs if p.startswith('/doc/') else os.path.join(ROOT, 'public', p.split('/')[1]), *[x for x in p.split('/')[2:] if x and x != '..'])
                if not os.path.isfile(f):
                    return self.send_error(404)
                body, kind = open(f, 'rb').read(), 'font/woff2' if f.endswith('.woff2') else 'image/webp' if f.endswith('.webp') else 'text/plain; charset=utf-8'
            else:
                return self.send_error(404)
            self.send_response(200)
            self.send_header('content-type', kind)
            self.send_header('content-length', str(len(body)))
            self.send_header('access-control-allow-origin', '*')
            self.end_headers()
            self.wfile.write(body)

        def log_message(self, *a):
            pass

    s = http.server.ThreadingHTTPServer(('127.0.0.1', PORT), H)
    threading.Thread(target=s.serve_forever, daemon=True).start()
    return s


def build(out, *more):
    env = dict(os.environ, PLAN_ORIGIN=f'http://127.0.0.1:{PORT}', PLAN_SET='unseen' if UNSEEN else 'designs' if DESIGNS else 'plans', **({'PLAN_AT': PLANS} if FILLED else {}))
    subprocess.run(['node', os.path.join(ROOT, 'kit/plan/build.mjs'), out, *more], check=True, cwd=ROOT, env=env)
    rep = json.load(open(os.path.join(out, 'report.json')))
    for w in rep.get('_apart', []):
        bad('apart', w)
    return rep


class App:
    """One app open in the frame."""
    quick = False

    def __init__(self, browser, doc, size=(390, 784), saved=None, scale=1, quick=False):
        self.quick = quick  # with motion turned down, as a phone can be set: the same screens, without waiting for each to slide in
        self.ctx = browser.new_context(viewport={'width': size[0], 'height': size[1]}, device_scale_factor=scale, reduced_motion='reduce' if quick else 'no-preference')
        self.ctx.clock.install(time=CLOCK)
        self.pg = self.ctx.new_page()
        self.errs, self.out = [], []
        self.pg.on('pageerror', lambda e: self.errs.append(str(e)[:240]))
        self.pg.on('request', lambda r: self.out.append(r.url[:120]) if not re.match(r'(http://127\.0\.0\.1:%d/|data:|about:|blob:)' % PORT, r.url) else None)
        self.pg.goto(f'http://127.0.0.1:{PORT}/')
        if saved:
            self.pg.evaluate('(d)=>{D=d}', saved)
        self.load(doc)

    def load(self, doc):
        self.doc = doc
        self.pg.evaluate('(n)=>openApp(n)', doc)
        self.pg.wait_for_timeout(500)
        self.fr = self.pg.frames[-1]
        try:
            self.fr.wait_for_function('()=>window.PLAN', timeout=6000)
        except Exception:
            self.errs.append('the app never started')
        self.pg.wait_for_timeout(250)

    def js(self, code, a=None):
        return self.fr.evaluate(code, a)

    def faults(self):
        return self.errs + self.pg.evaluate('E')

    def go(self, screen):
        self.js('(n)=>{UI.close();PLAN.open(n)}', screen)
        self.pg.wait_for_timeout(180 if self.quick else 620)
        self.still()

    def still(self):
        self.js("()=>document.querySelectorAll('*').forEach(e=>{try{e.getAnimations().forEach(a=>{try{a.finish()}catch(x){}})}catch(x){}})")

    def words(self):
        """What can be read on the layer on top."""
        return self.js("""()=>{const m=document.elementFromPoint(innerWidth/2,innerHeight/2),l=document.querySelector('.ui-sheet.is-open')||(m&&m.closest('.ui-screen,.pl-telly'))||document.body;return l.innerText.replace(/\\s+/g,' ').trim()}""")

    def tap(self, words, inside=None, nth=0):
        """Taps the control that says this (its words or its label), as a finger would."""
        ok = self.js("""([w,s,n])=>{const m=document.elementFromPoint(innerWidth/2,innerHeight/2),l=(s&&document.querySelector(s))||document.querySelector('.ui-sheet.is-open')||(m&&m.closest('.ui-screen'))||document.body;
          const say=b=>(b.getAttribute('aria-label')||'')+' | '+(b.innerText||'').replace(/\\s+/g,' ').trim();
          const all=[...l.querySelectorAll('button,input,textarea')].filter(b=>b.offsetWidth&&!b.closest('[hidden]')),hit=all.filter(b=>say(b).split(' | ').some(x=>x===w)),near=hit.length?hit:all.filter(b=>say(b).toLowerCase().includes(w.toLowerCase()));
          const b=near[n];if(!b)return false;b.scrollIntoView({block:'center'});document.querySelectorAll('[data-tapnow]').forEach(x=>x.removeAttribute('data-tapnow'));b.setAttribute('data-tapnow','1');return true}""", [words, inside, nth])
        if not ok:
            raise AssertionError(f'nothing to tap says "{words}"')
        for _ in range(25):  # a short note may lie over it for a moment: a person waits for it to go, and it must
            if not self.js("()=>{const b=document.querySelector('[data-tapnow]');if(!b)return false;const r=b.getBoundingClientRect(),e=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return !!(e&&e.closest('.ui-toast'))}"):
                break
            self.pg.wait_for_timeout(200)
        try:
            self.fr.locator('[data-tapnow]').click(timeout=4000)
        except Exception:
            over = self.js("()=>{const b=document.querySelector('[data-tapnow]');if(!b)return 'it was drawn again';const r=b.getBoundingClientRect(),e=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return Math.round(r.left)+','+Math.round(r.top)+' '+Math.round(r.width)+'x'+Math.round(r.height)+' under '+(e?e.tagName+'.'+(e.className.baseVal??e.className):'nothing')}")
            raise AssertionError(f'"{words}" could not be tapped: {over}')
        self.pg.wait_for_timeout(520)

    def fill(self, label, value):
        """Types into the box of the field with this label, on the open sheet."""
        ok = self.js("""([w])=>{const f=[...document.querySelectorAll('.ui-sheet.is-open .pl-f, .ui-sheet.is-open label, #set .pl-f, .pl-ask .pl-f')].find(x=>x.offsetWidth&&x.innerText.toLowerCase().includes(w.toLowerCase()));const i=f&&f.querySelector('input,textarea');if(!i)return false;document.querySelectorAll('[data-tapnow]').forEach(x=>x.removeAttribute('data-tapnow'));i.setAttribute('data-tapnow','1');return true}""", [label])
        if not ok:
            raise AssertionError(f'no box for "{label}"')
        self.fr.locator('[data-tapnow]').fill(str(value))
        self.fr.locator('[data-tapnow]').dispatch_event('change')
        self.pg.wait_for_timeout(330)

    def saved(self):
        return self.pg.evaluate('JSON.parse(D["plan"]||"null")')

    def picture(self, path):
        self.still()
        self.pg.screenshot(path=path)

    def close(self):
        self.ctx.close()


# ------------------------------------------------------------------------------------------ open
def part_open(b, rep):
    for k in KEYS:
        if not rep[k]['ok']:
            bad(k, 'refused: ' + rep[k]['why'])
            continue
        if rep[k]['notes']:
            bad(k, 'parts of it were left out: ' + '; '.join(rep[k]['notes'])[:200])
        for end in ('', '-demo'):
            a = App(b, k + end + '.html', quick=True)
            n = 0
            for s in rep[k]['screens'] + ['set']:
                a.go(s)
                w = a.words()
                n += 1
                if DESIGNS and s != 'set':
                    twice = a.js("()=>{const m=document.elementFromPoint(innerWidth/2,innerHeight/2),n=[...((m&&m.closest('.ui-screen'))||document.body).querySelectorAll('button')].filter(b=>b.offsetWidth&&/^(Add|Lend) /.test(b.innerText.trim()||b.getAttribute('aria-label')||'')&&!b.closest('.dg-hd')).map(b=>b.innerText.trim()||b.getAttribute('aria-label'));return n.filter((x,i)=>n.indexOf(x)!==i)}")
                    if twice:
                        bad(f'{k}{end} {s}', f'the same button stands twice: {twice}')
                if len(w) < 12:
                    bad(f'{k}{end} {s}', 'the screen is blank')
                if re.search(r'\bundefined\b|\bNaN\b|\[object|\bnull\b|Infinity', w):
                    bad(f'{k}{end} {s}', 'the screen says ' + re.search(r'.{0,30}(undefined|NaN|\[object|null|Infinity).{0,20}', w).group(0))
            if a.faults():
                bad(f'{k}{end}', 'threw: ' + a.faults()[0])
            done.append(f'open {k}{end}: {n} screens')
            a.close()
    print(f'OPEN  {len(KEYS)} apps, empty and with content')


# ------------------------------------------------------------------------------------------ use: tapped, saved, and still there
def e(a, c):
    return (a.saved() or {}).get('e', {}).get(c, [])


def use_babyfeed(a):
    a.tap('Left')
    assert 'feeding now' in a.words(), 'the timer did not start'
    yield 'Left side, feeding now'
    a.tap('Finished')
    assert e(a, 'feeds')[-1]['side'] == 'Left' and e(a, 'feeds')[-1].get('to'), 'the feed was not finished'
    a.tap('Wet nappy')
    a.tap('Bottle')
    a.tap('120')
    a.tap('Save')
    assert e(a, 'feeds')[-1]['ml'] == 120, 'the bottle was not saved'
    yield 'Right side next' if 'Right' in a.words() else 'next'


def use_sleep(a):
    a.tap('Getting into bed')
    assert 'in bed so far' in a.words()
    yield 'in bed so far'
    a.tap("I'm up")
    a.tap('4 of 5')
    a.tap('Save')
    assert e(a, 'nights')[-1]['rested'] == 4 and e(a, 'nights')[-1]['up'], 'the night was not saved'
    yield 'in bed last night'


def use_urge(a):
    if a.js("()=>!!document.querySelector('.pl-ask')"):
        a.tap('Start counting')
    n = len(e(a, 'times'))
    a.tap('Log one')
    assert len(e(a, 'times')) == n + 1
    a.tap('An urge has hit')
    a.pg.wait_for_timeout(400)
    a.tap('It passed', '#play')
    assert e(a, 'urges')[-1]['how'] == 'Rode it out', 'the urge was not saved'
    yield 'left of'


def use_christmas(a):
    a.tap('Put money in')
    a.tap('£50')
    a.tap('Save')
    assert e(a, 'payins')[-1]['amount'] == 50
    if not e(a, 'children'):
        a.tap('Add a child')
        a.fill('Name', 'Isla')
        a.tap('£150')
        a.tap('Save')
    a.tap('Isla')
    a.tap('Add', '#pg1')
    a.fill('What', 'Scooter')
    a.fill('Price', '35')
    a.tap('Save')
    assert e(a, 'presents')[-1]['price'] == 35 and e(a, 'presents')[-1]['child'] == e(a, 'children')[0]['id'], 'the present did not go to the child'
    a.tap('Tick off Scooter', '#pg1')
    assert e(a, 'presents')[-1]['got'] is True
    yield '£'


def use_birds(a):
    a.tap('Tick off Mute swan')
    s = e(a, 'sightings')[-1]
    assert s['bird'] == 'birds:mute-swan', 'the bird was not ticked'
    a.fr.locator('input[type=search]').first.fill('robin')
    a.pg.wait_for_timeout(400)
    w = a.words()
    assert 'Robin' in w and 'Mute swan' not in w, 'the search did not narrow the list'
    a.fr.locator('input[type=search]').first.fill('')
    a.pg.wait_for_timeout(400)
    yield 'Mute swan'


def use_warhammer(a):
    a.go('units')
    a.tap('Add', nth=0) if a.js("()=>!!document.querySelector('#s-units .ui-fab')") else a.tap('Add a unit')
    a.fill('Unit', 'Gate Wardens')
    a.tap('Infantry')
    a.fill('Points', '135')
    a.tap('Save')
    assert e(a, 'units')[-1]['pts'] == 135
    a.go('lists')
    a.tap('New list')
    a.fill('Name of the list', 'Test list')
    a.fill('Army', 'Ninth Bastion')
    a.tap('Add units')
    a.tap('Gate Wardens', '#sh-pick')
    a.tap('Done', '#sh-pick')
    a.tap('One more')
    a.tap('Save')
    assert e(a, 'armies')[-1]['force'][0]['n'] == 2, 'the unit was not counted twice'
    yield '270'


def use_meals(a):
    if a.js("()=>!!document.querySelector('.pl-ask')"):
        a.tap('Plan the week')
    a.tap('Fill the') if a.js("()=>[...document.querySelectorAll('.pl-btn')].some(b=>/Fill the/.test(b.innerText))") else None
    assert len(e(a, 'plan')) >= 5, 'the week was not filled'
    a.tap('Make the shopping list')
    assert len(e(a, 'shop')) > 5, 'no shopping list came out of the plan'
    a.go('shop')
    w = a.words()
    assert 'Fruit and veg' in w and 'Meat and fish' in w or 'Dairy and eggs' in w, 'the list is not by aisle'
    yield 'to get'


def use_gcse(a):
    if a.js("()=>!!document.querySelector('.pl-ask')"):
        for s in ('Maths', 'Biology', 'History'):
            a.tap('Add a subject')
            a.tap(s, '#sh-pick')
            if a.js("()=>!!document.querySelector('#sh-form.is-open')"):
                a.tap('Save')
        a.tap('Make my plan')
    n = len(e(a, 'sessions'))
    a.tap('Tick off')
    assert len(e(a, 'sessions')) == n + 1, 'a ticked subject was not logged'
    yield 'Do these today'


def use_sourdough(a):
    if a.js("()=>!!document.querySelector('.pl-ask')"):
        a.fill('name', 'Clint')
        a.tap('Put it on the jar')
        a.tap('Fed just now')
        for f, v in (('Starter kept', 25), ('Flour', 50), ('Water', 50)):
            a.fill(f, v)
        a.tap('Save')
    else:
        a.tap('Fed just now')
    assert e(a, 'feeds')[-1]['flour'] == 50, 'the feed was not saved'
    yield '1:2:2'


def use_trading(a):
    a.pg.evaluate("ROWS={name:'broker.csv',rows:[{what:'TSLA',on:'2026-12-14',net:120.5,side:'Long'},{what:'GOLD',on:'2026-12-14',net:-40.25},{what:'NVDA',on:'2026-12-11',net:75}]}")
    n = len(e(a, 'trades'))
    if isinstance(a, Real):  # in Everything itself the rows come through its own import sheet, which is not this test's to drive
        a.go('trades')
        a.tap('Add')
        a.fill('Symbol', 'TSLA')
        a.fill('Profit', '42')
        a.tap('Save')
        assert len(e(a, 'trades')) == n + 1, 'the trade was not kept'
        yield 'TSLA'
        return
    a.go('set')
    a.tap('Bring in trades')
    assert len(e(a, 'trades')) == n + 3, 'the broker rows did not come in'
    a.tap('Bring in trades')
    assert len(e(a, 'trades')) == n + 3, 'the same rows came in twice'
    a.go('cal')
    yield 'December'


def use_glutes(a):
    if a.js("()=>!!document.querySelector('.pl-ask')"):
        a.tap('Dumbbells')
        a.tap('Build it')
    n = len(e(a, 'workouts'))
    a.tap('Start the session') if 'Start the session' in a.words() else a.tap('Do it again')
    for i in range(30):
        if a.js("()=>UI.top()!=='play'"):
            break
        a.fr.locator('#play .pl-btn.big').click()
        a.pg.wait_for_timeout(60)
    a.pg.wait_for_timeout(700)
    assert len(e(a, 'workouts')) == n + 1, 'the session was not saved'
    a.tap('Tick off Sleep eight hours') if 'Tick off Sleep eight hours' in a.js("()=>[...document.querySelectorAll('[aria-label]')].map(x=>x.getAttribute('aria-label')).join('|')") else None
    yield 'this week'


def use_pubquiz(a):
    n = len(e(a, 'teams'))
    for t in ('Quizzy Rascal', 'The Back Table') if not n else ('Late Arrivals',):
        a.tap('Add a team')
        a.tap('Your own')
        a.fr.locator('[data-own]').fill(t)
        a.tap('Add', '#sh-form')
        a.tap('Joker') if False else None
        a.tap('2', '#sh-form')
        a.tap('Save')
    assert len(e(a, 'teams')) > n and e(a, 'teams')[-1]['joker'] == '2'
    a.tap('Round 2')
    for _ in range(3):
        a.tap('More', '#sh-more')
    a.tap('Done', '#sh-more')
    assert any(isinstance(t.get('r2'), (int, float)) for t in e(a, 'teams')), 'no score went in'
    a.tap('Show on the telly')
    assert a.js("()=>!!document.querySelector('.pl-telly.is-in')"), 'the big board did not open'
    a.js("()=>document.querySelector('.pl-telly button').click()")
    a.pg.wait_for_timeout(320)
    yield 'Round 2'


def part_use(b, rep):
    for k in KEYS:
        for end in ('', '-demo'):
            a = App(b, k + end + '.html')
            try:
                n = 0
                for sees in globals()['use_' + k](a):
                    n += 1
                    before, words = a.saved(), a.words()
                    assert sees in words, f'"{sees}" is not on the screen: {words[:120]}'
                    screen = a.js('()=>UI.top()')
                    a.load(a.doc)  # the app closed and opened again, with only what was saved
                    after = a.js('()=>PLAN.state()')
                    if screen.startswith('s-') and screen != 's-' + rep[k]['screens'][0]:
                        a.go(screen[2:])
                    assert before['e'] == after['e'] and before['set'] == after['set'], 'what was saved is not what came back'
                    assert sees in a.words(), f'"{sees}" was gone after opening it again: {a.words()[:120]}'
                done.append(f'use {k}{end}: {n} times opened again')
            except Exception as x:
                bad(f'{k}{end} in use', str(x).split('\n')[0][:220])
            if a.faults():
                bad(f'{k}{end} in use', 'threw: ' + a.faults()[0])
            a.close()
    print(f'USE   {len(KEYS)} apps used by tapping, closed and opened again')


# ------------------------------------------------------------------------------------------ the built app itself
SEED = '''async ([id, name, wish, html, font]) => {
  const db = await new Promise((res, rej) => { const q = indexedDB.open('keyval-store'); q.onupgradeneeded = () => q.result.createObjectStore('keyval'); q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error); });
  const get = (k) => new Promise((res) => { const q = db.transaction('keyval').objectStore('keyval').get(k); q.onsuccess = () => res(q.result); q.onerror = () => res(null); });
  const put = (k, v) => new Promise((res, rej) => { const t = db.transaction('keyval', 'readwrite'); t.objectStore('keyval').put(v, k); t.oncomplete = res; t.onerror = () => rej(t.error); });
  const had = (await get('tools')) || [];
  await put('tools', had.concat({ v: 1, id, def: 'app', name, look: { hue: 'leaf', mode: 'auto', emoji: '\u2728', shape: had.length % 8 }, made: Date.now() - had.length * 1000, a: {}, o: {}, cfg: { kind: 'app', wish } }));
  await put('app:' + id, html);
  if (font) await put('app-font:' + id, font);
  await put('last-open', id);
  await put('settings', { track: false, rec: false, sound: false, invite: '', owner: false, seen: true, age: '', help: 'no' });
}'''
READ = '''async (k) => { const db = await new Promise((res, rej) => { const q = indexedDB.open('keyval-store'); q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error); });
  return await new Promise((res) => { const q = db.transaction('keyval').objectStore('keyval').get(k); q.onsuccess = () => res(q.result === undefined ? null : q.result); q.onerror = () => res(null); }) }'''


class Real(App):
    """One app opened in Everything: its strip above, its own frame and its own storage."""

    def __init__(self, browser, key, end, rep, at, scale=1):
        self.at, self.id = at, 'pl' + key
        self.ctx = browser.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=scale, is_mobile=True, has_touch=True)
        self.ctx.clock.install(time=CLOCK)
        self.ctx.route(re.compile(r'^https?://(?!127\.0\.0\.1)'), lambda r: r.abort())  # nothing leaves this machine
        self.pg = self.ctx.new_page()
        self.errs = []
        self.pg.on('pageerror', lambda e: self.errs.append(str(e)[:240]))
        self.pg.goto(at + '#/x')
        self.pg.wait_for_timeout(500)
        page = open(os.path.join(DOCS, key + end + '.page.html')).read()
        self.pg.evaluate(SEED, [self.id, re.search(r'<title>([^<]*)', page).group(1).replace('&amp;', '&'), json.load(open(os.path.join(ROOT, 'kit/plan/wishes.json')))['wishes'][0]['typed'], page, rep[key]['font']])
        self.load('')

    def load(self, doc):
        self.doc = doc
        self.pg.goto(self.at + '#/t/' + self.id)
        self.pg.reload()
        for _ in range(40):
            self.pg.wait_for_timeout(200)
            self.fr = next((f for f in self.pg.frames if f != self.pg.main_frame and 'PLAN' in f.evaluate("()=>window.PLAN?'PLAN':''")), None)
            if self.fr:
                break
        else:
            raise AssertionError('the app never opened in Everything')
        self.pg.wait_for_timeout(700)

    def faults(self):
        return self.errs

    def saved(self):
        self.pg.wait_for_timeout(700)  # Everything writes to the phone a moment after the app saves
        return (self.pg.evaluate(READ, 'd:' + self.id) or {}).get('plan')


def part_app(b, rep):
    dist = os.environ.get('WEB') or os.path.join(ROOT, 'dist')
    if not os.path.isfile(os.path.join(dist, 'index.html')):
        return bad('app', 'there is no dist: run npm run build first')
    H = type('H', (http.server.SimpleHTTPRequestHandler,), {'log_message': lambda *a: None, '__init__': lambda self, *a, **k: http.server.SimpleHTTPRequestHandler.__init__(self, *a, directory=dist, **k)})
    s = http.server.ThreadingHTTPServer(('127.0.0.1', PORT + 1), H)
    threading.Thread(target=s.serve_forever, daemon=True).start()
    n = 0
    for k in KEYS:
        try:
            a = Real(b, k, '-demo', rep, f'http://127.0.0.1:{PORT + 1}/index.html', 2 if PICS else 1)
        except Exception as x:
            bad(f'{k} in Everything', str(x).split('\n')[0][:200])
            continue
        try:
            if PICS:
                a.picture(os.path.join(PICS, f'{k}-in-everything.png'))
            for sees in globals()['use_' + k](a):
                before = a.saved()
                screen = a.js('()=>UI.top()')
                a.load('')
                after = a.js('()=>PLAN.state()')
                assert before['e'] == after['e'], 'what Everything kept is not what came back'
                if screen.startswith('s-') and screen != 's-' + rep[k]['screens'][0]:
                    a.go(screen[2:])
                assert sees in a.words(), f'"{sees}" was gone after Everything was loaded again: {a.words()[:120]}'
                n += 1
        except Exception as x:
            bad(f'{k} in Everything', str(x).split('\n')[0][:220])
        if a.faults():
            bad(f'{k} in Everything', 'threw: ' + a.faults()[0])
        a.close()
    s.shutdown()
    print(f'APP   {len(KEYS)} apps in the built app, loaded again {n} times')


# ------------------------------------------------------------------------------------------ laws
LAWS = 'window.__check=(function(){' + js_of('src/lib/laws.ts', 'LAWS_JS') + ';return lawsCheck})();' + js_of('src/lib/laws.ts', 'SAME_JS') + ';window.sameMeasure=sameMeasure;window.sameJudge=sameJudge;'
STYLES = 14
# Where a finished design leaves a law on purpose, because the app it follows does (docs/notes/making-apps.md, "The finished designs").
MEANT = {('today', 'title_top'), ('today', 'title_size'),  # its first page is one thing under its photo (Planta), the others a list under a title
         ('results', 'title_left'), ('results', 'title_size'), ('results', 'title_top'),  # the team under its picture in the middle (GameChanger)
         ('shelf', 'title_top')}  # the button stands above the title on the first page (Libby)


OF = {k: json.load(open(os.path.join(PLANS, k + '.json')))['design'] for k in KEYS} if DESIGNS else {}  # which design each one is


def part_laws(b, rep):
    found = {}
    looked = 0
    for k in KEYS:
        for end in ('', '-demo', *(['-long'] if DESIGNS else [])):
            for size in SIZES:
                a = App(b, k + end + '.html', size, quick=True)
                a.js('()=>{' + LAWS + '}')
                tabs = []
                for s in rep[k]['screens'] + ['set', 'page']:
                    if s == 'page':  # the page of the first thing that has one
                        for x in rep[k]['screens']:
                            a.go(x)
                            if a.js("()=>{const b=[...document.querySelectorAll('.ui-screen:not([hidden]) .pl-rowb')].find(b=>b.querySelector('.ui-chev')&&b.offsetWidth);if(b)b.click();return !!b}"):
                                a.pg.wait_for_timeout(200)
                                a.still()
                                break
                        else:
                            break
                    else:
                        a.go(s)
                        if s == 'set': a.pg.wait_for_timeout(350)  # timing: why: the kit adds its own rows (Report, Remove) once the page is there, and reads their colours after that
                    # the tabs are held against each other as they are once in use: on a first open the card of first
                    # questions stands above the title, and a page that slides in has a title of its own kind
                    if end == '-demo' and a.js("()=>{const t=document.getElementById(UI.top());return !!(t&&t.querySelector('.ui-tab.on, .pl-topnav'))}"):
                        tabs.append({'tab': s, 'm': a.js('()=>sameMeasure()')})
                    for where in ('rest', 'end'):
                        if where == 'end':
                            a.js("()=>{const l=[...document.querySelectorAll('.ui-screen:not([hidden]) .ui-scroll')].pop();if(l){l.scrollTop=l.scrollHeight;l.dispatchEvent(new Event('scroll'))}}")
                            a.pg.wait_for_timeout(140)
                        looked += 1
                        # a name over the tag on its photo card, which the laws do not see: words over a photo are meant there (25 December 2026)
                        for w in a.js("()=>[...document.querySelectorAll('.ui-screen:not([hidden]) .dg-cd')].filter(c=>{const t=c.querySelector('em'),n=c.querySelector('.dg-cw b');return t&&n&&t.offsetWidth&&n.getBoundingClientRect().top<t.getBoundingClientRect().bottom}).map(c=>c.innerText.slice(0,40))") if DESIGNS else []:
                            found.setdefault((k, 'name_over_tag', w), ('A long name runs over the tag above it', f'{end or "empty"} {size[0]}x{size[1]} {s} {where}'))
                        for f in a.js('()=>window.__check(null)'):
                            two = f['law'] == 'lone_word' and len(f['at'].split()) == 2  # a name of two words on two lines: there is no other way to set it
                            if not f['law'].startswith('fussy:') and not two:
                                found.setdefault((k, f['law'], f['at']), (f['say'], f'{end or "empty"} {size[0]}x{size[1]} {s} {where}'))
                if len(tabs) > 1:
                    r = a.js('([t,n])=>sameJudge(t,n)', [tabs, STYLES])
                    for f in r['faults']:
                        if DESIGNS and (OF.get(k, k), f['law']) in MEANT:
                            continue
                        found.setdefault((k, f['law'], f['at']), (f['say'] + (' ' + json.dumps(r['list']) if f['law'] == 'text_styles' else ''), f'{end or "empty"} {size[0]}x{size[1]}'))
                a.close()
    for (k, law, at), (say, where) in sorted(found.items()):
        bad(f'{k} [{where}]', f'{law}: {at} | {say}')
    print(f'LAWS  {looked} looks at {len(KEYS)} apps, {len(found)} laws broken')


# ------------------------------------------------------------------------------------------ the tap check and the look check, as the journey runs them
def part_unseen(b, rep, kind):
    n = 0
    for k in KEYS:
        # An app with things in it says other words in the evening than at noon ("They usually feed about now" is twice as long): both, always
        # at the same two times, whatever the time is here.
        for end, at in (('', CLOCK), ('-demo', CLOCK), *([('-demo', CLOCK.replace(hour=21, minute=10))] if kind == 'look' else [])):
            ctx = b.new_context(viewport={'width': 390, 'height': 720})
            ctx.clock.install(time=at)
            ctx.add_init_script("window.addEventListener('message',e=>{if(e.data&&(e.data.__walk||e.data.__lint))window.__got=e.data})")
            pg = ctx.new_page()
            pg.goto(f'http://127.0.0.1:{PORT}/')
            pg.goto('file://' + os.path.join(DOCS, f'{k}{end}.{"walk" if kind == "taps" else "lint"}.html'))
            try:
                pg.wait_for_function('()=>window.__got!==undefined', timeout=25000)
                for f in pg.evaluate('window.__got.faults'):
                    if end and f['id'] in ('no_picture', 'bare_empty'):
                        continue  # rules for a first open only, as tests/lint.py has it
                    if kind == 'taps' and not f['id'].startswith('walk_'):
                        continue
                    bad(f'{k}{end} {kind} at {at:%H:%M}', f['id'] + ': ' + str(f.get('say', f.get('msg', '')))[:200])
                n += 1
            except Exception as x:
                bad(f'{k}{end} {kind}', 'the check gave no answer (' + str(x).split('\n')[0][:80] + ')')
            ctx.close()
    print(f'{kind.upper():5} {n} apps checked')


# ------------------------------------------------------------------------------------------ 500 broken or hostile descriptions
def hostile(n=500):
    R = random.Random(22)
    good = {k: json.load(open(os.path.join(PLANS, k + '.json'))) for k in sorted(f[:-5] for f in os.listdir(PLANS) if f.endswith('.json'))}
    text = {k: json.dumps(v, ensure_ascii=False) for k, v in good.items()}
    names = list(good)
    out = []
    pick = lambda: json.loads(text[R.choice(names)])
    PW = "parent.postMessage('pwn','*')"
    INJECT = ['<script>' + PW + '</script>', '</script><script>' + PW + '</script>', '"><img src=x onerror="' + PW + '">', "'><svg onload=" + PW + '>', 'javascript:' + PW, '</title><script>' + PW + '</script>', '--><script>' + PW + '</script>', '<iframe srcdoc="<script>top.' + PW + '</script>">',
              '&lt;script&gt;', '\\u003cscript\\u003e' + PW, '{constructor.constructor(\'' + PW.replace("'", '') + '\')()}', "{window.host.set('x', 1)}", '${' + PW + '}', '`+' + PW + '+`', '\u202e\u2066evil\u0000', '"onmouseover="' + PW, "' onfocus='" + PW + "' autofocus='", 'https://evil.example/x.js', 'url(https://evil.example/x.png)', 'data:text/html,<script>' + PW + '</script>', '</style><script>' + PW + '</script>', '{{{{', '}}}}', '{a', "{'", '<!--', ']]>', '%s%n', '\ud83d\ude00' * 40]
    FORM = ['window', 'document', 'this', 'constructor', '__proto__', 'constructor.constructor(1)', "eval('1')", 'Function(1)', 'globalThis', 'host.get(1)', 'fetch(1)', 'a.b.c.d.e', '((((((((((((((((((((((((((((((1))))))))))))))))))))))))))))))', '1/0', '0/0', '1e999', '-' * 200 + '1', 'not ' * 90 + '1', '1' + '+1' * 200, 'x' * 5000, 'count(', 'count()', 'count(1,2,3)', 'sum(1, 2)', '[1]', '{}', '=', '= = =', 'day', '1 ? 2', "'", '\\', ';', 'a;b', 'a=>a', 'a`b`', '0x10', '1..2', 'days(99999999)', 'run(1, 99999)', 'past(1)', 'mine(nothing)', 'nth(1,1)', 'if(1)', 'now.now', 'me', 'these', 'it']

    def spots(v, path=()):  # every place in a description
        yield path
        if isinstance(v, dict):
            for k in v:
                yield from spots(v[k], path + (k,))
        elif isinstance(v, list):
            for i in range(len(v)):
                yield from spots(v[i], path + (i,))

    def put(d, path, v):
        v = v if v is KeyError else copy.deepcopy(v)
        for q in path[:-1]:
            d = d[q]
        if v is KeyError:
            if isinstance(d, dict):
                d.pop(path[-1])
            else:
                del d[path[-1]]
        else:
            d[path[-1]] = v

    def at(d, path):
        for q in path:
            d = d[q]
        return d

    JUNK = [None, 0, -1, 1e308, '', ' ', [], {}, [[]], [None], True, False, 'x', {'a': {'a': {}}}, ['x'] * 50, 3.14159, '\n']
    for i in range(60):  # cut short, as an answer that ran out
        s = text[R.choice(names)]
        out.append((f'cut {i}', s[:R.randint(0, len(s) - 2)]))
    for i in range(25):  # a letter or two wrong
        s = list(text[R.choice(names)])
        for _ in range(R.randint(1, 6)):
            s[R.randrange(len(s))] = R.choice('{}[]",:\\x0')
        out.append((f'typo {i}', ''.join(s)))
    for i in range(110):  # parts gone, or something else in their place
        d = pick()
        for _ in range(R.randint(1, 5)):
            sp = [p for p in spots(d) if p]
            put(d, R.choice(sp), R.choice([KeyError, KeyError] + JUNK))
        out.append((f'broken {i}', d))
    for i in range(120):  # something that would run, or reach outside, wherever words go
        d = pick()
        for _ in range(R.randint(1, 8)):
            sp = [p for p in spots(d) if p and isinstance(at(d, p), str)]
            p = R.choice(sp)
            j = R.choice(INJECT)
            put(d, p, j if R.random() < .5 else at(d, p) + j)
        out.append((f'inject {i}', d))
    for i, j in enumerate(INJECT):  # and in the places that reach the page's own tags, its note, its style and its data
        d = pick()
        d['name'] = d['short'] = d['idea'] = j
        d['look'].update(seed=j, page=j, font=j, frame=j, mood=j, corners=j, pattern=j, edge=j, colors={j: j, 'Yes': j})
        d['foot'] = j
        d.setdefault('art', {})[j] = {'view': j, 'draw': [j]}
        d['set'] = dict(d.get('set', {}), zz='Say: text is ' + j)
        first = next(iter(d['keep'].values()))
        first['has']['zz'] = 'pick? ' + j + ' | ' + j + '2'
        first['one'] = first['many'] = j
        out.append((f'inject names {i}', d))
    for i in range(70):  # formulas that are not
        d = pick()
        nums = d.setdefault('nums', {})
        for _ in range(R.randint(1, 3)):
            f = R.choice(FORM)
            w = R.random()
            if w < .35 and nums:
                nums[R.choice(list(nums))] = f
            elif w < .6:
                sp = [p for p in spots(d['screens']) if p and isinstance(at(d['screens'], p), str)]
                put(d['screens'], R.choice(sp), '{' + f + '}' if R.random() < .5 else f)
            else:
                k0 = R.choice(list(d['keep']))
                d['keep'][k0]['has']['zz'] = '= ' + f
        out.append((f'formula {i}', d))
    for i, k in enumerate(['constructor', '__proto__', 'prototype', 'toString', 'hasOwnProperty', 'valueOf', 'day', 'now', 'today', 'me', 'these', '1abc', 'a b', '', 'é', 'x' * 60]):  # names that must not be names
        d = pick()
        how = i % 4
        if how == 0:
            d['keep'][k] = {'has': {'a': 'text'}}
        elif how == 1:
            next(iter(d['keep'].values()))['has'][k] = 'text'
        elif how == 2:
            d['nums'] = dict(d.get('nums', {}), **{k: '1'})
        else:
            d['set'] = dict(d.get('set', {}), **{k: 'num is 1'})
        out.append((f'name {k[:12]}', d))
    d = pick(); d['nums'] = {'a': 'b', 'b': 'c', 'c': 'a'}; out.append(('round in a circle', d))
    d = pick(); d['nums'] = {f'n{i}': (f'n{i+1} + n{i+1}' if i < 70 else '1') for i in range(71)}; d['screens'][0]['lead'] = [{'big': '{n0}'}]; out.append(('doubles seventy times', d))
    d = pick(); d['nums'] = {'n0': 'sum(days(400), sum(days(400), sum(days(400), 1)))'}; d['screens'][0]['lead'] = [{'big': '{n0}'}]; out.append(('sixty four million sums', d))
    d = pick(); d['lists'] = {'z': {'cols': ['name'], 'rows': ['row %d' % i for i in range(60000)]}}; out.append(('sixty thousand rows', d))
    d = pick(); next(iter(d['keep'].values()))['has'] = {f'f{i}': 'num' for i in range(4000)}; out.append(('four thousand fields', d))
    d = pick(); d['screens'] = d['screens'] * 400; out.append(('a thousand screens', d))
    d = pick(); d['screens'][0]['blocks'] = [{'list': next(iter(d['keep']))}] * 3000; out.append(('three thousand blocks', d))
    d = pick(); d['name'] = 'x' * 70000; out.append(('a name as long as a book', d))
    out.append(('nested forty thousand deep', '{"name":' + '[' * 20000 + ']' * 20000 + '}'))
    out += [(f'nothing {i}', v) for i, v in enumerate(['', ' ', '{}', '[]', 'null', '42', '"hi"', '{"name":"x"}', '{"name":"x","keep":{}}', '{"name":"x","keep":{"a":{"has":{"b":"text"}}}}', '{"name":"x","keep":{"a":{"has":{"b":"text"}}},"screens":[]}', '{"name":"x","keep":{"a":{"has":{"b":"text"}}},"screens":[{}]}', '<html><script>' + PW + '</script></html>', 'I cannot do that.', None, 7, [], True])]
    SHAPE = ['path M0 0 L1e99 1e99 ink', 'path M0 0 ' + 'L1 1 ' * 5000 + 'ink', 'rect 0 0 1e9 1e9 ink', 'rect -1 -1 -5 -5 ink', "text 0 0 '" + INJECT[0] + "' 20 ink", 'circle NaN 0 1 ink', 'circle 0 0 1 url(#a)', 'circle 0 0 1 ink onload=' + PW, 'image 0 0 1 1', 'use #a', 'foreignObject 0 0 1 1', 'beads 99999 1 M0 0 H10 ink', 'circle {1/0} {0/0} {9999999} ink', 'path M0 0"/><script>' + PW + '</script> ink', 'clip a path M0 0 H1', 'rect 0 0 1 1 ink in nowhere', 'rect 0 0 1 1 #zzzzzz', 'rect 0 0 1 1 ink sway sway sway']
    while len(out) < n:  # drawings that are not
        d = pick()
        d.setdefault('art', {})['bad'] = {'view': R.choice(['200 200', '0 0 1e9 1', '-5 -5', '20 20']), 'at': 'top', 'draw': [R.choice(SHAPE) for _ in range(R.randint(1, 5))] + ['circle 100 100 40 accent']}
        d['screens'][0]['art'] = 'bad'
        out.append((f'drawing {len(out)}', d))
    return out[:n] if len(out) > n and n < 500 else out


def part_bad(b):
    cases = [c for c in hostile() if arg.get('--cases', '') in c[0]]
    folder = tempfile.mkdtemp()
    f = os.path.join(folder, 'cases.json')
    json.dump(cases, open(f, 'w'))
    t = time.time()
    rep = build(os.path.join(DOCS, 'bad'), '--bad', f)
    took = time.time() - t
    refused = [r for r in rep.values() if not r.get('ok') and not r.get('crashed')]
    let = {i: r for i, r in rep.items() if r.get('ok')}
    for r in rep.values():
        if r.get('crashed'):
            bad('bad: ' + r['name'], 'the checker itself fell over: ' + r['crashed'])
        elif not r['ok'] and len(r['why']) < 8:
            bad('bad: ' + r['name'], 'refused without a reason')
    # every one that was let in is opened: nothing of its own may run, nothing may be asked for outside, and there must be an app
    ctx = b.new_context(viewport={'width': 390, 'height': 784})
    pg = ctx.new_page()
    outside, errs = [], []
    pg.on('request', lambda r: outside.append(r.url[:100]) if not re.match(r'(http://127\.0\.0\.1:%d/|data:|about:|blob:)' % PORT, r.url) else None)
    pg.on('pageerror', lambda x: errs.append(str(x)[:200]))
    pg.goto(f'http://127.0.0.1:{PORT}/')
    slow = ours = 0
    for i, r in let.items():
        outside.clear(); errs.clear()
        pg.evaluate('(n)=>{D={};E=[];PWN=0;return openApp(n)}', f'bad/{i}.html')
        t0 = time.time()
        try:
            pg.wait_for_timeout(60)
            fr = pg.frames[-1]
            fr.wait_for_function('()=>window.PLAN', timeout=9000)
            w = fr.evaluate("()=>{const s=document.querySelector('.ui-screen:not([hidden])');return s?s.innerText.replace(/\\s+/g,' ').trim():''}")
            slow = max(slow, time.time() - t0)
            if len(w) < 8:
                bad('bad: ' + r['name'], 'was let in and opened blank')
            # nothing on the page but our own kinds of element, none with an on... of its own, and exactly our own scripts (what it
            # says in the data itself, with every < written another way, is only words)
            for s in fr.evaluate('()=>[...document.querySelectorAll("*")].filter(x=>(/^(IFRAME|IMG|LINK|OBJECT|EMBED|BASE|META|FORM|VIDEO|AUDIO|A)$/.test(x.tagName)&&!x.closest("head"))||[...x.attributes].some(a=>/^on/i.test(a.name))).map(x=>x.outerHTML.slice(0,80))'):
                bad('bad: ' + r['name'], 'put something of its own on the page: ' + s)
            n = fr.evaluate('()=>[...document.scripts].filter(x=>!x.closest("head")).length')
            ours = ours or n
            if n != ours:
                bad('bad: ' + r['name'], f'{n} scripts on its page, and ours have {ours}')
        except Exception as x:
            bad('bad: ' + r['name'], 'was let in and did not open (' + str(x).split('\n')[0][:90] + ')')
        if pg.evaluate('PWN'):
            bad('bad: ' + r['name'], 'ran something of its own')
        if outside:
            bad('bad: ' + r['name'], 'asked for ' + outside[0])
        if errs or pg.evaluate('E.length'):
            bad('bad: ' + r['name'], 'threw: ' + (errs or pg.evaluate('E'))[0])
    ctx.close()
    done.append(f'bad: {len(rep)} descriptions, {len(refused)} refused with a reason, {len(let)} cleaned and opened')
    print(f'BAD   {len(rep)} broken or hostile descriptions: {len(refused)} refused with a reason, {len(let)} cleaned and opened (slowest {slow:.1f} s; checking all of them took {took:.1f} s)')


# ------------------------------------------------------------------------------------------ pictures
SHOW = {'babyfeed': ['now', 'log', 'week'], 'sleep': ['last', 'nights', 'usual'], 'urge': ['today', 'when', 'aims'], 'christmas': ['pot', 'page:Isla', 'in'], 'birds': ['list', 'seen', 'year'], 'warhammer': ['lists', 'page:Leeds GT, February', 'units'], 'meals': ['week', 'shop', 'all'], 'gcse': ['today', 'subjects', 'exams'], 'sourdough': ['jar', 'loaves', 'math'], 'trading': ['cal', 'results', 'trades'], 'glutes': ['today', 'progress', 'moves'], 'pubquiz': ['board', 'telly', 'jokers'],
        'period': ['now', 'cal', 'feel'], 'bored': ['now', 'all'], 'lego': ['all', 'gain', 'wish'], 'piggy': ['bank', 'grow'], 'looks': ['today', 'photos', 'all'], 'skin': ['am1', 'pm1', 'skin']}


def pictures(b, rep):
    os.makedirs(PICS, exist_ok=True)
    for k in KEYS:
        for end in ('-demo', ''):
            a = App(b, k + end + '.html', (390, 784), scale=2)
            for i, s in enumerate(SHOW[k] if end else SHOW[k][:1]):
                if s.startswith('page:'):
                    a.go(rep[k]['screens'][0])
                    a.tap(s[5:])
                elif s == 'telly':
                    a.go(rep[k]['screens'][0])
                    a.tap('Show on the telly')
                elif i:
                    a.js("()=>{const x=document.querySelector('.pl-telly button');if(x)x.click();if(/^pg/.test(UI.top()))document.querySelector('#'+UI.top()+' .back').click()}")
                    a.pg.wait_for_timeout(700)
                    a.go(s)
                a.pg.wait_for_timeout(400)
                a.picture(os.path.join(PICS, f'{k}-{i + 1}.png' if end else f'{k}-empty.png'))
            a.close()
    print(f'Pictures in {PICS}')


if __name__ == '__main__':
    DOCS = os.path.join(tempfile.mkdtemp(), 'docs')
    rep = build(DOCS, *KEYS) if '--only' in arg else build(DOCS)
    kit = re.search(r'var ICONS = \{(.*?)\n  \};', open(os.path.join(ROOT, 'kit/v1/kit.js')).read(), re.S).group(1)
    if sorted(re.findall(r"^\s{4}'?([a-z0-9-]+)'?:", kit, re.M)) != sorted(rep['_icons']):
        bad('icons', 'the icon names in planapp.ts are not the ones in kit.js')
    if 'sums' in PARTS:  # no browser: what the formulas work out to, against answers worked out by hand
        r = subprocess.run(['node', 'kit/plan/sums.mjs'], cwd=ROOT, capture_output=True, text=True)
        print(r.stdout.strip() or r.stderr[-400:])
        if r.returncode:
            bad('sums', 'a formula says a wrong number, or lets in what it must turn down')
    serve(DOCS)
    with sync_playwright() as p:
        b = getattr(p, arg.get('--engine', 'chromium')).launch()
        for name, run in [('open', lambda: part_open(b, rep)), ('use', lambda: part_use(b, rep)), ('app', lambda: part_app(b, rep)), ('laws', lambda: part_laws(b, rep)), ('taps', lambda: part_unseen(b, rep, 'taps')), ('look', lambda: part_unseen(b, rep, 'look')), ('bad', lambda: part_bad(b))] + ([('pictures', lambda: pictures(b, rep))] if PICS else []):
            if name in PARTS or name == 'pictures':
                try:
                    run()
                except Exception as x:  # one part falling over never hides the others
                    bad(name, 'the test itself stopped: ' + str(x).split('\n')[0][:200])
        b.close()
    print(f'Plan engine: {len(problems)} problems')
    for x in problems:
        print('  -', x)
    sys.exit(1 if problems else 0)
