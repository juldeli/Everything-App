#!/usr/bin/env python3
"""The library on trial (?lib=1, screens/Lib2.tsx, 23 December 2026), measured.

  npm run build && bash scripts/kit-build.sh && python3 tests/lib2.py      everything, about six minutes
  python3 tests/lib2.py cuts facts page moves row switch                    any of the parts
      --engine=webkit|chromium   --only=APP,APP (cuts)   --size=375x667 (page)   --dist=DIR   --shots=DIR   --before=DIR (switch: a build from before)

  cuts    the picture a card shows of each of our 32 apps (src/lib/cuts.ts), empty and with entries, taken from the app at 375, 402 and 440 wide:
            no word is cut by an edge or by anything else, no word lies over another, there is something to see, and a drawing that is not on a card of
            its own is whole. And of three apps the AI wrote, which have no row.
  facts   the line under a name is on the app's own page, or worked out from what stands there; four words at most; nothing when nothing is saved
  page    0 of the things a shop or a home screen has; the model's numbers (docs/notes/our-screens.md); 44-point taps; names for VoiceOver; the laws of
          layout; 1, 2, 5 and 12 apps, long names, large text, light and dark, three sizes
  moves   opening, going back, turning round on the way, pulling down: where each ends, and what stands there after
  row     every swipe ends with a card at the margin; only that card's film plays, and none with less motion
  switch  with no switch nothing of it is asked for or drawn
"""
import json, os, re, subprocess, sys, time

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
ARGS = [a for a in sys.argv[1:] if not a.startswith('--')]
OPT = dict(a[2:].split('=', 1) if '=' in a else (a[2:], '1') for a in sys.argv[1:] if a.startswith('--'))
os.environ.setdefault('PORT', '9517')
sys.argv = sys.argv[:1]
sys.path.insert(0, HERE)
import feelb as F  # noqa: E402  (a phone with a library in it)

PORT = int(os.environ['PORT'])
DIST = OPT.get('dist', os.path.join(ROOT, 'dist'))
bad = []


def no(what):
    bad.append(what)
    print('  NO  ', what, flush=True)


def yes(ok, what):
    if not ok: no(what)
    return ok


def ours():
    """The table and what runs in an app's page, out of the code itself."""
    js = "const c=await import('./src/lib/cuts.ts');process.stdout.write(JSON.stringify({rows:c.cuts(),pick:c.pick()}))"
    r = subprocess.run(['node', '--input-type=module', '-e', js], cwd=ROOT, capture_output=True, text=True)
    if r.returncode: sys.exit(r.stderr)
    return json.loads(r.stdout)


