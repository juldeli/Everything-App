// Style 1, shape: the app is cut out by a shape that folds from the whole window into a thing that belongs to it, twists round like a
// ribbon into the next app's thing, and unfolds. Its colour goes with it. All of it is our own drawing, on one canvas: the outlines
// are few, so each is laid out as the same number of points once, and going from one to the next is moving the points.
import { type Box, clamp, type LandApp, drawn as onCanvas, load, pic, smooth, snap, type Way } from './apps';

const N = 180;
type Line = Float32Array; // x0, y0, x1, y1…

const ease = (t: number): number => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const out = (t: number): number => 1 - Math.pow(1 - t, 4);

/** N points at even steps along a path, clockwise, from the one nearest its top middle. */
function points(d: string): Line {
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute('d', d);
  const all = path.getTotalLength();
  const p = new Float32Array(N * 2);
  for (let i = 0; i < N; i++) {
    const q = path.getPointAtLength((all * i) / N);
    p[i * 2] = q.x;
    p[i * 2 + 1] = q.y;
  }
  return p;
}
/** The same outline, begun at the point that leaves it closest to `to`: a shape then flows into the next one without turning inside out. */
function lined(p: Line, to: Line): Line {
  let best = Infinity;
  let at = 0;
  for (let s = 0; s < N; s += 2) {
    let sum = 0;
    for (let i = 0; i < N; i += 4) {
      const j = ((i + s) % N) * 2;
      sum += (p[j] - to[i * 2]) ** 2 + (p[j + 1] - to[i * 2 + 1]) ** 2;
    }
    if (sum < best) (best = sum), (at = s);
  }
  const r = new Float32Array(N * 2);
  for (let i = 0; i < N; i++) {
    const j = ((i + at) % N) * 2;
    r[i * 2] = p[j];
    r[i * 2 + 1] = p[j + 1];
  }
  return r;
}
/** Seen from behind: left is right, and still clockwise. */
function behind(p: Line): Line {
  const r = new Float32Array(N * 2);
  for (let i = 0; i < N; i++) {
    const j = N - 1 - i;
    r[i * 2] = -p[j * 2];
    r[i * 2 + 1] = p[j * 2 + 1];
  }
  return r;
}
const about = (p: Line, size: number, lean: number): Line => {
  const r = new Float32Array(N * 2);
  const c = Math.cos(lean) * size;
  const s = Math.sin(lean) * size;
  for (let i = 0; i < N; i++) {
    const x = p[i * 2] / 100 - 0.5;
    const y = p[i * 2 + 1] / 100 - 0.5;
    r[i * 2] = x * c - y * s;
    r[i * 2 + 1] = x * s + y * c;
  }
  return r;
};

const part = (h: string, i: number): number => parseInt(h.slice(1 + i * 2, 3 + i * 2), 16);
/** An app's colour, some of the way to its deeper one. */
const shade = (a: LandApp, k: number): string => `rgb(${[0, 1, 2].map((i) => Math.round(part(a.col, i) + (part(a.deep, i) - part(a.col, i)) * k)).join()})`;

const FOLD = 0.33;
const OPEN = 0.65;
// The small pieces that come out as it turns, and are pulled back in: [angle, how far, size, which of four kinds].
const BITS = [
  [0.2, 1.06, 11, 0], [0.9, 0.86, 7, 1], [1.7, 1.12, 9, 2], [2.4, 0.92, 13, 3], [3.2, 1.08, 8, 0], [3.9, 0.84, 12, 2], [4.6, 1.14, 7, 1], [5.4, 0.94, 10, 3], [5.9, 1.2, 6, 0],
];

