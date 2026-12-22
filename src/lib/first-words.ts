// What the three first screens say and suggest (orders F, 22 December 2026). Only fetched when one of them opens.
//
// Version a asks one question, "What do you want help with?", and turns the answer into three apps. Two kinds of people
// answer it:
//   app   they name an app ("a calorie tracker", or one somebody else makes): the three are that app, fitted three ways.
//   life  they name a problem, or just describe their days ("I'm always late and I forget everything"): the three are
//         different apps, each with one line saying what it fixes, in their own words where that reads well.
// The AI writes the three when the server can (askForThree). When it cannot, they are worked out here, on the phone, from
// the ready-made apps: every line below is something that ready-made app really does (MODEL_HAS in models.ts).
import { needsCare } from './ai'; // the one list of worrying words for the whole app (tests/privacy.py, tests/first.py)
import { agreeToAi } from './consent';
import { send } from './make';
import { MODEL_COPIES, MODEL_IDS, type ModelId } from './models';
import { TOP_TEN } from './top-ten';
import { getSettings } from './track';

/** One app to tap: which ready-made app it starts from ('' for none), its name, what it fixes, and what is asked for. */
export type Idea = { model: ModelId | ''; name: string; line: string; wish: string };
export type Three = { mode: 'app' | 'life'; ideas: Idea[] };

export const SAID_MAX = 700; // one box of words; the build takes 1,200 letters in all
const NAME_MAX = 26;
const LINE_MAX = 76;

// ---------- The films at the top ----------

export type Film = {
  kind: ModelId;
  /** What is said in the film: also the example in the empty box while it plays. */
  says: string;
  /** Its light on the page. */
  glow: string;
  /** Version b: the end of "I want an app that…". */
  ending: string;
  /** Version c: the word under its picture, and what a tap puts in the box. Only the first four have one. */
  label?: string;
  start?: string;
};
// Written by hand (orders F: specific, each a different job). They are the top ten's (top-ten.ts, the best guess until the
// ranker exists), without the ones a stranger is never met with (habits, periods, meditation) and without the to-do list,
// which would be the third thing in a row about being organised. Calories are never first (the lead, 22 December 2026): a
// calorie app that reads a photo is what one well-known app is, and the first thing seen here should not look like a copy
// of it. The last is the surprise.
export const FILMS: readonly Film[] = [
  { kind: 'budget', says: 'My money is gone by the 20th', glow: '#8fa0ec', ending: 'shows me where my money goes', label: 'Money', start: 'A budget that shows what I have left to spend' },
  { kind: 'workouts', says: 'I never know what to lift at the gym', glow: '#89a5d2', ending: 'tells me what to lift at the gym', label: 'Gym', start: 'A gym log that knows what I lifted last time' },
  { kind: 'calories', says: 'I want to lose 5 kg but I hate weighing food', glow: '#7dde97', ending: 'counts calories from a photo', label: 'Calories', start: 'A calorie counter that reads a photo of my plate' },
  { kind: 'flashcards', says: 'I keep forgetting my Spanish verbs', glow: '#7d8cf0', ending: 'drills me on my Spanish verbs', label: 'Study', start: 'Flashcards that test me on my Spanish' },
  { kind: 'meals', says: 'What’s for dinner, every single night', glow: '#b7d289', ending: 'plans dinners and the food shop' },
  { kind: 'focus', says: 'I can’t stay off my phone when I revise', glow: '#8fcfa9', ending: 'grows a plant while I stay off my phone' },
];

// The same for somebody under 18 (22 December 2026): nothing about calories or losing weight, which are kept from them (KEPT,
// below). The plant moves up into that place, with a start of its own for version c. Version b's sixth ending is revision,
// which has no film: no film says it, so it never stands in the empty box.
const [MONEY, GYM, , STUDY, DINNERS, PLANT] = FILMS;
const YOUNG: readonly Film[] = [MONEY, GYM, { ...PLANT, label: 'Focus', start: 'A focus timer that grows a plant' }, STUDY, DINNERS];
export const filmsFor = (teen: boolean): readonly Film[] => (teen ? YOUNG : FILMS);
/** Version b's six ways to end the sentence. */
export const endsFor = (teen: boolean): readonly { kind: ModelId; ending: string }[] => (teen ? [...YOUNG, { kind: 'revision', ending: 'plans what I revise each day' }] : FILMS);

/** What a link from a video may name, and the words that video opened with.
 *  PLACEHOLDERS: written by hand on 22 December 2026, before the videos' own words were to hand. Swap in each video's
 *  real first line here; nothing else needs to change. */
export const FROM_VIDEO: Partial<Record<ModelId, string>> = {
  calories: 'Count calories from a photo',
  budget: 'Find out where your money goes',
  workouts: 'Never wonder what to lift again',
  flashcards: 'Make your own flashcards app',
  meals: 'Never ask what’s for dinner again',
  focus: 'Stay off your phone while you work',
};
/** The app in the video that sent them, if it is one we have words for. A video about calories brings somebody under 18 to the
 *  plain screen. */
export const sentTo = (from: string, teen: boolean): ModelId | undefined => {
  const id = (Object.keys(FROM_VIDEO) as ModelId[]).find((k) => k === from);
  return id && !(teen && KEPT[id]) ? id : undefined;
};

// ---------- Suggestions with no AI ----------

/** What can be read out of a sentence, in the words it was said in: a goal, some money, a time, a subject, an exam… */
type Bits = Partial<Record<'goal' | 'money' | 'when' | 'subject' | 'exam' | 'far' | 'pot' | 'event', string>>;

const NUM = '(?:\\d+(?:[.,]\\d+)?|half|one|two|three|four|five|six|seven|eight|nine|ten)';
const MONTH = '(?:january|february|march|april|may|june|july|august|september|october|november|december)';
const TONGUE = 'french|spanish|german|italian|japanese|mandarin|chinese|korean|arabic|welsh|irish|polish|portuguese|russian|latin|greek|dutch|turkish|urdu|hindi';
const SUBJECT = `${TONGUE}|maths|english|biology|chemistry|physics|history|geography|science|anatomy|law|medicine|nursing|psychology|sociology|economics|politics|philosophy|driving theory|theory test|spellings?|times tables`;
const cap = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);
const title = (s: string): string => s.split(' ').map(cap).join(' ');
/** Their words turned round to face them: "before my wedding" becomes "before your wedding". */
const yours = (s: string): string => s.replace(/\b(?:my|our)\b/gi, 'your').replace(/\bme\b/gi, 'you').replace(/\s+/g, ' ').trim();

function bitsOf(said: string): Bits {
  const b: Bits = {};
  const m = (re: RegExp) => re.exec(said);
  const goal = m(new RegExp(`(?:^|\\bto |\\bwanna |\\btrying to )((?:lose|drop|shed|gain|put on) (?:about |around |a )?${NUM} ?(?:kgs?|kilos?|stone|st|lbs?|pounds))\\b`, 'i'));
  if (goal) b.goal = goal[1].toLowerCase();
  const money = m(/£ ?\d[\d,.]*k?(?: (?:a|per|each|every) (?:week|month|year))?|\b\d[\d,]* ?(?:pounds|quid)\b(?: (?:a|per|each|every) (?:week|month|year))?/i) || m(/\bsav(?:e|ing) (\d[\d,]*(?: (?:a|per|each|every) (?:week|month|year))?)/i);
  if (money) b.money = (money[1] ? '£' : '') + (money[1] || money[0]).trim();
  const when =
    m(new RegExp(`\\b(?:in|by|before|until|this|next) (?:early |late |mid )?${MONTH}\\b`, 'i')) ||
    m(new RegExp(`\\b(?:in|within) (?:about |a couple of )?(?:a |${NUM} )?(?:days?|weeks?|months?)\\b`, 'i')) ||
    m(/\b(?:by|before|for|until|this|next) (?:my |our |the |a )?(?:next )?(?:summer|christmas|easter|spring|autumn|winter|new year|wedding|holiday|prom|birthday|exams?|mocks?)\b/i);
  // Months keep their capital; everything else is as they typed it.
  if (when) b.when = yours(when[0]).replace(new RegExp(MONTH, 'i'), (x) => cap(x.toLowerCase()));
  const subject = m(new RegExp(`\\b(${SUBJECT})\\b`, 'i'));
  if (subject) b.subject = title(subject[1].toLowerCase().replace(/^spellings?$/, 'spelling').replace(/^theory test$/, 'driving theory'));
  const exam = m(/\b(gcses?|a[- ]?levels?|sats|mocks?|finals|btecs?|theory test)\b/i);
  if (exam) b.exam = ({ g: 'GCSE', a: 'A-level', s: 'SATs', m: 'Mocks', f: 'Finals', b: 'BTEC', t: 'Theory Test' } as Record<string, string>)[exam[1][0].toLowerCase()];
  const far = m(/\b(half[- ]marathon|marathon|5 ?k|10 ?k)\b/i);
  if (far) b.far = /k$/i.test(far[1]) ? far[1].replace(/ /g, '').toUpperCase() : far[1].toLowerCase().replace('-', ' ');
  const pot = m(/\bsav(?:e|ing|ings)(?: up)?(?: \S+){0,3}? (?:for|towards) (?:an? |the |my |our )?((?:new |first )?[a-z]{3,14})\b/i);
  if (pot && !/^(?:it|that|this|them|when|years?|months?|weeks?|ages|future)$/i.test(pot[1])) b.pot = pot[1].toLowerCase();
  const event = m(/\b(wedding|holiday|birthday|prom|christmas|hen do|stag do|festival|graduation|due date|trip)\b/i);
  if (event) b.event = event[1].toLowerCase().replace('christmas', 'Christmas');
  return b;
}

