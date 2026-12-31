// Everything a mini app may ask our page for: one fixed list in the build (22 December 2026, row 1.5 of tests/launch.md; App
// Review Guideline 4.7.2: a mini app gets nothing from the phone that we have not said it may have). pieces/AppFrame.tsx answers
// what is here and nothing else, the page "How your apps are kept safe" (screens/Safe.tsx) is drawn from it, and so is what is said
// under a held card in the library about what each app can use (HoldFacts in screens/Home.tsx). npm run check reads AppFrame.tsx and fails when it answers something that is not
// here, or something here is not answered. TO ADD ONE: a row here, in plain words, and its answer in AppFrame.tsx.
//
// Some of it is only for our own apps, as they come in the build. So the other half of this file says which those are: ours().
import { pageHash } from '../../supabase/functions/_shared/blocked';
import { NATIVE, STORE } from '../config';
import { BRINGS } from './brings';
import { LIMITED } from './care';
import { aiKitOf } from './kit';
import type { ModelId } from './models';
import { OURS } from './ours-list';
import { undress } from './themes';
import { modelIdOf } from './tour';
import { getSettings, tooYoung } from './track';

/**
 * Whether an app the AI wrote or changed may use a photo (row 1.6). Off, it is told no, our sheet never opens for it, and the
 * page about safety says so, because this changes the row below. The person hands over each photo themselves either way.
 */
export const AI_PHOTOS = true;

/** Every app; only our own, with nothing of the AI's in them; or only these of our own. */
export type Who = 'any' | 'ours' | readonly ModelId[];
/** How the person is asked: each time (hand: only an app made with AI asks, since 26 December 2026), once and then the first time for
 *  each app made with AI (first), the first time for those alone (made), each time the app is
 *  opened, or by the phone itself. '' when there is nothing to ask. */
export type Asked = '' | 'each' | 'hand' | 'first' | 'made' | 'open' | 'phone';
export type HostRow = {
  op: string;
  /** What it is, in a few words. */
  name: string;
  /** What the app gets, and what it does not. Each line is true only while AppFrame.tsx makes it so. */
  say: string;
  who: Who;
  /** Of what is only for our own: these keep it when the AI has changed them, because it only ever takes something off the screen. */
  still?: readonly ModelId[];
  ask: Asked;
  /** 'use': it matters to a person. 'small': how an app and the bar above it work together. */
  part: 'use' | 'small';
  /** One of the line icons (ui/icons.tsx), for the first kind. */
  icon?: string;
  /** What the library says an app can use (hold its card), when it is worth saying there. */
  can?: string;
  /** How one of our own pages asks for it, so that list says what each of them really uses. */
  by?: RegExp;
};

export const ASKED: Record<Asked, string> = {
  '': '',
  each: 'You are asked each time.',
  hand: 'An app made with AI asks you each time.',
  first: 'You are asked once. An app made with AI asks again, and shows you what it sends, each time.',
  made: 'You are asked once, here or with Claude. An app made with AI asks again.',
  open: 'You are asked each time you open it, unless a run or a round is still going.',
  phone: 'Your phone asks before anything is called or sent.',
};

