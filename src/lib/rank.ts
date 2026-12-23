// Which apps to suggest to this person, best first (orders 20 December 2026, section 10; written 22 December 2026). One
// ranker for every place that suggests an app: the first screen's examples and chips, Make another, and the suggestion after
// paying. No AI and no server: the table in ideas.ts, a few sums, and what this phone already knows about the person. What
// they typed is read here and goes nowhere.
//
// THE SUM. Every idea starts with its score from the table (use x pay x 4, so 4 to 100). Then, from strongest to weakest:
//   + 300   they typed the name of this very app (200 when they named another one first)
//   + 150   what they typed is about a life it helps with (100 when they named an app or it is not the first thing it is
//           about, 60 when it is only the nearest we have)
//   +  80   it goes with something they typed or have (the closest one; 10 less for each one after it; half when we can only
//           guess what theirs is)
//   +  70   it is in a part of life they said they want help with (20 more for one we only offer to people who picked it)
//   +  15   it is in the part of life next to one they picked, typed about or have (to-do lists sit next to studying)
//   +  20   they opened it before and did not make it
//   +  10   we have made it by hand: it opens at once and is sure to work
//   -   4   for each time they were shown it and left it alone, 40 at the most
// THE LIST is then picked from the top down, by rules that no score can buy its way past:
//   - nothing they already have, and never two that do the same job
//   - what they typed comes first, unless they have it
//   - the first is never one that scores low, and none of the first six is habits, periods or meditation, unless they asked
//   - no two from the same part of life side by side, and no more than two trackers in any six
//   - when they said what they want help with, at least one from somewhere else, so it is not a bubble
//   - nothing kept from under 18s, and in the App Store version nothing about health until their words or apps are about it (kept.ts)
// The same person gets the same list every time. `seed` moves near equals about, for a little variety between visits.
//
// scripts/rank-check.mjs holds it to 63 made-up people and a few thousand random ones.
import { HELP, IDEAS, NEXT_TO, PAYS, type Area, type HelpId, type Idea } from './ideas';
import { kept, unasked } from './kept';
import { match } from './match';
import { MODEL_IDS } from './models';
import type { Kind } from './suggest';

export type Made = { name: string; wish?: string; model?: string | null };
/** What is known about the person. All of it is on the phone already, and none of it leaves. */
export type Who = {
  /** What is in the box now, or the last thing they typed and did not make. */
  typed?: string;
  /** Their apps, oldest first: its name, what they asked for, and the ready-made app it is when that is known. */
  made?: readonly Made[];
  /** Their answer to "What do you want help with?"; empty when they skipped it. */
  help?: readonly HelpId[];
  /** Ideas they opened and did not make, and ideas they left alone with how many times, by key or by kind (see `Seen`). */
  tapped?: readonly string[];
  passed?: Readonly<Record<string, number>>;
  /** The age they gave, if they were asked ('' or nothing on the web link). */
  age?: '' | 'u13' | 'teen' | 'adult';
};

export type Want = {
  count?: number;
  /** Only ideas whose picture is there: 'card' for Make another, 'first' for the still pictures on the first screen. */
  pictures?: 'first' | 'card';
  /** Every fourth place, say, is for a surprise. None unless it is asked for. */
  surprise?: number;
  /** Kinds that never come first in this place. */
  notFirst?: readonly string[];
  /** Kinds to leave out. 'game' is every game, for a place where they are switched off. */
  without?: readonly string[];
  /** Near equals change places with it. The number of the visit, say. The same seed gives the same list. */
  seed?: number;
  /** Scores learned from real use, in place of the table's (see `rescore`). */
  scores?: Readonly<Record<string, number>>;
  /** Ideas with a picture the table does not know of, by key (CARDS in examples.ts). */
  drawn?: readonly string[];
};

/** One for each place, so that the four do not drift apart. */
export const PLACES = {
  // A calorie app first would look like a copy of the best known one (the lead, 22 December 2026). Every fourth a surprise (Julian, 15 December).
  first: { count: 24, pictures: 'first', surprise: 4, notFirst: ['calories'] },
  another: { count: 6, pictures: 'card' },
  paid: { count: 3 },
} as const satisfies Record<string, Want>;

