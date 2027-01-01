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

import { HOLD } from './pagemove';

/** The window that is seen (x, y, w, h), where the app's whole page would lie behind it (X, Y) and how large (s), and how far the library is behind it (d, 0 to 1). */
export type At = { x: number; y: number; w: number; h: number; X: number; Y: number; s: number; d: number };
const KEYS = ['x', 'y', 'w', 'h', 'X', 'Y', 's', 'd'] as const;
const FINE: At = { x: 0.3, y: 0.3, w: 0.3, h: 0.3, X: 0.3, Y: 0.3, s: 0.0008, d: 0.004 }; // nearer than this is there

export const OMEGA = (2 * Math.PI) / (0.5 * 1.2); // Motion's own sum for visualDuration 0.5, bounce 0
/** Where a spring is after t seconds, and how fast it goes, when it set off `off` from its place at speed `v`. */
export function sprung(off: number, v: number, t: number, w = OMEGA): [number, number] {
  const c = v + w * off;
  const e = Math.exp(-w * t);
  return [(off + c * t) * e, (c - w * (off + c * t)) * e];
}

export type Parts = { cut: HTMLElement | null; over: HTMLElement | null; pages: HTMLElement[]; shade: HTMLElement | null; under: HTMLElement | null };
type Now = { at: At; v: At };
type Flight = { to: At; runs: Animation[]; where: (t: number) => Now };
const NONE = [0, 0, 0, 0];
const NIL: At = { x: 0, y: 0, w: 0, h: 0, X: 0, Y: 0, s: 0, d: 0 };
const n = (v: number) => +v.toFixed(4);
export const NAME = 'glide'; // tests/moves.py finds them by it
/** What goes before the spring, in seconds (31 December 2026). An iPhone's clock runs 60 to 100 ms ahead of the first picture it shows of a move, so an app that was
 *  tapped was first seen a third of the way out of its card. What is lost is lost of this now: from rest it stands still for so long, and turned round on its way it
 *  goes on as it was going, which is what the phone goes on showing until it has the new move. */
const STILL = HOLD / 1000;
const ON = 0.08;

// What an iPhone does not draw on such a flight is a corner that changes as it goes: on Julian's, every app went home as a square sheet of paper and was round
// only once it lay on its card (his recording, 1 January 2027: "it exits as a rectangle and then it clips on"). So nothing here changes shape. The window is
// the whole screen made smaller, its corners are as round from the start as the card's are at the end, and what has to be cut off is cut by a second sheet
// (`cut`) that only slides: its lower edge is the lower edge of what is seen. On a card with a drawn phone that sheet is the whole screen, so that the phone's
// black edge round the app (`.lb-over[data-bezel]`, lib2.css) is seen too: an app does not land on a phone, it goes home in one.
export class Glide {
  /** Where it stands while nothing moves it, and how fast a finger had it going. Null: the whole screen, with nothing set on it. */
  at: At | null = null;
  v: At = NIL;
  private own: number[] = NONE; // its corners, in its own points
  private square = false; // a screen with square corners: they have to grow round on the way
  private phone = false;
  private flight: Flight | null = null;
  constructor(private W: number, private H: number, private parts: () => Parts | null) {}
  size(W: number, H: number, square = this.square, phone = this.phone): void {
    this.W = W;
    this.H = H;
    this.square = square;
    this.phone = phone;
  }
  get whole(): At {
    return { x: 0, y: 0, w: this.W, h: this.H, X: 0, Y: 0, s: 1, d: 1 };
  }
  get flying(): boolean {
    return !!this.flight;
  }
  /** Its corners as they are seen, for whoever lets go of it. */
  get round(): number[] {
    const k = this.now().at.w / this.W;
    return this.own.map((q) => q * k);
  }

  private look(a: At) {
    const k = Math.max(a.w, 1) / this.W;
    const c = this.phone ? 1 : k;
    const [cx, cy] = [this.phone ? 0 : a.x, a.y + a.h - c * this.H]; // the sheet's lower edge is the window's
    return {
      cut: `translate(${n(cx)}px, ${n(cy)}px) scale(${n(c)})`,
      over: `translate(${n((a.x - cx) / c)}px, ${n((a.y - cy) / c)}px) scale(${n(k / c)})`,
      page: `translate(${n((a.X - a.x) / k)}px, ${n((a.Y - a.y) / k)}px) scale(${n(a.s / k)})`,
      shade: String(n(0.28 * a.d)),
      under: `scale(${n(1 - 0.05 * a.d)})`,
    };
  }
  private corners(own: number[]): string {
    return own.map((q) => n(q) + 'px').join(' ');
  }
  private shape(own: number[]): void {
    this.own = own;
    const p = this.parts();
    const r = own.some(Boolean) ? this.corners(own) : '';
    if (p?.over) p.over.style.borderRadius = r;
    if (p?.cut) p.cut.style.borderRadius = this.phone ? '' : r;
  }

