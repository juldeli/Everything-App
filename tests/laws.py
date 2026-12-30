#!/usr/bin/env python3
"""The laws of layout, tested three ways (21 December 2026; Julian's orders, section 7).

  python3 tests/laws.py sweep    every hand-made app, every tab, at two phone sizes, at rest and scrolled to the end:
                                 how many times each law is broken (the laws must pass on everything live)
  python3 tests/laws.py breaker  passing screens broken on purpose, one fault at a time: the checker must catch every one
  python3 tests/laws.py exam     every visual fault Julian has reported, rebuilt as a broken screen: caught cold?
  python3 tests/laws.py large    every tab of our own apps with the phone's text at 135%
  python3 tests/laws.py          all of them; exits 1 if any law is broken, any break or exam fault is missed

The checker is src/lib/laws.ts (lawsCheck) together with the older measured checks (src/lib/fussy.ts). A break that is
missed means the checker is fixed, not the screen.
"""
import json, os, re, sys
from datetime import datetime
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'kit', 'out')


def js_of(path, name):
    src = open(os.path.join(ROOT, path)).read()
    m = re.search(r'export const ' + name + r' = String\.raw`(.*?)`;\s*$', src, re.S | re.M)
    return m.group(1)


LAWS = js_of('src/lib/laws.ts', 'LAWS_JS')
FUSSY = js_of('src/lib/fussy.ts', 'FUSSY_JS')
CHECK = LAWS + '\n' + FUSSY + r'''
window.__check = function(root){var o=[];try{lawsCheck(root||null).forEach(function(f){o.push({law:f.law,at:f.at,say:f.say,focus:f.focus})})}catch(e){o.push({law:'error',at:String(e),say:String(e.stack||e)})}
try{fussyCheck(root||null).forEach(function(f){o.push({law:'fussy:'+f.id,at:f.say.slice(0,80),say:f.say})})}catch(e){}return o};
'''
SIZES = [(390, 784), (375, 667)]
CLOCK = datetime(2026, 12, 15, 12, 40)

# Allowed on purpose, with the reason (each line is a choice, not a way round a law).
ALLOW = {
    # the sleep app's breathing circle glows on purpose, as its leaders' do (allowed for the app walk too: tests/apps-allow.json)
    'sleep-demo|glow|#br-orb', 'sleep|glow|#br-orb',
    # the first tab's title is the app's own name, a small wordmark as Cal AI and Flo have; inside Everything it is hidden
    'calories-demo|title_size|tab 1', 'calories-demo|title_size|tab 2', 'periods-demo|title_size|tab 1', 'periods-demo|title_size|tab 2',
    # the first tab is a clock face or a picture with its own words on it, not a page with a heading (his yes, 25 December 2026)
    'intervals-demo|title_size|tab 1', 'intervals-demo|title_size|tab 2',
    'pregnancy-demo|title_left|tab 2', 'pregnancy-demo|title_top|tab 2', 'pregnancy-demo|title_size|tab 2',
}


def page_of(ctx, name, w, h):
    pg = ctx.new_page()
    pg.set_viewport_size({'width': w, 'height': h})
    pg.goto('file://' + os.path.join(OUT, name))
    pg.wait_for_timeout(700)
    pg.add_script_tag(content=CHECK)
    return pg


def settle(pg):
    pg.evaluate("""()=>{document.querySelectorAll('*').forEach(e=>{try{e.getAnimations().forEach(a=>{try{a.finish()}catch(x){}})}catch(x){}})}""")
    pg.wait_for_timeout(120)


def check(pg, root=None):
    settle(pg)
    return pg.evaluate('(r)=>window.__check(r?document.querySelector(r):null)', root)


def scroll_end(pg):
    pg.evaluate("""()=>{const m=document.elementFromPoint(innerWidth/2,innerHeight/2);const lay=(m&&m.closest('.ui-sheet.is-open,.ui-screen'))||document.body;
      [document.scrollingElement,...lay.querySelectorAll('*')].forEach(e=>{if(e&&e.scrollHeight-e.clientHeight>4&&(e===document.scrollingElement||/auto|scroll/.test(getComputedStyle(e).overflowY))){e.style.scrollBehavior='auto';e.scrollTop=e.scrollHeight;e.dispatchEvent(new Event('scroll'))}})}""")
    pg.wait_for_timeout(350)


def scroll_top(pg):
    pg.evaluate("""()=>{[document.scrollingElement,...document.querySelectorAll('*')].forEach(e=>{if(e&&e.scrollTop){e.style.scrollBehavior='auto';e.scrollTop=0;e.dispatchEvent(new Event('scroll'))}})}""")
    pg.wait_for_timeout(250)


def pages():
    names = sorted(f for f in os.listdir(OUT) if f.endswith('.html') and '-depth' not in f and '-plain' not in f)
    return names


