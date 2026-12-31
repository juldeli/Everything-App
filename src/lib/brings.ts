// What brings people back to each kind of app, and the only extras of that sort a kind may have (22 December 2026).
//
// Julian, 20 December, for the third time: no blanket additions of features to mini apps, so that they do not all start
// looking the same. "So streaks won't apply to a running app, because that would just be ludicrous." So this table decides
// and nothing else does: a streak, the small sheet at 3, 7, 30 and 100 days, or a daily reminder goes into an app only if
// its kind's row has it, or the person asked for it. npm run check reads the table beside every ready-made page.
//
// How to read a row:
//   brings   what makes someone open it tomorrow, the main thing first
//              streak   days in a row (UI.streak), with one freeze a week. Only where the thing is truly done every day
//              target   something to reach today, tonight, this month or in the end
//              due      something waiting: a card, a job, an exam, a bill, a new week to read
//              week     so many times a week, because the days between are part of it
//              none     people open it when they need it, and that is fine
//   sheet    the small sheet that slides up at 3, 7, 30 and 100 days in a row (UI.milestone)
//              yes      it gets the sheet
//              own      it has milestones, badges or awards of its own already, so it never gets the sheet as well
//              no       neither
//   remind   may the phone offer to remind them once a day? Only where there is something useful to say every single day
//   often    how often the thing is really done
//   why      one line
//
// No other company is named in the words themselves, only in the notes beside them: the iPhone app may carry this file.
//
// A wish the AI writes from nothing takes the row of the nearest kind here ("track my guitar practice" is a habit), and
// only if none is near, the row of its general sort at the end (src/lib/kinds.ts sorts every wish).
//
// Nothing is imported here on purpose, so the server can import this same file for the AI's rules: one table for both, the
// way the phone and the server already share supabase/functions/make/names.ts.

export type Bring = 'streak' | 'target' | 'due' | 'week' | 'none';
export type BringsRow = { brings: readonly Bring[]; sheet: 'yes' | 'own' | 'no'; remind: boolean; often: string; why: string };

