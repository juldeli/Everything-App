"""The thirteen closed descriptions (kit/plan/closed; row 7.7 of tests/launch.md, 22 December 2026) in the engine that draws them, opened as the
App Store version opens them. What may stand in a description is tests/closed.mjs; this is what comes out on the screen.

  python3 tests/closed.py                      everything
  python3 tests/closed.py --part=open,laws,taps,look --only=week,sleep     some of the parts of tests/plan.py, on these thirteen
  python3 tests/closed.py --part=does          what the built-in parts do by themselves: a week that moves what was missed, a timer's buttons
  python3 tests/closed.py --pictures=DIR       the first screen and two more of each

It is tests/plan.py with another folder of apps, so that a law, a fault or a way of looking added there is here too."""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
os.environ.setdefault('PLAN_PORT', '9201')
want = next((a.split('=')[1].split(',') for a in sys.argv[1:] if a.startswith('--part=')), ['open', 'laws', 'taps', 'look', 'does'])
sys.argv = [a for a in sys.argv if not a.startswith('--part=')] + ['--set=unseen', '--part=' + ','.join(want)]
src = open(os.path.join(HERE, 'plan.py')).read()
for a, b in (("'kit/plan/unseen'", "'kit/plan/closed'"), ("PLAN_SET='unseen'", "PLAN_SET='closed'")):
    assert a in src, f'tests/plan.py no longer says {a}'
    src = src.replace(a, b)


def does(b, bad, App):
    """What a part does by itself, tapped. Today is Tuesday 15 December 2026."""
    def is_(what, got, need):
        print(('   ok ' if got == need else '   x  ') + what, flush=True)
        if got != need:
            bad('does', f'{what}: {json.dumps(got)[:200]}, not {json.dumps(need)[:200]}')
    DAYS = "()=>Object.fromEntries([...document.querySelectorAll('.pl-plan .pl-dr')].map(d=>[d.dataset.k.slice(8),[...d.querySelectorAll('.pl-row')].map(r=>r.querySelector('.pl-rt').innerText.trim()+(r.classList.contains('is-done')?' (done)':'')+(/Moved from/.test(r.innerText)?' < '+/Moved from (.*)/.exec(r.innerText)[1]:''))]))"
    a = App(b, 'week-demo.html', quick=True)
    before = json.dumps(a.saved()['e'])
    is_('the two that were missed have moved to the next days with the least on them, and what was done stays where it was', a.js(DAYS),
        {'14': ['Send the invoice (done)'], '15': ['Food shop', 'Swim (done)'], '16': ['Book the dentist < Saturday'], '17': ['Call Nan'], '18': ['Finish the slides'], '19': ['Clean the bathroom < Monday'], '20': []})
    is_('by being drawn there: nothing that was saved is changed', json.dumps(a.saved()['e']), before)
    a.tap('Tick off Book the dentist')
    one = next(x for x in e_(a, 'jobs') if x['id'] == 'a')
    is_('ticked off, it is done today, because they said so', (one['done'], one['on']), (True, '2026-12-15'))
    a.js("()=>[...document.querySelectorAll('.ui-toast button')].find(b=>/Undo/.test(b.innerText)).click()")
    a.pg.wait_for_timeout(300)
    is_('and Undo puts back every word', next(x for x in e_(a, 'jobs') if x['id'] == 'a').get('done'), None)
    a.close()
    a = App(b, 'week.html', quick=True)
    a.tap('Add on Thursday')
    a.fill('What', 'Post the parcel')
    a.tap('Save')
    is_('one added on a day is on that day', (a.js(DAYS)['17'], e_(a, 'jobs')[-1]['on']), (['Post the parcel'], '2026-12-17'))
    a.close()
    a = App(b, 'sleep.html', quick=True)
    names = "()=>[...document.querySelectorAll('#s-last .pl-btns .pl-btl')].map(x=>x.innerText)"
    is_('a timer shows Start while nothing runs', a.js(names), ['Getting into bed'])
    a.tap('Getting into bed')
    is_('and Stop while something does', a.js(names), ["I'm up"])
    assert 'in bed so far' in a.words(), 'the clock does not run'
    a.load(a.doc)
    is_('also after it was closed and opened again', a.js(names), ["I'm up"])
    a.tap("I'm up")
    a.tap('Cancel')
    is_('and then Start again', a.js(names), ['Getting into bed'])
    a.close()
    a = App(b, 'christmas-demo.html', quick=True)
    w = a.words()
    assert 'in the pot' in w and 'week to save' in w, w[:80]
    a.close()
    a = App(b, 'urge.html', quick=True)
    a.tap('Start counting')
    a.tap('Log one')
    is_('one tap writes one down', len(e_(a, 'times')), 1)
    a.tap('An urge has hit')
    a.pg.wait_for_timeout(400)
    a.tap('Rode it out', '#play')
    is_('and ten minutes of calm is kept as it ended', e_(a, 'urges')[-1]['how'], 'Rode it out')
    a.close()


e_ = lambda a, c: ((a.saved() or {}).get('e') or {}).get(c, [])
src = src.replace("('bad', lambda: part_bad(b))]", "('bad', lambda: part_bad(b)), ('does', lambda: __does(b, bad, App))]").replace('enumerate(SHOW[k] if end else SHOW[k][:1])', "enumerate(rep[k]['screens'][:3] if end else rep[k]['screens'][:1])")
assert '__does' in src, 'tests/plan.py lists its parts another way now'
exec(compile(src, os.path.join(HERE, 'plan.py'), 'exec'), {'__name__': '__main__', '__file__': os.path.join(HERE, 'plan.py'), '__does': does})
