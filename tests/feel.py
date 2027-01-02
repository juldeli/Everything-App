#!/usr/bin/env python3
"""The build wait and the reveal with a feel of their own (?feel=wait,reveal; order H, 22 December 2026; sections 5.2 and 5.3 of the
research called refs), in the real built app with our server stood in for. What the AI writes is fed to the page by the test, a piece at
a time, so it is known at every moment what has really come: the board may not say anything else.

  python3 tests/feel.py                        everything (needs a build in dist/, or DIST=...; about half an hour on a busy machine)
  python3 tests/feel.py --only=rule,board     only these parts:
      rule      the rule for what has landed, on three apps the AI really wrote (tests/kit/builds): in turn, spread out, and never a line
                whose words are not in the app
      board     an app the AI writes: no row moves unless its part is in what has come; nothing moves in a silence; what comes in one lump
                is there at once; the line goes down and comes back; the last checks
      plan      an app made from a description: the parts and screens by name, each as the next begins
      extras    one of our own apps: what it has is in at once, "Adding:" lines come with the change, and one that does not fit never lands
      ends      turned down, failed, cut short, stopped, "Change my last answers": each looks right, and nothing is played again
      ball      it rolls only when more has come, is the same game when tapped, and goes home when it is dropped
      times     the reveal: what moves, when, how long and on which curve, against the table in section 5.3
      answers   the answers it shows are the person's own, three at most, and only what is in the app that opens
      skip      a tap puts everything in place in under a fifth of a second; the button is not pressed by the same tap
      open      "Open it": the phone grows until the app's page is where it will be, the name goes to the strip; pulled open, and let go
      straight  one of our own apps with nothing to add, which is ready before a wait is seen; and with the browser's own change of screens on
      tips      a new app's first tip does not come while the reveal is over it
      once      left in the middle and come back to, loaded again, opened again: it is never played twice
      calm      with Reduce Motion everything is there at the same moments and nothing moves
      same      the same app is saved and opens as with the switch off, with everything in it
      with      with ?apple=1, ?pay=1 and ?first=a; and each of the two alone
      looks     every still state at 375x667 and 402x874, light and dark: the laws of layout, the phone rule, nothing cut
      off       with no switch six states are the same to the pixel as before (OLD=, a build from before this)
      iphone    the iPhone app's build holds none of it (IOS=)
  python3 tests/feel.py --engine=webkit --only=...   in the iPhone's own engine
  python3 tests/feel.py --only=looks --pictures=DIR   and a picture of every state, at both sizes, light and dark (--size=375 for one; it works for off as well)
  python3 tests/feel.py --film=DIR             the stills and the films for the deck (--which=today,wait,reveal; --one=1 leaves out the double-size ones)

The phone, its store and its stand-in server are the ones in tests/sheets.py. Nothing here can reach the live app."""
import asking
from shares import mine
import io, json, os, pathlib, re, subprocess, sys, time, traceback
from datetime import datetime

os.environ.setdefault('PORT', '8951')
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import sheets as S
from sheets import PRO, SE, fault, say

ROOT = S.ROOT
OPT = dict(a[2:].split('=', 1) if '=' in a else (a[2:], '1') for a in sys.argv[1:] if a.startswith('--'))
ONLY = [x for x in OPT.get('only', '').split(',') if x]
OLD = S.OLD
OWN = '?i=t-secret&wait=0'  # the older wait, which these two were made over: everybody's is pieces/Uncover.tsx since 23 December 2026, and tests/uncover.py tests that
Q = OWN + '&feel=wait,reveal'
# The font asks who is asking (a sealed frame has no address of its own), and the live site answers everybody.
S.Quiet.end_headers = lambda h: (h.send_header('access-control-allow-origin', '*'), super(S.Quiet, h).end_headers())[1]


# ------------------------------------------------------------------------------------------------------------------ what the AI says
REAL = {k: (ROOT / f'tests/kit/builds/17dec-kit-{k}.html').read_text() for k in ('xmas', 'sleep', 'urge')}  # three apps it really wrote
# Put right on the first of them: words that lay over a drawing (as in tests/sheets.py), and the colours of its dark band, which were
# written for the dark page it was made with and are looked at here on a light one. And the number its script puts there is in its design.
REAL['xmas'] = REAL['xmas'].replace('grid-template-columns:1fr auto;gap:8px 12px', 'grid-template-columns:auto 1fr;gap:8px 12px').replace('background:var(--cp-wine);color:var(--ink)}', 'background:var(--cp-wine);color:#fbeee9}').replace(
    '.cp-lab{grid-column:1/3;color:var(--ink2)}', '.cp-lab{grid-column:1/3;color:#e8cdd4}').replace('letter-spacing:-.03em;font-variant-numeric:tabular-nums;color:var(--accent)}', 'letter-spacing:-.03em;font-variant-numeric:tabular-nums;color:#f4c56a}').replace(
    '.cp-unit{font-size:17px;color:var(--ink2);', '.cp-unit{font-size:17px;color:#e8cdd4;').replace('id="cpDays">\u2014<', 'id="cpDays">3<')
MUST = {
    'xmas': ['A countdown to Christmas Day', 'A list of everyone you buy for', 'Gift ideas for each person, with a price', 'Tick off bought, wrapped and given', 'A budget in all, and what is left of it', 'Spending by person',
             'A plan for each day with the family', 'Meals and shopping for the big day', 'Cards to send, ticked off', 'Share or copy the list', 'Search every gift', 'Settings: currency and your budget'],
    'sleep': ['One tap when you get into bed and one when you get up', "Last night's hours in bed, big, the moment it opens", 'A ring of the week, night by night', 'Every night in a list, to edit or delete', 'Add a night you forgot to log',
              'An average for the week and the month', 'A chart of your hours over time', 'A goal for hours in bed, and how often you reach it', 'Bedtime and wake time side by side', 'Naps, counted apart from the night', 'A note on how you slept', 'Settings: your goal, the day the week starts, 12 or 24 hours'],
    'urge': ['One tap to log a slip', "Today's count against your limit, big", 'The time since the last one, live', 'A streak that survives one slip', 'A button for when an urge hits, with breathing', 'Your reasons for stopping, in your own words',
             'A chart of the last two weeks', 'The times of day when it is hardest', 'A limit that comes down week by week', 'Undo for a mistaken tap', 'Every entry by day, to edit', 'Settings: your limit and what you are counting'],
}
NONE = {'xmas': ['Cards to send, ticked off'], 'sleep': [], 'urge': ['The time since the last one, live', 'A limit that comes down week by week', 'Every entry by day, to edit']}  # nowhere in the app, read by hand
NAME = {'xmas': 'Christmas Planner', 'sleep': 'Bedtime Ledger', 'urge': 'Urge Log'}
LOOKS = {
    'xmas': [('Holly', '#f7f1e6', '#ffffff', '#2a1a14', '#b3202c', '#2e6b46', 'serif', 'soft'), ('Midnight', '#10131c', '#1b2030', '#f3f1ea', '#f4c56a', '#9bd1a4', 'grotesk', 'soft'),
             ('Frost', '#e8f1f6', '#ffffff', '#12283a', '#1d6fa5', '#c2410c', 'round', 'pill'), ('Pine', '#dcebdf', '#ffffff', '#12301f', '#1f7a4d', '#b3202c', 'grotesk', 'sharp')],
}
QS = [{'t': 'q', 'id': 'who', 'when': 'design', 'ask': 'Who do you buy for?', 'pick': 'many', 'opts': [{'i': 'people', 'l': 'My family', 'eg': 'Parents, children, cousins'}, {'i': 'heart', 'l': 'Friends', 'eg': 'A few each year'}, {'i': 'person', 'l': 'People at work', 'eg': 'A Secret Santa'}], 'none': 'You choose'},
      {'t': 'q', 'id': 'what', 'when': 'design', 'ask': 'What matters most?', 'pick': 'many', 'opts': [{'i': 'wallet', 'l': 'Not overspending', 'eg': 'A budget that shows what is left'}, {'i': 'calendar', 'l': 'A plan for the week', 'eg': 'Who is where, and when'}, {'i': 'gift', 'l': 'Ideas in time', 'eg': 'Nothing left to the last day'}], 'none': 'You choose'}]


def ask_lines(k, name=None, qs=QS, must=None, more=(), **app):
    looks = [{'t': 'look', 'id': f'l{i}', 'name': n, 'line': 'Calm and plain', 'bg': bg, 'card': c, 'ink': ink, 'acc': a, 'acc2': a2, 'font': f, 'corner': r} for i, (n, bg, c, ink, a, a2, f, r) in enumerate(LOOKS.get(k, LOOKS['xmas']))]
    return '\n'.join(json.dumps(x) for x in [{'t': 'app', 'name': name or NAME.get(k, k), 'alt': ['Second Name', 'Third Name'], 'kind': 'a planner', 'like': '', 'sort': 'tracker', **app}, *more, *looks, *qs, {'t': 'must', 'items': MUST.get(k, []) if must is None else must}]) + '\n'


def design_of(k):
    """The designed page: the head, and the first screen with no script."""
    t = REAL[k]
    return t[:t.index('<script', t.index('<body'))].rstrip() + '\n</div></div></body></html>'


def code_of(k):
    t = REAL[k]
    return t[t.index('<body'):]


# The long answers are held in the page and handed over a piece at a time, as the test says.
FEED = """(() => { if (window !== top) return; const real = window.fetch.bind(window), e = new TextEncoder(); window.__feeds = []; window.__hold = %s;
  window.fetch = (u, o) => { let b = {}; try { b = JSON.parse(o.body) } catch {}
    if (!/\\/functions\\/v1\\/make/.test(String(u)) || !window.__hold.includes(b.kind)) return real(u, o);
    let c; const f = { kind: b.kind, body: b, text: '', over: false, gone: false };
    const s = new ReadableStream({ start(x) { c = x; } });
    f.push = (t) => { f.text += t; c.enqueue(e.encode(t)); }; f.end = () => { f.over = true; c.close(); }; f.cut = () => { f.over = true; c.error(new TypeError('Load failed')); };
    if (o.signal) o.signal.addEventListener('abort', () => { f.gone = true; try { c.error(new DOMException('', 'AbortError')); } catch {} });
    window.__feeds.push(f);
    return Promise.resolve(new Response(s, { status: 200 })); };
  // The board as it is, and every change of it, with how much had come by then.
  window.__board = () => { const l = document.querySelector('.fl-board'); if (!l) return null;
    const rows = [...l.querySelectorAll('.fl-row')].map((r) => ({ at: +r.style.getPropertyValue('--at'), say: r.querySelector('.fl-say').textContent, is: r.className.replace('fl-row ', '') }));
    const row = (n) => (rows.find((r) => r.at === n) || {}).say || '';
    const n = l.querySelector('.fl-count .fl-n > :not(.is-old)'); return { in: row(0), now: row(1), next: row(2), above: rows.filter((r) => r.at < 0).map((r) => r.say), n: n ? +n.textContent : 0, of: n ? +l.querySelector('.fl-count').lastChild.textContent.replace(/\\D/g, '') : 0, light: l.classList.contains('is-light') }; };
  window.__moves = []; let last = '';
  const look = () => { const b = window.__board && __board(), k = JSON.stringify(b); if (k === last) return; last = k; const f = __feeds.filter((x) => x.kind !== 'ask' && x.kind !== 'design').pop(); __moves.push({ t: performance.now(), b, chars: f ? f.text.length : 0, over: !!(f && f.over) }); };
  new MutationObserver(look).observe(document, { subtree: true, childList: true, attributes: true, characterData: true });
  window.__ball = () => { const c = document.querySelector('.kp-cv'); if (!c) return null; const d = c.getContext('2d').getImageData(0, 0, c.width, c.height), k = c.width / c.clientWidth; return { w: c.width, h: c.height, k, sum: d.data.reduce((a, x, i) => (a * 31 + x * (i %% 97 + 1)) %% 1000000007, 7) }; };
})()"""


def phone(b, size=PRO, query=Q, make=None, hold=('code', 'edit', 'plan'), dark=False, calm=False, webdriver=True, **more):
    p = S.Phone(b, size=size, dark=dark, query=query, reduce=calm, make={'pick-up': {'ok': True, 'state': 'failed', 'why': 'none'}, 'drop': {'ok': True}, **(make or {})}, **more)
    p.page.set_default_timeout(30000)
    p.size = size
    if not webdriver: p.page.add_init_script("Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false });")
    p.page.add_init_script(FEED % json.dumps(list(hold)))
    p.page.reload()
    p.page.wait_for_selector('#app .scr')
    return p