export const HOST: readonly HostRow[] = [
  { op: 'set', part: 'use', icon: 'lock', who: 'any', ask: '', name: 'Keep what you put in it', say: 'On this phone, in a space of its own.', can: 'keep what you save' },
  { op: 'get', part: 'use', icon: 'folder', who: 'any', ask: '', name: 'Read back what it kept', say: 'Only its own. No app can see what is in another.' },
  { op: 'photo', part: 'use', icon: 'camera', who: AI_PHOTOS ? 'any' : 'ours', ask: 'hand', name: 'A photo', say: 'Only the one you take or choose, each time.', can: 'see photos you pick', by: /\bhost\.photo\b/ },
  { op: 'web', part: 'use', icon: 'globe', who: 'any', ask: 'made', name: 'Look something up', say: 'Through our server, like the weather or a food. Only what it searches for is sent.', can: 'look things up', by: /\bhost\.web\b/ },
  { op: 'ai', part: 'use', icon: 'sparkle', who: 'any', ask: 'first', name: 'Ask Claude', say: 'An AI made by Anthropic. Your question goes to it, with what it needs to answer, and only soon after a tap.', can: 'ask Claude', by: /\bhost\.(?:ai|food)\b/ },
  { op: 'food', part: 'use', icon: 'food', who: 'any', ask: 'first', name: 'Read a meal', say: 'Claude reads it from your words or your photo, and only soon after a tap.' },
  { op: 'import', part: 'use', icon: 'note', who: 'any', ask: 'each', name: 'Bring in a list', say: 'You paste it or choose the file, in our own sheet. It arrives as plain words and numbers.' },
  // Not for an app made with AI in version 1.0 (22 December 2026): it gets no answer at all (AppFrame.tsx).
  { op: 'call', part: 'use', icon: 'chat', who: 'ours', ask: 'phone', name: 'A phone number or an address', say: 'Only one you tap, like a helpline, with no words of ours in a message. An app of ours with a help line keeps it if you have it changed.' },
  { op: 'open', part: 'use', icon: 'globe', who: 'any', ask: '', name: 'A page in Sources', say: 'Only one on our own list, like a page of the NHS, in your browser, and only when you tap it.' },
  { op: 'awake', part: 'use', icon: 'sun', who: 'any', ask: '', name: 'Keep the screen on', say: 'Only while it is open, for a timer or a recipe.' },
  { op: 'loc', part: 'use', icon: 'pin', who: ['running', 'golf'], ask: 'open', name: 'Where you are', say: 'Only Running and Golf Scorecard, while they are open. It stays on your phone.', can: 'see where you are', by: /\bhost\.location\b/ },
  { op: 'adult', part: 'use', icon: 'person', who: 'ours', ask: '', name: 'Whether you are 18 or over', say: 'A yes or a no, and nothing else about you.', can: 'ask if you are 18 or over', by: /\bhost\.adult\b|\bdata-who\b/ },
  { op: 'remind', part: 'use', icon: 'bell', who: 'ours', ask: 'each', name: 'A daily reminder', say: 'You choose the time, in our own sheet. For an app AI wrote, only you can set one, in its menu.' },
  { op: 'look', part: 'small', who: 'any', ask: '', name: 'The colour at its top', say: 'So the bar above it matches.' },
  // The phone's own buzz is not handed to a page AI wrote, in the App Store version (4.7.2; 23 December 2026).
  { op: 'buzz', part: 'small', who: STORE ? 'ours' : 'any', ask: '', name: 'A small buzz', say: 'Short ones, for a tap or a timer.' },
  { op: 'home', part: 'small', who: 'any', ask: '', name: 'A swipe back at its first screen', say: 'It takes you to your apps.' },
  { op: 'menu', part: 'small', who: 'any', ask: '', name: 'Its own settings button', say: 'So our menu can open its settings.' },
  { op: 'tour', part: 'small', who: 'any', ask: '', name: 'Which tips you have seen', say: 'So each one shows once.' },
  { op: 'report', part: 'small', who: 'any', ask: '', name: 'A tap on Report in it', say: 'It opens our own sheet.' },
  { op: 'remove', part: 'small', who: 'any', ask: '', name: 'A tap on Remove in it', say: 'It opens our own menu, which asks you twice.' },
  // A journal somebody has changed keeps its cover (23 December 2026), or their pages would lie open among the open apps from then on.
  { op: 'cover', part: 'small', who: 'ours', still: ['journal'], ask: '', name: 'That it has a PIN', say: 'So a plain page covers it among your open apps.' },
  { op: 'moment', part: 'small', who: 'any', ask: '', name: 'That you saved something, or met a goal', say: 'So a small drawing of ours can mark it, once a day at most.' },
  { op: 'nofile', part: 'small', who: 'any', ask: '', name: 'That it wanted a file', say: 'So we can say how to bring one in.' },
  { op: 'newday', part: 'small', who: 'any', ask: '', name: 'That it was left open since yesterday', say: 'So we can open it again on today.' },
  { op: 'err', part: 'small', who: 'any', ask: '', name: 'That something in it went wrong', say: 'So we can offer to fix it.' },
  { op: 'use', part: 'small', who: 'any', ask: '', name: 'Which of its buttons you tap', say: NATIVE ? 'It is not kept and not sent.' : 'Kept only if you said yes to helping us, and never what you put in the app.' },
];

/* ---------- whose page an app is ---------- */

/**
 * The page with everything taken back out that our own screens may put into a ready-made app: its name (retitle in models.ts), the
 * look it was dressed in (themeModel, and undress in themes.ts), which of its parts are off (features.ts) and ideas to tap (withIdeas). Each is taken out
 * only in the exact shape we write it, so nothing can hide there: a name with the end of a note in it, a colour that is not a
 * colour or an idea with a tag in it stays, and the page is then not one of ours.
 */
