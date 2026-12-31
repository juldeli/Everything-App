import { type ReactNode, useEffect, useRef, useState } from 'react';
import { haptic } from '../lib/native';
import { cx } from '../lib/util';
import { Slab } from './kit';

const HOLD = 900;
/** A button for what cannot be undone. It fills under the finger and goes when it is full; let go of early it drains (31 December 2026, his video, "hold
 *  to confirm"). Somebody who cannot hold taps it twice; a screen reader or a keyboard presses it as ever. The same in a mini app: data-hold, kit.js. */
export function Hold({ onDone, busy, className, children }: { onDone: () => void; busy: boolean; className?: string; children: (ask: boolean) => ReactNode }) {
  const [held, setHeld] = useState(false);
  const [ask, setAsk] = useState(false);
  const t = useRef(0);
  const back = useRef(0);
  const at = useRef(0); // when it was tapped the first time
  const eat = useRef(false); // the click that comes as the finger lifts after a whole hold
  const off = () => {
    window.clearTimeout(t.current);
    setHeld(false);
  };
  useEffect(() => () => (window.clearTimeout(t.current), window.clearTimeout(back.current)), []);
  const go = () => {
    off();
    setAsk(false);
    at.current = 0;
    haptic('knock');
    onDone();
  };
  return (
    <Slab
      size="lg"
      className={cx('k-holds', className)}
      data-held={busy ? 'full' : held ? '' : undefined}
      aria-disabled={busy || undefined}
      onPointerDown={() => {
        eat.current = false;
        if (busy) return;
        setHeld(true);
        window.clearTimeout(t.current);
        t.current = window.setTimeout(() => {
          eat.current = true;
          go();
        }, HOLD);
      }}
      onPointerUp={off}
      onPointerCancel={off}
      onPointerLeave={off}
      onClick={(e) => {
        if (eat.current || busy) return void (eat.current = false);
        const now = Date.now();
        if (e.detail === 0 || (at.current && now - at.current > 350)) return go();
        if (at.current) return;
        at.current = now;
        setAsk(true);
        back.current = window.setTimeout(() => {
          at.current = 0;
          setAsk(false);
        }, 5000);
      }}
    >
      {children(ask)}
    </Slab>
  );
}
