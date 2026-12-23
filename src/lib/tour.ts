/**
 * First-time tips (0.51; a friend's feedback via Julian, 16 December: "a little tutorial with those little pop outs that
 * blur the rest of the screen to teach user how to use each mini app. shouldn't be cumbersome or annoying").
 *
 * Each app has a few tips, each one sentence pointing at one control. The script that shows them (tour-run.js) goes
 * into every live app's page; it asks the phone for the tips not seen yet and shows one or two at a quiet moment when
 * their controls are on screen, so a tip about ticking something off waits until there is something to tick.
 *
 * Tips for the ready-made apps are written here (their pages are left as they are). An app the AI writes ends with
 * <!--TOUR: [{"sel":"#add","say":"Tap + to add your first plant."}]--> and is read the same way.
 * Which tips each app has seen is kept on the phone under app-tour:<id>; closing them with the cross turns them off.
 */
import { DRAW } from '../config';
import RUN from './tour-run.js?raw';
import { kitOf } from './kit';
import type { ModelId } from './models';

/** `need`: a tip about something that only matters once there is something in the app waits until this is in the page. */
export type Tip = { sel: string; say: string; need?: string };
/** `wait`: while this shows (a first-run question inside the page), no tip turns up. */
export type TourPlan = { wait?: string; tips: Tip[] };
/** What an app has seen: the tips shown (by their selectors), or 'off' once closed with the cross. */
export type TourSeen = string[] | 'off';

/** The script, ready to go in a page's head. Nothing in it can end the script element early. */
export const TOUR_SCRIPT = `<script>${RUN.replace(/<\/(script)/gi, '<\\/$1').replace(/<!--/g, '<\\!--')}<\/script>`;

/**
 * The ready-made apps' tips, in order of how much they matter. The first ones point at what is on the screen the first
 * time it opens; later ones at things that only appear once something is in it (they turn up then).
 * Words: one plain sentence, what a tap does, for someone who has never used an app like it.
 */
