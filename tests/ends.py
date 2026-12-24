#!/usr/bin/env python3
"""Every way a wish ends without an app is counted once, with its reason and never the wish's words (`wish_end`, Next round item 49), and an app
that is made or opened says its kind and whether it is one for every day (item 50). 23 December 2026.

  python3 tests/ends.py        needs a build in dist/, or DIST=...; PORT=9571; under two minutes. Our server is stood in for."""
import json, os, pathlib, re, sys, time
os.environ.setdefault('PORT', '9571')
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import askpics as A  # noqa: E402  (its apps and answers)
import sheets as S  # noqa: E402
from sheets import fault, say  # noqa: E402

TOLD = "() => (window.__told || []).filter((x) => x[0] === '%s').map((x) => x[1])"
WHICH = json.dumps({'t': 'which', 'opts': [{'id': 11, 'cc': 'gb', 'name': 'Calm toys', 'sub': 'One'}, {'id': 12, 'cc': 'gb', 'name': 'Slime', 'sub': 'Two'}]})


def begin(p, words='a secret garden diary'):
    p.go('make?k=' + str(time.time_ns()))
    p.page.wait_for_timeout(400)
    p.page.locator('.mk-box textarea').fill(words)
    p.page.get_by_role('button', name=re.compile('^(Start building|Make it)$')).first.click()


def run(b):
    lines = A.F.ask_lines('xmas', qs=A.F.QS)
    no = lambda why: {'ask': {'ok': False, 'why': why}}
    for name, make, want, wait in (
        ('refused', no('declined'), 'refused', 2500), ('for adults', no('adult'), 'refused', 2500), ('the day is used up', no('budget'), 'budget', 2500),
        ('paused', no('paused'), 'paused', 2500), ('busy', no('device_limit'), 'device_limit', 2500), ('failed', no('ai'), 'ai', 2500),
        ('left in the questions', {'ask': lines}, 'left_questions', 2500), ('which one', {'ask': WHICH + '\n'}, 'which', 2500)):
        p = S.Phone(b, query='?i=t-secret', make={'pick-up': {'ok': True, 'state': 'failed', 'why': 'none'}, 'drop': {'ok': True}, **make})
        begin(p)
        p.page.wait_for_timeout(wait)
        p.go('home')
        p.page.wait_for_timeout(700)
        got = p.page.evaluate(TOLD % 'wish_end')
        if len(got) != 1 or got[0].get('why') != want: fault('ends', f'{name}: {got}, and one with "{want}" was wanted')
        if 'garden' in json.dumps(p.page.evaluate('window.__told || []')): fault('ends', f'{name}: the wish itself was counted')
        p.ctx.close()
    say('ends: eight ways a wish ends without an app, each counted once with its reason')
    # An app opened says its kind, and one about health only that; one of ours, and one the AI wrote that kept its general sort.
    page = S.page_of('water')
    p = S.Phone(b, query='?i=t-secret', tools=[S.tool('waterap1', 'Water'), S.tool('aiapp001', 'Plant Diary')], pages={'waterap1': page, 'aiapp001': S.app('<h1>Plants</h1>')}, things={'app-kind:aiapp001': 'list'})
    for at, about, daily in (('waterap1', 'health', True), ('aiapp001', 'list', False)):
        p.go('t/' + at)
        p.page.wait_for_timeout(900)
        got = p.page.evaluate(TOLD % 'tool_open')[-1:]
        if not got or got[0].get('about') != about or got[0].get('daily') is not daily: fault('ends', f'{at} opened: {got}')
    say('ends: an app that is opened says its kind, and whether it is for every day')


if __name__ == '__main__':
    from playwright.sync_api import sync_playwright
    S.serve() if hasattr(S, 'serve') else None
    with sync_playwright() as pw:
        b = getattr(pw, A.ENGINE).launch()
        run(b)
        b.close()
    print(f'{len(S.bad)} faults')
    sys.exit(1 if S.bad else 0)