const plain = (page: string): string =>
  undress(page)
    .trim()
    .replace(/<html\b[^>]*>/i, (tag) => tag.replace(/\sdata-(?:seed|mood|corners|pin|pin-dark|off)="[^"<>]*"/gi, '').replace(/\s+/g, ' ').replace(/ >$/, '>'))
    .replace(/(<!--\s*NAME\s*:)([^\n]*)/i, (all, key: string, rest: string) => (/--!?>/.test(rest) ? all : key))
    .replace(/(\n[ \t]*PALETTE[ \t]*:)[ \t#0-9a-f,]*(?=\r?\n)/i, '$1')
    .replace(/(<meta\s+name="theme-color"\s+content=")#[0-9a-f]{3,8}"/i, '$1"')
    .replace(/<title>[^<]*<\/title>/i, '<title></title>')
    .replace(/<!--\s*IDEAS:[^<>]*-->\n?/i, '');

/** The short name one of our pages is known by in ours-list.ts, whatever it is called, whatever its look and its parts. */
export const printOf = (page: string): string => pageHash(plain(page)).slice(0, 16);

const known = new Map<string, boolean>();
/** True only for one of our own ready-made apps, as it comes in the build: no AI has written or changed a word of it. */
export function ours(html: string): boolean {
  if (!html || aiKitOf(html)) return false; // marked as the AI's by the phone
  const was = known.get(html);
  if (was !== undefined) return was;
  const id = modelIdOf(html);
  const yes = !!id && (OURS[id] || '').split(' ').includes(printOf(html));
  if (known.size > 80) known.clear();
  known.set(html, yes);
  return yes;
}
/** Which of our own apps this is, or null for one the AI wrote or changed. */
export const oursOf = (html: string): ModelId | null => (ours(html) ? modelIdOf(html) : null);

/**
 * One of our own pages as it goes into its frame, with a word on it about who is holding the phone: data-who="young" for somebody who said that
 * they are under 18, else "grown" (the web link does not ask). So a list of choices leaves out what is not for a child (22 December 2026: the
 * first screen of Quit offered "Porn", "Gambling" and "Weed" to somebody of 13), with no question and nothing to wait for. An app the AI wrote
 * or changed is told nothing: Quit leaves the three out then too, and the others show what they always did.
 *
 * And in the App Store version a word for the baby app, ours or one made from it: data-growth="plain". Then it works out no centile and draws
 * no lines to hold a baby against, only the weights and lengths that were typed in (row R60 of the server's rules.ts, 22 December 2026). The web
 * link says nothing, and the app is as it was.
 */
export const forWhom = (page: string): string => {
  const mine = ours(page);
  const from = mine ? null : modelIdOf(page); // one of ours that the AI has changed (23 December 2026)
  // It is told nothing of who holds the phone. What ours leaves out for somebody under 18 (wine and beer) is not in the page it is handed.
  const html = from && ['teen', 'u13'].includes(getSettings().age) ? page.replace(/\b(root|document\.documentElement)\.getAttribute\('data-who'\) (===|!==) 'young'/g, (_all, _el, is: string) => (is === '===' ? 'true' : 'false')) : page;
  // The limits of a health app hold whatever was changed (lib/care.ts), and one that may not know where it is has no part that asks.
  const limits = from && LIMITED.includes(from) ? ` data-limits="${from}"` : '';
  const place = STORE && from && PLACED.includes(from) ? ' data-place="none"' : '';
  const who = mine ? ` data-who="${['teen', 'u13'].includes(getSettings().age) ? 'young' : 'grown'}"` : '';
  // The App Store version says so on the page of any app that began as one of ours (22 December 2026): quit, sleep and skincare then have
  // no box that asks Claude (noBox below), and planner and flashcards say beside the button what goes to it.
  const store = STORE && (modelIdOf(html) || noBox(html)) ? ' data-store="1"' : '';
  const growth = STORE && /['"]baby:v\d+['"]/.test(html) ? ' data-growth="plain"' : '';
  return who || store || growth || limits || place ? html.replace(/<html\b/i, `<html${who}${store}${growth}${limits}${place}`) : html;
};

/* ---------- one of ours that somebody has changed (23 December 2026, row 7.2 of tests/launch.md) ---------- */

/** The two that measure how far with the phone: only as they came in the build (row 1.4), because a page the AI wrote is never told where it is. */
const PLACED: readonly ModelId[] = ['running', 'golf'];
/** What a change takes from this app, for the note under the box, so that nothing goes without a word; '' for the other thirty. */
export const losesWhenChanged = (html: string): string => {
  const id = STORE ? oursOf(html) : null;
  return id === 'running' ? 'Once it is changed it can\u2019t follow where you are, so you type in how far you ran. ' : id === 'golf' ? 'Once it is changed it can\u2019t follow where you are, so it can\u2019t measure a shot. ' : '';
};
/** The page of a changed one as it is kept: Golf's switch for measuring a shot goes with the part, or Customise would offer what is not there. */
export const withoutPlace = (html: string): string => (STORE && !ours(html) && modelIdOf(html) === 'golf' ? html.replace(/,?\s*\{\s*"id":\s*"gps"[^{}]*\}/, '') : html);

/**
 * Whether this is a quit, sleep or skincare app, ours or one the AI has changed: in the App Store version nobody types to an AI in one
 * (22 December 2026, row 2.5). Known by the name it keeps its things under, in either kind of quote: one made again whole has the other kind
 * (noLongerOurs in lib/remake.ts), and was let through until the review of 0.89.0. Its page has no box for it there, and AppFrame.tsx turns the coach's job away whatever the page does.
 */
export const noBox = (html: string): boolean => STORE && /['"](?:quit|sleep|skincare):v\d+['"]/.test(html);

/* ---------- who may ---------- */

const mayUse = (row: HostRow, whose: ModelId | null): boolean => row.who === 'any' || (!!whose && (row.who === 'ours' || row.who.includes(whose)));
const keeps = (row: HostRow, html: string): boolean => !!row.still && row.still.includes(modelIdOf(html) as ModelId);

/**
 * What our page does with something an app asks for. 'none': it is not on the list, so there is no answer, whatever it is.
 * 'no': it is on the list, and not for this app. In the App Store version what is only for our own apps is answered only for
 * them; on the web link the testers' apps keep what they have.
 */
export function hostSays(op: unknown, html: string): 'yes' | 'no' | 'none' {
  const row = HOST.find((r) => r.op === op);
  return !row ? 'none' : !STORE || mayUse(row, oursOf(html)) || keeps(row, html) ? 'yes' : 'no';
}

/**
 * What the library says an app can use, under its held card. One of ours: what its page really asks for, as we wrote it. One made with AI: all that
 * our page would let it use, because nobody can promise which of it a page like that will ask for. One our own code drew from a
 * description (`drawn`, lib/plans.ts) keeps things, and takes a photo when it has a place for one: AppFrame.tsx tells it no to the rest.
 */
export function reach(html: string, drawn = false): string[] {
  if (drawn) return HOST.filter((r) => r.op === 'set' || (r.op === 'photo' && html.includes('"k":"photo"'))).map((r) => r.can as string);
  const whose = oursOf(html);
  // Quit and sleep ask Claude for nothing but their coach, which the App Store version does not have. Skincare still reads a pack's photo.
  const mute = STORE && (whose === 'quit' || whose === 'sleep');
  return HOST.filter((r) => r.can && mayUse(r, whose) && (!whose || !r.by || r.by.test(html)) && !((mute || tooYoung()) && r.op === 'ai')).map((r) => r.can as string);
}

/**
 * May the phone offer a daily reminder for this app? Its kind's row says (lib/brings.ts, 22 December 2026: none for a kind with no
 * daily reason): one of ours by its page, one made with AI by the KIND in its opening note. A kind nobody named: yes, as before.
 */
export const mayRemind = (html: string): boolean => BRINGS[modelIdOf(html) || (/\n\s*KIND\s*:\s*([a-z]+)/i.exec(html.slice(0, 2500))?.[1] ?? '').toLowerCase()]?.remind ?? true;

/**
 * The page as it goes into the frame, for an app that has no reminder of its own to ask for: the kit draws a "Daily reminder" row in
 * an app's settings where this mark is (lib/make.ts), and a tap on it would do nothing. Ours is in our own menu, where the app's kind allows one.
 * `over`: its days are over (isOver in lib/alerts.ts), and it reminds of nothing.
 */
export const withoutReminder = (doc: string, html: string, over = false): string => (NATIVE && (over || !(ours(html) && mayRemind(html))) ? doc.replace("'in-strip','can-remind'", "'in-strip'") : doc);
