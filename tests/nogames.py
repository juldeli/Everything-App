#!/usr/bin/env python3
"""No game on any screen of the iPhone app before somebody asks for one, and no list that looks like a shop of apps (Apple refused build 21 on
29 December 2026: "HTML5 games appears to be the primary purpose"). scripts/no-games.mjs looks at the lists; this walks the screens.

  python3 tests/nogames.py [--only=first,list,every,screens,wait,asked] [--engine=webkit] [--shots=DIR]

  first    the first screen's first picture, and the first eight in their order; no game in any of them
  list     "Start with one of these": six names with a line each, no picture and no search; "See all" brings the rest; the laws of layout
  every    "See all 32 tools" under the box: all of ours one tap from the first screen whatever they said to the question about Claude, quiet and whole
  screens  every page of ours, the starts, the library and its ideas: the word is on none of them, seen or read out
  wait     nothing to play while an app is made
  asked    somebody who types a game still gets one: the wish goes on to the question about Claude like any other"""
import json, os, pathlib, re, sys

os.environ.setdefault('PORT', '9441')
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import consent
import library as L
import ready
from ready import PAD, PRO, SE, fault, say

ONLY = [x for x in ready.ONLY.split(',') if x]
GAMEY = re.compile(r'\b(games?|gaming|quiz(zes)?|puzzles?|sudoku|arcade|charades|high score|play now)\b', re.I)
# As a phone from the United States shows them, which is what a test's browser is (src/lib/american.ts).
FIRST = ['shopping list', 'savings goal for Portugal', 'planner for my week', 'flashcard app for Spanish', 'chore chart for the kids', 'countdown to Lisbon', 'log of the books I read', 'row counter for my knitting']
SIX = ['todo', 'budget', 'habits', 'shopping', 'focus', 'water']
WORDS = """() => { const out = [document.querySelector('#app').innerText]; document.querySelectorAll('#app *').forEach((e) => { for (const a of ['aria-label', 'title', 'alt', 'placeholder']) { const v = e.getAttribute(a); if (v) out.push(v); } });
  return out.join(' | '); }"""


class Phone(ready.Phone):
    WHOLE = False


def clean(p, where):
    words = p.page.evaluate(WORDS)
    m = GAMEY.search(words)
    if m: fault(where, f'says "{words[max(0, m.start() - 40):m.end() + 40]}"')
    if ready.SHOTS:
        os.makedirs(ready.SHOTS, exist_ok=True)
        p.page.screenshot(path=os.path.join(ready.SHOTS, re.sub(r'[^\w]+', '-', where) + '.png'))
    return words


def seen(n=0, **more):
    return {**(L.library(n) if n else {'settings': L.SETTINGS}), 'terms-ok': consent.TERMS, **more}


def part_first(b):
    p = Phone(b, ios=True, size=PRO, address='', ping='on')
    p.page.click('button:has-text("18 or over")')
    p.page.click('button:has-text("Yes, that is right")')
    p.page.wait_for_selector('.ri .ri-phone', timeout=9000)
    p.page.wait_for_timeout(800)  # timing: the screen has moved in and stands, and nothing says so
    at = lambda: p.page.locator('.ri').get_attribute('aria-label').split(': ', 1)[1]
    order = [at()]
    if order[0] != FIRST[0]: fault('first', f'the first picture is "{order[0]}", not "{FIRST[0]}"')
    clean(p, 'first, the first picture')
    for i in range(1, len(FIRST)):
        r = p.page.locator('.ri-phone').bounding_box()
        p.page.mouse.move(r['x'] + r['width'] * 0.7, r['y'] + 120)
        p.page.mouse.down()
        p.page.mouse.move(r['x'] + r['width'] * 0.2, r['y'] + 122, steps=5)
        p.page.mouse.up()
        p.page.wait_for_timeout(700)  # timing: the change of pictures, before the next finger
        order.append(at())
        clean(p, f'first, picture {i + 1}')
    if order != FIRST: fault('first', f'the pictures come as {order}, not {FIRST}')
    p.done('first')
    say('first: ' + ', '.join(order))


