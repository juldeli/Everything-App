#!/usr/bin/env python3
"""The faults a fresh look found in the calorie, habit and meal apps, each held by a measured check (22 December 2026; the report is
"critique", the walk that found them is tools/critique). The apps are opened as a person has them: the built app, our strip above them,
photos and answers from tools/critique/standin.py, long names, an empty app, the second half of a tab, sheets three taps deep.

  delete   the question before a delete says what was tapped, on a red button
  hero     Discover's big card once its photo lands: white words over a shade, for four kinds of photo
  week     "Last 7 days": no square on a name, at two sizes
  made     "You made ..." never reaches Cancel or Save, for all 32 recipes on a small iPhone
  est      the foods of an estimate show their whole names
  photos   with Real photos on, every recipe in view gets its photo, six at a time and no more than one look-up each; a "Not now" ends it
  slip     a slip takes no medal back
  since    one month of weights is never called a year
  middle   a big number and its unit stand in the middle of their sheet, in five apps
  off      a button that is off looks off
  dots     no words end in dots by less than a point
  strip    the strip keeps its colour when a sheet opens, and the Back bar is the page's own colour
  bg       the same in all 32 apps, on every tab (kit/out, no strip needed)
  inset    boxes in a sheet start where the others start
  empty    an app with nothing in it shows no blank card and no row of noughts
  small    the small ones: pictures in Settings, headings, stars, commas, names for VoiceOver

  python3 tests/crit.py [--only=delete,hero] [--engine=webkit] [--shots=DIR]     (needs npm run build and scripts/kit-build.sh)
  DIST= another build. Ends with 1 when anything is wrong. The cooking steps, the vegetarian marks and the shopping list are in
  npm run check."""
import io, os, re, sys, time
sys.dont_write_bytecode = True
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, 'tools', 'critique'))
os.environ.setdefault('PORT', '9061')
import phone, standin, ours
from walk import Walk, F, J, POP, S, SHUT, clk, tab
from walk import W as WAIT
from PIL import Image
from playwright.sync_api import sync_playwright

arg = lambda n, d='': next((a.split('=', 1)[1] for a in sys.argv[1:] if a.startswith(f'--{n}=')), d)
ONLY, ENGINE, SHOTS = arg('only').split(',') if arg('only') else [], arg('engine', 'chromium'), arg('shots')
bad, good = [], 0

CK = r"""window.CK = {
  boxes() { return [...document.querySelectorAll('input:not([type=hidden]):not([type=range]),textarea')].filter((e) => e.offsetWidth && e.value && e !== document.activeElement && e.scrollWidth > e.clientWidth + 1).map((e) => '"' + e.value + '" needs ' + e.scrollWidth + ' and has ' + e.clientWidth); },
  inset() { const s = [...document.querySelectorAll('.ui-sheet.is-open')].pop(); if (!s) return ['no sheet is open']; const W = s.getBoundingClientRect(), m = {}; s.querySelectorAll('.ui-list,.ui-btn.block,textarea.ui-input,input.ui-input,.ui-search,.cl-macin,.ui-optgrid').forEach((e) => { const r = e.getBoundingClientRect(); if (!e.offsetWidth || r.width < W.width * .6) return; const l = Math.round(r.left - W.left + parseFloat(getComputedStyle(e).paddingLeft) * (e.matches('.cl-macin,.ui-optgrid') ? 1 : 0)); (m[l] = m[l] || []).push(e.id || e.className.split(' ')[0]); }); const k = Object.keys(m); return k.length > 1 ? [k.map((l) => l + ': ' + m[l].join(', ')).join(' | ')] : []; },
  off() { return [...document.querySelectorAll('button[disabled],[aria-disabled=true]')].filter((e) => e.offsetWidth && e.textContent.trim()).filter((e) => { const p = (x) => { const s = getComputedStyle(x); return s.color + s.opacity + s.backgroundColor + s.backgroundImage; }; e.style.transition = 'none'; const a = p(e); e.disabled = false; const b = p(e); e.disabled = true; e.style.transition = ''; return a === b; }).map((e) => '"' + e.textContent.trim() + '" looks the same off as on'); },
  dots() { return [...document.querySelectorAll('body *')].filter((e) => e.offsetWidth && getComputedStyle(e).textOverflow === 'ellipsis' && getComputedStyle(e).whiteSpace === 'nowrap' && e.textContent.trim()).filter((e) => { const g = document.createRange(); g.selectNodeContents(e); const s = getComputedStyle(e); return g.getBoundingClientRect().width > e.getBoundingClientRect().width - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight) + .05; }).map((e) => '"' + e.textContent.trim() + '" ends in dots (the browser says ' + e.scrollWidth + ' in ' + e.clientWidth + ')'); },
  empty() { const l = [...document.querySelectorAll('.ui-screen')].filter((s) => !s.hidden && s.offsetWidth).pop(); return [...l.querySelectorAll('div,section')].filter((e) => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > innerWidth * .6 && r.height > 8 && s.boxShadow !== 'none' && !e.textContent.trim() && !e.querySelector('svg,img,canvas,input,button'); }).map((e) => (e.id || e.className) + ' is an empty card, ' + Math.round(e.getBoundingClientRect().height) + ' points tall'); },
  red() { const e = document.querySelector('.ui-confirm.is-open .ui-confirm-ok'); if (!e) return ['no question came up']; const s = getComputedStyle(e), c = document.createElement('i'); c.style.color = 'var(--bad)'; document.body.appendChild(c); const b = getComputedStyle(c).color; c.remove(); return s.backgroundImage !== 'none' || s.backgroundColor !== b ? ['the button that deletes is not red'] : []; },
};"""


