#!/usr/bin/env python3
"""The browser of the qa-only skill (.claude/skills/qa-only, 23 December 2026): our own build, opened with Playwright, one named step after
another, with a film. Nothing outside this machine is reached: our server and everybody else's are cut off. It changes nothing.

  python3 tools/qa/browser.py --build=dist --out=/tmp/qa open:#/ready "tap:To Do" "app-tap:Add a task" shot:added
      --iphone            the iPhone build, with the phone stood in for (tests/native.py)
      --engine=chromium   or webkit (the iPhone's own, the usual)      --size=402x874

The steps are listed in .claude/skills/qa-only/shared/qa/sections/browser-setup.md. One JSON object is printed; exit 1 when a step failed."""
import functools, http.server, json, os, pathlib, re, socketserver, subprocess, sys, threading, time

ROOT = pathlib.Path(__file__).resolve().parents[2]
OPT = dict(a[2:].split('=', 1) if '=' in a else (a[2:], '1') for a in sys.argv[1:] if a.startswith('--'))
STEPS = [a for a in sys.argv[1:] if not a.startswith('--')]
sys.argv = sys.argv[:1]
sys.path.insert(0, str(ROOT / 'tests'))
BUILD, OUT = pathlib.Path(OPT.get('build', ROOT / 'dist')).resolve(), pathlib.Path(OPT.get('out', '/tmp/qa')).resolve()
W, H = map(int, OPT.get('size', '402x874').split('x'))
CONTROLS = """() => { const W = 'button,a[href],input,textarea,select,[role=button],[role=tab],[role=switch]';  // and in the tips, which are a layer of their own over a new app
  return [...document.querySelectorAll(W), ...[...document.querySelectorAll('*')].flatMap((e) => (e.shadowRoot ? [...e.shadowRoot.querySelectorAll(W)] : []))].filter((e) => { const r = e.getBoundingClientRect(); if (!r.width || r.bottom < 0 || r.top > innerHeight) return false;
  const h = e.getRootNode().elementFromPoint(Math.min(innerWidth - 2, Math.max(2, r.left + r.width / 2)), Math.min(innerHeight - 2, Math.max(2, r.top + r.height / 2))); return h && (h === e || e.contains(h)); })
  .map((e) => ({ name: (e.getAttribute('aria-label') || e.placeholder || e.innerText || '').replace(/\\s+/g, ' ').trim().slice(0, 60), x: Math.round(e.getBoundingClientRect().left + e.offsetWidth / 2), y: Math.round(e.getBoundingClientRect().top + e.offsetHeight / 2) })) }"""
WORDS = "() => document.body.innerText.replace(/\\s+/g, ' ').trim()"


