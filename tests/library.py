"""The library is a page of wide cards, and our bar stays above every open app (row 9.3 of tests/launch.md, 22 December 2026).

Apple turns away an app that puts a second home screen inside the iPhone (its rule 2.5.8) or that looks like a store of its
own (3.2.2(i)), and Julian has said the same since 15 December: never a grid of icons with names under them. This opens the
iPhone app with 1, 4 and 12 apps in it, at four sizes, and measures what is on the page.

  python3 tests/library.py                 needs dist-ios (VITE_NATIVE=1 npx vite build --outDir dist-ios), about a minute
  python3 tests/library.py --engine=webkit
  python3 tests/library.py --shots=DIR     keeps pictures
  IOS=/some/dist-ios PORT=8821 python3 tests/library.py
"""
import os, re, sys

import ready  # its phone (a clean store, every outside address blocked) and its small server

SIZES = {'iphone-se': (375, 667), 'iphone-17-pro': (402, 874), 'ipad': (820, 1180), 'ipad-turned': (1180, 820)}
IDS = ['calories', 'water', 'habits', 'journal', 'sleep', 'flashcards', 'budget', 'todo', 'golf', 'books', 'baby', 'workouts']
NAMES = {'todo': 'To Do'}
SETTINGS = {'age': 'adult', 'seen': True, 'invite': 'app-ios', 'help': 'no', 'share': 'no'}
fault = ready.fault

# Words and marks of a shop: none may stand anywhere in the library.
SHOP = re.compile(r"\b(?:get|install|installed|download|top|trending|store|free|in-app)\b|[£$€]\s?\d|★|☆|\bstars?\b", re.I)

LOOK = r"""() => {
  const seen = (e) => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && +s.opacity > .05; };
  const box = (e) => { const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; };
  const list = document.querySelector('.h-bans');
  const cards = [...document.querySelectorAll('.h-bans .h-ban')].filter(seen).map((e) => ({ ...box(e), name: (e.getAttribute('aria-label') || '').replace(/^Open /, '') }));
  const page = document.querySelector('.app').getBoundingClientRect();
  // Anything that is one of three or more alike, side by side, about as wide as it is tall: a grid of icons.
  const small = [...document.querySelectorAll('.h-lib2 button, .h-lib2 a, .h-lib2 [role="button"]')].filter(seen).map((e) => ({ ...box(e), say: e.getAttribute('aria-label') || e.innerText.trim().slice(0, 30) }));
  const rows = small.filter((b) => b.w < 130 && b.h < 150 && b.w / b.h < 1.5 && small.filter((c) => Math.abs(c.y - b.y) < 6 && Math.abs(c.w - b.w) < 6 && Math.abs(c.h - b.h) < 6).length >= 3);
  // A row of dots, and a strip along the foot with several icons in it.
  const dots = [...document.querySelectorAll('.h-lib2 *')].filter((e) => { const r = e.getBoundingClientRect(); return seen(e) && r.width <= 12 && r.height <= 12 && r.width >= 3 && !e.children.length && getComputedStyle(e).borderRadius !== '0px'; });
  const strings = dots.filter((d) => { const r = d.getBoundingClientRect(); return dots.filter((o) => { const q = o.getBoundingClientRect(); return Math.abs(q.top - r.top) < 2 && Math.abs(q.left - r.left) < 90 && o.parentElement === d.parentElement; }).length >= 3; }).length;
  const foot = document.querySelector('.h-lib2 .scr-foot');
  return { cards, page: { w: page.width, h: page.height }, icons: rows.map((r) => r.say), dots: strings, foot: foot ? [...foot.querySelectorAll('button,a')].filter(seen).length : 0,
           words: [...document.querySelectorAll('.h-lib2 .h-top, .h-lib2 .scr-foot, .h-lib2 .h-ban')].map((e) => e.innerText).join('\n'), list: !!list };
}"""

# Our bar, over an open app: every one of its buttons is on the page, whole, and is what a finger there would touch.
BAR = """() => {
  const bar = document.querySelector('.ap-hb'); if (!bar) return ['there is no bar'];
  const out = [], W = innerWidth, H = innerHeight;
  const r = bar.getBoundingClientRect();
  if (r.top < -1 || r.bottom > H || r.width < W * .9) out.push('the bar is ' + [r.left, r.top, r.width, r.height].map(Math.round));
  for (const b of bar.querySelectorAll('button')) {
    const q = b.getBoundingClientRect(), at = document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2), say = b.getAttribute('aria-label') || b.innerText;
    if (q.left < 0 || q.right > W + .5) out.push(say + ' runs off the side');
    if (!at || !b.contains(at)) out.push(say + ' is covered by ' + (at ? at.tagName + '.' + at.className : 'nothing'));
  }
  const f = document.querySelector('iframe.ap-frame'); if (!f) out.push('no app is open');
  else if (f.getBoundingClientRect().top < r.bottom - 1) out.push('the app starts under the bar');
  return out; }"""


