"""The finished app on simulated iPhones, in the cloud build (.github/workflows/ios.yml, 22 December 2026). It needs a Mac with Xcode and the app
already built. Nothing in it waits without a limit, and each part says what it found in shots/: pictures, *.json and *-notes.txt.

  python3 tests/ios/cloud.py pick        prints the number of an ordinary iPhone on the newest iOS, for DEV
  python3 tests/ios/cloud.py escape      can a mini app reach the phone (tests/ios/escape.html, in a copy of the app)? With the phone's own locks
                                         off it must, or this proves nothing. With them on it must not
  python3 tests/ios/cloud.py frozen      the real app, with an app in its library that never finishes starting, then one that freezes later
  python3 tests/ios/cloud.py selftest    the self-test (tests/ios/selftest.tsx, built with --auto into /tmp/selftest), twice. With the phone's own
                                         locks on all twelve must hold, the frozen page must end, and a page that was only put away must be
                                         left alone. With them off its first row must get out, and the freeze must last
  python3 tests/ios/cloud.py pictures    first open (light and dark), a ready-made app, the AI question, the library, and a wish being typed with
                                         the keyboard up, on an iPhone 17 Pro, a small iPhone and an iPad, and the iPad turned. One that is not
                                         on this machine is made, or skipped with a line that says so
  python3 tests/ios/cloud.py taps        how many presses a card, Home, You and Back take from a real finger
  python3 tests/ios/cloud.py verdict [PART ...]    fails if any of the first three is missing or went wrong. The parts themselves fail only
                                         when they could not be run, so that the pictures are taken either way

DEV is the simulator to use, APP the built app, SHOTS where everything goes. tests/ios/cloud-test.py tries all of this on a machine without
Xcode, with a stand-in for it."""
import json, os, pathlib, plistlib, re, shutil, struct, subprocess, sys, time

ROOT = pathlib.Path(__file__).resolve().parents[2]
APP = pathlib.Path(os.environ.get('APP') or ROOT / 'build/Build/Products/Debug-iphonesimulator/App.app')
SHOTS = pathlib.Path(os.environ.get('SHOTS') or ROOT / 'shots').resolve()
WORK = pathlib.Path(os.environ.get('WORK') or '/tmp/everything-cloud')
SELFTEST = pathlib.Path(os.environ.get('SELFTEST') or '/tmp/selftest')
HURRY = float(os.environ.get('HURRY') or 1)  # the stand-in's clock runs faster
ID = 'com.juldeli.everything'
PRO, SMALL, PAD = 'iPhone 17 Pro', 'iPhone SE (3rd generation)', 'iPad (A16)'


def nap(secs):
    time.sleep(secs / HURRY)


def run(*args, limit=60, quiet=False):
    """One of Apple's commands: what it printed, or None when it failed or took too long. A run's own log cannot be read without signing in to GitHub,
    so what goes wrong, or takes long, is written down with the pictures too (simctl-notes.txt)."""
    t0 = time.time()
    try:
        r = subprocess.run(['xcrun', *map(str, args)], capture_output=True, text=True, timeout=limit)
        why = '' if not r.returncode or quiet else r.stderr.strip()[:300] or f'exit {r.returncode}'
    except subprocess.TimeoutExpired:
        r, why = None, f'took longer than {limit} seconds'
    if why or time.time() - t0 > 30: note('simctl', f"{time.strftime('%H:%M:%S')} {' '.join(map(str, args[1:4]))}: {why or f'{time.time() - t0:.0f} seconds'}")
    return r.stdout if r and not r.returncode else None


def sim(*args, limit=60):
    """One command to the simulators. That there was nothing to stop or to take off is no fault."""
    return run('simctl', *args, limit=limit, quiet=args[0] in ('terminate', 'uninstall'))


def until(f, secs, every=1.0):
    """What f says once it says something, or None after so many seconds."""
    end = time.time() + secs / HURRY
    while time.time() < end:
        got = f()
        if got: return got
        time.sleep(every / HURRY)
    return None


def note(part, line):
    print(line, file=sys.stderr if part == 'simctl' else sys.stdout, flush=True)
    with open(SHOTS / f'{part}-notes.txt', 'a') as f: f.write(line + '\n')


# ---------- the simulators ----------

def ios(name):
    m = re.search(r'iOS-(\d+)(?:-(\d+))?(?:-(\d+))?$', name)
    return tuple(int(x or 0) for x in m.groups()) if m else None


def listed(what):
    """'devices', 'devicetypes' or 'runtimes', as simctl knows them."""
    return json.loads(sim('list', what, *(['available'] if what == 'devices' else []), '-j', limit=120) or '{}').get(what) or {}