export function shapeWay(cv: HTMLCanvasElement): Way {
  const c = cv.getContext('2d') as CanvasRenderingContext2D;
  const shots = [document.createElement('canvas'), document.createElement('canvas')];
  const drawn = new Map<string, Line>();
  const raw = (a: LandApp): Line => {
    const had = drawn.get(a.key);
    if (had) return had;
    const p = points(a.shape);
    drawn.set(a.key, p);
    return p;
  };

  function change(a: LandApp, b: LandApp, box: Box): (p: number) => void {
    const { w, h, dpr } = box;
    const cx = w / 2;
    const cy = h * 0.52;
    const size = Math.min(w * 0.7, h * 0.56);
    const r = box.round;
    const pane = points(`M${w / 2} 0H${w}V${h - r}Q${w} ${h} ${w - r} ${h}H${r}Q0 ${h} 0 ${h - r}V0Z`);
    for (let i = 0; i < N; i++) (pane[i * 2] -= cx), (pane[i * 2 + 1] -= cy);
    const A = lined(about(raw(a), size, a.lean), pane);
    const B = lined(about(raw(b), size, b.lean), pane);
    const back = lined(behind(B), A);
    const now = new Float32Array(N * 2);
    let turn = 0; // the middle's own turn, for what is drawn on it
    let lie = 0;

    /** The outline at this moment, into `now`. */
    const lay = (p: number) => {
      turn = 0;
      lie = 0;
      if (p <= FOLD) {
        const q = p / FOLD;
        for (let i = 0; i < N; i++) {
          // Its foot comes up first and its top last, as a sheet that is picked up.
          const late = (1 - (pane[i * 2 + 1] + cy) / h) * 0.3;
          const e = ease(clamp((q - late) / 0.7));
          now[i * 2] = pane[i * 2] + (A[i * 2] - pane[i * 2]) * e;
          now[i * 2 + 1] = pane[i * 2 + 1] + (A[i * 2 + 1] - pane[i * 2 + 1]) * e;
        }
      } else if (p < OPEN) {
        const q = (p - FOLD) / (OPEN - FOLD);
        const e = ease(q);
        const mid = Math.sin(Math.PI * q);
        turn = Math.PI * e;
        lie = 0.5 * mid;
        const big = 1 + 0.16 * mid;
        const cc = Math.cos(lie) * big;
        const ss = Math.sin(lie) * big;
        for (let i = 0; i < N; i++) {
          const x = A[i * 2] + (back[i * 2] - A[i * 2]) * e;
          const y = A[i * 2 + 1] + (back[i * 2 + 1] - A[i * 2 + 1]) * e;
          const xx = x * Math.cos(turn + (y / size) * 2.9 * mid);
          now[i * 2] = xx * cc - y * ss;
          now[i * 2 + 1] = xx * ss + y * cc;
        }
      } else {
        const q = (p - OPEN) / (1 - OPEN);
        for (let i = 0; i < N; i++) {
          const late = ((pane[i * 2 + 1] + cy) / h) * 0.22;
          const e = out(clamp((q - late) / 0.78));
          now[i * 2] = B[i * 2] + (pane[i * 2] - B[i * 2]) * e;
          now[i * 2 + 1] = B[i * 2 + 1] + (pane[i * 2 + 1] - B[i * 2 + 1]) * e;
        }
      }
    };
    const trace = () => {
      c.beginPath();
      c.moveTo(cx + now[0], cy + now[1]);
      for (let i = 1; i < N; i++) c.lineTo(cx + now[i * 2], cy + now[i * 2 + 1]);
      c.closePath();
    };
    const ends = () => {
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      for (let i = 0; i < N * 2; i += 2) {
        if (now[i] < x0) x0 = now[i];
        if (now[i] > x1) x1 = now[i];
        if (now[i + 1] < y0) y0 = now[i + 1];
        if (now[i + 1] > y1) y1 = now[i + 1];
      }
      return [cx + x0, cy + y0, x1 - x0, y1 - y0] as const;
    };
    const mark = (x: LandApp, strong: number, flip: number) => {
      if (strong <= 0.01 || Math.abs(flip) < 0.05) return;
      c.save();
      c.globalAlpha = strong;
      c.translate(cx, cy);
      c.rotate(lie);
      c.scale(flip, 1);
      c.rotate(x.lean);
      c.scale(size / 100, size / 100);
      c.translate(-50, -50);
      x.marks(c);
      c.restore();
    };

    return (p) => {
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.clearRect(0, 0, w, h);
      // Where it was a moment ago, twice, paler: the colour that trails after it.
      const ghost = smooth(0.02, 0.12, p) * (1 - smooth(0.7, 0.84, p));
      if (ghost > 0) {
        for (const [ago, strong] of [[0.085, 0.2], [0.045, 0.36]] as const) {
          lay(Math.max(0, p - ago));
          trace();
          c.globalAlpha = strong * ghost;
          c.fillStyle = p - ago < 0.5 ? a.col : b.col;
          c.fill();
        }
        c.globalAlpha = 1;
      }
      // The small pieces, out and back.
      const fly = clamp((p - 0.2) / 0.62);
      if (fly > 0 && fly < 1) {
        const far = Math.sin(Math.PI * Math.pow(fly, 0.8));
        for (let i = 0; i < BITS.length; i++) {
          const [at, reach, big, kind] = BITS[i];
          const an = at + fly * 3.4;
          const d = far * reach * size * 0.78;
          const s = big * (0.4 + far * 1.1);
          c.save();
          c.translate(cx + Math.cos(an) * d, cy + Math.sin(an) * d);
          c.rotate(an * 2.2);
          c.fillStyle = c.strokeStyle = i % 2 ? a.col : b.col;
          c.beginPath();
          if (kind === 0) c.arc(0, 0, s * 0.6, 0, 7);
          else if (kind === 1) c.roundRect(-s, -s * 0.36, s * 2, s * 0.72, s * 0.36);
          else if (kind === 2) c.roundRect(-s * 0.6, -s * 0.6, s * 1.2, s * 1.2, s * 0.3);
          else c.arc(0, 0, s * 0.55, 0, 7);
          if (kind === 3) {
            c.lineWidth = s * 0.34;
            c.stroke();
          } else c.fill();
          c.restore();
        }
      }
      lay(p);
      trace();
      const [x, y, ww, hh] = ends();
      c.save();
      c.clip();
      if (p > FOLD && p < OPEN) {
        // The ribbon: which side of it shows at each height, and how it catches the light. One soft run of colours, laid along it.
        const mid = Math.sin((Math.PI * (p - FOLD)) / (OPEN - FOLD));
        const reach = size * 0.95;
        const g = c.createLinearGradient(cx + reach * Math.sin(lie), cy - reach * Math.cos(lie), cx - reach * Math.sin(lie), cy + reach * Math.cos(lie));
        for (let i = 0; i <= 44; i++) {
          const f = Math.cos(turn + (((i / 22 - 1) * reach) / size / (1 + 0.16 * mid)) * 2.9 * mid);
          const side = f > 0 ? a : b;
          g.addColorStop(i / 44, shade(side, (1 - Math.abs(f)) * 0.75));
        }
        c.fillStyle = g;
        c.fillRect(x - 1, y - 1, ww + 2, hh + 2);
      } else {
        const [app, shot, seen] = p <= FOLD ? ([a, shots[0], 1 - smooth(0.13, 0.29, p)] as const) : ([b, shots[1], smooth(0.7, 0.84, p)] as const);
        c.fillStyle = app.col;
        c.fillRect(x - 1, y - 1, ww + 2, hh + 2);
        if (seen > 0) {
          // The app goes with the shape: as wide as it is, never squashed.
          const k = Math.max(ww / w, hh / h);
          c.globalAlpha = seen;
          c.drawImage(shot, x + ww / 2 - (w * k) / 2, y, w * k, h * k);
          c.globalAlpha = 1;
        }
      }
      c.restore();
      mark(a, smooth(0.2, 0.3, p) * (1 - smooth(0.42, 0.48, p)), Math.cos(turn));
      mark(b, smooth(0.52, 0.58, p) * (1 - smooth(0.67, 0.74, p)), p < OPEN ? -Math.cos(turn) : 1);
    };
  }

  let kept: { of: string; frame: (p: number) => void } | null = null;
  const ready = async (a: LandApp, b: LandApp, box: Box) => {
    const of = [a.key, b.key, box.w, box.h, box.dpr].join();
    if (kept?.of === of) return kept.frame;
    const [x, y] = await Promise.all([load(pic(a, a.n - 1)), load(pic(b, 0))]);
    snap(x, a, box, shots[0]);
    snap(y, b, box, shots[1]);
    cv.width = Math.round(box.w * box.dpr);
    cv.height = Math.round(box.h * box.dpr);
    const frame = change(a, b, box);
    frame(0); // drawn once unseen, so that nothing is done for the first time when it matters
    kept = { of, frame };
    return frame;
  };
  return onCanvas(cv, ready);
}
