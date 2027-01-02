// A page of its own over an app: in from the right, and out again with the finger that takes it (1 January 2027, Julian on an app's settings, which were a sheet: "I don't know why
// the settings page is like half, and then at the top here we've got something random"). The move is the one the pages inside You have (usePushed in lib/glide.ts).
import { type CSSProperties, type ReactNode, type RefObject, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { usePushed } from '../lib/glide';
import { I, IconBtn, appEl, useSheetFocus } from '../ui/kit';
import { cx } from '../lib/util';

export function PushPage({ open, onClose, title, className, style, behind, children }: { open: boolean; onClose: () => void; title: string; className?: string; style?: CSSProperties; /** The screen it comes over, which goes a little to the left. */ behind: RefObject<HTMLElement | null>; children: ReactNode }) {
  const { shown, leaving, page, under, shade } = usePushed<'on'>(open ? 'on' : null, onClose);
  (under as RefObject<HTMLElement | null>).current = behind.current;
  const box = useSheetFocus(open && !!shown); // (once it is there: it is put on the page a moment after it is asked for)
  const last = useRef(children);
  if (open) last.current = children; // what it showed is kept while it goes
  useEffect(() => {
    if (!open) return;
    const on = (e: KeyboardEvent) => void (e.key === 'Escape' && !document.querySelector('.k-sheet-wrap:not(.is-out)') && (e.stopPropagation(), onClose()));
    window.addEventListener('keydown', on);
    return () => window.removeEventListener('keydown', on);
  }, [open, onClose]);
  useEffect(() => {
    if (!shown && behind.current) behind.current.style.transform = '';
  }, [shown, behind]);
  if (!shown) return null;
  return createPortal(
    <div className="pp" aria-hidden={!open || undefined}>
      <div className="y2-shade" ref={shade} aria-hidden="true" />
      <div className={cx('y2-in pp-page', leaving && 'is-leaving', className)} ref={page} style={style}>
        <div className="pp-box" ref={box} tabIndex={-1} role="dialog" aria-modal="true" aria-label={title}>
          <div className="pp-head">
            <IconBtn label="Back" sound="back" onClick={onClose}>
              <I.back />
            </IconBtn>
            <h2>{title}</h2>
          </div>
          {last.current}
        </div>
      </div>
    </div>,
    appEl(),
  );
}
