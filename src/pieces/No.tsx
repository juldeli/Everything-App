// The screens that say no, in the App Store version (22 December 2026, rows 2.6 and 3.3 of tests/launch.md): a wish we do not make, and
// a phone that may make nothing new. Each says why in a line, has a way on, and a button that tells us when we got it wrong (lib/post.ts; an email until 25 December 2026). And, on the web
// link too, the one for somebody who may be hurting themselves or not eating (Care). Opened from Make.tsx, and from an app that asked
// Claude something (AppFrame.tsx).
import '../sheets.css';
import { type ReactNode, useEffect, useState } from 'react';
import { deviceId } from '../lib/ai';
import { helpWay, helped, quietHelp } from '../lib/help';
import { lastNo } from '../lib/no';
import { send } from '../lib/post';
import { go } from '../lib/router';
import { useTools } from '../lib/tools';
import { I, IconBtn, Sheet, Slab } from '../ui/kit';
import { Drawing } from './Moment';
import { packPlane } from './Plane';

function Screen({ title, onBack, children, foot }: { title: string; onBack: () => void; children: ReactNode; foot: ReactNode }) {
  return (
    <div className="scr mk sh-no">
      <div className="scr-top">
        <IconBtn label="Back" sound="back" onClick={onBack}>
          <I.back />
        </IconBtn>
        <div className="t-name">
          <span className="clip">{title}</span>
        </div>
        <span style={{ width: 44 }} />
      </div>
      <div className="scr-body">
        <div className="sh-mid">{children}</div>
      </div>
      <div className="scr-foot">{foot}</div>
    </div>
  );
}

/** The first sentence is the heading and what follows it is said under it: some of our server's reasons run to three. */
const parts = (say: string): [string, string] => {
  const m = /^(.+?[.?])\s+(\S.*)$/.exec(say);
  return m ? [m[1], m[2]] : [say, ''];
};

/** What became of it, in the place of the button that sent it. */
const HEARD = { sent: 'Sent. We’ll take another look.', kept: 'No connection. It goes by itself as soon as there is one.', again: 'It did not get through. It is kept on this phone and we keep trying.' };
type Told = '' | 'going' | 'sent' | 'kept';

/**
 * Something we do not make: the broad reason our server gave (lib/no.ts), or the sentence that has always been there; something near
 * it that we do make, one tap away; and a way to say we were wrong. `asked` is what they typed: it goes to us only when they
 * press Tell us, and the line by it says so.
 */
export function Refused({ sentence, own, asked, change, onChange, onBack, onSafe }: { sentence: string; own: boolean; asked: string; change: string; onChange: () => void; onBack: () => void; onSafe: (wish: string) => void }) {
  const [told, setTold] = useState<Told>('');
  useEffect(() => void packPlane(), []);
  const say = () => {
    setTold('going');
    void send({ of: 'no', ask: asked }).then((ok) => setTold(ok ? 'sent' : 'kept'));
  };
  const no = lastNo();
  const [head, rest] = parts(no.say || sentence);
  return (
    <Screen
      title="Not this one"
      onBack={onBack}
      foot={
        <>
          {no.wish && (
            <>
              <p className="sh-small sh-lead">We can make this instead</p>
              <Slab tone="acc" size="lg" sound="pick" className="sh-long" onClick={() => onSafe(no.wish)}>
                {no.tap}
              </Slab>
            </>
          )}
          <Slab size="lg" sound="back" onClick={onChange}>
            {change}
          </Slab>
        </>
      }
    >
      {/* "For over-18s" would tell a recording how they answered the age question, which stays on this phone. */}
      <Drawing name="pencil" />
      <h1 className="sh-say" data-private={own || undefined}>
        {head}
      </h1>
      {rest && <p data-private={own || undefined}>{rest}</p>}
      {told === 'sent' || told === 'kept' ? (
        <p role="status">{HEARD[told === 'kept' && navigator.onLine !== false ? 'again' : told]}</p>
      ) : (
        <p>
          Think we got this wrong?{' '}
          <button type="button" className="sh-link" disabled={told === 'going'} onClick={say}>
            Tell us
          </button>
          <span className="sh-what">Sends us what you asked for.</span>
        </p>
      )}
    </Screen>
  );
}

