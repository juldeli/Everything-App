#!/usr/bin/env python3
"""What keeps the test quick, done by a script so that it happens every time (Julian, 24 December 2026).

  python3 tests/speed.py changed [FILE ...]   the parts that what has changed can touch, longest first (npm run test:changed runs them)
  python3 tests/speed.py full                 every part, longest first
  python3 tests/speed.py guard                fails if one of the rules has been taken out: runs in the part "quick" and in every cloud run
  python3 tests/speed.py rest                 what a full run of this version still owes: a second one sends only that
  python3 tests/speed.py owed                 fails while something that failed in the last full run has not passed since: that goes alone first
  python3 tests/speed.py gate                 fails unless every part has passed on exactly this code since the release's own full run began
  python3 tests/speed.py pauses [--save]      the pauses that say no reason, by file

A part's print is a hash of every file that can touch it (tests/speed-map.txt). A part that passed with this print is not run again on an
ordinary day. What passed, with which print, and how long each part took are kept on the branch test-results by scripts/test-results.py."""
import fnmatch, functools, hashlib, json, os, pathlib, re, subprocess, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
LONG = 900  # seconds: a part that tests for longer is cut into shares (tests/part.sh)
# In a release run a part with the very same print is left out only when all it reads is known: no browser build of ours, only the kit's pages.
KNOWN = {'lint', 'streaks', 'sheet_cover', 'game'}


def sh(*a, **k): return subprocess.run(a, cwd=ROOT, capture_output=True, text=True, **k)


@functools.cache
def cloud(): return sh('bash', 'tests/part.sh', '--cloud', check=True).stdout.split()


def family(part): return re.sub(r'(-\d+-\d+|-[a-d])$', '', re.sub(r'-(chromium|webkit)(?=-|$)', '', part))


@functools.cache
def rules():
    """The groups and the rules of tests/speed-map.txt."""
    groups, out = {}, []
    for line in (ROOT / 'tests/speed-map.txt').read_text().split('\n'):
        line = line.split('#')[0].strip()
        if not line: continue
        if line[0] == '@':
            name, _, parts = line.partition('=')
            groups[name.strip()] = parts.split()
            continue
        pat, *parts = line.split()
        names = set()
        for p in parts: names |= set(groups[p]) if p[0] == '@' else {p}
        alts = re.match(r'(.*)\{(.*)\}(.*)', pat)
        for one in ([alts[1] + x + alts[3] for x in alts[2].split(',')] if alts else [pat]):
            out.append((re.compile('^' + re.escape(one).replace(r'\*\*', '.*').replace(r'\*', '[^/]*') + '$'), names, one))
    return out


@functools.cache
def tests_of():
    """Which parts each file in tests/ belongs to: from tests/part.sh, and from what the tests import from one another."""
    text = (ROOT / 'tests/part.sh').read_text()
    text = text[text.index('case "$name" in\n'):]
    own = {}
    for m in re.finditer(r'^  ([a-z0-9_|-]+(?:\[[a-z-]+\])?)\)(.*?);;', text, re.S | re.M):
        for part in m[1].split('|'):
            for f in re.findall(r'(tests/[\w./-]+\.(?:py|mjs))', m[2]): own.setdefault(f, set()).add(family(part.split('[')[0].rstrip('-')))
    uses = {}
    for f in (ROOT / 'tests').glob('*.py'):
        got = set()
        for line in re.findall(r'^\s*(?:import|from) (.+)$', f.read_text(), re.M):
            for w in re.findall(r'\w+', line.split('#')[0]):
                if (ROOT / f'tests/{w}.py').exists(): got.add(f'tests/{w}.py')
        uses[f'tests/{f.name}'] = got
    seen, todo = {k: set(v) for k, v in own.items()}, list(own)
    while todo:
        f = todo.pop()
        for g in uses.get(f, ()):
            if not seen.get(f, set()) <= seen.setdefault(g, set()):
                seen[g] |= seen[f]
                todo.append(g)
    return seen


@functools.cache
def touches(path):
    """The families of parts a file can touch, or {'all'}."""
    if path in tests_of() and not any(r.match(path) for r, _, _ in rules()): return tests_of()[path] | {'quick'}
    for r, names, _ in rules():
        if r.match(path): return names
    return {'all'}


def version(): return json.loads((ROOT / 'package.json').read_text())['version']


def files():
    """Every file as it is now, committed or not, with a hash of what is in it."""
    out = {}
    for line in sh('git', 'ls-files', '-s', check=True).stdout.splitlines():
        meta, path = line.split('\t', 1)
        out[path] = meta.split()[1]
    for line in sh('git', 'status', '--porcelain', '-uall', check=True).stdout.splitlines():
        path = line[3:].split(' -> ')[-1].strip('"')
        f = ROOT / path
        if f.is_file(): out[path] = sh('git', 'hash-object', path).stdout.strip()
        else: out.pop(path, None)
    return out


