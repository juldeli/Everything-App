// The last picture of an app, in the place where the app is about to be (lib/still.ts, 23 December 2026).
import '../moves.css';
import { useLayoutEffect, useRef, useState } from 'react';
import { holdMove } from '../lib/router';

/** `wait`: a screen that is coming up does not start to move before this is drawn. */
export function StillFrame({ page, className, style, wait, onUp }: { page: string; className: string; style?: React.CSSProperties; wait?: boolean; onUp?: () => void }) {
  const [doc] = useState(page); // a newer picture, taken while this one is on show, is for the next time: it would start again as a bare page
  const up = useRef<() => void>(() => undefined);
  useLayoutEffect(() => {
    if (wait) up.current = holdMove();
    return () => up.current();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return <iframe className={className} style={style} title="" tabIndex={-1} aria-hidden="true" sandbox="" srcDoc={doc} onLoad={() => (up.current(), onUp?.())} />;
}
