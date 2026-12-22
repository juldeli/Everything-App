// An app that did not start properly, in the App Store version (22 December 2026, row 8.3 of tests/launch.md): one line at its foot,
// and nothing is sent anywhere until they tap "Fix it". The web link still mends an app by itself (AppFrame.tsx).
import '../sheets.css';
import { ours } from '../lib/host';
import { aiKitOf, kitOf } from '../lib/kit';
import { prevHtml, undoApp } from '../lib/make';
import { track } from '../lib/track';
import { Slab, toast } from '../ui/kit';

/**
 * What can be done about it. 'fix': the AI writes it again. 'undo': it is one of our own that a change broke, and those are too long
 * to be written again (writeApp in lib/make.ts), so the change is taken back. '': nothing here would help, so nothing is offered.
 */
export const remedy = (id: string, html: string): '' | 'fix' | 'undo' => (ours(html) ? '' : kitOf(html) && !aiKitOf(html) ? (prevHtml(id) ? 'undo' : '') : 'fix');

// "Not now" holds for this version of the app until Everything is opened afresh: some faults do no harm.
const left = new Set<string>();
const key = (id: string, html: string): string => id + ':' + html.length;
export const leftAlone = (id: string, html: string): boolean => left.has(key(id, html));

export function FaultLine({ id, html, onFix, onDone }: { id: string; html: string; onFix: () => void; onDone: () => void }) {
  const undo = remedy(id, html) === 'undo';
  return (
    <div className="ap-fault" role="alert">
      <p>This app did not start properly. {undo ? 'Undo the last change?' : 'Fix it?'}</p>
      <span>
        <Slab
          onClick={() => {
            track('app_fault', { how: 'no' });
            left.add(key(id, html));
            onDone();
          }}
        >
          Not now
        </Slab>
        <Slab
          tone="acc"
          sound="pick"
          onClick={() => {
            track('app_fault', { how: undo ? 'undo' : 'fix' });
            if (!undo) return onFix();
            onDone();
            undoApp(id);
            toast('Put back. Undo again to return');
          }}
        >
          {undo ? 'Undo it' : 'Fix it'}
        </Slab>
      </span>
    </div>
  );
}
