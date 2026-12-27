/* The game kit (23 December 2026; Julian on a basketball game the AI made: "no drag for power and angle, no smoothness, animations or
   vibration"). Written in after the kit only when the page says <html data-game>, with Matter.js 0.20.0 (MIT, kit/v1/vendor) for how things
   fall and bounce, so no page without a game changes by a letter.

     var g = UI.game('#stage', { gravity: 1, step: fn(dt), draw: fn(ctx, g) });      a canvas as big as its box, sharp on every phone
     var ball = g.ball(x, y, r, { bounce: .6 });   g.wall(x1, y1, x2, y2);   g.peg(x, y, r)
     g.push(body, ax, ay)    in step: wind, a current, a pull, in points a second each second
     g.through(body, { x1, x2, y, dir: 'down' }, fn)      fn(speed) as the middle of a body goes through that line, that way, and no other time
     g.sling(body, { max: 150, power: .16, from: 90, on: fn(vx, vy) })   pull back and let go: the angle and the power are the finger's, dots show the way
     tap: fn(m, g)    swipe: fn('left'|'right'|'up'|'down', g)    press: fn(down, m, g)      in the options: a finger on the game (a swipe is told as the
                      finger goes, not when it lifts; with a swipe as well, a tap is one that did not move). Arrows and the space bar do the same
     g.steer(thing, { axis: 'x'|'y'|'both', min, max })     {x, y} or a body goes as far as the finger goes, from wherever the finger is put down
     g.carry(pieces, { drop: fn(piece), over: fn(piece), pick: fn(piece), lift: 48 })     pieces {x, y, w, h} are dragged and put down; one that
                      drop() does not say true to glides home
     g.every(seconds, fn)  .set(seconds)  .off()     by the game's own clock      g.to(thing, { x, y, any number }, ms, then)    a soft move
     g.hits(a, b)     two things touch: a body, { x, y, r } or { x, y, w, h } (x and y are its middle)
     g.thing('apple', x, y, 48, { a, sx, sy, see })   one of our objects, by name (things: ['apple'] in the options has it ready before it is needed)
     g.tile(x, y, w, h, colour, { text, deep, round })   a block, a tile or a card      g.text('12', x, y, size, colour, { weight, align })
     holds: fn       in the options: the places {x, y} a finger is meant for, when only some of the game answers it (a ring of letters, a row of keys)
     g.look(y)        the view follows, softly          g.burst(x, y, colour)   g.say(x, y, 'Swish')   g.shake(6)   g.buzz('light'|'heavy')
     g.score(n)  g.best()  g.stop()  g.go()  g.clear(body)

   The world is 390 wide, whatever the phone, and as tall as its box. It moves in steps of 1/120 of a second and is drawn between two of them,
   so it is smooth at 60 and at 120 pictures a second, and nothing thin is jumped over. It rests while a sheet is open or the page is hidden. */