# ---------------------------------------------------------------------------------------------------- sweep
# The segmented controls that can be seen: which, how many choices, and the one that is on.
SEGS = """()=>[...document.querySelectorAll('.ui-seg')].filter(s=>s.offsetWidth&&!s.closest('.ui-sheet,[hidden]')).map((s,i)=>{s.setAttribute('data-sweepseg',i);const b=[...s.querySelectorAll('button')];return [i,b.length,b.findIndex(x=>x.classList.contains('on'))]}).filter(x=>x[1]>1&&x[1]<6&&x[2]>=0)"""
def sweep(only=None):
    found = {}
    with sync_playwright() as p:
        b = p.chromium.launch()
        mine, of = [int(x) for x in os.environ.get('SHARE', '1-1').split('-')]  # a share of the pages, in the cloud (tests/part.sh)
        for name in pages()[mine - 1::of]:
            if only and not any(name.startswith(o) for o in only):
                continue
            for (w, h) in SIZES:
                ctx = b.new_context(device_scale_factor=1)
                ctx.clock.install(time=CLOCK)
                pg = page_of(ctx, name, w, h)
                tabs = pg.evaluate("""()=>[...document.querySelectorAll('.ui-tab')].filter(t=>t.offsetWidth).map((t,i)=>i)""") or [None]
                for ti in tabs:
                    if ti is not None:
                        pg.evaluate('(i)=>{const t=[...document.querySelectorAll(".ui-tab")].filter(t=>t.offsetWidth)[i];t&&t.click()}', ti)
                        pg.wait_for_timeout(400)  # timing: the letters grow, then the page settles
                    for where in ('rest', 'end'):
                        if where == 'end':
                            scroll_end(pg)
                        for f in check(pg):
                            if f['law'].startswith('fussy:'):
                                continue
                            k = (name.replace('.html', ''), f['law'], f['at'])
                            if f"{k[0]}|{k[1]}|{k[2]}" in ALLOW:
                                continue
                            found.setdefault(k, (f['say'], f'{w}x{h} tab {ti} {where}'))
                        scroll_top(pg)
                    # the other halves of a tab (22 December 2026): "Last 7 days" in the habits app was never opened, and its squares lay
                    # on the names. Every segmented control on the page is put on each of its choices, and then back.
                    segs = pg.evaluate(SEGS)
                    for si, n, was in segs:
                        for bi in [i for i in range(n) if i != was] + [was]:
                            pg.evaluate('([s,b])=>{const g=[...document.querySelectorAll("[data-sweepseg]")].find(x=>x.getAttribute("data-sweepseg")===String(s));const t=g&&g.querySelectorAll("button")[b];t&&t.click()}', [si, bi])
                            pg.wait_for_timeout(260)
                            if bi == was:
                                continue
                            for f in check(pg):
                                k = (name.replace('.html', ''), f['law'], f['at'])
                                if f['law'].startswith('fussy:') or f"{k[0]}|{k[1]}|{k[2]}" in ALLOW:
                                    continue
                                found.setdefault(k, (f['say'], f'{w}x{h} tab {ti} choice {bi + 1} of {n}'))
                ctx.close()
        b.close()
    by = {}
    for (app, law, at), (say, where) in sorted(found.items()):
        by.setdefault(law, []).append((app, at, where, say))
    total = sum(len(v) for v in by.values())
    print(f'SWEEP {total} laws broken')
    for law, v in sorted(by.items(), key=lambda x: -len(x[1])):
        print(f'  {law}: {len(v)}')
        for app, at, where, say in v[:400]:
            print(f'    {app} [{where}] {at}')
    json.dump({f'{a}|{l}|{t}': s for (a, l, t), (s, w) in found.items()}, open('/tmp/laws-sweep.json', 'w'), indent=1)
    return total


# ---------------------------------------------------------------------------------------------------- breaker
# Each break is a pair run on a passing screen: a small, correct piece put at the top of the page (it must add no fault,
# or the checker raises false alarms), then the same piece with one thing broken (it must add a fault).
# F(html, css) puts the piece in, 20 points in from both sides, as the first thing on the scrolling page.
H = r"""
function lay(){const m=document.elementFromPoint(innerWidth/2,innerHeight/2);return (m&&m.closest('.ui-screen'))||document.body}
function host(){const l=lay();return [...l.querySelectorAll('*')].find(e=>/auto|scroll/.test(getComputedStyle(e).overflowY)&&e.offsetHeight>200)||l}
function F(html,css){let h=host();while(h.children.length===1&&h.firstElementChild.children.length)h=h.firstElementChild;if(h.children.length<=2&&h.firstElementChild&&h.firstElementChild.children.length>2)h=h.firstElementChild;const t=[...lay().querySelectorAll('h1,h2,.ui-largetitle')].find(e=>e.offsetWidth>2&&e.getBoundingClientRect().left>0&&e.getBoundingClientRect().left<80);const side=t?Math.round(t.getBoundingClientRect().left):20;const d=document.createElement('div');d.id='brk';d.setAttribute('data-rd-off','');d.style.cssText='margin:16px '+side+'px;position:relative;'+(css||'');d.innerHTML=html;h.insertBefore(d,h.firstElementChild?h.firstElementChild.nextSibling:null);host().scrollTop=0;const r=d.getBoundingClientRect();if(r.top>innerHeight-200){d.remove();h.insertBefore(d,h.firstElementChild)}return d}
"""
CARD = 'background:#fff;border-radius:16px;padding:16px;box-shadow:0 1px 3px rgba(0,0,0,.12);color:#1d1d1f;font:500 16px/1.3 system-ui'
BTN = 'height:44px;padding:0 18px;border-radius:22px;border:0;background:#1d6b4f;color:#fff;font:600 16px/1 system-ui'
CHIP = 'flex:none;height:36px;padding:0 14px;border-radius:18px;border:0;background:#e7ece9;color:#1d1d1f;font:600 15px/1 system-ui'
TXT = 'font:500 16px/1.35 system-ui;color:#1d1d1f;margin:0'


def f(html, css=''):
    return 'F(' + json.dumps(html) + ',' + json.dumps(css) + ')'


def cards(n, css2=''):
    return ''.join(f'<div style="{CARD};margin-top:{0 if i == 0 else 12}px;{css2 if i == 1 else ""}">Card {i + 1} with words</div>' for i in range(n))


# Words in a box that is a little wider or narrower than they are, by less than the browser's own whole numbers show.
NEAR = "function near(d){" + f(f'<div data-fit-off><b id="near" style="display:inline-block;font:600 16px/1.35 system-ui;color:#1d1d1f;white-space:nowrap">Porridge with banana and honey</b></div>') + ";const e=document.getElementById('near');e.style.cssText+=';overflow:hidden;text-overflow:ellipsis;width:'+(e.getBoundingClientRect().width+d)+'px'};"


