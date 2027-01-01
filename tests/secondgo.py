#!/usr/bin/env python3
"""A part that fails in the cloud gets one second go, is named for it, and never gets one twice running (1 January 2027; scripts/part-twice.sh and
scripts/test-results.py). Four seconds, no browser and no network: the parts here are made up."""
import contextlib, json, os, pathlib, runpy, subprocess, sys, tempfile

ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / 'tests'))
import speed  # noqa: E402

wrong = []


def ok(good, what):
    print('  ok   ' if good else '  FAULT', what)
    if not good: wrong.append(what)


FAKE = '''part=$1; n=$(cat "$DIR/$part.n" 2> /dev/null || echo 0); n=$((n + 1)); echo $n > "$DIR/$part.n"; echo "go $n of $part"
case "$part" in
  good) exit 0 ;;
  real | quick) echo "FAULT it is broken"; exit 1 ;;
  hung) sleep 30 ;;
  chance) [ $n = 2 ] || { echo "FAULT too slow"; exit 1; } ;;
  port) # leaves a server behind, which would be in the way of the second go
    python3 -c "import socket,sys,time; s=socket.socket(); s.bind(('127.0.0.1', int(sys.argv[1]))); s.listen(); print('has the port', flush=True); time.sleep(30)" "$FREE" > "$DIR/port.$n" 2>&1 & # timing: a server that stays
    for _ in $(seq 50); do [ -s "$DIR/port.$n" ] && break; sleep 0.1; done
    grep -q 'has the port' "$DIR/port.$n" && [ $n = 2 ] ;;
esac
'''

with tempfile.TemporaryDirectory() as d:
    d = pathlib.Path(d)
    (d / 'fake.sh').write_text(FAKE)
    import socket
    with socket.socket() as s:
        s.bind(('127.0.0.1', 0))
        free = s.getsockname()[1]
    env = {**os.environ, 'DIR': str(d), 'RUN': f'bash {d}/fake.sh', 'FREE': str(free)}
    ends = {}
    for part in ('good', 'real', 'quick', 'chance', 'port', 'hung'):
        r = subprocess.run(['bash', 'scripts/part-twice.sh', part, str(d / 'said')], cwd=ROOT, env={**env, 'MOST': '1' if part == 'hung' else '20'}, capture_output=True, text=True)
        how = (d / 'said' / f'{part}.how').read_text().split('\n') if (d / 'said' / f'{part}.how').exists() else ['nothing written']
        ends[part] = (r.returncode, how[0], int((d / f'{part}.n').read_text()) if (d / f'{part}.n').exists() else 0, 'second go' in how)
    ok(ends['good'] == (0, 'passed', 1, False), 'a part that passes goes once')
    ok(ends['chance'] == (0, 'passed', 2, True), 'one that failed by chance goes once more, passes, and says that it did')
    ok(ends['real'] == (1, 'did NOT pass', 2, True), 'one with a real fault fails twice and stays failed')
    ok(ends['quick'] == (1, 'did NOT pass', 1, False), 'the quick checks get no second go')
    ok(ends['hung'] == (1, 'did NOT pass', 1, False), 'one that hangs gets no second go')
    ok(ends['port'] == (0, 'passed', 2, True), 'a server left behind by the first go is gone before the second')
    first = d / 'said' / 'chance.first.txt'
    ok(first.exists() and 'FAULT too slow' in first.read_text(), 'why the first go failed is kept')

    # What is made of it: three runs, one after the other, of the parts "first" and "less".
    mem = {'times': {}, 'parts': {}, 'release': None}
    speed.kept = lambda: json.loads(json.dumps(mem))
    speed.prints = lambda have=None: {speed.family(p): 'x' for p in speed.cloud()}

    def run(number, first_how):
        global mem
        said, out = d / f'said{number}', d / f'out{number}'
        said.mkdir()
        (said / 'less.how').write_text('passed\n3 seconds\n')
        (said / 'first.how').write_text(first_how)
        (said / 'first.first.txt').write_text('FAULT too slow')
        os.environ.update(PARTS='["first", "less"]', GITHUB_RUN_ID=str(number), GITHUB_SHA='0' * 40, GITHUB_REPOSITORY='nobody/nothing', GH_TOKEN='none', PATH=f'{d}/none:{os.environ["PATH"]}')
        sys.argv = ['test-results.py', str(said), str(out)]
        with contextlib.redirect_stdout(sys.stderr): runpy.run_path(str(ROOT / 'scripts/test-results.py'))
        mem = json.loads((out / 'speed.json').read_text())
        return (out / 'summary.txt').read_text(), (out / 'first.first.txt').exists()

    (d / 'none').mkdir()
    (d / 'none/gh').write_text('#!/bin/sh\nexit 1\n')  # no asking GitHub for the scoreboard
    (d / 'none/gh').chmod(0o755)
    again = 'passed\n5 seconds\nsecond go\n'
    text, there = run(1, again)
    ok('first: passed at the second go' in text and text.startswith('2 of 2') and 'first' in mem['parts'], 'the summary names a part that needed a second go, and it counts')
    ok(there, 'and why the first go failed comes back with it')
    text, _ = run(1 + 1, again)
    ok(text.startswith('1 of 2') and 'two runs one after the other' in text and 'first' not in mem['parts'], 'a second go twice running does not count as passed')
    text, _ = run(3, 'passed\n5 seconds\n')
    ok(text.startswith('2 of 2') and 'first' in mem['parts'] and not mem.get('second'), 'passing at the first go wipes the slate')

ok('scripts/part-twice.sh' in (ROOT / '.github/workflows/test.yml').read_text(), 'the cloud run uses it')
print(f'second go: {len(wrong)} faults')
sys.exit(bool(wrong))
