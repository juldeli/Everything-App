#!/usr/bin/env python3
"""Every move stopped halfway (Next round 70, 29 December 2026). A finger is quicker than any move: it shuts a sheet that is still coming up, opens one that is
still going, taps five times in a second, takes hold of it on its way. What it does then has to go on from where the thing IS.

  DIST=dist python3 tests/halfway.py [part ...] [--engine=webkit]
  ours   the sheets, the menu under a held card and Customise, in Everything itself
  kit    the sheet, the screens, the toast, the switch and the opening part that every mini app shares
  again  a ring, a chart or a chosen chip that is shown again: it stands still with nothing changed, and goes on from where it was with something changed
  plant  the test itself: a sheet that starts again when it is stopped, planted in both, has to be found

How it is read: a browser says of every move how far along it is, so a move is put at 30% or 70% of its way and held there, the finger does its thing, and
the new move is read at its first moment. The place (in heights and widths of the thing) and how see-through it is must be the same before and after.
The method: "Interrupt every animation", github.com/emilkowalski/skills (MIT).
"""
import os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
os.environ.setdefault('PORT', '9541')
ARGS = [a for a in sys.argv[1:] if not a.startswith('--')]
ENGINE = next((a.split('=', 1)[1] for a in sys.argv[1:] if a.startswith('--engine=')), 'chromium')
sys.path.insert(0, HERE)
import lib2 as L  # noqa: E402  (a phone with a library in it, whose screens are not kept still)

FAR = 0.06  # of its own height, width or full strength: less than a finger's shake, and more than one picture of any move
bad = []

READ = r"""
window.H = {
  raf: () => new Promise((ok) => requestAnimationFrame(() => ok())),
  wait: (ms) => new Promise((ok) => setTimeout(ok, ms)),
  // where each thing is: across and down in its own sizes, its size, and how see-through
  at(sels) {
    const out = {};
    for (const s of sels) {
      const [q, after] = s.split('::'), e = document.querySelector(q);
      if (!e || !e.getClientRects().length) { out[s] = null; continue; }
      const c = getComputedStyle(e, after ? '::' + after : null), m = c.transform === 'none' ? new DOMMatrix() : new DOMMatrix(c.transform);
      const g = q.includes('ui-grow') ? parseFloat(getComputedStyle(e).gridTemplateRows) / (e.firstElementChild.scrollHeight || 1) : 0;
      out[s] = [m.m41 / (e.offsetWidth || 1), m.m42 / (e.offsetHeight || 1), m.a, +c.opacity, g].map((x) => Math.round(x * 1000) / 1000);
    }
    return out;
  },
  mine(sels) { // (Not the darkening of the screen under: Safari's test build falls over when that one is held still, and its place says enough.)
    const all = sels.map((s) => document.querySelector(s.split('::')[0])).filter(Boolean); return document.getAnimations().filter((a) => a.effect && a.transitionProperty !== 'filter' && all.some((e) => e === a.effect.target || e.contains(a.effect.target))); },
  // every move of these things, put at one place of its way and held
  hold(sels, f) { const n = this.mine(sels); for (const a of n) { const t = a.effect.getComputedTiming(); if (!isFinite(t.duration) || !t.duration) continue; a.pause(); a.currentTime = (+t.delay || 0) * (f ? 1 : 0) + t.duration * f; } return n.length; },
  go(sels) { for (const a of this.mine(sels)) try { a.play(); } catch { /* it has gone */ } },
  async rest(sels) { for (let i = 0; i < 80; i++) { await this.wait(40); if (!this.mine(sels).some((a) => a.playState === 'running' && isFinite(a.effect.getComputedTiming().duration))) break; } await this.wait(60); },
};
"""

# Stopped at `f` of its way, there or back.
CUT = r"""async ([open, shut, sels, f, back]) => {
  const act = (s) => (0, eval)('(' + s + ')')();
  const one = back ? shut : open, two = back ? open : shut;
  if (back) { act(open); await H.raf(); await H.raf(); await H.rest(sels); }
  act(one); await H.raf(); await H.raf();
  H.hold(sels, f);
  const n = H.mine(sels).length, was = H.at(sels);
  act(two);
  await H.raf();
  H.hold(sels, 0);
  const now = H.at(sels);
  H.go(sels);
  await H.wait(60); await H.rest(sels); await H.wait(120);
  return { n, was, now, end: H.at(sels) };
}"""

