// Asking once, before anything is first sent to the AI, whether that is all right.
//
// Apple asks for this (App Review Guidelines 5.1.2(i): an app must say where personal data goes, an AI run by another
// company included, and get permission first), and Anthropic asks apps that young people use to say plainly that they
// are dealing with an AI. The question is put the first time a step needs the AI (see post() in ai.ts and send() in
// make.ts), or the first time an app made with it looks something up or asks the AI (net.ts), so nobody is asked
// about something they never use. The answer is kept on the phone.
import { useSyncExternalStore } from 'react';
import { read, write } from './store';
import { silent, track } from './track';

// 0.14.0 asks again (a new key), because apps can now look things up and ask the AI themselves, and the question says so.
const KEY = 'ai-ok-2';
let waiting: ((ok: boolean) => void)[] = [];
const subs = new Set<() => void>();
const tell = (): void => subs.forEach((f) => f());

export const aiAgreed = (): boolean => read<boolean>(KEY, false) === true;

/** True straight away if they have agreed before; otherwise asks, and waits for the answer. Never throws. */
export function agreeToAi(): Promise<boolean> {
  // Under 13 (and before the iPhone app knows): never asked, and never sent. Every sender comes through here, make.ts
  // included, so this shuts the AI for them whatever way in was missed (22 December 2026).
  if (silent()) return Promise.resolve(false);
  if (aiAgreed()) return Promise.resolve(true);
  return new Promise((res) => {
    waiting.push(res);
    if (waiting.length === 1) tell();
  });
}

// When they last said "Not now" (22 December 2026, found by tests/ready.py). The morning brief looks several things up as it
// opens, one after another, and each of them asked: "Not now" brought the same question straight back.
let saidNo = 0;

/** The same question, for a lookup. A "Not now" holds for ten seconds, so what an app had lined up is turned down with it and
 *  the app opens without; whatever is looked up after that asks again. */
export function agreeToLook(): Promise<boolean> {
  if (!aiAgreed() && Date.now() - saidNo < 10_000) return Promise.resolve(false);
  return agreeToAi();
}

/** The answer from the sheet. A no is not kept: they are asked again the next time they try. */
export function answerAi(ok: boolean): void {
  if (ok) write(KEY, true);
  else saidNo = Date.now();
  track('ai_consent', { ok });
  const all = waiting;
  waiting = [];
  tell();
  all.forEach((f) => f(ok));
}

/** Whether the question is showing now. */
export function useAskingAi(): boolean {
  return useSyncExternalStore(
    (f) => (subs.add(f), () => void subs.delete(f)),
    () => waiting.length > 0,
  );
}
