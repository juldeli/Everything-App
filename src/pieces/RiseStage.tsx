// The first screen's phone and what is behind it. All that moves is in lib/rise.ts; here is only what it moves, and when it may.
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import '../rise.css';
import { NATIVE, STORE } from '../config';
import { PHONE, RISE_APPS, Rise, riseFor, warm } from '../lib/rise';
import { calm } from '../lib/glide';
import { holdMove, isMoving, moves, useSettled } from '../lib/router';
import { sfx } from '../lib/sound';

const n = RISE_APPS.length;
// The kit's smooth spring (--m-smooth in styles.css: Motion's, held against it by scripts/smooth-check.mjs), for a shorter way. It begins at no speed, after a moment in which an
// iPhone may still be drawing (HOLD in lib/pagemove.ts): with the keyboard's own curve the phone was a third of its size from one picture to the next (31 December 2026).
const KEYS: KeyframeAnimationOptions = { duration: 440, delay: 40, fill: 'backwards', easing: 'cubic-bezier(.241, .23, .157, .998)' };
let was = 0; // the app that was on show when they left: there again when they come back

/** From another screen: the phone is full before anybody comes here. */
export const warmRise = () => void warm(was).catch(() => {});

/** Runs the show on the first screen `root` is, and stands aside while somebody writes. */
export function useRise(root: React.RefObject<HTMLDivElement | null>, wish: string, typing: boolean) {
  const [at, setAt] = useState(was);
  const rise = useRef<Rise | null>(null);
  const size = useRef(() => {});
  const [up, setUp] = useState(false);
  // Not while the screen is still sliding in: it began a third of a second after it was put up, half way, and its colours flashed by (30 December 2026).
  const settled = useSettled();
  const [set, setSet] = useState(false);
  const [slid] = useState(isMoving);
  if (up && settled && !set) setSet(true);
  useLayoutEffect(() => {
    const scr = root.current!;
    const q = (c: string) => scr.querySelector<HTMLElement>(c)!;
    const r = new Rise({ scr, page: q('.ri-page'), stand: q('.ri-stand'), things: q('.ri-behind'), phone: q('.ri-phone'), screen: q('.ri-screen'), ask: q('.h-ask'), type: q('.ri-type') }, was, (i) => setAt((was = i)), !slid && moves() && !calm());
    rise.current = r;
    const shown = holdMove(); // the phone is full before the screen moves
    void warm(was).then(shown, shown);
    // As large as there is room for: 24 points are kept clear above and below it.
    const room = q('.ri');
    // The room changes when the box is tapped, when the ideas come and with the keyboard. All is laid out anew once, and then goes there from where it was
    // seen, by place alone: the phone, the words and the box by one clock. Until 30 December 2026 the page was laid out again at every
    // picture of the keyboard, the words leapt 136 points before it moved, and the phone hung over the name.
    let wide = 0;
    let tops = new Map<HTMLElement, number>();
    const [ask, stand, field] = [q('.h-ask'), q('.ri-stand'), q('.h-ask .h-box')];
    let tall = 0;
    const parts = () => {
      const all = [...room.parentElement!.children] as HTMLElement[];
      return [...all.slice(all.indexOf(room) + 1), ...scr.querySelectorAll<HTMLElement>('.h-send, .h-ask .k-mic')];
    };
    const inside = (e: HTMLElement) => e.matches('.h-send, .k-mic'); // it has moves of its own, by `transform`
    const going = new Map<HTMLElement, Animation>();
    const off = (e: HTMLElement) => {
      if (going.get(e)?.playState !== 'running') return 0;
      const c = getComputedStyle(e);
      return inside(e) ? parseFloat(c.translate.split(' ')[1]) || 0 : new DOMMatrix(c.transform).m42;
    };
    const fit = () => {
      const [w, h] = [room.clientWidth, room.clientHeight];
      const k = Math.max(0.2, Math.min((h - 22) / PHONE.h, (w * 0.68) / PHONE.w, 1.5));
      const now = parts();
      const next = new Map(now.map((e) => [e, e.offsetTop]));
      const more = tall ? field.offsetHeight - tall : 0;
      tall = field.offsetHeight;
      const glide = wide === w && room.classList.contains('is-set') && moves() && !calm() && !isMoving();
      if (glide) {
        const by = (e: HTMLElement) => (tops.has(e) ? tops.get(e)! + off(e) - next.get(e)! : 0);
        const lead = by(ask);
        const to = now.map((e) => (tops.has(e) || inside(e) ? by(e) : lead)); // what is new comes along with the box
        now.forEach((e, i) => {
          going.get(e)?.cancel();
          if (Math.abs(to[i]) < 0.5) return void going.delete(e);
          going.set(e, e.animate(inside(e) ? [{ translate: `0 ${to[i]}px` }, { translate: '0 0' }] : [{ transform: `translateY(${to[i]}px)` }, { transform: 'none' }], KEYS));
        });
        // The box opens at its foot on the same clock.
        if (more > 1) field.animate([{ clipPath: `inset(0 0 ${more}px 0 round 24px)` }, { clipPath: 'inset(0 0 0 0 round 24px)' }], KEYS);
        r.follow(w / 2 + room.offsetLeft, room.parentElement!.offsetTop + room.offsetTop + h / 2, k, KEYS);
      }
      // While they write it is not to be seen, and goes and comes back where it stood: a big phone that became a tiny one as the keyboard came up was the worst
      // of his recording. It takes its new size unseen.
      const away = scr.classList.contains('is-typing');
      if (away) return void ([wide, tops] = [w, next]);
      const was = glide && +getComputedStyle(room).opacity > 0.5 ? getComputedStyle(stand).transform : '';
      if (glide) room.style.setProperty('--ri-t', '0s');
      [wide, tops] = [w, next];
      room.style.setProperty('--ri-k', k.toFixed(4));
      room.style.setProperty('--ri-y', (h / 2).toFixed(1) + 'px');
      // The phone by the same clock as the words: a transition that is turned round is cut short by the browser, and the phone ran ahead of them.
      if (!was) return;
      going.get(stand)?.cancel();
      going.set(stand, stand.animate([{ transform: was }, { transform: getComputedStyle(stand).transform }], KEYS));
    };
    size.current = fit;
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(room);
    const mo = new MutationObserver(() => r.paint()); // light to dark
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-dark'] });
    // Once the launch screen's full stop lies on ours (lib/native.ts); on the web, once the page is drawn.
    const go = () => setUp(true);
    const late = window.setTimeout(go, NATIVE && !document.documentElement.dataset.opened ? 1800 : 350);
    window.addEventListener('ev-opened', go);
    return () => {
      shown();
      window.removeEventListener('ev-opened', go);
      window.clearTimeout(late);
      mo.disconnect();
      ro.disconnect();
      r.gone();
      rise.current = null;
    };
  }, [root]);
  const quiet = typing || !!wish.trim();
  useEffect(() => {
    if (!set) return;
    // Its size as the screen stands now, with nothing painted between: on a slow start the words above it had changed since it was measured, and it shrank in sight.
    size.current();
    void root.current?.querySelector<HTMLElement>('.ri-stand')?.getBoundingClientRect();
    root.current?.querySelector('.ri')?.classList.add('is-set'); // from now on another size is a move
    const r = rise.current;
    r?.look();
    let id = 0;
    const look = () => {
      window.clearTimeout(id);
      if (quiet || document.hidden) r?.stop();
      else id = window.setTimeout(() => r?.start(), r?.fresh ? 0 : 900);
    };
    look();
    document.addEventListener('visibilitychange', look);
    return () => {
      window.clearTimeout(id);
      document.removeEventListener('visibilitychange', look);
      r?.stop();
    };
  }, [quiet, set, root]);
  // What they write brings the app of that kind, if it is one of these.
  const hit = riseFor(wish);
  useEffect(() => {
    if (hit >= 0) rise.current?.show(hit);
  }, [hit]);
  const step = (dir: number): number => {
    const r = rise.current;
    if (!r) return at;
    sfx('tap');
    r.stop();
    r.recall();
    const to = (r.going + dir + n) % n;
    r.show(to, dir);
    if (!quiet) window.setTimeout(() => rise.current === r && !document.hidden && r.start(), 2600);
    return to;
  };
  return { at, step, /** The one whose words stand in the box. */ said: () => rise.current?.saying ?? at };
}

