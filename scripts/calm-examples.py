"""The first screens of our finished apps as the app writer's examples (supabase/functions/make/examples.ts; 26 December 2026): each page is opened with its
sample data, and what stands on its first screen is taken down with the page's own styles for it, and nothing else. Run again after one of those apps changes.

  bash scripts/kit-build.sh && python3 scripts/calm-examples.py          (scripts/cost-check.mjs says when an app is newer than its example)"""
import hashlib, json, pathlib, re, sys
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / 'supabase/functions/make/examples.ts'
MOST = 11000
ids = list(dict.fromkeys(re.findall(r"ours: '([a-z]+)'", (ROOT / 'supabase/functions/make/calm.ts').read_text())))

TAKE = r"""() => {
  const top = [...document.querySelectorAll('.ui-screen')].find((s) => !s.hidden && s.getBoundingClientRect().width > 0 && getComputedStyle(s).visibility !== 'hidden');
  // Only what is seen when it opens: what lies further down goes, and with it its styles.
  for (const e of [...top.querySelectorAll('*')].reverse()) if (!e.closest('svg') || e.tagName === 'svg') { const r = e.getBoundingClientRect(); if ((r.top > 780 || r.width === 0 || r.height === 0) && !e.querySelector('.ui-tabbar') && !e.closest('.ui-tabbar')) e.remove(); }
  const own = [];
  for (const sheet of document.styleSheets) {
    if (sheet.ownerNode && [...sheet.ownerNode.attributes].some((a) => /^data-kit/.test(a.name))) continue;
    for (const r of sheet.cssRules) {
      if (!r.selectorText) continue;
      const plain = r.selectorText.replace(/::?(?:before|after|active|focus|disabled|placeholder|marker)\b/g, '');
      try { if (top.matches(plain) || top.querySelector(plain)) own.push(r.cssText); } catch (e) { /* a selector of its own kind */ }
    }
  }
  const el = top.cloneNode(true);
  for (const s of el.querySelectorAll('script,style,[hidden]')) s.remove();
  for (const s of el.querySelectorAll('svg:not(.ui-i)')) if (s.innerHTML.length > 300) s.innerHTML = '<!-- drawn by the script: a chart, a ring or a dial -->';
  for (const s of el.querySelectorAll('svg.ui-i')) { s.removeAttribute('viewBox'); s.removeAttribute('aria-hidden'); }
  const like = (a, b) => a.tagName === b.tagName && a.classList[0] === b.classList[0];
  for (const p of [el, ...el.querySelectorAll('*')]) {
    const kids = [...p.children];
    if (kids.length < 5) continue;
    let run = 0;
    kids.forEach((k, i) => { run = i && like(k, kids[i - 1]) ? run + 1 : 0; if (run >= 3) { if (run === 3) k.before(document.createComment(' and more like these ')); k.remove(); } });
  }
  return { css: own.join('\n'), html: el.outerHTML, tag: document.documentElement.cloneNode(false).outerHTML };
}"""

def small(s):
    s = re.sub(r'data:[a-z]+/[^"\')]{60,}', 'data:…', s)
    s = re.sub(r'\s+', ' ', s)
    s = re.sub(r'(?:file://)?[^"\'( ]*kit3d/([a-z0-9-]+)\.webp', r'thing:\1', s)
    s = re.sub(r' (?:data-[a-z-]+|draggable|decoding|tabindex|aria-hidden)="[^"]*"', '', s)
    s = re.sub(r' (?:class|style|id|alt)=""', '', s)
    s = re.sub(r'border-radius: ?0 0 \d+px \d+px;?', '', s)  # a band across the screen is square at both ends (Julian, 15 December)
    return s.replace('> <', '><').strip()

found = {}
with sync_playwright() as pw:
    b = pw.chromium.launch(args=['--no-sandbox'])
    for id in ids:
        p = b.new_page(viewport={'width': 390, 'height': 774}, reduced_motion='reduce', color_scheme='light')
        p.clock.install(time='2026-12-15T09:41:00')
        p.goto(f'file://{ROOT}/kit/out/{id}-demo.html')
        p.clock.run_for(4000)
        t = p.evaluate(TAKE)
        p.close()
        css, html = small(t['css']), small(t['html'])
        if len(html) > 5000: html = html[:5000].rsplit('<', 1)[0] + '<!-- and so on -->'
        if len(css) + len(html) > MOST: css = css[:MOST - len(html)].rsplit('}', 1)[0] + '}'
        found[id] = {'css': css, 'html': html, 'of': hashlib.sha256((ROOT / f'kit/models/{id}.html').read_bytes()).hexdigest()[:16]}
        print(id, len(css), len(html))
    b.close()
OUT.write_text('''// The first screens of our own finished apps, as the example the app writer is handed (calm.ts). Written by scripts/calm-examples.py: never by hand.
import { SHAPES } from './calm.ts';

export const EXAMPLES: Record<string, { css: string; html: string; of: string }> = ''' + json.dumps(found, ensure_ascii=False, indent=1) + ''';

/** The nearest finished app of ours that there is an example of, by the ids the phone sends (they come from outside, so only names in the table count).
 *  For a wish near none of them, one of seven that are unlike each other, by the wish itself, so that odd wishes don't all follow the same one. */
export function exampleFor(near: unknown, wish: string): string {
  const any = ['journal', 'budget', 'planner', 'chores', 'countdown', 'golf', 'books'].filter((x) => EXAMPLES[x]);
  const id = (Array.isArray(near) ? near : []).find((x): x is string => typeof x === 'string' && Object.hasOwn(EXAMPLES, x)) || any[[...wish].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7) % any.length];
  const shape = SHAPES.find((s) => s.ours === id);
  return `A FINISHED APP AT THE LEVEL, FOR ANOTHER WISH
This is the first screen of one of our own apps${shape ? ` (its shape is "${shape.id}")` : ''}, made by hand on the same kit, with the sample things it is shown with. It is here for its level: how large the big thing is, how few parts there are, how the rows are built, how little colour is used. Never copy its words, its colours or its subject, and take its layout only if its shape is the right one for this wish.
<style>${EXAMPLES[id].css}</style>
${EXAMPLES[id].html}`;
}
''')
