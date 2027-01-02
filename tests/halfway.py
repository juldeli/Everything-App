#!/usr/bin/env python3
"""Every move stopped halfway (Next round 70, 29 December 2026). A finger is quicker than any move: it shuts a sheet that is still coming up, opens one that is
still going, taps five times in a second, takes hold of it on its way. What it does then has to go on from where the thing IS.

  DIST=dist python3 tests/halfway.py [part ...] [--engine=webkit]
  KITV=/a/kit/from/before python3 tests/halfway.py busy      another kit.js and kit.css: each check must fail there
  ours   the sheets, the menu under a held card and Customise, in Everything itself
  come   how our sheets come, follow one another, are pulled and go: from their first place, one darkness, nothing late, nothing left half
  kit    the sheet, the screens, the toast, the switch and the opening part that every mini app shares
  again  a ring, a chart or a chosen chip that is shown again: it stands still with nothing changed, and goes on from where it was with something changed
  busy   the kit's own moves: what is tapped again before they end, a row that goes, a page pulled back by the finger, and how often a page is fitted afresh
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
      out[s] = [(m.m41 + (after ? parseFloat(c.left) || 0 : 0)) / (e.offsetWidth || 1), // (the kit's switch goes by its two edges)
        m.m42 / (e.offsetHeight || 1), m.a, +c.opacity, g].map((x) => Math.round(x * 1000) / 1000);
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
SETTINGS, LEAVE = ['.mn-sheet'], "() => document.querySelector('.pp-head [aria-label=Back]')?.click()"
X = "() => document.querySelector('.k-sheet-head [aria-label=Close]')?.click()"
GEAR = "() => document.querySelector('.hb-gear').click()"
HELD = "() => document.querySelector('.h-ban').dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true }))"
OFF = "() => document.querySelector('.h-hold')?.click()"
CUST = "() => document.querySelector('.hb-change').click()"
CUX = "() => { const all = document.querySelectorAll('.cu .cu-round[aria-label=Close]'); all[all.length - 1]?.click(); }"
OLD = """@keyframes old-in { from { transform: translateY(100%); } } @keyframes old-out { from { transform: none; } to { transform: translateY(100%); } }
.cu-sheet { animation: old-in 420ms !important; transition: none !important; } .cu.is-out .cu-sheet { animation: old-out 280ms forwards !important; }"""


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
        case(p, 'an app\'s settings' + n, GEAR, LEAVE, SETTINGS, calm=calm)
        behind(p, GEAR, LEAVE, '.hb-gear', 'an app\'s settings' + n)
        case(p, 'Customise' + n, CUST, CUX, ['.cu-sheet'], calm=calm)
        for e in s.errors: no('ours' + n + ': ' + e)
        s.ctx.close()
        s = library(b, calm)
        p = s.p
        case(p, 'a held card' + n, HELD, OFF, ['.h-hold', '.h-hold-act', '.h-hold-act:last-child', '.h-hold-facts'], calm=calm)
        for e in s.errors: no('ours' + n + ': ' + e)
        s.ctx.close()


FIRST = r"""async ([act, sel, ms = 700]) => { // where it is in its first picture and how far it has got a little later: of its own height, how dark behind it, and how see-through
  const all = () => { const l = document.querySelectorAll(sel), e = l[l.length - 1]; if (!e) return null; const r = e.getBoundingClientRect(), m = new DOMMatrix(getComputedStyle(e).transform === 'none' ? '' : getComputedStyle(e).transform);
    const w = [...document.querySelectorAll('.k-sheet-wrap')].map((x) => +getComputedStyle(x, '::before').opacity), b = e.querySelector('.k-slab.is-acc'), i = e.querySelector('.mn-art');
    return { off: Math.max(Math.abs(m.m42) / (r.height || 1), Math.abs(m.m41) / (r.width || 1)), dark: w.reduce((n, x) => n + x, 0), wraps: w.length, seen: +getComputedStyle(e).opacity, ready: b ? getComputedStyle(b).backgroundColor : null, art: i ? i.complete && i.naturalWidth > 0 : null }; };
  const seen = []; (0, eval)('(' + act + ')')(); await H.raf(); const t = performance.now(); while (performance.now() - t < ms) { const x = all(); if (x) seen.push(x); await H.raf(); } return seen; }"""
PRESS = "() => [...document.querySelectorAll('.h-hold-act, .mn-sheet button, .k-sheet-wrap:not(.is-out) button')].filter((e) => e.textContent.includes(%r) || e.getAttribute('aria-label') === %r).pop().click()"


def comes(p, name, act, sel='.k-sheet', after=False):
    """It sets out from its first place, and after another sheet the page behind stays as dark as it was."""
    seen = p.evaluate(FIRST, [act, sel])
    p.wait_for_timeout(300)  # timing: it stands
    if not seen: return no(f'come: {name}: it never came')
    # Where it ends is looked at again once it stands: 0.7 of a second is not always enough for the cloud's WebKit (31 December 2026: a card still at 0.97).
    a, z = seen[0], ((p.evaluate(FIRST, ['() => {}', sel, 50]) or seen) if seen[-1]['off'] > 0.01 or seen[-1]['seen'] < 0.99 else seen)[-1]
    if (a['seen'] if sel == '.h-hold' else min(a['seen'], 1 - a['off'])) > (0.35 if ENGINE == 'chromium' else 0.9):  # the cloud's WebKit is slow to a first picture; the fault was a sheet all there in it
        no(f'come: {name}: it is there in its first picture and does not come: {a}')
    if z['off'] > 0.01 or z['seen'] < 0.99: no(f'come: {name}: it does not get there: {z}')
    if after and not all(0.98 < x['dark'] < 1.02 for x in seen): no(f'come: {name}: the page behind goes from {min(x["dark"] for x in seen):.2f} to {max(x["dark"] for x in seen):.2f} of its darkness between two sheets')
    if a['ready'] != z['ready']: no(f'come: {name}: its button comes in another colour ({a["ready"]}) and turns on the way ({z["ready"]})')
    return a


def part_come(pw, b):
    """30 December 2026, filmed picture by picture: half our sheets did not move at all when they came, because the page had been drawn up with them in place
    before they were put at their first one."""
    s = library(b)
    p = s.p
    p.evaluate(READ)
    comes(p, 'a held card', HELD, '.h-hold')
    comes(p, 'Rename', PRESS % ('Rename', 'Rename'))
    p.evaluate(X); p.wait_for_timeout(500)  # timing: it has gone
    for e in s.errors: no('come: ' + e)
    s.ctx.close()
    s = inside(b)
    p = s.p
    p.evaluate(READ)
    p.wait_for_timeout(1500)  # timing: the drawing of its menu is fetched a moment after the app has landed
    a = comes(p, 'its settings', GEAR, '.mn-sheet')
    if a and a['art'] is not True: no('come: its settings: the drawing is not in it in its first picture')
    comes(p, 'Report over them', PRESS % ('Report this app', 'Report this app'))
    comes(p, 'their own words after Report', PRESS % ('Something else', 'Something else'), after=True)
    p.evaluate(X); p.wait_for_timeout(500)  # timing: it has gone
    comes(p, 'Remove over them', PRESS % ('Remove this app', 'Remove this app'))
    p.evaluate(X); p.wait_for_timeout(500)  # timing: it has gone
    # pulled down by its head: the dark lightens with it, and is all there again when it is let go of
    p.evaluate(PRESS % ('Report this app', 'Report this app')); p.wait_for_timeout(700)  # timing: it stands
    r = p.evaluate("""async () => { const h = document.querySelector('.k-sheet-head'), s = document.querySelector('.k-sheet'), q = h.getBoundingClientRect(), ev = (t, y) => h.dispatchEvent(new PointerEvent(t, { bubbles: true, cancelable: true, pointerId: 7, isPrimary: true, pointerType: 'touch', clientX: q.left + 60, clientY: q.top + 12 + y })), d = () => +getComputedStyle(document.querySelector('.k-sheet-wrap'), '::before').opacity;
      const o = [d()]; ev('pointerdown', 0); await H.raf(); o.push(d()); ev('pointermove', s.offsetHeight * 0.4); await H.raf(); o.push(d()); await H.wait(150); ev('pointerup', s.offsetHeight * 0.4); await H.raf(); o.push(d()); await H.wait(900); o.push(d()); return o; }""")
    if abs(r[1] - 1) > 0.02 or abs(r[2] - 0.6) > 0.03 or r[3] < r[2] - 0.02 or r[3] > r[2] + 0.35 or r[4] != 1: no(f'come: pulled down four tenths and let go, the dark behind is {r}, not 1, 1, 0.6, on from there, 1')
    p.evaluate(X); p.wait_for_timeout(500)  # timing: it has gone
    p.evaluate(LEAVE); p.wait_for_timeout(600)  # timing: it has gone
    # Customise: up from under the screen, taller by a line without a leap, and gone in the time of every sheet with the whole app under it
    comes(p, 'Customise', CUST, '.cu-sheet')
    p.wait_for_timeout(300)  # timing: the app has taken the room over it
    for what, act in (('begins', 'focus'), ('ends', 'blur')):
        leap = p.evaluate("""async (act) => { const y = () => document.querySelector('.cu-sheet').getBoundingClientRect().top, was = y(), high = document.querySelector('.cu-sheet').offsetHeight, t = performance.now(); document.querySelector('.cu textarea')[act]();
          while (document.querySelector('.cu-sheet').offsetHeight === high && performance.now() - t < 1500) await new Promise((ok) => { new MutationObserver((_, o) => (o.disconnect(), ok())).observe(document.querySelector('.cu'), { childList: true, subtree: true }); setTimeout(ok, 400); });
          H.hold(['.cu-sheet'], 0); const now = y(); H.go(['.cu-sheet']); await H.wait(1300); return [was, now, high, document.querySelector('.cu-sheet').offsetHeight]; }""", act)
        if leap[2] == leap[3]: no(f'come: Customise, the typing {what}: its height stays, so nothing was tried')
        if abs(leap[1] - leap[0]) > 6: no(f'come: Customise, the typing {what}: its head leaps from {leap[0]:.0f} to {leap[1]:.0f}')
    r = p.evaluate("""async (x) => { const whole = () => Math.round(document.querySelector('#app').getBoundingClientRect().bottom - document.querySelector('.ap-frame').getBoundingClientRect().bottom); (0, eval)('(' + x + ')')(); const t = performance.now(); let app = 0, bar = 0, gone = 0;
      while (performance.now() - t < 1500 && !gone) { await H.raf(); const n = performance.now() - t; if (!app && whole() < 2) app = n; if (!bar && +getComputedStyle(document.querySelector('.hb-cap')).opacity > 0) bar = n; if (!document.querySelector('.cu')) gone = n; } return [app, bar, gone].map(Math.round); }""", CUX)
    if not r[2] or r[0] > r[2] - 60 or r[1] > r[2] - 60 or not r[0] or not r[1]: no(f'come: Customise goes: the app is whole after {r[0]} ms, its buttons back after {r[1]}, the sheet gone after {r[2]}: the first two belong under it on its way')
    if r[2] > 560: no(f'come: Customise takes {r[2]} ms to go, and every other sheet 280')
    # Pulled by its head like every other sheet (2 January 2027: a finger drew at it on the film of a walk, and nothing moved)
    p.evaluate("(o) => { (0, eval)('(' + o + ')')(); }", CUST); p.wait_for_timeout(900)  # timing: it stands
    r = p.evaluate("""async () => { const h = document.querySelector('.cu-head'), s = document.querySelector('.cu-sheet'), q = h.getBoundingClientRect(), t = s.offsetHeight, top = s.getBoundingClientRect().top, ev = (k, y) => h.dispatchEvent(new PointerEvent(k, { bubbles: true, cancelable: true, pointerId: 7, isPrimary: true, pointerType: 'touch', clientX: q.left + q.width / 2, clientY: q.top + 20 + y })), y = () => { const e = document.querySelector('.cu-sheet'); return e ? +((e.getBoundingClientRect().top - top) / t).toFixed(3) : 9; }, low = () => Math.round(document.querySelector('#app').getBoundingClientRect().bottom - document.querySelector('.ap-frame').getBoundingClientRect().bottom);
      const o = []; ev('pointerdown', 0); ev('pointermove', t * 0.3); await H.raf(); o.push(y()); await H.wait(150); const whole = [low()]; ev('pointerup', t * 0.3); await H.wait(900); o.push(y()); whole.push(low());
      ev('pointerdown', 0); ev('pointermove', t * 0.7); await H.raf(); o.push(y()); await H.wait(150); ev('pointerup', t * 0.7); let least = 9; const w = performance.now(); while (performance.now() - w < 700) { await H.raf(); least = Math.min(least, y()); } o.push(least, y()); return [o, whole]; }""")
    r, whole = r
    if whole[0] > 2 or whole[1] < 50: no(f'come: Customise pulled down: the app ends {whole[0]} points over the foot of the screen while it is drawn away (white under it), and {whole[1]} once it is back')
    if abs(r[0] - 0.3) > 0.02 or abs(r[1]) > 0.01 or abs(r[2] - 0.7) > 0.02 or r[3] < 0.68 or r[4] != 9: no(f'come: Customise pulled down by its head: {r}, not 0.3 and back to 0, then 0.7, on down from there and gone')
    for e in s.errors: no('come: ' + e)
    s.ctx.close()
    print('  each sheet from its first place, one after another, pulled, typed in and gone', flush=True)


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
    read = lambda f: open(os.path.join(ROOT, os.environ.get('KITV', 'kit/v1'), f)).read()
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


BUSY = r"""
window.B = {
  rows(n) { return Array.from({ length: n }, (_, i) => `<div class="ui-swipe" data-r="${i}"><button class="ui-swipe-act" type="button">Delete</button><div class="ui-swipe-row"><div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Row ${i}</span></span></div></div></div>`); },
  list(have) { const s = document.querySelector('#one .ui-scroll'); s.innerHTML = '<h1 class="ui-title1">Rows</h1><div class="ui-list">' + have.map((i) => B.rows(9)[i]).join('') + '</div><p id="after">After</p>';
    s.querySelectorAll('.ui-swipe').forEach((w) => UI.swipeRow(w, () => { const was = have.slice(), i = +w.dataset.r; have = have.filter((x) => x !== i); B.list(have); UI.toast('Gone', { undo: () => B.list(was) }); })); },
  top: (q) => document.querySelector(q).getBoundingClientRect().top,
  finger(type, x, y = 300) { const at = { identifier: 1, target: document.body, clientX: x, clientY: y, pageX: x, pageY: y }, up = type === 'touchend'; let ev;
    try { const t = new Touch(at); ev = new TouchEvent(type, { bubbles: true, cancelable: true, touches: up ? [] : [t], changedTouches: [t] }); }
    catch (e) { ev = new Event(type, { bubbles: true, cancelable: true }); Object.defineProperties(ev, { touches: { value: up ? [] : [at] }, changedTouches: { value: [at] } }); } // the iPhone's engine off a phone makes no touches of its own
    document.body.dispatchEvent(ev); },
};"""


def part_busy(pw, b):
    """30 December 2026, the kit's moves filmed picture by picture: each of these leapt, blinked, was lost or was done twice."""
    p = kit_page(b, False)
    p.evaluate(READ)
    p.evaluate(BUSY)
    got = p.evaluate("""async () => { const o = {}, q = (s) => document.querySelector(s);
      // opened, gone back, opened, gone back within half a second: the page that leaves is there until it has left
      UI.push('two'); await H.wait(500); UI.pop(); await H.wait(150); UI.push('two'); await H.wait(150); UI.pop(); const from = performance.now(); o.early = 0;
      while (performance.now() - from < 330) { await H.raf(); const r = q('#two').getBoundingClientRect(); if (performance.now() - from < 330 && (q('#two').hidden || !r.width)) { o.early = Math.round(performance.now() - from); break; } }
      await H.wait(500);
      // the same for a sheet
      UI.sheet('sh'); await H.wait(500); UI.close(); await H.wait(150); UI.sheet('sh'); await H.wait(300); UI.close(); const f2 = performance.now(); o.sheet = 0;
      while (performance.now() - f2 < 200) { await H.raf(); if (performance.now() - f2 < 200 && q('#sh').hidden) { o.sheet = Math.round(performance.now() - f2); break; } }
      await H.wait(600);
      // a second tap on a button of a sheet that is going
      const bt = document.createElement('button'); bt.textContent = 'Save'; bt.style.cssText = 'display:block;width:100%;height:60px'; q('#sh').prepend(bt); o.saves = 0; bt.onclick = () => { o.saves++; UI.close(); };
      UI.sheet('sh'); await H.wait(600); const r = bt.getBoundingClientRect(); for (let i = 0; i < 2; i++) { document.elementFromPoint(r.x + r.width / 2, r.y + 30).click(); } await H.wait(500); bt.remove();
      return o; }""")
    if got['early']: no(f'busy: opened again and closed again, the page is gone {got["early"]} ms after the last tap, still on its way')
    if got['sheet']: no(f'busy: the same with a sheet: gone after {got["sheet"]} ms')
    if got['saves'] != 1: no(f'busy: two quick taps on Save count {got["saves"]} times')
    # a tab, and back before it is there: what can be seen of the one that comes back never falls
    tab = p.evaluate("""async () => { const seen = () => { const s = [...document.querySelectorAll('.ui-screen')].filter((e) => e.getClientRects().length).map((e) => [+getComputedStyle(e).zIndex || 0, e.id, +getComputedStyle(e).opacity]).sort((a, b) => b[0] - a[0]); let left = 1, v = {}; for (const [, id, o] of s) { v[id] = left * o; left *= 1 - o; } return v; };
      UI.show('one'); await H.wait(500); UI.show('two'); let v; do { await H.raf(); v = seen(); } while (!(v.two > 0.15)); const was = v.one; UI.show('one'); const now = seen(); let low = 9; const t = performance.now(); while (performance.now() - t < 420) { await H.raf(); const x = seen(); low = Math.min(low, (x.one || 0) + (x.two || 0)); } return { was, now: now.one, low, end: seen().one }; }""")
    if tab['now'] < tab['was'] - 0.08 or tab['low'] < 0.99 or tab['end'] != 1: no(f'busy: a tab and back again half way: the page that comes back goes from {tab["was"]:.2f} to {tab["now"]:.2f} of it to be seen, the least there is {tab["low"]:.2f}')
    # a figure and a ring that are tapped on twice
    p.evaluate("() => { document.querySelector('#one .ui-scroll').innerHTML = '<div class=\"ui-ring\" id=\"r1\"><div>x</div></div><b id=\"n1\" data-n=\"0\">0</b><div id=\"b1\"></div>'; }")
    fig = p.evaluate("""async () => { const n = document.getElementById('n1'), full = () => { const b = document.querySelector('#r1 .bar'); return 1 - parseFloat(getComputedStyle(b).strokeDashoffset) / parseFloat(b.getAttribute('stroke-dasharray')); };
      const top = () => { const i = document.querySelector('#b1 .ui-bars-col > i'), c = i.parentElement.getBoundingClientRect(); return (c.bottom - Math.min(c.bottom, i.getBoundingClientRect().top)) / c.height; };
      const bars = (v) => UI.bars(document.getElementById('b1'), { items: [{ label: 'a', v }, { label: 'b', v: 100 }] });
      UI.ring(document.getElementById('r1'), 0); bars(0); await H.wait(100); UI.ring(document.getElementById('r1'), 1); UI.count(n, 1000); bars(80); await H.raf(); await H.raf(); await H.raf(); await H.raf(); const low = top();
      const kinds = document.getAnimations().filter((a) => a.effect.target.matches('.ui-bars-col > i')).map((a) => a.transitionProperty); while (full() < 0.3) await H.raf();
      const a = [full(), +n.textContent / 1000, top()]; UI.ring(document.getElementById('r1'), 0.98); UI.count(n, 1100); bars(78); const b1 = full(); await H.raf(); const c = [b1, +n.textContent / 1000, top()]; await H.wait(900); return { a, c, low, kinds: [...new Set(kinds)], end: [full(), n.textContent, top()] }; }""")
    for i, what in enumerate(('a ring', 'a figure', 'a bar')):
        if abs(fig['c'][i] - fig['a'][i]) > 0.22: no(f'busy: {what} drawn again on its way leaps from {fig["a"][i]:.2f} to {fig["c"][i]:.2f}')
    if fig['kinds'] != ['transform'] or fig['low'] > 0.6: no(f'busy: a bar grows by {fig["kinds"]} from {fig["low"]:.2f}, and not by its place alone')
    if abs(fig['end'][0] - 0.98) > 0.01 or fig['end'][1] != '1100' or abs(fig['end'][2] - 78 / 112) > 0.02: no(f'busy: they end at {fig["end"]}')
    # a row that goes, and Undo: what is under it starts from where it stood
    row = p.evaluate("""async () => { B.list([0, 1, 2, 3, 4]); await H.wait(200); const t = (i) => B.top(`[data-r="${i}"]`), was = [t(0), t(2), B.top('#after')]; document.querySelector('[data-r="1"] .ui-swipe-act').click();
      const at = [t(0), t(2), B.top('#after')]; await H.wait(500); const end = [t(0), t(2)], b = document.querySelector('.ui-toast button'); b.click(); const back = [t(0), t(2)]; await H.wait(500); return { was, at, end, back, done: [t(0), t(2), B.top('#after')] }; }""")
    if any(abs(x - y) > 1 for x, y in zip(row['was'], row['at'])): no(f'busy: a row goes and the rest leaps: {row["was"]} then {row["at"]}')
    if row['was'][1] - row['end'][1] < 30: no(f'busy: the place of a row that went stays empty: {row}')
    if any(abs(x - y) > 1 for x, y in zip(row['end'], row['back'])) or row['done'] != row['was']: no(f'busy: Undo, and the rest leaps: {row["end"]} then {row["back"]}, ending {row["done"]}')
    # the only row of its day: its heading and its box go too, and the next day moves up whole
    day = p.evaluate("""async () => { const s = document.querySelector('#one .ui-scroll'), draw = (l) => { s.innerHTML = l.map((d) => `<div class="day" id="d${d}"><p>Day ${d}</p><div class="ui-list">${B.rows(9)[d]}</div></div>`).join(''); s.querySelectorAll('.ui-swipe').forEach((w) => UI.swipeRow(w, () => { const l2 = l.filter((x) => x !== +w.dataset.r); draw(l2); UI.toast('Gone', { undo: () => draw(l) }); })); };
      draw([1, 2, 3]); await H.wait(100); const t = () => [B.top('#d2 p'), B.top('#d2 .ui-list'), B.top('#d2 .ui-row'), B.top('#d3 p')], was = t(); document.querySelector('[data-r="1"] .ui-swipe-act').click(); const at = t(); await H.wait(500); const end = t(); document.querySelector('.ui-toast button').click(); const back = t(); document.querySelectorAll('#d1 p').forEach((e) => { e.style.color = '#6b6b70'; }); await H.wait(500); return { was, at, end, back, grey: getComputedStyle(document.querySelector('#d1 p')).color }; }""")
    if any(abs(x - y) > 1.5 for x, y in zip(day['was'] + day['end'], day['at'] + day['back'])): no(f'busy: the only row of a day goes, and the next day comes up in pieces: {day}')
    if day['grey'] != 'rgb(107, 107, 112)': no(f'busy: Undo, and the words that fade in again are given another colour half way: {day["grey"]}')
    # a message swiped away takes no newer one with it
    p.evaluate("() => UI.toast('First', { ms: 9000 })")
    p.wait_for_timeout(500)  # timing: it has come up
    box = p.locator('.ui-toast').bounding_box()
    p.mouse.move(box['x'] + 60, box['y'] + 20); p.mouse.down(); p.mouse.move(box['x'] + 160, box['y'] + 20, steps=4); p.mouse.move(box['x'] + 260, box['y'] + 20, steps=3); p.mouse.up()
    if not p.evaluate("async () => { UI.toast('Second', { ms: 9000 }); await H.wait(600); const t = document.querySelector('.ui-toast'); return t.classList.contains('is-open') && t.textContent.startsWith('Second'); }"): no('busy: a message swiped away took the next one with it')
    # the finger on the edge: the page goes on at its speed, and the one beneath lightens with it
    edge = p.evaluate(r"""async () => { UI.push('two'); await H.wait(600); const x = () => document.querySelector('#two').getBoundingClientRect().left, lit = () => +/[\d.]+/.exec(getComputedStyle(document.querySelector('#one')).filter)?.[0]; const dim = lit();
      B.finger('touchstart', 6); let at = 6; for (let i = 0; i < 6; i++) { await H.wait(16); at += 24; B.finger('touchmove', at); } const l = lit(), a = x(); B.finger('touchend', at); await H.raf(); const run = document.querySelector('#two').getAnimations()[0] || await H.raf() || document.querySelector('#two').getAnimations()[0];
      const how = run && run.effect.getTiming(); await H.wait(500); return { dim, l, a, ms: how && how.duration, easing: how && how.easing, top: UI.top() }; }""")
    if edge['top'] != 'one' or edge['ms'] != 300: no(f'busy: pulled back by the edge at 1.4 points a millisecond it does not go on at that speed: {edge}')
    if not edge['l'] > edge['dim'] + 0.01: no(f'busy: the page beneath stays dark while the finger pulls: {edge}')
    # how often a page is fitted afresh: for a tab, a page or a figure that counts once, for a sheet that comes up twice (on its way and at rest)
    p.close()
    p = kit_page(b, False)
    fits = p.evaluate("""async () => { let n = 0; const q = Document.prototype.querySelectorAll; Document.prototype.querySelectorAll = function (s) { if (s === '[data-kit-tapfit]') n++; return q.call(this, s); }; const wait = (ms) => new Promise((ok) => setTimeout(ok, ms)), of = async (f) => { n = 0; f(); await wait(1000); return n; };
      const o = {}; o.tab = await of(() => UI.show('two')); o.push = await of(() => UI.push('one')); o.pop = await of(() => UI.pop()); const e = document.createElement('b'); e.textContent = '0'; document.querySelector('#two .ui-scroll').appendChild(e); await wait(300); o.count = await of(() => UI.count(e, 900)); o.sheet = await of(() => UI.sheet('sh')); o.close = await of(() => UI.close()); Document.prototype.querySelectorAll = q; return o; }""")
    if any(v > (2 if k == 'sheet' else 1) for k, v in fits.items()): no(f'busy: the page is fitted afresh again and again for one move: {fits}')
    # and that once is right: a small button of the new tab is given its room, whatever the tab that is leaving has in that place; a small title that is fading in keeps its colour
    fit = p.evaluate("""async () => { const w = (ms) => new Promise((ok) => setTimeout(ok, ms)), put = (id, top) => { document.querySelector(id + ' .ui-scroll').innerHTML = '<div style="height:' + top + 'px"></div><button class="see" style="font:15px/20px sans-serif">See all of it</button>'; };
      UI.show('one'); put('#one', 130); put('#two', 100); await w(700); UI.show('two'); await w(900); const h = document.querySelector('#two .see').getBoundingClientRect().height; UI.show('one'); document.querySelector('#two .ui-navbtn').classList.add('back'); await w(700); UI.push('two'); await w(900);
      const t = document.querySelector('#two .ui-nav-title'); return { h, shown: getComputedStyle(t).opacity, title: getComputedStyle(t).color, ink: getComputedStyle(document.body).color }; }""")
    if fit['h'] < 43.5: no(f'busy: a small button on a tab is {fit["h"]:.0f} points high for a finger: the tab that was leaving stood in its way')
    if fit['shown'] == '1' and fit['title'] != fit['ink']: no(f'busy: a title that fades in is given another colour half way: {fit}')
    if fit['shown'] != '1': no(f'busy: the title is not there: {fit}')
    p.context.close()
    c = kit_page(b, True)  # Reduce Motion: a ring and a bar simply stand there
    still = c.evaluate("""async () => { document.querySelector('#one .ui-scroll').innerHTML = '<div class="ui-ring" id="r1"></div><div id="b1"></div>'; UI.ring(document.getElementById('r1'), 0.6); UI.bars(document.getElementById('b1'), { items: [{ label: 'a', v: 3 }] }); await new Promise((r) => setTimeout(r, 60)); return document.getAnimations().filter((a) => a.effect.target.closest('#r1, #b1') && a.effect.getComputedTiming().duration > 1).length; }""")
    if still: no(f'busy: with less motion a ring or a bar still grows ({still})')
    c.context.close()
    print(f'  tapped again, a row gone, the edge, a page fitted {fits}', flush=True)


def part_plant(pw, b):
    global bad
    keep, found = bad, []
    for which in ('ours', 'kit'):
        bad = []
        if which == 'ours':
            s = inside(b)
            s.p.add_style_tag(content=OLD)
            case(s.p, 'planted', CUST, CUX, ['.cu-sheet'])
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
    parts = ARGS or ['ours', 'come', 'kit', 'again', 'busy', 'plant']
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
