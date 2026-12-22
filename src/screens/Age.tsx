// The iPhone app asks a person's age once, before anything else. It is rated 13+ on the App Store, and Apple and
// Anthropic both ask apps with AI in them to know roughly how old people are.
//  - Under 13: the ready-made apps, with no AI and nothing shared.
//  - 13 to 17: everything, with sharing how they use it off to start with (they can turn it on under You).
//  - 18 or over: as on the web link, but nothing is counted before they have been asked (ShareAsk in ui/consent.tsx).
// The answer is kept on the phone. Its age group goes to our own server with each request (row 2.4 of tests/launch.md),
// which keeps none of it; it is never counted (track.ts). The web link does not ask: its testers are known to Julian by
// their link codes. Until it is answered nothing is sent to anyone (22 December 2026; silent() in track.ts).
//
// Tapping an answer also accepts the Terms of Use and the Content rules (22 December 2026, row 3.4): the line says so, both
// open from it, and the yes is kept with their version (terms.ts) before anything can be made. A thumb that hit the wrong
// answer can put it right once; after that the answer is fixed.
import '../you.css';
import { useState } from 'react';
import { SHARE_FIRST } from '../config';
import { blockAi, bootAi } from '../lib/ai';
import { href } from '../lib/router';
import { acceptTerms } from '../lib/terms';
import { bootTracking, patchSettings } from '../lib/track';
import { Slab } from '../ui/kit';
import { useCalmFrame } from './Journey';

type Ages = 'u13' | 'teen' | 'adult';
const SAID: Record<Ages, string> = { u13: 'Under 13', teen: '13 to 17', adult: '18 or over' };

export function Age() {
  useCalmFrame(); // the same calm, flat frame as the first screen it leads to
  const [said, setSaid] = useState<Ages | ''>(''); // tapped, and asked whether it is right
  const [again, setAgain] = useState(false); // put right once: the next answer counts at once
  const pick = (age: Ages) => {
    if (!again) return setSaid(age);
    keep(age);
  };
  const keep = (age: Ages) => {
    acceptTerms();
    patchSettings({ age, seen: true, ...(age === 'adult' && SHARE_FIRST === 'adult' ? {} : { track: false, rec: false }) });
    if (age === 'u13') blockAi(); // the page they come to says why (Ready.tsx)
    bootTracking(); // starts only if sharing is on
    bootAi(); // the check whether this phone may use the AI waited for this answer; nothing is sent for under 13
  };
  if (said)
    return (
      <div className="scr age">
        <div className="scr-body">
          <div className="age-in">
            <h1 className="h-make">{SAID[said]}. Is that right?</h1>
            <p className="muted">You can put it right now. After that it cannot be changed.</p>
          </div>
        </div>
        <div className="scr-foot">
          <Slab size="lg" onClick={() => keep(said)}>
            Yes, that is right
          </Slab>
          <Slab size="lg" sound="back" onClick={() => (setSaid(''), setAgain(true))}>
            No, change it
          </Slab>
        </div>
      </div>
    );
  return (
    <div className="scr age">
      <div className="scr-body">
        <div className="age-in">
          <h1 className="h-make">How old are you?</h1>
          <p className="muted">So the app works the right way for you. Your age group goes to our server with what you ask for, and is not kept there.</p>
        </div>
      </div>
      <div className="scr-foot">
        <p className="ag-terms">
          By tapping an answer you accept the <a href={href('page/terms')}>Terms of Use</a> and the <a href={href('page/rules')}>Content rules</a>.
        </p>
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
