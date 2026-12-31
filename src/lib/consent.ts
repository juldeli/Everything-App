// Asking once, before anything is first sent to the AI, whether that is all right.
//
// Apple asks for this (App Review Guidelines 5.1.2(i): an app must say where personal data goes, an AI run by another
// company included, and get permission first), and Anthropic asks apps that young people use to say plainly that they
// are dealing with an AI. The question is put the first time a step needs the AI (see post() in ai.ts and send() in
// make.ts), or the first time an app made with it looks something up or asks the AI (net.ts), so nobody is asked
// about something they never use. The answer is kept on the phone.
//
// The App Store version (STORE, 22 December 2026, rows 5.1 to 5.3 of tests/launch.md) goes further. It asks in the words
// decided for it (ui/consent.tsx), under a key of its own, so everyone is asked again. The same yes is the "AI permission"
// switch under You: with it off, or never said, nothing goes to our app writer, the AI or a look-up. And an app that is open
// never brings the whole question up by itself, without a tap on something that needs it: a note over it says what it needs, with a way to the question (askOver below).
import { useSyncExternalStore } from 'react';
import { STORE } from '../config';
import { read, useStore, write } from './store';
import { termsOk } from './terms';
import { setTracking, silent, track } from './track';

// 0.14.0 asked again (a new key), because apps can now look things up and ask the AI themselves, and the question says so.
const KEY = STORE ? 'ai-ok-3' : 'ai-ok-2';

// A yes to look-ups alone, in the App Store version (22 December 2026). They go to our own server and never to Claude, so they have a short
// question of their own (ui/consent.tsx). It never counts as a yes to Claude; a yes to Claude, whose question names look-ups, covers them.
const LOOK_KEY = 'look-ok';

let waiting: ((ok: boolean) => void)[] = [];
const subs = new Set<() => void>();
const tell = (): void => subs.forEach((f) => f());
const listen = (f: () => void): (() => void) => (subs.add(f), () => void subs.delete(f));

/** Whether they have said yes to the AI. In the App Store version that takes a yes to the terms as well (terms.ts). */
export const aiAgreed = (): boolean => read<boolean>(KEY, false) === true && (!STORE || termsOk());

/** Whether what an app looks up may go to our server. */
const lookAgreed = (): boolean => aiAgreed() || (STORE && read<boolean>(LOOK_KEY, false) === true);

/** The question itself, and its answer. */
function ask(): Promise<boolean> {
  return new Promise((res) => {
    waiting.push(res);
    if (waiting.length === 1) tell();
  });
}

/** True straight away if they have agreed before; otherwise asks, and waits for the answer. Never throws. */
export function agreeToAi(): Promise<boolean> {
  // Under 13 (and before the iPhone app knows): never asked, and never sent. Every sender comes through here, make.ts
  // included, so this shuts the AI for them whatever way in was missed (22 December 2026).
  if (silent()) return Promise.resolve(false);
  if (aiAgreed()) return Promise.resolve(true);
  return STORE && openApp() ? askOver(false) : ask();
}

/** The same, without the small note first: they have this moment tapped "Snap a photo" or the like in one of our own apps, so what it is for is plain
 *  and a note to tap before the question would be one pop-up more (Julian's dad, 26 December 2026: "Don't tell me all of those are required"). */
export function agreeAtOnce(): Promise<boolean> {
  if (silent()) return Promise.resolve(false);
  return aiAgreed() ? Promise.resolve(true) : ask();
}

// When they last said "Not now" (22 December 2026, found by tests/ready.py). The morning brief looks several things up as it
// opens, one after another, and each of them asked: "Not now" brought the same question straight back.
let saidNo = 0;
let lastTap = 0;
/** Somebody has just tapped something inside an app (AppFrame.tsx). */
export const tappedIn = (): void => {
  lastTap = Date.now();
  carryOn();
};

/** The same question, for a lookup. A "Not now" holds for ten seconds, so what an app had lined up is turned down with it and
 *  the app opens without; whatever is looked up after that asks again. So does a tap in the app: "Tap to try again" did nothing
 *  for those ten seconds. */
export function agreeToLook(): Promise<boolean> {
  if (STORE) return silent() ? Promise.resolve(false) : lookAgreed() ? Promise.resolve(true) : openApp() ? askOver(true) : askLook();
  if (!aiAgreed() && Date.now() - saidNo < 10_000 && lastTap <= saidNo) return Promise.resolve(false);
  return agreeToAi();
}

/** The answer from the sheet. A no is not kept: they are asked again the next time they try. */
export function answerAi(ok: boolean): void {
  if (ok) write(KEY, true);
  else saidNo = Date.now();
  // The App Store version's sheet says "Not now sends nothing", so there a no is not counted either.
  if (ok || !STORE) track('ai_consent', { ok });
  const all = waiting;
  waiting = [];
  tell();
  all.forEach((f) => f(ok));
}

/** Whether the question is showing now. */
export const useAskingAi = (): boolean => useSyncExternalStore(listen, () => waiting.length > 0);

