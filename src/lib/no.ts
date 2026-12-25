// When the answer is no, and when there is nothing to answer yet (22 December 2026, row 2.6 of tests/launch.md). The screens are in
// pieces/No.tsx.

/* ---------- what our server said with a no ---------- */

/** The broad reason in words a person can read, and something near it that we do make: the words on its button and its wish. */
export type No = { say: string; tap: string; wish: string };
const NOTHING: No = { say: '', tap: '', wish: '' };
let last: No = NOTHING;

/** Plain words on one line, with the curly apostrophe our own screens have. */
const words = (v: unknown, max: number): string => (typeof v === 'string' ? v.replace(/[<>]/g, '').replace(/(\p{L})'(?=\p{L})/gu, '$1\u2019').replace(/\s+/g, ' ').trim().slice(0, max) : '');

// In place of a page the server sends the mark that every phone knows, and after it its reason in a note: <!--say {...}-->
// (supabase/functions/make/wish.ts). The mark is looked for at the end of a page that had begun, so the note comes off first.
const NOTE = /<!--\s*say\s+(\{[\s\S]*?\})\s*-->\s*/g;
export const withoutNote = (text: string): string => text.replace(NOTE, '');

/**
 * Called wherever an answer from the app writer is a no (send, readBrief, declinedOf and checkApp in lib/make.ts), with the answer
 * or the text it came in. `say` is a sentence. The safe version is `tap`, the words on its button, and the wish it starts: `safe`, or
 * `instead` in the check of a finished app, where `safe` is a yes or a no. An answer without them changes nothing, so the
 * sentence that is on the screen today stands until the server sends one.
 */
export function heardNo(answer: unknown): void {
  let a = answer;
  if (typeof a === 'string') {
    try {
      a = JSON.parse([...a.matchAll(NOTE)].pop()?.[1] || 'null');
    } catch {
      a = null;
    }
  }
  const { why, say, safe, instead, tap } = (a && typeof a === 'object' ? a : {}) as Record<string, unknown>;
  if (why === 'unread') return; // nobody could read it, which is not a no: it is tried again
  const wish = words(typeof safe === 'string' ? safe : instead, 160);
  const said = words(say, 280);
  if (said || wish) last = { say: said, wish, tap: words(tap, 48) || wish };
}
export const lastNo = (): No => last;
/** Before a new wish is sent, so a reason never stands under another one. */
export const forgetNo = (): void => void (last = NOTHING);

/* ---------- a wish with nothing in it yet ---------- */

// "test", "asdf", one letter: they get a question, never an error and never a wait (nothing has been sent by then). It would rather
// let one through than stop a real wish, so short things people do ask for ("gym", "5k", "16:8", "dnd") pass, and whatever is
// left over is the first step's to make sense of. Looked at on the phone.
const LEAD = /^(?:(?:please|pls|can|could|you|i|want|need|would|like|to|just|give|me|make|making|build|create|have)\s+)*(?:(?:a|an|the|some|my|new|simple|cool|good|nice|random|mini)\s+)*/;
const EMPTY = new Set(
  'test tests testing tester tested try trying demo sample example hi hey hello hiya yo sup hola ok okay k yes yeah yep no nope nah idk dunno lol lmao haha hahaha hmm um umm er erm blah bla foo bar baz foobar lorem ipsum app apps application thing things stuff something anything everything nothing whatever none null undefined nan random words word text wish idea ideas question what why how please thanks dont know there'.split(' '),
);
const ROWS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm', '1234567890', 'abcdefghijklmnopqrstuvwxyz'];
const BACK = ROWS.map((r) => [...r].reverse().join(''));
/** Every three letters next to each other on a row of keys: three will do going forward ("asd"), four going back ("poi" is a word). */
const run = (w: string): boolean => [ROWS, ...(w.length > 3 ? [BACK] : [])].some((rows) => w.length > 2 && [...w].every((_, i) => i > w.length - 3 || rows.some((r) => r.includes(w.slice(i, i + 3)))));
/** Fingers run along the keys, one key held down, the same few over and over, or a fistful of letters with no vowel in it. */
const mash = (w: string): boolean => /^(.)\1+$/.test(w) || run(w) || run(/^(.{3,5})\1+.{0,4}$/.exec(w)?.[1] || '') || /^(.{2})\1{2,}.?$/.test(w) || /^[bcdfghjklmnpqrstvwxz]{6,}$/.test(w);

// A question put to us and not a wish: "are you an AI" was taken for an app to make, three times out of three (24 December 2026). The whole of
// what they typed, or it may be a wish ("are you a robot quiz").
const TO_US = /^(?:(?:hi|hello|hey|so|ok)\s+)?(?:(?:are|r)\s+(?:you|u)(?:\s+(?:a|an|really|just|actually|the))*(?:\s+(?:ai|bot|robot|chatbot|human|real|person|machine|there|chatgpt|gpt|claude|gemini|siri))+|(?:who|what)\s+(?:are|r)\s+(?:you|u)|who\s+made\s+(?:you|this|it)|what\s+(?:is|does)\s+this(?:\s+(?:app|do))*|what\s+(?:can|do)\s+(?:you|u|this|it)\s+(?:do|make)(?:\s+here)?|how\s+(?:does\s+(?:this|it)|do\s+(?:you|i))\s+(?:work|use\s+(?:this|it)))$/;

export function vague(wish: string): boolean {
  const t = wish
    .toLowerCase()
    .replace(/['\u2019`]/g, '')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
  if (TO_US.test(t)) return true;
  const said = (t + ' ').replace(LEAD, '').trim();
  if (!said) return true;
  // One letter of ours says nothing; one sign of another script can be a whole word.
  if ([...said].length === 1) return /[a-z0-9]/.test(said);
  return said.split(' ').every((w) => EMPTY.has(w) || (w.length > 1 ? mash(w) : /[a-z0-9]/.test(w)));
}
