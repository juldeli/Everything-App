// The family the paper plane belongs to (25 December 2026; Julian: "its shit like this that i want all over the place"): black lines, one part
// in our orange, each drawn and moved by a named person (src/moments, Lottie Simple License; design/motion-sources.md). A page that has bad
// news has one picture that plays once and then stands still; the shredder takes the whole screen when an app is removed. Played by the same
// player as the plane, fetched when it is first needed: without it the page is as it was, words only. Reduce Motion gets the last picture.
import '../plane.css';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { animate, spring } from 'motion';
import { haptic } from '../lib/native';

const FILES = {
  /** A page with nothing on it, or that asks for other words. */ pencil: { load: () => import('../moments/pencil.json'), from: 0, to: 13, fps: 24, wait: 300 },
  /** No connection. */ offline: { load: () => import('../moments/offline.json'), from: 0, to: 180, fps: 60, wait: 200 },
  /** Where you are, for a run. */ pin: { load: () => import('../moments/pin.json'), from: 0, to: 60, fps: 60, wait: 350 },
  /** An app is removed. */ shredder: { load: () => import('../moments/shredder.json'), from: 0, to: 88.9, fps: 40.5, wait: 300 },
};
export type Picture = keyof typeof FILES;
type Film = { goToAndStop: (at: number, frames: boolean) => void; destroy: () => void };
const calm = (): boolean => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

async function film(name: Picture, box: HTMLElement, gone: () => boolean): Promise<Film | null> {
  try {
    const [player, data] = await Promise.all([import('lottie-web/build/player/lottie_light'), FILES[name].load()]);
    if (gone()) return null;
    const a = player.default.loadAnimation({ container: box, renderer: 'svg', autoplay: false, loop: false, animationData: structuredClone((data as { default: unknown }).default) });
    return a;
  } catch {
    return null; // no picture then
  }
}

/** One picture above the words of a page: it plays once and stands still. Its room is kept, so nothing moves when it comes. */
export function Drawing({ name, size = 132 }: { name: Picture; size?: number }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let off = false;
    let f: Film | null = null;
    let run: { stop: () => void } | null = null;
    const { from, to, fps, wait } = FILES[name];
    if (box.current)
      void film(name, box.current, () => off).then((a) => {
        if (off || !a) return a?.destroy();
        f = a;
        if (calm()) return a.goToAndStop(to, true);
        a.goToAndStop(from, true);
        run = animate(from, to, { duration: (to - from) / fps, delay: wait / 1000, ease: 'linear', onUpdate: (n) => a.goToAndStop(n, true) });
      });
    return () => {
      off = true;
      run?.stop();
      f?.destroy();
    };
  }, [name]);
  return <div ref={box} className={`mo-pic mo-${name}`} style={{ width: size, height: size }} aria-hidden="true" />;
}

/* ---------- an app goes through the shredder ---------- */
let shreds = 0;
const subs = new Set<() => void>();
export const shred = (): void => {
  shreds++;
  subs.forEach((f) => f());
};
const settle = spring({ keyframes: [0, 1], bounce: 0, visualDuration: 0.3 });
const pop = spring({ keyframes: [0, 1], bounce: 0.4, visualDuration: 0.3 });
const part = (t: number, a: number, b: number): number => Math.max(0, Math.min(1, (t - a) / (b - a)));
const sp = (g: { next: (t: number) => { value: number } }, t: number): number => (t <= 0 ? 0 : g.next(t).value);
const T = { off: 2450, word: 2500, dot: 2720, back: 3300, end: 3500 };
const CALM = { off: 0, word: 100, dot: 100, back: 1500, end: 1700 };

function Shredded({ onEnd }: { onEnd: () => void }) {
  const over = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const words = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLElement>(null);
  const end = useRef(onEnd);
  end.current = onEnd;
  useEffect(() => {
    let off = false;
    let f: Film | null = null;
    let run: { stop: () => void } | null = null;
    let landed = false;
    const go = (a: Film | null) => {
      const still = calm() || !a;
      const t0 = still ? CALM : T;
      const { from, to, fps, wait } = FILES.shredder;
      if (over.current) over.current.style.pointerEvents = ''; // until it shows, a tap is for what is under it
      run = animate(0, t0.end, {
        duration: t0.end / 1000,
        ease: 'linear',
        onUpdate: (t) => {
          if (!over.current || !stage.current || !words.current || !dot.current) return;
          over.current.style.opacity = String(t < t0.back ? part(t, 0, 160) : 1 - part(t, t0.back, t0.end));
          stage.current.style.opacity = String(still ? 0 : part(t, 0, 200) * (1 - part(t, t0.off, t0.off + 200)));
          if (a && !still) a.goToAndStop(Math.max(from, Math.min(to, ((t - wait) / 1000) * fps)), true);
          words.current.style.opacity = String(part(t, t0.word, t0.word + 200));
          words.current.style.translate = still ? '' : `0 ${10 * (1 - sp(settle, t - t0.word))}px`;
          dot.current.style.scale = still ? '1' : String(sp(pop, t - t0.dot));
          if (!landed && t >= t0.dot) (landed = true), void haptic('tick');
        },
        onComplete: () => end.current(),
      });
    };
    if (calm() || !stage.current) go(null);
    else
      void Promise.race([film('shredder', stage.current, () => off), new Promise<null>((r) => window.setTimeout(() => r(null), 1200))]).then((a) => {
        if (off) return a?.destroy();
        f = a;
        go(a);
      });
    return () => {
      off = true;
      run?.stop();
      f?.destroy();
    };
  }, []);
  return (
    <div className="pn" ref={over} style={{ pointerEvents: 'none' }} onClick={() => end.current()}>
      <div className="mo-stage mo-shredder" ref={stage} aria-hidden="true" />
      <div className="pn-w" ref={words} role="status">
        <b>
          Removed
          <i ref={dot} />
        </b>
      </div>
    </div>
  );
}

export function ShredHost() {
  const n = useSyncExternalStore(
    (f) => (subs.add(f), () => void subs.delete(f)),
    () => shreds,
  );
  const [seen, setSeen] = useState(n);
  return n > seen ? <Shredded key={n} onEnd={() => setSeen(n)} /> : null;
}
