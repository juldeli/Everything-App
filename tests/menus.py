#!/usr/bin/env python3
"""Four screens that are everybody's since 23 December 2026 (src/lib/menus.ts; ?menus=0 on the web link shows the old ones): every app's menu, the safety page, "Can we send this to
Claude?" and the age question. Their words are the ones everybody has, nothing runs off its box, and every button is 44 points or more.

  python3 tests/menus.py                 needs dist/ (or DIST=...)
  python3 tests/menus.py --shots=DIR     pictures too: today's and the new one
  --engine=webkit    --size=375"""
import os, pathlib, re, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
os.environ.setdefault('PORT', '9581')
OPT = dict(a[2:].split('=', 1) if '=' in a else (a[2:], '1') for a in sys.argv[1:] if a.startswith('--'))
ENGINE = OPT.get('engine', 'chromium')
sys.argv = sys.argv[:1] + [f'--engine={ENGINE}'] + ([f"--shots={OPT['shots']}"] if 'shots' in OPT else [])
import looks  # noqa: E402
import sheets as S  # noqa: E402

ROOT = pathlib.Path(__file__).resolve().parent.parent
page_of = lambda m: (ROOT / 'kit' / 'out' / f'kit-{m}.html').read_text() if (ROOT / 'kit' / 'out' / f'kit-{m}.html').exists() else S.page_of(m)
APPS = OPT.get('apps', 'water,calories,focus,habits').split(',')
FIT = """() => { const out = []; const at = [...document.querySelectorAll('.k-sheet')].pop() || document.querySelector('#app .scr'); const W = innerWidth;
  for (const e of at.querySelectorAll('button, a, p, span, h1, h2, b')) { const r = e.getBoundingClientRect(); if (r.width < 2 || getComputedStyle(e).visibility === 'hidden') continue;
    if (r.left < -0.5 || r.right > W + 0.5) out.push(e.textContent.slice(0, 30) + ' runs off the side');
    if (e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflow !== 'visible' && e.clientWidth) out.push(e.textContent.slice(0, 30) + ' is cut');
    if (e.tagName === 'BUTTON' && (r.height < 43.5 && !e.closest('.k-sheet-head') || r.width < 34)) out.push(e.textContent.slice(0, 30) + ` is ${Math.round(r.width)}x${Math.round(r.height)}`); }
  const s = at.getBoundingClientRect(); // a soft light in a sheet reaches the sheet's own edge: cut 6 points short it was a straight line (Julian, 29 December 2026)
  if (at.matches('.k-sheet')) for (const e of at.querySelectorAll('*')) if (/blur/.test(getComputedStyle(e).filter)) for (let b = e.parentElement; b && b !== at; b = b.parentElement) { const r = b.getBoundingClientRect();
    if (getComputedStyle(b).overflowY !== 'visible' && e.getBoundingClientRect().top < r.top && r.top > s.top + 0.5) out.push(`the light at the top is cut in a line, ${Math.round(r.top - s.top)} points down`); }
  return out; }"""
bad = []


def words(p, sel): return re.sub(r'\s+', ' ', p.page.locator(sel).last.evaluate('(e) => e.textContent')).strip()


def main():
    from playwright.sync_api import sync_playwright
    S.serve()
    to = pathlib.Path(OPT['shots']) if 'shots' in OPT else None
    if to: to.mkdir(parents=True, exist_ok=True)
    said = {}
    with sync_playwright() as pw:
        b = getattr(pw, ENGINE).launch()
        for size in [z for z in (S.PRO, S.SE) if OPT.get('size', str(z[0])) == str(z[0])]:
            for dark in (False, True):
                for new in (0, 1):
                    end = f"{size[0]}-{'dark' if dark else 'light'}-{'new' if new else 'old'}"
                    p = S.Phone(b, tools=[S.tool(m, m.capitalize(), 3) for m in APPS], pages={m: page_of(m) for m in APPS}, size=size, dark=dark, query=f'?i=t-secret&apple=1&menus={new}', things={'prev:water': page_of('water')})

                    def shot(name):
                        p.page.wait_for_timeout(500)
                        if to: p.page.screenshot(path=to / f'{name}-{end}.png')
                        for x in p.page.evaluate(FIT) if new else []: bad.append(f'{name}-{end}: {x}')

                    for m in APPS:
                        p.enter(m)
                        p.page.locator('.hb-gear').click()
                        p.page.wait_for_selector('.k-sheet'); shot('menu-' + m)
                        if new:
                            for x in ('Report this app', 'Remove this app'):
                                if not p.page.get_by_role('button', name=x).count(): bad.append(f'{end} {m}: no "{x}"')
                            if m == APPS[0]:
                                p.page.get_by_role('button', name='Remove this app').click(); shot('sure')
                                p.page.wait_for_timeout(300)  # timing: why: the sheet slides up and is photographed standing still
                                if 'waits for 30 days with everything in it' not in words(p, '.sh-rm'): bad.append(end + ': removing does not say what goes')
                                p.page.keyboard.press('Escape'); p.page.wait_for_timeout(300); p.page.locator('.hb-gear').click(); p.page.wait_for_timeout(400)  # timing: why: the sheet slides away, then the next one up, before the picture
                        if m == APPS[0]:
                            p.page.get_by_role('button', name='How your apps are kept safe').click(); p.page.wait_for_timeout(400); shot('safe')
                            w = words(p, '.k-sheet .sf')
                            if said.setdefault('safe', w) != w: bad.append(end + ': the safety page says something else')
                        p.page.keyboard.press('Escape'); p.page.wait_for_timeout(300)
                        p.go('')
                    if new:  # on the web link an app with no settings of its own has the same menu, with no switch at all
                        q = S.Phone(b, tools=[S.tool('aiapp001', 'Plant Diary')], pages={'aiapp001': S.app('<h1>Plants</h1>')}, size=size, dark=dark, query='?i=t-secret', things={'app-prev:aiapp001': S.app('<h1>Was</h1>')})
                        q.enter('aiapp001'); looks.menu(q.page); have = looks.menu_rows(q.page)
                        if have != ['Report this app', 'Undo the last change', 'Remove this app']: bad.append(f'{end}: on the web link the menu holds {have}')
                        for x in q.page.evaluate(FIT): bad.append(f'web-menu-{end}: {x}')
                        q.ctx.close()
                    if new: p.go('age'); p.page.wait_for_selector('.mn-age'); shot('age')
                    p.ctx.close()
                    p = S.Phone(b, size=size, dark=dark, query=f'?i=t-secret&apple=1&menus={new}', things={'ai-ok-2': False, 'ai-ok-3': False})
                    p.go('start'); p.page.wait_for_timeout(300)
                    box = p.page.locator('.h-start .h-box')
                    if box.count():
                        box.fill('a plant diary'); p.page.locator('button.h-send').first.click(); p.page.wait_for_timeout(900)
                    if p.page.locator('.ck').count():
                        shot('claude'); w = re.sub('What you type(?=Wh)|Photos and questions|Not who you are|How long it is kept|It can be wrong', '', words(p, '.ck'))  # its headings are new; the words are the decided ones
                        if said.setdefault('claude', w) != w: bad.append(end + ': the Claude question says something else')
                    else: bad.append(end + ': the Claude question did not come; ' + p.page.evaluate('() => location.hash'))
                    p.ctx.close()
        b.close()
    print('\n'.join(sorted(set(bad))) or 'nothing wrong'); print(f'MENUS {len(bad)} fault(s)'); sys.stdout.flush(); os._exit(1 if bad else 0)


main()
