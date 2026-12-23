#!/usr/bin/env python3
"""tests/stress/mac.py tried where there is no Mac (23 December 2026): a pretend iPhone (phone.py) under the real xcmonkey and the real skill. It
proves our own part and the two tools' own code; that an iPhone behaves so is for the Mac to say.

  python3 tests/stress/try.py [CASE ...] [--loud]     sees-all; blind: idb sees nothing from outside; own-corner: a mini app's places count from
                                                      its own top; dead: the button does nothing, and nobody may say PROVED
Each program gets 60 seconds at most, and the trial refuses to run inside itself."""
import json, os, pathlib, resource, signal, subprocess, sys, tempfile

HERE = pathlib.Path(__file__).resolve().parent
if os.environ.get('STRESS_TRY'): sys.exit('The trial was started from inside itself: refused.')
CASES = {'sees-all': 0, 'blind': 0, 'own-corner': 0, 'dead': 1}


def run(part, env):
    """One program with everything it starts, ended after 60 seconds whatever it is doing."""
    p = subprocess.Popen([sys.executable, str(HERE / 'mac.py'), part], env=env, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, start_new_session=True)
    try: out, _ = p.communicate(timeout=60)
    except subprocess.TimeoutExpired: out = 'ended after 60 seconds'
    finally:
        try: os.killpg(p.pid, signal.SIGKILL)
        except ProcessLookupError: pass
    return p.wait(), out


def main():
    bad = 0
    for case in [a for a in sys.argv[1:] if a in CASES] or CASES:
        with tempfile.TemporaryDirectory() as d:
            d = pathlib.Path(d); bin_ = d / 'bin'; bin_.mkdir(); (d / 'App.app').mkdir()
            (bin_ / 'defaults').write_text('#!/bin/sh\n'); (bin_ / 'defaults').chmod(0o755)
            for n in ('idb', 'xcrun', 'maestro'): (bin_ / n).write_text(f'#!/bin/sh\nexec {sys.executable} {HERE / "phone.py"} {n} "$@"\n'); (bin_ / n).chmod(0o755)
            (d / 'phone.json').write_text(json.dumps({'at': 'age', 'on': False, 'y': 0}))
            env = {**os.environ, 'STRESS_TRY': '1', 'FAKE': str(d), 'CASE': case, 'DEV': 'U1', 'APP': str(d / 'App.app'), 'SHOTS': str(d / 'shots'), 'WORK': str(d / 'work'), 'HURRY': '12', 'EVENTS': '4', 'THROTTLE': '1500', 'IOS_SIM_TAP_SETTLE_MS': '10', 'PATH': f'{bin_}{os.pathsep}{os.environ["PATH"]}'}
            for part in ('xcmonkey', 'skill', 'maestro'):
                code, out = run(part, env)
                if '--loud' in sys.argv or 'Traceback' in out or 'ended after' in out: print(f'--- {case} {part} ({code})\n{out[-3000:]}')
            code, out = run('verdict', env); want = CASES[case]
            ok = code == want and (want == 0 or out.count('NOT PROVED') == 3); bad += not ok
            print(f'{"ok  " if ok else "FAIL"} {case}\n' + '\n'.join('       ' + l for l in out.strip().splitlines()), flush=True)
            if '--keep' in sys.argv: subprocess.run(['cp', '-r', str(d / 'shots'), f'/tmp/try-{case}'])
    sys.exit(1 if bad else 0)


if __name__ == '__main__': main()