def prints(have=None):
    """A print for each family of parts."""
    have = have or files()
    hashes = {fam: hashlib.sha256() for fam in {family(p) for p in cloud()}}
    for path in sorted(have):
        t = touches(path)
        for fam, h in hashes.items():
            if 'all' in t or fam in t or (fam == 'quick' and 'none' not in t): h.update(f'{path} {have[path]}\n'.encode())
    return {fam: h.hexdigest()[:20] for fam, h in hashes.items()}


def kept():
    """What the cloud runs have left on the branch test-results."""
    sh('git', 'fetch', '-q', '--depth=1', 'origin', '+test-results:refs/remotes/origin/test-results')
    r = sh('git', 'show', 'refs/remotes/origin/test-results:speed.json')
    return json.loads(r.stdout) if r.returncode == 0 else json.loads((ROOT / 'tests/speed.json').read_text())


def by_time(parts, times):
    """Longest first. One with no time yet goes before them all."""
    return sorted(parts, key=lambda p: (-times.get(p, 10 ** 6), p))


def small(parts):
    """The everyday set: the iPhone's engine wherever a part has both."""
    return [p for p in parts if 'chromium' not in p or p.replace('chromium', 'webkit') not in cloud()]


def pick(paths=None, mem=None):
    """The everyday set for these files, or for whatever has changed since each part last passed."""
    mem = mem or kept()
    if paths:
        hit = set().union(*(touches(p) for p in paths)) - {'none'}
        parts = [p for p in cloud() if 'all' in hit or family(p) in hit or p == 'quick']
    else:
        now, had = prints(), mem.get('parts', {})
        parts = [p for p in cloud() if p == 'quick' or had.get(p, {}).get('print') != now[family(p)]]
    return by_time(small(parts), mem.get('times', {}))


def release(mem=None):
    """Every part, but for those of KNOWN that passed with this very print."""
    mem = mem or kept()
    now, had = prints(), mem.get('parts', {})
    return by_time([p for p in cloud() if not (family(p) in KNOWN and had.get(p, {}).get('print') == now[family(p)])], mem.get('times', {}))


def bare():
    """Pauses with no reason beside them, for each file. One that tests timing says so: "# timing: why" on its line."""
    out = {}
    for f in sorted((ROOT / 'tests').glob('*.py')):
        if f.name == 'speed.py': continue
        n = sum(len(re.findall(r'wait_for_timeout\(|time\.sleep\(', l)) for l in f.read_text().split('\n') if '# timing' not in l)
        if n: out[f.name] = n
    return out


def guard():
    wrong, text = [], lambda f: (ROOT / f).read_text() if (ROOT / f).exists() else ''
    mem = kept()
    times, flow, part, results = mem.get('times', {}), text('.github/workflows/test.yml'), text('tests/part.sh'), text('scripts/test-results.py')
    # 1. longest first
    for name, l in (('full', release(mem)), ('changed', pick(['src/styles.css'], mem))):
        t = [times.get(p, 10 ** 6) for p in l]
        if t != sorted(t, reverse=True): wrong.append(f'the {name} list is not longest first')
    if 'tests/speed.py parts' not in flow: wrong.append('the cloud run does not take its list from tests/speed.py')
    if "mem['times'][part]" not in results: wrong.append('scripts/test-results.py does not keep the times any more')
    # 2. nothing over fifteen minutes that is not split
    for p in cloud():
        if times.get(p, 0) > LONG: wrong.append(f'{p} tests for {times[p] // 60} minutes: cut it into shares (tests/part.sh)')
    # 3 and 4. the map, and the word that asks for everything
    if len(rules()) < 60: wrong.append('the map of files to parts (tests/speed-map.txt) is gone or cut')
    names = {family(p) for p in cloud()} | {'all', 'none', 'reviewer2'}
    for _, parts, pat in rules():
        if parts - names: wrong.append(f'tests/speed-map.txt: {pat} names parts there are not: {" ".join(sorted(parts - names))}')
    for f, want in (('src/styles.css', 'all'), ('kit/v1/kit.js', 'all'), ('src/lib/make.ts', 'all'), ('src/a-new-file.ts', 'all')):
        if want not in touches(f): wrong.append(f'{f} must touch every part')
    if '^RELEASE:' not in text('tests/speed.py').split('def parts_for')[-1]: wrong.append('the word RELEASE: is not looked for any more')
    if '"test:changed"' not in text('package.json'): wrong.append('npm run test:changed is gone')
    # 6. no more pauses than there were
    had, now = json.loads(text('tests/speed.json'))['pauses'], bare()
    for f, n in now.items():
        if n > had.get(f, 0): wrong.append(f'tests/{f} has {n} pauses that say no reason, and had {had.get(f, 0)}: wait for the thing itself, or write "# timing: why" beside it')
    # a print is of the code alone: what the cloud downloads beside it was counted on 24 December, so no pass ever fitted the code it was of
    for f in ('said/quick.how', 'out/summary.txt'):
        if sh('git', 'check-ignore', f).returncode: wrong.append(f'{f} would count as code in the prints: put its folder in .gitignore')
    # and the gates, and this guard itself
    if 'tests/speed.py guard' not in part: wrong.append('the part "quick" does not call this guard')
    if flow.count('tests/speed.py guard') < 1: wrong.append('the cloud run does not call this guard')
    for f in ('scripts/deploy.sh', '.github/workflows/testflight.yml'):
        if 'tests/speed.py gate' not in text(f): wrong.append(f'{f} does not ask for a full pass on its exact code')
    for w in wrong: print('  -', w)
    print(f'speed guard: {len(wrong)} rules broken; {len(rules())} rules in the map, {sum(now.values())} pauses without a reason')
    return bool(wrong)


