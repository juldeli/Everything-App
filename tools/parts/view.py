#!/usr/bin/env python3
# A page to look at every picture in its tile, light and dark, at the sizes the screens use (23 December 2026). Not shipped.
#   python3 tools/parts/view.py        writes tools/parts/view.html; open it from the disk
import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import draw  # noqa: E402
import shoot  # noqa: E402

CSS = '''
:root { --bg: #fff; --ink: #111; --ink2: #6b6b76; } body.dark { --bg: #000; --ink: #f4f4f6; --ink2: #9a9aa6; }
body { margin: 0; background: var(--bg); color: var(--ink); font: 400 15px/20px Inter, -apple-system, system-ui, sans-serif; }
header { position: sticky; top: 0; z-index: 2; display: flex; gap: 8px; flex-wrap: wrap; padding: 12px 16px; background: var(--bg); }
header button { font: 600 15px/20px inherit; height: 44px; padding: 0 16px; border: 0; border-radius: 22px; background: color-mix(in srgb, var(--ink) 9%, var(--bg)); color: var(--ink); font-size: 15px; }
header button.on { background: var(--ink); color: var(--bg); }
h2 { font: 700 20px/26px Inter, system-ui; margin: 26px 16px 10px; }
.row { display: flex; flex-wrap: wrap; gap: 8px; padding: 0 16px; max-width: 370px; }
body.wide .row { max-width: none; }
.c { width: var(--w); } .c.on .t { background: color-mix(in srgb, #3b82f6 14%, var(--bg)); box-shadow: 0 0 0 2px #3b82f6; }
.t { width: var(--w); height: var(--h); border-radius: 12px; display: block; border: 0; padding: 0; background: var(--l); } .dark .t { background: var(--d); }
.t img { width: 100%; height: 100%; object-fit: contain; display: block; filter: drop-shadow(0 2px 3px rgba(18, 20, 38, .2)); }
.dark .li, body:not(.dark) .da { display: none; }
.c p { margin: 6px 0 12px; text-align: center; font: 600 15px/18px Inter, system-ui; }
'''
JS = '''
const b = document.body, set = (k, v, el) => { if (k === 'dark') b.classList.toggle('dark'); if (k === 'wide') b.classList.toggle('wide'); if (k === 'size') { b.style.setProperty('--w', v.split('x')[0] + 'px'); b.style.setProperty('--h', v.split('x')[1] + 'px'); document.querySelectorAll('[data-size]').forEach((x) => x.classList.toggle('on', x === el)); } else el.classList.toggle('on'); };
document.querySelectorAll('header button').forEach((x) => { x.onclick = () => set(x.dataset.k, x.dataset.size, x); });
document.querySelectorAll('.t').forEach((x) => { x.onclick = () => x.parentNode.classList.toggle('on'); });
for (const q of location.hash.slice(1).split(',')) { const x = q && document.querySelector(`header button[data-size="${q}"], header button[data-k="${q}"]`); if (x) x.click(); }
'''


def cell(name, file, dark, tint):
    src = '../../public/choices/' + file
    return (f'<div class="c"><button type="button" class="t" style="--l:{tint[0]};--d:{tint[1]}"><img class="li" loading="lazy" src="{src}.webp" alt=""><img class="da" loading="lazy" src="{src}{"-d" if dark else ""}.webp" alt=""></button><p>{name}</p></div>')


def main():
    made = json.load(open(os.path.join(HERE, 'made.json')))
    short = json.load(open(os.path.join(HERE, 'names.json')))['names']
    h = '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Pictures for choices</title><style>' + CSS + '</style><body style="--w:118px;--h:83px">'
    h += '<header>' + ''.join(f'<button type="button" data-k="size" data-size="{s}"{" class=on" if i == 0 else ""}>{s.replace("x", " x ")}</button>' for i, s in enumerate(('118x83', '181x83', '118x98', '118x92'))) + '<button type="button" data-k="dark">Dark</button><button type="button" data-k="wide">Wide</button></header>'
    for k in made:
        names = {f['id']: short.get(f'{k}:{f["id"]}', f['label']) for f in shoot.parts_of(k)}
        h += f'<h2>{k.capitalize()}</h2><div class="row">' + ''.join(cell(names[p], f'{k}-{p}', v['dark'], v['tint']) for p, v in made[k].items()) + '</div>'
    h += '<h2>The 65 icon words</h2><div class="row">' + ''.join(cell(w, 'i-' + w, w in draw.TWO, draw.tints(draw.ACCENT[w])) for w in draw.words()) + '</div>'
    out = os.path.join(HERE, 'view.html')
    open(out, 'w', encoding='utf-8').write(h + '<script>' + JS + '</script></body></html>\n')
    print(out)


main()