export const BRINGS: Record<string, BringsRow> = {
  // ---- truly done every day: days in a row, with one freeze a week -------------------------------------------------
  habits: { brings: ['streak', 'target'], sheet: 'own', remind: true, often: 'every day, each habit on its own days', why: 'Ticking off today is the whole app, and each habit has its own days in a row.' },
  water: { brings: ['streak', 'target'], sheet: 'yes', remind: true, often: 'several times a day', why: 'Everyone drinks every day, and the glass fills to the day’s goal.' },
  calories: { brings: ['streak', 'target'], sheet: 'yes', remind: true, often: 'at every meal', why: 'People eat every day, and what is left today is only right if today is logged.' },
  flashcards: { brings: ['streak', 'due'], sheet: 'own', remind: true, often: 'every day, for a few minutes', why: 'Cards fall due every day, and going over them little and often is how they stick.' },
  journal: { brings: ['streak'], sheet: 'yes', remind: true, often: 'once a day', why: 'An entry a day is what a diary is.' },
  books: { brings: ['streak', 'target'], sheet: 'own', remind: true, often: 'most days, a few pages', why: 'A few pages a day finish a book, and the leading reading apps count the days read in a row.' }, // Apple Books and Bookly do
  meditate: { brings: ['streak', 'target'], sheet: 'own', remind: true, often: 'once a day, for a few minutes', why: 'A short sit every day is the practice, and the leading apps count the days.' }, // Headspace and Calm do
  skincare: { brings: ['streak', 'due'], sheet: 'yes', remind: true, often: 'every morning and every evening', why: 'A routine done twice a day, and each day’s steps are due that day.' },

  // ---- so many times a week: the days between are part of it, so never days in a row -------------------------------
  workouts: { brings: ['week'], sheet: 'own', remind: false, often: 'two to five times a week', why: 'Rest days are part of getting stronger, so it counts weeks at their goal, as the leading apps do.' }, // Hevy does
  running: { brings: ['week', 'due'], sheet: 'own', remind: false, often: 'three times a week', why: 'A plan is three runs a week with a rest between them, so it counts weeks and never days.' }, // Strava does too
  intervals: { brings: ['week'], sheet: 'no', remind: false, often: 'a few times a week', why: 'Hard sessions need easy days after them, so it is so many workouts a week.' },
  fasting: { brings: ['week'], sheet: 'own', remind: false, often: 'a few times a week', why: 'So many fasts a week. An app must never push anyone to eat less every single day, so no days in a row and no nudges.' },

  // ---- something to reach ----------------------------------------------------------------------------------------
  quit: { brings: ['target'], sheet: 'own', remind: true, often: 'every day, by not doing it', why: 'The next milestone on the road. It counts the time since the last one, and a slip is a slip, so no freeze and no dots.' },
  sleep: { brings: ['target'], sheet: 'no', remind: true, often: 'once a day, on waking', why: 'Last night against a goal for the night. A bad night is not a failure, so nothing is lost by one.' },
  focus: { brings: ['target'], sheet: 'own', remind: false, often: 'on working days', why: 'So many minutes a day, and plants to grow. Days off are allowed, and people start it when they sit down to work.' },
  budget: { brings: ['target', 'due'], sheet: 'no', remind: true, often: 'most days, when money is spent', why: 'What is left to spend this month, and the bills on their way.' },
  weight: { brings: ['target', 'due'], sheet: 'own', remind: false, often: 'every day or once a week, as they choose', why: 'A weigh-in on the way to a goal. Weight goes up and down, so days in a row say nothing, and a daily push to the scales does harm.' },
  savings: { brings: ['target', 'due'], sheet: 'own', remind: false, often: 'once a week or once a month', why: 'Each goal getting closer, and the next payment into it.' },

  // ---- something waiting ------------------------------------------------------------------------------------------
  todo: { brings: ['due', 'target'], sheet: 'no', remind: true, often: 'every day, whatever is on the list', why: 'What is due today. A list of one-off things is not one thing done every day.' },
  planner: { brings: ['due'], sheet: 'no', remind: true, often: 'every day', why: 'Today’s tasks at their times.' },
  chores: { brings: ['due'], sheet: 'own', remind: true, often: 'every day there is a job', why: 'Each child’s jobs for today. Stars add up and are never lost for one missed evening.' },
  revision: { brings: ['due', 'target'], sheet: 'own', remind: true, often: 'on the days in the timetable', why: 'Today’s sessions, and the days left to each exam. Days off are part of the timetable.' },
  brief: { brings: ['due'], sheet: 'no', remind: true, often: 'every morning', why: 'There is a new one each morning, whatever they did the day before.' },
  pregnancy: { brings: ['due'], sheet: 'no', remind: true, often: 'every week, and vitamins each day', why: 'A new week to read and what is coming up. Nobody should be made to feel they have failed at it.' },
  baby: { brings: ['due'], sheet: 'no', remind: false, often: 'many times a day', why: 'The last feed, sleep or nappy. They open it because the baby needs something, not because a phone says so.' },
  periods: { brings: ['due'], sheet: 'no', remind: false, often: 'a few days a month', why: 'When the next period is due. A reminder every day would have nothing to say.' },
  meals: { brings: ['due'], sheet: 'no', remind: false, often: 'once to plan the week, then at meals', why: 'What is planned for tonight.' },
  subs: { brings: ['due'], sheet: 'no', remind: false, often: 'about once a month', why: 'The next payment on its way.' },
  countdown: { brings: ['due'], sheet: 'no', remind: false, often: 'now and then', why: 'The day they are waiting for, a day nearer each time.' },

  // ---- opened when they need it -----------------------------------------------------------------------------------
  shopping: { brings: ['none'], sheet: 'no', remind: false, often: 'once or twice a week', why: 'The list is opened in the shop.' },
  split: { brings: ['none'], sheet: 'no', remind: false, often: 'when a cost is shared', why: 'Opened when there is something to split or settle.' },
  golf: { brings: ['none'], sheet: 'own', remind: false, often: 'when they play', why: 'Opened on the course. Its awards are for golf, not for opening the app.' },

  // ---- the general sorts, for a wish with no kind above anywhere near it (src/lib/kinds.ts) ------------------------
  game: { brings: ['none'], sheet: 'no', remind: false, often: 'when they feel like it', why: 'Most games are for when someone feels like one. A puzzle that is new every day may have a streak, if they ask for it.' },
  tracker: { brings: ['target'], sheet: 'no', remind: true, often: 'it depends on the thing', why: 'Today’s number against a goal. Days in a row only if the nearest kind above has them, or they asked.' },
  list: { brings: ['due'], sheet: 'no', remind: false, often: 'when there is something on it', why: 'What is on the list and what is due.' },
  tool: { brings: ['none'], sheet: 'no', remind: false, often: 'when it is needed', why: 'Opened to do one thing, then closed.' },
  learning: { brings: ['due', 'target'], sheet: 'no', remind: true, often: 'most days', why: 'What to go over today. Days in a row only if it is little and often, as flashcards are, or they asked.' },
  other: { brings: ['none'], sheet: 'no', remind: false, often: 'nobody knows yet', why: 'Nothing is added on a guess.' },
};

/**
 * Words on a ready-made page that sound like a streak and are about something else, each with its reason. A page whose row
 * has no streak may hold "streak" or "in a row" only as part of one of these (npm run check).
 */
export const NOT_A_STREAK: Record<string, readonly { words: string; why: string }[]> = {
  golf: [
    { words: 'Two in a row', why: 'an award for two birdies on two holes, one after the other' },
    { words: 'Five pars in a row', why: 'an award for five holes in one round' },
  ],
  quit: [{ words: 'days in a row within your limit', why: 'the count for someone cutting down, which is the app itself: a slip is never frozen, and the total is never wiped' }],
  shopping: [{ words: 'Streaky', why: 'streaky bacon' }],
};

const SAY: Record<Bring, string> = {
  streak: 'days in a row, with one freeze a week',
  target: 'a target',
  due: 'what is due',
  week: 'a number of times a week (never days in a row)',
  none: 'nothing: it is opened when it is needed',
};

/** A kind's row as one plain line, for the AI's rules and for anyone reading: "water: days in a row, with ..., and a target. ..." */
export function bringsLine(kind: string): string {
  const r = BRINGS[kind];
  if (!r) return '';
  return `${kind}: ${r.brings.map((b) => SAY[b]).join(', and ')}. ${r.sheet === 'yes' ? 'The sheet at 3, 7, 30 and 100 days.' : r.sheet === 'own' ? 'Milestones of its own, and no sheet.' : 'No milestones.'} ${r.remind ? 'A daily reminder may be offered.' : 'No daily reminder.'}`;
}

/** For counting who comes back (Next round item 50): the kind of an app, and whether it is one people truly open every day. */
export const kindTold = (kind: string): { about: string; daily: boolean } => {
  const about = BRINGS[kind] ? kind : 'other';
  return { about, daily: BRINGS[about].brings.includes('streak') };
};
