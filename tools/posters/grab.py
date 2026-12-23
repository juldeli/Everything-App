#!/usr/bin/env python3
"""The drawings on the posters of Make another (tools/posters/scenes.js), taken off our own ready-made apps as they draw them, each by itself with its
colours written into it. Run again when an app's drawing changes: bash scripts/kit-build.sh && python3 tools/posters/grab.py   (half a minute; writes
tools/posters/art.json)"""
import json, os
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', '..', 'kit', 'out')
# name: (page, selector, which of them)
ART = {
    'baby': ('baby', '#first-art svg', 0), 'books': ('books-demo', '#goal .stack svg', 0), 'brief': ('brief-demo', '.mb-wx-main svg', 0), 'budget': ('budget', '.bg-start svg', 0),
    'calories': ('calories', '#ob-art svg', 0), 'fox': ('chores', '.ch-all>div svg', 0), 'bear': ('chores', '.ch-all>div svg', 1), 'rabbit': ('chores', '.ch-all>div svg', 2), 'owl': ('chores', '.ch-all>div svg', 3),
    'countdown': ('countdown', '.cd-empty svg', 0), 'flashcards': ('flashcards', '.fc-hero > svg', 0), 'focus': ('focus', '#plant svg', 0), 'golf': ('golf', '.gf-hello svg', 0),
    'habits': ('habits', '#first-art svg', 0), 'intervals': ('intervals', 'svg.iv-qart', 0), 'rad': ('journal', '.jn-fbtn svg', 0), 'good': ('journal', '.jn-fbtn svg', 1), 'meh': ('journal', '.jn-fbtn svg', 2),
    'bad': ('journal', '.jn-fbtn svg', 3), 'awful': ('journal', '.jn-fbtn svg', 4), 'week': ('meals', '.ml-empty svg', 0), 'plate': ('meals-demo', '.ml-meal .ph svg', 2), 'plate2': ('meals-demo', '.ml-meal .ph svg', 0),
    'calm': ('meditate-demo', '.md-card .pic svg', 1), 'dawn': ('meditate-demo', '.md-card .pic svg', 0), 'periods': ('periods', '.pd-art svg', 0), 'planner': ('planner', '.pl-empty svg', 0),
    'corn': ('pregnancy-demo', '.pg-hero-art svg', 0), 'peach': ('pregnancy', '.pg-first .art svg', 0), 'quit': ('quit', '#first-art svg', 0), 'night': ('quit-demo', '#hero > svg.sky', 0),
    'revision': ('revision', '#t-body svg, .rv-first svg', 0), 'road': ('running', '.rn-hero-pick svg.road', 0), 'medal': ('running', '.rn-plan svg', 0), 'savings': ('savings', '.ui-screen svg[viewBox="0 0 320 150"]', 0),
    'shopping': ('shopping', '.sp-empty svg', 0), 'skincare': ('skincare', '.ui-screen svg[viewBox="0 0 320 132"]', 0), 'moon': ('sleep', '.sl-ask svg.moon', 0), 'split': ('split', '.bl-first svg', 0),
    'coins': ('split-demo', '.bl-hero .art', 0), 'subs': ('subs', '.ui-screen svg[viewBox="0 0 150 104"]', 0), 'todo': ('todo', '.td-empty svg', 0), 'glass': ('water-demo', '#glass svg', 0),
    'weight': ('weight', '.wt-empty svg.art', 0), 'barbell': ('workouts-demo', '#week > svg', 0),
}
TAKE = """([q, n, name]) => {
  const e = document.querySelectorAll(q)[n]; if (!e) return null;
  const svg = e.tagName.toLowerCase() === 'svg' ? e : e.querySelector('svg'); if (!svg) return null;
  const P = ['fill', 'stroke', 'stroke-width', 'stroke-linecap', 'stroke-linejoin', 'stroke-dasharray', 'stroke-dashoffset', 'opacity', 'fill-opacity', 'stroke-opacity', 'fill-rule', 'stop-color', 'stop-opacity', 'font-family', 'font-size', 'font-weight', 'letter-spacing', 'text-anchor', 'transform', 'transform-origin', 'transform-box', 'display', 'mix-blend-mode'];
  const D = { 'stroke-width': '1px', 'stroke-linecap': 'butt', 'stroke-linejoin': 'miter', 'stroke-dasharray': 'none', 'stroke-dashoffset': '0px', opacity: '1', 'fill-opacity': '1', 'stroke-opacity': '1', 'fill-rule': 'nonzero', stroke: 'none', transform: 'none', 'transform-box': 'view-box', display: 'inline', 'text-anchor': 'start', 'letter-spacing': 'normal', 'mix-blend-mode': 'normal', 'stop-opacity': '1' };
  const r = svg.getBoundingClientRect(), box = svg.getAttribute('viewBox') || `0 0 ${r.width} ${r.height}`;
  const far = new Map();
  const copy = (a) => {
    const c = a.cloneNode(false), t = a.tagName.toLowerCase(), s = getComputedStyle(a);
    if (t === 'use') { const to = document.querySelector(a.getAttribute('href') || a.getAttribute('xlink:href')); if (to) { const g = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); if (to.getAttribute('viewBox')) g.setAttribute('viewBox', to.getAttribute('viewBox')); for (const k of to.childNodes) if (k.nodeType === 1) g.append(copy(k)); return g; } }
    let css = '';
    for (const p of P) { const v = s.getPropertyValue(p); if (!v || v === D[p]) continue; if (/^font|letter|text-anchor/.test(p) && t !== 'text' && t !== 'tspan') continue; if (p === 'transform-origin' && s.transform === 'none') continue; if (/^stop/.test(p) && t !== 'stop') continue; if (a === svg && !['fill', 'stroke', 'stroke-width', 'stroke-linecap', 'stroke-linejoin'].includes(p)) continue; if (p === 'fill' && t !== 'svg' && t !== 'g' && s.fill === 'rgb(0, 0, 0)' && !a.getAttribute('fill') && t === 'stop') continue; css += p + ':' + v.replace(/"/g, "'") + ';'; }
    for (const at of [...c.attributes]) if (/^(class|style|aria-|data-|role|width|height)/.test(at.name) && (a === svg || !/^(width|height)$/.test(at.name))) c.removeAttribute(at.name);
    c.setAttribute('style', css);
    for (const m of (css + c.outerHTML).matchAll(/url\\(["'&quot;]*[^#)]*#([\\w-]+)/g)) if (!svg.querySelector('#' + CSS.escape(m[1])) && !far.has(m[1])) { const d = document.getElementById(m[1]); if (d) far.set(m[1], d); }
    for (const k of a.childNodes) { if (k.nodeType === 1) c.append(copy(k)); else if (k.nodeType === 3 && k.nodeValue.trim()) c.append(k.nodeValue); }
    return c;
  };
  const c = copy(svg); c.setAttribute('viewBox', box); c.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  for (const d of far.values()) c.prepend(copy(d));
  let h = c.outerHTML.replace(/url\\((["']|&quot;)?[^#)]*#/g, 'url($1#');
  for (const m of new Set([...h.matchAll(/ id="([\\w-]+)"/g)].map((x) => x[1]))) h = h.replaceAll(` id="${m}"`, ` id="${name}-${m}"`).replace(new RegExp(`#${m}(?=["')&])`, 'g'), `#${name}-${m}`);
  return h;
}"""


def main():
    art = {}
    with sync_playwright() as pw:
        b = pw.chromium.launch(args=['--no-sandbox'])
        for name, (page, sel, n) in ART.items():
            p = b.new_page(viewport={'width': 402, 'height': 755}, reduced_motion='reduce', color_scheme='light')
            p.clock.install(time='2026-12-15T09:41:00')
            p.goto('file://' + os.path.abspath(os.path.join(OUT, page + '.html')))
            p.clock.run_for(2500)
            p.wait_for_timeout(120)
            got = p.evaluate(TAKE, [sel, n, name])
            if not got: print('NOT THERE', name, sel)
            else: art[name] = got
            p.close()
        b.close()
    json.dump(art, open(os.path.join(HERE, 'art.json'), 'w'), indent=0, ensure_ascii=False)
    print(len(art), 'drawings,', sum(map(len, art.values())) // 1024, 'KB')


if __name__ == '__main__':
    main()