def devices():
    """Every simulated iPhone and iPad there is, the newest iOS first: its iOS, its name, its number, whether it is on."""
    return sorted(((ios(rt), d['name'], d['udid'], d['state']) for rt, ds in listed('devices').items() if ios(rt) for d in ds), key=lambda d: d[0], reverse=True)


def find(name):
    """The one with this name on the newest iOS; made, if Xcode knows the kind; None when it does not."""
    for _, n, udid, _ in devices():
        if n == name: return udid
    kind = next((k['identifier'] for k in listed('devicetypes') or [] if k['name'] == name), None)
    if not kind: return None
    for rt in sorted((r['identifier'] for r in listed('runtimes') or [] if ios(r['identifier']) and r.get('isAvailable')), key=ios, reverse=True):
        made = sim('create', name, kind, rt, limit=120)
        if made: return made.strip().split('\n')[-1]
    return None


def pick():
    """An ordinary iPhone on the newest iOS: not a very large one, nor one that folds."""
    print(next((u for _, n, u, _ in devices() if n.startswith('iPhone') and not any(x in n for x in ('Max', 'Plus', 'Duo'))), None) or find(PRO) or '')
    return 0


def start(udid, limit=300):
    """Switches one on, and says whether it can be used. A fresh one on a busy Mac can hang for good, so nothing here waits without a limit."""
    on = lambda: next((s for _, _, u, s in devices() if u == udid), '') == 'Booted'
    if on(): return True
    sim('boot', udid, limit=120)
    if not until(on, limit, 5): return False
    settle(udid, limit)
    return True


def settle(udid, limit=360):
    """Waits until a phone has really started. It says it is on long before that: on the iOS 26 machine of 22 December opening an app then took 90
    seconds and more, there was no connection yet, and the self-test said TEST BROKEN of a machine that was only slow. So: until it says it has
    finished starting (which hung for good once, on 11 December), and then until it opens an app of its own quickly, twice in a row."""
    sim('bootstatus', udid, '-b', limit=limit)

    def quick():
        t0 = time.time()
        return sim('launch', udid, 'com.apple.Preferences', limit=120) is not None and time.time() - t0 < (6 if HURRY == 1 else 3)
    until(lambda: quick() and quick(), limit, 15)
    sim('terminate', udid, 'com.apple.Preferences')
    nap(10)


class Phone:
    def __init__(self, udid):
        self.udid = udid
        self.docs, self.asked = None, 0  # where the app's own files are, and when that was asked

    def fresh(self, app):
        """This app, as if it had never been on the phone."""
        self.stop()
        sim('uninstall', self.udid, ID)
        self.docs = None
        if sim('install', self.udid, app, limit=240) is None and sim('install', self.udid, app, limit=240) is None: return False
        until(self.where, 60, 3)
        return True

    def where(self):
        """The folder of the app's own files."""
        self.asked, out = time.time(), sim('get_app_container', self.udid, ID, 'data')
        now = pathlib.Path(out.strip()) / 'Documents' if out else None
        if self.docs and now and now != self.docs: note('simctl', f'its files moved to {now}')
        self.docs = now or self.docs
        return self.docs

    def off(self):
        """Switched off: whatever is still on its screen goes with it. start() switches it on again."""
        sim('shutdown', self.udid, limit=90)

    def watched(self, part, word='SignOfLife'):
        """What the app itself said, put with the notes: a debug build does, into a file of its own (noted, in SignOfLife.swift). The watch says what
        it saw at each look, and an iPad how deep its window's own buttons go (Bridge.swift)."""
        try: said = (self.where() / 'seen.txt').read_text(errors='replace').splitlines()
        except Exception: said = []
        lines = [l[:240] for l in said if word + ' ' in l][-130:]
        (SHOTS / f'{part}-watch.txt').write_text('\n'.join(lines or ['It said nothing.']) + '\n')
        return lines

    def webkit(self):
        """Which WebKit this iOS has: Apple's own number for it."""
        root = (sim('getenv', self.udid, 'SIMULATOR_ROOT') or '').strip()
        try: return str(plistlib.loads(pathlib.Path(root, 'System/Library/Frameworks/WebKit.framework/Info.plist').read_bytes())['CFBundleVersion'])
        except Exception: return 'of an unknown number'

    def launch(self, *args, id=ID):
        """In front, started if it is not running: the number of its process, or 0."""
        for wait, limit in ((0, 240), (10, 120)):
            nap(wait)
            out = sim('launch', self.udid, id, *args, limit=limit)
            if out is not None: return int((re.findall(r': (\d+)', out) or [1])[0])
        return 0

    def stop(self):
        sim('terminate', self.udid, ID)

    def shot(self, name):
        return sim('io', self.udid, 'screenshot', SHOTS / f'{name}.png') is not None

    def turn(self, how):
        """'landscapeLeft' or 'portrait'. Only Apple's newer tool can (Xcode 27); with an older one the iPad stays as it is."""
        return run('devicectl', 'device', 'orientation', 'set', '--device', self.udid, how, limit=240) is not None

    def read(self, name):
        """What is in one of the app's files. None when it is not there yet, or is being written."""
        try: return json.loads((self.docs / name).read_text())
        except Exception:
            if time.time() - self.asked > 10 / HURRY: self.where()  # in the cloud's first run nothing could be read for the whole of one app
            return None


