"""Walks one app through its named states and saves a picture of each.
   python3 walk.py APP demo|new WxH light|dark [first,last]      needs a build (npm run build); pictures in
   /tmp/critique-walk/shots/APP/demo-402-light/, or under OUT=. What our own laws say of each screen goes into laws.jsonl beside them."""
import json, os, re, sys, time
SKIP = os.environ.get('SKIP', '')
sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
OUT = os.environ.get('OUT', '/tmp/critique-walk')
import phone, standin, ours
from playwright.sync_api import sync_playwright

J = lambda code: ('js', code)
T = lambda sel, n=0: ('tap', sel, n)
S = lambda where: ('scroll', where)
F = lambda sel, text: ('fill', sel, text)
W = lambda ms: ('wait', ms)
SHUT = J("[...document.querySelectorAll('.ui-sheet.is-open')].reverse().forEach((s) => UI.close(s.id))")
POP = J("UI.pop()")
tab = lambda t: J("{ const l = [...document.querySelectorAll('.ui-screen')].filter((s) => !s.hidden && s.offsetWidth).pop(); l.querySelector('.ui-tab[data-tab=\"%s\"]').click(); }" % t)
clk = lambda sel, n=0: J("document.querySelectorAll(%s)[%d].click()" % (json.dumps(sel), n))
swipe = lambda sel, n=0: ('swipe', sel, n)