def part_list(b):
    js = ready.laws_js()
    for size, tag in ((SE, '375'), ((375, 812), 'mini'), ((390, 844), '390'), (PRO, '402'), (PAD, 'iPad')):
        for dark in (False, True):
            for age, whole in (('adult', 32), ('teen', 29), ('u13', 26)):
                if (dark or tag in ('mini', '390')) and age != 'adult': continue
                where = f'list {tag}{" dark" if dark else ""} {age}'
                p = Phone(b, ios=True, size=size, dark=dark, address='#/ready', ping='on', seed={'settings': {**L.SETTINGS, 'age': age}})
                p.page.wait_for_selector('.rd-row', timeout=9000)
                p.page.wait_for_timeout(600)  # timing: the screen has moved in and stands, and nothing says so
                ids = "() => [...document.querySelectorAll('.rd-row[data-model]')].map((r) => r.dataset.model)"
                got = p.page.evaluate(ids)
                if got != SIX: fault(where, f'the first six are {got}')
                if p.page.locator('.rd input, .rd img, .rd-row svg').count(): fault(where, 'a search or a picture is back on the list')
                h = p.page.evaluate("() => { const h = document.querySelector('.rd h1'); return [h.textContent, Math.round(h.getBoundingClientRect().height / parseFloat(getComputedStyle(h).lineHeight))]; }")
                if h != ['Start with one of these', 1]: fault(where, f'the title is {h}: one line of words')
                for state in ('six', 'all'):
                    if state == 'all':
                        said = p.page.inner_text('.rd-all')
                        if f'See all {whole}' not in said: fault(where, f'the button says "{said}", for {whole} apps')
                        p.page.click('.rd-all')
                        p.page.wait_for_timeout(400)  # timing: the screen has moved in and stands, and nothing says so
                        got = p.page.evaluate(ids)
                        if len(got) != whole or len(set(got)) != whole: fault(where, f'{len(got)} apps after "See all", not {whole}')
                    clean(p, f'{where} {state}')
                    p.page.evaluate(js)
                    p.page.wait_for_timeout(120)  # timing: the laws read the page once its moves have ended
                    for f in p.page.evaluate('() => window.__check()'):
                        if size == PAD and f.startswith('corner |'): continue
                        fault(f'{where} {state}', f[:230])
                p.done(where)
    say('list: six names, then all of them; no picture, no search, no law broken, at five sizes')


def part_every(b):
    """An adult found our own 32 only by saying no to Claude (30 December 2026)."""
    on = any('tools for your day' in f.read_text(errors='ignore') and 'h-all' in f.read_text(errors='ignore') for f in pathlib.Path(os.environ.get('IOS', 'dist-ios')).glob('assets/*.js'))  # LIST32 in src/config.ts: in this build or not
    for size, tag in ((SE, '375'), (PRO, '402')):
        for said, more in (('not asked', {}), ('yes', {'ai-ok-3': True}), ('no', {'ai-ok-3': False})):
            where = f'every {tag}, {said}'
            p = Phone(b, ios=True, size=size, address='#/start', ping='on', seed=seen(**more))
            p.page.wait_for_selector('.h-start .h-box', timeout=9000)
            p.page.wait_for_timeout(1200)  # timing: the screen has moved in and stands, and nothing says so
            r = p.page.evaluate("() => { const q = (s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; }; const a = document.querySelector('.h-all'); return { all: q('.h-all'), box: q('.h-ask'), phone: q('.ri-phone'), make: q('.h-make'), said: a && a.innerText, bg: a && getComputedStyle(a).backgroundColor }; }")
            if not on:
                if r['all']: fault(where, 'the line is there in a build made without it')
                p.done('every')
                continue
            if not r['all']:
                fault(where, 'no way to all of ours under the box')
                p.done('every')
                continue
            if r['said'] != 'See all 32 tools for your day': fault(where, f'it says "{r["said"]}"')
            if r['all'][1] < r['box'][3] - 1 or r['all'][3] > size[1] or r['all'][3] - r['all'][1] < 44: fault(where, f'it is not whole under the box: {r}')
            if r['bg'] != 'rgba(0, 0, 0, 0)': fault(where, 'it is a button with a colour: one quiet line')
            if r['phone'][3] > r['make'][1] + 2 or r['phone'][3] - r['phone'][1] < size[1] * 0.5: fault(where, f'the phone over the box lost its room: {r}')
            p.page.click('.h-start .h-box')
            p.page.wait_for_timeout(500)  # timing: the screen has moved for the keyboard, and nothing says so
            if p.page.locator('.h-all').count(): fault(where, 'it is still there while they write')
            p.page.evaluate('() => document.activeElement.blur()')
            p.page.wait_for_timeout(500)  # timing: the same, back
            p.page.click('.h-all')
            p.page.wait_for_selector('.rd-row', timeout=5000)
            n = p.page.locator('.rd-row[data-model]').count()
            if n != 32: fault(where, f'{n} of 32 are shown')
            if p.page.locator('.k-consent').count(): fault(where, 'it asks about Claude first')
            p.done('every')
    say(('every: ' if on else 'every (this build is made without the line): ') + 'all 32 one tap from the first screen, whatever was said about Claude, at two sizes')


