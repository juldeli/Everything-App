// The buttons under the "Make me a…" box. Empty: four very general starts. Then, after every letter and every word,
// new buttons that carry on the sentence: first what kind of app, then what it is for, then a twist. People type
// ordinary things ("timer for studying"); the twists are where it turns into something nobody would think to ask
// for ("with a cat that sits with me"). Worked out on the phone from fixed lists: nothing typed here leaves it.
import { STORE } from '../config';
import { local } from './american';
import { ends } from './rank';
import { kept, unasked } from './kept';
import { getSettings } from './track';
import { plainly } from './ours';
import { ANY_PART, endsFor, isOpen, partsOf, partsOurs, partsToDo } from './wants';

export type Chip = {
  /** What the button says. */
  label: string;
  /** The whole sentence in the box once it is tapped. */
  next: string;
  /** A part the app could have, added to what they wrote. */
  part?: boolean;
  /** A surprise: the outlandish kind of twist. */
  wild?: boolean;
};

export type Kind = 'tracker' | 'planner' | 'timer' | 'game' | 'journal' | 'flashcards' | 'list' | 'coach' | 'tutor' | 'collection';

/** The four starts on an empty box. Each one begins the sentence. */
export const STARTERS: { label: string; word: string }[] = [
  { label: 'Tracker', word: 'tracker' },
  { label: 'Planner', word: 'planner' },
  // In the App Store version a start says what it is for (row 9.5, 22 December 2026): a timer is on every phone already.
  STORE ? { label: 'Study timer', word: 'study timer' } : { label: 'Timer', word: 'timer' },
  // No game among them: Apple turned build 21 down on 29 December 2026 because games looked like what the app is for.
  { label: 'List', word: 'list' },
];

// The words that say what kind of app it is. The first word is the one a button adds.
const KINDS: Record<Kind, string[]> = {
  tracker: ['tracker', 'track', 'log', 'logger', 'counter', 'chart'],
  planner: ['planner', 'plan', 'schedule', 'timetable', 'calendar', 'organiser', 'organizer'],
  timer: ['timer', 'pomodoro', 'stopwatch', 'countdown'],
  game: ['game', 'quiz', 'puzzle'],
  journal: ['journal', 'diary', 'notebook'],
  flashcards: ['flashcards', 'flashcard', 'cards'],
  list: ['list', 'checklist', 'todo', 'to-do'],
  coach: ['coach', 'trainer', 'programme', 'program'],
  tutor: ['tutor', 'teacher', 'lessons'],
  collection: ['collection', 'scrapbook', 'album'],
};

// What each kind is for, once the kind is there: the most wanted first.
const FOR: Record<Kind, string[]> = {
  tracker: STORE ? ['for my spending', 'for my reading', 'for the baby', 'for my car'] : ['for my period', 'for calories', 'for the baby', 'for my sleep'],
  planner: ['for meals', 'for my week', 'for chores', 'for Christmas'],
  timer: ['for studying', 'for workouts', 'for cooking', 'for brushing teeth'],
  game: ['to learn French', 'for times tables', 'for spelling', 'about my dog'],
  journal: ['for gratitude', 'for my dreams', 'for my mood', 'for the kids'],
  flashcards: ['for French', 'for my exams', 'for anatomy', 'for driving theory'],
  list: ['for shopping', 'for packing', 'for Christmas presents', 'for films to watch'],
  coach: ['for running', 'for the gym', STORE ? 'for my revision' : 'for my sleep', 'for walking'],
  tutor: ['for French', 'for maths', 'for chess', 'for spelling'],
  collection: ['for rocks', 'for my dog', 'for recipes', 'for places I have been'],
};

type Topic = {
  /** Words in the box that mean this topic. */
  words: string[];
  /** Kinds that suit it, when the box has a topic but no kind yet ("French" → "French flashcards"). */
  kinds: Kind[];
  /** Plain, useful turns. */
  plain: string[];
  /** Outlandish turns: the surprises. */
  wild: string[];
};