FIVE = r"""async ([open, shut, sels]) => {
  const act = (s) => (0, eval)('(' + s + ')')();
  for (let i = 0; i < 5; i++) { act(i % 2 ? shut : open); await H.wait(180); }
  await H.rest(sels); await H.wait(900);
  return H.at(sels);
}"""


def no(what):
    bad.append(what)
    print('  NO  ', what, flush=True)


def there(at, home, key):
    """Is it where it lies when it is open?"""
    return at.get(key) is not None and all(abs(a - b) < 0.02 for a, b in zip(at[key], home[key]))


def case(p, name, open, shut, sels, calm=False):
    """One thing: stopped at two places, on both ways, then five taps."""
    p.evaluate(READ)
    sees = 0
    p.evaluate("async ([o, s]) => { (0, eval)('(' + o + ')')(); await H.raf(); await H.raf(); await H.rest(s); await H.wait(700); }", [open, sels])
    home = p.evaluate('(s) => H.at(s)', sels)
    if home[sels[0]] is None: return no(f'{name}: it never opened, so nothing was tried')
    p.evaluate("async ([o, s]) => { (0, eval)('(' + o + ')')(); await H.raf(); await H.rest(s); await H.wait(700); }", [shut, sels])
    for f in (0.3, 0.7):
        for back in (False, True):
            r = p.evaluate(CUT, [open, shut, sels, f, back])
            sees += r['n']
            what = f'{name}, {"opened while it goes" if back else "shut while it comes"}, at {int(f * 100)}%'
            for s in sels:
                a, b = r['was'][s], r['now'][s]
                if a is None or calm: continue  # with less motion it is there at once, which is what was asked for
                if b is None: no(f'{what}: {s} vanished at once') if a[3] > FAR else None; continue
                far = max(abs(x - y) for x, y in zip(a, b))
                if far > FAR: no(f'{what}: {s} jumps by {far:.2f}: {a} then {b}')
            ok = there(r['end'], home, sels[0])
            if back != ok: no(f'{what}: it ends {"open" if ok else "shut"}: {r["end"][sels[0]]}, open is {home[sels[0]]}')
            if back: p.evaluate("async ([o, s]) => { (0, eval)('(' + o + ')')(); await H.raf(); await H.rest(s); await H.wait(700); }", [shut, sels])
    if not calm and not sees: no(f'{name}: nothing was seen to move, so nothing was tried')
    e = p.evaluate(FIVE, [open, shut, sels])
    if not there(e, home, sels[0]): no(f'{name}, five taps in a second: it is not open at the end: {e[sels[0]]}, open is {home[sels[0]]}')
    p.evaluate("async ([o, s]) => { (0, eval)('(' + o + ')')(); await H.raf(); await H.rest(s); await H.wait(700); }", [shut, sels])
    print(f'  {name}: stopped four times, tapped five times', flush=True)


SHEET = ['.k-sheet', '.k-sheet-wrap']
X = "() => document.querySelector('.k-sheet-head [aria-label=Close]')?.click()"
GEAR = "() => document.querySelector('.hb-gear').click()"
HELD = "() => document.querySelector('.h-ban').dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true }))"
OFF = "() => document.querySelector('.h-hold')?.click()"
CUST = "() => document.querySelector('.hb-change').click()"
CUX = "() => { const all = document.querySelectorAll('.cu .cu-round[aria-label=Close]'); all[all.length - 1]?.click(); }"
OLD = """@keyframes old-in { from { transform: translateY(100%); } } @keyframes old-out { from { transform: none; } to { transform: translateY(100%); } }
.k-sheet { animation: old-in 420ms !important; transition: none !important; } .k-sheet-wrap.is-out .k-sheet { animation: old-out 280ms forwards !important; }"""


def library(b, calm=False):
    s = L.phone(b, ['water', 'budget', 'habits'], q='apple=1', calm=calm, extra=lambda x: x['settings'].update(age='adult'))
    L.ready(s)
    return s