/** Why it is in the list: asked for, goes with (`beside`), picked, opened before, its score, or the one from somewhere else. */
export type Why = 'asked' | 'beside' | 'picked' | 'tapped' | 'score' | 'else' | 'surprise';
/** An idea with the words that suit this person. It has everything today's Example has, so the screens can take it as it is. */
export type Ranked = Idea & { why: Why; beside?: string; points: number };

const ASKED = 300;
const ASKED_TOO = 200;
const TOLD = 150;
const TOLD_TOO = 100;
const LEANS = 60;
const BESIDE = 80;
const BESIDE_STEP = 10;
const HALF = 0.5;
const PICKED = 70;
const PICKED_ONLY = 20; // a chore chart, a revision timetable: the pick is what says they have children, or exams
const NEXT = 15;
const LIVED = 25; // in the same part of life as an app they have, for the two in five of Make another
const OURS = 10;
const TAPPED = 20;
const PASSED = 4;
const PASSED_MOST = 40;
const AGAIN = 10; // off for each one from the same part of life in the last five places
const TRACKERS = 20; // off for a tracker straight after a tracker
/** An idea with fewer points than this in the table never leads. */
export const LEAD = 30;
/** Habits, periods and meditation: never in the first six either, unless they asked. */
const LATER_FROM = 6;

/** An idea's own points, before anything is known about the person. */
export const baseOf = (i: Pick<Idea, 'key' | 'use' | 'pay' | 'area'>, scores?: Want['scores']): number => (scores?.[i.key] ?? i.use * i.pay * 4) + PAYS[i.area];

// ---------- reading words ----------