# What is wrong with a picture. Letters are measured line by line; an inner box that hides what runs over it counts as an edge.
WRONG = r"""([full]) => {
  const W = innerWidth, H = innerHeight, out = [], words = [];
  const shown = (e) => { for (let n = e; n && n.nodeType === 1; n = n.parentElement) { const s = getComputedStyle(n); if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity < .05) return false; } return true; };
  const t = document.createTreeWalker(document.body, 4), g = document.createRange(); let n;
  while ((n = t.nextNode())) {
    const say = n.nodeValue.trim(), p = n.parentElement;
    if (!say || !p || /^(STYLE|SCRIPT)$/.test(p.tagName) || !shown(p)) continue;
    g.selectNodeContents(n);
    for (const r of g.getClientRects()) {
      if (r.width < 1 || r.height < 1) continue;
      const pad = r.height * .16, b = { l: r.left, r: r.right, t: r.top + pad, b: r.bottom - pad, say: say.slice(0, 24), p };
      for (let e = p; e && e !== document.body; e = e.parentElement) { const s = getComputedStyle(e), q = e.getBoundingClientRect(); if (s.display === 'contents' || s.display === 'inline' || !/hidden|clip/.test(s.overflowX + s.overflowY)) continue; if (s.textOverflow === 'ellipsis') { b.r = Math.min(b.r, q.right); b.l = Math.max(b.l, q.left); continue; } if ((b.l < q.left - 1.5 || b.r > q.right + 1.5 || b.t < q.top - 1.5 || b.b > q.bottom + 1.5)) { out.push(`"${b.say}" is cut by .${String(e.className.baseVal ?? e.className).split(' ')[0]}`); break; } }
      if (b.l < 0 || b.r > W + .5 || b.t < 0 || b.b > H) { out.push(`"${b.say}" is cut by the edge (${[b.l, b.t, b.r, b.b].map(Math.round)})`); continue; }
      words.push(b);
    }
  }
  for (let i = 0; i < words.length; i++) for (let j = i + 1; j < words.length; j++) { const a = words[i], b = words[j]; if (a.p === b.p && a.say === b.say) continue; const x = Math.min(a.r, b.r) - Math.max(a.l, b.l), y = Math.min(a.b, b.b) - Math.max(a.t, b.t); if (x > 2 && y > 2) out.push(`"${a.say}" lies over "${b.say}"`); }
  // A drawing or a box somebody can see: whole, unless it is a card of the app's own that fills the picture.
  let any = words.length > 0, x0 = 1e9, y0 = 1e9, x1 = 0, y1 = 0;
  for (const e of document.querySelectorAll('[data-lb-on], [data-lb-on] svg')) { const r = e.getBoundingClientRect(); if (!r.width || !shown(e)) continue; any = true; x0 = Math.min(x0, r.left); y0 = Math.min(y0, r.top); x1 = Math.max(x1, r.right); y1 = Math.max(y1, r.bottom); if (!full && (r.left < -1 || r.right > W + 1 || r.top < -1 || r.bottom > H + 1)) out.push(`<${e.tagName.toLowerCase()} .${String(e.className.baseVal ?? e.className).split(' ')[0]}> is not whole: ${[r.left, r.top, r.right, r.bottom].map(Math.round)}`); }
  if (!any) out.push('nothing in it');
  else if ((x1 - x0) * (y1 - y0) < W * H * .1) out.push('what is in it is tiny');
  return [...new Set(out)]; }"""


def part_cuts(pw, b):
    T = ours()
    only = OPT.get('only', '').split(',') if OPT.get('only') else sorted(T['rows'])
    wide = b.new_page(viewport={'width': 402, 'height': 189})
    small = b.new_page(viewport={'width': 264, 'height': 180})
    pages = [(k, k + d, T['rows'][k]) for k in only for d in ('-demo', '')] + ([] if OPT.get('only') else [('', os.path.join(ROOT, 'kit', 'samples', f'sample-{i}.html'), []) for i in (1, 2, 3)])
    n = 0
    for w, h in ((375, 607), (402, 755), (440, 837)):
        for kind, page, rows in pages:
            c = b.new_context(viewport={'width': w, 'height': h}, reduced_motion='reduce', bypass_csp=True, locale='en-GB', timezone_id='Europe/London')
            p = c.new_page()
            p.clock.install(time='2026-12-15T09:41:00')
            p.goto('file://' + (page if page.startswith('/') else os.path.join(ROOT, 'kit', 'out', page + '.html')))
            p.evaluate("() => document.documentElement.classList.add('in-strip')")
            p.clock.run_for(2500)
            p.wait_for_timeout(60)
            p.evaluate(T['pick'])
            a = p.evaluate('(rows) => { try { return window.__lbpic(rows); } catch (e) { return { v: "", no: String(e) }; } }', rows)
            c.close()
            name = f'{os.path.basename(page)} at {w}'
            if not a.get('v'):
                no(f'cuts: {name}: no picture {a.get("no", "")}')
                continue
            yes(not re.search(r'<script|\son\w+=', a['v'], re.I), f'cuts: {name}: something in it could run')
            full = 'inset:0!important' in a['v']
            for q, s in ((wide, ''), (small, ' small')):
                q.set_content(a['v'])
                q.wait_for_timeout(30)
                for x in q.evaluate(WRONG, [full or not kind]): no(f'cuts: {name}{s}: {x}')
                n += 1
    print(f'     cuts: {n} pictures measured', flush=True)



# ---------- a phone with used apps in it ----------
import datetime  # noqa: E402
import tempfile  # noqa: E402

