"""A phone as people really have it (29 December 2026): French, a year of data in it, an app left open overnight, then New York. Nearly every test
used an English phone in London and an app just opened, so nobody met a price typed 12,50 and saved as 1,250, Habits ticking yesterday in the
morning, or a birthday a day early after a flight.

  comma   12,50 typed key by key is 12.5, in ours, in an app Claude wrote, and in one of ours from before that day
  night   every one of our apps, left open from 21:30 to 08:30, says what it says when it is opened fresh with the same data
  newday  an app Claude wrote is opened again on the new day with what was saved in it: not with something half typed, nor while a clock runs in it
  worn    Habits with a year in it, on a French phone, left open overnight: the tick is today's, and still the same day's in New York
  flown   a day counted down to, and an appointment, keep the day and hour they were given, in New York and in Tokyo
  world   a phone in Brazil, Japan and Saudi Arabia: its own money in every app that counts it and none in pounds, its own first day of the week, its own clock,
          and no price in pounds or dollars on the first screen; France and Spain have their free line

  python3 tests/worn.py [--engine=webkit] [--only=comma,night]      (needs a build in dist/ or DIST=..., and kit/out)"""
import datetime, functools, http.server, json, os, pathlib, re, sys, threading
os.environ.setdefault('PORT', '8799')
import sealed as S
from playwright.sync_api import sync_playwright

OUT = pathlib.Path(S.__file__).resolve().parent.parent / 'kit' / 'out'
EVENING, MORNING = '2026-12-29T21:30:00Z', '2026-12-30T08:30:05Z'
HIDE = """(() => { let hid = false; Object.defineProperty(document, 'hidden', { configurable: true, get: () => hid });
  Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => hid ? 'hidden' : 'visible' });
  window.__vis = (h) => { hid = h; document.dispatchEvent(new Event('visibilitychange')); }; })()"""
HOST = """(s) => { window.__s = s; window.host = { get: async (k) => window.__s[k] ?? null, set: async (k, v) => { window.__s[k] = JSON.parse(JSON.stringify(v)); return true; },
  importRows: async () => null, web: async () => null, ai: async () => null, food: async () => null, photo: async () => null, adult: async () => true }; }"""
LINES = "document.body.innerText.replace(/[ \\t]+/g, ' ').split('\\n').map((s) => s.trim()).filter(Boolean)"


def phone(b, e, at=None, zone='Europe/Paris', tongue='fr-FR'):
    w = S.World(b, e, timezone_id=zone, locale=tongue)
    w.ctx.add_init_script(HIDE)
    if at:
        w.page.clock.install(time=at)
    return w


