#!/usr/bin/env python3
"""Walks the three first screens (?first=a, b, c) the way a stranger with an iPhone might, from the first look to the wish
being sent, counts the taps and the seconds, and films it for the deck (22 December 2026; orders F).

  python3 tools/loops/walk.py --dist=dist --out=DIR           every walk, timed; the main one of each version filmed
  python3 tools/loops/walk.py --dist=dist --out=DIR b-add     one walk        --time   timed only, no film
  python3 tools/loops/walk.py ... --from=36 a-talk            only from second 36 on; the pictures before it are kept
  python3 tools/loops/walk.py ... --pro                       as on an iPhone 17 Pro, with its safe areas, for the deck

A film also leaves a sharp picture of every whole second in /tmp/loops/walk-NAME-seconds, to pick a still from.

The page's clock is moved on by hand, so the seconds are the app's own (its animations and waits) plus the pace below: how
long people take to read, talk, type and tap. The pace is taken from studies of other people; nobody has been timed on
these screens yet. Change a number here and every walk is timed again.

The keyboard in the films is drawn by this script (an iPhone's own cannot be filmed here), and the words that arrive when
someone talks are put in the box the way an iPhone's dictation does it."""
import datetime, json, os, re, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
OPT = dict(a[2:].split('=', 1) if '=' in a else (a[2:], '1') for a in sys.argv[1:] if a.startswith('--'))
ONLY = [a for a in sys.argv[1:] if not a.startswith('--')]
PORT = int(os.environ.get('PORT', '8816'))
FROM = float(OPT.get('from', '0'))
# The size, what the camera and the bar at the foot take of it, and what is put after the name.
W, H, TOP, FOOT, TAG = (402, 874, 59, 34, '-pro') if '--pro' in sys.argv else (390, 844, 0, 0, '')
FPS = 30

# ---------- The pace ----------
LOOK = 4.0  # seconds taking in the screen before reading or doing anything: about half of one film
READ = 0.25  # a word read: 240 a minute (silent reading, Brysbaert 2019: 238)
TALK = 0.4  # a word said: 150 a minute
TYPE = 0.33  # a letter typed on a phone: 36 words a minute (37,000 people, Palin and others 2019)
TAP = 0.7  # finding a button that has been read and tapping it
THINK = 3.0  # finding words of their own, once. A guess, the same for every version
ANSWER = 1.5  # waiting for the server, as expected once Haiku answers (not measured: it cannot answer this yet)

# What the first one says. The three apps they are shown are the phone's own, worked out from these words with no AI: that is
# what everybody gets until the server can answer (src/lib/first-words.ts).
SAID = 'My driving theory test is in three weeks and I keep putting it off'

# Each walk: what they do, in order. The first of each version is the one that is filmed.
#   read N        reads N words          think        finds their own words
#   tap SEL [n]   one tap                key NAME     one tap on the keyboard
#   talk WORDS    says it                type WORDS   types it          three   waits for the three suggestions
# They read the heading, the line under it and about half of what can be tapped (all four of c's one-word starts), then
# everything that comes up afterwards: the note about the microphone (13 words), the three cards (52).
WALKS = {
    'a-talk': ('a', [('read', 15), ('think',), ('tap', '.fi-go.is-mic'), ('read', 13), ('key', 'mic'), ('talk', SAID), ('tap', '.fi-go.h-send'), ('three',), ('read', 52), ('tap', '.fi-card', 0)]),
    'a-type': ('a', [('read', 15), ('think',), ('tap', '.fi-area'), ('type', SAID), ('key', 'send'), ('three',), ('read', 52), ('tap', '.fi-card', 0)]),
    'b-add': ('b', [('read', 33), ('tap', '.fi-ends button', 0), ('read', 4), ('think',), ('type', ', I get paid on the 28th'), ('tap', '.fi-go.h-send')]),
    'b-quick': ('b', [('read', 33), ('tap', '.fi-ends button', 0), ('tap', '.fi-go.h-send')]),
    'c-tap': ('c', [('read', 28), ('tap', '.fi-starts button', 0), ('read', 10), ('tap', '.fi-go.h-send')]),
    'c-type': ('c', [('read', 24), ('think',), ('tap', '.fi-area'), ('type', 'a budget that starts on payday'), ('key', 'send')]),
}
FILMED = ('a-talk', 'b-add', 'c-tap')

