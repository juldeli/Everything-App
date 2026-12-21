// Asked once (Julian, 13 December 2026): will they help test Everything? Since 21 December it comes when they first
// come back to their library with an app, never before they have made anything (retention: no questions at first open).
//
// A yes lets Julian see what they ask for, the apps made for them, which buttons they tap and how often they use their
// apps, and a recording of their screen in Everything with whatever they type hidden (src/lib/keep.ts, track.ts). Never
// what they put inside their apps. A no changes nothing: the app works the same, with the usual counts only.
// Both answers look the same, so neither is pushed: the ICO's children's code asks for no nudges, and many testers are
// under 18. Under 13s are never asked (the iPhone app gives them no AI and shares nothing). The maker's own device is a
// yes without asking (track.ts). The answer can be changed any time under You.
import { MAKER, NATIVE, PRIVACY_URL } from '../config';
import { heldCount, settleHeld } from '../lib/keep';
import { setHelp } from '../lib/track';
import { Slab } from '../ui/kit';
import { useCalmFrame } from './Journey';

export function Help() {
  useCalmFrame(); // the same calm, flat frame as the first screen it leads to
  return (
    <div className="scr age help">
      <div className="scr-body">
        <div className="age-in help-in">
          <h1 className="h-make">Help make Everything better?</h1>
          <p>While it is being tested, {MAKER} sees:</p>
          <ul className="help-list">
            <li>what you ask for, and the apps it makes you{heldCount() ? ', including the one you just made' : ''}</li>
            <li>which buttons you tap, and how often you use your apps</li>
            <li>a recording of your screen, with what you type hidden</li>
          </ul>
          <p>He never sees what you put in your apps.</p>
          <p className="muted small">
            It could include something personal, like a health app you make, so only say yes if that is fine{NATIVE ? '' : ' and you are 13 or over'}. You can stop any time under You.{' '}
            <a href={PRIVACY_URL} target="_blank" rel="noreferrer">
              Privacy
            </a>
          </p>
        </div>
      </div>
      <div className="scr-foot">
        <Slab size="lg" sound="pick" onClick={() => (setHelp(true), settleHeld(true))}>
          Yes, I’ll help
        </Slab>
        <Slab size="lg" onClick={() => (setHelp(false), settleHeld(false))}>
          No thanks
        </Slab>
      </div>
    </div>
  );
}