export const MODEL_TOUR: Record<ModelId, TourPlan> = {
  flashcards: {
    tips: [
      { sel: '#hero-new', say: 'Tap here to make your first set of cards.' },
      { sel: '#hero-imp', say: 'Have cards somewhere else? Bring them in here.' },
      { sel: '#hero-review', say: 'Cards due today wait here. Tap to review them.' },
      { sel: '.fc-setcard', say: 'Tap a set to flip, learn, test or play Match.' },
    ],
  },
  habits: {
    tips: [
      { sel: '#first-build', say: 'Tap here to start a habit you want to build.' },
      { sel: '#popular', say: 'Or add one of these in a single tap.' },
      { sel: '.hb-act', say: 'Tap here each time you do it. Tap the row to change the day.' },
      { sel: '#home [data-tab=over]', say: 'Every habit as a year of squares is in here.', need: '.hb-act' },
    ],
  },
  calories: {
    wait: '#ob',
    tips: [
      { sel: '#fab', say: 'Tap + to log a meal: snap a photo, say it, or search.' },
      { sel: '#week', say: 'Tap a day to look back at what you ate.' },
      { sel: '#hero-btn', say: 'Tap the ring to switch between left and eaten.' },
      { sel: '[data-tab=prog]', say: 'Your weight and trends are in Progress.', need: '[data-item]' },
    ],
  },
  periods: {
    wait: '#su-when',
    tips: [
      { sel: '[data-act]', say: 'Tap here when your period starts and ends, so it learns your cycle.' },
      { sel: '#quick', say: 'Tap these to note how you feel today.' },
      { sel: '[data-tab=cal]', say: 'Your calendar shows past and coming periods.' },
    ],
  },
  workouts: {
    tips: [
      { sel: '#quick', say: 'Tap here to start a workout and log your sets.' },
      { sel: '#explore', say: 'Not sure what to do? Pick a ready-made plan here.' },
      { sel: '#build-go', say: 'Not sure what to train? It builds a workout for you.' },
      { sel: '[data-tab=prog]', say: 'Your records and progress are in here.' },
    ],
  },
  journal: {
    tips: [
      { sel: '#ask .jn-faces', say: "Tap how you feel to start today's entry." },
      { sel: '#guide', say: 'Or answer three short prompts, morning or evening.' },
      { sel: '#pr-write', say: 'A new question each day to write about. Tap Another to swap it.' },
      { sel: '[data-tab=st]', say: 'See what lifts your mood in Stats.', need: '.jn-entry' },
    ],
  },
  sleep: {
    tips: [
      { sel: '#ask-log', say: 'Tap here each morning to log how you slept.' },
      { sel: '#tonight', say: 'When to go to bed tonight, for your own goal and your usual wake-up.' },
      { sel: '#why', say: 'Tap to see how your time asleep is worked out.' },
      { sel: '[data-tab=wd]', say: 'Breathing, sounds and a body scan for bedtime are in Wind down.' },
    ],
  },
  budget: {
    tips: [
      { sel: '#start-in', say: 'Type the money you have now, then tap Start my budget.' },
      { sel: '.ui-fab[data-add]', say: 'Tap + to add something you spent or were paid.' },
      { sel: '.bg-cat', say: 'Tap a category to give it money or see what you spent.' },
      { sel: '#auto', say: 'Tap Assign to fill your bills and targets first.' },
    ],
  },
  weight: {
    tips: [
      { sel: '[data-log]', say: 'Tap + each time you weigh yourself.' },
      { sel: '#go-goal', say: "Set a goal here to see when you'll reach it." },
      { sel: '[data-tab=rp]', say: 'Charts of your weight over time are in Reports.', need: '#go-goal' },
    ],
  },
  planner: {
    wait: '#rt-go',
    tips: [
      { sel: '.ui-tabadd[data-add]', say: 'Tap + to add a task to your day.' },
      { sel: '#week', say: 'Tap a day to plan ahead.' },
      { sel: '.ck', say: 'Tap the circle when a task is done.' },
      { sel: '[data-tab=ib]', say: 'Things with no day yet wait in the Inbox.' },
    ],
  },
  todo: {
    tips: [
      { sel: '.ui-fab[data-add]', say: "Tap + and type a task, like 'call Mum tomorrow 6pm'." },
      { sel: '[data-tab=up]', say: "Upcoming shows what's due on the days ahead." },
      { sel: '.td-ck', say: 'Tap the circle to tick a task off.' },
      { sel: '#td-sug', say: 'Tap the sun to plan today from what is waiting.', need: '.td-ck' },
    ],
  },
  meals: {
    tips: [
      { sel: '#pl-fill', say: 'Tap here and it plans your week of meals for you.' },
      { sel: '[data-tab=gr]', say: 'Your shopping list for the week is in Groceries.' },
      { sel: '.ml-meal', say: 'Tap a meal for its recipe and step-by-step cooking.' },
      { sel: '[data-tab=dc]', say: 'Find new recipes in Discover.' },
    ],
  },
  quit: {
    tips: [
      { sel: '#presets', say: "Pick what you're quitting to start counting." },
      { sel: '#sos', say: 'Feeling an urge? Tap here to ride it out.' },
      { sel: '#home [data-tab=wins]', say: 'The money you keep, and what changes after you stop, are in Wins.', need: '#sos' },
      { sel: '#home [data-tab=prog]', say: 'Your milestones and every free day are in Progress.', need: '#sos' },
    ],
  },
  focus: {
    tips: [
      { sel: '#go', say: 'Tap to start. The plant grows while you focus.' },
      { sel: '#tagbtn', say: "Tap to pick a task or a tag for this session." },
      { sel: '[data-garden]', say: 'Every plant you grow goes in your garden.' },
      { sel: '#snd-btn', say: 'Tap for rain, a café or a fire while you focus.' },
    ],
  },
  books: {
    tips: [
      { sel: '[data-add]', say: 'Tap + to add a book: search for it or type it in.' },
      { sel: '#goal', say: 'Your reading goal for the year. Tap to change it.' },
      { sel: '[data-timer]', say: "Tap to time your reading, then say what page you're on." },
      { sel: '#streak', say: 'Read a little each day to keep your streak going.' },
    ],
  },
  baby: {
    wait: '#f-go',
    tips: [
      { sel: '#tiles', say: 'Tap a tile to log a feed, a sleep or a nappy.' },
      { sel: '#night', say: 'For night feeds, tap the moon to dim the screen.' },
      { sel: '[data-ins]', say: 'Patterns and growth are in Insights.' },
    ],
  },
  fasting: {
    tips: [
      { sel: '#go', say: 'Tap to start your fast. It counts the hours for you.' },
      { sel: '#plan-btn', say: 'Tap to change your plan, like 16:8.' },
      { sel: '[data-hist]', say: 'Your past fasts, weight and milestones are in here.' },
    ],
  },
  water: {
    tips: [
      { sel: '#cups', say: 'Tap a cup each time you drink.' },
      { sel: '#add-other', say: 'Had tea or juice? Add any drink here.' },
      { sel: '#boost', say: 'On a hot day or after a workout, tap to raise today\'s goal.' },
      { sel: '[data-tab=chal]', say: 'Try a challenge, like a fizz-free week.' },
    ],
  },
  running: {
    tips: [
      { sel: '#plans', say: 'Pick a plan and it guides you, run by run.' },
      { sel: '#p-free', say: 'Or just log your own runs.' },
      { sel: '#nx-go', say: "Tap to start today's run. It talks you through it." },
      { sel: '[data-tab=prog]', say: 'Your records and medals are in Progress.', need: '#nx-go' },
    ],
  },
  countdown: {
    tips: [
      { sel: '#e-first', say: 'Tap to add a birthday, a holiday or an exam.' },
      { sel: '.cd-next', say: 'Tap the next one to see it full screen, ticking down.' },
      { sel: '#h-cal', say: 'See all your dates on a calendar.', need: '.cd-next' },
      { sel: '#d-seg', say: 'Ones that have passed move to Gone.', need: '.cd-row' },
    ],
  },
  pregnancy: {
    wait: '#f-go',
    tips: [
      { sel: '#home-wk', say: 'Tap to read about this week, for you and the baby.' },
      { sel: '[data-tab=tools]', say: 'Note movements and time contractions in Tools.' },
    ],
  },
  meditate: {
    tips: [
      { sel: '#path', say: "Today's three sessions. Tap one to begin." },
      { sel: '#first-go', say: 'New to this? Start with one minute of breathing.' },
      { sel: '#course-go', say: 'A course takes you a day at a time.' },
      { sel: '[data-tab=explore]', say: 'More meditations and breathing are in Explore.' },
    ],
  },
  subs: {
    tips: [
      { sel: '#e-add', say: 'Tap to add something you pay for, like music or the gym.' },
      { sel: '#h-total', say: 'Tap to switch between a month and a year.' },
      { sel: '#h-view', say: "See what's due, a calendar, or where your money goes." },
      { sel: '.sb-card .sb-cyc', say: 'The line round each one fills up as its next payment gets closer.', need: '.sb-cyc' },
    ],
  },
  revision: {
    tips: [
      { sel: '#t-pick', say: 'Tap your subjects, then add your exam dates.' },
      { sel: '.rv-go', say: 'Tap Start to revise. A timer keeps you on track.' },
      { sel: '[data-tab=plan]', say: 'Your timetable is built from your exam dates.', need: '.rv-go' },
      { sel: '[data-tab=prog]', say: 'Progress shows your time, subjects and badges.', need: '.rv-go.tick' },
    ],
  },
  shopping: {
    tips: [
      { sel: '#h-in', say: 'Type what you need. Add a few at once with commas.' },
      { sel: '#h-tobuy .sp-tile', say: "Tap a thing once it's in your basket." },
      { sel: '.sp-bkh .ui-btn', say: 'Finish the shop here once you have paid.', need: '.sp-bkh' },
      { sel: '.sp-tools', say: 'Paste a whole list or a recipe from here.' },
    ],
  },
  intervals: {
    tips: [
      { sel: '#q-play', say: 'Press play to start the quick timer now.' },
      { sel: '#q-rows', say: 'Tap Work, Rest, Rounds or Exercises to change them.' },
      { sel: '#h-new', say: 'Tap + to build a timer from your own steps.' },
      { sel: '.iv-cplay', say: 'Tap play to start one of your own timers.' },
    ],
  },
  chores: {
    tips: [
      { sel: '#t-first', say: 'Start by adding each child.' },
      { sel: '[data-addjob]', say: 'Tap + to add a chore, or pick from ideas for their age.', need: '.ch-kid' },
      { sel: '.ch-job', say: "Tap a job when it's done to give a star." },
      { sel: '#t-board', say: 'Open their board so they can tick their own jobs.', need: '.ch-job' },
    ],
  },
  split: {
    tips: [
      { sel: '#h-first', say: 'Make a group for your flat, a trip or a night out.' },
      { sel: '.bl-grp', say: 'Tap a group to add costs and see who owes who.' },
      { sel: '[data-add]', say: 'Tap + to add what someone paid.', need: '.bl-grp' },
      { sel: '#h-up', say: 'Settle up shows who pays who, in as few payments as possible.', need: '.bl-grp' },
    ],
  },
  brief: {
    tips: [
      { sel: '#wx-set', say: 'Tap to find your town for the weather.' },
      { sel: '#wx-open', say: 'Tap the weather for every hour and the next 14 days.', need: '.mb-wx' },
      { sel: '#d-new', say: 'Type a few things to do today.' },
      { sel: '#h-listen', say: 'Tap to hear your brief read aloud.', need: '.mb-wx' },
    ],
  },
  golf: {
    tips: [
      { sel: '#h-addc', say: 'Add your course once, from its scorecard.' },
      { sel: '#b-play', say: 'Tap to play a round and score each hole.' },
      { sel: '#b-idx', say: 'Your handicap shows here after a few rounds.' },
      { sel: '[data-tab=st]', say: 'Stats show where your shots go, and what to practise.', need: '.gf-last' },
    ],
  },
  skincare: {
    tips: [
      { sel: '#t-plan', say: 'Answer two questions, then tap here for a routine made for your skin.' },
      { sel: '.sk-start', say: 'Tap Start to be guided through your routine, step by step.' },
      { sel: '#t-check', say: 'Take a photo now and then, and put two of them side by side.' },
      { sel: '[data-tab=diary]', say: "Note how your skin's doing in the Diary.", need: '.sk-tick' },
    ],
  },
  savings: {
    tips: [
      { sel: '.sv-ideas', say: "Pick what you're saving for to make your first goal." },
      { sel: '[data-g]', say: 'Tap a goal to add money or see your plan.' },
      { sel: '.sv-wr', say: 'This week shows what to put in across your goals.' },
      { sel: '#h-add', say: 'Tap + to start another goal.', need: '[data-g]' },
    ],
  },
};

