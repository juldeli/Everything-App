var e=`<!doctype html>
<!-- NAME: Hoop to hoop
IDEA: Pull the ball back, let go and drop it into the next hoop up. Clean shots in a row are worth more, and the walls are yours to use.
SHORT: Hoop after hoop, as high as you can
PALETTE: #f3ead9, #e4572e, #23395b, #2a2320, #f2b134
MODEL: Dunk Shot -->
<html lang="en" data-seed="#e4572e" data-mood="light" data-corners="round" data-density="regular" data-setlook="band" data-kit="1" data-game="1">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#f3ead9">
<title>Hoop to hoop</title>
<!--KIT-->
<style>
/* Paper cut-outs: warm card, a town far below, one orange ball. Everything that moves is drawn by the game kit. */
html, body { height: 100%; overflow: hidden; }
.hp { position: fixed; inset: 0; background: #f3ead9; color: #2a2320; overflow: hidden; }
.hp-stage { position: absolute; inset: 0; }
.hp-top { position: absolute; z-index: 2; left: 0; right: 0; top: 0; padding: calc(var(--safe-top) + 16px) 16px 0; display: flex; justify-content: space-between; align-items: center; pointer-events: none; }
.hp-top button { pointer-events: auto; width: 44px; height: 44px; border-radius: 22px; display: grid; place-items: center; background: #fffaf0; color: #2a2320; box-shadow: 0 2px 0 rgba(42, 35, 32, .14); transition: transform 160ms cubic-bezier(.34, 1.56, .64, 1); }
.hp-top button:active { transform: scale(.9); }
.hp-top svg { width: 22px; height: 22px; }
.hp-best { font: 700 17px/44px var(--ui-display); color: #6d5f52; font-variant-numeric: tabular-nums; }
.hp-best b { color: #2a2320; font-weight: 800; }
.hp-end { position: absolute; z-index: 3; left: 20px; right: 20px; bottom: calc(var(--safe-bottom, 0px) + 28px); padding: 24px 20px 20px; border-radius: 28px; background: #fffaf0; box-shadow: 0 4px 0 rgba(42, 35, 32, .14); text-align: center; transform: translateY(130%); visibility: hidden; transition: transform 420ms cubic-bezier(.32, .72, 0, 1), visibility 0s 420ms; }
.hp-end.on { transform: none; visibility: visible; transition: transform 420ms cubic-bezier(.32, .72, 0, 1); }
.hp-end p { margin: 0; font: 600 17px/22px var(--ui-font); color: #6d5f52; }
.hp-end strong { display: block; margin: 2px 0 2px; font: 800 76px/1 var(--ui-display); letter-spacing: -.04em; font-variant-numeric: tabular-nums; }
.hp-end .ui-btn { margin-top: 18px; width: 100%; min-height: 54px; border-radius: 27px; background: #c9441f; color: #fff; font: 700 19px/1 var(--ui-display); }
.hp-balls { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; padding: 4px 16px 20px; }
.hp-ball { display: flex; flex-direction: column; align-items: center; gap: 8px; padding: 16px 6px 12px; border-radius: 22px; background: var(--surface); border: 2.5px solid transparent; font: 600 15px/18px var(--ui-font); color: var(--ink); }
.hp-ball canvas { width: 60px; height: 60px; }
.hp-ball.on { border-color: #c9441f; }
.hp-ball.shut { color: var(--ink2); }
.hp-ball.shut canvas { opacity: .32; }
@media (prefers-reduced-motion: reduce) { .hp-end, .hp-end.on { transition: none; } }
</style>
</head>
<body>
<section class="ui-screen hp" id="s-play">
  <div class="hp-stage" id="stage"></div>
  <div class="hp-top"><span class="hp-best" id="best" role="status"></span><button type="button" id="gear" aria-label="Settings"></button></div>
  <div class="hp-end" id="end" aria-live="polite"><p id="e-say"></p><strong id="e-n">0</strong><p id="e-best"></p><button class="ui-btn" type="button" id="again">Play again</button></div>
</section>
<div class="ui-sheet" id="sh-set" hidden role="dialog" aria-label="Balls and settings">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" data-close="sh-set">Close</button><h2>Your ball</h2><span style="width:60px"></span></div>
  <div class="ui-sheet-body"><div class="hp-balls" id="balls"></div>
    <div class="ui-pad"><div class="ui-list">
      <div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Sounds</span></span><button class="ui-switch" type="button" role="switch" id="st-snd" aria-label="Sounds"></button></div>
      <div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Buzz</span></span><button class="ui-switch" type="button" role="switch" id="st-buzz" aria-label="Buzz"></button></div>
    </div><div style="height:20px"></div></div></div>
</div>
<script>
(function () {
  'use strict';
  var $ = function (i) { return document.getElementById(i); }, KEY = 'hoops:v1', INK = '#2a2320', R = 19, HW = 35;
  var S = { ball: 'classic', snd: true, buzz: true, plays: 0 };
  // ---- the balls: each opens at a best score, so there is always a next one ----
  var BALLS = [
    { id: 'classic', name: 'Classic', at: 0, a: '#ee7a33', b: '#c9531a' }, { id: 'beach', name: 'Beach', at: 10, a: '#ffffff', b: '#2f8fd0', cut: ['#e4572e', '#fff', '#f2b134', '#fff', '#2f8fd0', '#fff'] }, { id: 'melon', name: 'Melon', at: 20, a: '#4f9d5c', b: '#23633a', stripe: '#8fc77f' },
    { id: 'tennis', name: 'Tennis', at: 35, a: '#d3e24c', b: '#a9b829', seam: '#fffef0' }, { id: 'moon', name: 'Moon', at: 50, a: '#d9d6cf', b: '#a8a49a', pit: '#bbb7ad' }, { id: 'eight', name: 'Eight', at: 75, a: '#2f2d33', b: '#141317', eight: 1 }];
  function drawBall(c, x, y, a, r, id) {
    var b = BALLS.filter(function (q) { return q.id === id; })[0] || BALLS[0], i;
    c.save(); c.translate(x, y); c.save(); c.beginPath(); c.arc(0, 0, r, 0, 6.2832); c.clip(); c.fillStyle = b.a; c.fillRect(-r, -r, r * 2, r * 2); c.rotate(a);
    c.lineWidth = r * 0.13; c.lineCap = 'round'; c.strokeStyle = INK;
    if (b.cut) for (i = 0; i < 6; i++) { c.fillStyle = b.cut[i]; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, r, i * 1.0472, (i + 1) * 1.0472); c.fill(); }
    else if (b.stripe) { c.strokeStyle = b.stripe; c.lineWidth = r * 0.24; for (i = -1; i < 2; i++) { c.beginPath(); c.moveTo(i * r * 0.62, -r); c.quadraticCurveTo(i * r * 0.62 + r * 0.24, -r * 0.4, i * r * 0.62, 0); c.quadraticCurveTo(i * r * 0.62 - r * 0.24, r * 0.4, i * r * 0.62, r); c.stroke(); } }
    else if (b.seam) { c.strokeStyle = b.seam; c.beginPath(); c.arc(-r * 1.25, 0, r, 0, 6.3); c.stroke(); c.beginPath(); c.arc(r * 1.25, 0, r, 0, 6.3); c.stroke(); }
    else if (b.pit) { c.fillStyle = b.pit; [[-.35, -.3, .26], [.4, .05, .2], [-.1, .5, .22], [.25, -.6, .13]].forEach(function (p) { c.beginPath(); c.arc(p[0] * r, p[1] * r, p[2] * r, 0, 6.3); c.fill(); }); }
    else if (b.eight) { c.fillStyle = '#fff'; c.beginPath(); c.arc(0, 0, r * 0.5, 0, 6.3); c.fill(); c.fillStyle = '#141317'; c.font = '800 ' + r * 0.8 + 'px ' + getComputedStyle(document.documentElement).getPropertyValue('--ui-display'); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('8', 0, r * 0.05); }
    else { c.beginPath(); c.moveTo(-r, 0); c.lineTo(r, 0); c.moveTo(0, -r); c.lineTo(0, r); c.stroke(); c.beginPath(); c.arc(-r * 1.32, 0, r * 0.98, 0, 6.3); c.stroke(); c.beginPath(); c.arc(r * 1.32, 0, r * 0.98, 0, 6.3); c.stroke(); }
    c.restore(); // the shade stays under the ball however it spins
    c.save(); c.beginPath(); c.arc(0, 0, r, 0, 6.2832); c.clip(); c.globalAlpha = 0.24; c.fillStyle = b.b === '#141317' ? '#000' : b.b; c.beginPath(); c.rect(-r * 2, -r * 2, r * 4, r * 4); c.arc(-r * 0.22, -r * 0.26, r * 1.02, 0, 6.2832, true); c.fill(); c.restore();
    c.lineWidth = r * 0.13; c.strokeStyle = INK; c.beginPath(); c.arc(0, 0, r, 0, 6.2832); c.stroke(); c.restore();
  }
  // ---- sounds made on the spot: a bounce, a net, a rim ----
  var ac = null;
  function wake() { if (!S.snd) return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state !== 'running') ac.resume(); } catch (e) { ac = null; } }
  function tone(f0, f1, d, v, type) { if (!ac || !S.snd) return; var t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0008, t + d); o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + d); }
  function net() { if (!ac || !S.snd) return; var n = ac.sampleRate * 0.2 | 0, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0), i; for (i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2.2); var s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; f.type = 'bandpass'; f.frequency.value = 3400; f.Q.value = 0.8; g.gain.value = 0.35; s.connect(f); f.connect(g); g.connect(ac.destination); s.start(); }
  var buzz = function (h) { if (S.buzz) g.buzz(h); };

  // ---- the game ----
  var g, ball, from, to, state = 'rest', score = 0, clean = 0, rim = 0, wall = 0, sling, trail = [], hint = 1, sprung = 0, reach = 0, old = [], numPop = 0;
  // Each hoop: two rim ends, and a net that holds. Its parts turn and move together.
  function hoop(x, y, tilt) {
    var h = { x: x, y: y, tilt: tilt || 0, born: g.time, move: 0, kick: 0, vk: 0, solid: true, parts: [] };
    h.parts = [g.peg(x, y, 4.5, { bounce: 0.45 }), g.peg(x, y, 4.5, { bounce: 0.45 }), g.wall(0, 0, 0.1, 44, { thick: 5, bounce: 0.1 }), g.wall(0, 0, 0.1, 44, { thick: 5, bounce: 0.1 })];
    place(h); return h;
  }
  function place(h) {
    var c = Math.cos(h.tilt), s = Math.sin(h.tilt), B = Matter.Body, at = function (u, v) { return { x: h.x + u * c - v * s, y: h.y + u * s + v * c }; };
    B.setPosition(h.parts[0], at(-HW, 0)); B.setPosition(h.parts[1], at(HW, 0)); B.setPosition(h.parts[2], at(-HW + 5, 24)); B.setPosition(h.parts[3], at(HW - 5, 24));
    B.setAngle(h.parts[2], h.tilt + Math.PI / 2 - 0.24); B.setAngle(h.parts[3], h.tilt + Math.PI / 2 + 0.24);
  }
  function solid(h, on) { h.solid = on; h.parts.forEach(function (p) { p.collisionFilter.mask = on ? -1 : 0; }); }
  function gone(h) { h.parts.forEach(g.clear); }
  var rest = function (h) { return { x: h.x - Math.sin(h.tilt) * 17, y: h.y + Math.cos(h.tilt) * 17 }; };
  function next() {
    var n = score, side = from.x < 195 ? 1 : -1, x = side > 0 ? 235 + Math.random() * 90 : 155 - Math.random() * 90, y = from.y - (n < 2 ? 130 : 120 + Math.random() * Math.min(120, 40 + n * 5));
    if (n > 7 && Math.random() < 0.25) x = from.x + (Math.random() - 0.5) * 50, x = Math.max(65, Math.min(325, x)), y = from.y - 210;
    to = hoop(x, y, n > 3 && Math.random() < 0.6 ? (x > 195 ? -1 : 1) * (0.1 + Math.random() * 0.2) : 0);
    if (n > 9 && Math.random() < 0.45) { to.move = 24 + Math.min(40, n); to.x0 = Math.max(65 + to.move, Math.min(325 - to.move, x)); to.t0 = g.time; }
    to.gate = g.through(ball, { get x1() { return to.x - HW; }, get x2() { return to.x + HW; }, get y() { return to.y + 4; }, dir: 'down' }, function () { into(to); });
  }
  function into(h) {
    if (state !== 'fly') return;
    state = 'sink'; h.vk += 9; sprung = 0; solid(h, false); g.hold(ball); ball.go = { x: ball.position.x, y: ball.position.y, t: 0 }; from.gate && from.gate.off(); net(); buzz(h === to ? 'heavy' : 'light');
    if (h !== to) return;
    clean = rim ? 0 : clean + 1; var add = 1 + Math.min(4, clean) + (wall ? 1 : 0); if (rim && !wall) add = 1;
    score += add; g.score(score); numPop = 1; tone(520 + Math.min(6, clean) * 70, 780 + Math.min(6, clean) * 90, 0.16, 0.12, 'triangle');
    var x = Math.max(70, Math.min(320, h.x)); g.say(x, h.y - 44, '+' + add, '#c9441f'); if (clean) g.say(x, h.y - 74, clean > 1 ? 'Clean x' + clean : 'Clean', INK); else if (wall) g.say(x, h.y - 74, 'Off the wall', INK);
    g.burst(h.x, h.y, ['#f2b134', '#e4572e', '#23395b', '#fffaf0'], clean ? 22 : 10); if (clean > 2) g.shake(5);
    h.gate.off(); old.push(from); from.left = g.time; var was = from; from = h; setTimeout(function () { gone(was); old = old.filter(function (o) { return o !== was; }); }, 400);
    next(); g.look(from.y - g.H * 0.66); paintBest(); sling.p.dots = Math.max(4, 9 - Math.floor(score / 8)); // less is shown the further they get
  }
  function begin() {
    [from, to].concat(old).forEach(function (h) { if (h) { h.gate && h.gate.off(); gone(h); } }); old = [];
    score = clean = rim = wall = 0; trail = []; state = 'rest'; g.score(0); from = hoop(110, 0, 0); solid(from, false);
    var r = rest(from); g.hold(ball, r.x, r.y); next(); g.look(-g.H * 0.66, true); $('end').classList.remove('on'); sling.on = true; sling.p.dots = 9; paintBest();
  }
  function over() {
    state = 'over'; sling.on = false; S.plays++; save(); buzz('heavy'); tone(220, 90, 0.35, 0.16, 'triangle');
    var top = g.best(), got = BALLS.filter(function (b) { return b.at && b.at <= top && b.at > (S.seen || 0); })[0]; S.seen = Math.max(S.seen || 0, top); save();
    $('e-say').textContent = got ? 'New ball: ' + got.name : score && score >= top ? 'Your best yet' : 'Points'; $('e-n').textContent = score;
    var nx = BALLS.filter(function (b) { return b.at > top; })[0]; $('e-best').textContent = 'Best ' + top + (nx ? '. ' + nx.name + ' ball at ' + nx.at : ''); $('end').classList.add('on');
  }
  function paintBest() { $('best').innerHTML = g.best() ? 'Best <b>' + g.best() + '</b>' : ''; }
  function save() { UI.store.set(KEY, S); }

  // ---- drawing ----
  function town(c) { // three layers of paper town, each slower than the one in front
    var H = g.H, cam = g.cam, L = [['#eadbc2', 0.10, 250, [60, 38, 52, 74, 44, 58, 80, 40]], ['#dcc7a6', 0.2, 170, [48, 70, 36, 58, 42, 66, 52, 44]], ['#c9ae88', 0.34, 96, [66, 40, 58, 34, 62, 50, 44, 60]]];
    var up = -(cam + H * 0.66);
    c.fillStyle = '#f7cf86'; c.beginPath(); c.arc(300, cam + H - 330 + up * 0.07, 62, 0, 6.3); c.fill();
    [[40, 210, 1], [250, 420, .8], [120, 640, 1.1], [300, 860, .9]].forEach(function (q, i) { var y = cam + ((q[1] * 0.62 + up * 0.28) % (H + 260)) - 120, x = q[0] + Math.sin(g.time * 0.15 + i) * 14, s = q[2]; c.fillStyle = '#fffaf0'; c.beginPath(); c.arc(x, y, 17 * s, 0, 6.3); c.arc(x + 22 * s, y - 9 * s, 23 * s, 0, 6.3); c.arc(x + 48 * s, y, 18 * s, 0, 6.3); c.fill(); c.fillRect(x, y, 48 * s, 17.5 * s); });
    L.forEach(function (l, k) { var y = cam + H - l[2] + up * l[1], x = -10 - k * 14; if (y > cam + H) return; c.fillStyle = l[0]; for (var i = 0; x < 400; i++) { var w = l[3][i % 8], h = 30 + (i * 37 + k * 23) % 70; c.fillRect(x, y - h, w + 0.6, H + h); if ((i + k) % 3 === 0) { c.beginPath(); c.moveTo(x, y - h); c.lineTo(x + w / 2, y - h - 22); c.lineTo(x + w, y - h); c.fill(); } x += w; } });
  }
  function netOf(h, pull) { // six strings, held at the rim and gathered at the foot; it swings and stretches
    var d = 46 + h.kick * 1.5 + pull, foot = 0.56 - Math.min(0.1, pull / 400), P = [], i, j;
    for (j = 0; j <= 3; j++) { P.push([]); for (i = 0; i <= 5; i++) { var v = j / 3, w = HW * (1 - (1 - foot) * Math.pow(v, 0.8)); P[j].push([(-1 + 2 * i / 5) * w * 0.96, d * v + 5 * (1 - v) * (1 - Math.pow(-1 + 2 * i / 5, 2))]); } } return P;
  }
  function strings(c, h, pull, front) {
    var P = netOf(h, pull), i, j; c.lineWidth = 2.4; c.strokeStyle = front ? '#fffdf6' : 'rgba(255,253,246,.55)'; c.lineJoin = 'round'; c.beginPath();
    for (j = 0; j < 3; j++) for (i = 0; i <= 5; i++) { if (i + 1 <= 5) { c.moveTo(P[j][i][0], P[j][i][1]); c.lineTo(P[j + 1][i + 1][0], P[j + 1][i + 1][1]); } if (i - 1 >= 0) { c.moveTo(P[j][i][0], P[j][i][1]); c.lineTo(P[j + 1][i - 1][0], P[j + 1][i - 1][1]); } }
    c.stroke(); c.beginPath(); P[3].forEach(function (p, k) { k ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); }); c.stroke();
  }
  function drawHoop(c, h, front, pull) {
    var t = Math.min(1, (g.time - h.born) / 0.32), s = h.left ? Math.max(0, 1 - (g.time - h.left) / 0.3) : t < 1 ? 1 - Math.pow(1 - t, 3) * Math.cos(t * 5) : 1; if (s <= 0) return;
    c.save(); c.translate(h.x, h.y); c.rotate(h.tilt); c.scale(s, s); var col = h === from || h.left ? '#b8a68c' : '#e4572e';
    if (!front) { c.fillStyle = 'rgba(35,57,91,.12)'; var P = netOf(h, pull); c.beginPath(); c.moveTo(-HW, 0); P.forEach(function (r) { c.lineTo(r[0][0], r[0][1]); }); P.slice().reverse().forEach(function (r) { c.lineTo(r[5][0], r[5][1]); }); c.fill(); }
    if (front) strings(c, h, pull, true);
    c.lineWidth = 11; c.lineCap = 'round'; c.strokeStyle = INK; c.beginPath(); c.ellipse(0, 0, HW, 9, 0, front ? 0 : Math.PI, front ? Math.PI : Math.PI * 2); c.stroke();
    c.lineWidth = 6.5; c.strokeStyle = col; c.beginPath(); c.ellipse(0, 0, HW, 9, 0, front ? 0 : Math.PI, front ? Math.PI : Math.PI * 2); c.stroke(); c.restore();
  }
  function draw(c) {
    town(c);
    if (state !== 'over') { c.fillStyle = 'rgba(42,35,32,.16)'; c.textAlign = 'center'; c.textBaseline = 'middle'; numPop *= 0.9; c.font = '800 ' + (120 * (1 + numPop * 0.14)) + 'px ' + getComputedStyle(document.documentElement).getPropertyValue('--ui-display'); c.fillText(score, 195, g.cam + Math.max(150, g.H * 0.24)); c.textBaseline = 'alphabetic'; }
    var all = old.concat([from, to]), p = g.at(ball), pull = sling.id != null ? sling.pull * 0.16 : 0;
    all.forEach(function (h) { drawHoop(c, h, false, h === from ? pull : 0); });
    if (state === 'fly') { trail.push([p.x, p.y]); if (trail.length > 16) trail.shift(); } else trail.shift();
    trail.forEach(function (t, i) { c.globalAlpha = 0.05 + i / trail.length * (clean > 1 ? 0.4 : 0.16); c.fillStyle = clean > 1 ? (i % 2 ? '#f2b134' : '#e4572e') : '#fffaf0'; c.beginPath(); c.arc(t[0], t[1], R * (0.3 + 0.62 * i / trail.length), 0, 6.3); c.fill(); }); c.globalAlpha = 1;
    drawBall(c, p.x, p.y + pull * 0.7, p.a, R, S.ball);
    all.forEach(function (h) { drawHoop(c, h, true, h === from ? pull : 0); });
    if (hint > 0 && !score && state === 'rest' && !S.plays) { hint = sling.id != null ? Math.max(0, hint - 0.08) : hint; lesson(c); }
  }
  // the first go shows itself: a finger pulls, the dots show the way, until they have done it once
  function lesson(c) {
    var t = (g.time % 2.2) / 2.2, k = t < 0.6 ? 1 - Math.pow(1 - t / 0.6, 3) : 1, a = (t > 0.85 ? (1 - t) / 0.15 : 1) * hint, x = from.x - 44 * k, y = from.y + 60 + 78 * k;
    var w = aim(); c.globalAlpha = a * k; c.fillStyle = '#e4572e'; g.path(ball, w[0], w[1], 8).forEach(function (m, i) { c.beginPath(); c.arc(m[0], m[1], 5 - i * 0.3, 0, 6.3); c.fill(); });
    c.globalAlpha = a; c.fillStyle = '#fffaf0'; c.strokeStyle = INK; c.lineWidth = 2.6; c.beginPath(); c.arc(x, y, 17, 0, 6.3); c.fill(); c.stroke(); c.globalAlpha = hint; c.fillStyle = INK; c.font = '700 19px ' + getComputedStyle(document.documentElement).getPropertyValue('--ui-display'); c.textAlign = 'center'; c.fillText('Pull back, then let go', 195, from.y + 190); c.globalAlpha = 1;
  }
  // a throw that goes in: tried on the same sums the ball flies by (the lesson's dots, and the check that every hoop can be reached)
  function aim(again) {
    if (aim.k === to.born && !again) return aim.v; var bx = ball.position.x, by = ball.position.y, best = [6, -13], miss = 1e9, vy, n;
    for (vy = -9; vy > -17; vy -= 0.5) { var P = g.path({ position: { x: 0, y: 0 } }, 0, vy, 40); for (n = 1; n < P.length; n++) if (P[n - 1][1] < to.y - by && P[n][1] >= to.y - by && P[n][1] > P[n - 1][1]) { var vx = (to.x - bx) / ((n + 1) * 7 / 2); var top = Math.min.apply(null, P.map(function (q) { return q[1]; })) + by, m = Math.abs(to.y - 70 - top); if (m < miss) { miss = m; best = [vx, vy]; } break; } }
    aim.k = to.born; aim.v = best; return best;
  }
  function step(dt) {
    var all = old.concat([from, to]);
    all.forEach(function (h) { h.vk += (-h.kick * 260 - h.vk * 9) * dt; h.kick += h.vk * dt * 9; if (h.move && h === to) { h.x = h.x0 + Math.sin((g.time - h.t0) * 1.5) * h.move; place(h); } });
    if (state === 'sink') { var r = rest(from), q = ball.go; q.t += dt; var k = 1 - Math.pow(1 - Math.min(1, q.t / 0.2), 3); g.hold(ball, q.x + (r.x - q.x) * k, q.y + (r.y - q.y) * k); if (k >= 1) { state = 'rest'; rim = wall = 0; from.tilt0 = from.tilt; } }
    if (state === 'rest') { var a = sling.id != null && sling.pull > 14 ? Math.max(-0.5, Math.min(0.5, Math.atan2(sling.vx, -sling.vy) * 0.6)) : 0; from.tilt += (a - from.tilt) * Math.min(1, dt * 14); place(from); var z = rest(from); g.hold(ball, z.x, z.y); }
    if (state === 'fly') {
      if (!from.solid && (ball.position.y < from.y - 40 || Math.abs(ball.position.x - from.x) > HW + R + 6)) { solid(from, true); var h0 = from; from.gate = g.through(ball, { x1: from.x - HW, x2: from.x + HW, y: from.y + 4, dir: 'down' }, function () { if (h0 === from) into(from); }); }
      if (ball.position.y > from.y + g.H * 0.42) over();
    }
  }
  function hit(a, b, v) {
    if (state !== 'fly') return; if (b.isSide) { if (v > 2) { wall = 1; tone(150, 80, 0.09, 0.2); buzz('light'); g.burst(ball.position.x < 195 ? 2 : 388, ball.position.y, '#fffaf0', 6); } } else if (to.parts.indexOf(b) >= 0 || from.parts.indexOf(b) >= 0) { if (to.parts.indexOf(b) >= 0 && ball.position.y < to.y + 6) rim = 1; if (v > 1.5) { tone(330, 210, 0.12, 0.13, 'triangle'); buzz('light'); } }
  }
  g = UI.game('#stage', { gravity: 1.15, name: 'hoops', says: 'A ball in a hoop. Pull back and let go to throw it into the next one up.', step: step, draw: draw, hit: hit, ready: paintBest, size: function (q) { if (from) q.look(from.y - q.H * 0.66, true); } });
  ball = g.ball(110, 0, R, { bounce: 0.62 });
  [-3, 393].forEach(function (x) { g.wall(x, -1e5, x, 3000, { thick: 6, bounce: 0.75 }).isSide = true; });
  sling = g.sling(ball, { max: 140, power: 0.122, colour: '#e4572e', on: function () { state = 'fly'; hint = 0; trail = []; tone(240, 420, 0.1, 0.08); } });
  begin();
  $('stage').addEventListener('pointerdown', wake);
  $('again').onclick = function () { wake(); begin(); };
  $('gear').innerHTML = UI.icon('settings'); $('gear').onclick = function () { paintBalls(); UI.sheet('sh-set'); };
  Array.prototype.forEach.call(document.querySelectorAll('[data-close]'), function (b) { b.onclick = function () { UI.close(b.getAttribute('data-close')); }; });
  function paintBalls() {
    var top = g.best(); $('balls').innerHTML = BALLS.map(function (b) { var ok = top >= b.at; return '<button type="button" class="hp-ball' + (S.ball === b.id ? ' on' : '') + (ok ? '' : ' shut') + '" data-b="' + b.id + '" aria-pressed="' + (S.ball === b.id) + '"><canvas width="180" height="180"></canvas>' + (ok ? b.name : 'At ' + b.at) + '</button>'; }).join('');
    Array.prototype.forEach.call($('balls').children, function (el) { var c = el.querySelector('canvas').getContext('2d'); c.scale(3, 3); drawBall(c, 30, 30, 0.3, 26, el.dataset.b); el.onclick = function () { var b = BALLS.filter(function (q) { return q.id === el.dataset.b; })[0]; if (g.best() < b.at) { UI.toast(b.name + ' opens when your best is ' + b.at); return; } S.ball = b.id; save(); paintBalls(); }; });
    UI.sw($('st-snd'), S.snd); UI.sw($('st-buzz'), S.buzz);
  }
  $('st-snd').onclick = function () { S.snd = !S.snd; UI.sw(this, S.snd); save(); if (S.snd) { wake(); tone(520, 780, 0.16, 0.12, 'triangle'); } };
  $('st-buzz').onclick = function () { S.buzz = !S.buzz; UI.sw(this, S.buzz); save(); if (S.buzz) buzz('heavy'); };
  UI.store.get(KEY).then(function (v) { if (v) S = Object.assign(S, v); }, function () {});
  window.__hoops = { g: g, aim: function () { return aim(true); }, at: function () { return { state: state, score: score, clean: clean, rim: rim, ball: { x: ball.position.x, y: ball.position.y }, from: { x: from.x, y: from.y }, to: { x: to.x, y: to.y, tilt: to.tilt, move: to.move } }; } };
})();
<\/script>
</body>
</html>
`;export{e as default};