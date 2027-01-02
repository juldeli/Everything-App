#!/usr/bin/env python3
"""The library's looks, the button that picks one, and the way in and out of an app (screens/Lib2.tsx, 23 December 2026), measured.

  npm run build && bash scripts/kit-build.sh && python3 tests/lib2.py      everything, about six minutes
  python3 tests/lib2.py cuts facts page looks moves edges row switch               any of the parts
      --engine=webkit|chromium   --only=APP,APP (cuts)   --size=375x667 (page)   --dist=DIR   --shots=DIR   --look=0..4 (moves)

  cuts    the picture a card shows of each of our 32 apps (src/lib/cuts.ts), empty and with entries, taken from the app at 375, 402 and 440 wide:
            no word is cut by an edge or by anything else, no word lies over another, there is something to see, and a drawing that is not on a card of
            its own is whole. And of three apps the AI wrote, which have no row.
  facts   the line under a name is on the app's own page, or worked out from what stands there; four words at most; nothing when nothing is saved
  page    0 of the things a shop or a home screen has; the model's numbers (docs/notes/our-screens.md); 44-point taps; names for VoiceOver; the laws of
          layout; 1, 2, 5 and 12 apps, long names, large text, light and dark, three sizes
  looks   the button beside You: none with 2 apps, there with 3; five pictures in the shape of an iPhone; each look comes at once and is there after a
          restart; with fewer than 3 apps it is the first look again; ?lib= forces one; the plain list's measures
  moves   opening, going back, turning round on the way, pulling down, in each look: where each ends, and what stands there after
  edges   what has no card to grow out of, or no picture on it: a link, a removed app, a reported one, one that can be locked, a card half off the screen,
          the phone's own swipe, the hold menu; each ends where it should and nothing is left over
  own     an app somebody asked for shows itself in a phone in every look, never a letter; all cards one size
  big     the phone's larger text on small phones, a name that starts with an emoji, a name of one long word
  row     Make another is the row everybody has: a picture and a name, no end, no film
  switch  with nothing picked it is the look with drawn phones
  swift   nothing stands between a tap and the first moving picture; the library is there on the way back; another card can be tapped at once; no app starts
          on a card in the two seconds after a move, nor under a finger; what was saved is on the card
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
DIST = OPT.get('dist') or os.environ.get('WEB') or os.path.join(ROOT, 'dist')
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
    pages = [(k, k + d, T['rows'][k]) for k in only for d in ('-demo', '')]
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
  const small = [...document.querySelectorAll('.lb button')].filter((e) => { const r = e.getBoundingClientRect(); return r.width && (r.width < 43.5 || r.height < 43.5) && !e.classList.contains('h-brandbtn'); }).map((e) => e.getAttribute('aria-label') || e.textContent);
  const nameless = [...document.querySelectorAll('.lb button')].filter((e) => !(e.getAttribute('aria-label') || e.textContent.trim())).length;
  return { W: app.width, cards, small, nameless, wide: document.querySelector('.lb-scroll').scrollWidth - document.querySelector('.lb-scroll').clientWidth, brand: px(document.querySelector('.lb .h-brand'), 'fontSize'), words: [...document.querySelectorAll('.lb-card, .lb .h-top')].map((e) => e.innerText).join(' ') };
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
                    low = False  # every card the same size (Julian, 1 January 2027, on the two large ones among rows: "inconsistent with the rest")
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
                for c in v['cards']:
                    if c['say'].startswith('Open Journal'): yes(re.match(r'(Opened|Made) ', c['fact']['say']) and s.p.locator('.lb-ours').count() > 0, f'{name}: a diary that can be locked tells what is in it: {c["fact"]["say"]}')
                # A card's title is never behind the clock, wherever the page stands.
                if len(kinds) > 1 and s.p.evaluate("() => { const l = document.querySelector('.lb-scroll'); return l.scrollHeight - l.clientHeight > 60; }"):
                    hid = s.p.evaluate("""async () => { const l = document.querySelector('.lb-scroll'), v = document.querySelector('.lb-veil'), st = parseFloat(getComputedStyle(l).paddingTop), on = () => +getComputedStyle(v).opacity; l.scrollTop = 300; for (let i = 0; i < 60 && on() < 0.99; i++) await new Promise((r) => setTimeout(r, 50)); const o = on(), h = v.getBoundingClientRect().height; l.scrollTop = 0; for (let i = 0; i < 60 && on() > 0.01; i++) await new Promise((r) => setTimeout(r, 50)); return [o, h, st, on()]; }""")
                    yes(hid[0] > 0.98 and hid[1] >= hid[2] + 20 and hid[3] < 0.02, f'{name}: scrolled, the clock stands on the cards: {hid}')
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
  for (const e of document.querySelectorAll('.lb-fact, .lb .h-brand')) if (e.scrollWidth > e.clientWidth + 1 && e.classList.contains('lb-fact')) out.push(e.textContent);
  for (const e of document.querySelectorAll('.lb-text')) if (!see(e, e.closest('.lb-card'))) out.push(e.textContent);
  return out; }"""

ENDS = "() => { const o = document.querySelector('.lb-over'), u = document.querySelector('.lb-under'); return { at: location.hash, open: !!o, rest: !!(o && o.hasAttribute('data-rest')), under: !!(u && u.hasAttribute('data-off')), up: !!document.querySelector('.ap-frame.is-loaded'), cover: document.querySelectorAll('.lb-cover').length, vt: document.documentElement.dataset.vt || '', first: document.querySelector('[data-tid]')?.dataset.tid || '', last: '' }; }"
CARD = {'': '.h-ban', '1': '.lb-open', '2': '.lb-open', '3': '.lb-pages .lb-open', '4': '.lb-line'}
KEPT = "(k) => new Promise((ok) => { const q = indexedDB.open('keyval-store'); q.onsuccess = () => { const g = q.result.transaction('keyval').objectStore('keyval').get(k); g.onsuccess = () => ok(g.result ?? null); }; })"