def inside(b, calm=False):
    """An app standing open: its gear opens the menu."""
    s = library(b, calm)
    s.p.locator('.h-ban').first.tap()
    L.opened(s, 'halfway: an app opened', 'habits2')
    s.p.wait_for_selector('.hb-gear', timeout=9000)
    s.p.wait_for_timeout(900)  # timing: the app has landed
    return s


def behind(p, open, shut, what, name):
    """A tap on what is under it while it goes: heard by that, not swallowed."""
    p.evaluate("(o) => { (0, eval)('(' + o + ')')(); }", open)
    p.wait_for_timeout(700)  # timing: it stands
    at = p.evaluate("""([s, q]) => { const e = document.querySelector(q), r = e.getBoundingClientRect(); window.__hit = 0;
      e.addEventListener('click', (x) => { window.__hit++; x.preventDefault(); x.stopImmediatePropagation(); }, { capture: true, once: true });
      (0, eval)('(' + s + ')')(); return [r.left + r.width / 2, r.top + r.height / 2]; }""", [shut, what])
    p.touchscreen.tap(*at)
    p.wait_for_timeout(500)  # timing: it has gone
    if not p.evaluate('() => window.__hit'): no(f'{name}: a tap on the page behind while it goes is lost')


def caught(p, open, head, sel, name):
    """A finger takes hold of it on its way up, and lets go again without moving: it does not jump, and goes on to where it belongs."""
    p.evaluate(READ)
    r = p.evaluate("""async ([o, head, sel]) => { (0, eval)('(' + o + ')')(); await H.raf(); await H.raf(); H.hold([sel], 0.3); const was = H.at([sel])[sel];
      const h = document.querySelector(head), r = h.getBoundingClientRect(), ev = (t) => h.dispatchEvent(new PointerEvent(t, { bubbles: true, cancelable: true, pointerId: 7, isPrimary: true, pointerType: 'touch', clientX: r.left + 60, clientY: r.top + 12 }));
      ev('pointerdown'); await H.raf(); const now = H.at([sel])[sel]; await H.wait(120); const still = H.at([sel])[sel]; ev('pointerup'); await H.raf(); const let_ = H.at([sel])[sel]; await H.wait(900); return { was, now, still, let: let_, end: H.at([sel])[sel] }; }""", [open, head, sel])
    if abs(r['was'][1] - r['now'][1]) > FAR or abs(r['now'][1] - r['still'][1]) > 0.01: no(f'{name}, caught by a finger on its way: it moves under the finger: {r}')
    if r['now'][1] - r['let'][1] > 0.35: no(f'{name}, let go again: it jumps: {r}')
    if r['end'] is None or abs(r['end'][1]) > 0.01: no(f'{name}, let go again: it does not come to rest: {r}')


def part_ours(pw, b):
    for calm in (False, True):
        n = ', less motion' if calm else ''
        s = inside(b, calm)
        p = s.p
        case(p, 'an app\'s menu' + n, GEAR, X, SHEET, calm=calm)
        behind(p, GEAR, X, '.hb-gear', 'an app\'s menu' + n)
        if not calm: caught(p, GEAR, '.k-sheet-head', '.k-sheet', 'an app\'s menu')
        case(p, 'Customise' + n, CUST, CUX, ['.cu-sheet'], calm=calm)
        for e in s.errors: no('ours' + n + ': ' + e)
        s.ctx.close()
        s = library(b, calm)
        p = s.p
        case(p, 'a held card' + n, HELD, OFF, ['.h-hold', '.h-hold-act', '.h-hold-act:last-child', '.h-hold-facts'], calm=calm)
        for e in s.errors: no('ours' + n + ': ' + e)
        s.ctx.close()


