"""Do the bots see? (23 December 2026.) A copy of the web build with one fault planted at a time: each has to be named as what it is, and the
same steps on the same screens with nothing planted have to name nothing. python3 tests/bots.py --prove"""
import json, os, shutil, time

# In the page's head, before the app. P(fn) puts a button "Planted" on the screen that does fn.
HEAD = r"""<script>(() => { const which = new URLSearchParams(location.search).get('plant'); if (!which || which === '-') return;
const ready = (f) => { const t = setInterval(() => { if (document.querySelector('#app .scr')) { clearInterval(t); setTimeout(f, 300); } }, 50); };
const P = (fn) => ready(() => { const b = document.createElement('button'); b.className = 'planted'; b.textContent = 'Planted'; b.style.cssText = 'position:fixed;left:20px;top:60px;z-index:99999;width:120px;height:48px;background:#06c;color:#fff;border-radius:12px'; if (fn) b.onclick = () => { if (which !== 'lost tap' && which !== 'late') b.setAttribute('data-done', Math.random()); fn(b); }; document.body.append(b); });
const cover = (css) => { const c = document.createElement('div'); c.style.cssText = 'position:fixed;inset:0;z-index:999999;' + css; document.body.append(c); return c; };
const list = () => [...document.querySelectorAll('.app *')].filter((e) => /auto|scroll/.test(getComputedStyle(e).overflowY) && e.scrollHeight > e.clientHeight + 200)[0];
({
  dead: () => P(null),
  'lost tap': () => { let n = 0; P((b) => { if (n++) b.textContent = 'Planted, twice'; }); },
  late: () => P((b) => setTimeout(() => { b.textContent = 'Late'; }, 700)),
  blank: () => P((b) => { document.getElementById('root').style.display = 'none'; b.remove(); }),
  flash: () => P(() => { const c = cover('background:#fff'); setTimeout(() => c.remove(), 320); }),
  jump: () => P(() => setTimeout(() => { document.querySelector('.app .scr').style.marginTop = '46px'; }, 1900)),
  rolls: () => P(() => setTimeout(() => { list().scrollTop += 120; }, 2300)),
  sheet: () => P(() => { const w = document.createElement('div'); w.className = 'k-sheet-wrap'; w.innerHTML = '<div class="k-sheet" role="dialog" aria-label="Planted sheet"><div class="k-sheet-head"><h2 class="h2">Planted sheet</h2><button type="button" aria-label="Close">x</button></div><p>It has a way out that does nothing.</p></div>'; document.getElementById('app').append(w); }),
  handle: () => P(() => { const w = document.createElement('div'); w.className = 'ui-sheet is-open'; w.setAttribute('aria-label', 'Planted sheet'); w.style.cssText = 'position:fixed;left:0;right:0;bottom:0;height:300px;background:#eee;z-index:99999'; w.innerHTML = '<div class="ui-sheet-grab" style="height:24px">=</div><button type="button">Close</button>'; w.querySelector('button').onclick = () => w.remove(); document.body.append(w); }),
  slow: () => P(() => { let n = 0; const f = () => { const t = performance.now(); while (performance.now() - t < 140); if (++n < 7) setTimeout(f, 30); }; f(); }),
  error: () => P(() => { document.title = 'x'; throw new Error('a planted error'); }),
  stuck: () => P(() => { cover('background:transparent'); history.back = () => {}; }),
  words: () => ready(() => { const s = document.createElement('div'); s.style.cssText = 'position:absolute;left:30px;top:300px;z-index:9999;font:20px system-ui'; s.innerHTML = '<p style="margin:0;white-space:nowrap">Words that lie here</p><p style="margin:-20px 0 0;white-space:nowrap">Others on top of them</p>'; document.querySelector('.app .scr').append(s); }),
  scroll: () => addEventListener('touchmove', (e) => e.preventDefault(), { passive: false, capture: true }),
  half: () => new MutationObserver(() => document.querySelectorAll('.ap-frame.is-loaded').forEach((f) => f.classList.remove('is-loaded'))).observe(document, { subtree: true, childList: true, attributes: true }),
  twice: () => P(() => { location.hash = '#/you?k=' + Math.random(); }),
  gone: () => { const put = IDBObjectStore.prototype.put; let t = 0; IDBObjectStore.prototype.put = function (v, k) { if (String(k).startsWith('d:')) { t = t || Date.now(); if (Date.now() - t > 5000) v = {}; } return put.call(this, v, k); };
    setInterval(() => { if (!t || Date.now() - t < 5000) return; const q = indexedDB.open('keyval-store'); q.onsuccess = () => { const s = q.result.transaction('keyval', 'readwrite').objectStore('keyval'); put.call(s, {}, 'd:shopping'); }; }, 1000); },
}[which] || (() => {}))(); })()</script>"""

