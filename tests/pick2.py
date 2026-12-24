#!/usr/bin/env python3
"""The kit's pickers of two or three (.ui-seg): whichever way an app is written, a tap lights the choice once, tells the app once, and what it saves is
what is lit (24 December 2026: "Take out" was saved as "Put in", in 5 of 16 apps that the AI had written). And a large title keeps its margin.

  python3 tests/pick2.py [--engine=chromium|webkit]"""
import pathlib, sys
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
CSS, JS = (ROOT / 'kit/v1/kit.css').read_text(), (ROOT / 'kit/v1/kit.js').read_text()
ENGINES = next((a[9:] for a in sys.argv if a.startswith('--engine=')), 'chromium,webkit').split(',')
SEG = '<div class="ui-seg" id="s"{}><button class="on" data-v="in">Put in</button><button data-v="out">Take out</button><button data-v="keep">Keep</button></div>'
# how an app may be written: its script (which leaves what it would save in window.saved()), and whether it is told by the kit
WAYS = {
    'nothing listens, the lit one is read when it saves': ("saved = () => s.querySelector('.on').dataset.v", ''),
    'it hears change and reads the index': ("let v = 'in'; s.addEventListener('change', (e) => { v = ['in', 'out', 'keep'][e.detail.index]; n++; }); saved = () => v", ''),
    'it hears change and reads the lit one': ("let v = 'in'; s.addEventListener('change', () => { v = s.querySelector('.on').dataset.v; n++; }); saved = () => v", ''),
    'onchange': ("let v = 'in'; s.onchange = (e) => { v = s.querySelectorAll('button')[e.detail.index].dataset.v; n++; }; saved = () => v", ''),
    'it counts the children': ("let v = 'in'; s.addEventListener('change', (e) => { v = s.children[e.detail.index].dataset.v; n++; }); saved = () => v", ''),
    'its own taps on each button': ("let v = 'in'; for (const b of s.querySelectorAll('button')) b.addEventListener('click', () => { v = b.dataset.v; n++; for (const x of s.querySelectorAll('button')) x.classList.toggle('on', x === b); }); saved = () => v", ''),
    'its own taps on the page': ("let v = 'in'; document.addEventListener('click', (e) => { const b = e.target.closest('#s button'); if (!b) return; v = b.dataset.v; n++; for (const x of s.querySelectorAll('button')) x.classList.toggle('on', x === b); }); saved = () => v", ''),
    'it draws itself afresh': ("let v = 'in'; const draw = () => { for (const b of s.querySelectorAll('button')) b.classList.toggle('on', b.dataset.v === v); }; const all = () => { const was = s.innerHTML; s.innerHTML = was; draw(); for (const b of s.querySelectorAll('button')) b.onclick = () => { v = b.dataset.v; n++; all(); }; }; all(); saved = () => v", ''),
    'with panes': ("let v = 'in'; s.addEventListener('change', (e) => { v = ['in', 'out', 'keep'][e.detail.index]; n++; }); saved = () => v", ' data-panes="p"'),
}
bad = []
with sync_playwright() as pw:
    for engine in ENGINES:
        b = getattr(pw, engine).launch()
        for name, (js, more) in WAYS.items():
            p = b.new_page(viewport={'width': 390, 'height': 700}); errs = []
            p.on('pageerror', lambda e: errs.append(str(e)))
            p.set_content(f'<!doctype html><style>{CSS}</style><body><div class="ui-screen" id="m"><div class="ui-scroll"><div class="ui-pad">{SEG.format(more)}<div id="p"><div class="ui-pane">a</div><div class="ui-pane" hidden>b</div><div class="ui-pane" hidden>c</div></div></div></div></div><script>{JS}</script><script>let n = 0, saved; const s = document.getElementById("s"); {js}</script>')
            p.wait_for_function("document.querySelector('.ui-seg-thumb')")
            at = 'in'
            for v in ('out', 'keep', 'in', 'out', 'out', 'in'):
                was = p.evaluate('n')
                p.click(f'#s [data-v={v}]')
                lit, kept, told, thumb = p.evaluate("""() => [[...s.querySelectorAll('.on')].map((x) => x.dataset.v).join(), saved(), n, s.firstElementChild.className]""")
                if lit != v or kept != v: bad.append(f'{engine}, {name}: tapped "{v}", lit "{lit}", saved "{kept}"')
                if 'nothing' not in name and at != v and told != was + 1: bad.append(f'{engine}, {name}: "{v}" was told {told - was} times')
                if 'thumb' in thumb: bad.append(f'{engine}, {name}: the sliding piece stands before the first choice')
                at = v
            if errs: bad.append(f'{engine}, {name}: {errs[0]}')
            p.close()
        # an app that turns a choice down by itself keeps its own
        p = b.new_page(); p.set_content(f'<style>{CSS}</style>{SEG.format("")}<script>{JS}</script><script>const s = document.getElementById("s"); s.addEventListener("click", () => {{}});</script>')
        p.click('#s [data-v=out]')
        if p.evaluate("s.querySelector('.on').dataset.v") != 'in': bad.append(f'{engine}: a choice that the app turned down is lit all the same')
        # a large title put straight into the scroller stands on the app's margin, and one with a margin of its own is not pushed in twice
        p = b.new_page(viewport={'width': 390, 'height': 700}); p.set_content(f'<!doctype html><style>{CSS}</style><div class="ui-screen" id="m"><div class="ui-scroll"><h1 class="ui-largetitle">Settings</h1><div class="ui-head"><h1 class="ui-largetitle">Log</h1></div></div></div><script>{JS}</script>')
        at = p.evaluate("[...document.querySelectorAll('h1')].map((h) => { const r = document.createRange(); r.selectNodeContents(h); return Math.round(r.getBoundingClientRect().left); })")
        if at != [16, 16]: bad.append(f'{engine}: large titles start at {at}, not at 16')
        # a list and a search box in a box of the app's own that has the side margin already: in line with the title, and only once (24 December 2026, Sweet Stock)
        p = b.new_page(viewport={'width': 390, 'height': 700}); p.set_content(f'<!doctype html><html data-ai="1"><style>{CSS}</style><div class="ui-screen" id="m"><div class="ui-scroll"><div style="padding:20px var(--side)"><h2 id="t">Today</h2><div class="ui-search" id="a"><input></div><div class="ui-list ui-plain"><div class="ui-row"><span class="ui-row-main" id="c">Cola</span></div></div><div class="ui-list" id="d"><div class="ui-row">Cola</div></div></div><div class="ui-list" id="e"><div class="ui-row">Free</div></div><div class="ui-list ui-plain"><div class="ui-row"><span class="ui-row-main" id="f">Free</span></div></div></div></div><script>{JS}</script></html>')
        p.wait_for_timeout(300)  # timing: the kit looks 50 ms after it starts
        at = p.evaluate("['t', 'a', 'c', 'd', 'e', 'f'].map((x) => Math.round(document.getElementById(x).getBoundingClientRect().left))")
        if at != [16] * 5 + [32]: bad.append(f'{engine}: title, search, plain row, list, free list and free plain row start at {at}')
        # a figure that counts up never leaves the way between the two, whatever the time stamp of a frame
        low = p.evaluate("""() => new Promise((done) => { const el = document.createElement('b'); el.textContent = '0'; document.body.append(el); const raf = window.requestAnimationFrame; let n = 0, low = 0;
          window.requestAnimationFrame = (f) => raf((t) => { f(n++ ? t : t - 900); low = Math.min(low, +el.textContent); }); UI.count(el, 40, 200); setTimeout(() => done([low, el.textContent]), 700); })""")
        if low != [0, '40']: bad.append(f'{engine}: counting from 0 to 40 went down to {low[0]} and ended on {low[1]}')
        b.close()
for x in bad: print('  FAULT', x)
print(f'pickers: {len(WAYS) + 1} ways of writing one, {len(ENGINES)} engine(s), {len(bad)} faults')
sys.exit(bool(bad))
