// How an app leaves its card and goes back into it (screens/Lib2.tsx), carried by the phone's graphics chip (29 December 2026).
//
// Until 0.101 Motion's layout move drew it, a frame at a time, by a script of our page. An iPhone gives a page's scripts 60 frames a second at the most,
// and a sealed app is read and drawn on the very same thread, so the move stood still whenever the app under it had something to do (measured: a third to a half
// of the time in the cloud, with the machine slowed down four times). What only changes place, size or see-through, written out beforehand as plain steps, the
// phone runs without the page: up to 120 a second, and it goes on while the page is busy (webkit.org/blog/18684, "Threaded Animations in Safari 27.3", and the
// line in WebKit's KeyframeEffect.cpp, canBeAccelerated, that says what is not: a curve written `linear(0, .04, ...)` is one of them).
//
// Nothing about how it looks is ours: the spring is Motion's (motion 15.0.3, MIT, github.com/motiondivision/motion: visualDuration 0.5, bounce 0; scripts/
// smooth-check.mjs holds this against it), and so is the way a box is moved by its transform while what is in it keeps its shape (its layout move). That it
// keeps the speed of the finger that lets go, and can be turned round or caught half way, is Apple's own rule for this very move (WWDC 2024, 10145, "Enhance your UI
// animations and transitions"; WWDC 2018, 803, "Designing Fluid Interfaces").

/** The window that is seen (x, y, w, h), where the app's whole page would lie behind it (X, Y) and how large (s), and how far the library is behind it (d, 0 to 1). */
export type At = { x: number; y: number; w: number; h: number; X: number; Y: number; s: number; d: number };
const KEYS = ['x', 'y', 'w', 'h', 'X', 'Y', 's', 'd'] as const;
const FINE: At = { x: 0.3, y: 0.3, w: 0.3, h: 0.3, X: 0.3, Y: 0.3, s: 0.0008, d: 0.004 }; // nearer than this is there

export const OMEGA = (2 * Math.PI) / (0.5 * 1.2); // Motion's own sum for visualDuration 0.5, bounce 0
/** Where a spring is after t seconds, and how fast it goes, when it set off `off` from its place at speed `v`. */
export function sprung(off: number, v: number, t: number): [number, number] {
  const c = v + OMEGA * off;
  const e = Math.exp(-OMEGA * t);
  return [(off + c * t) * e, (c - OMEGA * (off + c * t)) * e];
}

export type Parts = { over: HTMLElement | null; pages: HTMLElement[]; shade: HTMLElement | null; under: HTMLElement | null };
type Flight = { from: At; v: At; to: At; round: [number[], number[]]; runs: Animation[] };
const NIL: At = { x: 0, y: 0, w: 0, h: 0, X: 0, Y: 0, s: 0, d: 0 };
const n = (v: number) => +v.toFixed(4);
export const NAME = 'glide'; // tests/moves.py finds them by it

export class Glide {
  /** Where it stands while nothing moves it, and how fast a finger had it going. Null: the whole screen, with nothing set on it. */
  at: At | null = null;
  v: At = NIL;
  round: number[] = [0, 0, 0, 0];
  private flight: Flight | null = null;
  constructor(private W: number, private H: number, private parts: () => Parts | null) {}
  size(W: number, H: number): void {
    this.W = W;
    this.H = H;
  }
  get whole(): At {
    return { x: 0, y: 0, w: this.W, h: this.H, X: 0, Y: 0, s: 1, d: 1 };
  }
  get flying(): boolean {
    return !!this.flight;
  }

  private look(a: At, r: number[]) {
    const [kx, ky] = [Math.max(a.w, 1) / this.W, Math.max(a.h, 1) / this.H];
    return {
      over: `translate(${n(a.x)}px, ${n(a.y)}px) scale(${n(kx)}, ${n(ky)})`,
      page: `scale(${n(1 / kx)}, ${n(1 / ky)}) translate(${n(a.X - a.x)}px, ${n(a.Y - a.y)}px) scale(${n(a.s)})`,
      shade: String(n(0.28 * a.d)),
      under: `scale(${n(1 - 0.05 * a.d)})`,
      round: `${r.map((q) => n(q / kx) + 'px').join(' ')} / ${r.map((q) => n(q / ky) + 'px').join(' ')}`,
    };
  }

