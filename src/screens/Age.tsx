// The iPhone app asks a person's age once, before anything else. It is rated 13+ on the App Store, and Apple and
// Anthropic both ask apps with AI in them to know roughly how old people are.
//  - Under 13: the ready-made tools, with no AI and nothing shared.
//  - 13 to 17: everything, with sharing how they use it off to start with (they can turn it on under You).
//  - 18 or over: as on the web link.
// The answer stays on the phone. The web link does not ask: its testers are known to Julian by their link codes.
// Until it is answered nothing is sent to anyone, and the answer itself never is (22 December 2026; silent() in track.ts).
import { blockAi, bootAi } from '../lib/ai';
import { bootTracking, patchSettings } from '../lib/track';
import { Slab, toast } from '../ui/kit';
import { useCalmFrame } from './Journey';

export function Age() {
  useCalmFrame(); // the same calm, flat frame as the first screen it leads to
  const pick = (age: 'u13' | 'teen' | 'adult') => {
    patchSettings({ age, seen: true, ...(age === 'adult' ? {} : { track: false, rec: false }) });
    if (age === 'u13') {
      blockAi();
      toast('Making apps with AI is for 13 and over. The ready-made tools are all yours');
    }
    bootTracking(); // starts only if sharing is on
    bootAi(); // the check whether this phone may use the AI waited for this answer; nothing is sent for under 13
  };
  return (
    <div className="scr age">
      <div className="scr-body">
        <div className="age-in">
          <h1 className="h-make">How old are you?</h1>
          <p className="muted">So the app works the right way for you. Your answer stays on this phone.</p>
        </div>
      </div>
      <div className="scr-foot">
        <Slab size="lg" onClick={() => pick('u13')}>
          Under 13
        </Slab>
        <Slab size="lg" onClick={() => pick('teen')}>
          13 to 17
        </Slab>
        <Slab size="lg" onClick={() => pick('adult')}>
          18 or over
        </Slab>
      </div>
    </div>
  );
}
