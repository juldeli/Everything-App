// Apps that were removed wait here for 30 days with everything in them, and one tap puts one back where it stood (1 January 2027). The idea is
// @peterdev934's ("I gave deleted files a tray instead of a trash can", design/motion-sources.md); the 30 days are the iPhone's own, for photos.
import { useEffect, useRef, useState } from 'react';
import { daysLeft, deleteTool, getGone, type Gone, removeTool, restoreTool, useGone } from '../lib/tools';
import type { Tool } from '../recipe/types';
import { markStyle, useLook } from '../screens/Home';
import { track } from '../lib/track';
import { Hold } from '../ui/Hold';
import { Sheet, toast, untoast } from '../ui/kit';
import { cx } from '../lib/util';
import { shred } from './Moment';
import '../tray.css';

/** What it takes at the foot of the library: itself and the gap over it. */
export const TRAY = 76;

/** Removed, and the note at the bottom brings it back. */
export function takeAway(tool: Tool): void {
  removeTool(tool.id);
  toast(`${tool.name} removed`, () => putBack(tool, 'undo'));
}
function putBack(tool: Tool, how: string): void {
  restoreTool(tool.id);
  track('tool_back', { def: tool.def, how });
}

function Tile({ tool, fresh }: { tool: Tool; fresh?: boolean }) {
  const look = useLook(tool);
  return (
    <span className={cx('tr-tile', look.app && 'h-mk', fresh && 'is-new')} style={look.app ? markStyle(look.acc) : undefined} aria-hidden="true">
      <span className="h-icon2-mark" style={{ fontFamily: look.face }}>
        {look.mark}
        <i />
      </span>
    </span>
  );
}

/** At the foot of the library, only while something is in it. */
export function Tray() {
  const gone = useGone();
  const [open, setOpen] = useState(false);
  if (!gone.length && !open) return null;
  const n = gone.length;
  return (
    <>
      {n > 0 && (
        <button type="button" className="tr" onClick={() => setOpen(true)} aria-label={`Recently removed, ${n} ${n === 1 ? 'app' : 'apps'}`}>
          <span className="tr-slot" data-n={Math.min(n, 3)}>
            {gone
              .slice(0, 3)
              .reverse()
              .map((g) => (
                <Tile key={g.tool.id} tool={g.tool} fresh={Date.now() - g.at < 1500} />
              ))}
          </span>
          <span className="tr-words">
            <b>Recently removed</b>
            <small>{n === 1 ? gone[0].tool.name : `${n} apps`}</small>
          </span>
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M9 5l7 7-7 7" />
          </svg>
        </button>
      )}
      <GoneSheet open={open} onClose={() => setOpen(false)} />
    </>
  );
}

/** Also opened from You, for when the last app was removed and there is no library to stand at the foot of. */
export function GoneSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const gone = useGone();
  const last = useRef(gone); // the last one goes back: it stays in the list while the sheet goes down, or an empty one was seen
  if (gone.length) last.current = gone;
  useEffect(() => {
    if (open) untoast(); // "Weight removed" lay over Weight's own row
  }, [open]);
  return (
    <Sheet open={open} onClose={onClose} title="Recently removed">
      <GoneList gone={last.current} onEmpty={onClose} />
    </Sheet>
  );
}

function GoneList({ gone, onEmpty }: { gone: Gone[]; onEmpty: () => void }) {
  const [busy, setBusy] = useState(false);
  return (
    <div className="sh-body tr-body">
      <p>Everything in them is still there. After the days shown, they go for good.</p>
      <ul className="tr-list">
        {gone.map((g) => (
          <li key={g.tool.id}>
            <Tile tool={g.tool} />
            <span className="tr-words">
              <b>{g.tool.name}</b>
              <small>
                {daysLeft(g)} {daysLeft(g) === 1 ? 'day' : 'days'} left
              </small>
            </span>
            <button
              type="button"
              className="tr-back"
              aria-label={`Put back ${g.tool.name}`}
              onClick={() => {
                putBack(g.tool, 'tray');
                if (!getGone().length) onEmpty();
              }}
            >
              Put back
            </button>
          </li>
        ))}
      </ul>
      <Hold
        busy={busy}
        className="t-danger"
        onDone={() => {
          setBusy(true);
          for (const g of gone) deleteTool(g.tool.id);
          track('tray_emptied', { n: gone.length });
          onEmpty();
          shred();
        }}
      >
        {(ask) => (ask ? 'Tap again to delete' : gone.length === 1 ? 'Hold to delete it now' : 'Hold to delete all now')}
      </Hold>
    </div>
  );
}
