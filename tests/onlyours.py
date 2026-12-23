"""The iPhone app that makes its apps from descriptions opens only a page that was in the build (22 December 2026, row 7.4 of tests/launch.md), in
that build itself, in both browser engines. node tests/onlyours.mjs tries thousands of changed letters; here a few are really opened.

  VITE_NATIVE=1 VITE_DESIGN=plan npx vite build --outDir /tmp/ios-plan --emptyOutDir
  IOS=/tmp/ios-plan python3 tests/onlyours.py

Our server is stood in for, and nothing here can reach the live app."""
import os, pathlib, sys
os.environ.setdefault('PORT', '9203')
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import planflow as F
import sheets as S
from playwright.sync_api import sync_playwright

ROOT = S.ROOT
AGE = {'settings': {'seen': True, 'help': 'no', 'track': False, 'sound': False, 'age': 'adult'}}
GOOD = (ROOT / 'kit/models/habits.html').read_text()
MARK = "document.documentElement.setAttribute('data-out','1');"
PLAN = (ROOT / 'kit/plan/closed/christmas.json').read_text()
at = GOOD.index('<script', GOOD.index('</style>'))
at = GOOD.index('>', at) + 1
CASES = {
    'oursgood': ('one of ours, as it came in the build', GOOD, True),
    'oneletter': ('the same with one letter of its words changed', GOOD.replace('habit', 'habjt', 1) if GOOD.index('habit') > GOOD.index('<body') else GOOD[:GOOD.index('<body')] + GOOD[GOOD.index('<body'):].replace('habit', 'habjt', 1), False),
    'onespace': ('the same with one space more in its script', GOOD[:at] + ' ' + GOOD[at:], False),
    'ownscript': ('the same with a line of script put in', GOOD[:at] + MARK + GOOD[at:], False),
    'aipage01': ('a page an AI wrote', '<!doctype html><html><head><title>x</title></head><body><h1>Plants by the window, every one</h1><script>' + MARK + '</script></body></html>', False),
}
bad = []


def ok(what, good, got=''):
    print(('   ok ' if good else '   x  ') + what + ('' if good else f': {str(got)[:200]}'), flush=True)
    if not good:
        bad.append(what)


if not (S.IOS / 'index.html').exists() or 'data-frame-is=' not in ''.join(x.read_text() for x in (S.IOS / 'assets').glob('*.js')):
    sys.exit(f'{S.IOS} is not the iPhone build made with VITE_DESIGN=plan (IOS=...)')
S.serve()
with sync_playwright() as pw:
    for engine in ('chromium', 'webkit'):
        print(engine)
        b = getattr(pw, engine).launch()
        tools = [S.tool(id, 'My Habits', i) for i, id in enumerate([*CASES, 'planned1', 'planbad1'])]
        p = F.phone(b, tools=tools, pages={k: v[1] for k, v in CASES.items()}, kept={'planned1': PLAN, 'planbad1': PLAN.replace('"nums":{', '"nums":{"x1":"sum(payins, amount)",', 1)}, query='', at='ios/', things=AGE)
        for id, opens in [*[(k, v[2]) for k, v in CASES.items()], ('planned1', True), ('planbad1', False)]:
            what = CASES[id][0] if id in CASES else 'an app from a description' if opens else 'one with a formula in it'
            p.go('t/' + id)
            p.page.wait_for_timeout(1500)
            n = p.page.locator('.ap-frame').count()
            words = p.words()
            ran = any(f.evaluate("()=>document.documentElement.hasAttribute('data-out')") for f in p.page.frames)
            ok(f'{what}: ' + ('opens' if opens else 'does not open, and nothing of it runs'), (n == 1) == opens and not ran and (opens or 'not on this device' in words or 'could not be opened' in words), f'{n} frames, ran {ran}, the screen says {words[:120]}')
        p.go('')
        p.page.wait_for_timeout(2500)
        ran = any(f.evaluate("()=>document.documentElement.hasAttribute('data-out')") for f in p.page.frames)
        faces = p.page.locator('iframe').count()
        ok('nor in its little picture in the library', not ran and faces <= 2, f'{faces} pictures, ran {ran}')
        b.close()
print(f'only ours, in the built app: {len(bad)} faults, EXIT {1 if bad else 0}')
sys.exit(1 if bad else 0)
