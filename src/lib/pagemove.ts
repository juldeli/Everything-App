// One screen taking the place of the next: how it goes, for the style sheet (scripts/page-move.mjs writes src/page-move.css from these three numbers) and for
// whoever has to know where it is (router.ts, a move that turns round).
/** The pages stand still for so long first, in ms. An iPhone's clock runs that much ahead of the first picture it shows of a move, and nothing may be lost of the move
 *  itself (31 December 2026: Julian's recording of 0.107.0 began a third of the way in). */
export const HOLD = 90;
/** Then they go, and after so many ms less than half a point is left. */
export const LONG = 620;
/** The spring's own length, in seconds: Apple's with no bounce. */
export const SPRING = 0.45;
const W = (2 * Math.PI) / SPRING;
/** How far they have come `ms` after they were told to go, 0 to 1. */
export const gone = (ms: number): number => (ms <= HOLD ? 0 : ms >= HOLD + LONG ? 1 : 1 - (1 + (W * (ms - HOLD)) / 1000) * Math.exp((-W * (ms - HOLD)) / 1000));
/** The way back from where they are, at the speed they have: each step of it, a sixtieth of a second apart. `off` is what is left and `v` how much of the way
 *  a second. A little quicker than the way there: whoever turns round has made up their mind. */
export function wayBack(off: number, v: number): number[] {
  const W = (2 * Math.PI) / (SPRING * 0.8);
  const out: number[] = [];
  for (let i = 0; i < 60; i++) {
    const t = i / 60;
    const x = (off + (v + W * off) * t) * Math.exp(-W * t);
    out.push(x);
    if (i > 6 && Math.abs(x) < 0.001) break;
  }
  return [...out, 0];
}