def library(n):
    """n apps of ours, as the shelf saves them."""
    out = {'settings': SETTINGS, 'tools': [], 'ai-ok-2': True}
    for i, m in enumerate(IDS[:n]):
        page = (ready.ROOT / f'kit/out/{m}.html').read_text()
        name = re.search(r'NAME\s*:\s*([^\n]*)', page).group(1).strip()
        out['tools'].append({'v': 1, 'id': f'lib{i}', 'def': 'app', 'name': name, 'look': {'hue': 'leaf', 'mode': 'auto', 'emoji': '✨', 'shape': 1}, 'made': 1766000000000 + i * 1000, 'a': {}, 'o': {}, 'cfg': {'kind': 'app', 'wish': 'a ' + name.lower()}})
        out[f'app:lib{i}'] = page
        out[f'app-tour:lib{i}'] = ['off']
    return out


def main():
    from playwright.sync_api import sync_playwright
    ready.serve()
    with sync_playwright() as pw:
        browser = pw.webkit.launch() if ready.ENGINE == 'webkit' else pw.chromium.launch(executable_path='/usr/bin/google-chrome' if os.path.exists('/usr/bin/google-chrome') else None, args=['--no-sandbox'])
        for size, wh in SIZES.items():
            for n in (1, 4, 12):
                where = f'{size}, {n} app{"s" if n > 1 else ""}'
                p = ready.Phone(browser, size=wh, ping='on', address='', seed=library(n), ios=True)
                try:
                    p.page.wait_for_selector('.h-bans .h-ban', timeout=9000)
                    p.page.wait_for_timeout(900)
                    # The cards rise into place: on a busy machine they had not begun to after 900 ms (22 December 2026).
                    for _ in range(20):
                        if len(p.page.evaluate(LOOK)['cards']) == n: break
                        p.page.wait_for_timeout(200)
                    s = p.page.evaluate(LOOK)
                    if len(s['cards']) != n: fault(where, f'{len(s["cards"])} cards for {n} apps')
                    for c in s['cards']:
                        if c['w'] < c['h'] * 1.5: fault(where, f'{c["name"]} is {c["w"]:.0f} by {c["h"]:.0f}: a card is at least half as wide again as it is tall')
                        if wh[0] < 500 and c['w'] < s['page']['w'] * .82: fault(where, f'{c["name"]} is {c["w"]:.0f} wide on a page of {s["page"]["w"]:.0f}: on a phone a card is the whole width')
                    if s['icons']: fault(where, f'a row of icons: {s["icons"][:4]}')
                    if s['dots']: fault(where, f'{s["dots"]} dots in a row, like the pages of a home screen')
                    if s['foot'] > 2: fault(where, f'{s["foot"]} buttons along the foot, like a dock')
                    shop = SHOP.search(s['words'])
                    if shop: fault(where, f'a shop\'s word or mark: "{shop.group(0)}"')
                    if ready.SHOTS: p.page.screenshot(path=os.path.join(ready.SHOTS, f'library-{size}-{n}.png'))
                    if n == 4:
                        for i in range(3):
                            p.page.evaluate(f"() => {{ location.hash = '#/t/lib{i}' }}")
                            p.page.wait_for_selector('.scr.ap iframe.ap-frame', timeout=9000)
                            p.page.wait_for_timeout(700)
                            for w in p.page.evaluate(BAR): fault(f'{where}, {IDS[i]} open', w)
                            # Scrolled to its end, and after a tap on whatever its first button opens.
                            f = p.page.query_selector('iframe.ap-frame').content_frame()
                            f.evaluate("() => { for (const e of [document.scrollingElement, ...document.querySelectorAll('*')]) if (e && e.scrollHeight > e.clientHeight + 40) e.scrollTop = 99999; }")
                            f.evaluate("() => { const b = [...document.querySelectorAll('button')].find((x) => x.getBoundingClientRect().width > 0 && !/settings|report|remove/i.test(x.innerText + x.getAttribute('aria-label'))); if (b) b.click(); }")
                            p.page.wait_for_timeout(500)
                            for w in p.page.evaluate(BAR): fault(f'{where}, {IDS[i]} scrolled and tapped', w)
                except Exception as e:
                    fault(where, 'stopped: ' + ' '.join(str(e).split())[:300])
                p.done(where)
            print(f'{size}: 1, 4 and 12 apps, three opened', flush=True)
        # The mark on the button to the library: not Apple's four rounded squares.
        p = ready.Phone(browser, ping='on', address='', seed=library(1), ios=True)
        p.page.wait_for_selector('.h-bans .h-ban', timeout=9000)
        p.page.evaluate("() => { location.hash = '#/start' }")
        p.page.wait_for_selector('.h-lib svg', timeout=9000)
        squares = p.page.evaluate("() => [...document.querySelectorAll('.h-lib svg rect')].filter((r) => r.getAttribute('width') === r.getAttribute('height')).length")
        if squares >= 4: fault('the way to the library', 'its mark is Apple\'s App Library')
        p.done('the way to the library')
        browser.close()
    print(f'\n{len(ready.bad)} faults')
    sys.exit(1 if ready.bad else 0)


if __name__ == '__main__':
    main()