def copy_of(name, pages=None, page=None, scene=None):
    """The built app with other pages in it (a folder, or its one page), or with a few lines in front of its own (scene.js). The app itself is left
    alone."""
    to = WORK / name / 'App.app'
    shutil.rmtree(WORK / name, ignore_errors=True)
    shutil.copytree(APP, to, symlinks=True)
    first = to / 'public/index.html'
    if pages:
        shutil.rmtree(to / 'public')
        shutil.copytree(pages, to / 'public')
    if page: shutil.copyfile(page, first)
    if scene is not None:
        html = first.read_text()
        assert html.count('<head>') == 1, 'the page has no head to write in'
        first.write_text(html.replace('<head>', f"<head><script>var scene = '{scene}';\n{(ROOT / 'tests/ios/scene.js').read_text()}</script>"))
    return to


def the_phone(say):
    """The one of DEV, switched on."""
    phone = Phone(os.environ.get('DEV') or find(PRO))
    return phone if start(phone.udid) else say('The simulator never started.')


def finds(part):
    """What a part has found, kept as it goes: if the time runs out, what there is counts."""
    found = {}

    def keep(**k):
        found.update(k)
        (SHOTS / f'{part}.json').write_text(json.dumps(found))
    return keep


# ---------- can a mini app reach the phone? ----------

def escape():
    say, keep = lambda t: note('escape', t), finds('escape')
    phone = the_phone(say)
    if not phone: return 1
    app = copy_of('escape', page=ROOT / 'tests/ios/escape.html')
    for key, args, want in (('off', ('-EscapeControl', 'YES'), 'GOT OUT'), ('on', (), 'HELD')):  # Bridge.swift: only a debug build knows this word
        for again in (False, True):
            if again: settle(phone.udid)
            if not phone.fresh(app): return say('The app could not be put on the phone.') or 1
            phone.launch(*args)
            r = until(lambda: phone.read('escape-result.json'), 120) or {'verdict': 'NO ANSWER'}
            if r['verdict'] not in ('NO ANSWER', 'TEST BROKEN'): break
        nap(2)
        phone.shot(f'escape-locks-{key}')
        (SHOTS / f'escape-locks-{key}.json').write_text(json.dumps(r))
        keep(**{key: r['verdict'] == want})
        say(f'escape test, locks-{key}: {json.dumps(r)}')
    return 0


# ---------- the self-test ----------

def spent():
    """The web pages' own processes, and how many seconds each has worked so far."""
    # Asked for one by one, and as wide as they come: a Mac's ps takes all that follows an = for a heading, and cuts long lines at 79 letters.
    out = subprocess.run(['ps', '-axww', '-o', 'pid=', '-o', 'time=', '-o', 'command='], capture_output=True, text=True).stdout
    secs = lambda t: sum(float(x.replace(',', '.')) * 60 ** i for i, x in enumerate(reversed(t.split(':'))))
    return {int(l[0]): secs(l[1]) for l in (x.split(None, 2) for x in out.splitlines()) if len(l) == 3 and 'WebKit.WebContent' in l[2] and '-' not in l[1]}


def spinning():
    """The ones that never rest: a page with a loop in it that never ends is one."""
    before = spent()
    nap(4)
    return {p for p, t in spent().items() if p in before and t - before[p] > 2.5 / HURRY}


def alive(pid):
    return subprocess.run(['ps', '-p', str(pid)], capture_output=True).returncode == 0


def rows(part, r, phone):
    if not r.get('rows'): note(part, f"  Nothing to read. In {phone.docs}: {sorted(str(x.relative_to(phone.docs)) for x in phone.docs.rglob('*'))[:20] if phone.docs and phone.docs.exists() else 'no such folder'}")
    for row in r.get('rows', []):
        why = [f"{t['id']}: {t['why']}" for t in row['tries'] if t['got'] == 'out' or 'not proven' in t['why']]
        note(part, f"  {row['n']:2} {row['verdict'] or 'no answer':9} {row['what']}{'  (' + '; '.join(why) + ')' if why else ''}")