def gate():
    mem, now = kept(), prints()
    rel = mem.get('release')
    if not rel: print('No full run (RELEASE:) has been made.'); return True
    if rel.get('version') != version(): print(f'The last full run was for {rel.get("version")}, and this is {version()}.'); return True
    left = [p for p in cloud() if mem['parts'].get(p, {}).get('print') != now[family(p)] or not mem['parts'][p].get('release')]
    if left: print(f'Not let out: {len(left)} of {len(cloud())} parts have not passed on exactly this code since the full run {rel["run"]} began: {" ".join(left[:12])}{" ..." if len(left) > 12 else ""}'); return True
    print(f'Every one of {len(cloud())} parts has passed on exactly this code (full run {rel["run"]}).')
    return False


def rest(mem=None):
    """What a full run of this version still owes, when there has been one (stopped, or with faults): every part that has not passed on exactly this
    code since it began. Empty when none was made, so that the first full run of a version is always every part."""
    mem = mem or kept()
    now, rel = prints(), mem.get('release')
    if not rel or rel.get('version') != version(): return []
    return by_time([p for p in cloud() if mem['parts'].get(p, {}).get('print') != now[family(p)] or not mem['parts'][p].get('release')], mem.get('times', {}))


def owed(names=None):
    """What failed in the last full run and has not passed since: sent alone before another full run (29 December 2026: moves-webkit failed in two
    full runs of 0.102.0 with one and the same fault, and the second took 67 minutes). `names`: (part, how it ended) to look at instead of asking GitHub."""
    mem = kept() if names is None else {'release': {'run': '5'}, 'parts': {'a': {'run': '6'}, 'b': {'run': '4'}, 'c': {'run': '5'}}}
    run = (mem.get('release') or {}).get('run')
    if not run: return False
    if names is None:
        names = []
        for page in (1, 2):
            r = sh('curl', '-sf', f'https://api.github.com/repos/juldeli/Everything-App/actions/runs/{run}/jobs?per_page=100&page={page}')
            if r.returncode: print('GitHub does not say which parts failed last time; going on.'); return False
            names += [(j['name'], j['conclusion']) for j in json.loads(r.stdout)['jobs']]
    left = [n for n, how in names if how == 'failure' and n in (cloud() if len(mem['parts']) > 3 else mem['parts']) and int(mem['parts'].get(n, {}).get('run') or 0) <= int(run)]
    if left: print(f'These failed in the last full run ({run}) and have not passed since. Send them alone first, then the next full run (AGAIN=1 sends it all the same):\n  ONLY="{" ".join(left)}" bash scripts/try.sh')
    return bool(left)


def parts_for(message):
    """What a cloud run runs, from the message of its commit."""
    only = re.search(r'^ONLY: (.+)$', message, re.M)
    if only: return by_time(only[1].split(), kept().get('times', {}))
    return release() if re.search(r'^RELEASE:', message, re.M) else pick()


def main():
    what, *args = sys.argv[1:] or ['']
    if what == 'changed': print('\n'.join(pick([a for a in args if not a.startswith('--')] or None)))
    elif what == 'full': print('\n'.join(release()))
    elif what == 'parts': print(json.dumps(parts_for(sh('git', 'log', '-1', '--format=%B').stdout)))
    elif what == 'guard': sys.exit(guard())
    elif what == 'gate': sys.exit(gate())
    elif what == 'owed': sys.exit(owed())
    elif what == 'rest': print(' '.join(rest()))
    elif what == 'pauses':
        now = bare()
        print('\n'.join(f'{n:4} {f}' for f, n in sorted(now.items(), key=lambda x: -x[1])), f'\n{sum(now.values())} in all')
        if '--save' in args:
            f = ROOT / 'tests/speed.json'
            f.write_text(json.dumps({**json.loads(f.read_text()), 'pauses': now}, indent=1, sort_keys=True) + '\n')
    else: sys.exit(__doc__)


if __name__ == '__main__': main()
