// The switch for order H (22 December 2026; the specification is section 4 of the research called refs): each step of the way
// keeps its job, its place and its words, and gets a look, a movement and a feel of its own, from apps outside our kind.
//   ?feel=1                  all six
//   ?feel=first,open,back    only the ones named: first, wait, reveal, open, runup, back
//   ?feel=0                  off again
// Kept for the tab, off by default, on the web link only. ?feel=first with no ?first= shows version a of the three first
// screens (lib/first.ts). To look at the return without waiting, &away=4 shows it as if four days had passed.
//
// None of it is in the iPhone app (Apple: nothing hidden or dormant). There feels() is a no fixed when the app is built, so the
// place that asks says !NATIVE as well (src/config.ts says why), and a file fetched only for this is asked for with
// import.meta.env.VITE_NATIVE written out in full, as in lib/first.ts.
import { LINK, NATIVE } from '../config';

export type Feel = 'first' | 'wait' | 'reveal' | 'open' | 'runup' | 'back';

/** What the link says, in the switch's own words: a list with a name in it that is none of these changes nothing. A function, so that
 *  the iPhone app has no use for it and the bundler leaves it out, names and all. */
function listed(): string[] {
  const said = LINK?.says('feel') || '';
  const good = said.split(',').every((x) => ['1', 'first', 'wait', 'reveal', 'open', 'runup', 'back'].includes(x));
  return (LINK?.kept('feel', 'feel', good ? [said] : [], '0') || '').split(',');
}
const on: readonly string[] = NATIVE ? [] : listed();

/** Whether this step shows the feel of its own. */
export const feels = (name: Feel): boolean => !NATIVE && (on.includes('1') || on.includes(name));

// Version a, when no version is asked for by name: put where lib/first.ts keeps its own switch and reads it from. PUT says it was
// put there by this file, so that ?feel=0 brings back the screen everyone gets.
const PUT = 'feel-first';
if (LINK) {
  try {
    const named = LINK.says('first') !== null;
    if (named) LINK.forget(PUT);
    if (feels('first')) {
      if (!named && !LINK.kept('first', 'first', [])) {
        sessionStorage.setItem('first', 'a');
        sessionStorage.setItem(PUT, '1');
      }
    } else if (sessionStorage.getItem(PUT)) {
      LINK.forget('first');
      LINK.forget(PUT);
    }
  } catch {
    /* no storage: nothing is kept, as if the link had said nothing (LINK.kept says the same) */
  }
}