def until(s, ok, most=15):
    """Where things stand, once they stand there: a busy machine takes its time."""
    t0 = time.time()
    while True:
        e = s.p.evaluate(ENDS)
        if ok(e) or time.time() - t0 > most: return e
        s.p.wait_for_timeout(80)


def ready(s, look=''):
    """The library, with a picture of every app on the screen."""
    if look in ('1', '2', '3'): return drawn(s)
    s.p.wait_for_selector(CARD[look], timeout=20000)
    if not look:
        try: s.p.wait_for_function("() => { const all = [...document.querySelectorAll('.h-peek')].filter((e) => { const r = e.getBoundingClientRect(); return r.top < innerHeight - 110 && r.width; }); return all.every((e) => e.querySelector('.is-shown, .h-peek-still')); }", timeout=20000)
        except Exception: no('a preview was never drawn: ' + str(s.p.evaluate("() => [...document.querySelectorAll('.h-peek')].map((e) => [e.closest('[data-tid]')?.dataset.tid, Math.round(e.getBoundingClientRect().top), [...e.querySelectorAll('iframe')].map((x) => x.className)])")))
    s.p.wait_for_timeout(900)


def shut(s, what):
    s.p.wait_for_timeout(300)
    e = until(s, lambda e: not e['open'] and not e['vt'])
    yes(e['at'] in ('#/', '') and not e['open'] and not e['under'] and not e['cover'] and not e['vt'], f'{what}: {e}')
    # Nothing of the move is left over it: the library stands in its own light and at its own size (29 December 2026: it went dark again once an app had landed).
    left = s.p.evaluate("() => [+getComputedStyle(document.querySelector('.lb-shade')).opacity, getComputedStyle(document.querySelector('.lb-under')).transform]")
    yes(left == [0, 'none'], f'{what}: the library is left dark or small: {left}')
    return e


def opened(s, what, id):
    s.p.wait_for_timeout(300)
    e = until(s, lambda e: e['rest'] and e['under'] and e['up'] and not e['vt'])
    yes(e['at'].split('?')[0] == '#/t/' + id and e['rest'] and e['under'] and e['up'] and not e['cover'] and not e['vt'], f'{what}: {e}')
    yes(s.p.locator('.lb-under .h-peek-frame').count() == 0, f'{what}: apps still run on the cards under the app that is open')
    yes(s.p.evaluate("() => { const e = document.querySelector('.lb-under > *'); return !e || getComputedStyle(e).visibility === 'hidden' && !!e.closest('[inert]'); }"), f'{what}: the library can still be seen or reached under the app')


def look_is(s): return s.p.evaluate("() => { const l = document.querySelector('.lb'); return l ? (l.className.match(/(?:^|\\s)v(\\d)(?:\\s|$)/) || [])[1] || '?' : document.querySelector('.h-bans') ? '' : 'none'; }")


