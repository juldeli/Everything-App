// Who is asking (22 December 2026, rows 2.4 and 8.2 of tests/launch.md). Every function that uses AI reads it here, so they
// cannot disagree. Nothing in this file looks at a country, a receipt, the App Store or who might be looking, and nothing
// about anyone's age is written down: it comes with each request and is gone when the answer is sent.
import { type Age, ageOf } from '../make/check.ts';
export { type Age, ageOf };

/** The link code inside the iPhone app from the App Store. The TestFlight build has one of its own, that also begins with "app-" and stands only in the
 *  database and in that build's secrets (23 December 2026): the same rules hold for it, and none of the caps (20261223_2_testers.sql). */
export const STORE_CODE = 'app-ios';
export const isApp = (code: string): boolean => code.startsWith('app-');
/** Whether the App Store version is asking: the iPhone app itself, or the web link trying it (?apple=1, which sends store: true). */
export const isStore = (code: string, b: { store?: unknown }): boolean => isApp(code) || b.store === true;

/**
 * WHO MAY USE THE AI in the App Store version. Julian has not decided the age yet (the strategist's table is written for
 * adults only): to make it adults only, take 'teen' out of this line and deploy. Under 13s never may.
 */
export const AI_AGES: Age[] = ['teen', 'adult'];
/** Whether anyone under 18 may: then the care words name Childline too. */
export const YOUNG = AI_AGES.includes('teen');
/** Looking things up in public databases with no AI in it (a barcode, a book, the weather): for 13 and over, as today. */
export const LOOKUP_AGES: Age[] = ['teen', 'adult'];
/** Why this request is turned away for its age, or '' when it is not. A store request that does not say gets nothing. */
export const ageStop = (age: Age, store: boolean, ages: Age[] = AI_AGES): '' | 'age' => (age === 'u13' || (store && !ages.includes(age)) ? 'age' : '');

/**
 * The lead's way to try a function on the real server, in place of the codes that used to be printed in this public
 * repository: a word of the lead's own, kept only in the database (settings "test": {"code": "...", "until": "2026-12-31"})
 * and sent as `test`. With no such setting, one under 20 letters, or one past its day, there is no such way at all.
 */
export function isLead(setting: unknown, given: unknown, now = Date.now()): boolean {
  const s = setting && typeof setting === 'object' ? (setting as { code?: unknown; until?: unknown }) : {};
  if (typeof s.code !== 'string' || s.code.length < 20 || typeof given !== 'string') return false;
  if (typeof s.until !== 'string' || !/^\d{4}-\d\d-\d\d$/.test(s.until) || new Date(now).toISOString().slice(0, 10) > s.until) return false;
  // Every letter is looked at whatever the first ones are, so the time taken says nothing.
  let off = s.code.length ^ given.length;
  for (let i = 0; i < s.code.length; i += 1) off |= s.code.charCodeAt(i) ^ (given.charCodeAt(i) || 0);
  return off === 0;
}
