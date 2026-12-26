/*{"name":"Letter ring","idea":"Draw a line through the letters to find every word in the grid.","way":"words","from":"Wordscapes","seed":"#7a3fc4","mood":"dark","ground":"#4b2a7f","ink":"#fff","tip":"Draw a line through the letters"}*/
  // A ring of letters and a grid of the words they make. Each level is the letters, then its words with where each starts and which way it runs.
  // The first word crosses the others, so every new word gives letters away.
  var LEVELS = [['EAT', 'EAT', 'TEA', 'ATE'], ['STOP', 'STOP', 'POST', 'SPOT', 'TOP'], ['PEARL', 'PEARL', 'REAL', 'LEAP', 'PEA', 'EAR'], ['STONE', 'STONE', 'NOTE', 'NEST', 'TOES', 'ONE'], ['GARDEN', 'GARDEN', 'DANGER', 'RANGE', 'GRADE', 'READ'], ['PLANET', 'PLANET', 'PLANT', 'PLATE', 'PANEL', 'LATE'], ['WINTER', 'WINTER', 'WRITE', 'TWINE', 'WIRE', 'RENT'], ['MASTER', 'MASTER', 'STREAM', 'SMART', 'STEAM', 'TERM'], ['LISTEN', 'LISTEN', 'INLET', 'TINSEL', 'LINES', 'TILE'], ['ORANGE', 'ORANGE', 'GROAN', 'ANGER', 'ORGAN', 'GEAR']];
  var level, ring, cells, words, open, line, extra, said, C, R = 92;
  function lay(list) { // the first word lies across; each other one goes down through a letter it shares, or lies on a row of its own
    var at = {}, out = [], put = function (w, x, y, dx, dy) { for (var i = 0; i < w.length; i++) at[(x + dx * i) + ',' + (y + dy * i)] = w[i]; out.push({ w: w, x: x, y: y, dx: dx, dy: dy }); };
    var fits = function (w, x, y, dx, dy) { var hit = 0; if (at[(x - dx) + ',' + (y - dy)] || at[(x + dx * w.length) + ',' + (y + dy * w.length)]) return 0; for (var i = 0; i < w.length; i++) { var a = x + dx * i, b = y + dy * i, v = at[a + ',' + b]; if (v) { if (v !== w[i]) return 0; hit++; } else if (at[(a + dy) + ',' + (b + dx)] || at[(a - dy) + ',' + (b - dx)]) return 0; } return hit; };
    put(list[0], 0, 0, 1, 0);
    list.slice(1).forEach(function (w) {
      var best = null; out.slice().forEach(function (o) { for (var i = 0; i < o.w.length; i++) for (var j = 0; j < w.length; j++) { if (o.w[i] !== w[j]) continue; var x = o.x + o.dx * i - o.dy * j, y = o.y + o.dy * i - o.dx * j; if (!fits(w, x, y, o.dy, o.dx)) continue; var k = Object.keys(at).map(function (s) { return s.split(',').map(Number); }).concat([[x, y], [x + o.dy * (w.length - 1), y + o.dx * (w.length - 1)]]), wide = Math.max.apply(0, k.map(function (p) { return p[0]; })) - Math.min.apply(0, k.map(function (p) { return p[0]; })) + 1, high = Math.max.apply(0, k.map(function (p) { return p[1]; })) - Math.min.apply(0, k.map(function (p) { return p[1]; })) + 1, cost = Math.max(wide, high) * 10 + wide + high; if (wide <= 9 && high <= 8 && (!best || cost < best[0])) best = [cost, x, y, o.dy, o.dx]; } });
      if (best) put(w, best[1], best[2], best[3], best[4]);
    });
    return out;
  }
  function load() {
    var l = LEVELS[level % LEVELS.length]; words = lay(l.slice(1)); open = {}; cells = {}; line = []; said = null;
    var x0 = 99, y0 = 99, x1 = -99, y1 = -99; words.forEach(function (o) { for (var i = 0; i < o.w.length; i++) { var x = o.x + o.dx * i, y = o.y + o.dy * i; cells[x + ',' + y] = { x: x, y: y, l: o.w[i], s: 1 }; x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); } });
    var room = g.H - 352, s = Math.min(46, 350 / (x1 - x0 + 1), room / (y1 - y0 + 1)); Object.keys(cells).forEach(function (k) { var q = cells[k]; q.d = s; q.x = 195 + (q.x - (x0 + x1) / 2) * s; q.y = 12 + room / 2 + (q.y - (y0 + y1) / 2) * s; });
    ring = l[0].split(''); mix(true);
  }
  function mix(first) { var n = ring.length, o = ring.map(function (q) { return q.l ? q : { l: q, x: C.x, y: C.y }; }).sort(function () { return Math.random() - 0.5; }); ring = o; ring.forEach(function (q, i) { var a = -Math.PI / 2 + i / n * 6.2832; g.to(q, { x: C.x + Math.cos(a) * 66, y: C.y + Math.sin(a) * 66 }, first ? 320 : 220); }); }
  function begin() { C = { x: 195, y: g.H - 172 }; level = 0; load(); }
  function near(m) { return ring.find(function (q) { return Math.hypot(q.x - m.x, q.y - m.y) < 27; }); }
  function check() {
    var w = line.map(function (q) { return q.l; }).join(''), hit = words.find(function (o) { return o.w === w; }); line = []; if (w.length < 2) return; touched();
    if (hit && !open[w]) {
      open[w] = true; score += w.length; g.score(score); show(); g.buzz('light'); said = { w: w, c: '#33b36b', x: 0, see: 1 };
      for (var i = 0; i < w.length; i++) (function (q, i) { setTimeout(function () { q.on = true; q.s = 1.3; g.to(q, { s: 1 }, 220); }, i * 60); })(cells[find(hit, i)], i);
      if (words.every(function (o) { return open[o.w]; })) { state = 'done'; g.buzz('heavy'); setTimeout(function () { g.burst(195, g.H * 0.3, '#ffd766', 36); g.say(195, g.H * 0.3, 'Level ' + (level + 2)); }, 420); setTimeout(function () { if (state !== 'done') return; level++; state = 'play'; load(); }, 1500); }
    } else { said = { w: w, c: hit ? '#8a63c9' : '#c8455c', x: 0, see: 1 }; if (!hit) { var z = said; g.to(z, { x: 8 }, 60, function () { g.to(z, { x: -8 }, 80, function () { g.to(z, { x: 0 }, 80); }); }); } }
    g.to(said, { see: 0 }, 1300);
  }
  var find = function (o, i) { return (o.x + o.dx * i) + ',' + (o.y + o.dy * i); };
  function hint() { var o = words.find(function (o) { return !open[o.w]; }); if (!o) return; for (var i = 0; i < o.w.length; i++) { var q = cells[find(o, i)]; if (!q.on) { q.on = true; q.s = 1.3; g.to(q, { s: 1 }, 220); score = Math.max(0, score - 1); show(); g.buzz('light'); return; } } }
  g = UI.game('#stage', { ready: show, gravity: 0, name: 'ring', says: 'A ring of letters and a grid of words to find.', holds: function () { return ring; },
    press: function (down, m) { if (state !== 'play') return; if (!down) return check(); var q = near(m); line = q ? [q] : []; if (q) g.buzz('light'); if (Math.abs(m.y - C.y) < 40) { if (m.x < 72) mix(); if (m.x > 318) hint(); } },
    step: function () { if (!g.down || !line.length || state !== 'play') return; var q = near(g.finger); if (!q) return; if (q === line[line.length - 2]) { line.pop(); g.buzz('light'); } else if (line.indexOf(q) < 0) { line.push(q); g.buzz('light'); } },
    draw: function (c) {
      Object.keys(cells).forEach(function (k) { var q = cells[k], s = (q.d - 4) * q.s; g.tile(q.x, q.y, s, s, q.on ? '#33b36b' : '#f1ebfa', q.on ? { text: q.l, deep: 3, round: 7, size: q.d * 0.56 } : { deep: 3, round: 7 }); });
      var w = line.map(function (q) { return q.l; }).join(''), pill = w ? { w: w, c: '#8a63c9', x: 0, see: 1 } : said;
      if (pill && pill.see > 0.02) { c.globalAlpha = Math.min(1, pill.see * 3); g.tile(195 + pill.x, C.y - 130, Math.max(60, pill.w.length * 22 + 28), 38, pill.c, { text: pill.w, size: 22, round: 19, deep: 0 }); c.globalAlpha = 1; }
      c.fillStyle = '#f1ebfa'; c.beginPath(); c.arc(C.x, C.y, R + 4, 0, 6.2832); c.fill();
      if (line.length) { c.strokeStyle = '#8a63c9'; c.lineWidth = 9; c.lineCap = c.lineJoin = 'round'; c.beginPath(); line.forEach(function (q) { c.lineTo(q.x, q.y); }); if (g.down && g.finger) c.lineTo(g.finger.x, g.finger.y); c.stroke(); }
      ring.forEach(function (q) { var on = line.indexOf(q) >= 0; if (on) { c.fillStyle = '#8a63c9'; c.beginPath(); c.arc(q.x, q.y, 25, 0, 6.2832); c.fill(); } g.text(q.l, q.x, q.y, 34, on ? '#fff' : '#2d1a4d'); });
      g.text('Mix', 44, C.y, 17, '#fff', { weight: 600 }); g.text('Hint', 346, C.y, 17, '#fff', { weight: 600 });
    } });
  begin(); show();
  /*test*/window.__game = { g: g, at: function () { return { state: state, score: score, level: level, words: words.map(function (o) { return o.w; }), asked: LEVELS[level % LEVELS.length].length - 1, open: Object.keys(open), ring: ring.map(function (q) { return { l: q.l, x: q.x, y: q.y }; }) }; } };
