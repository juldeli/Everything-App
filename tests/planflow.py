"""An app made from a description, from the wish to the open app and everything after (22 December 2026; design b: DESIGN in src/config.ts,
src/lib/plans.ts, rows 7.4 and 7.5 of tests/launch.md), in the real built app, with our server stood in for: it answers with the twelve
descriptions in kit/plan/plans, and with broken ones.

  python3 tests/planflow.py               everything (needs a build in dist/, or DIST=...; about fifteen minutes)
  python3 tests/planflow.py --only=back   parts whose name starts with this:
      make     each of the twelve, from the wish to the open app, at 375x667 and 402x874: what is asked for, what is kept, what is seen
      back     an answer that cannot be opened goes back once, never twice; then one of our own apps, or the screen that says so
      own      a kind we have an app of our own for: that app, in the look they picked, with nothing asked that could change nothing
      today    without ?design=b the web link makes apps as it did; the switch is kept for the tab, and ?design=a ends it
      wait     long enough to be read, and every word on it true, whether the app comes at once or takes its time
      bring    what they typed in while it was made is in the list it is for, and was sent nowhere
      saved    each of the twelve used by tapping, closed, loaded again: all of it still there
      change   a change that keeps what they saved, one that loses a name (asked for again), one refused twice; undo, and undo again
      closed   the phone is switched off while an app is made, and while it is changed: both go on by themselves
      dress    a new name, a colour and a font change the description, and nothing they saved
      send     a report and what a helper sends hold the description and no page, with the name the AI gave it
      remove   nothing is left behind
      three    one phone with an app the AI wrote, one of our own and a described one: all open, whichever way new ones are made
      fault    a fault in one is never sent anywhere to be mended
      engine   big words fit every frame at 375, an empty first screen has its main action as a button
      store    the App Store version: read before it opens, put right once, the mark, the list of apps; and the iPhone's own build
  python3 tests/planflow.py --shots=DIR   pictures of the whole way through, at both sizes, light and dark
  IOS=/a/build python3 tests/planflow.py  the iPhone app's build made with VITE_NATIVE=1 VITE_DESIGN=plan, for the end of "store"

The phone, its store and its stand-in server are the ones in tests/sheets.py. Nothing here can reach the live app."""
import asking
from shares import mine
import json, os, pathlib, re, sys, time, traceback
from datetime import datetime, timedelta

os.environ.setdefault('PORT', '8941')
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import looks as L  # Customise, the menu and the end of the wait
import plan as E  # the engine's own test: how each of the twelve is used by tapping
import sheets as S
from sheets import PRO, SE, fault, say, tool, wait_for

ROOT = S.ROOT
KEYS = sorted(f.stem for f in (ROOT / 'kit/plan/plans').glob('*.json'))
TEXT = {k: (ROOT / f'kit/plan/plans/{k}.json').read_text() for k in KEYS}
PLAN = {k: json.loads(t) for k, t in TEXT.items()}
OTHER = {k: json.loads((ROOT / f'kit/plan/unseen/{k}.json').read_text()) for k in ('bored', 'lego')}
B = '?i=t-secret&design=b'
OLD_WAY = ('design', 'code', 'build', 'edit', 'change', 'repair')

# A font asks who is asking (the frame has no address of its own), and the live site answers everybody.
S.Quiet.end_headers = lambda h: (h.send_header('access-control-allow-origin', '*'), super(S.Quiet, h).end_headers())[1]

LOOKS = [('Paper', '#f7f3ea', '#ffffff', '#1d1a16', '#d1372c', '#e0a030', 'grotesk', 'soft'), ('Night', '#14161c', '#20232c', '#f2f3f7', '#7fb4ff', '#ffb86b', 'round', 'pill'),
         ('Mint', '#e9f7f0', '#ffffff', '#12302a', '#0b7a55', '#e2662f', 'serif', 'soft'), ('Slip', '#e8f1fb', '#ffffff', '#10233a', '#1d4ed8', '#c2410c', 'mono', 'sharp')]
TYPE = {'round': 'nunito', 'serif': 'newsreader', 'mono': 'plexmono', 'grotesk': 'onest'}


def ask_of(plan, **more):
    """What the first step says for a wish: a name, four looks, a question for each time it could be asked, and what it should do."""
    app = {'t': 'app', 'name': plan['name'], 'alt': ['Second Name', 'Third Name'], 'kind': plan.get('short') or 'an app', 'like': '', 'sort': 'tracker', **more.get('app', {})}
    looks = [{'t': 'look', 'id': f'l{i}', 'name': n, 'line': 'Calm and plain', 'bg': bg, 'card': c, 'ink': k, 'acc': a, 'acc2': a2, 'font': f, 'corner': r} for i, (n, bg, c, k, a, a2, f, r) in enumerate(LOOKS)]
    qs = [{'t': 'q', 'id': 'who', 'when': 'design', 'ask': 'Who is it for?', 'pick': 'one', 'opts': [{'l': 'Just me', 'eg': 'One person'}, {'l': 'My family', 'eg': 'Everyone here'}], 'none': 'Not fussed'},
          {'t': 'q', 'id': 'goal', 'when': 'build', 'ask': 'What is it for?', 'pick': 'one', 'opts': [{'l': 'Every day', 'eg': 'A little'}, {'l': 'Now and then', 'eg': 'When needed'}], 'none': 'Not fussed'}]
    return '\n'.join(json.dumps(x) for x in [app, *looks, *more.get('qs', qs), {'t': 'must', 'items': ['See today at a glance', 'Add one in two taps']}, *more.get('also', [])]) + '\n'


# The answers come in pieces, as they do from our server, over as many milliseconds as the page is told.
SLOW = """(() => { const real = window.fetch; window.__ms = %d; window.fetch = async (u, o) => { const r = await real(u, o); let k = ''; try { k = JSON.parse(o.body).kind } catch {}
  if (k === 'check' && window.__ms) await new Promise((f) => setTimeout(f, window.__ms / 2));
  if (!String(u).includes('/functions/v1/make') || !['plan', 'replan'].includes(k) || !r.ok || !window.__ms) return r;
  const t = await r.text(), e = new TextEncoder(), n = Math.ceil(t.length / 40);
  return new Response(new ReadableStream({ async start(c) { for (let i = 0; i < t.length; i += n) { c.enqueue(e.encode(t.slice(i, i + n))); await new Promise((f) => setTimeout(f, window.__ms / 40)) } c.close() } }), { status: 200 }) } })()"""


def phone(b, size=PRO, make=None, tools=(), kept=None, saved=None, pages=None, things=None, query=B, at='', dark=False, slow=0, **more):
    """kept: the descriptions of apps there already, by id. saved: what is in them."""
    # A step the line was lost in is asked after by its name (src/lib/hold.ts): this server never had it, and says so as ours would.
    p = S.Phone(b, tools=tools, size=size, dark=dark, query=query, at=at, make={'pick-up': {'ok': True, 'state': 'failed', 'why': 'none'}, 'drop': {'ok': True}, **(make or {})}, pages=pages,
                things={**{'app-plan:' + k: v if isinstance(v, str) else json.dumps(v) for k, v in (kept or {}).items()}, **{'d:' + k: {'plan': v} for k, v in (saved or {}).items()}, **(things or {})}, **more)
    p.page.set_default_timeout(30000)  # a full machine takes its time
    if slow:
        p.page.add_init_script(SLOW % slow)
        p.page.reload()
        p.page.wait_for_selector('#app .scr')
    return p


def wish(p, words, look=2, font=1, name=1, typed='', bring=None):
    """From the box to the wait: the look, every question (the first answer), a font, a colour, a name."""
    pg = p.page
    p.go('make?k=' + str(time.time_ns()))
    box = pg.locator('.mk-box textarea').or_(pg.locator('.h-start .h-box')).first
    box.wait_for(); first = box.evaluate("e => e.matches('.h-box')")  # the App Store version has one box, on the first screen (1 January 2027)
    box.fill(words)
    if first: pg.locator('.h-start .h-send').click()
    else: pg.get_by_role('button', name=re.compile('^(Start building|Make it)$')).click()
    try: pg.locator('.q-look').nth(3).wait_for()
    except Exception: raise AssertionError(f'no looks came for "{words}": {[q["kind"] for q in p.to("make")]}, and the screen says "{p.words()[:160]}"')
    asking.take(pg, '.q-look', look)
    for _ in range(8):
        pg.wait_for_timeout(120)
        head = p.page.evaluate("() => document.querySelector('.q-opt') && document.querySelector('.q-ask')?.innerText")
        if not head: break
        pg.locator('.q-opt').first.click()
        pg.wait_for_timeout(80)
        if not pg.get_by_role('button', name='Next', exact=True).count():  # an answer is seen in the app for 700 ms, then the next question comes
            try: pg.wait_for_function("(h) => document.querySelector('.q-ask')?.innerText !== h", arg=head, timeout=4000)
            except Exception: pass
            pg.wait_for_timeout(700); continue
        if p.page.evaluate("(h) => document.querySelector('.q-opt') && document.querySelector('.q-ask')?.innerText === h", head): pg.get_by_role('button', name='Next', exact=True).click()
    steps(p, font, name, typed)
    if bring: bring(p)