STEPS = {
    'calories': {
        'demo': [
            ('home', []), ('home-mid', [S(480)]), ('home-end', [S('end')]),
            ('streak', [S('top'), clk('#streak')]), ('days', [SHUT, tab('home'), W(200), clk('#day-pick')]),
            ('hero-flip', [SHUT, clk('#hero-btn'), clk('#trio [data-flip]')]), ('freeze-day', [clk('#hero-btn'), clk('#trio [data-flip]'), clk('#week button', 3)]), ('past-day', [clk('#week button', 1)]),
            ('log', [clk('#week button', 6), clk('#fab')]), ('log-end', [S('end')]),
            ('say', [SHUT, clk('#fab'), J("[...document.querySelectorAll('#log-opts button')].find((b) => /Describe/.test(b.innerText)).click()")]), ('say-typed', [F('#say-in', 'Two eggs on toast and a flat white')]), ('est', [clk('#say-go'), W(900)]), ('est-end', [S('end')]),
            ('find', [SHUT, clk('#fab'), J("[...document.querySelectorAll('#log-opts button')].find((b) => /Search/.test(b.innerText)).click()")]), ('find-porridge', [F('#find-q', 'porridge'), W(1300)]), ('amt-shop', [J("document.querySelector('#find-body [data-off]').click()"), W(300)]), ('find-none', [J("UI.close('amt')"), W(300), F('#find-q', 'xyzzy pie'), W(1300)]),
            ('code', [SHUT, clk('#fab'), J("[...document.querySelectorAll('#log-opts button')].find((b) => /barcode/i.test(b.innerText)).click()")]),
            ('quick', [SHUT, clk('#fab'), J("[...document.querySelectorAll('#log-more button')].find((b) => /Quick/.test(b.innerText)).click()")]), ('quick-typed', [F('#q-kcal', '12345'), F('#q-name', 'Birthday cake at Grandma\'s house on Sunday')]),
            ('burn', [SHUT, clk('#fab'), J("[...document.querySelectorAll('#log-more button')].find((b) => /xercise/.test(b.innerText)).click()")]),
            ('weigh', [SHUT, clk('#fab'), J("[...document.querySelectorAll('#log-more button')].find((b) => /eight|eigh/.test(b.innerText)).click()")]),
            ('item', [SHUT, clk('[data-item]')]), ('item-end', [S('end')]),
            ('row-swiped', [SHUT, S(300), swipe('[data-item]', 0)]),
            ('water-full', [S('end'), J("for (let i = 0; i < 9; i++) document.querySelector('#water [data-w=\"1\"]').click()")]),
            ('prog', [tab('prog'), S('top')]), ('prog-mid', [S(620)]), ('prog-end', [S('end')]), ('prog-year', [S('top'), clk('#range [data-v="365"]')]), ('prog-7', [clk('#range [data-v="7"]')]), ('prog-7-mid', [S(620)]),
            ('foods', [tab('foods'), S('top')]), ('foods-saved', [clk('#f-tab [data-v=saved]')]), ('foods-mine', [clk('#f-tab [data-v=mine]')]), ('foods-none', [clk('#f-tab [data-v=recent]'), F('#f-q', 'zebra')]),
            ('make', [F('#f-q', ''), J("[...document.querySelectorAll('#foods [data-create]')].pop().click()")]), ('amt', [SHUT, J("document.querySelector('#f-body [data-food]').click()")]),
            ('goal', [SHUT, tab('home'), J("document.querySelector('#open-set').click()"), W(300), ('shot', 'set'), S('end'), ('shot', 'set-end'), S('top'), J("[...document.querySelectorAll('#s-goal button, #s-goal .ui-row')][0].click()")]), ('goal-end', [S('end')]),
            ('goal-work', [SHUT, J("[...document.querySelectorAll('#s-goal button, #s-goal .ui-row')].forEach(() => {}); const b = document.querySelector('[data-goal=work]'); b && b.click()")]),
            ('out', [SHUT, J("[...document.querySelectorAll('#s-data button')].find((b) => /opy/.test(b.innerText)).click()")]), ('wipe', [SHUT, J("document.querySelector('#s-wipe').click()")]),
            ('sources', [SHUT, J("[...document.querySelectorAll('#set button')].find((b) => /Sources/.test(b.innerText)).click()")]),
        ],
        'new': [
            ('ob', []), ('ob-1', [clk('#ob-go'), W(300)]), ('ob-2', [clk('#g-next')]), ('ob-3', [clk('#g-next')]), ('ob-4', [clk('#g-next')]), ('ob-5', [clk('#g-next')]), ('ob-6', [clk('#g-next')]), ('ob-7', [clk('#g-next')]),
            ('later-home', [SHUT, J("document.querySelector('#ob-later').click()"), W(400)]), ('later-home-end', [S('end')]), ('later-log', [clk('#fab')]), ('later-find', [SHUT, clk('#fab'), J("[...document.querySelectorAll('#log-opts button')].find((b) => /Search/.test(b.innerText)).click()")]),
            ('later-prog', [SHUT, tab('prog')]), ('later-prog-end', [S('end')]), ('later-foods', [tab('foods')]), ('later-foods-saved', [clk('#f-tab [data-v=saved]')]), ('later-foods-mine', [clk('#f-tab [data-v=mine]')]),
            ('later-streak', [tab('home'), S('top'), clk('#streak')]), ('later-days', [SHUT, clk('#day-pick')]), ('later-set', [SHUT, J("document.querySelector('#open-set').click()")]),
            ('mine', [POP, W(300), J("document.querySelector('[data-goal=mine]') && document.querySelector('[data-goal=mine]').click()")]),
        ],
    },
    'habits': {
        'demo': [
            ('home', []), ('home-mid', [S(420)]), ('home-end', [S('end')]), ('evening', [S('top'), clk('#filter [data-p=evening]')]), ('past-day', [clk('#filter [data-p=all]'), clk('#week button', 2)]),
            ('log-count', [clk('#week button', 6), J("[...document.querySelectorAll('[data-log]')].find((b) => /Drink/.test(b.innerText)).click()")]), ('log-end', [S('end')]),
            ('log-tick', [SHUT, J("[...document.querySelectorAll('[data-log]')].find((b) => /bed/.test(b.innerText)).click()")]),
            ('timer', [SHUT, J("[...document.querySelectorAll('[data-log]')].find((b) => /Meditate/.test(b.innerText)).click()"), W(200), ('shot', 'log-time'), SHUT, J("document.querySelectorAll('[data-act]')[0].click()")]),
            ('timer-run', [J("const g = document.querySelector('#timer.is-open #t-go'); g && g.click()"), W(1500)]),
            ('all-done', [SHUT, clk('#week button', 6), S('top')] + [J("{ const b = [...document.querySelectorAll('#list [data-act]')].find((x) => /Add|Tick/.test(x.getAttribute('aria-label') || '')); b && b.click(); }"), W(90)] * 24 + [W(1200)]), ('all-done-2', [SHUT, W(4200), S('top')]),
            ('add', [clk('#add')]), ('add-mid', [S(420)]), ('add-end', [S('end')]), ('add-days', [S('top'), clk('#e-freq [data-v=days]'), S(300)]), ('add-count', [S('top'), clk('#e-type [data-v=count]')]), ('add-quit', [clk('#e-kind [data-v=quit]')]), ('add-long', [clk('#e-kind [data-v=build]'), F('#e-name', 'Practise the piano for twenty minutes')]),
            ('over', [SHUT, J("document.querySelector('#e-cancel').click()"), W(200), SHUT, tab('over'), S('top')]), ('over-mid', [S(500)]), ('over-end', [S('end')]), ('over-7', [S('top'), J("document.querySelectorAll('#over .ui-seg button')[1].click()")]), ('over-7-end', [S('end')]),
            ('habit', [S('top'), J("document.querySelectorAll('#over .ui-seg button')[0].click()"), W(300), clk('#o-cards [data-open]')]), ('habit-mid', [S(520)]), ('habit-end', [S('end')]),
            ('edit', [clk('#d-edit')]), ('edit-end', [S('end')]), ('edit-delete', [J("document.querySelector('#e-del').click()")]),
            ('quit', [SHUT, SHUT, W(200), POP, W(300), clk('#o-cards [data-q]')]), ('quit-mid', [S(520)]), ('quit-end', [S('end')]), ('quit-slip', [S('top'), clk('#q-slip')]), ('quit-urge', [SHUT, clk('#q-urge')]),
            ('stats', [SHUT, POP, W(300), tab('stats')]), ('stats-end', [S('end')]), ('stats-month', [S('top'), clk('#p-range [data-v="30"]')]), ('stats-month-end', [S('end')]), ('stats-year', [S('top'), clk('#p-range [data-v="365"]')]), ('stats-year-end', [S('end')]),
            ('set', [S('top'), tab('home'), clk('#gear')]), ('set-end', [S('end')]), ('wipe', [clk('#s-wipe')]),
        ],
        'new': [
            ('home', []), ('home-end', [S('end')]), ('over', [S('top'), tab('over')]), ('over-7', [J("document.querySelectorAll('#over .ui-seg button')[1].click()")]), ('stats', [tab('stats')]), ('stats-end', [S('end')]), ('set', [tab('home'), clk('#gear')]),
            ('one-added', [POP, W(300), clk('[data-pop="0"]'), W(600)]), ('one-added-end', [S('end')]), ('one-over', [S('top'), tab('over')]), ('one-stats', [tab('stats')]), ('one-stats-end', [S('end')]), ('one-habit', [S('top'), tab('over'), clk('#o-cards [data-open]')]), ('one-habit-end', [S('end')]),
        ],
    },
    'meals': {
        'demo': [
            ('pl', []), ('pl-mid', [S(420)]), ('pl-end', [S('end')]), ('pl-meal', [S('top'), clk('[data-meal]', 4)]), ('pl-next', [POP, W(400), clk('#pl-next')]), ('pl-next-end', [S('end')]),
            ('rc', [clk('#pl-prev'), W(200), tab('rc'), S('top')]), ('rc-mid', [S(500)]), ('rc-search-none', [S('top'), F('#rc-q', 'zebra')]), ('rc-fav', [F('#rc-q', ''), clk('#rc-books [data-book=fav]')]), ('rc-have', [clk('#rc-books [data-book=all]'), clk('#rc-have')]), ('rc-newbook', [SHUT, clk('#rc-newbook')]), ('rc-add', [SHUT, clk('#rc-add')]),
            ('rp', [SHUT, clk('#rc-grid [data-open]', 1)]), ('rp-mid', [S(420)]), ('rp-end', [S('end')]), ('rp-us', [S(420), J("{ const b = document.querySelector('#rp-units [data-u=us], [data-u=us]'); b && b.click(); }")]), ('rp-more', [J("{ const b = document.querySelector('[data-u=metric]'); b && b.click(); }"), S('top'), clk('#rp-more')]), ('rp-plan', [SHUT, clk('#rp-plan')]), ('rp-shop', [SHUT, J("{ const b = document.querySelector('#rp-shop'); b && b.click(); }")]), ('rp-made', [SHUT, J("{ const b = document.querySelector('#rp-made'); b && b.click(); }")]),
            ('ck', [SHUT, J("(document.querySelector('#rp-cook') || document.querySelector('#rp-cook2')).click()"), W(400)]), ('ck-2', [clk('#ck-next')]), ('ck-3', [clk('#ck-next')]), ('ck-last', [J("for (let i = 0; i < 12; i++) { const b = document.querySelector('#ck-next'); if (!b || /done|finish|made/i.test(b.innerText)) break; b.click(); }")]), ('ck-done', [clk('#ck-next'), W(400)]),
            ('gr', [SHUT, J("{ const x = document.querySelector('#ck:not([hidden]) #ck-x'); x && x.click(); }"), W(300), POP, W(200), POP, W(300), tab('gr'), S('top')]), ('gr-mid', [S(500)]), ('gr-end', [S('end')]), ('gr-more', [S('top'), clk('#gr-more')]), ('gr-typed', [SHUT, F('#gr-in', '2 pints of semi-skimmed milk')]), ('gr-ticked', [clk('#gr-go'), W(300), J("[...document.querySelectorAll('#gr-body .ui-swipe .ui-row, #gr-body .ui-swipe button')].filter((b) => /For /.test(b.innerText)).slice(0, 4).forEach((b) => b.click())"), W(500), S(300)]), ('gr-ticked-end', [S('end')]),
            ('dc', [S('top'), tab('dc')]), ('dc-mid', [S(420)]), ('dc-end', [S('end')]), ('dc-quick', [S('top'), clk('#dc-f [data-f=quick]')]), ('dc-veg', [clk('#dc-f [data-f=veg]')]),
            ('ed', [tab('rc'), W(200), clk('#rc-add'), W(300), J("{ const b = [...document.querySelectorAll('.ui-sheet.is-open button')].find((x) => /rite|yourself|hand|scratch|own/i.test(x.innerText)); b && b.click(); }"), W(400)]), ('ed-end', [S('end')]),
            ('paste', [SHUT, clk('#rc-add'), W(300), J("{ const b = [...document.querySelectorAll('.ui-sheet.is-open button')].find((x) => /aste/i.test(x.innerText)); b && b.click(); }"), W(400)]),
            ('set', [SHUT, tab('pl'), J("{ const b = document.querySelector('#pl-set'); b ? b.click() : UI.push('set'); }")]), ('set-end', [S('end')]),
        ],
        'new': [
            ('pl', []), ('rc', [tab('rc')]), ('rc-add', [clk('#rc-add')]), ('gr', [SHUT, tab('gr')]), ('dc', [tab('dc')]), ('dc-end', [S('end')]), ('pl-one', [S('top'), tab('pl'), clk('#pl-one')]), ('filled', [SHUT, clk('#pl-fill'), W(900)]), ('filled-mid', [S(420)]), ('filled-end', [S('end')]), ('filled-gr', [S('top'), tab('gr')]), ('set', [tab('pl'), J("{ const b = document.querySelector('#pl-set'); b ? b.click() : UI.push('set'); }")]),
        ],
    },
}

