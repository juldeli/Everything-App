"""An app somebody has used for years (28 December 2026). Julian: "How is it gonna work if a medicine student wants to save 200 flash card sets".
Until then an app that was full refused every save, still said "added", and what was added was gone at the next opening.

  - full: our page says so, the app's own "added" does not stand, what was there stays, and once something is deleted the rest is kept
  - nearly full is said once, and not again at the next opening
  - photos: 6 million letters of them, kept beside the app, whole again after a start, each stored once, gone with the photo and with the app
  - what an older version stored opens as it is, and an app with few photos is stored exactly as before
  - a big app's last save is there when it is closed at once, and odd values (a date, a gap) arrive as they always did
  - a new app is opened once with 2,000 entries in it, and one that stands still or breaks is found

  python3 tests/heavy.py [--engine=webkit] [--only=photos]      (needs a build in dist/, or DIST=...)"""
import functools, http.server, os, pathlib, shutil, subprocess, sys, tempfile, threading, time
os.environ.setdefault('PORT', '8798')
import sealed as S
from playwright.sync_api import sync_playwright

PIC = "const pic = (n) => 'data:image/jpeg;base64,' + (n + 'x').repeat(20000).slice(0, 20000);"
SMALL = S.app('<h1>Records</h1>', PIC, 'Records')
now = int(time.time() * 1000)
DAY = 86400000


def cards(sets, per, pad=0):
    s = {'sets': [], 'prog': {}, 'days': {}, 'ach': {k: now for k in ('first', 'streak3', 'streak7', 'perfect', 'speedy', 'learned', 'hundred')}, 'last': 'set0', 'srs': {}, 'log': {}, 'opt': {'newDay': 20, 'goal': 20, 'round': 7}}
    for i in range(sets):
        s['sets'].append({'id': f'set{i}', 'title': f'Set {i}', 'tl': 'en-GB', 'dl': 'en-GB', 'made': now - DAY * i, 'studied': now - DAY,
                          'cards': [{'id': f'c{i}x{j}', 't': f'Term {i} {j}', 'd': 'What it means. ' + 'm' * pad, 'star': False} for j in range(per)]})
    return {'cards:v2': s}


def said(w):
    return w.page.evaluate("document.body.innerText")


def app_said(f):
    return f.evaluate("(() => { const t = document.querySelector('.ui-toast.is-open'); return t ? t.innerText : ''; })()")


def again(w, name):
    w.page.evaluate("location.hash='#/'")
    w.page.wait_for_selector('.h-ban', timeout=20000)
    w.page.reload()
    w.page.wait_for_selector('.h-ban', timeout=20000)
    return w.enter(name)


def boxes(w):
    return w.page.evaluate("""async () => { const db = await new Promise((r) => { const q = indexedDB.open('keyval-store'); q.onsuccess = () => r(q.result); });
      return new Promise((r) => { const q = db.transaction('keyval').objectStore('keyval').getAllKeys(); q.onsuccess = () => r(q.result.filter((k) => String(k).startsWith('dp:'))); }); }""")


