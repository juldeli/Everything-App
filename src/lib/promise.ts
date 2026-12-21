// One promise, said the same way everywhere (orders A, 21 December 2026, from Cal AI's way: one sentence on the ad, the
// site and the store). A test switch until Julian picks from the deck: ?promise=1 on a link shows the first screen with
// the promise as its headline and the three steps under the box, kept for the tab until ?promise=0 or it closes.
export const PROMISE = "Say the app you want. It\u2019s on your phone.";
export const STEPS = ['Say it', 'It gets made', 'Use it'];

export function promiseOn(): boolean {
  try {
    const q = new URLSearchParams(location.search);
    if (q.get('promise') === '1') sessionStorage.setItem('promise', '1');
    if (q.get('promise') === '0') sessionStorage.removeItem('promise');
    return sessionStorage.getItem('promise') === '1';
  } catch {
    return false;
  }
}