NOW = datetime.datetime(2026, 12, 15, 9, 41)
SIZES = {'375x667': (375, 667, 0, 0), '402x874': (402, 874, 59, 34), '440x956': (440, 956, 62, 34)}
AWAKE = "Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false });"  # our screens keep still for a browser that is driven


def seeds(b):
    """What each of our apps has saved with its example entries in it, as the app itself saves it."""
    keep = os.path.join(tempfile.gettempdir(), 'lib2-seeds.json')
    if os.path.exists(keep) and os.path.getmtime(keep) > max(os.path.getmtime(os.path.join(ROOT, 'kit/models', k + '.html')) for k in F.KINDS): return json.load(open(keep))
    out = {}
    for k in F.KINDS:
        p = b.new_page(viewport={'width': 402, 'height': 755}, reduced_motion='reduce')
        p.add_init_script('window.D={};window.host={get:(k)=>Promise.resolve(k in D?D[k]:null),set:(k,v)=>{D[k]=JSON.parse(JSON.stringify(v));return Promise.resolve(true)}}')
        p.clock.install(time=NOW)
        p.goto('file://' + os.path.join(ROOT, 'kit/out', k + '-demo.html'))
        p.clock.run_for(2500)
        p.wait_for_timeout(80)
        out[k] = p.evaluate('() => window.D')
        p.close()
    json.dump(out, open(keep, 'w'))
    return out


def phone(b, kinds, size='402x874', dark=False, q='lib=1', used=True, calm=False, awake=True, extra=None, at='', dist=None):
    s = F.library(*kinds)
    if used:
        for t in s['tools']: s['d:' + t['id']] = seeds(b).get(re.sub(r'\d+$', '', t['id']), {})
    s['settings'] = {**F.SETTINGS, 'share': 'no'}
    s['ai-ok-2'] = True
    if s['tools']: s['last-open'] = s['tools'][-1]['id']
    if extra: extra(s)
    w, h, top, foot = SIZES[size]
    return F.Page(b, q + ('&moves=1' if awake else ''), size=(size, w, h, top, foot), dark=dark, seed=s, port=PORT, tours=False, init=AWAKE if awake else None, calm=calm, clock=NOW, at=at)


def drawn(s, most=40):
    """Until every card has its picture."""
    t0 = time.time()
    s.p.wait_for_selector('.lb-card', timeout=20000)
    while time.time() - t0 < most:
        if s.p.evaluate("() => { const a = [...document.querySelectorAll('.lb-card .lb-shot')]; return a.length > 0 && a.every((e) => e.hasAttribute('data-up') || e.querySelector('.lb-mark')); }"): break
        s.p.wait_for_timeout(200)
    else: no('a card never got its picture')
    s.p.wait_for_timeout(450)


def over(s, name):
    # (A page of a picture has its scripts taken out and may run none: an app that asks for a handler in its text makes the browser say so.)
    for e in s.errors:
        if 'Blocked script execution' not in e: no(f'{name}: an error on the page: {e}')
    s.errors.clear()
    s.done(name)