ONLY_BREAK = os.environ.get('BREAK', '')  # one kind of break by its words, while a law is being written
BREAKS = [
    ('words touch the disc beside them', f('<div style="display:flex;align-items:center;gap:12px"><span style="width:24px;display:grid;place-items:center"><span style="width:24px;height:24px;border-radius:50%;background:#8a4b2a"></span></span><span style="font:400 17px/22px system-ui">Morning walk</span></div>'), f('<div style="display:flex;align-items:center;gap:12px"><span style="width:24px;display:grid;place-items:center"><span style="width:46px;height:46px;border-radius:50%;background:#8a4b2a"></span></span><span style="font:400 17px/22px system-ui">Morning walk</span></div>')),
    ('words that run on under the arrow beside them', *[f(f'<div style="display:flex;align-items:center"><h2 style="flex:1;min-width:0;margin:0;white-space:nowrap;font:700 {z}px/1.2 system-ui;color:#1d1d1f">December 2026</h2>' + ''.join(f'<button aria-label="{t}" style="flex:none;width:44px;height:44px;border:0;background:none;color:#1d1d1f"><svg width="24" height="24" viewBox="0 0 24 24"><path d="M14 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="2"/></svg></button>' for t in ['Back a month', 'On a month', 'People']) + '</div>') for z in (20, 38)]),
    ('button on the left edge', f(f'<button style="{BTN}">Save it</button>'), f(f'<button style="{BTN};margin-left:-18px">Save it</button>')),
    ('button on the right edge', f(f'<div style="display:flex;justify-content:flex-end"><button style="{BTN}">Save it</button></div>'), f(f'<div style="display:flex;justify-content:flex-end"><button style="{BTN};margin-right:-18px">Save it</button></div>')),
    ('chip row that scrolls, starting at the edge', f('<div style="display:flex;gap:8px;overflow-x:auto;margin:0 -20px;padding:0 20px">' + ''.join(f'<button style="{CHIP}">{t}</button>' for t in ['All', 'Morning', 'Afternoon', 'Evening', 'Any time', 'Weekend'])+'</div>'), f('<div style="display:flex;gap:8px;overflow-x:auto;margin:0 -20px;padding:0">' + ''.join(f'<button style="{CHIP}">{t}</button>' for t in ['All', 'Morning', 'Afternoon', 'Evening', 'Any time', 'Weekend'])+'</div>')),
    ('two cards overlap', f(cards(3)), f(cards(3, 'margin-top:-24px!important'))),
    ('two rounded cards touch', f(cards(3)), f(cards(3, 'margin-top:1px!important'))),
    ('a title cut off by its box', f(f'<h2 style="font:700 22px/1.2 system-ui;margin:0">Weekly plan</h2>'), f(f'<h2 style="font:700 22px/1.2 system-ui;margin:0;width:70px;overflow:hidden;white-space:nowrap">Weekly plan</h2>')),
    ('a title cut short with dots', f(f'<h2 style="font:700 22px/1.2 system-ui;margin:0">Weekly plan</h2>'), f(f'<h2 style="font:700 22px/1.2 system-ui;margin:0;width:90px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis">Weekly plan</h2>')),
    ('words running off the side of their card', f(f'<div style="{CARD};overflow:hidden">Words in a card</div>'), f(f'<div style="{CARD};overflow:hidden;white-space:nowrap">Words that run right off the side of the card and out</div>')),
    ('one word alone on the last line of a heading', f(f'<h2 style="font:700 22px/1.25 system-ui;margin:0;width:240px;text-wrap:balance">Your plan for the week is ready to start</h2>'), f(f'<h2 style="font:700 22px/1.25 system-ui;margin:0;width:236px;text-wrap:wrap">Your plan for the week is ready to go now</h2>')),
    ('one thing in a row knocked off the line', f('<div style="display:flex;gap:12px;align-items:center">' + ''.join(f'<span style="{TXT}">{t}</span>' for t in ['Kcal', 'Protein', 'Carbs']) + '</div>'), f('<div style="display:flex;gap:12px;align-items:flex-start">' + ''.join(f'<span style="{TXT};{"margin-top:9px" if i == 1 else ""}">{t}</span>' for i, t in enumerate(['Kcal', 'Protein', 'Carbs'])) + '</div>')),
    ('a button too small to tap', f(f'<button aria-label="Close" style="width:44px;height:44px;border-radius:22px;border:0;background:#e7ece9"></button>'), f(f'<button aria-label="Close" style="width:18px;height:18px;border-radius:9px;border:0;background:#e7ece9"></button>')),
    ('two small buttons crowded together', f('<div style="display:flex;gap:16px">' + ''.join(f'<button aria-label="b{i}" style="width:32px;height:32px;border-radius:16px;border:0;background:#e7ece9"></button>' for i in range(2)) + '</div>'), f('<div style="display:flex;gap:2px">' + ''.join(f'<button aria-label="b{i}" style="width:32px;height:32px;border-radius:16px;border:0;background:#e7ece9"></button>' for i in range(2)) + '</div>')),
    ('words too faint to read', f(f'<p style="{TXT}">Your notes for today</p>'), f(f'<p style="{TXT};color:#b8bcbc">Your notes for today</p>')),
    ('a stretched phone', f('<div data-phone style="width:80px;aspect-ratio:71.5/149.6;border-radius:16px;background:#111"></div>'), f('<div data-phone style="width:80px;height:240px;border-radius:16px;background:#111"></div>')),
    ('a squashed phone', f('<div data-phone style="width:80px;aspect-ratio:71.5/149.6;border-radius:16px;background:#111"></div>'), f('<div data-phone style="width:120px;height:120px;border-radius:16px;background:#111"></div>')),
    ('words touching the inside of their card', f(f'<div style="{CARD}">Notes for today</div>'), f(f'<div style="{CARD};padding:16px 2px">Notes for today</div>')),
    ('a card shoved off the side', f(f'<div style="{CARD}">A card</div>'), f(f'<div style="{CARD};transform:translateX(60px)">A card</div>')),
    ('words on top of words', f(f'<p style="{TXT}">First line of words</p><p style="{TXT};margin-top:8px">Second line of words</p>'), f(f'<p style="{TXT}">First line of words</p><p style="{TXT};margin-top:-14px">Second line of words</p>')),
    ('words covered by a box', f(f'<p style="{TXT}">Words to read here</p><div style="width:60px;height:20px;background:#e33;margin-top:8px"></div>'), f(f'<p style="{TXT}">Words to read here</p><div style="position:absolute;left:30px;top:0;width:60px;height:22px;background:#e33"></div>')),
    ('words hidden whole by a blank shape', f(f'<p style="{TXT}">Words to read here</p><div style="width:60px;height:20px;background:#e33;margin-top:8px"></div>'), f(f'<p style="{TXT}">Words to read here</p><div style="position:absolute;left:-4px;top:-4px;width:240px;height:40px;background:#e33"></div>')),
    ('words that run across a drawing behind them', *[f(f'<div style="position:relative;height:60px"><svg viewBox="0 0 60 60" style="position:absolute;left:{x}px;top:0;width:60px;height:60px"><path d="M4 4h50l-4 50H8z" fill="#c9374f"/></svg><span style="position:absolute;left:0;top:20px;{TXT}">days to go until Christmas</span></div>') for x in (260, 150)]),
    ('a shape that ignores taps lying over words', f(f'<div style="position:relative;height:60px"><div style="position:absolute;left:0;top:0;width:120px;height:60px;background:#7cc"></div><span style="position:absolute;left:12px;top:18px;pointer-events:none;{TXT}">Goal</span></div>'), f(f'<div style="position:relative;height:60px"><span style="position:absolute;left:12px;top:18px;{TXT}">Goal</span><div style="position:absolute;left:0;top:0;width:120px;height:60px;background:#7cc;pointer-events:none"></div></div>')),
    ('squares to tap lying over the end of a name', f(f'<div style="position:relative;height:44px"><span style="position:absolute;left:0;top:10px;{TXT}">Drink more water</span><button aria-label="Monday" style="position:absolute;left:180px;top:0;width:44px;height:44px;border:0;border-radius:11px;background:#cfe3da"></button></div>'), f(f'<div style="position:relative;height:44px"><span style="position:absolute;left:0;top:10px;{TXT}">Drink more water</span><button aria-label="Monday" style="position:absolute;left:104px;top:0;width:44px;height:44px;border:0;border-radius:11px;background:#cfe3da"></button></div>')),
    ('words that end in dots by less than a point', NEAR + "near(0.6)", NEAR + "near(-0.3)"),
    ('words too small', f(f'<p style="{TXT}">Small print</p>'), f(f'<p style="{TXT};font-size:8px">Small print</p>')),
    ('uneven gaps between like things', f('<div style="display:flex;gap:8px">' + ''.join(f'<button style="{CHIP}">{t}</button>' for t in ['One', 'Two', 'Three', 'Four']) + '</div>'), f('<div style="display:flex;gap:8px">' + ''.join(f'<button style="{CHIP};{"margin-left:18px" if i == 2 else ""}">{t}</button>' for i, t in enumerate(['One', 'Two', 'Three', 'Four'])) + '</div>')),
    ('a coloured glow under a button', f(f'<button style="{BTN};box-shadow:0 4px 12px rgba(0,0,0,.18)">Start</button>'), f(f'<button style="{BTN};box-shadow:0 8px 24px rgba(40,200,120,.75)">Start</button>')),
    ('a shadow cut off flat', f(f'<div style="padding:16px 0;margin:-16px 0"><div style="{CARD};box-shadow:0 8px 20px rgba(0,0,0,.3)">A box</div></div>'), f(f'<div style="overflow:hidden"><div style="{CARD};box-shadow:0 8px 20px rgba(0,0,0,.3)">A box</div></div>')),
    ('two things share an id', f('<p id="brk1" style="' + TXT + '">One</p><p id="brk2" style="' + TXT + '">Two</p>'), f('<p id="brk1" style="' + TXT + '">One</p><p id="brk1" style="' + TXT + '">Two</p>')),
    ('words nearly on the edge of the page', f(f'<p style="{TXT}">Words on the page</p>'), f(f'<p style="{TXT};margin-left:-14px">Words on the page</p>')),
    ('a label pushed onto two lines', f(f'<button style="{BTN}">Start now</button>'), f(f'<button style="{BTN};width:70px;padding:0 4px;line-height:1.1">Start now</button>')),
    ('words with no room in their pill', f(f'<button style="{CHIP}">Morning</button>'), f(f'<button style="{CHIP};padding:0 2px">Morning</button>')),
    ('a card four points in from the others', f(cards(3)), f(cards(3, 'margin-left:4px'))),
    ('a corner button not square to the corner', "F('<p>x</p>');document.body.insertAdjacentHTML('beforeend','<button aria-label=\"close\" style=\"position:fixed;top:16px;right:16px;width:40px;height:40px;border-radius:20px;border:0;background:#eee;z-index:50\"></button>')", "F('<p>x</p>');document.body.insertAdjacentHTML('beforeend','<button aria-label=\"close\" style=\"position:fixed;top:6px;right:30px;width:40px;height:40px;border-radius:20px;border:0;background:#eee;z-index:50\"></button>')"),
    ('an icon off centre in its round button', f('<button aria-label="add" style="width:44px;height:44px;border-radius:22px;background:#1d6b4f;border:0;display:grid;place-items:center"><svg width="20" height="20" viewBox="0 0 20 20"><path d="M10 3v14M3 10h14" stroke="#fff" stroke-width="2"/></svg></button>'), f('<button aria-label="add" style="width:44px;height:44px;border-radius:22px;background:#1d6b4f;border:0;display:grid;place-items:center"><svg width="20" height="20" viewBox="0 0 20 20" style="position:relative;left:7px"><path d="M10 3v14M3 10h14" stroke="#fff" stroke-width="2"/></svg></button>')),
    ('a row of labels not on one line', f('<div style="display:flex;gap:8px">' + ''.join(f'<div style="flex:1;text-align:center;{TXT}">{t}</div>' for t in ['This week', 'Best run', 'All time']) + '</div>'), f('<div style="display:flex;gap:8px">' + ''.join(f'<div style="flex:1;text-align:center;{TXT};{"width:40px;flex:none" if i == 1 else ""}">{t}</div>' for i, t in enumerate(['This week', 'Best run', 'All time'])) + '</div>')),
    ('a card title crowded by a picture beside it', f(f'<div style="{CARD};display:flex;gap:16px;align-items:center"><b style="font:700 18px/1.2 system-ui">Plan</b><div style="width:80px;height:60px;border-radius:12px;background:#333;margin-left:auto"></div></div>'), f(f'<div style="{CARD};display:flex;gap:16px;align-items:center;position:relative"><b style="font:700 18px/1.2 system-ui">Plan the week</b><div style="position:absolute;left:40px;top:10px;width:160px;height:60px;border-radius:12px;background:#333"></div></div>')),
]


