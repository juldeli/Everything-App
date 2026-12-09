#!/usr/bin/env python3
"""The tap test: stand-in people are shown the real opener, one screen at a time.

  python3 tests/wishes/tap.py start RUN SEED     write the first prompt for a run (a run is one stand-in)
  python3 tests/wishes/tap.py next RUN FILE      read that stand-in's answers from FILE, write the next prompt
  python3 tests/wishes/tap.py report RUN [RUN…]  compare where people landed with the answer key

State lives in tests/wishes/runs/. The screens come from scripts/dump-opener.mjs (saved as opener.json),
so the stand-in sees the same words a person does. The stand-in never sees the wish or the answer key.
"""
import json
import random
import re
import sys
from pathlib import Path

HERE = Path(__file__).parent
RUNS = HERE / 'runs'
SCREENS = json.loads((HERE / 'opener.json').read_text())
GOALS = [g for g in json.loads((HERE / 'set-a.json').read_text())['goals'] if g.get('who')]

RULES = """You are standing in for real people so that a phone app can be tested before anyone uses it.
Do not look anything up and do not open any other file. Just answer.

I will describe some people. Each one has opened the app wanting one thing. You see the screen exactly as
they do: a title, then buttons, each with a small grey line under it. Say which button that person taps.

Stay in character. These are teenagers and young adults skimming on a phone, not careful readers. They tap
the first thing that looks right. They do not know what is behind a button until they tap it.
If nothing on the screen looks right to that person, they tap the "something else" button, which opens a
box, and they type a few words the way they would text a friend (short, lower case, their own words).

Answer with one line per person and nothing else, in this form:
P01 | 3 | sure
P02 | 5 | football stats | unsure
The number is the button. Add the typed words only when they tap "something else". End each line with
"sure" if most people like them would tap the same, or "unsure" if it could easily go another way."""

BACK = """
On these screens a person can also go back if nothing here is what they came for. For that, write BACK and the
button they try on the screen before, like this:
P03 | BACK 2 | unsure
P04 | BACK 5 | gym pbs | unsure"""


def show(key):
    s = SCREENS[key]
    lines = [f'Screen title: "{s["title"]}"']
    for i, o in enumerate(s['opts'], 1):
        eg = 'opens a box to type a few words' if o['id'] == 'other' else o['eg']
        lines.append(f'  {i}. {o["emoji"]} {o["label"]} ({eg})')
    return '\n'.join(lines)


def load(run):
    return json.loads((RUNS / f'{run}.json').read_text())


def save(run, st):
    RUNS.mkdir(exist_ok=True)
    (RUNS / f'{run}.json').write_text(json.dumps(st, indent=1, ensure_ascii=False))


def prompt(st):
    """The next prompt, or None when everyone has landed."""
    waiting = {}
    for p, v in st['people'].items():
        if v['at']:
            waiting.setdefault(v['at'], []).append(p)
    if not waiting:
        return None
    out = []
    if st['round'] == 1:
        out.append(RULES)
        out.append('')
        out.append(show('top'))
        out.append('')
        out.append('The people:')
        for p in sorted(waiting['top']):
            out.append(f'{p}. {st["people"][p]["who"]}')
    else:
        out.append('Next screens. Each person below now sees the screen their last tap opened. Same rules, same form of answer.')
        out.append(BACK)
        for key in sorted(waiting):
            out.append('')
            out.append(show(key))
            out.append('People on this screen: ' + ', '.join(f'{p} ({st["people"][p]["who"].split(".")[0]}, tapped "{st["people"][p]["path"][-1][1]}")' for p in sorted(waiting[key])))
    return '\n'.join(out)


def start(run, seed):
    rng = random.Random(int(seed))
    order = GOALS[:]
    rng.shuffle(order)
    st = {'round': 1, 'seed': int(seed), 'people': {}}
    for i, g in enumerate(order, 1):
        st['people'][f'P{i:02d}'] = {'id': g['id'], 'who': g['who'], 'at': 'top', 'path': [], 'end': None, 'typed': None, 'backs': 0, 'unsure': 0}
    save(run, st)
    print(prompt(st))


