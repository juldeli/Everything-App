// The screens that say no, in the App Store version (22 December 2026, rows 2.6 and 3.3 of tests/launch.md): a wish we do not make, and
// a phone that may make nothing new. Each says why in a line, has a way on, and our email as text for when we got it wrong. The one
// about hurting themselves or not eating stays where it was, word for word (screens/Make.tsx). Opened from Make.tsx, and from an app
// that asked Claude something (AppFrame.tsx).
import '../sheets.css';
import { type ReactNode, useState } from 'react';
import { deviceId } from '../lib/ai';
import { lastNo } from '../lib/no';
import { OUR_EMAIL } from '../lib/report';
import { go } from '../lib/router';
import { useTools } from '../lib/tools';
import { I, IconBtn, Sheet, Slab, Switch } from '../ui/kit';
import { OurEmail } from './Report';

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
const mail = (subject: string, body = ''): string => `?subject=${encodeURIComponent(subject)}${body ? '&body=' + encodeURIComponent(body) : ''}`;

/**
 * Something we do not make: the broad reason our server gave (lib/no.ts), or the sentence that has always been there; something near
 * it that we do make, one tap away; and a way to say we were wrong. `asked` is what they typed: it goes into an email only when they
 * switch that on themselves.
 */
export function Refused({ sentence, own, asked, change, onChange, onBack, onSafe }: { sentence: string; own: boolean; asked: string; change: string; onChange: () => void; onBack: () => void; onSafe: (wish: string) => void }) {
  const [tell, setTell] = useState(false);
  const [mine, setMine] = useState(false);
  const no = lastNo();
  const [head, rest] = parts(no.say || sentence);
  return (
    <>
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
        <h1 className="sh-say" data-private={own || undefined}>
          {head}
        </h1>
        {rest && <p data-private={own || undefined}>{rest}</p>}
        <p>
          Think we got this wrong?{' '}
          <button type="button" className="sh-link" onClick={() => setTell(true)}>
            Tell us
          </button>
        </p>
      </Screen>
      <Sheet open={tell} onClose={() => setTell(false)} title="Tell us">
        <div className="sh-body">
          <p>Write to us and we will look at it. What you asked for is not in the email unless you put it there.</p>
          <div className="sh-switch">
            <span>Put in what I asked for</span>
            <Switch label="Put in what I asked for" on={mine} onChange={setMine} />
          </div>
          <a className="k-slab is-acc sz-lg" href={`mailto:${OUR_EMAIL}${mail('Everything said no to my app', mine ? `I asked for: ${asked}` : '')}`} onClick={() => setTell(false)}>
            Open the email
          </a>
          <p className="sh-small">
            Or write to us: <OurEmail />
          </p>
        </div>
      </Sheet>
    </>
  );
}

/** Our server's words about hurting themselves or not eating (W8 in its make/rules.ts), with every number a tap away. */
export function CareWords({ say }: { say: string }) {
  return <p>{say.split(/(116 123|0800 1111|\b999\b)/).map((t, i) => (i % 2 ? <a key={i} href={'tel:' + t.replace(/ /g, '')}>{t}</a> : t))}</p>;
}

/** What a blocked phone can and cannot do. A block is ours, made by hand on our server (supabase/functions/_shared/blocked.ts): making,
 *  changing, look-ups and questions to Claude are turned away, and nothing on the phone is touched. */
function BlockedWords() {
  const phone = deviceId();
  return (
    <>
      <p>The apps you have are kept and still open. New apps, changes, look-ups and questions to Claude are off.</p>
      <p>
        Think that is wrong? Write to us and we will look at it: <OurEmail about={mail('Please look at my phone again', `My phone’s number in Everything: ${phone}`)} />
      </p>
      <p className="sh-small">
        So we can find it, put this phone’s number in: <span className="sh-num">{phone}</span>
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