def part_looks(pw, b):
    three = ['water', 'budget', 'habits']
    s = phone(b, three[:2], q='')
    ready(s)
    yes(not s.p.locator('.h-lookbtn').count(), 'looks: there is a button for the look with two apps')
    over(s, 'looks, 2 apps')
    for size in SIZES if not OPT.get('size') else [OPT['size']]:
        for dark in (False, True):
            s = phone(b, three, size, dark, q='')
            p = s.p
            name = f'looks {size} {"dark" if dark else "light"}'
            ready(s)
            v = p.evaluate("() => { const r = (q) => { const b = document.querySelector(q)?.getBoundingClientRect(); return b && [b.left, b.top, b.width, b.height, b.right]; }; return [r('.h-lookbtn'), r('.h-lib')]; }")
            if not yes(v[0] and v[0][2] >= 43.5 and v[0][3] >= 43.5 and v[0][4] <= v[1][0] + 1 and abs(v[0][1] - v[1][1]) < 1, f'{name}: the button and You: {v}'): continue
            p.locator('.h-lookbtn').tap()
            p.wait_for_selector('.h-look', timeout=4000)
            p.wait_for_timeout(450)
            q = p.evaluate("() => { const w = innerWidth, sheet = document.querySelector('.k-sheet').getBoundingClientRect(); return { sheet: [sheet.top, sheet.bottom, innerHeight], all: [...document.querySelectorAll('.h-look')].map((e) => { const r = e.getBoundingClientRect(), i = e.querySelector('.h-look-pic').getBoundingClientRect(), n = e.querySelector('.h-look-name'), t = document.createRange(); t.selectNodeContents(n); const x = t.getBoundingClientRect(); return { say: n.textContent, on: e.getAttribute('aria-checked'), w: r.width, h: r.height, ar: i.width / i.height, out: r.left < 0 || r.right > w || x.left < 0 || x.right > w, wide: x.width, gap: i.width }; }) }; }")
            yes(len(q['all']) == 5 and [x['on'] for x in q['all']] == ['true'] + ['false'] * 4, f'{name}: {q["all"]}')
            for x in q['all']:
                yes(abs(x['ar'] - 71.5 / 149.6) < 0.006, f'{name}: the picture of {x["say"]} is not the shape of an iPhone: {x["ar"]:.3f}')
                yes(x['w'] >= 44 and x['h'] >= 44 and not x['out'] and x['wide'] <= x['w'] + 6 and len(x['say'].split()) <= 2, f'{name}: {x}')
            if OPT.get('shots'):
                os.makedirs(OPT['shots'], exist_ok=True)
                p.screenshot(path=os.path.join(OPT['shots'], f'button-{size}-{"dark" if dark else "light"}.png'))
            for n, look in ((1, '1'), (2, '2'), (3, '3'), (4, '4'), (0, '')):
                p.locator('.h-look').nth(n).tap()
                p.wait_for_timeout(60)
                yes(look_is(s) == look, f'{name}: picked {n}, and the library is "{look_is(s)}" a moment later')
                yes(p.locator('.h-look').nth(n).get_attribute('aria-checked') == 'true' and p.locator('.k-sheet').count() == 1, f'{name}: picked {n}, and the sheet does not say so')
            p.locator('.h-look').nth(4).tap()
            p.locator('.k-sheet-wrap [aria-label=Close]').tap()
            p.wait_for_timeout(500)
            l = p.evaluate("() => [...document.querySelectorAll('.lb-line')].map((e) => { const r = e.getBoundingClientRect(), n = e.querySelector('.lb-name'), f = e.querySelector('.lb-fact'); return { h: r.height, w: r.width, say: e.getAttribute('aria-label'), name: n.textContent, fact: f.textContent, cut: f.scrollWidth > f.clientWidth + 1, opt: e.nextElementSibling?.getAttribute('aria-label') || '' }; })")
            yes(len(l) == 3, f'{name}: {len(l)} rows in the list')
            for x in l: yes(near(x['h'], 64, 0.5) and x['w'] >= SIZES[size][0] - 1 and x['name'] and x['fact'] and len(x['fact'].split()) <= 4 and not x['cut'] and x['say'].startswith('Open ') and x['opt'].startswith('Options for '), f'{name}: a row of the list: {x}')
            F.bad.clear()
            F.look(s, name + ' list', root='.lb')
            bad.extend(F.bad)
            # Kept after a restart, and put aside with fewer than three apps.
            yes(p.evaluate(KEPT, 'lib-look') == '4', f'{name}: what is kept is {p.evaluate(KEPT, "lib-look")!r}')
            p.reload()
            p.wait_for_selector('.h-lib', timeout=15000)
            p.wait_for_timeout(500)
            yes(look_is(s) == '4', f'{name}: after a restart it is "{look_is(s)}"')
            over(s, name)
    s = phone(b, three[:2], q='', extra=lambda x: x.update({'lib-look': '2'}))
    ready(s)
    yes(look_is(s) == '', f'looks: with two apps it is "{look_is(s)}", with no button to change it')
    over(s, 'looks, 2 apps and a look')
    s = phone(b, three, q='lib=3', extra=lambda x: x.update({'lib-look': '4'}))
    drawn(s)
    yes(look_is(s) == '3' and not s.p.locator('.h-lookbtn').count(), 'looks: ?lib=3 does not force its look')
    over(s, 'looks, forced')


PULL = """async ([x, y]) => { const el = document.elementFromPoint(x, y); const f = (t, y, tg) => tg.dispatchEvent(new PointerEvent(t, { bubbles: true, cancelable: true, pointerId: 7, isPrimary: true, button: 0, buttons: t === 'pointerup' ? 0 : 1, clientX: x, clientY: y, pointerType: 'touch' }));
  f('pointerdown', y, el); for (let i = 1; i <= 14; i++) { await new Promise((r) => setTimeout(r, 16)); f('pointermove', y + i * 16, window); } window.__mid = document.querySelector('.lb-over').getBoundingClientRect().top; window.__lib = !!document.querySelector('.lb-under:not([data-off]) [data-tid]'); f('pointerup', y + 224, window); }"""


