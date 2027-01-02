#!/usr/bin/env python3
"""The stress test tools on Apple's simulated iPhone (.github/workflows/stress.yml, 23 December 2026). Each has to open the finished app, get
past the age question, open To Do from the list and press a button INSIDE it, and leave a film and a log in shots/.

  python3 tests/stress/mac.py quiet        our server, the counts and Maestro's own are cut off on this Mac, so nothing here can make an app and
                                           spend money, or be counted as a person. It fails if they still answer
  python3 tests/stress/mac.py xcmonkey     testableapple/xcmonkey over Facebook's idb: exactly two taps from a session (its own "repeat"), then 40 at
                                           random ("test")
  python3 tests/stress/mac.py skill        conorluddy/ios-simulator-skill: its own launcher, screen reader and navigator
  python3 tests/stress/mac.py maestro      mobile-dev-inc/Maestro: the flow in tests/stress/todo.yaml
  python3 tests/stress/mac.py verdict      one line for each; fails when one did not press a button in To Do

What a tool cannot see it says in words in its notes, with what idb's two readers saw, so that the reason can be looked for.
DEV, APP and SHOTS are as in tests/ios/cloud.py. tests/stress/try.py runs all of it on a machine without Xcode, with a stand-in for the phone."""
import json, os, pathlib, re, shutil, signal, socket, subprocess, sys, threading, time

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parents[1]
sys.path.insert(0, str(ROOT / 'tests/ios'))
import cloud
from cloud import ID, SHOTS, nap, until

SKILL = ROOT / '.claude/skills/ios-simulator-skill/scripts'
HOSTS = ['wzlxbzkpatcvcgdozpmt.supabase.co', 'eu.i.posthog.com', 'eu-assets.i.posthog.com', 'us.i.posthog.com', 'app.posthog.com', 'api.copilot.mobile.dev']
TOOLS = {'xcmonkey': 'xcmonkey 5a92461 with idb 1.7.8', 'skill': 'ios-simulator-skill 86fb9ba', 'maestro': 'Maestro 0d41142'}
AGE, SURE, WAY, TODO = r'^18 or over$', r'^Yes, that is right$', r'^See apps that still open$', r"To Do\s+Today.s tasks"
ADD, TIP, THERE = r'^Add a task$', r'^Close the tips$', r'Type a day, a time|Call Mum tomorrow at 5pm'  # the words of the sheet the button opens
U = os.environ.get('DEV', '')


def note(part, line): cloud.note(part, line)


def sh(part, *cmd, limit=120, env=None):
    """One command, with what it said put in the tool's own log. (exit code or None, output)"""
    t = time.time()
    try:
        r = subprocess.run([str(c) for c in cmd], capture_output=True, text=True, timeout=limit, env={**os.environ, **(env or {})})
        code, out = r.returncode, r.stdout + r.stderr
    except subprocess.TimeoutExpired as e:
        code, out = None, f'{e.stdout or ""}\nNo answer in {limit} seconds.'
    except FileNotFoundError as e: code, out = 127, str(e)
    with open(SHOTS / f'{part}-log.txt', 'a') as f: f.write(f'$ {" ".join(str(c) for c in cmd)}   ({code}, {time.time() - t:.1f} s)\n{out.strip()[:6000]}\n\n')
    return code, out


# ---------- what is on the screen, as idb reads it ----------

def tree(part, api='axbridge', limit=60):
    """Every element idb sees, flat. ax reads from outside, as VoiceOver would; axbridge reads from inside the phone and sees into a web view."""
    try:
        r = subprocess.run(['idb', 'ui', 'describe-all', '--json', '--udid', U, '--api', api], capture_output=True, text=True, timeout=limit)
        got = json.loads(r.stdout)
    except Exception as e: return []
    return [e for e in (got if isinstance(got, list) else [got]) if isinstance(e, dict)]


def words(e): return next((str(e[k]) for k in ('AXLabel', 'title', 'AXValue') if e.get(k)), '')


def find(els, like):
    """The smallest thing with these words, and its middle."""
    got = [e for e in els if re.search(like, words(e)) and (e.get('frame') or {}).get('width', 0) > 0 and e['frame']['height'] > 0]
    if not got: return None
    e = min(got, key=lambda e: e['frame']['width'] * e['frame']['height']); f = e['frame']
    return round(f['x'] + f['width'] / 2), round(f['y'] + f['height'] / 2)


def seen(part, like, secs=20):
    return until(lambda: find(tree(part), like), secs, 1.5)