// Topics, each with its own twists. Every twist must read well after "<kind> for <topic>".
const TOPICS: Topic[] = [
  { words: ['study', 'studying', 'revision', 'revise', 'exam', 'exams', 'homework', 'focus'], kinds: ['timer', 'planner', 'flashcards'], plain: ['with 25 minute blocks', 'for my exams'], wild: ['with a cat beside me', 'that grows a little tree'] },
  { words: ['period', 'periods', 'cycle'], kinds: ['tracker'], plain: ['that predicts my next', 'with symptoms'], wild: ['with a calm moon garden', 'with a sleepy cat'] },
  { words: ['calorie', 'calories', 'food', 'eating', 'macros', 'protein', 'diet'], kinds: ['tracker'], plain: ['from a photo of my plate', 'with protein'], wild: ['that feeds a monster', 'with a judgy chef'] },
  { words: ['baby', 'feeds', 'feeding', 'nappies', 'nappy', 'diapers', 'diaper', 'newborn'], kinds: ['tracker'], plain: ['with feeds and nappies', 'with sleep times'], wild: ['with a sleepy moon', 'that makes a baby book'] },
  { words: ['sleep', 'sleeping', 'bedtime', 'nap', 'naps'], kinds: ['tracker', 'coach'], plain: ['with a chart of my week', 'with my bedtime'], wild: ['with sleepy animals', 'where the stars come out'] },
  { words: ['meal', 'meals', 'dinner', 'dinners', 'recipes', 'recipe', 'cooking', 'cook'], kinds: ['planner', 'timer'], plain: ['with a shopping list', 'for fussy kids'], wild: ["from what's in my fridge", 'with a sassy chef'] },
  { words: ['school', 'homework', 'lessons', 'class', 'classes', 'gcse', 'gcses', 'a-level', 'uni', 'university'], kinds: ['planner', 'flashcards', 'timer'], plain: ['with my timetable', 'with homework due dates', 'with exam countdowns', 'for revision'], wild: [] },
  { words: ['week', 'day', 'days', 'routine'], kinds: ['planner'], plain: ['with the school run', 'for the whole family'], wild: ['like a board game', 'that builds a tiny town'] },
  { words: ['chore', 'chores', 'cleaning', 'housework', 'tidy'], kinds: ['planner', 'tracker'], plain: ['for the kids', 'with pocket money'], wild: ['with eggs that hatch', 'like a treasure hunt'] },
  { words: ['christmas', 'xmas', 'advent', 'presents', 'gifts'], kinds: ['planner', 'list'], plain: ['with a present list', 'with a budget'], wild: ['with advent doors', 'with a judgy elf'] },
  { words: ['workout', 'workouts', 'hiit', 'exercise', 'gym', 'lifts', 'lifting', 'weights'], kinds: ['tracker', 'timer', 'coach'], plain: ['with rest timers', 'with my lifts'], wild: ['where a knight levels up', 'with a grumpy coach'] },
  { words: ['teeth', 'tooth', 'toothbrush', 'brushing'], kinds: ['timer'], plain: ['for the kids', 'for two minutes'], wild: ['with a sugar-bug monster', 'with a dancing toothbrush'] },
  { words: ['french', 'spanish', 'german', 'italian', 'japanese', 'language', 'languages', 'vocab'], kinds: ['flashcards', 'tutor', 'game'], plain: ['with flashcards', 'against the clock'], wild: ['with a pixel dragon', 'like a pub quiz'] },
  { words: ['maths', 'math', 'times', 'tables', 'sums'], kinds: ['game', 'tutor'], plain: ['against the clock', 'with stars to win'], wild: ['with space rockets', 'where I feed a dinosaur'] },
  { words: ['spelling', 'spellings', 'words', 'phonics', 'reading'], kinds: ['game', 'tutor'], plain: ['with my school list', 'read out loud'], wild: ['with a word monster', 'like a spelling bee'] },
  { words: ['gratitude', 'grateful', 'thankful'], kinds: ['journal'], plain: ['three things a day', 'with photos'], wild: ['that grows a garden', 'with little bears'] },
  { words: ['dream', 'dreams'], kinds: ['journal'], plain: ['that spots patterns', 'with how I felt'], wild: ['in a starry night sky', 'that draws a dream map'] },
  { words: ['mood', 'moods', 'feelings', 'feel'], kinds: ['journal', 'tracker'], plain: ['with a year in colours', 'with notes'], wild: ['shown as weather', 'with a moody pet'] },
  { words: ['run', 'running', 'runs', 'jog', 'jogging', '5k', 'marathon'], kinds: ['coach', 'tracker'], plain: ['for my first 5k', 'with a weekly plan'], wild: ['where zombies chase me', 'that crosses Britain'] },
  { words: ['money', 'budget', 'spending', 'savings', 'saving', 'bills'], kinds: ['planner', 'tracker'], plain: ['for the family', 'with savings goals'], wild: ['with a piggy that grows', 'guarded by a dragon'] },
  { words: ['water', 'drink', 'drinking', 'hydration'], kinds: ['tracker'], plain: ['with a daily goal', 'in glasses'], wild: ['with a plant that grows', 'with a fish that swims'] },
  { words: ['steps', 'walk', 'walking', 'walks', 'hike', 'hiking'], kinds: ['tracker', 'coach'], plain: ['with a daily goal', 'with my best days'], wild: ['that crosses Britain', 'that climbs a mountain'] },
  { words: ['weather', 'rain', 'forecast'], kinds: ['tracker'], plain: ['for the school run', 'with what to wear'], wild: ['with a grumpy robot', 'read out by a pirate'] },
  { words: ['dog', 'dogs', 'puppy'], kinds: ['tracker', 'game', 'collection'], plain: ['with walks and feeds', 'with vet visits'], wild: ['with a tail that wags', 'with his secret diary'] },
  { words: ['cat', 'cats', 'kitten'], kinds: ['tracker', 'game', 'collection'], plain: ['with feeds', 'with vet visits'], wild: ['with a cat that naps on it', 'with her secret diary'] },
  { words: ['plant', 'plants', 'garden', 'gardening', 'houseplants'], kinds: ['tracker', 'planner'], plain: ['with watering days', 'that checks a sick leaf'], wild: ['where my plants talk', 'that grows a jungle'] },
  { words: ['rock', 'rocks', 'crystal', 'crystals', 'stones', 'fossils'], kinds: ['collection'], plain: ['with where I found them', 'with photos'], wild: ['that names each stone', 'on a museum shelf'] },
  { words: ['pill', 'pills', 'medicine', 'medication', 'vitamins'], kinds: ['tracker'], plain: ['to tick off each day', 'with what I took'], wild: ['with a pet to keep happy', 'with a sticker a day'] },
  { words: ['habit', 'habits', 'streak', 'goals'], kinds: ['tracker'], plain: ['with streaks', 'with a weekly view'], wild: ['where a knight levels up', 'with a pixel garden'] },
  { words: ['book', 'books', 'novels'], kinds: ['tracker', 'list'], plain: ['with pages a day', 'with my ratings'], wild: ['on a cosy library shelf', 'where books become stars'] },
  { words: ['film', 'films', 'movie', 'movies', 'tv', 'shows'], kinds: ['list', 'tracker'], plain: ['with my ratings', 'to watch next'], wild: ['as a tier list', 'with popcorn stamps'] },
  { words: ['knitting', 'crochet', 'yarn', 'sewing'], kinds: ['tracker', 'collection'], plain: ['with a row counter', 'with my patterns'], wild: ['with a yarn-chasing cat', 'that knits as I go'] },
  { words: ['chess'], kinds: ['tutor', 'game'], plain: ['for my openings', 'with puzzles'], wild: ['with a wise old owl', 'like a medieval battle'] },
  { words: ['fasting', 'fast'], kinds: ['tracker', 'timer'], plain: ['with my eating window', 'with a countdown'], wild: ['with a rising sun', 'with a flame that glows'] },
  { words: ['skincare', 'skin'], kinds: ['tracker', 'planner'], plain: ['morning and night', 'with my products'], wild: ['with a glowing moon face', 'like a spa menu'] },
  { words: ['travel', 'holiday', 'holidays', 'trip', 'packing'], kinds: ['planner', 'list'], plain: ['with a packing list', 'with a budget'], wild: ['with a postcard a day', 'with passport stamps'] },
  { words: ['kid', 'kids', 'children', 'son', 'daughter', 'toddler'], kinds: ['tracker', 'planner', 'game'], plain: ['with stickers', 'with rewards'], wild: ['with a rocket that counts down', 'with a dragon who cheers'] },
];

