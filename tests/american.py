#!/usr/bin/env python3
"""Our own apps on a phone set to the United States (30 December 2026): no British word and no day written the British way, on any screen a tap away.

  python3 tests/american.py [APP ...] [--share=1-3]        needs scripts/kit-build.sh

Each app with its example in it, dressed as src/lib/make.ts dresses it there (src/lib/american-pages.ts and DAYS_JS). Every tab is opened, every button on it
tapped once, and every word on the screen read, those a screen reader says too.

Baby and Pregnancy once more on a phone from Australia (host.sos 'away', src/lib/units.ts): none of the UK's numbers, forms or people there either."""
import json, pathlib, re, sys
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent; OUT = ROOT / 'kit/out'
A = [a for a in sys.argv[1:] if not a.startswith('--')]; share = next((a[8:] for a in sys.argv if a.startswith('--share=')), '1-1')
WORDS = json.loads((ROOT / 'src/lib/american-pages.ts').read_text().split('= ', 1)[1].rstrip().rstrip(';'))
DAYS = json.loads(re.search(r'DAYS_JS =\s*("(?:[^"\\]|\\.)*")', (ROOT / 'src/lib/units.ts').read_text()).group(1))
MON = r'(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|June?|July?|Aug(?:ust)?|Sept?(?:ember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)'
BAD = re.compile(r'\b(?:(?:[1-9]|[12]\d|3[01])(?:st|nd|rd|th)? ' + MON + r'|colou?rs?(?<=ours|lour)|favourites?|mum|maths|practise|nappy|nappies|ticked|untick|tick (?:off|it|the|a|them|one)|(?:kilo|centi)?metres?|(?:milli)?litres?|petrol|'
                 r'broadband|takeaways?|crisps|courgettes?|aubergines?|porridge|yoghurt|trousers|fortnight\w*|council tax|TV licence|pocket money|GP|111|999|A&E|labour|neighbours?|centre|cancell(?:ed|ing)|flatmates?|chemist|'
                 r'bin bags|hoover|jacket potato|mince|prawns?|spring onions?|trainers|bank holiday|GCSEs?|A.levels?|revis(?:e|ed|ion)|half.term|aeroplane|organis\w+|recognis\w+|analys(?:e|ed)|licence|grey)\b', re.I)
NOCOMMA = re.compile(r'\b(?:Mon|Tues|Wednes|Thurs|Fri|Satur|Sun)day ' + MON + r' \d')  # "Tuesday January 12": an American writes a comma (2 January 2027)
AWAY = re.compile(r'\b(?:GPs?|111|999|A&E|MATB1|health visitor|red book|NHS dental|early October)\b|0303 003|0800 0147')
FINE = {'pregnancy': r'NHS|GP|111|999|labour ward', 'revision': r'Organisation|GCSE|A.level|revis', 'brief': r'mince', 'countdown': r'\d+ May|May 1'}  # what is said to be the UK's own. Naming the NHS as a source is fine, and so is a choice of pounds
SEE = '''() => { const o = [], w = document.createTreeWalker(document.body, 5); let n; while ((n = w.nextNode())) { if (n.nodeType === 1) { for (const k of ['aria-label', 'placeholder']) if (n.getAttribute(k) && n.checkVisibility()) o.push(n.getAttribute(k)); }
  else if (n.data.trim() && n.parentElement.checkVisibility() && !/^(SCRIPT|STYLE)$/.test(n.parentElement.tagName)) o.push(n.data.trim()); } return o; }'''
bad = {}
def look(app, p, where):
    if app.endswith(' away'):
        for t in p.evaluate(SEE):
            m = AWAY.search(t)
            if m: bad.setdefault((app, m.group(0)), (t[:130], where))
        return
    # a week that is drawn begins on Sunday (a training week, in Running and Workouts, on Monday there too)
    if app not in ('running', 'workouts') and p.evaluate("() => [...document.querySelectorAll('div,span')].some((e) => e.children.length >= 7 && e.checkVisibility() && [...e.children].slice(0, 7).map((c) => (c.innerText || '').trim()[0] || '').join('') === 'MTWTFSS')"): bad.setdefault((app, 'week'), ('a week from Monday', where))
    # the UK's health service named outside the list of sources (Pregnancy says there whose they are)
    for t in p.evaluate("() => [...document.querySelectorAll('p,span,small,div,b,h2,h3')].filter((e) => !e.children.length && /\\bNHS\\b/.test(e.textContent) && !e.closest('[id*=src]') && e.checkVisibility()).map((e) => e.textContent.trim())"): bad.setdefault((app, 'nhs'), (t[:130], where))
    for t in p.evaluate(SEE):
        m = NOCOMMA.search(t)
        if m: bad.setdefault((app, 'no comma'), (t[:130], where))
        m = BAD.search(t)
        if m and not (app in FINE and re.search(FINE[app], m.group(0), re.I)): bad.setdefault((app, m.group(0).lower() if not m.group(0)[0].isdigit() else 'a day'), (t[:130], where))