def steps(p, font=1, name=1, typed=''):
    """What is picked while it is made. None: its own. An answer that is refused here comes at once, and its screen takes the place of the next
    step, as it does for somebody still choosing: then nothing more is picked."""
    pg = p.page

    def at(name):
        try: pg.wait_for_function("(n) => document.querySelector('.k-empty, .sh-mid') || [...document.querySelectorAll('h1, h2')].some((h) => h.innerText.trim() === n || (n === 'Pick its font' && h.innerText.trim() === 'Here it is. Pick its font'))", arg=name)
        except Exception: raise AssertionError(f'it never came to "{name}": the screen says "{p.words()[:200]}"')
        return not pg.locator('.k-empty, .sh-mid').count()
    def tap(one):
        try: one.click(timeout=4000)
        except Exception:  # that screen may also come between the look and the tap
            if pg.locator('.k-empty, .sh-mid').count(): return False
            one.click()
        return True
    if not at('Pick its font') or not tap(pg.locator('.q-font').nth(font or 0)): return
    asking.use(pg)
    if not at('Name it'): return
    if not typed:
        tap(pg.get_by_role('button', name='Keep it', exact=True) if name is None else pg.locator('.q-name').nth(name))
        return
    if not tap(pg.get_by_role('button', name='Type your own')): return
    pg.locator('.k-sheet input, .k-sheet textarea').first.fill(typed)
    pg.locator('.k-sheet').get_by_role('button', name='Use this').click()


def opened(p, timeout=25000):
    """The new app, once it is open: its id, and its own frame."""
    p.page.wait_for_function("() => location.hash.startsWith('#/t/')", timeout=timeout)
    p.page.wait_for_selector('.ap-frame.is-loaded', timeout=timeout)
    p.page.wait_for_selector('.un, .un-over', state='detached', timeout=timeout)
    p.inner().wait_for_function('() => window.PLAN || !document.documentElement.dataset.plan', timeout=8000)
    p.page.wait_for_timeout(150)
    return re.search(r'#/t/([a-z0-9]+)', p.page.url).group(1), p.inner()


def undo(p):
    """Undo the last change, where it is for somebody on the web link: at the top of Customise."""
    if not p.page.locator('.cu').count(): L.customise(p.page)
    L.undo(p.page)
    L.close(p.page)


def from_settings(p, name):
    """The strip's gear opens our menu, on the web link too since 24 December 2026; the app's own settings are the first thing in it."""
    L.menu(p.page)
    L.row(p.page, name).click()
    p.page.wait_for_timeout(350)


def empty_tray(p):
    """From You, where it stands also when no app is left: what was removed goes for good."""
    p.page.evaluate("location.hash = '#/you'")
    p.page.get_by_role('button', name='Recently removed').click()
    p.page.wait_for_timeout(700)
    r = p.page.locator('.tr-body .k-holds').bounding_box()
    p.page.mouse.move(r['x'] + 90, r['y'] + 20)
    p.page.mouse.down()
    p.page.wait_for_timeout(1200)  # timing: why: the button fills in 0.9 seconds under the finger
    p.page.mouse.up()
    p.page.wait_for_timeout(500)


def seen(f):
    return re.sub(r'\s+', ' ', f.locator('body').inner_text()).strip()


def kept_plan(p, id):
    v = p.read('app-plan:' + id)
    return json.loads(v) if v else None


def keys_of(p):
    return p.page.evaluate("() => new Promise((ok) => { const q = indexedDB.open('keyval-store'); q.onsuccess = () => { const g = q.result.transaction('keyval').objectStore('keyval').getAllKeys(); g.onsuccess = () => { q.result.close(); ok(g.result.map(String)); }; }; })")


def bare(q):
    """A request without the answer it sends back, and without the name it goes under (src/lib/hold.ts)."""
    return {k: v for k, v in q.items() if k not in ('back', 'job')}


def none_of(p, where, kinds=OLD_WAY):
    got = [b.get('kind') for b in p.to('make') if b.get('kind') in kinds]
    if got: fault(where, f'it asked for the other way of making an app: {got}')


# ---------------------------------------------------------------------------------------------------------------- the wish to the open app
def part_make(b):
    n = 0
    for size in (SE, PRO):
        now = {}
        p = phone(b, size=size, make={'ask': lambda q: ask_of(PLAN[now['k']]), 'plan': lambda q: TEXT[now['k']]})
        for i, k in enumerate(KEYS):
            now['k'] = k
            at = f'{k} at {size[0]}'
            p.sent.clear()
            look, font = LOOKS[i % 4], i % 3
            try:
                wish(p, f'something for {k} for my dad', look=i % 4, font=font, name=1)
                id, f = opened(p)
            except Exception as x:
                fault(at, 'it never opened: ' + str(x).split('\n')[0][:160])
                p.page.screenshot(path=f'/tmp/planflow-{k}-{size[0]}.png')
                continue
            none_of(p, at)
            asked = p.to('make', 'plan')
            if len(asked) != 1: fault(at, f'{len(asked)} requests for a description')
            q = asked[0]
            # The contract with our server (supabase/functions/make/plan.ts), word for word.
            want = {'kind', 'wish', 'code', 'device', 'country', 'today', 'answers', 'must', 'look', 'row', 'last', 'app'}
            if not want <= set(q) or set(q) - want - {'age', 'imp', 'named', 'pass', 'pol', 'app_v', 'v', 'job'}: fault(at, f'the request holds {sorted(set(q) ^ want)} more or less than was agreed')
            if q['today'] != datetime.now().strftime('%Y-%m-%d') or len(q['last']) != min(3, i): fault(at, f"today {q['today']}, {len(q['last'])} looks of earlier apps")
            if q['look'] != {'name': look[0], 'seed': look[4], 'page': look[1], 'ink': look[3], 'mood': 'dark' if look[0] == 'Night' else 'light', 'font': TYPE[look[6]]}: fault(at, f"the look sent is not the one picked: {q['look']}")
            if 'Just me' not in q['answers'] or 'Every day' not in q['answers']: fault(at, f"an answer was not sent: {q['answers'][:120]}")
            if not re.match(r'[a-z]+: .+ (A daily reminder may be offered|No daily reminder)\.$', q['row']) or (k == 'sleep' and not q['row'].startswith('sleep: a target.')): fault(at, f"what brings people back to it is not a row of the table: {q['row']}")
            read = p.to('make', 'check')
            if len(read) != 1 or 'html' in read[0] or json.loads(read[0].get('plan', '{}')).get('name') != PLAN[k]['name']: fault(at, 'it was not read before it opened, as the description, under the name the AI gave it')
            kept = kept_plan(p, id)
            if not kept or p.read('app:' + id): fault(at, 'it is not kept as the description alone')
            else:
                L = kept['look']
                if [L['page'], L['ink'], kept['name']] != [look[1], look[3], 'Second Name'] or L['seed'] != look[4]: fault(at, f"what was picked is not in it: {L['page']} {L['ink']} {L['seed']} {kept['name']}")
                if p.read('app-font:' + id) != L['font']: fault(at, f"the font laid over it is {p.read('app-font:' + id)}, and it asks for {L['font']}")
            words = seen(f)
            if f.evaluate('document.title') != 'Second Name' or len(words) < 40 or re.search(r'\bundefined\b|\bNaN\b|\[object', words): fault(at, f'it opened as "{f.evaluate("document.title")}": {words[:100]}')
            if f.evaluate("getComputedStyle(document.documentElement).getPropertyValue('--bg').trim()").lower() != look[1]: fault(at, 'its page is not in the colour picked')
            n += 1
        p.go('')
        p.page.wait_for_timeout(600)
        if p.page.locator('.h-ban, .h-tile, .h-icon2').count() < 12: fault(f'the library at {size[0]}', f"shows {p.page.locator('.h-ban, .h-tile, .h-icon2').count()} of the twelve")
        p.done('make')
    say(f'make: {n} of 24 from the wish to the open app, one request each, kept as the description, in the look, colour, font and name that were picked')


