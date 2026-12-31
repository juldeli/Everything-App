/** A button that does its work as the finger lifts, and not when the phone says "click" (31 December 2026, Julian's recording: the first press on Home in an app did
 *  nothing, twice out of twice). An iPhone sends no click when anything that can be tapped comes into sight between the touch and the lifting of the finger: it takes
 *  the tap for a mouse passing over (WebKit, ContentChangeObserver and WebPage::handleSyntheticClick). So a button whose touch puts something up under it is
 *  pressed by hand, here. The phone's own click, where one does come, is let go by: it would press what has come to lie under the finger. */
export function pressNow(b: HTMLElement): void {
  const eat = (e: MouseEvent) => {
    if (!e.isTrusted) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    off();
  };
  const off = () => {
    window.clearTimeout(t);
    window.removeEventListener('click', eat, true);
    window.removeEventListener('pointerdown', off, true);
  };
  window.addEventListener('click', eat, true);
  window.addEventListener('pointerdown', off, true); // a new finger, a new tap
  const t = window.setTimeout(off, 700);
  b.click();
}
/** Whether a finger that lifts here still means this button: a thumb rolls a little. */
export function stillOn(b: HTMLElement, x: number, y: number): boolean {
  const r = b.getBoundingClientRect();
  return x > r.left - 20 && x < r.right + 20 && y > r.top - 20 && y < r.bottom + 20;
}
