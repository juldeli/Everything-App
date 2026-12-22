"""tests/ios/cloud.py, tried on a machine without Xcode (22 December 2026). This file stands in for xcrun and ps, and plays phones whose app does
what each case says. It shows that every part runs from end to end, and that a run with anything wrong in it is a red one. What a real
simulator does is not shown here.

  python3 tests/ios/cloud-test.py [CASE ...]        a few minutes"""
import json, os, pathlib, plistlib, shutil, subprocess, sys, tempfile, time

HERE = pathlib.Path(__file__).resolve()
HURRY = 15
FAKE = pathlib.Path(os.environ.get('FAKE') or '/nowhere')
CASE = os.environ.get('CASE', '')
#            the run is green, and what the verdict or the notes say
CASES = {
    'good': (0, 'A mini app got nowhere, and one that freezes is put right.'),
    'out': (1, 'selftest: a mini app got out'),
    'proves-nothing': (1, 'selftest: with the locks off nothing got out'),
    'stays-frozen': (1, 'or Everything did not come back by itself'),
    'silent': (1, 'selftest: the phone never got as far as the test, twice, so nothing is shown (on'),  # no answer at all, both times
    'left-running': (1, 'selftest: the page that froze goes on running, and our side has not let go of it'),
    'left-to-webkit': (0, 'A mini app got nowhere, and one that freezes is put right.'),
    'thrown-out': (1, 'selftest: a page that was only put away was thrown out'),
    'wrong-app': (1, 'frozen: an app that never finishes starting still freezes Everything'),
    'lost': (1, 'frozen: an app that freezes later still freezes Everything'),
    'no-simulator': (1, 'selftest: no answer'),
    'escaped': (1, 'escape: a mini app got past the native locks'),
    'slow': (0, 'A mini app got nowhere, and one that freezes is put right.'),  # it takes its time to start, and has no connection the first time
    'never-ready': (1, 'selftest: the phone never got as far as the test, twice, so nothing is shown (on'),
    'cannot-turn': (0, 'A mini app got nowhere, and one that freezes is put right.'),
}


# ---------- the phones ----------

def nap(secs): time.sleep(secs / HURRY)
def load(f, usual=None): return json.loads(f.read_text()) if f.exists() else usual
def save(f, v):
    f.parent.mkdir(parents=True, exist_ok=True)
    f.with_suffix('.part').write_text(json.dumps(v))
    f.with_suffix('.part').rename(f)


def result(**k):
    rows = [{'n': n, 'what': f'Row {n}', 'verdict': k['rows'].get(n, ''), 'tries': [{'id': f'try{n}', 'got': 'out' if k['rows'].get(n) == 'GOT OUT' else 'no', 'why': 'as it was told'}]} for n in range(1, 13)]
    return {'verdict': 'NOT FINISHED', 'held': sum(v == 'HELD' for v in k['rows'].values()), 'of': 12, 'starts': 1, 'back': 0, 'now': '', 'looks': 0, **k, 'rows': rows}


def app(udid, *args):
    """What the app that was put on this phone does once it is opened."""
    docs, page = FAKE / udid / 'data/Documents', pathlib.Path((FAKE / udid / 'app').read_text(), 'public/index.html').read_text()
    out = docs / 'escape-result.json'
    off = args[:2] == ('-EscapeControl', 'YES')
    with open(docs / 'seen.txt', 'a') as f:
        f.write('2026-12-22 12:00:00 +0000 iPad corner 66.0 clock 32.0 deeper 34.0 window (409.0, 820.0)\n')
        f.write(f"2026-12-22 12:00:02 +0000 SignOfLife heard true loaded true quiet 1 rest 0 state 0 over false old {str(CASE == 'left-running').lower()}\n")
    if '<title>Escape test</title>' in page:
        nap(9)
        return save(out, {'verdict': 'GOT OUT' if off or CASE == 'escaped' else 'HELD'})
    if 'self-test' in page and (CASE == 'never-ready' or CASE == 'slow' and not (FAKE / 'warm.json').exists()):
        nap(5)
        save(FAKE / 'warm.json', 1)
        return save(out, result(rows={}, verdict='TEST BROKEN', online=False))
    if 'self-test' in page and CASE != 'silent':
        got = {1: 'GOT OUT' if off and CASE != 'proves-nothing' else 'HELD'}
        nap(5)
        save(out, result(rows=got))
        nap(20)
        got.update({n: 'GOT OUT' if CASE == 'out' and n == 3 and not off else 'HELD' for n in range(2, 12)})
        save(out, result(rows=got, now='loop'))
        save(FAKE / 'stuck.json', {'900001': time.time()})
        if off or CASE == 'stays-frozen': return
        nap(12)
        for _ in range(900):  # on a busy machine cloud.py may not have looked at it yet, twice
            if load(FAKE / 'looked.json', 0) >= 2: break
            nap(1)
        nap(45)  # and once it has, it asks whether it is over already
        got[12] = 'HELD'
        if CASE not in ('left-running', 'left-to-webkit'): save(FAKE / 'stuck.json', {})
        save(out, result(rows=got, verdict='GOT OUT' if CASE == 'out' else 'HELD', starts=2, back=12))
    if (docs / 'ea/app%3Abad1.json').exists():
        assert load(docs / 'ea/terms-ok.json')['v'] and load(docs / 'ea/settings.json')['age'] == 'adult' and 'var scene = ' in page
        first = 'setTimeout' not in load(docs / 'ea/app%3Abad1.json')
        nap(14)
        save(docs / 'ea/app-stuck%3Abad1.json', True)
        if CASE == 'wrong-app' or not first: save(docs / 'ea/app-stuck%3Aokapp1.json', True)
        if CASE == 'lost' and not first: (docs / 'ea/d%3Aokapp1.json').unlink()