SCROLL = """(to) => { const lay = [...document.querySelectorAll('.ui-sheet.is-open')].pop() || [...document.querySelectorAll('.ui-screen')].filter((s) => !s.hidden && s.offsetWidth).pop();
  const all = [lay, ...lay.querySelectorAll('*')].filter((e) => /auto|scroll/.test(getComputedStyle(e).overflowY) && e.scrollHeight > e.clientHeight + 2 && e.tagName !== 'TEXTAREA').sort((a, b) => b.clientHeight - a.clientHeight); const e = all[0]; if (!e) return false;
  e.style.scrollBehavior = 'auto'; e.scrollTop = to === 'end' ? e.scrollHeight : to === 'top' ? 0 : to; e.dispatchEvent(new Event('scroll')); return true; }"""


class Walk:
    def __init__(self, ph, folder):
        self.ph, self.f, self.dir, self.n, self.bad = ph, ph.f, folder, 0, []
        self.agreed = False

    def do(self, a):
        f = self.f
        if a[0] == 'js': f.evaluate('() => { ' + a[1] + ' }')
        elif a[0] == 'tap': f.locator(a[1]).nth(a[2]).tap(timeout=2500)
        elif a[0] == 'scroll': f.evaluate(SCROLL, a[1])
        elif a[0] == 'fill': f.evaluate("([s, t]) => { const e = document.querySelector(s); e.value = t; e.dispatchEvent(new Event('input', { bubbles: true })); }", [a[1], a[2]])
        elif a[0] == 'wait': self.ph.page.wait_for_timeout(a[1])
        elif a[0] == 'shot': self.shot(a[1])
        elif a[0] == 'swipe':
            box = f.locator(a[1]).nth(a[2]).bounding_box()
            c = self.ph.ctx.new_cdp_session(self.ph.page)
            y, x = box['y'] + box['height'] / 2, box['x'] + box['width'] * 0.75
            c.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [{'x': x, 'y': y}]})
            for i in range(1, 9):
                c.send('Input.dispatchTouchEvent', {'type': 'touchMove', 'touchPoints': [{'x': x - i * 12, 'y': y}]})
                self.ph.page.wait_for_timeout(16)
            c.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []})
            self.ph.page.wait_for_timeout(300)

    def yes(self):
        """The AI question is answered with a yes, once, as somebody who uses the app has done (one picture of it is kept)."""
        b = self.ph.page.get_by_text('Agree and carry on')
        if self.agreed or not b.count(): return
        self.ph.page.wait_for_timeout(500)
        self.ph.shot(f'{self.dir}/00-question.png')
        b.first.click(); self.agreed = True
        self.ph.page.wait_for_timeout(1500)

    def shot(self, name):
        if SKIP and re.search(SKIP, name):  # the state is passed through, no picture
            self.ph.page.wait_for_timeout(200); self.yes(); self.n += 1; return
        self.ph.page.wait_for_timeout(330)
        self.yes()
        self.ph.still()
        self.n += 1
        self.ph.shot(f'{self.dir}/{self.n:02d}-{name}.png')
        try: said = self.f.evaluate(ours.LAWS)
        except Exception as e: said = ['error ' + str(e)[:80]]
        with open(OUT + '/laws.jsonl', 'a') as fh: fh.write(json.dumps({'where': self.dir.split('shots/')[-1], 'state': name, 'laws': said}) + '\n')

    def run(self, steps, only=None):
        for name, acts in steps:
            for a in acts:
                try: self.do(a)
                except Exception as e: self.bad.append(f'{name}: {a[0]} {str(a[1])[:60]}: {str(e).splitlines()[0][:110]}')
            self.shot(name)