(function () {
  var root = document.documentElement;
  if (!root.hasAttribute('data-game') || !window.Matter || !window.UI) return;
  var M = window.Matter, STEP = 1000 / 120, BASE = 1000 / 60, calm = matchMedia('(prefers-reduced-motion: reduce)');
  var held = false;
  addEventListener('message', function (e) { var d = e.data; if (e.source === parent && d && d.__host === 1 && d.op === 'hold') held = d.v === true; });
  UI.game = function (sel, o) {
    o = o || {};
    var box = typeof sel === 'string' ? document.querySelector(sel) : sel, cv = document.createElement('canvas'), c = cv.getContext('2d');
    cv.style.cssText = 'display:block;width:100%;height:100%;touch-action:none;-webkit-user-select:none;user-select:none';
    cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', o.says || 'The game');
    box.appendChild(cv);
    var eng = M.Engine.create({ positionIterations: 8, velocityIterations: 6 }), G = 0.001 * (o.gravity == null ? 1 : o.gravity);
    eng.gravity.y = 1; eng.gravity.scale = G;
    var g = { W: 390, H: 700, engine: eng, time: 0, cam: 0, running: true }, k = 1, dpr = 1, camTo = 0, lines = [], bits = [], words = [], jolt = 0, slings = [], bodies = [], steers = [], beats = [], moves = [], carries = [], sw = null;
    g.down = false;
    var drawn = 0;
    function fit() {
      var r = box.getBoundingClientRect(); if (!r.width || !r.height) return;
      dpr = Math.min(3, window.devicePixelRatio || 1); k = r.width / g.W; g.H = r.height / k;
      cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr);
      drawn = 0; if (o.size) o.size(g);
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
    /* wind, a current, a magnet: called in every step, it speeds a body up by so many points a second, each second (what falls gains about 1000) */
    g.push = function (b, ax, ay) { b.force.x += b.mass * (ax || 0) * 1e-6; b.force.y += b.mass * (ay || 0) * 1e-6; };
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
    var spot = function (t) { return t.position || t; };
    g.steer = function (t, p) { p = Object.assign({ axis: 'x' }, p); var s = { t: t, p: p, id: null, x: spot(t).x, y: spot(t).y }; steers.push(s); return { off: function () { steers = steers.filter(function (q) { return q !== s; }); } }; };
    // A piece picked up and put down (26 December 2026, parcels for a van; the block puzzles lift the piece clear of the thumb): it rises above
    // the finger as it is taken, goes where the finger goes, and glides home when drop() says no.
    g.carry = function (list, p) { var s = { of: typeof list === 'function' ? list : function () { return list; }, p: Object.assign({ lift: 48 }, p), id: null, t: null }; carries.push(s); return { off: function () { carries = carries.filter(function (q) { return q !== s; }); } }; };
    var under = function (s, m) { var best = null, far = 1e9; (s.of() || []).forEach(function (t) { if (!t || t.fixed) return; var dx = Math.abs(m.x - t.x), dy = Math.abs(m.y - t.y), hw = Math.max(26, t.r || (t.w || 0) / 2), hh = Math.max(26, t.r || (t.h || 0) / 2), d = Math.hypot(dx, dy); if (dx <= hw && dy <= hh && d < far) { far = d; best = t; } }); return best; };
    var aim = function (s, dx, dy) {
      var p = s.p, fit1 = function (v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }, wide = p.axis === 'x' || p.axis === 'both', high = p.axis === 'y' || p.axis === 'both';
      if (wide) s.x = fit1(s.x + dx, p.min != null && p.axis === 'x' ? p.min : 0, p.max != null && p.axis === 'x' ? p.max : g.W);
      if (high) s.y = fit1(s.y + dy, p.min != null && p.axis === 'y' ? p.min : g.cam, p.max != null && p.axis === 'y' ? p.max : g.cam + g.H);
    };
    g.every = function (sec, fn) { var b = { s: Math.max(0.02, sec), t: 0, fn: fn }; beats.push(b); return { set: function (n) { b.s = Math.max(0.02, n); }, off: function () { beats = beats.filter(function (x) { return x !== b; }); } }; };
    g.to = function (o2, to, ms, then) {
      moves = moves.filter(function (m) { if (m.o === o2) for (var n in to) delete m.to[n]; return m.o !== o2 || Object.keys(m.to).length; });
      var from = {}; for (var n in to) from[n] = +o2[n] || 0; moves.push({ o: o2, to: Object.assign({}, to), from: from, t: 0, d: Math.max(1, calm.matches ? Math.min(60, ms || 160) : ms || 160) / 1000, then: then });
    };
    /* one of our objects (public/kit3d, Microsoft's Fluent set), its middle at x, y, d across: { a: turned, sx, sy: squashed, see: how plain }. The
       picture comes from the app that opened the page (src/lib/things.ts); until it is there, and where there is none, nothing is drawn and it says false. */
    g.thing = function (name, x, y, d, p) {
      var i = pics[name] || (pics[name] = load(name)); if (!i.complete || !i.naturalWidth) return false;
      p = p || {}; c.save(); c.translate(x, y); if (p.a) c.rotate(p.a); if (p.sx || p.sy) c.scale(p.sx || 1, p.sy || 1); if (p.see != null) c.globalAlpha *= Math.max(0, Math.min(1, p.see));
      c.drawImage(i, -d / 2, -d / 2, d, d); c.restore(); return true;
    };
    var pics = {}, load = function (n) { var i = new Image(), u = window.UI_THINGS && window.UI_THINGS(n); i.decoding = 'async'; if (u) i.src = u; return i; };
    (o.things || []).forEach(function (n) { pics[n] = load(n); });
    /* a tile, a block, a card or a peg: its middle, its size, its colour. It stands 4 thick ({ deep }), the thickness in a darker shade of its own, and a
       face can carry a word ({ text, ink, size }) or nothing. Pressed or held: deep 0 with y moved by as much. */
    g.tile = function (x, y, w, h, col, p) {
      p = p || {}; var r = Math.min(p.round == null ? 10 : p.round, w / 2, h / 2), deep = p.deep == null ? 4 : p.deep, l = x - w / 2, t = y - h / 2;
      if (deep) { c.fillStyle = col; box2(l, t + deep, w, h, r); c.fillStyle = 'rgba(0,0,0,.24)'; box2(l, t + deep, w, h, r); }
      c.fillStyle = col; box2(l, t, w, h, r);
      if (p.text != null) g.text(p.text, x, y, p.size || h * 0.46, p.ink || '#fff');
    };
    var box2 = function (l, t, w, h, r) { c.beginPath(); if (c.roundRect) c.roundRect(l, t, w, h, r); else c.rect(l, t, w, h); c.fill(); };
    /* words on the picture itself, in the app's own letters, their middle at x, y */
    g.text = function (t, x, y, size, col, p) { p = p || {}; c.fillStyle = col || '#fff'; c.font = (p.weight || 700) + ' ' + size + 'px ' + face; c.textAlign = p.align || 'center'; c.textBaseline = 'middle'; c.fillText(String(t), x, y + size * 0.04); };
    var face = getComputedStyle(root).getPropertyValue('--ui-display') || 'sans-serif';
    g.hits = function (a, b) {
      var of = function (t) { var p = spot(t), q = t.position ? t.circleRadius : t.r; return q ? { x: p.x, y: p.y, r: q } : t.bounds ? { x: p.x, y: p.y, w: t.bounds.max.x - t.bounds.min.x, h: t.bounds.max.y - t.bounds.min.y } : { x: p.x, y: p.y, w: t.w || 0, h: t.h || 0 }; };
      a = of(a); b = of(b); if (b.r && !a.r) { var z = a; a = b; b = z; }
      if (a.r && b.r) return Math.hypot(a.x - b.x, a.y - b.y) < a.r + b.r;
      var dx = Math.abs(a.x - b.x), dy = Math.abs(a.y - b.y);
      if (a.r) return Math.hypot(Math.max(0, dx - b.w / 2), Math.max(0, dy - b.h / 2)) < a.r;
      return dx < (a.w + b.w) / 2 && dy < (a.h + b.h) / 2;
    };
    var at = function (e) { var r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / k, y: (e.clientY - r.top) / k + g.cam }; };
    cv.addEventListener('pointerdown', function (e) {
      var m = at(e); g.down = true; g.finger = m; if (o.press) o.press(true, m, g);
      if (o.swipe) sw = { id: e.pointerId, x: m.x, y: m.y - g.cam, went: '' }; else if (o.tap) o.tap(m, g);
      steers.forEach(function (s) { if (s.id != null) return; s.id = e.pointerId; s.fx = m.x; s.fy = m.y - g.cam; s.x = spot(s.t).x; s.y = spot(s.t).y; });
      carries.forEach(function (s) { if (s.id != null || !g.running) return; var t = under(s, m); if (!t) return; s.id = e.pointerId; s.t = t; s.hx = t.x; s.hy = t.y; s.ox = t.x - m.x; s.oy = t.y - m.y; s.up = 0; s.fx = m.x; s.fy = m.y; t.held = true; g.to(s, { up: s.p.lift }, 110); g.buzz('light'); if (s.p.pick) s.p.pick(t); });
      if (o.swipe || steers.length || carries.length) try { cv.setPointerCapture(e.pointerId); } catch (x) { /* gone already */ }
      slings.forEach(function (s) { if (!s.on || !g.running || Math.hypot(m.x - s.b.position.x, m.y - s.b.position.y) > s.p.from) return; s.id = e.pointerId; s.x = m.x; s.y = m.y - g.cam; s.pull = 0; try { cv.setPointerCapture(e.pointerId); } catch (x) { /* gone */ } }); // a new finger takes the place of an old one
    });
    cv.addEventListener('pointermove', function (e) {
      if (g.down) g.finger = at(e);
      if (sw && sw.id === e.pointerId) {
        var w = at(e), sx = w.x - sw.x, sy = w.y - g.cam - sw.y, big = Math.max(Math.abs(sx), Math.abs(sy));
        if (big > 24 && big > 1.25 * Math.min(Math.abs(sx), Math.abs(sy))) { var way = Math.abs(sx) > Math.abs(sy) ? (sx > 0 ? 'right' : 'left') : sy > 0 ? 'down' : 'up'; sw.x = w.x; sw.y = w.y - g.cam; if (way !== sw.went) { sw.went = way; if (g.running) o.swipe(way, g); } }
      }
      steers.forEach(function (s) { if (s.id !== e.pointerId) return; var q = at(e), y = q.y - g.cam; if (g.running) aim(s, q.x - s.fx, y - s.fy); s.fx = q.x; s.fy = y; });
      carries.forEach(function (s) { if (s.id !== e.pointerId) return; var q = at(e); s.fx = q.x; s.fy = q.y; });
      slings.forEach(function (s) { if (s.id !== e.pointerId) return; var m = at(e), dx = s.x - m.x, dy = s.y - (m.y - g.cam), d = Math.hypot(dx, dy), t = Math.min(d, s.p.max), was = s.pull; s.pull = t; s.vx = d ? dx / d * t * s.p.power : 0; s.vy = d ? dy / d * t * s.p.power : 0; if (Math.floor(was / 30) !== Math.floor(t / 30)) g.buzz('light'); });
    });
    var follow = function (s, t) { t.x = s.fx + s.ox; t.y = s.fy + s.oy - s.up; if (s.p.over) s.p.over(t); };
    var up = function (e) {
      g.down = false; if (o.press) o.press(false, at(e), g);
      if (sw && sw.id === e.pointerId) { if (!sw.went && e.type === 'pointerup' && o.tap) o.tap(at(e), g); sw = null; }
      steers.forEach(function (s) { if (s.id === e.pointerId) s.id = null; });
      carries.forEach(function (s) { if (s.id !== e.pointerId) return; var t = s.t; s.id = null; s.t = null; t.held = false; if (e.type === 'pointerup') follow(s, t); var ok = e.type === 'pointerup' && s.p.drop ? s.p.drop(t) : false; if (ok) g.buzz('light'); else g.to(t, { x: s.hx, y: s.hy }, 220); });
      slings.forEach(function (s) { if (s.id !== e.pointerId) return; s.id = null; var p = s.pull; s.pull = 0; if (e.type === 'pointercancel' || p < s.p.min) return; g.free(s.b, s.vx, s.vy); M.Body.setAngularVelocity(s.b, s.vx * 0.02); g.buzz('light'); if (s.p.on) s.p.on(s.vx, s.vy); }); };
    addEventListener('keydown', function (e) {
      if (!cv.isConnected || !g.running || document.querySelector('.ui-sheet.is-open') || /INPUT|TEXTAREA|SELECT|BUTTON/.test((document.activeElement || {}).tagName || '')) return;
      var way = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down' }[e.key];
      if (way && (o.swipe || steers.length)) { e.preventDefault(); if (o.swipe && !e.repeat) o.swipe(way, g); steers.forEach(function (s) { aim(s, way === 'left' ? -26 : way === 'right' ? 26 : 0, way === 'up' ? -26 : way === 'down' ? 26 : 0); }); }
      if (e.key === ' ' && !e.repeat && (o.tap || o.press)) { e.preventDefault(); if (o.tap) o.tap({ x: g.W / 2, y: g.cam + g.H / 2 }, g); if (o.press) { g.down = true; o.press(true, { x: g.W / 2, y: g.cam + g.H / 2 }, g); } }
    });
    addEventListener('keyup', function (e) { if (e.key === ' ' && g.down && o.press) { g.down = false; o.press(false, { x: g.W / 2, y: g.cam + g.H / 2 }, g); } });
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    M.Events.on(eng, 'collisionStart', function (e) { e.pairs.forEach(function (q) { var v = q.collision.depth, a = q.bodyA, b = q.bodyB, s = Math.max(a.speed || 0, b.speed || 0); if (o.hit) o.hit(a.isStatic ? b : a, a.isStatic ? a : b, s, v); }); });
    function step() {
      bodies.forEach(function (b) { b.was.x = b.position.x; b.was.y = b.position.y; b.was.a = b.angle; });
      M.Engine.update(eng, STEP); g.time += STEP / 1000;
      lines.slice().forEach(function (t) { var b = t.b, l = t.l, y0 = b.was.y, y1 = b.position.y, down = y0 <= l.y && y1 > l.y, upw = y0 >= l.y && y1 < l.y; if (l.dir === 'up' ? !upw : l.dir === 'both' ? !(down || upw) : !down) return; var f = (l.y - y0) / ((y1 - y0) || 1), x = b.was.x + (b.position.x - b.was.x) * f; if (x > Math.min(l.x1, l.x2) && x < Math.max(l.x1, l.x2)) t.fn(b.speed); });
      carries.forEach(function (s) { if (s.t) follow(s, s.t); });
      steers.forEach(function (s) {
        var p = spot(s.t), f = 1 - Math.exp(-STEP / 1000 * 42), x = p.x + (s.x - p.x) * f, y = p.y + (s.y - p.y) * f;
        if (!s.t.position) { if (s.p.axis !== 'y') s.t.x = x; if (s.p.axis !== 'x') s.t.y = y; } else { M.Body.setVelocity(s.t, { x: 0, y: s.p.axis === 'x' && !s.t.isStatic ? M.Body.getVelocity(s.t).y : 0 }); M.Body.setPosition(s.t, { x: s.p.axis === 'y' ? p.x : x, y: s.p.axis === 'x' ? p.y : y }); }
      });
      beats.slice().forEach(function (b) { b.t += STEP / 1000; if (b.t >= b.s) { b.t -= b.s; b.fn(g); } });
      if (o.step) o.step(STEP / 1000, g);
    }
    var last = 0, left = 0;
    function frame(t) {
      requestAnimationFrame(frame);
      if (!cv.isConnected || document.hidden || document.querySelector('.ui-sheet.is-open')) { last = 0; return; }
      // Something of Everything's lies over the game (Customise, the menu, the tips): it stands still, so nobody loses a go they cannot see. A page
      // that has only just come still gets its first pictures.
      var rest = held || !!document.querySelector('everything-tips');
      if (rest) { last = 0; if (drawn > 2) return; }
      drawn++;
      var dt = rest ? 0 : last ? Math.min(50, t - last) : 16; if (!rest) last = t;
      if (g.running && !rest) { left += dt; while (left >= STEP) { step(); left -= STEP; } }
      var f = left / STEP, s = dt / 1000;
      var ended = [];
      moves = moves.filter(function (m) { m.t = Math.min(m.d, m.t + s); var e = 1 - Math.pow(1 - m.t / m.d, 3); for (var n in m.to) m.o[n] = m.from[n] + (m.to[n] - m.from[n]) * e; if (m.t < m.d) return true; if (m.then) ended.push(m.then); return false; });
      ended.forEach(function (fn) { fn(g); });
      g.cam += (camTo - g.cam) * (1 - Math.exp(-s * 7)); jolt *= Math.exp(-s * 11);
      c.setTransform(dpr * k, 0, 0, dpr * k, 0, 0); c.clearRect(0, 0, g.W, g.H);
      c.save(); c.translate((Math.random() - 0.5) * (jolt > 0.4 ? jolt : 0), -g.cam + (Math.random() - 0.5) * (jolt > 0.4 ? jolt : 0));
      g.at = function (b) { return { x: b.was.x + (b.position.x - b.was.x) * f, y: b.was.y + (b.position.y - b.was.y) * f, a: b.was.a + (b.angle - b.was.a) * f }; };
      if (o.draw) o.draw(c, g);
      slings.forEach(function (q) { if (q.id == null || q.pull < q.p.min) return; g.path(q.b, q.vx, q.vy, q.p.dots).forEach(function (m, i, all) { c.globalAlpha = 1 - i / all.length * 0.85; c.fillStyle = q.p.colour; c.beginPath(); c.arc(m[0], m[1], 5.2 - i * 0.32, 0, 6.2832); c.fill(); }); c.globalAlpha = 1; });
      bits = bits.filter(function (b) { b.t += s; b.vy += 620 * s; b.x += b.vx * s; b.y += b.vy * s; if (b.t >= b.d) return false; c.globalAlpha = 1 - b.t / b.d; c.fillStyle = b.c; c.beginPath(); c.arc(b.x, b.y, b.r, 0, 6.2832); c.fill(); return true; });
      words = words.filter(function (w) { w.t += s; if (w.t > 0.95) return false; var z = Math.min(1, w.t / 0.14); c.globalAlpha = w.t > 0.6 ? 1 - (w.t - 0.6) / 0.35 : 1; c.fillStyle = w.c; c.font = '800 ' + (26 * (0.7 + 0.3 * z)).toFixed(1) + 'px ' + getComputedStyle(root).getPropertyValue('--ui-display'); c.textAlign = 'center';
        // Whole on the screen, wherever the thing was ("Not the fish" ran off the side, 27 December 2026), and white words get the dark edge that games give them, so they read on a pale field.
        var wide = c.measureText(w.s).width, most = g.W - 24, fit = Math.min(1, most / (wide || 1)), half = wide * fit / 2 + 12, x = w.x > 0 && w.x < g.W ? Math.max(half, Math.min(g.W - half, w.x)) : w.x;
        c.save(); c.translate(x, w.y - 34 * w.t); c.scale(fit, fit);
        if (/^#f{3}(f{3})?$/i.test(w.c)) { c.strokeStyle = 'rgba(16, 24, 40, .62)'; c.lineWidth = 5; c.lineJoin = 'round'; c.strokeText(w.s, 0, 0); }
        c.fillText(w.s, 0, 0); c.restore(); return true; });
      c.globalAlpha = 1; c.restore();
    }
    requestAnimationFrame(frame);
    /* where a thumb can take hold of something, on the canvas: for the check that plays a new game once before it opens (src/lib/walk.ts) */
    g.holds = function () { var out = slings.map(function (s) { return { x: s.b.position.x * k, y: (s.b.position.y - g.cam) * k }; }); carries.forEach(function (s) { (s.of() || []).forEach(function (t) { if (t && !t.fixed) out.push({ x: t.x * k, y: (t.y - g.cam) * k }); }); }); (o.holds ? o.holds() : []).forEach(function (t) { out.push({ x: t.x * k, y: (t.y - g.cam) * k }); }); return out; };
    UI.game.last = g;
    return g;
  };
})();