# A screen to break needs a plain page behind the piece: the calorie app's top is a photograph since 25 December, with fruit that lies over
# whatever is put there, so the books app stands in for it. The calorie app itself is measured by the sweep.
def breaker(bases=('weight-demo.html', 'books-demo.html', 'journal-demo.html')):
    total = caught = 0
    missed, alarms = [], []
    seen_by = {}
    with sync_playwright() as p:
        b = p.chromium.launch()
        for base in bases:
            ctx = b.new_context()
            ctx.clock.install(time=CLOCK)
            pg = page_of(ctx, base, 390, 784)
            before = {(f['law'], f['at']) for f in check(pg)}
            pg.close()
            for label, good, bad in BREAKS:
                if ONLY_BREAK not in label:
                    continue
                res = {}
                for kind, js in (('good', good), ('bad', bad)):
                    pg = page_of(ctx, base, 390, 784)
                    try:
                        pg.evaluate('()=>{window.__lawsFocus="#brk";' + H + js + '}')
                    except Exception as e:
                        res[kind] = None
                        pg.close()
                        continue
                    pg.wait_for_timeout(120)
                    fs = check(pg)
                    res[kind] = fs
                    pg.close()
                total += 1
                g, bd = res.get('good'), res.get('bad')
                if g is None or bd is None:
                    missed.append((base, label, 'could not build'))
                    continue
                gk = {(f['law'], f['at']) for f in g}
                fa = sorted({f['law'] + ':' + f['at'] for f in g if f.get('focus')})
                if fa:
                    alarms.append((base, label, fa[:3]))
                hit = sorted({f['law'] + ':' + f['at'] for f in bd if f.get('focus') or (f['law'], f['at']) not in gk} - set(fa))
                hit = [h for h in hit if not h.startswith('error')]
                if hit:
                    caught += 1
                    seen_by.setdefault(label, set()).update(h.split(':')[0] for h in hit)
                else:
                    missed.append((base, label, ''))
            ctx.close()
        b.close()
    print(f'BREAKER caught {caught} of {total} ({len(BREAKS)} kinds of break on {len(bases)} screens); false alarms on the correct pieces: {len(alarms)}')
    for m in missed:
        print('  MISSED', *m)
    for a in alarms:
        print('  FALSE ALARM', *a)
    for k, v in seen_by.items():
        print(f'  {k}: {", ".join(sorted(v))}')
    return caught, total, missed + alarms