def part_screens(b):
    for size, tag in ((SE, '375'), (PRO, '402')):
        for ping in ('on', 'down'):
            p = Phone(b, ios=True, size=size, address='', ping=ping, seed=seen())
            for at in ('start', 'ready', 'you', 'safe', 'page/terms', 'page/rules', 'page/privacy', 'page/help'):
                p.page.evaluate('(h) => { location.hash = h; }', '#/' + at)
                p.page.wait_for_timeout(700)  # timing: the screen has moved in and stands, and nothing says so
                # Our terms may name them among what is not allowed: there the word is the law's, not an offer.
                if at != 'page/terms': clean(p, f'screens {tag} {ping} {at}')
                if at == 'start':
                    p.page.click('.h-start .h-box')
                    p.page.wait_for_timeout(400)  # timing: the screen has moved in and stands, and nothing says so
                    clean(p, f'screens {tag} {ping} starts')
            p.done('screens')
        for n in (1, 2, 4):
            p = Phone(b, ios=True, size=size, address='', ping='on', seed=seen(n))
            p.page.wait_for_selector('.h-ban', timeout=9000)
            p.page.wait_for_timeout(1500)  # timing: the screen has moved in and stands, and nothing says so
            words = clean(p, f'screens {tag} library {n}')
            if 'Make another' in words: fault(f'screens {tag} library {n}', '"Make another" is back')
            if p.page.locator('.h-next img').count(): fault(f'screens {tag} library {n}', 'the ideas have pictures again')
            row = p.page.evaluate("() => { const l = document.querySelector('.h-next-list'); if (!l) return 0; l.scrollLeft = l.scrollWidth; return l.children.length; }")
            p.page.wait_for_timeout(500)  # timing: the screen has moved in and stands, and nothing says so
            after = p.page.locator('.h-next-item').count()
            if row > 10 or after != row: fault(f'screens {tag} library {n}', f'{row} ideas, {after} once it was rolled to its end')
            clean(p, f'screens {tag} library {n} rolled')
            p.done('screens')
    say('screens: the first screen, the starts, the list, You, our pages, the library and its ideas: the word is on none')


def part_wait(b):
    p = Phone(b, ios=True, size=PRO, address='', ping='on', make='hang', seed=seen(**{'ai-ok-3': True}))
    p.page.evaluate("() => { location.hash = '#/start'; }")
    p.page.fill('.h-start .h-box', 'a counter for my press-ups')
    p.page.locator('.h-start .h-send').first.click()
    p.page.wait_for_selector('.jn', timeout=9000)
    for i in range(4):
        p.page.wait_for_timeout(2500)  # timing: what comes while somebody waits comes by the real clock
        clean(p, f'wait {i}')
        if p.page.locator('.jn canvas, .kp, [class*="keepy"]').count(): fault('wait', 'something to play while an app is made')
    p.done('wait')
    say('wait: nothing to play')


def part_asked(b):
    p = Phone(b, ios=True, size=PRO, address='', ping='on', make='lines', seed=seen())
    kinds = []
    p.page.on('request', lambda r: '/functions/v1/make' in r.url and kinds.append((json.loads(r.post_data or '{}').get('kind'), 'word game' in (r.post_data or ''))))
    p.page.evaluate("() => { location.hash = '#/start'; }")
    p.page.fill('.h-start .h-box', 'a word game with my family names')
    p.page.locator('.h-start .h-send').first.click()
    p.page.click('.k-consent button:has-text("I agree")', timeout=9000)
    for _ in range(40):  # a game is asked no look: its page is drawn at once
        if ('design', True) in kinds: break
        p.page.wait_for_timeout(150)  # timing: asked again until it is there, six seconds at most
    if ('ask', True) not in kinds or ('design', True) not in kinds: fault('asked', f'a typed wish for a game is not made: {kinds}')
    p.done('asked')
    say('asked: a typed game is made like any other wish')


def main():
    from playwright.sync_api import sync_playwright
    ready.serve()
    with sync_playwright() as pw:
        b = pw.webkit.launch() if ready.ENGINE == 'webkit' else pw.chromium.launch(executable_path='/usr/bin/google-chrome' if os.path.exists('/usr/bin/google-chrome') else None, args=['--no-sandbox'])
        for name, part in [('first', part_first), ('list', part_list), ('every', part_every), ('screens', part_screens), ('wait', part_wait), ('asked', part_asked)]:
            if ONLY and name not in ONLY: continue
            try: part(b)
            except Exception as e: fault(name, 'stopped: ' + ' '.join(str(e).split())[:500])
        b.close()
    print(f'\n{len(ready.bad)} faults')
    sys.exit(1 if ready.bad else 0)


if __name__ == '__main__':
    main()