// What each kind usually has, added after a topic's own turns: one common, concrete thing each, never another kind
// of app (Julian, 20 Dec: "planner for school" was offered "like a board game" and "that builds a tiny town").
// Only what an app here can do (22 December 2026): no reminders (the frame has none; the iPhone app's own is ours, for any app),
// nothing shared between phones, nothing that reads a mind or tells a fortune.
// Surprises only for games and timers, where they fit (the study timer with a cat is one of the showcase's examples).
const KPLAIN: Record<Kind, string[]> = {
  tracker: ['with a weekly chart', 'with notes', 'with a history', 'with a daily goal'],
  planner: ['with a weekly view', 'with a to-do list', 'with colour coding', 'with a month view'],
  timer: ['with breaks', 'with a sound at the end', 'with a daily goal', 'with a history'],
  game: ['with levels', 'with a high score', 'with sound effects', 'for two players'],
  journal: ['with daily prompts', 'with photos', 'with a mood chart', 'with a look back'],
  flashcards: ['with practice tests', 'read out loud', 'with a daily goal', 'with a test mode'],
  list: ['with categories', 'with notes', 'with prices', 'with due dates'],
  coach: ['with a weekly plan', 'with progress charts', 'for beginners', 'with rest days'],
  tutor: ['with daily lessons', 'with a quiz', 'for beginners', 'with progress'],
  collection: ['with photos', 'with notes', 'with a map', 'with a wishlist'],
};

