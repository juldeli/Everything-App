// The yes to the Terms of Use and the Content rules (22 December 2026, row 3.4 of tests/launch.md). In the App Store version the
// age screen says that tapping an answer accepts both (screens/Age.tsx). What is kept is which version was accepted, and when, on
// this phone only. No app is made or changed before it is there (consent.ts asks for it in the same breath as the AI question).
import { read, useStore, write } from './store';

/** Which Terms and Content rules these are (src/pages): the day they were written. When a change is one that people have to agree
 *  to again, it gets a new day, and each phone is asked once more, before the next app it makes (ui/consent.tsx). */
export const TERMS_VERSION = '2026-12-24';
export const TERMS_KEY = 'terms-ok';
export type TermsYes = { v: string; at: number };

export const termsOk = (): boolean => read<TermsYes | null>(TERMS_KEY, null)?.v === TERMS_VERSION;
export const useTermsOk = (): boolean => useStore<TermsYes | null>(TERMS_KEY, null)?.v === TERMS_VERSION;
export const acceptTerms = (): void => write<TermsYes>(TERMS_KEY, { v: TERMS_VERSION, at: Date.now() });
