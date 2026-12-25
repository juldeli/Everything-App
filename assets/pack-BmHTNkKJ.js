var e=`<!doctype html>
<!-- NAME: Pack it
IDEA: Pull back and let go to drop the parts of their own app into a phone that sways. What lands stays. How many go in before one falls off?
SHORT: Fill the phone before one falls off
PALETTE: #f4f3f1, #21201c, #ffffff
The rules are ours (25 December 2026, claude/Build process answer 23 Dec.md): searched for on the App Store first, and none plays this way. -->
<html lang="en" data-seed="#ff5a3c" data-mood="light" data-corners="round" data-density="regular" data-kit="1" data-game="1">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Pack it</title>
<!--KIT-->
<style>
html, body { height: 100%; overflow: hidden; }
.pk { position: fixed; inset: 0; background: #f4f3f1; color: #21201c; overflow: hidden; }
.pk-stage { position: absolute; inset: 0; }
.pk-top { position: absolute; z-index: 2; left: 16px; right: 16px; top: calc(var(--safe-top) + 16px); display: flex; justify-content: space-between; align-items: center; pointer-events: none; }
.pk-top button { pointer-events: auto; width: 44px; height: 44px; border-radius: 22px; display: grid; place-items: center; background: #fff; color: #21201c; }
.pk-top svg { width: 22px; height: 22px; }
.pk-best { font: 600 17px/44px var(--ui-font); color: #63635e; font-variant-numeric: tabular-nums; }
.pk-end { position: absolute; z-index: 3; left: 16px; right: 16px; bottom: calc(var(--safe-bottom, 0px) + 16px); padding: 20px; border-radius: 28px; background: #fff; text-align: center; transform: translateY(130%); visibility: hidden; transition: transform 380ms cubic-bezier(.32, .72, 0, 1), visibility 0s 380ms; }
.pk-end.on { transform: none; visibility: visible; transition: transform 380ms cubic-bezier(.32, .72, 0, 1); }
.pk-end p { margin: 0; font: 400 17px/22px var(--ui-font); color: #63635e; }
.pk-end strong { display: block; font: 700 56px/64px var(--ui-font); font-variant-numeric: tabular-nums; }
.pk-end .ui-btn { margin-top: 16px; width: 100%; min-height: 52px; background: #21201c; color: #fff; }
@media (prefers-reduced-motion: reduce) { .pk-end, .pk-end.on { transition: none; } }
</style>
</head>
<body>
<section class="ui-screen pk" id="s-play">
  <div class="pk-stage" id="stage"></div>
  <div class="pk-top"><span class="pk-best" id="best" role="status"></span><button type="button" id="gear" aria-label="Settings"></button></div>
  <div class="pk-end" id="end" aria-live="polite"><p id="e-say"></p><strong id="e-n">0</strong><p id="e-best"></p><button class="ui-btn" type="button" id="again">Play again</button></div>
</section>
<div class="ui-sheet" id="sh-set" hidden role="dialog" aria-label="Settings">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" data-close="sh-set">Close</button><h2>Settings</h2><span style="width:60px"></span></div>
  <div class="ui-sheet-body"><div class="ui-pad"><div class="ui-list">
    <div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Sounds</span></span><button class="ui-switch" type="button" role="switch" id="st-snd" aria-label="Sounds"></button></div>
    <div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Buzz</span></span><button class="ui-switch" type="button" role="switch" id="st-buzz" aria-label="Buzz"></button></div>
  </div><div style="height:20px"></div></div></div>
</div>
<script>
(function () {
  'use strict';
  var $ = function (i) { return document.getElementById(i); }, KEY = 'pack:v1', INK = '#21201c', B = Matter.Body, POWER = 0.135;
  var S = { snd: true, buzz: true, plays: 0 };
  // The drawings are the ones on their own choices, sent in by the wait; by itself the page has six from the kit.
  var GIVEN = (window.PACK && window.PACK.draw || []).slice(0, 12), ACC = window.PACK && window.PACK.acc || '#ff5a3c';
  var DRAW = (GIVEN.length ? GIVEN : ['calendar', 'chart', 'bell', 'camera', 'pen', 'heart']).map(function () { return {}; });
  function pictures() { // once the kit's own drawings are in the page
    DRAW.forEach(function (d, i) {
      var svg = GIVEN[i] || '<svg viewBox="0 0 24 24">' + document.getElementById('ui-' + ['calendar', 'chart', 'bell', 'camera', 'pen', 'heart'][i]).innerHTML + '</svg>';
      var of = function (col) { var m = new Image(); m.src = 'data:image/svg+xml;utf8,' + encodeURIComponent(svg.replace(/^<svg[^>]*?(viewBox="[^"]*")[^>]*>/, function (_, v) { return '<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" ' + v + ' fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">'; }).replace(/currentColor/g, col)); return m; };
      d.dark = of(INK); d.light = of('#ffffff');
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(pictures); }); else pictures();
  // black or white on their colour, whichever is easier to see
  var lum = (function (h) { var m = /^#?([0-9a-f]{6})/i.exec(h); if (!m) return 0; var f = [0, 2, 4].map(function (i) { var v = parseInt(m[1].substr(i, 2), 16) / 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return f[0] * 0.2126 + f[1] * 0.7152 + f[2] * 0.0722; })(ACC), ONACC = lum > 0.35 ? 'dark' : 'light';
  var ac = null;
  function wake() { if (!S.snd) return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state !== 'running') ac.resume(); } catch (e) { ac = null; } }
  function tone(f0, f1, d, v) { if (!ac || !S.snd) return; var t = ac.currentTime, o = ac.createOscillator(), a = ac.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + d); a.gain.setValueAtTime(v, t); a.gain.exponentialRampToValueAtTime(0.0008, t + d); o.connect(a); a.connect(ac.destination); o.start(t); o.stop(t + d); }
  var buzz = function (h) { if (S.buzz) g.buzz(h); };

  // ---- the game ----
  var SHAPES = [[50, 50, 14], [66, 44, 14], [48, 48, 24], [50, 50, 14], [44, 60, 14]], FULL = 10;
  var g, ph, gone, now, sling, state = 'rest', score = 0, inside = [], round = 0, t0 = 0, bag = [], hint = 1, wait = 0;
  // Their phone, open at the top, drawn the shape of an iPhone (402 by 874). Three walls that go where it goes, and carry what stands in it.
  function phone(x) {
    var h = Math.min(330, g.H * 0.5), w = h * 402 / 874 * 1.06, T = 12, y = Math.max(84, g.H * 0.17), p = { x: x, y: y, w: w, h: h, parts: [] };
    p.parts = [g.wall(0, 0, 0.1, h, { thick: T, bounce: 0.05 }), g.wall(0, 0, 0.1, h, { thick: T, bounce: 0.05 }), g.wall(0, 0, w + T, 0, { thick: T, bounce: 0.05 })];
    p.parts.forEach(function (b) { b.friction = 0.9; }); put(p, x, true); return p;
  }
  function put(p, x, jump) {
    [[x - p.w / 2 - 6, p.y + p.h / 2], [x + p.w / 2 + 6, p.y + p.h / 2], [x, p.y + p.h + 6]].forEach(function (q, i) { B.setPosition(p.parts[i], { x: q[0], y: q[1] }, !jump); }); p.x = x;
  }
  var home = function () { return { x: 195, y: g.H - 112 }; };
  function piece() {
    if (!bag.length) bag = DRAW.map(function (_, i) { return i; }).sort(function () { return Math.random() - 0.5; });
    var s = SHAPES[Math.random() * SHAPES.length | 0], q = home(), b = g.ball(q.x, q.y, 24, { bounce: 0.05 });
    B.setVertices(b, Matter.Bodies.rectangle(q.x, q.y, s[0], s[1], { chamfer: { radius: s[2] } }).vertices);
    b.friction = 0.7; b.frictionStatic = 1; b.frictionAir = 0; b.s = s; b.d = bag.pop(); b.fill = (score + inside.length) % 3 === 0; b.born = g.time; b.collisionFilter.mask = 0; g.hold(b, q.x, q.y); return b;
  }
  function next() { now = piece(); state = 'rest'; sling = g.sling(now, { max: 140, power: POWER, colour: INK, dots: score < 6 ? 9 : 6, on: function () { state = 'fly'; sling.on = false; hint = 0; now.top = false; tone(240, 420, 0.1, 0.08); } }); }
  var sway = function () { return round === 0 && score < 2 ? 14 : Math.min(74, 26 + round * 14 + inside.length * 1.5); }, pace = function () { return Math.min(1.7, 0.95 + round * 0.12); };
  function begin() {
    inside.forEach(g.clear); if (now) g.clear(now); [ph, gone].forEach(function (p) { if (p) p.parts.forEach(g.clear); });
    inside = []; gone = null; score = round = 0; wait = 0; g.score(0); amp = 0; t0 = 0; ph = phone(195); next(); $('end').classList.remove('on'); paintBest();
  }
  function landed() {
    inside.push(now); now.y0 = now.position.y; score++; g.score(score); paintBest(); buzz('light'); tone(420 + inside.length * 34, 560 + inside.length * 44, 0.14, 0.12); g.say(ph.x, ph.y - 18, String(score), INK);
    if (inside.length >= FULL) { state = 'full'; wait = 0.55; buzz('heavy'); g.burst(ph.x, ph.y, [ACC, INK, '#ffffff'], 26); g.say(195, ph.y - 52, 'Full', INK); } else next();
  }
  function over(b) {
    if (state === 'over') return; state = 'over'; sling.on = false; S.plays++; save(); buzz('heavy'); tone(220, 90, 0.35, 0.16);
    $('e-say').textContent = score && score >= g.best() ? 'Your best yet' : 'Packed'; $('e-n').textContent = score; $('e-best').textContent = 'Best ' + g.best(); $('end').classList.add('on');
  }
  function paintBest() { $('best').innerHTML = g.best() ? 'Best ' + g.best() : ''; }
  function save() { UI.store.set(KEY, S); }

  var amp = 0, still = 0;
  function step(dt) {
    if (state !== 'over' && state !== 'full') { amp += (sway() - amp) * Math.min(1, dt * 1.2); t0 += dt * pace(); put(ph, 195 + Math.sin(t0) * amp); }
    if (state === 'full' && (wait -= dt) < 0) { // a full one goes off to the side with all that is in it, and the next comes in empty
      var dx = Math.min(16, (0.1 - wait) * 26); put(ph, ph.x + dx); inside.forEach(function (b) { B.setVelocity(b, { x: 0, y: 0 }); B.setPosition(b, { x: b.position.x + dx, y: b.position.y }); });
      if (ph.x > 390 + ph.w) { inside.forEach(g.clear); ph.parts.forEach(g.clear); inside = []; round++; ph = phone(195); ph.born = g.time; amp = 0; t0 = 0; next(); }
      return;
    }
    if (state === 'fly') {
      var p = now.position;
      if (!now.top && p.y < ph.y - 6 && now.velocity.y > 0) { now.top = true; now.collisionFilter.mask = -1; still = 0; } // on its way up it is in front of the phone
      if (now.top) {
        var home2 = Math.abs(p.x - ph.x) < ph.w / 2 && p.y > ph.y - 8; // in, once it lies still between the sides
        still = home2 && Math.abs(now.velocity.y) < 0.5 ? still + dt : 0; if (still > 0.16) landed();
      }
    }
    var low = ph.y + ph.h + 40; if (state !== 'over') { if (state === 'fly' && now.position.y > g.H + 40) over(now); inside.forEach(function (b) { if (b.position.y > low) over(b); }); }
  }
  // ---- drawing ----
  function tile(c, b, x, y, a, s) {
    var w = b.s[0], h = b.s[1], r = b.s[2]; c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s); c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, r); c.fillStyle = b.fill ? ACC : '#ffffff'; c.fill(); c.lineWidth = 2.5; c.strokeStyle = INK; c.stroke();
    var i = DRAW[b.d][b.fill ? ONACC : 'dark']; if (i && i.complete && i.naturalWidth) c.drawImage(i, -14, -14, 28, 28); c.restore();
  }
  function shell(c, p, front) {
    var s = p.born ? Math.min(1, (g.time - p.born) / 0.3) : 1, x = g.at(p.parts[2]).x - p.w / 2, y = p.y - (1 - s) * (p.y + p.h) * (1 - s), R = p.w * 0.17;
    if (!front) { c.fillStyle = '#ffffff'; c.beginPath(); c.roundRect(x - 6, y, p.w + 12, p.h + 6, [0, 0, R, R]); c.fill(); c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.moveTo(x + p.w * 0.33, y + p.h - 7); c.lineTo(x + p.w * 0.67, y + p.h - 7); c.stroke(); return; }
    c.lineWidth = 9; c.lineCap = 'round'; c.strokeStyle = INK; c.beginPath(); c.moveTo(x - 4.5, y); c.lineTo(x - 4.5, y + p.h - R); c.quadraticCurveTo(x - 4.5, y + p.h + 4.5, x + R, y + p.h + 4.5); c.lineTo(x + p.w - R, y + p.h + 4.5); c.quadraticCurveTo(x + p.w + 4.5, y + p.h + 4.5, x + p.w + 4.5, y + p.h - R); c.lineTo(x + p.w + 4.5, y); c.stroke();
    // what makes it a phone and not a cup: its buttons on both sides, and the line at the foot of its screen
    c.lineWidth = 4; c.beginPath(); [[-11, 0.2, 0.25], [-11, 0.31, 0.39], [-11, 0.42, 0.5], [p.w + 11, 0.32, 0.46]].forEach(function (q) { c.moveTo(x + q[0], y + p.h * q[1]); c.lineTo(x + q[0], y + p.h * q[2]); }); c.stroke();
  }
  function draw(c) {
    if (!ph) return; shell(c, ph, false);
    inside.forEach(function (b) { var q = g.at(b); tile(c, b, q.x, q.y, q.a, 1); });
    if (state === 'fly' && now.top) { var q = g.at(now); tile(c, now, q.x, q.y, q.a, 1); }
    shell(c, ph, true);
    if (state === 'rest' || (state === 'fly' && !now.top)) { var z = g.at(now), k = sling.id != null ? Math.min(1, sling.pull / 140) : 0, e = Math.min(1, (g.time - now.born) / 0.18); tile(c, now, z.x - sling.vx / POWER * 0.18 * k, z.y - sling.vy / POWER * 0.18 * k, z.a, 0.7 + 0.3 * (1 - Math.pow(1 - e, 3))); }
    if (hint > 0 && !S.plays && state === 'rest') { if (sling.id != null) hint = Math.max(0, hint - 0.08); lesson(c); }
  }
  function lesson(c) { // the first go shows itself, until they have done it once
    var t = (g.time % 2.2) / 2.2, k = t < 0.6 ? 1 - Math.pow(1 - t / 0.6, 3) : 1, a = (t > 0.85 ? (1 - t) / 0.15 : 1) * hint, q = home(); c.globalAlpha = a; c.fillStyle = '#ffffff'; c.strokeStyle = INK; c.lineWidth = 2.5; c.beginPath(); c.arc(q.x, q.y + 12 + 58 * k, 15, 0, 6.3); c.fill(); c.stroke();
    c.globalAlpha = hint; c.fillStyle = INK; c.font = '600 17px ' + getComputedStyle(document.documentElement).getPropertyValue('--ui-font'); c.textAlign = 'center'; c.fillText('Pull back, then let go', 195, q.y - 52); c.globalAlpha = 1;
  }
  g = UI.game('#stage', { gravity: 1.15, name: 'pack', says: 'A phone that sways, open at the top. Pull a piece back and let go to drop it in.', step: step, draw: draw, ready: paintBest, size: function () { if (ph && state !== 'over') begin(); } });
  // a throw that goes in: the dots the player sees, over the rim and down where the phone will be
  function aim() {
    var best = null, miss = 1e9, vy, vx; for (vy = -14; vy >= -18.9; vy -= 0.35) for (vx = -4; vx <= 4; vx += 0.25) { if (Math.hypot(vx, vy) > 140 * POWER) continue; var P = g.path(now, vx, vy, 24), n; for (n = 1; n < P.length; n++) if (P[n][1] > P[n - 1][1] && P[n][1] > ph.y && P[n - 1][1] <= ph.y) { var at = 195 + Math.sin(t0 + pace() * (n + 1) * 7 / 120) * amp, m = Math.abs(P[n][0] - at) + (-18.9 - vy) * -0.4; if (m < miss) { miss = m; best = [vx, vy]; } break; } } return best;
  }
  begin();
  $('stage').addEventListener('pointerdown', wake);
  $('again').onclick = function () { wake(); begin(); };
  $('gear').innerHTML = UI.icon('settings'); $('gear').onclick = function () { UI.sw($('st-snd'), S.snd); UI.sw($('st-buzz'), S.buzz); UI.sheet('sh-set'); };
  document.querySelector('[data-close]').onclick = function () { UI.close('sh-set'); };
  $('st-snd').onclick = function () { S.snd = !S.snd; UI.sw(this, S.snd); save(); if (S.snd) { wake(); tone(520, 780, 0.16, 0.12); } };
  $('st-buzz').onclick = function () { S.buzz = !S.buzz; UI.sw(this, S.buzz); save(); if (S.buzz) buzz('heavy'); };
  UI.store.get(KEY).then(function (v) { if (v) S = Object.assign(S, v); }, function () {});
  window.__pack = { g: g, power: POWER, aim: aim, at: function () { return { state: state, score: score, round: round, inside: inside.length, piece: { x: now.position.x, y: now.position.y }, phone: { x: ph.x, y: ph.y, w: ph.w, h: ph.h, amp: amp } }; } };
})();
<\/script>
</body>
</html>
`;export{e as default};