// The change from one app to the next: its cards, rows and buttons lift off, turn over and land as the next app's (Julian, 23 December 2026).
//
// It is Motion's shared layout move (motion.dev, `layoutId`; motion 15.0.3, MIT): the new thing starts on the box of the old one, both go to the
// new box together, stretched to one size all the way, and one gives way to the other half way. The boxes, how one is put over another, the
// mixing, the easing, the one-after-another and the player are Motion's own (calcBoxDelta, buildProjectionTransform, mixNumber, cubicBezier,
// stagger, animate). Two things are changed. Where Motion fades one into the other, half a turn does it here: each piece has two sides, so no
// word is ever upside down. And the moves are worked out beforehand and handed to the phone whole (Motion's small `animate`), where its layout
// moves are worked out frame by frame in our script. The timing is what Julian picked in the landing deck: 0.94 of a second, each piece 0.79 of
// it, the last one 0.15 after the first, slow at both ends. Nothing springs or bounces.
//
// A piece goes to the one most like it in size and place (`pairs`); what has no partner leaves, or comes in. Order, from the back: a wash of
// colour that runs down the window, the pieces, and the two apps themselves over them. The app that leaves fades out in the first moments, while
// its pieces still lie on it, and the next one fades in as its pieces come to rest: so the first and the last picture of the change are the apps as
// they stand. Only transform and opacity move, and everything is made ready while the app before it stands there.
import { buildProjectionTransform, calcBoxDelta, createBox, createDelta, cubicBezier, mixNumber, stagger } from 'motion';
import { animate } from 'motion/mini';
import { type Cut, type LandApp, loadApp, PAGE_H, PAGE_W, pic } from './apps';

export const LENGTH = 940;
export const MOST = 14; // pieces in the air at once
const EACH = 790; // how long one piece is on its way
const POSES = 16; // how many places on its way are worked out; the phone draws what is between them
const EASE: [number, number, number, number] = [0.65, 0, 0.35, 1]; // slow, quick, slow

export type Box = { w: number; h: number; from: number; to: number }; // the window, and how far down each app's page starts in it
type Spot = { x: number; y: number; w: number; h: number; r: number; at?: [number, number] }; // at: where it is on its sheet, when it is cut out
type Pair = [Spot | null, Spot | null];

/** The parts of an app that show in the window, on the screen's own scale; the biggest when there are too many. */
function spots(cuts: Cut[], box: Box, top: number, most: number): Spot[] {
  const k = box.w / PAGE_W;
  return cuts
    .map(([x, y, w, h, r, u, v]): Spot => ({ x: x * k, y: top + y * k, w: w * k, h: h * k, r: r * k, at: v === undefined ? undefined : [u * k, v * k] }))
    .filter((s) => s.y < box.h - 26)
    .sort((a, b) => b.w * b.h - a.w * a.h)
    .slice(0, most);
}

const mid = (s: Spot): [number, number] => [s.x + s.w / 2, s.y + s.h / 2];
/** How unlike two parts are: how far apart, and how much one has to stretch to be the other. */
const unlike = (a: Spot, b: Spot, box: Box): number => {
  const [[x, y], [u, v]] = [mid(a), mid(b)];
  return Math.hypot(x - u, y - v) / box.h + 0.55 * Math.abs(Math.log(a.w / b.w)) + 0.55 * Math.abs(Math.log(a.h / b.h));
};
/** Who becomes whom: the likest first, then any two that would both rather swap do. */
export function pairs(a: Spot[], b: Spot[], box: Box, most: number): Pair[] {
  const all = a.flatMap((s, i) => b.map((e, j) => [unlike(s, e, box), i, j] as const)).sort((x, y) => x[0] - y[0]);
  const to = new Map<number, number>();
  const taken = new Set<number>();
  for (const [far, i, j] of all) if (far < 2.1 && !to.has(i) && !taken.has(j)) (to.set(i, j), taken.add(j));
  for (let better = true, n = 0; better && n < 6; n++) {
    better = false;
    for (const [i, j] of to)
      for (const [p, q] of to)
        if (i < p && unlike(a[i], b[q], box) + unlike(a[p], b[j], box) < unlike(a[i], b[j], box) + unlike(a[p], b[q], box) - 0.01) {
          to.set(i, q);
          to.set(p, j);
          better = true;
          break;
        }
  }
  // The ones with no partner, the biggest first, as far as there is room for them: a small one left out simply fades with its app.
  const size = (p: Pair) => ((x) => x.w * x.h)((p[0] || p[1]) as Spot);
  const alone = [...a.filter((_, i) => !to.has(i)).map((s): Pair => [s, null]), ...b.filter((_, j) => !taken.has(j)).map((e): Pair => [null, e])].sort((p, q) => size(q) - size(p));
  return [...[...to].map(([i, j]): Pair => [a[i], b[j]]), ...alone.slice(0, Math.max(0, most - to.size))];
}

const soft = cubicBezier(0.42, 0, 0.58, 1);
const clamp = (x: number): number => (x < 0 ? 0 : x > 1 ? 1 : x);
const px = (v: number): string => `${v.toFixed(2)}px`;
type Pose = { z: number; rotate: number; rotateX: number; rotateY: number };