/** Which ready-made app a page is, from the name it keeps its things under ('cards' is the flashcards app). */
export function modelIdOf(html: string): ModelId | null {
  if (!kitOf(html)) return null;
  const m = /\bKEY\s*=\s*'([a-z]+):v\d+'/.exec(html);
  if (!m) return null;
  const id = (m[1] === 'cards' ? 'flashcards' : m[1]) as ModelId;
  return Object.prototype.hasOwnProperty.call(MODEL_TOUR, id) ? id : null;
}

// A selector the AI wrote: the characters of ordinary CSS selectors only, nothing that could be anything else.
const SAFE_SEL = /^[A-Za-z0-9_\-#.[\]="' :>()*~+,]{1,100}$/;
const clean = (s: string) => s.replace(/[<>]/g, '').replace(/\s+/g, ' ').trim();

/** The tips written at the end of an app the AI made, or null. At most three, each checked. */
export function tipsOfNote(html: string): Tip[] | null {
  const all = html.match(/<!--\s*TOUR:\s*([\s\S]{2,2000}?)-->/gi);
  if (!all) return null;
  const body = /<!--\s*TOUR:\s*([\s\S]{2,2000}?)-->/i.exec(all[all.length - 1])?.[1] || '';
  let raw: unknown;
  try {
    raw = JSON.parse(body.trim());
  } catch {
    return null;
  }
  if (!Array.isArray(raw)) return null;
  const tips: Tip[] = [];
  for (const t of raw) {
    if (!t || typeof t !== 'object') continue;
    const sel = typeof (t as Tip).sel === 'string' ? (t as Tip).sel.trim() : '';
    const say = typeof (t as Tip).say === 'string' ? clean((t as Tip).say) : '';
    if (!SAFE_SEL.test(sel) || say.length < 4 || say.length > 120) continue;
    // Never a tip about settings (the strip above every app already has the gear): the first one the AI wrote was.
    if (/\bsettings?\b|^#set$|^#opts?$|^#options$/i.test(sel)) continue;
    if (tips.some((x) => x.sel === sel)) continue;
    tips.push({ sel, say });
    if (tips.length >= 3) break;
  }
  return tips.length ? tips : null;
}

/** An app's tips: a ready-made app's from the list above, an AI-written one's from its note. */
export function tourOf(html: string): TourPlan | null {
  const id = modelIdOf(html);
  if (id) return MODEL_TOUR[id];
  const tips = tipsOfNote(html);
  return tips ? { tips } : null;
}

/** The tips an app has not shown yet, or null when there are none (or they were turned off). */
export function unseenTips(html: string, seen: TourSeen | null | undefined): TourPlan | null {
  if (seen === 'off') return null;
  const plan = tourOf(html);
  if (!plan) return null;
  const had = Array.isArray(seen) ? seen : [];
  const tips = plan.tips.filter((t) => !had.includes(t.sel));
  return tips.length ? { wait: plan.wait, tips } : null;
}

// Their new look (?draw=1): no ring, and a pot where the plant was.
if (DRAW) {
  const say = (id: ModelId, sel: string, words: string) => { const t = MODEL_TOUR[id].tips.find((x) => x.sel === sel); if (t) t.say = words; };
  say('calories', '#fab', 'Tap + Food to log a meal: snap a photo, say it, or search.');
  say('calories', '#hero-btn', 'Tap the loaf to switch between left and eaten.');
  say('focus', '#go', 'Tap to start. The pot takes shape while you focus.');
  say('focus', '[data-garden]', 'Every pot you make stands on your shelves.');
}
