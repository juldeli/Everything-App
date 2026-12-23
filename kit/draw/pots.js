  // Thrown on a wheel (22 December 2026): a session starts as a lump of clay and is drawn up into a pot as the time goes by; leave it and
  // it falls in on itself. stage 0 to 4, and anything between: how far it has come. A finished pot is glazed, dipped from the top so the
  // foot stays bare. dead: it collapsed. viewBox 200 by 200, standing at y 168. Each shape: how high, how wide from the foot to the rim.
  var SHAPES = {
    sprout: [74, [25, 33, 37, 39, 40, 40.500]], fern: [54, [20, 36, 50, 58, 62, 64]], tulip: [106, [24, 34, 33, 20, 12, 11, 17]], cactus: [84, [33, 37, 38, 38, 38, 39]],
    lavender: [122, [29, 38, 40, 36, 20, 12, 12, 15]], sunflower: [112, [28, 42, 47, 41, 30, 26, 32]], pine: [92, [31, 45, 51, 50, 42, 33]], bonsai: [78, [27, 17, 20, 44, 58, 63]],
    rose: [104, [23, 46, 58, 60, 50, 28, 23]], blossom: [122, [21, 34, 47, 48, 34, 21, 20, 28]], maple: [122, [25, 44, 47, 34, 24, 31, 30, 14, 15]], lemon: [74, [30, 47, 54, 52, 42, 25]] };
  function plant(id, stage, dead, alive, bare) {
    var p = plantOf(id), sh = SHAPES[p[0]], s = Math.max(0, Math.min(4, stage)), done = s === 4 && !dead, go = dead ? .62 : s / 4, up = 1 - Math.pow(1 - go, 1.700), N = 26, i, B = 168;
    var clay = dead ? '#a98d7c' : done ? '#cf8d66' : '#b9775a', deep = shade(clay, -.18), lite = shade(clay, .2), n1 = function (v) { return v.toFixed(1); };
    var H = 34 + (sh[0] - 34) * up, W = function (t) { // half its width at a height, from the lump to the pot
      var r = sh[1], x = t * (r.length - 1), k = Math.min(r.length - 2, Math.floor(x)), f = x - k, g = function (n) { return r[Math.max(0, Math.min(r.length - 1, n))]; };
      var a = g(k - 1), b = g(k), c = g(k + 1), d = g(k + 2), pot = b + .5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a)));
      return (42 * Math.pow(1 - Math.pow(t, 2.600), .5)) * (1 - up) + pot * up; };
    // a pot that fell in: the wall on one side sinks and the other folds over it
    var X = function (t, side) { var w = W(t), lean = dead ? 20 * Math.pow(t, 1.600) : 0; return 100 + lean + side * w * (dead ? 1 + .28 * Math.sin(t * 5 + (side > 0 ? 0 : 1.700)) * t : 1); };
    var Yt = function (t, side) { return B - H * t * (dead ? (side > 0 ? .5 : .78) : 1); };
    var wall = function (from, to, a, b) { var o = ''; for (i = 0; i <= N; i++) { var t = from + (to - from) * i / N; o += (i ? 'L' : 'M') + n1(100 + (X(t, a < 0 ? -1 : 1) - 100) * Math.abs(a)) + ' ' + n1(Yt(t, a < 0 ? -1 : 1)); } for (i = N; i >= 0; i--) { var u = from + (to - from) * i / N; o += 'L' + n1(100 + (X(u, b < 0 ? -1 : 1) - 100) * Math.abs(b)) + ' ' + n1(Yt(u, b < 0 ? -1 : 1)); } return o + 'z'; };
    var foot = 'M' + n1(X(0, -1)) + ' ' + B + 'Q100 ' + n1(B + W(0) * .24) + ' ' + n1(X(0, 1)) + ' ' + B + 'z', body = wall(0, 1, -1, 1), top = W(1), open = top > 7, g = '', gl = p[3], ed = p[4];
    // what stands out from the wall goes behind it: a handle, two, a spout
    var arm = function (d, w) { return '<path d="' + d + '" fill="none" stroke="' + (done ? gl : clay) + '" stroke-width="' + w + '" stroke-linecap="round"/><path d="' + d + '" fill="none" stroke="#000" stroke-width="' + w + '" stroke-linecap="round" opacity=".1"/>'; };
    if (go > .86 && !dead) {
      if (id === 'cactus') g += arm('M136 104c28-6 30 42 -1 44', 9);
      if (id === 'sunflower') g += arm('M128 72c34-6 36 40 12 58', 8.500);
      if (id === 'blossom') g += arm('M80 60c-30-4-34 26-28 44', 7.500) + arm('M120 60c30-4 34 26 28 44', 7.500);
      if (id === 'lemon') g += arm('M146 110c34-12 38 42 3 40', 8.500) + '<path d="M58 146C40 146 38 118 22 108l9-7c14 6 20 18 34 20z" fill="' + (done ? gl : clay) + '"/>';
    }
    g += '<path d="' + foot + '" fill="' + deep + '"/><path d="' + body + '" fill="' + clay + '"/>';
    if (done) { // the glaze: down to a line that is never quite level, and a brushed band
      var ln = .2, wave = 'M' + n1(X(ln, -1)) + ' ' + n1(Yt(ln) - 1.500) + 'L' + n1(X(ln, -1)) + ' ' + n1(Yt(ln)) + 'C' + n1(100 - W(ln) * .5) + ' ' + n1(Yt(ln) + 9) + ' ' + n1(100 + W(ln) * .1) + ' ' + n1(Yt(ln) + 2) + ' ' + n1(100 + W(ln) * .35) + ' ' + n1(Yt(ln) + 8) + 'S' + n1(X(ln, 1) - 3) + ' ' + n1(Yt(ln) + 5) + ' ' + n1(X(ln, 1)) + ' ' + n1(Yt(ln)) + 'V' + n1(Yt(ln) - 1.500) + 'z';
      g += '<path d="' + wall(ln, 1, -1, 1) + '" fill="' + gl + '"/><path d="' + wave + '" fill="' + gl + '"/>';
      if (ed) { var bt = .6, bh = .075, y1 = Yt(bt), c1 = W(bt) * .2, y2 = Yt(bt + bh), c2 = W(bt + bh) * .2; g += '<path d="M' + n1(X(bt, -1)) + ' ' + n1(y1) + 'Q100 ' + n1(y1 + c1 * 2) + ' ' + n1(X(bt, 1)) + ' ' + n1(y1) + 'L' + n1(X(bt + bh, 1)) + ' ' + n1(y2) + 'Q100 ' + n1(y2 + c2 * 2) + ' ' + n1(X(bt + bh, -1)) + ' ' + n1(y2) + 'z" fill="' + ed + '"/>'; }
    } else for (i = 1; i < 7; i++) { var tr = i / 7, wr = W(tr) - 2; if (!dead) g += '<path d="M' + n1(100 - wr) + ' ' + n1(Yt(tr)) + 'Q100 ' + n1(Yt(tr) + wr * .4) + ' ' + n1(100 + wr) + ' ' + n1(Yt(tr)) + '" fill="none" stroke="' + deep + '" stroke-width="1.300" opacity="' + (.28 + .1 * (i % 3)) + '"/>'; }
    g += '<path d="' + wall(.02, .98, .52, 1) + '" fill="#1c1410" opacity=".13"/><path d="' + wall(.1, .92, -.78, -.6) + '" fill="#fff" opacity="' + (done ? .34 : .16) + '"/>';
    if (open) { var ry = top * .24, rx = (X(1, 1) - X(1, -1)) / 2, mx = (X(1, 1) + X(1, -1)) / 2, my = (Yt(1, 1) + Yt(1, -1)) / 2, tilt = dead ? Math.atan2(Yt(1, 1) - Yt(1, -1), rx * 2) * 57.300 : 0, el = function (k, c) { return '<ellipse cx="' + n1(mx) + '" cy="' + n1(my) + '" rx="' + n1(rx * k) + '" ry="' + n1(Math.max(1, ry * k - (k < 1 ? .6 : 0))) + '" fill="' + c + '"' + (tilt ? ' transform="rotate(' + n1(tilt) + ' ' + n1(mx) + ' ' + n1(my) + ')"' : '') + '/>'; };
      g += el(1, done ? shade(gl, .2) : lite) + el(.87, done ? shade(gl, -.42) : shade(clay, -.38)); }
    if (done && (id === 'pine' || id === 'lemon')) { var ly = Yt(1), lw = top + 3; g += '<path d="M' + n1(100 - lw) + ' ' + n1(ly + 1) + 'C' + n1(100 - lw * .8) + ' ' + n1(ly - 15) + ' ' + n1(100 + lw * .8) + ' ' + n1(ly - 15) + ' ' + n1(100 + lw) + ' ' + n1(ly + 1) + 'Q100 ' + n1(ly + lw * .42) + ' ' + n1(100 - lw) + ' ' + n1(ly + 1) + 'z" fill="' + shade(gl, .12) + '"/><circle cx="100" cy="' + n1(ly - 15) + '" r="6.500" fill="' + shade(gl, -.12) + '"/>'; }
    if (bare) return g;
    return '<svg viewBox="14 18 176 164" aria-hidden="true">' + (alive ? '' : '<ellipse cx="102" cy="172" rx="' + n1(W(0) + 16) + '" ry="5.500" fill="#000" opacity=".09"/>') + g + '</svg>';
  }
