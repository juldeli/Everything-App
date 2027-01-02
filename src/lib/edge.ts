// The swipe back in the iPhone app, under the finger (30 December 2026). In a web page of our own the phone gives none, so ours pressed Back once the
// finger had lifted, and nothing moved before that. On every other app the page comes along with the finger, and can be put back again.
//
// From You and from the first screen, the two screens the library stays put up behind (App.tsx): the page itself is moved, over the library itself. So
// nothing has to be drawn first, what is typed is still there when it is let go of half way, and only `transform` changes. The spring, the flick that
// decides and how far the screen behind goes are those of the pages inside You (lib/glide.ts: Apple's own numbers). Every other screen, and every
// screen with less motion, keeps the swipe of lib/native.ts, which this one takes the place of by `preventDefault`.
// The library stands to the right of the first screen and to the left of You (Julian, 1 January 2027): out of You it is pulled from the left edge, from behind;
// out of the first screen it is pulled in from the right edge, over it.
import { BEHIND, COAST, calm, spring } from './glide';
import { noMove } from './router';

/** `way`: the screen's own way back, or nothing. */
export function edgePull(way: () => HTMLButtonElement | undefined): void {
  let on: EventTarget | null = null; // what the finger came down on
  let from: { x: number; y: number } | null = null;
  let live: { page: HTMLElement; lib: HTMLElement; app: HTMLElement; back: HTMLButtonElement; p: number; in: boolean } | null = null;
  let right = false; // from the right edge, which brings the library in
  let last: { x: number; t: number }[] = [];
  let runs: Animation[] = [];
  let landed: (() => void) | null = null; // it has been let go of, and this is what happens when it is there

  const pageAt = (p: number, into: boolean): number => (into ? -p * BEHIND * 100 : p * 100);
  const libAt = (p: number, into: boolean): number => (into ? (1 - p) * 100 : -(1 - p) * BEHIND * 100);
  const put = (p: number) => {
    if (!live) return;
    live.p = p;
    live.page.style.transform = `translate3d(${pageAt(p, live.in)}%, 0, 0)`;
    live.lib.style.transform = `translate3d(${libAt(p, live.in)}%, 0, 0)`;
  };
  const clear = () => {
    runs.forEach((a) => a.cancel());
    runs = [];
    if (!live) return;
    live.page.style.transform = live.lib.style.transform = '';
    live.app.removeAttribute('data-edge');
    live = null;
  };
  const let_go = (to: 0 | 1, speed: number) => {
    const l = live!;
    const p = l.p;
    // Where it is at each picture. It is there with the first that is less than a point and a half away: the last hair's breadth of a spring takes longer
    // than all the rest, and the library would not have heard a finger until then.
    const way1: number[] = [];
    spring(p - to, speed, 0.001, (x) => (way1.push(Math.min(1, Math.max(0, to + x))), {}));
    const n = way1.findIndex((q) => Math.abs(q - to) < 0.0035);
    const at = [...(n < 0 ? way1 : way1.slice(0, n)), to];
    if (at.length < 2) at.unshift(p);
    const each = (el: HTMLElement, x: (q: number) => number) => el.animate(at.map((q) => ({ transform: `translate3d(${x(q)}%, 0, 0)` })), { duration: ((at.length - 1) * 1000) / 60, easing: 'linear', fill: 'both' });
    runs = [each(l.page, (q) => pageAt(q, l.in)), each(l.lib, (q) => libAt(q, l.in))];
    const end = (landed = () => {
      if (landed !== end) return;
      landed = null;
      if (to) noMove(() => l.back.click()); // the library is there: nothing is to move again
      clear();
    });
    runs[0].onfinish = end;
  };

  const move = (e: TouchEvent) => {
    if (!from || e.touches.length !== 1) return;
    const { clientX: x, clientY: y } = e.touches[0];
    if (!live) {
      if (e.defaultPrevented) return void (from = null); // something on the page has it
      const [dx, dy] = [(x - from.x) * (right ? -1 : 1), Math.abs(y - from.y)];
      if (dy > 10 && dy > dx) return void (from = null);
      // Taken from its first point on: a browser that has once been left a finger may keep it for a scroll, and says no more of where it is.
      if (dx > 0 && dx >= dy && e.cancelable) e.preventDefault();
      if (dx < 10) return;
      const app = document.getElementById('app');
      const page = app?.querySelector<HTMLElement>(':scope > .scr');
      const lib = app?.querySelector<HTMLElement>(':scope > .lb-stage[hidden]');
      if (!app || !page || !lib) return void (from = null);
      const back = way();
      if (!back) return void (from = null);
      live = { app, page, lib, back, p: 0, in: right };
      app.setAttribute('data-edge', right ? 'in' : '');
      document.querySelectorAll('.is-down').forEach((n) => n.classList.remove('is-down')); // what it came down on is not being pressed
      from.x = x; // from under the finger, with no jump
      last = [];
    }
    if (e.cancelable) e.preventDefault();
    last = [...last.filter((k) => e.timeStamp - k.t < 90), { x, t: e.timeStamp }];
    put(Math.min(1, Math.max(0, ((x - from.x) * (live.in ? -1 : 1)) / live.page.offsetWidth)));
  };
  const up = (e: TouchEvent) => {
    if (!from || !live) return void (from = null);
    from = null;
    const [a, b] = [last[0], last[last.length - 1]];
    const speed = e.type === 'touchend' && b.t > a.t && e.timeStamp - b.t < 90 ? (((b.x - a.x) * (live.in ? -1 : 1)) / (b.t - a.t) / live.page.offsetWidth) * 1000 : 0; // widths a second
    let_go(e.type === 'touchend' && live.p + speed * COAST > 0.5 ? 1 : 0, speed);
  };
  const hears = [['touchmove', move], ['touchend', up], ['touchcancel', up]] as const;
  addEventListener(
    'touchstart',
    (e) => {
      landed?.(); // a finger is down before it was quite there: it is there
      from = null;
      for (const [k, f] of hears) on?.removeEventListener(k, f as EventListener);
      on = null;
      if (live) return void (e.touches.length > 1 && let_go(0, 0));
      const t = e.touches[0];
      if (e.touches.length !== 1 || (t.clientX > 24 && t.clientX < innerWidth - 24) || calm() || document.documentElement.dataset.vt || document.documentElement.hasAttribute('data-kb')) return;
      right = t.clientX > 24;
      if ((right ? /^#\/?start(\?|$)/ : /^#\/?you(\?(?!.*\bin=)|$)/).test(location.hash) && document.querySelector('#app > .lb-stage[hidden]')) {
        from = { x: t.clientX, y: t.clientY };
        // Heard where the finger came down, not by the window: what lies there can be taken off the page meanwhile (the first screen's show changes its
        // cards), and then the window hears no more of that finger.
        on = e.target;
        for (const [k, f] of hears) on!.addEventListener(k, f as EventListener, { passive: k !== 'touchmove' });
      }
    },
    { passive: true },
  );
}