def part_facts(pw, b):
    """The numbers in each line stand on the app's own page; nothing is said of an app with nothing in it."""
    D = seeds(b)
    js = "import { factOf } from './src/lib/fact.ts'; import fs from 'node:fs'; const D = JSON.parse(fs.readFileSync(process.argv[1])), o = {}; for (const k in D) o[k] = [factOf(k, D[k], +process.argv[2]), factOf(k, {}, +process.argv[2])]; console.log(JSON.stringify(o));"
    at = int(datetime.datetime(2026, 12, 15, 9, 41, 3).timestamp() * 1000)
    r = subprocess.run(['node', '--input-type=module', '-e', js, os.path.join(tempfile.gettempdir(), 'lib2-seeds.json'), str(at)], cwd=ROOT, capture_output=True, text=True, env={**os.environ, 'TZ': 'Europe/London'})
    if r.returncode: return no('facts: ' + r.stderr[-300:])
    said = json.loads(r.stdout)
    UNSEEN = {'meals': 'the day has three meals under it, not a figure', 'journal': 'words, no number', 'budget': 'a count of the month', 'periods': 'the day it began', 'quit': 'the day it began', 'revision': 'a count of its exams', 'running': 'a count of its runs', 'todo': 'a count of its tasks', 'workouts': 'a count of its workouts', 'weight': 'the day, not a figure: its page writes "Today"'}
    for k, (line, empty) in said.items():
        yes(k in ('habits', 'savings') or line, f'facts: {k}: nothing to say of an app with entries in it')
        yes(len(line.split()) <= 4, f'facts: {k}: "{line}" is more than four words')
        yes(not empty, f'facts: {k}: says "{empty}" with nothing saved')
        yes(not re.search(r'streak|in a row', line, re.I), f'facts: {k}: "{line}" counts days in a row')
        if k in UNSEEN: continue
        c = b.new_context(viewport={'width': 402, 'height': 755}, reduced_motion='reduce', timezone_id='Europe/London', locale='en-GB')
        p = c.new_page()
        p.add_init_script('window.D=' + json.dumps(D[k]) + ';window.host={get:(k)=>Promise.resolve(k in D?D[k]:null),set:()=>Promise.resolve(true)}')
        p.clock.install(time=NOW)
        p.goto('file://' + os.path.join(ROOT, 'kit/out', k + '.html'))
        p.clock.run_for(3000)
        p.wait_for_timeout(60)
        text = p.evaluate("() => [...document.querySelectorAll('.ui-screen')].map((e) => e.textContent).join(' ') + document.body.innerText")
        for n in re.findall(r'[\d,.]*\d', line): yes(re.search(r'(?<![\d.,])' + re.escape(n) + r'(?!\d)', text), f'facts: {k}: "{line}", and there is no {n} on its page')
        c.close()
    print(f'     facts: {len(said)} lines: ' + '; '.join(v[0] for v in said.values()), flush=True)


SEE = r"""() => {
  const px = (e, k) => parseFloat(getComputedStyle(e)[k]);
  const app = document.querySelector('.app').getBoundingClientRect();
  const box = (e) => { const r = e.getBoundingClientRect(); return { x: r.left - app.left, y: r.top, w: r.width, h: r.height }; };
  const cards = [...document.querySelectorAll('.lb-card')].map((e) => ({ ...box(e), low: e.classList.contains('is-low'), r: px(e, 'borderTopLeftRadius'), pic: box(e.querySelector('.lb-pic')), pr: px(e.querySelector('.lb-pic'), 'borderTopLeftRadius'), name: { ...box(e.querySelector('.lb-name')), size: px(e.querySelector('.lb-name'), 'fontSize'), weight: +getComputedStyle(e.querySelector('.lb-name')).fontWeight, pad: 0 }, fact: { size: px(e.querySelector('.lb-fact'), 'fontSize'), say: e.querySelector('.lb-fact').textContent, cut: e.querySelector('.lb-fact').scrollWidth > e.querySelector('.lb-fact').clientWidth + 1 }, dots: box(e.querySelector('.lb-dots')), say: e.querySelector('.lb-open').getAttribute('aria-label') }));
  const posts = [...document.querySelectorAll('.lb-post')].map((e) => { const t = e.querySelector('.lb-title'); return { ...box(e), r: px(e, 'borderTopLeftRadius'), t: { ...box(t), size: px(t, 'fontSize'), weight: +getComputedStyle(t).fontWeight, cut: t.scrollHeight > t.clientHeight + 2 || t.scrollWidth > t.clientWidth + 1 }, plus: box(e.querySelector('.lb-plus')), say: e.getAttribute('aria-label') }; });
  const h = document.querySelector('.lb-more h2'), H = h && { ...box(h), size: px(h, 'fontSize'), weight: +getComputedStyle(h).fontWeight };
  const small = [...document.querySelectorAll('.lb button')].filter((e) => { const r = e.getBoundingClientRect(); return r.width && (r.width < 43.5 || r.height < 43.5) && !e.classList.contains('h-brandbtn'); }).map((e) => e.getAttribute('aria-label') || e.textContent);
  const nameless = [...document.querySelectorAll('.lb button')].filter((e) => !(e.getAttribute('aria-label') || e.textContent.trim())).length;
  return { W: app.width, cards, posts, H, small, nameless, wide: document.querySelector('.lb-scroll').scrollWidth - document.querySelector('.lb-scroll').clientWidth, brand: px(document.querySelector('.lb .h-brand'), 'fontSize'), words: [...document.querySelectorAll('.lb-card, .lb .h-top')].map((e) => e.innerText).join(' ') };
}"""


