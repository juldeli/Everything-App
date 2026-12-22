// A note over an open app that wants something only a yes to the AI question allows (22 December 2026, row 5.3 of
// tests/launch.md): its AI part, or a look-up, after "Not now", with "AI permission" off, or before the question was ever put.
// An app never brings the whole question up by itself: "Review" opens it, and the app gets its answer if they agree. Closing the
// note is a no, and the app carries on without. It hangs under our own strip, where neither the keyboard nor a sheet of the app
// covers it. Drawn by ui/consent.tsx, so AppFrame.tsx needs nothing for it: it waits for agreeToAi() as it always did.
import { useEffect } from 'react';
import { closeNeed, reviewNeed, useNeed } from '../lib/consent';
import { useRoute } from '../lib/router';
import { I, IconBtn, Slab } from '../ui/kit';

export function NeedsOk() {
  const need = useNeed();
  const { parts } = useRoute();
  const open = parts[0] === 't' ? parts[1] : '';
  // The app was closed while it waited: it is told no, and nobody is asked about an app that is not there.
  useEffect(() => {
    if (need && need.app !== open) closeNeed();
  }, [need, open]);
  if (!need || need.app !== open) return null;
  return (
    <div className="nk" role="status">
      {/* A look-up goes to the place it is looked up in, never to Claude, so its line says something else. */}
      <p>{need.look ? 'This needs your OK to look things up' : 'This needs your OK to send it to Claude'}</p>
      <Slab size="sm" tone="acc" sound="pick" onClick={reviewNeed}>
        Review
      </Slab>
      <IconBtn label="Close" sound="back" onClick={closeNeed}>
        <I.close />
      </IconBtn>
    </div>
  );
}