const bare = (w: string): string => (w.length > 3 && w !== 'times' && w.endsWith('s') && !/(ss|us|is)$/.test(w) ? w.slice(0, -1) : w);
const SMALL = new Set(['a', 'an', 'the', 'my', 'our', 'your', 'some', 'for', 'of', 'with', 'and', 'to']);
const wordsOf = (t: string): string[] =>
  (t
    .slice(0, 2000)
    .toLowerCase()
    .replace(/['\u2019]/g, '')
    .match(/[a-z0-9]+/g) || []).map(bare);
const runAt = (all: string[], p: string[]): number => all.findIndex((_, s) => p.every((w, k) => all[s + k] === w));
type Phrase = { all: string[]; big: string[]; long: number };
const phrase = (t: string): Phrase => {
  const all = wordsOf(t);
  return { all, big: all.filter((w) => !SMALL.has(w)), long: t.length };
};
/** The table's own phrases, cut into words the first time they are needed. */
let book: { i: Idea; tags: Phrase[]; hint: Phrase[] }[] | null = null;
const phrases = () => (book ||= IDEAS.map((i) => ({ i, tags: i.tags.map(phrase), hint: (i.hint || []).map(phrase) })));
/** Where a phrase starts in a text, or -1: whole words only, side by side or with small words between them. */
function saysAt(all: string[], p: Phrase): number {
  if (!p.all.length) return -1;
  const at = runAt(all, p.all);
  const big = p.big;
  if (at >= 0 || big.length < 2) return at;
  const here = all.map((w, n) => ({ w, n })).filter((x) => !SMALL.has(x.w));
  const from = runAt(here.map((x) => x.w), big);
  return from < 0 ? -1 : here[from].n;
}
/** Whether a name really means this app here. "Running total", "focus group", "free periods", "nothing to do" and "my cat's
 *  weight loss" do not: the phone's own search (match.ts) keeps a list of such meanings for each ready-made app. Where it would
 *  take the name for this app, it reads it again with the word on either side, and may say no. */
function meansIt(i: Idea, t: Phrase, all: string[], at: number): boolean {
  if (!i.model) return true;
  const says = (words: string[]) => match(words.join(' ') + ' ');
  const alone = says(t.all);
  if (alone.asked && !alone.ids.includes(i.model)) return true;
  let from = at - 1;
  while (from > 0 && SMALL.has(all[from])) from -= 1;
  let to = at + t.all.length;
  while (to < all.length - 1 && SMALL.has(all[to])) to += 1;
  const here = says(all.slice(Math.max(0, from), to + 1));
  // A long name beside something else it is sure of stays: "a meal planner with a shopping list" is both.
  return !here.asked || here.ids.includes(i.model) || (here.sure && t.big.length > 1);
}
/** The ideas a text names, the first one it names first: "interval timer for home workouts" is a timer before it is a gym log,
 *  and "Biology Cards flashcards for my A level" is flashcards, and nothing about a timetable. Longer names are read first, and
 *  a word inside one is not a name of its own: "Flat Bills, split bills" splits bills, and is no list of bills. */
function named(all: string[]): Idea[] {
  const hits = phrases()
    .flatMap(({ i, tags }) => tags.map((t) => ({ i, t, at: saysAt(all, t) })))
    .filter((x) => x.at >= 0)
    .sort((a, b) => b.t.big.length - a.t.big.length || a.at - b.at || b.t.long - a.t.long);
  const taken = new Set<string>();
  const out = new Map<Idea, { at: number; long: number }>();
  for (const { i, t, at } of hits) {
    const was = out.get(i);
    if (!was && ((t.big.length < 2 && t.big.some((w) => taken.has(w))) || !meansIt(i, t, all, at))) continue;
    if (!was) t.big.forEach((w) => taken.add(w));
    out.set(i, was && was.at <= at ? was : { at, long: t.long });
  }
  return [...out].sort(([, a], [, b]) => a.at - b.at || b.long - a.long).map(([i]) => i);
}
/** The ideas whose words about a life are in a text: "invoice", "shifts", "greenhouse". */
const hinted = (all: string[]): Idea[] => phrases().filter(({ hint }) => hint.some((h) => saysAt(all, h) >= 0)).map(({ i }) => i);

/** What one app of theirs is. Its ready-made page says it best, then the kinds its name and wish call it; only when they call it
 *  nothing we know, the phone's own search reads the wish, or the name when there was no wish (never the two together: "5k
 *  Times" and "5k times" are four words, two of them strangers). `near`: not known, but this is the life it is about ("Sales:
 *  what I sold this week"), or the nearest the search can find. It goes with the same things, for half the points. */
function kindsOf(m: Made): { has: string[]; near: string[] } {
  const all = wordsOf(`${m.name} ${m.wish || ''}`);
  const kinds = [...(m.model ? [m.model] : []), ...named(all).map((i) => i.kind)];
  if (kinds.length) return { has: kinds, near: [] };
  const wish = match((m.wish || '') + ' ');
  const read = wish.asked ? wish : match(m.name + ' ');
  if (read.sure) return { has: read.ids.slice(0, 1), near: [] };
  const life = hinted(all).map((i) => i.kind);
  return { has: [], near: life.length ? life : read.ids.slice(0, 1) };
}
/** The kinds somebody has, oldest first. */
export const has = (made: Who['made'] = []): string[] => [...new Set(made.flatMap((m) => kindsOf(m).has))];

const SORT_WORDS: Record<string, Idea['form'][]> = {
  game: ['game'], fun: ['game'], puzzle: ['game'], timer: ['timer'], planner: ['planner'], tracker: ['tracker', 'log'], log: ['log', 'tracker'], list: ['list'], journal: ['journal'], coach: ['coach'],
};
const NICE = new Set(['little', 'cute', 'cool', 'nice', 'quick', 'silly', 'relaxing', 'pretty', 'proper']);

type Heard = {
  /** Points for each idea, by its key. */
  points: Map<string, number>;
  /** The kinds it is about, whose neighbours are worth offering. "A game" is about no kind: any game will do. */
  about: string[];
};
/** What they typed, or null when it is about hurting themselves or not eating: then the screens show somebody to talk to,
 *  and no apps. */
function heard(typed: string): Heard | null {
  const points = new Map<string, number>();
  const about: string[] = [];
  if (!typed.trim()) return { points, about };
  const m = match(typed);
  if (m.care) return null;
  const add = (key: string, n: number) => points.set(key, Math.max(points.get(key) || 0, n));
  const all = wordsOf(typed);
  const own = named(all);
  own.forEach((i, n) => add(i.key, n ? ASKED_TOO : ASKED));
  // The search knows only the ready-made ones; the others bring their own words about a life they would help. Once they have
  // named an app, the rest of what they said only adds to it.
  m.ids.forEach((id, n) => IDEAS.filter((i) => i.model === id).forEach((i) => add(i.key, !m.sure ? LEANS : n || own.length ? TOLD_TOO : TOLD)));
  for (const i of hinted(all)) add(i.key, m.sure || own.length ? TOLD_TOO : TOLD);
  // Only the sort of app ("a fun game"): any of that sort is what they asked for, but not one that is only for some people. A
  // "fishing log" says more than its sort, and somebody who fishes did not ask for a calorie log.
  const sort: string[] = [];
  const rest = all.filter((w) => !SORT_WORDS[w] && !NICE.has(w)).join(' ');
  if (!own.length && !m.sure && !match(rest + ' ').asked) for (const w of all) for (const i of IDEAS) if (SORT_WORDS[w]?.includes(i.form) && !i.wild && !i.who) sort.push(i.key);
  for (const [key, n] of points) if (n >= TOLD) about.push(IDEAS.find((i) => i.key === key)!.kind);
  for (const key of sort) add(key, TOLD);
  // Nothing sure: then it is about the nearest thing the search can find.
  if (!about.length && !sort.length) about.push(...m.ids.slice(0, 1));
  return { points, about };
}

// ---------- points ----------

/** The same number between -1 and 1 for the same seed and key, every time. */
function wobble(seed: number, key: string): number {
  let h = Math.imul(seed | 0, 0x9e3779b1) ^ 0x811c9dc5;
  for (let k = 0; k < key.length; k++) h = Math.imul(h ^ key.charCodeAt(k), 0x01000193);
  h ^= h >>> 15;
  h = Math.imul(h, 0x85ebca6b);
  h ^= h >>> 13;
  return ((h >>> 0) / 4294967295) * 2 - 1;
}

// Ready-made apps somebody under 13 is never offered (the shelf leaves out the same six: NOT_UNDER_13 in screens/Ready.tsx).
const UNDER_13 = ['calories', 'weight', 'fasting', 'quit', 'pregnancy', 'brief'];
const areasOf = (i: Idea): readonly Area[] => (i.also ? [i.area, ...i.also] : [i.area]);

type Scored = {
  i: Idea;
  words: string;
  points: number;
  why: Why;
  beside?: string;
  /** The points it has from what they typed. */
  typed: number;
  /** The points it has from the apps they made (`another`, below). */
  mine: number;
};

/** Every idea that may be shown to this person, with its points, best first, and the most points anything has for what they
 *  typed, shown or not. Null: show somebody to talk to instead. `anybody`: the ones that are only for some people as well. */
function scored(who: Who, want: Want, anybody = false): { all: Scored[]; most: number } | null {
  const said = heard(who.typed || '');
  if (!said) return null;
  const { points: typed, about } = said;
  const read = (who.made || []).map(kindsOf);
  const mine = read.flatMap((r) => r.has);
  const near = read.flatMap((r) => r.near);
  const picked = new Set(HELP.filter((h) => who.help?.includes(h.id)).flatMap((h) => h.areas));
  // The parts of life next to theirs. Somebody with apps from all over has no "next to", and gets nothing for it.
  const theirs = new Set<Area>([...picked, ...[...about, ...mine, ...near].flatMap((k) => IDEAS.find((i) => i.kind === k)?.area || [])]);
  const areaNext = (a: Area) => !theirs.has(a) && [...theirs].some((p) => NEXT_TO[p].includes(a));
  // What goes with what they have and with what they typed. The closest counts most; one that goes with two of their apps
  // counts a little more than one that goes with one. What is only near counts half.
  const goesWith = (sure: readonly string[], only: readonly string[]) => {
    const out = new Map<string, { n: number; of: string }>();
    for (const k of new Set([...sure, ...only]))
      (IDEAS.find((i) => i.kind === k && i.near)?.near || []).forEach((x, n) => {
        const p = (BESIDE - BESIDE_STEP * n) * (sure.includes(k) ? 1 : HALF);
        const was = out.get(x);
        out.set(x, !was ? { n: p, of: k } : p > was.n ? { n: p + BESIDE_STEP, of: k } : { n: was.n + BESIDE_STEP, of: was.of });
      });
    return out;
  };
  const besideAll = goesWith([...about, ...mine], near);
  const besideMine = goesWith(mine, near);
  const out: Scored[] = [];
  // Everything they have said for themselves: only that can open an idea about health in the App Store version (row 9.5).
  const ownWords = [who.typed || '', ...(who.made || []).flatMap((m) => [m.name, m.wish || ''])].join(' ');
  // The parts of life their own apps are in, and the ones next to them.
  const lived = new Set<Area>([...mine, ...near].flatMap((k) => IDEAS.find((i) => i.kind === k)?.area || []));
  IDEAS.forEach((i, order) => {
    const asked = typed.get(i.key) || 0;
    // What goes with the app they typed is for the others in the list: it must not lift a word of theirs above that app.
    const by = (asked >= TOLD_TOO ? besideMine : besideAll).get(i.kind);
    const tapped = !!who.tapped?.some((k) => k === i.key || k === i.kind);
    const inPick = areasOf(i).some((a) => picked.has(a));
    // Whether it may be shown at all.
    if (mine.includes(i.kind)) return;
    if (i.model && !MODEL_IDS.includes(i.model)) return; // not in this build (NO_HEALTH in config.ts)
    if (want.pictures && !want.drawn?.includes(i.key) && (!i.pic || (want.pictures === 'first' && i.pic !== 'first'))) return;
    if (want.without?.some((x) => x === i.kind || (x === 'game' && i.form === 'game'))) return;
    if (i.adult && (who.age === 'teen' || who.age === 'u13')) return;
    if (who.age === 'u13' && (!i.model || UNDER_13.includes(i.model))) return;
    if (i.not?.some((k) => mine.includes(k) || (!asked && about.includes(k)))) return;
    // An app's name can hold "weight" or "fast" and mean neither, so for somebody under 18 it opens nothing: only what they type does.
    if (kept(i.words, who.typed) || unasked(i.words, ownWords)) return;
    if (i.who && !anybody && !asked && !by && !tapped && !(i.who === 'area' && inPick)) return;
    const left = Math.min(PASSED_MOST, PASSED * (who.passed?.[i.key] ?? who.passed?.[i.kind] ?? 0));
    const area = inPick ? PICKED + (i.who === 'area' && picked.has(i.area) ? PICKED_ONLY : 0) : areaNext(i.area) ? NEXT : 0;
    const points =
      baseOf(i, want.scores) + asked + (by?.n || 0) + area + (tapped ? TAPPED : 0) + (i.model ? OURS : 0) - left + (want.seed ? wobble(want.seed, i.key) * 3 : 0) - order / 1000;
    const why: Why = asked >= TOLD_TOO ? 'asked' : by && by.n >= PICKED ? 'beside' : inPick ? 'picked' : by ? 'beside' : asked ? 'asked' : tapped ? 'tapped' : 'score';
    const pull = (besideMine.get(i.kind)?.n || 0) + (areasOf(i).some((a) => lived.has(a)) ? LIVED : [...lived].some((a) => NEXT_TO[a].includes(i.area)) ? NEXT : 0);
    out.push({ i, words: (by && i.when?.[by.of]) || i.words, points, why, ...(by ? { beside: by.of } : {}), typed: asked, mine: pull });
  });
  return { all: out.sort((a, b) => b.points - a.points), most: Math.max(0, ...typed.values()) };
}

// ---------- the list ----------

/** The apps to suggest to this person, best first. Empty when what they typed is about hurting themselves. */
export function rank(who: Who = {}, want: Want = {}): Ranked[] {
  const can = scored(who, want);
  if (!can) return [];
  const { all, most } = can;
  const count = want.count ?? 6;
  const picked = new Set(HELP.filter((h) => who.help?.includes(h.id)).flatMap((h) => h.areas));
  const out: Scored[] = [];
  const base = (c: Scored) => baseOf(c.i, want.scores);
  const asked = (c: Scored) => c.typed >= TOLD;
  // What they typed leads, whatever it scores, and so does the nearest we have to it: "what order do i put my serum on" is a
  // skincare routine. Habits, periods and meditation only when it is surely what they meant. When they have it already, or it
  // is not for them, the best of the others leads as it would have.
  const meant = all.filter((c) => most && c.typed === most && (asked(c) || !c.i.later));
  const leads = (c: Scored) => (meant.length ? meant.includes(c) : base(c) >= LEAD && !c.i.later && !want.notFirst?.includes(c.i.kind));
  const outside = (c: Scored) => !picked.has(c.i.area);
  // The rules, the first to be given up last. With fewer ideas left than the rules can place, a list with one rule broken
  // is better than a short one; what they have, their age and "never two of the same job" are never given up.
  const RULES: ((c: Scored, at: number) => boolean)[] = [
    (c) => c.i.area !== out[out.length - 1]?.i.area,
    (c, at) => at > 0 || leads(c),
    (c, at) => !picked.size || at < count - 1 || count < 3 || out.some(outside) || outside(c),
    (c, at) => !c.i.later || asked(c) || at >= LATER_FROM,
    (c, at) => (!!c.i.wild && !asked(c)) === (!!want.surprise && at % want.surprise === want.surprise - 1),
    (c) => c.i.form !== 'tracker' || out.slice(-5).filter((o) => o.i.form === 'tracker').length < 2,
  ];
  while (out.length < count) {
    const at = out.length;
    // A long row (the first screen) may show the plain study timer and, well away from it, the one with a cat.
    const near = out.slice(-6);
    const free = all.filter((c) => !out.includes(c) && !near.some((o) => o.i.kind === c.i.kind));
    let from: Scored[] = [];
    for (let keep = RULES.length; keep >= 0 && !from.length; keep--) from = free.filter((c) => RULES.slice(0, keep).every((r) => r(c, at)));
    if (!from.length) break;
    const worth = (c: Scored) =>
      c.points - AGAIN * out.slice(-5).filter((o) => o.i.area === c.i.area).length - (c.i.form === 'tracker' && out[at - 1]?.i.form === 'tracker' ? TRACKERS : 0);
    out.push(from.reduce((a, b) => (worth(b) > worth(a) ? b : a)));
  }
  return out.map((c, at) => ({
    ...c.i,
    words: c.words,
    points: Math.round(c.points),
    why: c.i.wild && !asked(c) ? 'surprise' : picked.size && c.why === 'score' && at === out.findIndex(outside) ? 'else' : c.why,
    ...(c.beside ? { beside: c.beside } : {}),
  }));
}

// ---------- Make another ----------

/** A card in Make another, and why it is there: it goes with what they have made, or it is one of the best we can show anybody. */
export type Card = Ranked & { from: 'theirs' | 'best' };
/** Of every five cards two come from what they have already made, the first among them, and three are the most popular and the best we can
 *  show off (Julian, 23 December 2026: "so we're trying to figure out more and more who they are"). */
const MIX: readonly Card['from'][] = ['theirs', 'best', 'best', 'theirs', 'best'];
/** Guesses about somebody's body or home that are never made to fill a row: only their own words or apps bring these. */
const PRIVATE: readonly string[] = ['baby', 'pregnancy', 'periods', 'quit', 'fasting', 'symptoms'];

/**
 * The cards of Make another, best first and no kind of app twice. Every one has a picture, so every one is a ready-made app or an idea
 * whose picture is of the real thing. Where the ideas that go with their apps run out the best take their places, and the other way round.
 */
export function another(who: Who = {}, want: Want = {}): Card[] {
  const can = scored({ ...who, typed: '' }, { ...want, pictures: 'card' });
  if (!can) return [];
  const count = want.count ?? 10;
  // Chore charts, revision and golf are only for some people, but we make them well: they stand at the end when there is still room.
  const some = scored({ ...who, typed: '' }, { ...want, pictures: 'card' }, true)!.all.filter((c) => !can.all.some((o) => o.i === c.i) && !PRIVATE.includes(c.i.kind));
  const best = (c: Scored): number => baseOf(c.i, want.scores) + (c.i.model ? OURS : 0) - PASSED * Math.min(PASSED_MOST / PASSED, who.passed?.[c.i.key] ?? 0) + (who.tapped?.includes(c.i.key) ? TAPPED : 0) + (want.seed ? wobble(want.seed, c.i.key) * 3 : 0);
  const theirs = (c: Scored): number => c.mine * 2 + best(c) / 2;
  const out: (Scored & { from: Card['from'] })[] = [];
  const calm = (c: Scored): boolean => c.i.area !== out[out.length - 1]?.i.area && (c.i.form !== 'tracker' || out.slice(-5).filter((o) => o.i.form === 'tracker').length < 2) && c.i.form !== out[out.length - 1]?.i.form;
  const open = (all: readonly Scored[]): Scored[] => all.filter((c) => !out.some((o) => o.i.kind === c.i.kind) && (!c.i.later || out.length >= LATER_FROM));
  while (out.length < count) {
    const free = open(can.all);
    const pull = free.filter((c) => c.mine > 0);
    const mine = MIX[out.length % MIX.length] === 'theirs' && pull.length > 0;
    let from = mine ? pull : free;
    if (!from.length) from = open(some);
    if (!from.length) break;
    const worth = mine ? theirs : best;
    const easy = from.filter(calm);
    const next = (easy.length ? easy : from).reduce((a, b) => (worth(b) > worth(a) ? b : a));
    out.push({ ...next, from: mine ? 'theirs' : 'best' });
  }
  return out.map((c) => ({ ...c.i, words: c.words, points: Math.round(c.points), why: c.why, from: c.from, ...(c.beside ? { beside: c.beside } : {}) }));
}

/**
 * The ends for a sentence that has only said what sort of app ("tracker"), best first: "for calories", "for my spending".
 * They take the place of the fixed FOR lists in suggest.ts, whose first for a tracker was "for my period". `rest` fills the
 * row when the table has too few.
 */
export function ends(kind: Kind, who: Who = {}, count = 4, rest: readonly string[] = []): string[] {
  const all = scored({ ...who, typed: '' }, {})?.all || [];
  const good = all.filter((c) => c.i.ends?.[kind] && !c.i.wild);
  // The best from each part of life, then the rest; habits, periods and meditation last, here too.
  const plain = good.filter((c) => !c.i.later);
  const best = plain.filter((c, n) => plain.findIndex((o) => o.i.area === c.i.area) === n);
  const order = [...best, ...plain.filter((c) => !best.includes(c)), ...good.filter((c) => c.i.later)];
  const lists = order.map((c) => ([] as string[]).concat(c.i.ends![kind]!));
  const out: string[] = [];
  for (let k = 0; k < 4; k++) for (const l of lists) if (l[k] && !out.includes(l[k])) out.push(l[k]);
  for (const r of rest) if (!out.includes(r)) out.push(r);
  return out.slice(0, count);
}

// ---------- what they were shown, kept on the phone ----------

/** Kept under one key in the store, never sent: for each idea, how many days it was shown and left alone, whether it was opened, and the last day it counted. */
export type Seen = Readonly<Record<string, { n: number; t?: 1; d: string }>>;
/** Counts what is on screen, once a day for each idea: a page drawn five times is one look, not five. */
export function noteShown(seen: Seen, keys: readonly string[], day: string): Seen {
  const fresh = keys.filter((k) => seen[k]?.d !== day);
  return fresh.length ? { ...seen, ...Object.fromEntries(fresh.map((k) => [k, { ...seen[k], n: (seen[k]?.n || 0) + 1, d: day }])) } : seen;
}
/** An idea they opened: it was not left alone, so its count starts again. */
export const noteTapped = (seen: Seen, key: string, day: string): Seen => ({ ...seen, [key]: { n: 0, t: 1, d: day } });
/** The same, as the ranker takes it. */
export const fromSeen = (seen: Seen): Pick<Who, 'tapped' | 'passed'> => ({
  tapped: Object.keys(seen).filter((k) => seen[k].t),
  passed: Object.fromEntries(Object.entries(seen).map(([k, v]) => [k, v.n])),
});

// ---------- learning, once there are people ----------

/** The idea a wish came from, by its key, or ''. A tap on an idea asks for its words exactly, and an app keeps its wish: so
 *  nothing new has to be stored to know which apps came from a suggestion, new ones and those already on a phone. */
export function ideaOf(wish: string): string {
  const w = wish.trim().toLowerCase();
  return (w && IDEAS.find((i) => [i.words, ...Object.values(i.when || {})].some((x) => x.toLowerCase() === w))?.key) || '';
}

/**
 * What to count for each idea, over everybody: how often it was shown, opened and made, and how many of those apps were
 * opened again seven days or more after they were made. `places` splits the shows by the place they were in, so that an idea
 * is not called good for having stood first.
 */
export type Counts = { shown: number; tapped: number; built: number; week: number; places?: Readonly<Record<number, number>> };
/** An idea keeps the table's score until it has been shown this often. */
export const ENOUGH = 200;
// How many kept apps the table's own score is worth. At 200 shows only one or two apps are likely to have lasted a week, which
// says next to nothing: so the score moves a little then, and freely only once there are dozens.
const TRUST = 8;

/**
 * New scores from real use, for `scores` above. The number that counts is the apps still opened after seven days, for each time
 * the idea was shown, against what its places would have brought any idea. Taps and builds are not in the sum: an idea that
 * everybody opens and nobody keeps goes down.
 */
export function rescore(counts: Readonly<Record<string, Counts>>): Record<string, number> {
  const rows = Object.entries(counts).filter(([key, c]) => c.shown > 0 && IDEAS.some((i) => i.key === key));
  const shown = rows.reduce((n, [, c]) => n + c.shown, 0);
  const week = rows.reduce((n, [, c]) => n + c.week, 0);
  const table = (key: string): number => {
    const i = IDEAS.find((x) => x.key === key)!;
    return i.use * i.pay * 4;
  };
  const out: Record<string, number> = {};
  if (!shown || !week) return out;
  // What one show in each place brings, over all ideas together: apps that last are shared out by where they were shown.
  const all = week / shown;
  const at: Record<string, { shown: number; week: number }> = {};
  for (const [, c] of rows)
    for (const [p, n] of Object.entries(c.places || {})) {
      at[p] ||= { shown: 0, week: 0 };
      at[p].shown += n;
      at[p].week += (c.week * n) / c.shown;
    }
  const mean = rows.reduce((n, [key, c]) => n + table(key) * c.shown, 0) / shown;
  for (const [key, c] of rows) {
    if (c.shown < ENOUGH) continue;
    const placed = Object.entries(c.places || {});
    const known = placed.reduce((n, [, x]) => n + x, 0);
    const due = placed.reduce((n, [p, x]) => n + x * (at[p].shown ? at[p].week / at[p].shown : all), 0) + Math.max(0, c.shown - known) * all;
    const lift = (c.week + (TRUST * table(key)) / mean) / (due + TRUST);
    out[key] = Math.max(1, Math.min(100, Math.round(mean * lift)));
  }
  return out;
}
