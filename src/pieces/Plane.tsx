// The paper plane that carries off what somebody sent us, once it has really arrived (25 December 2026; Julian: "a super nice everything app
// branded paper airplane send off animation"). An envelope with our seal folds itself into the plane, leaves at the right, comes back small and
// is gone, and "Sent" lands with the orange full stop of our name. The folding is Farfique's (src/moments, Lottie Simple License), played by
// lottie-web's light build; the springs are Motion's. With no connection it flies later, when the thing goes (lib/post.ts). A tap ends it.
import '../plane.css';
import type { AnimationItem } from 'lottie-web';
import { animate, spring } from 'motion';
import { useEffect, useRef, useState } from 'react';
import { haptic } from '../lib/native';
import { useFlight } from '../lib/post';
import { sendOff } from '../lib/sound';

type Play = { player: typeof import('lottie-web').default; data: unknown };
let got: Promise<Play | null> | null = null;
/** Fetched when a button that can send comes on the screen, so that it is there when it is needed. */
export const packPlane = (): Promise<Play | null> =>
  (got ||= Promise.all([import('lottie-web/build/player/lottie_light'), import('../moments/plane.json')]).then(
    ([a, b]) => ({ player: a.default, data: b.default }),
    () => ((got = null), null), // no plane then, only "Sent"
  ));

// Every time is in thousandths of a second from the moment it has arrived.
const T = { fold: 640, speed: 1.15, sent: 2120, dot: 2330, back: 3500, end: 3700 };
const CALM = { sent: 160, back: 1700, end: 1900 };
const settle = spring({ keyframes: [0, 1], bounce: 0, visualDuration: 0.3 });
const grow = spring({ keyframes: [0, 1], bounce: 0, visualDuration: 0.6 });
const pop = spring({ keyframes: [0, 1], bounce: 0.4, visualDuration: 0.3 });
const part = (t: number, a: number, b: number): number => Math.max(0, Math.min(1, (t - a) / (b - a)));
const sp = (g: { next: (t: number) => { value: number } }, t: number): number => (t <= 0 ? 0 : g.next(t).value);

function Flight({ say, onEnd }: { say: string; onEnd: () => void }) {
  const over = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const seal = useRef<HTMLDivElement>(null);
  const words = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLElement>(null);
  const end = useRef(onEnd);
  end.current = onEnd;
  useEffect(() => {
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let film: AnimationItem | null = null;
    let run: { stop: () => void } | null = null;
    let off = false;
    let folded = false;
    let landed = false;
    const at = (t: number) => {
      if (!over.current || !stage.current || !seal.current || !words.current || !dot.current) return;
      const [sent, back, last] = calm || !film ? [CALM.sent, CALM.back, CALM.end] : [T.sent, T.back, T.end];
      over.current.style.opacity = String(t < back ? part(t, 0, 160) : 1 - part(t, back, last));
      words.current.style.opacity = String(part(t, sent, sent + 200));
      if (film) {
        stage.current.style.opacity = String(part(t, 120, 260));
        stage.current.style.scale = String(0.6 + 0.12 * sp(settle, t - 120) + 0.28 * sp(grow, t - T.fold));
        seal.current.style.opacity = String(1 - part(t, T.fold - 110, T.fold));
        seal.current.style.scale = String(sp(pop, t - 260));
        film.goToAndStop(6 + Math.max(0, Math.min(53.9, ((t - T.fold) / 1000) * 30 * T.speed)), true);
        words.current.style.translate = `0 ${10 * (1 - sp(settle, t - sent))}px`;
        dot.current.style.scale = String(sp(pop, t - T.dot));
        if (!folded && t >= T.fold) (folded = true), sendOff(), void haptic('light');
        if (!landed && t >= T.dot) (landed = true), void haptic('tick');
      }
    };
    at(0);
    void (calm ? Promise.resolve(null) : Promise.race([packPlane(), new Promise<null>((r) => window.setTimeout(() => r(null), 2500))])).then((p) => {
      if (off || !stage.current) return;
      if (p) {
        film = p.player.loadAnimation({ container: stage.current, renderer: 'svg', autoplay: false, loop: false, animationData: structuredClone(p.data) });
        const open = () => stage.current?.querySelectorAll(':scope > svg [clip-path]').forEach((e) => e.removeAttribute('clip-path')); // it leaves at the edge of the screen, not of its square
        film.addEventListener('DOMLoaded', open);
        open();
      }
      const last = p ? T.end : CALM.end;
      const go = animate(0, last, { duration: last / 1000, ease: 'linear', onUpdate: at, onComplete: () => end.current() });
      run = go;
      if (over.current) over.current.style.pointerEvents = ''; // until it shows, a tap is for what is under it
    });
    return () => {
      off = true;
      run?.stop();
      film?.destroy();
    };
  }, []);
  return (
    <div className="pn" ref={over} style={{ pointerEvents: 'none' }} onClick={() => end.current()}>
      <div className="pn-st" ref={stage} aria-hidden="true">
        <div className="pn-seal" ref={seal}>
          <svg viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="50" />
            <path fill="#fff" transform="translate(-4 -4) scale(.1055)" d="M256.1 737.3V286.7h326.7v96.1H369v73.2h178.7v91H369v94.2h218.1v96.1Z" />
            <circle cx="70" cy="66.7" r="7" fill="#ff5a3c" />
          </svg>
        </div>
      </div>
      <div className="pn-w" ref={words} role="status">
        <b>
          Sent
          <i ref={dot} />
        </b>
        <p>{say}</p>
      </div>
    </div>
  );
}

export function PlaneHost() {
  const f = useFlight();
  const [up, setUp] = useState(f);
  useEffect(() => {
    if (f.n) setUp(f);
  }, [f]);
  return up.n ? <Flight key={up.n} say={up.say} onEnd={() => setUp({ n: 0, say: '' })} /> : null;
}
