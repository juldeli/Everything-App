// The family the paper plane belongs to (25 December 2026; Julian: "its shit like this that i want all over the place"): black lines, one part
// in our orange, each drawn and moved by a named person (src/moments, Lottie Simple License; design/motion-sources.md). A page that has bad
// news has one picture that plays once and then stands still; the shredder takes the whole screen when an app is removed. Played by the same
// player as the plane, fetched when it is first needed: without it the page is as it was, words only. Reduce Motion gets the last picture.
import '../plane.css';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { animate, spring } from 'motion';
import { haptic } from '../lib/native';

export const FILMS = {
  /** A page with nothing on it, or that asks for other words. */ pencil: { load: () => import('../moments/pencil.json'), from: 0, to: 13, fps: 24, wait: 300 },
  /** No connection. */ offline: { load: () => import('../moments/offline.json'), from: 0, to: 180, fps: 60, wait: 200 },
  /** Where you are, for a run. */ pin: { load: () => import('../moments/pin.json'), from: 0, to: 60, fps: 60, wait: 350 },
  /** An app is removed. */ shredder: { load: () => import('../moments/shredder.json'), from: 0, to: 88.9, fps: 40.5, wait: 300 },
  /** Something long is written: a journal page, a note. */ notes: { load: () => import('../moments/notes.json'), from: 0, to: 79, fps: 52, wait: 200 },
  /** Something opens: a plan. */ lock: { load: () => import('../moments/lock.json'), from: 40, to: 90, fps: 45, wait: 200 },
  /** A goal is met: a ring drawn round the number. */ marker: { load: () => import('../moments/marker.json'), from: 22, to: 59.9, fps: 40.5, wait: 0 },
  /** A wait of more than a second. */ hourglass: { load: () => import('../moments/hourglass.json'), from: 0, to: 59.9, fps: 37.5, wait: 0 },
  /** An app is ready (pieces/Uncover.tsx opens it). */ box: { load: () => import('../moments/box.json'), from: 22, to: 67.9, fps: 25, wait: 0 },
};
export type Picture = keyof typeof FILMS;
export type Film = { goToAndStop: (at: number, frames: boolean) => void; destroy: () => void };
const calm = (): boolean => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export async function film(name: Picture, box: HTMLElement, gone: () => boolean): Promise<Film | null> {
  try {
    const [player, data] = await Promise.all([import('lottie-web/build/player/lottie_light'), FILMS[name].load()]);
    if (gone()) return null;
    const a = player.default.loadAnimation({ container: box, renderer: 'svg', autoplay: false, loop: false, animationData: structuredClone((data as { default: unknown }).default) });
    box.setAttribute('aria-hidden', 'true'); // the words beside it say it: VoiceOver met two pictures with no name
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
    const { from, to, fps, wait } = FILMS[name];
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

/* ---------- the hourglass, beside the words of a wait ---------- */
/** It turns for as long as it is there. Reduce Motion: it stands still. */
export function Hourglass({ size = 40 }: { size?: number }) {
  const box = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    let off = false;
    let f: Film | null = null;
    let run: { stop: () => void } | null = null;
    const { from, to, fps } = FILMS.hourglass;
    if (box.current)
      void film('hourglass', box.current, () => off).then((a) => {
        if (off || !a) return a?.destroy();
        f = a;
        a.goToAndStop(from, true);
        if (!calm()) run = animate(from, to, { duration: (to - from) / fps, ease: 'linear', repeat: Infinity, onUpdate: (n) => a.goToAndStop(n, true) });
      });
    return () => {
      off = true;
      run?.stop();
      f?.destroy();
    };
  }, []);
  return <span ref={box} className="mo-pic mo-hourglass" style={{ width: size, height: size }} aria-hidden="true" />;
}

