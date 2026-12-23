  // The day as a loaf (22 December 2026): the whole loaf is what they may eat, what they eat is cut off the end, and what still stands on
  // the board is what is left. left 0 to 1. Drawn by hand: the crust swells and dips a little, and no two cuts in it are alike.
  function loaf(left) {
    var X0 = 8, X1 = 350, Y = 112, H = 84, f = function (v) { return v.toFixed(1); }, at = function (x) {
      var d = Math.max(0, Math.min(1, Math.min(x - X0, X1 - x) / 50)), k = Math.pow(1 - Math.pow(1 - d, 2.5), 1 / 2.5);
      return Y - k * (H + 2.2 * Math.sin(x / 23) + 1.4 * Math.sin(x / 9.7 + 1)); };
    left = Math.max(0, Math.min(1, left)); var whole = left > .995, end = whole ? X1 : X0 + 12 + (X1 - X0 - 74) * left, o = '', x, i;
    if (left > .004) {
      var line = 'M' + (X0 + 5) + ' ' + Y; for (x = X0 + .6; x <= end; x += x < X0 + 16 || x > X1 - 20 ? 1.5 : 5) line += 'L' + f(x) + ' ' + f(at(x)); line += 'L' + f(end) + ' ' + f(at(end)) + 'L' + f(whole ? end - 5 : end) + ' ' + Y + 'z';
      var low = 'M' + (X0 + 5) + ' ' + Y; for (x = X0 + .6; x <= end; x += x < X0 + 16 || x > X1 - 20 ? 1.5 : 5) low += 'L' + f(x) + ' ' + f(Y - (Y - at(x)) * (.3 + .035 * Math.sin(x / 31))); low += 'L' + f(whole ? end - 5 : end) + ' ' + Y + 'z';
      o += '<path d="' + line + '" fill="#d0893c"/><path d="' + low + '" fill="#b46d28"/>';
      [[34, 25, 1], [79, 31, .92], [121, 27, 1.05], [167, 32, .95], [209, 26, 1], [252, 30, 1.04], [296, 24, .85]].forEach(function (c) {
        var a = c[0], w = c[1] * .62, t = at(a) + 7, b = at(a + w) + 47 * c[2]; if (a + w + 7 > end) return;
        o += '<path d="M' + f(a) + ' ' + f(t) + 'Q' + f(a + w + 5) + ' ' + f(t + 12) + ' ' + f(a + w) + ' ' + f(b) + 'Q' + f(a + w * .28) + ' ' + f(b - 15) + ' ' + f(a) + ' ' + f(t) + 'z" fill="#f1cf92"/><path d="M' + f(a) + ' ' + f(t) + 'Q' + f(a + w * .28) + ' ' + f(b - 15) + ' ' + f(a + w) + ' ' + f(b) + '" fill="none" stroke="#a5611f" stroke-width="1.7" stroke-linecap="round"/>'; });
      if (!whole) { var hh = (Y - at(end)) / H; o += slice(end, hh, .34, 0); if (left < .9) o += slice(end + 49, .96, .54, -11); }
    }
    if (!whole) for (i = 0; i < 5; i++) { x = Math.max(end + 80, 96) + [0, 13, 21, 38, 47][i] * 1.1; if (x < X1 + 4) o += '<circle cx="' + f(x) + '" cy="' + f(Y - 1.4) + '" r="' + [1.5, 2.1, 1.1, 1.8, 1.2][i] + '" fill="#d9a35c"/>'; }
    return '<svg class="cl-loaf" viewBox="0 0 370 132" aria-hidden="true">' + o + '<path d="M4 113.4c60-1.4 120 .8 182 0s124-1.2 178-.2a4.6 4.6 0 0 1 4 5l-.6 6a5.4 5.4 0 0 1-5.4 4.6c-118 1.4-236 .4-354 .8a5.4 5.4 0 0 1-5.6-4.8l-.6-6.400a4.600 4.600 0 0 1 2.200-5z" class="bd"/></svg>';
  }
  // one slice, its cut side to us: w squashes it as it turns away, tip leans it
  function slice(x, h, w, tip) {
    return '<g transform="translate(' + x.toFixed(1) + ' 112) rotate(' + tip + ') scale(' + (w * h).toFixed(3) + ' ' + h.toFixed(3) + ')"><path d="M-37 0c-5-1-6.500-5-6-10 .7-11-.6-22 .4-33-7-5-9.500-13-7-21C-45-79-24-86-1-85.600 23-85 45-79 49.600-64c2.400 8-.6 16-7 21 1 11-.6 23 .2 33.500.4 5-1.600 8.600-6 9.500C12 1.400-13 1.200-37 0z" fill="#b9732c"/><path d="M-32-5c-3.600-.6-4.600-3-4.200-7 .6-11-.4-22 .4-33.600-6-4-9-10.400-7.200-16.600C-39-74-20-79.600-1-79.400c19.400.4 38 5.600 42 17 2 6.200-1 12.600-7 16.600.8 11.600-.4 23 0 33.600.2 4-1 6.600-4.600 7.200C9-3.800-12-3.800-32-5z" fill="#f7e2b5"/><g fill="#e6c68c"><ellipse cx="-14" cy="-55" rx="5" ry="3.200"/><ellipse cx="13" cy="-62" rx="3.600" ry="2.400"/><ellipse cx="17" cy="-35" rx="5.200" ry="3"/><ellipse cx="-9" cy="-25" rx="4" ry="2.600"/></g></g>';
  }
