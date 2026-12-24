# The film of "Bored? Play a game" in the wait (?bored=1): python3 tools/deck/bored-film.py (needs a build in dist)
import os, pathlib, sys
R = str(pathlib.Path(__file__).resolve().parents[2]); sys.path[:0] = [R + '/tests', R + '/tools/deck']; sys.argv = sys.argv[:1]
import uncover as U
from slow_film import Slow
from playwright.sync_api import sync_playwright
OUT = '/tmp/films'; os.makedirs(OUT, exist_ok=True); U.S.serve(); F = U.F
with sync_playwright() as pw:
    f = Slow(pw, 'bored', OUT); code = U.code_of('xmas')
    p = F.xmas(f, query='?i=t-secret&bored=1', hold=('code', 'check')); p.page.set_default_timeout(60000)
    p.page.add_style_tag(content=':root{--st:62px!important;--sb:34px!important}')
    U.to_wait(p); c = U.feed(p); c.push(code[:26000]); p.page.wait_for_selector('.bo-btn'); p.page.wait_for_timeout(2500)
    f.on(p.page); f.wait(1.2); f.tap('.bo-btn', 0, 1.6)
    w = p.page.locator('.bo-frame').bounding_box(); x, y = w['x'] + 100, w['y'] + w['height'] * .7
    m = p.page.mouse; m.move(x, y); m.down()
    for i in range(1, 11): m.move(x - 3.4 * i, y + 11 * i); f.wait(.06)
    f.wait(.3); m.up(); f.wait(2.2)
    c.push(code[26000:]); c.end(); k = U.feed(p, 'check'); k.push(F.CHECKED); k.end()
    p.page.locator('.bo-open').wait_for(); f.wait(1.4); f.tap('.bo-open', 0, 2.6)
    f.save(); os.system(f'python3 {R}/tools/deck/iphone-film.py {OUT}/bored-2x.mp4 {OUT}/bored-iphone.mp4')
os._exit(0)