def part_moves(pw, b):
    for look in ('', '1', '2', '3', '4'):
        if OPT.get('look') is not None and OPT['look'] != look: continue
        s = phone(b, ['calories', 'water', 'habits'], q='', extra=lambda x: x.update({'lib-look': look}))
        ready(s, look)
        p = s.p
        name = f'moves, look "{look}"'
        # The other screen changes are the browser's own; this one is not, and never both.
        p.evaluate("() => { window.__v = 0; const g = document.startViewTransition?.bind(document); if (g) document.startViewTransition = (f) => (window.__v++, g(f)); }")
        card = lambda n=0: p.locator(CARD[look]).nth(n)
        card().tap(); opened(s, f'{name}: opened', 'habits2')
        p.locator('.hb-home').tap(); shut(s, f'{name}: gone back')
        yes(p.evaluate(ENDS)['first'] == 'habits2', f'{name}: the app that was open is not the first')
        n = 1
        if look == '3':  # one app at a time: the second is beside it
            p.evaluate("() => { const l = document.querySelector('.lb-pages'); l.scrollTo({ left: l.clientWidth, behavior: 'instant' }); }")
            p.wait_for_timeout(500)
        two = p.locator('[data-tid]' if look != '3' else '.lb-pages [data-tid]').nth(1).get_attribute('data-tid')
        card(n).tap(); p.wait_for_timeout(260); p.evaluate('() => history.back()'); shut(s, f'{name}: turned round on the way')
        if look == '3': p.evaluate("() => { const l = document.querySelector('.lb-pages'); l.scrollTo({ left: l.clientWidth, behavior: 'instant' }); }"); p.wait_for_timeout(500)
        two = p.locator('[data-tid]' if look != '3' else '.lb-pages [data-tid]').nth(1).get_attribute('data-tid')
        card(n).tap(); p.wait_for_timeout(30); p.evaluate('() => history.back()'); shut(s, f'{name}: turned round before it began')
        if look == '3': p.evaluate("() => { const l = document.querySelector('.lb-pages'); l.scrollTo({ left: l.clientWidth, behavior: 'instant' }); }"); p.wait_for_timeout(500)
        p.wait_for_timeout(450)  # timing: why: two taps on one place within 400 ms are taken for one
        two = p.locator('[data-tid]' if look != '3' else '.lb-pages [data-tid]').nth(1).get_attribute('data-tid')
        card(n).tap(); opened(s, f'{name}: the second one', two)
        # On the way back into its card, asked for again: it turns round.
        p.locator('.hb-home').tap(); p.wait_for_timeout(330); p.evaluate('() => history.back()')
        opened(s, f'{name}: on its way back, and opened again', two)
        e = p.locator('.hb-name').bounding_box()
        p.evaluate(PULL, [e['x'] + 10, e['y'] + 10])
        yes(p.evaluate('() => window.__mid') > 60, f'{name}: the app does not follow a finger that pulls its bar down')
        yes(p.evaluate('() => window.__lib'), f'{name}: there is no library behind the app that is pulled down')
        shut(s, f'{name}: pulled down')
        yes(p.evaluate('() => window.__v') == 0, f'{name}: the browser moved the two pages as well, {p.evaluate("() => window.__v")} times')
        over(s, name)
    # With less motion: simply there.
    s = phone(b, ['water', 'habits', 'budget'], calm=True, q='')
    ready(s)
    s.p.locator('.h-ban').first.tap()
    opened(s, 'moves: with less motion', 'budget2')
    s.p.evaluate('() => history.back()')
    shut(s, 'moves: with less motion, back')
    over(s, 'moves, less motion')
    s = phone(b, ['water', 'habits'], calm=True)
    drawn(s)
    # Taken out of the library with the three dots.
    s.p.locator('.lb-dots').first.tap()
    s.p.wait_for_selector('.h-hold-act.is-danger', timeout=4000)
    s.p.wait_for_timeout(500)
    s.p.locator('.h-hold-act.is-danger').tap()
    s.p.wait_for_timeout(700)  # timing: it has landed, and nothing may move after
    s.p.locator('.sh-rm .t-danger').tap()  # asked on a page of its own since 26 December
    s.p.wait_for_timeout(1200)
    yes(s.p.locator('.lb-card').count() == 1 and s.p.locator('.h-hold').count() == 0, 'moves: a card taken out with the three dots is still there')
    over(s, 'moves, the three dots')


# Every frame from now on: anything that must never be read, how many moves the browser made, and whether the growing box was ever seen.
WATCH = "() => { window.__w = { v: 0, box: 0, lost: 0 }; const g = document.startViewTransition?.bind(document); if (g && !window.__g) { window.__g = 1; document.startViewTransition = (f) => (window.__w.v++, g(f)); } (function f() { const o = document.querySelector('.lb-over:not([data-rest]):not([data-wait])'); if (o) window.__w.box++; if (/not on this device/.test(document.body.innerText)) window.__w.lost++; requestAnimationFrame(f); })(); }"


# What a finger does, one that stays down for a third of a second as a slow one does, and what the page does about it, in thousandths of a second.
SWIFT = """() => { const t0 = performance.now(), w = (window.__q = { cover: [], sent: [], host: [], still: [], run: [], v: 0, click: 0 }), at = () => performance.now() - t0;
  if (window.__qon) return; window.__qon = 1;
  const g = document.startViewTransition?.bind(document); if (g) document.startViewTransition = (f) => (window.__q.v++, g(f));
  window.addEventListener('click', () => (window.__q.click = window.__at()), true);
  const A = Element.prototype.animate; Element.prototype.animate = function (...a) { if (this.classList.contains('lb-over') && 'transform' in a[0][0]) window.__q.sent.push(window.__at()); return A.apply(this, a); };
  new MutationObserver((l) => l.forEach((m) => m.addedNodes.forEach((n) => { if (n.nodeType !== 1) return; for (const [k, q] of [['cover', '.lb-cover'], ['host', '.ap-hosted'], ['still', '.h-peek-last'], ['run', '.h-peek-frame']]) if (n.matches(q) || n.querySelector(q)) window.__q[k].push(window.__at()); }))).observe(document.body, { childList: true, subtree: true }); }"""
SWIFT = SWIFT.replace("if (window.__qon) return;", "window.__at = at; if (window.__qon) return;")
DOWN = "([q, n, k]) => { const e = document.querySelectorAll(q)[n], r = e.getBoundingClientRect(), o = { bubbles: true, cancelable: true, pointerId: 5, isPrimary: true, button: 0, pointerType: 'touch', clientX: r.left + Math.min(40, r.width / 2), clientY: r.top + Math.min(40, r.height / 2) }; k === 'click' ? e.click() : e.dispatchEvent(new PointerEvent(k, o)); }"


