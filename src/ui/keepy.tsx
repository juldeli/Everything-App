// A one-thumb game for the wait while an app is written (20 Dec 2026, Julian: "make them play a game"; then, picking C:
// "make sure the game is engaging enough but still simple"). Tap the ball to keep it up. Each tap scores, the ball gets a
// little livelier as the score climbs, and a star now and then is worth 3 if the ball flies through it. The best score is
// kept on the phone. No rules to read; it stops the moment the app is ready, because the screen moves on.
//
// Every tap plays, wherever it lands (23 December 2026, Julian on his iPhone: "I'm tapping, and it's not going"). It took only a tap near
// the ball, measured from where the ball is when the finger lands and not from where it was seen, and none for most of a second after a
// drop. Now a tap anywhere sends the ball up, further the nearer it is, and a tap after a drop starts again. tests/keepy.py.
//
// With ?feel=wait (order H, 22 December 2026) the floor is the line of how far the app has come, and the ball sits on it: it rolls on
// when more has been written and stands still when nothing has. A tap on it is the same game, and a dropped ball rolls back to its place.
import { useEffect, useRef, useState } from 'react';
import { NATIVE } from '../config';
import { sfx } from '../lib/sound';

type Bit = { x: number; y: number; vx: number; vy: number; life: number; c: string };
type Pop = { x: number; y: number; t: number; text: string };

/** How far the app has come (0 to 1). `end`: all of it is here. `quiet`: a wait too short for a game, so nothing asks for a tap. `over`: the
 *  app is ready, and the ball goes to the end of the line wherever it was. */
export type Line = { at: number; end?: boolean; quiet?: boolean; over?: boolean };
/** Where the ball is on the screen, for what comes after the wait (Reveal in screens/ToolHost.tsx), and the line it is on. */
export type BallAt = { x: number; y: number; r: number; turn: number; line: { x: number; y: number; w: number } | null };

/** The curve of things that travel and stop (.32, .72, 0, 1), for what is drawn by hand. */
const settle = (k: number): number => {
  if (k <= 0 || k >= 1) return k <= 0 ? 0 : 1;
  let a = 0, b = 1, t = k;
  for (let i = 0; i < 24; i++) {
    t = (a + b) / 2;
    if (3 * (1 - t) * (1 - t) * t * 0.32 + t * t * t < k) a = t;
    else b = t;
  }
  return 3 * (1 - t) * (1 - t) * t * 0.72 + 3 * (1 - t) * t * t + t * t * t;
};

/** The ball, round the point the drawing is at, with light on it. `turn` is how far it has rolled: the line round it turns, the light stays. */
export function drawBall(ctx: CanvasRenderingContext2D, r: number, acc: string, turn = 0): void {
  const grad = ctx.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.1, 0, 0, r);
  grad.addColorStop(0, '#ffffff');
  grad.addColorStop(0.18, acc);
  grad.addColorStop(1, acc);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 0.22;
  ctx.strokeStyle = '#000';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.98, 0, Math.PI * 2);
  ctx.stroke();
  if (turn) ctx.rotate(turn);
  ctx.beginPath();
  ctx.moveTo(-r * 0.95, 0);
  ctx.quadraticCurveTo(0, r * 0.45, r * 0.95, 0);
  ctx.stroke();
}

const THICK = 4; // the line
const STEP = 0.02; // the ball rolls on once this much more of the app is here, so each roll is seen and none is a creep
const BEST = 'keepy-best';
/** The line, from its left end to `to`, its ends rounded. */
const bar = (ctx: CanvasRenderingContext2D, y: number, to: number, colour: string) => {
  ctx.strokeStyle = colour;
  ctx.lineWidth = THICK;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(THICK / 2, y + THICK / 2);
  ctx.lineTo(Math.max(THICK / 2 + 0.01, to - THICK / 2), y + THICK / 2);
  ctx.stroke();
  ctx.lineCap = 'butt';
};
const readBest = () => {
  try {
    return Number(localStorage.getItem(BEST)) || 0;
  } catch {
    return 0;
  }
};

