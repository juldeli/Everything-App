// "We have one ready" (22 December 2026, row 7.6 of tests/launch.md): what they asked for in words is one of our own ready-made apps. It says so
// and opens it: that uses no AI and never uses the free app. "Make my own version" goes on to one made for them, as any other wish does. Only
// where there are plans, because only there does it matter which of the two they get. The words are read on the phone (lib/match.ts).
import '../pay2.css';
import { useRef, useState } from 'react';
import { OURS, STORE } from '../config';
import { needsCare } from '../lib/ai';
import { appOf } from '../lib/first';
import { matchSent } from '../lib/match';
import { MODEL_CARD, type ModelId } from '../lib/models';
import { modelIsOff } from '../lib/off';
import { plainly } from '../lib/ours';
import { PAYS, isReady, payOn, readyNeedsPlan, smallKind } from '../lib/plan';
import { go } from '../lib/router';
import { sfx } from '../lib/sound';
import { read, write } from '../lib/store';
import { getTools } from '../lib/tools';
import { getSettings, track } from '../lib/track';
import { I, IconBtn, Slab, toast } from '../ui/kit';
import { markStyle } from './Home';
import { useCalmFrame } from './Journey';
import { NOT_UNDER_18, makeReady, mineOf } from './Ready';

/** The wish they want an app of their own for, though we have one. Kept on this phone, so that it is still so after the plans, and when the
 *  phone was switched off in the middle. */
const OWN = 'own-version';
export const ownVersion = (wish: string): boolean => PAYS && !!wish && read<string>(OWN, '') === wish;
/** The one of ours that a wish plainly is, where it may be given to them. */
export const oursFor = (wish: string): ModelId | null => {
  const id = plainly(wish);
  return !id || needsCare(wish) || modelIsOff(id) || (PAYS && ownVersion(wish)) || (getSettings().age === 'teen' && NOT_UNDER_18.includes(id)) ? null : id;
};
/** The same, for the arrow while nothing new can be made: one of ours opens from the phone with no AI and no signal, so it is never held up (30 December 2026:
 *  "water tracker" stood still, and our notes to Apple say that it opens). */
export const opensAnyway = (wish: string): boolean => STORE && OURS && !!oursFor(wish);

/** The ready-made app that does what these words ask for, when it opens for them; or null. */
export function readyFor(wish: string): ModelId | null {
  if (!PAYS || !payOn() || !wish || ownVersion(wish) || needsCare(wish)) return null;
  const found = matchSent(appOf(wish));
  const id = found.sure && !found.care ? found.ids[0] : undefined;
  if (!id || modelIsOff(id) || (getSettings().age === 'teen' && NOT_UNDER_18.includes(id)) || readyNeedsPlan(id)) return null;
  return id;
}

export function HaveIt({ id, wish, onBack, onOwn }: { id: ModelId; wish: string; onBack: () => void; onOwn: () => void }) {
  const card = MODEL_CARD[id];
  // One they changed with the AI is another app, made for them: this is ours as it comes.
  const [mine] = useState(() => mineOf(getTools().filter((t) => isReady(t.id))).get(id) || '');
  const [busy, setBusy] = useState(false);
  const once = useRef(false); // two quick taps make one app, not two
  useCalmFrame();
  const open = async () => {
    if (once.current) return;
    once.current = true;
    sfx('pick');
    track('have_it', { model: id, how: mine ? 'theirs' : 'open' });
    if (mine) return go('t/' + mine, undefined, true);
    setBusy(true);
    const made = await makeReady(id);
    once.current = false;
    setBusy(false);
    if (made) return go('t/' + made, { fresh: '1' }, true);
    toast('That one did not load. Check your signal and tap it again');
  };
  return (
    <div className="scr mk sh-no pl-locked pl-have">
      <div className="scr-top">
        <IconBtn label="Back" sound="back" onClick={onBack}>
          <I.back />
        </IconBtn>
        <div className="t-name" />
        <span style={{ width: 44 }} />
      </div>
      <div className="scr-body">
        <div className="sh-mid pl-mid">
          <span className="pl-mark h-mk" style={markStyle(card.acc)} aria-hidden="true">
            <span className="h-icon2-mark">
              {card.name.charAt(0)}
              <i />
            </span>
          </span>
          <h1 className="sh-say">{mine ? 'You have this one' : 'We have this one ready'}</h1>
          <p>
            <b>{card.name}.</b> {card.line}. {smallKind(id) ? 'It is free, and it opens straight away.' : 'It opens straight away, and is not counted as your free app.'}
          </p>
        </div>
      </div>
      <div className="scr-foot">
        <Slab tone="acc" size="lg" disabled={busy} onClick={() => void open()}>
          {busy ? 'One moment' : 'Open it'}
        </Slab>
        <Slab
          size="lg"
          sound="pick"
          disabled={busy}
          onClick={() => {
            track('have_it', { model: id, how: 'own' });
            write(OWN, wish);
            onOwn();
          }}
        >
          Make my own version
        </Slab>
      </div>
    </div>
  );
}
