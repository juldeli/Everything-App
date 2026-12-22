"""A sheet that opens can be tapped (22 December 2026): apps the AI wrote on the kit, in the frame a phone shows them in, in both engines.

  python3 tests/sheet_cover.py        with the kit of this copy
  KIT=/some/folder python3 ...        with the kit.js and kit.css kept there

The kit's dark cover stands on the page and ui-app is a layer of its own, so a sheet inside ui-app lay under the cover: every tap in it
only closed it. In two of the three builds of tests/kit/builds the sheets stand there. Ends with 1 when a sheet cannot be tapped."""
import os, pathlib, re, sys
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
KIT = pathlib.Path(os.environ.get('KIT', ROOT / 'kit/v1'))
CSS, JS = (KIT / 'kit.css').read_text(), (KIT / 'kit.js').read_text()
HOST = """<script>window.host={get:async()=>null,set:async()=>{}};</script>"""
FRAME = '<!doctype html><body style="margin:0"><iframe id="f" sandbox="allow-scripts allow-forms" style="border:0;width:390px;height:720px"></iframe>'
bad = 0
with sync_playwright() as pw:
    for engine in ('chromium', 'webkit'):
        b = getattr(pw, engine).launch()
        for f in sorted((ROOT / 'tests/kit/builds').glob('*.html')):
            html = f.read_text().replace('<!--KIT-->', f'{HOST}<style data-kit>{CSS}</style><script data-kit>{JS}</script>')
            p = b.new_page(viewport={'width': 390, 'height': 720})
            p.set_content(FRAME)
            p.evaluate("d => { document.getElementById('f').srcdoc = d }", html)
            p.wait_for_timeout(900)
            fr = [x for x in p.frames if x != p.main_frame][0]
            ids = fr.evaluate("[...document.querySelectorAll('.ui-sheet[id]')].map(e => e.id)")
            under = []
            for i in ids:
                fr.evaluate("i => UI.sheet(i)", i)
                p.wait_for_timeout(520)
                if fr.evaluate("""i => { const s = document.getElementById(i), r = s.getBoundingClientRect(), e = document.elementFromPoint(195, r.top + Math.min(60, r.height / 2)); return !!e && !s.contains(e); }""", i):
                    under.append(i)
                fr.evaluate("i => UI.close(i)", i)
                p.wait_for_timeout(520)
            print(f'{engine:8} {f.stem:18} {len(ids)} sheets', 'under the cover: ' + ', '.join(under) if under else 'all can be tapped')
            bad += len(under)
            p.close()
        # A title that was the app's name for a moment ("Running", then "First 5K") is hidden under the strip, and comes back with its new words.
        p = b.new_page(viewport={'width': 390, 'height': 720})
        p.set_content(f'<!doctype html><html class="in-strip"><head><title>Running</title>{HOST}<style data-kit>{CSS}</style><script data-kit>{JS}</script></head><body><div class="ui-app"><section class="ui-screen" id="s"><div class="ui-scroll"><h1 class="ui-largetitle" id="t">Running</h1><p>Two runs this week</p></div></section></div></body></html>')
        p.wait_for_timeout(700)
        gone = not p.locator('#t').is_visible()
        p.evaluate("document.getElementById('t').textContent = 'First 5K'")
        p.wait_for_timeout(700)
        back = p.locator('#t').is_visible()
        print(f'{engine:8} a title that was the name: ' + ('hidden, then back with its new words' if gone and back else f'FAULT hidden {gone}, back {back}'))
        bad += not (gone and back)
        # A page a few points too long is given room to scroll by 60, and somebody at its end stays there when something on it changes.
        p.set_content(f'<!doctype html><html><head><title>Long</title>{HOST}<style data-kit>{CSS}</style><script data-kit>{JS}</script></head><body><div class="ui-app"><section class="ui-screen" id="s"><div class="ui-scroll" id="sc"><div style="height:690px">Words</div><p id="t">One</p></div></section></div></body></html>')
        p.wait_for_timeout(700)
        long = p.evaluate("sc.scrollHeight - sc.clientHeight")
        p.evaluate("sc.scrollTop = 999"); p.wait_for_timeout(200); at = p.evaluate("sc.scrollTop")
        p.evaluate("document.getElementById('t').textContent = 'Two'"); p.wait_for_timeout(700)
        stays = abs(p.evaluate("sc.scrollTop") - at) < 1
        print(f'{engine:8} a page a little too long: ' + (f'scrolls by {long}, and stays at its end' if long == 60 and stays else f'FAULT scrolls by {long}, was at {at}, now at {p.evaluate("sc.scrollTop")}'))
        bad += not (long == 60 and stays)
        b.close()
sys.exit(1 if bad else 0)
