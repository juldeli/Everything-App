// A one-thumb game for the wait while an app is written (20 Dec 2026, Julian: "make them play a game"): tap the ball to
// keep it up. No rules to read; it stops the moment the app is ready, because the screen moves on.
import { useEffect, useRef, useState } from 'react';
import { sfx } from '../lib/sound';

export function Keepy({ height, ink, acc }: { height: number; ink: string; acc: string }) {
  const cv = useRef<HTMLCanvasElement>(null);
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(0);
  const st = useRef({ x: 0.5, y: 0.3, vx: 0.12, vy: 0, r: 22, w: 300, h: height, score: 0 });
  useEffect(() => {
    const c = cv.current;
    if (!c) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const fit = () => {
      const w = c.clientWidth;
      st.current.w = w;
      st.current.h = height;
      c.width = w * dpr;
      c.height = height * dpr;
    };
    fit();
    let raf = 0;
    let last = performance.now();
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const tick = (now: number) => {
      const s = st.current;
      const dt = Math.min(0.033, (now - last) / 1000);
      last = now;
      const g = still ? 700 : 1100;
      s.vy += g * dt;
      s.y += (s.vy * dt) / s.h;
      s.x += s.vx * dt;
      if (s.x < s.r / s.w || s.x > 1 - s.r / s.w) s.vx = -s.vx;
      // The ceiling: a hard tap never sends it out of sight.
      if (s.y * s.h < s.r) {
        s.y = s.r / s.h;
        s.vy = Math.abs(s.vy) * 0.4;
      }
      if (s.y * s.h > s.h + s.r * 2) {
        // Dropped: back to the top, score starts again.
        s.y = 0.2;
        s.vy = 0;
        s.x = 0.5;
        if (s.score) setScore((s.score = 0));
      }
      const ctx = c.getContext('2d');
      if (ctx) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, s.w, s.h);
        ctx.fillStyle = ink;
        ctx.globalAlpha = 0.08;
        ctx.fillRect(0, s.h - 2, s.w, 2);
        ctx.globalAlpha = 1;
        ctx.beginPath();
        ctx.arc(s.x * s.w, s.y * s.h, s.r, 0, Math.PI * 2);
        ctx.fillStyle = acc;
        ctx.fill();
        ctx.strokeStyle = 'rgba(0,0,0,.25)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(s.x * s.w, s.y * s.h, s.r * 0.62, 0.4, Math.PI - 0.4);
        ctx.stroke();
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [height, ink, acc]);
  const tap = (e: React.PointerEvent) => {
    const s = st.current;
    const r = cv.current!.getBoundingClientRect();
    const px = e.clientX - r.left, py = e.clientY - r.top;
    const dx = px - s.x * s.w, dy = py - s.y * s.h;
    if (dx * dx + dy * dy > (s.r * 2.2) ** 2) return;
    s.vy = -560;
    s.vx = Math.max(-0.5, Math.min(0.5, -dx / s.w * 3 + (Math.random() - 0.5) * 0.2));
    s.score += 1;
    setScore(s.score);
    setBest((b) => Math.max(b, s.score));
    sfx('tap');
  };
  return (
    <div className="kp" style={{ height }}>
      <canvas ref={cv} className="kp-cv" onPointerDown={tap} aria-label="Tap the ball to keep it up" />
      <span className="kp-score">
        <b className="num">{score}</b>
        {best > 0 && <span>Best {best}</span>}
      </span>
      {score === 0 && <span className="kp-hint">Tap the ball to keep it up</span>}
    </div>
  );
}