def part_swift(pw, b):
    """What stands between a tap and the first moving picture, and what goes on after the last (30 December 2026)."""
    s = phone(b, ['calories', 'weight', 'budget', 'water'], q='', extra=lambda x: x.update({'lib-look': ''}))
    ready(s)
    p = s.p
    q = lambda: p.evaluate('() => window.__q')
    def tap(sel, n=0, hold=330):
        for k in ('pointerdown', 'pointerup', 'click'):
            p.evaluate(DOWN, [sel, n, k])
            if k == 'pointerdown': p.wait_for_timeout(hold)  # timing: how long the finger is down
    p.evaluate("() => { document.querySelector('.h-bans').kept = 1; }")
    p.evaluate(SWIFT)
    tap('.h-ban', 1); p.wait_for_timeout(700)  # timing: the move this test watches is over by then
    w = q()
    yes(len(w['cover']) == 1 and w['cover'][0] < w['click'], f'swift: the picture that stood ready under the finger is made anew after the tap: {w}')
    yes(w['sent'] and w['host'] and w['sent'][0] < w['host'][0], f'swift: the card waits until the page of its app is put up: {w}')
    opened(s, 'swift: opened', p.evaluate("() => document.querySelector('.lb-over') && location.hash.slice(4)"))
    p.wait_for_timeout(2600)  # timing: the move this test watches is over by then
    yes(p.locator('.h-peek-last').count() == 4, f'swift: {p.locator(".h-peek-last").count()} of 4 pictures stand ready in the library under an open app')
    p.evaluate(SWIFT)
    tap('.hb-home'); p.wait_for_timeout(500)  # timing: the move this test watches is over by then
    w = q()
    yes(p.evaluate("() => document.querySelector('.h-bans').kept === 1") and not w['still'], f'swift: the library is made anew on the way back to it: {w}')
    # Another card, tapped while the app before it is still settling.
    before = p.evaluate("() => !!document.querySelector('.lb-over')")
    tap('.h-ban', 2, 120)
    p.wait_for_timeout(300)  # timing: the move this test watches is over by then
    yes(before, 'swift: the app before was in its card already, so nothing was tried')
    yes(q()['v'] == 0 and p.evaluate("() => { const o = document.querySelector('.lb-over'); return !!o && !o.hasAttribute('data-wait'); }"), f'swift: another card tapped as an app goes home does not grow: the browser changes the screens {q()["v"]} times')
    opened(s, 'swift: another one straight after', p.evaluate('() => location.hash.slice(4)'))
    p.wait_for_timeout(2600)  # timing: the move this test watches is over by then
    # The two seconds after it has landed belong to whoever goes on.
    p.evaluate(SWIFT)
    tap('.hb-home', 0, 60)
    shut(s, 'swift: gone back')
    w = q()
    p.wait_for_timeout(max(0, 1700 - int(p.evaluate('() => window.__at()') - w['click'])))  # timing: the move this test watches is over by then
    w = q()
    yes(not [t for t in w['run'] if t < w['click'] + 1700], f'swift: apps start again on the cards {[round(t - w["click"]) for t in w["run"]]} ms after the tap')
    p.evaluate(DOWN, ['.h-ban', 3, 'pointerdown'])
    p.evaluate("() => window.dispatchEvent(new PointerEvent('pointermove', { pointerId: 5, clientX: 1, clientY: 1 }))")
    n = len(q()['run'])
    p.wait_for_timeout(1500)  # timing: the move this test watches is over by then
    yes(len(q()['run']) <= n + 1, f'swift: {len(q()["run"]) - n} apps start on the cards under a finger')
    p.evaluate("() => window.dispatchEvent(new PointerEvent('pointercancel', { pointerId: 5, bubbles: true }))")
    try: p.wait_for_function("() => document.querySelectorAll('.h-peek-frame.is-shown').length === 4", timeout=15000)
    except Exception: no('swift: left alone, the apps on the cards never start again')
    over(s, 'swift')
    # What is put in an app is on its card on the way back, though the library was there all the time.
    s = phone(b, ['water', 'habits'], q='')
    ready(s)
    p = s.p
    i = p.evaluate("() => [...document.querySelectorAll('.h-ban')].findIndex((e) => e.dataset.tid.startsWith('water'))")
    p.locator('.h-ban').nth(i).tap(); opened(s, 'swift: water', p.evaluate('() => location.hash.slice(4)'))
    p.wait_for_timeout(1600)  # timing: the move this test watches is over by then
    was = p.evaluate("() => document.querySelector('.h-ban[data-tid^=water] .h-peek-last')?.srcdoc || ''")
    f = next(x for x in p.frames if x.parent_frame and x.evaluate("() => /ml|oz/.test(document.body.innerText) && !!document.querySelector('button')") and x.frame_element().evaluate("(e) => e.classList.contains('ap-frame')"))
    said = f.evaluate("() => document.body.innerText")
    f.evaluate("() => { const e = [...document.querySelectorAll('button')].find((x) => /\\+|\\d+ ?(ml|fl oz)|Add|Glass/i.test(x.textContent) && x.offsetWidth); e && e.click(); }")
    p.wait_for_timeout(400)  # timing: the move this test watches is over by then
    if yes(f.evaluate("() => document.body.innerText") != said, 'swift: nothing was drunk, so nothing was tried'):
        try: p.wait_for_function("(was) => { const e = document.querySelector('.h-ban[data-tid^=water] .h-peek-last'); return !!e && e.srcdoc !== was; }", arg=was, timeout=12000)
        except Exception: no('swift: the card an app goes back into still has the picture from before')
    over(s, 'swift, saved')


