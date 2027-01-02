"""Every fault mended in our own apps in the overnight teardown (30 December 2026), as a check that failed before the mend. One file for each app in
tests/mended/, each check a function of its own whose name says what must be true and whose first line says what was wrong.

  python3 tests/mended.py [APP ...] [--share=2-6] [--engine=webkit]        needs scripts/kit-build.sh
  KIT_OUT=/some/other/pages python3 tests/mended.py water                  the pages from before: each check must fail there

A check gets `a`:  a.open(data='empty'|'demo'|{key: value}, us=False, at='2026-12-15T09:41', w=402, h=760)   the app on its own page, with what it saved kept here
  a.tap('Words' or css='#id', nth=0)   a.type('12', css='#amt')   a.text()   a.js('expression')   a.saved   what it has saved, by key
  a.days(1)  closed, so many days on, opened again    a.hours(2)  the same page, so much later    a.reopen()    a.count('css')   a.wait(ms)
  a.yes(what, 'what is wrong when it is not so')"""
import importlib.util, datetime, json, os, pathlib, sys, traceback
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = pathlib.Path(os.environ.get('KIT_OUT', ROOT / 'kit/out'))
A = [a for a in sys.argv[1:] if not a.startswith('--')]; O = dict(a[2:].split('=', 1) for a in sys.argv[1:] if a.startswith('--') and '=' in a)
FILES = sorted(p for p in (ROOT / 'tests/mended').glob('*.py') if not A or p.stem in A)
if 'share' in O: n, of = map(int, O['share'].split('-')); FILES = [p for i, p in enumerate(FILES) if i % of == n - 1]
bad = []

class Finger:
    """A real touch. With a mouse a pull can pass that the phone takes away from a finger for a scroll of its own (1 January 2027). WebKit here has only the mouse."""
    def __init__(self, page): self.p, self.x, self.y, self.on, self.cdp = page, 0, 0, False, page.context.new_cdp_session(page) if page.context.browser.browser_type.name == 'chromium' else None
    def _go(self, kind): self.cdp.send('Input.dispatchTouchEvent', {'type': kind, 'touchPoints': [] if kind == 'touchEnd' else [{'x': self.x, 'y': self.y}]})
    def move(self, x, y):
        self.x, self.y = x, y
        if not self.cdp: self.p.mouse.move(x, y)
        elif self.on: self._go('touchMove')
    def down(self): self.on = True; self._go('touchStart') if self.cdp else self.p.mouse.down()
    def up(self): self.on = False; self._go('touchEnd') if self.cdp else self.p.mouse.up()

