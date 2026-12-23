#!/usr/bin/env python3
"""The set paths for Maestro (23 December 2026): every one of our own apps, our screens and sheets, and what Julian reported that day.

  python3 tests/stress/paths.py check          no phone, one second: each file reads, uses only what Maestro 0d41142 knows, every part it calls is
                                                there, and each of our apps has its path. Needs PyYAML
  python3 tests/stress/paths.py run [NAME ...] on the Mac: each path by itself, one after another, filmed; paths/verdict.txt says what came of it

paths/apps       one for each ready-made app          paths/screens    You and all behind it, the list, a card held
paths/julian     what he reported                     paths/parts      shared steps, never run by themselves
paths/needs-ai   needs the server, which is cut off on that Mac: not in the run"""
import os, pathlib, re, sys

HERE = pathlib.Path(__file__).resolve().parent
PATHS = HERE / 'paths'
RUN = ['julian', 'screens', 'apps']
KNOWN = {'launchApp', 'tapOn', 'longPressOn', 'extendedWaitUntil', 'runFlow', 'scrollUntilVisible', 'takeScreenshot', 'swipe', 'repeat', 'waitForAnimationToEnd', 'assertVisible', 'assertNotVisible', 'inputText', 'eraseText'}


def files(kinds): return [f for k in kinds for f in sorted((PATHS / k).glob('*.yaml'))]


def check():
    import yaml
    bad, used = [], set()

    def steps(f, list_):
        for s in list_:
            name, what = (s, None) if isinstance(s, str) else next(iter(s.items()))
            if name not in KNOWN or (isinstance(s, dict) and len(s) != 1): bad.append(f'{f.parent.name}/{f.name}: Maestro step "{name}" is not one we know')
            if name == 'runFlow':
                part = what if isinstance(what, str) else what.get('file')
                if part:
                    used.add((f.parent / part).resolve())
                    if not (f.parent / part).is_file(): bad.append(f'{f.parent.name}/{f.name}: there is no {part}')
            if isinstance(what, dict) and 'commands' in what: steps(f, what['commands'])
            for key in ('text', 'visible', 'notVisible', 'element'):
                like = what.get(key) if isinstance(what, dict) else what if name in ('tapOn', 'assertVisible', 'assertNotVisible', 'longPressOn') else None
                if isinstance(like, str):
                    try: re.compile(re.sub(r'\$\{\w+\}', 'x', like))
                    except re.error as e: bad.append(f'{f.parent.name}/{f.name}: "{like}" is no pattern: {e}')
    for f in files(RUN + ['needs-ai', 'parts']):
        try: head, body = yaml.safe_load_all(f.read_text())
        except Exception as e: bad.append(f'{f.parent.name}/{f.name} cannot be read: {str(e)[:120]}'); continue
        if head.get('appId') != 'com.juldeli.everything': bad.append(f'{f.name}: not our app')
        steps(f, body)
    bad += [f'parts/{f.name} is used by nothing' for f in files(['parts']) if f.resolve() not in used]
    ours = set(re.findall(r"^  (\w+): \{ name: '", (HERE.parents[1] / 'src/lib/models.ts').read_text(), re.M)); have = {f.stem for f in files(['apps'])}
    bad += [f'{m} has no path in tests/stress/paths/apps' for m in sorted(ours - have)] + [f'apps/{m}.yaml is for no app of ours' for m in sorted(have - ours)]
    print('\n'.join(bad) or f'paths: {len(files(RUN))} set paths, {len(ours)} of them our own apps, {len(files(["needs-ai"]))} more that need the AI')
    return 1 if bad else 0


def run(names):
    import mac
    from mac import SHOTS, U, Film, cloud, note, sh
    out = SHOTS / 'paths'; out.mkdir(parents=True, exist_ok=True); part = 'paths'; lines = []
    if not mac.fresh(part): (out / 'verdict.txt').write_text('FAILED  no phone to try them on\n'); return 1
    for f in [f for f in files(RUN) if not names or f.stem in names]:
        film = Film(f'paths/{f.stem}')
        code, said = sh(part, 'maestro', '--udid', U, 'test', '--debug-output', out / f.stem, '--flatten-debug-output', f, limit=600)
        kept = film.stop()
        why = '' if code == 0 else '  ' + ' / '.join(l.strip() for l in said.strip().splitlines() if 'FAILED' in l or 'not visible' in l.lower() or 'not found' in l.lower())[:300]
        if code != 0: cloud.Phone(U).shot(f'paths/{f.stem}-stopped')
        elif f.parent.name == 'apps' and kept: (SHOTS / f'paths/{f.stem}.mp4').unlink()  # the pictures say enough of one that passed
        lines.append(f'{"ok    " if code == 0 else "FAILED"}  {f.parent.name}/{f.stem}{why}'); print(lines[-1], flush=True)
        (out / 'verdict.txt').write_text('\n'.join(lines) + '\n')
    if not lines: print('No path of that name.'); return 1
    return 1 if any(l.startswith('FAILED') for l in lines) else 0


if __name__ == '__main__':
    if sys.argv[1:2] == ['check']: sys.exit(check())
    if sys.argv[1:2] == ['run']: sys.exit(run(sys.argv[2:]))
    sys.exit(__doc__)
