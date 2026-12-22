// What is kept from somebody who has said they are under 18 (22 December 2026): calories, losing weight and going without food.
// The AI makes them none of it (ADULTS in the server's rules), so nothing on a screen of ours offers it either. The web link asks
// nobody's age, so nothing changes there.
import { getSettings } from './track';

const KEPT = /calor|macro|fast(ing)?\b|eating window|\bdiet|weight/i;

export const underAge = (): boolean => ['teen', 'u13'].includes(getSettings().age);
/** Whether these words of ours are held back. Whoever typed one of them has named it themselves. */
export const kept = (label: string, typed = ''): boolean => KEPT.test(label) && !KEPT.test(typed) && underAge();