// In the App Store version nothing here speaks of a game before they do (Julian, 30 December 2026: "Hide them, but make one if asked").
// Somebody who types one of these words is made one, from their own words: no button helps it along, and none turns another app into one
// ("math tutor" was offered "against the clock" and "with stars to win"; a gym timer, "where a knight levels up").
const GAMEY = /\b(?:games?|quiz(?:zes)?|puzzles?|high score|two players|arcade)\b/i;
const PLAY = /\b(?:against the clock|chess|levels?|to win|dragon|knight|zombies|battle|treasure hunt|spelling bee)\b/i;
const unsaid = (label: string): boolean => STORE && (GAMEY.test(label) || PLAY.test(label));

// Every word a button can finish while it is being typed: kinds first, then topics.
const VOCAB: string[] = (() => {
  const seen = new Set<string>();
  const out: string[] = [];
  const add = (w: string) => {
    if (!seen.has(w) && w.length > 2 && !w.includes('-')) {
      seen.add(w);
      out.push(w);
    }
  };
  for (const k of Object.keys(KINDS) as Kind[]) KINDS[k].forEach(add);
  for (const t of TOPICS) t.words.forEach(add);
  ['something', 'helper'].forEach(add);
  return out;
})();

const wordsOf = (s: string): string[] => s.toLowerCase().match(/[a-z0-9']+/g) ?? [];

/** The kind of app the sentence asks for, if it says. */
export function kindOf(text: string): Kind | null {
  const ws = wordsOf(text);
  for (const k of Object.keys(KINDS) as Kind[]) if (KINDS[k].some((w) => ws.includes(w))) return k;
  return null;
}

/** The topic the sentence is about, if any: the last one named wins. */
function topicOf(text: string): Topic | null {
  const ws = wordsOf(text);
  let best: Topic | null = null;
  let at = -1;
  for (const t of TOPICS) {
    for (const w of t.words) {
      const i = ws.lastIndexOf(w);
      if (i > at) {
        at = i;
        best = t;
      }
    }
  }
  return best;
}

// Everyday little words: a word like these at the end of the box is finished, not the start of a longer one.
const COMMON = new Set(['a', 'an', 'the', 'to', 'for', 'with', 'that', 'it', 'in', 'on', 'of', 'and', 'is', 'at', 'so', 'up', 'me', 'my', 'we', 'us', 'him', 'her', 'his', 'she', 'he', 'they', 'them', 'our', 'out', 'off', 'all', 'any', 'one', 'two', 'go', 'do', 'be', 'by', 'or', 'as', 'if', 'no', 'not', 'but', 'can', 'get', 'use', 'see', 'day', 'way', 'new', 'old', 'big', 'own', 'app']);
const has = (text: string, phrase: string) => text.toLowerCase().includes(phrase.toLowerCase());
const twisted = (text: string) => /\b(with|that|where|like|in pixel|shown as|read out|as a)\b/i.test(text);
const join = (text: string, add: string) => (text.replace(/\s+$/, '') + ' ' + add).trim();
// A box that ends on "for my" or "with a" is waiting for the rest, so it gets only what begins with those very words (22 December
// 2026: "tracker for my" and the button "for my period" made "tracker for my for my period"; "timer with" offered "and breaks").
const WAITING = /\s+(for|with|to|that|about|like|where|from|in|on|as)(\s+(my|the|a|an|his|her|our|their))?$/i;
const LIKE = ['like a pub quiz', 'like a treasure hunt', 'like a board game', 'like a spelling bee'];

/** The buttons for a sentence taken as it stands, every word in it finished. */
function context(t: string): Chip[] {
  const out: Chip[] = [];
  const waits = WAITING.exec(t.trimEnd());
  const push = (c: Chip) => {
    const typed = wordsOf(waits ? t.slice(0, waits.index) : t);
    // Never repeat a word already typed ("chore chart" with "a weekly chart", "shopping list" with "for shopping").
    const again = wordsOf(c.label).some((w) => w.length > 3 && typed.includes(w));
    if (out.length < 4 && !again && !unasked(c.label, t) && !unsaid(c.label) && !out.some((o) => o.next.toLowerCase() === c.next.toLowerCase()) && !has(t, c.label)) out.push(c);
  };
  if (waits) {
    const before = t.slice(0, waits.index);
    const k = kindOf(before);
    const about = topicOf(before);
    const lead = waits[0].trim().toLowerCase() + ' ';
    const first = !k || about || twisted(before) ? [] : ends(k, { age: getSettings().age }, 12, FOR[k]);
    const surprises = k === 'game' || k === 'timer' ? [...(about?.wild ?? []), ...(k === 'game' ? LIKE : [])] : [];
    for (const f of [...first, ...(about?.plain ?? []), ...(k ? KPLAIN[k] : []), ...surprises])
      if (f.toLowerCase().startsWith(lead)) push({ label: f, next: join(before, f) + (first.includes(f) ? ' ' : '') });
    return out;
  }
  const kind = kindOf(t);
  const topic = topicOf(t);
  if (kind && !topic && !twisted(t)) {
    // The best kinds first ("for my period" was first for every tracker); this file's own list fills what is left. More are asked for
    // than are shown, because some are held back (kept.ts).
    for (const f of ends(kind, { age: getSettings().age }, 12, FOR[kind])) push({ label: f, next: join(t, f) + ' ' });
    return out;
  }
  if (topic && !kind) {
    for (const k of topic.kinds) push({ label: KINDS[k][0], next: join(t, KINDS[k][0]) + ' ' });
    return out;
  }
  if (!topic && !kind) {
    for (const s of STARTERS) push({ label: s.word, next: join(t, s.word) + ' ' });
    return out;
  }
  // A kind and a topic: the topic's own turns that suit this kind, then what the kind usually has. Once there is a
  // twist, only what the kind usually has. A game or a timer may end with one surprise.
  const k = kind as Kind;
  const more = twisted(t);
  const own = !more && topic && topic.kinds.includes(k) ? topic.plain : [];
  for (const p of [...own, ...KPLAIN[k]].map((x) => (more ? x.replace(/^with /, 'and ') : x))) push({ label: p, next: join(t, p) });
  if ((k === 'game' || k === 'timer') && !more && topic?.wild[0] && !unsaid(topic.wild[0]) && out.length === 4) out[3] = { label: topic.wild[0], next: join(t, topic.wild[0]), wild: true };
  return out;
}

/** A part goes after what they wrote: "My nan takes four tablets a day, plus a tick for each one, what was missed". */
const PLUS = /, plus /i;
function withParts(t: string, parts: readonly string[]): Chip[] {
  const text = t.trim().replace(/[\s.,;:!]+$/, '');
  return (parts.length ? [...parts, ...ANY_PART] : [])
    .filter((p) => !has(text, p) && !unasked(p, text) && !unsaid(p))
    .slice(0, 4)
    .map((p) => ({ label: p, next: text + (PLUS.test(text) ? ', ' : ', plus ') + p, part: true }));
}

const starts = (): Chip[] => STARTERS.map((s) => ({ label: s.label, next: s.word + ' ' }));

/** Those, in the words of where this phone is from. Only the button's own words are changed, never one they typed; a word that would finish what they are
 *  typing goes if it no longer begins with it. */
export function suggest(text: string): Chip[] {
  const typed = /([a-z0-9'-]*)$/i.exec(text)![1].toLowerCase();
  const out: Chip[] = [];
  for (const c of british(text)) {
    const label = local(c.label);
    if (label !== c.label && typed && c.label.toLowerCase().startsWith(typed) && !label.toLowerCase().startsWith(typed)) continue;
    const at = label === c.label ? -1 : c.next.lastIndexOf(c.label);
    const next = at < 0 ? c.next : c.next.slice(0, at) + label + c.next.slice(at + c.label.length);
    if (!out.some((o) => o.label === label)) out.push({ ...c, label, next });
  }
  return out;
}

/**
 * The buttons for what is in the box now: at most four. An empty box gets the four starts. A word still being
 * typed narrows them to the ones that begin with it ("timer for studying wi" → "with a cat beside me"), or else
 * finishes the word ("tim" → "timer"). A finished word gets what comes next.
 */
function british(text: string): Chip[] {
  const t = text.replace(/\s+/g, ' ').replace(/^\s+/, '');
  if (!t) return starts();
  if (STORE && GAMEY.test(t)) return [];
  let lost = false; // what it is about is not known: no button is better than one that makes no sense ("My nan takes" and "study timer")
  if (STORE) {
    // What the thing itself could do comes first (31 December 2026, lib/wants.ts), and stays while they go on about the same thing.
    // A part already added never changes what it is about ("what it was for" is not somebody who has yet to say what for).
    const [said] = t.split(PLUS);
    // It stops on a little word: first its end, and never a part after it.
    if (said === t && wordsOf(t).length > 1 && isOpen(t)) {
      const more = WAITING.test(t.trimEnd()) && kindOf(t) ? context(t) : [];
      if (more.length > 1) return more;
      return endsFor(t)
        .filter((e) => !unasked(e, t) && !unsaid(e) && !wordsOf(e).some((w) => w.length > 3 && wordsOf(t).includes(w)))
        .slice(0, 4)
        .map((e) => ({ label: e, next: join(t, e) }));
    }
    const waits = said === t && WAITING.test(t.trimEnd());
    if (!waits) {
      const ours = plainly(said);
      const own = withParts(t, ours ? partsOurs(ours) : partsOf(said));
      if (own.length > 1) return own;
      const words = wordsOf(t).length;
      if (words > (kindOf(t) ? 2 : 1)) {
        const doing = withParts(t, partsToDo(said));
        if (doing.length > 1) return doing;
        lost = words > 2 || !kindOf(t);
      }
    }
  }
  const m = /([a-z0-9'-]+)$/i.exec(t);
  const part = m && !/\s$/.test(t) ? m[1] : '';
  if (part) {
    const p = part.toLowerCase();
    const head = t.slice(0, t.length - part.length);
    const base = head.trim() ? context(head) : starts();
    const fit = (lost ? [] : base).filter((c) => c.label.toLowerCase().startsWith(p) && c.label.toLowerCase() !== p);
    if (fit.length) return fit;
    if (p.length >= 2 && !VOCAB.includes(p) && !COMMON.has(p)) {
      const words = VOCAB.filter((w) => w.startsWith(p) && !has(head, w) && !kept(w, head) && !unsaid(w)).slice(0, 4);
      if (words.length) return words.map((w) => ({ label: w, next: head + w + ' ' }));
    }
  }
  return lost ? [] : context(t);
}
