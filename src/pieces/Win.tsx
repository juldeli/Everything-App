// A goal is met, and it is worth the whole screen (25 December 2026). Their own number, large, in one of three looks that take turns:
//   ring   the marker's ring is drawn round it, on plain paper;
//   flood  the app's own colour spreads from where the number stands until it is the screen;
//   box    our box opens and the number comes up out of it.
// Nothing to press and nothing about reviews. It settles, stands still for two seconds, and `then` runs with it still there. A tap ends it, and then
// `then` does not run: they have gone on to something else.
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { animate, spring } from 'motion';
import { haptic } from '../lib/native';
import { type Film, type Picture, film, FILMS } from './Moment';

export const LOOKS = ['ring', 'flood', 'box'] as const;
export type Win = { look: (typeof LOOKS)[number]; /** What the app shows: "8,000". Empty: the word alone. */ num: string; name: string; colour: string; /** Where the number stands, in our own points. */ x: number; y: number; then?: () => void };
let now: { n: number; w: Win | null } = { n: 0, w: null };
const subs = new Set<() => void>();
export const win = (w: Win): void => {
  now = { n: now.n + 1, w };
  subs.forEach((f) => f());
};

const calm = (): boolean => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const part = (t: number, a: number, b: number): number => Math.max(0, Math.min(1, (t - a) / (b - a)));
const settle = spring({ keyframes: [0, 1], bounce: 0, visualDuration: 0.4 });
const pop = spring({ keyframes: [0, 1], bounce: 0.35, visualDuration: 0.45 });
const sp = (g: { next: (t: number) => { value: number } }, t: number): number => (t <= 0 ? 0 : g.next(t).value);
/** Black or white words, whichever reads better on this colour. */
export function inkOn(colour: string): string {
  const h = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(colour);
  const rgb = h ? h.slice(1).map((x) => parseInt(x, 16)) : (colour.match(/[\d.]+/g) || ['0', '0', '0']).slice(0, 3).map(Number);
  const [r, g, b] = rgb.map((v) => ((v /= 255), v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.2125 ? '#111111' : '#ffffff';
}

const FILM: Record<Win['look'], Picture | null> = { ring: 'marker', flood: null, box: 'box' };
/** When each part comes, and when all of it stands still. */
const AT = { ring: { num: 100, film: 500, word: 1300 }, flood: { num: 420, film: 0, word: 800 }, box: { num: 1250, film: 200, word: 1600 } };
const STILL = 2000; // Apple's own sample waits two seconds on the finished screen
const AFTER = 1600;

function Shown({ w, onEnd }: { w: Win; onEnd: () => void }) {
  const over = useRef<HTMLDivElement>(null);
  const ground = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const num = useRef<HTMLSpanElement>(null);
  const words = useRef<HTMLDivElement>(null);
  const end = useRef(onEnd);
  end.current = onEnd;
  useEffect(() => {
    let off = false;
    let f: Film | null = null;
    let run: { stop: () => void } | null = null;
    let said = false;
    let buzzed = false;
    const at = AT[w.look];
    const name = FILM[w.look];
    const go = (a: Film | null): void => {
      const still = calm();
      const word = still ? 0 : at.word;
      const done = word + 700 + STILL;
      const last = done + AFTER;
      const far = Math.hypot(Math.max(w.x, innerWidth - w.x), Math.max(w.y, innerHeight - w.y)) + 20;
      if (still && a && name) a.goToAndStop(FILMS[name].to, true);
      run = animate(0, last, {
        duration: last / 1000,
        ease: 'linear',
        onUpdate: (t) => {
          if (!over.current || !num.current || !words.current) return;
          over.current.style.opacity = String((w.look === 'flood' && !still ? 1 : part(t, 0, 180)) * (1 - part(t, last - 260, last)));
          if (w.look === 'flood' && ground.current && !still) ground.current.style.clipPath = `circle(${Math.max(0, far * sp(settle, t))}px at ${w.x}px ${w.y}px)`;
          if (a && name && !still) {
            const { from, to, fps } = FILMS[name];
            a.goToAndStop(Math.max(from, Math.min(to, from + ((t - at.film) / 1000) * fps)), true);
          }
          num.current.style.opacity = still ? '1' : String(part(t, at.num, at.num + 160));
          num.current.style.transform = still ? '' : w.look === 'box' ? `translateY(${70 * (1 - sp(pop, t - at.num))}px) scale(${0.5 + 0.5 * sp(pop, t - at.num)})` : `scale(${0.7 + 0.3 * sp(pop, t - at.num)})`;
          words.current.style.opacity = still ? '1' : String(part(t, word, word + 200));
          words.current.style.transform = still ? '' : `translateY(${12 * (1 - sp(settle, t - word))}px)`;
          if (!buzzed && t >= at.num) (buzzed = true), void haptic('light');
          if (!said && t >= done) (said = true), w.then?.();
        },
        onComplete: () => end.current(),
      });
    };
    if (!name || !stage.current) go(null);
    else
      void Promise.race([film(name, stage.current, () => off), new Promise<null>((r) => window.setTimeout(() => r(null), 1200))]).then((a) => {
        if (off) return a?.destroy();
        f = a;
        go(a);
      });
    return () => {
      off = true;
      run?.stop();
      f?.destroy();
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const flood = w.look === 'flood';
  return (
    <div className={`wn wn-${w.look}`} ref={over} onClick={() => end.current()} style={flood ? { ['--ink' as string]: inkOn(w.colour) } : undefined}>
      <div className="wn-g" ref={ground} style={flood ? { background: w.colour } : undefined} />
      <div className="wn-in">
        <div className="wn-top">
          <div className={`mo-stage wn-film mo-${FILM[w.look] || 'none'}`} ref={stage} aria-hidden="true" style={{ ['--ring' as string]: w.colour }} />
          <span className="wn-num" ref={num} style={{ fontSize: Math.min(112, 300 / (0.56 * Math.max(3, w.num.length))) }}>
            {w.num}
          </span>
        </div>
        <div className="wn-w" ref={words} role="status">
          <b>
            Goal met
            <i />
          </b>
          <p>{w.name}</p>
        </div>
      </div>
    </div>
  );
}

export function WinHost() {
  const m = useSyncExternalStore(
    (f) => (subs.add(f), () => void subs.delete(f)),
    () => now,
  );
  const [seen, setSeen] = useState(m.n);
  return m.w && m.n > seen ? <Shown key={m.n} w={m.w} onEnd={() => setSeen(m.n)} /> : null;
}