def until(w, js, ms=12000):
    """Waits for the thing itself, in whichever frame the app is in now: it may be opened again under us."""
    got = None
    for _ in range(ms // 200):
        try:
            got = w.inner().evaluate(js)
            if got:
                return got
        except Exception:
            pass
        w.page.wait_for_timeout(200)  # timing: looked at five times a second
    return got


def overnight(w, hours=11):
    f = w.inner()
    for x in (w.page, f):
        x.evaluate('__vis(true)')
    w.page.clock.fast_forward(hours * 3600 * 1000)
    for x in (w.page, f):
        x.evaluate('__vis(false)')


MONEY = S.app('<h1>Costs</h1><input id="a" inputmode="decimal"><input id="b" inputmode="decimal"><button id="go">Add</button><p id="out"></p>',
              "document.getElementById('go').onclick = () => { document.getElementById('out').textContent = [parseFloat(a.value), Number(b.value.replace(/,/g, ''))].join(' '); }", 'Costs')


def t_comma(b, e):
    w = phone(b, e)
    now = S.model('subs')
    old = now.replace('UI.num(', '(function (v) { return parseFloat(String(v).replace(/,/g, "")); })(')  # as it was before
    assert old != now, 'Subscriptions reads its price some other way now: mend this test'
    w.plant([('money', 'Costs', MONEY), ('subnew', 'Subs now', now), ('subold', 'Subs before', old)])
    f = w.enter('Costs')
    for box in ('#a', '#b'):
        f.click(box)
        w.page.keyboard.type('12,50')
    f.click('#go')
    assert f.inner_text('#out') == '12.5 12.5', 'an app Claude wrote reads 12,50 as ' + f.inner_text('#out')
    for typed, want in (('1,250', '1250 1250'), ('1,25', '1.25 1.25')):  # a thousand is one, however many figures it is typed with
        for box in ('#a', '#b'):
            f.fill(box, '')
            f.click(box)
            w.page.keyboard.type(typed)
        f.click('#go')
        assert f.inner_text('#out') == want, f'an app Claude wrote reads {typed} as ' + f.inner_text('#out')
    for name, id in (('Subs now', 'subnew'), ('Subs before', 'subold')):
        w.page.evaluate("location.hash='#/'")
        f = w.enter(name)
        f.evaluate("[...document.querySelectorAll('button')].find((x) => /^(add|new) (a )?subscription|^add$/i.test((x.getAttribute('aria-label') || x.innerText).trim())).click()")
        assert until(w, "!!document.querySelector('#a-name')"), 'no way to add one of your own'
        f.fill('#a-name', 'Test')
        f.fill('#a-price', '')
        f.click('#a-price')
        w.page.keyboard.type('12,50')
        f.evaluate("(() => { const t = document.querySelector('#a-when [data-v=t]'); if (t) t.click(); })()")  # when the next payment is, asked since 30 December 2026
        f.evaluate("(() => { const s = document.querySelector('#a-price').closest('.ui-screen,.ui-sheet'); [...s.querySelectorAll('button')].reverse().find((x) => /^(save|add|done)/i.test(x.innerText.trim())).click(); })()")
        for _ in range(40):
            got = json.dumps((w.read('d:' + id) or {}).get('subs:v1') or '')  # not the draft, which has the name before the price
            if '"Test"' in got:
                break
            w.page.wait_for_timeout(200)  # timing: a save is written down up to 2.5 seconds after the tap
        assert '12.5' in got and '1250' not in got, f'{name}: 12,50 was saved as something else'
    return w


def t_night(b, e):
    bad, w = [], None
    for page in sorted(OUT.glob('*-demo.html')):
        name = page.name[:-len('-demo.html')]
        if name.startswith('plain') or not (S.ROOT / 'kit/models' / (name + '.html')).exists():
            continue
        ctx = b.new_context(viewport={'width': 390, 'height': 844}, timezone_id='Europe/London', locale='en-GB')
        ctx.add_init_script(HIDE)
        p = ctx.new_page()
        p.clock.install(time=EVENING)
        p.add_init_script(f'({HOST})({{}})')
        p.goto(page.as_uri())
        p.clock.run_for(1500)
        p.evaluate('__vis(true)')
        p.clock.fast_forward(11 * 3600 * 1000)
        p.evaluate('__vis(false)')
        p.clock.run_for(2500)
        left, kept = p.evaluate(LINES), p.evaluate('JSON.stringify(__s)')
        q = ctx.new_page()
        q.clock.install(time=MORNING)
        q.add_init_script(f'({HOST})({kept})')
        fresh = OUT / (name + '.html')
        q.goto((fresh if fresh.exists() else page).as_uri())
        q.clock.run_for(3000)
        new = q.evaluate(LINES)
        clocky = lambda s: any(c.isdigit() for c in s) and (':' in s or ' min' in s or re.search(r'\d ?s$', s))  # a count that runs: seconds apart in the two
        x = [s for s in left if s not in new and not clocky(s)]
        if x:
            bad.append(f'{name}: {" | ".join(x[:4])[:160]}')
        ctx.close()
    assert not bad, 'left open overnight, still yesterday: ' + '; '.join(bad)
    w = S.World(b, e)
    w.page.goto(S.SITE)
    return w


TODAY = S.app('<h1>Water</h1><p id="d"></p><p id="n"></p><button id="go">Drink</button><input id="t" aria-label="Note"><p id="c"></p>',
              """(async () => { const day = new Date().getDate(); let n = (await host.get('n')) || 0; d.textContent = 'Day ' + day; document.getElementById('n').textContent = n + ' glasses';
                 go.onclick = async () => { n++; await host.set('n', n); document.getElementById('n').textContent = n + ' glasses'; };
                 window.__run = () => window.__i = setInterval(() => { c.textContent = String(Math.random()); }, 300); })()""", 'Water')


def t_newday(b, e):
    w = phone(b, e, EVENING)
    w.plant([('wat1', 'Water', TODAY)])
    f = w.enter('Water')
    f.click('#go')
    assert f.inner_text('#d') == 'Day 29'
    overnight(w)
    assert until(w, "document.querySelector('#d').innerText === 'Day 30' && document.querySelector('#n').innerText === '1 glasses'"), 'left open overnight it still says ' + w.inner().inner_text('#d') + ', ' + w.inner().inner_text('#n')
    # Something half typed, then a clock running in it: never opened again under somebody's hands.
    for busy, why in (("document.querySelector('#t').value = 'Half a sen'", 'something half typed was lost'), ("__run()", 'a running clock was stopped'),
                      ("(c.textContent = '', go.insertAdjacentHTML('afterend', '<button id=\"rs\">Resume</button>'))", 'something paused was lost'),
                      ("(rs.remove(), document.getElementById('d').contentEditable = 'true', document.getElementById('d').dispatchEvent(new InputEvent('input', { bubbles: true })))", 'a page of writing was lost')):
        f = w.inner()
        f.evaluate(busy)
        f.evaluate('window.__same = 1')
        overnight(w, 24)
        w.page.wait_for_timeout(4000)  # timing: as long as it takes to open again, twice over
        assert w.inner().evaluate('window.__same') == 1, why
        w.inner().evaluate("document.querySelector('#t').value = ''; clearInterval(window.__i)")
    return w


def year(page_day):
    d0 = datetime.date.fromisoformat(page_day)
    return [(d0 - datetime.timedelta(days=i)).isoformat() for i in range(1, 366)]


def t_worn(b, e):
    demo = S.model('habits').replace('<html', '<html data-demo="1"', 1)
    w = phone(b, e, EVENING)
    w.plant([('hab1', 'Habits', demo)])
    f = w.enter('Habits')
    s = until(w, "host.get('habits:v2')")
    kinds = [v for v in s['done'].values() if v]
    assert kinds, 'the example has nothing ticked'
    for k, v in s['done'].items():
        if v:
            some = next(iter(v.values()))
            for d in year('2026-12-29'):
                v.setdefault(d, some)
            v.pop('2026-12-29', None)
    w = phone(b, e, EVENING)
    w.plant([('hab1', 'Habits', S.model('habits'))], [['d:hab1', {'habits:v2': s}]])
    f = w.enter('Habits')
    before = json.dumps(w.read('d:hab1')['habits:v2']['done'], sort_keys=True)
    overnight(w)
    assert until(w, "/30 (December|décembre)/i.test(document.body.innerText)"), 'in the morning it still shows yesterday'
    f = w.inner()
    assert f.evaluate("(() => { const b = [...document.querySelectorAll('button')].find((x) => x.offsetParent && /not done|tick|mark/i.test(x.getAttribute('aria-label') || '')); if (b) b.click(); return !!b; })()"), 'nothing to tick'
    new = []
    for _ in range(40):
        now = w.read('d:hab1')['habits:v2']['done']
        was = json.loads(before)
        new = [d for k in now for d in now[k] if now[k][d] != was.get(k, {}).get(d)]
        if new:
            break
        w.page.wait_for_timeout(200)  # timing: a save is written down up to 2.5 seconds after the tap
    assert new == ['2026-12-30'], 'a tick in the morning went to ' + str(new)
    kept = w.read('d:hab1')
    w = phone(b, e, '2026-12-30T23:30:00Z', 'America/New_York', 'en-US')
    w.plant([('hab1', 'Habits', S.model('habits'))], [['d:hab1', kept]])
    f = w.enter('Habits')
    f.evaluate('document.title')
    assert until(w, "/30 December|December 30/i.test(document.body.innerText)"), 'in New York it is another day'
    assert '2026-12-30' in json.dumps(w.read('d:hab1')), 'the tick is gone in New York'
    return w


def t_flown(b, e):
    for zone in ('America/New_York', 'Asia/Tokyo'):
        w = phone(b, e, '2026-12-29T12:00:00Z', 'Europe/London', 'en-GB')
        demo = lambda n: S.model(n).replace('<html', '<html data-demo="1"', 1)
        w.plant([('cou1', 'Days', demo('countdown')), ('pre1', 'Bump', demo('pregnancy'))])
        pick = {'cou1': ('Days', 'countdown', "[...document.querySelectorAll('body *')].filter((x) => !x.children.length && /\\b20\\d\\d\\b|, \\d\\d:\\d\\d/.test(x.innerText || '')).map((x) => x.innerText)"),
                'pre1': ('Bump', 'pregnancy', "[...document.querySelectorAll('[data-appt] small')].map((x) => x.innerText)")}
        said, kept = {}, {}
        for id, (name, kind, js) in pick.items():
            w.enter(name)
            said[id] = until(w, f'(() => {{ const l = {js}; return l.length ? l : null; }})()')
            for _ in range(25):
                kept[id] = w.read('d:' + id)
                if kept[id]:
                    break
                w.page.wait_for_timeout(200)  # timing: a save is written down up to 2.5 seconds after the tap
            assert said[id] and kept[id], name + ' shows no days'
            w.page.evaluate("location.hash='#/'")
        w = phone(b, e, '2026-12-29T12:00:00Z', zone, 'en-GB')
        w.plant([(id, x[0], S.model(x[1])) for id, x in pick.items()], [['d:' + id, kept[id]] for id in pick])
        for id, (name, kind, js) in pick.items():
            w.enter(name)
            there = until(w, f'(() => {{ const l = {js}; return l.length ? l : null; }})()')
            assert there == said[id], f'{name} in {zone}: {[x for x in there if x not in said[id]][:3]} for {[x for x in said[id] if x not in there][:3]}'
            w.page.evaluate("location.hash='#/'")
    return w


MONIES = ('brief', 'budget', 'chores', 'habits', 'quit', 'savings', 'shopping', 'split', 'subs')
WORLD = (('Brazil', 'pt-BR', 'America/Sao_Paulo', 'R$', 0, '14:30'), ('Japan', 'ja-JP', 'Asia/Tokyo', '\u00a5', 0, '14:30'), ('Saudi Arabia', 'ar-SA', 'Asia/Riyadh', 'SAR', 0, '2:30'))


def t_world(b, e):
    bad = []
    for land, tongue, zone, sign, first, half in WORLD:
        w = phone(b, e, None, zone, tongue)
        w.page.goto(S.SITE + '?i=test5')
        for _ in range(30):
            said = w.page.evaluate("[...document.querySelectorAll('[aria-label*=\"made here\"]')].map((x) => x.getAttribute('aria-label')).join()")
            if said:
                break
            w.page.wait_for_timeout(200)  # timing: looked at five times a second
        pics = w.page.evaluate("performance.getEntriesByType('resource').map((r) => r.name).filter((n) => /rise\\/(shopping|savings)/.test(n))")
        if not said or pics or 'shopping' in said or 'savings' in said:
            bad.append(f'{land}: the first screen opens on {said or "nothing"}, with prices from another country in its picture')
        demo = lambda n: S.model(n).replace('<html', '<html data-demo="1"', 1)
        w.plant([(f'w{i}x', 'App ' + n, demo(n)) for i, n in enumerate(MONIES)])
        for n in MONIES:
            f = w.enter('App ' + n)
            text = until(w, "document.body.innerText.trim()") or ''
            if n == 'budget' and re.search(r'council tax|tv licence', text, re.I):
                bad.append(f'{land}: Budget speaks of council tax')
            if '\u00a3' in text:
                bad.append(f'{land}, {n}: ' + next(x for x in text.split('\n') if '\u00a3' in x)[:60])
            if n == 'subs':
                got = f.evaluate("[UI.money.local().trim(), UI.first, UI.clock('14:30')]")
                if got[0] != sign or got[1] != first or half not in got[2] or sign not in text:
                    bad.append(f'{land}: apps are told {got}, wanted {[sign, first, half]}')
            w.page.evaluate("location.hash='#/'")
            w.page.wait_for_selector('.h-ban')
        w.ctx.close()
    for tongue, n in (('fr-FR', '3114'), ('es-ES', '024')):
        w = phone(b, e, tongue=tongue)
        w.plant([('pre1', 'Bump', S.model('pregnancy'))])
        w.enter('Bump')
        got = until(w, '(window.host && host.line && host.line.n) || "none"')
        if got != n:
            bad.append(f'{tongue}: the free line is {got}, not {n}')
    assert not bad, '; '.join(bad)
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
                try:
                    w = t(b, e)
                    errs = w.page.evaluate('window.__errs || []')
                    assert not errs, 'errors on the page: ' + str(errs)[:300]
                    print(f'  ok    {e:9} {name}', flush=True)
                except Exception as x:
                    bad += 1
                    print(f'  FAIL  {e:9} {name}: {str(x)[:600]}', flush=True)
                finally:
                    for c in b.contexts:
                        c.close()
            b.close()
    print('A worn phone: every check passed.' if not bad else f'A worn phone: {bad} failed.')
    sys.exit(1 if bad else 0)


if __name__ == '__main__':
    main()
