// Whether each app asks for itself before it is told where the phone is. Allowing it for one app must not allow it for
// every other (App Review Guideline 4.7.3: consent for each mini app, each time it is shared). On in the iPhone app; on the
// web link behind ?ask=1 until Julian has seen the sheet (?ask=0 turns it off for the visit).
import { LINK, NATIVE } from '../config';

export function askEach(): boolean {
  const said = LINK?.kept('ask', 'ask-each', ['1', '0']);
  return said ? said === '1' : NATIVE; // nothing said, or no link at all: the iPhone app's own rule
}