apps = [a for a in sorted(p.stem for p in (ROOT / 'kit/models').glob('*.html') if re.fullmatch(r'[a-z]+', p.stem)) if not A or a in A]
n, of = map(int, share.split('-')); apps = apps[n - 1::of]
with sync_playwright() as pw:
    b = pw.chromium.launch()
    for app in apps + [a + ' away' for a in apps if a in ('baby', 'pregnancy')]:
        away = app.endswith(' away'); html = (OUT / f'{app.split()[0]}-demo.html').read_text()
        for x, y in [] if away else WORDS.get(app, []): html = html.replace(x, y)
        c = b.new_context(viewport={'width': 402, 'height': 760}, has_touch=True, locale='en-AU' if away else 'en-US', timezone_id='Australia/Sydney' if away else 'America/New_York', reduced_motion='reduce')
        def start():
            q = c.new_page(); q.clock.install(time='2026-12-15T14:41:00Z')
            q.add_init_script(('' if away else DAYS) + "(()=>{let k={},h={get:x=>Promise.resolve(x in k?k[x]:null),set:(x,v)=>{k[x]=v;return Promise.resolve(true)}};const us=v=>Object.assign(v,{" + ("units:'metric',money:'$',sos:'away',us:false" if away else "units:'us',money:'$',sos:'911',us:true") + "});us(h);Object.defineProperty(window,'host',{get:()=>h,set:v=>{h=us(v)}})})();")  # the example brings a host of its own
            q.route('**/*', lambda r: r.fulfill(body=html, content_type='text/html') if r.request.url == 'https://a.test/' else r.abort()); q.goto('https://a.test/'); q.clock.run_for(1200); return q
        p = start(); look(app, p, 'first'); taps = 0
        TABS = '.ui-tabs button:visible, .ui-tabbar button:visible, [role=tab]:visible'
        tabs = max(1, min(6, p.locator(TABS).count())); p.close()
        for i in range(tabs):
            q = start(); t = q.locator(TABS)
            if t.count() > i: t.nth(i).click(timeout=2000, force=True); q.clock.run_for(700)
            look(app, q, f'tab {i + 1}'); many = min(28, q.locator('button:visible').count())
            for j in range(many):
                l = q.locator('button:visible')
                if j >= l.count(): break
                name = (l.nth(j).get_attribute('aria-label') or l.nth(j).inner_text())[:40]
                try: l.nth(j).evaluate('e => e.click()'); q.clock.run_for(600); taps += 1; look(app, q, f'tab {i + 1}, {name!r}')
                except Exception: continue  # under something else by now
                if q.evaluate('() => !!document.querySelector("[role=dialog]:not([hidden]), .ui-screen.on ~ .ui-screen.on")') or j % 3 == 2:
                    q.close(); q = start(); t = q.locator(TABS)
                    if t.count() > i: t.nth(i).click(timeout=2000, force=True); q.clock.run_for(700)
            q.close()
        if app == 'baby away':  # the two warnings that matter most, typed
            q = start(); q.evaluate("[...document.querySelectorAll('button')].find((e) => /^More/.test(e.innerText.trim())).click()"); q.clock.run_for(700)
            q.evaluate("[...document.querySelectorAll('button')].find((e) => /^Temperature/.test(e.innerText.trim()) && e.checkVisibility()).click()"); q.clock.run_for(700)
            q.fill('#lg-a', '39.5'); q.clock.run_for(300); t = q.inner_text('#lg-warn'); look(app, q, 'a high temperature')
            if 'your local emergency number' not in t: bad[(app, 'temperature')] = (t, 'a high temperature')
            q.close()
        c.close(); mine = {k: v for k, v in bad.items() if k[0] == app}
        print(f'{"FAULT " if mine else "ok    "} {app}: {taps} buttons', *(f'\n    {k[1]}: {v[0]!r} ({v[1]})' for k, v in mine.items()), flush=True)
    b.close()
print(f'\n{len(apps)} of our own apps read on an American phone, {len(bad)} faults'); sys.exit(1 if bad else 0)
