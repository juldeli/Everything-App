/*{"name":"Six by six","idea":"Fill the grid so each row, column and box holds one to six.","way":"logic","from":"Sudoku.com","seed":"#2563c9","mood":"light","ground":"#f4f6fb","ink":"#1b2a4a","tip":"Tap a square, then a number"}*/
  // Every puzzle is made on the spot and has one answer only. A wrong number shows at once; three of them end it. The score is puzzles solved in a row.
  var S = 58, L = 21, T = 8, sum, given, now, notes, at, wrong, past, pencil, flash;
  var fine = function (b, i, v) { var r = Math.floor(i / 6), c = i % 6; for (var j = 0; j < 36; j++) { if (j === i || b[j] !== v) continue; var q = Math.floor(j / 6), d = j % 6; if (q === r || d === c || (Math.floor(q / 2) === Math.floor(r / 2) && Math.floor(d / 3) === Math.floor(c / 3))) return false; } return true; };
  var mixed = function (a) { return a.map(function (v) { return [Math.random(), v]; }).sort(function (x, y) { return x[0] - y[0]; }).map(function (p) { return p[1]; }); };
  function solve(b, most) { // how many answers there are, up to `most`; b is left full when most is 1
    var i = -1, best = 9, can; for (var j = 0; j < 36; j++) if (!b[j]) { var l = [1, 2, 3, 4, 5, 6].filter(function (v) { return fine(b, j, v); }); if (l.length < best) { best = l.length; i = j; can = l; } }
    if (i < 0) return 1; var n = 0; can = mixed(can); for (var k = 0; k < can.length && n < most; k++) { b[i] = can[k]; n += solve(b, most - n); if (n && most === 1) return 1; } b[i] = 0; return n;
  }
  function make() {
    sum = []; for (var i = 0; i < 36; i++) sum.push(0); solve(sum, 1); var b = sum.slice(), open = Math.min(22, 14 + score * 2);
    mixed(sum.map(function (v, j) { return j; })).forEach(function (j) { if (!open) return; var v = b[j]; b[j] = 0; if (solve(b.slice(), 2) > 1) b[j] = v; else open--; });
    given = b.map(Boolean); now = b; notes = b.map(function () { return []; }); at = b.indexOf(0); past = []; pencil = false; flash = b.map(function () { return { s: 1 }; });
  }
  function begin() { wrong = 0; make(); }
  function type(v) {
    if (state !== 'play' || at < 0 || given[at] || now[at] === sum[at]) return; touched();
    if (pencil) { past.push([at, now[at], notes[at].slice()]); var n = notes[at], k = n.indexOf(v); if (k < 0) n.push(v); else n.splice(k, 1); return; }
    past.push([at, now[at], notes[at].slice()]); now[at] = v; notes[at] = []; flash[at].s = 1.35; g.to(flash[at], { s: 1 }, 180);
    if (v !== sum[at]) { wrong++; g.buzz('heavy'); if (wrong >= 3) over('Three mistakes. Puzzles solved'); return; }
    g.buzz('light'); now.forEach(function (x, j) { if (!fine(now.map(function (q, m) { return m === j ? 0 : q; }), j, v)) notes[j] = notes[j].filter(function (q) { return q !== v; }); });
    if (now.every(function (x, j) { return x === sum[j]; })) { score++; g.score(score); show(); g.buzz('heavy'); state = 'done'; now.forEach(function (x, j) { setTimeout(function () { flash[j].s = 1.4; g.to(flash[j], { s: 1 }, 240); }, (j % 6 + Math.floor(j / 6)) * 45); }); setTimeout(function () { if (state === 'done') { state = 'play'; make(); } }, 1100); }
  }
  function undo() { if (!past.length) return; var p = past.pop(); at = p[0]; now[at] = p[1]; notes[at] = p[2]; }
  var padY = function () { return T + 6 * S + 104; };
  g = UI.game('#stage', { ready: show, gravity: 0, name: 'six', says: 'A grid of six by six to fill with the numbers one to six.',
    tap: function (m) {
      if (state !== 'play') return; var c = Math.floor((m.x - L) / S), r = Math.floor((m.y - T) / S);
      if (c >= 0 && c < 6 && r >= 0 && r < 6) { at = r * 6 + c; g.buzz('light'); return; }
      if (Math.abs(m.y - padY()) < 38 && c >= 0 && c < 6) return type(c + 1);
      if (Math.abs(m.y - padY() + 66) < 26) { if (m.x < 150) undo(); else if (m.x > 240) pencil = !pencil; }
    },
    draw: function (c) {
      c.fillStyle = '#fff'; c.beginPath(); c.roundRect(L - 1, T - 1, 6 * S + 2, 6 * S + 2, 12); c.fill(); c.save(); c.clip(); var ar = Math.floor(at / 6), ac = at % 6, av = now[at];
      now.forEach(function (v, i) {
        var r = Math.floor(i / 6), q = i % 6, x = L + (q + 0.5) * S, y = T + (r + 0.5) * S, bad = v && v !== sum[i];
        c.fillStyle = i === at ? '#b9d4ff' : bad ? '#ffd9d6' : v && v === av ? '#d3e3ff' : r === ar || q === ac ? '#edf3ff' : '#fff'; c.fillRect(x - S / 2, y - S / 2, S, S);
        if (v) g.text(v, x, y, 30 * flash[i].s, bad ? '#c62828' : given[i] ? '#1b2a4a' : '#2563c9', { weight: given[i] ? 600 : 500 });
        notes[i].forEach(function (n) { g.text(n, x + ((n - 1) % 3 - 1) * 17, y + (n > 3 ? 13 : -13), 14, '#5b6b8c', { weight: 500 }); });
      });
      for (var i = 1; i < 6; i++) { c.fillStyle = i === 3 ? '#1b2a4a' : '#cfd8ea'; c.fillRect(L + i * S - (i === 3 ? 1 : 0.5), T, i === 3 ? 2 : 1, 6 * S); c.fillStyle = i % 2 ? '#cfd8ea' : '#1b2a4a'; c.fillRect(L, T + i * S - (i % 2 ? 0.5 : 1), 6 * S, i % 2 ? 1 : 2); }
      c.restore(); c.strokeStyle = '#1b2a4a'; c.lineWidth = 2; c.beginPath(); c.roundRect(L - 1, T - 1, 6 * S + 2, 6 * S + 2, 12); c.stroke();
      var y = padY(); g.text('Undo', 78, y - 66, 17, past.length ? '#2563c9' : '#7d89a3', { weight: 600 }); g.text(wrong + ' of 3 wrong', 195, y - 66, 15, wrong ? '#c62828' : '#5b6b8c', { weight: 500 }); g.text(pencil ? 'Notes on' : 'Notes', 312, y - 66, 17, '#2563c9', { weight: 600 });
      for (i = 1; i < 7; i++) { var done = now.filter(function (v, j) { return v === i && sum[j] === i; }).length === 6; if (!done) g.tile(L + (i - 0.5) * S, y, S - 8, 60, '#2563c9', { text: i, size: 28, round: 14, deep: 3 }); }
    } });
  begin(); show();
  /*test*/window.__game = { g: g, at: function () { return { state: state, score: score, now: now.slice(), sum: sum.slice(), wrong: wrong, L: L, T: T, S: S, pad: padY() }; } };
