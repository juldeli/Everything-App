// The lit table that stands behind an app about plants (25 December 2026; Julian: "visual depth is the main thing"). Four plants, a watering can and a
// leaf near the camera, each layer moving at its own speed as the page scrolls; a plant is turned with a finger, and watered when its job is done.
// Everything on it is a photograph of a published 3D model (public/kit3d/plants/CREDITS.txt). Every move is Motion's own spring, inertia or iPhone
// curve, and the water is canvas-confetti's round pieces (design/motion-sources.md). engine.js says what stands there and what was done; this file
// keeps nothing. `node kit/plan/scene/make.mjs` writes it, with what it uses of those two, into kit/plan/scene/scene.js.
import { animate } from 'motion';
import confetti from 'canvas-confetti';

const TURN = 40; // pictures of a whole turn
const W = 402; // the table is laid out on a phone this wide
const SLOT = [[0, 0, 1, 5], [131, -42, .74, 3], [-132, -50, .78, 2], [62, -66, .56, 1]]; // across, down, size, nearness
const BUB = { broad: [92, 56], bushy: [172, 22], trailing: [215, 0], spiky: [180, 78] }; // where the sign hangs over each
const RAIN = [['#c4e7ff', '#94d2ff', '#ffffff'], ['#ffe7b3', '#f5c462', '#fff6e0'], ['#c4e7ff', '#94d2ff', '#ffffff']];
const IOS = [.32, .72, 0, 1];
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait = (s) => new Promise((r) => setTimeout(r, s * 1e3));

/* ---------- the pictures: the first of each plant at once, the rest of its turn when it stands in front */
const PICS = {};
function pics(base, pot) {
  const had = PICS[pot]; if (had) return had;
  const load = (n) => { const i = new Image(); i.src = base + 'plants/' + pot + n + '.webp'; return i; };
  const p = { still: load(''), turn: null, ready: false, at: Date.now(), load() {
    p.at = Date.now(); if (p.turn) return p.turned;
    // Two turns are kept at a time: forty pictures are thirty-five megabytes once they are open.
    Object.values(PICS).filter((o) => o !== p && o.turn).sort((a, b) => b.at - a.at).slice(1).forEach((o) => { o.turn = null; o.ready = false; });
    const l = p.turn = Array.from({ length: TURN }, (q, n) => load('-' + String(n).padStart(2, '0')));
    return (p.turned = Promise.all(l.map((i) => i.decode())).then(() => { if (p.turn === l) p.ready = true; return p.ready; }, () => { if (p.turn === l) p.turn = null; return false; }));
  } };
  return (PICS[pot] = p);
}

