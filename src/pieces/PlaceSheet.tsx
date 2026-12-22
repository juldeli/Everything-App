// The sheet an app opens the first time it wants to know where the phone is (a run or a walk): the person says yes for this
// app, by name, and no other app is allowed by it. The phone's own question still follows, once, for Everything.
import { Sheet, Slab } from '../ui/kit';
import { NATIVE } from '../config';

export function PlaceSheet({ open, name, onDone }: { open: boolean; name: string; onDone: (ok: boolean) => void }) {
  return (
    <Sheet open={open} onClose={() => onDone(false)} title={`Let ${name} use where you are?`}>
      <div className="ad-body">
        <p className="small muted">{NATIVE ? 'Only while it is tracking, even with the screen locked. It stays on your phone.' : 'Only while it is open and tracking. It stays on your phone.'}</p>
        <Slab size="lg" wide onClick={() => onDone(true)}>
          Yes, for this app
        </Slab>
        <Slab size="lg" wide onClick={() => onDone(false)}>
          Not now
        </Slab>
      </div>
    </Sheet>
  );
}
