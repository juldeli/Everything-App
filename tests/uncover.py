#!/usr/bin/env python3
"""The wait where their app stands over a sheet (everybody's, Julian's pick of 23 December 2026; way 2 here), and the one he did not pick, where a drawing
of their page becomes the page (?wait=1): src/pieces/Uncover.tsx, in the real
built app with our server stood in for. What the AI writes is fed to the page by the test, a piece at a time, so it is known at every
moment what has really come: neither the number nor the words may say anything else. Screens and sheets move, as they do on a phone.

  python3 tests/uncover.py                       everything (needs a build in dist/, or DIST=...; about eight minutes)
  python3 tests/uncover.py --only=number,draw    only these parts:
      off       without a switch the wait is this one, way 2, for everybody; ?wait=0 is the one there was, and nothing of this is fetched
      number    it says what has come (lib/percent.ts, worked out beside it), never goes back, never says 98 or 99, and the line lies as
                far down as it says; in a silence it stands and nothing at all is drawn; 95, 97 and 100 when they are true
      words     one line, of what has really gone in, no two changes closer than a second and a half, and each fact once
      draw      under the line lies a drawing of the same page, over it the finished one, and the line is what parts them; no ball, no cover,
                nothing over the page and nothing that a finger changes
      cuts      the page begins at its first content and ends between two of its parts, in three apps on two phones; the sheet is as tall as
                what is in it, from the first letter to the last, and says what they answered in their own words
      lit       a part that is in lights up once, where its own words are on the page, and never most of the page
      end       the page grows until it is the app: never blank, no second title, no confetti, nothing past its place on the way
      cases     no signal, written again, a fault put right, one of our own with and without extras, a description, a long wait for
                answers, a phone that is put away and one whose page is gone, turned down, left in the middle
      facts     how long it usually is, and that it can be left, only when they are so
      calm      with less motion the line and the number move and nothing else
      voice     VoiceOver hears each tenth and no letter; the way out is there
      looks     both, light and dark, at 375x667 and 402x874: the laws of layout, nothing cut, contrast (--pictures=DIR keeps them)
      iphone    the iPhone app has it too, with no switch and no other way (IOS=)
  python3 tests/uncover.py --engine=webkit       in the iPhone's own engine
  python3 tests/uncover.py --film=DIR --way=1    a film of a whole build, for the deck"""
from shares import mine
import asking
import json, os, pathlib, re, subprocess, sys, time, traceback

os.environ.setdefault('PORT', '9524')
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import feel as F
from feel import MUST, PROOF, S, code_of, feed, fault, say, to_wait
from sheets import PRO, SE

ROOT, OPT, ONLY = S.ROOT, F.OPT, [x for x in F.OPT.get('only', '').split(',') if x]
WEBKIT = S.ENGINE == 'webkit'
FACTS = ['Usually under 4 minutes', 'You can leave. We keep making it.']
SAYS = ['Waiting for your connection', 'Putting one thing right', 'Drawing its look', 'Checking every button', 'Opening it']

# What is on the screen, at every frame it is asked for.
LOOK = """() => { if (window !== top) return;
  const box = (e) => { const r = e.getBoundingClientRect(); return [r.x, r.y, r.width, r.height].map((x) => Math.round(x * 100) / 100); };
  window.__un = () => { const over = document.querySelector('.un-over'), in_ = over || document, w = (over ? null : document.querySelector('.jn-waiting')) || over; if (!w) return null;
    const n = w.querySelector('.un-n number-flow'), s = document.querySelector('.jn-waiting .un-stage'), l = document.querySelector('.jn-waiting .un-line');
    const t = [...document.querySelectorAll('.jn-waiting:not(.un-over *) .un-text')].pop();
    return { n: n ? n.value : null, h: s ? s.clientHeight : 0, w: s ? s.clientWidth : 0, line: l && s ? l.getBoundingClientRect().y + 2 - s.getBoundingClientRect().y : null, words: t ? t.textContent : '' }; };
  window.__log = []; let was = '';
  const watch = () => { const f = (window.__feeds || []).filter((x) => ['code', 'edit', 'plan'].includes(x.kind)).pop(), u = __un(), over = document.querySelector('.un-over'), grow = document.querySelector('.un-grow'), app = document.querySelector('.ap-frame');
    const now = { n: u && u.n, words: u && u.words, chars: f ? f.text.length : 0, done: !!(f && f.over), at: location.hash.slice(2, 4), up: !!(app && app.classList.contains('is-loaded')), over: over ? +getComputedStyle(over).opacity : -1, grow: grow && over ? box(grow) : null, sheet: over && over.querySelector('.un-front .un-sheet') ? Math.round(over.querySelector('.un-front .un-sheet').getBoundingClientRect().y) : null, un: !!document.querySelector('.un') };
    const k = JSON.stringify(now); if (k !== was) { was = k; __log.push({ t: performance.now(), ...now }); } };
  window.__watch = () => { const go = () => { watch(); window.__raf(go); }; go(); };
  // Frames asked for by the page itself: in a silence there may be none.
  window.__raf = window.requestAnimationFrame.bind(window); window.__asked = 0;
  window.requestAnimationFrame = (f) => { window.__asked++; return window.__raf(f); }; }"""


def phone(b, way=1, k='xmas', more='', size=PRO, hold=('code',), make=None, calm=False, touch=True, dark=False, log=True, room=True, kind=None):
    """One phone at its first screen, with fingers, and with every screen change switched on."""
    real = b.new_context
    b.new_context = lambda **o: real(**{**o, **({'has_touch': True, 'is_mobile': True} if touch else {})})
    try: p = kind(b, size=size, dark=dark, calm=calm, hold=hold, webdriver=False, query=f'?i=t-secret&wait={way}{more}', make=make or {}) if kind else F.xmas(b, k=k, query=f'?i=t-secret&wait={way}{more}', size=size, dark=dark, calm=calm, hold=hold, make=make, webdriver=False)
    finally: b.new_context = real
    p.k = k
    p.page.evaluate(LOOK)
    if room: F.clock_room(p)
    return p


def un(p): return p.page.evaluate('() => window.__un()')
def log(p): return p.page.evaluate('() => window.__log')


def percents(code, cuts):
    """What lib/percent.ts says for these many letters, one after another, as the app asks it."""
    run = "import { Percent } from '" + str(ROOT / 'src/lib/percent.ts') + "'; const { code, cuts } = JSON.parse(await new Promise((r) => { let t = ''; process.stdin.on('data', (d) => (t += d)).on('end', () => r(t)); })); const p = new Percent(); p.at({ design: 1 }); console.log(JSON.stringify(cuts.map((n) => p.at({ code: code.slice(0, n) }))));"
    r = subprocess.run(['node', '--input-type=module', '-e', run], input=json.dumps({'code': code, 'cuts': cuts}), capture_output=True, text=True)
    if r.returncode: raise AssertionError(r.stderr[-300:])
    return json.loads(r.stdout)


