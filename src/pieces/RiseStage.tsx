// The first screen's phone and what is behind it. All that moves is in lib/rise.ts; here is only what it moves, and when it may.
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import '../rise.css';
import { NATIVE, STORE } from '../config';
import { PHONE, RISE_APPS, Rise, riseFor, warm } from '../lib/rise';
import { holdMove, isMoving, useSettled } from '../lib/router';
import { sfx } from '../lib/sound';

const n = RISE_APPS.length;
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
    const r = new Rise({ scr, page: q('.ri-page'), stand: q('.ri-stand'), things: q('.ri-behind'), phone: q('.ri-phone'), screen: q('.ri-screen'), ask: q('.h-ask'), type: q('.ri-type') }, was, (i) => setAt((was = i)));
    rise.current = r;
    const shown = holdMove(); // the phone is full before the screen moves
    void warm(was).then(shown, shown);
    // As large as there is room for: 24 points are kept clear above and below it.
    const room = q('.ri');
    const fit = () => {
      const k = Math.max(0.3, Math.min((room.clientHeight - 22) / PHONE.h, (room.clientWidth * 0.68) / PHONE.w, 1.5));
      room.style.setProperty('--ri-k', k.toFixed(4));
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
    let id = 0;
    const look = () => {
      window.clearTimeout(id);
      if (quiet || document.hidden) r?.stop();
      else id = window.setTimeout(() => r?.start(slid), r?.fresh ? 0 : 900);
    };
    look();
    document.addEventListener('visibilitychange', look);
    return () => {
      window.clearTimeout(id);
      document.removeEventListener('visibilitychange', look);
      r?.stop();
    };
  }, [quiet, set, slid, root]);
  // What they write brings the app of that kind, if it is one of these.
  const hit = riseFor(wish);
  useEffect(() => {
    if (hit >= 0) rise.current?.show(hit);
  }, [hit]);
  const step = (dir: number) => {
    const r = rise.current;
    if (!r) return;
    sfx('tap');
    r.stop();
    r.show((r.at + dir + n) % n);
    if (!quiet) window.setTimeout(() => rise.current === r && !document.hidden && r.start(), 2600);
  };
  return { at, step, /** The one whose words stand in the box. */ said: () => rise.current?.saying ?? at };
}

/** The phone itself. A swipe brings the next app, a tap puts what was asked for into the box. */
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