def size():
    try: d = json.loads(subprocess.run(['idb', 'describe', '--udid', U, '--json'], capture_output=True, text=True, timeout=60).stdout)['screen_dimensions']; return d['width_points'], d['height_points']
    except Exception: return 402, 874


def places(part, at):
    """Where a finger may have to go: as idb says, and, for something in a mini app, lower by our strip, should its frame count from its own top."""
    H, bar = size()[1], find(tree(part), r'^Customise$')
    return [(at[0], y) for y in [at[1]] + ([at[1] + bar[1] + 30] if bar else []) if 0 < y < H]


def press(part, like, then, say, wait=15):
    """Presses what is called this and waits for what has to come. A finger on the glass first; where that misses, because a web view tells its
    places from its own corner, the same by name. Says which it took."""
    at = seen(part, like, 45)
    if not at: note(part, f'NOT SEEN: {say}. idb sees {len(tree(part, "ax"))} things from outside and {len(tree(part))} from inside.'); return False
    for x, y in places(part, at):
        sh(part, 'idb', 'ui', 'tap', '--udid', U, x, y)
        if seen(part, then, wait): note(part, f'{say}: a finger at {x}, {y}'); return (x, y)
    sh(part, 'idb', 'ui', 'tap', '--udid', U, '--api', 'axbridge', next(words(e) for e in tree(part) if re.search(like, words(e))) if find(tree(part), like) else say)
    ok = bool(seen(part, then, 15))
    note(part, f'{say}: {"pressed by its name; a finger at " + str(at) + " did nothing" if ok else "pressed twice, and nothing came of it"}')
    return ok


