/* UI.confetti(): canvas-confetti 1.9.4 (ISC, Kiril Vatev), with two of its own published recipes from
   https://catdad.github.io/canvas-confetti/ and nothing of ours: 'cannon' (Basic Cannon) and 'stars' (Stars, one go of its three).
   No worker, as the seal refuses one. Goes right after confetti-1.9.4.js, the way game.js goes after matter. */
(function () {
  var fire = window.confetti;
  window.UI.confetti = function (o) {
    o = o || {};
    if (!fire || document.documentElement.classList.contains('ui-still')) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!window.UI.confetti.go) window.UI.confetti.go = fire.create(null, { resize: true, useWorker: false });
    var go = window.UI.confetti.go, r = o.from && o.from.getBoundingClientRect(), base = { zIndex: 1000 };
    if (r) base.origin = { x: (r.left + r.width / 2) / innerWidth, y: (r.top + r.height / 2) / innerHeight };
    function mix(a) { for (var k in base) a[k] = base[k]; return a; }
    if (o.kind === 'stars') {
      var s = { spread: 360, ticks: 50, gravity: 0, decay: 0.94, startVelocity: 30, colors: ['FFE400', 'FFBD00', 'E89400', 'FFCA6C', 'FDFFB8'] };
      var a = {}, b = {}, k; for (k in s) { a[k] = s[k]; b[k] = s[k]; }
      a.particleCount = 40; a.scalar = 1.2; a.shapes = ['star']; b.particleCount = 10; b.scalar = 0.75; b.shapes = ['circle'];
      go(mix(a)); go(mix(b));
    } else go(mix({ particleCount: 100, spread: 70, origin: { y: 0.6 } }));
  };
})();
