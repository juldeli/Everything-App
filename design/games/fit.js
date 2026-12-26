/*{"name":"Tray","idea":"Set pieces on an eight by eight board; a full row or column clears.","way":"fit","from":"Block Blast","seed":"#2f6fde","mood":"dark","ground":"#23408f","ink":"#fff","tip":"Drag a piece onto the board"}*/
  // Eight by eight. Three pieces wait below; each is dragged up and put down. A full row or column goes, and two at once count double.
  var N = 8, S = 44, L = (390 - N * S) / 2, T = 6, board, hand, ghosts, run = 0;
  var COL = ['#ffb224', '#f2643d', '#a463f2', '#33b36b', '#31a5e8', '#e8508f'];
  var SHAPES = ['1', '11', '111', '1111', '1/1', '1/1/1', '1/1/1/1', '11/11', '111/111', '111/111/111', '10/11', '01/11', '11/10', '11/01', '100/111', '001/111', '111/010', '110/011', '10/10/11', '11/10/10'];
  function make(i, s) {
    var rows = (s || pick(SHAPES)).split('/'), cells = []; rows.forEach(function (r, y) { r.split('').forEach(function (v, x) { if (v === '1') cells.push([x, y]); }); });
    var cw = rows[0].length, ch = rows.length;
    return { cells: cells, cw: cw, ch: ch, c: pick(COL), w: Math.max(110, cw * 24), h: 110, x: 72 + i * 123, y: T + N * S + 84, size: 0.2 };
  }
  var corner = function (p) { return { x: Math.round((p.x - p.cw * S / 2 - L) / S), y: Math.round((p.y - p.ch * S / 2 - T) / S) }; };
  var can = function (p, x, y) { return p.cells.every(function (q) { var a = x + q[0], b = y + q[1]; return a >= 0 && b >= 0 && a < N && b < N && !board[b * N + a]; }); };
  function anywhere(p) { for (var i = 0; i < N * N; i++) if (can(p, i % N, Math.floor(i / N))) return true; return false; }
  function deal() { // three pieces, each one that goes in somewhere now
    var ok = SHAPES.filter(function (s) { return anywhere(make(0, s)); }); hand = [0, 1, 2].map(function (i) { return make(i, ok.length ? pick(ok) : ''); });
    hand.forEach(function (p, i) { g.to(p, { size: 0.55 }, 180 + i * 60); });
  }
  function begin() { board = []; for (var i = 0; i < N * N; i++) board.push(''); ghosts = []; run = 0; deal(); }
  function lines(b) {
    var out = [], full = function (at) { for (var j = 0; j < N; j++) if (!b[at(j)]) return; var l = []; for (j = 0; j < N; j++) l.push(at(j)); out.push(l); };
    for (var i = 0; i < N; i++) { (function (n) { full(function (j) { return n * N + j; }); full(function (j) { return j * N + n; }); })(i); }
    return out;
  }
  function drop(p) {
    var q = corner(p); if (state !== 'play' || !can(p, q.x, q.y)) return false; touched();
    p.cells.forEach(function (a) { board[(q.y + a[1]) * N + q.x + a[0]] = p.c; });
    hand.splice(hand.indexOf(p), 1); score += p.cells.length;
    var gone = lines(board);
    if (gone.length) {
      run++; var won = gone.length * gone.length * 10 * run; score += won; g.buzz('heavy');
      g.say(195, T + S * 4, (gone.length > 1 ? gone.length + ' lines ' : '') + '+' + won);
      gone.forEach(function (l) { l.forEach(function (at, i) { if (!board[at]) return; var z = { at: at, c: board[at], s: 1 }; board[at] = ''; ghosts.push(z); setTimeout(function () { g.to(z, { s: 0 }, 220, function () { ghosts.splice(ghosts.indexOf(z), 1); }); }, i * 22); }); });
    } else run = 0;
    g.score(score); show(); if (!hand.length) deal();
    if (!hand.some(anywhere)) { g.buzz('heavy'); over('No piece left fits'); }
    return true;
  }
  var cell = function (x, y, s, col) { g.tile(x, y, s - 3, s - 3, col, { deep: s * 0.08, round: s * 0.16 }); };
  g = UI.game('#stage', { ready: show, gravity: 0, name: 'tray', says: 'A board of eight by eight and three pieces to drag onto it.', draw: function (c) {
    c.fillStyle = '#172c68'; c.beginPath(); c.roundRect(L - 6, T - 6, N * S + 12, N * S + 12, 14); c.fill();
    for (var i = 0; i < N * N; i++) { var x = L + (i % N + 0.5) * S, y = T + (Math.floor(i / N) + 0.5) * S; if (board[i]) cell(x, y, S, board[i]); else { c.fillStyle = 'rgba(255,255,255,.06)'; c.beginPath(); c.roundRect(x - S / 2 + 1.5, y - S / 2 + 1.5, S - 3, S - 3, 6); c.fill(); } }
    ghosts.forEach(function (z) { cell(L + (z.at % N + 0.5) * S, T + (Math.floor(z.at / N) + 0.5) * S, 3 + (S - 3) * z.s, z.c); });
    hand.forEach(function (p) {
      if (p.held) { var q = corner(p); if (can(p, q.x, q.y)) { c.globalAlpha = 0.35; p.cells.forEach(function (a) { cell(L + (q.x + a[0] + 0.5) * S, T + (q.y + a[1] + 0.5) * S, S, p.c); }); c.globalAlpha = 1; } }
      var s = S * (p.held ? 1 : p.size); p.cells.forEach(function (a) { cell(p.x + (a[0] + 0.5 - p.cw / 2) * s, p.y + (a[1] + 0.5 - p.ch / 2) * s, s, p.c); });
    });
  } });
  g.carry(function () { return state === 'play' ? hand : []; }, { drop: drop, lift: 70 });
  begin(); show();
  /*test*/window.__game = { g: g, at: function () { return { state: state, score: score, L: L, T: T, S: S, board: board.map(Boolean), hand: hand.map(function (p) { return { x: p.x, y: p.y, cells: p.cells, cw: p.cw, ch: p.ch }; }) }; } };
