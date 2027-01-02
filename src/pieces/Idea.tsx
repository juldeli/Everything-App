// "What would make it better?": a button that is always there, in the strip over an open app and beside the library's bar (Julian, 25 December 2026:
// "i want to make sure its very very easy for people to suggest new improvements for the app [...] we should always keep a button stored away in
// the homebar"). One box, typed or spoken, and it goes the way a report does (lib/post.ts), paper plane and all. Not for under 13s: no word that
// they typed ever leaves their phone. No pop-up ever asks for it (he, the same day: "we dont wanna be irritating").
// Since 1 January 2027 it is a line in an app's settings and on You, and no button in any bar (Julian: "there shouldn't be a button for it. In the home bar,
// definitely not" and "you can have a setting where it says send feedback").
import { useEffect, useState } from 'react';
import { STORE } from '../config';
import { needsCare } from '../lib/ai';
import { send } from '../lib/post';
import { getSettings, track } from '../lib/track';
import type { Tool } from '../recipe/types';
import { Sheet, Slab, TextSheet, toast } from '../ui/kit';
import { HelpAbroad } from './No';
import { packPlane } from './Plane';

/** Whether they may send us words at all. */
export const mayWrite = (): boolean => STORE && getSettings().age !== 'u13';
export function TellUs({ tool, open, onClose }: { tool?: Tool; open: boolean; onClose: () => void }) {
  const [hard, setHard] = useState(''); // words about hurting themselves: nothing goes before they have seen who to talk to (30 December 2026)
  useEffect(() => void (open && packPlane()), [open]);
  if (!mayWrite()) return null;
  const go = (words: string, sure = false) => {
    onClose();
    setHard('');
    if (!sure && needsCare(words)) return setHard(words);
    track('idea_sent', { of: tool ? 'app' : 'library' });
    void send({ of: 'idea', note: words, about: tool?.id || '' }).then((ok) => ok || toast('No connection. It goes by itself later.'));
  };
  return (
    <>
      <TextSheet
        open={open}
        onClose={onClose}
        onSave={(t) => go(t)}
        title="Send feedback"
        placeholder="What would make it better?"
        maxLength={400}
        multiline
        dictate
        cta="Send"
        note={`We get your words, ${tool ? 'which app you were in, its version' : 'the version you have'} and a random number for this phone. Never what you saved.`}
      />
      <Sheet open={!!hard} onClose={() => setHard('')} title="You can talk to someone">
        <div className="sh-body">
          <HelpAbroad className="sh-care" />
          <Slab tone="acc" size="lg" onClick={() => setHard('')}>
            Close
          </Slab>
          <Slab tone="card" size="lg" onClick={() => go(hard, true)}>
            Send my words to Everything
          </Slab>
        </div>
      </Sheet>
    </>
  );
}