def settle(p, js, most=6000, arg=None):
    try: p.page.wait_for_function(js, arg=arg, timeout=most); return True
    except Exception: return False


def finish(p, c=None):
    """The checks pass, and the app opens."""
    if c: c.push(F.CHECKED); c.end()
    p.page.wait_for_function("() => document.querySelector('.ap-frame.is-loaded') && !document.querySelector('.un-over')", timeout=60000)


# ------------------------------------------------------------------------------------------------------------------------------ the parts
def part_off(b):
    for q, new in (('', True), ('&wait=0', False)):
        asked = []
        p = F.xmas(b, query='?i=t-secret' + q, hold=('code',))
        p.page.on('request', lambda r: asked.append(r.url))
        p.page.reload(); p.page.wait_for_selector('#app .scr')
        to_wait(p); f = feed(p); f.push(code_of('xmas')[:9000])
        p.page.wait_for_selector('.jn-waiting .un2' if new else '.jn-waiting .jn-tick')
        if bool(p.page.locator('.un').count()) != new or bool(p.page.locator('.jn-wait').count()) == new: fault('off', f'with "{q}" the wait is not {"the new one" if new else "the one there was"}')
        if bool([u for u in asked if 'ncover' in u]) != new: fault('off', f'with "{q}" the new one was {"not " if new else ""}fetched')
        p.done('off')
    say('off: without a switch everybody has the app over its sheet; with ?wait=0 the wait is the one there was, and nothing of this is fetched')


