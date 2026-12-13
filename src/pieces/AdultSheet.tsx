// The screen a written app opens with host.adult(): one question, asked once, whether the person is 18 or over, so that a
// looks app shows a score of how someone looks to adults only (Julian, 13 December 2026: scores for 18 and over). The two
// answers look the same (the ICO's children's code: no nudges). The answer is kept with the settings, where the iPhone
// app's own age question at the start already puts it, so neither is ever asked twice. Nothing is sent but that it was
// answered.
import { Sheet, Slab } from '../ui/kit';

export function AdultSheet({ open, onDone }: { open: boolean; onDone: (adult: boolean | null) => void }) {
  return (
    <Sheet open={open} onClose={() => onDone(null)} title="Are you 18 or over?">
      <div className="ad-body">
        <p className="small muted">Some parts of this app, like a score for how someone looks, are only for adults. You are asked once.</p>
        <Slab size="lg" wide onClick={() => onDone(true)}>
          Yes, 18 or over
        </Slab>
        <Slab size="lg" wide onClick={() => onDone(false)}>
          No, under 18
        </Slab>
      </div>
    </Sheet>
  );
}