# ------------------------------------------------------------------------------------------------------------- answers that cannot be used
CUT = TEXT['sleep'][:len(TEXT['sleep']) * 2 // 3]
BADNAME = json.dumps({**PLAN['sleep'], 'nums': {**PLAN['sleep'].get('nums', {}), 'gap9': 'nothinghere + 1'}})
NOTED = json.dumps({**PLAN['sleep'], 'screens': [{**PLAN['sleep']['screens'][0], 'blocks': [*PLAN['sleep']['screens'][0]['blocks'], {'chart': 'nothinghere'}]}, *PLAN['sleep']['screens'][1:]]})


def part_back(b):
    def one(name, answers, words='something for sleep for my dad', ends='app', wish_app=None, **more):
        """answers: what the AI sends, in turn. ends: 'app', 'own' (one of our own), or the words on the screen."""
        got = iter(answers)
        plan = lambda q: next(got, 'nothing more')
        p = phone(b, make={'ask': ask_of(PLAN['sleep'], **(wish_app or {})), 'plan': plan}, **more)
        wish(p, words)
        out = None
        if ends in ('app', 'own'):
            id, f = opened(p)
            out = (id, f)
            if (p.read('app-plan:' + id) is None) != (ends == 'own'): fault(name, 'what opened is not ' + ('one of our own apps' if ends == 'own' else 'the described app'))
        else:
            p.page.wait_for_function('(w) => document.body.innerText.includes(w)', arg=ends, timeout=12000)
        none_of(p, name)
        return p, p.to('make', 'plan'), out

    for name, first in (('cut short', CUT), ('a name that is not there', BADNAME), ('a part left out', NOTED)):
        p, asked, out = one(name, [first, TEXT['sleep']])
        if len(asked) != 2 or 'back' in asked[0]: fault(name, f'{len(asked)} requests')
        elif asked[1]['back'].get('text') != first or len(asked[1]['back'].get('why', '')) < 12: fault(name, f"it was not sent back as it came, with a reason: {asked[1]['back'].get('why')}")
        elif bare(asked[1]) != bare(asked[0]): fault(name, 'the second request is not the first with the reason beside it')
        else: print(f"    {name}: “{asked[1]['back']['why'][:110]}”")
        p.done(name)
    # The second try is worse than the first: the first is used, without the part that made no sense.
    p, asked, out = one('worse the second time', [NOTED, CUT])
    if len(asked) != 2: fault('worse the second time', f'{len(asked)} requests')
    p.done('worse the second time')
    # Refused twice. For a wish that is one of our own kinds, that app, and nobody is told why.
    p, asked, (id, f) = one('refused twice, one of ours', [CUT, BADNAME], words='count my calories and carbs', ends='own')  # with more than the kind in it: the plain words open ours with nothing asked (since 0.99)
    if len(asked) != 2 or "KEY='calories" not in (p.read('app:' + id) or '').replace(' ', ''): fault('refused twice, one of ours', f'{len(asked)} requests, and what opened is not the calorie app')
    if f.evaluate('document.title') != 'Second Name': fault('refused twice, one of ours', 'it does not have the name that was picked')
    p.done('refused twice, one of ours')
    # For any other, the screen that says so, with everything kept: the next try is theirs to ask for.
    p, asked, _ = one('refused twice', [CUT, BADNAME, TEXT['sleep']], words='a log of the lichens on our wall', ends='it this time')
    if len(asked) != 2: fault('refused twice', f'{len(asked)} requests before they were told')
    if p.page.get_by_role('button', name='Try again').count() != 1: fault('refused twice', 'there is no way to try again')
    else:
        p.page.get_by_role('button', name='Try again').click()
        p.page.wait_for_function("() => !document.querySelector('.k-empty')")
        if p.page.locator('.q-font').count(): steps(p)
        opened(p)
        if len(p.to('make', 'plan')) != 3 or p.to('make', 'plan')[2]['answers'] != asked[0]['answers']: fault('refused twice', 'trying again did not start afresh with what they had answered')
    p.done('refused twice')
    p, asked, _ = one('refused twice, and left', [CUT, BADNAME], words='a log of the lichens on our wall', ends='it this time')
    p.page.get_by_role('button', name='Leave it').click()
    p.page.wait_for_selector('.mk-box textarea')
    if p.page.locator('.mk-box textarea').input_value() != 'a log of the lichens on our wall': fault('refused twice, and left', 'their words are not in the box')
    p.done('refused twice, and left')
    # What our server says no to is said the way the other way of making an app says it.
    for name, answer, want in (('busy', {'ok': False, 'why': 'busy'}, 'The AI is busy right now'), ('the day is spent', {'ok': False, 'why': 'budget'}, 'starts again at'), ('turned down', '<!--declined-->', 'That is not something this app will'), ('switched off', {'ok': False, 'why': 'off'}, 'paused for now')):
        p, asked, _ = one(name, [answer], ends=want)
        if len(asked) != 1: fault(name, f'{len(asked)} requests')
        p.done(name)
    p, asked, _ = one('not yet', ['<!--declined:not yet-->\n<!--say {"say":"An app that several people share can\'t be made here yet."}-->'], ends='share can’t be made here yet')
    if len(asked) != 1 or p.page.get_by_role('button', name='Try again').count(): fault('not yet', f'{len(asked)} requests, or it is offered again')
    # The next wish is turned down with no words of its own: the ones for the last wish are never said for this one.
    p.make['plan'] = '<!--declined-->'
    p.go('')
    wish(p, 'another thing to count')
    p.page.wait_for_function("() => document.body.innerText.includes('That is not something this app will')", timeout=12000)
    p.done('not yet')
    # The line goes, twice, and comes back: it carries on by itself with everything they answered.
    tries = []
    p = phone(b, make={'ask': ask_of(PLAN['sleep'])})
    p.make['plan'] = lambda q: (tries.append(1), TEXT['sleep'])[1]
    real, lost = p.outside, [0]
    def patchy(route):
        if '"kind":"plan"' in (route.request.post_data or '') and lost[0] < 2:
            lost[0] += 1
            return route.abort('internetdisconnected')
        real(route)
    p.ctx.unroute(re.compile(r'^(?!' + re.escape(S.BASE) + ')'))
    p.ctx.route(re.compile(r'^(?!' + re.escape(S.BASE) + ')'), patchy)
    wish(p, 'something for sleep for my dad')
    opened(p)
    if lost[0] != 2 or len(tries) != 1: fault('no signal', f'lost {lost[0]} times, written {len(tries)} times')
    p.done('no signal')
    say('back: sent back once with the reason and never twice; then one of our own apps, or the screen that says so with everything kept')


def part_own(b):
    p = phone(b, make={'ask': ask_of(PLAN['urge'], app={'name': 'My Habits', 'model': 'habits'})})
    pg = p.page
    p.go('make?k=own')
    pg.locator('.mk-box textarea').fill('tick off my habits')
    pg.get_by_role('button', name='Start building').click()
    pg.locator('.q-look').nth(3).wait_for()
    asking.take(pg, '.q-look', 2)
    pg.locator('.q-font').first.wait_for()
    if pg.get_by_role('heading', name='Want any extras?').count(): fault('own', 'the habit tracker has no extras, and it asks for some')
    if pg.get_by_text('Type your own').count(): fault('own', 'it asks for words of theirs, and nothing here can put them in')
    if pg.get_by_role('heading', name='Who is it for?').count(): fault('own', 'it asks a question whose answer goes nowhere')
    steps(p)
    id, f = opened(p)
    page = p.read('app:' + id) or ''
    if "KEY='habits" not in page.replace(' ', '') or p.read('app-plan:' + id) or f.evaluate('document.title') != 'Second Name': fault('own', f'what opened is not our own habit tracker under the name they picked: {f.evaluate("document.title")}')
    if [q['kind'] for q in p.to('make')] != ['ask']: fault('own', f"it asked for more than the first step: {[q['kind'] for q in p.to('make')]}")
    p.done('own')
    say('own: one of our own apps, in their look and under their name, asked nothing about parts that every habit tracker has, with one request in all')


def part_today(b):
    p = phone(b, query='?i=t-secret', make={'ask': ask_of(PLAN['christmas'])})
    pg = p.page

    def start(words):
        p.sent.clear()
        p.go('make?k=' + str(time.time_ns()))
        pg.locator('.mk-box textarea').fill(words)
        pg.get_by_role('button', name='Start building').click()
        pg.locator('.q-look').nth(3).wait_for()
        said = p.words('.jn')
        asking.take(pg, '.q-look', 2)
        pg.locator('.q-opt').first.wait_for()
        pg.wait_for_timeout(400)
        return said, [q['kind'] for q in p.to('make') if q['kind'] not in ('drop', 'pick-up')]  # those are about a step it left (src/lib/hold.ts)
    said, asked = start('saving for Christmas')
    if asked != ['ask', 'design'] or 'Pick a look and the build starts' not in said: fault('today', f'the web link does not make apps as it did: {asked}, {said[:160]}')
    for query, want in ((B, ['ask']), ('?i=t-secret', ['ask']), ('?i=t-secret&design=a', ['ask', 'design']), ('?i=t-secret', ['ask', 'design'])):
        pg.goto(S.BASE + 'index.html' + query)
        pg.wait_for_selector('#app .scr')
        _, asked = start('saving for Christmas')
        if asked != want: fault('today', f'after {query} it asked for {asked}, not {want}')
    p.done('today')
    say('today: with nothing on the link apps are made as they were; ?design=b holds for the tab and ?design=a ends it')


# ------------------------------------------------------------------------------------------------------------------------------ the wait
def part_wait(b):
    # It is there before they have finished answering: the wait still stays long enough to be read, with the app itself on it.
    p = phone(b, make={'ask': ask_of(PLAN['christmas']), 'plan': TEXT['christmas']})
    p.page.evaluate("""() => { window.__w = { from: 0, to: 0, words: new Set(), game: false, real: false }; new MutationObserver(() => { const w = document.querySelector('.jn-waiting'), s = window.__w;
      if (!w && s.from && !s.to) s.to = performance.now(); if (w) { s.from = s.from || performance.now(); w.querySelectorAll('.un-text,.un-what b').forEach((x) => s.words.add(x.innerText)); if (w.querySelector('.kp')) s.game = true; if (w.querySelector('.un-win iframe')) s.real = true } }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true }) }""")
    wish(p, 'saving for Christmas with my dad')
    opened(p)
    w = p.page.evaluate('() => ({ ...window.__w, words: [...window.__w.words] })')
    if w['to'] - w['from'] < 2300: fault('wait', f"it was on the screen for {w['to'] - w['from']:.0f} thousandths of a second")
    if w['game']: fault('wait', 'a game was started for a wait of two seconds')
    if not w['real']: fault('wait', 'the app itself never showed over the sheet')
    if not {'Checking it', 'Opening it', 'Checking every button', 'Making its screens'} & set(w['words']): fault('wait', f"it did not say what it was doing: {w['words']}")
    p.done('wait')
    # It takes fourteen seconds: what is said is what has come, and how far it is goes up. (The seconds left and the game went with the old
    # wait, 23 December 2026: a percentage of what has really come stands in their place, with a bar for each step.)
    p = phone(b, make={'ask': ask_of(PLAN['christmas']), 'plan': TEXT['christmas']}, slow=14000)
    wish(p, 'saving for Christmas with my dad')
    lines, ns, bars, says = [], [], [], []
    for _ in range(120):
        got = p.page.evaluate("""() => { const w = document.querySelector('.jn-waiting .un'); return w && { n: w.querySelector('number-flow')?.value, line: [...w.querySelectorAll('.un-what b')].pop()?.innerText, say: [...w.querySelectorAll('.un-text')].pop()?.innerText, bar: w.querySelectorAll('.un-bars .is-done').length, game: !!w.querySelector('.kp'), of: [...w.querySelectorAll('.un-what > span')].pop()?.innerText, all: w.innerText, head: w.querySelector('h2').textContent } }""")
        if not got:
            if ns: break
            p.page.wait_for_timeout(150)
            continue
        if got['line'] and got['line'] not in lines: lines.append(got['line'])
        if got['say'] and got['say'] not in says: says.append(got['say'])
        ns.append(got['n']); bars.append(got['bar'])
        if re.search(r'\bcode\b|\blines?\b|\bwrit', got['all']): fault('wait', 'it speaks of writing or of code: ' + got['all'][:120])
        if got['game'] or not got['head'].startswith('Making '): fault('wait', f'a game, or no heading: {got["head"]}'); break
        p.page.wait_for_timeout(120)
    titles = set(re.findall(r'"title":\s*"([^"{}]+)"', TEXT['christmas']))
    odd = [x for x in lines if x not in titles | {'Its look', 'Its drawing', 'What it keeps', 'How it adds up', PLAN['christmas']['name'], 'Second Name'}]  # the name that was picked, once it has been
    if len(lines) < 3 or odd: fault('wait', f'what it says is in: {lines}, not in the app: {odd}')
    steps = ['Reading what you asked for', 'Working out what it keeps', 'Making its screens', 'Checking it', 'Checking every button', 'Opening it']
    if [x for x in says if x not in steps] or says != sorted(says, key=steps.index) or len(says) < 3: fault('wait', f'the steps it says: {says}')
    for what, l in (('number', ns), ('bars', bars)):
        if any(y < x for x, y in zip(l, l[1:])) or l[-1] <= l[0]: fault('wait', f'the {what} went back, or never on: {l}')
    if {98, 99} & set(ns): fault('wait', f'it said 98 or 99: {ns}')
    opened(p)
    p.done('wait')
    say(f'wait: two and a half seconds at the least; in a long one it goes from {ns[0]} to {ns[-1]} per cent and never back, and names what has come ({", ".join(lines[:5])})')


# ----------------------------------------------------------------------------------------------------------------- what they bring in with them
def part_bring(b):
    FIRST = {'t': 'first', 'what': 'your children', 'fields': [{'id': 'name', 'label': 'Name', 'type': 'text', 'need': True, 'eg': 'Ava'}, {'id': 'budget', 'label': 'To spend', 'type': 'number', 'eg': '100'}]}

    def type_them(p):
        pg = p.page
        pg.get_by_role('button', name='Add one').click()
        for name, sum in (('Quillon', '120'), ('Persimmon <i>x</i>', '80')):
            pg.locator('.jn-first input').nth(0).fill(name)
            pg.locator('.jn-first input').nth(1).fill(sum)
            pg.locator('.jn-firstbar').get_by_role('button', name='Add', exact=True).click()
        pg.locator('.jn-firstbar').get_by_role('button', name='Done').click()
        pg.wait_for_timeout(250)
        pg.locator('.scr-foot, .aq-foot').get_by_role('button', name='Done').click()

    # The list for them is the second one the app keeps (on the engine as it was, they went to the first and were gone).
    p = phone(b, make={'ask': ask_of(PLAN['christmas'], also=[FIRST]), 'plan': TEXT['christmas']})
    wish(p, 'saving for Christmas with my dad', bring=type_them)
    id, f = opened(p)
    p.page.wait_for_timeout(700)
    rows = (p.read('d:' + id) or {}).get('plan', {}).get('e', {})
    if [(x.get('name'), x.get('budget')) for x in rows.get('children', [])] != [('Quillon', 120), ('Persimmon <i>x</i>', 80)]: fault('bring', f'what they typed in is not in the list it is for: {rows}')
    if 'Quillon' not in seen(f) or 'Persimmon <i>x</i>' not in seen(f): fault('bring', f'it does not show, or not as the plain words it is: {seen(f)[:300]}')
    if any('Quillon' in json.dumps(q) for _, q in p.sent) or 'Quillon' in (p.read('app-plan:' + id) or ''): fault('bring', 'what they typed in was sent, or is in the description')
    if 'name (Name, text, always there); budget (To spend, number)' not in p.to('make', 'plan')[0].get('imp', ''): fault('bring', f"the AI was not told what to have room for: {p.to('make', 'plan')[0].get('imp')}")
    p.page.reload()
    _, f = opened(p)
    if seen(f).count('Quillon') != 1: fault('bring', f"after loading again it shows {seen(f).count('Quillon')} times")
    p.done('bring')
    # An app with no room for them goes back with that as the reason. With none the second time either, they are told, not left to find out.
    p = phone(b, make={'ask': ask_of(PLAN['sleep'], also=[FIRST]), 'plan': TEXT['sleep']})
    # Every line that is said, as it is said: a slow machine looked after it had gone (25 December 2026).
    p.page.evaluate("() => { window.__said = ''; new MutationObserver((l) => l.forEach((m) => m.addedNodes.forEach((n) => { window.__said += ' ' + (n.textContent || ''); }))).observe(document.body, { childList: true, subtree: true }); }")
    wish(p, 'something for sleep for my dad', bring=type_them)
    opened(p)
    asked = p.to('make', 'plan')
    if len(asked) != 2 or 'name, budget' not in asked[1]['back']['why']: fault('bring', f'an app with no list for them was not sent back: {len(asked)} requests')
    if 'no list for what you put in' not in p.page.evaluate('() => window.__said + document.body.innerText'): fault('bring', 'they were not told that it has no list for them')
    p.done('bring')
    say('bring: what they typed in is in the list it is for, once, and went nowhere; an app with no list for it is sent back, and if it still has none they are told')


# ------------------------------------------------------------------------------------------------------------ used, closed, loaded again
CLOCK = datetime(2026, 12, 15, 12, 40)


def example(k):
    """The example content of one of the twelve as the engine would have saved it (kit/plan/demo; "@-2 07:15" is two days ago)."""
    d = json.loads((ROOT / f'kit/plan/demo/{k}.json').read_text())

    def at(v):
        m = re.fullmatch(r'@(-?\d+)(?: (\d\d):(\d\d))?', v) if isinstance(v, str) else None
        if not m: return v
        day = datetime(CLOCK.year, CLOCK.month, CLOCK.day) + timedelta(days=int(m[1]))
        return int((day + timedelta(hours=int(m[2]), minutes=int(m[3]))).timestamp() * 1000) if m[2] else day.strftime('%Y-%m-%d')
    rows = {c: [{'id': x.get('id') or f'{c}{i}', 't': int(CLOCK.timestamp() * 1000) - (len(l) - i) * 1000, **{f: [at(y) for y in v] if isinstance(v, list) else at(v) for f, v in x.items()}} for i, x in enumerate(l)] for c, l in d.get('e', {}).items() if c in PLAN[k]['keep']}
    return {'v': 1, 'born': at(d['born']) if d.get('born') else CLOCK.strftime('%Y-%m-%d'), 'set': {f: at(v) for f, v in d.get('set', {}).items()}, 'e': rows, 'picks': d.get('picks', {}), 'own': {}, 'asked': True}


class Held(E.Real):
    """One of the twelve in Everything, for the taps in tests/plan.py: its own frame, and its own store on the phone."""

    def __init__(self, p, id):
        self.quick, self.p, self.pg, self.id, self.errs = True, p, p.page, id, []
        self.load('')

    def load(self, doc):
        self.p.go('t/' + self.id)
        self.pg.reload()
        self.fr = opened(self.p)[1]

    def saved(self):
        self.pg.wait_for_timeout(650)  # written to the phone a moment after the app saves
        return (self.p.read('d:' + self.id) or {}).get('plan')


def part_saved(b):
    n = 0
    for k in KEYS:
        id = 'pl' + k
        p = phone(b, size=(390, 844), tools=[tool(id, PLAN[k]['name'])], kept={id: TEXT[k]}, saved={id: example(k)})
        p.ctx.clock.install(time=CLOCK)
        try:
            a = Held(p, id)
            for sees in getattr(E, 'use_' + k)(a):
                before, screen = a.saved(), a.js('() => UI.top()')
                a.load('')
                if a.js('() => PLAN.state()')['e'] != before['e']: fault(k, 'what was kept is not what came back')
                if screen.startswith('s-'): a.go(screen[2:])
                if sees not in a.words(): fault(k, f'"{sees}" was gone after it was loaded again: {a.words()[:100]}')
                n += 1
            if p.read('app-plan:' + id) != TEXT[k]: fault(k, 'using it changed its description')
        except Exception as x:
            fault(k, 'used in Everything: ' + str(x).split('\n')[0][:200])
        p.done(k)
    say(f'saved: {len(KEYS)} described apps used by tapping in the built app and loaded again {n} times, with everything in them')


# ------------------------------------------------------------------------------------------------------------------------------- a change
# Every short note our page puts up, because one is gone again in two seconds.
NOTES = "() => { window.__notes = []; new MutationObserver(() => { const t = document.querySelector('.k-toast'); if (t) window.__notes.push(t.innerText) }).observe(document.body, { childList: true, subtree: true, characterData: true }) }"


def ask_change(p, id, words):
    p.page.evaluate(NOTES)
    p.go('t/' + id)
    p.page.wait_for_selector('.ap-frame.is-loaded')
    L.customise(p.page)
    p.page.locator('.cu-box textarea').fill(words)
    p.page.locator('.cu').get_by_role('button', name='Change it').click()


def part_change(b):
    k, id = 'christmas', 'plxmas01'
    P = PLAN[k]
    data = example(k)
    was = json.dumps({**P, 'name': 'Noel Tin'})  # a name they typed is in the app, and never in what is sent
    mine = tool(id, 'Noel Tin', given=P['name'], wish='saving for Christmas')
    better = json.loads(json.dumps(P))
    better['screens'][0]['blocks'].insert(0, {'say': 'Every pound counts'})
    lost = json.loads(json.dumps(better).replace('payins', 'money1'))
    kind = json.loads(json.dumps(better))
    kind['keep']['children']['has']['budget'] = 'To spend on them: text'

    def one(name, answers, words, ends='open', check=None):
        got = iter(answers)
        p = phone(b, tools=[mine], kept={id: was}, saved={id: data}, make={'replan': lambda q: next(got, 'nothing more'), **({'check': check} if check else {})})
        ask_change(p, id, words)
        if ends == 'open':
            L.made(p.page)
            if id not in p.page.evaluate('() => location.hash'): fault(name, 'they are not where they were')
        else: p.page.wait_for_function('(w) => document.body.innerText.includes(w)', arg=ends, timeout=20000)
        none_of(p, name)
        asked = p.to('make', 'replan')
        said = json.dumps(asked)
        for row in data['e'].values():
            for x in row:
                for v in x.values():
                    if isinstance(v, str) and len(v) > 4 and re.search('[a-z]', v) and v in said and v not in json.dumps(P): fault(name, f'something they had saved was sent: {v}')
        if 'Noel Tin' in said: fault(name, 'the name they typed was sent')
        if p.read('d:' + id) != {'plan': data} and (p.read('d:' + id) or {}).get('plan', {}).get('e') != data['e']: fault(name, 'what they saved is not what it was')
        return p, asked

    # Kept, and shown: then undone, and undone again.
    p, asked = one('a change', [json.dumps(better)], 'say something kind at the top')
    if len(asked) != 1 or set(asked[0]) - {'kind', 'wish', 'plan', 'ask', 'code', 'device', 'age', 'v', 'pol', 'app_v', 'job'} or json.loads(asked[0]['plan']) != P or asked[0]['ask'] != 'say something kind at the top': fault('a change', f'the request is not the one agreed: {sorted(asked[0])}')
    if len(p.to('make', 'check')) != 1 or 'plan' not in p.to('make', 'check')[0]: fault('a change', 'the new description was not read before it took the place of the old one')
    if 'Every pound counts' not in seen(p.inner()) or kept_plan(p, id)['name'] != 'Noel Tin': fault('a change', f'it does not show, or the name is gone: {seen(p.inner())[:90]}')
    if p.read('app-plan-prev:' + id) != was: fault('a change', 'the version before was not kept')
    # Customise is still open over it, and Undo stands at its top (the note under it is hidden while the two versions are shown: customise.css).
    at = p.page.locator('.cu-head').get_by_role('button', name='Undo the last change')
    if not at.count() or not at.is_visible(): fault('a change', 'there is no Undo where the change was asked for')
    for n, want in ((1, False), (2, True)):
        undo(p)
        if ('Every pound counts' in seen(p.inner())) != want or kept_plan(p, id)['name'] != 'Noel Tin': fault('undo', f'number {n} did not put it {"forward again" if want else "back"}')
    p.done('a change')
    # A list with their money in it under another name, then a field of another kind: asked for once more, with the reason.
    for name, first, part in (('a name lost', lost, 'payins'), ('a kind changed', kind, 'children.budget')):
        p, asked = one(name, [json.dumps(first), json.dumps(better)], 'say something kind at the top')
        if len(asked) != 2 or part not in asked[1].get('why', ''): fault(name, f"it was not asked for again with the reason: {asked[-1].get('why')}")
        else: print(f"    {name}: “{asked[1]['why'][:120]}”")
        if 'Every pound counts' not in seen(p.inner()): fault(name, 'the second answer is not the one that was used')
        p.done(name)
    # Lost twice, or not to be opened twice: the app stays exactly as it was.
    for name, answers in (('lost twice', [json.dumps(lost), json.dumps(lost)]), ('refused twice', [CUT, 'sorry']), ('nothing changed', [json.dumps(P), json.dumps(P)])):
        p, asked = one(name, answers, 'say something kind at the top', ends='did not fit this time')
        if len(asked) != 2 or p.read('app-plan:' + id) != was or p.read('app-plan-prev:' + id): fault(name, f'{len(asked)} requests, and the app is not as it was')
        p.done(name)
    # The thing they ask to be rid of may go, although there is something in it; undo has it back with all it held.
    gone = json.loads(json.dumps(P))
    del gone['keep']['presents']
    gone['nums'] = {a: s for a, s in gone.get('nums', {}).items() if 'presents' not in s}
    gone = {'name': P['name'], 'look': P['look'], 'keep': {'payins': P['keep']['payins'], 'children': {**P['keep']['children'], 'under': '{budget}', 'row': ['{name}', '', '{budget}'], 'page': [{'say': '{budget} to spend'}]}}, 'set': P.get('set', {}),
            'screens': [{'id': 'pot', 'title': 'The pot', 'icon': 'gift', 'lead': [{'big': '{sum(payins, amount)}', 'label': 'in the pot'}], 'blocks': [{'list': 'children', 'title': 'Who it is for'}]}]}
    p, asked = one('something they asked to go', [json.dumps(gone)], 'take the presents out, I only want the pot')
    if len(asked) != 1: fault('something they asked to go', f"it was argued with: {asked[-1].get('why')}")
    undo(p)
    if len(p.inner().evaluate('() => PLAN.state()')['e'].get('presents', [])) != len(data['e']['presents']): fault('something they asked to go', 'undo did not bring back what was in it')
    p.done('something they asked to go')
    # Turned down by whoever reads it: as it was, and said.
    p, asked = one('turned down', [json.dumps(better)], 'say something kind at the top', ends='not something this app will', check={'ok': True, 'safe': False, 'why': 'harm'})
    if p.read('app-plan:' + id) != was: fault('turned down', 'the app is not as it was')
    p.done('turned down')
    p, asked = one('cannot be done', ['<!--declined:not yet-->\n<!--say {"say":"That can\'t be added to an app here yet, so your app is as it was."}-->'], 'let my friends join in', ends='be added to an app here yet')
    if len(asked) != 1 or p.read('app-plan:' + id) != was: fault('cannot be done', f'{len(asked)} requests')
    p.done('cannot be done')
    say('change: used only when everything they have written down is still there under its name and kind; one try more with the reason; else as it was; undo both ways')


# --------------------------------------------------------------------------------------------------------- the phone is switched off meanwhile
def part_closed(b):
    """The page is loaded again while an app is made, and again while it is changed: it goes on by itself, with everything they had picked."""
    k = 'christmas'
    better = json.loads(TEXT[k])
    better['screens'][0]['blocks'].insert(0, {'say': 'Every pound counts'})
    p = phone(b, make={'ask': ask_of(PLAN[k]), 'plan': TEXT[k], 'replan': json.dumps(better)}, slow=12000)
    wish(p, 'saving for Christmas with my dad', font=4, typed='Tin of Joy')  # its own letters come first
    p.page.wait_for_selector('.jn-waiting')
    p.page.wait_for_timeout(1500)
    p.page.reload()
    id, f = opened(p, timeout=60000)
    kept, asked = kept_plan(p, id), p.to('make', 'plan')
    if len(p.to('make', 'ask')) != 1 or len({json.dumps(bare(q), sort_keys=True) for q in asked}) != 1: fault('closed', f"it did not go on from where it was: {[q['kind'] for q in p.to('make')]}")
    if kept['name'] != 'Tin of Joy' or kept['look']['font'] != 'youngserif' or kept['look']['page'] != LOOKS[2][1]: fault('closed', f"what they had picked is gone: {kept['name']}, {kept['look']['font']}, {kept['look']['page']}")
    if [x for x in keys_of(p) if x == 'build-now']: fault('closed', 'what was kept to go on from is still there once it is open')
    ask_change(p, id, 'say something kind at the top')
    p.page.wait_for_timeout(2500)
    p.page.reload()
    p.page.wait_for_function("(i) => location.hash.startsWith('#/t/' + i)", arg=id, timeout=60000)
    p.page.wait_for_selector('.ap-frame.is-loaded')
    p.page.wait_for_timeout(500)
    if 'Every pound counts' not in seen(p.inner()) or kept_plan(p, id)['name'] != 'Tin of Joy' or p.read('app-plan-prev:' + id) != json.dumps(kept, ensure_ascii=False, separators=(',', ':')): fault('closed', 'a change that was under way was not gone on with')
    p.done('closed')
    # Begun this way and opened again with the switch the other way: its look and answers stand, and it is written as the other way writes.
    p = phone(b, make={'ask': ask_of(PLAN[k]), 'plan': TEXT[k]}, slow=20000)
    wish(p, 'saving for Christmas with my dad')
    p.page.wait_for_selector('.jn-waiting')
    at = p.page.evaluate('location.hash')
    p.sent.clear()
    p.page.goto(S.BASE + 'index.html?i=t-secret&design=a' + at)
    p.page.wait_for_selector('.jn')
    p.page.wait_for_timeout(2500)
    if [q['kind'] for q in p.to('make') if q['kind'] in ('ask', 'plan', 'design')] != ['design']: fault('closed', f"opened again the other way it asked for {[q['kind'] for q in p.to('make')]}")
    p.done('closed')
    say('closed: switched off while it was made, and while it was changed: it goes on by itself, asked for nothing again, with everything they had picked')


# ------------------------------------------------------------------------------------------------------------------- a name, a colour, a font
def part_dress(b):
    k, id = 'christmas', 'plxmas02'
    data = example(k)
    p = phone(b, tools=[tool(id, PLAN[k]['name'])], kept={id: TEXT[k]}, saved={id: data})
    p.page.locator('.h-ban, .h-icon2').first.dispatch_event('contextmenu')
    p.page.locator('.h-hold-act', has_text='Rename').click()
    p.page.wait_for_timeout(500)  # the sheet puts the old name in its box as it opens; nobody types sooner than that
    p.page.locator('.k-sheet input').fill('Mum’s <b>pot</b>')
    p.press('Save')
    p.page.wait_for_timeout(300)
    new = kept_plan(p, id)
    if new['name'] != 'Mum’s <b>pot</b>' or {**new, 'name': 0} != {**PLAN[k], 'name': 0}: fault('dress', f"renaming changed more than the name: {new['name']}")
    _, f = (p.go('t/' + id), opened(p))[1]
    if f.evaluate('document.title') != 'Mum’s <b>pot</b>' or f.evaluate("document.querySelectorAll('title').length") != 1: fault('dress', f'the app does not know its new name: {f.evaluate("document.title")}')
    if p.read('d:' + id) != {'plan': data}: fault('dress', 'renaming it changed what was saved')
    if p.read('app-plan-prev:' + id): fault('dress', 'renaming counts as a change to undo')
    p.done('dress')
    # The colour and the font picked while it is made: in the description, on the screen, and followed by a drawing that spelt the colour out.
    spelt = json.loads(TEXT[k])
    spelt['look']['seed'] = LOOKS[2][4]
    first = next(iter(spelt['art']))
    spelt['art'][first]['draw'].append(f'circle 20 20 6 {LOOKS[2][4]}')
    p = phone(b, make={'ask': ask_of(PLAN[k]), 'plan': json.dumps(spelt)})
    wish(p, 'saving for Christmas with my dad', look=2, font=4, typed='Tin of Joy')  # its own letters come first
    id, f = opened(p)
    kept = kept_plan(p, id)
    if kept['look']['font'] != 'youngserif' or p.read('app-font:' + id) != 'youngserif': fault('dress', f"the font picked is not in it: {kept['look']['font']}")
    if not f.evaluate("document.fonts.ready.then(() => [...document.fonts].some((x) => x.family.includes('youngserif') && x.status === 'loaded'))"): fault('dress', 'the font picked is not the one on the screen')
    if kept['look']['seed'] != LOOKS[2][4] or kept['look']['seed'] not in kept['art'][first]['draw'][-1]: fault('dress', f"the app is not in its look's own colour, or its drawing is not: {kept['art'][first]['draw'][-1]}")
    if kept['name'] != 'Tin of Joy' or any('Tin of Joy' in json.dumps(q) for _, q in p.sent): fault('dress', 'the name they typed is not on it, or was sent')
    p.done('dress')
    say('dress: a new name and a font are in the description and on the screen, in the look\'s own colour, and nothing they saved has moved')


# ------------------------------------------------------------------------------------------------------------------- where an app is sent
def part_send(b):
    k = 'christmas'
    only = lambda where, body, name: (fault(where, f'it is not the description: {str(body)[:60]}') if not str(body).startswith('{') else None,
                                      fault(where, 'our own code went with it') if len(body) > 20000 or 'pl-num' in body or '<html' in body else None,
                                      fault(where, f"the name in it is {json.loads(body)['name']}") if str(body).startswith('{') and json.loads(body)['name'] != name else None)
    helper = {'invite': 't-secret', 'seen': True, 'help': 'yes', 'track': False, 'sound': False, 'age': ''}
    p = phone(b, make={'ask': ask_of(PLAN[k]), 'plan': TEXT[k], 'replan': json.dumps({**PLAN[k], 'foot': 'A small thing to say.'})}, things={'settings': helper})
    wish(p, 'saving for Christmas with my dad', typed='Tin of Joy')
    id, f = opened(p)
    f.get_by_role('button', name='Put money in').click()
    p.page.wait_for_timeout(600)
    p.page.wait_for_timeout(400)
    kept = [q for q in p.to('keep') if q.get('kind') == 'app']
    if len(kept) != 1: fault('send', f'a helper sent {len(kept)} apps')
    for q in kept: only('what a helper sends', q.get('html', ''), PLAN[k]['name'])
    ask_change(p, id, 'say something small at the end')
    L.made(p.page)
    L.close(p.page)
    after = [q for q in p.to('keep') if q.get('kind') == 'app'][1:]
    if len(after) != 1: fault('send', f'{len(after)} apps were sent after a change')
    for q in after: only('what a helper sends after a change', q.get('html', ''), PLAN[k]['name'])
    from_settings(p, 'Report this app')
    p.press('It does not work properly')
    p.page.wait_for_timeout(500)
    if len(p.to('report')) != 1: fault('send', f'{len(p.to("report"))} reports went')
    for q in p.to('report'): only('a report', q.get('body', ''), PLAN[k]['name'])
    if any('Tin of Joy' in json.dumps(q) for _, q in p.sent): fault('send', 'the name they typed left the phone')
    p.done('send')
    # Not asked yet whether they help: nothing goes, and what waits is only which app it was.
    p = phone(b, make={'ask': ask_of(PLAN[k]), 'plan': TEXT[k]}, things={'settings': {**helper, 'help': ''}})
    wish(p, 'saving for Christmas with my dad')
    opened(p)
    held = p.read('keep-held') or []
    if p.to('keep') or not any(x.get('kind') == 'app' and not x.get('html') for x in held): fault('send', f'before they were asked: {len(p.to("keep"))} sent, held {[(x.get("kind"), len(x.get("html") or "")) for x in held]}')
    p.done('send')
    say('send: a report and what a helper sends are the description, under the name the AI gave it, with no page and none of our code')


def part_remove(b):
    k, id = 'christmas', 'plxmas03'
    p = phone(b, tools=[tool(id, PLAN[k]['name'])], kept={id: TEXT[k]}, saved={id: example(k)}, things={'app-plan-prev:' + id: TEXT[k], 'app-font:' + id: 'newsreader', 'app-import:' + id: []})
    p.enter(id)
    from_settings(p, 'Remove this app')
    p.page.locator('.k-sheet').get_by_role('button', name='Remove it').click()
    p.page.wait_for_timeout(900)
    if [g['tool']['id'] for g in p.read('tools-gone') or []] != [id]: fault('remove', 'it does not wait in the tray')
    empty_tray(p)
    left = [x for x in keys_of(p) if id in x]
    if left: fault('remove', f'left behind: {left}')
    if p.read('tools'): fault('remove', 'it is still in the library')
    p.done('remove')
    say('remove: nothing of it is left on the phone')


# ------------------------------------------------------------------------------------------------------------- three kinds of app on one phone
SCROLL = "(y) => { const s = [...document.querySelectorAll('.scr-body, .h-bans, .scr')].find((x) => x.scrollHeight > x.clientHeight + 40); if (s) s.scrollTop = y }"


def part_three(b):
    mine = [tool('aiapp001', 'Plant Diary', 2), tool('skinapp1', 'Skincare Routine', 1), tool('plxmas04', PLAN['christmas']['name'])]
    pages = {'aiapp001': S.app('<h1>Plants</h1>'), 'skinapp1': S.page_of('skincare')}
    for query in ('?i=t-secret', B):
        way = 'descriptions' if 'design' in query else 'pages'
        p = phone(b, tools=mine, pages=pages, kept={'plxmas04': TEXT['christmas']}, saved={'plxmas04': example('christmas')}, query=query)
        for id, want in (('aiapp001', 'The fern by the window'), ('skinapp1', ''), ('plxmas04', 'in the pot')):
            f = p.enter(id)
            if want not in seen(f) or len(seen(f)) < 40: fault('three', f'{id} did not open while new apps are made as {way}: {seen(f)[:80]}')
        p.go('')
        p.page.wait_for_selector('.h-ban')
        p.page.wait_for_timeout(1200)
        p.page.evaluate(SCROLL, 9000)  # a card is drawn once it is near the screen
        p.page.wait_for_timeout(2500)
        faces = [seen(x.content_frame()) for x in p.page.query_selector_all('.h-ban iframe')]
        if len(faces) != 3 or not any('in the pot' in x for x in faces): fault('three', f'the library shows {len(faces)} of the three: {[x[:30] for x in faces]}')
        p.done('three')
    # Twenty of them: each page is made once, however often the library is drawn and scrolled.
    many = [f'plmany{i:02}' for i in range(20)]
    p = phone(b, tools=[tool(x, f'App {i}', i) for i, x in enumerate(many)], kept={x: {**PLAN[KEYS[i % 12]], 'name': f'App {i}'} for i, x in enumerate(many)}, query='?i=t-secret')
    p.page.add_init_script("(() => { if (top !== window) return; const real = JSON.parse; window.__read = 0; JSON.parse = function (t, r) { if (typeof t === 'string' && t.length > 2500 && t.includes('\"screens\"')) window.__read++; return real.call(this, t, r) } })()")
    p.page.reload()
    p.page.wait_for_selector('.h-ban, .h-icon2, .h-tile')
    p.page.wait_for_timeout(2500)
    first = p.page.evaluate('window.__read')
    for y in (600, 2400, 0, 5000, 0):
        p.page.evaluate(SCROLL, y)
        p.page.wait_for_timeout(300)
    again = p.page.evaluate('window.__read')
    if not 20 <= first <= 24 or again != first: fault('three', f'twenty apps were made into pages {first} times, and {again - first} times more while scrolling')
    p.done('three')
    say(f'three: an app the AI wrote, one of our own and a described one open on one phone, whichever way new ones are made; twenty are drawn from {first} readings')


def part_fault(b):
    """A fault in the engine, as it starts and later, with something they wrote in its words."""
    throws = "if (top !== window) addEventListener('DOMContentLoaded', () => { if (document.documentElement.dataset.plan) { setTimeout(() => { throw new Error(\"planted fault 'Mum’s tablets'\") }, 300); setTimeout(() => { throw new Error('planted fault again') }, 900) } })"
    for query in (B, B + '&apple=1'):
        # The App Store version opens only the closed kind (kit/plan/closed.js).
        text = (ROOT / 'kit/plan/closed/christmas.json').read_text() if 'apple' in query else TEXT['christmas']
        p = phone(b, tools=[tool('plxmas05', 'Pot')], kept={'plxmas05': text}, query=query)
        p.page.add_init_script(throws)
        p.page.reload()
        p.go('t/plxmas05')
        p.page.wait_for_selector('.ap-frame.is-loaded')
        p.page.wait_for_timeout(2500)
        if p.to('make'): fault('fault', f"it asked for {p.to('make')[0].get('kind')}")
        if p.page.locator('.ap-fault, .ap-mend').count(): fault('fault', 'it offers to have it written again')
        if any('tablets' in json.dumps(q) for _, q in p.sent): fault('fault', 'what they wrote was sent')
        if not seen(p.inner()): fault('fault', 'the app is gone')
        p.done('fault')
    say('fault: a fault in a described app is never sent to be mended, and nothing of what it said leaves the phone')


# --------------------------------------------------------------------------------------------------------------------- the engine's own faults
RUNS_OFF = """() => { const o = []; document.querySelectorAll('.ui-screen:not([hidden]) .pl-num').forEach((e) => { const r = document.createRange(); r.selectNodeContents(e); const t = r.getBoundingClientRect(), box = e.closest('.pl-two > div, .pl-leadin, .pl-in').getBoundingClientRect(); if (t.width && t.right > Math.min(box.right, innerWidth - 10) + 1) o.push(e.innerText.slice(0, 30) + ' by ' + Math.round(t.right - Math.min(box.right, innerWidth - 10))) }); return o }"""


SETTINGS = """() => { const s = document.getElementById('set'), all = [...s.querySelectorAll('.pl-seth, .ui-sethead, [data-part=body] .ui-section, .ui-hostrows')], at = all.map((e) => e.getBoundingClientRect());
  return { small: getComputedStyle(s.querySelector('.ui-nav-title')).opacity, order: all.map((e) => ['ui-hostrows', 'pl-seth', 'ui-sethead', 'ui-section'].find((c) => e.classList.contains(c))), hole: Math.round(at[at.length - 1].top - at[at.length - 2].bottom) } }"""


def part_engine(b):
    # A dare in every frame, in a heavy type and in a typewriter's, alone and beside a drawing. On the engine as it was, 38 of the 72 ran off.
    dare = 'Beat 40 seconds standing on one leg with your eyes shut'
    apps, n = {}, 0
    for frame in ('page', 'band', 'sheet', 'scene', 'dock', 'label', 'ledger', 'index', 'board'):
        for art in (0, 1):
            for font, weight in (('archivo', 'heavy'), ('plexmono', 'bold')):
                for words in (dare, 'Fingerprints'):
                    n += 1
                    apps[f'plw{n:03}'] = {'name': f'{frame}{art}{font}{len(words)}', 'look': {'seed': '#3a5bdc', 'page': '#ffffff', 'ink': '#16161a', 'frame': frame, 'nav': 'icons', 'font': font, 'weight': weight}, 'keep': {'things': {'one': 'thing', 'has': {'name': 'Name: text', 'on': 'When: date'}}},
                                          **({'art': {'dot': {'view': '100 100', 'at': 'right', 'draw': ['circle 50 50 40 #c42a1c']}}} if art else {}),
                                          'screens': [{'id': 'a', 'title': 'Today', 'icon': 'list', **({'art': 'dot'} if art else {}), 'lead': [{'big': words, 'label': 'Do this one', 'sub': 'And then rest'}], 'blocks': [{'list': 'things', 'empty': 'Nothing yet.'}]}]}
    apps['plbored1'], apps['pllego01'], apps['plunit01'] = OTHER['bored'], OTHER['lego'], PLAN['warhammer']
    p = phone(b, size=SE, tools=[tool(i, a['name']) for i, a in apps.items()], kept=apps, query='?i=t-secret')
    off = []
    for i, a in apps.items():
        p.go('t/' + i)
        try: _, f = opened(p)
        except Exception as x:
            fault('engine', f"{a['name']} never opened")
            continue
        f.evaluate('() => document.fonts.ready')
        p.page.wait_for_timeout(60)
        over = f.evaluate(RUNS_OFF)
        if over: off.append(f"{a['name']}: {over[0]}")
        if i == 'plunit01' and 'Add a unit' not in seen(f): fault('engine', f'it does not say "Add a unit": {seen(f)[:160]}')
        if i == 'pllego01':
            words = seen(f)
            btn = f.locator('.pl-empty + .pl-btns .pl-btn')
            if btn.count() != 1 or 'Add a set' not in words: fault('engine', f'an empty first screen has nothing to do on it: {words[:120]}')
            else:
                a = Held(p, i)
                a.fr.locator('.pl-empty + .pl-btns .pl-btn').click()
                a.fr.locator('.ui-sheet.is-open').wait_for()
                p.page.wait_for_timeout(400)
                a.fill('Name', 'The red barn')
                a.tap('Built')
                a.fill('What you paid', '89')
                a.tap('Save')
                if [x.get('name') for x in E.e(a, 'sets')] != ['The red barn'] or 'The red barn' not in a.words() or a.fr.locator('.pl-btns.is-first').count(): fault('engine', f'the button did not add one, or is still there once there is one: {a.words()[:120]}')
    if off: fault('engine', f'{len(off)} of {len(apps)} run off the edge at 375: {off[:4]}')
    p.done('engine')
    # Its settings, in the strip: the title once, the app's own card under it, and Report and Remove straight after the last group.
    p = phone(b, size=SE, tools=[tool('plset001', PLAN['sourdough']['name'])], kept={'plset001': TEXT['sourdough']})
    p.go('t/plset001')
    _, f = opened(p)
    from_settings(p, 'App settings')
    p.page.wait_for_timeout(1200)
    got = f.evaluate(SETTINGS)
    if got['small'] != '0' or got['order'] != ['pl-seth', 'ui-sethead', 'ui-section', 'ui-section', 'ui-hostrows'] or got['hole'] > 24: fault('engine', f'its settings are not laid out as they should be: {got}')
    p.done('engine')
    say(f'engine: a dare fits in every frame, type and place at 375 ({len(apps)} looked at), and an empty first screen has its main action as a button')


# ---------------------------------------------------------------------------------------------------------------------- the App Store version
# The App Store version opens only what kit/plan/closed.js allows (row 7.7), so here the descriptions are the ones the AI is shown.
CLOSED = {k: (ROOT / f'kit/plan/closed/{k}.json').read_text() for k in ('christmas', 'sleep')}


def part_store(b):
    TEXT, PLAN, k = CLOSED, {x: json.loads(t) for x, t in CLOSED.items()}, 'christmas'
    CUT = TEXT['sleep'][:len(TEXT['sleep']) * 2 // 3]
    passed, stopped = {'ok': True, 'safe': True, 'passed': True}, {'ok': True, 'safe': False, 'passed': False, 'why': 'words', 'fix': 'Take out the line about luck and change nothing else.', 'pass': 'signed-by-us'}
    lucky = json.dumps({**PLAN[k], 'foot': 'You will win at the races.'})
    ios = S.IOS if (S.IOS / 'index.html').exists() and 'kind:`plan`' in ''.join(x.read_text() for x in (S.IOS / 'assets').glob('index-*.js')) else None
    for name, at, query in (('the App Store version', '', B + '&apple=1'), ('the iPhone app', 'ios/', '')):
        if at and not ios:
            print('  the iPhone build made with VITE_DESIGN=plan is not here (IOS=...): that half is left out')
            continue
        age = {'settings': {'invite': 't-secret', 'seen': True, 'help': 'no', 'track': False, 'sound': False, 'age': 'adult'}}
        asks = {'ask': '{"t":"pass","pass":"wish-pass"}\n' + ask_of(PLAN[k])}
        # Passed: it opens. The pass that came with the wish goes with the request for the app, and with the reading of it.
        p = phone(b, make={**asks, 'plan': TEXT[k], 'check': passed}, query=query, at=at, things=age)
        wish(p, 'saving for Christmas with my dad')
        id, f = opened(p)
        none_of(p, name)
        if [q.get('pass') for q in p.to('make') if q['kind'] in ('plan', 'check')] != ['wish-pass'] * 2: fault(name, f"the pass did not go with it: {[(q['kind'], q.get('pass')) for q in p.to('make')]}")
        if p.to('make', 'plan')[0].get('age') is None: fault(name, 'the age did not go with it')
        if 'week to save' not in seen(f).lower(): fault(name, f'it did not open: {seen(f)[:200]}')
        if p.page.locator('.sh-ai').count(): fault(name, 'the bar over a described app says who made it')
        p.go('')
        p.page.locator(f'.h-ban[data-tid="{id}"]').dispatch_event('contextmenu')
        p.page.wait_for_selector('.h-hold-facts')
        row = p.words('.h-hold-facts')
        if 'Added' not in row or 'AI-made' in row or 'look things up' in row: fault(name, f'under its held card in the library: "{row[:110]}"')
        p.done(name)
        # Stopped for one thing: put right once, in our server's own words and with its own pass, then read again.
        reads = iter([stopped, passed])
        p = phone(b, make={**asks, 'plan': lucky, 'check': lambda q: next(reads), 'replan': TEXT[k]}, query=query, at=at, things=age)
        wish(p, 'saving for Christmas with my dad')
        id, f = opened(p)
        fix = p.to('make', 'replan')
        if len(fix) != 1 or fix[0]['ask'] != stopped['fix'] or fix[0]['pass'] != 'signed-by-us' or 'races' not in fix[0]['plan']: fault(name, f'it was not put right the one way agreed: {[(q.get("ask"), q.get("pass")) for q in fix]}')
        if 'races' in (p.read('app-plan:' + id) or 'races') or len(p.to('make', 'check')) != 2: fault(name, 'what opened is not what was passed')
        p.done(name)
        # Somebody of 15 has no AI here (24 December 2026): the ready-made apps, nothing of the AI's asked for, and none of the three kept from them.
        p = phone(b, make={**asks, 'plan': CUT}, query=query, at=at, things={'settings': {**age['settings'], 'age': 'teen'}})
        p.page.locator('.rd-row').first.wait_for(timeout=15000)
        if p.page.locator('.h-start').count() or p.to('make'): fault(name, 'somebody of 15 has a way to the AI')
        if p.page.locator('.rd-row[data-model=calories]').count(): fault(name, 'somebody of 15 is offered our calorie app')
        p.done(name)
        # Stopped twice: it never opens.
        p = phone(b, make={**asks, 'plan': lucky, 'check': stopped, 'replan': lucky}, query=query, at=at, things=age)
        wish(p, 'saving for Christmas with my dad')
        p.page.wait_for_function("() => /Not this one|could not (write|make) it/.test(document.body.innerText)", timeout=15000)
        if len(p.to('make', 'replan')) != 1 or [x for x in keys_of(p) if x.startswith('app-plan:')]: fault(name, 'an app that was stopped twice is on the phone, or was tried again')
        p.done(name)
    say('store: read before it opens, with the wish’s own pass; put right once in our server’s words and read again; stopped twice, it never opens')


def shots(b, out):
    """The whole way through, a picture of every screen: four apps, one for each size and each of light and dark."""
    out.mkdir(parents=True, exist_ok=True)
    for size, dark, k, look in ((SE, False, 'sourdough', 0), (SE, True, 'warhammer', 1), (PRO, False, 'christmas', 2), (PRO, True, 'sleep', 1)):
        P, n = PLAN[k], [0]

        def changed(q):
            new = json.loads(q['plan'])  # the app they are looking at, in the look they picked, and one thing more
            new['screens'][0]['blocks'].insert(0, {'say': 'One thing at a time', 'title': 'For today'})
            return json.dumps(new)
        p = phone(b, size=size, dark=dark, slow=9000, make={'ask': ask_of(P), 'plan': TEXT[k], 'replan': changed}, reduce=False)
        pg = p.page

        def shot(name, wait=450):
            pg.wait_for_timeout(wait)
            n[0] += 1
            pg.screenshot(path=str(out / f'{size[0]}-{"dark" if dark else "light"}-{n[0]:02}-{name}.png'))
        p.go('make?k=shots')
        pg.locator('.mk-box textarea').fill(f"something for {P['name'].lower()} for my dad")
        pg.get_by_role('button', name=re.compile('^(Start building|Make it)$')).click()
        pg.locator('.q-look').nth(3).wait_for()
        shot('looks')
        asking.take(pg, '.q-look', look)
        for i in (1, 2):
            shot(f'question-{i}')
            pg.locator('.q-opt').first.click()
        pg.get_by_role('heading', name='Pick its font').wait_for()
        shot('font')
        asking.take(pg, '.q-font', 1)
        shot('name')
        pg.get_by_role('button', name='Keep it', exact=True).click()
        shot('wait-being-made', 1500)
        pg.wait_for_function("() => document.querySelector('.jn-waiting .un-done iframe')?.getBoundingClientRect().height")
        shot('wait-being-read', 700)
        opened(p)
        shot('open', 2600)
        L.customise(pg)
        pg.locator('.cu-box textarea').fill('say something kind at the top')
        shot('ask-for-a-change')
        pg.locator('.cu').get_by_role('button', name='Change it').click()
        shot('being-changed', 4000)
        pg.locator('.cu-line').wait_for()
        shot('the-line', 300)
        L.made(pg)
        shot('undo-the-change')
        L.close(pg)
        shot('changed')
        from_settings(p, 'App settings')
        shot('its-own-settings', 700)
        p.go('')
        shot('library', 2600)
        p.done('shots')
        # And the one time in some that it cannot be made.
        p = phone(b, size=size, dark=dark, make={'ask': ask_of(P), 'plan': CUT})
        wish(p, 'a log of the lichens on our wall', look=look)
        p.page.wait_for_function("() => document.body.innerText.match(/could not (write|make) it this time/)")
        pg, n[0] = p.page, 20
        shot('could-not-be-made')
        p.done('shots')
    print(f"{len(list(out.glob('*.png')))} pictures in {out}")


PARTS = {'make': part_make, 'back': part_back, 'own': part_own, 'today': part_today, 'wait': part_wait, 'bring': part_bring, 'saved': part_saved, 'change': part_change, 'closed': part_closed, 'dress': part_dress, 'send': part_send, 'remove': part_remove, 'three': part_three, 'fault': part_fault, 'engine': part_engine, 'store': part_store}


def main():
    from playwright.sync_api import sync_playwright
    if not (S.DIST / 'index.html').exists(): sys.exit(f'no build in {S.DIST}')
    S.serve()
    with sync_playwright() as pw:
        b = getattr(pw, S.ENGINE).launch()
        if S.SHOTS: shots(b, pathlib.Path(S.SHOTS))
        for name in mine(PARTS):
            part = PARTS[name]
            if S.SHOTS or not name.startswith(S.ONLY): continue
            t, S.BEFORE = time.time(), len(S.bad)
            try: part(b)
            except Exception as x: fault(name, f"the test itself stopped at line {[t.lineno for t in traceback.extract_tb(x.__traceback__) if t.filename.endswith('planflow.py')][-1]}: " + str(x).split('\n')[0][:220])
            if os.environ.get('TIMES'): print(f'    ({name}: {time.time() - t:.0f} s)', flush=True)
        b.close()
    print(f'PLANFLOW {len([n for n in PARTS if n.startswith(S.ONLY)])} part(s): {len(S.bad)} fault(s), {len(S.waits)} waiting for a line in a file that is not ours')
    print('EXIT', 1 if S.bad else 0)
    sys.stdout.flush()
    os._exit(1 if S.bad else 0)


if __name__ == '__main__':
    main()
