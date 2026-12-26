#!/usr/bin/env python3
"""The finished games (design/games; 26 December 2026): one for each way to play, made by hand on the game kit after a published leader. The app writer is handed
the nearest one for a wish that is a game (supabase/functions/make/games.ts), where it used to be handed the first screen of an app that is none.

  python3 scripts/games.py          writes supabase/functions/make/games-list.ts
  python3 scripts/games.py DIR      writes the eight pages whole into DIR, for tests/games8.py"""
import json, pathlib, re, sys
ROOT = pathlib.Path(__file__).resolve().parent.parent
HERE = ROOT / 'design/games'
WAYS = ['fit', 'cards', 'logic', 'words', 'cross', 'throw', 'stack', 'quiz']


def page(way, test=False):
    js = (HERE / f'{way}.js').read_text(); head, js = js.split('\n', 1); m = json.loads(head[2:-2]); quiz = m.get('stage') == 'no'
    if not test: js = re.sub(r'\n  /\*test\*/.*', '', js)
    js = js.replace('/*test*/', '').rstrip('\n'); more = lambda f: (HERE / f).read_text() if (HERE / f).exists() else ''
    body = more(f'{way}.body.html').strip() if quiz else f'<div id="stage"><p class="gm-tip" id="tip">{m["tip"]}</p></div>'
    put = {**m, 'css': more(f'{way}.css'), 'body': body, 'js': js, 'bestof': 'top' if quiz else 'g ? g.best() : 0', 'stop': '' if quiz else 'g.stop();', 'go': '' if quiz else 'g.go();'}
    out = (HERE / 'shell.html').read_text()
    for k in ('css', 'body', 'js', 'name', 'idea', 'seed', 'mood', 'ground', 'ink', 'bestof', 'stop', 'go'): out = out.replace('{{' + k + '}}', put[k])
    assert '{{' not in out, way
    return m, out


def main():
    if len(sys.argv) > 1:
        d = pathlib.Path(sys.argv[1]); d.mkdir(parents=True, exist_ok=True)
        for w in WAYS: (d / f'{w}.html').write_text(page(w, True)[1])
        return
    rows = {w: dict(name=m['name'], of=m['from'], page=p) for w in WAYS for m, p in [page(w)]}
    (ROOT / 'supabase/functions/make/games-list.ts').write_text('// Our finished games, one for each way to play, as the app writer is handed them (games.ts). Written by scripts/games.py: never by hand.\nexport const GAMES: Record<string, { name: string; of: string; page: string }> = ' + json.dumps(rows, ensure_ascii=False, indent=1) + ';\n')
    print({w: len(r['page']) for w, r in rows.items()})


if __name__ == '__main__': main()
