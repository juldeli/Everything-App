/*{"name":"Paper bin","idea":"Flick a ball of paper into the bin while the fan blows it off course.","way":"throw","from":"Paper Toss and Basketball Stars","seed":"#0f8f7e","mood":"light","ground":"#bfe6dc","ink":"#0e3b35","tip":"Pull back, aim and let go"}*/
  // Pull the ball back and let go. The bin moves after each one that goes in; four misses end it. The arrow says how the fan blows.
  var ball, bin, wind, left, inIt, flown, goal, R = 21;
  function rest() { g.hold(ball, 195, g.H - 200); state = 'play'; inIt = false; flown = 0; }
  function place(first) {
    var x = first ? 195 : 80 + Math.random() * 230, y = first ? 250 : 170 + Math.random() * Math.max(20, g.H - 640);
    g.to(bin, { x: x, y: y }, first ? 0.001 : 320, set); wind = score < 2 ? 0 : (Math.random() * 2 - 1) * Math.min(1.3, 0.35 + score * 0.06);
  }
  function set() { if (goal) goal.off(); goal = g.through(ball, { x1: bin.x - 40, x2: bin.x + 40, y: bin.y - 34, dir: 'down' }, won); }
  function won() {
    if (inIt || state !== 'fly') return; inIt = true; score++; g.score(score); show(); g.buzz('heavy'); g.burst(bin.x, bin.y - 40, '#ffffff', 16); g.say(bin.x, bin.y - 80, '+1', '#0e3b35');
    bin.s = 1.12; g.to(bin, { s: 1 }, 220); g.hold(ball, bin.x, bin.y - 20); ball.see = 0; setTimeout(function () { ball.see = 1; place(); rest(); }, 420);
  }
  function lost() { left--; g.shake(3); if (left <= 0) { over('Paper in the bin'); return; } rest(); }
  function begin() { left = 4; bin = bin || { x: 195, y: 250, s: 1 }; ball.see = 1; place(true); rest(); }
  g = UI.game('#stage', { ready: show, gravity: 1, name: 'bin', says: 'A ball of paper to throw into a bin.', things: ['wastebasket'],
    step: function (dt) {
      if (state !== 'fly' || inIt) return; flown += dt; g.push(ball, wind * 160);
      if (ball.position.y > g.H + 60 || ball.position.x < -80 || ball.position.x > 470 || flown > 5) lost();
    },
    draw: function (c) {
      c.fillStyle = '#a3d6c9'; c.fillRect(0, g.H - 150, 390, 150);
      if (wind) { var a = wind * 60; c.strokeStyle = '#0e3b35'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(195 - a / 2, 30); c.lineTo(195 + a / 2, 30); c.lineTo(195 + a / 2 - Math.sign(a) * 9, 22); c.moveTo(195 + a / 2, 30); c.lineTo(195 + a / 2 - Math.sign(a) * 9, 38); c.stroke(); g.text('Fan', 195, 54, 15, '#0e3b35', { weight: 600 }); }
      for (var i = 0; i < 4; i++) { c.fillStyle = i < left ? '#fff' : 'rgba(14,59,53,.18)'; c.beginPath(); c.arc(159 + i * 24, g.H - 74, 7, 0, 6.2832); c.fill(); }
      var paper = function () { if (!ball.see) return; var p = g.at(ball); c.save(); c.translate(p.x, p.y); c.rotate(p.a); c.fillStyle = '#fff'; c.strokeStyle = '#c9d6d2'; c.lineWidth = 1.5; c.beginPath(); for (var i = 0; i < 9; i++) { var r = R * (i % 2 ? 0.86 : 1), t = i / 9 * 6.2832; c.lineTo(Math.cos(t) * r, Math.sin(t) * r); } c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.moveTo(-12, -4); c.lineTo(2, 3); c.lineTo(11, -7); c.moveTo(2, 3); c.lineTo(-3, 13); c.stroke(); c.restore(); };
      var under = ball.velocity.y > 0 && ball.position.y > bin.y - 50; if (under) paper();
      g.thing('wastebasket', bin.x, bin.y, 104, { sx: bin.s, sy: 2 - bin.s }); if (!under) paper();
    } });
  ball = g.ball(195, g.H - 200, R, { bounce: 0.4 }); ball.see = 1;
  g.sling(ball, { max: 150, power: 0.17, from: 90, colour: '#0e3b35', on: function () { state = 'fly'; flown = 0; touched(); } });
  begin(); show();
  /*test*/window.__game = { g: g, at: function () { return { state: state, score: score, ball: [ball.position.x, ball.position.y], bin: [bin.x, bin.y], wind: wind, left: left }; } };