/* ---------- a goal is met: a marker rings the number, in the app's own colour ---------- */
export type Ring = { n: number; /** The middle of what it goes round, and how wide the ring's square is, in our own points. */ x: number; y: number; size: number; colour: string };
/** Where the ring goes round something this large, or null where there is no room for one. The drawing's own ring is .874 by .458 of its square. */
export function ringRound(r: { x: number; y: number; w: number; h: number }, room: number): { x: number; y: number; size: number } | null {
  const size = Math.min(Math.max((1.5 * r.w) / 0.874, (1.6 * r.h) / 0.458), (room - 16) / 0.874);
  if (size * 0.874 < r.w * 1.12 || size * 0.458 < r.h * 1.05) return null;
  const half = (size * 0.874) / 2;
  return { x: Math.max(half + 6, Math.min(room - half - 6, r.x + r.w / 2)), y: r.y + r.h / 2, size };
}
export function Marker({ ring, onEnd }: { ring: Ring; onEnd: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  const end = useRef(onEnd);
  end.current = onEnd;
  useEffect(() => {
    let off = false;
    let f: Film | null = null;
    let run: { stop: () => void } | null = null;
    const { from, to, fps } = FILMS.marker;
    const drawn = ((to - from) / fps) * 1000;
    const last = drawn + 1500;
    if (box.current)
      void film('marker', box.current, () => off).then((a) => {
        if (off) return a?.destroy();
        if (!a) return end.current();
        f = a;
        void haptic('heavy'); // a goal met is the most there is to feel (UI.feel in the kit)
        a.goToAndStop(calm() ? to : from, true);
        run = animate(0, last, {
          duration: last / 1000,
          ease: 'linear',
          onUpdate: (t) => {
            if (!calm()) a.goToAndStop(from + Math.min(1, t / drawn) * (to - from), true);
            if (box.current) box.current.style.opacity = String(1 - part(t, last - 300, last));
          },
          onComplete: () => end.current(),
        });
      });
    return () => {
      off = true;
      run?.stop();
      f?.destroy();
    };
  }, []);
  return <div ref={box} className="mo-ring" style={{ left: ring.x, top: ring.y, width: ring.size, height: ring.size, ['--ring' as string]: ring.colour }} aria-hidden="true" />;
}

/* ---------- the ones that take the whole screen: a picture, one word and our full stop ---------- */
/** `off`: when the picture goes, for the one whose word takes its place. */
type Scene = { film: Picture; word: string; at: { off?: number; word: number; dot: number; back: number; end: number } };
const SCENES = {
  removed: { film: 'shredder', word: 'Removed', at: { off: 2450, word: 2500, dot: 2720, back: 3300, end: 3500 } },
  saved: { film: 'notes', word: 'Saved', at: { word: 1500, dot: 1720, back: 2500, end: 2700 } },
  unlocked: { film: 'lock', word: 'Unlocked', at: { word: 1100, dot: 1320, back: 2300, end: 2500 } },
} satisfies Record<string, Scene>;
let now: { n: number; what: keyof typeof SCENES; say: string } = { n: 0, what: 'removed', say: '' };
const subs = new Set<() => void>();
/** One of them, now. `say`: a line under the word. */
export const moment = (what: keyof typeof SCENES, say = ''): void => {
  now = { n: now.n + 1, what, say };
  subs.forEach((f) => f());
};
export const shred = (): void => moment('removed');
const settle = spring({ keyframes: [0, 1], bounce: 0, visualDuration: 0.3 });
const pop = spring({ keyframes: [0, 1], bounce: 0.4, visualDuration: 0.3 });
const part = (t: number, a: number, b: number): number => Math.max(0, Math.min(1, (t - a) / (b - a)));
const sp = (g: { next: (t: number) => { value: number } }, t: number): number => (t <= 0 ? 0 : g.next(t).value);
const CALM = { word: 100, dot: 100, back: 1500, end: 1700 };

function Shown({ what, say, onEnd }: { what: keyof typeof SCENES; say: string; onEnd: () => void }) {
  const over = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const words = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLElement>(null);
  const end = useRef(onEnd);
  end.current = onEnd;
  const scene: Scene = SCENES[what];
  useEffect(() => {
    let off = false;
    let f: Film | null = null;
    let run: { stop: () => void } | null = null;
    let landed = false;
    const stays = !scene.at.off;
    const go = (a: Film | null) => {
      const still = calm() || !a;
      const t0 = still ? CALM : scene.at;
      const { from, to, fps, wait } = FILMS[scene.film];
      if (over.current) over.current.style.pointerEvents = ''; // until it shows, a tap is for what is under it
      if (a && still) a.goToAndStop(to, true);
      run = animate(0, t0.end, {
        duration: t0.end / 1000,
        ease: 'linear',
        onUpdate: (t) => {
          if (!over.current || !stage.current || !words.current || !dot.current) return;
          over.current.style.opacity = String(t < t0.back ? part(t, 0, 160) : 1 - part(t, t0.back, t0.end));
          stage.current.style.opacity = String(!a || (still && !stays) ? 0 : part(t, 0, 200) * (scene.at.off ? 1 - part(t, scene.at.off, scene.at.off + 200) : 1));
          if (a && !still) a.goToAndStop(Math.max(from, Math.min(to, from + ((t - wait) / 1000) * fps)), true);
          words.current.style.opacity = String(part(t, t0.word, t0.word + 200));
          words.current.style.translate = still ? '' : `0 ${10 * (1 - sp(settle, t - t0.word))}px`;
          dot.current.style.scale = still ? '1' : String(sp(pop, t - t0.dot));
          if (!landed && t >= t0.dot) (landed = true), void haptic('tick');
        },
        onComplete: () => end.current(),
      });
    };
    if (!stage.current || (calm() && !stays)) go(null);
    else
      void Promise.race([film(scene.film, stage.current, () => off), new Promise<null>((r) => window.setTimeout(() => r(null), 1200))]).then((a) => {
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
  return (
    <div className={`pn mo-is-${what}`} ref={over} style={{ pointerEvents: 'none' }} onClick={() => end.current()}>
      <div className={`mo-stage mo-${scene.film}`} ref={stage} aria-hidden="true" />
      <div className="pn-w" ref={words} role="status">
        <b>
          {scene.word}
          <i ref={dot} />
        </b>
        {say && <p>{say}</p>}
      </div>
    </div>
  );
}

export function MomentHost() {
  const m = useSyncExternalStore(
    (f) => (subs.add(f), () => void subs.delete(f)),
    () => now,
  );
  const [seen, setSeen] = useState(m.n);
  return m.n > seen ? <Shown key={m.n} what={m.what} say={m.say} onEnd={() => setSeen(m.n)} /> : null;
}
