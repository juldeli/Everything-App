/*{"name":"One up, one down","idea":"Clear the table by taking cards one higher or one lower than the last.","way":"cards","from":"Solitaire (MobilityWare)","seed":"#c23b3b","mood":"dark","ground":"#1f6b3f","ink":"#fff","tip":"Tap a card one higher or lower"}*/
  // Seven columns of five. The bottom card of a column goes on the pile when it is one higher or one lower; the stock gives a new one. Undo takes it back.
  var W = 48, H = 68, cols, pile, stock, run, past, FACE = ['', 'A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'], SIGN = ['♠', '♥', '♣', '♦'];
  var home = function (c, r) { return { x: 195 + (c - 3) * 53, y: 44 + r * 34 }; }, base = function () { return g.H - 146; };
  function begin() {
    var d = [], i, j; for (i = 0; i < 52; i++) d.push({ v: i % 13 + 1, s: Math.floor(i / 13), x: 195, y: base() + 0, turn: 1 });
    for (i = 51; i > 0; i--) { j = Math.floor(Math.random() * (i + 1)); var t = d[i]; d[i] = d[j]; d[j] = t; }
    cols = [0, 1, 2, 3, 4, 5, 6].map(function (c) { return d.splice(0, 5).map(function (k, r) { var h = home(c, r); setTimeout(function () { g.to(k, h, 260); }, (c + r * 7) * 18); return k; }); });
    pile = [d.pop()]; pile[0].x = 232; stock = d; stock.forEach(function (k) { k.x = 120; k.y = base(); }); run = 0; past = [];
  }
  var next = function (a, b) { var d = Math.abs(a.v - b.v); return d === 1 || d === 12; };
  var free = function () { return cols.some(function (c) { return c.length && next(c[c.length - 1], pile[pile.length - 1]); }); };
  function put(k) { pile.push(k); k.top = true; g.to(k, { x: 232, y: base() }, 170, function () { k.top = false; }); g.buzz('light'); }
  function ends() {
    var left = cols.reduce(function (n, c) { return n + c.length; }, 0);
    if (!left) { score += 50 + stock.length * 5; g.score(score); show(); g.buzz('heavy'); g.burst(195, 200, '#ffd766', 40); over('Table cleared'); }
    else if (!stock.length && !free()) over(left + (left === 1 ? ' card left' : ' cards left'));
  }
  function take(i) {
    var c = cols[i], k = c[c.length - 1];
    if (!next(k, pile[pile.length - 1])) { var x = home(i, 0).x; g.to(k, { x: x + 6 }, 60, function () { g.to(k, { x: x }, 120); }); return; }
    touched(); past.push({ from: i, score: score, run: run }); c.pop(); run++; score += run; g.score(score); put(k); g.say(232, base() - 60, '+' + run); show(); ends();
  }
  function deal() { if (!stock.length) return; touched(); past.push({ from: -1, score: score, run: run }); run = 0; put(stock.pop()); ends(); }
  function undo() { if (state !== 'play' || !past.length) return; var p = past.pop(), k = pile.pop(); score = p.score; run = p.run; if (p.from < 0) { stock.push(k); g.to(k, { x: 120, y: base() }, 170); } else { cols[p.from].push(k); g.to(k, home(p.from, cols[p.from].length - 1), 170); } show(); }
  function card(c, k, up) {
    c.fillStyle = 'rgba(0,0,0,.22)'; c.beginPath(); c.roundRect(k.x - W / 2, k.y - H / 2 + 2, W, H, 7); c.fill();
    c.fillStyle = up ? '#fff' : '#a92f2f'; c.beginPath(); c.roundRect(k.x - W / 2, k.y - H / 2, W, H, 7); c.fill();
    if (!up) { c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 1.5; c.beginPath(); c.roundRect(k.x - W / 2 + 4, k.y - H / 2 + 4, W - 8, H - 8, 4); c.stroke(); return; }
    var ink = k.s % 2 ? '#c62828' : '#1c1c1e'; g.text(FACE[k.v], k.x - 9, k.y - 20, 21, ink); g.text(SIGN[k.s], k.x + 13, k.y - 20, 15, ink); g.text(SIGN[k.s], k.x, k.y + 13, 31, ink);
  }
  g = UI.game('#stage', { ready: show, gravity: 0, name: 'updown', says: 'Seven columns of cards, a stock and a pile.',
    tap: function (m) {
      if (state !== 'play') return; if (Math.abs(m.y - base()) < 50) { if (Math.abs(m.x - 120) < 50) deal(); if (Math.abs(m.x - 320) < 44) undo(); return; }
      var i = Math.round((m.x - 195) / 53) + 3; if (i < 0 || i > 6 || !cols[i].length) return; var h = home(i, cols[i].length - 1); if (m.y < h.y + H / 2 + 14) take(i);
    },
    draw: function (c) {
      c.strokeStyle = 'rgba(255,255,255,.3)'; c.lineWidth = 2; c.beginPath(); c.roundRect(120 - W / 2, base() - H / 2, W, H, 7); c.stroke();
      stock.slice(-3).forEach(function (k, i) { card(c, { x: k.x + i * 2, y: k.y - i * 2 }, false); }); if (stock.length) g.text(stock.length, 120, base() + 52, 15, '#fff', { weight: 600 });
      pile.slice(-3).forEach(function (k) { if (!k.top) card(c, k, true); });
      cols.forEach(function (l) { l.forEach(function (k) { card(c, k, true); }); }); pile.forEach(function (k) { if (k.top) card(c, k, true); });
      c.globalAlpha = past.length ? 1 : 0.4; g.text('Undo', 320, base(), 17, '#fff', { weight: 600 }); c.globalAlpha = 1;
    } });
  begin(); show();
  /*test*/window.__game = { g: g, at: function () { return { state: state, score: score, cols: cols.map(function (c) { return c.map(function (k) { return k.v; }); }), top: pile[pile.length - 1].v, stock: stock.length, base: base() }; } };
