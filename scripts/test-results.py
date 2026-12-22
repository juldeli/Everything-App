"""Gathers what the parts of the whole test said in the cloud (.github/workflows/test.yml) into one folder: summary.txt, a text for each part,
and tests/apps-pass.json with the passes of every share of our own apps.

  python3 scripts/test-results.py SAID OUT"""
import json, os, pathlib, shutil, subprocess, sys

said, out = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2])
out.mkdir(parents=True, exist_ok=True)
root = pathlib.Path(__file__).resolve().parent.parent
before = json.loads((root / 'tests/apps-pass.json').read_text())
wanted = subprocess.run(['bash', str(root / 'tests/part.sh'), '--cloud'], capture_output=True, text=True, check=True).stdout.split()
lines, passes = [], dict(before)
for part in wanted:
    how, text = said / f'{part}.how', said / f'{part}.txt'
    if not how.exists():
        lines.append(f'did NOT run  {part}')
        continue
    ended, took = how.read_text().strip().split('\n')[:2]
    lines.append(f'{ended:12} {part}, {took}')
    shutil.copy(text, out / text.name)
    # Each share of our own apps wrote its own passes into its own copy of the list. What is new or gone in one is new or gone in all.
    mine = said / f'{part}.pass.json'
    if part.startswith('apps') and mine.exists():
        now = json.loads(mine.read_text())
        for app in {*now, *before}:
            if now.get(app) == before.get(app): continue
            if app in now: passes[app] = now[app]
            else: passes.pop(app, None)
bad = [l for l in lines if not l.startswith('passed')]
sha = os.environ.get('GITHUB_SHA', '')[:40]
(out / 'summary.txt').write_text('\n'.join([f'{len(lines) - len(bad)} of {len(lines)} parts passed, on {sha}', '', *bad, *([''] if bad else []), *[l for l in lines if l not in bad]]) + '\n')
(out / 'apps-pass.json').write_text(json.dumps(passes, indent=1, sort_keys=True))