# Held still and moved on by hand: animations, and films (a paused video put to the next moment). And the drawn keyboard.
INIT = r"""(() => {
  Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false });
  document.startViewTransition = undefined;
  const M = HTMLMediaElement.prototype;
  const on = new Set();
  M.play = function () { on.add(this); return Promise.resolve(); };
  M.pause = function () { on.delete(this); };
  Object.defineProperty(M, 'paused', { get() { return !on.has(this); } });
  const known = new WeakMap();
  const hold = (a) => { known.set(a, 0); a.pause(); a.currentTime = 0; return a; }; // from its first moment: left alone, it ran on for one picture
  window.__step = async (dt, films) => {
    for (const a of document.getAnimations()) {
      if (a.playState === 'finished' || a.playState === 'idle') continue;
      if (!known.has(a)) { hold(a); continue; }
      const now = known.get(a) + dt;
      known.set(a, now);
      const end = a.effect ? a.effect.getComputedTiming().endTime : 0;
      if (typeof end === 'number' && isFinite(end) && now >= end) a.finish(); else a.currentTime = now;
    }
    for (const v of [...on]) {
      if (!v.isConnected) { on.delete(v); continue; }
      if (!(v.duration > 0)) continue;
      let t = v.currentTime + dt / 1000;
      if (t >= v.duration - 0.02) {
        if (!v.loop) { on.delete(v); v.dispatchEvent(new Event('ended')); continue; }
        t = 0;
      }
      if (films) await new Promise((ok) => { v.addEventListener('seeked', ok, { once: true }); v.currentTime = t; });
      else v.currentTime = t;
    }
  };
  window.__keys = (show) => {
    let k = document.getElementById('kbd');
    if (!k) {
      k = document.createElement('div');
      k.id = 'kbd';
      const dark = document.documentElement.dataset.dark === '1';
      const key = (t, w, c) => `<i style="flex:${w || 1};height:43px;border-radius:7px;background:${c || (dark ? '#5a5a5e' : '#fff')};color:${dark ? '#fff' : '#000'};display:grid;place-items:center;font:400 ${t.length > 1 ? 16 : 22}px -apple-system,system-ui;font-style:normal;box-shadow:0 1px 0 rgba(0,0,0,.28)">${t}</i>`;
      const row = (r, pad, before, after) => `<div style="display:flex;gap:6px;padding:0 ${pad}px;margin-bottom:11px">${before || ''}${[...r].map((c) => key(c)).join('')}${after || ''}</div>`;
      const g = dark ? '#3a3a3d' : '#abb0ba';
      k.innerHTML = row('qwertyuiop', 4) + row('asdfghjkl', 22) + row('zxcvbnm', 4, key('⇧', 1.35, g), key('⌫', 1.35, g)) + `<div style="display:flex;gap:6px;padding:0 4px">${key('123', 1.4, g)}${key('space', 4)}<i id="k-send" style="flex:1.6;height:43px;border-radius:7px;background:#0a7cff;color:#fff;display:grid;place-items:center;font:600 16px system-ui;font-style:normal">send</i></div><svg id="k-mic" viewBox="0 0 24 24" width="27" height="27" fill="none" stroke="${dark ? '#fff' : '#3b3b3f'}" stroke-width="1.7" stroke-linecap="round" style="position:absolute;right:26px;bottom:26px"><path d="M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>`;
      k.style.cssText = `position:fixed;left:0;right:0;bottom:0;height:302px;padding:10px 0 0;background:${dark ? '#1c1c1e' : '#d2d5dc'};z-index:9998;box-sizing:border-box;transform:translateY(100%)`;
      document.body.appendChild(k);
    }
    if (k.__on === undefined && !show) k.__on = false; // it was never up, so it does not slide away
    if (show !== k.__on) { k.__on = show; hold(k.animate([{ transform: show ? 'translateY(100%)' : 'none' }, { transform: show ? 'none' : 'translateY(100%)' }], { duration: 250, easing: 'cubic-bezier(.38,.7,.125,1)', fill: 'forwards' })); }
  };
  window.__dot = (x, y) => {
    let d = document.getElementById('dot');
    if (!d) { d = document.createElement('div'); d.id = 'dot'; d.style.cssText = 'position:fixed;left:0;top:0;width:46px;height:46px;margin:-23px 0 0 -23px;border-radius:50%;background:rgba(20,20,24,.3);border:2.5px solid rgba(255,255,255,.95);box-shadow:0 2px 10px rgba(0,0,0,.25);z-index:9999;pointer-events:none;opacity:0'; document.body.appendChild(d); }
    hold(d.animate([{ opacity: 0, transform: `translate(${x}px,${y}px) scale(1.4)` }, { opacity: 1, transform: `translate(${x}px,${y}px) scale(1.1)`, offset: 0.35 }, { opacity: 1, transform: `translate(${x}px,${y}px) scale(.84)`, offset: 0.55 }, { opacity: 0, transform: `translate(${x}px,${y}px) scale(1.2)` }], { duration: 640 }));
  };
})();"""