def selftest():
    say, keep = lambda t: note('selftest', t), finds('selftest')
    if not (SELFTEST / 'index.html').exists(): return say('The self-test was not built.') or 1
    phone = the_phone(say)
    if not phone: return 1
    app = copy_of('selftest', pages=SELFTEST)
    get = lambda: phone.read('escape-result.json') or {}
    done = lambda: get().get('verdict') not in (None, 'NOT FINISHED')

    # With the phone's own locks, first: on a phone that nothing has happened to yet.
    for again in (False, True):
        if again:
            say(f"The phone was not ready for it ({'no answer' if not r else 'no connection' if not r.get('online') else 'our own page could not use it'}). Once more.")
            settle(phone.udid)
        if not phone.fresh(app): return say('The app could not be put on the phone.') or 1
        t0 = time.time()
        pid = phone.launch()
        until(lambda: (get().get('rows') or [{}])[0].get('verdict'), 60)
        phone.shot('selftest-running')
        until(lambda: get().get('now') == 'loop' or done(), 240, 0.5)
        nap(3)
        stuck = spinning()
        if done(): stuck = set()  # it was over before it could be looked at
        phone.shot('selftest-frozen')
        until(done, 90)
        nap(3)
        r = get()
        if r and r.get('verdict') != 'TEST BROKEN': break
    phone.shot('selftest-locks-on')
    (SHOTS / 'selftest-on.json').write_text(json.dumps(r, indent=1))
    keep(on=r.get('verdict') == 'HELD' and r.get('held') == 12 and r.get('starts') == 2, ran=r.get('verdict') not in (None, 'TEST BROKEN'))
    back = f"back by itself {r['back']} seconds after it froze" if r.get('back') else 'it did NOT come back by itself'
    say(f"Locks on: {r.get('verdict', 'NO ANSWER')}, {r.get('held', 0)} of 12; {back}. The page was opened {r.get('starts', 0)} times, {(time.time() - t0) * HURRY:.0f} seconds in all.")
    rows('selftest', r, phone)

    # The page that was stuck has ended, and is not left running where nobody can see it. Or our side has let go of it and the rest is WebKit's: in
    # the one of iOS 27.0 (its branch safari-7625) a page that is closed is waited for until it answers, which a stuck one never does. The next
    # branch waits a second. On a real phone iOS puts such a process to sleep after about twenty; a simulator does not.
    gone = until(lambda: not [p for p in stuck if alive(p)], 60, 2)
    busy = set() if gone else stuck & spinning()
    seen = phone.watched('selftest')
    let_go = bool(seen) and seen[-1].endswith('old false')
    keep(ended=bool(gone) or not busy or let_go)
    say(f"The process of the page that froze: {'not seen in time, so this shows nothing' if not stuck else 'ended' if gone else 'still there, and at rest' if not busy else 'STILL AT WORK a minute later. ' + ('Our side has let go of it' if let_go else 'Our side STILL HOLDS it' if seen else 'Our side did not say whether it holds it')}. WebKit {phone.webkit()}.")

    # Put away for longer than a page may be silent, and brought back: the same page, not a new one.
    phone.launch(id='com.apple.Preferences')
    nap(25)
    again = phone.launch()
    until(lambda: get().get('looks'), 40)
    nap(16)
    now, closed = get(), bool(pid and again and again != pid)
    same = bool(now.get('looks')) and now.get('starts') == r.get('starts')
    keep(away=closed or same)
    say(f"Put away for 25 seconds and brought back: {'the simulator had closed it, so this shows nothing' if closed else 'the same page' if same else 'NOT the same page, ' + str({k: now.get(k) for k in ('looks', 'starts')})}.")
    phone.watched('selftest-away')

    # And without them, nor the watch (Bridge.swift: only a debug build knows this word). A hostile app may now have the phone do things, so the
    # phone is switched off afterwards: in the cloud's first run its question about notifications stood over all that came after.
    if not phone.fresh(app): return say('The app could not be put on the phone a second time.') or 1
    phone.launch('-EscapeControl', 'YES')
    until(lambda: get().get('now') == 'loop' or done(), 240)
    nap(28)
    r = get()
    phone.shot('selftest-locks-off')
    (SHOTS / 'selftest-off.json').write_text(json.dumps(r, indent=1))
    first, froze = next((x['verdict'] for x in r.get('rows', [])), ''), r.get('verdict') == 'NOT FINISHED' and r.get('now') == 'loop'
    keep(off=first == 'GOT OUT' and froze)
    say(f"Locks off: row 1 {first or 'no answer'}; the freeze {'lasted, as it should here' if froze else 'did NOT last: ' + str(r.get('verdict'))}.")
    rows('selftest', r, phone)
    phone.stop()
    phone.off()
    return 0