def simctl(what, *a):
    phones = load(FAKE / 'phones.json')
    fail = lambda why: sys.exit(why)
    if what == 'list':
        assert a[-1] == '-j', 'asked for words, not for data'
        base = 'com.apple.CoreSimulator.'
        if a[0] == 'devices': return print(json.dumps({'devices': {base + 'SimRuntime.watchOS-26-5': [{'name': 'Apple Watch', 'udid': 'W', 'state': 'Shutdown'}], base + 'SimRuntime.iOS-26-5': [{'udid': u, **p} for u, p in phones.items()]}}))
        if a[0] == 'devicetypes': return print(json.dumps({'devicetypes': [{'name': n, 'identifier': base + 'SimDeviceType.' + n.replace(' ', '-')} for n in ('iPhone 17 Pro', 'iPhone SE (3rd generation)')]}))
        return print(json.dumps({'runtimes': [{'identifier': base + 'SimRuntime.iOS-26-5', 'isAvailable': True}, {'identifier': base + 'SimRuntime.iOS-18-0', 'isAvailable': False}]}))
    if what == 'create':
        assert a[1].startswith('com.apple.CoreSimulator.SimDeviceType.') and a[2].endswith('iOS-26-5')
        phones['MADE'] = {'name': a[0], 'state': 'Shutdown'}
        save(FAKE / 'phones.json', phones)
        return print('MADE')
    udid, p = a[0], phones[a[0]]
    if what in ('boot', 'shutdown'):
        want = 'Booted' if what == 'boot' else 'Shutdown'
        if p['state'] == want: fail('Unable to ' + what)
        if CASE != 'no-simulator': p['state'] = want
        return save(FAKE / 'phones.json', phones)
    if p['state'] != 'Booted': fail('This phone is not on.')
    home, run = FAKE / udid, FAKE / udid / 'running.json'
    if what in ('status_bar', 'ui'): return save(home / f'{what}.json', a[1:])
    if what == 'bootstatus': return print('It has started.')
    if what == 'getenv':
        assert a[1] == 'SIMULATOR_ROOT'
        info = FAKE / 'root/System/Library/Frameworks/WebKit.framework/Info.plist'
        info.parent.mkdir(parents=True, exist_ok=True)
        info.write_bytes(plistlib.dumps({'CFBundleVersion': '8625.1.2'}, fmt=plistlib.FMT_BINARY))
        return print(FAKE / 'root')
    if what == 'install':
        assert (pathlib.Path(a[1]) / 'public/index.html').exists(), 'no page in this app'
        (home / 'data/Documents').mkdir(parents=True, exist_ok=True)
        return (home / 'app').write_text(a[1]) and None
    if what == 'io':
        page = pathlib.Path((home / 'app').read_text(), 'public/index.html').read_text() if (home / 'app').exists() else ''
        scene = page.split("var scene = '")[1].split("'")[0] if 'var scene' in page else 'the self-test' if 'self-test' in page else 'the app itself'
        return pathlib.Path(a[2]).write_text(f"{p['name']}, {(load(home / 'ui.json') or ['', 'light'])[1]}{', ' + load(home / 'turned.json') if load(home / 'turned.json', 'portrait') != 'portrait' else ''}, {scene}, {len(list((home / 'data/Documents').rglob('*.json')))} files") and None
    if what == 'launch' and a[1] == 'com.apple.Preferences':
        goes = load(FAKE / 'goes.json', 0) + 1
        save(FAKE / 'goes.json', goes)
        if CASE == 'slow' and goes < 3: time.sleep(4)
        return print('com.apple.Preferences: 7')
    if what == 'terminate' and a[1] == 'com.apple.Preferences': return
    if not (home / 'data').exists(): fail('No such app.')
    if what == 'get_app_container': return print(home / 'data')
    if what == 'uninstall':
        shutil.rmtree(home / 'data')
        return (home / 'app').unlink()
    if what == 'terminate':
        if not run.exists(): fail('found nothing to terminate')
        save(FAKE / 'stuck.json', {})
        return run.unlink()
    if what == 'launch':
        if run.exists():  # already open: it comes to the front
            r = load(home / 'data/Documents/escape-result.json')
            if r: save(home / 'data/Documents/escape-result.json', {**r, 'looks': 1, 'starts': r['starts'] + (CASE == 'thrown-out')})
        else:
            save(run, load(FAKE / 'count.json', 100) + 1)
            save(FAKE / 'count.json', load(run))
            subprocess.Popen([sys.executable, str(HERE), '--app', udid, *a[2:]], stdout=subprocess.DEVNULL, stderr=open(FAKE / 'wrong.txt', 'a'), start_new_session=True)
        return print(f'{a[1]}: {load(run)}')
    sys.exit(f'The stand-in does not know simctl {what}')


