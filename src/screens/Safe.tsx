// "How your apps are kept safe" (22 December 2026, row 1.5 of tests/launch.md): everything a mini app can use, drawn from the one list
// our page answers from (lib/host.ts), so it says neither more nor less than what happens. Reached from You, and from the menu of
// every app, where it lies over the app and nothing in the app stops (screens/ToolHost.tsx). Only in the App Store version.
import '../sheets.css';
import { NATIVE } from '../config';
import { AI_PHOTOS, ASKED, HOST, type HostRow } from '../lib/host';
import { back } from '../lib/router';
import { MENUS } from '../lib/menus';
import { tooYoung } from '../lib/track';
import { LineIcon } from '../ui/icons';
import { I, IconBtn } from '../ui/kit';
import { useCalmFrame } from './Journey';

const Row = ({ r }: { r: HostRow }) => (
  <li className="sf-row" data-op={r.op}>
    {r.icon && (
      <span className="sf-ico">
        <LineIcon name={r.icon} size={18} />
      </span>
    )}
    <span className="sf-text">
      <b>{r.name}</b>
      <span>{[r.say, ASKED[r.ask]].filter(Boolean).join(' ')}</span>
    </span>
  </li>
);

export function SafeWords() {
  const use = HOST.filter((r) => r.part === 'use' && !(tooYoung() && (r.op === 'ai' || r.op === 'food'))); // nothing goes to Claude for them
  const any = use.filter((r) => r.who === 'any');
  const own = use.filter((r) => r.who !== 'any');
  return (
    <div className={MENUS ? 'sf mn-sf' : 'sf'}>
      {MENUS && (
        <div className="mn-shield" aria-hidden="true">
          <LineIcon name="shield" size={40} />
        </div>
      )}
      {/* The words are decided (claude/Apple screens and words checklist), but for "Nothing else on your phone", which the list under them did not bear out (22 December 2026). */}
      <p className="sf-lead">
        A mini app can use what you save in it, a photo or a list you hand it each time, and look-ups through our server. It can’t read anything else on your phone.
      </p>
      <p>Running and Golf Scorecard also use where you are, after you say yes.</p>
      <h2 className="sf-h">What any app can use</h2>
      <ul className="sf-list">
        {any.map((r) => (
          <Row key={r.op} r={r} />
        ))}
      </ul>
      <h2 className="sf-h">Only the apps we made ourselves</h2>
      <p className="sf-under">Never one that AI wrote or changed.{!AI_PHOTOS && ' Photos are only for ours too.'}</p>
      <ul className="sf-list">
        {own.map((r) => (
          <Row key={r.op} r={r} />
        ))}
      </ul>
      <h2 className="sf-h">What an app tells the bar above it</h2>
      <p className="sf-under">Small things that make the two work together.</p>
      <ul className="sf-list is-small">
        {HOST.filter((r) => r.part === 'small').map((r) => (
          <Row key={r.op} r={r} />
        ))}
      </ul>
      <h2 className="sf-h">What no app can do</h2>
      <p>Open any website but the pages in Sources, reach the internet by itself, see another app or what is in it, listen through the microphone, open the camera by itself, read your contacts, your calendar or the rest of your photos, send you a notification by itself, or take a payment.</p>
      <p>The microphone in our own boxes is for telling us what you want. No app can use it or hear you.</p>
      <p>On its own screen an app can draw, play sounds, read aloud, and copy words when you tap Copy.</p>
    </div>
  );
}

export function Safe() {
  useCalmFrame();
  return (
    <div className="scr you sf-scr">
      <div className="scr-top">
        <IconBtn label="Back" sound="back" onClick={() => back('')}>
          <I.back />
        </IconBtn>
        <h1 className="h2 y-title">How your apps are kept safe</h1>
      </div>
      <div className="scr-body">
        <SafeWords />
      </div>
    </div>
  );
}