def part_number(b):
    code = code_of('xmas')
    p = phone(b, hold=('code', 'check'))
    to_wait(p); p.page.wait_for_selector('.un'); f = feed(p)
    p.page.evaluate('() => window.__watch()')
    cuts = [len(code) * i // 16 for i in range(1, 17)]
    want, n = percents(code, cuts), 0
    for i, to in enumerate(cuts):
        f.push(code[n:to]); n = to
        if not settle(p, '(n) => (window.__un() || {}).n === n', 4000, want[i]): fault('number', f'at {to} letters it is {want[i]}, and it says {un(p)["n"]}')
        if i in (2, 9):  # a silence, once the words that were still to be said have been (3 seconds and 1.8): it stands, and nothing is drawn
            p.page.wait_for_timeout(5600)
            p.page.evaluate('() => { window.__asked = 0; }')
            a = un(p); p.page.wait_for_timeout(2500); z = un(p)
            drawn = p.page.evaluate("() => [window.__asked, document.getAnimations().filter((a) => a.playState === 'running').length]")
            if (a['n'], a['line']) != (z['n'], z['line']): fault('number', f'nothing had come and it went from {a["n"]} to {z["n"]}')
            if drawn != [0, 0]: fault('number', f'nothing had come, and {drawn[0]} frames were drawn, {drawn[1]} movements were on')
            if abs(z['line'] - z['h'] * z['n'] / 100) > 1.5: fault('number', f'it says {z["n"]} and the line lies {z["line"]:.0f} down a page of {z["h"]}')
    t = time.time(); f.end()
    c = feed(p, 'check')
    if not settle(p, '() => (window.__un() || {}).n === 95', 4000): fault('number', f'the last letter is in and it says {un(p)["n"]}')
    p.page.wait_for_function("() => { const u = window.__un(); return Math.abs(u.line - u.h * .95) < 1.5; }", timeout=6000)
    p.page.wait_for_timeout(1500)
    if un(p)['n'] != 95: fault('number', f'the checks are not in, and it says {un(p)["n"]}')
    finish(p, c)
    all = [x for x in log(p) if x['n'] is not None]
    ns = [x['n'] for x in all]
    if any(z < a for a, z in zip(ns, ns[1:])): fault('number', f'it went back: {ns}')
    if {98, 99} & set(ns): fault('number', f'it said 98 or 99: {ns}')
    if ns[-1] != 100 or 97 not in ns: fault('number', f'at the end it says {ns[-4:]}')
    early = [x for x in all if x['n'] == 100 and not x['up']]
    if early: fault('number', 'it says 100 and the app is not there yet')
    bare = [x for x in all if x['n'] < 95 and x['done']]
    p.done('number')
    # The rolling figures: the reels may not stop on a wrong one, and they are all of one width.
    p = phone(b, hold=('code',)); to_wait(p); f = feed(p); wide = set()
    for i in (3, 4, 5, 6):
        f.push(code[len(code) * (i - 1) // 9 if i > 3 else 0:len(code) * i // 9]); p.page.wait_for_timeout(1700)
        wide.add(round(p.page.evaluate("() => document.querySelector('.un-n number-flow').getBoundingClientRect().width"), 1))
    if len(wide) > 1: fault('number', f'the number changes its width as it counts: {wide}')
    p.done('number, its width')
    say(f'number: {len(cuts)} times what lib/percent.ts says, from {ns[0]} to 100 and never back; the line lies where it says; nothing is drawn in a silence')


def part_words(b):
    for k in ('xmas', 'sleep'):
        code = code_of(k)
        p = phone(b, k=k); to_wait(p); f = feed(p)
        p.page.evaluate('() => window.__watch()')
        n = 0
        for i in range(1, 31):
            f.push(code[n:len(code) * i // 30]); n = len(code) * i // 30
            p.page.wait_for_timeout(700)
        said, was = [], None
        for x in log(p):
            if x['words'] and x['words'] != was: said.append(x); was = x['words']
        for x in said:
            w = x['words']
            if w in FACTS + SAYS or w.startswith('Making '): continue
            if w not in MUST[k]: fault('words', f'{k}: it says "{w}", which is not on the list'); continue
            if not re.search(PROOF[k].get(w, '\0'), code[:x['chars']], re.I): fault('words', f'{k}: "{w}" is said to be in at {x["chars"]} letters, and not a word of it has come')
        gaps = [round(z['t'] - a['t']) for a, z in zip(said, said[1:])]
        if min(gaps or [9999]) < 1400: fault('words', f'{k}: two changes {min(gaps)} ms from each other')
        parts = [x['words'] for x in said if x['words'] in MUST[k]]
        if len(parts) < 4: fault('words', f'{k}: only {parts} were said')
        twice = [w for w in {x['words'] for x in said} if [x['words'] for x in said].count(w) > 1]
        if twice: fault('words', f'{k}: said twice: {twice}')
        p.done('words, ' + k)
    say(f'words: one line of what has really gone in, {len(parts)} parts in the last of two apps, never closer than {min(gaps)} ms')


THINGS = """([a, z]) => { const out = [], bars = [...document.querySelectorAll('body *')].filter((e) => getComputedStyle(e).position === 'fixed').map((e) => e.getBoundingClientRect()).filter((r) => r.height && r.height < innerHeight / 2);
  const under = (r) => bars.some((q) => q.top < r.bottom && q.bottom > r.top && q.left < r.right && q.right > r.left); /* a row of tabs lies over it, as in the app */
  document.querySelectorAll('body *').forEach((e) => { if (e.ownerSVGElement) return; const own = [...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim()), t = e.tagName.toLowerCase(); if (!own && !/^(svg|img|input|button)$/.test(t)) return;
  const r = e.getBoundingClientRect(), c = getComputedStyle(e); if (r.width < 2 || r.height < 2 || c.visibility === 'hidden' || +c.opacity < .05 || (e.checkVisibility && !e.checkVisibility({ checkOpacity: true, opacityProperty: true })) || r.right <= 0 || r.left >= innerWidth) return; out.push([r.top, r.bottom, own || !!e.placeholder || r.height > 56, (e.textContent || e.placeholder || t).trim().slice(0, 30), under(r), t === 'svg' && r.width >= innerWidth * .85]); });
  return { first: Math.min(...out.filter((x) => x[2] && x[0] >= a - 1).map((x) => x[0])), through: out.filter((x) => x[0] < z - 1.5 && x[1] > z + 1.5 && !x[4] && (!x[5] || x[1] - x[0] < 120)) }; }"""


def part_draw(b):
    code = code_of('xmas')
    p = phone(b); to_wait(p); p.page.wait_for_selector('.un'); f = feed(p); f.push(code[:14000]); p.page.wait_for_timeout(3000)
    if p.page.locator('.un-ball, .un-cover, .un canvas').count(): fault('draw', 'there is a ball or a cover over the page')
    fr = [e.content_frame() for e in p.page.query_selector_all('.un-win iframe')]
    if len(fr) != 2: fault('draw', f'{len(fr)} pages and not a drawing and the finished one')
    at = "() => [...document.querySelectorAll('body *')].filter((e) => !e.ownerSVGElement && !/^(SCRIPT|STYLE)$/.test(e.tagName)).map((e) => { const r = e.getBoundingClientRect(); return [r.x, r.y, r.width, r.height].map(Math.round).join(); }).join(';')"
    if fr[0].evaluate(at) != fr[1].evaluate(at): fault('draw', 'the drawing and the finished page are not the same page: a thing stands somewhere else')
    if [x.evaluate("() => document.documentElement.classList.contains('uw')") for x in fr] != [True, False]: fault('draw', 'the drawing is not under the finished page')
    filled = fr[0].evaluate("() => [...document.querySelectorAll('body *')].filter((e) => { const c = getComputedStyle(e); return e.ownerSVGElement ? c.fill !== 'none' : !['rgba(0, 0, 0, 0)', getComputedStyle(document.body).backgroundColor].includes(c.backgroundColor) || c.backgroundImage !== 'none'; }).length")
    if filled: fault('draw', f'{filled} things in the drawing are filled in')
    u = un(p); clip = p.page.evaluate("() => getComputedStyle(document.querySelector('.un-done')).clipPath")
    m = re.match(r'inset\(\S+ \S+ ([\d.]+)%', clip)
    if not m or abs(100 - float(m[1]) - u['n']) > .6: fault('draw', f'it says {u["n"]} and the finished page is cut at {clip}')
    r = p.page.locator('.un-stage').bounding_box(); a = p.page.screenshot(); p.page.touchscreen.tap(r['x'] + r['width'] / 2, r['y'] + r['height'] * .7); p.page.wait_for_timeout(400)
    if p.page.screenshot() != a: fault('draw', 'a tap on the page changed something')
    p.done('draw')
    say('draw: a drawing of the same page, thing for thing, under the finished one; the line parts them where the number says; nothing lies over the page')


def part_cuts(b):
    seen = []
    for k in ('xmas', 'sleep', 'urge'):
        for size in (PRO, SE):
            for way in (1, 2):
                at, code = f'cuts, {k}, {size[0]}, wait={way}', code_of(k)
                p = phone(b, way, k=k, size=size); to_wait(p); p.page.wait_for_selector('.un'); f = feed(p); f.push(code[:3000]); p.page.wait_for_timeout(2200)
                g = p.page.evaluate("""() => { const s = document.querySelector('.un').style, w = document.querySelector('.un-win').getBoundingClientRect(), e = document.querySelector('.un-sheet'), k = +s.getPropertyValue('--k'); return { a: -parseFloat(s.getPropertyValue('--cut')), h: w.height / k, end: w.bottom, sheet: e && e.getBoundingClientRect().y, foot: e && innerHeight - Math.max(...[...e.querySelectorAll('.un-ans, .un-part')].map((x) => x.getBoundingClientRect().bottom)) }; }""")
                r = p.page.query_selector('.un-done iframe').content_frame().evaluate(THINGS, [g['a'], g['a'] + g['h']])
                if r['first'] - g['a'] > 60: fault(at, f'{r["first"] - g["a"]:.0f} of nothing before the first words')
                if r['through']: fault(at, f'it ends through {[x[3] for x in r["through"]][:3]}')
                if way == 2:
                    if not -1 <= g['sheet'] - g['end'] <= 90: fault(at, f'{g["sheet"] - g["end"]:.0f} between the end of the page and the sheet')
                    if g['foot'] > 60: fault(at, f'{g["foot"]:.0f} of nothing at the foot of the sheet')
                    for i in range(1, 8):
                        f.push(code[3000 + (len(code) - 3000) * (i - 1) // 7:3000 + (len(code) - 3000) * i // 7]); p.page.wait_for_timeout(450)
                        y = p.page.evaluate("() => document.querySelector('.un-sheet').getBoundingClientRect().y")
                        if abs(y - g['sheet']) > .6: fault(at, f'the sheet moved from {g["sheet"]:.0f} to {y:.0f} as parts went in'); break
                    said = p.page.locator('.un-ans li').all_inner_texts()
                    if k == 'xmas' and not said: fault(at, 'nothing they answered is on it')
                seen.append(round(g['h']))
                p.done(at)
    say(f'cuts: {len(seen)} screens of three apps begin at their first content and end between two parts; the sheet is as tall as what is in it and never moves')


def part_lit(b):
    code, seen = code_of('xmas'), []
    for way in (1, 2):
        p = phone(b, way); to_wait(p); p.page.wait_for_selector('.un'); p.page.wait_for_selector('.un-win iframe'); f = feed(p); p.page.wait_for_timeout(1500)
        p.page.evaluate("""() => { window.__lits = []; new MutationObserver((l) => l.forEach((m) => m.addedNodes.forEach((n) => n.classList && n.classList.contains('un-lit') && __lits.push([n.offsetLeft, n.offsetTop, n.offsetWidth, n.offsetHeight])))).observe(document.querySelector('.un-top'), { childList: true }); }""")
        n = 0
        for i in range(1, 13):
            f.push(code[n:len(code) * i // 12]); n = len(code) * i // 12
            p.page.wait_for_timeout(900)
        lits = p.page.evaluate('() => __lits')
        if not lits: fault('lit', 'no place on the page lit up')
        k, cut, wide, t, z = p.page.evaluate("() => { const s = document.querySelector('.un').style, w = document.querySelector('.un-win'); return [...['--k', '--cut'].map((x) => parseFloat(s.getPropertyValue(x))), w.offsetWidth, w.offsetTop, w.offsetTop + w.offsetHeight]; }")
        fr = p.page.query_selector('.un-done iframe').content_frame()
        for x, y, w, h in lits:
            if x < 0 or y < t - 1 or x + w > wide + 1 or y + h > z + 1: fault('lit', f'a light past the page, wait={way}: {[x, y, w, h]}')
            if h > (z - t) * .42: fault('lit', f'a light round most of the page, wait={way}: {[x, y, w, h]}')
            # What stands there: words, or what a drawn button or an empty box is called.
            words = fr.evaluate("([x, y, w, h]) => [...document.body.querySelectorAll('*')].filter((e) => { const r = e.getBoundingClientRect(), q = Math.min(r.right, x + w) - Math.max(r.left, x), v = Math.min(r.bottom, y + h) - Math.max(r.top, y); return r.width && q > r.width / 2 && v > r.height / 2; }).map((e) => [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.data).join(' ') + ' ' + (e.getAttribute('aria-label') || '') + (e.getAttribute('placeholder') || '')).join(' ')", [x / k, (y - t) / k - cut, w / k, h / k])
            if not words.strip(): fault('lit', f'a light where there is nothing on the page: {[x, y, w, h]}')
        p.page.wait_for_timeout(2200)
        if p.page.evaluate("() => { const e = document.querySelector('.un-lit'); return e ? +getComputedStyle(e).opacity : 0; }") > .02: fault('lit', 'a light stays on')
        if len(lits) > 11: fault('lit', f'{len(lits)} lights for the parts of one app')
        p.done('lit'); seen.append(len(lits))
    say(f'lit: {seen[0]} parts lit up once in the first, {seen[1]} over the sheet, each where it is on the page, and went out')


def part_end(b):
    for way in (1, 2):
        code, name = code_of('xmas'), f'end, {way}'
        p = phone(b, way, hold=('code', 'check')); to_wait(p); p.page.wait_for_selector('.un'); f = feed(p); f.push(code); f.end()
        c = feed(p, 'check'); p.page.wait_for_timeout(1500)
        p.page.evaluate("() => { window.__log = []; window.__watch(); }")
        c.push(F.CHECKED); c.end()
        settle(p, "() => { const w = document.querySelector('.un-over .bx-w'); return w && +getComputedStyle(w).opacity > .9; }", 60000)
        boxed = p.page.evaluate("() => (document.querySelector('.un-over .bx-w') || {}).textContent || ''")
        finish(p)
        all = log(p)
        gone = next((x for x in all if x['at'] == 't/'), None)
        if not gone or gone['over'] < .99: fault(name, f'the screens changed in the open: {gone}')
        for x in all:
            if x['at'] == 't/' and not x['up'] and x['over'] < .99: fault(name, f'the app is not there and nothing is over it: {x}'); break
        grow = [x for x in all if x['grow'] and x['up']]
        place = p.page.evaluate("() => { const r = document.querySelector('.ap-frame').getBoundingClientRect(); return [r.x, r.y, r.width, r.height]; }")
        last = grow[-1]['grow'] if grow else [0] * 4
        if any(abs(a - z) > 1 for a, z in zip(place, last)): fault(name, f'the page ends at {last}, and the app is at {place}')
        # A box opens and the app rises out of it (25 December 2026): from there it only grows.
        if any(x['at'] == 't/' for x in all) and not boxed: fault(name, 'the box did not open')
        if boxed and 'Christmas' not in boxed: fault(name, f'the box says "{boxed}"')
        if grow:
            low = min(range(len(grow)), key=lambda i: grow[i]['grow'][2], default=0)
            grow = [x for x in grow[low:] if x['grow'][2] > place[2] * .36]
            wide = [x['grow'][2] for x in grow]
            if any(z < a - .05 for a, z in zip(wide, wide[1:])) or max(wide) > place[2] + .1: fault(name, 'the page does not only grow: it went past its place, or back')
            on = [x for x in grow if wide[0] + .2 < x['grow'][2] < place[2] - .4]
            took = (on[-1]['t'] - on[0]['t']) if len(on) > 1 else 0
            if not 200 < took < 1100: fault(name, f'it grew for {took:.0f} ms')
        # What they had their eye on is in the same place, and the name is said once.
        p.page.wait_for_timeout(400)
        names = p.inner().evaluate("() => [...document.querySelectorAll('h1, .ui-largetitle')].filter((e) => e.getClientRects().length && e.textContent.trim() === document.title.trim()).length") + p.page.locator('.hb-name').count()
        if names != 1: fault(name, f'its name is there {names} times')
        if p.page.locator('.un, .un-over, .ap-reveal').count(): fault(name, 'something of the wait is still there')
        if p.page.evaluate("() => { const c = document.querySelector('.k-confetti'); if (!c || !c.width) return 0; return c.getContext('2d').getImageData(0, 0, c.width, c.height).data.some((x) => x) ? 1 : 0; }"): fault(name, 'there is confetti over it')
        if p.page.evaluate("() => localStorage.getItem('wait-at')"): fault(name, 'how far it had come is still kept')
        p.done(name)
    # The box comes over the wait, which stays whole under it: the open app was seen through both (30 December 2026). A tap while the app is on its way up
    # goes on from there; and what grows is drawn by the graphics chip, so no curve on it is written as linear().
    p = phone(b, 2, hold=('code', 'check')); to_wait(p); p.page.wait_for_selector('.un'); f = feed(p); f.push(code_of('xmas')); f.end()
    c = feed(p, 'check'); p.page.wait_for_timeout(1500)
    p.page.evaluate('''() => { window.__b = []; const o = (q) => { const e = document.querySelector(q); return e ? +getComputedStyle(e).opacity : -1; }; let n = 0;
      const see = () => { const g = document.querySelector('.un-grow.is-card'), r = g && g.getBoundingClientRect(), up = g && +getComputedStyle(g).opacity > .5;
        __b.push({ paper: o('.bx-behind'), back: o('.un-back'), sheet: o('.un-front'), w: up ? r.width : 0, y: up ? r.y : 0, off: !!(g && g.classList.contains('is-off')), curves: g ? g.getAnimations().map((a) => a.effect.getTiming().easing).filter((x) => /^linear\\(/.test(x)) : [] });
        if (up && ++n === 9) document.querySelector('.un-over').click(); __raf(see); }; see(); }''')
    c.push(F.CHECKED); c.end(); finish(p)
    g = p.page.evaluate('() => __b')
    through = [x for x in g if .02 < x['paper'] < .98 and not x['off'] and min(x['back'], x['sheet']) < .98]
    if through: fault('end, box', f'the app under it was seen through the paper in {len(through)} pictures: {through[0]}')
    if any(x['curves'] for x in g): fault('end, box', f"a curve the page has to draw: {next(x['curves'] for x in g if x['curves'])[0][:40]}")
    at = next((i for i, x in enumerate(g) if x['off'] and x['w']), 0)
    if not at: fault('end, box', 'the tap did nothing')
    elif abs(g[at]['w'] - g[at - 1]['w']) > 30: fault('end, box', f"tapped on its way up it leapt from {g[at - 1]['w']:.0f} to {g[at]['w']:.0f} wide")
    p.done('end, box')
    say('end: the screens change under a picture of themselves, the page only grows and ends to the point where the app is, its name is there once and nothing is left over')


def part_cases(b):
    code = code_of('xmas')
    words = lambda p: un(p)['words'] if un(p) else ''
    # No signal, and then written again: it stands, says so, and shares what is left.
    p = phone(b); to_wait(p); f = feed(p); f.push(code[:20000]); p.page.wait_for_timeout(1800); a = un(p)['n']
    p.page.evaluate('() => window.__watch()')
    p.ctx.set_offline(True); f.cut()
    if not settle(p, "() => (window.__un() || {}).words === 'Waiting for your connection'"): fault('cases', f'the line is down and it says "{words(p)}"')
    if un(p)['n'] != a: fault('cases', f'the line went down and the number went from {a} to {un(p)["n"]}')
    p.ctx.set_offline(False)
    f = feed(p); f.push(code[:4000])
    if not settle(p, "() => (window.__un() || {}).words === 'Putting one thing right'"): fault('cases', f'it is written again and says "{words(p)}"')
    f.push(code[4000:]); f.end(); finish(p)
    ns = [x['n'] for x in log(p) if x['n'] is not None]
    if any(z < y for y, z in zip(ns, ns[1:])): fault('cases', f'written again, the number went back: {ns}')
    p.done('cases, no signal')
    # The unseen look check finds something: it stands at 95 and says so.
    p = phone(b, hold=('code', 'repair', 'edit', 'change'), make={'ask': F.ask_lines('xmas')}); to_wait(p); f = feed(p); f.push(code.replace('<h1', '<div style="width:900px;height:40px;background:red;color:red">Far too wide for this phone</div><h1', 1)); f.end()
    if not settle(p, "() => (window.__un() || {}).words === 'Putting one thing right' && __un().n === 95", 40000): fault('cases', f'a fault is being put right, and it says "{words(p)}" at {(un(p) or {}).get("n")}')
    p.done('cases, a fault')
    # One of our own with nothing to add is there at once.
    p = phone(b, kind=F.ours, hold=('edit',))
    p.page.evaluate("() => { window.__was = 0; new MutationObserver(() => { if (document.querySelector('.un, .jn-waiting')) window.__was++; }).observe(document, { subtree: true, childList: true }); }")
    to_wait(p, 'something for my French words', picks=((0, 1), None)); p.page.wait_for_selector('.ap-frame.is-loaded')
    if p.page.evaluate('() => window.__was'): fault('cases', 'one of our own with nothing to add showed a wait')
    p.done('cases, ours')
    # And with extras: only they are said, in their own words.
    p = phone(b, kind=F.ours, hold=('edit',)); to_wait(p, 'something for my French words', picks=((0, 1), (0, 1, 2))); p.page.wait_for_selector('.un'); f = feed(p, 'edit'); p.page.evaluate('() => window.__watch()')
    f.push(F.edit(F.CARD, F.CARD + '\n<p id="ex">Exam countdown: 40 days</p>') + F.edit('<p id="ex">Exam countdown: 40 days</p>', '<p id="ex">Exam countdown: 40 days</p>\n<div id="ac">Accents row</div>'))
    if not settle(p, "() => (window.__un() || {}).words === 'Exam countdown'", 12000): fault('cases', f'an extra is in, and it says "{words(p)}"')
    f.push(F.edit('<div id="ac">Accents row</div>', '<div id="ac">Accents row</div>\n<div>Cards you keep missing</div>')); f.end(); finish(p)
    if 'Usually' in json.dumps(log(p)): fault('cases', 'half a minute is said to be two to three')
    if 'Exam countdown' not in p.inner().locator('body').inner_text() and 'Exam countdown' not in p.inner().content(): fault('cases', 'the extras are not in the app')
    p.done('cases, extras')
    # A description, the other way to make one.
    text = (ROOT / 'kit/plan/plans/christmas.json').read_text()
    p = phone(b, more='&design=b', kind=F.phone, hold=('plan',), make={'ask': F.ask_lines('xmas', name='Christmas Pot')}); to_wait(p); p.page.wait_for_selector('.un'); f = feed(p, 'plan'); p.page.evaluate('() => window.__watch()')
    for i in range(1, 6): f.push(text[len(text) * (i - 1) // 5:len(text) * i // 5]); p.page.wait_for_timeout(900)
    f.end(); finish(p)
    ns = [x['n'] for x in log(p) if x['n'] is not None]
    if ns != sorted(ns) or ns[-1] != 100: fault('cases', f'a description: {ns}')
    p.done('cases, a description')
    # Everything is made before they have finished answering: the wait is there for the checks alone, or not at all.
    p = phone(b, hold=(), make={'code': code}); to_wait(p); finish(p); p.done('cases, answering')
    # Its page is gone, as when a phone has been switched off: the number is not less than it was.
    p = phone(b); to_wait(p); f = feed(p); f.push(code[:24000]); p.page.wait_for_timeout(2000); a = un(p)['n']
    p.page.reload(); p.page.evaluate(LOOK); p.page.wait_for_selector('.un', timeout=30000); f = feed(p); p.page.evaluate('() => window.__watch()'); p.page.wait_for_timeout(900)
    if un(p)['n'] < a: fault('cases', f'come back to, it says {un(p)["n"]}; it had said {a}')
    for i in range(1, 9): f.push(code[len(code) * (i - 1) // 8:len(code) * i // 8]); p.page.wait_for_timeout(900)
    ns = [x['n'] for x in log(p) if x['n'] is not None]
    if ns != sorted(ns) or ns[-1] <= a + 5: fault('cases', f'come back to and written again: {ns}, from {a}')
    f.end(); finish(p); p.done('cases, come back to')
    # Put away at the very end: the app is there, with nothing over it.
    p = phone(b, hold=('code', 'check')); to_wait(p); f = feed(p); f.push(code); f.end(); c = feed(p, 'check'); p.page.wait_for_timeout(700); c.push(F.CHECKED); c.end()
    p.page.wait_for_selector('.un-over', state='attached', timeout=60000)
    p.page.evaluate("() => { Object.defineProperty(document, 'hidden', { get: () => true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); }"); p.page.wait_for_timeout(300)
    if p.page.locator('.un-over').count() or '#/t/' not in p.page.url: fault('cases', 'the phone was put away as it opened, and the app is not there')
    p.done('cases, put away')
    # Left in the middle of it: nothing of it follows them.
    p = phone(b); to_wait(p); p.page.wait_for_selector('.un'); asking.stop(p.page); p.page.wait_for_timeout(700)
    if p.page.locator('.un, .un-over').count(): fault('cases', 'they left, and the wait came with them')
    p.done('cases, left')
    say('cases: no signal, written again, a fault put right, ours with and without extras, a description, answers that come last, a phone put away or switched off, and left: each is right')


def part_facts(b):
    code = code_of('xmas')
    p = phone(b); to_wait(p); f = feed(p); p.page.evaluate('() => window.__watch()'); p.page.wait_for_timeout(9500)
    said = [x['words'] for x in log(p) if x['words']]
    if said.count('Usually under 4 minutes') < 1: fault('facts', f'how long it usually is was not said: {sorted(set(said))}')
    if 'You can leave. We keep making it.' in said: fault('facts', 'it is said that they can leave, and our server has not said that it has this one')
    p.done('facts')
    p = phone(b); to_wait(p); f = feed(p); f.push(code[:20000]); p.page.evaluate('() => window.__watch()'); p.page.wait_for_timeout(7000)
    if 'Usually under 4 minutes' in [x['words'] for x in log(p)]: fault('facts', 'half of it is written, and it is still said to take four minutes')
    p.done('facts, half way')
    # Our server says that it has the step, in the words lib/hold.ts listens for.
    p = phone(b, hold=('code',))
    p.page.evaluate("() => { const f = window.fetch; window.fetch = async (u, o) => { const r = await f(u, o); let b = {}; try { b = JSON.parse(o.body) } catch {} return b.kind === 'code' ? new Response(r.body, { status: 200, headers: { 'X-Job': b.job || 'x' } }) : r; }; }")
    to_wait(p); f = feed(p); p.page.evaluate('() => window.__watch()'); p.page.wait_for_timeout(13000)
    if 'You can leave. We keep making it.' not in [x['words'] for x in log(p)]: fault('facts', f'our server has it, and nobody is told that they can leave: {sorted(set(x["words"] or "" for x in log(p)))}')
    p.done('facts, held')
    say('facts: "Usually under 4 minutes" only while that is still to come, and that they can leave only when our server has said that it goes on')


def part_calm(b):
    code = code_of('xmas')
    p = phone(b, calm=True, hold=('code', 'check')); to_wait(p); p.page.wait_for_selector('.un'); f = feed(p); f.push(code[:9000]); p.page.wait_for_timeout(1500); a = un(p)
    f.push(code[9000:20000]); p.page.wait_for_timeout(3200); z = un(p)
    if z['n'] <= a['n'] or z['line'] <= a['line']: fault('calm', 'the line and the number stand still')
    if p.page.locator('.un-lit svg').count(): fault('calm', 'there are sparks')
    f.push(code[20000:]); f.end(); c = feed(p, 'check'); p.page.wait_for_timeout(1200); p.page.evaluate('() => { window.__log = []; window.__watch(); }'); finish(p, c)
    wide = {round(x['grow'][2]) for x in log(p) if x['grow'] and x['over'] > 0}
    if len(wide) > 1: fault('calm', f'the page grows: {wide}')
    p.done('calm')
    say('calm: the line and the number move, and nothing else; the app fades in')


def part_voice(b):
    code = code_of('xmas')
    p = phone(b); to_wait(p); p.page.wait_for_selector('.un'); f = feed(p)
    p.page.evaluate("() => { window.__heard = []; const s = document.querySelector('.un [role=status]'); new MutationObserver(() => __heard.push(s.textContent)).observe(s, { characterData: true, childList: true, subtree: true }); }")
    for i in range(1, 16): f.push(code[len(code) * (i - 1) // 15:len(code) * i // 15]); p.page.wait_for_timeout(450)
    heard = p.page.evaluate('() => __heard')
    if not heard or len(heard) > 7 or not all(re.fullmatch(r'\d?\d?0 percent', x) for x in heard): fault('voice', f'VoiceOver hears {heard}')
    if p.page.locator('.un h2').inner_text() != 'Making Christmas Planner': fault('voice', 'the screen has no heading')
    if not p.page.evaluate("() => document.querySelector('.un-n').getAttribute('aria-hidden') === 'true' && document.querySelector('.un-room').getAttribute('aria-hidden') === 'true'"): fault('voice', 'the rolling figures or the picture are read out')
    if not p.page.get_by_role('button', name='Stop').first.is_visible(): fault('voice', 'there is no way out')
    p.done('voice')
    say(f'voice: {len(heard)} words in a whole build ({", ".join(heard[:3])}...), a heading, and a way out')


CUT = """() => { const out = [], app = document.querySelector('.app').getBoundingClientRect();
  document.querySelectorAll('.un-n, .un-text > span, .un-ans span, .un-what b, .un-name, .un-bars, .un-win').forEach((e) => { const r = e.getBoundingClientRect(), at = e.className || e.parentElement.className; if (!r.width) return;
    if (r.bottom > app.bottom - (e.closest('.un2') && e.matches('.un-win') ? 0 : 10) || r.right > app.right + .5 || r.left < app.left - .5) out.push('off the page: ' + at + ' "' + e.textContent.slice(0, 40) + '"');
    if (e.closest('.un-words') && (r.right > app.right - 14 || r.left < app.left + 14)) out.push('its words run to the edge: "' + e.textContent + '"'); });
  const w = document.querySelector('.un:not(.un2) .un-win'); if (w) { const r = w.getBoundingClientRect(), n = document.querySelector('.un-n').getBoundingClientRect(), c = document.querySelector('.scr-top button').getBoundingClientRect(); if (r.width < app.width * .9) out.push('the page is ' + r.width + ' wide'); if (n.top < r.bottom + 4) out.push('the number is ' + (n.top - r.bottom) + ' under the page'); if (c.bottom > r.top) out.push('the way out is over the page'); }
  return out; }"""


def states(b, size, way, dark):
    """Every state that stands still. `dark` is the look they picked, which is what the wait wears."""
    code, look = code_of('xmas'), 1 if dark else 0
    p = phone(b, way, size=size, hold=('code', 'check')); to_wait(p, look=look); p.page.wait_for_selector('.un'); f = feed(p); p.page.wait_for_timeout(1500)
    yield p, 'start'
    f.push(code[:9300]); p.page.wait_for_timeout(9500); yield p, 'under way'
    f.push(code[9300:]); f.end(); p.page.wait_for_timeout(2500); yield p, 'checks'
    p.done(f'looks, {size[0]}')
    p = phone(b, way, size=size, make={'ask': F.ask_lines('xmas', must=F.LONG, qs=F.LATER, name='Our Whole Flat’s Christmas')}); to_wait(p, look=look, picks=((0, 1), (0, 1), (0,))); p.page.wait_for_selector('.un'); f = feed(p); f.push(code[:23500]); p.page.wait_for_timeout(9500)
    yield p, 'long lines and a button'
    p.done(f'looks, {size[0]}, long')


def part_looks(b):
    js, n = S.laws_js(), 0
    keep = pathlib.Path(OPT['pictures']) if 'pictures' in OPT else None
    if keep: keep.mkdir(parents=True, exist_ok=True)
    for size in (SE, PRO):
        for way in (1, 2):
            for dark in (False, True):
                if OPT.get('size', str(size[0])) != str(size[0]) or OPT.get('way', str(way)) != str(way): continue
                for i, (p, name) in enumerate(states(b, size, way, dark), 1):
                    at, n = f'looks, {size[0]}, wait={way}{", dark" if dark else ""}, {name}', n + 1
                    if keep: p.page.screenshot(path=str(keep / f'wait{way}-{size[0]}-{"dark" if dark else "light"}-{i}-{name.replace(" ", "-")}.png'))
                    p.page.evaluate(js)
                    # The words for VoiceOver are never seen; the ground is a layer the laws cannot see, so they are told its colour.
                    p.page.evaluate("() => { document.querySelectorAll('.un > .sr-only').forEach((e) => e.remove()); const w = document.querySelector('.jn-waiting'); w.style.backgroundColor = getComputedStyle(w).getPropertyValue('--wbg'); }")
                    for x in p.page.evaluate('() => window.__check()') + p.page.evaluate(CUT):
                        if not x.startswith('fussy:'): fault(at, x[:230])
    say(f'looks: {n} still states, both ways, light and dark: the laws of layout, nothing cut and nothing off the page')


def part_iphone(b):
    if not (S.IOS / 'index.html').exists(): return S.wait_for('iphone', 'no build of the iPhone app (IOS=)')
    held = {w: [f.name for f in S.IOS.rglob('*') if f.suffix in ('.js', '.css') and w in f.read_text(errors='ignore')] for w in ('un-over', 'number-flow', 'wait-at')}
    if not all(held.values()): fault('iphone', f'the iPhone app does not hold it: {held}')
    code = code_of('xmas')
    p = F.xmas(b, at='ios/', query='', hold=('code', 'check'))
    p.page.evaluate(LOOK); to_wait(p); p.page.wait_for_selector('.jn-waiting .un2'); f = feed(p); f.push(code); f.end()
    c = feed(p, 'check'); p.page.wait_for_function("() => window.__un().n === 95", timeout=30000)
    p.page.evaluate('() => window.__watch()'); finish(p, c)
    if p.page.locator('.un, .un-over, .ap-reveal').count(): fault('iphone', 'something of the wait is still there')
    ns = [x['n'] for x in log(p) if x['n'] is not None]
    if ns != sorted(ns) or not [x for x in log(p) if x['grow'] and x['up']]: fault('iphone', f'the page did not grow into the app: {ns}')
    p.done('iphone')
    say('iphone: the iPhone app has the same wait with no switch, and it ends in the app')


def film(b, out, way):
    """A whole build, sped up, and then its last seconds as fast as they are: a frame at a time (Film in tests/feel.py)."""
    out.mkdir(parents=True, exist_ok=True)
    code, n = code_of('xmas'), 0
    f = F.Film(b, f'wait{way}', out, f'?i=t-secret&film=1&wait={way}', {'ask': F.ask_lines('xmas'), 'design': F.design_of('xmas')}, ('code', 'check'))
    to_wait(f.h); f.p.wait_for_selector('.un'); c = feed(f.h); f.p.wait_for_timeout(1800)
    f.hold(); f.wait(.6)
    # Motion gives an animation a start of its own, which would run by the real time between two pictures: here it waits to be moved on.
    f.p.evaluate("() => { const A = Element.prototype.animate; Element.prototype.animate = function (...x) { const a = A.apply(this, x); if (!this.closest('.un, .un-over')) return a; a.pause(); Object.defineProperty(a, 'startTime', { get: () => null, set() {} }); return a; }; }")
    f.on, f.n, f.left = True, 0, 0.0
    f.wait(.8)

    def write(seconds, rate=4200):
        nonlocal n
        for _ in range(round(seconds * 5)):
            to = min(len(code), n + rate // 5); c.push(code[n:to]); n = to; f.wait(.2)
    write(3)
    write(2.4)
    while n < len(code): write(.2, 5200)
    c.end(); k = feed(f.h, 'check'); f.wait(2)
    f.on = False  # not all of the checks: they are as long as the machine is slow
    for _ in range(90):  # the unseen check goes on by its own time
        if f.p.evaluate("() => (document.querySelector('.jn-waiting .un-text') || {}).textContent !== 'Putting one thing right'"): break
        f.p.wait_for_timeout(200); f.wait(.1)
    f.wait(2); f.on = True; f.n = len(list(f.dir.iterdir())); f.wait(.5)
    k.push(F.CHECKED); k.end()
    for _ in range(900):
        if f.p.evaluate("() => !!document.querySelector('.ap-frame.is-loaded') && !document.querySelector('.un-over')"): break
        f.p.wait_for_timeout(25); f.wait(1 / 30)
    f.wait(1.2)
    f.save(most=6_000_000)
    f.ctx.close()


def part_bored(b):
    """"Bored? Play a game" (?bored=1): never by itself; a round with the way to go in sight; one tap back; and an app that is ready waits for them."""
    code = code_of('xmas')
    p = F.xmas(b, query='?i=t-secret', hold=('code',)); to_wait(p); feed(p).push(code[:4000]); p.page.wait_for_selector('.un2'); p.page.wait_for_timeout(600)  # timing: the button would have come by now
    if p.page.locator('.bo-btn').count(): fault('bored', 'the button is there without the switch')
    p.done('bored')
    for mid in (True, False):
        p = F.xmas(b, query='?i=t-secret&bored=1', hold=('code', 'check'))
        to_wait(p); f = feed(p); f.push(code[:9000])
        p.page.wait_for_selector('.bo-btn')
        p.page.wait_for_function("() => !document.querySelector('.aq')")  # the last question has given way to the wait
        if p.page.locator('.bo').count(): fault('bored', 'the game started by itself')
        r = p.page.locator('.bo-btn').bounding_box(); s = p.page.locator('.un-sheet').bounding_box()
        if r['height'] < 44 or r['y'] + r['height'] > s['y'] - 6: fault('bored', f'the button is {r}, over a sheet at {s["y"]}')
        t0 = time.time(); p.page.locator('.bo-btn').click()
        first = None
        while time.time() - t0 < 6 and first is None:  # the first throw can be made: the phone and the piece stand
            for x in p.page.frames:
                if x != p.page.main_frame and x.evaluate("() => !!(window.__pack && __pack.at().state === 'rest')"): first = time.time() - t0
            p.page.wait_for_timeout(30)  # timing: how long between two looks
        if first is None or first > 2: fault('bored', f'the first throw waits {first} seconds after the tap, over the 2 it may take')
        g = p.page.frame_locator('.bo-frame'); g.locator('#stage canvas').wait_for(); p.page.wait_for_timeout(900)  # timing: it has slid up
        if '%' not in p.page.locator('.bo-say').inner_text(): fault('bored', 'how far the app is cannot be seen from the game')
        # a round: pull the piece back and let go
        w = p.page.locator('.bo-frame').bounding_box(); fr = next(x for x in p.page.frames if x != p.page.main_frame and x.evaluate("() => !!document.querySelector('#stage')"))
        before = fr.evaluate("() => { const c = document.querySelector('#stage canvas'); return c.toDataURL().length; }")
        p.page.mouse.move(w['x'] + w['width'] / 2, w['y'] + w['height'] - 115); p.page.mouse.down(); p.page.mouse.move(w['x'] + w['width'] / 2, w['y'] + w['height'] - 10, steps=6); p.page.mouse.up(); p.page.wait_for_timeout(400)  # timing: the piece is in the air
        if 'shots' in OPT: p.page.screenshot(path=os.path.join(OPT['shots'], 'bored-game.png'))
        if not fr.evaluate('() => window.PACK && PACK.draw.length > 2 && PACK.draw.every((x) => x.includes("<path"))'): fault('bored', 'the pieces are not the drawings on their own choices')
        if fr.evaluate("() => document.querySelector('#stage canvas').toDataURL().length") == before: fault('bored', 'nothing moves when the piece is let go')
        if mid:
            f.push(code[9000:]); f.end(); c = feed(p, 'check'); c.push(F.CHECKED); c.end()
            p.page.get_by_role('button', name='Open it').wait_for(timeout=60000)
            if p.page.locator('.ap-frame').count() or 'ready' not in p.page.locator('.bo-say').inner_text(): fault('bored', 'they were cut off in the middle of a round')
            p.page.wait_for_timeout(1500)  # timing: it must go on waiting
            if not p.page.locator('.bo-frame').count(): fault('bored', 'the game went away by itself')
            p.page.evaluate("() => { const go = () => { const b = document.querySelector('.un-over .bo-btn'); if (b && b.offsetWidth) window.__pill = 1; requestAnimationFrame(go); }; go(); }")
            p.page.get_by_role('button', name='Open it').click(); finish(p)
        else:
            p.page.get_by_role('button', name='Back to the wait').click(); p.page.wait_for_selector('.bo', state='detached')
            if not p.page.locator('.un2').count(): fault('bored', 'one tap does not go back to the wait')
            f.push(code[9000:]); f.end(); c = feed(p, 'check'); c.push(F.CHECKED); c.end(); finish(p)
        if p.page.locator('.bo, .bo-btn').count() or p.page.evaluate('() => window.__pill'): fault('bored', 'the game, or the way to it, lies over the app')
        p.done('bored')
    say('bored: a button that waits to be tapped, a round with the percentage in sight, back in one tap, and a ready app waits until they open it')


PARTS = {k[5:]: v for k, v in list(globals().items()) if k.startswith('part_')}


def main():
    from playwright.sync_api import sync_playwright
    if not (S.DIST / 'index.html').exists(): sys.exit(f'no build in {S.DIST}')
    S.serve()
    with sync_playwright() as pw:
        b = getattr(pw, S.ENGINE).launch()
        if 'film' in OPT:
            for w in OPT.get('way', '1,2').split(','): film(b, pathlib.Path(OPT['film']), int(w))
        for name in ([] if 'film' in OPT else mine(PARTS)):
            part = PARTS[name]
            if ONLY and name not in ONLY: continue
            t, S.BEFORE = time.time(), len(S.bad)
            try: part(b)
            except Exception as x: fault(name, f"the test itself stopped at line {([t.lineno for t in traceback.extract_tb(x.__traceback__) if t.filename.endswith('uncover.py')] or [0])[-1]}: " + str(x).split('\n')[0][:260])
            if os.environ.get('TIMES'): print(f'    ({name}: {time.time() - t:.0f} s)', flush=True)
        b.close()
    if 'film' not in OPT: print(f'UNCOVER {len([n for n in PARTS if not ONLY or n in ONLY])} part(s) in {S.ENGINE}: {len(S.bad)} fault(s), {len(S.waits)} left out for want of a build')
    print('EXIT', 1 if S.bad else 0)
    sys.stdout.flush()
    os._exit(1 if S.bad else 0)


if __name__ == '__main__':
    main()