def xmas(b, k='xmas', make=None, hold=('code',), **more):
    return phone(b, make={'ask': ask_lines(k), 'design': design_of(k), **(make or {})}, hold=hold, **more)


def clock_room(p, on=True):
    """Room for the clock and the bar at the foot, as on a real iPhone (Chromium only)."""
    if S.ENGINE != 'chromium': return
    top, foot = (62, 34) if p.size[1] > 700 else (20, 0)
    p.ctx.new_cdp_session(p.page).send('Emulation.setSafeAreaInsetsOverride', {'insets': {'top': top, 'topMax': top, 'bottom': foot, 'bottomMax': foot, 'left': 0, 'leftMax': 0, 'right': 0, 'rightMax': 0}})


def to_wait(p, words='a planner for Christmas', look=0, picks=((0, 1), (0, 1)), font=None, name=None):
    """From the box to the wait. picks: which options of each question; None: its own words for no answer."""
    pg = p.page
    # The first screen has such a box too. On a browser's first, slow start it was still there when it was looked for, and its own Send was waited for after the next
    # screen had come (the first go of `keepy-webkit` in every full run to 2 January 2027). So a box that stood there before is taken only where no other one comes.
    pg.evaluate("() => document.querySelectorAll('.h-start .h-box').forEach((e) => { e.dataset.was = '1'; })")
    p.go('make?k=' + str(time.time_ns()))
    try: pg.wait_for_function("() => document.querySelector('.mk-box textarea, .h-start .h-box:not([data-was])')", timeout=5000)
    except Exception: pass
    box = pg.locator('.mk-box textarea').or_(pg.locator('.h-start .h-box')).first
    box.wait_for(); first = box.evaluate("e => e.matches('.h-box')")  # the App Store version has one box, on the first screen (1 January 2027)
    box.click()  # a box nobody has tapped loses its words on a browser's first, slow start, and Send then waits for ever (three full runs to 2 January 2027)
    box.fill(words)
    if first: pg.locator('.h-start .h-send').click()
    else: pg.get_by_role('button', name=re.compile('^(Start building|Make it)$')).click()
    # With the plans on, a wish for something that is ready is told so first (HaveIt.tsx, 22 December 2026): here they want their own.
    own = pg.get_by_role('button', name='Make a different one')
    own.or_(pg.locator('.q-look').nth(3)).first.wait_for()
    if own.count(): own.click()
    pg.locator('.q-look').nth(3).wait_for()
    asking.take(pg, '.q-look', look)
    answer(p, picks)
    keep(p, font, name)


def answer(p, picks):
    pg = p.page
    for want in picks:
        pg.locator('.q-opt').first.wait_for()
        pg.wait_for_function("() => document.querySelectorAll('.q-opts').length < 2")  # the one before has slid away
        head = pg.locator('.q-ask').inner_text()
        if want is None: pg.locator('.q-none').click()
        else:
            for i in want: pg.locator('.q-opt').nth(i).click()
            if len(want) and pg.get_by_role('button', name='Next', exact=True).count(): pg.get_by_role('button', name='Next', exact=True).click()
        pg.wait_for_function("(h) => (document.querySelector('.q-ask') || {}).innerText !== h", arg=head)


def keep(p, font=None, name=None):
    pg = p.page
    pg.wait_for_function("() => [...document.querySelectorAll('.q-ask')].some((h) => /[Pp]ick its font|Where did you find us|Found us where/.test(h.innerText))")
    if re.search('Where did you find us|Found us where', pg.locator('.q-ask').inner_text()): pg.locator('.q-none').click()  # only with the plans on
    for head, own, pick in (('Pick its font', 'Keep its own', font), ('Name it', 'Keep it', name)):
        pg.wait_for_function("(n) => [...document.querySelectorAll('.q-ask')].some((h) => h.innerText.trim().endsWith(n))", arg=head)
        if head == 'Pick its font': asking.take(pg, '.q-font', pick or 0)
        elif pick is None: pg.get_by_role('button', name=own, exact=True).click()
        else: pg.locator('.q-name').nth(pick).click()


def feed(p, kind='code'):
    """Waits until the page has asked for this, and gives a hold on its answer."""
    p.page.wait_for_function('(k) => __feeds.some((f) => f.kind === k && !f.gone && !f.over)', arg=kind)

    class F:
        def push(self, t): p.page.evaluate('([k, t]) => __feeds.filter((f) => f.kind === k && !f.gone).pop().push(t)', [kind, t])
        def end(self): p.page.evaluate('(k) => __feeds.filter((f) => f.kind === k && !f.gone).pop().end()', kind)
        def cut(self): p.page.evaluate('(k) => __feeds.filter((f) => f.kind === k && !f.gone).pop().cut()', kind)
    return F()


def board(p): return p.page.evaluate('() => __board()')
def tick(p, ms=520): p.page.wait_for_timeout(ms)  # the journey looks at what has come every 400 ms


# --------------------------------------------------------------------------------------------------- the rule for what has landed
# What shows in the app that a line of the list is in it, chosen by hand from the apps themselves: never the test's idea of the app's own rule.
PROOF = {'xmas': {'A countdown to Christmas Day': 'countdown', 'A list of everyone you buy for': 'everyone', 'Gift ideas for each person, with a price': 'idea|price', 'Tick off bought, wrapped and given': 'bought|wrapped',
                  'A budget in all, and what is left of it': 'budget', 'Spending by person': 'spend', 'A plan for each day with the family': 'famil', 'Meals and shopping for the big day': 'meal|shop', 'Share or copy the list': 'copy', 'Search every gift': 'gift',
                  'Settings: currency and your budget': 'currency|settings'},
         'sleep': {"Last night's hours in bed, big, the moment it opens": 'hour', 'A ring of the week, night by night': 'ring', 'Every night in a list, to edit or delete': 'delete|edit', 'Add a night you forgot to log': 'night', 'An average for the week and the month': 'average',
                   'A chart of your hours over time': 'chart|hours', 'A goal for hours in bed, and how often you reach it': 'goal', 'Bedtime and wake time side by side': 'bedtime|wake', 'Naps, counted apart from the night': 'nap', 'A note on how you slept': 'note', 'Settings: your goal, the day the week starts, 12 or 24 hours': 'settings|goal'},
         'urge': {'One tap to log a slip': 'slip', 'A streak that survives one slip': 'streak', 'A button for when an urge hits, with breathing': 'urge|breath', 'Your reasons for stopping, in your own words': 'reason', 'A chart of the last two weeks': 'chart', 'The times of day when it is hardest': 'hardest', 'Undo for a mistaken tap': 'undo',
                  'Settings: your limit and what you are counting': 'limit|settings', "Today's count against your limit, big": 'limit'}}


def rule():
    """comeIn and what it stands on, as they are in src/screens/Journey.tsx, for Node to run."""
    src = (ROOT / 'src/screens/Journey.tsx').read_text()
    return src[src.index('type Come = {'):src.index('/** A line too long for its row')]


def part_rule(b):
    run = """
import { readFileSync } from 'node:fs';
const apps = JSON.parse(readFileSync(0, 'utf8'));
const out = {};
for (const [k, { must, code }] of Object.entries(apps)) {
  let s: Come = { in: [], line: [] };
  const n = must.length, log = [];
  for (let len = 0; len <= code.length; len += 125) {
    const now = comeIn(must, s, code.slice(0, len), Math.floor(len / Math.max(2600, WRITES / n)));
    for (const i of now.in.slice(s.in.length)) log.push({ len, i, turn: s.line.includes(i) || now.in.length - s.in.length > 1 });
    s = now;
  }
  out[k] = log;
}
console.log(JSON.stringify(out));"""
    f = pathlib.Path('/tmp/feel-rule.ts')
    f.write_text(rule() + run)
    r = subprocess.run(['node', str(f)], input=json.dumps({k: {'must': MUST[k], 'code': code_of(k)} for k in REAL}), capture_output=True, text=True)
    if r.returncode: return fault('rule', 'it does not run: ' + r.stderr[-300:])
    said = []
    for k, log in json.loads(r.stdout).items():
        code, must = code_of(k), MUST[k]
        lands = [(x['len'], must[x['i']]) for x in log]
        early = [l for n, l in lands if not re.search(PROOF[k].get(l, '\0'), code[:n], re.I)]
        if early: fault('rule', f'{k}: said to be in before a word of it was written: {early}')
        never = [l for _, l in lands if l in NONE[k]]
        if never: fault('rule', f'{k}: said to be in, and it is nowhere in the app: {never}')
        if any(not x['turn'] for x in log): fault('rule', f'{k}: a line landed that had not stood on the board')
        if len(lands) < 6: fault('rule', f'{k}: only {len(lands)} of {len(must)} landed while it was written')
        gaps = [y - x for x, y in zip([0] + [n for n, _ in lands], [n for n, _ in lands])]
        if max(gaps) > len(code) * .3: fault('rule', f'{k}: nothing landed for {max(gaps) / len(code):.0%} of the writing')
        said.append(f'{len(lands)} of {len(must)}')
    say(f'rule: on the three apps the AI really wrote {", ".join(said)} lines land while they are written, each in its turn and spread out, none before its words are there, and "Cards to send" never (that app has none)')


# ---------------------------------------------------------------------------------------------------------------- an app the AI writes
def moves(p): return p.page.evaluate('() => __moves')