export function Keepy({ ink, acc, line, ball }: { ink: string; acc: string; line?: Line; ball?: { current: (() => BallAt) | null } }) {
  const box = useRef<HTMLDivElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(readBest);
  const [bump, setBump] = useState(0);
  const [note, setNote] = useState('');
  const st = useRef({
    x: 0.5, y: 0.35, vx: 0, vy: 0, r: 24, w: 320, h: 180, score: 0, squash: 0, down: 0, started: false,
    trail: [] as { x: number; y: number }[], bits: [] as Bit[], pops: [] as Pop[], star: null as null | { x: number; y: number; t: number },
    // On the line: how far along it the ball belongs, how far it is coloured, how far the ball has turned, a roll under way, and how long
    // a word about a drop stays.
    at: -1, full: 0, turn: 0, roll: null as null | { x: number; y: number; to: number; t: number; ms: number }, said: 0,
  });
  const on = useRef(line);
  on.current = line;
  useEffect(() => {
    if (!ball) return;
    ball.current = () => {
      const s = st.current;
      const b = (box.current as HTMLDivElement).getBoundingClientRect();
      return { x: b.left + s.x * s.w, y: b.top + s.y * s.h, r: s.r, turn: s.turn, line: on.current ? { x: b.left, y: b.top + s.h - 10, w: s.w } : null };
    };
    return () => void (ball.current = null);
  }, [ball]);
  useEffect(() => {
    const c = cv.current;
    const b = box.current;
    if (!c || !b) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const fit = () => {
      const s = st.current;
      s.w = b.clientWidth;
      s.h = b.clientHeight;
      s.r = Math.max(18, Math.min(28, s.h * 0.13));
      c.width = s.w * dpr;
      c.height = s.h * dpr;
    };
    fit();
    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(fit) : null;
    ro?.observe(b);
    let raf = 0;
    let last = performance.now();
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    // Its place on the line, for a share of the way: the ball touches neither end's edge.
    const place = (at: number): number => (st.current.r + at * (st.current.w - 2 * st.current.r)) / st.current.w;
    const rollTo = (at: number, ms: number) => {
      const s = st.current;
      s.at = at;
      s.roll = calm ? null : { x: s.x, y: s.y, to: place(at), t: 0, ms };
    };
    const tick = (now: number) => {
      const s = st.current;
      const gone = now - last;
      const dt = Math.min(0.033, gone / 1000);
      last = now;
      const floorY = s.h - 10;
      const L = NATIVE ? undefined : on.current; // written so that the iPhone app holds none of the line while it is on trial
      if (L) {
        const at = Math.max(0, Math.min(1, L.at));
        const more = at - s.at >= STEP || at < s.at || (!!L.end && at !== s.at);
        if (s.at < 0) (s.at = at), (s.x = s.full = place(at)); // there as the screen opens: nothing has happened yet
        else if (s.started && L.over) (s.started = false), rollTo(at, 400);
        else if (more && s.started) s.at = at; // in play: the line goes on, and the ball comes back to its new place
        else if (more) rollTo(at, L.end ? 500 : 800);
        if (s.said > 0 && (s.said -= gone) <= 0) setNote('');
        if (s.started) s.full += (place(s.at) - s.full) * (calm ? 1 : Math.min(1, gone / 160));
        else {
          const was = s.x;
          s.y = (floorY - s.r) / s.h;
          if (s.roll) {
            const k = Math.min(1, (s.roll.t += gone) / s.roll.ms);
            s.x = s.roll.x + (s.roll.to - s.roll.x) * settle(k);
            s.y = s.roll.y + (s.y - s.roll.y) * Math.min(1, (k * 2) ** 2); // from the air, when it was in play as the app came in
            if (k >= 1) s.roll = null;
          } else s.x = place(s.at);
          s.turn += ((s.x - was) * s.w) / s.r;
          s.full = Math.min(place(s.at), Math.max(s.full, s.x)); // a ball that was dropped somewhere else rolls home over it
        }
      }
      if (s.started && s.down <= 0) {
        // Livelier as the score climbs, never unfair.
        const g = 900 + Math.min(s.score, 40) * 14;
        s.vy += g * dt;
        s.y += (s.vy * dt) / s.h;
        s.x += (s.vx * dt) / s.w;
        if (s.x * s.w < s.r) (s.x = s.r / s.w), (s.vx = Math.abs(s.vx) * 0.9);
        if (s.x * s.w > s.w - s.r) (s.x = 1 - s.r / s.w), (s.vx = -Math.abs(s.vx) * 0.9);
        if (s.y * s.h < s.r) (s.y = s.r / s.h), (s.vy = Math.max(0, s.vy)); // it stops at the top and falls: thrown back down, a tap up there sent it the wrong way
        if (s.y * s.h > floorY - s.r && s.vy > 0) {
          // Dropped: a small bounce on the floor, then a fresh ball after a moment.
          s.y = (floorY - s.r) / s.h;
          if (s.score) {
            setNote(`Dropped at ${s.score}`);
            sfx('back');
          }
          s.score = 0;
          setScore(0);
          s.down = 0.9;
          s.vy = 0;
          s.vx = 0;
          s.star = null;
          if (L) {
            s.down = 0;
            s.started = false;
            s.said = 900;
            rollTo(s.at, 400);
          }
        }
        // A star now and then: through it is worth 3.
        if (!s.star && s.score >= 3 && Math.random() < dt * 0.35) s.star = { x: 0.2 + Math.random() * 0.6, y: 0.18 + Math.random() * 0.3, t: 0 };
        if (s.star) {
          s.star.t += dt;
          const dx = (s.x - s.star.x) * s.w, dy = (s.y - s.star.y) * s.h;
          if (dx * dx + dy * dy < (s.r + 14) ** 2) {
            s.score += 3;
            setScore(s.score);
            setBest((v) => Math.max(v, s.score));
            setBump((v) => v + 1);
            s.pops.push({ x: s.star.x * s.w, y: s.star.y * s.h, t: 0, text: '+3' });
            if (!calm) for (let i = 0; i < 14; i++) s.bits.push({ x: s.star.x * s.w, y: s.star.y * s.h, vx: Math.cos(i) * 160, vy: Math.sin(i) * 160, life: 0.6, c: '#ffcc33' });
            s.star = null;
            sfx('pick');
          } else if (s.star.t > 6) s.star = null;
        }
      } else if (L) {
        // on the line, above
      } else if (!s.started && s.down <= 0) {
        s.y = 0.32 + Math.sin(now / 420) * 0.025; // waiting for the first tap, it bobs
      } else if (s.down > 0) {
        s.down -= dt;
        if (s.down <= 0) {
          s.x = 0.5;
          s.y = 0.3;
          s.started = false;
          setNote('');
        }
      }
      s.squash = Math.max(0, s.squash - dt * 6);
      s.trail.unshift({ x: s.x * s.w, y: s.y * s.h });
      s.trail.length = Math.min(s.trail.length, 6);
      for (const p of s.bits) (p.x += p.vx * dt), (p.y += p.vy * dt), (p.vy += 500 * dt), (p.life -= dt);
      s.bits = s.bits.filter((p) => p.life > 0);
      for (const p of s.pops) (p.t += dt), (p.y -= 40 * dt);
      s.pops = s.pops.filter((p) => p.t < 0.8);

      const ctx = c.getContext('2d');
      if (ctx) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, s.w, s.h);
        const bx = s.x * s.w, by = s.y * s.h;
        // The floor and the ball's shadow on it, smaller the higher it flies.
        ctx.globalAlpha = 0.14;
        ctx.fillStyle = ink;
        if (L) bar(ctx, floorY, s.w, ink);
        else ctx.fillRect(0, floorY, s.w, 2);
        const lift = Math.max(0, Math.min(1, (floorY - by) / s.h));
        if (!L || s.started) {
          ctx.globalAlpha = 0.18 * (1 - lift * 0.7);
          ctx.beginPath();
          ctx.ellipse(bx, floorY - 1, s.r * (1.1 - lift * 0.5), s.r * 0.22, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        if (L) {
          // In their colour as far as the ball's place; all the way when the ball is at the end.
          const x = s.full * s.w;
          ctx.globalAlpha = 1;
          bar(ctx, floorY, x + s.r * Math.max(0, Math.min(1, (x - s.w + 2 * s.r) / s.r)), acc);
        }
        // The trail.
        if (!calm && s.started)
          s.trail.forEach((t, i) => {
            ctx.globalAlpha = 0.12 * (1 - i / s.trail.length);
            ctx.fillStyle = acc;
            ctx.beginPath();
            ctx.arc(t.x, t.y, s.r * (1 - i * 0.08), 0, Math.PI * 2);
            ctx.fill();
          });
        // The star.
        if (s.star) {
          const sx = s.star.x * s.w, sy = s.star.y * s.h, k = 1 + Math.sin(s.star.t * 6) * 0.08;
          ctx.globalAlpha = Math.min(1, s.star.t * 3, (6 - s.star.t) * 2);
          ctx.fillStyle = '#ffcc33';
          ctx.beginPath();
          for (let i = 0; i < 10; i++) {
            const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = (i % 2 ? 6 : 14) * k;
            ctx.lineTo(sx + Math.cos(a) * rr, sy + Math.sin(a) * rr);
          }
          ctx.closePath();
          ctx.fill();
        }
        // The ball, with light on it and a squash when it is hit.
        ctx.globalAlpha = 1;
        ctx.save();
        ctx.translate(bx, by);
        ctx.scale(1 + s.squash * 0.18, 1 - s.squash * 0.18);
        drawBall(ctx, s.r, acc, s.turn);
        ctx.restore();
        // Sparks and the +1s.
        for (const p of s.bits) {
          ctx.globalAlpha = Math.max(0, p.life / 0.6);
          ctx.fillStyle = p.c;
          ctx.beginPath();
          ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.font = '700 18px -apple-system, system-ui, sans-serif';
        ctx.textAlign = 'center';
        for (const p of s.pops) {
          ctx.globalAlpha = 1 - p.t / 0.8;
          ctx.fillStyle = ink;
          ctx.fillText(p.text, p.x, p.y);
        }
        ctx.globalAlpha = 1;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      ro?.disconnect();
    };
  }, [ink, acc]);
  useEffect(() => {
    try {
      if (best) localStorage.setItem(BEST, String(best));
    } catch {
      /* fine */
    }
  }, [best]);
  const tap = (e: React.PointerEvent) => {
    const s = st.current;
    // The app is ready and the ball is on its way to the end of the line, where the next screen takes it from: a tap is felt, and it rolls on.
    if (!NATIVE && on.current?.over) return void (s.squash = 1);
    const r = cv.current!.getBoundingClientRect();
    const bx = s.x * s.w, by = s.y * s.h;
    const dx = e.clientX - r.left - bx, dy = e.clientY - r.top - by;
    // All of it on the ball or near it, and still well over half from the far corner.
    const near = s.r * 2.6;
    const lift = 1 - 0.4 * Math.min(1, Math.max(0, Math.hypot(dx, dy) - near) / Math.max(1, Math.hypot(s.w, s.h) - near));
    s.down = 0; // dropped a moment ago: this tap starts again, from where it lies
    s.started = true;
    s.vy = -(540 + Math.min(s.score, 40) * 6) * lift;
    s.vx = Math.max(-260, Math.min(260, -dx * 6 + (Math.random() - 0.5) * 60)) * lift;
    s.squash = 1;
    s.score += 1;
    s.pops.push({ x: bx, y: Math.max(22, by - s.r - 8), t: 0, text: '+1' }); // seen when the ball is at the top too
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
      for (let i = 0; i < 8; i++) s.bits.push({ x: bx, y: by + s.r * 0.6, vx: (Math.random() - 0.5) * 220, vy: 60 + Math.random() * 120, life: 0.45, c: acc });
    setScore(s.score);
    setBest((v) => Math.max(v, s.score));
    setBump((v) => v + 1);
    setNote(s.score % 10 === 0 ? `${s.score} in a row` : '');
    sfx('tap');
  };
  return (
    <div ref={box} className="kp" onPointerDown={tap} style={{ ['--kp-ink' as string]: ink } as React.CSSProperties}>
      <canvas ref={cv} className="kp-cv" aria-label="Tap the ball to keep it up" />
      {!line?.quiet && (
        <span className="kp-score">
          <b key={bump} className="num">
            {score}
          </b>
          {best > 0 && <span>Best {best}</span>}
        </span>
      )}
      {!line?.quiet && (note || score === 0) && <span className="kp-hint">{note || 'Tap the ball to keep it up'}</span>}
    </div>
  );
}
