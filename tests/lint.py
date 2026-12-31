"""The look check's own test (16 December 2026). The checks for borrowed parts (gradient text, coloured glows, loops on
things that are not live, a gradient hero with nothing drawn in it, no picture, empty parts that are grey words alone,
exclamation marks, greetings, sales talk, labels in capitals, and since 17 December words at the very edge of the
screen and words written across a drawing) must each be found on a page made of exactly those
faults, and none of them on hand-made apps, which are what good looks like. The page is opened the way the journey
opens it (lintDoc: the unseen copy with the measuring script in it), at the size the journey uses.

The tap check (17 December 2026, walk.ts) is held to the same: every fault of Julian's Christmas app (tabs that swap with
no movement, chips squeezed onto three lines, a chosen chip cut off by its row), a button that does nothing, one that
throws, words spilling out of their box and a second settings button must each be found on a page made of them
(tests/lint/taps.html); an AI page on the kit that builds its own chips, sheet and switch must be told to use the kit's
(tests/lint/own.html); and none of it may be found on the hand-made apps."""
import glob, os, subprocess, sys, tempfile
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
NEW = ['gradient_text', 'glow', 'pulse_dot', 'loop_text', 'gradient_hero', 'no_picture', 'bare_empty', 'shouty', 'greeting', 'hype', 'caps_labels', 'edge_text', 'text_on_drawing', 'lost_drawing']
GOOD = ['water', 'habits', 'calories', 'quit', 'flashcards', 'baby', 'sleep', 'budget', 'meals', 'periods', 'todo']
# The small faults real apps never have (18 December 2026, Julian on the journal's tab bar): each must be found on a page made
# of them (tests/lint/fussy.html), and none of them on the hand-made apps.
FUSSY = ['uneven_row', 'row_lines', 'faint_text', 'cramped', 'cut_shadow', 'covered', 'glow', 'near_edges', 'line_through', 'dup_id', 'torn_word']
pages = [os.path.join(ROOT, 'tests/lint/slop.html'), os.path.join(ROOT, 'tests/lint/fussy.html'), os.path.join(ROOT, 'tests/lint/noughts.html'), os.path.join(ROOT, 'tests/lint/drew.html')] + [os.path.join(ROOT, f'kit/out/{n}.html') for n in GOOD] + [os.path.join(ROOT, f'kit/out/{n}-demo.html') for n in GOOD]
# Games on the game kit, as the AI writes them (24 December 2026): a false alarm on one costs a paid repair.
pages += sorted(glob.glob(os.path.join(ROOT, 'tests/games/kit-*.html')))
out = tempfile.mkdtemp()
subprocess.run(['node', os.path.join(ROOT, 'scripts/lint-docs.mjs'), out] + pages, check=True, cwd=ROOT)
TAPS = ['walk_snap', 'walk_wrap', 'walk_clip', 'walk_dead', 'walk_error', 'walk_spill', 'walk_gear', 'walk_band', 'walk_tbar']
wpages = [os.path.join(ROOT, 'tests/lint/taps.html'), os.path.join(ROOT, 'tests/lint/own.html'), os.path.join(ROOT, 'tests/lint/sheetfault.html'), os.path.join(ROOT, 'tests/lint/shut.html'), os.path.join(ROOT, 'tests/lint/tray.html'), os.path.join(ROOT, 'tests/lint/tabs.html')] + [os.path.join(ROOT, f'kit/out/{n}-demo.html') for n in GOOD]
wpages += sorted(glob.glob(os.path.join(ROOT, 'tests/games/kit-*.html')))
# The thumb that plays a new game before it opens (24 December 2026, walk_play): the same good games with one thing broken in each.
gdir = tempfile.mkdtemp()
def broken(name, src, *swaps):
    t = open(os.path.join(ROOT, 'tests/games', src)).read()
    for a, b in swaps:
        assert a in t, f'{src} no longer holds {a!r}'
        t = t.replace(a, b, 1)
    open(os.path.join(gdir, name), 'w').write(t)
    wpages.append(os.path.join(gdir, name))
