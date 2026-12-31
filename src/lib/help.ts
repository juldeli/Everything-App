// Who somebody in trouble can call, by where the phone is set (30 December 2026: a phone set to the United States was shown Samaritans, Childline
// and 999, and neither 988 nor 911). Our words are written for the UK, here and on our server, which is never told where a phone is. So the phone
// changes them as they are shown: 988 and 911 in the United States and Canada (988 takes calls and texts in both), and anywhere else outside the UK
// the local emergency number and no British one. The App Store version only: the web link says what it always has.
import { STORE } from '../config';
import { abroad, callsHere, lineHere } from './units';

export type HelpWay = 'uk' | '911' | 'away';
export const helpWay = (): HelpWay => (!STORE ? 'uk' : callsHere() || (abroad() ? 'away' : 'uk'));

const THERE = {
  '911': 'Call or text 988 to talk to someone, free, any time, day or night. If someone is in danger right now, call 911.',
  get away(): string {
    const l = lineHere();
    return l ? `Call ${l.n} to talk to someone, free, any time, day or night. If someone is in danger right now, call ${l.e}.` : 'If someone is in danger right now, call your local emergency number.';
  },
};
const danger = (): string => lineHere()?.e || 'your local emergency number';
/** One quiet line after a wish that nothing here fits, whatever it was: our lists of worrying words will never be complete (lib/ai.ts, 30 December 2026). */
export const quietHelp = (way: HelpWay = helpWay()): string =>
  way === '911' ? 'Having a hard time? Call or text 988, free, any time.' : way === 'away' ? (lineHere() ? `Having a hard time? Call ${lineHere()?.n}, free, any time.` : 'Having a hard time? Talk to someone you trust. In danger, call your local emergency number.') : 'Having a hard time? Call Samaritans free on 116 123, any time.';
const BRITISH = /116 123|0800 1111|\b999\b|Under 19\?|Outside the UK/;

/** One of our own sentences about getting help, with the numbers of where this phone is. Anything else comes back as it was. */
export function helped(say: string, way: HelpWay = helpWay()): string {
  if (way === 'uk' || !/116 123|call 999/.test(say)) return say;
  const out = say.match(/[^.?]+[.?]*/g)?.map((x) => x.trim()) || [];
  const at = out.findIndex((x) => BRITISH.test(x));
  // An ordinary sentence about an emergency and no more (the terms): only the number in it changes.
  if (!/116 123/.test(say)) return say.replace(/call 999\b/g, way === '911' ? 'call 911' : 'call ' + danger()).replace(/ Outside the UK, call your local emergency number\./g, '');
  return [...out.slice(0, at), THERE[way], ...out.slice(at).filter((x) => !BRITISH.test(x))].join(' ').trim();
}

/** The same through an answer an app was given (our server puts such a sentence in place of one). */
export function helpedAll<T>(v: T, way: HelpWay = helpWay()): T {
  if (way === 'uk') return v;
  if (typeof v === 'string') return (/116 123/.test(v) ? helped(v, way) : v) as T;
  if (Array.isArray(v)) return v.map((x) => helpedAll(x, way)) as T;
  return v && typeof v === 'object' ? (Object.fromEntries(Object.entries(v).map(([k, x]) => [k, helpedAll(x, way)])) as T) : v;
}

/** An app the AI wrote about hard days shows "Samaritans, free, any time: 116 123" (NEVER in our server's make/rules.ts). Changed as it is drawn, never in
 *  what is kept. */
export function helpedPage(html: string, way: HelpWay = helpWay()): string {
  if (way === 'uk' || !/116 ?123|0800 ?1111|\b999\b/.test(html)) return html;
  const us = way === '911';
  const line = us ? '988' : lineHere()?.n || '';
  return (
    html
      .replace(/Samaritans[^<>"'`\n]{0,40}116 ?123/g, line ? `${line}, free, any time` : 'your local emergency number')
      // However else it was written: a number to tap rings the right place, a number alone is swapped, and so is who answers it (30 December 2026).
      .replace(/tel:(?:\+44|0)?(?:116 ?123|0?800 ?1111)\b/g, line ? 'tel:' + line : 'tel:112')
      .replace(/tel:999\b/g, us ? 'tel:911' : 'tel:112')
      .replace(/\b116 ?123\b|\b0800 ?1111\b/g, line || 'your local emergency number')
      .replace(/\b([Cc]all|[Rr]ing|[Dd]ial|[Pp]hone) (<[^<>]{0,120}>)?999\b/g, (_, w: string, tag = '') => `${w} ${tag}${us ? '911' : danger()}`)
      .replace(/\b(?:Samaritans|Childline)\b/g, us ? '988 Lifeline' : 'Someone to talk to')
  );
}