class Walk:
    def __init__(self, browser, name, film):
        self.name, self.film = name, film
        self.v, self.steps = WALKS[name]
        self.ctx = browser.new_context(viewport={'width': W, 'height': H}, device_scale_factor=2, has_touch=True, is_mobile=True, locale='en-GB', color_scheme='light',
                                       user_agent='Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.0 Mobile/15E148 Safari/604.1')
        self.p = p = self.ctx.new_page()
        if TOP:
            self.ctx.new_cdp_session(p).send('Emulation.setSafeAreaInsetsOverride', {'insets': {'top': TOP, 'bottom': FOOT, 'left': 0, 'right': 0}})
        self.held, self.kept, self.sent, self.wrong = [], [], None, []
        self.ms, self.frames, self.taps, self.left = 0.0, 0, 0, 0.0
        self.folder = f'/tmp/loops/walk-{name}{TAG}'
        if film:
            os.makedirs(self.folder, exist_ok=True)
            os.makedirs(self.folder + '-seconds', exist_ok=True)
            for f in os.listdir(self.folder):
                if int(f.split('.')[0]) >= FROM * FPS:
                    os.unlink(os.path.join(self.folder, f))
        ok = lambda route, body='{"ok":true}': route.fulfill(status=200, content_type='application/json', headers={'access-control-allow-origin': '*'}, body=body)
        p.route('**/functions/v1/**', lambda route: ok(route, '{"ok":false}'))
        p.route('**/*posthog.com/**', lambda route: ok(route, '{}'))
        p.route('**/functions/v1/ai', lambda route: ok(route, '{"ok":true,"key":true,"ai":true}'))

        def make(route):
            b = json.loads(route.request.post_data or '{}')
            if b.get('kind') == 'suggest':
                return self.held.append(route)
            if b.get('kind') == 'ask' and self.sent is None:
                self.sent = b.get('wish')
            # The build goes on waiting for its answer, so a film ends on its first screen and not on "It did not finish".
            self.kept.append(route)

        p.route(re.compile(r'.*/functions/v1/make(-[a-d])?$'), make)
        p.on('pageerror', lambda e: self.wrong.append(str(e)[:200]))
        # The one question about the AI is answered once, before the walk: it comes in all three, in a before the three
        # apps, in b and c just after the wish is sent. It is a tap and about forty words more, whichever version.
        url = f'http://127.0.0.1:{PORT}/index.html?i=test5&first={self.v}'
        p.goto(url)
        p.wait_for_selector('.fi-area')
        p.locator('.fi-area').fill('hello')
        p.locator('.fi-go').click()
        b = p.get_by_role('button', name='Agree and carry on')
        b.wait_for(timeout=8000)
        b.click()
        p.wait_for_timeout(900)
        for _ in range(3):  # "hello" may ask twice: for three apps, and then for the app itself
            while self.held or self.kept:
                (self.held or self.kept).pop().abort()
            p.wait_for_timeout(300)
        p.add_init_script(INIT)
        p.clock.install(time=datetime.datetime(2026, 12, 15, 12, 40))
        p.goto('about:blank')
        self.held, self.kept, self.sent = [], [], None  # only now: with its request let go, that page may still have asked for its "hello"
        p.goto(url)
        p.wait_for_selector('.fi-area')
        p.evaluate("() => document.fonts.load('700 22px ea-schibsted').then(() => 1, () => 1)")
        p.wait_for_function("() => { const v = document.querySelector('.fi-stage video'); return !v || v.readyState >= 2 }", timeout=15000)
        # From here the page's clock moves only when wait() moves it. Left running, the seconds a slow machine needs for each
        # picture went by in the page as well, and the build at the end of a film counted to ten in one.
        p.clock.pause_at(p.evaluate('Date.now()') / 1000 + 1)
        # Not counted and not filmed: the page fading in, which would be a blank first picture.
        self.film = False
        self.wait(0.4)
        self.film, self.ms, self.left = film, 0.0, 0.0

    def wait(self, seconds):
        self.left += seconds * 1000
        each = 1000 / FPS
        while self.left >= each / 2:
            due = round(self.ms + each) - round(self.ms)
            self.p.clock.run_for(due)
            shoot = self.film and self.frames >= FROM * FPS
            self.p.evaluate('([d, f]) => __step(d, f)', [due, shoot])
            if self.film:
                self.p.evaluate("() => __keys(!!document.querySelector('.fi.is-typing') || (!!document.getElementById('kbd') && !!document.querySelector('.fi.is-typing')))")
                if shoot:
                    self.p.screenshot(path=os.path.join(self.folder, f'{self.frames:05d}.jpg'), type='jpeg', quality=90)
                    if self.frames % FPS == 0:
                        self.p.screenshot(path=os.path.join(self.folder + '-seconds', f'{self.frames // FPS:02d}.png'))
                self.frames += 1
            self.ms += each
            self.left -= each

    def tap(self, sel, n=0):
        box = self.p.locator(sel).nth(n).bounding_box()
        x, y = box['x'] + box['width'] / 2, box['y'] + box['height'] / 2
        self.p.evaluate('([x, y]) => __dot(x, y)', [x, y])
        self.wait(TAP)
        self.p.touchscreen.tap(x, y)
        self.taps += 1

    def go(self):
        p = self.p
        self.wait(LOOK)
        for s in self.steps:
            if s[0] == 'read':
                self.wait(s[1] * READ)
            elif s[0] == 'think':
                self.wait(THINK)
            elif s[0] == 'tap':
                self.tap(*s[1:])
                self.wait(0.12)
            elif s[0] == 'key':
                self.p.evaluate('(id) => { const r = document.getElementById(id)?.getBoundingClientRect(); if (r) __dot(r.left + r.width / 2, r.top + r.height / 2) }', 'k-' + s[1])
                self.wait(TAP)
                self.taps += 1
                if s[1] == 'send':
                    p.keyboard.press('Enter')
            elif s[0] == 'talk':
                for i, w in enumerate(s[1].split(' ')):
                    self.wait(TALK)
                    p.keyboard.insert_text((' ' if i else '') + w)
            elif s[0] == 'type':
                for c in s[1]:
                    self.wait(TYPE)
                    p.keyboard.insert_text(c)
            elif s[0] == 'three':
                for _ in range(40):  # the words leave once the arrow has flown
                    if self.held:
                        break
                    self.wait(0.05)
                self.wait(ANSWER)
                # As the real server answers today: it does not know the question, so the phone suggests three of its own.
                self.held.pop().fulfill(status=400, content_type='application/json', headers={'access-control-allow-origin': '*'}, body='{"ok":false,"why":"bad_request"}')
                p.wait_for_timeout(80)
                for _ in range(150):
                    if p.locator('.fi-card').count():
                        break
                    self.wait(1 / FPS)
        # Sent is the moment the build has the wish.
        for _ in range(60):
            if "make" in p.evaluate('location.hash'):
                break
            self.wait(1 / FPS)
        secs = self.ms / 1000
        if self.film:
            self.wait(1.3)
        else:
            self.p.clock.run_for(600)
        p.wait_for_timeout(300)
        return {'walk': self.name, 'taps': self.taps, 'seconds': round(secs, 1), 'wish': self.sent, 'wrong': self.wrong}

    def save(self, out, small=24):
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', str(FPS), '-i', os.path.join(self.folder, '%05d.jpg'), '-vf', f'scale={W * 2}:{H * 2}:in_range=pc:out_color_matrix=bt709:out_range=tv:flags=bicubic+accurate_rnd+full_chroma_int+full_chroma_inp,format=yuv420p',
                        '-c:v', 'libx264', '-profile:v', 'high', '-preset', 'slow', '-crf', str(small), '-g', '90', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv',
                        '-an', '-movflags', '+faststart', os.path.join(out, f'walk-{self.name}{TAG}.mp4')], check=True)


