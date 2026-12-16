#!/usr/bin/env python3
"""Put the kit into a model app's page, the way the phone will: the page keeps <!--KIT--> in its head, and this writes
kit.css and kit.js there. Used for review copies and for storing a model app in spike_apps.

  python3 kit/build.py kit/models/flashcards.html kit/out/flashcards.html [--demo]

--demo marks the page with data-demo="1", which fills an empty app with example sets for a design review only.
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


def build(src: str, demo: bool = False, version: str = 'v1', plain: bool = False) -> str:
    css = open(os.path.join(here, version, 'kit.css'), encoding='utf-8').read()
    js = open(os.path.join(here, version, 'kit.js'), encoding='utf-8').read()
    if '<!--KIT-->' not in src:
        raise SystemExit('the page has no <!--KIT--> mark in its head')
    if '</script' in js.lower() or '</style' in css.lower():
        raise SystemExit('the kit must not close its own tag')
    out = src.replace('<!--KIT-->', '<style data-kit>\n' + css + '\n</style>\n<script data-kit>\n' + js + '\n</script>', 1)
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
    out = build(src, demo='--demo' in sys.argv, plain='--plain' in sys.argv)
    os.makedirs(os.path.dirname(os.path.abspath(args[1])), exist_ok=True)
    open(args[1], 'w', encoding='utf-8').write(out)
    print(args[1], len(out), 'characters')