def part_edges(pw, b):
    kinds = ['calories', 'journal', 'water', 'habits']
    s = phone(b, kinds, q='', at='#/t/water2')
    p = s.p
    p.evaluate(WATCH)
    opened(s, 'edges: opened by a link', 'water2')
    p.wait_for_timeout(5000)  # its picture is taken, unseen
    yes(not p.locator('.ap-sit').count(), 'edges: what takes the picture of an app opened by a link is still there')
    p.locator('.hb-home').tap()
    e = shut(s, 'edges: opened by a link, and home')
    w = p.evaluate('() => window.__w')
    yes(e['first'] == 'water2' and w['box'] > 3 and not w['v'], f'edges: opened by a link, it does not go into a card at the top: {e["first"]} {w}')
    ready(s)
    # One that can be locked: no picture of it is kept, so its own plain page comes up over the card.
    i = p.evaluate("() => [...document.querySelectorAll('.h-ban')].findIndex((x) => x.dataset.tid === 'journal1')")
    p.evaluate(WATCH.replace('window.__w = {', 'window.__w = window.__w0 = {'))
    p.locator('.h-ban').nth(i).tap()
    opened(s, 'edges: one that can be locked', 'journal1')
    p.evaluate('() => history.back()')
    shut(s, 'edges: one that can be locked, back')
    ready(s)
    # The hold menu's Open.
    box = p.locator('.h-ban').nth(1).bounding_box()
    want = p.locator('.h-ban').nth(1).get_attribute('data-tid')
    x, y = box['x'] + 60, box['y'] + 60
    p.evaluate("([x, y]) => document.elementFromPoint(x, y).dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerId: 5, button: 0, clientX: x, clientY: y, pointerType: 'touch' }))", [x, y])
    p.wait_for_selector('.h-hold-act', timeout=4000)
    p.wait_for_timeout(700)  # timing: it has landed, and nothing may move after
    p.locator('.h-hold-act').first.tap()
    opened(s, 'edges: opened from the hold menu', want)
    # Left by the phone's own swipe: it has moved the pages, so nothing of ours moves.
    p.evaluate("() => { window.__w.box = window.__w.v = 0; Object.defineProperty(PopStateEvent.prototype, 'hasUAVisualTransition', { configurable: true, get: () => true }); history.back(); }")
    shut(s, 'edges: swiped back by the phone')
    w = p.evaluate('() => window.__w')
    yes(w['box'] <= 1 and not w['v'], f'edges: swiped back by the phone, and moved by us again: {w}')
    ready(s)
    # The page before is the same app under another address (its own notification does that): pulled down, it stood there shrunk.
    p.evaluate("() => { location.hash = '#/t/water2?fresh=1'; }"); opened(s, 'edges: new', 'water2')
    p.evaluate("() => { location.hash = '#/t/water2'; }"); p.wait_for_timeout(400)  # timing: the same app, told twice
    e = p.locator('.hb-name').bounding_box()
    p.evaluate(PULL, [e['x'] + 10, e['y'] + 10])
    shut(s, 'edges: pulled down with the same app before it')
    over(s, 'edges')
    # A card half off the screen, in a long library.
    s = phone(b, ['calories', 'weight', 'water', 'habits', 'budget', 'todo'], '375x667', q='')
    ready(s)
    p = s.p
    p.evaluate(WATCH)
    p.evaluate("() => { const l = document.querySelector('.h-bans'), c = l.children[1].offsetTop - l.offsetTop; l.scrollTop = c + 60; }")
    p.wait_for_timeout(900)
    id = p.evaluate("() => { const t = document.querySelector('.h-bans').getBoundingClientRect().top + 30; const c = document.elementFromPoint(80, t).closest('.h-ban'); window.__c = [80, t]; return c.dataset.tid; }")
    p.touchscreen.tap(*p.evaluate('() => window.__c'))
    opened(s, 'edges: a card half off the screen', id)
    yes(p.evaluate('() => window.__w.box') > 3, 'edges: a card half off the screen does not grow')
    # Removed while it is open.
    p.evaluate("(id) => { window.__w.lost = 0; }", id)
    over(s, 'edges, half off')
    s = phone(b, ['water', 'habits', 'budget'], q='apple=1', extra=lambda x: x['settings'].update(age='adult'))
    ready(s)
    p = s.p
    p.evaluate(WATCH)
    p.locator('.h-ban').first.tap()
    opened(s, 'edges: opened, to be removed', 'budget2')
    p.wait_for_timeout(800)
    # On its way up from under the screen a sheet must not make our page one that scrolls: a box in it that takes the cursor would push everything up.
    p.evaluate("() => { const a = document.getElementById('app'), w = (window.__up = { most: 0, n: 0 }); (function f() { if (document.querySelector('.k-sheet-wrap, .pp')) { w.n++; w.most = Math.max(w.most, a.scrollHeight - a.clientHeight); } if (w.n < 60) requestAnimationFrame(f); })(); }")
    p.locator('.hb-gear').tap()
    p.wait_for_timeout(700)  # timing: it has landed, and nothing may move after
    w = p.evaluate('() => window.__up')
    yes(w['n'] > 3 and w['most'] <= 1, f'edges: a sheet on its way up makes our page one that scrolls, by {w["most"]} points (seen {w["n"]} times)')
    p.locator('.mn-bad').tap()
    p.wait_for_timeout(700)  # timing: it has landed, and nothing may move after
    p.locator('.sh-rm .t-danger').tap()
    e = shut(s, 'edges: removed while open')
    yes(e['first'] != 'budget2' and p.locator('.h-ban').count() == 2, 'edges: removed while open, and still there')
    yes(not p.evaluate('() => window.__w.lost'), f'edges: removed while open: "not on this device" is read for {p.evaluate("() => window.__w.lost")} frames')
    over(s, 'edges, removed')
    # Reported: grey, with no picture. The browser's own move, and its page says why.
    s = phone(b, ['water', 'habits', 'budget'], q='apple=1', extra=lambda x: (x['settings'].update(age='adult'), x.update({'hidden-apps': {'budget2': 1}})))
    ready(s)
    p = s.p
    p.evaluate(WATCH)
    if yes(p.locator('.h-ban.is-hid').count() == 1, 'edges: the reported app is not grey'):
        p.locator('.h-ban.is-hid').tap()
        p.wait_for_timeout(1500)
        yes(p.evaluate('() => window.__w.box') <= 1, 'edges: a reported app grows out of a card with no picture')
        p.evaluate('() => history.back()')
        shut(s, 'edges: a reported app, back')
    over(s, 'edges, reported')


