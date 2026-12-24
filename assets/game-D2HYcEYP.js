var e=`/* The game kit (23 December 2026; Julian on a basketball game the AI made: "no drag for power and angle, no smoothness, animations or
   vibration"). Written in after the kit only when the page says <html data-game>, with Matter.js 0.20.0 (MIT, kit/v1/vendor) for how things
   fall and bounce, so no page without a game changes by a letter.

     var g = UI.game('#stage', { gravity: 1, step: fn(dt), draw: fn(ctx, g) });      a canvas as big as its box, sharp on every phone
     var ball = g.ball(x, y, r, { bounce: .6 });   g.wall(x1, y1, x2, y2);   g.peg(x, y, r)
     g.through(body, { x1, x2, y, dir: 'down' }, fn)      fn(speed) as the middle of a body goes through that line, that way, and no other time
     g.sling(body, { max: 150, power: .16, from: 90, on: fn(vx, vy) })   pull back and let go: the angle and the power are the finger's, dots show the way
     g.look(y)        the view follows, softly          g.burst(x, y, colour)   g.say(x, y, 'Swish')   g.shake(6)   g.buzz('light'|'heavy')
     g.score(n)  g.best()  g.stop()  g.go()  g.clear(body)

   The world is 390 wide, whatever the phone, and as tall as its box. It moves in steps of 1/120 of a second and is drawn between two of them,
   so it is smooth at 60 and at 120 pictures a second, and nothing thin is jumped over. It rests while a sheet is open or the page is hidden. */
(function () {
  var root = document.documentElement;
  if (!root.hasAttribute('data-game') || !window.Matter || !window.UI) return;
  var M = window.Matter, STEP = 1000 / 120, BASE = 1000 / 60, calm = matchMedia('(prefers-reduced-motion: reduce)');
  UI.game = function (sel, o) {
    o = o || {};
    var box = typeof sel === 'string' ? document.querySelector(sel) : sel, cv = document.createElement('canvas'), c = cv.getContext('2d');
    cv.style.cssText = 'display:block;width:100%;height:100%;touch-action:none;-webkit-user-select:none;user-select:none';
    cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', o.says || 'The game');
    box.appendChild(cv);
    var eng = M.Engine.create({ positionIterations: 8, velocityIterations: 6 }), G = 0.001 * (o.gravity == null ? 1 : o.gravity);
    eng.gravity.y = 1; eng.gravity.scale = G;
    var g = { W: 390, H: 700, engine: eng, time: 0, cam: 0, running: true }, k = 1, dpr = 1, camTo = 0, lines = [], bits = [], words = [], jolt = 0, slings = [], bodies = [];
    function fit() {
      var r = box.getBoundingClientRect(); if (!r.width || !r.height) return;
      dpr = Math.min(3, window.devicePixelRatio || 1); k = r.width / g.W; g.H = r.height / k;
      cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr);
      if (o.size) o.size(g);
    }
    new ResizeObserver(fit).observe(box); fit();
    var add = function (b) { M.Composite.add(eng.world, b); b.was = { x: b.position.x, y: b.position.y, a: b.angle }; bodies.push(b); return b; };
    g.ball = function (x, y, r, p) { p = p || {}; return add(M.Bodies.circle(x, y, r, { restitution: p.bounce == null ? 0.6 : p.bounce, friction: 0.02, frictionStatic: 0, frictionAir: 0, density: 0.002, isStatic: !!p.still }, 28)); };
    g.peg = function (x, y, r, p) { return add(M.Bodies.circle(x, y, r, { isStatic: true, restitution: p && p.bounce != null ? p.bounce : 0.5, friction: 0.02 })); };
    g.wall = function (x1, y1, x2, y2, p) { var dx = x2 - x1, dy = y2 - y1; return add(M.Bodies.rectangle((x1 + x2) / 2, (y1 + y2) / 2, Math.hypot(dx, dy), (p && p.thick) || 8, { isStatic: true, angle: Math.atan2(dy, dx), restitution: p && p.bounce != null ? p.bounce : 0.4, friction: 0.05 })); };
    g.clear = function (b) { M.Composite.remove(eng.world, b); bodies = bodies.filter(function (x) { return x !== b; }); lines = lines.filter(function (l) { return l.b !== b; }); slings = slings.filter(function (s) { return s.b !== b; }); };
    g.hold = function (b, x, y) { M.Body.setStatic(b, true); if (x != null) M.Body.setPosition(b, { x: x, y: y }); b.was = { x: b.position.x, y: b.position.y, a: b.angle }; };
    g.free = function (b, vx, vy) { M.Body.setStatic(b, false); M.Body.setVelocity(b, { x: vx || 0, y: vy || 0 }); };
    // a line that knows when something goes through it: between the last step and this one, that way, and with its middle between the two ends
    g.through = function (b, l, fn) { var t = { b: b, l: l, fn: fn }; lines.push(t); return { off: function () { lines = lines.filter(function (x) { return x !== t; }); } }; };
    g.look = function (y, now) { camTo = y; if (now) g.cam = y; };
    g.buzz = function (h) { try { navigator.vibrate(h === 'heavy' ? 24 : 9); } catch (e) { /* no buzzer */ } };
    g.shake = function (n) { if (!calm.matches) jolt = Math.max(jolt, n || 6); };
    g.burst = function (x, y, col, n) { if (calm.matches) return; for (var i = 0; i < (n || 18); i++) { var a = Math.random() * 6.283, s = 60 + Math.random() * 220; bits.push({ x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 90, r: 2 + Math.random() * 3.5, t: 0, d: 0.5 + Math.random() * 0.4, c: Array.isArray(col) ? col[i % col.length] : col || '#fff' }); } };
    g.say = function (x, y, t, col) { words.push({ x: x, y: y, t: 0, s: String(t), c: col || '#fff' }); };
    var KEY = 'game-best' + (o.name ? ':' + o.name : ''), top = 0, now = 0;
    UI.store.get(KEY).then(function (v) { top = Math.max(top, +v || 0); if (o.ready) o.ready(top); }, function () {});
    g.score = function (n) { if (n != null) { now = n; if (n > top) { top = n; UI.store.set(KEY, n); } } return now; };
    g.best = function () { return top; };
    g.stop = function () { g.running = false; }; g.go = function () { g.running = true; last = 0; };
    // where a throw goes, by the same sums the engine does, so the dots are never a guess
    g.path = function (b, vx, vy, n) { var x = b.position.x, y = b.position.y, ux = vx * STEP / BASE, uy = vy * STEP / BASE, f = G * STEP * STEP, out = []; for (var i = 1; i <= n * 7; i++) { uy += f; x += ux; y += uy; if (i % 7 === 0) out.push([x, y]); } return out; };
    g.sling = function (b, p) {
      p = Object.assign({ max: 150, power: 0.16, from: 1e9, min: 14, dots: 9, colour: 'rgba(255,255,255,.9)' }, p); var s = { b: b, p: p, id: null, vx: 0, vy: 0, pull: 0, on: true }; slings.push(s); return s;
    };
    var at = function (e) { var r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / k, y: (e.clientY - r.top) / k + g.cam }; };
    cv.addEventListener('pointerdown', function (e) {
      var m = at(e); if (o.tap) o.tap(m, g);
      slings.forEach(function (s) { if (!s.on || !g.running || Math.hypot(m.x - s.b.position.x, m.y - s.b.position.y) > s.p.from) return; s.id = e.pointerId; s.x = m.x; s.y = m.y - g.cam; s.pull = 0; try { cv.setPointerCapture(e.pointerId); } catch (x) { /* gone */ } }); // a new finger takes the place of an old one
    });
    cv.addEventListener('pointermove', function (e) {
      slings.forEach(function (s) { if (s.id !== e.pointerId) return; var m = at(e), dx = s.x - m.x, dy = s.y - (m.y - g.cam), d = Math.hypot(dx, dy), t = Math.min(d, s.p.max), was = s.pull; s.pull = t; s.vx = d ? dx / d * t * s.p.power : 0; s.vy = d ? dy / d * t * s.p.power : 0; if (Math.floor(was / 30) !== Math.floor(t / 30)) g.buzz('light'); });
    });
    var up = function (e) { slings.forEach(function (s) { if (s.id !== e.pointerId) return; s.id = null; var p = s.pull; s.pull = 0; if (e.type === 'pointercancel' || p < s.p.min) return; g.free(s.b, s.vx, s.vy); M.Body.setAngularVelocity(s.b, s.vx * 0.02); g.buzz('light'); if (s.p.on) s.p.on(s.vx, s.vy); }); };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    M.Events.on(eng, 'collisionStart', function (e) { e.pairs.forEach(function (q) { var v = q.collision.depth, a = q.bodyA, b = q.bodyB, s = Math.max(a.speed || 0, b.speed || 0); if (o.hit) o.hit(a.isStatic ? b : a, a.isStatic ? a : b, s, v); }); });
    function step() {
      bodies.forEach(function (b) { b.was.x = b.position.x; b.was.y = b.position.y; b.was.a = b.angle; });
      M.Engine.update(eng, STEP); g.time += STEP / 1000;
      lines.slice().forEach(function (t) { var b = t.b, l = t.l, y0 = b.was.y, y1 = b.position.y, down = y0 <= l.y && y1 > l.y, upw = y0 >= l.y && y1 < l.y; if (l.dir === 'up' ? !upw : l.dir === 'both' ? !(down || upw) : !down) return; var f = (l.y - y0) / ((y1 - y0) || 1), x = b.was.x + (b.position.x - b.was.x) * f; if (x > Math.min(l.x1, l.x2) && x < Math.max(l.x1, l.x2)) t.fn(b.speed); });
      if (o.step) o.step(STEP / 1000, g);
    }
    var last = 0, left = 0;
    function frame(t) {
      requestAnimationFrame(frame);
      if (!cv.isConnected || document.hidden || document.querySelector('.ui-sheet.is-open')) { last = 0; return; }
      var dt = last ? Math.min(50, t - last) : 16; last = t;
      if (g.running) { left += dt; while (left >= STEP) { step(); left -= STEP; } }
      var f = left / STEP, s = dt / 1000;
      g.cam += (camTo - g.cam) * (1 - Math.exp(-s * 7)); jolt *= Math.exp(-s * 11);
      c.setTransform(dpr * k, 0, 0, dpr * k, 0, 0); c.clearRect(0, 0, g.W, g.H);
      c.save(); c.translate((Math.random() - 0.5) * (jolt > 0.4 ? jolt : 0), -g.cam + (Math.random() - 0.5) * (jolt > 0.4 ? jolt : 0));
      g.at = function (b) { return { x: b.was.x + (b.position.x - b.was.x) * f, y: b.was.y + (b.position.y - b.was.y) * f, a: b.was.a + (b.angle - b.was.a) * f }; };
      if (o.draw) o.draw(c, g);
      slings.forEach(function (q) { if (q.id == null || q.pull < q.p.min) return; g.path(q.b, q.vx, q.vy, q.p.dots).forEach(function (m, i, all) { c.globalAlpha = 1 - i / all.length * 0.85; c.fillStyle = q.p.colour; c.beginPath(); c.arc(m[0], m[1], 5.2 - i * 0.32, 0, 6.2832); c.fill(); }); c.globalAlpha = 1; });
      bits = bits.filter(function (b) { b.t += s; b.vy += 620 * s; b.x += b.vx * s; b.y += b.vy * s; if (b.t >= b.d) return false; c.globalAlpha = 1 - b.t / b.d; c.fillStyle = b.c; c.beginPath(); c.arc(b.x, b.y, b.r, 0, 6.2832); c.fill(); return true; });
      words = words.filter(function (w) { w.t += s; if (w.t > 0.95) return false; var z = Math.min(1, w.t / 0.14); c.globalAlpha = w.t > 0.6 ? 1 - (w.t - 0.6) / 0.35 : 1; c.fillStyle = w.c; c.font = '800 ' + (26 * (0.7 + 0.3 * z)).toFixed(1) + 'px ' + getComputedStyle(root).getPropertyValue('--ui-display'); c.textAlign = 'center'; c.fillText(w.s, w.x, w.y - 34 * w.t); return true; });
      c.globalAlpha = 1; c.restore();
    }
    requestAnimationFrame(frame);
    return g;
  };
})();
`;export{e as default};