/** say: { front(id), poured(id, job), open(id) }. `solo` is the page of one plant. */
function Stage(host, scroller, base, say, solo) {
  host.innerHTML = '<div class="sc-w"><div class="sc-l" data-k=".5"><img class="sc-back" alt=""></div><div class="sc-l" data-k=".58"></div><div class="sc-l" data-k=".68"><img class="sc-can" alt=""><img class="sc-air" alt=""><canvas class="sc-rain" width="804" height="800"></canvas></div><div class="sc-l" data-k="1.25"><img class="sc-leaf" alt=""></div></div>';
  const $ = (c) => host.querySelector(c), world = $('.sc-w'), layers = [...host.querySelectorAll('.sc-l')], table = layers[1], rest = $('.sc-can'), air = $('.sc-air'), leaf = $('.sc-leaf');
  [[$('.sc-back'), 'back'], [rest, 'can'], [air, 'can-air'], [leaf, 'leaf']].forEach(([i, n]) => { i.draggable = false; i.src = base + 'plants/' + n + '.webp'; });
  const shower = confetti.create($('.sc-rain'), { resize: false, useWorker: false });
  let cast = [], list = [], S = 1, H = 0, up = 0, dead = false, began = false;
  const front = () => cast.find((x) => x.slot === 0);
  const seen = () => host.isConnected && host.offsetWidth > 0 && !document.hidden;

  function face(x, f) {
    x.f = f; const p = x.pics, n = ((Math.floor(f) % TURN) + TURN) % TURN, im = n && p.ready ? p.turn[n] : p.still; if (!im.complete || !im.naturalWidth) return;
    if (x.shown === im) return; x.shown = im; x.c.dataset.at = n; const g = x.c.getContext('2d'); g.clearRect(0, 0, 860, 730); g.drawImage(im, 0, 0, 860, 730);
  }
  function spin(x, to, o) { if (x.sp) x.sp.stop(); if (!x.pics.ready) return null; return (x.sp = animate(x.f, to, { ...o, onUpdate: (v) => face(x, v) })); }
  const whole = (x) => Math.round(x.f / TURN) * TURN;
  function place(x, o) { const s = SLOT[x.slot]; x.el.style.zIndex = s[3]; return animate(x.el, { x: s[0], y: s[1], scale: s[2] }, o); }
  const settle = { type: 'spring', visualDuration: .65, bounce: .18 };

  function stand(it, slot) {
    const el = document.createElement('div'); el.className = 'sc-p'; el.innerHTML = '<canvas width="860" height="730"></canvas><span class="sc-bub"><img alt="" draggable="false"></span>'; table.append(el);
    const x = { id: it.id, el: el, c: el.firstChild, b: el.lastChild, f: 0, slot: slot, due: null }; dress(x, it.pot); return x;
  }
  function dress(x, pot) {
    if (x.pot === pot) return; x.pot = pot; x.pics = pics(base, pot); x.shown = null; if (x.sp) x.sp.stop(); x.f = 0;
    const p = x.pics.still, go = () => { if (x.pot === pot) face(x, 0); }; if (p.complete && p.naturalWidth) go(); else { x.c.getContext('2d').clearRect(0, 0, 860, 730); p.addEventListener('load', go, { once: true }); }
    x.b.style.left = BUB[pot][0] + 'px'; x.b.style.top = BUB[pot][1] + 'px';
  }
  function sign(x, due) { // the picture over a plant that says what it is waiting for
    if (x.due === due) return; const was = x.due; x.due = due;
    if (due) { x.b.firstChild.src = base + due + '.webp'; x.b.hidden = false; if (!was && !calm() && began) animate(x.b, { scale: [0, 1], opacity: 1 }, { type: 'spring', visualDuration: .4, bounce: .5 }); else animate(x.b, { scale: 1, opacity: 1 }, { duration: 0 }); }
    else if (calm() || !began || !was) x.b.hidden = true; else animate(x.b, { scale: [1, 1.25, 0], opacity: [1, 1, 0] }, { duration: .4 }).then(() => { if (!x.due) x.b.hidden = true; });
  }
  function bring(id) { // to the front of the table, whoever is there going where it came from
    const it = list.find((q) => q.id === id), f = front(); if (!it || (f && f.id === id)) return null; let x = cast.find((q) => q.id === id);
    if (!x) { // it had no place on the table: the one furthest back gives up its own
      const out = cast.length >= SLOT.length ? cast.reduce((a, b) => (b.slot > a.slot ? b : a)) : null, slot = out ? out.slot : cast.length; if (out) { cast = cast.filter((q) => q !== out); gone(out); }
      x = stand(it, slot); cast.push(x); sign(x, it.due); place(x, { duration: 0 }); animate(x.el, { opacity: [0, 1] }, { duration: .25 });
    }
    const was = x.slot; x.slot = 0; if (f) f.slot = was; say.front(id); x.pics.load();
    for (const y of [x, f]) if (y) { if (calm()) { place(y, { duration: 0 }); animate(y.el, { opacity: [0, 1] }, { duration: .25 }); } else place(y, settle); }
    if (!calm()) spin(x, whole(x) + TURN, { type: 'spring', visualDuration: .9, bounce: .1 });
    return wait(calm() ? .25 : .6);
  }
  const gone = (x) => { if (x.sp) x.sp.stop(); if (calm()) x.el.remove(); else animate(x.el, { opacity: 0 }, { duration: .25 }).then(() => x.el.remove()); };

  /* ---------- one job done: the can comes up, tips, the plant shakes itself and turns, the can goes back */
  let line = [], busy = false;
  async function run() {
    if (busy) return; busy = true;
    while (line.length && !dead) {
      const q = line.shift(), on = cast.some((x) => x.id === q.id);
      if (calm() || !seen() || (!on && q.many)) { say.poured(q.id, q.job); continue; }
      if (scroller.scrollTop > 40) animate(scroller.scrollTop, 0, { duration: .45, ease: IOS, onUpdate: (v) => { scroller.scrollTop = v; } });
      await bring(q.id); const x = front(); if (dead || !x || x.id !== q.id) { say.poured(q.id, q.job); continue; }
      x.pics.load(); air.style.opacity = 1; animate(rest, { opacity: 0 }, { duration: .16 });
      await animate(air, { x: [0, 16], y: [0, -146] }, { type: 'spring', visualDuration: .5, bounce: .15 });
      animate(air, { rotate: [0, 33] }, { type: 'spring', visualDuration: .35, bounce: .2 }); await wait(.24);
      const iv = setInterval(() => shower({ particleCount: 8, angle: 308, spread: 22, startVelocity: 7.5, gravity: 2.3, ticks: 30, decay: .97, scalar: .5, flat: true, shapes: ['circle'], colors: RAIN[q.job] || RAIN[0], origin: { x: (142 + Math.random() * 12) / W, y: .47 + Math.random() * .03 }, disableForReducedMotion: true }), 32);
      await wait(.35); say.poured(q.id, q.job); animate(x.c, { scaleY: [1, .95, 1.05, 1], scaleX: [1, 1.03, .98, 1] }, { duration: .9, ease: 'easeInOut' });
      await wait(.5); clearInterval(iv); animate(air, { rotate: 0 }, { type: 'spring', visualDuration: .3, bounce: .1 }); spin(x, whole(x) + TURN, { duration: 1.1, ease: IOS });
      await wait(.12); await animate(air, { x: 0, y: 0 }, { type: 'spring', visualDuration: .45, bounce: .12 }); animate(rest, { opacity: 1 }, { duration: .12 }); await wait(.13); air.style.opacity = 0;
      if (line.length || solo || dead) continue;
      const n = list.find((y) => y.due && cast.some((z) => z.id === y.id));
      if (n) { await wait(.35); if (!line.length) await bring(n.id); }
      else if (!list.some((y) => y.due)) cast.forEach((y, i) => setTimeout(() => { if (dead) return; spin(y, whole(y) + TURN, { duration: 1.3, ease: IOS }); animate(y.c, { y: [0, -14, 0] }, { duration: .5, ease: ['easeOut', 'easeIn'] }); }, i * 110));
    }
    busy = false;
  }

  /* ---------- a finger: across turns the one in front, a tap on another brings it forward */
  let d = null; const over = (e) => e.target.closest && e.target.closest('.sc-touch');
  const down = (e) => { const x = front(); if (!x || !over(e)) return; d = { x: e.clientX, f: x.f, p: x, v: 0, l: e.clientX, t: e.timeStamp, m: 0, id: e.pointerId }; if (x.sp) x.sp.stop(); x.pics.load(); };
  const move = (e) => { if (!d || d.id !== e.pointerId) return; const w = e.clientX - d.x; d.m = Math.max(d.m, Math.abs(w)); d.v = (e.clientX - d.l) / Math.max(1, e.timeStamp - d.t); d.l = e.clientX; d.t = e.timeStamp; if (d.m > 5) face(d.p, d.f + w / 7); };
  const lift = (e) => {
    if (!d || d.id !== e.pointerId) return; const k = d; d = null;
    if (k.m < 6 && e.type === 'pointerup') {
      const px = (e.clientX - host.getBoundingClientRect().left) / S, l = cast.map((y) => [Math.abs(201 + SLOT[y.slot][0] - px), y]).sort((a, b) => a[0] - b[0]), b = Math.abs(px - 201) > 70 && l.find((q) => q[1].slot);
      if (b) { if (!busy) bring(b[1].id); } else if (!solo) say.open(k.p.id); return;
    }
    if (!calm() && k.p.pics.ready && Math.abs(k.v) > .05) k.p.sp = animate(k.p.f, k.p.f, { type: 'inertia', velocity: (k.v * 1000) / 7, power: .5, timeConstant: 280, onUpdate: (v) => face(k.p, v) });
  };
  scroller.addEventListener('pointerdown', down); addEventListener('pointermove', move); addEventListener('pointerup', lift); addEventListener('pointercancel', lift);

  /* ---------- how big it stands, and each layer's own speed */
  function par() {
    const s = calm() ? 0 : Math.max(0, scroller.scrollTop) / S, flat = calm() ? scroller.scrollTop / S : 0;
    layers.forEach((l, i) => { const k = +l.dataset.k, y = i ? s * k + flat : Math.min(s * k + flat, Math.max(0, 1100 - (host.clientHeight + up) / S)); l.style.transform = 'translate3d(0,' + -y.toFixed(2) + 'px,0)'; });
  }
  function fit() {
    const w = host.clientWidth; if (!w) return; S = w / W; const tall = Math.min(370 * S, host.clientHeight * (solo ? .46 : .5)); up = 370 * S - tall; H = tall;
    world.style.transform = 'translateY(' + -up + 'px) scale(' + S + ')'; scroller.style.setProperty('--sc-h', tall.toFixed(1) + 'px'); par();
  }
  scroller.addEventListener('scroll', par, { passive: true }); const ro = new ResizeObserver(fit); ro.observe(host); fit();

  function sync(now) { // what is there today, the most urgent first: { id, pot, due }
    list = now; const has = new Map(now.map((x) => [x.id, x])); cast = cast.filter((x) => { if (has.has(x.id)) return true; gone(x); return false; });
    cast.sort((a, b) => a.slot - b.slot).forEach((x, i) => { if (x.slot !== i) { x.slot = i; place(x, calm() || !began ? { duration: 0 } : settle); } });
    for (const it of now) { if (cast.length >= (solo ? 1 : SLOT.length)) break; if (cast.some((x) => x.id === it.id)) continue; const x = stand(it, cast.length); cast.push(x); place(x, { duration: 0 }); if (began && !calm()) animate(x.el, { y: [SLOT[x.slot][1] - 60, SLOT[x.slot][1]], opacity: [0, 1] }, settle); }
    cast.forEach((x) => { const it = has.get(x.id); dress(x, it.pot); sign(x, it.due); });
    host.classList.toggle('is-empty', !now.length); const f = front(); say.front(f ? f.id : null);
    if (!began && cast.length + 1 && host.clientWidth) enter();
  }
  function enter() { // coming in: far things settle a little, near things a lot
    began = true; const f = front(); if (f) setTimeout(() => { if (!dead) f.pics.load(); }, 500); if (calm()) return;
    cast.forEach((x, i) => { const s = SLOT[x.slot]; animate(x.el, { x: [s[0] * 1.35, s[0]], y: [s[1] + 26, s[1]], scale: [s[2] * 1.12, s[2]] }, { type: 'spring', visualDuration: .8, bounce: .12, delay: .04 * i }); if (x.due) animate(x.b, { scale: [0, 1] }, { type: 'spring', visualDuration: .4, bounce: .5, delay: .5 + .12 * i }); });
    animate(leaf, { x: [70, 0], y: [-50, 0] }, { type: 'spring', visualDuration: 1, bounce: .1 });
  }
  return {
    sync, bring: (id) => { if (!busy) bring(id); }, front: () => (front() || {}).id || null, busy: () => busy || line.length > 0,
    pour: (id, job, many) => { line.push({ id, job, many }); run(); }, stop: (id, job) => { line = line.filter((q) => q.id !== id || q.job !== job); },
    end: () => { dead = true; ro.disconnect(); scroller.removeEventListener('scroll', par); scroller.removeEventListener('pointerdown', down); removeEventListener('pointermove', move); removeEventListener('pointerup', lift); removeEventListener('pointercancel', lift); shower.reset(); host.remove(); },
  };
}
window.PlanScene = Stage;