class App:
    def __init__(self, b, name): self.b, self.name, self.saved, self.page, self.where = b, name, {}, None, ''; self.first = None  # first = 0: a phone whose week starts on Sunday, in Brazil say
    def open(self, data='empty', us=False, at='2026-12-15T09:41', w=402, h=760, touch=True):
        self.saved = {k: v for k, v in data.items()} if isinstance(data, dict) else {}
        self.how = (us, w, h, touch); self.now = datetime.datetime.fromisoformat(at); self.file = f'{self.name}-demo.html' if data == 'demo' else f'{self.name}.html'; self._go(); return self
    def _go(self):
        us, w, h, touch = self.how
        if self.page: self.page.context.close()
        c = self.b.new_context(viewport={'width': w, 'height': h}, has_touch=touch, locale='en-US' if us else 'en-GB', timezone_id='Europe/London', reduced_motion='reduce'); p = self.page = c.new_page()
        self.finger = Finger(p)
        p.on('pageerror', lambda e: self.yes(False, f'the page broke: {str(e)[:200]}'))
        p.clock.install(time=self.now)
        p.expose_function('__set', lambda k, v: self.saved.__setitem__(k, json.loads(v)))
        p.add_init_script("window.__felt=[];navigator.vibrate=v=>!!__felt.push(v);window.__kept=" + json.dumps(self.saved) + ";window.host={units:'%s',money:'%s',sos:'%s',get:k=>Promise.resolve(k in __kept?__kept[k]:null),set:(k,v)=>{const t=JSON.stringify(v===undefined?null:v);__kept[k]=JSON.parse(t);return __set(k,t).then(()=>true)},web:()=>Promise.resolve({ok:false,why:'network'}),ai:()=>Promise.resolve({ok:false,why:'network'}),food:()=>Promise.resolve({ok:false,why:'network'})}" % (('us', '$', '911') if us else ('uk', '£', '')))
        if self.first is not None: p.add_init_script(f'window.host.first={self.first}')
        p.goto((OUT / self.file).as_uri()); self.wait(900)
    def wait(self, ms=300): self.page.clock.run_for(ms); self.page.wait_for_timeout(40)  # timing: why the page's own clock is moved on by hand; this is only for it to draw
    def _seen(self, l):
        return [l.nth(i) for i in range(l.count()) if l.nth(i).is_visible() and not l.nth(i).evaluate("e => !!e.closest('[inert],[hidden]')")]
    def tap(self, words=None, css=None, nth=0, wait=700, exact=True):
        p = self.page
        for l in ([p.locator(css)] if css else [p.get_by_role('button', name=words, exact=exact), p.get_by_text(words, exact=exact), p.get_by_role('button', name=words), p.get_by_text(words)]):
            got = self._seen(l)
            if len(got) > nth: got[nth].click(timeout=4000); self.wait(wait); return self
        raise AssertionError(f'nothing to tap: {words or css}. On the screen: {self.text()[:300]!r}')
    def type(self, words, css='input:visible, textarea:visible', nth=0):
        self._seen(self.page.locator(css))[nth].click(timeout=4000); self.wait(60); self.page.keyboard.type(str(words)); self.wait(200); return self
    def enter(self): self.page.keyboard.press('Enter'); self.wait(500); return self
    def text(self): return self.page.evaluate('document.body.innerText')
    def js(self, x): return self.page.evaluate(x)
    def _mid(self, css, to='nearest'): self.js(f"document.querySelector({json.dumps(css)}).scrollIntoView({{ block: '{to}' }})"); return self.js(f"(r => [r.left + r.width / 2, r.top + r.height / 2])(document.querySelector({json.dumps(css)}).getBoundingClientRect())")
    def drag(self, css, dx=0, dy=0, up=True):  # pulled as a finger does
        x, y = self._mid(css, 'center'); m = self.finger; m.move(x, y); m.down()
        for i in range(1, 9): m.move(x + dx * i / 8, y + dy * i / 8)
        if up: m.up(); self.wait(700)
        return self
    def carry(self, css, to, up=True):  # held for a moment, then carried onto something else (UI.carry)
        x, y = self._mid(css); m = self.finger; m.move(x, y); m.down(); self.wait(400); m.move(x + 4, y + 12)
        u, v = self.js(f"(r => [r.left + Math.min(60, r.width / 2), r.top + Math.min(30, r.height / 2)])(document.querySelector({json.dumps(to)}).getBoundingClientRect())")
        for i in range(1, 9): m.move(x + (u - x) * i / 8, y + (v - y) * i / 8)
        if up: m.up(); self.wait(700)
        return self
    def felt(self): return self.page.evaluate('__felt.splice(0)')  # the kit's tick is 4, its tap 8, its goal 24
    def count(self, css): return len(self._seen(self.page.locator(css)))
    def reopen(self): self.now = self.now + datetime.timedelta(minutes=1); self.file = f'{self.name}.html'; self._go(); return self
    def days(self, n): self.now += datetime.timedelta(days=n); self.file = f'{self.name}.html'; self._go(); return self
    def hours(self, n): self.page.clock.fast_forward(int(n * 3600e3)); self.wait(900); return self
    def yes(self, ok, what):
        if not ok: bad.append(f'{self.name}, {self.where}: {what}'); print(f'  FAULT  {self.name}, {self.where}: {what}', flush=True)

with sync_playwright() as pw:
    b = getattr(pw, O.get('engine', 'chromium')).launch(); n = 0
    for f in FILES:
        spec = importlib.util.spec_from_file_location('m_' + f.stem, f); m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
        for k, fn in vars(m).items():
            if not callable(fn) or getattr(fn, '__module__', '') != m.__name__ or k.startswith('_'): continue
            a = App(b, f.stem); a.where = k.replace('_', ' '); n += 1; was = len(bad)
            try: fn(a)
            except Exception as e: a.yes(False, 'stopped: ' + str(e).split('\n')[0][:300] + ' | line ' + str([x.lineno for x in traceback.extract_tb(e.__traceback__) if x.filename == str(f)][-1:]))
            if a.page: a.page.context.close()
            print(('ok     ' if len(bad) == was else 'FAILED ') + f.stem + ': ' + a.where, flush=True)
    b.close()
print(f'\n{n} mends checked in {len(FILES)} apps, {len(bad)} faults'); sys.exit(1 if bad else 0)