def near(a, b, by=2): return abs(a - b) <= by


def part_page(pw, b):
    # (28 letters, the longest a name can be: a library with a longer one in it is taken for none.)
    long = lambda s: [t.update(name=n) for t, n in zip(s['tools'], ('Skincare Routine For Evening', 'Subscriptions And Free Trial'))]
    twelve = ['calories', 'water', 'habits', 'journal', 'sleep', 'flashcards', 'budget', 'todo', 'golf', 'books', 'baby', 'workouts']
    for size in [z for z in SIZES if not OPT.get('size') or z == OPT['size']]:
        for kinds, what, extra in ((['calories'], '1 app', None), (['habits', 'water'], '2 apps, long names', long), (['todo', 'fasting', 'quit', 'golf', 'savings'], '5 apps', None), (twelve, '12 apps', None)):
            for dark in ((False, True) if what != '12 apps' else (False,)):
                s = phone(b, kinds, size, dark, extra=extra)
                name = f'page {size} {"dark" if dark else "light"} {what}'
                drawn(s)
                v = s.p.evaluate(SEE)
                W = v['W']
                yes(len(v['cards']) == len(kinds), f'{name}: {len(v["cards"])} cards')
                yes(near(v['brand'], 34, 0.5), f'{name}: our name is {v["brand"]}, not 34')
                yes(v['wide'] <= 0, f'{name}: the page can be dragged sideways')
                yes(not v['small'], f'{name}: too small to tap: {v["small"][:3]}')
                yes(not v['nameless'], f'{name}: a button VoiceOver has no name for')
                m = re.search(r"\b(?:get|install|download|top|trending|store|free|in-app)\b|★|☆", v['words'] if 'long' not in what else '', re.I)
                yes(not m, f'{name}: a word of a shop: {m and m.group(0)}')
                for i, c in enumerate(v['cards']):
                    low = len(kinds) > 3 and i > 1
                    yes(c['low'] == low, f'{name}: card {i} is the wrong kind')
                    yes(near(c['x'], 20) and near(c['w'], W - 40), f'{name}: card {i} is {c["w"]:.0f} wide at {c["x"]:.0f}')
                    yes(near(c['r'], 16), f'{name}: card {i} has corners of {c["r"]}')
                    yes(c['name']['size'] == 20 and c['name']['weight'] == 600, f'{name}: card {i}: its name is {c["name"]["size"]}')
                    yes(c['fact']['size'] == 15 and not c['fact']['cut'] and c['fact']['say'] and len(c['fact']['say'].split()) <= 4, f'{name}: card {i}: the line "{c["fact"]["say"]}"')
                    yes(c['say'].startswith('Open '), f'{name}: card {i} is called "{c["say"]}"')
                    if low: yes(near(c['h'], 98) and near(c['pic']['w'], 120) and near(c['pic']['h'], 82), f'{name}: card {i} is {c["h"]:.0f} high, its picture {c["pic"]["w"]:.0f} by {c["pic"]["h"]:.0f}')
                    else:
                        pw_, ph = W - 48, (W - 48) * 166 / 354
                        yes(near(c['pic']['w'], pw_) and near(c['pic']['h'], ph) and near(c['pic']['x'] - c['x'], 4, 0.6) and near(c['pr'], 12), f'{name}: card {i}: its picture is {c["pic"]["w"]:.0f} by {c["pic"]["h"]:.0f}')
                        yes(near(c['h'], ph + 74), f'{name}: card {i} is {c["h"]:.0f} high')
                        yes(near(c['name']['x'], 36), f'{name}: card {i}: its name begins at {c["name"]["x"]:.0f}')
                    if i: yes(near(c['y'] - v['cards'][i - 1]['y'] - v['cards'][i - 1]['h'], 16), f'{name}: {c["y"] - v["cards"][i - 1]["y"] - v["cards"][i - 1]["h"]:.0f} between cards {i - 1} and {i}')
                yes(len(v['posts']) == 10, f'{name}: {len(v["posts"])} suggestions')
                for c in v['cards']:
                    if c['say'].startswith('Open Journal'): yes(re.match(r'(Opened|Made) ', c['fact']['say']) and s.p.locator('.lb-ours').count() > 0, f'{name}: a diary that can be locked tells what is in it: {c["fact"]["say"]}')
                # A card's title is never behind the clock, wherever the page stands.
                if len(kinds) > 1:
                    hid = s.p.evaluate("""async () => { const l = document.querySelector('.lb-scroll'), v = document.querySelector('.lb-veil'), st = parseFloat(getComputedStyle(l).paddingTop), on = () => +getComputedStyle(v).opacity; l.scrollTop = 300; for (let i = 0; i < 60 && on() < 0.99; i++) await new Promise((r) => setTimeout(r, 50)); const o = on(), h = v.getBoundingClientRect().height; l.scrollTop = 0; for (let i = 0; i < 60 && on() > 0.01; i++) await new Promise((r) => setTimeout(r, 50)); return [o, h, st, on()]; }""")
                    yes(hid[0] > 0.98 and hid[1] >= hid[2] + 20 and hid[3] < 0.02, f'{name}: scrolled, the clock stands on the cards: {hid}')
                if v['H']:
                    yes(v['H']['size'] == 20 and v['H']['weight'] == 600 and near(v['posts'][0]['y'] - v['H']['y'] - v['H']['h'], 15), f'{name}: Make another is {v["H"]["size"]}, {v["posts"][0]["y"] - v["H"]["y"] - v["H"]["h"]:.0f} over its cards')
                    for a, c in zip(v['posts'], v['posts'][1:]): yes(near(c['x'] - a['x'] - a['w'], 12), f'{name}: {c["x"] - a["x"] - a["w"]:.0f} between two suggestions')
                    for c in v['posts']:
                        yes(near(c['w'], 248) and near(c['h'], 330) and near(c['r'], 16), f'{name}: {c["say"]} is {c["w"]:.0f} by {c["h"]:.0f}')
                        yes(c['t']['size'] == 28 and c['t']['weight'] == 600 and not c['t']['cut'], f'{name}: the name on {c["say"]} is {c["t"]["size"]}, or cut')
                        yes(near(c['plus']['w'], 32) and near(c['x'] + c['w'] - c['plus']['x'] - c['plus']['w'], 12), f'{name}: the plus on {c["say"]}')
                F.bad.clear()
                F.look(s, name, root='.lb')
                bad.extend(F.bad)
                if OPT.get('shots'):
                    os.makedirs(OPT['shots'], exist_ok=True)
                    s.p.screenshot(path=os.path.join(OPT['shots'], re.sub(r'\W+', '-', name) + '.png'))
                over(s, name)
    # The phone's larger text, up to 115% (lib/native.ts). No browser here changes the size by itself, so every line of ours is made that much larger.
    s = phone(b, ['journal', 'sleep', 'habits', 'water', 'quit'], '375x667', extra=lambda x: x['tools'][0].update(name='Skincare Routine For Evening'))
    drawn(s)
    s.p.evaluate(LARGER)
    s.p.evaluate("() => dispatchEvent(new Event('resize'))")
    s.p.wait_for_timeout(300)
    cut = s.p.evaluate(CUT)
    yes(not cut, f'page 375x667 large text: cut: {cut[:3]}')
    over(s, 'page 375x667 large text')


