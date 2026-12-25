// Random tapping on our own apps with Bombadil (antithesishq/bombadil, MIT, 0.9.0): its rules for crashes, and three of ours.
export * from "@antithesishq/bombadil/browser/defaults/properties";
// only what a thumb does: no reloads, no mouse, no changing size
export { clicks, scroll, inputs } from "@antithesishq/bombadil/browser/defaults/actions";
import { always, eventually, now } from "@antithesishq/bombadil";
import { actions, extract } from "@antithesishq/bombadil/browser";
const text = extract((s) => (s.document.body?.innerText ?? ""));
const wide = extract((s) => s.document.documentElement.scrollWidth - s.window.innerWidth);
// words that only a mistake in the code puts on a screen
const bad = text.map((t) => (t.match(/\b(?:NaN|undefined|Invalid Date|Infinity)\b|\[object \w+\]/) ?? [null])[0]);
export const noBrokenWords = always(() => bad.current === null);
export const neverBlank = always(now(() => text.current.trim().length < 3).implies(eventually(() => text.current.trim().length >= 3).within(3, "seconds")));
export const neverWider = always(now(() => wide.current > 1).implies(eventually(() => wide.current <= 1).within(3, "seconds")));
export const wait = actions(() => ["Wait"]); // there is always something to do, also while a screen moves
