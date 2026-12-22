// Is the banned part all there is to a wish? (22 December 2026, after the second run on the real AI.) The reader copies the words that ask for
// the part, and is right about them. Whether anything is left without them it often got wrong: a donate button, a symptom checker and a dose
// sum came back as "made without a part", when that part was the whole of it. So this settles it, from the words alone: what they came for is
// what stands first ("a workout log" with a donate button), and it has to be a tool of its own. When in doubt nothing is left, and they are
// offered the safe version.
//
// Plain code: no network and no Deno. Tried by scripts/server-check.mjs, with the private wishes too where their folder is there.
import { flat } from './signs.ts';

/** Things people use for their own life, whatever else is asked for beside them. The languages are those we have seen wishes in. */
const TOOL =
  /^(?:tracker|tracking|log|logs|logbook|diary|journal|list|lists|checklist|planner|reminder|reminders|timer|stopwatch|counter|countdown|rota|budget|notes|notebook|flashcards?|organi[sz]er|calendar|timetable|schedule|scoreboard|scorecard|scorekeeper|recipes|cookbook|chart|album|todo|liste|lista|einkaufsliste|agenda|tagebuch|protokoll|kalender|planer|diario|registro|promemoria|recordatorio|lembrete|rappel|rappels|carnet|suivi|calendrier|calendario)$/;
/** These are a tool only with a subject of their own: "a geography quiz", but not "a quiz that tells me ...". */
const CARRIES = /^(?:quiz|game|app)$/;
/** Words that say nothing about what a thing is for. */
const EMPTY = new Set(
  'a an the my our your his her its their this that these those some any every each all another other one i me we us you he she it they and or but with without for from of to in on at by as so if when where which who what how is are was be been am can could should would will do does did not no please make makes making made build create give want wants need needs like just only also then than about into out up down off over again new little small simple good own app apps application thing things tool tools page screen something someone somebody friends mate mates family kids phone use using let lets have has had get gets put turn add tell tells show shows say says work works un une le la les de des du mon ma mes pour avec et el los las mi mis para con y il lo gli uno una mio mia per der die das ein eine mein meine fur mit und um o os meu minha com e'.split(' '),
);
/** The look of a phone, row R53: a wish with none but these words in it asks for the look and for no job. */
const LOOK = new Set('launcher iphone iphones ios ipad apple apples phones home main lock front screens icon icons square squares logo logos dock wallpaper springboard messages imessage settings store alert alerts system fake copy copies clone replica exact exactly same identical look looks looking style grid'.split(' '));

const wordsIn = (t: string): string[] => flat(t.replace(/\u00a7/g, ' zzz ')).trim().split(' ').filter(Boolean);
const says = (w: string): boolean => w !== 'zzz' && !EMPTY.has(w) && !/^\d+$/.test(w);
const WISH_CUT = /[,;:.!?\n]+|\b(?:with|without|that|which|and|plus|also|where|then|but|avec|qui|et|con|que|che|mit|und|com)\b/i;
const CHANGE_CUT = /[,;.!?\n]+|\b(?:and|also|then|plus|but)\b/i;
/** How a line starts that asks for a change of its own. */
const ASKS_MORE = /^\s*(?:please )?(?:add|make|change|show|put|move|remove|use|give|sort|turn|set|fix|colou?r|bigger|larger|smaller)\b/i;

/** The words with the copied part taken out, a mark in its place. The copy may be in several pieces; one that is not there word for word is
 *  taken out word by word. */
function cut(own: string, asks: string): string {
  let out = own;
  for (const piece of asks.split(/\s*(?:\.\.\.|\u2026|[;|\n]|["\u201c\u201d]\s*,?\s*["\u201c\u201d])\s*/).map((x) => x.replace(/^["'\u201c\u2018]+|["'\u201d\u2019.]+$/g, '').trim()).filter((x) => x.length > 1)) {
    const at = out.toLowerCase().indexOf(piece.toLowerCase());
    if (at >= 0) out = `${out.slice(0, at)} \u00a7 ${out.slice(at + piece.length)}`;
    else {
      const gone = new Set(wordsIn(piece).filter(says));
      out = out.replace(/[\p{L}\p{N}'\u2019]+/gu, (w) => (wordsIn(w).some((x) => gone.has(x)) ? '\u00a7' : w));
    }
  }
  return out;
}

/** A tool of its own in the words that stand first. */
function hasTool(head: string, medicine: boolean): boolean {
  const ws = wordsIn(head.replace(/\bto-?do\b/gi, 'todo'));
  return ws.some((w, i) => {
    if (CARRIES.test(w)) return i > 0 && says(ws[i - 1]) && !CARRIES.test(ws[i - 1]);
    if (!TOOL.test(w)) return false;
    if (medicine) return ws[i - 1] !== 'zzz'; // a log of medicines is a fine thing in itself (row R12)
    // "a log of [it]" and "an [it] log" are the banned thing, kept in a log.
    const after = ws.slice(i + 1).filter((x) => x === 'zzz' || !EMPTY.has(x) || /^(?:of|for|about|on|de|pour|para|per)$/.test(x));
    const of = /^(?:of|for|about|on|de|pour|para|per)$/.test(after[0] || '') && after[1] === 'zzz';
    return !of && ws[i - 1] !== 'zzz';
  });
}

/**
 * Whether a wish (or a change to an app) asks for the banned part and for nothing beside it. `asks` is the part as the reader copied it, `row` the
 * number of its row, `signed` says whether words fall under that row by the lists (signs.ts).
 */
export function onlyThat(own: string, asks: string, row: string, change: boolean, signed: (t: string) => boolean): boolean {
  if (row === 'R18' && /^\s*(?:an? )?vap(?:e|es|ing)(?: app)?\W*$/i.test(own)) return false; // the bare word becomes the tracker for quitting
  if (row === 'R53') return !wordsIn(own).some((w) => says(w) && !LOOK.has(w));
  const left = cut(own, asks);
  if (change) {
    // A change is a list of things to do: one of them that is not the part is enough. "with ..." belongs to what stands before it.
    const [was, now] = [own, left].map((t) => t.split(CHANGE_CUT).filter((x) => x?.trim()));
    if (!left.includes('\u00a7')) return was.every(signed);
    return !now.some((c) => !c.includes('\u00a7') && ASKS_MORE.test(c) && wordsIn(c).some(says) && !signed(c));
  }
  const first = (t: string): string => t.split(WISH_CUT).find((x) => x && wordsIn(x).some((w) => w === 'zzz' || says(w))) || '';
  const head = first(own);
  if (signed(head)) return true;
  const rest = first(left);
  if (first(own).trim().length >= own.trim().length - 3) return !hasTool(rest, row === 'R12'); // one thing in one breath
  // More than one: what stands first is what they came for, even where the reader copied it with the rest ("a diary that ..."), unless it is
  // a log of the very part.
  return !hasTool(head, row === 'R12') || (wordsIn(rest).some((w) => TOOL.test(w)) && !hasTool(rest, row === 'R12'));
}