PAGE = """<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>%s</style></head><body>
<div class="ui-app" id="app"><section class="ui-screen" id="one"><header class="ui-nav"><span></span><span class="ui-nav-title">One</span><span></span></header><div class="ui-scroll"><div class="ui-list">
<button class="ui-row" id="under">A row</button><button class="ui-switch" id="sw" role="switch" aria-checked="false" onclick="this.setAttribute('aria-checked', this.getAttribute('aria-checked') !== 'true')"></button>
<button class="ui-row ui-fold" id="fold" aria-expanded="false">More</button><div class="ui-grow"><div><p style="height:180px">What grows</p></div></div></div></div></section>
<section class="ui-screen" id="two" hidden><header class="ui-nav"><button class="ui-navbtn">Back</button><span class="ui-nav-title">Two</span><span></span></header><div class="ui-scroll"><p>Two</p></div></section></div>
<div class="ui-backdrop" hidden></div><div class="ui-sheet" id="sh" hidden><div class="ui-sheet-head"><h2>A sheet</h2></div><div class="ui-sheet-body"><p style="height:320px">Words</p></div></div>
<script>%s</script></body></html>"""


def kit_page(b, calm, css=''):
    c = b.new_context(viewport={'width': 402, 'height': 874}, has_touch=True, is_mobile=True, reduced_motion='reduce' if calm else 'no-preference')
    c.add_init_script(L.AWAKE)
    p = c.new_page()
    read = lambda f: open(os.path.join(ROOT, 'kit/v1', f)).read()
    p.set_content(PAGE % (read('kit.css') + css, read('kit.js').replace('</script', '<\\/script')))
    p.wait_for_function('() => window.UI')
    p.wait_for_timeout(200)  # timing: the kit notes which screen is first a moment after the page
    return p


KIT = [
    ('the kit\'s sheet', "() => UI.sheet('sh')", "() => UI.close('sh')", ['#sh', '.ui-backdrop']),
    ('the kit\'s screens', "() => UI.push('two')", "() => { if (UI.top() === 'two') UI.pop(); }", ['#two', '#one']),
    ('the kit\'s toast', "() => UI.toast('Saved', { ms: 9000, undo: () => 0 })", "() => document.querySelector('.ui-toast.is-open button')?.click()", ['.ui-toast']),
    ('the kit\'s switch', "() => { const s = document.getElementById('sw'); if (s.getAttribute('aria-checked') !== 'true') s.click(); }", "() => { const s = document.getElementById('sw'); if (s.getAttribute('aria-checked') === 'true') s.click(); }", ['#sw::after']),
    ('the kit\'s opening part', "() => { const s = document.getElementById('fold'); if (s.getAttribute('aria-expanded') !== 'true') s.click(); }", "() => { const s = document.getElementById('fold'); if (s.getAttribute('aria-expanded') === 'true') s.click(); }", ['#fold + .ui-grow']),
]


def part_kit(pw, b):
    for calm in (False, True):
        errs = []
        for name, open, shut, sels in KIT:
            p = kit_page(b, calm, '.ui-screen { transition-property: transform !important; }' if ENGINE == 'webkit' else '')  # held still while it darkens, a screen brings Safari's test build down
            p.on('pageerror', lambda e: errs.append(str(e)[:200]))
            print(f'  {name} ...', flush=True)
            case(p, name + (', less motion' if calm else ''), open, shut, sels, calm=calm)
            p.context.close()
        p = kit_page(b, calm)
        behind(p, KIT[0][1], KIT[0][2], '#under', 'the kit\'s sheet')
        if not calm: caught(p, KIT[0][1], '#sh .ui-sheet-head', '#sh', 'the kit\'s sheet')
        for e in errs: no('kit: ' + e)
        p.context.close()


