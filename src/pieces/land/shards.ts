// Style 3, shards: the app's own cards, rows and buttons lift off, spin round each other and land as the next app's. Each flying piece
// has two sides: what it was on the front, what it becomes on the back, so half a turn too many is what makes it the new one. The phone
// moves them by itself once they are off (its compositor, not our script), which is why this is the lightest of the three.
import { type Cut } from '../../lib/land-cuts';
import { type Box, LENGTH, type LandApp, load, PAGE_H, PAGE_W, pic, type Way } from './apps';

const STEPS = 14;
const MOST = 14; // pieces in the air at once

type Spot = { x: number; y: number; w: number; h: number; r: number };
/** The parts of an app that show in the window, on the screen's own scale. */
function spots(cuts: Cut[], box: Box): Spot[] {
  const k = box.w / PAGE_W;
  return cuts
    .map(([x, y, w, h, r]) => ({ x: x * k, y: box.top + y * k, w: w * k, h: h * k, r: r * k }))
    .filter((s) => s.y < box.h - 12)
    .slice(0, MOST);
}

const go = (t: number): number => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export function shardsWay(host: HTMLElement): Way {
  let live: Animation[] = [];
  const face = (a: LandApp, n: number, s: Spot, box: Box): HTMLElement => {
    const e = document.createElement('i');
    const k = box.w / PAGE_W;
    e.style.cssText = `left:${-s.w / 2}px;top:${-s.h / 2}px;width:${s.w}px;height:${s.h}px;border-radius:${s.r}px;background:${a.foot} url("${pic(a, n)}") ${-s.x}px ${box.top - s.y}px / ${box.w}px ${PAGE_H * k}px no-repeat`;
    return e;
  };
  return {
    ready: () => undefined, // the pictures are asked for already, and the rest is made in a moment
    play(a, b, box, half) {
      let gone = false;
      let id = 0;
      const done = Promise.all([load(pic(a, a.n - 1)), load(pic(b, 0))]).then(async () => {
        if (gone) return null;
        host.textContent = '';
        live = [];
        const back = document.createElement('b');
        back.style.borderRadius = `0 0 ${box.round}px ${box.round}px`;
        host.append(back);
        const time = { duration: LENGTH, fill: 'both' as const, easing: 'linear' };
        live.push(back.animate([{ background: a.foot }, { background: a.col, offset: 0.28 }, { background: a.col, offset: 0.42 }, { background: b.col, offset: 0.58 }, { background: b.foot, offset: 0.9 }, { background: b.foot }], time));
        // What is not a part of its own (a picture's own shading, a small word) goes softly as the parts lift, and comes as they land.
        for (const [app, n, o] of [[a, a.n - 1, [1, 0]], [b, 0, [0, 1]]] as const) {
          const e = document.createElement('b');
          e.style.cssText = `border-radius:0 0 ${box.round}px ${box.round}px;background:url("${pic(app, n)}") 0 ${box.top}px / ${box.w}px ${(box.w / PAGE_W) * PAGE_H}px no-repeat, linear-gradient(${app.top} ${box.top + 1}px, ${app.foot} 0)`;
          host.append(e);
          live.push(e.animate(o[0] ? [{ opacity: 1 }, { opacity: 0, offset: 0.16 }, { opacity: 0 }] : [{ opacity: 0 }, { opacity: 0, offset: 0.84 }, { opacity: 1 }], time));
        }
        const from = spots(a.last, box);
        const to = spots(b.first, box);
        const n = Math.max(from.length, to.length);
        const cx = box.w / 2;
        const cy = box.h * 0.48;
        for (let i = 0; i < n; i++) {
          // Read down the page, both of them: what was at the top lands at the top, by way of the far side of the screen.
          const s = from[from.length >= to.length ? i : Math.round((i * (from.length - 1)) / Math.max(1, n - 1))];
          const e = to[to.length >= from.length ? i : Math.round((i * (to.length - 1)) / Math.max(1, n - 1))];
          const p = document.createElement('u');
          p.append(face(a, a.n - 1, s, box), face(b, 0, e, box));
          host.append(p);
          const wait = (i / n) * 0.16;
          const an = i * 2.4;
          const reach = box.w * (0.2 + 0.16 * ((i * 7) % 5) / 4);
          const [x0, y0, x1, y1] = [s.x + s.w / 2, s.y + s.h / 2, e.x + e.w / 2, e.y + e.h / 2];
          const spins = i % 3 === 1 ? -1 : 1;
          const path: Keyframe[] = [];
          const front: Keyframe[] = [];
          const rear: Keyframe[] = [];
          for (let q = 0; q <= STEPS; q++) {
            const t = q / STEPS;
            const m = go(Math.min(1, Math.max(0, (t - wait) / 0.84)));
            const up = Math.sin(Math.PI * m);
            const turn = an + m * 3.6;
            // Towards the middle and round it, then out again to where it belongs.
            const x = x0 + (x1 - x0) * m + (cx + Math.cos(turn) * reach - (x0 + (x1 - x0) * m)) * up * 0.85;
            const y = y0 + (y1 - y0) * m + (cy + Math.sin(turn) * reach * 1.25 - (y0 + (y1 - y0) * m)) * up * 0.85;
            const small = 1 - 0.34 * up;
            path.push({
              transform: `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,${(up * (60 + ((i * 53) % 150))).toFixed(1)}px) rotateZ(${(spins * up * (18 + ((i * 31) % 40))).toFixed(1)}deg) rotateX(${(up * (((i * 47) % 70) - 35)).toFixed(1)}deg) rotateY(${(spins * 180 * m).toFixed(1)}deg) scale(${small.toFixed(3)})`,
            });
            // Its two sides are the same size as each other all the way: one goes from its own to the other's.
            const ww = s.w + (e.w - s.w) * m;
            const hh = s.h + (e.h - s.h) * m;
            front.push({ transform: `scale(${(ww / s.w).toFixed(3)},${(hh / s.h).toFixed(3)})` });
            rear.push({ transform: `rotateY(180deg) scale(${(ww / e.w).toFixed(3)},${(hh / e.h).toFixed(3)})` });
          }
          live.push(p.animate(path, time), p.children[0].animate(front, time), p.children[1].animate(rear, time));
        }
        host.classList.add('is-on');
        id = window.setTimeout(half, LENGTH * 0.46);
        await Promise.all(live.map((x) => x.finished)).catch(() => undefined);
        return null;
      });
      return {
        done,
        stop: () => {
          gone = true;
          window.clearTimeout(id);
          live.forEach((x) => x.cancel());
        },
      };
    },
    clear: () => {
      host.classList.remove('is-on');
      live.forEach((x) => x.cancel());
      live = [];
      host.textContent = '';
    },
  };
}