def check(ok, what):
    global good
    if ok: good += 1
    else: bad.append(what); print('  FAULT', what, flush=True)


class App:
    """One app of ours, opened in the built Everything."""
    def __init__(self, b, app, size=phone.PRO, demo=True, net=standin.net, extra=''):
        self.app, self.size = app, size
        self.ph = phone.Phone(b, app, size, False, demo, extra, engine=ENGINE, net=net)
        self.f = self.ph.enter(1000)
        self.w = Walk(self.ph, SHOTS or '/tmp/crit')

    def do(self, *steps):
        for s in steps: self.w.do(s)
        self.ph.page.wait_for_timeout(420); self.w.yes(); self.ph.still()

    def js(self, code, arg=None): return self.f.evaluate(code, arg)

    def ask(self, name, where):
        self.js('() => { ' + CK + ' }')
        said = self.js('(n) => CK[n]()', name)
        check(not said, f'{self.app}, {where}, {self.size[0]} wide: ' + '; '.join(said[:4]))

    def laws(self, where, *names):
        said = [x for x in self.js(ours.LAWS) if x.split(':')[0] in names]
        check(not said, f'{self.app}, {where}, {self.size[0]} wide: our laws say ' + '; '.join(said[:4]))

    def shot(self, name):
        if SHOTS: self.ph.shot(f'{SHOTS}/{name}-{self.size[0]}{"-webkit" if ENGINE == "webkit" else ""}.png')

    def middle(self, where):
        """The big number and its unit, by the ink in a picture of them: in the middle of their sheet, and the number really there (a first
        go at this fault made its box so narrow that no number showed, and sums from the page said all was well)."""
        r = self.js("""() => { const s = document.createElement('style'); s.textContent = '*{caret-color:transparent!important}'; document.head.appendChild(s); const f = [...document.querySelectorAll('.ui-bigfield')].filter((x) => x.offsetWidth && !x.closest('[hidden]')).pop(); if (!f) return null; const q = f.getBoundingClientRect(), i = f.querySelector('input'), u = f.querySelector('span').getBoundingClientRect(), z = (f.closest('.ui-sheet') || document.body).getBoundingClientRect(); return { y: q.top, h: q.height, l: z.left, r: z.right, say: (i.value || i.placeholder) + ' ' + f.querySelector('span').textContent, n: (i.value || i.placeholder).length, ul: u.left, ur: u.right, first: !!(i.compareDocumentPosition(f.querySelector('span')) & 4) }; }""")
        if not r: return check(False, f'{self.app}, {where}: no big number')
        top, x0 = self.top(), int(r['l'] * 2) + 8
        def ink():
            box = self.pic().crop((x0, int((r['y'] + top) * 2), int(r['r'] * 2) - 8, int((r['y'] + r['h'] + top) * 2))); px, base = box.load(), box.getpixel((0, 0))
            return [x for x in range(box.width) if any(max(abs(a - b) for a, b in zip(px[x, y], base)) > 40 for y in range(0, box.height, 2))]
        got = ink(); off = round(((got[0] + got[-1]) / 2 + x0) / 2 - (r['l'] + r['r']) / 2) if got else 0
        check(got and abs(off) <= 8, f'{self.app}, {where}, {self.size[0]} wide: {r["say"]} sits {off} points off the middle')
        # and whole: with room to spare round it, there is no more ink than before
        self.js("() => { const i = [...document.querySelectorAll('.ui-bigfield')].filter((x) => x.offsetWidth && !x.closest('[hidden]')).pop().querySelector('input'); i._was = i.getAttribute('style') || ''; i.style.cssText += ';padding-left:20px;padding-right:20px;width:' + (i.offsetWidth + 60) + 'px'; }"); self.ph.page.wait_for_timeout(60); free = ink()
        self.js("() => { const i = [...document.querySelectorAll('.ui-bigfield')].filter((x) => x.offsetWidth && !x.closest('[hidden]')).pop().querySelector('input'); i.setAttribute('style', i._was); }")
        check(len(free) - len(got) <= 2, f'{self.app}, {where}, {self.size[0]} wide: {r["say"]} is cut off ({(len(free) - len(got)) / 2:.0f} points of it)')

    def pic(self): return Image.open(io.BytesIO(self.ph.page.screenshot())).convert('RGB')
    def top(self): return self.ph.page.evaluate("() => document.querySelector('.ap-frame').getBoundingClientRect().top")
    def strip(self): return self.ph.page.evaluate("() => { let a = document.querySelector('.ap-hb'); while (a) { const c = getComputedStyle(a).backgroundColor; if (c && !/, 0\\)|transparent/.test(c)) return c; a = a.parentElement; } }")
    def close(self): self.ph.close()


