// "What would make it better?": a button that is always there, in the strip over an open app and beside the library's bar (Julian, 25 December 2026:
// "i want to make sure its very very easy for people to suggest new improvements for the app [...] we should always keep a button stored away in
// the homebar"). One box, typed or spoken, and it goes the way a report does (lib/post.ts), paper plane and all. Not for under 13s: no word that
// they typed ever leaves their phone. No pop-up ever asks for it (he, the same day: "we dont wanna be irritating").
import { useState } from 'react';
import { STORE } from '../config';
import { needsCare } from '../lib/ai';
import { send } from '../lib/post';
import { getSettings, track } from '../lib/track';
import type { Tool } from '../recipe/types';
import { LineIcon } from '../ui/icons';
import { Sheet, Slab, TextSheet, toast } from '../ui/kit';
import { HelpAbroad } from './No';
import { packPlane } from './Plane';

export function IdeaButton({ tool, className }: { tool?: Tool; className: string }) {
  const [open, setOpen] = useState(false);
  const [hard, setHard] = useState(''); // words about hurting themselves: nothing goes before they have seen who to talk to (30 December 2026)
  const young = getSettings().age === 'u13';
  if (!STORE || young) return null;
  const go = (words: string, sure = false) => {
    setOpen(false);
    setHard('');
    if (!sure && needsCare(words)) return setHard(words);
    track('idea_sent', { of: tool ? 'app' : 'library' });
    void send({ of: 'idea', note: words, about: tool?.id || '' }).then((ok) => ok || toast('No connection. It goes by itself later.'));
  };
  return (
    <>
      <button type="button" className={className} aria-label="Suggest an improvement" onClick={() => (setOpen(true), void packPlane())}>
        <LineIcon name="chat" size={23} />
      </button>
      <TextSheet
        open={open}
        onClose={() => setOpen(false)}
        onSave={(t) => go(t)}
        title="What would make it better?"
        placeholder="Say it in your own words"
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
