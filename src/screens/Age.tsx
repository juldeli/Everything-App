// The iPhone app asks a person's age once, before anything else. Apple and
// Anthropic both ask apps with AI in them to know roughly how old people are.
//  - Under 13: the ready-made apps, with no AI and nothing shared.
//  - 13 to 17: the ready-made apps and what those look up, with no AI (Julian, 24 December 2026: adults only at launch; tooYoung in track.ts).
//    Sharing how they use it is off to start with (they can turn it on under You).
//  - 18 or over: as on the web link, but nothing is counted before they have been asked (ShareAsk in ui/consent.tsx).
// The answer is kept on the phone. Its age group goes to our own server with each request (row 2.4 of tests/launch.md),
// which keeps none of it; it is never counted (track.ts). The web link does not ask: its testers are known to Julian by
// their link codes. Until it is answered nothing is sent to anyone (22 December 2026; silent() in track.ts).
//
// Tapping an answer also accepts the Terms of Use and the Content rules (22 December 2026, row 3.4): the line says so, both
// open from it, and the yes is kept with their version (terms.ts) before anything can be made. A thumb that hit the wrong
// answer can put it right once; after that the answer is fixed.
//
// Then Apple's own question, where the phone has one (lib/age.ts, the same day): the stricter of the two is what is kept. Under 13 from
// us is the strictest there is, so Apple is not asked. Until its sheet is answered there is no age, so nothing is sent.
import '../you.css';
import { useEffect, useRef, useState } from 'react';
import { APPLE_AGE, SHARE_FIRST } from '../config';
import { type Ages, askApple, stricter } from '../lib/age';
import { blockAi, bootAi } from '../lib/ai';
import { href, moves, step } from '../lib/router';
import { warmRise } from '../pieces/RiseStage';
import { acceptTerms } from '../lib/terms';
import { bootTracking, patchSettings, tooYoung } from '../lib/track';
import { Slab, toast } from '../ui/kit';
import { NATIVE } from '../config';
import { MENUS } from '../lib/menus';
import { useCalmFrame } from './Journey';

const SAID: Record<Ages, string> = { u13: 'Under 13', teen: '13 to 17', adult: '18 or over' };

export function Age() {
  useCalmFrame(); // the same calm, flat frame as the first screen it leads to
  const [said, setSaid] = useState<Ages | ''>(''); // tapped, and asked whether it is right
  const [again, setAgain] = useState(false); // put right once: the next answer counts at once
  const [wait, setWait] = useState<Ages | ''>(''); // answered here, and Apple's sheet may be up
  const [slow, setSlow] = useState(false); // nothing for ten seconds: a way on. With Apple's sheet over it, nobody can tap it
  const sure = useRef<Ages | ''>(''); // what has been kept
  const busy = useRef(false);
  useEffect(warmRise, []); // the first screen, which comes next, has its phone full from its first picture
  const pick = (age: Ages) => {
    if (!again) return step('push', () => setSaid(age));
    void keep(age);
  };
  const keep = async (age: Ages) => {
    acceptTerms();
    if (age === 'u13') return settle(age);
    if (busy.current) return;
    busy.current = true;
    // Only when there is a moment to wait for: with no question from Apple these words were there for a single picture (30 December 2026).
    const soon = window.setTimeout(() => setWait(age), 150);
    const t = window.setTimeout(() => setSlow(true), 10000);
    const apples = await askApple();
    window.clearTimeout(soon);
    window.clearTimeout(t);
    const both = stricter(age, apples);
    // They had gone on without it, and it came after all: it still counts when it is the stricter.
    if (sure.current && both === sure.current) return;
    settle(both);
    if (APPLE_AGE && both !== age) toast(`Your Apple Account says ${both === 'u13' ? 'you are under 13' : 'you are 13 to 17'}, so we go by that.`);
  };
  const settle = (age: Ages) => {
    const here = !sure.current; // (or they are past this screen already)
    sure.current = age;
    const put = () => {
      patchSettings({ age, seen: true, ...(age === 'adult' && SHARE_FIRST === 'adult' ? {} : { track: false, rec: false }) });
      if (tooYoung(age)) blockAi(); // the page they come to says why (Ready.tsx)
      // Once the answer is kept, never before, and when the next screen has come: what they fetch would hold up the slide.
      window.setTimeout(() => {
        bootTracking(); // starts only if sharing is on
        bootAi(); // the check whether this phone may use the AI waited for this answer; nothing is sent for under 13
      }, moves() ? 600 : 0);
    };
    if (here) step('push', put);
    else put();
  };
  if (wait)
    return (
      <div className="scr age">
        <div className="scr-body">
          <div className="age-in" role="status">
            <h1 className="h-make">One moment</h1>
          </div>
        </div>
        {slow && (
          <div className="scr-foot">
            <Slab size="lg" onClick={() => settle(wait)}>
              Continue
            </Slab>
          </div>
        )}
      </div>
    );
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
          <Slab size="lg" onClick={() => void keep(said)}>
            Yes, that is right
          </Slab>
          <Slab size="lg" sound="back" onClick={() => step('pop', () => (setSaid(''), setAgain(true)))}>
            No, change it
          </Slab>
        </div>
      </div>
    );
  return (
    <div className={MENUS ? 'scr age mn-age' : 'scr age'}>
      <div className="scr-body">
        {MENUS && (
          <div className="mn-fan" aria-hidden="true">
            {['kit-habits', 'kit-calories', 'kit-flashcards'].map((x) => (
              <img key={x} src={`posters/${x}.webp`} alt="" draggable={false} />
            ))}
          </div>
        )}
        <div className="age-in">
          <h1 className="h-make">How old are you?</h1>
          <p className="muted" style={{ textWrap: 'balance' }}>So what you see is right for your age. Your age group is sent with what you ask for. We never keep your age group.</p>
        </div>
      </div>
      <div className="scr-foot">
        <p className="ag-terms" data-cap="115">{/* its two links keep a finger's height apart */}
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
