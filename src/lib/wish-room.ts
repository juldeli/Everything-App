// How long a wish may be, and what happens to a longer one (22 December 2026). A page of notes pasted into the box was cut in the middle
// of a word and nothing said so. It is cut after a whole word now, and a line says it. One letter more than fits is simply not taken.
export const WISH_ROOM = 1200;
/** Handed to the box, so that a long paste reaches us whole and is cut here instead. */
export const WISH_BOX = 100_000;
export const WISH_CUT = 'Only the first 1,200 letters fit.';

/** What stays of `next`, typed or pasted over `was`, and whether something did not fit. */
export function wishThatFits(next: string, was: string): { text: string; cut: boolean } {
  if (next.length <= WISH_ROOM) return { text: next, cut: false };
  if (next.length - was.length <= 1) return { text: was.slice(0, WISH_ROOM), cut: true };
  const head = next.slice(0, WISH_ROOM);
  const whole = /\s/.test(next[WISH_ROOM]) ? head : head.replace(/\s+\S*$/, '');
  return { text: whole.trimEnd() || head, cut: true };
}