LARGER = r"""() => {
  const all = [...document.querySelectorAll('.lb *')].filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.nodeValue.trim())).map((e) => { const c = getComputedStyle(e); return [e, parseFloat(c.fontSize), parseFloat(c.lineHeight)]; });
  for (const [e, f, l] of all) { e.style.fontSize = f * 1.15 + 'px'; if (l) e.style.lineHeight = l * 1.15 + 'px'; }
}"""
CUT = r"""() => {
  const out = [], see = (e, box) => { const a = e.getBoundingClientRect(), b = box.getBoundingClientRect(); return a.top >= b.top - 1 && a.bottom <= b.bottom + 1 && a.right <= b.right + 1; };
  for (const e of document.querySelectorAll('.lb-fact, .lb-title, .lb .h-brand')) if (e.scrollWidth > e.clientWidth + 1 && e.classList.contains('lb-fact') || e.scrollHeight > e.clientHeight + 3 && e.classList.contains('lb-title')) out.push(e.textContent);
  for (const e of document.querySelectorAll('.lb-text')) if (!see(e, e.closest('.lb-card'))) out.push(e.textContent);
  return out; }"""

ENDS = "() => { const o = document.querySelector('.lb-over'), u = document.querySelector('.lb-under'); return { at: location.hash, open: !!o, rest: !!(o && o.hasAttribute('data-rest')), under: u && u.hasAttribute('data-off'), up: !!document.querySelector('.ap-frame.is-loaded'), out: document.querySelectorAll('.is-out').length, vt: document.documentElement.dataset.vt || '', first: document.querySelector('.lb-card')?.dataset.tid }; }"


