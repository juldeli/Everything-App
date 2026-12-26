/*{"name":"Duck crossing","idea":"Hop a duck over roads and rivers, one row at a time.","way":"cross","from":"Crossy Road","seed":"#3b8f3e","mood":"light","ground":"#8fce5a","ink":"#12380f","tip":"Tap to hop forward, swipe to step aside"}*/
  // Rows come without end: grass, roads with traffic, rivers with logs. A tap hops up, a swipe hops that way. The view follows, and creeps on if you wait.
  var S = 56, rows, duck, seen, creep, cars = ['car', 'bus', 'motorbike', 'bicycle'];
  var yOf = function (n) { return g.H - 190 - n * S; }, xOf = function (n) { return 195 + n * S; };
  function row(n) {
    var easy = Math.min(1, n / 40), kind = n < 3 ? 'grass' : pick(rows[n - 1].kind === 'grass' ? (n < 10 ? ['road'] : ['road', 'road', 'river']) : rows[n - 1].kind === 'river' ? ['grass', 'road'] : ['grass', 'road', 'grass']), r = { kind: kind, n: n, way: n % 2 ? 1 : -1, on: [], v: 0 };
    if (kind === 'grass') { for (var i = -3; i <= 3; i++) if (n > 0 && Math.random() < 0.22 && i !== 0) r.on.push({ x: xOf(i), at: i, what: pick(['tree', 'fir', 'tulip']) }); }
    else { var gap = kind === 'road' ? 260 - easy * 70 : 190 - easy * 10; r.v = (kind === 'road' ? 48 + Math.random() * 40 : 38 + Math.random() * 22) * (1 + easy * 0.7); r.w = kind === 'road' ? 50 : 118; r.gap = gap; r.what = pick(cars); for (i = 0; i < Math.ceil(560 / gap) + 1; i++) r.on.push({ x: i * gap - 80 + Math.random() * 30 }); r.span = r.on.length * gap; }
    return r;
  }
  function begin() { rows = []; for (var i = 0; i < 24; i++) rows.push(row(i)); duck = { x: 195, y: yOf(0), n: 0, face: 1, hop: 1, s: 1 }; seen = 0; creep = 0; g.look(0, true); }
  function lost(why) { g.buzz('heavy'); g.shake(6); g.burst(duck.x, duck.y, '#ffffff', 20); duck.s = 0; over(why); }
  function hop(dx, dn) {
    if (state !== 'play' || duck.hop < 0.55) return; var n = duck.n + dn, x = duck.x + dx * S; if (n < 0 || x < 20 || x > 370) return; touched();
    if (rows[n].kind === 'grass') { x = xOf(Math.max(-3, Math.min(3, Math.round((x - 195) / S)))); if (rows[n].on.some(function (t) { return Math.abs(t.x - x) < 20 && t.what !== 'tulip'; })) { g.buzz('light'); return; } }
    if (dx) duck.face = dx; duck.n = n; duck.hop = 0; g.to(duck, { x: x, y: yOf(n), hop: 1 }, 130); g.buzz('light');
    if (n > seen) { seen = n; score = n; g.score(n); show(); while (rows.length < n + 20) rows.push(row(rows.length)); }
  }
  g = UI.game('#stage', { ready: show, gravity: 0, name: 'crossing', says: 'A duck to take over roads and rivers.', things: ['duck', 'tree', 'fir', 'tulip'].concat(cars),
    tap: function () { hop(0, 1); }, swipe: function (way) { hop(way === 'left' ? -1 : way === 'right' ? 1 : 0, way === 'up' ? 1 : way === 'down' ? -1 : 0); },
    step: function (dt) {
      rows.forEach(function (r) { if (!r.v) return; r.on.forEach(function (o) { o.x += r.v * r.way * dt; if (r.way > 0 && o.x > 470) o.x -= r.span; if (r.way < 0 && o.x < -80) o.x += r.span; }); });
      if (state !== 'play') return; if (seen > 0) creep += 16 * dt; creep = Math.max(creep, (seen - 3) * S); g.look(-creep);
      var r = rows[duck.n];
      if (duck.hop > 0.8) {
        if (r.kind === 'road' && r.on.some(function (o) { return Math.abs(o.x - duck.x) < r.w / 2 + 11; })) return lost('Rows crossed');
        if (r.kind === 'river') { if (!r.on.some(function (o) { return Math.abs(o.x - duck.x) < r.w / 2 + 6; })) return lost('Rows crossed'); duck.x += r.v * r.way * dt; if (duck.x < 0 || duck.x > 390) return lost('Rows crossed'); }
      }
      if (duck.y > g.cam + g.H - 20) lost('Rows crossed');
    },
    draw: function (c) {
      rows.forEach(function (r) {
        var y = yOf(r.n); if (y < g.cam - S || y > g.cam + g.H + S) return;
        c.fillStyle = r.kind === 'road' ? '#565d6b' : r.kind === 'river' ? '#4db5e6' : r.n % 2 ? '#98d663' : '#8fce5a'; c.fillRect(0, y - S / 2, 390, S + 0.5);
        if (r.kind === 'road' && rows[r.n + 1].kind === 'road') { c.fillStyle = 'rgba(255,255,255,.55)'; for (var i = 0; i < 7; i++) c.fillRect(i * 60 + 6, y - S / 2 - 1.5, 30, 3); }
        r.on.forEach(function (o) { if (r.kind === 'river') g.tile(o.x, y - 2, r.w, 34, '#a8703c', { deep: 5, round: 12 }); });
      });
      rows.slice().reverse().forEach(function (r) {
        var y = yOf(r.n); if (y < g.cam - S || y > g.cam + g.H + S) return;
        r.on.forEach(function (o) { if (r.kind === 'grass') g.thing(o.what, o.x, y - 6, o.what === 'tulip' ? 34 : 52); if (r.kind === 'road') g.thing(r.what, o.x, y - 2, 54, { sx: r.way > 0 ? -1 : 1, sy: 1 }); });
        if (r.n === duck.n && duck.s) { var up = Math.sin(Math.min(1, duck.hop) * 3.1416); c.fillStyle = 'rgba(0,0,0,.16)'; c.beginPath(); c.ellipse(duck.x, duck.y + 17, 15, 5, 0, 0, 6.2832); c.fill(); g.thing('duck', duck.x, duck.y - 3 - up * 16, 46, { sx: -duck.face * (1 - up * 0.08), sy: 1 + up * 0.08 }); }
      });
    } });
  begin(); show();
  /*test*/window.__game = { g: g, at: function () { return { state: state, score: score, duck: { x: duck.x, n: duck.n, hop: duck.hop }, rows: rows.slice(Math.max(0, duck.n - 1), duck.n + 3).map(function (r) { return { n: r.n, kind: r.kind, v: r.v * r.way, w: r.w, on: r.on.map(function (o) { return [o.x, o.what]; }) }; }) }; } };