/** A part laid out on its own box, drawn on another one and turned: Motion's own transform for a layout move. */
function on(own: Spot, x: number, y: number, w: number, h: number, pose: Pose): string {
  const [from, to, delta] = [createBox(), createBox(), createDelta()];
  Object.assign(from.x, { min: own.x, max: own.x + own.w });
  Object.assign(from.y, { min: own.y, max: own.y + own.h });
  Object.assign(to.x, { min: x - w / 2, max: x + w / 2 });
  Object.assign(to.y, { min: y - h / 2, max: y + h / 2 });
  calcBoxDelta(delta, from, to);
  // Written out in full in every pose, or the phone would mix two transforms of different shapes.
  const same = buildProjectionTransform(delta, { x: 1, y: 1 }, { z: pose.z || 0.001, rotate: pose.rotate || 0.001, rotateX: pose.rotateX || 0.001, rotateY: pose.rotateY || 0.001 });
  return /scale\(/.test(same) ? same : `${same}scale(1, 1)`;
}

export type Way = {
  /** Gets everything ready for a change that is on its way, while nothing moves. */
  ready: (from: LandApp, to: LandApp, box: Box, most: number) => void;
  /** Plays it, and ends with the next app standing there. Calls `half` when the line under it should change too. Resolves to how many frames
   *  came late, out of how many. */
  play: (from: LandApp, to: LandApp, box: Box, most: number, half: () => void) => { done: Promise<[number, number] | null>; stop: () => void };
  /** Puts away what it drew. */
  clear: () => void;
};

export function shardsWay(win: HTMLElement, host: HTMLElement): Way {
  let live: ReturnType<typeof animate>[] = [];
  let apps: HTMLElement[] = [];
  let made = '';
  const name = (a: LandApp, b: LandApp, box: Box, most: number) => [a.key, b.key, box.w, box.h, box.from, box.to, most].join();

  /** One side of a piece: that part of the app's own picture (its first, or its last with every change to it on top). */
  function face(a: LandApp, last: boolean, s: Spot, top: number, k: number): HTMLElement {
    const e = document.createElement('i');
    const part = (n: number | string, x: number, y: number, w: number, h: number) => `url("${pic(a, n)}") ${px(x)} ${px(y)} / ${px(w * k)} ${px(h * k)} no-repeat`;
    const n = last && a.art && a.art.length > 1 ? 1 : 0;
    const layers = s.at && a.art ? [part(`art${n}`, -s.at[0], -s.at[1], a.art[n][0], a.art[n][1])] : (last ? a.pics : a.pics.slice(0, 1)).map(([x, y, w, h], i) => part(i, x * k - s.x, top + y * k - s.y, w, h)).reverse();
    e.style.cssText = `left:${px(s.x)};top:${px(s.y)};width:${px(s.w)};height:${px(s.h)};border-radius:${px(s.r)}`;
    e.style.background = layers.join(',');
    if (!s.at) e.className = 'is-card';
    return e;
  }

  function make(a: LandApp, b: LandApp, box: Box, most: number): void {
    clear();
    made = name(a, b, box, most);
    const k = box.w / PAGE_W;
    /** Handed to the phone, and held at its first moment. */
    const move = (el: Element, frames: { transform?: string[]; opacity?: number[] }, o: { duration?: number; delay?: number; ease?: 'linear' | 'easeIn' | 'easeOut' | typeof EASE; times?: number[] }) =>
      live.push(animate(el, frames, { duration: LENGTH / 1000, ease: 'linear', ...o, autoplay: false }));
    // The colour: a strip four windows long that runs down past this one, from this app's page through both colours to the next one's. It is
    // drawn small and stretched, so it costs the phone next to nothing.
    const wash = document.createElement('b');
    wash.style.background = `linear-gradient(${b.top}, ${b.foot} 25%, ${b.col} 41%, ${a.col} 59%, ${a.top} 75%, ${a.foot})`;
    host.append(wash);
    move(wash, { transform: [-3 * box.h, 0].map((y) => `translate3d(0,${px(y)},0) scale(${(box.w / 8).toFixed(3)},4)`) }, { ease: EASE, duration: 0.86, delay: 0.02 });

    const all = pairs(spots(a.last, box, box.from, most), spots(b.first, box, box.to, most), box, most);
    // What is highest goes first, so the change runs down the window with its colour.
    all.sort((p, q) => mid((p[0] || p[1]) as Spot)[1] - mid((q[0] || q[1]) as Spot)[1]);
    const next = stagger((LENGTH - EACH) / 1000 / Math.max(1, all.length - 1));
    const [cx, cy] = [box.w / 2, box.h * 0.45];
    all.forEach(([s, e], i) => {
      const side = i % 2 ? 1 : -1;
      const [x0, y0] = mid((s || e) as Spot);
      const delay = next(i, all.length);
      if (s && e) {
        const [x1, y1] = mid(e);
        const wide = Math.max(s.w, e.w) > Math.max(s.h, e.h) * 1.6; // a row turns over its long side; a card or a button like a page
        const from = 0.04 + ((i * 2) % 3) * 0.18; // they do not all stand on edge at the same moment
        const [front, rear]: [string[], string[]] = [[], []];
        for (let q = 0; q <= POSES; q++) {
          const m = q / POSES;
          const up = Math.sin(Math.PI * m);
          // Straight there, while everything together draws in and swings round the middle: one movement, not a scatter.
          const swing = 0.42 * up;
          const near = 1 - 0.13 * up;
          const [dx, dy] = [(mixNumber(x0, x1, m) - cx) * near, (mixNumber(y0, y1, m) - cy) * near];
          const x = cx + dx * Math.cos(swing) - dy * Math.sin(swing) + side * up * (8 + ((i * 7) % 5) * 7);
          const y = cy + dx * Math.sin(swing) + dy * Math.cos(swing);
          const size = 1 - 0.12 * up;
          const [w, h] = [mixNumber(s.w, e.w, m) * size, mixNumber(s.h, e.h, m) * size];
          const turn = side * 180 * soft(clamp((m - from) / 0.56));
          const pose = { z: up * (((i * 53) % 170) - 30), rotate: (swing * 180) / Math.PI + side * up * (4 + ((i * 31) % 13)), rotateX: wide ? turn : up * 18, rotateY: wide ? up * side * 16 : turn };
          front.push(on(s, x, y, w, h, pose));
          rear.push(on(e, x, y, w, h, wide ? { ...pose, rotateX: turn - side * 180 } : { ...pose, rotateY: turn - side * 180 }));
        }
        const [f, r] = [face(a, true, s, box.from, k), face(b, false, e, box.to, k)];
        wash.after(f, r); // the first ones over the later ones
        move(f, { transform: front }, { ease: EASE, duration: EACH / 1000, delay });
        move(r, { transform: rear }, { ease: EASE, duration: EACH / 1000, delay });
      } else {
        // One with no partner leaves by the side it is nearest to, or comes in from there.
        const one = (s || e) as Spot;
        const off = Math.atan2(y0 - cy, x0 - cx || side);
        const far = box.h * 0.8;
        const f = s ? face(a, true, s, box.from, k) : face(b, false, one, box.to, k);
        const way = [on(one, x0, y0, one.w, one.h, { z: 0, rotate: 0, rotateX: 0, rotateY: 0 }), on(one, x0 + Math.cos(off) * far, y0 + Math.sin(off) * far, one.w, one.h, { z: 120, rotate: side * 34, rotateX: side * 40, rotateY: 0 })];
        wash.after(f);
        move(f, { transform: s ? way : way.reverse(), opacity: s ? [1, 1, 0] : [0, 1, 1] }, { ease: s ? 'easeIn' : 'easeOut', duration: 0.52, delay: s ? delay : 0.27 + delay });
      }
    });
    // The apps themselves, over all of it.
    apps = [a, b].map((x) => win.querySelector(`[data-app="${x.key}"]`) as HTMLElement);
    move(apps[0], { opacity: [1, 0, 0] }, { times: [0, 0.07, 1] });
    move(apps[1], { opacity: [0, 0, 1] }, { times: [0, 0.93, 1] });
    host.classList.add('is-on');
  }

  function clear(): void {
    made = '';
    host.classList.remove('is-on');
    live.forEach((x) => x.cancel());
    live = [];
    apps.forEach((x) => (x.style.opacity = '')); // Motion leaves the end of a move on the thing it moved
    apps = [];
    host.textContent = '';
  }

  return {
    clear,
    ready: (a, b, box, most) => void Promise.all([loadApp(a), loadApp(b)]).then(() => host.isConnected && made === '' && make(a, b, box, most), () => undefined), // no signal: asked for again when it is time
    play(a, b, box, most, half) {
      let gone = false;
      let id = 0;
      let end = 0;
      let raf = 0;
      const done = Promise.all([loadApp(a), loadApp(b)]).then(async (): Promise<[number, number] | null> => {
        if (gone) return null;
        if (made !== name(a, b, box, most)) make(a, b, box, most);
        live.forEach((x) => x.play());
        id = window.setTimeout(half, LENGTH * 0.44);
        let [was, n, late] = [0, 0, 0];
        const count = (t: number) => {
          if (was) (n++, (late += t - was > 34 ? 1 : 0));
          was = t;
          raf = requestAnimationFrame(count);
        };
        raf = requestAnimationFrame(count);
        // Taken away in the middle, it never ends, and nobody is waiting for it. And should the phone lose one of the moves, the next app comes
        // all the same: the screen never stands still for good.
        await Promise.race([Promise.all(live.map((x) => x.finished)), new Promise((ok) => (end = window.setTimeout(ok, LENGTH + 600)))]);
        window.clearTimeout(end);
        if (gone) return null;
        cancelAnimationFrame(raf);
        return [late, n];
      });
      return {
        done,
        stop: () => {
          gone = true;
          window.clearTimeout(id);
          window.clearTimeout(end);
          cancelAnimationFrame(raf);
          clear();
        },
      };
    },
  };
}
