// Two sheets of Julian's own TestFlight build, and of no other (TRIES in config.ts; the one for people outside had them until 30 December 2026): "What should we call you?", once, and a message from Julian
// (23 December 2026, claude/TestFlight caps order 23 Dec.md). Both wait for the library, so neither comes over an app or in the middle of making one.
import { useEffect, useState } from 'react';
import { askAgain, type Hello } from '../lib/ai';
import { useRoute } from '../lib/router';
import { useStore, write } from '../lib/store';
import { Sheet, Slab } from '../ui/kit';

const NONE: Hello = {};
export function TesterSheets() {
  const said = useStore<Hello>('tester', NONE);
  const seen = useStore<number>('tester-seen', 0);
  const name = useStore<string | null>('tester-name', null);
  const { parts } = useRoute();
  const [typed, setTyped] = useState('');
  const [here, setHere] = useState(false); // the library stands still first
  const home = !parts[0];
  useEffect(() => {
    if (!home) return setHere(false);
    const t = window.setTimeout(() => setHere(true), 700);
    return () => window.clearTimeout(t);
  }, [home]);
  // A message is there soon after it was sent, not only at the next start. It costs nothing.
  useEffect(() => {
    let last = Date.now();
    const back = (): void => {
      if (document.hidden || Date.now() - last < 60000) return;
      last = Date.now();
      void askAgain();
    };
    document.addEventListener('visibilitychange', back);
    return () => document.removeEventListener('visibilitychange', back);
  }, []);
  const letter = !!said.say && (said.id || 0) > seen;
  const close = () => (write('tester-seen', said.id || 0), void askAgain());
  const call = (as: string) => (write('tester-name', as.trim().slice(0, 30)), void askAgain());
  return (
    <>
      <Sheet open={here && letter} onClose={close} title="A message for you">
        <div className="k-consent sh-wrap">
          <p style={{ whiteSpace: 'pre-wrap' }}>{said.say}</p>
          <Slab tone="acc" size="lg" sound="pick" onClick={close}>
            OK
          </Slab>
        </div>
      </Sheet>
      <Sheet open={here && !letter && said.ask === true && name === null} onClose={() => call('')} title="What should we call you?">
        <div className="k-consent sh-wrap">
          <p>You are testing Everything. We see this name beside how many apps you make and what they cost. Never what you type or save in them.</p>
          <input className="k-input" value={typed} maxLength={30} placeholder="Your first name" autoComplete="given-name" enterKeyHint="done" aria-label="What should we call you?" data-private onChange={(e) => setTyped(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && typed.trim() && call(typed)} />
          <Slab tone="acc" size="lg" sound="pick" disabled={!typed.trim()} onClick={() => call(typed)}>
            Save
          </Slab>
          <Slab size="lg" sound="back" onClick={() => call('')}>
            Leave it empty
          </Slab>
        </div>
      </Sheet>
    </>
  );
}