def part_row(pw, b):
    for look in ('1', '2', '3', '4'):
        s = phone(b, ['calories', 'water', 'habits'], q='', extra=lambda x: x.update({'lib-look': look}))
        ready(s, look)
        p = s.p
        p.evaluate("() => document.querySelector('.lb-next').scrollIntoView({ block: 'end' })")
        p.wait_for_timeout(700)  # timing: it has landed, and nothing may move after
        at = "() => { const l = document.querySelector('.lb .h-next-list'); return l && { n: l.children.length, end: l.scrollLeft + l.clientWidth >= l.scrollWidth - 1, films: document.querySelectorAll('video').length, parts: [...new Set([...l.children].map((e) => [...e.children].map((x) => x.className).join()))], words: Math.max(...[...l.children].slice(0, 12).map((e) => { const w = e.querySelector('.h-next-words'), r = document.createRange(); r.selectNodeContents(w); return r.getBoundingClientRect().width - w.getBoundingClientRect().width; })), first: l.children[0].getBoundingClientRect().left }; }"
        a = p.evaluate(at)
        if not yes(a, f'row, look {look}: there is no Make another'): continue
        yes(a['parts'] == ['h-next-pic,h-next-words'] and not a['films'] and near(a['first'], 20, 1.5) and a['words'] <= 0.5, f'row, look {look}: {a}')
        for _ in range(6):
            p.evaluate("() => { const l = document.querySelector('.lb .h-next-list'); l.scrollTo({ left: l.scrollLeft + 900, behavior: 'instant' }); }")
            p.wait_for_timeout(250)
        yes(not p.evaluate(at)['end'], f'row, look {look}: it ends')
        over(s, f'row, look {look}')


def part_switch(pw, b):
    s = phone(b, ['calories', 'water', 'habits'], q='')
    ready(s)
    yes(not s.p.locator('.lb').count() and s.p.locator('.h-peek').count() == 3, 'switch: with nothing picked another look is drawn')
    over(s, 'switch')


WISHED = ('<!DOCTYPE html><html><head><title>Bedtime Game</title><style>body{font:17px -apple-system,sans-serif;margin:0;padding:20px;background:#fff7e8;color:#222}h1{font-size:28px}</style></head>'
          '<body><h1>Bedtime Game</h1><p>Guess the animal before the lights go out.</p><button id="go">Start</button><script>/* ' + 'x' * 600 + ' */</script></body></html>')


TURNS = WISHED.replace('<script>/*', '<canvas id="c" width="100" height="100"></canvas><script>var k=0;(function f(){k++;window.__k=k;document.getElementById("c").getContext("2d").fillRect(k%90,20,9,9);requestAnimationFrame(f)})();/*')


def part_lives(pw, b):
    """An app that draws itself all the time (a turning sky) goes on for as long as its card is in sight: it stood still after six seconds (Julian's recording,
    1 January 2027, 0:21: "it's just stopped for some reason"). At most every other picture, so the library still glides."""
    def add(x):
        x['tools'].append({**x['tools'][0], 'id': 'own9', 'name': 'My Sky'})
        x['app:own9'] = TURNS
        x['last-open'] = 'own9'
    s = phone(b, ['todo', 'water', 'habits', 'journal', 'sleep', 'budget', 'meals', 'quit'], q='', extra=add)
    count = lambda: next((n for n in (f.evaluate('() => window.__k || 0') for f in s.p.frames[1:] if not f.is_detached()) if n), 0)
    until = time.time() + 15
    while count() < 365 and time.time() < until: s.p.wait_for_timeout(250)
    at = count()
    s.p.wait_for_timeout(1500)  # timing: how much it draws in that time is what is measured
    more = count() - at
    yes(at >= 360 and 12 <= more <= 75, f'lives: a turning sky on a card in sight: {at} pictures, then {more} in a second and a half')
    over(s, 'lives')


def part_own(pw, b):
    """An app made from somebody's own words has no drawing of ours: in every look its card shows the app itself, in the top half of a phone, and never a bare letter
    (Julian's recording, 1 January 2027: "Why is the bedtime game at B? Why is it not normal?"). Every card of a look is one size, and the top of version 2 is a phone too."""
    def add(x):
        x['tools'].append({**x['tools'][0], 'id': 'own9', 'name': 'Bedtime Game'})
        x['app:own9'] = WISHED
        x['last-open'] = 'own9'
        x['lib-look'] = look
    for look in ('1', '2', '4'):
        s = phone(b, ['todo', 'water', 'habits', 'journal'], q='', extra=add)
        for _ in range(60):
            if s.p.evaluate("() => !!document.querySelector('[data-tid=own9] .pt-page')"): break
            s.p.wait_for_timeout(250)
        v = s.p.evaluate("""() => { const own = document.querySelector('[data-tid=own9]'), r = (e) => e && [Math.round(e.getBoundingClientRect().width), Math.round(e.getBoundingClientRect().height)];
          const pt = own && own.querySelector('.pt'), pic = own && own.querySelector('.lb-pic');
          return { letter: !!own && !!own.querySelector('.lb-mark'), phone: r(pt), corner: pt && parseFloat(getComputedStyle(pt).borderTopLeftRadius), pic: r(pic), cut: !!pt && pt.getBoundingClientRect().bottom > pic.getBoundingClientRect().bottom,
            sizes: [...new Set([...document.querySelectorAll('.lb-card, .lb-line')].map((e) => r(e).join('x')))], hero: r(document.querySelector('.lb-hero .pt')) }; }""")
        yes(v['phone'] and not v['letter'], f'own, look {look}: the app somebody asked for stands as a letter: {v}')
        yes(len(v['sizes']) == 1, f'own, look {look}: the cards are of several sizes: {v["sizes"]}')
        if v['phone']: yes(abs(v['phone'][1] / v['phone'][0] - 149.6 / 71.5) < 0.08 and v['cut'], f'own, look {look}: its phone is not the top half of an iPhone: {v}')
        if look == '2': yes(v['hero'] and v['hero'][0] >= 200, f'own, look 2: the one at the top is not its real screen: {v["hero"]}')
        if OPT.get('shots'): s.p.screenshot(path=os.path.join(OPT['shots'], f'own-{look}.png'))
        over(s, f'own, look {look}')


