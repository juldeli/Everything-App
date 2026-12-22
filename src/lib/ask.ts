// Whether each app asks for itself before it is told where the phone is. Allowing it for one app must not allow it for
// every other (App Review Guideline 4.7.3: consent for each mini app, each time it is shared). On in the iPhone app; on the
// web link behind ?ask=1 until Julian has seen the sheet (?ask=0 turns it off for the visit).
import { NATIVE } from '../config';

export function askEach(): boolean {
  try {
    const q = /[?&]ask=(1|0)(?:&|#|$)/.exec(location.search + '&');
    if (q) sessionStorage.setItem('ask-each', q[1]);
    const v = sessionStorage.getItem('ask-each');
    if (v) return v === '1';
  } catch {
    /* no storage: the iPhone app's own rule below */
  }
  return NATIVE;
}