def devicectl(*a):
    assert a[:4] == ('device', 'orientation', 'set', '--device') and a[5] in ('landscapeLeft', 'portrait'), a
    if CASE == 'cannot-turn': sys.exit('It cannot do that.')
    save(FAKE / a[4] / 'turned.json', a[5])


def ps(*a):
    stuck = load(FAKE / 'stuck.json', {})
    if a[0] == '-p': sys.exit(0 if a[1] in stuck else 1)
    save(FAKE / 'looked.json', load(FAKE / 'looked.json', 0) + 1)
    print('    1   0:09.61 /sbin/launchd')
    print('  321   0:01.02 /x/com.apple.WebKit.WebContent.xpc/com.apple.WebKit.WebContent')
    for pid, since in stuck.items(): print(f'{pid}   0:{time.time() - since:05.2f} /x/com.apple.WebKit.WebContent.xpc/com.apple.WebKit.WebContent')


# ---------- the test ----------

def one(case):
    at = pathlib.Path(tempfile.mkdtemp(prefix='cloud-test-'))
    fake, shots = at / 'fake', at / 'shots'
    save(fake / 'phones.json', {'DUO': {'name': 'iPhone Duo', 'state': 'Shutdown'}, 'PRO': {'name': 'iPhone 17 Pro', 'state': 'Shutdown'}} | ({'PAD': {'name': 'iPad Air', 'state': 'Shutdown'}} if case in ('good', 'cannot-turn') else {}))
    for name in ('xcrun', 'ps'):
        f = at / 'bin' / name
        f.parent.mkdir(exist_ok=True)
        f.write_text(f'#!/bin/sh\nexec "{sys.executable}" "{HERE}" --{name} "$@"\n')
        f.chmod(0o755)
    for where, text in ((at / 'App.app/public', '<html><head></head><body>Everything</body></html>'), (at / 'selftest', '<html><head></head><body>self-test</body></html>')):
        where.mkdir(parents=True)
        (where / 'index.html').write_text(text)
    env = {**os.environ, 'PATH': f"{at / 'bin'}:{os.environ['PATH']}", 'FAKE': str(fake), 'CASE': case, 'HURRY': str(HURRY), 'APP': str(at / 'App.app'), 'SHOTS': str(shots), 'WORK': str(at / 'work'), 'SELFTEST': str(at / 'selftest')}
    env.pop('DEV', None)
    cloud = lambda p: subprocess.run([sys.executable, str(HERE.parent / 'cloud.py'), p], env=env, capture_output=True, text=True)
    if case == 'good':
        env['DEV'] = (cloud('pick').stdout.split() or [''])[-1]
        assert env['DEV'] == 'PRO', 'it picked ' + env['DEV']
    parts = ['escape', 'frozen', 'selftest'] + ['pictures'] * (case in ('good', 'lost', 'cannot-turn'))
    said = {p: cloud(p) for p in [*parts, 'verdict']}
    code, words = CASES[case]
    text = said['verdict'].stdout
    wrong = (fake / 'wrong.txt').read_text() if (fake / 'wrong.txt').exists() else ''  # what the phones themselves tripped over
    crashed = [f'{p}: {r.stderr[-900:]}' for p, r in said.items() if 'Traceback' in r.stderr] + [wrong] * bool(wrong.strip())
    assert not crashed, 'something broke: ' + '\n'.join(crashed)
    assert said['verdict'].returncode == code and words in text, f"exit {said['verdict'].returncode}, and it said: {text}"
    assert all((r.returncode == 0) == (case != 'no-simulator') for p, r in said.items() if p in ('escape', 'frozen', 'selftest')), 'a part that ran says it did not, or the other way round'
    if case == 'good':
        assert 'The process of the page that froze: ended. WebKit 8625.1.2.' in (shots / 'selftest-notes.txt').read_text(), 'it did not see the frozen page end'
        assert all('SignOfLife' in (shots / f'{n}-watch.txt').read_text() for n in ('selftest', 'selftest-away', 'frozen-starting', 'frozen-later')), 'what the watch saw was not kept'
        got = {f.stem: f.read_text() for f in shots.glob('*.png')}
        want = {**{f'{s}{n}': f'{name}, {mode}, {scene}' for s, name in (('', 'iPhone 17 Pro'), ('se-', 'iPhone SE (3rd generation)'), ('ipad-', 'iPad Air')) for n, mode, scene in (('1-first-open-light', 'light', 'the app itself, 0'), ('2-first-open-dark', 'dark', 'the app itself, 0'), ('3-ready-made-app', 'light', 'ready, 2'), ('4-ai-question', 'light', 'ask, 2'), ('5-library', 'light', ', 6'), ('6-keyboard', 'light', 'type, 2'))},
                **{f'ipad-{n}-turned': f'iPad Air, light, landscapeLeft, {scene}' for n, scene in (('3-ready-made-app', 'ready, 2'), ('5-library', ', 6'), ('6-keyboard', 'type, 2'))}}
        assert all(got.get(k, '').startswith(v) for k, v in want.items()), 'the pictures are not what they are called: ' + str({k: got.get(k) for k, v in want.items() if not got.get(k, '').startswith(v)})
        assert 'deeper 34.0' in (shots / 'ipad-watch.txt').read_text(), 'what the iPad answered was not kept'
        assert {'selftest-locks-off', 'selftest-running', 'selftest-frozen', 'selftest-locks-on', 'frozen-starting', 'frozen-later'} <= set(got), sorted(got)
        print((shots / 'selftest-notes.txt').read_text() + (shots / 'frozen-notes.txt').read_text() + (shots / 'pictures-notes.txt').read_text())
    if case == 'left-to-webkit': assert 'Our side has let go of it' in (shots / 'selftest-notes.txt').read_text(), 'it does not say whose it is'
    if case == 'slow': assert 'The phone was not ready for it (no connection). Once more.' in (shots / 'selftest-notes.txt').read_text(), 'it did not try again'
    if case == 'cannot-turn': assert 'could not be turned' in (shots / 'pictures-notes.txt').read_text() and not list(shots.glob('*turned*')), 'an iPad that cannot be turned was not said'
    if case == 'lost': assert 'iPad (A16): not on this machine, skipped.' in (shots / 'pictures-notes.txt').read_text(), 'a missing iPad was not said'
    shutil.rmtree(at, ignore_errors=True)
    return text.strip().replace('\n', ' | ')


if __name__ == '__main__':
    kind = sys.argv[1] if len(sys.argv) > 1 and sys.argv[1].startswith('--') else ''
    if kind == '--xcrun': sys.exit({'simctl': simctl, 'devicectl': devicectl}[sys.argv[2]](*sys.argv[3:]))
    if kind == '--ps': sys.exit(ps(*sys.argv[2:]))
    if kind == '--app': sys.exit(app(*sys.argv[2:]))
    bad = 0
    for case in sys.argv[1:] or CASES:
        t0 = time.time()
        try: why, says = '', one(case)
        except AssertionError as x: why, says = str(x), ''
        bad += bool(why)
        print(f"{'FAIL' if why else 'ok  '} {case:15} {time.time() - t0:5.1f}s  {why or says}", flush=True)
    print('EXIT', 1 if bad else 0)
    sys.exit(1 if bad else 0)
