// How smoothly it really went, on their phone and not on our machine (29 December 2026; Julian: "literally like nothing is smooth"). The cloud has no
// graphics chip and no Low Power Mode, so it could not tell us. While one of our own moves goes, and only then, the page notes three things: how long
// after the tap the first moving picture came, the longest time a picture stood still, and how many came late. Ten moves or so go together as one
// count, with nothing of what was opened: "open: 6 times, 70 ms before it moved". Counted only for whoever said yes to counting (track.ts).
//
// What it cannot see: a picture the graphics chip itself was late with while the page was free. No app may ask an iPhone that.
import { NATIVE } from '../config';
import { track } from './track';

export type Move = 'start' | 'push' | 'pop' | 'open' | 'close' | 'fade';
type Sum = { skip: number; n: number; wait: number[]; long: number; late: number; drawn: number; cut: number };
const sums = new Map<Move, Sum>();
let now: { kind: Move; from: number; began: number; last: number; gaps: number[]; raf: number; skip: number } | null = null;
let tapped = 0;
let usual = 0; // the time between two pictures on this phone, in ms: 16.7, 8.3, or 33 in Low Power Mode

if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
  window.addEventListener('click', (e) => void (tapped = e.timeStamp), true);
  document.addEventListener('visibilitychange', () => document.hidden && tell());
}

/** A move has been asked for. It has not begun to be seen to move. */
export function asked(kind: Move): void {
  if (now) over(true);
  const t = performance.now();
  now = { kind, from: kind === 'start' ? 0 : t - tapped < 400 ? tapped : t, began: 0, last: 0, gaps: [], raf: 0, skip: 0 };
}
/** The next picture is the first that moves. `run`: what moves it. How far its clock is on by then is what nobody saw of it (`skip`, in ms): the jump at the
 *  start of a move that his recording showed. */
export function begun(run?: Animation): void {
  const m = now;
  if (!m || m.began) return;
  m.began = m.last = performance.now();
  const next = (): void => {
    if (now !== m) return;
    const t = performance.now();
    if (run && !m.gaps.length) m.skip = Number(run.currentTime) || 0;
    m.gaps.push(t - m.last);
    m.last = t;
    m.raf = requestAnimationFrame(next);
  };
  m.raf = requestAnimationFrame(next);
}
/** It is where it belongs. `cut`: somebody went on before it was. `only`: nothing is said of another move that is under way. */
export function over(cut = false, only?: Move): void {
  const m = now;
  if (!m || (only && m.kind !== only)) return;
  now = null;
  cancelAnimationFrame(m.raf);
  if (!m.began || document.hidden || m.last - m.from > 20_000) return; // put away meanwhile: the time says nothing
  const s = sums.get(m.kind) || { skip: 0, n: 0, wait: [], long: 0, late: 0, drawn: 0, cut: 0 };
  sums.set(m.kind, s);
  const gaps = m.gaps.slice(1); // the first is from the middle of a picture
  if (gaps.length > 7) usual = [...gaps].sort((a, b) => a - b)[gaps.length >> 1];
  const each = usual || 16.7;
  s.n++;
  s.skip = Math.max(s.skip, m.skip);
  s.wait.push(Math.max(0, m.began - m.from));
  s.long = Math.max(s.long, ...gaps, 0);
  s.late += gaps.reduce((a, g) => a + Math.max(0, Math.round(g / each) - 1), 0);
  s.drawn += gaps.length;
  if (cut) s.cut++;
  if ([...sums.values()].reduce((a, q) => a + q.n, 0) >= 10) tell();
}
/** How far a start had come, in ms: `code` when our script ran, `read` when what is kept had been read. Which half of a slow opening was slow. */
const marks: { code?: number; read?: number } = {};
export const mark = (k: 'code' | 'read'): void => void (marks[k] = Math.round(performance.now()));
/** What was noted, in one count for each kind of move. */
export function tell(): void {
  const all = [...sums];
  sums.clear();
  for (const [kind, s] of all) {
    const w = s.wait.sort((a, b) => a - b);
    const r = Math.round;
    track('move_felt', { kind, n: s.n, wait: r(w[w.length >> 1]), wait_worst: r(w[w.length - 1]), still_worst: r(s.long), skip_worst: r(s.skip), late: s.late, drawn: s.drawn, cut: s.cut, usual: r(usual * 10) / 10, ...(kind === 'start' ? marks : {}), ...phone });
  }
}

/** What the page cannot know by itself: the phone's own iPhone software (the browser says 18 on every newer one), how fast its screen may go, and
 *  whether Low Power Mode is on (ios/App/App/Feel.swift). */
let phone: { ios?: string; hz?: number; low?: boolean } = {};
export async function askPhone(): Promise<void> {
  if (!NATIVE) return;
  try {
    const { registerPlugin } = await import('@capacitor/core');
    phone = await registerPlugin<{ screen(): Promise<typeof phone> }>('EverythingAllows').screen();
  } catch {
    /* an older shell */
  }
}