let looking: ((ok: boolean) => void)[] = [];
function askLook(): Promise<boolean> {
  return new Promise((res) => {
    looking.push(res);
    if (looking.length === 1) tell();
  });
}
/** The answer to the short question about look-ups. A no is not kept. */
export function answerLook(ok: boolean): void {
  if (ok) write(LOOK_KEY, true);
  const all = looking;
  looking = [];
  tell();
  all.forEach((f) => f(ok));
}
export const useAskingLook = (): boolean => useSyncExternalStore(listen, () => looking.length > 0);
/** "Look-ups" under You, there while "AI permission" is off: that is the yes that covers both. */
export function setLookPermission(on: boolean): void {
  if (on) void askLook();
  else write(LOOK_KEY, false);
}
export const useLookPermission = (): boolean => useStore<boolean>(LOOK_KEY, false) === true;

/* ---------- the switch under You ---------- */

/** "AI permission" (row 5.3). Off takes the yes back at once. On puts the question, and only "I agree" there turns it on. */
export function setAiPermission(on: boolean): void {
  if (on) void ask();
  else write(KEY, false);
}
let shareAsked = false;
/** "Share how I use it", in the App Store version: on puts the question that names PostHog, and only its "Yes, share" turns it on (30 December 2026:
 *  the switch did it by itself, and for 13 to 17 it is the only way in). */
export function setSharePermission(on: boolean): void {
  if (on) ((shareAsked = true), tell());
  else setTracking(false);
}
export const shareAnswered = (): void => ((shareAsked = false), tell());
export const useAskingShare = (): boolean => useSyncExternalStore(listen, () => shareAsked);
/** aiAgreed(), for a screen that shows it. */
export function useAiPermission(): boolean {
  useStore<boolean>(KEY, false);
  return aiAgreed();
}

/* ---------- an open app that needs the yes ---------- */

// The mini app that is open, or ''. An app that asks for something is always open on its own page (#/t/<id>); everything of
// ours that needs the AI has a page of its own (#/make), so there the question itself is right.
const openApp = (): string => /^#\/t\/([^/?]+)/.exec(location.hash)?.[1] || '';

/** What the open app is waiting for: a look-up, or an answer from Claude. */
export type Need = { app: string; look: boolean };
let need: (Need & { at: number; asked: number; tell: ((ok: boolean) => void)[] }) | null = null;
let closed = { app: '', at: 0 };

/**
 * They tapped something else in the app with the note up: they are getting on without, and that is a no (30 December 2026: it stayed over every
 * screen, over Back too, and what waited for it went on turning). Not when that tap asks for the same again, and not the second tap of a
 * double one. It may come back a second later, for the next thing they ask of the app.
 */
function carryOn(): void {
  const n = need;
  if (!n || Date.now() - n.at < 700) return;
  const had = n.asked;
  window.setTimeout(() => {
    if (need !== n || n.asked !== had) return;
    settle(false);
    closed.at -= 2000;
  }, 500);
}

/**
 * Whether the note stays away for now. Once it is closed, what the app had lined up is turned down with it, and an app that looks
 * things up by itself does not bring it straight back: that takes the person doing something in the app again.
 */
function leftAlone(app: string): boolean {
  if (closed.app !== app) return false;
  const since = Date.now() - closed.at;
  const act = (navigator as Navigator & { userActivation?: { isActive: boolean } }).userActivation;
  return since < 3000 || (act ? !act.isActive : since < 10_000);
}

// Always the small note first, for a look-up too (tried without it on 23 December 2026: "Fill the gaps" in Meal Plan fetches pictures of the meals,
// and the whole question came up over the week it had just planned). It is one tap more, once on a phone.
function askOver(look: boolean): Promise<boolean> {
  const app = openApp();
  if (leftAlone(app)) return Promise.resolve(false);
  if (need && need.app !== app) closeNeed();
  return new Promise((res) => {
    need = { app, at: need?.at ?? Date.now(), asked: (need?.asked ?? 0) + 1, look: look && (!need || need.look), tell: [...(need?.tell || []), res] };
    tell();
  });
}

/** The app asks for the same again while the note is up (AppFrame.tsx, where both wait for the one answer). */
export const stillAsks = (): void => void (need && (need.asked += 1));

/** What the note over the app is about, or null when there is none (pieces/NeedsOk.tsx). */
export const useNeed = (): Need | null => useSyncExternalStore(listen, () => need);

const settle = (ok: boolean): void => {
  const n = need;
  need = null;
  if (n && !ok) closed = { app: n.app, at: Date.now() };
  tell();
  n?.tell.forEach((f) => f(ok));
};
/** Closed, or the app was: the app is told no, and shows what it shows when there is no answer. */
export const closeNeed = (): void => settle(false);
/** "Review": the question. The app gets its answer once there is one. */
export function reviewNeed(): void {
  const n = need;
  if (!n) return;
  need = null;
  tell();
  void (n.look ? askLook() : ask()).then((ok) => {
    if (!ok) closed = { app: n.app, at: Date.now() };
    n.tell.forEach((f) => f(ok));
  });
}