def still(p, where, ms=1700):
    """Nothing comes for a while: nothing on the board, the line, the phone or the ball may move. (The words for the time left may.)"""
    look = """() => { const r = (s) => { const e = document.querySelector(s); if (!e) return ''; const b = e.getBoundingClientRect(); return [b.x, b.y, b.width, b.height].map((x) => x.toFixed(2)).join() };
      return JSON.stringify([__board(), (__ball() || {}).sum, r('.jn-bigphone'), r('.fl-board'), r('.kp')]) }"""
    # the screen itself may still be arriving on a slow machine, and Safari's engine holds its first picture for a while before it goes: the
    # same twice is not yet still (30 December 2026: the card was measured on its way, at 98.5 per cent)
    a, same = p.page.evaluate(look), 0
    for _ in range(40):
        p.page.wait_for_timeout(200)  # timing: how long it has to have been still
        z = p.page.evaluate(look)
        coming = p.page.evaluate("() => !!document.documentElement.dataset.vt || document.getAnimations().some((x) => x.playState === 'running' && x.effect && x.effect.target && x.effect.target.closest && x.effect.target.contains(document.querySelector('.jn-bigphone')) && x.effect.getComputedTiming().endTime !== Infinity)")
        same = same + 1 if z == a and not coming else 0
        a = z
        if same >= 3: break
    a, n = p.page.evaluate(look), len([m for m in moves(p) if m['b']])
    for _ in range(4):
        p.page.wait_for_timeout(ms // 4)
        z = p.page.evaluate(look)
        if z != a: return fault(where, f'something moved though nothing had come: {a[:220]} became {z[:220]}')
    if len([m for m in moves(p) if m['b']]) != n: fault(where, 'the board changed though nothing had come')


def true_moves(p, where, k, text, log=None):
    """Every change of the board against what had come by then."""
    must, landed = MUST[k], 0
    log = [m for m in (log or moves(p)) if m['b']]
    for a, z in zip([None] + log, log):
        got, had = z['b'], a['b'] if a else None
        come = text[:z['chars']]
        if got['in']:
            if got['in'] not in must: fault(where, f'the board says "{got["in"]}", which is not on the list')
            elif not re.search(PROOF[k].get(got['in'], '\0'), come, re.I): fault(where, f'"{got["in"]}" is ticked at {z["chars"]} letters, and not a word of it has come')
        if had and got['in'] != had['in']:
            landed += 1
            if had['in'] and got['in'] and had['in'] not in got['above']: fault(where, f'"{had["in"]}" did not go up when "{got["in"]}" landed')
            if not (got['in'] in (had['now'], had['next']) or got['n'] - had['n'] > 1 or z['over']): fault(where, f'"{got["in"]}" landed without having been the next: before it stood "{had["now"]}" and "{had["next"]}"')
        if got['n'] and not z['over'] and got['n'] - 1 > z['chars'] / 2600: fault(where, f'{got["n"] - 1} lines are in and only {z["chars"]} letters')
        if had and got['n'] and got['n'] < had['n']: fault(where, f'the count went back, from {had["n"]} to {got["n"]}')
    return landed


def part_board(b):
    k, code = 'xmas', code_of('xmas')
    p = xmas(b)
    to_wait(p)
    p.page.wait_for_selector('.fl-board')
    f = feed(p)
    tick(p)
    s = board(p)
    if s['in'] or s['now'] != MUST[k][0] or s['next'] != MUST[k][1] or (s['n'], s['of']) != (1, 12): fault('board', f'before a letter has come it says {s}')
    still(p, 'board, before a letter')
    n = 0
    for i in range(1, 25):  # the whole of it in 24 pieces, with a silence in the middle
        f.push(code[n:len(code) * i // 24])
        n = len(code) * i // 24
        tick(p, 430)
        if i == 13:
            tick(p, 900)  # a roll that is under way ends
            still(p, 'board, in the middle')
    was = board(p)
    f.end()
    p.page.wait_for_function("() => document.querySelector('.ap-reveal.is-feel') || location.hash.startsWith('#/t/')", timeout=90000)
    log = [m for m in moves(p) if m['b']]
    landed = true_moves(p, 'board', k, code, log)
    # As many as there is writing for, by the end of the writing; and the last landing only as the app opens.
    want = min(10, len(code) * 12 // 40000)
    if was['n'] - 1 != want: fault('board', f'{was["n"] - 1} lines had landed at the last letter, and there was writing for {want}')
    if any(l in json.dumps(log) and any(m['b']['in'] == l for m in log) for l in NONE[k]): fault('board', f'{NONE[k]} was ticked, and is not in the app')
    ends = [m['b'] for m in log if m['over']]
    if not ends or ends[0]['n'] != 12 or not ends[0]['now']: fault('board', f'while it is checked the board says {ends[:1]}')
    elif ends[-1]['in'] != ends[0]['now'] or ends[-1]['now']: fault('board', f'as it opens the last line does not land: {ends[-1]}')
    p.done('board')
    # In one lump, as after a night in a pocket: it is there at once, and nothing is played again.
    p = xmas(b)
    to_wait(p)
    f = feed(p)
    tick(p)
    n0 = len([m for m in moves(p) if m['b']])
    p.page.evaluate("() => { window.__slid = 0; document.addEventListener('transitionrun', (e) => { if (e.target.classList && e.target.classList.contains('fl-row')) __slid++; }, true); }")
    f.push(code[:len(code) * 9 // 10])
    tick(p, 900)
    s, log = board(p), [m for m in moves(p) if m['b']][n0:]
    if s['n'] < 9 or len(log) > 2 or p.page.evaluate('__slid'): fault('board', f'nine tenths in one lump: {s["n"] - 1} landed in {len(log)} steps, {p.page.evaluate("__slid")} rows slid')
    true_moves(p, 'board, a lump', k, code)
    # The line goes down for good, and it is written afresh: it says so, stands still, and starts again from what comes.
    f.cut()
    tick(p, 700)
    if 'Waiting for your connection' not in p.words('.fl-wait'): fault('board', f'with the line down it says "{p.words(".fl-wait")[:80]}"')
    f = feed(p)
    f.push(code[:6000])
    for _ in range(8):  # a slow machine reads what came a moment later
        tick(p, 700)
        s = board(p)
        if s['n'] == 2 and 'Waiting' not in p.words('.fl-wait'): break
    if s['n'] != 2 or 'Waiting' in p.words('.fl-wait'): fault('board', f'written afresh, with 6,000 letters it says {s}')
    p.done('board, the line')
    say(f'board: {landed} landings, each with its words in what had come and one row at a time; still in a silence; a lump is there at once; the line goes down, and it is written afresh')


# ------------------------------------------------------------------------------------------------------- an app made from a description
def begun(text):
    """The parts of a description that have begun, in the order they are written, read here on its own."""
    out = [w for key, w in (('look', 'Its look'), ('art', 'Its drawing'), ('keep', 'What it keeps'), ('nums', 'How it adds up')) if re.search(rf'"{key}"\s*:', text)]
    at = re.search(r'"screens"\s*:', text)
    for t in re.findall(r'"title"\s*:\s*"([^"\\{}]{2,40})"', text[at.start():] if at else ''):
        if t not in out: out.append(t)
    return out


def part_plan(b):
    text = (ROOT / 'kit/plan/plans/christmas.json').read_text()
    p = phone(b, query=Q + '&design=b', make={'ask': ask_lines('xmas', name='Christmas Pot')})
    to_wait(p)
    f = feed(p, 'plan')
    tick(p)
    if board(p)['now'] != 'Its look' or board(p)['of']: fault('plan', f'before a letter: {board(p)}')
    still(p, 'plan')
    n, cuts = 0, 14
    for i in range(1, cuts + 1):
        f.push(text[n:len(text) * i // cuts]); n = len(text) * i // cuts
        tick(p)
        s, all = board(p), begun(text[:n])
        if (s['now'] or '') != (all[-1] if all else 'Its look') or (s['in'] or '') != (all[-2] if len(all) > 1 else ''): fault('plan', f'at {n} letters {all[-2:]} have begun, and the board says {s["in"]!r}, {s["now"]!r}')
        if s['next']: fault('plan', f'nobody knows what comes next, and it says "{s["next"]}"')
        if re.search(r'\bcode\b|\blines?\b|\bwrit', p.words('.fl-wait')): fault('plan', 'it speaks of writing or of code: ' + p.words('.fl-wait')[:120])
    f.end()
    p.page.wait_for_selector('.ap-reveal.is-feel', timeout=60000)
    log = [m['b'] for m in moves(p) if m['b']]
    if log[-1]['in'] != begun(text)[-1] or log[-1]['now']: fault('plan', f'as it opens the last line is {log[-1]}')
    p.done('plan')
    # Refused once and written again: what had landed stays where it was until the new one is whole.
    p = phone(b, query=Q + '&design=b', make={'ask': ask_lines('xmas', name='Christmas Pot')})
    to_wait(p)
    f = feed(p, 'plan')
    f.push(text[:len(text) * 2 // 3])
    tick(p)
    s = board(p)
    f.end()
    f = feed(p, 'plan')
    f.push(text[:900])
    tick(p, 900)
    if board(p) != s: fault('plan', f'while the last parts are put right the board went from {s} to {board(p)}')
    if 'Putting the last parts right' not in p.words('.fl-wait'): fault('plan', f'the second try is not said: {p.words(".fl-wait")[:80]}')
    f.push(text[900:]); f.end()
    p.page.wait_for_selector('.ap-reveal.is-feel', timeout=60000)
    p.page.locator('.fl-rv-go').wait_for(); p.page.wait_for_timeout(2800)
    p.page.locator('.fl-rv-go').click()
    p.page.wait_for_selector('.ap-reveal', state='detached', timeout=9000)
    for _ in range(12):  # drawn a moment later on a slow machine
        if len(p.inner().locator('body').inner_text().strip()) >= 60: break
        p.page.wait_for_timeout(250)
    if len(p.inner().locator('body').inner_text().strip()) < 60: fault('plan', 'the app that opens under it is empty')
    p.done('plan, twice')
    # Written before they have finished answering: the wait is there long enough to be read, the ball is only a mark on the line.
    p = phone(b, query=Q + '&design=b', hold=(), make={'ask': ask_lines('xmas', name='Christmas Pot'), 'plan': text})
    to_wait(p)
    p.page.wait_for_selector('.fl-board')
    t = time.time()
    if p.page.locator('.kp-hint, .kp-score').count(): fault('plan', 'a game is offered in a wait of two seconds')
    if not p.page.locator('.kp-cv').count(): fault('plan', 'a short wait has no line')
    p.page.wait_for_selector('.ap-reveal.is-feel', timeout=60000)
    if time.time() - t < 1.6: fault('plan', f'it was there for {time.time() - t:.1f} s')
    p.done('plan, at once')
    say('plan: at every one of 14 moments the board says the parts that have begun and no more; the second try leaves it standing; a short wait has the line and no game')


# --------------------------------------------------------------------------------------------------------------- one of our own apps
CARD = '<p class="fc-hint" id="fl-hint">Tap the card to flip it. Swipe right if you know it, left if not.</p>'
OURS = [{'t': 'q', 'id': 'wish', 'when': 'design', 'ask': 'What do you wish it did?', 'pick': 'many', 'opts': [{'i': 'calendar', 'l': 'Exam countdown', 'eg': 'Every card before the date'}, {'i': 'keyboard', 'l': 'Accents row', 'eg': 'Above the keyboard'}, {'i': 'flame', 'l': 'Cards I keep missing', 'eg': 'Your weakest cards'}], 'none': 'Keep it as it is'}]


def edit(was, now): return f'<<<<<<< SEARCH\n{was}\n=======\n{now}\n>>>>>>> REPLACE\n'


def ours(b, **more):
    return phone(b, make={'ask': ask_lines('xmas', name='French Flashcards', qs=OURS, must=['Sets'], model='flashcards', sort='learning'), **more.pop('make', {})}, **more)


def part_extras(b):
    has = re.search(r"flashcards: \[(.*?)\]", (ROOT / 'src/lib/models.ts').read_text()).group(1)
    has = re.findall(r"'([^']+)'", has)
    p = ours(b)
    to_wait(p, 'something for my French words', picks=((0, 1), (0, 1, 2)))
    f = feed(p, 'edit')
    tick(p)
    s = board(p)
    parts = s['n'] - 1 - len(has)
    # Every part that leading apps of the kind have is simply in since 0.91.0 (only real extras are asked about): all six, the two they picked among them.
    if parts != 6 or s['now'] != 'Adding: Exam countdown' or s['next'] != 'Adding: Accents row' or s['of'] != len(has) + 6 + 3: fault('extras', f'what it has already should be in at once ({len(has)} and the 6 parts switched on), and the first thing asked for in the making: {s}')
    still(p, 'extras', 3400)  # it used to tick a line every second and a half
    one, two = edit(CARD, CARD + '\n<p id="ex">Exam countdown: 40 days</p>'), edit('<p id="ex">Exam countdown: 40 days</p>', '<p id="ex">Exam countdown: 40 days</p>\n<div id="ac">Accents row</div>')
    f.push(one[:-20])  # not a whole edit yet
    tick(p)
    if board(p)['in'] != s['in']: fault('extras', 'a line landed before its edit was here')
    f.push(one[-20:] + two)
    tick(p, 900)
    z = board(p)
    if z['in'] != 'Adding: Exam countdown' or z['now'] != 'Adding: Accents row': fault('extras', f'with two edits here: {z}')
    f.push(edit('<div id="ac">Accents row</div>', '<div id="ac">Accents row</div>\n<div>Cards you keep missing</div>'))
    f.end()
    p.page.wait_for_selector('.ap-reveal.is-feel', timeout=60000)
    got = p.page.locator('.fl-rv-list li').all_inner_texts()
    if len(got) != 3 or got[2] != 'Exam countdown': fault('extras', f'the reveal shows {got}')
    p.done('extras')
    # A change that does not fit is offered inside the app instead: it is never ticked, and never shown as in it.
    p = ours(b)
    to_wait(p, 'something for my French words', picks=((0,), (0, 1)))
    f = feed(p, 'edit')
    f.push(edit('this is nowhere in the page', '<p>Exam countdown</p>')); f.end()
    p.page.wait_for_selector('.ap-reveal.is-feel', timeout=60000)
    got = p.page.locator('.fl-rv-list li').all_inner_texts()
    if len(got) != 1 or 'Exam countdown' in got: fault('extras', f'it did not fit, and the reveal shows {got}')
    if any(m['b'] and m['b']['now'] == '' and 'Adding' in m['b']['in'] for m in moves(p)): fault('extras', 'a line that did not fit was ticked')
    p.done('extras, one that does not fit')
    say('extras: what it has is in at once; a line lands with its own edit and not by the clock; what does not fit is never ticked and never shown as in it')


# ------------------------------------------------------------------------------------------------------------------ every other end
LATER = [*QS, {'t': 'q', 'id': 's1', 'when': 'build', 'ask': 'How much do you want to spend?', 'pick': 'one', 'opts': [{'i': 'leaf', 'l': 'A little', 'eg': 'Under £100'}, {'i': 'star', 'l': 'A lot', 'eg': 'As it comes'}], 'none': 'You choose'}]


def part_ends(b):
    code = code_of('xmas')
    p = xmas(b, make={'ask': ask_lines('xmas', qs=LATER)})
    to_wait(p, picks=((0,), (0,), (0,)))
    f = feed(p)
    f.push(code[:20000])
    tick(p, 900)
    s = board(p)
    p.page.get_by_role('button', name='Change my last answers').click()
    p.page.locator('.q-opt').first.wait_for()
    if p.page.locator('.fl-board').count(): fault('ends', 'the board is still there on a question')
    f.push(code[20000:24000])
    tick(p)
    n = len([m for m in moves(p) if m['b']])
    p.page.locator('.q-opt').nth(1).click()
    p.page.wait_for_selector('.fl-board')
    tick(p, 700)
    z, log = board(p), [m for m in moves(p) if m['b']][n:]
    if z['n'] < s['n'] or len(log) > 2 or not p.page.locator('.fl-board.is-cut').count(): fault('ends', f'back from a question it is there at once, and nothing plays again: {s["n"]} then {z["n"]} in {len(log)} steps')
    # Cut short: the screen that says so, then tried again from the start.
    f.push(code[24000:30000]); f.end()
    p.page.wait_for_selector('.jn .k-empty', timeout=30000)
    if p.page.locator('.fl-board, .jn-waiting').count(): fault('ends', 'the board stands on the screen that says it failed')
    if 'ran out of time' not in p.words('.jn'): fault('ends', f'cut short it says "{p.words(".jn")[:90]}"')
    p.page.get_by_role('button', name='Try again').click()
    f = feed(p)
    p.page.wait_for_selector('.fl-board')
    tick(p)
    if board(p)['n'] != 1: fault('ends', f'tried again, the board begins with {board(p)}')
    # Stop.
    asking.stop(p.page)
    tick(p, 700)
    if p.page.locator('.jn-waiting, .ap-reveal').count(): fault('ends', 'Stop did not leave the build')
    p.done('ends')
    # Turned down while it was written: the screen of its own that says so, and no reveal.
    p = xmas(b)
    to_wait(p)
    f = feed(p)
    f.push('<!--declined-->'); f.end()
    p.page.wait_for_function("() => !document.querySelector('.jn-waiting')", timeout=30000)
    tick(p, 700)
    if p.page.locator('.ap-reveal, .fl-board').count() or [t for t in p.read('tools') or []]: fault('ends', 'a build that was turned down went on to a reveal')
    p.done('ends, turned down')
    say('ends: back from a question, cut short, tried again, stopped and turned down, each on its own screen, with nothing played again')


# --------------------------------------------------------------------------------------------------------------------------- the ball
BALL = """() => { const c = document.querySelector('.kp-cv'); if (!c) return null; const k = c.width / c.clientWidth, g = c.getContext('2d'), H = Math.floor((c.clientHeight - 11) * k), d = g.getImageData(0, 0, c.width, H).data;
  let n = 0, x = 0, y = 0; for (let j = 0; j < H; j += 2) for (let i = 0; i < c.width; i += 2) if (d[(j * c.width + i) * 4 + 3] > 200) { n++; x += i; y += j; }
  const l = g.getImageData(0, Math.round((c.clientHeight - 8) * k), c.width, 1).data; let full = 0; for (let i = 0; i < c.width; i++) if (l[i * 4 + 3] > 200) full = i;
  const b = c.getBoundingClientRect(); return n ? { x: x / n / k, y: y / n / k, w: c.clientWidth, h: c.clientHeight, full: full / k, left: b.left, top: b.top } : null; }"""


def part_ball(b):
    code = code_of('xmas')
    p = xmas(b)
    to_wait(p)
    f = feed(p)
    tick(p, 700)
    a = p.page.evaluate(BALL)
    r = max(18, min(28, a['h'] * .13))
    if abs(a['y'] - (a['h'] - 10 - r)) > 2: fault('ball', f'it is not on the line: {a}')
    f.push(code[:12000])
    tick(p, 1500)
    z = p.page.evaluate(BALL)
    want = r + int(27 + 68 * .9 * 12000 / 50000) / 100 * (z['w'] - 2 * r) # src/lib/percent.ts, before the app's own script begins
    if abs(z['x'] - want) > z['w'] * .021 or abs(z['full'] - z['x']) > 3: fault('ball', f'with 12,000 letters it should be at {want:.0f} and the line full to it: {z}')
    # The same game: a tap keeps it up and scores; let fall, it goes home.
    p.page.evaluate("(f) => { const ball = eval(f); window.__top = 1e9; const go = () => { const b = ball(); if (b) __top = Math.min(__top, b.y); requestAnimationFrame(go); }; go(); }", BALL)
    p.page.mouse.click(z['left'] + z['x'], z['top'] + z['y'])
    p.page.wait_for_timeout(450)
    up = {'y': p.page.evaluate('__top')}
    if up['y'] > z['y'] - 40 or p.page.locator('.kp-score b').inner_text() != '1': fault('ball', f'a tap does not play: {up}, score {p.page.locator(".kp-score b").inner_text()}')
    p.page.wait_for_function("() => /Dropped at 1/.test((document.querySelector('.kp-hint') || {}).textContent || '')", timeout=8000)
    p.page.wait_for_timeout(1300)
    home = p.page.evaluate(BALL)
    if abs(home['x'] - want) > z['w'] * .021 or abs(home['y'] - z['y']) > 2: fault('ball', f'dropped, it did not go home: {home}')
    if p.page.locator('.kp-hint').inner_text() != 'Tap the ball to keep it up': fault('ball', f'after a drop it says "{p.page.locator(".kp-hint").inner_text()}"')
    f.push(code[12000:]); f.end()
    p.page.wait_for_function("() => /Checking/.test(document.querySelector('.fl-left').textContent)")
    p.page.wait_for_timeout(700)
    e = p.page.evaluate(BALL)
    if e and (e['x'] < e['w'] - r - 3 or e['full'] < e['w'] - 4): fault('ball', f'while it is checked the ball is not at the end: {e}')
    p.done('ball')
    say('ball: on its line where the app has come to, still in a silence, the same game when tapped, home when dropped, and at the end for the last checks')


# ------------------------------------------------------------------------------------------------------------------------- the reveal
# As the layer comes, everything that moves on it, and when: read from the browser's own list of movements, so a slow machine changes nothing.
SEEN = """(() => { if (window !== top) return; window.__rv = null; const at = () => { const l = document.querySelector('.ap-reveal.is-feel'); if (!l || window.__rv) return;
    window.__rv = { t: performance.now(), list: document.getAnimations().filter((a) => a.constructor === Animation && a.effect && a.effect.target && a.effect.target.closest && a.effect.target.closest('.ap-reveal')).map((a) => { const t = a.effect.getTiming(), e = a.effect.target; return { who: e.tagName === 'LI' ? 'li' + [...e.parentNode.children].indexOf(e) : String(e.getAttribute('class')).replace('fl-rv-', ''), delay: t.delay, ms: t.duration, ease: t.easing, frames: a.effect.getKeyframes().map((k) => ({ transform: k.transform, opacity: k.opacity, clipPath: k.clipPath, offset: k.computedOffset, easing: k.easing })) }; }) }; };
  new MutationObserver(at).observe(document, { subtree: true, childList: true });
  let c = 0; new MutationObserver(() => { const o = document.querySelector('.jn.is-over'); if (o && !c) { c = performance.now(); window.__over = c; } }).observe(document, { subtree: true, attributes: true, attributeFilter: ['class'] }); })()"""


def to_reveal(b, k='xmas', picks=((0, 1), (0, 1)), before=None, name=None, must=None, **more):
    """The whole way to the reveal, as fast as it goes."""
    p = xmas(b, k, hold=('code',), **({'make': {'ask': ask_lines(k, must=must, **({'name': name} if name else {}))}} if name or must is not None else {}), **more)
    p.page.add_init_script(SEEN)
    p.page.reload()
    p.page.wait_for_selector('#app .scr')
    to_wait(p, picks=picks)
    f = feed(p)
    if before: before(p, f)
    p.page.wait_for_timeout(450)  # the wait is there to be seen
    f.push(code_of(k)); f.end()
    p.page.wait_for_selector('.ap-reveal.is-feel', timeout=90000)
    return p


SETTLE, ARRIVE, LAND, FALL = 'cubic-bezier(0.32, 0.72, 0, 1)', 'cubic-bezier(0.2, 0.8, 0.2, 1)', 'cubic-bezier(0.34, 1.4, 0.64, 1)', 'cubic-bezier(0.55, 0, 1, 0.45)'


def part_times(b):
    p = to_reveal(b, picks=((0, 1), (0,)))
    rv = p.page.evaluate('() => ({ ...__rv, over: __over })')
    by = {}
    for a in rv['list']: by.setdefault(a['who'], []).append(a)
    gone = rv['t'] - rv['over']
    if not 470 <= gone <= 1500: fault('times', f'the new screen took over {gone:.0f} ms after the last part landed (480 and what the machine needs)')
    table = [('phone', 480, 420, SETTLE), ('kick', 900, 160, ARRIVE), ('li0', 980, 200, LAND), ('li1', 1360, 200, LAND), ('li2', 1680, 200, LAND), ('name', 1960, 240, ARRIVE), ('ball', 2300, 340, None), ('go', 2800, 200, ARRIVE)]
    for who, at, ms, ease in table:
        a = by.get(who, [{}])[0]
        if a.get('delay') != at - 480 or a.get('ms') != ms or (ease and a.get('ease') != ease): fault('times', f'{who} should move at {at} for {ms} on {ease}, and has {a.get("delay")} (after 480), {a.get("ms")}, {a.get("ease")}')
    first = lambda w: by[w][0]['frames'][0]
    if first('li0')['transform'] != 'translateY(28px) scale(1.08)' or first('name')['transform'] != 'scale(1.25)' or first('go')['transform'] != 'translateY(12px)': fault('times', f'from where: {first("li0")}, {first("name")}, {first("go")}')
    dips = sorted((a['delay'] + 480, a['ms'], a['frames'][1]['transform']) for a in by.get('dip', []))
    if dips != [(1100, 180, 'translateY(3px) rotate(-0.8deg)'), (1480, 180, 'translateY(3px) rotate(0.8deg)'), (1800, 180, 'translateY(3px) rotate(-0.8deg)'), (2080, 180, 'translateY(5px) rotate(0deg)')]: fault('times', f'the phone dips {dips}')
    ball = by['ball'][0]['frames']
    if [round(f['offset'] * 340) for f in ball][1] != 140 or ball[0]['easing'] != ARRIVE or ball[1]['easing'] != FALL: fault('times', f'the ball rises for 140 and falls for 200: {ball}')
    if p.page.locator('canvas.confetti').count(): fault('times', 'there is confetti')
    # Where it lands: on the full stop, from inside the screen all the way.
    p.page.wait_for_function(READY, timeout=9000)
    c = p.page.evaluate("() => { const b = document.querySelector('.fl-rv-ball'), d = document.querySelector('.fl-rv-dot').getBoundingClientRect(); return { x: b.offsetLeft + b.offsetWidth / 2, y: b.offsetTop + b.offsetHeight / 2, dx: d.left + d.width / 2, dy: d.top + d.height / 2 }; }")
    at = [(c['x'] + float(x), c['y'] + float(y or 0)) for x, y in (re.match(r'translate\((-?[\d.]+)px(?:, (-?[\d.]+)px)?\)', g['transform']).groups() for g in ball)]  # WebKit leaves out a second nought
    if abs(at[2][0] - c['dx']) > 1 or abs(at[2][1] - c['dy']) > 1: fault('times', f'the ball drops at {at[2]}, and the full stop is at {c["dx"]:.0f}, {c["dy"]:.0f}')
    if not all(14 < x < 402 - 5 and 0 < y < 874 for x, y in at) or at[1][1] > at[2][1] - 60: fault('times', f'the ball jumps by way of {at}')
    p.done('times')
    for n, picks, want in ((2, ((0, 1), None), (980, 1300, 1580)), (1, ((0,), None), (980, 1260)), (0, (None, None), (980,))):
        p = to_reveal(b, picks=picks)
        l = {a['who']: a['delay'] + 480 for a in reversed(p.page.evaluate('() => __rv.list'))}
        got = tuple(l[f'li{i}'] for i in range(n) if f'li{i}' in l) + (l['name'],)
        if got != want: fault('times', f'with {n} answers they land at {got}, not {want}')
        p.done(f'times, {n}')
    say('times: every movement of section 5.3 at its moment, for its time and on its curve, with three answers; with two, one and none the gaps close up')


def part_answers(b):
    p = to_reveal(b, picks=((2, 0), (1, 2)))
    got = p.page.locator('.fl-rv-list li').all_inner_texts()
    if got != ['My family', 'People at work', 'A plan for the week'] and got != ['People at work', 'My family', 'A plan for the week']: fault('answers', f'they picked My family, People at work, A plan for the week and Ideas in time, and it shows {got}')
    if p.page.locator('.fl-rv-name').inner_text().strip() != 'Christmas Planner' or p.page.locator('.fl-rv-kick').inner_text() != 'Made for you' or p.page.locator('.fl-rv-go').inner_text() != 'Open it': fault('answers', f'the words are {p.words(".ap-reveal")}')
    order = p.page.evaluate("() => ['.fl-rv-phone', '.fl-rv-kick', '.fl-rv-name', '.fl-rv-list', '.fl-rv-go'].map((s) => document.querySelector(s).offsetTop + (s === '.fl-rv-phone' ? 0 : 0)).join()")
    if [float(x) for x in order.split(',')][1:] != sorted(float(x) for x in order.split(',')[1:]): fault('answers', f'the words are not in their order: {order}')
    p.done('answers')
    p = to_reveal(b, picks=(None, None))
    if p.page.locator('.fl-rv-list').count(): fault('answers', 'they left everything to us, and it shows answers')
    p.done('answers, none')
    say('answers: their own, in the order they were asked, three at the most, and none when they gave none')


READY = """() => { const l = document.querySelector('.ap-reveal.is-feel'); if (!l) return false; const e = [...l.querySelectorAll('.fl-rv-phone, .fl-rv-dip, .fl-rv-kick, .fl-rv-name, .fl-rv-list li, .fl-rv-go, .fl-rv-dot')];
  return e.every((x) => { const c = getComputedStyle(x), m = new DOMMatrix(c.transform); return +c.opacity > .995 && Math.abs(m.a - 1) < .002 && Math.abs(m.e) < .3 && Math.abs(m.f) < .3; }) && +getComputedStyle(l.querySelector('.fl-rv-ball')).opacity < .01; }"""


def part_skip(b):
    took, late = [], 0
    for when in (100, 600, 1300):
        for _ in range(4):
            p = to_reveal(b)
            p.page.evaluate("(f) => { const ready = eval(f); window.__took = 0; document.addEventListener('pointerup', () => { const t = performance.now(); window.__at = t - __rv.t; window.__n = 0; const go = () => { if (ready()) window.__took = performance.now() - t; else { __n++; requestAnimationFrame(go); } }; go(); }, { once: true, capture: true }); }", READY)
            go = p.page.locator('.fl-rv-go').bounding_box()  # on the very place where the button will be
            p.page.wait_for_timeout(when)
            p.page.mouse.click(go['x'] + go['width'] / 2, go['y'] + go['height'] / 2)
            p.page.wait_for_function('() => window.__at > 0')
            if p.page.evaluate('__at') < 2200:
                p.page.wait_for_function('() => __took > 0', timeout=8000)
                break
            late += 1; p.ctx.close()  # everything was in its place already: a busy machine, and a tap on the button like any other
        else: return fault('skip', 'four times the tap came when everything was in its place already: run it alone')
        took.append(tuple(p.page.evaluate('[__took, __n]')))
        p.page.wait_for_timeout(900)
        if not p.page.locator('.ap-reveal').count(): fault('skip', f'the tap that put everything in place, {p.page.evaluate("__at"):.0f} ms in, opened the app as well')
        else:
            p.page.locator('.fl-rv-go').click()
            p.page.wait_for_selector('.ap-reveal', state='detached', timeout=9000)
        p.done('skip')
    told = ', '.join(f'{t:.0f} ({n} frames)' for t, n in took)
    if any(t > 200 and n > 3 for t, n in took): fault('skip', f'everything was in its place after {told} ms')  # one that draws three frames in that time cannot show it sooner
    say(f'skip: a tap puts everything in place in {told} ms, and the button waits for one of its own' + (f' ({late} tried again, tapped too late)' if late else ''))


BOXES = """() => { const r = (s) => { const e = document.querySelector(s); if (!e) return null; const b = e.getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height }; };
  const s = document.querySelector('.fl-rv-scr'); return { scr: r('.fl-rv-scr'), phone: r('.fl-rv-phone'), page: r('.fl-rv-page'), name: r('.fl-rv-name'), layer: r('.ap-reveal'), strip: r('.hb-name'), app: r('.ap-hosted > .ap-wrap'), cut: s ? getComputedStyle(s.closest('.fl-rv-veil')).clipPath : 'none', up: !!document.querySelector('.ap-frame.is-loaded') }; }"""


def part_open(b):
    for size in (PRO, SE):
        p = to_reveal(b, size=size)
        p.page.wait_for_timeout(2700)
        rest = p.page.evaluate(BOXES)
        p.page.evaluate("(f) => { const box = eval(f); window.__grow = []; const go = () => { const b = box(); if (!b.layer) return; __grow.push({ t: performance.now(), ...b }); requestAnimationFrame(go); }; go(); }", BOXES)
        p.page.locator('.fl-rv-go').click()
        p.page.wait_for_selector('.ap-reveal', state='detached', timeout=9000)
        g = p.page.evaluate('__grow')
        end, L = g[-1], g[-1]['layer']
        near = lambda a, b, by=1.5: abs(a - b) <= by
        c = end['scr']
        if c['x'] > L['x'] + .6 or c['y'] > L['y'] + .6 or c['x'] + c['w'] < L['x'] + L['w'] - .6 or c['y'] + c['h'] < L['y'] + L['h'] - .6 or c['w'] > L['w'] * 1.04: fault('open', f"at {size[0]} the phone's screen ends at {end['scr']}, and the phone in their hand is {L}")
        if not (near(end['page']['x'], end['app']['x']) and near(end['page']['y'], end['app']['y']) and near(end['page']['w'], end['app']['w']) and near(end['page']['h'], end['app']['h'])): fault('open', f"at {size[0]} the app's picture ends at {end['page']}, and the app is at {end['app']}")
        if not near(end['name']['x'], end['strip']['x'], 2) or not near(end['name']['y'] + end['name']['h'] / 2, end['strip']['y'] + end['strip']['h'] / 2, 2.5): fault('open', f"at {size[0]} the name ends at {end['name']}, and in the strip it is at {end['strip']}")
        if not end['up']: fault('open', 'it was uncovered before the app was there')
        if any(x['cut'] != 'none' for x in g if x['phone']['w'] > rest['phone']['w'] * 1.05): fault('open', f"at {size[0]} the phone is cut as it grows: {[x['cut'] for x in g][-1]}")
        if any(b2['phone']['w'] < a['phone']['w'] - .6 for a, b2 in zip(g, g[1:])): fault('open', 'the phone did not grow all the way')
        if p.page.evaluate("document.documentElement.hasAttribute('data-rv')"): fault('open', 'the page still says that the reveal is up')
        f = p.inner()
        if 'Christmas' not in f.locator('body').inner_text(): fault('open', 'the app under it is not the app')
        p.done(f'open {size[0]}')
        # Pulled: it follows the finger, goes back when let go of early, and on past a third of the way.
        p = to_reveal(b, size=size)
        p.page.wait_for_timeout(2700)
        x, y = size[0] / 2, size[1] * .6
        p.page.mouse.move(x, y); p.page.mouse.down()
        p.page.mouse.move(x, y - 40, steps=4); p.page.mouse.move(x, y - 60, steps=3)
        half = p.page.evaluate(BOXES)
        if half['cut'] != 'none': fault('open', f"pulled at {size[0]}, the phone is cut: {half['cut']}")
        if not half['phone']['w'] > rest['phone']['w'] * 1.05: fault('open', f"pulled 60 points at {size[0]}, the phone is {half['phone']['w']:.0f} wide, from {rest['phone']['w']:.0f}")
        p.page.mouse.up()
        p.page.wait_for_timeout(500)
        try: p.page.wait_for_function(READY, timeout=4000)  # 400 ms by its own time; a busy machine draws it later
        except Exception: pass
        back = p.page.evaluate(BOXES)
        if not near(back['phone']['w'], rest['phone']['w'], .8) or not near(back['phone']['y'], rest['phone']['y'], .8): fault('open', f"let go of early at {size[0]}, it stands at {back['phone']}, not {rest['phone']}")
        if not p.page.evaluate(READY): fault('open', 'let go of early, something is not in its place')
        p.page.mouse.move(x, y); p.page.mouse.down()
        p.page.mouse.move(x, y - 60, steps=4); p.page.mouse.move(x, y - 110, steps=4)
        p.page.mouse.up()
        try: p.page.wait_for_selector('.ap-reveal', state='detached', timeout=9000)
        except Exception: fault('open', f'pulled half way at {size[0]}, it did not open')
        p.done(f'open {size[0]}, pulled')
    say("open: the phone grows until its screen is the phone's own, the app's picture lies on the app to the point, the name is in the strip, and the app is there underneath; pulled, let go of, and pulled again")


CHANGE = "() => { window.__vt = []; const go = () => { for (const a of document.getAnimations()) { const q = a.effect && a.effect.pseudoElement; if (q && q.startsWith('::view-transition') && a.playState === 'running' && a.effect.getComputedTiming().duration > 1) __vt.push(q + ' ' + a.animationName); } requestAnimationFrame(go); }; go(); }"


def part_straight(b):
    p = ours(b, hold=(), webdriver=False)
    p.page.add_init_script(SEEN)
    p.page.reload(); p.page.wait_for_selector('#app .scr')
    to_wait(p, 'something for my French words', picks=(None, None))
    p.page.wait_for_selector('.ap-reveal.is-feel', timeout=60000)
    l = {a['who']: a['delay'] + 520 for a in reversed(p.page.evaluate('() => __rv.list'))}
    if [l.get(w) for w in ('phone', 'veil', 'slot', 'kick', 'name', 'go')] != [None, None, None, 900, 980, 1820]: fault('straight', f'its own screen opens with the phone in its place, and then: {l}')
    if any(k.startswith('li') for k in l): fault('straight', 'they asked for nothing, and it shows answers')
    p.page.wait_for_timeout(2400)
    if not p.page.evaluate(READY): fault('straight', 'not everything is in its place')
    if p.page.evaluate("(document.documentElement.dataset.rv)") != 'on': fault('straight', 'the page does not say that the reveal is up')
    p.page.locator('.fl-rv-go').click()
    p.page.wait_for_selector('.ap-reveal', state='detached', timeout=9000)
    got = p.inner().locator('body').inner_text()
    if not re.search(r'\bcards?\b', got, re.I): fault('straight', f'the app under it is not the flashcards: {got[:120]!r}')
    p.done('straight')
    # The browser changes our screens with a movement of its own. Not this once: nobody may see one screen become another.
    p = xmas(b, webdriver=False)
    p.page.add_init_script(SEEN)
    p.page.reload(); p.page.wait_for_selector('#app .scr')
    to_wait(p)
    f = feed(p)
    p.page.evaluate(CHANGE)
    p.page.wait_for_timeout(700)
    f.push(code_of('xmas')); f.end()
    p.page.wait_for_selector('.ap-reveal.is-feel', timeout=90000)
    p.page.wait_for_timeout(2900)
    if p.page.evaluate('__vt'): fault('straight', f'the browser moves the screens itself: {sorted(set(p.page.evaluate("__vt")))}')
    if not p.page.evaluate(READY): fault('straight', 'with the change of screens on, not everything is in its place')
    p.page.locator('.fl-rv-go').click()
    p.page.wait_for_selector('.ap-reveal', state='detached', timeout=9000)
    p.done('straight, with the change of screens')
    say("straight: ready before a wait is seen, the app's screen simply opens and the reveal begins there; and the browser's own change of screens is not seen after a wait")


def part_tips(b):
    if 'data-rv' not in (ROOT / 'src/pieces/AppFrame.tsx').read_text(): return S.wait_for('tips', 'three lines in src/pieces/AppFrame.tsx (reports/feel-a.md, "For the lead")')
    p = to_reveal(b, query=Q + '&tours=1')
    p.page.wait_for_selector('.ap-frame.is-loaded')
    f = p.inner()
    p.page.wait_for_timeout(6000)  # long after the app under it would have shown the first one
    if f.locator('everything-tips').count(): fault('tips', 'a tip is up under the reveal')
    p.page.locator('.fl-rv-go').click()
    p.page.wait_for_selector('.ap-reveal', state='detached', timeout=9000)
    try: f.get_by_text('Tap + to add a gift idea').wait_for(timeout=9000)
    except Exception: fault('tips', 'its first tip never came')
    p.done('tips')
    say('tips: the first tip comes once the reveal has gone, and not under it')


def part_once(b):
    p = to_reveal(b)
    p.page.wait_for_timeout(500)
    p.page.reload()
    p.page.wait_for_selector('.ap-frame.is-loaded', timeout=20000)
    if p.page.locator('.ap-reveal').count(): fault('once', 'loaded again in the middle, it plays again')
    if len([t for t in p.read('tools')]) != 1: fault('once', f'the app is not there once: {p.read("tools")}')
    p.done('once, loaded again')
    # Looked away from in the middle: all of it is there when they are back.
    p = to_reveal(b)
    p.page.wait_for_timeout(200)
    p.page.evaluate("() => { Object.defineProperty(Document.prototype, 'hidden', { configurable: true, get: () => window.__away }); window.__away = true; document.dispatchEvent(new Event('visibilitychange')); window.__away = false; document.dispatchEvent(new Event('visibilitychange')); }")
    p.page.wait_for_timeout(60)
    if not p.page.evaluate(READY): fault('once', 'come back to in the middle, it was not all in its place')
    p.page.wait_for_timeout(500)
    if not p.page.evaluate(READY): fault('once', 'come back to in the middle, it played on')
    p.page.locator('.fl-rv-go').click()
    p.page.wait_for_selector('.ap-reveal', state='detached', timeout=9000)
    where = p.page.evaluate('location.hash')
    p.go('')
    p.page.evaluate('(h) => { location.hash = h; }', where)
    p.page.wait_for_selector('.ap-frame.is-loaded')
    if p.page.locator('.ap-reveal').count(): fault('once', 'opened from the library, it plays again')
    p.done('once')
    # The build ends while nobody is looking: the app is there, with everything in its place.
    p = xmas(b)
    p.page.add_init_script(SEEN)
    p.page.reload(); p.page.wait_for_selector('#app .scr')
    to_wait(p)
    f = feed(p)
    p.page.wait_for_timeout(500)
    f.push(code_of('xmas')); f.end()
    p.page.evaluate("() => { Object.defineProperty(Document.prototype, 'hidden', { configurable: true, get: () => true }); }")
    p.page.wait_for_selector('.ap-reveal.is-feel', timeout=90000)
    p.page.wait_for_timeout(120)
    if not p.page.evaluate(READY): fault('once', 'ready while nobody looked, it was not all in its place')
    p.done('once, unseen')
    say('once: loaded again, looked away from, opened again from the library, or ready while nobody was looking: never played twice, and always all there')


def part_calm(b):
    p = to_reveal(b, calm=True)
    l = p.page.evaluate('() => __rv.list')
    if any(a['ms'] != 150 for a in l) or any(f.get('transform') not in (None, 'none') or f.get('clipPath') for a in l for f in a['frames']): fault('calm', f'something moves: {[a for a in l if a["ms"] != 150 or any(f.get("transform") for f in a["frames"])][:2]}')
    got = {a['who']: a['delay'] + 480 for a in reversed(l)}
    if [got.get(w) for w in ('phone', 'kick', 'li0', 'li1', 'li2', 'name', 'ball', 'go')] != [480, 900, 980, 1360, 1680, 1960, 2300, 2800]: fault('calm', f'not at the same moments: {got}')
    p.page.wait_for_timeout(2700)
    if not p.page.evaluate(READY): fault('calm', 'not everything is there at the end')
    p.page.locator('.fl-rv-go').click()
    p.page.wait_for_selector('.ap-reveal', state='detached', timeout=5000)
    p.done('calm')
    p = xmas(b, calm=True)
    to_wait(p)
    f = feed(p)
    tick(p)
    p.page.evaluate("() => { window.__slid = []; document.addEventListener('transitionrun', (e) => { if (e.target.classList && (e.propertyName === 'transform')) __slid.push(e.target.className); }, true); }")
    code = code_of('xmas')
    f.push(code[:9000])
    tick(p, 500)
    a = p.page.evaluate(BALL)
    p.page.wait_for_timeout(300)
    if a != p.page.evaluate(BALL): fault('calm', 'the ball rolls')
    f.push(code[9000:18000])
    tick(p, 600)
    names = p.page.evaluate("() => [...new Set(document.getAnimations().map((a) => a.animationName || a.transitionProperty))]")
    ms = p.page.evaluate("() => getComputedStyle(document.querySelector('.fl-row.is-in .fl-say')).animationDuration")
    if board(p)['n'] < 4 or p.page.evaluate("getComputedStyle(document.querySelector('.fl-row')).transitionDuration") not in ('0s', '0.001s') or ms != '0.15s': fault('calm', f'the rows: {board(p)["n"]}, fade {ms}, {names}, {p.page.evaluate("__slid")}')
    p.done('calm, the wait')
    say('calm: the same moments, each a fade of 150 ms where it stands; rows and ball stand at their new places')


# --------------------------------------------------------------------------------------------------------- the same app, and the others
# What the unseen look check asks to be put right is what it happened to find in its few seconds, and that is not the same twice.
LOOKED = re.compile(r'(Fix exactly these faults in how the app looks).*?(?=", "[a-z]+": |"}\]$)')


def part_same(b):
    kept = {}
    for q in ('?i=t-secret', Q):
        p = xmas(b, query=q, hold=())
        p.make['code'] = code_of('xmas')
        to_wait(p, picks=((0, 2), (1,)), font=1, name=1)
        p.page.wait_for_function("() => location.hash.startsWith('#/t/')", timeout=90000)
        if q == Q:
            p.page.wait_for_selector('.ap-reveal.is-feel', timeout=9000)
            p.page.wait_for_timeout(900)
            p.page.mouse.click(100, 300)
            p.page.wait_for_timeout(500)
            p.page.locator('.fl-rv-go').click()
            p.page.wait_for_selector('.ap-reveal', state='detached', timeout=9000)
        p.page.wait_for_selector('.ap-frame.is-loaded', timeout=20000)
        p.page.wait_for_timeout(500)
        t = p.read('tools')[0]
        id = t['id']
        f = p.inner()
        kept[q] = {'page': p.read('app:' + id), 'name': t['name'], 'wish': t['cfg']['wish'], 'o': t['o'], 'hue': t['look']['hue'], 'font': p.read('app-font:' + id), 'accent': p.read('app-accent:' + id), 'setup': p.read('app-setup:' + id), 'brought': p.read('app-brought:' + id),
                   'doc': re.sub(re.escape(id), 'ID', p.page.locator('.ap-frame').get_attribute('srcdoc')), 'words': re.sub(r'\s+', ' ', f.locator('body').inner_text()).strip(), 'asked': sorted(LOOKED.sub(r'\1', json.dumps([re.sub('-[a-d]$', '', x), {k: v for k, v in y.items() if k not in ('device', 'job', 'pass')}], sort_keys=True)) for x, y in p.sent if x.startswith('make') and y.get('kind') not in ('pick-up', 'drop'))}
        if p.read('build-now'): fault('same', 'what was kept of the build is still there')
        p.done('same')
    off, on = kept['?i=t-secret'], kept[Q]
    for key in off:
        if off[key] != on[key]:
            x, y = str(off[key]), str(on[key])
            at = next((i for i, (c, d) in enumerate(zip(x, y)) if c != d), min(len(x), len(y)))
            fault('same', f'{key} is not the same: {x[max(0, at - 160):at + 120]!r} and {y[max(0, at - 160):at + 120]!r}')
    say('same: with the switch on and off the same page is saved, with the same name, colour, font and answers, from the same questions to the AI, and it opens the same')


def part_with(b):
    code = code_of('xmas')
    for q, wait, rv in (('&feel=wait,reveal&apple=1', True, True), ('&feel=1&pay=1', True, True), ('&feel=wait,reveal&first=a', True, True), ('&feel=wait', True, False), ('&feel=reveal', False, True), ('&feel=wait&pay=1', True, False)):
        p = xmas(b, query=OWN + q)
        p.page.add_init_script(SEEN)
        p.page.reload(); p.page.wait_for_selector('#app .scr')
        to_wait(p, picks=((0, 1), (0,)))
        f = feed(p)
        p.page.wait_for_selector('.jn-waiting')
        f.push(code[:len(code) // 2])
        tick(p, 900)
        if bool(p.page.locator('.fl-board').count()) != wait or bool(p.page.locator('.jn-tick').count()) == wait: fault('with', f'{q}: the board is {"" if not wait else "not "}there')
        if 'pay' in q and wait and not any('Putting in' in json.dumps(m) for m in moves(p)): fault('with', f'{q}: their own answers are not on the board')
        f.push(code[len(code) // 2:]); f.end()
        p.page.wait_for_function("() => location.hash.startsWith('#/t/')", timeout=90000)
        p.page.wait_for_timeout(300)
        new, old = p.page.locator('.ap-reveal.is-feel').count(), p.page.locator('.ap-reveal:not(.is-feel)').count()
        if bool(new) != rv or bool(old) != (not rv and 'pay' in q): fault('with', f'{q}: the reveal of its own {new}, the older one {old}')
        if rv:
            p.page.wait_for_timeout(2800)
            if not p.page.evaluate(READY): fault('with', f'{q}: not everything is in its place')
            p.page.locator('.fl-rv-go').click()
            p.page.wait_for_selector('.ap-reveal', state='detached', timeout=9000)
        elif old: p.page.locator('.ap-rv-go').click()
        p.page.wait_for_selector('.ap-frame.is-loaded', timeout=20000)
        p.done('with ' + q)
    say('with: ?apple=1, ?pay=1 and ?first=a as well, and each of the two alone')


# ------------------------------------------------------------------------------------------------------------ every state, standing still
CHECKED = '{"ok":true,"safe":true,"passed":true}'
LONG = ['A place to write down what each person has said they want since last Christmas', 'Gifts, budget and family plans', 'A reminder of who is hosting, what they have asked everybody to bring with them, and what time to be there on the day', 'Settings']


def states(b, size, dark=False, room=True):
    """Every state of the two that stands still, with its name. Each is a page of its own or a step further on the one before."""
    code = code_of('xmas')
    mk = lambda *a, **k: (lambda p: (clock_room(p) if room else None, p)[1])(xmas(b, *a, size=size, dark=dark, **k))
    p = mk(hold=('code', 'check'))
    to_wait(p); f = feed(p); tick(p)
    yield p, 'wait, before a letter'
    f.push(code[:14000]); tick(p, 1500)
    yield p, 'wait, being made'
    f.cut()
    p.page.wait_for_function("() => /Waiting for your connection/.test((document.querySelector('.fl-left') || {}).textContent || '')")
    tick(p, 330)
    yield p, 'wait, no signal'
    f = feed(p)
    f.push(code); f.end()
    c = feed(p, 'check'); tick(p, 1200)
    yield p, 'wait, the last checks'
    c.push(CHECKED); c.end()
    p.page.wait_for_selector('.ap-reveal.is-feel', timeout=60000)
    p.page.wait_for_timeout(3600)
    yield p, 'reveal, three answers'
    p.done(f'a state at {size[0]}')
    p = mk(hold=('code',), make={'ask': ask_lines('xmas', must=LONG, qs=LATER, name='Our Whole Flat’s Christmas')})
    to_wait(p, look=1, picks=((0, 1), (0, 1), (0,))); f = feed(p); tick(p)  # with the button under it as well: the fullest it can be
    f.push(code[:22000]); tick(p, 1500)
    yield p, 'wait, a dark page, long lines and a button'
    f.push(code[22000:]); f.end()
    p.page.wait_for_selector('.ap-reveal.is-feel', timeout=60000)
    p.page.wait_for_timeout(3600)
    yield p, 'reveal, a dark page and a name in two lines'
    p.done(f'a state at {size[0]}')
    long = [{'t': 'q', 'id': 'a', 'when': 'design', 'ask': 'What are you learning?', 'pick': 'many', 'opts': [{'l': 'Languages to speak on holiday', 'eg': 'x', 'sub': ['Brazilian Portuguese', 'Spanish']}, {'l': 'Something else, for my work', 'eg': 'y'}], 'none': 'You choose'}]
    p = mk(hold=('code',), make={'ask': ask_lines('xmas', qs=long, name='Words')})
    p.go('make?k=9'); pg = p.page
    pg.locator('.mk-box textarea').fill('the words I am learning'); pg.get_by_role('button', name=re.compile('^(Start building|Make it)$')).click()
    pg.locator('.q-look').nth(3).wait_for(); asking.take(pg, '.q-look', 2)
    pg.locator('.q-opt').nth(1).click(); pg.locator('.q-opt').nth(0).click(); pg.locator('.q-chip').first.click(); pg.get_by_role('button', name='Done', exact=True).click(); pg.get_by_role('button', name='Next', exact=True).click()
    keep(p); f = feed(p); tick(p, 600)
    f.push(code); f.end()
    p.page.wait_for_selector('.ap-reveal.is-feel', timeout=60000)
    p.page.wait_for_timeout(3600)
    yield p, 'reveal, long answers'
    p.done(f'a state at {size[0]}')
    p = ours(b, size=size, dark=dark)
    if room: clock_room(p)
    to_wait(p, 'something for my French words', look=3, picks=((0, 1), (0, 1, 2))); f = feed(p, 'edit'); tick(p, 700)
    yield p, 'wait, one of our own apps'
    p.done(f'a state at {size[0]}')
    text = (ROOT / 'kit/plan/plans/christmas.json').read_text()
    p = phone(b, size=size, dark=dark, query=Q + '&design=b', make={'ask': ask_lines('xmas', name='Christmas Pot')})
    if room: clock_room(p)
    to_wait(p, look=2, picks=(None, None)); f = feed(p, 'plan')
    f.push(text[:len(text) * 3 // 5]); tick(p, 1300)
    yield p, 'wait, from a description'
    f.push(text[len(text) * 3 // 5:]); f.end()
    p.page.wait_for_selector('.ap-reveal.is-feel', timeout=60000)
    p.page.wait_for_timeout(2600)
    yield p, 'reveal, no answers'
    p.done(f'a state at {size[0]}')


# Not faults, with the reason.
KNOWN = ['fussy:']  # the older checks know the kit's own classes, and are for the pages of mini apps


def part_looks(b):
    import run as R
    js, n = S.laws_js(), 0
    keep = pathlib.Path(OPT['pictures']) if 'pictures' in OPT else None
    if keep: keep.mkdir(parents=True, exist_ok=True)
    for size in (SE, PRO):
        if OPT.get('size', str(size[0])) != str(size[0]): continue
        for dark in (False, True):
            for i, (p, name) in enumerate(states(b, size, dark), 1):
                at = f'looks, {size[0]}{", dark" if dark else ""}, {name}'
                n += 1
                if keep: p.page.screenshot(path=str(keep / picture_name(size, dark, i, name)))
                phones = p.page.evaluate(R.PHONES_JS)
                if phones: fault(at, f'the drawn phone: {phones[:3]}')
                p.page.evaluate(js)
                p.page.evaluate("() => document.querySelectorAll('.ap-hosted > :not(.ap-reveal)').forEach((e) => document.querySelector('.ap-reveal') && (e.style.visibility = 'hidden'))")  # what is under the reveal is not on the screen
                # The wait's colours are painted by a layer of their own under the words (jn-wash in styles.css), which the laws cannot see: they
                # are told the colour of it, put where it cannot be seen.
                p.page.evaluate("() => { const w = document.querySelector('.jn-waiting'); if (w) w.style.backgroundColor = getComputedStyle(w).getPropertyValue('--wbg'); }")
                name_is = p.page.evaluate("() => { const h = document.querySelector('.fl-rv-name'); return h ? h.textContent : ''; }")
                for x in p.page.evaluate('() => window.__check()') + p.page.evaluate(CUT):
                    if x.startswith('lone_word') and name_is and x.split(' | ')[1].strip() in name_is: continue  # they read it up to its last word, which is kept together with its full stop; CUT reads the whole
                    if not any(x.startswith(k) for k in KNOWN): fault(at, x[:230])
                p.page.evaluate("() => document.querySelectorAll('.ap-hosted > *').forEach((e) => (e.style.visibility = ''))")
    at = {'375': '375x667', '402': '402x874'}.get(OPT.get('size', ''), '375x667 and 402x874')
    say(f'looks: {n} still states at {at}, light and dark: the laws of layout, the phone rule, nothing cut and nothing over anything')


# Nothing cut off, nothing past the foot, and what can be tapped is big enough: what the laws do not say about these two.
CUT = """() => { const out = [], app = document.querySelector('.app').getBoundingClientRect(), up = document.querySelector('.ap-reveal.is-feel') || document.querySelector('.scr');
  up.querySelectorAll('.fl-say, .fl-what, .fl-left, .fl-rv-name, .fl-rv-list li, .fl-rv-kick, .fl-rv-go, .kp-hint, .kp-score').forEach((e) => { const r = e.getBoundingClientRect(); if (!r.width || +getComputedStyle(e).opacity < .05) return;
    const row = e.closest('.fl-row'); if (row && (+row.style.getPropertyValue('--at') < 0 || +row.style.getPropertyValue('--at') > 2)) return;
    if (e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline') out.push('cut at the side: "' + e.textContent.slice(0, 40) + '"');
    if (row && r.height > row.getBoundingClientRect().height + 1) out.push('taller than its row: "' + e.textContent.slice(0, 40) + '"');
    if (r.bottom > app.bottom + .5 || r.right > app.right - 12 || r.left < app.left + 12) out.push('off the page: "' + e.textContent.slice(0, 40) + '"'); });
  const say = document.querySelector('.fl-row.is-now .fl-say'), n = document.querySelector('.fl-count'); if (say && n) { const g = document.createRange(); g.selectNodeContents(say); if (Math.max(...[...g.getClientRects()].map((x) => x.right)) > n.getBoundingClientRect().left - 6) out.push('the words of the row run into its count'); }
  const hint = document.querySelector('.kp-hint'); if (hint) { const c = document.querySelector('.kp-cv'), k = c.width / c.clientWidth, h = hint.getBoundingClientRect(), b = c.getBoundingClientRect(), g = document.createRange(); g.selectNodeContents(hint); const w = g.getBoundingClientRect();
    const d = c.getContext('2d').getImageData(Math.max(0, (w.left - b.left) * k), (w.top - b.top) * k, w.width * k, w.height * k).data; let on = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 60) on++; if (on > 20) out.push('the ball is over the words about it'); }
  const l = document.querySelector('.fl-rv-name'), t = up.querySelector('.fl-rv-go'); if (l && l.getClientRects().length) { const lh = parseFloat(getComputedStyle(l).lineHeight); if (l.offsetHeight > lh * 2 + 2) out.push('the name takes more than two lines');
    const at = [], walk = document.createTreeWalker(l, NodeFilter.SHOW_TEXT); while (walk.nextNode()) for (const w of walk.currentNode.data.matchAll(/\\S+/g)) { const g = document.createRange(); g.setStart(walk.currentNode, w.index); g.setEnd(walk.currentNode, w.index + w[0].length); at.push(Math.round(g.getBoundingClientRect().top)); }
    if (at.length > 2 && new Set(at).size > 1 && at.filter((y) => y === at[at.length - 1]).length === 1) out.push('one word of the name stands alone on its last line'); }
  const p = up.querySelector('.fl-rv-phone'), k = up.querySelector('.fl-rv-kick'); if (p && k && p.getBoundingClientRect().bottom > k.getBoundingClientRect().top - 4) out.push('the phone touches the words under it');
  return out; }"""


# ------------------------------------------------------------------------------------------------------ with no switch: as it was
FREEZE = """() => { for (const a of document.getAnimations()) { try { const t = a.effect.getComputedTiming(); if (isFinite(t.endTime)) a.finish(); else { a.pause(); a.currentTime = 1250; } } catch {} }
  document.querySelectorAll('svg').forEach((g) => { try { g.pauseAnimations(); g.setCurrentTime(1.25); } catch {} }); }"""


def still_page(b, base, query, size, make, hold, steady=False):
    """A page whose clock moves only when it is told to, so two builds can be brought to the same moment to the thousandth."""
    ctx = b.new_context(viewport={'width': size[0], 'height': size[1]}, device_scale_factor=2)
    ctx.clock.install(time=datetime(2026, 12, 22, 12, 0))
    ctx.add_init_script(FEED % json.dumps(list(hold)))
    ctx.add_init_script('Math.random = (() => { let n = 7; return () => (n = (n * 16807) % 2147483647) / 2147483647; })()')
    if steady: ctx.add_init_script("if (window === top) Math.sin = () => 0;")  # the ball bobs by the frame's own time, which is never the same twice to the thousandth: here it hangs still
    pg = ctx.new_page()
    pg.set_default_timeout(30000)

    def outside(route):
        url, body = route.request.url, {}
        try: body = json.loads(route.request.post_data or '{}')
        except Exception: pass
        js = lambda o: route.fulfill(status=200, content_type='application/json', headers=S.OPEN, body=json.dumps(o))
        if '/v1/ai' in url: return js({'ok': True, 'key': True, 'ai': True})
        if '/v1/make' in url:
            said = make.get(body.get('kind'))
            return route.fulfill(status=200, content_type='text/plain; charset=utf-8', headers=S.OPEN, body=said) if said else js({'ok': True, 'safe': True, 'passed': True} if body.get('kind') == 'check' else {'ok': True, 'state': 'failed', 'why': 'none'})
        if '/functions/' in url: return js({'ok': True})
        route.abort()
    ctx.route(re.compile(r'^(?!' + re.escape(S.BASE) + ')'), outside)
    ctx.route(S.BASE + 'seed', lambda r: r.fulfill(status=200, content_type='text/html', body='<!doctype html><title>seed</title>'))
    pg.goto(S.BASE + 'seed')
    pg.evaluate(S.PUT, {'tools': [], 'settings': {'invite': 't-secret', 'seen': True, 'help': 'no', 'track': False, 'sound': False, 'age': ''}, 'ai-ok-2': True, 'ai-ok-3': True, 'terms-ok': S.TERMS})
    ctx.clock.pause_at(datetime(2026, 12, 22, 12, 1))  # its first moment is the same one every time
    pg.goto(S.BASE + base + 'index.html' + query)
    ctx.clock.resume()
    pg.wait_for_selector('#app .scr')

    class P:  # enough of a phone for to_wait
        page, ctx_ = pg, ctx
        def go(self, where): pg.evaluate('(h) => { location.hash = h; }', '#/' + where)
    return P(), ctx


def part_off(b):
    if not OLD: return S.wait_for('off', 'OLD=, a build from before this')
    from PIL import Image, ImageChops
    code = code_of('xmas')
    text = (ROOT / 'kit/plan/plans/christmas.json').read_text()
    seen = shades = 0

    def walk(base, size):
        out = {}
        def shot(name, p):
            p.page.evaluate("() => { const s = document.querySelector('.jn .scr-top .num'); if (s) s.style.visibility = 'hidden'; }")  # the seconds since they began
            for wait in (120, 0):  # what moves in the pages of the mini apps stands still as well
                for f in p.page.frames:
                    try: f.evaluate(FREEZE)
                    except Exception: pass
                p.page.wait_for_timeout(wait)
            out[name] = (p.page.screenshot(), p.page.evaluate("() => { const c = document.querySelector('.scr').cloneNode(true), s = c.querySelector('.scr-top .num'); if (s) s.textContent = ''; return c.outerHTML.replace(/ srcdoc=\"[^\"]*\"/g, ''); }"))

        def fixed(p, ms):  # from here on time goes only as told
            p.page.clock.pause_at(datetime(2026, 12, 22, 12, 7)); p.page.clock.run_for(ms)
        mk = {'ask': ask_lines('xmas', qs=LATER), 'design': design_of('xmas')}
        p, ctx = still_page(b, base, OWN, size, mk, ('code',), steady=True)
        p.page.wait_for_timeout(300)
        p.go('make?k=1'); p.page.locator('.mk-box textarea').fill('a planner for Christmas'); p.page.get_by_role('button', name=re.compile('^(Start building|Make it)$')).click()
        p.page.locator('.q-look').nth(3).wait_for()
        p.page.wait_for_timeout(500)
        shot('the looks', p)
        asking.take(p.page, '.q-look')
        answer(p, ((0,), (0,), (0,))); keep(p)
        f = feed(p)
        p.page.wait_for_timeout(1200)  # the picture in the phone is loaded
        fixed(p, 800); shot('the wait', p)
        f.push(code[:20000]); p.page.wait_for_timeout(250); p.page.clock.run_for(900); shot('the wait, half way', p)
        ctx.close()
        p, ctx = still_page(b, base, OWN, size, {'ask': ask_lines('xmas', name='French Flashcards', qs=OURS, must=['Sets'], model='flashcards', sort='learning')}, ('edit',), steady=True)
        to_wait(p, 'something for my French words', picks=((0, 1), (0, 1, 2))); feed(p, 'edit'); p.page.wait_for_timeout(1200)
        fixed(p, 4000); shot('the wait of one of our own', p)
        ctx.close()
        p, ctx = still_page(b, base, OWN + '&design=b', size, {'ask': ask_lines('xmas', name='Christmas Pot')}, ('plan',), steady=True)
        to_wait(p); f = feed(p, 'plan'); f.push(text[:len(text) // 2]); p.page.wait_for_timeout(1200)
        fixed(p, 900); shot('the wait of a described one', p)
        ctx.close()
        p, ctx = still_page(b, base, OWN + '&pay=1', size, {**mk, 'ask': ask_lines('xmas'), 'code': code}, (), steady=True)
        to_wait(p)
        p.page.wait_for_selector('.ap-reveal', timeout=60000); p.page.wait_for_selector('.ap-frame.is-loaded'); p.page.wait_for_timeout(2500)
        fixed(p, 4000); shot("today's reveal", p)
        ctx.close()
        return out
    for size in (SE, PRO):
        if OPT.get('size', str(size[0])) != str(size[0]): continue
        new, old = walk('', size), walk('old/', size)
        for name in old:
            seen += 1
            a, z = (Image.open(io.BytesIO(x[name][0])).convert('RGB') for x in (old, new))
            # The browser itself never draws a page inside a page twice to the last shade: three parts in 255 at the edge of an icon. No eye sees it.
            d = ImageChops.difference(a, z) if a.size == z.size else None
            box = d.point(lambda v: 255 if v > 4 else 0).getbbox() if d else 'another size'
            shades = max(shades, max(hi for _, hi in d.getextrema()) if d and not box else 0)
            if box:
                fault('off', f'{name} at {size[0]} is not as it was, in {box}')
                a.save(f'/tmp/feel-off-{size[0]}-{name.replace(" ", "-")}-old.png'); z.save(f'/tmp/feel-off-{size[0]}-{name.replace(" ", "-")}-new.png')
            if old[name][1] != new[name][1]:
                x, y = old[name][1], new[name][1]
                at = next((i for i, (c, d) in enumerate(zip(x, y)) if c != d), min(len(x), len(y)))
                fault('off', f'{name} at {size[0]} is written otherwise: {x[max(0, at - 50):at + 70]!r} became {y[max(0, at - 50):at + 70]!r}')
    say(f'off: with no switch {seen} pictures of six states are the same as before in every pixel (the largest difference is {shades} shades of 255), and the page is the same to the letter')


def part_iphone(b):
    if not (S.IOS / 'index.html').exists(): return S.wait_for('iphone', 'IOS=, the iPhone app\'s build')
    held = [(f.name, w) for f in S.IOS.rglob('*') if f.suffix in ('.js', '.css', '.html') for w in ('fl-board', 'fl-rv', 'fl-wait', 'is-feel', 'data-rv', 'dataset.rv') if w in f.read_text(errors='ignore')]
    if held: fault('iphone', f'it holds {held[:6]}')
    web = [f.name for f in S.DIST.rglob('*') if f.suffix in ('.js', '.css') and 'fl-board' in f.read_text(errors='ignore')]
    if len(web) < 2: fault('iphone', f'the web link should hold what the iPhone app must not, or this looks for the wrong words: {web}')
    say('iphone: nothing of it in the iPhone app')


# -------------------------------------------------------------------------------------------------------------------- pictures and films
def picture_name(size, dark, i, name): return f'{size[0]}-{"dark" if dark else "light"}-{i:02}-{re.sub("[^a-z]+", "-", name.lower())}.png'


class Film:
    """A page whose time is moved on by hand, one frame at a time, so a film of it is smooth however busy the machine is."""
    FPS = 30

    def __init__(self, b, name, out, query, make, hold, size=PRO):
        sys.path.insert(0, str(ROOT / 'tools/loops'))
        argv, sys.argv = sys.argv, sys.argv[:1]
        from walk import INIT  # its stepping, and its dot where a finger lands
        sys.argv = argv
        self.name, self.out, self.n, self.on, self.left = name, out, 0, False, 0.0
        self.dir = pathlib.Path('/tmp/feel-film') / name
        self.dir.mkdir(parents=True, exist_ok=True)
        for f in self.dir.iterdir(): f.unlink()
        self.h, self.ctx = still_page(b, '', query, size, make, hold)
        self.p = self.h.page
        self.ctx.new_cdp_session(self.p).send('Emulation.setSafeAreaInsetsOverride', {'insets': {'top': 59, 'topMax': 59, 'bottom': 34, 'bottomMax': 34, 'left': 0, 'leftMax': 0, 'right': 0, 'rightMax': 0}})
        self.init = INIT

    def hold(self):
        """From here on time goes a frame at a time."""
        for more in (400, 1500, 5000):  # a busy machine: that moment may be past before it is asked for
            try: self.p.clock.pause_at((self.p.evaluate('Date.now()') + more) / 1000); break  # in seconds
            except Exception as e:
                if 'to the past' not in str(e) or more == 5000: raise
        for f in self.p.frames:
            try: f.evaluate(self.init)
            except Exception: pass
        self.step(); self.step()

    def step(self):
        self.p.clock.run_for(33 if self.n % 3 else 34)
        for f in self.p.frames:
            try: f.evaluate('([d]) => window.__step && __step(d, false)', [1000 / self.FPS])
            except Exception: pass

    def wait(self, seconds):
        self.left += seconds * self.FPS
        while self.left >= .5:
            self.step()
            if self.on: self.p.screenshot(path=str(self.dir / f'{self.n:05d}.jpg'), type='jpeg', quality=93)
            self.n += 1
            self.left -= 1

    def until(self, js, most=20.0):
        for _ in range(int(most * self.FPS)):
            if self.p.evaluate(js): return
            self.wait(1 / self.FPS)
        raise AssertionError('never came: ' + js[:90])

    def tap(self, x, y, before=.35):
        self.p.evaluate('([x, y]) => __dot(x, y)', [x, y])
        self.wait(before)
        self.p.mouse.click(x, y)

    def still(self, name): self.p.screenshot(path=str(self.out / f'{name}.png'))

    def save(self, most=1_450_000):
        colour = 'in_range=pc:out_color_matrix=bt709:out_range=tv:flags=bicubic+accurate_rnd+full_chroma_int+full_chroma_inp,format=yuv420p'
        for tag, size, best in (('', '402:874', 18), ('-2x', '804:1748', 24))[:1 if OPT.get('one') else 2]:
            to = self.out / f'{self.name}{tag}.mp4'
            for crf in range(best, 42, 3):
                subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', str(self.FPS), '-i', str(self.dir / '%05d.jpg'), '-vf', f'scale={size}:{colour}', '-c:v', 'libx264', '-profile:v', 'high', '-preset', 'slow', '-crf', str(crf), '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', '-an', '-movflags', '+faststart', str(to)], check=True)
                if to.stat().st_size < most: break
            print(f'  {self.name}{tag}: {self.n / self.FPS:.1f} seconds, {to.stat().st_size // 1000} KB', flush=True)


def film(b, out):
    out.mkdir(parents=True, exist_ok=True)
    code, mk = code_of('xmas'), {'ask': ask_lines('xmas'), 'design': design_of('xmas')}
    which = OPT.get('which', 'today,wait,reveal').split(',')
    if 'today' in which:
        f = Film(b, 'today', out, OWN, mk, ('code',))
        to_wait(f.h); c = feed(f.h); f.p.wait_for_timeout(1500)
        c.push(code[:15000]); f.p.wait_for_timeout(600)
        f.hold(); f.wait(1.6); f.still('wait-0-today')
        f.ctx.close()
        f = Film(b, 'today', out, OWN + '&pay=1', {**mk, 'code': code}, ())
        to_wait(f.h, picks=((0, 1), (0,)))
        f.p.wait_for_selector('.ap-reveal', timeout=60000); f.p.wait_for_selector('.ap-frame.is-loaded'); f.p.wait_for_timeout(3500)
        f.still('reveal-0-today-with-pay')
        f.ctx.close()
    if 'wait' in which:
        f = Film(b, 'wait', out, Q, mk, ('code', 'check'))
        to_wait(f.h); c = feed(f.h); f.p.wait_for_timeout(1500)
        n = 9000
        c.push(code[:n]); f.p.wait_for_timeout(900)
        f.hold(); f.wait(1.2)
        f.on, f.n, f.left = True, 0, 0.0
        f.wait(.5)

        def write(seconds, rate=1500):
            nonlocal n
            for _ in range(round(seconds * 5)):
                to = min(len(code), n + round(rate / 5))
                c.push(code[n:to]); n = to
                f.wait(.2)
        write(3.6); f.still('wait-1-being-made'); write(.8)
        for i in range(3):
            a = f.p.evaluate(BALL)
            f.p.mouse.click(a['left'] + a['x'], a['top'] + a['y'])
            write(.4)
            if i == 1: f.still('wait-2-the-game')
            write(.22)
        write(2.2)
        write(.8)
        c.push(code[n:]); c.end()
        f.until("() => /Checking/.test(document.querySelector('.fl-left').textContent)")
        f.wait(1.4); f.still('wait-3-the-last-checks'); f.wait(.4)
        f.save()
        f.ctx.close()
    if 'reveal' in which:
        f = Film(b, 'reveal', out, Q, mk, ('code', 'check'))
        to_wait(f.h, picks=((0, 1), (0,))); c = feed(f.h); f.p.wait_for_timeout(1200)
        c.push(code); c.end()
        k = feed(f.h, 'check'); f.p.wait_for_timeout(9000)  # the unseen look check has had its time
        f.hold(); f.wait(1.5)
        f.on, f.n, f.left = True, 0, 0.0
        f.wait(.7)
        k.push(CHECKED); k.end(); f.p.wait_for_timeout(300)
        f.until("() => !!document.querySelector('.ap-reveal.is-feel')")
        f.wait(.1); f.p.wait_for_timeout(1500)  # the picture is there, as it is on a phone by then
        f.wait(.66); f.still('reveal-1-the-first-answer-lands')
        f.until("() => +getComputedStyle(document.querySelector('.fl-rv-go')).opacity > .99", 5); f.wait(.9)
        f.still('reveal-2-made-for-you'); f.p.wait_for_timeout(2500)
        g = f.p.locator('.fl-rv-go').bounding_box()
        f.tap(g['x'] + g['width'] / 2, g['y'] + g['height'] / 2)
        f.wait(.17); f.still('reveal-3-it-grows')
        f.until("() => !document.querySelector('.ap-reveal')", 5)
        f.wait(1.6); f.save()
        f.ctx.close()


PARTS = {'rule': part_rule, 'board': part_board, 'plan': part_plan, 'extras': part_extras, 'ends': part_ends, 'ball': part_ball, 'times': part_times, 'answers': part_answers, 'skip': part_skip, 'open': part_open, 'straight': part_straight, 'tips': part_tips, 'once': part_once, 'calm': part_calm,
         'same': part_same, 'with': part_with, 'looks': part_looks, 'off': part_off, 'iphone': part_iphone}


def main():
    from playwright.sync_api import sync_playwright
    if not (S.DIST / 'index.html').exists(): sys.exit(f'no build in {S.DIST}')
    S.serve()
    with sync_playwright() as pw:
        b = getattr(pw, S.ENGINE).launch()
        if 'try' in OPT: exec(open(OPT['try']).read(), {**globals(), 'b': b})  # to look at something while it is being made
        elif 'film' in OPT: film(b, pathlib.Path(OPT['film']))
        else:
            for name in mine(PARTS):
                part = PARTS[name]
                if ONLY and name not in ONLY: continue
                t, S.BEFORE = time.time(), len(S.bad)
                try: part(b)
                except Exception as x: fault(name, f"the test itself stopped at line {[t.lineno for t in traceback.extract_tb(x.__traceback__) if t.filename.endswith('feel.py')][-1]}: " + str(x).split('\n')[0][:260])
                if os.environ.get('TIMES'): print(f'    ({name}: {time.time() - t:.0f} s)', flush=True)
        b.close()
    if not {'try', 'film'} & set(OPT):
        print(f'FEEL {len([n for n in PARTS if not ONLY or n in ONLY])} part(s) in {S.ENGINE}: {len(S.bad)} fault(s), {len(S.waits)} left out for want of a build')
        print('EXIT', 1 if S.bad else 0)
    sys.stdout.flush()
    os._exit(1 if S.bad else 0)


if __name__ == '__main__':
    main()