# ---------------------------------------------------------------------------------------------------- exam
# Every visual fault Julian has reported, rebuilt on a passing screen. None of these has a check written for it alone.
SCR = "function scr(){const m=document.elementFromPoint(innerWidth/2,innerHeight/2);return (m&&m.closest('.ui-screen'))||document.body};function main(){const s=scr();return [...s.querySelectorAll('*')].find(e=>/auto|scroll/.test(getComputedStyle(e).overflowY)&&e.offsetHeight>200)||s};"
EXAM = [
    ('to-do: the quick-add title box collapsed to a sliver of its hint (fresh-eyes review, 21 Dec)', 'todo-demo.html', "const t=document.createElement('textarea');t.placeholder='Call Mum tomorrow at 5pm';t.rows=1;t.style.cssText='display:block;width:300px;height:9px;min-height:0;font:600 18px/24px sans-serif;border:0;padding:0;margin:10px 20px;overflow:hidden;resize:none';main().prepend(t)"),
    ('habit tracker: the chosen day in the week rings, dark grey on its green disc (fresh-eyes review, 21 Dec)', 'calories-demo.html', "const i=document.querySelector('.ui-wday.sel .ui-wring i');i.setAttribute('data-rd-off','');i.style.color='#3d4a44'"),
    ('habit tracker: "All" chip touching the left edge (21 Dec)', 'habits-demo.html', "const r=document.querySelector('.ui-chips.scroll');r.style.paddingLeft='0';r.style.paddingInlineStart='0';r.scrollLeft=0"),
    ('journal: a line running through the raised + (19 Dec)', 'journal-demo.html', "const t=scr().querySelector('.ui-tabbar');const p=[...t.querySelectorAll('.ui-tab')].find(x=>getComputedStyle(x).transform!=='none'||x.getBoundingClientRect().top<t.getBoundingClientRect().top)||t.querySelectorAll('.ui-tab')[2];[...t.querySelectorAll('.ui-tab')].forEach(x=>x.style.zIndex='auto');t.style.isolation='auto';const s=document.createElement('style');s.textContent='.ui-tabbar::before{z-index:3!important}.ui-tab{z-index:auto!important}';document.head.appendChild(s)"),
    ('journal: tab icons further apart at the ends than in the middle (18 Dec)', 'journal-demo.html', "const t=[...scr().querySelectorAll('.ui-tabbar .ui-tab')];t.forEach((x,i)=>{x.style.flex='none';x.style.width=(i===2?40:72)+'px'});scr().querySelector('.ui-tabbar').style.justifyContent='space-between'"),
    ('journal: a green glow under the + (18 Dec)', 'journal-demo.html', "const p=[...scr().querySelectorAll('.ui-tabbar .ui-tab, .ui-fab, .ui-tabadd')].pop();(p.querySelector('span,div,svg')||p).style.boxShadow='0 8px 22px rgba(30,170,110,.7)';p.style.boxShadow='0 8px 22px rgba(30,170,110,.7)'"),
    ('paywall: a stretched, too-long phone (20 Dec)', 'calories-demo.html', "const d=document.createElement('div');d.setAttribute('data-phone','');d.style.cssText='width:120px;height:330px;margin:10px 20px;background:#111;border-radius:22px';main().prepend(d)"),
    ('library: a title crowded by the phone beside it (20 Dec)', 'habits-demo.html', "const c=document.querySelector('.hb-top');const ph=document.createElement('div');ph.style.cssText='position:absolute;right:16px;top:12px;width:170px;height:120px;background:#111;border-radius:18px;z-index:4';c.style.position='relative';c.appendChild(ph)"),
    ('cards: words that end in dots ("Shopping list, a…", 14 Dec)', 'calories-demo.html', "const t=[...scr().querySelectorAll('p,span,div')].find(e=>[...e.childNodes].some(n=>n.nodeType===3&&n.nodeValue.trim().length>8)&&e.offsetWidth>120);t.style.maxWidth='60px';t.style.overflow='hidden';t.style.whiteSpace='nowrap';t.style.textOverflow='ellipsis';t.style.display='block'"),
    ('Make another: a lopsided two-line title, one word alone (20 Dec)', 'habits-demo.html', "const h=scr().querySelector('.ui-largetitle,h1');h.textContent='Shopping list for the whole week';h.style.textWrap='wrap';h.style.fontSize='30px';h.style.whiteSpace='normal';h.style.display='block';const tn=h.firstChild,v=tn.nodeValue;for(let w=340;w>120;w-=4){h.style.width=w+'px';const i=v.lastIndexOf(' ')+1,g=document.createRange();g.setStart(tn,i);g.setEnd(tn,v.length);const g2=document.createRange();g2.setStart(tn,v.lastIndexOf(' ',i-2)+1);g2.setEnd(tn,i-1);if(Math.abs(g.getBoundingClientRect().top-g2.getBoundingClientRect().top)>2)break}"),
    ('first screen: squashed example picture (19 Dec)', 'calories-demo.html', "const d=document.createElement('div');d.setAttribute('data-phone','');d.style.cssText='width:200px;height:160px;margin:10px 20px;background:#222;border-radius:20px';main().prepend(d)"),
    ('urge log: the number pushed off the centre of its ring by a drawing (13 Dec)', 'calories-demo.html', "const r=document.querySelector('#hero-n');r.style.position='relative';r.style.top='24px'"),
    ('urge log: breathing circle grown over the words above and below it (14 Dec)', 'habits-demo.html', "const h=document.querySelector('.ui-screen h2, .ui-screen .ui-title2, .ui-screen .ui-headline, .ui-screen .ui-title3');const c=document.createElement('div');c.style.cssText='width:120px;height:120px;border-radius:60px;background:#7cc;margin:-30px auto;transform:scale(1.4);position:relative;z-index:2';h.parentElement.insertBefore(c,h.nextSibling)"),
    ('bar above an app: Home closer to the top than the side (13 Dec)', 'habits-demo.html', "const b=document.createElement('button');b.setAttribute('aria-label','Home');b.style.cssText='position:fixed;top:4px;left:24px;width:36px;height:36px;border-radius:18px;border:0;background:#eee;z-index:60';document.body.appendChild(b)"),
    ('Christmas app: the "All" chip squashed and cut at its left and top (16 Dec)', 'journal-demo.html', "const c=document.createElement('div');c.style.cssText='display:flex;gap:8px;overflow:hidden;margin:8px 20px;height:26px';['All','Still to buy','Bought'].forEach(t=>{const b=document.createElement('button');b.className='ui-chip';b.textContent=t;b.style.cssText='flex:1 1 0;min-width:0;white-space:normal';c.appendChild(b)});c.firstChild.style.marginLeft='-10px';c.firstChild.style.marginTop='-6px';main().prepend(c)"),
    ('to-do: the Add task row under the floating + (21 Dec)', 'todo-demo.html', "const f=document.querySelector('.ui-fab');const r=f.getBoundingClientRect();const b=document.createElement('button');b.textContent='Add task';b.style.cssText='position:fixed;z-index:1;left:'+(r.left-90)+'px;top:'+(r.top+6)+'px;width:140px;height:44px;border-radius:12px;border:0;background:#f2f2f2'; document.body.appendChild(b)"),
    ('kit cards: words drawn on top of words (13 Dec)', 'calories-demo.html', "const h=document.querySelector('.ui-screen h1,.ui-screen .ui-largetitle,.ui-screen h2');const t=document.createElement('div');t.textContent='Day 1, in progress';t.style.cssText='position:absolute;z-index:5;font-size:16px;left:'+(h.getBoundingClientRect().left+10)+'px;top:'+(h.getBoundingClientRect().top+8+scrollY)+'px';document.body.appendChild(t)"),
    ('library: words at the very edge of a card ("Shopping / list" lopsided, 20 Dec)', 'habits-demo.html', "const c=[...document.querySelectorAll('.ui-screen *')].find(e=>e.offsetWidth>300&&e.offsetHeight>100&&getComputedStyle(e).backgroundColor!=='rgba(0, 0, 0, 0)');c.style.paddingLeft='2px';c.style.paddingRight='2px';const t=document.createElement('div');t.style.fontSize='18px';t.textContent='Shopping list';c.prepend(t)"),
    ('to-do: past days in the week strip faded below reading (18 Dec)', 'meals-demo.html', "[...document.querySelectorAll('.ui-screen *')].filter(e=>[...e.childNodes].some(n=>n.nodeType===3&&/^\\d{1,2}$/.test(n.nodeValue.trim()))).slice(0,3).forEach(e=>e.style.color='rgba(120,120,120,.35)')"),
    ('settings: a second settings button beside the gear (16 Dec)', 'habits-demo.html', "const g=[...document.querySelectorAll('button')].find(b=>/setting/i.test(b.getAttribute('aria-label')||b.textContent));const b=g.cloneNode(true);b.style.marginLeft='-30px';g.parentElement.appendChild(b)"),
    ('focus: a tap target too small to hit (15 Dec)', 'focus-demo.html', "const b=[...document.querySelectorAll('.ui-screen button')].find(x=>x.offsetWidth>30);b.style.cssText+=';width:20px!important;height:20px!important;min-width:0!important;min-height:0!important;padding:0!important;overflow:hidden'"),
    ('chores: names not on the margin (18 Dec)', 'chores-demo.html', "const t=[...document.querySelectorAll('.ui-screen *')].find(e=>[...e.childNodes].some(n=>n.nodeType===3&&n.nodeValue.trim().length>2)&&e.getBoundingClientRect().left<40&&e.getBoundingClientRect().left>10);t.style.position='relative';t.style.left=(6-t.getBoundingClientRect().left)+'px'"),
]


