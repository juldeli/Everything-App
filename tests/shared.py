"""What every mini app shares (kit/v1), tried on small pages of our own: a page opened from any other is the one on top, a tap in a number box
replaces the number, a tab never leaves an empty page, a sheet swiped away with words in it can be brought back, the kit's marks take nothing of the
app's. python3 tests/shared.py [--engine=chromium] [--kit=<folder>]   (30 December 2026, from the overnight teardown)"""
import pathlib, sys
from playwright.sync_api import Error, sync_playwright
OPT = dict(a[2:].split('=', 1) for a in sys.argv[1:] if a.startswith('--') and '=' in a)
ROOT = pathlib.Path(__file__).resolve().parent.parent
KIT = pathlib.Path(OPT.get('kit', ROOT / 'kit/v1'))
bad = []
def yes(ok, what):
    if not ok: bad.append(what); print('  FAULT ', what)

BODY = """<div class="ui-app">
<section class="ui-screen" id="late" hidden><div class="ui-nav"><button class="ui-navbtn back">Back</button><div class="ui-nav-title">Late</div></div><div class="ui-scroll"><p>late page</p></div></section>
<section class="ui-screen has-tabbar" id="home"><div class="ui-scroll"><p style="font-size:20px">home page</p>
  <button data-rd="7" data-rf="8" id="own">Mine</button><label>Amount <input id="amt" inputmode="decimal" value="290.00"></label>
  <div id="cal"></div>
  <div style="position:relative;width:240px;height:160px"><div style="position:absolute;inset:0;background:#1763c6"></div><b id="onwater" style="position:relative;color:#fff;font-size:16px">2,000 ml</b></div></div></section>
<section class="ui-screen" id="mid" hidden><div class="ui-nav"><button class="ui-navbtn back">Back</button><div class="ui-nav-title">Mid</div></div><div class="ui-scroll"><p>mid page</p><div class="ui-tiles" style="height:400px"><button class="ui-tile">Photosynthesis</button><button class="ui-tile">Two</button><button class="ui-tile">Three</button></div></div></section>
<section class="ui-screen has-tabbar" id="two" hidden><div class="ui-scroll"><p>tab two</p></div></section>
</div>
<div class="ui-sheet" id="sh" hidden role="dialog"><div class="ui-sheet-grab"></div><div class="ui-sheet-head"><b>New</b></div><div class="ui-sheet-body"><textarea id="words"></textarea></div></div>"""

def page(b, host=''):
    p = b.new_page(viewport={'width': 402, 'height': 760})
    p.add_init_script("Object.defineProperty(navigator, 'webdriver', {get: () => false})")  # the kit stands still for a test browser
    p.on('pageerror', lambda e: yes(False, f'the page broke: {e}'))
    p.set_content(f"<!DOCTYPE html><html><head><script>Object.defineProperty(navigator,'webdriver',{{get:()=>false,configurable:true}});{host}</script><style>{(KIT / 'kit.css').read_text()} .ui-screen.is-under {{ pointer-events: auto !important }}</style></head><body>{BODY}<script>{(KIT / 'kit.js').read_text()}</script><script>UI.show('home')</script></body></html>")
    p.wait_for_timeout(350)  # timing: why the kit tidies the page 60 ms after it is drawn, twice
    return p

TOP = "(() => { const un = [...document.querySelectorAll('.ui-screen')].filter(s => s.inert); un.forEach(s => { s.inert = false }); const e = document.elementFromPoint(200, 300); const s = e && e.closest('.ui-screen'); un.forEach(x => { x.inert = true }); return s ? s.id : '' })()"
# A slide has ended when nothing of it is running any more: on a busy machine in the cloud a page had not begun to move after the half second it takes.
LANDED = """async () => { const wait = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))), t0 = performance.now(); await wait();
  while (document.getAnimations().some((a) => a.playState === 'running' && a.effect.target && a.effect.target.classList.contains('ui-screen'))) { if (performance.now() - t0 > 5000) return false; await wait(); } return true; }"""
def landed(p): yes(p.evaluate(LANDED), 'a page is still sliding after five seconds')

