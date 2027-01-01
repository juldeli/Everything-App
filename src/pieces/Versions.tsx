// "Undo the last change", seen first (1 January 2027). In an app's menu that line may be tapped days after the change, when nobody remembers what
// it did, and it went back unseen. Now the two lie over each other with a line to pull, and only the button under them changes anything.
// The model: the version history of Peter (@peterdev934, x.com/peterdev934/status/2131592379060896231): see each version, compare, then restore.
// The line is the one that crosses an app when a change lands (Customise.tsx, Before). Nothing here is sent anywhere.
import { animate, motion, useMotionValue, useMotionValueEvent, useTransform } from 'motion/react';
import { type ReactElement, useMemo, useRef, useState } from 'react';
import { appHtml, prevHtml } from '../lib/make';
import { haptic } from '../lib/native';
import { drawn, isPlan, keptAs } from '../lib/plans';
import { asBack, pastOf } from '../lib/remake';
import { sfx } from '../lib/sound';
import { PUSH } from '../lib/spring';
import { cx } from '../lib/util';
import { Sheet, Slab } from '../ui/kit';
import { AppPic } from './AppPic';
import { pictureOf } from './picture';
import '../versions.css';

const calm = (): boolean => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

export function Versions({ id, open, onClose, onGo }: { id: string; open: boolean; onClose: () => void; onGo: () => void }): ReactElement {
  return (
    <Sheet open={open} onClose={onClose} title="Compare the two">
      {open && <Two id={id} onClose={onClose} onGo={onGo} />}
    </Sheet>
  );
}

function Two({ id, onClose, onGo }: { id: string; onClose: () => void; onGo: () => void }): ReactElement {
  // As it stood when the sheet opened: what the app saves meanwhile does not start the pictures again.
  const [now, other, ask, again] = useMemo(() => {
    const kept = prevHtml(id);
    const page = isPlan(keptAs(id)) ? drawn(kept) : kept;
    const p = pastOf(id);
    const redo = !!p.was && p.was.asks.length > p.asks.length; // it has been taken back once: the other one is the one with the change
    return [pictureOf(id, appHtml(id)), pictureOf(id, page, asBack(id, kept)), (redo ? p.was!.asks : p.asks).slice(-1)[0] || '', redo] as const;
  }, [id]);
  const at = useMotionValue(0); // how much of the other one is seen, from the left, 0 to 1
  const clip = useTransform(at, (v) => `inset(0 ${(1 - v) * 100}% 0 0)`);
  const left = useTransform(at, (v) => v * 100 + '%');
  const [side, setSide] = useState<-1 | 0 | 1>(-1); // which one fills it: now, both, the other
  const last = useRef<-1 | 0 | 1>(-1);
  useMotionValueEvent(at, 'change', (v) => {
    const s = v > 0.97 ? 1 : v < 0.03 ? -1 : 0;
    if (s === last.current) return;
    last.current = s;
    setSide(s);
  });
  const box = useRef<HTMLDivElement>(null);
  const finger = useRef<number | null>(null);
  const to = (v: number) => (calm() ? at.set(v) : void animate(at, v, PUSH));
  const move = (e: React.PointerEvent) => {
    const b = box.current?.getBoundingClientRect();
    if (finger.current !== e.pointerId || !b) return;
    const v = Math.max(0, Math.min(1, (e.clientX - b.left) / b.width));
    if ((v === 0 || v === 1) && at.get() !== v) void haptic('light'); // it has come to the end
    at.set(v);
  };
  const was = again ? 'With the change' : 'Before';
  const pick = (v: 0 | 1) => () => (sfx('tap'), to(v));
  return (
    <div className="vs">
      {ask && (
        <p className="vs-ask" data-own>
          You asked: “{ask}”
        </p>
      )}
      <div className="vs-tabs">
        <button type="button" className={cx(side === 1 && 'is-on')} aria-pressed={side === 1} onClick={pick(1)}>
          {was}
        </button>
        <button type="button" className={cx(side === -1 && 'is-on')} aria-pressed={side === -1} onClick={pick(0)}>
          Now
        </button>
      </div>
      <div
        ref={box}
        className="vs-two"
        onPointerDown={(e) => {
          e.stopPropagation(); // this finger pulls the line, never the sheet
          finger.current = e.pointerId; // a new finger takes the place of an old one
          at.stop();
          e.currentTarget.setPointerCapture(e.pointerId);
          move(e);
        }}
        onPointerMove={move}
        onPointerUp={() => (finger.current = null)}
        onPointerCancel={() => (finger.current = null)}
      >
        <AppPic page={now} />
        <motion.div className="vs-was" style={{ clipPath: clip }}>
          <AppPic page={other} onStand={() => finger.current === null && at.get() === 0 && to(0.5)} />
        </motion.div>
        <motion.i className="vs-line" style={{ left }} aria-hidden="true">
          <b />
        </motion.i>
      </div>
      <Slab tone="acc" size="lg" onClick={onGo}>
        {again ? 'Bring the change back' : 'Go back to before'}
      </Slab>
      <Slab size="lg" onClick={onClose}>
        Keep it as it is
      </Slab>
    </div>
  );
}