def part_big(pw, b):
    """The phone's text at 135% on small phones, and names nobody planned for (the "try to break it" test, 1 January 2027): no line of words is cut off at a card's foot, no
    ordinary word breaks in two, an emoji's half is never drawn as an app's letter, and one long word stays beside the picture on You."""
    grow = subprocess.run(['node', 'scripts/big-text.mjs'], cwd=ROOT, capture_output=True, text=True, check=True).stdout
    SIZES['320x568'] = (320, 568, 0, 0)
    def add(x):
        for t, n in zip(x['tools'], ('Christmas Shopping', 'Supercalifragilisticexpiali', '\U0001f525 Streaks', 'Budget')): t['name'] = n
        # One the AI wrote, its line three lines long beside a phone (the same test again, at 375 wide).
        x['tools'].append({**x['tools'][0], 'id': 'own9', 'name': 'Christmas Planner'})
        x['app:own9'] = WISHED.replace('Bedtime Game', 'Christmas Planner').replace('<html>', '<!--\nNAME: Christmas Planner\nIDEA: Christmas in one place\nSHORT: Gifts, budget and family plans\n--><html>', 1)
    for size in ('375x667', '320x568'):
        s = phone(b, ['shopping', 'calories', 'habits', 'budget'], size, q='apple=1', extra=add)
        s.p.wait_for_selector('.h-ban-name')
        yes([x[0] for x in s.p.evaluate("() => [...document.querySelectorAll('.h-ban .h-icon2-mark')].map((e) => e.textContent.trim())")] == ['B', 'C', 'S', 'S', 'C'], f'big {size}: the letters of the apps are {s.p.evaluate("() => [...document.querySelectorAll(`.h-ban .h-icon2-mark`)].map((e) => e.textContent)")}')
        s.p.wait_for_timeout(2500)  # timing: the cards have come, as somebody has them before they make their text larger
        s.p.add_script_tag(content=grow)
        s.p.evaluate('() => bigText(135)')
        s.p.wait_for_timeout(700)  # timing: the letters have grown
        if OPT.get('shots'): s.p.screenshot(path=os.path.join(OPT['shots'], f'big-{size}.png'))
        cut = s.p.evaluate("""() => [...document.querySelectorAll('.h-ban')].filter((c) => { const i = c.querySelector('.h-ban-idea'), n = c.querySelector('.h-ban-name'); const a = c.getBoundingClientRect();
          return i && (i.getBoundingClientRect().bottom > a.bottom + 1 || n.getBoundingClientRect().bottom > i.getBoundingClientRect().top + 1); }).map((c) => c.querySelector('.h-ban-name').textContent)""")
        yes(not cut, f'big {size}: cut off at the foot of their cards: {cut}')
        split = """(q) => [...document.querySelectorAll(q)].flatMap((e) => { const out = [], w = document.createTreeWalker(e, 4); for (let n; (n = w.nextNode());) for (const m of n.data.matchAll(/[A-Za-z]{2,12}/g)) { if (n.data.match(/[A-Za-z]{13,}/)) continue;
          const r = document.createRange(); r.setStart(n, m.index); r.setEnd(n, m.index + m[0].length); if (new Set([...r.getClientRects()].map((x) => Math.round(x.top))).size > 1) out.push(m[0]); } return out; })"""
        got = s.p.evaluate(split, '.h-ban-name, .h-ban-idea')
        yes(not got, f'big {size}: words broken in two on the cards: {got}')
        s.p.evaluate("() => { location.hash = '#you'; }")
        s.p.wait_for_selector('.y2-app')
        s.p.wait_for_timeout(1200)  # timing: the page has come
        got = s.p.evaluate(split, '.y2-app-t > *')
        yes(not got, f'big {size}: words broken in two on You: {got}')
        over_ = s.p.evaluate("() => [...document.querySelectorAll('.y2-app')].filter((c) => [...c.querySelectorAll('.y2-app-t > *')].some((e) => { const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect().right > c.querySelector('.y2-app-p').getBoundingClientRect().left; })).map((c) => c.innerText)")
        yes(not over_, f'big {size}: words over a picture on You: {over_}')
        over(s, f'big {size}')


PARTS = {'lives': part_lives, 'big': part_big, 'own': part_own, 'cuts': part_cuts, 'facts': part_facts, 'page': part_page, 'looks': part_looks, 'moves': part_moves, 'edges': part_edges, 'row': part_row, 'switch': part_switch, 'swift': part_swift}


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