# ---------- the real app, with one in it that freezes ----------

def page_of(name, js=''):
    return f'<!doctype html><!-- NAME: {name} IDEA: For a test. PALETTE: #ffffff, #0a7d4b, #111111 --><html lang="en"><head><meta charset="utf-8"><title>{name}</title></head><body style="font:17px -apple-system;margin:0;padding:20px;background:#fff;color:#111"><h1>{name}</h1><p>Padding so the page is long enough to count as a whole app. Nothing here matters to the test at all, it only has to be there.</p><script>{js}</script></body></html>'


def plant(phone, apps, more=None):
    """These apps, put into the app's own files, as if they had been made here (src/lib/files.ts: one file for each thing, under its name)."""
    terms = re.search(r"TERMS_VERSION = '([^']+)'", (ROOT / 'src/lib/terms.ts').read_text()).group(1)
    tool = lambda i, n: {'v': 1, 'id': i, 'def': 'app', 'name': n, 'look': {'hue': 'leaf', 'mode': 'auto', 'emoji': '\u2728', 'shape': 1}, 'made': 1766361600000, 'a': {}, 'o': {'given': n}, 'cfg': {'kind': 'app', 'wish': 'a test app'}}
    kept = {'settings': {'invite': 'app-ios', 'seen': True, 'help': 'no', 'track': False, 'share': 'no', 'sound': False, 'age': 'adult'}, 'terms-ok': {'v': terms, 'at': 1},
            **({'tools': [tool(i, n) for i, n, _ in apps]} if apps else {}), **{'app:' + i: html for i, _, html in apps}, **(more or {})}
    to = (phone.docs or until(phone.where, 60, 3)) / 'ea'
    to.mkdir(parents=True, exist_ok=True)
    for k, v in kept.items(): (to / (k.replace(':', '%3A') + '.json')).write_text(json.dumps(v))


def frozen():
    say, keep = lambda t: note('frozen', t), finds('frozen')
    phone = the_phone(say)
    if not phone: return 1
    app = copy_of('frozen', scene='')
    for key, name, js in (('starting', 'Stuck', 'for (;;) {}'), ('later', 'Later', 'setTimeout(function () { for (;;) {} }, 6000)')):
        if not phone.fresh(app): return say('The app could not be put on the phone.') or 1
        plant(phone, [('bad1', name, page_of(name, js)), ('okapp1', 'Fine', page_of('Fine'))], {'d:okapp1': {'words': 'Kept'}})
        t0 = time.time()
        phone.launch()
        blamed = bool(until(lambda: phone.read('ea/app-stuck%3Abad1.json') is True, 240))  # GitHub's Macs took 50 seconds only to draw our page once (23 December 2026)
        secs = (time.time() - t0) * HURRY
        nap(8)
        phone.shot(f'frozen-{key}')
        phone.watched(f'frozen-{key}')
        whole = phone.read('ea/d%3Aokapp1.json') == {'words': 'Kept'} and len(phone.read('ea/tools.json') or []) == 2
        # The one that never finished starting is known by name. When one freezes later, whatever ran beside it in the library is a still picture too.
        other = key == 'starting' and phone.read('ea/app-stuck%3Aokapp1.json') is True
        fine = blamed and whole and not other
        keep(**{key: fine})
        say(f"One that freezes {'as it starts' if key == 'starting' else 'six seconds after it starts'}: {f'a new page by itself within {secs:.0f} seconds of opening, the app a still picture, everything else there' if fine else f'NOT put right: noted as the one that froze {blamed}, the rest still there {whole}, another one blamed {other}'}.")
    phone.stop()
    return 0


# ---------- pictures ----------

def upright(png):
    """A turned screen comes out lying on its side: laid so that it can be read. Turned to the left, what is up on it is the picture's right edge."""
    head = png.read_bytes()[:24] if png.exists() else b''
    if head[:8] != b'\x89PNG\r\n\x1a\n': return
    wide, high = struct.unpack('>II', head[16:24])
    if high > wide: subprocess.run(['sips', '-r', '270', str(png)], capture_output=True, timeout=60)


