// Who is asking (22 December 2026, row 2.4 of tests/launch.md): what every request for the AI or a look-up carries beside its own
// words. The link's code, this phone's random name and, from the App Store version, that it is that version and the person's age
// group. The server decides by a fixed rule which ages may use the AI (supabase/functions/_shared/who.ts) and keeps none of it.
//
// The web link sends neither, and so is served as it always was. Trying the App Store version there (?apple=1) does not ask the
// age question, which is the iPhone app's: whoever opens that link is taken for an adult.
import { NATIVE, STORE } from '../config';
import { deviceId } from './ai';
import { getSettings } from './track';

type Who = { code: string; device: string; store?: true; age?: string };
/** `named` is false for the start-up check before they have agreed to anything (post in ai.ts): then neither the name nor the age group goes. */
export function who(named = true): Who {
  const s = getSettings();
  return { code: s.invite, device: named ? deviceId() : '', ...(STORE ? { store: true as const, ...(named ? { age: s.age || (NATIVE ? undefined : 'adult') } : {}) } : {}) };
}