def in_view(part, like):
    """Scrolls the list until this is well inside the screen."""
    W, H = size()
    for _ in range(14):
        at = find(tree(part), like)
        if at and 120 < at[1] < H - 160: return at
        sh(part, 'idb', 'ui', 'swipe', '--udid', U, '--duration', '0.5', W // 2, int(H * .72), W // 2, int(H * .36)); nap(1.2)
    return None


def way_in(part):
    """From the first open to To Do, with idb: for the two tools that are driven by it."""
    seen(part, AGE, 300)  # idb's reader inside the phone needs over a minute for its very first look (the first run on a Mac, 23 December)
    if not press(part, AGE, SURE, '18 or over'): return False
    if not press(part, SURE, WAY + '|^Continue$', 'Yes, that is right', 45): return False  # Apple's own age question comes in between where there is one
    if find(tree(part), r'^Continue$') and not press(part, r'^Continue$', WAY, 'Continue', 45): return False
    if not press(part, WAY, r'^(Pick an app|Start with one of these)$', 'See apps that still open'): return False
    if not in_view(part, TODO): note(part, 'NOT SEEN: To Do in the list'); return False
    if not press(part, TODO, ADD, 'To Do'): return False
    nap(4)
    if find(tree(part), TIP): press(part, TIP, ADD, 'Close the tips')
    return True


class Film:
    """What the phone shows, from now until it is stopped."""
    def __init__(self, name):
        self.to = SHOTS / f'{name}.mp4'
        self.p = subprocess.Popen(['xcrun', 'simctl', 'io', U, 'recordVideo', '--codec', 'h264', '--force', str(self.to)], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        nap(2)
    def stop(self):
        self.p.send_signal(signal.SIGINT)
        try: self.p.wait(60)
        except subprocess.TimeoutExpired: self.p.kill()
        return self.to.exists() and self.to.stat().st_size > 1000


def fresh(part):
    """The app as if it had never been here, on a phone that is on."""
    phone = cloud.Phone(U)
    if not cloud.start(U): note(part, 'The simulated iPhone never started.'); return None
    if not phone.fresh(cloud.APP): note(part, 'The app could not be put on the phone.'); return None
    return phone


def end(part, pressed, why, film=None):
    kept = film.stop() if film else False
    cloud.Phone(U).shot(f'{part}-last')
    (SHOTS / f'{part}.json').write_text(json.dumps({'tool': TOOLS[part], 'pressed': bool(pressed), 'why': why, 'film': kept}, indent=1))
    note(part, f'{TOOLS[part]}: {"PRESSED A BUTTON IN TO DO" if pressed else "DID NOT"}. {why}')
    return 0 if pressed else 1


# ---------- the tools ----------

def quiet():
    line = ' '.join(HOSTS)
    subprocess.run(['sudo', 'tee', '-a', '/etc/hosts'], input=f'\n127.0.0.1 {line}\n::1 {line}\n', text=True, stdout=subprocess.DEVNULL, check=True)
    subprocess.run(['sudo', 'dscacheutil', '-flushcache']); subprocess.run(['sudo', 'killall', '-HUP', 'mDNSResponder'])
    still = until(lambda: not [h for h in HOSTS if not_here(h)] and 'quiet', 30, 2) is None and [h for h in HOSTS if not_here(h)]
    print('Still reached:' if still else 'Cut off:', ', '.join(still or HOSTS))
    return 1 if still else 0


def not_here(host):
    try: return any(a[4][0] not in ('127.0.0.1', '::1') for a in socket.getaddrinfo(host, 443))
    except OSError: return False


def xcmonkey():
    part = 'xcmonkey'
    if not fresh(part): return end(part, False, 'no phone to try it on')
    film = Film('xcmonkey-way-in'); cloud.Phone(U).launch()
    if not way_in(part): return end(part, False, 'idb did not get as far as To Do; see xcmonkey-notes.txt', film)
    outside, inside = tree(part, 'ax'), tree(part)
    add = find(inside, ADD)
    (SHOTS / 'xcmonkey-seen.json').write_text(json.dumps({'ax': outside, 'axbridge': inside}, indent=1)[:400000])
    note(part, f'With To Do open idb sees {len(outside)} things from outside ({"with" if find(outside, ADD) else "WITHOUT"} our button) and {len(inside)} from inside ({"with" if add else "WITHOUT"} it).')
    add = press(part, ADD, THERE, 'Add a task, with idb alone') if add else None  # the place a finger really has to go
    film.stop()
    if add is True: add = None  # only by its name: xcmonkey knows places and nothing else
    # Its card in the library, which is where the app opens from now on
    phone = cloud.Phone(U); phone.stop(); nap(2); phone.launch()
    # The one question about sharing comes over the library once they are back from their first app
    if seen(part, r'^No thanks$', 25): press(part, r'^No thanks$', r'Open To Do', 'No thanks')
    card = seen(part, r'Open To Do', 60)
    if not (card and add): (SHOTS / 'xcmonkey-library.json').write_text(json.dumps([words(e) for e in tree(part)])); return end(part, False, f'its places could not be read: the card {card}, the button {add}')
    phone.stop()
    # xcmonkey's own session file: a long press on nothing while the app starts, the card, the button. "throttle" is the wait after each.
    W, H = size()
    tap = lambda at: {'type': 'tap', 'x': at[0], 'y': at[1]}
    (SHOTS / 'xcmonkey-to-do.json').write_text(json.dumps({'params': {'udid': U, 'bundle_id': ID, 'throttle': int(os.environ.get('THROTTLE', 6000)), 'ignore_crashes': False}, 'actions': [{'type': 'press', 'x': W // 2, 'y': 8, 'duration': 0.5}, tap(card), tap(add), {'type': 'press', 'x': W // 2, 'y': 8, 'duration': 0.5}]}, indent=1))
    shim = pathlib.Path(cloud.WORK, 'shim'); shim.mkdir(parents=True, exist_ok=True); shutil.copy(HERE / 'idb-shim.sh', shim / 'idb'); (shim / 'idb').chmod(0o755)
    env = {'REAL_IDB': shutil.which('idb') or 'idb', 'SHIM_LOG': str(SHOTS / 'idb-shim.log'), 'PATH': f'{shim}{os.pathsep}{os.environ["PATH"]}'}
    got, over = [], threading.Event()

    def watch():  # xcmonkey closes the app when it is done, so what its tap did is looked for while it runs
        while not over.is_set():
            if not got and find(tree(part, limit=20), THERE): got.append(1); cloud.Phone(U).shot('xcmonkey-pressed')
            time.sleep(.5)
    t = threading.Thread(target=watch); t.start()
    film = Film('xcmonkey-two-taps')
    code, out = sh(part, 'xcmonkey', 'repeat', '--session-path', SHOTS / 'xcmonkey-to-do.json', limit=420, env=env)
    over.set(); t.join(); film.stop()
    note(part, f'Two taps of its own, card then button: it ended with {code}, and the sheet of "Add a task" {"came" if got else "did not come"}.')
    # And what it is for: at random. Our server is cut off, so it can make nothing.
    film = Film('xcmonkey-random')
    code, out = sh(part, 'xcmonkey', 'test', '--udid', U, '--bundle-id', ID, '--event-count', os.environ.get('EVENTS', '40'), '--throttle', 300, '--session-path', SHOTS, limit=600, env=env)
    note(part, f'At random: it ended with {code}' + ('' if code == 0 else '. Its last words: ' + ' / '.join(out.strip().splitlines()[-3:])[:300]))
    return end(part, got, 'its own two taps opened the sheet' if got else 'the sheet never came', film)


def long():
    """Hours of it, not forty taps (1 January 2027): round after round of random taps, and after each one the app has to open again with its words on.
    Every round's own session is kept, so that "xcmonkey repeat" plays it once more. MINUTES says how long."""
    part = 'long'; stop = time.time() + 60 * float(os.environ.get('MINUTES', '150')); faults, rounds, taps, reports = [], 0, 0, set()
    shim = pathlib.Path(cloud.WORK, 'shim'); shim.mkdir(parents=True, exist_ok=True); shutil.copy(HERE / 'idb-shim.sh', shim / 'idb'); (shim / 'idb').chmod(0o755)
    env = {'REAL_IDB': shutil.which('idb') or 'idb', 'SHIM_LOG': str(pathlib.Path(cloud.WORK, 'shim.log')), 'PATH': f'{shim}{os.pathsep}{os.environ["PATH"]}'}
    logs = pathlib.Path.home() / 'Library/Logs/DiagnosticReports'
    def crashes(): return {f for f in logs.glob('*.ips') if re.match(r'(App|Everything|com\.apple\.WebKit)[-_.]', f.name)}
    phone, reports = None, crashes()
    while time.time() < stop:
        rounds += 1
        if rounds % 6 == 1:  # now and then as somebody new
            phone = fresh(part)
            if not phone: break
            phone.launch()
            if not way_in(part): note(part, f'Round {rounds}: the way in was not found'); cloud.Phone(U).shot(f'long-{rounds}-way-in')
        keep = SHOTS / 'sessions' / str(rounds); keep.mkdir(parents=True, exist_ok=True)
        code, out = sh(part, 'xcmonkey', 'test', '--udid', U, '--bundle-id', ID, '--event-count', os.environ.get('EVENTS', '60'), '--throttle', 200, '--session-path', keep, limit=900, env=env)
        n = len(re.findall(r'\b(?:Tap|Press|Swipe)', out)); taps += n
        new = crashes() - reports; reports |= new
        for f in new: shutil.copy(f, SHOTS / f.name); faults.append(f'round {rounds}: crash report {f.name}'); note(part, 'FAULT ' + faults[-1])
        if code != 0: note(part, f'Round {rounds} ended with {code}: ' + ' / '.join(out.strip().splitlines()[-4:])[:400]); phone.shot(f'long-{rounds}-ended')
        # opened again: it must have words on, and no broken ones
        phone.stop(); nap(2); phone.launch()
        els = until(lambda: (lambda t: t if len([e for e in t if words(e)]) > 2 else None)(tree(part)), 90, 2)
        if not els: faults.append(f'round {rounds}: nothing to read 90 seconds after opening again'); note(part, 'FAULT ' + faults[-1]); phone.shot(f'long-{rounds}-blank')
        else:
            bad = [words(e) for e in els if re.search(r'\bNaN\b|\bundefined\b|Invalid Date|\[object ', words(e))]
            if bad: faults.append(f'round {rounds}: {bad[:2]}'); note(part, 'FAULT ' + faults[-1]); phone.shot(f'long-{rounds}-words')
        # A picture taken at once shows the app's own opening, black on a phone that a swipe has put in the dark (1 January 2027). So it is given time, and then has to have drawn.
        drawn = until(lambda: phone.shot(f'long-{rounds}') and not cloud.empty(SHOTS / f'long-{rounds}.png'), 60, 4)
        if not drawn: faults.append(f'round {rounds}: still one colour a minute after opening again'); note(part, 'FAULT ' + faults[-1])
        note(part, f'Round {rounds}: {n} moves, {taps} in all, {len(faults)} faults')
    note(part, f'DONE: {rounds} rounds, {taps} moves, {len(faults)} faults')
    return 1 if faults or not taps else 0


def opens():
    """Opened again and again, in the light and in the dark: what the screen shows after 1, 4 and 12 seconds, and whether it is ever left on one colour."""
    part = 'opens'; phone = fresh(part); bad = 0
    if not phone: return 1
    phone.launch()
    if not seen(part, AGE, 300): note(part, 'The first screen never came')
    for n in range(int(os.environ.get('TIMES', '10'))):
        look = ('light', 'dark')[n % 2]; cloud.sim('ui', U, 'appearance', look); phone.stop(); nap(2); phone.launch(); t = time.time(); one = []
        for at in (1, 4, 12):
            nap(max(0, at - (time.time() - t))); name = f'opens-{n}-{look}-{at}'; phone.shot(name)
            if cloud.empty(SHOTS / f'{name}.png'): one.append(at)
        late = one and one[-1] == 12 and not until(lambda: phone.shot(f'opens-{n}-{look}-late') and not cloud.empty(SHOTS / f'opens-{n}-{look}-late.png'), 60, 4)
        bad += bool(late); note(part, f'{"FAULT " if late else ""}Opened {n + 1}, {look}: one colour at {one or "no time"}' + (', and still a minute later' if late else ''))
    cloud.sim('ui', U, 'appearance', 'light'); note(part, f'DONE: {bad} left on one colour')
    return 1 if bad else 0


def skill():
    part = 'skill'
    if not fresh(part): return end(part, False, 'no phone to try it on')
    film = Film('skill'); py = sys.executable
    code, _ = sh(part, py, SKILL / 'app_launcher.py', '--launch', ID, '--udid', U)
    if code: return end(part, False, 'its launcher did not open the app', film)
    seen(part, AGE, 300)

    def tap(name, then):
        """Its navigator by name; and where it cannot see the thing, its navigator at the place."""
        code, out = sh(part, py, SKILL / 'navigator.py', '--find-exact', name, '--tap', '--udid', U)
        if code == 0 and seen(part, then, 15): note(part, f'"{name}": found and pressed by name'); return 'name'
        at = find(tree(part), '^' + re.escape(name) + '$')
        for x, y in places(part, at) if at else []:
            code, _ = sh(part, py, SKILL / 'navigator.py', '--tap-at', f'{x},{y}', '--udid', U)
            if code == 0 and seen(part, then, 15): note(part, f'"{name}": its navigator said "{(out.strip().splitlines() or ["nothing"])[-1][:140]}", so it was told the place, {x}, {y}'); return 'place'
        note(part, f'"{name}": not by name, not at {at}. Its navigator: {out.strip()[-200:]}')
        return ''
    if not (tap('18 or over', SURE) and tap('Yes, that is right', WAY + '|^Continue$') and (not find(tree(part), r'^Continue$') or tap('Continue', WAY)) and tap('See apps that still open', r'^(Pick an app|Start with one of these)$')): return end(part, False, 'stopped on the way to the list', film)
    if not in_view(part, TODO): return end(part, False, 'To Do was not found in the list', film)
    row = next(words(e) for e in tree(part) if re.search(TODO, words(e)))
    if not tap(row, ADD): return end(part, False, 'To Do did not open', film)
    nap(4)
    if find(tree(part), TIP): tap('Close the tips', ADD)
    for deep in ([], ['--deep']):
        _, out = sh(part, py, SKILL / 'screen_mapper.py', '--verbose', *deep, '--udid', U)
        note(part, f'Its screen reader{" with --deep" if deep else ""} {"names" if "Add a task" in out else "does NOT name"} our button.')
    how = tap('Add a task', THERE)
    return end(part, how, {'name': 'pressed by its name, inside the frame', 'place': 'pressed at its place: its navigator cannot find it by name'}.get(how, 'the sheet never came'), film)


def maestro():
    part = 'maestro'
    if not fresh(part): return end(part, False, 'no phone to try it on')
    out_dir = SHOTS / 'maestro'; film = Film('maestro')
    code, out = sh(part, 'maestro', '--udid', U, 'test', '--format', 'junit', '--output', SHOTS / 'maestro-junit.xml', '--debug-output', out_dir, '--flatten-debug-output', HERE / 'todo.yaml', limit=900)
    if code: sh(part, 'maestro', '--udid', U, 'hierarchy', limit=240)
    came = bool(find(tree(part), THERE))
    note(part, f'It ended with {code}; idb {"sees" if came else "does not see"} the sheet too.')
    return end(part, code == 0, 'its flow ended with the sheet of "Add a task" on the screen' if code == 0 else 'its flow stopped: ' + ' / '.join(l.strip() for l in out.strip().splitlines()[-6:])[:500], film)


def verdict():
    bad = 0
    for part, name in TOOLS.items():
        try: r = json.loads((SHOTS / f'{part}.json').read_text())
        except Exception: r = {'pressed': False, 'why': 'it left nothing: its step did not run to its end'}
        bad += not r['pressed']; print(f'{"PROVED" if r["pressed"] else "NOT PROVED"}  {name}: {r["why"]}{"" if r.get("film") else " (no film)"}')
    return 1 if bad else 0


if __name__ == '__main__':
    SHOTS.mkdir(parents=True, exist_ok=True)
    sys.exit({'quiet': quiet, 'xcmonkey': xcmonkey, 'long': long, 'opens': opens, 'skill': skill, 'maestro': maestro, 'verdict': verdict}[sys.argv[1]]())