type Way = readonly [name: string, line: string, wish: string];
type Kind = {
  /** Its plain name, and what is asked for. {subject|exam|far|pot|event} are filled from what they said; a name with
   *  something missing is passed over for the next, split by a bar. */
  name: string;
  wish: string;
  /** What it does for anyone, when nothing they said fits a line. */
  line: string;
  /** Words that name this very app. */
  app: RegExp;
  /** Words about a life it would help, with the line that answers them. {w} is what they said, word for word: the part
   *  in brackets if there is one. A line starting with * is a sure sign, and counts double. */
  life: readonly (readonly [RegExp, string])[];
  /** Two more that help with the same trouble. */
  near: readonly ModelId[];
  /** The same app fitted three ways, for someone who knows what they want. */
  ways: readonly [Way, Way, Way];
};

// Never what a stranger is met with first (Julian, orders F), unless they asked for it themselves.
const LATER: readonly string[] = ['habits', 'periods', 'meditate'];

const KINDS: Record<ModelId, Kind> = {
  calories: {
    name: 'Calorie Tracker',
    wish: 'A calorie tracker',
    line: 'Snap what you eat and see what’s left today.',
    app: /\bcalories?\b|\bmacros?\b|\bfood (?:diary|log|tracker|journal)\b/i,
    life: [
      [/\b(?:hate|hating|sick of|bored of|bothered) (?:with )?(?:weigh|measur|count)\w*/i, '*Nothing to weigh. Snap the plate and it counts for you.'],
      [/\b(?:lose|losing|drop|shed) (?:some |a bit of |a |about )?(?:weight|belly|stone|\d|half|one|two|three|four|five|six|seven|eight|nine|ten)/i, '*{goal}: snap what you eat, see what’s left today.|Snap what you eat and see what’s left today.'],
      [/\beat(?:ing)? (?:so (?:much )?)?(?:rubbish|junk|badly|crap|too much|better|well|properly|healthy|healthier)\b/i, 'See what you really eat in a day, from a photo of each meal.'],
      [/\b(?:put(?:ting)? on|gain(?:ing|ed)?) (?:some |a bit of |a )?(?:weight|muscle|stone|two|three|\d)|\bbulk/i, 'See what you eat in a day, with nothing to weigh.'],
      [/\bprotein\b|\bdiet(?:ing)?\b|\bslim(?:ming)?\b/i, 'Calories, protein, carbs and fat, worked out from a photo.'],
    ],
    near: ['meals', 'weight'],
    ways: [
      ['Photo Calories', 'Snap your plate and it counts for you.', 'A calorie tracker that counts from a photo of my plate'],
      ['Calories and Protein', 'Protein first, for the days you train.', 'A calorie tracker that puts protein first, for the days I train'],
      ['Calories in Words', 'Say what you ate. Nothing to weigh.', 'A calorie tracker where I just say what I ate, with nothing to weigh'],
    ],
  },
  budget: {
    name: 'Budget',
    wish: 'A budget',
    line: 'See where it goes and what’s left to spend.',
    app: /\bbudget(?:ing)?\b|\b(?:money|spending|expenses?) (?:tracker|app|planner|log)\b/i,
    life: [
      [/\b(gone by (?:the )?[a-z0-9]+|always skint|always broke)\b/i, '*“{w}”: see where it goes and what’s left to spend.'],
      [/\bskint\b|\bbroke\b|\boverdraft\b|\bpay ?day\b|\bbad with money\b|\bcan[’']?t afford\b|\bin debt\b/i, '*See where it goes, and what’s left until payday.'],
      [/\b(?:stop|stopping|too much|less|over) ?spend(?:ing)?(?: (?:so much|money))?(?: on [a-z]+)?|\bspend(?:ing)? (?:too|so) much(?: on [a-z]+)?/i, '*“{w}”: see what it really adds up to.'],
      [/\bmoney\b|\bbills?\b|\brent\b|\bwages?\b|\bcosts? (?:us |me )?(?:a fortune|too much|loads)\b/i, 'See where it goes and what’s left to spend.'],
    ],
    near: ['subs', 'savings'],
    ways: [
      ['Monthly Budget', 'What’s left to spend, always at the top.', 'A monthly budget that keeps what’s left to spend at the top'],
      ['Bills First', 'Bills put aside first, then what’s yours to spend.', 'A budget that puts my bills aside first, then shows what I can spend'],
      ['Budget from my Bank', 'Bring in a statement and see where it went.', 'A budget I can bring my bank statement into'],
    ],
  },
  workouts: {
    name: 'Gym Log',
    wish: 'A gym workout log',
    line: 'Every set, with last time’s numbers to beat.',
    app: /\b(?:gym|workout|lifting|weights|strength|exercise) (?:log|tracker|app|planner|diary|plan|routine)\b|\bhevy\b/i,
    life: [
      [/\b(what to (?:do|lift) (?:at|in) the gym)\b/i, '*“{w}”: a workout ready to follow, set by set.'],
      [/\bmotivat\w+ .{0,20}\bgym\b|\bgym\b.{0,20}\bmotivat\w+/i, '*Pick a routine, tick each set, watch the numbers go up.'],
      [/\bgym\b|\b(?:get|be|getting|feel) strong\b|\bstronger\b|\bmuscles?\b|\blift(?:ing)?\b|\bbench\b|\bsquats?\b|\bdeadlift\b|\bglutes?\b/i, 'A workout ready to follow, with last time’s numbers to beat.'],
      [/\bget(?:ting)? (?:back )?(?:in shape|fit|fitter|toned|healthy)\b|\bwork(?:ing)? out\b|\bworkouts?\b|\bexercis\w+/i, 'Workouts for the gym or at home, ready to follow.'],
    ],
    near: ['calories', 'intervals'],
    ways: [
      ['Gym Log', 'Last time’s numbers, ready to beat.', 'A gym log that shows last time’s numbers in every set'],
      ['Push Pull Legs', 'The three days set out for you, set by set.', 'A gym workout log set up for push, pull and legs days'],
      ['Home Workouts', 'No gym. Just what you have at home.', 'A workout log for training at home with little kit'],
    ],
  },
  flashcards: {
    name: '{subject} Flashcards|Flashcards',
    wish: '{subject} flashcards|Flashcards',
    line: 'Flip, learn and test yourself, a few minutes a day.',
    app: /\bflash ?cards?\b|\bquiz (?:app|maker)\b/i,
    life: [
      [new RegExp(`\\b(?:forget\\w*|remember\\w*|learn\\w*|memori\\w+|hates?|stud(?:y|ying)|practis\\w+|better at)\\b.{0,24}\\b(?:words?|vocab\\w*|verbs?|language|${SUBJECT})\\b`, 'i'), '*{subject} a few minutes a day, and what you miss comes back.|A few minutes a day, and what you miss comes back.'],
      [/\bvocab\w*\b|\bverbs?\b|\btheory test\b|\bspellings?\b|\btimes tables\b/i, 'Flip, learn, then test yourself until it sticks.'],
      [new RegExp(`\\b(?:${SUBJECT})\\b|\\bcourse\\b|\\blectures?\\b`, 'i'), '{subject} on cards you flip, learn and get tested on.|Your notes on cards you flip, learn and get tested on.'],
      [/\bexams?\b|\brevis\w+|\bgcses?\b|\ba[- ]?levels?\b/i, 'The facts on cards, tested until they stick.'],
    ],
    near: ['revision', 'focus'],
    ways: [
      ['{subject} Flashcards|Flashcards', 'Flip them, and swipe the ones you know.', '{subject} flashcards I can flip and sort by swiping|Flashcards I can flip and sort by swiping'],
      ['{subject} Quiz|Quiz Cards', 'Learn a few at a time, then get tested.', '{subject} flashcards that teach me a few at a time, then test me|Flashcards that teach me a few at a time, then test me'],
      ['{subject} Every Day|Cards Every Day', 'A few each day, just before you’d forget them.', '{subject} flashcards that bring a few back each day, just before I forget them|Flashcards that bring a few back each day, just before I forget them'],
    ],
  },
  meals: {
    name: 'Dinner Planner',
    wish: 'A meal planner with a shopping list',
    line: 'The week’s dinners picked, and the shopping list written.',
    app: /\bmeal (?:plan|planner|prep|planning)\b|\brecipe (?:app|book|keeper|box)\b/i,
    life: [
      [/\b(what[’']?s for (?:dinner|tea|lunch)|what to (?:cook|eat|make))\b/i, '*“{w}”: the week picked for you, and the shopping list.'],
      [/\btakeaways?\b/i, '*Dinners picked for the week, so there’s less to order in.'],
      [/\bcook(?:ing)?\b|\brecipes?\b|\bdinners?\b|\bpacked lunch\w*|\bfussy eaters?\b|\bfeed(?:ing)? (?:the|my) (?:family|kids)\b/i, 'The week’s dinners picked, and the shopping list written.'],
      [/\bfood shop\b|\beat(?:ing)? (?:healthier|healthy|better|rubbish|junk)\b/i, 'Plan the week’s dinners, then buy only what they need.'],
    ],
    near: ['shopping', 'calories'],
    ways: [
      ['Week of Dinners', 'Dinners picked for the week, and the shopping list.', 'A meal planner that fills my week with dinners and writes the shopping list'],
      ['Recipe Keeper', 'Every recipe you like, pasted in or snapped.', 'A recipe keeper I can paste or snap recipes into'],
      ['What’s in the Fridge', 'Say what you’ve got. See what you can make.', 'A meal planner that starts from what I already have in the fridge'],
    ],
  },
  focus: {
    name: 'Focus Timer',
    wish: 'A focus timer',
    line: 'A plant that grows while you leave your phone alone.',
    app: /\bfocus (?:timer|app)\b|\bpomodoro\b|\bstudy timer\b/i,
    life: [
      [/\b((?:stay |keep |get )?(?:off|on) my phone)\b/i, '*“{w}”: a plant that grows while you leave it alone.'],
      [/\bphone\b.{0,16}\b(?:addict\w*|all day|too much|hours)|\bscreen ?time\b|\b(?:doom ?)?scroll(?:ing|ed)?\b|\bsocial media\b|\btiktok\b|\binstagram\b|\b\w+ hours a day\b.{0,16}\bphone\b/i, '*A plant that grows while you leave your phone alone.'],
      [/\b((?:keep |always )?putting (?:it|things|everything|them) off)\b/i, '*“{w}”: fifteen minutes at a time, and a plant that grows.'],
      [/\bdistract\w*|\bconcentrat\w*|\bfocus(?:ed|ing)?\b|\bprocrastinat\w*|\bhomework\b/i, '25 minutes at a time, and a plant that grows as you go.'],
      [/\btrack of time\b|\badhd\b|\bessays?\b/i, 'One thing at a time, with a timer you can see.'],
    ],
    near: ['todo', 'planner'],
    ways: [
      ['Focus Timer', 'A plant that grows while you work.', 'A focus timer that grows a plant while I work'],
      ['Study Timer', '25 minutes on, 5 off, for as long as you need.', 'A pomodoro study timer with breaks'],
      ['Phone Down', 'Leave the app and the plant wilts.', 'A focus timer that wilts the plant if I go back on my phone'],
    ],
  },
  todo: {
    name: 'To-do List',
    wish: 'A to-do list',
    line: 'Get it out of your head. It lands on the right day.',
    app: /\b(?:a|my|the|simple) to[- ]?dos?\b|\bto[- ]?do (?:list|app)\b|^to[- ]?do$|\btask (?:list|manager|app)\b|\bchecklist\b/i,
    life: [
      [/\b(forget (?:everything|things|stuff))\b/i, '*“{w}”: type it as you think of it, it lands on the day.'],
      [/\b(nothing (?:gets done|is planned|planned|is done|ever gets done))\b/i, '*“{w}”: every job in one list, today’s at the top.'],
      [/\bessays?\b|\bdeadlines?\b|\bdue\b.{0,12}\b(?:work|essay)|\bwhere to start\b/i, '*Every deadline in one list, with what to do today.'],
      [/\b(?:get|be|being|more|so) (?:more |a bit more )?(?:dis)?organi[sz]ed\b/i, '*Everything in one list, with today’s at the top.'],
      [/\b(?:so|too) much to do\b|\boverwhelm\w*|\borgani[sz]\w*|\bon top of\b|\bprocrastinat\w*|\bmix\w* (?:them|it|things) up\b/i, 'Everything in one list, with today’s at the top.'],
    ],
    near: ['planner', 'focus'],
    ways: [
      ['Simple To-do List', 'Today’s things first, the rest out of sight.', 'A simple to-do list that shows today first'],
      ['To-do List with Dates', 'Type “dentist Friday 3pm” and it lands on the day.', 'A to-do list that reads dates and times as I type'],
      ['Work and Home Lists', 'Two lists, so one never hides the other.', 'A to-do list with separate lists for work and home'],
    ],
  },
  planner: {
    name: 'Day Planner',
    wish: 'A day planner',
    line: 'Your day laid out hour by hour, with what’s next.',
    app: /\b(?:day|daily|week|weekly) ?planner\b|\bplanner app\b|\bplan my (?:day|week)\b|\btime ?block\w*/i,
    life: [
      [/\b((?:always|never) (?:late|on time)|running late|late for (?:everything|work|school))\b/i, '*“{w}”: your day hour by hour, with what’s next.'],
      [/\b(track of time)\b/i, '*Your day hour by hour, with the time left on what you’re doing.'],
      [/\b(?:get|be|being|more|so) (?:more |a bit more )?(?:dis)?organi[sz]ed\b/i, '*Your day laid out hour by hour, with what’s next.'],
      [/\b(nothing gets done)\b/i, '*“{w}”: your day hour by hour, with the free time showing.'],
      [/\bbusy\b|\bjuggl\w*|\borgani[sz]\w*|\bno time\b|\badhd\b|\bwhere to start\b|\bshifts\b|\bget up\b.{0,60}\b(?:work|school)\b|\bnothing is planned\b|\bmix\w* (?:them|it|things) up\b/i, 'Your day laid out hour by hour, with what’s next.'],
    ],
    near: ['todo', 'focus'],
    ways: [
      ['Day Planner', 'Your day as a timeline, with the gaps showing.', 'A day planner that shows my day as a timeline'],
      ['Week Planner', 'The whole week on one screen.', 'A planner that shows my whole week on one screen'],
      ['Routine Planner', 'Your mornings and evenings, step by step.', 'A day planner with my morning and evening routines step by step'],
    ],
  },
  savings: {
    name: '{pot} Savings|Savings',
    wish: 'A savings goal tracker',
    line: 'A jar that fills as you save, and the day you’ll get there.',
    app: /\bsavings? (?:tracker|goals?|app|jars?|pots?)\b|\b52[- ]week\b/i,
    life: [
      [/\bsav(?:e|ing)(?: up)?\b(?! (?:time|my|me|the|recipes?|articles?))/i, '*{money}: a jar that fills, and the day you’ll get there.|A jar that fills as you save, and the day you’ll get there.'],
      [/\bdeposit\b|\bskint\b|\bbroke\b/i, 'A little put aside each week, in a jar that fills.'],
    ],
    near: ['budget', 'subs'],
    ways: [
      ['Savings Jars', 'One jar for each thing, filling as you go.', 'A savings tracker with a jar for each thing I’m saving for'],
      ['Savings by a Date', 'What to put aside each week to get there.', 'A savings tracker that works out what to put aside each week'],
      ['52 Week Savings', 'A little more each week, for a year.', 'A savings tracker for the 52-week challenge'],
    ],
  },
  subs: {
    name: 'Subscriptions',
    wish: 'A subscription tracker',
    line: 'What you pay each month, and what’s due next.',
    app: /\bsubscriptions? (?:tracker|manager|app|list)\b/i,
    life: [
      [/\b(forget to cancel|too many (?:apps|subscriptions))\b/i, '*“{w}”: see them all, what’s next, and how to stop each one.'],
      [/\bsubscriptions?\b|\bfree trials?\b|\bdirect debits?\b|\bnetflix\b|\bspotify\b|\bmemberships?\b/i, '*What you pay each month, what’s due next, and how to cancel.'],
    ],
    near: ['budget', 'savings'],
    ways: [
      ['Subscriptions', 'What you pay a month, and what’s due next.', 'A subscription tracker that shows what I pay a month and what’s due next'],
      ['Keep or Cancel', 'One at a time: is it still worth it?', 'A subscription tracker that helps me decide what to keep and what to cancel'],
      ['Free Trials', 'See which one ends next, before it charges you.', 'A subscription tracker for free trials that shows which one ends next'],
    ],
  },
  split: {
    name: 'Split the Bills',
    wish: 'An app to split bills',
    line: 'Who paid, who owes, and settled in one go.',
    app: /\bsplit(?:ting)? (?:the |a )?(?:bills?|costs?|rent)\b|\bbill splitter\b/i,
    life: [
      [/\b((?:never |don[’']?t )?pay me back|who owes (?:who|what))\b/i, '*“{w}”: it’s all written down, with a message to send.'],
      [/\bflat ?mates?\b|\bhouse ?mates?\b|\bshar(?:e|ed|ing) (?:costs|bills|rent)\b|\bowes?\b/i, '*Who paid, who owes, and settled in one go.'],
    ],
    near: ['budget', 'chores'],
    ways: [
      ['Split the Bills', 'Who paid, who owes, settled in one go.', 'An app to split bills that shows who owes who'],
      ['Trip Costs', 'Every cost on the trip, shared out fairly.', 'An app to split the costs of a trip between us'],
      ['Flat Costs', 'Rent, bills and loo roll, shared between you.', 'An app to split rent and bills between flatmates'],
    ],
  },
  shopping: {
    name: 'Shopping List',
    wish: 'A shopping list',
    line: 'Your list by aisle, tapped off as you go.',
    app: /\b(?:shopping|grocery|groceries) (?:list|app)\b/i,
    life: [
      [/\b(food shop|weekly shop|supermarket|groceries)\b/i, '*The {w} by aisle, with a total as things go in the basket.'],
      [/\bforget (?:the )?(?:milk|bread|something)\b/i, '*Your list by aisle, tapped off as you go.'],
      [/\btakeaways?\b|\bcook(?:ing)?\b/i, 'What to buy for the week, by aisle.'],
    ],
    near: ['meals', 'budget'],
    ways: [
      ['Shopping List', 'Sorted by aisle, tapped off as you go.', 'A shopping list sorted by aisle that I tap off as I go'],
      ['Shopping on a Budget', 'A running total as things go in the basket.', 'A shopping list with a running total and a budget'],
      ['The Usual Shop', 'What you buy most weeks, one tap to add.', 'A shopping list that remembers what I buy most weeks'],
    ],
  },
  running: {
    name: '{far} Plan|Running Plan',
    wish: 'A running plan',
    line: 'Runs that build up slowly, with a voice telling you when.',
    app: /\b(?:running|run|marathon|5 ?k|10 ?k) (?:plan|tracker|app|log|coach|training)\b|\bcouch to 5 ?k\b/i,
    life: [
      [/\b(?:run|running|jog|jogging)\b(?! (?:late|out|away|a business|a company|my|into|around after))|\bpark ?run\b/i, '*{far}: runs that build up slowly, with a voice in your ear.|Runs that build up slowly, with a voice in your ear.'],
      [/\bmarathon\b|\b5 ?k\b|\b10 ?k\b/i, '*{far}: three runs a week that build up, with a voice in your ear.'],
    ],
    near: ['workouts', 'intervals'],
    ways: [
      ['{far} Plan|Couch to 5K', 'Three runs a week that build up slowly.', 'A running plan for a {far}|A running plan from the couch to 5K'],
      ['Running Coach', 'A voice in your ear tells you when to run and walk.', 'A running coach that talks me through each run'],
      ['Run Log', 'How far, how fast, and your best times.', 'A running log with my distances, pace and best times'],
    ],
  },
  sleep: {
    name: 'Sleep Log',
    wish: 'A sleep tracker',
    line: 'Each night scored, and what helps you sleep.',
    app: /\bsleep (?:tracker|log|app|diary|score|sounds)\b/i,
    life: [
      [/\b(tired all (?:day|the time)|always (?:tired|knackered|exhausted))\b/i, '*“{w}”: each night scored, and what helps.'],
      [/\b(?:can[’']?t|never|don[’']?t|trouble|hard to) (?:get to |fall a|ever )?sleep\w*|\binsomnia\b|\bsleep\w* (?:better|properly|more|badly)\b|\blie awake\b|\bswitch off\b.{0,16}\bnight\b/i, '*Each night scored, what helps, and sounds to drop off to.'],
      [/\btired\b|\bexhausted\b|\bknackered\b|\bnight shifts?\b|\bsleep\b/i, 'Each night scored, and what helps you sleep.'],
    ],
    near: ['meditate', 'journal'],
    ways: [
      ['Sleep Score', 'Each night out of 100, logged in seconds.', 'A sleep tracker that scores each night out of 100'],
      ['Sleep Sounds', 'Rain, waves or a fan, mixed and fading out.', 'A sleep app with sounds I can mix that fade out'],
      ['Sleep Diary', 'What you did that day, and how you slept.', 'A sleep diary that shows what helps me sleep and what does not'],
    ],
  },
  revision: {
    name: '{exam} Revision|Revision Timetable',
    wish: 'A revision timetable',
    line: 'What to revise each day, worked back from your exams.',
    app: /\brevision (?:timetable|planner|app|plan|schedule)\b|\bstudy (?:planner|timetable|plan|schedule)\b/i,
    life: [
      [/\bgcses?\b|\ba[- ]?levels?\b|\bmocks?\b|\bfinals\b|\bsats\b/i, '*{when}: what to revise each day, worked back from the dates.|What to revise each day, worked back from your exam dates.'],
      [/\bexams?\b|\btheory test\b/i, '*{when}: what to do each day until the test, and a timer for each go.|What to do each day until the test, and a timer for each go.'],
      [/\brevis(?:e|ing|ion)\b|\buni\b|\bcoursework\b|\bdissertation\b|\bcourse\b|\bessays?\b/i, 'What to revise each day, and every topic red, amber or green.'],
    ],
    near: ['flashcards', 'focus'],
    ways: [
      ['{exam} Timetable|Revision Timetable', 'What to revise each day, from your exam dates.', 'A revision timetable made from my {exam} dates|A revision timetable made from my exam dates'],
      ['Topic Checklist', 'Every topic marked red, amber or green.', 'A revision app where I mark every topic red, amber or green'],
      ['Past Papers', 'Each paper, your mark, and what to go over.', 'A revision app for past papers, my marks and what to go over'],
    ],
  },
  quit: {
    name: 'Quit Counter',
    wish: 'A quit tracker',
    line: 'Every day counted, and help when a craving hits.',
    app: /\b(?:quit|sober|sobriety) (?:app|tracker|counter)\b|\bdays since\b/i,
    life: [
      [/\b((?:stop|quit|give up|giving up|cut down(?: on)?|pack in|less) (?:the |my |so much )?(?:smok\w*|vap\w*|drink\w*|alcohol|weed|gambl\w*|bett?ing|sugar|porn|nicotine|cigarettes|biting my nails|social media|tiktok)|drink less|smoke less|vape less)\b/i, '*“{w}”: every day counted, and help when it’s hard.'],
      [/\bsober\b|\bhung ?over\b|\baddict\w*/i, '*Every day counted, and help when a craving hits.'],
      [/\bon my phone\b/i, 'A limit you pick for the day, and how you’re doing against it.'],
    ],
    near: ['journal', 'savings'],
    ways: [
      ['Quit Counter', 'Every day counted, down to the second.', 'A quit tracker that counts every day since I stopped'],
      ['Cut Down', 'A limit for each day, and how you’re doing.', 'A quit tracker for cutting down, with a limit for each day'],
      ['Craving Helper', 'What to do for the ten minutes it lasts.', 'A quit tracker that helps me through a craving'],
    ],
  },
  baby: {
    name: 'Baby Log',
    wish: 'A baby tracker',
    line: 'A feed, a sleep or a nappy in one tap.',
    app: /\bbaby (?:tracker|log|app|diary|feeding)\b|\bfeed(?:ing)? (?:tracker|log)\b/i,
    life: [
      [/\bkeep track of (?:the |his |her |their )?(?:feeds|nappies|naps)\b/i, '*A feed, a sleep or a nappy in one tap, even at 3am.'],
      [/\b(?:a|our|my|new|the) (?:new ?)?(?:baby|newborn)\b|\bnapp(?:y|ies)\b|\bbreast ?feed\w*|\bweeks old\b/i, '*Feeds, sleeps and nappies in one tap, and when the next is due.'],
    ],
    near: ['sleep', 'todo'],
    ways: [
      ['Baby Log', 'A feed, a sleep or a nappy in one tap.', 'A baby tracker that logs a feed, a sleep or a nappy in one tap'],
      ['Baby Feeds', 'A timer for each side, and when the next is due.', 'A baby feeding tracker with a timer for each side'],
      ['Baby Naps', 'How long they slept, and when the next is likely.', 'A baby sleep tracker that shows when the next nap is likely'],
    ],
  },
  pregnancy: {
    name: 'Pregnancy Week by Week',
    wish: 'A pregnancy tracker',
    line: 'Your baby’s size each week, and what’s coming up.',
    app: /\bpregnancy (?:tracker|app|diary|log|journal)\b/i,
    life: [
      [new RegExp(`\\b(due in ${MONTH})\\b`, 'i'), '*“{w}”: your baby’s size each week, and what’s coming up.'],
      [/\bpregnan\w+|\bdue date\b|\bexpecting (?:a baby|our|my|in)\b|\bmidwife\b|\btrimester\b/i, '*Your baby’s size each week, and what’s coming up.'],
    ],
    near: ['baby', 'countdown'],
    ways: [
      ['Pregnancy by Week', 'Your baby’s size, and what’s coming up.', 'A pregnancy tracker that goes week by week'],
      ['Bump Diary', 'A photo each week, side by side.', 'A pregnancy diary with a bump photo each week'],
      ['Hospital Bag', 'What to pack and what to ask, ticked off in time.', 'A pregnancy tracker with the hospital bag list and questions for the midwife'],
    ],
  },
  countdown: {
    name: '{event} Countdown|Countdowns',
    wish: 'A countdown',
    line: 'The days to go, big on one screen.',
    app: /\bcount ?downs?\b|\bdays (?:until|till|to go)\b|\bhow long until\b/i,
    life: [
      [/\b(?:remember|forget\w*|miss) .{0,12}\b(?:birthdays?|anniversar\w+)\b/i, '*Every birthday in order, with the days to go and their age.'],
      [/\bwedding\b|\bbirthdays?\b|\banniversar\w+|\bhen do\b|\bstag do\b|\bgraduation\b/i, '*The days to go, big on one screen.'],
      [/\bholidays?\b|\bchristmas\b|\bprom\b|\bfestival\b|\btrip\b/i, 'The days to go, big on one screen.'],
    ],
    near: ['todo', 'savings'],
    ways: [
      ['{event} Countdown|Big Countdown', 'One date, ticking down to the second.', 'A countdown to my {event}|A countdown to one date, big on the screen'],
      ['Everything Coming Up', 'All your dates in order, soonest first.', 'Countdowns to everything I have coming up, soonest first'],
      ['Birthdays', 'Everyone’s day, and how old they’ll be.', 'A countdown app for everyone’s birthdays'],
    ],
  },
  skincare: {
    name: 'Skincare Routine',
    wish: 'A skincare routine',
    line: 'The right steps in the right order, morning and night.',
    app: /\bskin ?care\b/i,
    life: [
      [/\b(breaking out)\b/i, '*“{w}”: the right steps, in the right order, and what sets it off.'],
      [/\bskin\b|\bbreakouts?\b|\bacne\b|\bspotty\b|\bpores\b|\bmy spots\b/i, '*The right steps in the right order, morning and night.'],
    ],
    near: ['water', 'habits'],
    ways: [
      ['Skincare Routine', 'The right steps in the right order.', 'A skincare routine with the steps in the right order, morning and night'],
      ['Skin Diary', 'A photo each week, and what changed.', 'A skin diary with photos to compare'],
      ['Product Check', 'Snap the ingredients. See if they suit you.', 'A skincare app that checks a product’s ingredients from a photo'],
    ],
  },
  books: {
    name: 'Reading Log',
    wish: 'A reading log',
    line: 'Your shelf, your page, and a goal for the year.',
    app: /\breading (?:log|list|tracker|app|journal)\b|\bbook (?:tracker|log|list|app)\b/i,
    life: [
      [/\bread(?:ing)? more\b/i, '*“{w}”: twenty minutes at a time, and the pages add up.'],
      [/\bfinish(?:ing)? (?:books?|them|one)\b.{0,20}|\bbooks?\b.{0,24}\bfinish\w*/i, '*What you’re reading, your page, and how long is left.'],
      [/\bbooks\b|\bmy book\b|\bkindle\b|\bbook club\b/i, 'Your shelf, your page, and a goal for the year.'],
    ],
    near: ['focus', 'habits'],
    ways: [
      ['Reading Log', 'What you’re reading, your page, and what’s left.', 'A reading log with my page and how long is left'],
      ['Reading List', 'Everything you want to read next.', 'A reading list of the books I want to read next'],
      ['Reading Timer', 'Twenty minutes a day, and the pages add up.', 'A reading timer that adds up my pages'],
    ],
  },
  chores: {
    name: 'Chore Chart',
    wish: 'A chore chart',
    line: 'Jobs to tick, stars to earn, less nagging.',
    app: /\bchore (?:chart|app|list|tracker)\b|\breward chart\b|\bcleaning rota\b/i,
    life: [
      [/\b((?:do|doing) (?:their|the|any) chores)\b/i, '*“{w}”: jobs to tick, stars to earn, less nagging.'],
      [/\bchores?\b|\bpocket money\b|\b(?:kids?|children|son|daughter)\b.{0,24}\b(?:help|tidy|clean)\b|\bround the house\b/i, '*Jobs to tick, stars to earn, less nagging.'],
    ],
    near: ['planner', 'shopping'],
    ways: [
      ['Chore Chart', 'Each child’s jobs for today, with stars.', 'A chore chart with stars for each child'],
      ['Pocket Money', 'Jobs done, money earned, all added up.', 'A chore chart that adds up pocket money'],
      ['House Rota', 'Who does what this week, taking turns.', 'A chore chart where we all take turns'],
    ],
  },
  water: {
    name: 'Water Tracker',
    wish: 'A water tracker',
    line: 'A glass that fills, one tap a cup.',
    app: /\bwater (?:tracker|app|reminder|log|intake|counter)\b|\bhydration\b/i,
    life: [
      [/\bdrink(?:ing)? (?:more |enough |any |my )?water\b|\bdehydrated\b/i, '*A glass that fills, one tap a cup.'],
      [/\bheadaches?\b/i, 'See if you’re drinking enough, one tap a cup.'],
    ],
    near: ['calories', 'sleep'],
    ways: [
      ['Water Tracker', 'A glass that fills, one tap a cup.', 'A water tracker with a glass that fills as I tap'],
      ['Drinks Diary', 'Everything you drink, with its caffeine and sugar.', 'A drinks diary with caffeine and sugar'],
      ['Water Challenge', 'Three weeks of reaching your goal.', 'A water tracker with a 21-day challenge'],
    ],
  },
  weight: {
    name: 'Weight Tracker',
    wish: 'A weight tracker',
    line: 'One number a day, and where the line is heading.',
    app: /\bweight (?:tracker|log|chart|app|diary)\b|\btrack(?:ing)? (?:my )?weight\b/i,
    life: [
      [/\b(?:lose|losing|drop|shed) (?:some |a |about )?(?:weight|stone|\d|half|one|two|three|four|five|six|seven|eight|nine|ten)/i, '{goal}: one number a day, and the day you’d get there.|One number a day, and where the line is heading.'],
      [/\b(?:put(?:ting)? on|gain(?:ing)?) (?:some |a bit of )?weight\b/i, '*One number a day, and where the line is heading.'],
      [/\bscales\b|\bmy weight\b|\b(?:two|three|a) stone\b/i, 'One number a day, and where the line is heading.'],
    ],
    near: ['calories', 'workouts'],
    ways: [
      ['Weight Trend', 'The line behind the daily ups and downs.', 'A weight tracker that shows the trend behind the daily ups and downs'],
      ['Weekly Weigh-in', 'Once a week, on the day you pick.', 'A weight tracker for weighing in once a week'],
      ['Weight and Waist', 'The scales, your waist and photos, side by side.', 'A weight tracker with my waist and progress photos too'],
    ],
  },
  intervals: {
    name: 'Interval Timer',
    wish: 'An interval timer',
    line: 'Work, rest and rounds, called out loud.',
    app: /\b(?:interval|hiit|tabata|emom|amrap|boxing|circuit|round|workout) timer\b/i,
    life: [
      [/\b(tabata|hiit|emom|amrap|circuits|boxing|skipping)\b/i, '*{w}: work, rest and rounds, called out loud.'],
      [/\bget(?:ting)? fit\b|\bmy garage\b|\bat home\b/i, 'Short, sweaty and timed for you, with nothing to set up.'],
    ],
    near: ['workouts', 'running'],
    ways: [
      ['Interval Timer', 'Work, rest and rounds, big on the screen.', 'An interval timer with work, rest and rounds'],
      ['Tabata Timer', '20 seconds on, 10 off, eight times.', 'A Tabata timer'],
      ['Circuit Timer', 'Name each exercise and it calls them out.', 'An interval timer where I name each exercise and it calls them out'],
    ],
  },
  journal: {
    name: 'Mood Diary',
    wish: 'A mood diary',
    line: 'How you feel in a few taps, and what lifts it.',
    app: /\bjournal(?:ling)?\b|\bdiary app\b|\bmood (?:tracker|diary|log|app)\b|\bdaylio\b/i,
    life: [
      [/\bwrit(?:e|ing) (?:down |about )?(?:about )?my (?:day|days|thoughts|feelings)\b|\bkeep a diary\b/i, '*A question a day to get you started, and photos if you like.'],
      [/\banxious\b|\banxiety\b|\bstress\w*|\bfeel(?:ing)? (?:low|down|sad|lonely|flat|off)\b|\boverthink\w*|\bmy (?:mood|moods|head|mental health)\b/i, '*How you feel in a few taps, and what lifts it.'],
      [/\bmiss (?:him|her|them)\b|\bdiary\b|\bmemories\b/i, 'A place to write it down, with photos.'],
    ],
    near: ['sleep', 'meditate'],
    ways: [
      ['Mood Diary', 'How you feel in one tap, and what lifts it.', 'A mood journal that shows what lifts my mood'],
      ['A Question a Day', 'One thing to write about each day.', 'A journal with a question to write about each day'],
      ['Photo Diary', 'A photo and a line for every day.', 'A journal with a photo and a line for each day'],
    ],
  },
  meditate: {
    name: 'Five Minute Calm',
    wish: 'A meditation app',
    line: 'Five quiet minutes, read out loud to you.',
    app: /\bmeditat\w+|\bmindfulness\b|\bbreathing (?:app|exercises?)\b|\bheadspace\b/i,
    life: [
      [/\banxious\b|\banxiety\b|\bstress\w*|\bpanic\w*|\boverthink\w*|\brelax\w*|\bswitch off\b|\bcalm(?:er)?\b|\bworr(?:y|ied|ying)\b/i, 'Five quiet minutes, read out loud to you.'],
    ],
    near: ['sleep', 'journal'],
    ways: [
      ['Five Minute Calm', 'Short sessions, read out loud to you.', 'A meditation app with short sessions read out loud'],
      ['Breathing', 'A circle to breathe in and out with.', 'A breathing app with a circle to follow'],
      ['Evening Wind Down', 'Something quiet for the end of the day.', 'A meditation app for winding down in the evening'],
    ],
  },
  habits: {
    name: 'Habit Tracker',
    wish: 'A habit tracker',
    line: 'Tick it off in one tap, and watch the days add up.',
    app: /\bhabits?\b/i,
    life: [
      [/\bmotivat\w+|\bstick (?:to|with|at)\b|\bconsisten\w+|\blazy\b|\bdiscipline\b|\bstreaks?\b|\bevery (?:single )?day\b/i, 'Tick it off in one tap, and watch the days add up.'],
    ],
    near: ['planner', 'todo'],
    ways: [
      ['Habit Tracker', 'Tick each one off in a tap.', 'A habit tracker where I tick each habit off in a tap'],
      ['Three Habits', 'Just three, and a calendar of the days you did them.', 'A habit tracker for just three habits'],
      ['Morning Habits', 'The first hour of your day, ticked off.', 'A habit tracker for my mornings'],
    ],
  },
  periods: {
    name: 'Period Tracker',
    wish: 'A period tracker',
    line: 'When the next one’s due, from your own dates.',
    app: /\bperiod (?:tracker|app|log|calendar|diary)\b|\bcycle tracker\b/i,
    life: [[/\b(?:my|a|late|irregular) periods?\b(?! of)|\bmy cycle\b|\bpms\b/i, '*When the next one’s due, from your own dates.']],
    near: ['journal', 'sleep'],
    ways: [
      ['Period Calendar', 'When the next one’s due, on a calendar.', 'A period tracker with a calendar of when the next one is due'],
      ['Cycle and Symptoms', 'How you feel through the month, in a few taps.', 'A period tracker for my symptoms through the month'],
      ['Simple Period Log', 'One tap when it starts, one when it ends.', 'A simple period tracker with one tap to start and end'],
    ],
  },
  fasting: {
    name: 'Fasting Timer',
    wish: 'A fasting timer',
    line: 'Start in one tap, and see when you can eat.',
    app: /\bfasting\b|\b1[2-8] ?[:/] ?\d\b/i,
    life: [],
    near: ['water', 'weight'],
    ways: [
      ['Fasting Timer', 'Start in one tap, and see when you can eat.', 'A fasting timer that shows when I can eat'],
      ['16:8 Fasting', 'Sixteen hours off, eight on, every day.', 'A fasting timer set to 16:8'],
      ['Fasting Diary', 'Every fast, and how it felt.', 'A fasting timer that keeps a diary of how each fast felt'],
    ],
  },
  brief: {
    name: 'Morning Brief',
    wish: 'A morning brief',
    line: 'Weather, your day and the news on one page.',
    app: /\b(?:morning|daily|news) (?:brief|briefing|digest)\b/i,
    life: [
      [/\b((?:each|every) morning|what[’']?s going on)\b/i, '*“{w}”: weather, your day and the news on one page.'],
      [/\bthe news\b|\bweather\b|\bin the mornings?\b/i, 'Weather, your day and the news on one page.'],
    ],
    near: ['planner', 'todo'],
    ways: [
      ['Morning Brief', 'Weather, your day and the news on one page.', 'A morning brief with the weather, my day and the news'],
      ['Coat or No Coat', 'The weather hour by hour, then what’s on today.', 'A morning brief that starts with the weather hour by hour'],
      ['News in Two Minutes', 'The top stories, read out loud.', 'A morning brief that reads me the top stories'],
    ],
  },
  golf: {
    name: 'Golf Scorecard',
    wish: 'A golf scorecard',
    line: 'Every hole scored, and what to practise next.',
    app: /\bgolf (?:scorecard|app|tracker|score|log)\b|\bhandicap (?:tracker|calculator|app)\b/i,
    life: [[/\bgolf\b|\bmy handicap\b|\bmy swing\b/i, '*Every hole scored, and what to practise next.']],
    near: ['countdown', 'workouts'],
    ways: [
      ['Golf Scorecard', 'Hole by hole, for up to four of you.', 'A golf scorecard for up to four players'],
      ['Handicap Tracker', 'Your index, worked out from your rounds.', 'A golf app that works out my handicap from my rounds'],
      ['Golf Practice', 'What to work on, from your own rounds.', 'A golf app that tells me what to practise from my rounds'],
    ],
  },
};

// ---------- Under 18 ----------
// Losing weight, calories and fasting are kept from anyone under 18: ADULTS in supabase/functions/make/rules.ts, which the server
// holds every wish and every finished app to, and `adult` in ideas.ts. So nothing here brings them up either (22 December 2026;
// until then "I want to lose 5 kg" brought a teenager a calorie tracker and a weight tracker, and "what's for dinner" a calorie
// tracker third).

/** The age they gave, when they were ever asked: the iPhone app asks everybody, the web link does not. */
export const underAge = (): boolean => ['teen', 'u13'].includes(getSettings().age);

/** What is kept back, and the words that name that very app. Then it is theirs to ask for, and the next step reads it like any
 *  wish. "How many calories should I eat" names no app. */
const KEPT: Partial<Record<ModelId, RegExp>> = {
  calories: /\b(?:calories?|macros?|food) ?(?:tracker|counter|counting app|log|diary|journal|calculator|app)\b|\bapp (?:that|to|for|which) (?:\w+ ){0,3}(?:count|track|log)\w* (?:my |the )?(?:calories|macros)\b/i,
  weight: /\bweight ?(?:tracker|log|chart|app|diary)\b/i,
  fasting: /\bfasting ?(?:timer|tracker|app|log|diary)\b/i,
};
/** What goes in its place among the apps that help with the same trouble. */
const INSTEAD: Partial<Record<ModelId, ModelId>> = { calories: 'meals', weight: 'water', fasting: 'water' };

const SOME = '(?:some |a bit of |a lot of |loads of |about |around |my |your |this |that |the |more |all )*';
const POUNDS = `(?:${NUM} ?(?:kgs?|kilos?|stone|st|lbs?|pounds)|a (?:few )?(?:stone|kgs?|kilos?|pounds)|(?:body |baby |puppy )?(?:weight|fat|flab)|belly|tummy|inches)`;
/** Losing weight or getting thinner, as people put it. Not every "lose": not keys, and not two hours a day on a phone. */
const THINNER = new RegExp(
  [
    `\\b(?:los(?:e|ing|t)|drop(?:ping)?|shed(?:ding)?|get(?:ting)? rid of|burn(?:ing)?(?: off)?) ${SOME}${POUNDS}\\b`,
    `\\bweight loss\\b|\\bbelly fat\\b|\\bflat(?:ter)? (?:stomach|tummy|belly)\\b|\\bdress size\\b|\\bweigh(?:ing)? less\\b`,
    `\\b(?:slim(?:mer|ming)?|skinn(?:y|ier)(?! (?:jeans|latte))|thinner|diets?|dieting)\\b`,
    `\\b(?:be|get|look|feel|being|getting|looking|feeling|i[’']m|become|so|too) (?:so |too |really |a bit |very )*(?:thin|fat|chubby|chunky)\\b`,
    `\\beat(?:ing)? less\\b(?! (?:meat|sugar|salt|junk|rubbish|crisps|chocolate|sweets|takeaways?|out))|\\bfit(?:ting)? into (?:my |a |the )?(?:\\w+ ){0,2}(?:dress|jeans|suit|size)\\b`,
  ].join('|'),
  'i',
);
/** The same, and anything else about their weight, what they eat counted, or going without food. */
const WEIGHT = new RegExp(
  [
    THINNER.source,
    `\\b(?:gain(?:ing|ed)?|put(?:ting)? on) ${SOME}${POUNDS}\\b`,
    `\\b(?:over|under)weight\\b|\\b(?:my|your|body) ?weight\\b|\\bweigh(?:ing)?[ -](?:in|myself|yourself|too much|more)\\b|\\bi weigh\\b`,
    `\\bcalories?\\b|\\bkcals?\\b|\\b(?:my|count\\w*|track\\w*|hit\\w*) (?:my )?macros\\b`,
    `\\bfasting\\b|\\bintermittent fast\\w*|\\b1[2-8]:[4-9]\\b`,
  ].join('|'),
  'i',
);
/** Fasting because of what they believe is nothing to do with their weight. */
const FAITH = /\bramadan\b|\blent\b|\bpassover\b|\byom kippur\b|\bfor (?:my )?(?:faith|religion|church|mosque)\b/i;
const aboutWeight = (t: string): boolean => WEIGHT.test(FAITH.test(t) ? t.replace(/\bfast(?:ing|s)?\b/gi, '') : t);

/** What of their words goes on to the build with a card they tapped: all of it, except when somebody under 18 spoke of their
 *  weight. The gym log they picked is made without a weight to lose in it, and is not turned down for having one. */
export const carried = (said: string, teen: boolean): string => (teen && aboutWeight(said) ? '' : said);

/** Not shown to somebody under 18, whoever wrote it: an app that is kept from them, unless they named that very app, and
 *  anything at all about losing weight. */
function keptBack(i: Idea, said: string): boolean {
  const words = `${i.name}\n${i.line}\n${i.wish}`;
  if (THINNER.test(words)) return true;
  const named = Object.values(KEPT).some((re) => re.test(said)) || theirApp(said).some((x) => KEPT[x.id]);
  return !named && ((!!i.model && !!KEPT[i.model]) || aboutWeight(words));
}

/** Fills {gaps}; the first of the choices (split by a bar) with nothing missing. */
function fill(t: string, b: Bits & { w?: string }): string {
  for (const one of t.split('|')) {
    let ok = true;
    const s = one.replace(/\{(\w+)\}/g, (_, k: string) => {
      const v = b[k as keyof Bits];
      if (!v) ok = false;
      return v || '';
    });
    if (ok) return cap(s.trim());
  }
  return '';
}
/** Their words as they go back on a card: in small letters, but March and French keep their capital. */
const PROPER = new RegExp(`\\b(?:i|${MONTH.slice(3, -1)}|${TONGUE}|gcse|christmas)\\b`, 'gi');
const tidyW = (s: string): string =>
  s
    .replace(/\s+/g, ' ')
    .replace(/[\s,.;:!?-]+$/, '')
    .trim()
    .toLowerCase()
    .replace(PROPER, (x) => (x === 'gcse' ? 'GCSE' : cap(x)));

/** An app somebody else makes, named in what they said ("something like it, but free"): which of ours does that job, and where
 *  in the words. The names are the ones the app keeps already (MODEL_COPIES). One that is also a plain word ("Calm") counts
 *  only with its capital, after a word that points at an app. */
const EVERYDAY = new Set('zero window fable emma snoop homey forest flora calm balance streaks mob paprika flo clue stardust structured calendars things sprout adapt loot plum rise pillow strong liftoff bobby orbit days vocabulary bring countdown baby pregnancy'.split(' '));
let theirs: { id: ModelId; re: RegExp }[] | null = null;
function theirApp(t: string): { id: ModelId; at: number }[] {
  theirs ||= MODEL_IDS.flatMap((id) =>
    (MODEL_COPIES[id] || []).map((n) => {
      const name = n.split(/\s[-–:]\s|:\s/)[0].replace(/[^\w' .]+$/, '').trim();
      const re = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/ /g, ' ?').replace(/([a-z])([A-Z])/g, '$1 ?$2');
      return { id, re: EVERYDAY.has(name.toLowerCase()) ? new RegExp(`\\b(?:like|use|used|using|called|than|have|had|on|of) ${re}\\b`) : new RegExp(`\\b${re}\\b`, 'i') };
    }),
  );
  return theirs.map((x) => ({ id: x.id, at: t.search(x.re) })).filter((x) => x.at >= 0);
}
/** What people do on their phones all day: said back to them as they said it, but never with a company's name in it. */
const COMPANY = /\b(?:tiktok|instagram|insta|snapchat|facebook|youtube|twitter|reddit|netflix|spotify|whatsapp|disney)\b/i;

/** Whether what they said has another company's name in it: then it is not printed back at them. */
export const namesCompany = (said: string): boolean => COMPANY.test(said) || theirApp(said).length > 0;

/** Somebody is talking about something none of the ready-made apps are for, when only a stray word matched. */
const ELSEWHERE = /\b(?:cat|dog|puppy|kitten|pets?|hamster|rabbit|horse|vet|plants?|garden\w*|allotment|car|van|motorbike|guitar|piano|drums|vinyl|sourdough|knitting|crochet|chess|fishing|aquarium|game|games)\b/i;

/** Three apps for what they said, worked out on the phone. Null when nothing here fits: their own words are the wish. `teen` is
 *  somebody under 18. */
export function threeHere(said: string, video?: ModelId, teen = false): Three | null {
  const t = said.replace(/['‘]/g, '’').replace(/\s+/g, ' ').trim();
  if (!t) return null;
  const b = bitsOf(t);
  if (teen) delete b.goal; // a number of kilos: never said back to them
  const kept = (id: ModelId): boolean => teen && !!KEPT[id];
  const near = (id: ModelId): readonly ModelId[] => KINDS[id].near.map((k) => (kept(k) && INSTEAD[k]) || k);
  const first = video && !kept(video) ? video : undefined;
  const nm: Bits = { ...b, ...(b.pot ? { pot: title(b.pot) } : {}), ...(b.event ? { event: title(b.event) } : {}), ...(b.far ? { far: title(b.far) } : {}) }; // for names
  const goal: Bits = { ...b, ...(b.goal ? { goal: `To ${b.goal}` } : {}) };

  // They named one: that app, three ways.
  const named = [...MODEL_IDS.map((id) => ({ id, at: t.search((teen && KEPT[id]) || KINDS[id].app) })).filter((x) => x.at >= 0), ...theirApp(t)].sort((x, y) => x.at - y.at);
  if (named.length) {
    const id = named[0].id;
    // Something they told us goes in front of the first line: the goal, the date or the money.
    const lead = b.goal && ['calories', 'weight', 'workouts', 'running'].includes(id) ? `To ${b.goal}: ` : b.when && !/^for /i.test(b.when) ? `${cap(b.when)}: ` : b.money && ['budget', 'savings'].includes(id) ? `${b.money}: ` : '';
    return {
      mode: 'app',
      ideas: KINDS[id].ways.map(([n, l, w], i) => {
        const led = lead + l.charAt(0).toLowerCase() + l.slice(1);
        return { model: id, name: fill(n, nm), line: i === 0 && lead && led.length <= LINE_MAX ? led : l, wish: fill(w, b) };
      }),
    };
  }

  // They told us about their life: the apps whose words are in it, surest and earliest first.
  const hits = MODEL_IDS.filter((id) => !kept(id)).map((id) => {
    let score = 0;
    let at = 1e9;
    let line = '';
    let best = 0;
    for (const [re, l] of KINDS[id].life) {
      const m = re.exec(t);
      if (!m) continue;
      const sure = l.startsWith('*') ? 2 : 1;
      score += sure;
      at = Math.min(at, m.index);
      if (sure <= best) continue;
      const w = tidyW(m[1] || m[0]);
      const said1 = fill(l.replace(/^\*/, ''), { ...goal, w: COMPANY.test(w) || theirApp(w).length ? undefined : w });
      if (said1 && said1.length <= LINE_MAX) {
        best = sure;
        line = said1;
      }
    }
    return { id, score, at, line };
  }).filter((h) => h.score > 0);
  // Under 18 and about their weight: something to do, something to eat, and water, or sleep when they are tired. Not a number.
  const slim = teen && aboutWeight(t) && !ELSEWHERE.test(t);
  if (!hits.length && !slim) return first ? { mode: 'app', ideas: KINDS[first].ways.map(([n, l, w]) => ({ model: first, name: fill(n, nm), line: l, wish: fill(w, b) })) } : null;
  hits.sort((x, y) => y.score - x.score || x.at - y.at);
  if (!slim && hits[0].score < 2 && ELSEWHERE.test(t)) return null;
  const wanted = slim ? (['workouts', 'meals', hits.some((h) => h.id === 'sleep') ? 'sleep' : 'water'] as ModelId[]) : hits.map((h) => h.id);
  // A stranger is never met with these first: they come second. Periods are the exception, when periods are what they talked about.
  if (LATER.includes(wanted[0]) && !(wanted[0] === 'periods' && hits[0].score > 1)) wanted.splice(0, 2, wanted[1] || near(wanted[0])[0], wanted[0]);
  // Sent here by a video: its app leads when their words fit it, and is still one of the three when they do not.
  if (first && !slim) wanted.splice(wanted.includes(first) ? 0 : Math.min(2, wanted.length), 0, first);
  const order = [...wanted.slice(0, 3), ...near(wanted[0]), ...wanted.slice(3), ...TOP_TEN.map((e) => e.key.replace(/^kit-/, '') as ModelId).filter((k) => MODEL_IDS.includes(k) && !LATER.includes(k) && !kept(k))];
  const ideas = [...new Set(order)].slice(0, 3).map((id): Idea => {
    const k = KINDS[id];
    const line = hits.find((h) => h.id === id)?.line || (slim && id === 'workouts' ? 'Workouts for the gym or at home, ready to follow.' : k.line);
    return { model: id, name: fill(k.name, nm), line, wish: `${fill(k.wish, b)}. ${cap(line.replace(/^“[^”]*”: ?/, ''))}` };
  });
  return { mode: 'life', ideas };
}

// ---------- Suggestions from the AI ----------

const NOTES = /[\u2013\u2014]/g; // long dashes: never in our words
const plain = (v: unknown, max: number): string => {
  if (typeof v !== 'string') return '';
  const s = v.replace(/<[^>]*>/g, '').replace(NOTES, ', ').replace(/!+/g, '.').replace(/\s+/g, ' ').replace(/ ,/g, ',').trim();
  return s.length <= max ? s : '';
};

/**
 * Reads the server's answer, trusting nothing: three apps, each with a short name, a line that fits its card, and what to
 * ask for. One that is broken, too long or a repeat is dropped, and the phone's own suggestions fill its place.
 */
export function readThree(text: string, said: string, first?: ModelId, teen = false): Three | 'care' | 'no' | null {
  let j: { no?: unknown; care?: unknown; mode?: unknown; apps?: unknown };
  try {
    j = JSON.parse(text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1));
  } catch {
    return null;
  }
  if (!j || typeof j !== 'object') return null;
  if (j.no === true) return j.care === true ? 'care' : 'no';
  const mode = j.mode === 'app' ? 'app' : 'life';
  const ideas: Idea[] = [];
  const taken = (i: Idea) => ideas.some((o) => o.name.toLowerCase() === i.name.toLowerCase() || (mode === 'life' && !!i.model && o.model === i.model));
  for (const a of Array.isArray(j.apps) ? j.apps.slice(0, 5) : []) {
    const o = (a || {}) as Record<string, unknown>;
    const model = MODEL_IDS.includes(o.model as ModelId) ? (o.model as ModelId) : '';
    const idea: Idea = { model, name: plain(o.name, NAME_MAX), line: plain(o.line, LINE_MAX), wish: plain(o.wish, 220) };
    if (idea.name.length < 2 || idea.line.length < 8 || idea.wish.length < 6 || taken(idea) || (teen && keptBack(idea, said))) continue;
    ideas.push(idea);
    if (ideas.length === 3) break;
  }
  if (!ideas.length) return null;
  if (LATER.includes(ideas[0].model) && !KINDS[ideas[0].model as ModelId].app.test(said) && !KINDS[ideas[0].model as ModelId].life.some(([re, l]) => l.startsWith('*') && re.test(said)) && ideas.length > 1) ideas.push(ideas.shift() as Idea);
  for (const i of threeHere(said, first, teen)?.ideas || []) if (ideas.length < 3 && !taken(i)) ideas.push(i);
  return ideas.length === 3 ? { mode, ideas } : null;
}

export type Asked = { ok: true; three: Three; by: 'ai' | 'phone' } | { ok: false; why: 'consent' | 'care' | 'no' | 'none' | 'stopped' };

/**
 * Three apps for what they said. One small question to the AI (see the report for the server's half: until it exists the
 * server answers "bad_request" at once), and the phone's own suggestions if it is slow, down, over its limit or odd.
 * `day` is true when they were asked about their day; `not` holds the names they have just turned down.
 */
export async function askForThree(said: string, o: { day?: boolean; not?: string[]; first?: ModelId; signal?: AbortSignal } = {}): Promise<Asked> {
  if (needsCare(said)) return { ok: false, why: 'care' };
  const teen = underAge();
  const first = o.first && !(teen && KEPT[o.first]) ? o.first : undefined;
  // Asked here first, so the clock below starts when the words leave, not while they are reading the question.
  if (!(await agreeToAi())) return { ok: false, why: 'consent' };
  const ctl = new AbortController();
  const stop = () => ctl.abort();
  o.signal?.addEventListener('abort', stop);
  const late = window.setTimeout(stop, 6000);
  try {
    const sent = await send({ kind: 'suggest', said: said.slice(0, SAID_MAX), day: o.day === true, not: (o.not || []).slice(0, 6), first: first || '' }, () => undefined, ctl.signal);
    if (o.signal?.aborted) return { ok: false, why: 'stopped' };
    if (!sent.ok && sent.why === 'consent') return { ok: false, why: 'consent' };
    const got = sent.ok ? readThree(sent.text, said, first, teen) : null;
    if (got === 'care' || got === 'no') return { ok: false, why: got };
    if (got) return { ok: true, three: got, by: 'ai' };
  } finally {
    window.clearTimeout(late);
    o.signal?.removeEventListener('abort', stop);
  }
  const here = threeHere(said, first, teen);
  const fresh = here && !(o.not || []).length ? here : null; // the phone would only say the same three again
  return fresh ? { ok: true, three: fresh, by: 'phone' } : { ok: false, why: 'none' };
}