/** The phone itself. A swipe brings the next app, and so does a tap (Julian, 1 January 2027: "a tap should go to the next one too"). */
export function RiseStage({ at, onSwipe, onTap }: { at: number; onSwipe: (dir: number) => void; onTap: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  const from = useRef<{ x: number; y: number; id: number; dx: number; on: boolean } | null>(null);
  const put = (dx: number) => box.current?.style.setProperty('--ri-dx', dx.toFixed(1) + 'px');
  const up = (e: React.PointerEvent, cut = false) => {
    const f = from.current;
    if (!f || f.id !== e.pointerId) return;
    from.current = null;
    box.current?.classList.remove('is-held');
    put(0);
    if (cut) return;
    if (f.on ? Math.abs(f.dx) > 34 : false) onSwipe(f.dx < 0 ? 1 : -1);
    else if (!f.on && (e.target as Element).closest('.ri-phone')) onTap();
  };
  return (
    <div
      className="ri"
      ref={box}
      role="img"
      aria-label={`${STORE ? 'A tool' : 'An app'} made here: ${RISE_APPS[at].words}`}
      onPointerDown={(e) => {
        if (NATIVE && e.clientX >= innerWidth - 24) return; // the swipe back (lib/edge.ts)
        box.current?.style.removeProperty('--ri-t');
        from.current = { x: e.clientX, y: e.clientY, id: e.pointerId, dx: 0, on: false }; // a new finger takes over from an old one
      }}
      onPointerMove={(e) => {
        const f = from.current;
        if (!f || f.id !== e.pointerId) return;
        const dx = e.clientX - f.x;
        if (!f.on) {
          if (Math.abs(dx) < 6 || Math.abs(dx) < Math.abs(e.clientY - f.y)) return;
          f.on = true;
          box.current?.classList.add('is-held');
          try {
            e.currentTarget.setPointerCapture(e.pointerId);
          } catch {
            /* fine */
          }
        }
        f.dx = dx;
        put(dx * 0.42); // it leans after the finger, and is not dragged off
      }}
      onPointerUp={up}
      onPointerCancel={(e) => up(e, true)}
    >
      <div className="ri-stand" style={{ width: PHONE.w, height: PHONE.h }}>
        <div className="ri-behind" />
        <div className="ri-shade" />
        <div className="ri-phone" data-phone>
          <div className="ri-screen" />
        </div>
      </div>
    </div>
  );
}
