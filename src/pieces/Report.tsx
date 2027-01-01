// Reporting an app, and the line that stands where it was (22 December 2026, rows 3.1 and 3.2 of tests/launch.md). In the App Store
// version only: the web link keeps the shorter sheet in screens/ToolHost.tsx.
import '../sheets.css';
import { useEffect, useRef, useState } from 'react';
import { STORE } from '../config';
import { needsCare } from '../lib/ai';
import { hushAlerts, wakeAlerts } from '../lib/alerts';
import { send as post } from '../lib/post';
import { Drawing } from './Moment';
import { RemoveSheet } from './RemoveSheet';
import { type Reason, hideApp, reportState, useHidden } from '../lib/report';
import { go, goAs } from '../lib/router';
import { deleteTool } from '../lib/tools';
import { getSettings, track } from '../lib/track';
import type { Tool } from '../recipe/types';
import { useCalmFrame } from '../screens/Journey';
import { I, IconBtn, Sheet, Slab, TextSheet, toast } from '../ui/kit';
import { HelpAbroad } from './No';
import { packPlane } from './Plane';

const REASONS: [Reason, string][] = [
  ['harm', 'Something harmful or upsetting'],
  ['medical', 'Gives medical advice'],
  ['copied', 'Copies someone’s work'],
  ['broken', 'It does not work properly'],
  ['other', 'Something else'],
];
/**
 * One sheet, a step at a time: what is wrong, then it goes, then what happens next. Something harmful hides the app at once,
 * whether or not the report gets through; for anything else that is offered. The parent keeps it open on top of whatever takes the
 * app's place (ToolHost.tsx, Mine.tsx).
 */
export function ReportSheet({ tool, open, onClose }: { tool: Tool; open: boolean; onClose: () => void }) {
  const [step, setStep] = useState<'why' | 'words' | 'going' | 'sent' | 'kept'>('why');
  const last = useRef<Reason>('other');
  const hard = useRef(false); // what they wrote may be about themselves: the report goes, and who to talk to stands with the thanks
  const hidden = useHidden(tool.id);
  useEffect(() => {
    if (open) setStep('why'), void packPlane();
  }, [open, tool.id]);
  // Hidden, it says nothing on the phone either: its alerts and its daily reminder go with it.
  const hideNow = () => {
    hideApp(tool.id, true);
    hushAlerts(tool.id);
  };
  const send = async (reason: Reason, note = '') => {
    last.current = reason;
    hard.current = needsCare(note);
    if (reason === 'harm') hideNow();
    setStep('going');
    setStep((await post({ of: 'app', id: tool.id, reason, note })) ? 'sent' : 'kept');
  };
  const young = getSettings().age === 'u13'; // the five reasons and no box to type in, and nothing that tells whose phone it is (lib/report.ts)
  const harm = last.current === 'harm';
  const what = tool.cfg.kind === 'app' ? 'app' : 'tool';
  if (!STORE) return null;
  return (
    <>
      <Sheet open={open && step !== 'words'} onClose={onClose} title={step === 'sent' ? 'Reported' : step === 'kept' ? 'It will go by itself' : 'What is wrong with it?'}>
        {(step === 'why' || step === 'going') && (
          <div className="t-menu sh-body rp-why">
            {REASONS.map(([id, label]) => (
              <Slab key={id} size="lg" disabled={step === 'going'} onClick={() => (id === 'other' && !young ? setStep('words') : void send(id))}>
                <span>{label}</span>
                <I.next />
              </Slab>
            ))}
            <p className="sh-small" role="status">
              {step === 'going' ? 'Sending it.' : young ? `We get the ${what} itself and your reason. Never what you saved in it.` : `We get the ${what} itself, your reason and a random number for this phone. Never what you saved in it.`}
            </p>
          </div>
        )}
        {step === 'sent' && (
          <div className="sh-body">
            {hard.current && <HelpAbroad className="sh-care" />}
            {/* The words are decided (claude/Apple screens and words checklist). The 24 hours is our own promise. */}
            <p className="sh-say">{harm ? 'Thanks. We’ve hidden it and will look within 24 hours.' : 'Thanks. We’ll look within 24 hours.'}</p>
            <p>{hidden ? 'What you saved in it is still on your phone, and you can show it again.' : `You can hide the ${what} until then. What you saved in it stays.`}</p>
            {!hidden && (
              <Slab tone="acc" size="lg" onClick={() => (hideNow(), onClose())}>
                Hide it
              </Slab>
            )}
            <Slab tone={hidden ? 'acc' : 'card'} size="lg" onClick={onClose}>
              {hidden ? 'Done' : 'Keep it'}
            </Slab>
          </div>
        )}
        {step === 'kept' && (
          <div className="sh-body">
            {hard.current && <HelpAbroad className="sh-care" />}
            <p className="sh-say">{harm ? 'We’ve hidden it. Your report has not gone yet.' : 'Your report has not gone yet.'}</p>
            <p>{navigator.onLine === false ? 'There is no connection. It is kept on this phone and goes as soon as there is one.' : 'It did not get through. It is kept on this phone and we keep trying.'}</p>
            <Slab tone="acc" size="lg" onClick={onClose}>
              Done
            </Slab>
          </div>
        )}
      </Sheet>
      <TextSheet
        open={open && step === 'words'}
        onClose={onClose}
        onSave={(t) => void send('other', t)}
        title="What is wrong with it?"
        placeholder="Say it in a few words"
        maxLength={300}
        multiline
        cta="Send report"
        note={`We get the ${what} itself, your words and a random number for this phone. Never what you saved in it.`}
      />
    </>
  );
}

// What our server says became of the report (functions/report, op "state"). Nothing while that is not known.
const STATE: Record<string, string> = { sent: 'We have your report and will look at it.', seen: 'We have looked at it.', answered: 'We have looked at it and dealt with it.' };

/** Where a reported app was: why it is not there, and the way back to it. Nothing in it has been touched. (Its words: 22 December 2026, row 3.2.) */
export function HiddenApp({ tool }: { tool: Tool }) {
  const [sure, setSure] = useState(false);
  const [state, setState] = useState('');
  useEffect(() => void reportState(tool.id).then(setState), [tool.id]);
  useCalmFrame();
  return (
    <div className="scr mk sh-no">
      <div className="scr-top">
        <IconBtn label="Home" sound="back" onClick={() => go('')}>
          <I.home />
        </IconBtn>
        <div className="t-name">
          <span className="clip">{tool.name}</span>
        </div>
        <span style={{ width: 44 }} />
      </div>
      <div className="scr-body">
        <div className="sh-mid">
          <Drawing name="lock" />
          <h1 className="sh-say">Hidden after your report</h1>
          <p>What you saved in it is still on your phone.</p>
          {STATE[state] && <p role="status">{STATE[state]}</p>}
        </div>
      </div>
      <div className="scr-foot">
        <Slab tone="acc" size="lg" onClick={() => (hideApp(tool.id, false), wakeAlerts(tool), track('app_hidden', { on: false }))}>
          Show again
        </Slab>
        <Slab
          size="lg"
          className="y-danger"
          onClick={() => setSure(true)}
        >
          Remove
        </Slab>
      </div>
      <RemoveSheet
        name={tool.name}
        open={sure}
        onClose={() => setSure(false)}
        forGood
        onGo={() => {
          track('tool_removed', { def: tool.def, age_days: Math.floor((Date.now() - tool.made) / 86400000), how: 'hidden' });
          goAs('', () => deleteTool(tool.id)); // the page goes with its app, never "not on this device" for a moment
          toast('Removed');
        }}
      />
    </div>
  );
}