def empty(png):
    """One colour with at most a dot on it: the app's opening, or a page that has not drawn. Apple's own sips makes it small and plain to read."""
    small = png.with_suffix('.bmp')
    subprocess.run(['sips', '-Z', '160', '-s', 'format', 'bmp', str(png), '--out', str(small)], capture_output=True, timeout=60)
    try: raw = small.read_bytes()
    except OSError: return False
    small.unlink()
    at, (wide, high), bits = struct.unpack('<I', raw[10:14])[0], struct.unpack('<ii', raw[18:26]), struct.unpack('<H', raw[28:30])[0]
    if bits not in (24, 32): return False
    step, line = bits // 8, (wide * bits + 31) // 32 * 4
    many = {}
    # The middle of the screen only: on an iPad the app is a window, with the wallpaper on both sides.
    rows, cols = range(abs(high) // 10, abs(high) * 9 // 10), range(wide * 2 // 5, wide * 3 // 5)
    for y in rows:
        for x in cols:
            i = at + y * line + x * step
            many[raw[i:i + 3]] = many.get(raw[i:i + 3], 0) + 1
    return max(many.values()) > 0.97 * len(rows) * len(cols)


def pictures():
    say = lambda t: note('pictures', t)
    ready, ask, plain, typing = copy_of('ready', scene='ready'), copy_of('ask', scene='ask'), copy_of('library', scene=''), copy_of('type', scene='type')
    ours = [(f'own{i}', n, (ROOT / f'kit/models/{f}.html').read_text()) for i, (n, f) in enumerate((('To do', 'todo'), ('Water', 'water'), ('Habits', 'habits')))]
    for short, name in (('', PRO), ('se-', SMALL), ('ipad-', PAD)):
        t0 = time.time()
        late = lambda: time.time() - t0 > 900 / HURRY
        udid = find(name)
        if not udid and name == PAD: udid, name = next(((u, n) for _, n, u, _ in devices() if n.startswith('iPad')), (None, name))
        if not udid:
            say(f'{name}: not on this machine, skipped.')
            continue
        for _, _, u, s in devices():  # one at a time: two would share the Mac's few cores
            if s == 'Booted' and u != udid: sim('shutdown', u, limit=90)
        if not start(udid, 240):
            say(f'{name}: never started, skipped.')
            continue
        t0 = time.time()
        phone, took = Phone(udid), []

        def shot(file, what):
            # A slow machine was still on the opening after the usual wait, twice, and the note said "pictured" (1 January 2027, build 35's iPad).
            png = SHOTS / f'{short}{file}.png'
            for more in range(6):
                if not phone.shot(short + file): return
                if not empty(png): return took.append(what + (f' ({8 * more} seconds late)' if more else ''))
                nap(8)
            took.append(what + ' (ONLY THE OPENING, 48 seconds on)')

        sim('status_bar', udid, 'override', '--time', '9:41', '--batteryState', 'charged', '--batteryLevel', '100', '--wifiBars', '3', '--cellularBars', '4')
        sim('ui', udid, 'appearance', 'light')
        if phone.fresh(APP) and phone.launch():
            nap(16)
            shot('1-first-open-light', 'first open')
            sim('ui', udid, 'appearance', 'dark')
            phone.stop()
            phone.launch()
            nap(12)
            shot('2-first-open-dark', 'first open in dark mode')
            sim('ui', udid, 'appearance', 'light')
        for what, app, file, apps in (('a ready-made app', ready, '3-ready-made-app', []), ('the AI question', ask, '4-ai-question', []), ('the library', plain, '5-library', ours), ('the keyboard', typing, '6-keyboard', [])):
            if late() or not phone.fresh(app): break
            plant(phone, apps)
            if not phone.launch(): continue
            nap(16)
            shot(file, what)
            if name.startswith('iPad') and app is not ask:
                if not phone.turn('landscapeLeft'):
                    say(f'{name}: could not be turned (simctl-notes.txt says why).')
                    continue
                nap(6)
                shot(file + '-turned', what + ', turned')
                upright(SHOTS / f'{short}{file}-turned.png')
                phone.turn('portrait')
                nap(3)
        phone.stop()
        say(f"{name}: {', '.join(took) or 'no picture'}{', and then the time was up' if late() else ''}.")
        if name.startswith('iPad'): phone.watched('ipad', 'iPad corner')
    return 0


def opening(phone, name, look, say):
    sim('ui', phone.udid, 'appearance', look)
    for _ in range(2):
        phone.launch()
        nap(12)
        phone.stop()
        nap(3)
    to = SHOTS / f'opening-{name}{look}.mp4'
    cam = subprocess.Popen(['xcrun', 'simctl', 'io', phone.udid, 'recordVideo', '--codec', 'h264', '--force', str(to)], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    nap(4)
    phone.launch()
    nap(10)
    cam.send_signal(2)
    try: cam.wait(60)
    except subprocess.TimeoutExpired: cam.kill()
    phone.stop()
    said = sim('spawn', phone.udid, 'log', 'show', '--last', '2m', '--style', 'compact', '--predicate', "process == 'splashboardd' OR (process == 'SpringBoard' AND (eventMessage CONTAINS[c] 'snapshot' OR eventMessage CONTAINS[c] 'splash') AND eventMessage CONTAINS 'everything')", limit=120)
    (SHOTS / f'opening-{name}{look}.txt').write_text(said or '')
    say(f"{name}{look}: {to.stat().st_size if to.exists() else 0} bytes.")


def film():
    """The first seconds of a start, as a film: in light and in dark, with apps in the library, the third time each (the first start of a new app
    is slow on these Macs). A still picture says nothing about a start (29 December 2026)."""
    say = lambda t: note('film', t)
    phone = the_phone(say)
    if not isinstance(phone, Phone): return 0
    ours = [(f'own{i}', n, (ROOT / f'kit/models/{f}.html').read_text()) for i, (n, f) in enumerate((('To do', 'todo'), ('Water', 'water'), ('Habits', 'habits')))]
    # The app; then, in light only, the build as it left Xcode and one with a launch screen of nothing but a colour. If those start on black too, the
    # black is the simulator's and not ours (29 December 2026).
    bare = copy_of('film-bare', scene='')
    board = (ROOT / 'ios/App/App/Base.lproj/LaunchScreen.storyboard').read_text()
    flat = WORK / 'LaunchScreen.storyboard'
    flat.write_text(re.sub(r'<subviews>.*?</subviews>|<constraints>\s*<constraint firstItem.*?</constraints>|<image name="LaunchMark"[^>]*/>', '', board, flags=re.S))
    done = next(iter(bare.rglob('LaunchScreen.storyboardc')), None)
    if done:
        shutil.rmtree(done)
        run('ibtool', '--compile', str(done), str(flat), limit=120)
    for name, app, looks in (('', copy_of('film', scene=''), ('light', 'dark')), ('plain-', APP, ('light',)), ('bare-', bare, ('light',))):
        if not phone.fresh(app): continue
        plant(phone, ours)
        for look in looks: opening(phone, name, look, say)
    sim('ui', phone.udid, 'appearance', 'light')
    return 0


def taps():
    """How many presses the app's own buttons take from a real finger (tests/ios/taps), Apple's own test tool pressing. OLD: the pages of a version before,
    for a second look at the same phone (31 December 2026: the first press on Home was lost, and no browser on a computer shows that)."""
    say, keep = lambda t: note('taps', t), finds('taps')
    phone = the_phone(say)
    if not isinstance(phone, Phone): return 1
    ours = [(f'own{i}', n, (ROOT / f'kit/models/{f}.html').read_text()) for i, (n, f) in enumerate((('To do', 'todo'), ('Water', 'water'), ('Habits', 'habits')))]
    at = WORK / 'taps'
    shutil.rmtree(at, ignore_errors=True)
    shutil.copytree(ROOT / 'tests/ios/taps', at)
    try: subprocess.run(['xcodegen', 'generate'], cwd=at, check=True, timeout=120)
    except Exception as e: return say(f'no test could be made: {e}') or 1
    old = os.environ.get('OLD')
    for which, pages in ([('old', old)] if old else []) + [('new', None)]:
        app = copy_of('taps-' + which, pages=pages, scene='moves')
        if not phone.fresh(app): return say('The app could not be put on the phone.') or 1
        plant(phone, ours)
        for _ in range(2): (phone.launch(), nap(12), phone.stop(), nap(3))
        film = subprocess.Popen(['xcrun', 'simctl', 'io', phone.udid, 'recordVideo', '--codec', 'h264', '--force', str(SHOTS / f'taps-{which}.mp4')], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        log = SHOTS / f'taps-{which}.log'
        try:
            with open(log, 'w') as f:
                subprocess.run(['xcodebuild', 'test', '-project', 'Taps.xcodeproj', '-scheme', 'Taps', '-destination', f'id={phone.udid}', '-derivedDataPath', str(at / 'build'), '-only-testing:Taps/Taps/testPresses'], cwd=at, stdout=f, stderr=f, timeout=1500)
        except subprocess.TimeoutExpired: say(f'{which}: it took too long')
        film.send_signal(2)
        try: film.wait(60)
        except subprocess.TimeoutExpired: film.kill()
        got = re.findall(r'^TAPS (open|home|you|back) ([\d.]+) (.+) (-?\d+)$', log.read_text(errors='replace'), re.M)
        for what in ('open', 'home', 'you', 'back'): say(f"{which}: {what}: " + ', '.join(f'{n} ({s} s{"" if a == "-" else ", " + a})' for w, s, a, n in got if w == what))
        if 'TAPS END' not in log.read_text(errors='replace'): say(f'{which}: it did not get to the end')
        keep(**{which: len(got) == 32 and all(n == '1' for *_, n in got)})
        phone.stop()
    return 0


def walk():
    """A film of one walk through the app with a real finger, to be read picture by picture before a build goes to Julian (2 January 2027: twice the moves
    were called mended, and his own recording showed them broken). Never fails the run: what it shows has to be looked at."""
    say = lambda t: note('walk', t)
    phone = the_phone(say)
    if not isinstance(phone, Phone): return 0
    ours = [(f'own{i}', n, (ROOT / f'kit/models/{f}.html').read_text()) for i, (n, f) in enumerate((('To do', 'todo'), ('Water', 'water'), ('Habits', 'habits'), ('Planner', 'planner')))]
    at = WORK / 'walker'  # copy_of('walk') clears a folder called walk, and took the finger's own project with it (2 January 2027)
    shutil.rmtree(at, ignore_errors=True)
    shutil.copytree(ROOT / 'tests/ios/taps', at)
    try: subprocess.run(['xcodegen', 'generate'], cwd=at, check=True, timeout=120)
    except Exception as e: return say(f'no walk could be made: {e}') or 0
    go = ['xcodebuild', '-project', 'Taps.xcodeproj', '-scheme', 'Taps', '-destination', f'id={phone.udid}', '-derivedDataPath', str(at / 'build')]
    app = copy_of('walk', scene='moves')
    for look in ('light', 'dark'):
        say(f'{look}: began {time.strftime("%H:%M:%S")}')
        sim('ui', phone.udid, 'appearance', look)
        if not phone.fresh(app): return say('The app could not be put on the phone.') or 0
        plant(phone, ours)
        for _ in range(2): (phone.launch(), nap(12), phone.stop(), nap(3))
        film = subprocess.Popen(['xcrun', 'simctl', 'io', phone.udid, 'recordVideo', '--codec', 'h264', '--force', str(SHOTS / f'walk-{look}.mp4')], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        log = SHOTS / f'walk-{look}.log'
        try:
            with open(log, 'w') as f: subprocess.run(go + ['-only-testing:Taps/Taps/testWalk', 'test'], cwd=at, stdout=f, stderr=f, timeout=480)
        except subprocess.TimeoutExpired: say(f'{look}: it took too long')
        film.send_signal(2)
        try: film.wait(60)
        except subprocess.TimeoutExpired: film.kill()
        text = log.read_text(errors='replace')
        say(f"{look}: " + (' | '.join(re.findall(r'^WALK (.+)$', text, re.M)) or 'THE FINGER NEVER MOVED: ' + text[-400:]))
        log.write_text('\n'.join(re.findall(r'^WALK .+$', text, re.M)) or text[-6000:])
        phone.stop()
    sim('ui', phone.udid, 'appearance', 'light')
    return 0


# ---------- the verdict ----------

WANT = {
    'escape': {'off': 'with the locks off nothing got out, so the test proves nothing', 'on': 'a mini app got past the native locks (ios/App/App/Bridge.swift)'},
    'frozen': {'starting': 'an app that never finishes starting still freezes Everything', 'later': 'an app that freezes later still freezes Everything'},
    'selftest': {'on': 'a mini app got out, or Everything did not come back by itself', 'ended': 'the page that froze goes on running, and our side has not let go of it',
                 'away': 'a page that was only put away was thrown out', 'off': 'with the locks off nothing got out, or nothing froze, so the self-test proves nothing'},
}


def verdict():
    bad = []
    for part in sys.argv[2:] or WANT:
        try: got = json.loads((SHOTS / f'{part}.json').read_text())
        except Exception: got = {}
        slow = {'on': 'the phone never got as far as the test, twice, so nothing is shown'} if got.get('ran') is False else {}
        bad += [f"{part}: {slow.get(k, why) if k in got else 'no answer'} ({k}; see {part}-notes.txt)" for k, why in WANT[part].items() if not got.get(k)]
    print('\n'.join(bad) or 'A mini app got nowhere, and one that freezes is put right.')
    return 1 if bad else 0


if __name__ == '__main__':
    part = {'pick': pick, 'escape': escape, 'frozen': frozen, 'selftest': selftest, 'pictures': pictures, 'film': film, 'taps': taps, 'walk': walk, 'verdict': verdict}[sys.argv[1]]
    SHOTS.mkdir(parents=True, exist_ok=True)
    if part not in (pick, verdict):
        if not APP.exists(): sys.exit(f'There is no app at {APP}')
        (SHOTS / f'{sys.argv[1]}-notes.txt').write_text('')
        note('simctl', f'{sys.argv[1]}:')
    sys.exit(part())
