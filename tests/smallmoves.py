"""The kit's small moves (31 December 2026, from a video Julian sent), on parts put into one of our own pages: a switch and a picker stretch as they slide,
the value stands over a slider while it is dragged and goes when it is let go, a button for what cannot be undone is held or tapped twice, words faded right
out stay out of sight, and with Reduce Motion nothing travels. A few seconds."""
import os, subprocess, sys
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PAGE = 'file://' + os.path.join(ROOT, 'kit/out/journal-demo.html')
PUT = """() => { const d = document.createElement('div'); d.id = 'T'; d.style.cssText = 'position:fixed;inset:0;z-index:60;background:#2a9df4;padding:90px 30px'; d.innerHTML =
 '<h1 id="t-out" style="opacity:0;margin:0;color:#101820">Countdowns</h1><button class="ui-switch" id="t-sw" role="switch" aria-checked="false" aria-label="A"></button><div class="ui-seg" id="t-seg" style="margin:20px 0"><button class="on">One</button><button>Two</button><button>Three</button></div><input type="range" id="t-r" min="0" max="100" value="20" data-bub="%" style="width:300px;display:block;margin:70px 0 30px"><button id="t-h" class="ui-btn danger block" data-hold>Delete everything</button>';
 document.body.append(d); window.did = 0; document.querySelector('#t-h').onclick = () => { window.did++; }; document.querySelector('#t-seg').onclick = (e) => { document.querySelectorAll('#t-seg button').forEach((b) => b.classList.toggle('on', b === e.target)); }; UI.look(); }"""
# how wide the moving part is, half way on its way and at rest
WIDE = """([sel, pse, ms]) => { const e = document.querySelector(sel), a = document.getAnimations().filter((x) => x.effect.target === e && (x.effect.pseudoElement || '') === pse); a.forEach((x) => { x.pause(); x.currentTime = ms; }); const w = parseFloat(getComputedStyle(e, pse || null).width); return [a.length, w]; }"""
bad = []
def yes(ok, said):
    print(('ok     ' if ok else 'FAULT  ') + said)
    if not ok: bad.append(said)

with sync_playwright() as p:
    b = p.chromium.launch()
    for still in (False, True):
        g = b.new_context(viewport={'width': 402, 'height': 784}, reduced_motion='reduce' if still else 'no-preference').new_page(); g.on('pageerror', lambda e: yes(False, f'the page threw: {e}'))
        g.goto(PAGE); g.wait_for_selector('.ui-screen'); g.evaluate("document.documentElement.classList.remove('ui-still')"); g.evaluate(PUT)
        g.wait_for_function("document.querySelector('#t-seg .ui-seg-thumb')"); g.wait_for_timeout(400)  # timing: the move itself is what is measured
        s = 'with Reduce Motion, ' if still else ''
        rest = g.evaluate(WIDE, ['#t-sw', '::after', 0])[1]; g.evaluate("document.querySelector('#t-sw').setAttribute('aria-checked', 'true')"); n, w = g.evaluate(WIDE, ['#t-sw', '::after', 90])
        yes(n == 0 if still else n and w > rest + 3, f'{s}a switch {"stands at once" if still else "stretches"}: {n} moves, {rest} then {w}')
        rest = g.evaluate(WIDE, ['#t-seg .ui-seg-thumb', '', 0])[1]; g.click('#t-seg button:nth-child(3)'); g.wait_for_timeout(30); n, w = g.evaluate(WIDE, ['#t-seg .ui-seg-thumb', '', 90])  # timing: the move itself is what is measured
        yes(n == 0 if still else n and w > rest + 10, f'{s}a picker {"stands at once" if still else "stretches"}: {n} moves, {rest} then {w}')
        r = g.locator('#t-r').bounding_box(); y = r['y'] + r['height'] / 2; g.mouse.move(r['x'] + 70, y); g.mouse.down(); g.mouse.move(r['x'] + 200, y, steps=6); g.wait_for_timeout(120)  # timing: the move itself is what is measured
        t = g.evaluate("[...document.querySelectorAll('.ui-bub:not(.is-off)')].map((e) => { const q = e.querySelector('b').getBoundingClientRect(); return [e.textContent, document.querySelector('#t-r').value, q.left, q.right, q.bottom]; })")
        yes(len(t) == 1 and t[0][0] == t[0][1] + '%' and t[0][2] >= 0 and t[0][3] <= 402 and t[0][4] <= y, f'{s}the value stands over the slider: {t}')
        g.mouse.up(); g.wait_for_timeout(400); yes(not g.evaluate("document.querySelectorAll('.ui-bub:not(.is-off)').length"), f'{s}it goes when let go')  # timing: the move itself is what is measured
        h = g.locator('#t-h'); h.click(); yes(g.evaluate('did') == 0 and 'tap again' in h.inner_text(), f'{s}one tap deletes nothing and says what to do'); g.wait_for_timeout(500); h.click(); yes(g.evaluate('did') == 1, f'{s}a second tap does it')  # timing: the move itself is what is measured
        h.click(delay=1000); yes(g.evaluate('did') == 2, f'{s}held to the end it goes once'); h.click(delay=400); yes(g.evaluate('did') == 2, f'{s}let go of early it does not')
        h.focus(); g.keyboard.press('Enter'); yes(g.evaluate('did') == 3, f'{s}a keyboard presses it as ever')
        yes(g.evaluate("getComputedStyle(document.querySelector('#t-out')).opacity") == '0', f'{s}words faded out stay out of sight')
    b.close()
print(f'\nsmall moves: {len(bad)} faults'); sys.exit(bool(bad))
