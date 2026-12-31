// The sheet an app opens before it is told where the phone is (a run or a walk): the person says yes for this app, by name,
// each time it is opened, and no other app is allowed by it. The first time, the phone's own question follows, so in the
// iPhone app this has one button (Apple's advice on a screen that comes before its own question); closing it is a no.
// Until the phone has been asked there is no closing it either (Apple's guide to privacy: no way to leave such a screen without seeing the phone's own
// question; 30 December 2026). Our page can't see whether it has, so Continue leaves a mark.
import '../sheets.css';
import { Sheet, Slab } from '../ui/kit';
import { NATIVE } from '../config';
import { useStore, write } from '../lib/store';
import { Drawing } from './Moment';

const ASKED = 'place-asked';

export function PlaceSheet({ open, name, onDone }: { open: boolean; name: string; onDone: (ok: boolean) => void }) {
  const asked = useStore<boolean>(ASKED, false);
  return (
    <Sheet open={open} onClose={NATIVE && !asked ? undefined : () => onDone(false)} title={NATIVE ? `${name} measures how far you go` : `Let ${name} use where you are?`}>
      {/* sh-wrap: the sentence that asks is the one that says why, so it is never cut (22 December 2026). */}
      <div className="ad-body sh-wrap pl-place">
        <Drawing name="pin" size={112} />
        <p className="small muted">{NATIVE ? 'It uses where you are, only while it is open and measuring. It stays on your phone.' : 'Only while it is open and tracking. It stays on your phone.'}</p>
        <Slab size="lg" wide onClick={() => (NATIVE && write(ASKED, true), onDone(true))}>
          {NATIVE ? 'Continue' : 'Yes, for this app'}
        </Slab>
        {!NATIVE && (
          <Slab size="lg" wide onClick={() => onDone(false)}>
            Not now
          </Slab>
        )}
      </div>
    </Sheet>
  );
}