if __name__ == '__main__':
    app, which, size, mood = sys.argv[1], sys.argv[2], tuple(map(int, sys.argv[3].split('x'))), sys.argv[4]
    t0 = time.time()
    phone.serve()
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--font-render-hinting=none', '--disable-lcd-text'])
        ph = phone.Phone(b, app, size, mood == 'dark', which == 'demo', net=standin.net, look='dark' if mood == 'night' else '')
        start = sys.argv[5] if len(sys.argv) > 5 else ''
        stop = sys.argv[6] if len(sys.argv) > 6 else ''
        ph.enter()
        if mood == 'night': print('dark look from the start:', getattr(ph, 'flipped', None), ph.f.evaluate("() => document.documentElement.hasAttribute('data-dark')"))
        w = Walk(ph, f'{OUT}/shots/{app}/{which}-{size[0]}-{mood}')
        steps = STEPS[app][which]
        if start: i = [s[0] for s in steps].index(start); w.n = i; steps = steps[i:]
        if stop: steps = steps[:[s[0] for s in steps].index(stop)]
        w.run(steps)
        print(app, which, size, mood, w.n, 'pictures', round(time.time() - t0, 1), 's; errors', ph.wrong[:4], '; outside', sorted(set(u.split('?')[0][-60:] for u in ph.asked)))
        for x in w.bad: print('   could not:', x)
        ph.close(); b.close()
