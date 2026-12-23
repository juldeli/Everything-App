// What is kept from somebody who has said they are under 18 (22 December 2026): calories, losing weight and going without food.
// The AI makes them none of it (ADULTS in the server's rules), so nothing on a screen of ours offers it either. The web link asks
// nobody's age, so nothing changes there.
import { STORE } from '../config';
import { getSettings } from './track';

const KEPT = /calor|macro|fast(ing)?\b|eating window|\bdiet|weight/i;

export const underAge = (): boolean => ['teen', 'u13'].includes(getSettings().age);
/** Whether these words of ours are held back. Whoever typed one of them has named it themselves. */
export const kept = (label: string, typed = ''): boolean => KEPT.test(label) && !KEPT.test(typed) && underAge();

// And in the App Store version nothing of ours leads somebody there (row 9.5, 22 December 2026): no example, button or idea about health,
// quitting or going without food, until their own words or an app they have is about it.
// One word opens its own subject and no other (23 December 2026, a review): somebody with a weight training app was offered periods and fasting.
const HEALTH: readonly (readonly [label: RegExp, theirs?: RegExp])[] = [
  // what somebody eats, and their weight, go together; water goes with them, but a plant diary's "what needs water" opens water alone
  [/calor|macro|eating window|\bdiet|weight|\bfast(?:ing|s)?\b/i, /calor|macro|eating window|\bdiet|weight(?![ -]?(?:train|lift))|\bfast(?:ing|s)\b|16:8/i],
  [/water/i, /water|calor|\bdiet|\bfast(?:ing|s)\b|16:8/i],
  [/\bperiods?\b|\bcycle\b/i],
  [/pregnan/i],
  [/\bquit|vap(?:e|ing)|smok|\bsober|drinking/i],
  [/sleep/i],
  [/meditat|mood/i],
  [/skin/i],
  [/medicine|symptom|headache|blood/i],
];
export const unasked = (label: string, theirs = ''): boolean =>
  kept(label, theirs) || (STORE && HEALTH.some(([ours, own]) => ours.test(label) && !(own || ours).test(theirs)));
