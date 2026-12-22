// The apps on the landing screen (?land=1, 2 or 3, 22 December 2026): three that help, then one surprise. Each is a real one of ours,
// photographed while it is used (tools/land/shoot.py), with the line that says what it fixes for the person, a colour of its own and
// the thing it folds into. Only the first four of the twelve are here until Julian has picked a style.
import { CUTS, type Cut } from '../../lib/land-cuts';

/** The pictures are of a page this many points wide, and this many tall. */
export const PAGE_W = 350;
export const PAGE_H = 620;

export type LandApp = {
  key: string;
  /** What it fixes, in plain words. Never the app's name. */
  line: string;
  /** Its colour, and a deeper one for the shaded side. */
  col: string;
  deep: string;
  /** The thing it folds into, drawn in a square of 100 by 100, one line all the way round; how far it leans; and what is drawn on it. */
  shape: string;
  lean: number;
  marks: (c: CanvasRenderingContext2D) => void;
  /** When each next picture of it comes, in thousandths of a second from the moment it is open. */
  beats: number[];
  top: string;
  foot: string;
  taps: ([number, number] | null)[];
  first: Cut[];
  last: Cut[];
  body?: number[];
  n: number;
};

/** A shape from its corners, each with how round it is. */
const round = (p: [number, number, number][]): string =>
  p
    .map(([x, y, r], i) => {
      const a = p[(i + p.length - 1) % p.length];
      const b = p[(i + 1) % p.length];
      const to = ([u, v]: readonly number[]): string => {
        const l = Math.hypot(u - x, v - y) || 1;
        return `${(x + ((u - x) / l) * r).toFixed(2)} ${(y + ((v - y) / l) * r).toFixed(2)}`;
      };
      return `${i ? 'L' : 'M'}${to(a)}Q${x} ${y} ${to(b)}`;
    })
    .join('') + 'Z';

const DUMBBELL = round([
  [31, 43, 2], [69, 43, 2], [69, 16, 5], [84, 16, 5], [84, 29, 2], [95, 29, 4], [95, 43, 2], [101, 43, 2.5], [101, 57, 2.5], [95, 57, 2], [95, 71, 4], [84, 71, 2], [84, 84, 5], [69, 84, 5], [69, 57, 2],
  [31, 57, 2], [31, 84, 5], [16, 84, 5], [16, 71, 2], [5, 71, 4], [5, 57, 2], [-1, 57, 2.5], [-1, 43, 2.5], [5, 43, 2], [5, 29, 4], [16, 29, 2], [16, 16, 5], [31, 16, 5],
]);
const BUBBLE = round([[2, 12, 20], [98, 12, 20], [98, 76, 20], [48, 76, 6], [22, 97, 3], [25, 76, 5], [2, 76, 18]]);
const RECEIPT = round([[18, 2, 5], [82, 2, 5], [82, 97, 1], [74, 89, 1.5], [66, 97, 1.5], [58, 89, 1.5], [50, 97, 1.5], [42, 89, 1.5], [34, 97, 1.5], [26, 89, 1.5], [18, 97, 1]]);
// Curled up asleep: head and ears on the left, back over the top, tail round the front.
const CAT =
  'M8 33C8 28 11 27 14 30L22 38C27 36 35 36 40 38L48 30C51 27 54 28 54 33L55 41C66 34 85 36 94 50C102 63 99 80 88 85C82 88 70 88 58 88L22 88C10 88 3 80 3 70C3 66 4 61 6 57C5 50 7 42 8 33Z';

const lines = (c: CanvasRenderingContext2D, col: string, w: number, l: number[][]) => {
  c.strokeStyle = col;
  c.lineWidth = w;
  c.lineCap = 'round';
  for (const [x, y, u, v] of l) {
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(u, v);
    c.stroke();
  }
};
const smile = (c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) => {
  c.beginPath();
  c.moveTo(x - w, y);
  c.quadraticCurveTo(x, y + h * 2, x + w, y);
  c.stroke();
};

const own = (key: string) => ({ key, ...CUTS[key] });
export const APPS: readonly LandApp[] = [
  {
    ...own('workouts'),
    line: 'Know what you lifted last time',
    col: '#1c6fe3',
    deep: '#0d3f8f',
    shape: DUMBBELL,
    lean: -0.36,
    beats: [520, 1240],
    marks: (c) => lines(c, 'rgba(255,255,255,.55)', 3, [[21, 23, 21, 77], [74, 23, 74, 77], [36, 47.5, 64, 47.5]]),
  },
  {
    ...own('flashcards'),
    line: 'Get ready for your Spanish test',
    col: '#4a4dff',
    deep: '#2320a8',
    shape: BUBBLE,
    lean: 0.05,
    beats: [560, 1380],
    marks: (c) => {
      c.fillStyle = '#fff';
      c.font = '800 27px Inter, -apple-system, system-ui, sans-serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText('¡Hola!', 50, 45);
    },
  },
  {
    ...own('split'),
    line: 'See who owes what',
    col: '#0a8a62',
    deep: '#04523a',
    shape: RECEIPT,
    lean: 0.1,
    beats: [820],
    marks: (c) => {
      lines(c, 'rgba(255,255,255,.62)', 4, [[29, 19, 51, 19], [65, 19, 71, 19], [29, 33, 46, 33], [65, 33, 71, 33], [29, 47, 54, 47], [65, 47, 71, 47]]);
      c.fillStyle = '#fff';
      c.font = '800 19px Inter, -apple-system, system-ui, sans-serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText('£53', 50, 70);
    },
  },
  {
    ...own('cat'),
    line: 'A cat that naps while you work',
    col: '#f0a050',
    deep: '#b8641f',
    shape: CAT,
    lean: 0,
    beats: [560, 1560],
    marks: (c) => {
      c.strokeStyle = '#4a352d';
      c.lineWidth = 2.6;
      c.lineCap = 'round';
      smile(c, 21, 57, 4.5, 3);
      smile(c, 41, 57, 4.5, 3);
      c.lineWidth = 2;
      smile(c, 28.4, 65, 2.8, 2);
      smile(c, 33.6, 65, 2.8, 2);
      lines(c, 'rgba(190,104,36,.9)', 2, [[27, 41, 27, 45], [31, 40, 31, 46], [35, 41, 35, 45]]);
      lines(c, 'rgba(190,104,36,.9)', 4, [[66, 43, 67, 54], [77, 44, 77, 56], [87, 50, 86, 60]]);
      c.strokeStyle = 'rgba(190,104,36,.9)';
      c.lineWidth = 3;
      c.beginPath();
      c.moveTo(90, 79);
      c.quadraticCurveTo(70, 85, 54, 78);
      c.stroke();
    },
  },
];

