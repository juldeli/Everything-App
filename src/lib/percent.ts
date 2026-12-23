// How far along an app is while it is made (23 December 2026; Julian on his phone: "there's no percentage for the completion rate"). The
// research behind it is the project's "Loading screen research". The number follows what has really been written: it never moves by the
// clock, never goes back, and writing alone never reaches 95, so there is no 98 to sit at. Until now the bar stood still at 98 for the last
// 40 seconds of a long app.
//
//   0 to 27    the looks, the questions and the design
//   27 to 95   the code, by its letters
//   95 to 100  the checks that really run, and opening
export const DESIGNED = 27;
export const WRITTEN = 95;
/** What an app usually comes to, in letters, and how long this one will be once its own script begins at letter `at`: fitted to the 19 apps
 *  the AI wrote on 15 to 21 December (34,500 to 123,900 letters, the script 27 to 57% of the way through). Over those the number is 10
 *  points out on average and 30 at the worst, on one twice the usual length: nobody can know a length before it is written. */
const USUAL = 50000;
const lengthFrom = (at: number): number => Math.max(27000 + at, at * 1.35);

/** Straight most of the way, then it eases: one that is longer than expected slows down and never stops. */
const ease = (x: number): number => (x <= 0.8 ? 0.9 * x : 1 - 0.28 * Math.exp(((0.8 - x) * 0.9) / 0.28));

/** Where the app's own script begins in what has come so far, or -1. */
export function scriptAt(text: string): number {
  const body = text.search(/<body\b/i);
  const at = body < 0 ? -1 : text.slice(body).search(/<script\b(?![^>]*\btype\s*=\s*["']?application\/)/i);
  return at < 0 ? -1 : body + at;
}

/** The share of the way for `n` letters of code, its script having begun at letter `at` (or -1). */
export function codeShare(n: number, at = -1): number {
  const span = WRITTEN - DESIGNED;
  if (at <= 0 || n <= at) return DESIGNED + span * ease(n / USUAL);
  const then = DESIGNED + span * ease(at / USUAL);
  return then + (WRITTEN - then) * ease((n - at) / (lengthFrom(at) - at));
}

/** The number on the screen for one app: the highest it has been. A part that is written again shares what is left, from where it was. */
export class Percent {
  private high = 0;
  private from = 0; // where the number stood when this try began
  private last = 0; // letters, to see a new try begin
  /** `code`: what has been written so far; `share`: a number worked out elsewhere, in place of it. */
  at(o: { design?: number; code?: string; share?: number; done?: boolean; checked?: boolean }): number {
    let p: number;
    if (o.checked) p = 100;
    else if (o.done) p = 97;
    else if (o.share !== undefined) p = o.share;
    else if (o.code !== undefined) {
      if (o.code.length < this.last * 0.5) this.from = this.high;
      this.last = o.code.length;
      p = codeShare(o.code.length, scriptAt(o.code));
      if (this.from > DESIGNED) p = this.from + ((WRITTEN - this.from) * (p - DESIGNED)) / (WRITTEN - DESIGNED);
    } else p = DESIGNED * Math.min(1, Math.max(0, o.design || 0));
    this.high = Math.max(this.high, Math.min(100, p));
    return Math.floor(this.high);
  }
}