B = {'k': 'button|Planted|planted', 'i': 0, 'in': 'top', 'type': '', 'mode': ''}
TAP, REST = {'do': 'tap', **B}, {'do': 'rest', 'ms': 3200}
UP = {'do': 'scroll', 'x': 200, 'y': 600, 'by': 260}
CLOSE = {'do': 'close', 'ways': ['pull', 'dark', 'close']}
# name: (the screen's seed, the engines, the steps, what it must be called)
W, C = 'webkit', 'chromium'
PLANTS = {
    'dead': ('you', (W, C), [TAP]), 'lost tap': ('you', (W,), [TAP]), 'late': ('you', (C,), [TAP]), 'blank': ('you', (W,), [TAP]), 'flash': ('you', (W, C), [TAP, REST]), 'jump': ('you', (W, C), [TAP, REST]),
    'rolls': ('library full', (W,), [TAP, {'do': 'rest', 'ms': 3600}]), 'sheet': ('you', (W, C), [TAP, CLOSE]), 'handle': ('you', (W, C), [TAP, CLOSE]), 'slow': ('you', (C,), [TAP, REST]), 'error': ('you', (W,), [TAP]),
    'stuck': ('you', (W,), [TAP] + [{'do': 'swipe', 'pts': [[200, 500], [90, 500]], 'ms': 200}] * 5 + [{'do': 'way out'}]), 'words': ('you', (W, C), [REST]), 'scroll': ('library full', (W, C), [UP]), 'half': ('app shopping', (W,), [REST]),
    'twice': ('you', (W,), [{'do': 'double', **B}]), 'gone': ('app shopping', (W,), None),
}


def prove(bots):
    from playwright.sync_api import sync_playwright
    place = bots.OUT / 'planted'; shutil.rmtree(place, ignore_errors=True); shutil.copytree(bots.DIST, place)
    page = place / 'index.html'; page.write_text(page.read_text().replace('<head>', '<head>' + HEAD, 1))
    only = [x for x in bots.OPT.get('only', '').split(',') if x]
    s, bad, t0 = bots.serve(bots.PORT), [], time.time()
    def job(where, engine): return {**(next(j for j in bots.JOBS if j['place'] == where and not j['at']) if where != 'app shopping' else {**bots.JOBS[0], 'place': where, 'hash': 't/shopping', 'at': ''}), 'engine': engine, 'size': bots.PRO, 'how': 'ok', 'dark': False}
    with sync_playwright() as pw:
        for e in bots.OPT.get('engine', f'{W},{C}').split(','):
            b = bots.launch(pw, e)
            for name, (where, engines, steps) in PLANTS.items():
                if e not in engines or only and name not in only: continue
                for plant in (name, '-'):  # planted; and the same on the screen as it is
                    bot = bots.Bot(b, job(where, e), bots.PORT, plant=plant)
                    if steps is None:  # an entry that is kept, and then is not
                        for _ in range(20):  # the app is there, with its box
                            if any(c['type'] in ('text', 'search') for c in (bot.snap()['i'] or {}).get('controls') or []): break
                            bot.wait(400)
                        do = [{'do': 'type', 'k': k, 'i': 0, 'in': 'app', 'type': 'text', 'mode': '', 'words': 'Plum bade', 'mark': 'Plum bade', 'enter': True} for k in [next((c['k'] for c in (bot.snap()['i'] or {}).get('controls') or [] if c['type'] in ('text', 'search')), 'none')]] + [{'do': 'rest', 'ms': 1500}, REST, REST]
                    else: do = [x for x in steps if plant == name or not x.get('k') == B['k']]
                    try:
                        for i, x in enumerate(do): bot.steps.append(x); bot.one(x, i); bot.keep()
                        bot.skip.append((time.time() - bot.t0 - .1, 1e9))
                    finally: bot.film()
                    got = [f['kind'] for f in bot.faults]
                    if plant == name:
                        ok = name in got
                        print(f'  {e:9} {name:9} {"caught" if ok else "MISSED"}: ' + ('; '.join(f'{f["kind"]}: {f["say"][:110]}' for f in bot.faults if f['kind'] == name) or str([(f['kind'], f['say'][:90]) for f in bot.faults])), flush=True)
                        if not ok: bad.append(f'{e} {name}: missed')
                        if name == 'gone' and not bot.marks: bad.append('gone: nothing could be typed')
                    elif got:
                        print(f'  {e:9} {name:9} FALSE ALARM with nothing planted: ' + '; '.join(f'{f["kind"]}: {f["say"][:160]}' for f in bot.faults), flush=True); bad.append(f'{e} {name}: false alarm')
            b.close()
    s.shutdown()
    print(f'prove: {len(bad)} wrong, {time.time() - t0:.0f} s' + ''.join('\n  ' + x for x in bad))
    return 1 if bad else 0