def exam():
    caught = 0
    missed = []
    with sync_playwright() as p:
        b = p.chromium.launch()
        for label, base, js in EXAM:
            ctx = b.new_context()
            ctx.clock.install(time=CLOCK)
            pg = page_of(ctx, base, 390, 784)
            before = {(f['law'], f['at']) for f in check(pg)}
            pg.close()
            pg = page_of(ctx, base, 390, 784)
            try:
                pg.evaluate('()=>{' + SCR + js + '}')
            except Exception as e:
                missed.append((label, 'could not rebuild: ' + str(e).splitlines()[0][:90]))
                ctx.close()
                continue
            pg.wait_for_timeout(200)
            fs = check(pg)
            new = [f for f in fs if (f['law'], f['at']) not in before and f['law'] != 'error']
            if new:
                caught += 1
                print(f'  caught: {label}  <- {", ".join(sorted({f["law"] for f in new}))}')
            else:
                missed.append((label, ''))
            ctx.close()
        b.close()
    print(f'EXAM caught {caught} of {len(EXAM)}')
    for m in missed:
        print('  MISSED', *m)
    return caught, len(EXAM), missed


# ---------------------------------------------------------------------------------------------------- sameness (laws 15 and 16)
SAME = js_of('src/lib/laws.ts', 'SAME_JS')
STYLES = 14  # the calorie app's own count, measured 22 December (all tabs, with example content)
# Apps that had more than that when the law was written: they may lose styles, never gain any.
BASE = json.load(open(os.path.join(ROOT, 'tests/styles-base.json')))
# A redrawn app (kit/models/*-draw.html) may have as many as the app it is a new drawing of, and no more.
most_of = lambda app: max(STYLES, BASE.get(app.removesuffix('-draw'), 0))