  /** Where it is this moment, and how fast. */
  now(): Now {
    const f = this.flight;
    if (!f) return { at: this.at || this.whole, v: this.v };
    return f.where(Math.max(0, Number(f.runs[0]?.currentTime) || 0) / 1000);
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
    const kept = !this.square && !!this.at && this.own.some(Boolean); // off the screen already: its corners stay as they are
    this.stop();
    const p = this.parts();
    this.at = at;
    this.v = v;
    if (!kept) this.shape(round.map((q) => (q * this.W) / Math.max(at.w, 1)));
    if (!p) return;
    const l = this.look(at);
    if (p.cut) p.cut.style.transform = l.cut;
    if (p.over) p.over.style.transform = l.over;
    p.pages.forEach((e) => (e.style.transform = l.page));
    if (p.shade) p.shade.style.opacity = l.shade;
    if (p.under) p.under.style.transform = at.d ? l.under : '';
  }

  /** The whole screen (`open`) or nothing at all, with nothing left on either page: letters are sharpest so, and a sheet of the app can fill the window. */
  clear(open: boolean): void {
    this.stop();
    this.at = null;
    this.v = NIL;
    this.shape(NONE);
    const p = this.parts();
    if (!p) return;
    for (const e of [p.cut, p.over, ...p.pages]) if (e) e.style.transform = '';
    if (p.shade) p.shade.style.opacity = open ? '0.28' : '0';
    if (p.under) p.under.style.transform = '';
  }

  /** From wherever it is, at the speed it has, to there. `quick`: so many times as quick a spring. */
  to(to: At, round: number[], landed: () => void, quick = 1): void {
    const speed = OMEGA * quick;
    const p = this.parts();
    if (!p?.over) return;
    const before = this.flight;
    const began = before ? Math.max(0, Number(before.runs[0]?.currentTime) || 0) / 1000 : 0;
    const here = this.now();
    const moves = KEYS.some((k) => Math.abs(here.v[k]) > FINE[k] * 10);
    // Let go by a finger it has a speed and nothing that carries it: that goes on at once.
    const lead = before ? ON : moves ? 0 : STILL;
    const led = (t: number): Now => (before ? before.where(began + t) : here);
    const { at: from, v } = led(lead);
    const where = (t: number): Now => {
      if (t < lead) return led(t);
      const at = { ...NIL }, u = { ...NIL };
      for (const k of KEYS) {
        const [p, q] = sprung(from[k] - to[k], v[k], t - lead, speed);
        at[k] = to[k] + p;
        u[k] = q;
      }
      return { at, v: u };
    };
    this.stop();
    // Home it goes with the corners of its card; out of it, and back up, with those it has.
    const was = this.own;
    const own = this.square || to.w < this.W * 0.9 || !was.some(Boolean) ? round.map((q) => (q * this.W) / Math.max(to.w, 1)) : was;
    this.shape(own);
    const steps: { at: At; t: number }[] = [];
    if (lead) for (let i = 0; i < 3; i++) (before || !i) && steps.push({ at: led((lead * i) / 3).at, t: (lead * i) / 3 });
    for (let i = 0; ; i++) {
      // A step for each sixtieth of a second while it is fast, half as many for its last points: between two of them the phone fills in the rest.
      const t = i <= 24 ? i / 60 : 0.4 + (i - 24) / 30;
      const w = where(lead + t);
      const there = t > 0.2 && KEYS.every((k) => Math.abs(w.at[k] - to[k]) <= FINE[k]);
      steps.push({ at: there ? to : w.at, t: lead + t });
      if (there || t > 1.3) break;
    }
    const long = steps[steps.length - 1].t;
    const looks = steps.map((s) => ({ ...this.look(s.at), offset: s.t / long }));
    const fly = (e: HTMLElement | null, by: Keyframe[]): Animation[] => {
      if (!e) return [];
      const a = e.animate(by, { duration: long * 1000, fill: 'both', easing: 'linear' });
      a.id = NAME;
      return [a];
    };
    const run = (e: HTMLElement | null, of: (l: (typeof looks)[number]) => Keyframe) => fly(e, looks.map((l) => ({ ...of(l), offset: l.offset })));
    const rounder = (e: HTMLElement | null) => (this.square ? fly(e, [{ borderRadius: this.corners(was), offset: 0 }, { borderRadius: this.corners(was), offset: lead / long }, { borderRadius: this.corners(own), offset: 1 }]) : []);
    const runs = [
      ...run(p.over, (l) => ({ transform: l.over })),
      ...run(p.cut, (l) => ({ transform: l.cut })),
      ...p.pages.flatMap((e) => run(e, (l) => ({ transform: l.page }))),
      ...run(p.shade, (l) => ({ opacity: l.shade })),
      ...run(p.under, (l) => ({ transform: l.under })),
      ...rounder(p.over), // by itself: the page draws this one, and must not hold the others back
      ...(this.phone ? [] : rounder(p.cut)),
    ];
    const f: Flight = { to, runs, where };
    this.flight = f;
    runs[0].onfinish = () => {
      if (this.flight !== f) return;
      this.at = to;
      this.v = NIL;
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
