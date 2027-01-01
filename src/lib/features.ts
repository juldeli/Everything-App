// Parts of a ready-made app that can be switched on and off (0.49, Julian, 16 December 2026). Someone who asks for
// "a flashcards app" has not said they want Quizlet: their app starts with the plain thing and the build asks which of
// the rest they want, each one tap; whatever they leave out waits in Customise, one switch away, with no AI and no
// wait. Someone who names the app they use ("make me a Quizlet") gets everything it has, and suggestions for more.
//
// A page lists its parts in <script type="application/json" id="ui-features"> ([{ id, label, say, icon, hide }]); the
// kit hides the parts named in <html data-off="..."> before anything is drawn (kit/v1/kit.js).
import { NATIVE, STORE } from '../config';
import { htmlAttr, setAttr } from './kit';
import { isIcon } from '../ui/icons';
import { local } from './american';
import { tooYoung } from './track';

export type Feat = { id: string; label: string; say: string; icon: string };

/** Parts that can never fill in the iPhone app, because nothing there looks up what they show (lib/net.ts: matches and league tables).
 *  "Your team" in the morning brief only ever said that nothing was looked up (22 December 2026). Off there, and not offered. */
const DEAD: readonly string[] = [...(NATIVE ? ['sport'] : []), ...(STORE ? ['fert', 'match'] : [])]; // fert: the guessed fertile days of Period Tracker, which the App Store version has none of (row R13 of the server's rules.ts); match: the matching game of Flashcards, for Apple says no game is in the app (30 December 2026)
/** The journal's PIN is its own switch, under More, behind the lock: as a part here it could be switched off above a locked journal, and the pages read
 *  (30 December 2026). A journal made before that still lists it, or has it off: there too it is not offered, and the PIN they set holds. */
const OWN_LOCK = 'lock';
/** The page as this build can show it: without the parts that would stay empty. */
export const liveParts = (html: string): string => {
  const page = offOf(html).includes(OWN_LOCK) ? withOff(html, offOf(html).filter((x) => x !== OWN_LOCK)) : html;
  return DEAD.length && allParts(page).some((f) => DEAD.includes(f.id)) ? withOff(page, [...offOf(page), ...DEAD]) : page;
};

const ID = /^[a-z0-9_-]{1,24}$/i;
const clip = (v: unknown, n: number) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, n) : '');

/** The parts a page can switch on and off, in its own order. */
export const featuresOf = (html: string): Feat[] => allParts(html).filter((f) => !DEAD.includes(f.id) && f.id !== OWN_LOCK && !(STORE && !NATIVE && f.label === ASK_BOX) && !(NEEDS_AI.test(f.label + ' ' + f.say) && tooYoung()));
/** Parts that are the AI's: "Plan with AI", cards from notes, a plate read from a photo. Somebody too young for it had a switch that did nothing. */
const NEEDS_AI = /\b(?:AI|Claude)\b/;
/** Skincare's box that asks Claude, which the App Store version does not have (noBox in lib/host.ts): no switch for it there either. Only for the web
 *  link with ?apple=1: in the iPhone app the page has no such part (withoutLines in vite.config.ts, 23 December 2026), nor these words. */
const ASK_BOX = 'Answers to questions';
function allParts(html: string): Feat[] {
  const m = /<script\b[^>]*\bid=["']ui-features["'][^>]*>([\s\S]*?)<\/script>/i.exec(html || '');
  if (!m) return [];
  let list: unknown;
  try {
    list = JSON.parse(m[1]);
  } catch {
    return [];
  }
  if (!Array.isArray(list)) return [];
  const seen = new Set<string>();
  const out: Feat[] = [];
  for (const x of list) {
    if (!x || typeof x !== 'object') continue;
    const o = x as Record<string, unknown>;
    const id = clip(o.id, 24);
    const label = local(clip(o.label, 32));
    if (!ID.test(id) || !label || seen.has(id)) continue;
    seen.add(id);
    const icon = clip(o.icon, 12);
    out.push({ id, label, say: local(clip((STORE && o.plain) || o.say, 80)), icon: isIcon(icon) ? icon : '' });
  }
  return out.slice(0, 12);
}

/** The parts switched off on this page. */
export function offOf(html: string): string[] {
  return htmlAttr(html || '', 'data-off')
    .split(/\s+/)
    .filter((x) => ID.test(x));
}

/** Grown-ups who share a home, in a wish that says nothing of children. */
const GROWN = /\b(?:boyfriends?|girlfriends?|husbands?|wife|wives|hubby|fianc[eé]e?|partners?|spouse|other half|flat ?mates?|house ?mates?|room ?mates?|flat ?share|house ?share|couples?|grown[- ]?ups?|adults?)\b/i;
const YOUNG = /\b(?:kids?|child(?:ren)?s?|sons?|daughters?|boys?|girls?|toddlers?|teens?|teenagers?|famil(?:y|ies)|nephews?|nieces?|grand ?(?:son|daughter|child|children|kids?))\b/i;
/** Our chore chart speaks of children unless the wish was for a partner or a flatmate (1 January 2027: "star chart for my boyfriend" opened on "Add a
 *  child"). Written as a part that is off, "kids", so that it stays with the page as the others do; the app asks once, on its first screen, and keeps it. */
export const forGrown = (html: string, kind: string, wish: string): string => (kind === 'chores' && html && GROWN.test(wish) && !YOUNG.test(wish) ? withOff(html, [...offOf(html), 'kids']) : html);

/** The page with exactly these parts switched off. */
export function withOff(html: string, off: string[]): string {
  const tag = /<html\b[^>]*>/i.exec(html)?.[0];
  if (!tag) return html;
  const ids = [...new Set(off.filter((x) => ID.test(x)))];
  return html.replace(tag, () => setAttr(tag, 'data-off', ids.length ? ids.join(' ') : null));
}

export const PLAIN = new Set('the my a an app apps ai pro plus free lite simple smart daily best easy tracker track timer timers journal diary planner plan budget money notes list lists study learn quiz focus health food meal meals diet weight sleep log workout workouts fitness gym habit habits water period periods calorie calories counter cards card flashcards tabata interval intervals countdown chore chores shopping grocery split bill bills subscription subscriptions revision exam exams baby pregnancy meditation fasting running run book books reading quit sober spending expense expenses calm strong structured rise zero cycle my weather news morning brief golf scorecard skincare skin routine routines savings saving goal goals days since things day one get revising settle up bring streak streaks smoke smoking vape vaping time drink drinking stop stopping to do timetable past paper papers manager our groceries'.split(' '));

/**
 * The app they named, when it is one of the leaders this page was made after (its MODEL line: "Quizlet, Anki") and
 * its name is in their own words ("make me a quizlet", "quizlet but for medicine"); '' for a general wish.
 */
export function leaderNamed(html: string, wish: string): string {
  const line = /\n\s*MODEL\s*:\s*([^\n]*)/i.exec((html || '').slice(0, 1500))?.[1] || '';
  const w = ' ' + (wish || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ') + ' ';
  for (const raw of line.replace(/-->.*$/, '').split(/,|\band\b/)) {
    const name = raw.trim();
    const words = name.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
    if (!words.length || words.every((x) => PLAIN.has(x))) continue;
    if (w.includes(' ' + words.join(' ') + ' ') || w.includes(' ' + words.join('') + ' ')) return name.slice(0, 40);
  }
  return '';
}