def same_app(pg, plant=None, most=STYLES):
    pg.add_script_tag(content=SAME)
    if plant:
        pg.evaluate('()=>{' + plant + '}')
    n = pg.evaluate("()=>[...document.querySelectorAll('.ui-tab')].filter(t=>t.offsetWidth).length") or 0
    tabs = []
    for i in range(max(n, 1)):
        if n:
            pg.evaluate('(i)=>{const t=[...document.querySelectorAll(".ui-tab")].filter(t=>t.offsetWidth)[i];t&&t.click()}', i)
            pg.wait_for_timeout(450)
            if plant:
                pg.evaluate('()=>{' + plant + '}')
        settle(pg)
        tabs.append({'tab': f'tab {i}', 'm': pg.evaluate('()=>sameMeasure()')})
    return pg.evaluate('([t,s])=>sameJudge(t,s)', [tabs, most])


def sameness(only=None):
    bad = 0
    counts = {}
    with sync_playwright() as p:
        b = p.chromium.launch()
        for name in pages():
            if not name.endswith('-demo.html') or (only and not any(name.startswith(o) for o in only)):
                continue
            ctx = b.new_context(device_scale_factor=1)
            ctx.clock.install(time=CLOCK)
            pg = page_of(ctx, name, 390, 784)
            r = same_app(pg, most=most_of(name.replace('-demo.html', '')))
            counts[name] = r['styles']
            for f in r['faults']:
                if f"{name.replace('.html', '')}|{f['law']}|{f['at']}" in ALLOW:
                    continue
                bad += 1
                print(f'  {name} {f["law"]} [{f["at"]}] {f["say"]}')
            ctx.close()
        # the breaker for these two laws: a title moved on one tab, and five more text styles, each must be caught
        for label, plant, law in [
            ('a title 6 points in on one tab', "const t=[...document.querySelectorAll('h1,.ui-largetitle')].filter(e=>e.offsetWidth&&e.getBoundingClientRect().top<200&&!e.dataset.brk);const tabs=[...document.querySelectorAll('.ui-tab')].filter(t=>t.offsetWidth);if(tabs[1]&&tabs[1].classList.contains('on'))t.forEach(e=>{e.dataset.brk=1;e.style.marginLeft='6px'})", 'title_left'),
            ('five more text styles', "if(!document.getElementById('brk5')){const l=document.elementFromPoint(innerWidth/2,innerHeight/2).closest('.ui-screen')||document.body;const d=document.createElement('div');d.id='brk5';d.innerHTML=[9.5,14.5,19,23,25].map(s=>'<p style=\"font:500 '+s+'px system-ui;margin:4px 16px\">Odd size '+s+'</p>').join('');l.prepend(d)}", 'text_styles'),
        ]:
            ctx = b.new_context(device_scale_factor=1)
            ctx.clock.install(time=CLOCK)
            pg = page_of(ctx, 'calories-demo.html', 390, 784)
            r = same_app(pg, plant)
            hit = any(f['law'] == law for f in r['faults'])
            print(f'  breaker: {label}: {"caught" if hit else "MISSED"}')
            if not hit:
                bad += 1
            ctx.close()
        b.close()
    print('SAMENESS text styles per app:', ', '.join(f'{k.replace("-demo.html", "")} {v}' for k, v in sorted(counts.items(), key=lambda x: -x[1])))
    print(f'SAMENESS {bad} broken')
    return bad