// The words Ready now has (screens/Ready.tsx), for when the phone noticed by itself.
const HARD = 'If things are hard at the moment, talking to someone can help. In the UK you can call Samaritans free on 116 123, any time, day or night. If you are under 19, Childline is free on 0800 1111. If someone is in danger right now, call 999.';
const NUMBERS = /(116 123|0800 1111|\b(?:999|988|911|112|3114|024)\b)/;
/** The sentences, a new paragraph after each number: so no two of them stand under each other, too close for a finger. */
function careful(say: string): string[] {
  const out = [''];
  for (const x of helped(say).match(/[^.?]+[.?]*/g) || []) {
    out[out.length - 1] += x;
    if (NUMBERS.test(x)) out.push('');
  }
  return [...out.map((x) => x.trim()).filter(Boolean), ...(helpWay() === 'uk' ? ['Outside the UK, call your local emergency number.'] : [])];
}
const dial = (t: string): ReactNode[] => t.split(NUMBERS).map((x, i) => (i % 2 ? <a key={i} href={'tel:' + x.replace(/ /g, '')}>{x}</a> : x));
/** The quiet line, its number a tap away. */
export const QuietHelp = () => <p className="rd-quiet">{dial(quietHelp())}</p>;
/** The same words where they stand under a box and not on a screen of their own, for a phone outside the UK (screens/Ready.tsx, screens/Builder.tsx). */
export const HelpAbroad = ({ className }: { className?: string }) => (
  <>
    {careful(HARD).map((t) => (
      <p key={t} className={className}>
        {dial(t)}
      </p>
    ))}
  </>
);

/**
 * For somebody who may be hurting themselves or not eating: the numbers to call, each a tap away, large and dark, as Ready now shows them
 * (.rd-care), and the way back to say it differently, because such words can be harmless. `say` is what our server said (W8 in its
 * make/rules.ts) when it was the one that noticed. When the phone noticed by itself (needsCare in lib/ai.ts) nothing has been asked, sent
 * or counted (22 December 2026; until then the question about Claude came first, and the numbers after it, small and grey).
 */
export function Care({ say, change, onChange, onBack }: { say: string; change: string; onChange: () => void; onBack: () => void }) {
  return (
    <div className="scr mk mk2 h-v2">
      <div className="scr-top">
        <IconBtn label="Back" sound="back" onClick={onBack}>
          <I.back />
        </IconBtn>
        <span className="h-brand mk-brand" aria-hidden="true">
          Everything
          <i />
        </span>
        <span style={{ width: 44 }} />
      </div>
      <div className="scr-body">
        <div className="k-empty cw" role="status">
          {careful(say || HARD).map((t) => (
            <p key={t} className="rd-care">
              {dial(t)}
            </p>
          ))}
        </div>
      </div>
      <div className="scr-foot">
        <Slab size="lg" sound="back" onClick={onChange}>
          {change}
        </Slab>
      </div>
    </div>
  );
}

/** What a blocked phone can and cannot do. A block is ours, made by hand on our server (supabase/functions/_shared/blocked.ts): making,
 *  changing, look-ups and questions to Claude are turned away, and nothing on the phone is touched. */
function BlockedWords() {
  const phone = deviceId();
  const [told, setTold] = useState<Told>('');
  useEffect(() => void packPlane(), []);
  return (
    <>
      <p>The apps you have are kept and still open. New apps, changes, look-ups and questions to Claude are off.</p>
      {told === 'sent' || told === 'kept' ? (
        <p role="status">{HEARD[told === 'kept' && navigator.onLine !== false ? 'again' : told]}</p>
      ) : (
        <p>
          Think that is wrong?{' '}
          <button
            type="button"
            className="sh-link"
            disabled={told === 'going'}
            onClick={() => {
              setTold('going');
              void send({ of: 'off' }).then((ok) => setTold(ok ? 'sent' : 'kept'));
            }}
          >
            Ask us to look again
          </button>
        </p>
      )}
      <p className="sh-small">
        This phone’s number, which goes with it: <span className="sh-num">{phone}</span>
      </p>
    </>
  );
}
const BLOCKED = 'You can’t make new apps on this phone';

/** The whole screen, for a build or a change. */
export function Blocked() {
  const some = useTools().length > 0; // "my apps" only where there are any
  return (
    <Screen
      title="Turned off"
      onBack={() => go('', undefined, true)}
      foot={
        <Slab tone="acc" size="lg" sound="back" onClick={() => go('', undefined, true)}>
          {some ? 'Back to my apps' : 'Back'}
        </Slab>
      }
    >
      <h1 className="sh-say">{BLOCKED}</h1>
      <BlockedWords />
    </Screen>
  );
}

/** The same over an app whose question to Claude was turned away: the app itself goes on. Or over the first screen, by whose
 *  box a blocked phone is told so when Everything is opened afresh (pieces/Making.tsx; `carry` is what the first button says there). */
export function BlockedSheet({ open, onClose, carry = 'Carry on with this app' }: { open: boolean; onClose: () => void; carry?: string }) {
  const some = useTools().length > 0;
  return (
    <Sheet open={open} onClose={onClose} title={BLOCKED}>
      <div className="sh-body sh-wrap">
        <BlockedWords />
        <Slab tone="acc" size="lg" onClick={onClose}>
          {carry}
        </Slab>
        {some && (
          <Slab size="lg" sound="back" onClick={() => (onClose(), go(''))}>
            Back to my apps
          </Slab>
        )}
      </div>
    </Sheet>
  );
}