broken('game-deaf.html', 'kit-tap.html', ('tap: lift,', ''))
broken('game-throws.html', 'kit-tap.html', ('function lift() {', 'function lift() { plane.wings.up();'))
broken('game-words.html', 'kit-tap.html', ('.gm-top {', '.gm-top { position: absolute; left: 0; right: 0; top: 0; z-index: 2; pointer-events: none;'), ('draw: function (c) {', "draw: function (c, g) { this.field(c, g); c.fillStyle = '#223'; for (var i = 0; i < 40; i++) c.fillRect(14, g.cam + i * 9, 60, 2); }, field: function (c) {"))
broken('game-slow.html', 'kit-tap.html', ('step: function (dt) {', 'step: function (dt) { for (var t0 = performance.now(); performance.now() - t0 < 45;);'))
# A game that answers one touch and then never moves again, and the same game asking the kit in the wrong way, which the phone puts right as it opens (27 December 2026).
CLOCK = (('<span id="best"></span>', '<span id="best"></span><i id="clock">1:00</i>'), ('function lift() {', 'var left = 60; function lift() { plane.big = 1.6; g.to(plane, { big: 1 }, 300); g.say(plane.x, plane.y - 30, \'Up\');'), ('c.scale(1, plane.s || 1)', 'c.scale(plane.big || 1, plane.big || 1)'))
TICK = "left -= dt; $('clock').textContent = '0:' + String(Math.max(0, Math.ceil(left))).padStart(2, '0');"
broken('game-frozen.html', 'kit-tap.html', *CLOCK, ('step: function (dt) {', "step: function (dt) { if (UI.top() !== 'home') return; " + TICK))
broken('game-asks.html', 'kit-tap.html', *CLOCK, ('step: function (dt) {', "step: function (dt) { if (UI.top().id !== 'play') return; " + TICK))
# Good parts that the tap check sent back by mistake (30 December 2026: 6 of 12 apps, and two of the mends broke the app): an app with an `AC` of its own, a control on a
# screen that is away, two short panes that slide. And a script that cannot start is said to be that.
USED = os.path.join(ROOT, 'tests/lint/used.html')
wpages.append(USED)
dead = open(USED).read(); assert 'let jobs =' in dead
open(os.path.join(gdir, 'nostart.html'), 'w').write(dead.replace('let jobs =', 'let q = 1, jobs =', 1)); wpages.append(os.path.join(gdir, 'nostart.html'))
wout = tempfile.mkdtemp()
subprocess.run(['node', os.path.join(ROOT, 'scripts/lint-docs.mjs'), '--walk', wout] + wpages, check=True, cwd=ROOT)
problems = []
with sync_playwright() as p:
    b = p.chromium.launch()
    # The kit with an app that leaves its first screen showing and never calls UI.show (17 December 2026): a pushed
    # screen must still go back, a toast must sit above the tab bar, and the calendar must take a month as text.
    sdir = tempfile.mkdtemp()
    subprocess.run(['python3', os.path.join(ROOT, 'kit/build.py'), os.path.join(ROOT, 'tests/lint/stack.html'), os.path.join(sdir, 'stack.html')], check=True, cwd=ROOT)
    spg = b.new_page(viewport={'width': 390, 'height': 720})
    serr = []
    spg.on('pageerror', lambda e: serr.append(str(e)[:120]))
    spg.goto('file://' + os.path.join(sdir, 'stack.html'))
    spg.wait_for_timeout(300)
    spg.click('#go'); spg.wait_for_timeout(600)
    spg.click('#back'); spg.wait_for_timeout(700)
    # White words on a thin white wash over a strong colour stay white: the wash is thinned, the words never turn black (26 December 2026).
    spg.evaluate("document.body.insertAdjacentHTML('beforeend', '<style>#washb{background:rgba(255,255,255,.17);color:#fff}</style><div id=washc style=\"position:fixed;top:120px;left:20px;z-index:99;padding:20px;background:#1a5fae\"><button id=washb style=\"font:600 15px sans-serif;border:0;padding:12px 20px\">Log fuel</button></div>')")
    spg.wait_for_timeout(1200)  # timing: why: the kit's own look at colours runs 60ms after a change, and again once it has settled
    wash = spg.evaluate("(()=>{const c=getComputedStyle(document.getElementById('washb'));return c.color+' '+c.backgroundColor})()")
    if not wash.startswith('rgb(255, 255, 255) rgba(255, 255, 255, 0.1'): problems.append('white words on a white wash over blue should stay white, on a thinner wash: ' + wash)
    spg.evaluate("document.getElementById('washc').remove()")
    # And on a strong red they nearly read on, in an app the AI wrote: the red goes a little deeper ("Red's go", 26 December 2026).
    spg.evaluate("document.documentElement.setAttribute('data-ai','');document.body.insertAdjacentHTML('beforeend', '<style>#redc{background:#da412e;color:#fff}</style><div id=redc style=\"position:fixed;top:120px;left:20px;z-index:99;padding:20px;font:600 14px sans-serif\"><span id=redb style=\"color:inherit\">Next go</span></div>')")
    spg.wait_for_timeout(1200)  # timing: why: the kit's own look at colours runs 60ms after a change, and again once it has settled
    red = spg.evaluate("(()=>getComputedStyle(document.getElementById('redb')).color+' '+getComputedStyle(document.getElementById('redc')).backgroundColor)()")
    if not red.startswith('rgb(255, 255, 255) rgb(2') or '218, 65, 46' in red: problems.append('white words on red should stay white, on a slightly deeper red: ' + red)
    spg.evaluate("document.getElementById('redc').remove();document.documentElement.removeAttribute('data-ai')")
    # A chosen chip on a band in the app's own colour can be seen (26 December 2026).
    spg.evaluate("document.documentElement.setAttribute('data-ai','');document.body.insertAdjacentHTML('beforeend', '<div id=bandc style=\"position:fixed;top:120px;left:20px;z-index:99;padding:20px;background:#1b47b0;--accent:#1b47b0;--accent-ink:#fff\"><div class=ui-chips><button class=ui-chip>10</button><button class=\"ui-chip on\">20</button></div></div>')")
    spg.wait_for_timeout(1200)  # timing: why: the kit's own look at colours runs 60ms after a change, and again once it has settled
    band = spg.evaluate("getComputedStyle(document.querySelector('#bandc .on')).backgroundColor")
    if band != 'rgb(255, 255, 255)': problems.append('the chosen chip on a band of its own colour should be white: ' + band)
    spg.evaluate("document.getElementById('bandc').remove();document.documentElement.removeAttribute('data-ai')")
    # UI.panes given the picker and not its panes (26 December 2026): the picker's second button vanished.
    if not spg.evaluate("(UI.panes(document.getElementById('who'), 1), [...document.querySelectorAll('#who > button')].every(b => !b.hidden) && document.querySelectorAll('#who > button')[1].classList.contains('on') && document.querySelector('#whop').children[0].hidden && !document.querySelector('#whop').children[1].hidden)"):
        problems.append('kit: UI.panes given a picker put one of its buttons away instead of moving its panes')
    if spg.evaluate("document.getElementById('more').hidden !== true || UI.top() !== 'home'"):
        problems.append('kit: a screen pushed from a first screen the app never showed with UI.show did not go back')
    spg.click('#say'); spg.wait_for_timeout(450)
    if not spg.evaluate("document.querySelector('.ui-toast').classList.contains('up')"):
        problems.append('kit: a toast on a screen with a tab bar should sit above it (the app never called UI.show)')
    if not spg.evaluate("!!document.querySelector('#cal .ui-cal-d.on.sel')"):
        problems.append('kit: the calendar should take a month as text and a chosen day as a Date')
    if serr:
        problems.append('kit stack page threw: ' + serr[0])
    spg.close()
    # What a month of use found in the kit (30 December 2026): each of these had failed in an app the AI wrote.
    subprocess.run(['python3', os.path.join(ROOT, 'kit/build.py'), USED, os.path.join(sdir, 'used.html')], check=True, cwd=ROOT)
    upg = b.new_page(viewport={'width': 390, 'height': 720}, locale='en-US')
    upg.add_init_script("window.host={units:'us',sos:'911',money:'$',get:()=>Promise.resolve(null),set:()=>Promise.resolve(true)}")
    uerr = []; upg.on('pageerror', lambda e: uerr.append(str(e)[:120]))
    upg.goto('file://' + os.path.join(sdir, 'used.html')); upg.wait_for_timeout(900)  # timing: why: the kit's own look at colours and margins runs after a change has settled
    for want, js in [
        ('a day as an American phone writes it', "document.getElementById('day').textContent.startsWith('Saturday, July 4')"),
        ("UI.units.pick('#id') draws its switch", "document.querySelectorAll('#unit button').length === 2 && document.getElementById('kg').textContent.includes('44 lb')"),
        ('words hidden on purpose stay hidden', "getComputedStyle(document.getElementById('hid')).color === 'rgba(0, 0, 0, 0)'"),
        ('full-width rows start where their heading does', "Math.abs(document.querySelector('#jobs .ui-row-title').getBoundingClientRect().left - document.getElementById('head').getBoundingClientRect().left) < 1"),
        ('rows that swipe have their hairline', "getComputedStyle(document.querySelectorAll('#jobs .ui-row')[1], '::before').height === '0.5px'"),
        ("a row's words start at the left", "getComputedStyle(document.querySelector('#jobs .ui-row-main')).textAlign === 'left'"),
        ('a short word stands in a day of the calendar', "document.querySelector('[data-d=\"2026-12-12\"].on em').textContent === 'Ava'"),
        ('the calendar says when its month was changed', "(document.querySelector('[data-cal=\"1\"]').click(), last === '2027-01-01')"),
        ("a picker's change is heard by the page", "(()=>{let n=-1;document.addEventListener('change',(e)=>{if(e.detail)n=e.detail.index},{once:true});document.querySelectorAll('.ui-seg[data-panes] > button')[1].click();return n===1})()"),
        ('a tile on a sheet is not the colour of the sheet', "(UI.sheet('sheet'), getComputedStyle(document.querySelector('.us-tile')).backgroundColor !== getComputedStyle(document.getElementById('sheet')).backgroundColor)"),
    ]:
        if not upg.evaluate(js): problems.append('kit: ' + want)
    upg.evaluate("UI.close('sheet')"); upg.wait_for_timeout(600)  # timing: why: the sheet has gone down by then
    g = upg.locator('#jobs .ui-grip').first.bounding_box(); gx, gy = g['x'] + 22, g['y'] + 22
    upg.mouse.move(gx, gy); upg.mouse.down(); upg.mouse.move(gx, gy + 60, steps=4); upg.mouse.move(gx, gy + 120, steps=4); upg.mouse.up()
    if upg.evaluate("jobs.join()") != 'Fix the gate,Paint the shed,Rake the leaves': problems.append('kit: UI.sort should move a row dragged by its grip: ' + upg.evaluate("jobs.join()"))
    if uerr: problems.append('used.html threw: ' + uerr[0])
    upg.close()
    ctx = b.new_context(viewport={'width': 390, 'height': 720})
    ctx.add_init_script("window.addEventListener('message', e => { if (e.data && e.data.__lint) window.__faults = e.data.faults; });")
    for f in pages:
        pg = ctx.new_page()
        pg.goto('file://' + os.path.join(out, os.path.basename(f)))
        try:
            pg.wait_for_function('() => window.__faults !== undefined', timeout=8000)
            got = [x['id'] for x in pg.evaluate('window.__faults')]
            nil = next((x['say'] for x in pg.evaluate('window.__faults') if x['id'] == 'noughts'), '')
        except Exception as e:
            problems.append(f'{os.path.basename(f)}: the check gave no answer ({str(e)[:80]})')
            continue
        name = os.path.basename(f)
        if name == 'slop.html':
            missing = [i for i in NEW if i not in got]
            if missing: problems.append('the page of borrowed parts should be caught for each of them; missed: ' + ', '.join(missing))
        elif name == 'fussy.html':
            missing = [i for i in FUSSY if i not in got]
            if missing: problems.append('the page of small faults should be caught for each of them; missed: ' + ', '.join(missing))
        elif name == 'drew.html':  # apps the AI writes at the calm level hold no picture it drew (26 December 2026)
            if 'drew_it' not in got: problems.append('a picture the AI drew on a calm page should be reported (drew_it): ' + ' '.join(got))
        elif name == 'noughts.html':
            if 'on an empty shelf' not in nil or nil.count('"') != 2: problems.append('a big 0 before the first entry should be reported once, and never a counter, a clock or a score: ' + (nil[:160] or 'nothing said'))
        else:
            # nor a nought: just after midnight a day in the examples holds nothing yet (25 December 2026, the baby app at 00:40)
            if nil and not name.endswith('-demo.html'): problems.append(f'{name}: opens on a nought, or is wrongly said to: ' + nil[:120])
            # a page with example content is past its first open, so the first open's own rules (a picture on the first
            # screen, a drawing with an empty part) are left to the empty page
            wrong = [i for i in NEW + FUSSY if i in got and not (name.endswith('-demo.html') and i in ('no_picture', 'bare_empty')) and not (name in ('water.html', 'budget.html') and i in ('no_picture', 'bare_empty'))]  # these two open on their number, as the apps they follow do (his yes, 25 December 2026)
            if wrong: problems.append(f'{name}, a hand-made app, should not be caught for borrowed parts or small faults: ' + ', '.join(wrong))
        print(name.ljust(18), ' '.join(got) or '(clean)')
        pg.close()
    # The tap check, as the journey runs it: the app moving, under the strip, every control tapped.
    wctx = b.new_context(viewport={'width': 390, 'height': 720})
    wctx.add_init_script("window.addEventListener('message', e => { if (e.data && e.data.__walk) window.__walk = e.data; });")
    for f in wpages:
        pg = wctx.new_page()
        pg.goto('file://' + os.path.join(wout, os.path.basename(f)))
        name = os.path.basename(f)
        try:
            pg.wait_for_function('() => window.__walk !== undefined', timeout=25000)
            got = [x['id'] for x in pg.evaluate('window.__walk.faults')]
        except Exception as e:
            problems.append(f'{name}: the tap check gave no answer ({str(e)[:80]})')
            pg.close()
            continue
        if name == 'taps.html':
            missing = [i for i in TAPS if i not in got]
            if missing: problems.append('the page of tap faults should be caught for each of them; missed: ' + ', '.join(missing))
        elif name == 'own.html':
            if 'walk_own' not in got: problems.append('an AI page on the kit that builds its own chips, sheet and switch should be told to use the kit\'s (walk_own)')
        elif name == 'sheetfault.html':
            if 'walk_faint_text' not in got: problems.append('words too pale to read on a sheet a tap opens should be reported by the tap check (walk_faint_text)')
        elif name == 'tabs.html':
            if 'walk_same' not in got: problems.append('titles that stand in another place on the next tab should be reported by the tap check (walk_same)')
        elif name.startswith('game-'):
            say = next((x['say'] for x in pg.evaluate('window.__walk.faults') if x['id'] == 'walk_play'), '')
            if name == 'game-words.html':
                if 'walk_field' not in got: problems.append('game-words.html: a score across a ruler the game draws should be said (walk_field)')
                print('taps game-words.html    ', ' '.join(got), [d for d in pg.evaluate('window.__walk.dbg || []') if d.startswith('behind')]); pg.close(); continue
            if name == 'game-asks.html':
                if say: problems.append('game-asks.html: a game that asks for UI.top().id should play, put right by the phone: ' + say[:160])
                print('taps game-asks.html     ', ' '.join(got) or '(clean)', [d for d in pg.evaluate('window.__walk.dbg || []') if d.startswith('play:')]); pg.close(); continue
            want = {'game-deaf.html': 'does nothing', 'game-throws.html': 'throws an error', 'game-slow.html': 'stutters', 'game-frozen.html': 'stands still'}[name]
            if want not in say: problems.append(f'{name}: the thumb that plays a new game should say it {want}: ' + (say[:120] or 'nothing said'))
        elif name == 'nostart.html':
            if not any(x['id'] == 'walk_error' and 'as the app opens' in x['say'] for x in pg.evaluate('window.__walk.faults')): problems.append('a script that cannot start should be said to be that (walk_error): ' + ' '.join(got))
        elif name == 'shut.html':
            if 'walk_shut' not in got: problems.append('a sheet that opens with something lying over all of it should be reported by the tap check (walk_shut)')
        else:
            wrong = [i for i in got if i.startswith('walk_')]
            if wrong: problems.append(f'{name}, a hand-made app, should pass the tap check: ' + ', '.join(wrong))
        print(('taps ' + name).ljust(24), ' '.join(got) or '(clean)', *[d for d in pg.evaluate('window.__walk.dbg || []') if d.startswith(('play:', 'behind'))])
        if os.environ.get('LINT_SAY'):
            for x in pg.evaluate('window.__walk.faults'): print('      ', x['id'], '|', str(x.get('say', x.get('msg', '')))[:220])
        pg.close()
    b.close()
print(f'Look check: {len(problems)} problems')
for x in problems: print('  -', x)
sys.exit(1 if problems else 0)