  /** Where it is this moment, and how fast. */
  now(): { at: At; v: At; round: number[] } {
    const f = this.flight;
    if (!f) return { at: this.at || this.whole, v: this.v, round: this.round };
    const t = Math.max(0, Number(f.runs[0]?.currentTime) || 0) / 1000;
    const at = { ...NIL }, v = { ...NIL };
    for (const k of KEYS) {
      const [p, q] = sprung(f.from[k] - f.to[k], f.v[k], t);
      at[k] = f.to[k] + p;
      v[k] = q;
    }
    const gone = 1 - sprung(1, 0, t)[0];
    return { at, v, round: f.round[0].map((a, i) => a + (f.round[1][i] - a) * gone) };
  }

  /** How far it still has to go, in points: its place or its size, whichever is more. */
  left(): number {
    const f = this.flight;
    if (!f) return 0;
    const { at } = this.now();
    return Math.max(...(['x', 'y', 'w', 'h'] as const).map((k) => Math.abs(at[k] - f.to[k])));
  }

  /** Puts it there at once: under a finger, or ready on its card. */
  put(at: At, round: number[], v: At = NIL): void {
    this.stop();
    const p = this.parts();
    this.at = at;
    this.v = v;
    this.round = round;
    if (!p) return;
    const l = this.look(at, round);
    if (p.over) Object.assign(p.over.style, { transform: l.over, borderRadius: l.round });
    p.pages.forEach((e) => (e.style.transform = l.page));
    if (p.shade) p.shade.style.opacity = l.shade;
    if (p.under) p.under.style.transform = at.d ? l.under : '';
  }

  /** The whole screen (`open`) or nothing at all, with nothing left on either page: letters are sharpest so, and a sheet of the app can fill the window. */
  clear(open: boolean): void {
    this.stop();
    this.at = null;
    this.v = NIL;
    this.round = [0, 0, 0, 0];
    const p = this.parts();
    if (!p) return;
    for (const e of p.over ? [p.over, ...p.pages] : []) e.style.transform = '';
    if (p.over) p.over.style.borderRadius = '';
    if (p.shade) p.shade.style.opacity = open ? '0.28' : '0';
    if (p.under) p.under.style.transform = '';
  }

  /** From wherever it is, at the speed it has, to there. */
  to(to: At, round: number[], landed: () => void): void {
    const p = this.parts();
    if (!p?.over) return;
    const { at: from, v, round: was } = this.now();
    this.stop();
    const steps: { at: At; r: number[]; t: number }[] = [];
    for (let i = 0; ; i++) {
      // A step for each sixtieth of a second while it is fast, half as many for its last points: between two of them the phone fills in the rest.
      const t = i <= 24 ? i / 60 : 0.4 + (i - 24) / 30;
      const at = { ...NIL };
      let there = t > 0.2;
      for (const k of KEYS) {
        const off = sprung(from[k] - to[k], v[k], t)[0];
        at[k] = to[k] + off;
        if (Math.abs(off) > FINE[k]) there = false;
      }
      const left = sprung(1, 0, t)[0];
      steps.push({ at: there ? to : at, r: there ? round : round.map((b, j) => b + (was[j] - b) * left), t });
      if (there || t > 1.3) break;
    }
    const long = steps[steps.length - 1].t;
    const looks = steps.map((s) => ({ ...this.look(s.at, s.r), offset: s.t / long }));
    const run = (e: HTMLElement | null, of: (l: (typeof looks)[number]) => Keyframe): Animation[] => {
      if (!e) return [];
      const a = e.animate(looks.map((l) => ({ ...of(l), offset: l.offset })), { duration: long * 1000, fill: 'both', easing: 'linear' });
      a.id = NAME;
      return [a];
    };
    const runs = [
      ...run(p.over, (l) => ({ transform: l.over })),
      ...p.pages.flatMap((e) => run(e, (l) => ({ transform: l.page }))),
      ...run(p.shade, (l) => ({ opacity: l.shade })),
      ...run(p.under, (l) => ({ transform: l.under })),
      ...run(p.over, (l) => ({ borderRadius: l.round })), // by itself: the page draws this one, and must not hold the others back
    ];
    const f: Flight = { from, v, to, round: [was, round], runs };
    this.flight = f;
    runs[0].onfinish = () => {
      if (this.flight !== f) return;
      this.at = to;
      this.v = NIL;
      this.round = round;
      landed();
    };
  }

  /** What moves is let go; where it was is forgotten unless somebody has asked (`now`). */
  stop(): void {
    const f = this.flight;
    this.flight = null;
    f?.runs.forEach((a) => a.cancel());
  }
}