def part_again(pw, b):
    """What plays when a screen is opened for the second time, and from where (Next round 71)."""
    p = kit_page(b, False)
    p.evaluate(READ)
    p.evaluate("""() => { document.querySelector('#two .ui-scroll').innerHTML = '<div class="ui-ring" id="rg"><div>x</div></div><div id="br"></div><div id="ln"></div><div class="ui-chips"><button class="ui-chip on">All</button><button class="ui-chip">Some</button></div>';
      document.querySelectorAll('#two .ui-chip').forEach((c) => c.addEventListener('click', () => document.querySelectorAll('#two .ui-chip').forEach((x) => x.classList.toggle('on', x === c))));
      window.draw = (n) => { UI.ring(document.getElementById('rg'), n, 120, 10); UI.bars(document.getElementById('br'), { items: [1, 2, 3].map((v, i) => ({ label: 'd' + i, v: i ? v : n * 4 })), goal: 5 }); UI.line(document.getElementById('ln'), { points: [[0, 70], [1, 72], [2, 70 + n]].map(([d, v]) => ({ t: Date.UTC(2026, 11, d + 1), v })) }); };
      window.on = () => document.getAnimations().filter((a) => document.querySelector('#two .ui-scroll').contains(a.effect.target) && a.effect.getComputedTiming().duration > 100).map((a) => (a.effect.target.getAttribute('class') || a.effect.target.tagName) + ' ' + (a.transitionProperty || a.animationName));
      window.full = () => { const b = document.querySelector('#rg .bar'); return 1 - parseFloat(getComputedStyle(b).strokeDashoffset) / parseFloat(b.getAttribute('stroke-dasharray')); }; }""")
    see = """async (n) => { UI.push('two'); draw(n); await H.raf(); await H.raf(); await H.raf(); await H.raf(); const on = window.on(), at = full(), bar = document.querySelector('#br .ui-bars-col > i').getBoundingClientRect().height; await H.wait(1100); const end = full(); UI.pop(); await H.wait(600); return { on, at, bar, end }; }"""
    first, second, more = p.evaluate(see, 0.5), p.evaluate(see, 0.5), p.evaluate(see, 0.7)
    if not any('stroke' in x for x in first['on']) or first['at'] > 0.4: no(f'again: the ring does not fill the first time: {first}')
    if second['on'] or abs(second['at'] - 0.5) > 0.01: no(f'again: shown again with nothing changed, it plays again: {second}')
    if not any('stroke' in x for x in more['on']) or not 0.49 < more['at'] < 0.68: no(f'again: with more in it the ring does not go on from where it was: {more}')
    if more['bar'] < second['bar'] - 1: no(f'again: a bar starts from nothing again: {second["bar"]:.0f} then {more["bar"]:.0f}')
    for r, want in ((first, 0.5), (second, 0.5), (more, 0.7)):
        if abs(r['end'] - want) > 0.01: no(f'again: the ring ends at {r["end"]:.2f} and not at {want}')
    p.evaluate("() => UI.push('two')")
    p.wait_for_timeout(600)  # timing: the screen is there
    p.locator('#two .ui-chip').nth(1).tap()
    pop = p.evaluate("async () => { await H.raf(); await H.raf(); return on(); }")
    if not any('ui-pop' in x for x in pop): no(f'again: a chip that is tapped does not pop: {pop}')
    p.context.close()
    print('  a ring, a chart, a line and a chip: once, then still', flush=True)


def part_plant(pw, b):
    global bad
    keep, found = bad, []
    for which in ('ours', 'kit'):
        bad = []
        if which == 'ours':
            s = inside(b)
            s.p.add_style_tag(content=OLD)
            case(s.p, 'planted', GEAR, X, SHEET[:1])
            s.ctx.close()
        else:
            p = kit_page(b, False, '@keyframes o-in { from { transform: translateY(105%); } } .ui-sheet { transition: none !important; } .ui-sheet.is-open { animation: o-in 420ms; }')
            case(p, 'planted', *KIT[0][1:3], ['#sh'])
            p.context.close()
        found.append(sum('jumps' in x for x in bad))
    bad = keep
    print(f'  planted: found {found[0]} times in ours, {found[1]} in the kit', flush=True)
    if not all(found): no(f'plant: a sheet that starts again when it is stopped was not found: {found}')


def main():
    from playwright.sync_api import sync_playwright
    parts = ARGS or ['ours', 'kit', 'again', 'plant']
    L.F.serve(os.environ.get('DIST') or os.path.join(ROOT, 'dist'), L.PORT)
    with sync_playwright() as pw:
        b = getattr(pw, ENGINE).launch(**({'args': ['--no-sandbox']} if ENGINE == 'chromium' else {}))
        for x in parts:
            print(x, flush=True)
            globals()['part_' + x](pw, b)
        b.close()
    print(f'\n{ENGINE}: {len(bad)} fault' + ('' if len(bad) == 1 else 's'), flush=True)
    sys.exit(1 if bad else 0)


if __name__ == '__main__':
    main()
