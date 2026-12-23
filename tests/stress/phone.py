#!/usr/bin/env python3
"""The pretend iPhone of tests/stress/try.py: it answers as idb, xcrun and Maestro's command would, from one small file. It starts no program at
all, so it can never start the trial again (on 23 December 2026 it did, two hundred times over).   phone.py idb|xcrun|maestro ARGUMENTS"""
import json, os, pathlib, sys, time

W, H = 402, 874
ROWS = ['Calories', 'Water', 'Budget', 'Shopping']
FAKE = pathlib.Path(os.environ.get('FAKE', '/nowhere')); CASE = os.environ.get('CASE', '')


def load(): return json.loads((FAKE / 'phone.json').read_text())
def save(s): (FAKE / 'phone.json').write_text(json.dumps(s))


def things(s):
    """What is on the screen now: words, x, y, w, h, and whether it is in the mini app."""
    at = s['at']
    if at == 'age': return [('Under 13', 20, 600, 362, 60, 0), ('13 to 17', 20, 680, 362, 60, 0), ('18 or over', 20, 760, 362, 60, 0)]
    if at == 'sure': return [('Yes, that is right', 20, 680, 362, 60, 0), ('No, change it', 20, 760, 362, 60, 0)]
    if at == 'first': return [('See apps that still open', 150, 500, 180, 30, 0)]
    if at == 'list': return [('Pick an app', 20, 100, 200, 40, 0)] + [(f'{r[0]} {r} Something', 20, 200 + i * 80 - s['y'], 362, 66, 0) for i, r in enumerate(ROWS)] + [("T To Do Today's tasks and what's next", 20, 1700 - s['y'], 362, 66, 0)]
    if at == 'library' and not s.get('said'): return [('No thanks', 20, 700, 350, 50, 0)]
    if at == 'library': return [('Open To Do', 20, 100, 362, 130, 0)]
    out = [('Customise', 190, 10, 80, 40, 0), ('Settings', 290, 10, 30, 40, 0), ('Home', 340, 10, 40, 40, 0)]
    if at == 'tip': return out + [('Close the tips', 350, 690, 32, 32, 1), ('Add a task', 337, 820, 50, 50, 1)]
    if at == 'sheet': return out + [('Type a day, a time, p1 to p3 for priority', 20, 640, 300, 30, 1)]
    return out + [('Add a task', 337, 820, 50, 50, 1)]


def tap(s, x, y):
    hit = next((t[0] for t in reversed(things(s)) if t[1] <= x <= t[1] + t[3] and t[2] <= y <= t[2] + t[4]), '')
    go(s, hit)


def go(s, name):
    to = {'18 or over': 'sure', 'Yes, that is right': 'first', 'See apps that still open': 'list', 'Close the tips': 'todo', 'Open To Do': 'todo', 'Home': 'library'}.get(name)
    if 'To Do Today' in name: to = 'tip'; s['made'] = True
    if name == 'Add a task' and CASE != 'dead': to = 'sheet'
    if name == 'No thanks': s['said'] = True
    if to: s['at'] = to
    save(s)


def described(s, api):
    top = 60 if CASE == 'own-corner' else 0
    app = {'type': 'Application', 'AXLabel': 'Everything', 'frame': {'x': 0, 'y': 0, 'width': W, 'height': H}, 'enabled': True}
    els = [{'type': 'Button', 'AXLabel': t[0], 'AXUniqueId': None, 'enabled': True, 'frame': {'x': t[1], 'y': t[2] - (top if t[5] else 0), 'width': t[3], 'height': t[4]}} for t in things(s)] if s['on'] else []
    return [app] + ([] if api == 'ax' and CASE != 'sees-all' else els)


def launched(s): s['on'] = True; s['at'] = 'library' if s.get('made') else 'age'; s['y'] = 0; save(s)


def idb(a):
    s = load(); a = [x for i, x in enumerate(a) if x != '--json' and x != '--udid' and (i == 0 or a[i - 1] != '--udid')]
    api = a[a.index('--api') + 1] if '--api' in a else ''
    if api: i = a.index('--api'); del a[i:i + 2]
    target = {'udid': 'U1', 'name': 'iPhone 17 Pro', 'state': 'Booted', 'type': 'simulator', 'screen_dimensions': {'width_points': W, 'height_points': H, 'width': W * 3, 'height': H * 3, 'density': 3}}
    if a[0] == 'describe': return print(json.dumps(target))
    if a[0] == 'list-targets': return print(json.dumps(target))
    if a[0] == 'list-apps': return print(json.dumps({'bundle_id': 'com.juldeli.everything', 'name': 'App', 'process_state': 'Running' if s['on'] else 'Not running'}))
    if a[0] == 'launch': return launched(s) if not s['on'] else None
    if a[0] == 'terminate': s['on'] = False; return save(s)
    if a[0] == 'boot': sys.exit('it is on already')
    if a[0] == 'shutdown': sys.exit('the shim let a shutdown through')
    if a[1] == 'describe-all': d = described(s, api or 'ax'); return print(json.dumps(d if '--nested' not in a else [{**d[0], 'children': d[1:]}]))
    if a[1] == 'swipe': n = [float(x) for x in a[2:] if x.replace('.', '').isdigit()][-4:]; s['y'] = max(0, min(1300, s['y'] + n[1] - n[3])); return save(s)
    if a[1] == 'tap':
        if '--help' in a: return print('--api --match-key')
        if '--duration' in a: i = a.index('--duration'); del a[i:i + 2]
        if len(a) >= 4 and a[2].isdigit(): return tap(s, int(a[2]), int(a[3])) if s['on'] else None
        return go(s, a[2])
    sys.exit(f'the stand-in does not know idb {a}')


def xcrun(a):
    assert a[0] == 'simctl', a
    s, a = load(), a[1:]
    if a[0] == 'list': return print(json.dumps({'devices': {'com.apple.CoreSimulator.SimRuntime.iOS-27-3': [{'udid': 'U1', 'name': 'iPhone 17 Pro', 'state': 'Booted'}]}}) if '-j' in a else '    iPhone 17 Pro (11111111-1111-1111-1111-111111111111) (Booted)')
    if a[0] == 'uninstall': s.update(on=False, made=False); return save(s)
    if a[0] == 'terminate': s['on'] = False; return save(s)
    if a[0] == 'launch': launched(s) if not s['on'] else None; return print(f'{a[2]}: 7')
    if a[0] == 'get_app_container': (FAKE / 'data').mkdir(exist_ok=True); return print(FAKE / 'data')
    if a[0] == 'io' and a[2] == 'screenshot': return pathlib.Path(a[3]).write_text(s['at']) and None
    if a[0] == 'io':
        f = pathlib.Path(a[-1]); f.write_bytes(b'x' * 2000)
        try: time.sleep(55)
        except KeyboardInterrupt: return


def maestro(a):
    if 'test' in a:
        s = load(); launched(s)
        for w in ('18 or over', 'Yes, that is right', 'See apps that still open', "T To Do Today's tasks", 'Close the tips', 'Add a task'): go(s, w)
        sys.exit(0 if load()['at'] == 'sheet' else 1)


if __name__ == '__main__': {'idb': idb, 'xcrun': xcrun, 'maestro': maestro}[sys.argv[1]](sys.argv[2:])
