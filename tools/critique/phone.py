"""Opens our ready-made apps inside the built Everything (dist of this copy, or DIST=), as a person would, for looking
at. Nothing leaves this machine: every address but ours is answered here or stopped, and written down."""
import functools, http.server, json, os, re, socketserver, threading

DIST = os.environ.get('DIST') or os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))) + '/dist'
PORT = int(os.environ.get('PORT', '9011'))
BASE = f'http://127.0.0.1:{PORT}/'
SE, PRO = (375, 667), (402, 874)
SAFE = {SE: (20, 0), PRO: (62, 34)}
OPEN = {'access-control-allow-origin': '*'}


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass


def serve():
    socketserver.ThreadingTCPServer.allow_reuse_address = True
    socketserver.ThreadingTCPServer.daemon_threads = True
    s = socketserver.ThreadingTCPServer(('127.0.0.1', PORT), functools.partial(Quiet, directory=DIST))
    threading.Thread(target=s.serve_forever, daemon=True).start()
    return s


class Phone:
    def __init__(self, browser, app, size=PRO, dark=False, demo=True, extra='', engine='chromium', motion=True, clock=None, net=None, scale=2, safe=True, native_top=True, hand=False, look=''):
        self.asked, self.wrong, self.size, self.net = [], [], size, net
        kw = dict(viewport={'width': size[0], 'height': size[1]}, color_scheme='dark' if dark else 'light', device_scale_factor=scale, has_touch=True, locale='en-GB', timezone_id='Europe/London')
        if engine == 'chromium': kw['is_mobile'] = True
        if not motion: kw['reduced_motion'] = 'reduce'
        self.ctx = browser.new_context(**kw)
        if clock: self.ctx.clock.install(time=clock)
        self.ctx.route(re.compile(r'^(?!' + re.escape(BASE) + r'|data:|blob:)'), self.outside)
        # As the iPhone app does it (fitSafe in src/lib/make.ts): the room under the clock is ours, so the app's own is nothing.
        if native_top: self.ctx.add_init_script("if (window !== top) document.addEventListener('DOMContentLoaded', () => document.documentElement.style.setProperty('--safe-top', '0px'));")
        if hand: self.ctx.add_init_script("Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false })")
        if look:  # a ready-made app in its dark look from the start, as the page of somebody who picked a dark one is
            import glob
            def dressed(route):
                t = open(glob.glob(f"{DIST}/assets/{app}-*.js")[0], encoding='utf-8').read()
                n = t.replace('data-mood="light"', 'data-mood="dark"').replace('data-mood=\\"light\\"', 'data-mood=\\"dark\\"')
                self.flipped = n != t
                route.fulfill(status=200, content_type='text/javascript; charset=utf-8', body=n)
            self.ctx.route(re.compile(re.escape(BASE) + r'assets/' + app + r'-[^/]*\.js'), dressed)
        self.page = self.ctx.new_page()
        self.page.on('pageerror', lambda e: self.wrong.append(str(e)[:200]))
        self.page.on('console', lambda m: self.wrong.append('console: ' + m.text[:200]) if m.type == 'error' else None)
        if engine == 'chromium' and safe:
            t, b = SAFE.get(size, (0, 0))
            self.ctx.new_cdp_session(self.page).send('Emulation.setSafeAreaInsetsOverride', {'insets': {'top': t, 'topMax': t, 'bottom': b, 'bottomMax': b, 'left': 0, 'leftMax': 0, 'right': 0, 'rightMax': 0}})
        self.page.goto(BASE + f'index.html?i=test7&look={app}' + ('' if demo else '&demo=0') + extra)
        self.page.wait_for_selector('.h-ban', timeout=20000)

    def outside(self, route):
        url = route.request.url
        self.asked.append(url)
        try:
            if url.endswith('/functions/v1/ai'): return route.fulfill(status=200, content_type='application/json', headers=OPEN, body='{"ok":true,"key":true,"ai":true}')
            if url.endswith('/functions/v1/net') and self.net:
                body = self.net(json.loads(route.request.post_data or '{}'))
                if body is not None: return route.fulfill(status=200, content_type='application/json', headers=OPEN, body=json.dumps(body))
            route.abort('internetdisconnected')
        except Exception:
            pass

    def enter(self, wait=1600):
        self.page.locator('.h-ban').first.click()
        self.page.wait_for_selector('.ap-frame', timeout=15000)
        self.f = self.page.query_selector('.ap-frame').content_frame()
        self.f.wait_for_function("() => !!window.UI && document.body.innerText.trim().length > 12", timeout=15000)
        self.page.wait_for_timeout(wait)
        return self.f

    def still(self):
        """Lets whatever is moving finish, so a picture is never taken halfway."""
        try:
            self.f.evaluate("() => { document.getAnimations().forEach((a) => { try { if (a.effect && a.effect.getComputedTiming().iterations !== Infinity) a.finish(); } catch (e) {} }); }")
        except Exception:
            pass
        self.page.wait_for_timeout(180)

    def shot(self, path):
        os.makedirs(os.path.dirname(path), exist_ok=True)
        self.page.screenshot(path=path)

    def close(self):
        try: self.ctx.unroute_all(behavior='ignoreErrors')
        except Exception: pass
        self.ctx.close()