class Files(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def end_headers(self): self.send_header('access-control-allow-origin', '*'); super().end_headers()


class Server(socketserver.ThreadingTCPServer):
    allow_reuse_address = daemon_threads = True
    def handle_error(self, *a): pass


def main():
    import native, sheets
    from playwright.sync_api import sync_playwright
    if not (BUILD / 'index.html').exists(): sys.exit(f'no build in {BUILD}')
    OUT.mkdir(parents=True, exist_ok=True)
    s = Server(('127.0.0.1', int(OPT.get('port', '9459'))), functools.partial(Files, directory=str(BUILD)))
    threading.Thread(target=s.serve_forever, daemon=True).start()
    base, phone = f'http://127.0.0.1:{s.server_address[1]}/', 'iphone' in OPT
    said = {'build': str(BUILD), 'engine': OPT.get('engine', 'webkit'), 'steps': [], 'consoleErrors': [], 'pictures': [], 'ok': True}
    with sync_playwright() as pw:
        b = getattr(pw, said['engine']).launch()
        ctx = b.new_context(viewport={'width': W, 'height': H}, has_touch=True, is_mobile=True, device_scale_factor=2, record_video_dir=str(OUT / 'raw'), record_video_size={'width': W, 'height': H})
        ctx.add_init_script("Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false });")  # the moves between screens stay on
        if phone: ctx.add_init_script(native.PHONE)
        ctx.route(re.compile(r'^(?!' + re.escape(base) + ')https?:'), lambda r: r.abort())
        ctx.route(base + 'seed', lambda r: r.fulfill(status=200, content_type='text/html', body='<!doctype html><title>seed</title>'))
        p = ctx.new_page(); p.set_default_timeout(8000)
        p.on('pageerror', lambda e: said['consoleErrors'].append('uncaught: ' + str(e)[:200]))
        p.on('console', lambda m: m.type == 'error' and not re.search('Failed to load resource|ERR_|access control|cancelled', m.text) and said['consoleErrors'].append(m.text[:200]))
        if not phone:  # a tester's phone, past the notices of a first visit; the iPhone build is met as it comes, with its age question
            p.goto(base + 'seed'); p.evaluate(sheets.PUT, {'settings': {'invite': 't-secret', 'seen': True, 'help': 'no', 'share': 'no', 'track': False, 'sound': False}})
        p.goto(base + 'index.html' + ('' if phone else '?i=t-secret&shelf=1')); p.wait_for_selector('#app .scr'); p.wait_for_timeout(1500)

        def frame():
            el = p.wait_for_selector('.ap-frame.is-loaded'); return el.content_frame(), el.bounding_box()

        def look():
            f = p.query_selector('.ap-frame.is-loaded')
            try: return p.evaluate(WORDS) + ' | ' + (f.content_frame().evaluate(WORDS) if f else '')
            except Exception: return ''

        def press(name, where, off):
            got = [c for c in where.evaluate(CONTROLS) if c['name'].lower() == name.lower()] or [c for c in where.evaluate(CONTROLS) if name.lower() in c['name'].lower()]
            if not got: raise AssertionError(f'no control called "{name}" is on the screen')
            p.touchscreen.tap(got[0]['x'] + off[0], got[0]['y'] + off[1]); return got[0]['name']

        for step in STEPS:
            do, _, v = step.partition(':'); was = look(); row = {'step': step, 'ok': True}
            try:
                if do == 'open': p.evaluate('(h) => { location.hash = h; }', v)
                elif do == 'tap':
                    e = p.get_by_role('button', name=v, exact=True).or_(p.get_by_role('link', name=v, exact=True)).or_(p.locator('.rd-row').filter(has_text=v))
                    e.first.scroll_into_view_if_needed(); e.first.tap()
                elif do == 'app-tap': f, r = frame(); row['pressed'] = press(v, f, (r['x'], r['y']))
                elif do == 'type': p.keyboard.type(v, delay=20)
                elif do == 'wait': p.wait_for_timeout(int(v))
                elif do == 'has': assert v.lower() in p.evaluate(WORDS).lower(), f'"{v}" is not on the screen'
                elif do == 'app-has': assert v.lower() in frame()[0].evaluate(WORDS).lower(), f'"{v}" is not in the mini app'
                elif do == 'list': row['ours'] = [c['name'] for c in p.evaluate(CONTROLS)]; f = p.query_selector('.ap-frame.is-loaded'); row['app'] = [c['name'] for c in f.content_frame().evaluate(CONTROLS)] if f else []
                elif do == 'shot': p.screenshot(path=str(OUT / f'{v}.png')); said['pictures'].append(str(OUT / f'{v}.png'))
                else: raise AssertionError(f'there is no step called {do}')
                if do in ('open', 'tap', 'app-tap', 'type'): p.wait_for_timeout(1300); row['changed'] = look() != was
            except Exception as e: row.update(ok=False, why=str(e).split('\n')[0][:300]); said['ok'] = False
            said['steps'].append(row)
            if not row['ok']: p.screenshot(path=str(OUT / 'failed.png')); said['pictures'].append(str(OUT / 'failed.png')); break
        said['address'] = p.evaluate('location.hash'); v = p.video; ctx.close()
        film = OUT / 'film.webm'; os.replace(v.path(), film); (OUT / 'raw').rmdir(); said['film'] = str(film)
        b.close()
    s.shutdown()
    print(json.dumps(said, indent=1, ensure_ascii=False))
    return 0 if said['ok'] else 1


if __name__ == '__main__': sys.exit(main())