# ---------------------------------------------------------------------------------------------------- the phone's larger text
HARD = ('cut_off', 'covered_words', 'words_on_words', 'label_wrap', 'dots')


def large(only=None):
    """Every tab of our own apps with the phone's text at 135%, the last of its ordinary sizes (F10, 29 December 2026): nothing is cut, covered or
    run into its neighbour that is not at the usual size. Lines may break sooner: that is what larger text is for."""
    import subprocess
    grow = subprocess.run(['node', 'scripts/big-text.mjs'], cwd=ROOT, capture_output=True, text=True, check=True).stdout
    bad = 0
    with sync_playwright() as p:
        b = p.chromium.launch()
        for name in [n for n in pages() if n.endswith('-demo.html') and (not only or any(n.startswith(o) for o in only))]:
            seen = {}
            for size in (100, 135):
                ctx = b.new_context(is_mobile=True, has_touch=True, viewport={'width': 375, 'height': 667})
                ctx.clock.install(time=CLOCK)
                ctx.add_init_script(grow + f";addEventListener('DOMContentLoaded',()=>bigText({size}))")
                pg = page_of(ctx, name, 375, 667)
                for i in range(max(1, pg.evaluate('document.querySelectorAll(".ui-screen:not([hidden]) .ui-tab, body > .ui-tabbar .ui-tab").length') and 5)):
                    if not pg.evaluate("""(i)=>{const t=[...document.querySelectorAll('.ui-tab')].filter(t=>t.offsetWidth&&!t.closest('.ui-sheet'))[i];if(!t||document.querySelector('.ui-sheet.is-open'))return !i;t.click();return true}""", i):
                        break
                    pg.wait_for_timeout(400)  # timing: the letters grow, then the page settles
                    for f in check(pg):
                        # (a first tab's title is the app's own name there, hidden inside Everything)
                        if f['law'] in HARD and not (f['law'] == 'cut_off' and f['at'] == 'Calories'):
                            seen.setdefault(size, {})[(f['law'], f['at'], i + 1)] = f['say']
                    over = pg.evaluate("""()=>[...document.querySelectorAll('body *')].filter(e=>e.offsetWidth&&[...e.childNodes].some(n=>n.nodeType===3&&n.data.trim())&&!e.closest('.ui-sheet,[hidden],.ui-hscroll')).filter(e=>{const r=document.createRange();r.selectNodeContents(e);const q=r.getBoundingClientRect();if(q.top>innerHeight||q.bottom<0||!(q.width>0)||(q.left>=0&&q.right<=innerWidth+1))return false;for(let p=e;p&&p!==document.body;p=p.parentElement)if(/auto|scroll/.test(getComputedStyle(p).overflowX)&&p.scrollWidth>p.clientWidth+2)return false;return parseFloat(getComputedStyle(e).fontSize)>=28}).map(e=>e.textContent.trim().slice(0,30))""")
                    # A screen reader reads a button as one thing: what can be tapped inside another cannot be reached (F11). And it hears which choice is on only where it may be said.
                    for x in pg.evaluate("""()=>[...document.querySelectorAll('button,a[href],[role=button]')].filter(e=>e.querySelector('button,a[href],input,select,textarea,[tabindex]:not([tabindex="-1"])')).map(e=>'a button in a button: '+(e.className||e.tagName))
                      .concat([...document.querySelectorAll('button[aria-selected]:not([role])')].filter(e=>e.offsetWidth&&!e.closest('[role=tablist]')).map(e=>'aria-selected on a plain button: '+e.textContent.trim().slice(0,20)))""") if size == 100 else ():
                        seen.setdefault(135, {})[('for the ear', x, i + 1)] = 'a screen reader stumbles here'
                    for x in over:
                        seen.setdefault(size, {})[('off_screen', x, i + 1)] = 'words go off the side of the screen'
                ctx.close()
            for k, say in seen.get(135, {}).items():
                if k not in seen.get(100, {}):
                    bad += 1
                    print(f'  large: {name} tab {k[2]}: {k[0]}: {k[1]}: {say[:120]}')
        b.close()
    print(f'LARGE {bad} broken')
    return bad


if __name__ == '__main__':
    what = sys.argv[1] if len(sys.argv) > 1 else 'all'  # or some of them: breaker,exam,same
    bad = 0
    if 'breaker' in what or what == 'all':
        c, t, m = breaker()
        bad += len(m)
    if 'exam' in what or what == 'all':
        c, t, m = exam()
        bad += len(m)
    if 'sweep' in what or what == 'all':
        bad += sweep(sys.argv[2:] or None)
    if 'same' in what or what == 'all':
        bad += sameness(sys.argv[2:] or None)
    if 'large' in what or what == 'all':
        bad += large(sys.argv[2:] or None)
    print('EXIT', 1 if bad else 0)
    sys.exit(1 if bad else 0)
