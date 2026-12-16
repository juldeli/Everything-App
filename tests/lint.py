"""The look check's own test (16 December 2026). The checks for borrowed parts (gradient text, coloured glows, loops on
things that are not live, a gradient hero with nothing drawn in it, no picture, empty parts that are grey words alone,
exclamation marks, greetings, sales talk, labels in capitals) must each be found on a page made of exactly those
faults, and none of them on hand-made apps, which are what good looks like. The page is opened the way the journey
opens it (lintDoc: the unseen copy with the measuring script in it), at the size the journey uses."""
import os, subprocess, sys, tempfile
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
NEW = ['gradient_text', 'glow', 'pulse_dot', 'loop_text', 'gradient_hero', 'no_picture', 'bare_empty', 'shouty', 'greeting', 'hype', 'caps_labels']
GOOD = ['water', 'habits', 'calories', 'quit', 'flashcards', 'baby', 'sleep', 'budget', 'meals', 'periods']
pages = [os.path.join(ROOT, 'tests/lint/slop.html')] + [os.path.join(ROOT, f'kit/out/{n}.html') for n in GOOD]
out = tempfile.mkdtemp()
subprocess.run(['node', os.path.join(ROOT, 'scripts/lint-docs.mjs'), out] + pages, check=True, cwd=ROOT)
problems = []
with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(viewport={'width': 390, 'height': 720})
    ctx.add_init_script("window.addEventListener('message', e => { if (e.data && e.data.__lint) window.__faults = e.data.faults; });")
    for f in pages:
        pg = ctx.new_page()
        pg.goto('file://' + os.path.join(out, os.path.basename(f)))
        try:
            pg.wait_for_function('() => window.__faults !== undefined', timeout=8000)
            got = [x['id'] for x in pg.evaluate('window.__faults')]
        except Exception as e:
            problems.append(f'{os.path.basename(f)}: the check gave no answer ({str(e)[:80]})')
            continue
        name = os.path.basename(f)
        if name == 'slop.html':
            missing = [i for i in NEW if i not in got]
            if missing: problems.append('the page of borrowed parts should be caught for each of them; missed: ' + ', '.join(missing))
        else:
            wrong = [i for i in NEW if i in got]
            if wrong: problems.append(f'{name}, a hand-made app, should not be caught for borrowed parts: ' + ', '.join(wrong))
        print(name.ljust(18), ' '.join(got) or '(clean)')
        pg.close()
    b.close()
print(f'Look check: {len(problems)} problems')
for x in problems: print('  -', x)
sys.exit(1 if problems else 0)