def step(v, key, n, words):
    """Person v taps button n on screen key."""
    opts = SCREENS[key]['opts']
    if not 1 <= n <= len(opts):
        return f'no button {n} on {key}'
    o = opts[n - 1]
    v['path'].append([key, o['label']])
    if o['id'] == 'other':
        v['at'], v['end'], v['typed'] = None, 'type', (words or '').strip()
    elif o['go'].startswith('tool:'):
        v['at'], v['end'] = None, o['go']
    else:
        v['at'] = o['go']
    return None


def nxt(run, file):
    st = load(run)
    bad = []
    seen = set()
    for raw in Path(file).read_text().splitlines():
        m = re.match(r'\s*\**(P\d\d)\**\s*\|(.*)$', raw)
        if not m:
            continue
        p, rest = m.group(1), [x.strip() for x in m.group(2).split('|')]
        v = st['people'].get(p)
        if not v or not v['at'] or p in seen:
            continue
        seen.add(p)
        if rest and rest[-1].lower() in ('sure', 'unsure'):
            if rest[-1].lower() == 'unsure':
                v['unsure'] += 1
            rest = rest[:-1]
        if not rest:
            bad.append(raw)
            continue
        head = rest[0].upper().replace('BUTTON', '').strip()
        words = rest[1] if len(rest) > 1 else ''
        back = head.startswith('BACK')
        num = re.search(r'\d+', head)
        if not num:
            bad.append(raw)
            continue
        n = int(num.group())
        if back and v['path']:
            prev = v['path'][-1][0]
            v['path'][-1][1] += ' (went back)'
            v['backs'] += 1
            err = step(v, prev, n, words)
        else:
            err = step(v, v['at'], n, words)
        if err:
            bad.append(f'{raw}  <- {err}')
    missing = [p for p, v in st['people'].items() if v['at'] and p not in seen]
    st['round'] += 1
    save(run, st)
    if bad:
        print('COULD NOT READ:', *bad, sep='\n  ', file=sys.stderr)
    if missing:
        print('NO ANSWER FOR:', ', '.join(missing), file=sys.stderr)
    nx = prompt(st)
    print(nx if nx else 'DONE')


def report(runs):
    key = {g['id']: g for g in json.loads((HERE / 'set-a.json').read_text())['goals']}
    rows = {}
    for run in runs:
        for v in load(run)['people'].values():
            rows.setdefault(v['id'], []).append(v)
    right = total = 0
    print(f'{"goal":13} {"should":22} landed (one per stand-in)')
    for gid, g in key.items():
        if gid not in rows:
            continue
        want, ok = g['tap'], g['tap'] + g.get('tapok', [])
        cells = []
        for v in rows[gid]:
            end = v['end'] or f'stuck at {v["at"]}'
            good = end in ok
            total += 1
            right += good
            taps = len(v['path'])
            cell = ('' if good else 'X ') + end.replace('tool:', '') + (f' "{v["typed"]}"' if v['typed'] else '') + f' [{taps} taps' + (', back' if v['backs'] else '') + (', unsure' if v['unsure'] else '') + ']'
            cells.append(cell)
        print(f'{gid:13} {",".join(x.replace("tool:", "") for x in want):22} ' + '  |  '.join(cells))
    print(f'\nlanded where the key says: {right} of {total} ({round(100 * right / max(total, 1))}%)')


if __name__ == '__main__':
    cmd = sys.argv[1]
    if cmd == 'start':
        start(sys.argv[2], sys.argv[3])
    elif cmd == 'next':
        nxt(sys.argv[2], sys.argv[3])
    elif cmd == 'report':
        report(sys.argv[2:])
