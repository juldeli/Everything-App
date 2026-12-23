#!/usr/bin/env python3
# Writes src/lib/choice-pics.ts from what was made (23 December 2026), and checks it:
#   python3 tools/parts/choices.py            writes the list
#   python3 tools/parts/choices.py --check    fails if a part or an icon word has no picture, a file is missing or left over,
#                                             the list is old, or a set is over its weight (set 1: 1.6 MB, set 2: 400 KB)
import json
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import draw  # noqa: E402
import shoot  # noqa: E402

PUB = shoot.OUT
TS = os.path.join(shoot.ROOT, 'src', 'lib', 'choice-pics.ts')

HEAD = '''// A small picture for every choice in the build (23 December 2026; Julian: "Visuals do a lot more, and make it a lot easier to
// make choices than text with a bunch of descriptions"). Written by tools/parts/choices.py: do not edit by hand.
//
// Two sets with one look, 118 x 83 points at 3x with nothing behind them, so each sits in any tile from 118 x 83 to
// 181 x 83 with object-fit: contain, on its tint or on the pale fill of a picked one:
// 1. the parts of our own ready-made apps (kit/models, ui-features), photographed from the page itself by tools/parts/shoot.py;
// 2. the icon words the AI picks from for its own choices (ui/icons.tsx), drawn by tools/parts/draw.py.
// The objects are Microsoft's Fluent Emoji, MIT: public/choices/LICENSE.txt. Nothing is loaded until a tile asks for it.

export type ChoicePic = {
  /** The address, for a light phone. */
  src: string;
  /** For a dark phone; the same as src where one picture does for both. */
  dark: string;
  /** The ground it lies on: light, dark. */
  tint: readonly [string, string];
};

/** The shadow under every one of them, as a CSS filter on the picture (never in the file, or two would not match). */
export const PIC_SHADOW = 'drop-shadow(0 2px 3px rgba(18, 20, 38, 0.2))';

// Each app's tint, then its parts; a part with * after it has a dark picture of its own.
'''


def tints_of(k, made):
    t = {tuple(v['tint']) for v in made[k].values()}
    assert len(t) == 1, k
    return t.pop()


def text(made: dict) -> str:
    s = HEAD + 'const PARTS: Record<string, readonly [string, string, string]> = {\n'
    for k in made:
        a, b = tints_of(k, made)
        s += f"  {k}: ['{a}', '{b}', '" + ' '.join(p + ('*' if v['dark'] else '') for p, v in made[k].items()) + "'],\n"
    s += '};\n\nconst WORDS: Record<string, readonly [string, string, string]> = {\n'
    for w in draw.words():
        a, b = draw.tints(draw.ACCENT[w])
        s += f"  {w}: ['{a}', '{b}', '{'*' if w in draw.TWO else ''}'],\n"
    s += '''};

const at = (name: string) => `${import.meta.env.BASE_URL}choices/${name}.webp`;
const pic = (name: string, own: boolean, light: string, dark: string): ChoicePic => ({ src: at(name), dark: at(own ? name + '-d' : name), tint: [light, dark] });
const has = (o: object, k: string) => Object.prototype.hasOwnProperty.call(o, k);

/** The picture of one part of a ready-made app; null for a part that has none yet (show its icon instead). */
export function partPic(kind: string, id: string): ChoicePic | null {
  if (!has(PARTS, kind)) return null;
  const [light, dark, ids] = PARTS[kind];
  const own = ids.split(' ').find((x) => x === id || x === id + '*');
  return own ? pic(`${kind}-${id}`, own.endsWith('*'), light, dark) : null;
}

/** The picture of one icon word; null for a word that is not in the set. */
export function wordPic(word: string): ChoicePic | null {
  if (!has(WORDS, word)) return null;
  const [light, dark, own] = WORDS[word];
  return pic('i-' + word, own === '*', light, dark);
}

/** Has the next screen's pictures ready before it slides in. Never waits for one that does not come: a second at most. */
export function readyPics(list: readonly (ChoicePic | null)[], dark: boolean): Promise<void> {
  const one = (p: ChoicePic) =>
    new Promise<void>((ok) => {
      const i = new Image();
      i.onload = i.onerror = () => ok();
      i.src = dark ? p.dark : p.src;
    });
  const all = Promise.all(list.filter((p): p is ChoicePic => !!p).map(one)).then(() => undefined);
  return Promise.race([all, new Promise<void>((ok) => window.setTimeout(ok, 1000))]);
}
'''
    return s


def main() -> int:
    made = json.load(open(os.path.join(HERE, 'made.json')))
    want = text(made)
    if '--check' not in sys.argv:
        open(TS, 'w', encoding='utf-8').write(want)
    bad = []
    if open(TS, encoding='utf-8').read() != want:
        bad.append('src/lib/choice-pics.ts is old: python3 tools/parts/choices.py')
    files, need = {f for f in os.listdir(PUB) if f.endswith('.webp')}, set()
    for k in shoot.kinds():
        for f in shoot.parts_of(k):
            v = made.get(k, {}).get(f['id'])
            if not v:
                bad.append(f'no picture: {k}:{f["id"]} ({f["label"]})')
                continue
            need |= {f'{k}-{f["id"]}.webp'} | ({f'{k}-{f["id"]}-d.webp'} if v['dark'] else set())
    for w in draw.words():
        need |= {f'i-{w}.webp'} | ({f'i-{w}-d.webp'} if w in draw.TWO else set())
    bad += [f'missing: {f}' for f in sorted(need - files)] + [f'nobody asks for it: {f}' for f in sorted(files - need)]
    one = sum(os.path.getsize(os.path.join(PUB, f)) for f in files if not f.startswith('i-'))
    two = sum(os.path.getsize(os.path.join(PUB, f)) for f in files if f.startswith('i-'))
    if one > 1.6 * 1024 * 1024:
        bad.append('set 1 is over 1.6 MB')
    if two > 400 * 1024:
        bad.append('set 2 is over 400 KB')
    big = [f for f in files if os.path.getsize(os.path.join(PUB, f)) > 16 * 1024]
    bad += [f'over 16 KB: {f}' for f in big]
    print(f'choice pictures: {len(files)} files, parts {one / 1024:.0f} KB, words {two / 1024:.0f} KB')
    for b in bad:
        print('  FAIL', b)
    return 1 if bad else 0


if __name__ == '__main__':
    raise SystemExit(main())