log = lambda word, w='#log-opts': [SHUT, WAIT(300), clk('#fab'), WAIT(300), J("[...document.querySelectorAll('%s button')].find((b) => /%s/i.test(b.innerText)).click()" % (w, word)), WAIT(350)]
half = J("document.querySelectorAll('#over .ui-seg button')[1].click()")
settings = J("{ const b = document.querySelector('#pl-set'); b ? b.click() : UI.push('set'); }")


def delete(b):
    WORDS = "() => [document.querySelector('.ui-confirm.is-open .ui-confirm-t').textContent, document.querySelector('.ui-confirm.is-open .ui-confirm-ok').textContent]"
    a = App(b, 'habits')
    a.do(tab('over'), WAIT(300), clk('#o-cards [data-open]'), WAIT(700), clk('#d-edit'), WAIT(500))
    name = a.js("() => document.querySelector('#e-del').textContent.trim()")
    a.do(clk('#e-del'), WAIT(500)); said = a.js(WORDS); a.shot('delete')
    check(said == [name + '?', name], f'"{name}" in the habit app asks "{said[0]}" on a button that says "{said[1]}"'); a.ask('red', 'deleting a habit')
    # the words of the other places that ask, on buttons of the same shape, and one that is only a picture
    for html, want in [(f'<button data-confirm="x">{w}</button>', w) for w in ('Delete this round', 'Delete this course', 'Delete this workout', 'Delete this goal', 'Clear your usuals')] + [('<button data-confirm="x" aria-label="Delete run"></button>', 'Delete run'), ('<button data-confirm="x"><span class="ui-row-title">Delete everything</span></button>', 'Delete everything')]:
        a.js("(h) => { UI.close(); const d = document.createElement('div'); d.innerHTML = h; document.body.appendChild(d); d.firstChild.click(); d.remove(); }", html)
        said = a.js(WORDS); check(said == [want + '?', want], f'a button that says "{want}" asks "{said[0]}" with "{said[1]}"')
    a.close()


def lum(c):
    f = lambda v: v / 255 / 12.92 if v / 255 <= .03928 else ((v / 255 + .055) / 1.055) ** 2.4
    return .2126 * f(c[0]) + .7152 * f(c[1]) + .0722 * f(c[2])


REAL = "() => { document.querySelector('#pl-set').click(); document.querySelector('#s-ph').click(); }"  # photos are only looked up once somebody asks for them in Settings (30 December 2026)


