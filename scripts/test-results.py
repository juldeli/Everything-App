"""Gathers what the parts of the whole test said in the cloud (.github/workflows/test.yml) into one folder: summary.txt, a text for each part,
tests/apps-pass.json with the passes of every share of our own apps, and speed.json, which tests/speed.py reads: how long each part takes, and
which passed with which print of the code.

  python3 scripts/test-results.py SAID OUT"""
import datetime, json, os, pathlib, shutil, subprocess, sys

said, out = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2])
out.mkdir(parents=True, exist_ok=True)
root = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(root / 'tests'))
import speed  # noqa: E402

before = json.loads((root / 'tests/apps-pass.json').read_text())
message = speed.sh('git', 'log', '-1', '--format=%B').stdout
wanted = json.loads(os.environ.get('PARTS') or 'null') or speed.cloud()
mem, prints, run = speed.kept(), speed.prints(), os.environ.get('GITHUB_RUN_ID', '')
mem = {'times': mem.get('times', {}), 'parts': mem.get('parts', {}), 'release': mem.get('release'), 'second': mem.get('second', {})}
if any(l.startswith('RELEASE:') for l in message.split('\n')):
    # A new version: only what passes from here on counts for it, and the parts left out because all they read is the same (speed.KNOWN).
    mem['release'] = {'run': run, 'sha': os.environ.get('GITHUB_SHA', ''), 'version': speed.version()}
    for p, x in mem['parts'].items(): x['release'] = p not in wanted and speed.family(p) in speed.KNOWN and x.get('print') == prints.get(speed.family(p))
lines, passes, seconds = [], dict(before), []
for part in wanted:
    how, text = said / f'{part}.how', said / f'{part}.txt'
    if not how.exists():
        lines.append(f'did NOT run  {part}')
        continue
    ended, took, *more = how.read_text().strip().split('\n')
    for f in (text, said / f'{part}.first.txt'):
        if f.exists(): shutil.copy(f, out / f.name)
    if ended == 'passed':
        # It passed at the second go (scripts/part-twice.sh): named, and good once. Needing one the last time too is no chance any more: it is a
        # fault of the app or of the test, and does not count as passed until it passes at the first go.
        if not more: mem['second'].pop(part, None)
        else:
            twice = mem['second'].get(part, run) != run
            mem['second'][part] = run
            if twice: ended, took = 'did NOT pass', f'{took}: it needed a second go in two runs one after the other, so mend it ({part}.first.txt)'
            else: seconds.append(f'  {part}: passed at the second go, why the first failed is in {part}.first.txt')
    lines.append(f'{ended:12} {part}, {took}')
    if ended == 'passed':
        mem['times'][part] = int(took.split()[0])
        mem['parts'][part] = {'print': prints[speed.family(part)], 'run': run, 'release': bool(mem['release'])}
    else: mem['parts'].pop(part, None)
    # Each share of our own apps wrote its own passes into its own copy of the list. What is new or gone in one is new or gone in all.
    mine = said / f'{part}.pass.json'
    if part.startswith('apps') and mine.exists():
        now = json.loads(mine.read_text())
        for app in {*now, *before}:
            if now.get(app) == before.get(app): continue
            if app in now: passes[app] = now[app]
            else: passes.pop(app, None)
for gone in set(mem['times']) - set(speed.cloud()): mem['times'].pop(gone)
for gone in set(mem['parts']) - set(speed.cloud()): mem['parts'].pop(gone)
for gone in set(mem['second']) - set(speed.cloud()): mem['second'].pop(gone)

# The scoreboard: how much of the run was waiting. The least it could take is the longest part, or all the work shared over twenty machines.
board = []
try:
    at = lambda t: datetime.datetime.fromisoformat(t.replace('Z', '+00:00'))
    api = lambda q: json.loads(subprocess.run(['gh', 'api', f"repos/{os.environ['GITHUB_REPOSITORY']}/actions/runs/{run}{q}"], capture_output=True, text=True, check=True).stdout)
    jobs = [j for n in (1, 2) for j in api(f'/jobs?per_page=100&page={n}')['jobs'] if j['name'] in wanted and j['completed_at']]
    took = {j['name']: (at(j['completed_at']) - at(j['started_at'])).total_seconds() / 60 for j in jobs}
    whole = (datetime.datetime.now(datetime.timezone.utc) - at(api('')['run_started_at'])).total_seconds() / 60
    lost = whole - max(max(took.values()), sum(took.values()) / 20)
    order = [j['name'] for j in sorted(jobs, key=lambda j: j['started_at'])]
    board = [f'{whole:.0f} minutes in all, {lost:.0f} of them lost to waiting ({sum(took.values()):.0f} minutes of work on 20 machines)',
             'slowest: ' + ', '.join(f'{p} {t:.0f}' for p, t in sorted(took.items(), key=lambda x: -x[1])[:5]), 'first to start: ' + ', '.join(order[:5])]
    if lost > 10: board.append(f'NEEDS FIXING (a line for the brain): {lost:.0f} minutes of the test were lost to waiting, run {run}')
    mem['board'] = {'run': run, 'minutes': round(whole), 'lost': round(lost), 'parts': len(wanted)}
except Exception as x: board = [f'no scoreboard: {type(x).__name__}: {str(x)[:200]}']

bad = [l for l in lines if not l.startswith('passed')]
sha = os.environ.get('GITHUB_SHA', '')[:40]
if 'quick' in wanted and (said / 'quick.txt').exists() and 'speed guard: ' not in (said / 'quick.txt').read_text(): bad.append('did NOT run  the speed guard (tests/speed.py guard, in the part quick)')
(out / 'summary.txt').write_text('\n'.join([f'{len([l for l in lines if l.startswith("passed")])} of {len(lines)} parts passed, on {sha}', *board, '', *([f'{len(seconds)} needed a second go: look whether it is the app', *seconds, ''] if seconds else []), *bad, *([''] if bad else []), *[l for l in lines if l not in bad]]) + '\n')
(out / 'apps-pass.json').write_text(json.dumps(passes, indent=1, sort_keys=True))
(out / 'speed.json').write_text(json.dumps(mem, indent=1, sort_keys=True))
