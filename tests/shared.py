"""What every mini app shares (kit/v1), tried on small pages of our own: a page opened from any other is the one on top, a tap in a number box
replaces the number, a tab never leaves an empty page, a sheet swiped away with words in it can be brought back, the kit's marks take nothing of the
app's. python3 tests/shared.py [--engine=chromium] [--kit=<folder>]   (30 December 2026, from the overnight teardown)"""
import pathlib, re, sys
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

def page(b, host='', **o):
    p = b.new_page(viewport={'width': 402, 'height': 760}, **o)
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
    # the week their streak goes by is the one they picked, wherever the phone is from
    p.clock.install(time='2026-12-16T12:00:00Z')
    got = p.evaluate("""() => [0, 1].map((first) => { const e = document.createElement('div'); document.body.append(e); UI.dots(e, UI.streak(['2026-12-16'], {first})); const s = [...e.querySelectorAll('b')].map((x) => x.textContent).join('') + [...e.children].findIndex((x) => x.classList.contains('now')); e.remove(); return s })""")
    yes(got == ['SMTWTFS3', 'MTWTFSS2'], f'the dots of a week from Sunday and from Monday: {got}')
    got = p.evaluate("[0, 1].map((first) => UI.streak(['2026-12-12', '2026-12-14', '2026-12-16'], {first}).n)")  # Sunday and Tuesday missed: one week from Sunday, two from Monday
    yes(got == [1, 3], f'two days missed, in one week from Sunday and in two from Monday: {got}')
    p.close(); p = page(b)
    # a note stands over a bar of the app's own, and where it always did without one
    p.evaluate("UI.push('mid', {quiet: true})"); at = "(() => { const t = document.querySelector('.ui-toast'); t.style.transition = 'none'; const r = t.getBoundingClientRect(); return innerHeight - r.bottom })()"
    p.evaluate("UI.toast('Deleted', {undo() {}})"); yes(abs(p.evaluate(at) - 16) < 1, f'a note with no bar stands {p.evaluate(at)} from the foot, not 16')
    p.evaluate("(() => { const d = document.createElement('div'); d.id = 'dock'; d.style.cssText = 'position:absolute;left:16px;right:16px;bottom:16px;height:52px'; d.innerHTML = '<button>Add</button>'; document.querySelector('#mid').append(d); UI.toast('Deleted', {undo() {}}) })()")
    yes(68 < p.evaluate(at) < 90, f'a note over a bar 68 high stands {p.evaluate(at)} from the foot')
    p.evaluate("(() => { document.querySelector('#dock').style.visibility = 'hidden'; UI.toast('Deleted') })()"); yes(abs(p.evaluate(at) - 16) < 1, 'a note keeps clear of a bar that is not there')
    p.close()
    # larger letters (bigText in src/lib/native.ts): long words made to fit are never drawn larger than those that fit
    p = page(b, has_touch=True, is_mobile=True); got = p.evaluate("""async () => { const b = document.body, k = '-webkit-text-size-adjust'; b.style.setProperty(k, '135%', 'important');
      const u = document.documentElement.appendChild(document.createElement('u')); u.style.cssText = 'font-size:20px;' + k + ':135%'; document.__big = 135; document.__says = parseFloat(getComputedStyle(u).fontSize) > 20.5 ? 1 : 0; u.remove(); if (!document.__says) return null;
      const s = document.querySelector('.ui-screen:not([hidden]) .ui-scroll'); s.insertAdjacentHTML('beforeend', ['OK', 'Christmas', 'Romanian Deadlift (Barbell)'].map((t) => `<div class="ft" style="width:92px;font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;${k}:135%">${t}</div>`).join(''));
      await new Promise((r) => setTimeout(r, 400)); return [...s.querySelectorAll('.ft')].map((e) => [parseFloat(getComputedStyle(e).fontSize), e.scrollWidth - e.clientWidth]) }""")
    yes(got is None or all(x[0] <= got[0][0] + 0.1 and x[1] <= 0 for x in got), f'with larger letters, words that were made to fit: {got}')
    got = p.evaluate("""() => { document.documentElement.setAttribute('data-big', ''); const s = document.querySelector('.ui-screen:not([hidden]) .ui-scroll');
      s.insertAdjacentHTML('beforeend', '<div id="bx" style="display:grid;width:250px"><button class="ui-btn block" style="-webkit-text-size-adjust:135%">Start with your weekly basics</button></div>'); const e = document.querySelector('#bx button'); return [e.offsetWidth, e.scrollHeight - e.clientHeight] }""")
    yes(got[0] <= 250 and got[1] <= 1, f'with larger letters a button leaves its card of 250: {got}')
    p.close(); p = page(b, "window.host={get:()=>Promise.resolve(null),set(){},units:'metric',money:'$',sos:'away'}")
    for t in ('Call 111 now. If they seem very unwell, call 999 or go to A&E.', 'In an emergency, call 999. Outside the UK, call your local emergency number.', 'call your GP or NHS 111', 'Talk to your GP, or call Samaritans on 116 123.'):
        got = p.evaluate('t => UI.sos(t)', t); yes(not re.search(r'\d{3}|GP|A&E|NHS|Samaritans', got) and got.count('local emergency number') == ('999' in t), f'who to call, outside the UK and America: {got}')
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