def hero(b):
    for kind in ('bright', 'dark', 'busy', 'tall'):
        def net(q, k=kind):
            r = standin.net(q)
            if q.get('src') == 'image': r['data']['image'] = standin.photo(k)
            return r
        a = App(b, 'meals', demo=False, net=net); a.js(REAL); a.ph.page.wait_for_timeout(1200); a.js("() => UI.pop()"); a.ph.page.wait_for_timeout(700); a.do(tab('dc'), WAIT(800))  # timing: why: Settings slides in and out again, and the first photo is asked for between
        try: a.f.wait_for_function("() => { const i = document.querySelector('.ml-hero img'); return i && i.src.startsWith('data:image/jpeg'); }", timeout=9000)
        except Exception: pass
        a.ph.page.wait_for_timeout(500)
        said = a.js("() => { const h = document.querySelector('.ml-hero'), i = h.querySelector('img'); return { photo: !!i && i.src.startsWith('data:image/jpeg'), art: h.classList.contains('is-art'), any: [...document.querySelectorAll('.is-art')].some((x) => x.querySelector('img[src^=\"data:image/jpeg\"]')) }; }")
        check(said['photo'], f'{kind}: no photo landed on the big card'); check(not said['any'], f'{kind}: a card that holds a photo is still drawn for a picture (is-art)')
        # the words against the picture behind them: hidden, photographed, and held to the law's 4.5 to 1 (3 for the big title)
        spots = a.js("() => [...document.querySelectorAll('.ml-hero .cap i, .ml-hero .cap b, .ml-hero .cap small')].map((e) => { const g = document.createRange(); g.selectNodeContents(e); const r = g.getBoundingClientRect(), c = getComputedStyle(e).color.match(/[\\d.]+/g).map(Number); return { t: e.textContent, x: r.left, y: r.top, w: r.width, h: r.height, c, need: e.tagName === 'B' ? 3 : 4.5 }; })")
        a.shot('hero-' + kind)
        a.js("() => { const s = document.createElement('style'); s.textContent = '.ml-hero .cap{visibility:hidden}'; document.head.appendChild(s); }"); a.ph.page.wait_for_timeout(200)
        im, top, k = a.pic(), a.top(), 2
        for s in spots:
            box = im.crop((int(s['x'] * k), int((s['y'] + top) * k), int((s['x'] + s['w']) * k), int((s['y'] + s['h'] + top) * k)))
            box.thumbnail((40, 12)); px = sorted(lum(box.getpixel((x, y))) for x in range(box.width) for y in range(box.height)); L = lum(s['c'])
            worst = min((max(L, v) + .05) / (min(L, v) + .05) for v in (px[len(px) // 20], px[-len(px) // 20]))
            check(worst >= s['need'], f'{kind}: "{s["t"]}" reads at {worst:.1f} to 1 on the photo, and needs {s["need"]}')
        a.close()


def week(b):
    for size in (phone.SE, phone.PRO):
        a = App(b, 'habits', size); a.do(tab('over'), WAIT(200), half, WAIT(700)); a.shot('last-7-days')
        a.laws('Last 7 days', 'covered_words', 'words_on_words', 'tap_small', 'tap_crowded', 'cut_off', 'dots', 'touch', 'uneven_gap')
        said = a.js("""() => [...document.querySelectorAll('#o-wk .row:not(.head)')].flatMap((r) => { const n = r.querySelector('.nm span'), g = document.createRange(); g.selectNodeContents(n); const w = g.getBoundingClientRect(); return [...r.querySelectorAll('.c')].filter((c) => { const q = c.getBoundingClientRect(); return q.left < w.right + 4 && q.right > w.left && q.top < w.bottom && q.bottom > w.top; }).slice(0, 1).map((c) => n.textContent + ' runs ' + Math.round(w.right - c.getBoundingClientRect().left) + ' points under a square'); })""")
        check(not said, f'habits, Last 7 days, {size[0]} wide: ' + '; '.join(said)); a.close()


def made(b):
    a = App(b, 'meals', phone.SE); a.do(tab('dc'), WAIT(500))
    ids = a.js("() => [...new Set([...document.querySelectorAll('#dc-body [data-open^=\"L:\"]')].map((e) => e.getAttribute('data-open')))]")
    check(len(ids) == 38, f'Discover holds {len(ids)} recipes, not 38')
    for i in ids:
        a.js("(i) => { document.querySelector('#dc-body [data-open=\"' + i + '\"]').click(); document.querySelector('#rp-made').click(); }", i)
        a.ph.page.wait_for_timeout(40)
        said = a.js("""() => { const h = document.querySelector('#md-t'), box = (e) => { const g = document.createRange(); g.selectNodeContents(e); return g.getBoundingClientRect(); }, w = box(h); return [...h.parentElement.querySelectorAll('button')].filter((b) => b.textContent.trim()).filter((b) => { const q = box(b); return q.left < w.right + 8 && q.right > w.left - 8; }).map((b) => '"' + h.textContent + '" reaches ' + b.textContent.trim()); }""")
        check(not said, '; '.join(said) + ' on a small iPhone')
        if i == 'L:bolognese': a.do(WAIT(300)); a.shot('made')
        a.js("() => { UI.close(); UI.pop(); }"); a.ph.page.wait_for_timeout(420 if i == 'L:bolognese' else 60)
    a.close()


def est(b):
    for size in (phone.PRO, phone.SE):
        a = App(b, 'calories', size); a.do(*log('Describe'), F('#say-in', 'Two eggs on toast and a flat white'), clk('#say-go'), WAIT(900)); a.ph.page.wait_for_timeout(1300)
        check(a.js("() => document.querySelectorAll('.cl-part').length") == 3, 'the estimate did not come'); a.shot('estimate'); a.ask('boxes', 'the estimate')
        a.laws('the estimate', 'covered_words', 'words_on_words', 'cut_off', 'tap_small', 'overlap'); a.close()


def photos(b):
    asked = []
    def net(q):
        if q.get('src') == 'image': asked.append(str(q.get('q')))
        return standin.net(q)
    TOYS = "() => [...document.querySelectorAll('[data-pic]')].filter((e) => { const r = e.getBoundingClientRect(); if (!(r.width > 0 && r.bottom > 4 && r.top < innerHeight - 4 && r.right > 4 && r.left < innerWidth - 4)) return false; const i = e.querySelector('img'); return !(i && i.src.startsWith('data:image/jpeg')); }).map((e) => e.getAttribute('data-pic'))"
    a = App(b, 'meals', net=net); a.js(REAL); a.ph.page.wait_for_timeout(1200); a.w.yes(); a.js("() => UI.pop()"); a.ph.page.wait_for_timeout(5000)  # timing: why: Settings slides in and out again, and the first photo is asked for between
    for where, step in (('the plan', None), ('the plan, further down', S(420)), ('the plan, at the end', S('end')), ('Recipes', tab('rc')), ('Recipes, further down', S(500)), ('Discover', tab('dc')), ('Discover, further down', S(600)), ('Discover, at the end', S('end'))):
        if step: a.do(step); a.ph.page.wait_for_timeout(3500)
        for _ in range(16):  # a slow machine asks one after another: the plan alone has seven
            if not a.js(TOYS): break
            a.ph.page.wait_for_timeout(500)  # timing: why: only for as long as one is still on its way
        toys = a.js(TOYS); check(not toys, f'{where}: no photo yet for {", ".join(toys)}')
        if where in ('the plan', 'Discover'): a.shot('photos-' + where.split()[-1])
    check(len(asked) == len(set(asked)), f'{len(asked)} photos asked for, {len(set(asked))} of them different'); check(len(asked) <= 38, f'{len(asked)} look-ups for 38 recipes')
    print(f'  photos: {len(asked)} look-ups in all'); a.close()
    # how many are asked for at once, and what a "Not now" does: the page's own doors, held shut and then answered with nothing
    a = App(b, 'meals', demo=False); a.ph.page.wait_for_timeout(300)
    said = a.js("""async () => { let open = 0, most = 0, all = 0; const wait = (n) => new Promise((r) => setTimeout(r, n)), tab = (t) => { const l = [...document.querySelectorAll('.ui-screen')].filter((s) => !s.hidden && s.offsetWidth).pop(); l.querySelector('.ui-tab[data-tab="' + t + '"]').click(); };
      host.web = async () => { open++; all++; most = Math.max(most, open); await wait(250); open--; return null; }; tab('dc'); await wait(2500); const first = all; for (let i = 0; i < 6; i++) { const s = document.querySelector('#dc .ui-scroll') || document.scrollingElement; s.scrollTop = i * 260; await wait(260); } await wait(500); return { most, first, all }; }""")
    check(said['most'] <= 6, f'{said["most"]} photos asked for at once'); check(said['all'] <= 6, f'after a no, {said["all"]} more look-ups were asked for'); a.close()


def slip(b):
    a = App(b, 'habits'); a.do(tab('over'), WAIT(300), clk('#o-cards [data-q]'), WAIT(700))
    N = "() => [document.querySelectorAll('#q-medals .got').length, document.querySelector('#q-ms-n').textContent]"
    was = a.js(N); a.do(S('top'), clk('#q-slip'), WAIT(700)); now = a.js(N); a.shot('slip')
    check(was[0] > 0 and now[0] >= was[0] and now[1] == was[1], f'after a slip {was[1]} milestones become {now[1]}, and {was[0]} medals {now[0]}')
    a.do(SHUT, WAIT(300), POP, WAIT(700), tab('home'), WAIT(300)); check(a.js("() => document.querySelectorAll('#quits .hb-medal.got').length") >= min(was[0], 7), 'the card on Today loses its medals after a slip'); a.close()


def since(b):
    a = App(b, 'calories', phone.SE); a.do(tab('prog'), WAIT(200))
    for days in (7, 30, 90, 365):
        a.do(S('top'), clk('#range [data-v="%d"]' % days), WAIT(300)) if a.js("(d) => !!document.querySelector('#range [data-v=\"' + d + '\"]')", days) else None
        said = a.js("() => { const e = document.querySelector('.cl-delta'); return e ? e.textContent : ''; }")
        check(not said or re.search(r' since \d{1,2} [A-Z][a-z]+( \d{4})?$', said), f'weight, the last {days} days: "{said}"')
    a.shot('since'); a.laws('Progress, a year', 'cut_off', 'dots', 'lone_word', 'offscreen', 'words_on_words'); a.close()


def middle(b):
    for size in (phone.PRO, phone.SE):
        a = App(b, 'calories', size); a.do(*log('Quick', '#log-more')); a.shot('quick'); a.middle('Quick add, empty')
        a.do(F('#q-kcal', '12345')); a.middle('Quick add, 12345'); a.do(F('#q-kcal', '1')); a.middle('Quick add, 1')
        a.do(*log('eight', '#log-more')); a.shot('weight'); a.middle('Your weight')
        a.do(SHUT, WAIT(300), tab('foods'), WAIT(200), clk('#f-body [data-food]'), WAIT(400)); a.shot('amount'); a.middle('How much')
        a.do(J("{ const s = document.querySelector('#amt'); const b = [...s.querySelectorAll('button')].find((x) => /more|plus|add/i.test(x.getAttribute('aria-label') || '')); b && b.click(); }")); a.middle('How much, one more'); a.close()
    a = App(b, 'subs'); a.do(J("document.querySelector('#h-add').click()"), WAIT(700)); a.shot('subs')
    check(a.js("() => !!document.querySelector('#a-price') && document.querySelector('#a-price').offsetWidth > 0"), 'subs: the price did not open'); a.middle('a new subscription'); a.do(F('#a-price', '129.99')); a.middle('a price of 129.99'); a.close()


def off(b):
    a = App(b, 'calories'); a.do(*log('Quick', '#log-more')); a.ask('off', 'Quick add, empty'); a.do(F('#q-kcal', '95')); a.shot('quick-on'); check(a.js("() => { const e = document.querySelector('#q-add'); return !e.disabled && getComputedStyle(e).opacity === '1'; }"), 'Add stays pale once there is something to add')
    a.do(SHUT, WAIT(300), tab('foods'), WAIT(200), J("[...document.querySelectorAll('#foods [data-create]')].pop().click()"), WAIT(400)); a.ask('off', 'New food, empty'); a.close()


def dots(b):
    for size in (phone.PRO, phone.SE):
        a = App(b, 'calories', size); a.do(tab('foods')); a.shot('foods'); a.ask('dots', 'Foods'); a.laws('Foods', 'dots', 'cut_off'); a.close()
        a = App(b, 'habits', size); a.do(tab('over'), WAIT(200), half, WAIT(600)); a.ask('dots', 'Last 7 days'); a.close()


def strip(b):
    for app, opener in (('meals', [tab('rc'), WAIT(400)]), ('habits', []), ('calories', [])):
        a = App(b, app); a.do(*opener); a.ph.page.wait_for_timeout(500); was = a.strip()
        a.f.locator({'meals': '#rc-add', 'habits': '#add', 'calories': '#fab'}[app]).first.click(); a.ph.page.wait_for_timeout(1000); now = a.strip(); a.shot('strip-' + app)
        check(was == now, f'{app}: the strip goes from {was} to {now} when a sheet opens'); a.do(SHUT, WAIT(500))
        a.do(*{'meals': [settings], 'habits': [tab('over'), WAIT(300), clk('#o-cards [data-open]')], 'calories': [clk('#open-set')]}[app]); a.ph.page.wait_for_timeout(900); a.shot('back-' + app)
        y = (a.top() + a.js("() => [...document.querySelectorAll('.ui-screen')].filter((s) => !s.hidden && s.offsetWidth).pop().querySelector('.ui-nav').getBoundingClientRect().bottom")) * 2
        im = a.pic(); p, q, r = im.getpixel((300, int(y) - 6)), im.getpixel((300, int(y) + 6)), im.getpixel((300, int(a.top() * 2) - 6))
        check(max(abs(i - j) for i, j in zip(p, q)) <= 6, f'{app}: the Back bar is {p} and the page under it {q}'); check(max(abs(i - j) for i, j in zip(p, r)) <= 6, f'{app}: our strip is {r} and the Back bar {p}')
        a.do(S(200)); im = a.pic(); p, r = im.getpixel((300, int(y) - 6)), im.getpixel((300, int(a.top() * 2) - 6)); a.shot('back-scrolled-' + app); check(max(abs(i - j) for i, j in zip(p, r)) <= 6, f'{app}, scrolled: our strip is {r} and the Back bar {p}'); a.close()

    # Closed over a white page that was scrolled a little, a blue screen takes its colour with it (30 December 2026: the strip stayed blue).
    a = App(b, 'flashcards'); a.do(J("document.querySelector('.fc-setcard').click()"), WAIT(900)); white = a.strip()
    a.f.locator('#set .ui-scroll').first.evaluate("(e) => { e.scrollTop = 60; }"); a.ph.page.wait_for_timeout(500); scrolled = a.strip()  # timing: the move this test watches is over by then
    a.js("() => document.querySelector('#set [data-mode=flash]').click()"); a.ph.page.wait_for_timeout(1100); over = a.strip()  # timing: the move this test watches is over by then
    a.f.locator('#flash .ui-nav-l button').first.click(); a.ph.page.wait_for_timeout(1200); now = a.strip(); a.shot('strip-flashcards')  # timing: the move this test watches is over by then
    check(over != white, f'flashcards: the screen over the set is {over}, the same as the set, so this shows nothing'); check(white == scrolled == now, f'flashcards: over a set the strip is {white}, scrolled {scrolled}, and {now} once a screen over it is closed'); a.close()


def bg(b):
    src = open(os.path.join(ROOT, 'src/lib/make.ts'), encoding='utf-8').read(); code = re.search(r'function flat\(c\)\{.*?function bgAt\(\)\{.*?\}(?=function vis)', src).group(0).replace('\\\\', '\\')
    ctx = b.new_context(viewport={'width': 390, 'height': 784}); seen = 0
    for f in sorted(x for x in os.listdir(os.path.join(ROOT, 'kit/out')) if x.endswith('-demo.html') and '-plain' not in x):
        pg = ctx.new_page(); pg.goto('file://' + os.path.join(ROOT, 'kit/out', f)); pg.wait_for_timeout(500)
        for r in pg.evaluate("""async (code) => { const bgAt = new Function(code + ';return bgAt()'), out = [], wait = (n) => new Promise((r) => setTimeout(r, n)); document.head.appendChild(Object.assign(document.createElement('style'), { textContent: '*{transition:none!important;animation:none!important}' }));
          const n = Math.max(1, [...document.querySelectorAll('.ui-tab')].filter((t) => t.offsetWidth).length), s = document.createElement('div'); s.className = 'ui-sheet'; s.id = 'crit-sheet'; s.hidden = true; s.innerHTML = '<div class="ui-sheet-body">A sheet</div>'; document.body.appendChild(s);
          for (let i = 0; i < n; i++) { const t = [...document.querySelectorAll('.ui-tab')].filter((x) => x.offsetWidth)[i]; if (t) t.click(); await wait(60); const was = bgAt(); UI.sheet('crit-sheet'); await wait(30); const now = bgAt(); UI.close('crit-sheet'); await wait(30); document.querySelectorAll('.ui-backdrop').forEach((e) => { e.hidden = true; }); out.push([i, was, now]); } return out; }""", code):
            seen += 1; check(r[1] == r[2] and r[1], f'{f[:-10]}, tab {r[0] + 1}: the strip goes from {r[1]} to {r[2]} when a sheet opens')
        pg.close()
    # A row of choices under the strip lends it no colour, and a picture over the whole page gives the colour of its own top (Julian's recording, 1 January 2027).
    pg = ctx.new_page(); pg.set_content('<body style="margin:0;background:#fff"><div id="wall" style="position:fixed;inset:0;background-size:cover"></div><div id="row" style="position:fixed;top:0;left:16px;right:16px;height:40px;background:#3f7f5f"></div></body>')
    got = pg.evaluate("""async (code) => { const c = document.createElement('canvas'); c.width = c.height = 50; const x = c.getContext('2d'); x.fillStyle = 'rgb(206, 204, 200)'; x.fillRect(0, 0, 50, 50);
      const f = new Function('soon', code + ';return bgAt')(() => {}), plain = f(); document.getElementById('wall').style.backgroundImage = 'url(' + c.toDataURL() + ')'; f(); await new Promise((r) => setTimeout(r, 200)); return [plain, f()]; }""", code)
    check(got == ['rgb(255, 255, 255)', 'rgb(206, 204, 200)'], f'the strip over a row of choices, and over a picture: {got}'); pg.close()
    # Two boxes for a time side by side keep to their halves on an iPhone, which gives such a box a width of its own unless it is told not to draw it (1 January 2027).
    pg = ctx.new_page(); pg.goto('file://' + os.path.join(ROOT, 'kit/out/planner.html')); pg.wait_for_timeout(600)
    got = pg.evaluate("() => { const d = document.body.appendChild(document.createElement('div')); d.className = 'pl-routine'; d.innerHTML = '<label><span>One</span><input class=\"ui-input\" type=\"time\"></label>'.repeat(2); return [...d.querySelectorAll('input')].map((e) => { const c = getComputedStyle(e), r = e.getBoundingClientRect(); return [c.appearance, c.minWidth, r.left >= 0 && r.right <= innerWidth]; }); }")
    check(got == [['none', '0px', True]] * 2, f'the two times on the first page of Planner: {got}'); pg.close()
    print(f'  bg: {seen} tabs'); check(seen >= 60, f'only {seen} tabs looked at'); ctx.close()


def inset(b):
    a = App(b, 'calories')
    for word, where, w in (('Describe', 'Describe it', '#log-opts'), ('barcode', 'Barcode', '#log-opts'), ('Quick', 'Quick add', '#log-more')): a.do(*log(word, w)); a.shot('inset-' + word.lower()); a.ask('inset', where)
    a.close()


def empty(b):
    a = App(b, 'habits', demo=False); a.do(tab('over'), WAIT(200), half, WAIT(500)); a.shot('empty-habits'); a.ask('empty', 'Last 7 days with no habits')
    said = a.js("() => document.querySelector('#over').innerText"); check('Tap a square' not in said and 'No habits yet' in said, 'with no habits, Last 7 days says to tap a square'); check(not re.search(r'\b0 habits', said), 'a new person is greeted with "0 habits"'); a.close()
    a = App(b, 'calories', demo=False); a.do(J("{ const g = document.querySelector('#ob-go'); g && g.click(); }"), WAIT(300), SHUT, J("document.querySelector('#ob-later') && document.querySelector('#ob-later').click()"), WAIT(400), tab('prog'), WAIT(300)); a.do(S(300)); a.shot('empty-calories')
    said = a.js("() => ({ bars: !!document.querySelector('#p-kcal .ui-bars-x') , noughts: [...document.querySelectorAll('#prog *')].filter((e) => !e.children.length && e.offsetWidth && /^0 g/.test(e.textContent.trim())).length, words: document.querySelector('#p-kcal').innerText })")
    check(not said['bars'] and not said['noughts'], f'with no meals, Progress shows {"an empty chart" if said["bars"] else ""} and {said["noughts"]} noughts'); check(len(said['words']) > 20, 'with no meals, the calorie card says nothing'); a.close()


def small(b):
    TILE = "(w) => { const r = [...document.querySelectorAll('.ui-row')].find((x) => new RegExp('^' + w, 'i').test((x.querySelector('.ui-row-title') || x).textContent.trim())); const s = r && r.querySelector('.ui-row-icon'); return s ? s.innerHTML.replace(/<svg[^>]*>|<\\/svg>/g, '') : ''; }"
    a = App(b, 'meals', phone.SE); a.do(settings, WAIT(600)); slider = a.js("() => { const s = document.createElement('span'); s.innerHTML = UI.icon('sliders'); return s.innerHTML.replace(/<svg[^>]*>|<\\/svg>/g, ''); }")
    for w in ('Lunch', 'Dinner', 'Snack', 'Breakfast'): check(a.js(TILE, w) not in ('', slider), f'{w} wears the sliders in Settings')
    a.js("() => { const s = document.createElement('div'); s.className = 'ui-list'; s.innerHTML = '<button class=\"ui-row\"><span class=\"ui-row-main\"><span class=\"ui-row-title\">Report this app</span></span></button>'; document.querySelector('#set .ui-scroll').appendChild(s); }"); a.ph.page.wait_for_timeout(500)
    check(a.js(TILE, 'Report this app') not in ('', slider), '"Report this app" wears the sliders')
    said = a.js("() => [...document.querySelectorAll('#set .ui-section-head, #set .ui-section-foot')].map((e) => [e.textContent.slice(0, 20), parseFloat(getComputedStyle(e.firstElementChild || e).fontSize)]).filter((x) => x[1] > 14)"); check(not said, f'Settings in the meal planner: plain page words for {said}')
    a.do(S(260)); a.shot('meals-settings'); a.do(POP, WAIT(600), tab('rc'), WAIT(300), J("document.querySelector('#rc-grid [data-open=\"L:bolognese\"]').click()"), WAIT(1200))
    st = a.js("() => document.querySelector('.ml-made .st').textContent"); check(st == '★★★★½', f'a recipe rated 4.5 shows {st}'); a.shot('recipe')
    a.laws('a recipe', 'margin', 'offscreen'); a.do(clk('#rp-plan'), WAIT(500)); h = a.js("() => Math.round(document.querySelector('#pn-wk').getBoundingClientRect().height)"); check(h >= 44, f'"Next week" is {h} points tall'); a.shot('add-to-plan'); a.close()
    a = App(b, 'calories'); a.do(clk('#open-set'), WAIT(700)); x = a.js("() => ['#s-wipe', '[data-act=out]'].map((s) => { const g = document.createRange(); g.selectNodeContents(document.querySelector('#set ' + s + ' .ui-row-title')); return Math.round(g.getBoundingClientRect().left); })"); check(x[0] == x[1], f'Delete everything starts at {x[0]}, the row above it at {x[1]}'); a.do(S('end')); a.shot('calories-settings'); a.close()
    a = App(b, 'habits'); said = a.js("() => [...document.querySelectorAll('[data-act]')].map((e) => e.getAttribute('aria-label'))"); check(any(re.match(r'Add 1 ', s) for s in said) and not any(re.match(r'Add 1 \w+[^s]s$', s) for s in said), f'VoiceOver would say {[s for s in said if s.startswith("Add 1 ")]}')
    said = a.js("() => document.querySelector('#home').innerText"); check(not re.search(r'\b\d{4,} (of|steps)|of \d{4,}\b', said), f'no comma in {re.findall(r"[^ ]* of [0-9]{4,}[^,]{0,8}", said)}'); a.close()


def calm(b):
    """Four faults of the calm designs, found while they were built (25 December 2026)."""
    # The older layer of shades and colours, laid by our own page over a design that is finished as it is, hid the words of a habit that was done.
    for app in ('calories', 'habits', 'meals'):
        a = App(b, app); check(not a.js("() => document.documentElement.hasAttribute('data-depth') || !!document.querySelector('style[data-depth], #kit-depth')"), f'{app}: the older shades are laid over the calm design'); a.close()
    # A coming month's sum is what falls due in it, and nothing of this month's.
    a = App(b, 'subs'); a.do(J("{ const s = document.querySelector('#h-body [data-m]'); if (!s) [...document.querySelectorAll('#home .ui-seg button, [data-view]')].find((x) => /month|calendar/i.test(x.textContent)).click(); }"), WAIT(300), clk('#h-body [data-m="1"]'), WAIT(500)); a.shot('next-month')
    said = a.js("() => { const n = (t) => +t.replace(/[^\\d.]/g, ''); return [n(document.querySelector('.sb-cal-h small').textContent.split(' in all')[0]), [...document.querySelectorAll('.ui-screen:not([hidden]) .sb-cal ~ * .r b, .ui-screen:not([hidden]) .sb-list .r b')].reduce((t, e) => t + n(e.textContent), 0)]; }")
    check(said[0] > 0 and abs(said[0] - said[1]) < 0.02, f'subs: next month says {said[0]:.2f} in all, and its payments come to {said[1]:.2f}'); a.close()
    # Nothing in yet: a group of the budget has no sum of its own, rather than a row of noughts.
    a = App(b, 'budget', demo=False); said = a.js("() => [...document.querySelectorAll('.bg-ghead')].map((e) => e.textContent).filter((t) => /0\\.00/.test(t))"); check(not said, f'budget with nothing in it: {said}'); a.close()


PARTS = [delete, hero, week, made, est, photos, slip, since, middle, off, dots, strip, bg, inset, empty, small, calm]
if __name__ == '__main__':
    phone.serve(); t0 = time.time()
    if SHOTS: os.makedirs(SHOTS, exist_ok=True)
    with sync_playwright() as pw:
        b = getattr(pw, ENGINE).launch(**({'args': ['--font-render-hinting=none', '--disable-lcd-text']} if ENGINE == 'chromium' else {}))
        for p in PARTS:
            if ONLY and p.__name__ not in ONLY: continue
            t, n = time.time(), len(bad)
            try: p(b)
            except Exception as e: check(False, f'{p.__name__} stopped: {str(e).splitlines()[0][:200]}')
            print(f'{p.__name__}: {"nothing wrong" if len(bad) == n else str(len(bad) - n) + " wrong"} ({time.time() - t:.0f} s)', flush=True)
        b.close()
    print(f'CRIT {good} right, {len(bad)} wrong, {time.time() - t0:.0f} s'); print('EXIT', 1 if bad else 0); sys.exit(1 if bad else 0)
