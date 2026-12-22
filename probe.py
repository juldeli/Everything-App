"""Does a tap inside a mini app arrive in the newest Chrome? Playwright's tap, and a real mouse on a real screen (Xvfb and xdotool)."""
import os, subprocess, sys, time, json
os.environ['PORT'] = '8990'; os.environ['DIST'] = 'dist'; os.environ['IOS'] = 'dist-ios'
sys.argv = ['ready.py']; sys.path.insert(0, 'tests')
import ready, native, pathlib
from playwright.sync_api import sync_playwright
ready.serve()
AT = int(time.time() * 1000)
PAGE = native.app('<h1 id="v">Counter</h1><p>Taps: <b id="n">0</b></p><button id="add" style="width:200px;height:80px">Add one</button>',
    "window.log=[];['pointerdown','pointerup','mousedown','mouseup','click','touchstart'].forEach(k=>addEventListener(k,e=>log.push(k+(e.isTrusted?'':'?')+'>'+(e.target.id||e.target.tagName)),true));let n=0;document.getElementById('add').onclick=async()=>{n++;document.getElementById('n').textContent=n;await host.set('n',n)}", 'Counter')
seed = {'settings': {'help': 'no', 'seen': True, 'age': 'adult', 'track': False, 'sound': False, 'invite': 'test-link'}, 'ai-ok-2': True, 'ai-ok-3': True, 'app:c1': PAGE,
        'tools': [{'v': 1, 'id': 'c1', 'def': 'app', 'name': 'Counter', 'look': {'hue': 'leaf', 'mode': 'auto', 'emoji': '\u2728', 'shape': 1}, 'made': AT, 'a': {}, 'o': {}, 'cfg': {'kind': 'app', 'wish': 'a counter'}}]}
chrome = '/usr/bin/google-chrome'
def frame(p): return next((f for f in p.page.frames if f.parent_frame == p.page.main_frame and 'ap-frame' in (f.frame_element().get_attribute('class') or '')), None)
def told(f): return f.evaluate("[document.getElementById('n').textContent, log.join(' ')]")
with sync_playwright() as pw:
    for label, path, args, headless in (('playwright chromium', None, [], True), ('chrome headless', chrome, [], True), ('chrome headless, no isolation', chrome, ['--disable-features=IsolateSandboxedIframes'], True), ('chrome on a screen', chrome, [], False), ('playwright chromium on a screen', pw.chromium.executable_path, [], False)):
        try:
            b = pw.chromium.launch(executable_path=path, args=['--no-sandbox', *args], headless=headless)
        except Exception as e:
            print(label, 'did not start', str(e)[:200]); continue
        p = ready.Phone(b, ping='down', seed=seed, address='?i=test-link#/t/c1')
        p.page.wait_for_selector('.ap-frame', timeout=15000); p.page.wait_for_timeout(1500)
        f = frame(p)
        print('==', label, b.version, 'isolated' if len(p.page.frames) > 1 and f != p.page.main_frame else '')
        f.locator('#add').click(); p.page.wait_for_timeout(500); print('   Playwright click:', told(f))
        f.locator('#add').click(); p.page.wait_for_timeout(500); print('   again:', told(f))
        box = f.locator('#add').bounding_box(); x, y = box['x'] + box['width'] / 2, box['y'] + box['height'] / 2
        p.page.mouse.move(x, y); p.page.mouse.down(); p.page.wait_for_timeout(80); p.page.mouse.up(); p.page.wait_for_timeout(500); print('   mouse by hand:', told(f))
        if not headless:
            w = json.loads(json.dumps(p.page.evaluate('({x: screenX, y: screenY, ow: outerWidth, oh: outerHeight, iw: innerWidth, ih: innerHeight})')))
            print('   window', w)
            sx, sy = int(w['x'] + (w['ow'] - w['iw']) / 2 + x), int(w['y'] + (w['oh'] - w['ih']) + y)
            subprocess.run(['xdotool', 'mousemove', str(sx), str(sy)]); time.sleep(.3)
            for _ in range(2):
                subprocess.run(['xdotool', 'click', '1']); time.sleep(.7)
                print('   a real mouse at', sx, sy, told(f))
        p.page.screenshot(path=f"said/{label.replace(' ', '-').replace(',', '')}.png")
        b.close()