def tried(b):
    p = page(b)
    for way in (['late'], ['mid', 'late'], ['late', 'mid', 'two', 'late'], ['mid', 'late', 'mid']):
        p.evaluate("UI.show('home')")
        for s in way:
            p.evaluate(f"UI.push('{s}')"); landed(p)
            yes(p.evaluate(TOP) == s, f'opened {" then ".join(way)}: {p.evaluate(TOP) or "nothing"} is on top, not {s}')
            yes(p.evaluate("UI.top()") == s, f'opened {" then ".join(way)}: the kit thinks {p.evaluate("UI.top()")} is on top')
        for _ in range(4): p.evaluate('UI.pop()')
        landed(p); p.wait_for_timeout(120)  # timing: why the kit puts the page that left away a moment after its slide
        yes(p.evaluate(TOP) == 'home', f'back from {" then ".join(way)}: {p.evaluate(TOP) or "nothing"} is there, not home')
    p.close(); p = page(b)
    yes(p.evaluate("document.querySelector('#own').getAttribute('data-rd') + document.querySelector('#own').getAttribute('data-rf')") == '78', "the kit took the app's own data-rd or data-rf off")
    yes(p.evaluate("getComputedStyle(document.querySelector('#onwater')).color") == 'rgb(255, 255, 255)', 'white words over a coloured box behind them were given another colour')
    p.click('#amt'); p.wait_for_timeout(60); p.keyboard.type('12')  # timing: why the choice is made just after the tap
    yes(p.input_value('#amt') == '12', f'290.00 tapped and 12 typed gives {p.input_value("#amt")}')
    p.click('#amt'); p.keyboard.type('5'); yes(p.input_value('#amt') in ('125', '512', '152'), f'a second tap in the same box replaced it: {p.input_value("#amt")}')
    for text, want in (('86.8540.00', None), ('1.234.567', 1234567), ('12,34,567', 1234567), ('1,250.50', 1250.5), ('12,50', 12.5), ('290.00', 290)):
        got = p.evaluate('t => UI.num(t)', text); yes(got == want, f'UI.num({text}) gives {got}, not {want}')
    # a tab: at no moment is there no page
    low = p.evaluate("""async () => { UI.show('two'); let low = 9; const t0 = performance.now();
      while (performance.now() - t0 < 320) { let o = 0; document.querySelectorAll('.ui-screen').forEach(s => { if (s.getClientRects().length) o = Math.max(o, +getComputedStyle(s).opacity) }); low = Math.min(low, o); await new Promise(r => requestAnimationFrame(r)) } return low }""")
    yes(low > 0.99, f'another tab: the page is empty for a moment (the most there is falls to {low:.2f})')
    yes(p.evaluate("document.querySelectorAll('.ui-leaving').length") == 0, 'the tab that was left never went')
    p.evaluate("UI.show('home'); UI.push('mid', {quiet: true})"); p.wait_for_timeout(120)  # timing: why the kit's own fitting
    w = p.evaluate("document.querySelector('.ui-tiles .ui-tile').offsetWidth"); yes(w > 90, f'a tile of the matching game is {w} wide')
    # a sheet slipped away with words in it
    p.evaluate("UI.sheet('sh')"); p.wait_for_timeout(450); p.click('#words'); p.keyboard.type('A long first line')  # timing: why the sheet rises
    p.mouse.click(200, 40); p.wait_for_timeout(500)  # timing: why the sheet goes down
    back = p.locator('.ui-toast.is-open button'); yes(back.count() == 1, 'a sheet closed by a tap beside it, with words in it, is gone for good')
    if back.count():
        back.click(); p.wait_for_timeout(450)  # timing: why the sheet rises
        yes(p.evaluate("document.querySelector('#sh').classList.contains('is-open')") and p.input_value('#words') == 'A long first line', 'Open again does not bring the words back')
    p.close(); p = page(b, "window.host={get:()=>Promise.resolve(null),set(){},units:'us',money:'$',sos:'911'}")
    yes(p.evaluate("UI.clock ? UI.clock('14:05') + UI.clock(0) + UI.clock(725) : ''") == '2:05 pm12:00 am12:05 pm', 'an American clock')
    yes(p.evaluate("UI.calendar(document.querySelector('#cal'), {month: new Date(2026, 11, 1), future: true}); document.querySelector('.ui-cal-grid i').textContent") == 'S', "an American calendar starts on Sunday")
    yes('GP' not in p.evaluate("UI.sos('Talk to your GP, or call Samaritans free on 116 123')") and '988' in p.evaluate("UI.sos('Talk to your GP, or call Samaritans free on 116 123')"), 'British help in the United States')

with sync_playwright() as pw:
    # In the cloud WebKit's page dies now and then, whatever is on it (tests/native.py). It is said, and tried once more in a fresh browser; dead twice is a fault.
    for go in (1, 2):
        b = getattr(pw, OPT.get('engine', 'webkit')).launch()
        bad.clear()
        try: tried(b); break
        except Error as x:
            if go == 2 or 'closed' not in str(x) and 'crashed' not in str(x): raise
            print(f'  the page died, once more in a fresh browser: {str(x)[:120]}')
        finally:
            if b.is_connected(): b.close()
print(f'\n{len(bad)} faults'); sys.exit(1 if bad else 0)