export const pic = (a: LandApp, n: number): string => `${import.meta.env.BASE_URL}land/${a.key}-${n}.webp`;

// The pictures, kept once fetched: the change draws from them, and never starts before both of its two are here.
const kept = new Map<string, HTMLImageElement>();
export function load(src: string): Promise<HTMLImageElement> {
  const had = kept.get(src);
  if (had) return had.decode().then(() => had);
  const im = new Image();
  im.src = src;
  kept.set(src, im);
  return im.decode().then(
    () => im,
    (e) => {
      kept.delete(src); // no signal: asked for again next time
      throw e;
    },
  );
}

/** The size of the window the app is shown in, and how far down it starts (under the phone's own clock). */
export type Box = { w: number; h: number; top: number; round: number; dpr: number };

/** One picture of an app exactly as it stands on the screen, for a change to draw from. */
export function snap(im: HTMLImageElement, a: LandApp, b: Box, into: HTMLCanvasElement): HTMLCanvasElement {
  into.width = Math.round(b.w * b.dpr);
  into.height = Math.round(b.h * b.dpr);
  const c = into.getContext('2d');
  if (!c) return into;
  c.setTransform(b.dpr, 0, 0, b.dpr, 0, 0);
  c.fillStyle = a.foot;
  c.fillRect(0, 0, b.w, b.h);
  c.fillStyle = a.top;
  c.fillRect(0, 0, b.w, b.top + 1);
  c.imageSmoothingQuality = 'high';
  c.drawImage(im, 0, b.top, b.w, (b.w / PAGE_W) * PAGE_H);
  return into;
}

/** A way of changing from one app to the next. */
export type Way = {
  /** Gets everything ready for a change that is on its way, while nothing moves. */
  ready: (from: LandApp, to: LandApp, b: Box) => void;
  /** Draws the change from one app's last picture to the next one's first. Ends with the next app's first picture on the screen. Calls
   *  `half` when the line under it should change too. Resolves to how many frames came late, out of how many (null when not counted). */
  play: (from: LandApp, to: LandApp, b: Box, half: () => void) => { done: Promise<[number, number] | null>; stop: () => void };
  /** Puts away what it drew: the app itself is there again under it. */
  clear: () => void;
};
export const LENGTH = 940;

/** Runs `frame` from 0 to 1 over LENGTH, and counts the frames that came late. */
export function run(frame: (p: number) => void, half: () => void): { done: Promise<[number, number]>; stop: () => void } {
  let raf = 0;
  let over = false;
  let end: (r: [number, number]) => void = () => undefined;
  const done = new Promise<[number, number]>((ok) => (end = ok));
  let t0 = 0;
  let was = 0;
  let n = 0;
  let late = 0;
  const step = (t: number) => {
    if (!t0) t0 = t;
    else {
      n += 1;
      if (t - was > 34) late += 1;
    }
    was = t;
    const p = Math.min(1, (t - t0) / LENGTH);
    frame(p);
    if (p >= 0.46 && !over) {
      over = true;
      half();
    }
    if (p < 1) raf = requestAnimationFrame(step);
    else end([late, n]);
  };
  raf = requestAnimationFrame(step);
  return { done, stop: () => cancelAnimationFrame(raf) };
}

/** A way that is drawn on a canvas: `ready` gives the frame to draw, for any moment from 0 to 1. */
export function drawn(cv: HTMLCanvasElement, ready: (a: LandApp, b: LandApp, box: Box) => Promise<((p: number) => void) | null>): Way {
  return {
    ready: (a, b, box) => void ready(a, b, box).catch(() => undefined), // no signal: asked for again when it is time
    play(a, b, box, half) {
      let stop = () => undefined as void;
      let gone = false;
      const done = ready(a, b, box).then((frame) => {
        if (gone || !frame) return null;
        frame(0);
        cv.classList.add('is-on');
        const r = run(frame, half);
        stop = r.stop;
        return r.done;
      });
      return { done, stop: () => ((gone = true), stop()) };
    },
    clear: () => cv.classList.remove('is-on'),
  };
}

export const clamp = (x: number): number => (x < 0 ? 0 : x > 1 ? 1 : x);
export const smooth = (a: number, b: number, x: number): number => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
