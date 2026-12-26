/*{"name":"Tower of slabs","idea":"Drop each sliding slab on the one below; what hangs over is cut off.","way":"stack","from":"Stack (Ketchapp)","seed":"#d6476b","mood":"light","ground":"linear-gradient(#f2788f, #f7b37d)","ink":"#fff","tip":"Tap to drop the slab"}*/
  // One slab slides across the top of the tower. A tap drops it, and what hangs over falls away. Land within 5 and nothing is lost.
  var tower, slab, bits, way, hue, HIGH = 34;
  var floor = function () { return g.H - 150; }, yOf = function (n) { return floor() - n * HIGH; };
  var tint = function (n) { return 'hsl(' + (hue + n * 7) % 360 + ' 62% 56%)'; };
  function next() {
    var top = tower[tower.length - 1]; way = tower.length % 2 ? 1 : -1;
    slab = { x: way > 0 ? -top.w / 2 : g.W + top.w / 2, w: top.w, n: tower.length };
    if (tower.length > 5) g.look(-(tower.length - 5) * HIGH);
  }
  function begin() { hue = 330; tower = [{ x: 195, w: 200, n: 0 }]; bits = []; g.look(0); next(); }
  function drop() {
    if (state !== 'play') return; touched();
    var top = tower[tower.length - 1], off = slab.x - top.x, far = Math.abs(off);
    if (far >= top.w) { bits.push({ x: slab.x, y: yOf(slab.n), w: slab.w, v: 0, n: slab.n, turn: 0, s: Math.sign(off) }); slab = null; g.buzz('heavy'); return over('The tower stands at'); }
    if (far < 5) { slab.x = top.x; if (slab.w < 200) slab.w = Math.min(200, slab.w + 4); g.say(195, yOf(slab.n) - 40, 'Perfect'); g.buzz('heavy'); g.burst(slab.x - slab.w / 2, yOf(slab.n), '#fff', 8); g.burst(slab.x + slab.w / 2, yOf(slab.n), '#fff', 8); }
    else {
      var w = top.w - far, x = top.x + off / 2;
      bits.push({ x: off > 0 ? x + w / 2 + far / 2 : x - w / 2 - far / 2, y: yOf(slab.n), w: far, v: 0, n: slab.n, turn: 0, s: Math.sign(off) });
      slab.x = x; slab.w = w; g.buzz('light');
    }
    slab.sink = -6; g.to(slab, { sink: 0 }, 140); tower.push(slab); score = tower.length - 1; g.score(score); show(); next();
  }
  g = UI.game('#stage', { ready: show, gravity: 0, name: 'tower', says: 'A slab slides above a tower. Tap to drop it on top.', tap: drop,
    step: function (dt) {
      if (slab && state === 'play') { var v = Math.min(330, 125 + tower.length * 6), half = 195 - 20; slab.x += way * v * dt; if (slab.x > 195 + half) way = -1; if (slab.x < 195 - half) way = 1; }
      bits = bits.filter(function (b) { b.v += 1500 * dt; b.y += b.v * dt; b.x += b.s * 40 * dt; b.turn += b.s * 2.4 * dt; return b.y < floor() + 400; });
    },
    draw: function (c) {
      var slope = function (x, y, w, n) { g.tile(x, y, w, HIGH - 8, tint(n), { deep: 8, round: 5 }); };
      c.fillStyle = tint(-1); c.fillRect(95, yOf(-1) - 13, 200, g.H);
      tower.forEach(function (t) { slope(t.x, yOf(t.n) + (t.sink || 0), t.w, t.n); });
      if (slab) slope(slab.x, yOf(slab.n), slab.w, slab.n);
      bits.forEach(function (b) { c.save(); c.translate(b.x, b.y); c.rotate(b.turn); slope(0, 0, b.w, b.n); c.restore(); });
    } });
  begin(); show();
  /*test*/window.__game = { g: g, at: function () { return { state: state, score: score, slab: slab && slab.x, top: tower[tower.length - 1].x, w: tower[tower.length - 1].w }; } };