def until(w, true, ms=8000):
    """Waits for the thing itself: a save is written down up to 2.5 seconds after the last tap."""
    for _ in range(ms // 100):
        if true():
            return True
        w.page.wait_for_timeout(100)  # timing: looked at ten times a second
    return bool(true())


def nothing(w, words, ms=700):
    """Whether it stays unsaid for as long as it would take to say it."""
    return not until(w, lambda: words in said(w), ms)


def t_full(b, e):
    w = S.World(b, e)
    data = cards(100, 20, 2870)
    n = lambda f: f.evaluate("document.querySelector('#stats').innerText.replace(/\\n/g, ' ')")
    w.plant([('fc1', 'Med cards', S.model('flashcards'))], [['d:fc1', data]])
    f = w.enter('Med cards')
    had = n(f)
    assert had.startswith('100 Sets'), 'the sets did not open: ' + had
    # to the brim, by the app's own way of saving
    r = f.evaluate("(async () => { const s = await host.get('cards:v2'), c = s.sets[0].cards[0]; let size = 200000, all = 0; while (size > 200 && all < 2e7) { const was = c.d; c.d += 'z'.repeat(size); if (await host.set('cards:v2', s)) all += size; else { c.d = was; size = Math.floor(size / 3); } } return all; })()")
    assert 1000 < r < 2e7, 'an app can grow for ever, or not at all: ' + str(r)
    f = again(w, 'Med cards')
    f.evaluate("document.querySelector('#lib-row').click()")
    f.wait_for_selector('[data-libadd]')
    for _ in range(12):  # small sets: one of them is the one too many
        f.evaluate("document.querySelectorAll('[data-libadd]')[0].click()")
        if not nothing(w, 'Not saved', 500):
            break
    assert 'Not saved' in said(w), 'a full app kept nothing and nobody was told'
    assert until(w, lambda: 'added' not in app_said(f), 600), 'the app says "added" of what was not kept: ' + app_said(f)
    ok = f.evaluate("(async () => { const s = await host.get('cards:v2'); s.sets.splice(0, 1); return host.set('cards:v2', s); })()")
    assert ok is True, 'a full app cannot be emptied'
    f = again(w, 'Med cards')
    assert int(n(f).split()[0]) >= 99, 'sets that were there are gone: ' + n(f)
    return w


def t_meal(b, e):
    w = S.World(b, e)
    w.plant([('cal1', 'Mine', S.model('calories'))])
    f = w.enter('Mine')
    f.evaluate("(async () => { for (let i = 0, size = 1e6; size > 10; ) { if (await host.set('pad' + i, 'z'.repeat(size))) i++; else size = Math.floor(size / 4); } window.__full = 1; })()")
    f.wait_for_function("window.__full === 1", timeout=20000)
    until(w, lambda: 'Not saved' not in said(w))
    w.page.wait_for_timeout(1300)  # timing: the kit says nothing for 1.2 seconds after a save that was refused
    f.evaluate("UI.store.set('calories:v1', { big: 'q'.repeat(400000) }); UI.toast('Pasta added to snacks')")
    assert until(w, lambda: 'Not saved' in said(w), 2000), 'nobody was told'
    assert until(w, lambda: 'added' not in app_said(f), 600), 'the app says "added" of what was not kept: ' + app_said(f)
    f.evaluate("setTimeout(() => UI.toast('Something else'), 1500)")
    assert until(w, lambda: 'Something else' in app_said(f), 3000), 'after it, the app can say nothing any more'
    return w


def t_warn(b, e):
    w = S.World(b, e)
    w.plant([('rec1', 'Records', SMALL)])
    f = w.enter('Records')
    f.evaluate("host.set('a', 'z'.repeat(4000000))")
    assert nothing(w, '% full'), 'warned long before it is full'
    f.evaluate("host.set('b', 'z'.repeat(900000))")
    assert until(w, lambda: 'This app is 81% full' in said(w), 3000), 'no warning before an app is full'
    f = again(w, 'Records')
    f.evaluate("host.set('c', 1)")
    assert nothing(w, '% full'), 'warned again at every opening'
    f.evaluate("host.set('b', 1).then(() => host.set('a', 1)).then(() => host.set('a', 'z'.repeat(4900000)))")
    assert until(w, lambda: '% full' in said(w), 3000), 'emptied and filled again, and no warning'
    return w


def t_photos(b, e):
    w = S.World(b, e)
    w.plant([('rec1', 'Records', SMALL), ('rec2', 'Other', SMALL.replace('Records', 'Other'))])
    f = w.enter('Records')
    ok = f.evaluate("(async () => { const l = []; for (let i = 0; i < 300; i++) l.push({ id: i, name: 'Record ' + i, thumb: pic(i), again: i % 2 ? pic(i) : '' }); return host.set('all', { l }); })()")
    assert ok is True, 'three hundred photos do not fit'
    until(w, lambda: len(boxes(w)) >= 8 and w.read('d:rec1'))
    slim = w.page.evaluate("(v) => JSON.stringify(v).length", w.read('d:rec1'))
    many = boxes(w)
    size = sum(w.page.evaluate("(v) => JSON.stringify(v).length", w.read(k)) for k in many)
    assert slim < 60000 and len(many) >= 8, f'the photos are still inside what every tap saves: {slim} letters, {len(many)} boxes'
    assert size < 300 * 20000 * 1.02, f'a photo that is there twice is stored twice: {size}'
    f = again(w, 'Records')
    whole = "(async () => { const v = await host.get('all'); return [v.l.length, v.l.filter((x) => x.thumb === pic(x.id) && x.again === (x.id % 2 ? pic(x.id) : '')).length]; })()"
    assert f.evaluate(whole) == [300, 300], 'photos are not whole after a start: ' + str(f.evaluate(whole))
    # A photo deleted is gone from the phone, and the others stay.
    f.evaluate("(async () => { const v = await host.get('all'); v.l = v.l.slice(0, 40).concat(v.l.slice(250)); await host.set('all', v); })()")
    until(w, lambda: False, 1500)
    f = again(w, 'Records')
    assert until(w, lambda: sum(len(v) for k in boxes(w) for v in w.read(k).values()) < 95 * 20023), 'photos nobody has any more are still kept after a start'
    assert f.evaluate(whole) == [90, 90], 'photos are lost after others were deleted: ' + str(f.evaluate(whole))
    # Few photos: stored as always. An older version's whole value: opens, and moves over at its first save.
    f = again(w, 'Other')
    f.evaluate("host.set('one', { thumb: pic(1) })")
    until(w, lambda: w.read('d:rec2'))
    assert len(w.read('d:rec2')['one']['thumb']) == 20023, 'an app with one photo is stored in a new way'
    old = {'all': {'l': [{'id': i, 'thumb': 'data:image/jpeg;base64,' + (f'{i}x' * 20000)[:20000], 'again': ('data:image/jpeg;base64,' + (f'{i}x' * 20000)[:20000]) if i % 2 else ''} for i in range(60)]}}
    w.page.evaluate(S.STORE, [['d:rec2', old]])
    f = again(w, 'Other')
    assert f.evaluate(whole) == [60, 60], 'what an older version stored does not open'
    f.evaluate("(async () => { const v = await host.get('all'); v.l[0].name = 'x'; await host.set('all', v); })()")
    until(w, lambda: any(k.startswith('dp:rec2:') for k in boxes(w)))
    f = again(w, 'Other')
    assert f.evaluate(whole) == [60, 60] and any(k.startswith('dp:rec2:') for k in boxes(w)), 'an older app loses photos at its first save'
    # The app goes, and its photos with it, also where the page stopped halfway.
    w.page.evaluate(S.STORE, [['tools', [S.tool('rec1', 'Records')]]])
    db = "async () => { const db = await new Promise((r) => { const q = indexedDB.open('keyval-store'); q.onsuccess = () => r(q.result); }); await new Promise((r) => { const t = db.transaction('keyval', 'readwrite'); t.objectStore('keyval').delete('d:rec2'); t.oncomplete = () => r(); }); }"
    w.page.goto(S.SITE + '?i=t-secret#/')
    w.page.reload()
    w.page.wait_for_selector('.h-ban')
    w.page.evaluate(S.STORE, [['tools', [S.tool('rec1', 'Records')]]])
    w.page.evaluate(db)
    w.page.reload()
    w.page.wait_for_selector('.h-ban')
    until(w, lambda: not any(k.startswith('dp:rec2:') for k in boxes(w)), 3000)
    left = boxes(w)
    assert left and not any(k.startswith('dp:rec2:') for k in left), 'the photos of an app that is gone stay on the phone: ' + str(left)
    return w


def t_safe(b, e):
    """The phone is full for a while, and two pages are open at once (28 December 2026, the review of the first way): no photo is lost."""
    w = S.World(b, e)
    w.plant([('rec1', 'Records', SMALL)])
    f = w.enter('Records')
    whole = "(async () => { const v = await host.get('all'); return [v.l.length, v.l.filter((x) => x.thumb === pic(x.id)).length]; })()"
    put = "(n) => host.set('all', { l: Array.from({ length: n }, (_, i) => ({ id: i, thumb: pic(i) })) })"
    # big writes fail, small ones do not
    w.page.evaluate("""() => { const real = IDBObjectStore.prototype.put; window.__full = true;
      IDBObjectStore.prototype.put = function (v, k) { if (window.__full && String(k).startsWith('dp:')) { const q = real.call(this, v, k); this.transaction.abort(); return q; } return real.call(this, v, k); }; }""")
    f.evaluate(put, 40)
    until(w, lambda: (w.read('d:rec1') or {}).get('all'))
    assert len(w.read('d:rec1')['all']['l'][0]['thumb']) == 20023, 'a photo was let go of before its box was there'
    f.evaluate(put, 42)
    until(w, lambda: len(w.read('d:rec1')['all']['l']) == 42)
    f = again(w, 'Records')
    assert f.evaluate(whole) == [42, 42], 'a full phone lost photos: ' + str(f.evaluate(whole))
    f.evaluate(put, 43)  # there is room again
    assert until(w, lambda: len(boxes(w)) >= 1 and len(w.read('d:rec1')['all']['l'][0]['thumb']) < 100), 'the photos never reach their boxes once there is room'
    # The same app in two pages: each adds its own, and whichever writes last is whole.
    other = w.page
    w.page = w.ctx.new_page()
    w.page.route('**/functions/v1/**', lambda r: r.fulfill(status=200, content_type='application/json', headers={'access-control-allow-origin': '*', 'access-control-allow-headers': '*'}, body='{"ok":true,"key":true,"ai":true}'))
    w.page.goto(S.SITE + '?i=t-secret#/')
    w.page.wait_for_selector('.h-ban')
    g = w.enter('Records')
    g.evaluate(put, 70)
    until(w, lambda: len(w.read('d:rec1')['all']['l']) == 70)
    until(w, lambda: False, 1200)
    f.evaluate(put, 75)
    until(w, lambda: len(w.read('d:rec1')['all']['l']) == 75)
    until(w, lambda: False, 1200)
    g.evaluate("(async () => { const v = await host.get('all'); v.l = v.l.slice(5); v.l.forEach((x) => (x.seen = 1)); await host.set('all', v); })()")
    until(w, lambda: len(w.read('d:rec1')['all']['l']) == 65)
    f = again(w, 'Records')
    assert f.evaluate(whole) == [65, 65], 'two pages open at once lost photos: ' + str(f.evaluate(whole))
    other.close()
    f = again(w, 'Records')
    n, good = f.evaluate(whole)  # the page that closed last wrote last, as it always has: which list it is may differ, its photos may not
    assert n >= 65 and good == n, f'the clearing out took photos that are still there: {good} of {n}'
    # What an app cannot get round: something short sent after something big, a photo written over and over, text that only looks like one.
    got = f.evaluate("""(async () => { const ask = (k, v, j) => new Promise((r) => { const id = Math.random(); addEventListener('message', function on(e) { if (e.data && e.data.id === id) { removeEventListener('message', on); r(e.data.v); } }); parent.postMessage({ __host: 1, id, op: 'set', k, v, j }, '*'); });
      let kept = 0; for (let i = 0; i < 6; i++) { if (await ask('big' + i, 'z'.repeat(3000000))) kept++; await ask('big' + i, 'x', 1); await host.get('big' + i); }
      const fake = await ask('fake', 'x"data:image/' + 'z'.repeat(8000000)), deep = await ask('deep', '['.repeat(5000) + ']'.repeat(5000), 1);
      return [await host.get('big0'), fake, deep, await host.get('deep'), await ask('ok', 1)]; })()""")
    assert got == [None, False, True, None, True], 'an app can get round its limit, or stop its own saving: ' + str(got)
    return w


def t_quick(b, e):
    w = S.World(b, e)
    w.plant([('rec1', 'Records', SMALL)])
    f = w.enter('Records')
    f.evaluate("(async () => { const l = []; for (let i = 0; i < 20000; i++) l.push({ id: i, name: 'Entry ' + i, on: i % 3 === 0, gap: i % 5 ? 'z' : undefined }); await host.set('all', { l }); l[7].name = 'the last thing'; await host.set('all', { l }); window.__sent = 1; })()")
    f.wait_for_function("window.__sent === 1")
    f = again(w, 'Records')
    got = f.evaluate("(async () => { const v = await host.get('all'); return v && [v.l.length, v.l[7].name, v.l[3].on]; })()")
    assert got == [20000, 'the last thing', True], 'closed at once, a big app lost its last save: ' + str(got)
    # What text cannot hold goes as it always did.
    f.evaluate("(async () => { const l = []; for (let i = 0; i < 5000; i++) l.push(i); await host.set('odd', { l, when: new Date(86400000), m: new Map([[1, 2]]), nan: NaN }); })()")
    until(w, lambda: 'odd' in w.read('d:rec1'))
    f = again(w, 'Records')
    got = f.evaluate("(async () => { const v = await host.get('odd'); return [v.l.length, v.when instanceof Date && +v.when, v.m instanceof Map && v.m.get(1), Number.isNaN(v.nan)]; })()")
    assert got == [5000, 86400000, 2, True], 'a date or a gap is changed by being saved in a big app: ' + str(got)
    return w


def t_many(b, e):
    """The look at a new app with 2,000 entries in it (src/lib/many.ts): one that counts its list again for every row is found, one that does not is let be."""
    page = lambda body, name: S.app('<h1>Records</h1><div id="l"></div>', "const L = (host.imported || [])[0].rows; const box = document.getElementById('l'); window.addEventListener('load', () => {" + body + '});', name)
    row = "'<p>' + r.title + ', ' + r.artist + ' '"
    good = page(f"const sum = L.reduce((n, r) => n + r.amount, 0); box.innerHTML = L.slice(0, 50).map((r) => {row} + sum + '</p>').join('') + '<button>Show 50 more</button>'", 'Good')
    slow = page("let h = ''; const till = performance.now() + 2200; for (const r of L) { h += '<p>' + r.title + ' ' + L.filter((x) => new Date(x.date).toLocaleDateString('en-GB', { month: 'long' }) === new Date(r.date).toLocaleDateString('en-GB', { month: 'long' })).length + '</p>'; if (performance.now() > till) break; } box.innerHTML = h", 'Slow')
    broke = page("const f = (i) => i ? f(i - 1) + 1 : 0; box.textContent = L.length === 2000 ? missing(L) : ''", 'Broke')
    d = tempfile.mkdtemp()
    out = tempfile.mkdtemp()
    for n, h in (('good', good), ('slow', slow), ('broke', broke)):
        (pathlib.Path(d) / f'{n}.html').write_text(h)
    shutil.copy(S.ROOT / 'kit/models/flashcards.html', d)
    names = ['good', 'slow', 'broke', 'flashcards']
    subprocess.run(['node', str(S.ROOT / 'scripts/lint-docs.mjs'), '--many', out] + [f'{d}/{n}.html' for n in names], check=True, cwd=S.ROOT)
    w = S.World(b, e)
    w.page.goto(S.SITE)
    got = {}
    for n in names:
        got[n] = w.page.evaluate("""(doc) => new Promise((done) => { const f = document.createElement('iframe'); f.setAttribute('sandbox', 'allow-scripts'); f.style.cssText = 'position:fixed;left:0;top:0;width:390px;height:720px';
          addEventListener('message', function on(ev) { if (ev.source === f.contentWindow && ev.data.__many) { removeEventListener('message', on); f.remove(); done(ev.data); } }); f.srcdoc = doc; document.body.appendChild(f); })""", (pathlib.Path(out) / f'{n}.html').read_text())
    assert got['good']['worst'] < 1500 and not got['good']['err'], 'an app that draws 50 rows is called slow: ' + str(got['good'])
    assert got['flashcards']['worst'] < 1500 and not got['flashcards']['err'], 'our own Flashcards is called slow: ' + str(got['flashcards'])
    assert got['slow']['worst'] > 1500, 'an app that stands still for two seconds is not found: ' + str(got['slow'])
    assert got['broke']['err'], 'an app that breaks with 2,000 entries is not found'
    return w


TESTS = {k[2:]: v for k, v in list(globals().items()) if k.startswith('t_')}


def main():
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', S.PORT), functools.partial(S.Quiet, directory=str(S.DIST)))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    bad = 0
    with sync_playwright() as p:
        for e in S.ENGINES:
            b = getattr(p, e).launch()
            for name, t in TESTS.items():
                if S.ONLY and name not in S.ONLY:
                    continue
                w = None
                try:
                    w = t(b, e)
                    errs = w.page.evaluate('window.__errs || []')
                    assert not errs, 'errors on the page: ' + str(errs)[:300]
                    print(f'  ok    {e:9} {name}', flush=True)
                except Exception as x:
                    bad += 1
                    print(f'  FAIL  {e:9} {name}: {str(x)[:500]}', flush=True)
                finally:
                    for c in b.contexts:
                        c.close()
            b.close()
    print('Heavy use: every check passed.' if not bad else f'Heavy use: {bad} failed.')
    sys.exit(1 if bad else 0)


if __name__ == '__main__':
    main()