def until(s, ok, most=15):
    """Where things stand, once they stand there: a busy machine takes its time."""
    t0 = time.time()
    while True:
        e = s.p.evaluate(ENDS)
        if ok(e) or time.time() - t0 > most: return e
        s.p.wait_for_timeout(80)


def part_moves(pw, b):
    s = phone(b, ['water', 'habits'])
    drawn(s)
    p = s.p
    card = lambda n=0: p.locator('.lb-open').nth(n)
    def shut(what):
        p.wait_for_timeout(2600)
        e = p.evaluate(ENDS)
        yes(e['at'] == '#/' and not e['open'] and not e['under'] and not e['out'], f'moves: {what}: {e}')
    def opened(what, id):
        p.wait_for_timeout(3000)
        e = p.evaluate(ENDS)
        yes(e['at'] == '#/t/' + id and e['rest'] and e['under'] and e['up'], f'moves: {what}: {e}')
        yes(e['first'] == id, f'moves: {what}: its card is not the first now ({e["first"]})')
    card().tap(); opened('opened', 'habits1')
    p.locator('.hb-home').tap(); shut('gone back')
    card(1).tap(); p.wait_for_timeout(260); p.evaluate('() => history.back()'); shut('turned round on the way')
    card(1).tap(); p.wait_for_timeout(30); p.evaluate('() => history.back()'); shut('turned round before it began')
    card(1).tap(); opened('the second one', 'water0')
    e = p.locator('.hb-name').bounding_box()
    p.evaluate("""async ([x, y]) => { const el = document.elementFromPoint(x, y); const f = (t, y, tg) => tg.dispatchEvent(new PointerEvent(t, { bubbles: true, cancelable: true, pointerId: 7, isPrimary: true, button: 0, buttons: t === 'pointerup' ? 0 : 1, clientX: x, clientY: y, pointerType: 'touch' }));
      f('pointerdown', y, el); for (let i = 1; i <= 14; i++) { await new Promise((r) => setTimeout(r, 16)); f('pointermove', y + i * 16, window); } window.__mid = document.querySelector('.lb-over').getBoundingClientRect().top; f('pointerup', y + 224, window); }""", [e['x'] + 10, e['y'] + 10])
    yes(p.evaluate('() => window.__mid') > 60, 'moves: the app does not follow a finger that pulls its bar down')
    shut('pulled down')
    # Left by the browser's own way back, by somebody who asks for less motion: simply there.
    over(s, 'moves')
    s = phone(b, ['water', 'habits'], calm=True)
    drawn(s)
    s.p.locator('.lb-open').first.tap()
    e = until(s, lambda e: e['rest'] and e['up'])
    yes(e['rest'] and e['up'], f'moves: with less motion: {e}')
    s.p.evaluate('() => history.back()')
    e = until(s, lambda e: not e['open'] and not e['under'])
    yes(not e['open'] and not e['under'], f'moves: with less motion, back: {e}')
    # Taken out of the library with the three dots.
    s.p.locator('.lb-dots').first.tap()
    s.p.wait_for_selector('.h-hold-act.is-danger', timeout=4000)
    s.p.wait_for_timeout(500)
    s.p.locator('.h-hold-act.is-danger').tap()
    s.p.wait_for_timeout(300)
    s.p.locator('.h-hold-act.is-danger').tap()
    s.p.wait_for_timeout(1200)
    yes(s.p.locator('.lb-card').count() == 1 and s.p.locator('.h-hold').count() == 0, 'moves: a card taken out with the three dots is still there')
    over(s, 'moves, less motion')