if __name__ == '__main__':
    from playwright.sync_api import sync_playwright

    sys.path.insert(0, HERE)
    from serve import serve

    out = OPT.get('out', '/tmp/loops/walks')
    os.makedirs(out, exist_ok=True)

    httpd = serve(os.path.abspath(OPT.get('dist', os.path.join(ROOT, 'dist'))), PORT)
    # Written down after each walk, beside the ones already there, so they can be done one at a time.
    book = os.path.join(out, 'walks.json')
    done = {r['walk']: r for r in (json.load(open(book))['walks'] if os.path.exists(book) else [])}
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--force-color-profile=srgb'])
        for name in ONLY or WALKS:
            w = Walk(browser, name, name in FILMED and '--time' not in sys.argv)
            r = w.go()
            for waiting in w.kept:
                waiting.abort()
            w.ctx.close()
            if w.film:
                w.save(out)
            done[name] = r
            json.dump({'pace': {'look': LOOK, 'word read': READ, 'word said': TALK, 'letter typed': TYPE, 'tap': TAP, 'think': THINK, 'suggestions': ANSWER}, 'walks': [done[k] for k in WALKS if k in done]}, open(book, 'w'), indent=1, ensure_ascii=False)
            print(json.dumps(r, ensure_ascii=False), flush=True)
        browser.close()
    httpd.shutdown()
