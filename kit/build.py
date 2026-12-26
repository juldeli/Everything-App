#!/usr/bin/env python3
"""Put the kit into a model app's page, the way the phone will: the page keeps <!--KIT--> in its head, and this writes
kit.css and kit.js there. Used for review copies and for storing a model app in spike_apps.

  python3 kit/build.py kit/models/flashcards.html kit/out/flashcards.html [--demo]

--demo marks the page with data-demo="1", which fills an empty app with example sets for a design review only.
--depth writes in the depth layer (kit/v1/depth.css and depth.js, a test switch) with the 3D pictures read from
public/kit3d (or --depth=ADDRESS for another place).
--plain switches off every optional part the page lists (ui-features), the way an app starts when someone asked for
its kind in general and picked nothing."""
import os, re, sys

here = os.path.dirname(os.path.abspath(__file__))


def parts(src: str) -> list:
    m = re.search(r'<script type="application/json" id="ui-features">([\s\S]*?)</script>', src)
    if not m:
        return []
    import json
    return [f['id'] for f in json.loads(m.group(1))]


def build(src: str, demo: bool = False, version: str = 'v1', plain: bool = False, depth: str = '') -> str:
    css = open(os.path.join(here, version, 'kit.css'), encoding='utf-8').read()
    js = open(os.path.join(here, version, 'kit.js'), encoding='utf-8').read()
    if '<!--KIT-->' not in src:
        raise SystemExit('the page has no <!--KIT--> mark in its head')
    if '</script' in js.lower() or '</style' in css.lower():
        raise SystemExit('the kit must not close its own tag')
    extra = ''
    if depth:  # the depth layer (a test switch, 20 December 2026), and where its 3D pictures are, as the phone does it
        dcss = open(os.path.join(here, version, 'depth.css'), encoding='utf-8').read()
        djs = open(os.path.join(here, version, 'depth.js'), encoding='utf-8').read()
        extra = '\n<style data-kit-depth>\n' + dcss + '\n</style>\n<script data-kit-depth>\n' + djs + '\n</script>'
        src = re.sub(r'<html([^>]*)>', lambda m: '<html' + m.group(1) + ' data-depth="1" data-kit3d="' + depth + '">', src, count=1)
    if re.search(r'<html[^>]*\sdata-game\b', src) or re.search(r'\bUI\.game\s*\(', src):  # the game kit (23 December 2026): Matter.js and kit/v1/game.js, for pages that say data-game or call it
        if not re.search(r'<html[^>]*\sdata-game\b', src): src = re.sub(r'<html([^>]*)>', lambda m: '<html' + m.group(1) + ' data-game="1">', src, count=1)
        mjs = open(os.path.join(here, version, 'vendor', 'matter-0.20.0.min.js'), encoding='utf-8').read()
        gjs = open(os.path.join(here, version, 'game.js'), encoding='utf-8').read()
        extra += '\n<script data-kit-game>\n' + mjs + '\n' + gjs + '\n</script>'
    if re.search(r'\bUI\.body\b', src):  # the body map's shapes, as src/lib/kit.ts writes them in
        extra += '\n<script data-kit-body>\n' + open(os.path.join(here, version, 'body.js'), encoding='utf-8').read() + '\n</script>'
    if re.search(r'\bUI\.confetti\b', src):  # canvas-confetti, for a page that throws it
        extra += '\n<script data-kit-confetti>\n' + open(os.path.join(here, version, 'vendor', 'confetti-1.9.4.js'), encoding='utf-8').read() + '\n' + open(os.path.join(here, version, 'confetti.js'), encoding='utf-8').read() + '\n</script>'
    out = src.replace('<!--KIT-->', '<style data-kit>\n' + css + '\n</style>\n<script data-kit>\n' + js + '\n</script>' + extra, 1)
    if demo:
        out = re.sub(r'<html([^>]*)>', lambda m: '<html' + m.group(1) + ' data-demo="1">', out, count=1)
    if plain and parts(src):
        out = re.sub(r'<html([^>]*)>', lambda m: '<html' + m.group(1) + ' data-off="' + ' '.join(parts(src)) + '">', out, count=1)
    return out


if __name__ == '__main__':
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    if len(args) != 2:
        raise SystemExit(__doc__)
    src = open(args[0], encoding='utf-8').read()
    depth = next((a.split('=', 1)[1] for a in sys.argv if a.startswith('--depth=')), '../../public/kit3d/' if '--depth' in sys.argv else '')
    out = build(src, demo='--demo' in sys.argv, plain='--plain' in sys.argv, depth=depth)
    os.makedirs(os.path.dirname(os.path.abspath(args[1])), exist_ok=True)
    open(args[1], 'w', encoding='utf-8').write(out)
    print(args[1], len(out), 'characters')
