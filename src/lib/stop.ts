// Our orange full stop, as an app that has just been made comes up: it goes from the end of "NAME is ready." to the dot of the E in the app's strip.
//
// From 29 to 31 December 2026 it went along with every change of screens and every app that opened as well (Family's "we fly instead of teleport"). On Julian's
// recording it was a stray dot over the words, each time, so on those it stays where it is (tests/jumps.py).
import { sprung } from './flight';

/** The middle of it, and how wide, in the points of what it flies over. */
export type Spot = { x: number; y: number; d: number };

/** The full stop of the screen that is up: the send button that has just been pressed first of all. */
export function stopHere(): HTMLElement | null {
  const [w, h] = [innerWidth, innerHeight];
  for (const q of ['.h-send.is-launch', '.aq-dot', '.scr .h-brand > i'])
    for (const e of document.querySelectorAll<HTMLElement>(q)) {
      const r = e.getBoundingClientRect();
      if (r.width && r.left >= 0 && r.top >= 0 && r.right <= w && r.bottom <= h && !e.closest('[inert]')) return e;
    }
  return null;
}
/** Where something of ours lies in `root`, however either is moved or scaled at the moment. */
export function lies(e: HTMLElement, root: HTMLElement): { x: number; y: number; w: number; h: number } {
  let [x, y] = [0, 0];
  for (let p: HTMLElement | null = e; p && p !== root; p = p.offsetParent as HTMLElement | null) {
    x += p.offsetLeft - (p === e ? 0 : p.scrollLeft);
    y += p.offsetTop - (p === e ? 0 : p.scrollTop);
  }
  return { x, y, w: e.offsetWidth, h: e.offsetHeight };
}
/** The dot of the E in an app's strip: the middle of the circle in the drawing there (ToolHost.tsx). */
export function stripStop(root: HTMLElement): { at: Spot; el: Element } | null {
  const b = root.querySelector<HTMLElement>('.hb-home');
  const el = b?.querySelector('.hb-dot');
  if (!b || !el) return null;
  const r = lies(b, root);
  const svg = b.querySelector('svg')!;
  const c = getComputedStyle(svg);
  const [w, h] = [parseFloat(c.width) || 26, parseFloat(c.height) || 23];
  return { at: { x: r.x + (parseFloat(getComputedStyle(b).paddingLeft) || 0) + w * 0.8489, y: r.y + (r.h - h) / 2 + h * 0.8277, d: w * 0.243 }, el };
}

let air: { dot: HTMLElement; run: Animation; at: (t: number) => Spot; root: HTMLElement; end: () => void } | null = null;
/** From one place to another, over everything in `root`. `hide`: the full stops that are the same one, not to be seen meanwhile. One that is on its
 *  way already turns round where it is. */
export function carry(root: HTMLElement, from: Spot, to: Spot, hide: Element[] = []): void {
  if (air) {
    const was = air;
    if (was.root === root) from = was.at((Number(was.run.currentTime) || 0) / 1000);
    was.end();
  }
  const S = Math.max(from.d, to.d);
  const dot = document.createElement('i');
  dot.className = 'ev-stop';
  dot.setAttribute('aria-hidden', 'true');
  dot.style.width = dot.style.height = S + 'px';
  const [ox, oy, od] = [from.x - to.x, from.y - to.y, from.d - to.d];
  // Up and down a little ahead of across: so it goes in a curve, as things thrown do (Material's arc motion).
  const at = (t: number): Spot => ({ x: to.x + sprung(ox, 0, t)[0], y: to.y + sprung(oy, 0, t * 1.3)[0], d: to.d + sprung(od, 0, t * 1.15)[0] });
  const look = (p: Spot): string => `translate(${(p.x - S / 2).toFixed(2)}px, ${(p.y - S / 2).toFixed(2)}px) scale(${(p.d / S).toFixed(4)})`;
  const n = 42; // 0.7 seconds: less than half a point is left
  const frames = Array.from({ length: n + 1 }, (_, i) => ({ transform: look(i === n ? to : at(i / 60)) }));
  root.append(dot);
  const seen = hide.map((e) => e as HTMLElement | SVGElement);
  seen.forEach((e) => (e.style.visibility = 'hidden'));
  const run = dot.animate(frames, { duration: (n * 1000) / 60, fill: 'both', easing: 'linear' });
  run.id = 'full-stop';
  const end = () => {
    if (air?.dot !== dot) return;
    air = null;
    window.clearTimeout(late);
    dot.remove();
    seen.forEach((e) => (e.style.visibility = ''));
  };
  const late = window.setTimeout(end, 1500); // whatever happens to it, the ones that stand there are seen again
  air = { dot, run, at, root, end };
  run.onfinish = end;
}