def part_row(pw, b):
    s = phone(b, ['calories'])
    drawn(s)
    p = s.p
    at = "() => { const r = document.querySelector('.lb-row'), L = r.getBoundingClientRect().left; return { left: [...r.children].map((e) => Math.round(e.getBoundingClientRect().left - L)), films: [...r.children].map((e, i) => (e.querySelector('video') ? i : -1)).filter((i) => i >= 0), pics: [...r.children].filter((e) => e.querySelector('img')).length, end: r.scrollLeft + r.clientWidth >= r.scrollWidth - 1 }; }"
    p.wait_for_timeout(1200)
    a = p.evaluate(at)
    yes(a['films'] == [0], f'row: the films that play: {a["films"]}')
    yes(a['pics'] == 3, f'row: {a["pics"]} pictures are fetched at first, not the three it needs')
    for to in (70, 205, 390, 640, 900):
        p.evaluate("(x) => document.querySelector('.lb-row').scrollTo({ left: x, behavior: 'smooth' })", to)
        p.wait_for_timeout(1400)
        a = p.evaluate(at)
        yes(20 in a['left'] or a['end'], f'row: swiped to {to}, no card stands at the margin: {a["left"][:6]}')
        yes(len(a['films']) == 1 and (a['end'] or a['left'][a['films'][0]] == 20), f'row: swiped to {to}, the film that plays is not the card at the margin: {a["films"]}, {a["left"][:6]}')
    over(s, 'row')
    s = phone(b, ['calories'], calm=True)
    drawn(s)
    s.p.wait_for_timeout(1200)
    yes(not s.p.evaluate(at)['films'], 'row: a film plays for somebody who asked for less motion')
    over(s, 'row, less motion')


def part_switch(pw, b):
    s = phone(b, ['calories', 'water'], q='')
    s.p.wait_for_selector('.h-ban', timeout=20000)
    s.p.wait_for_timeout(2500)
    yes(not s.p.locator('.lb, .lb-stage').count(), 'switch: with no switch the new library is drawn')
    got = [u for u in s.got if re.search(r'Lib2|posters/', u)]
    yes(not got, f'switch: with no switch it is fetched: {got[:3]}')
    k = s.p.evaluate("() => new Promise((ok) => { const q = indexedDB.open('everything-stills'); q.onsuccess = () => { const d = q.result; if (!d.objectStoreNames.contains('stills')) return ok([]); const g = d.transaction('stills').objectStore('stills').getAll(); g.onsuccess = () => ok(g.result.map((x) => 'pic' in x)); }; })")
    yes(k and not any(k), f'switch: with no switch a picture for its cards is taken: {k}')
    over(s, 'switch')


PARTS = {'cuts': part_cuts, 'facts': part_facts, 'page': part_page, 'moves': part_moves, 'row': part_row, 'switch': part_switch}


def main():
    from playwright.sync_api import sync_playwright
    unknown = [a for a in ARGS if a not in PARTS]
    if unknown: sys.exit(f'no such part: {unknown}. The parts: {list(PARTS)}')
    F.serve(DIST, PORT)
    with sync_playwright() as pw:
        eng = OPT.get('engine', 'webkit')
        b = getattr(pw, eng).launch(**({'args': ['--no-sandbox']} if eng == 'chromium' else {}))
        for part in ARGS or PARTS:
            t0 = time.time()
            try: PARTS[part](pw, b)
            except Exception as e: no(f'{part}: stopped: ' + ' '.join(str(e).split())[:300])
            print(f'{part}: {time.time() - t0:.0f} s', flush=True)
        b.close()
    print(f'\n{len(bad)} faults')
    sys.exit(1 if bad else 0)


if __name__ == '__main__':
    main()
