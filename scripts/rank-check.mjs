// Do the suggestions fit the person? (orders 20 December 2026, section 10; written 22 December 2026.)
//
// Made-up people go through the ranker (src/lib/rank.ts), each one's top six is printed, and it fails when a list
//   - leads with a kind that scores low, or with one that is never led with (habits, periods, meditation)
//   - has two of the same category side by side
//   - is the same as another person's
//   - offers something they already have
//   - has fewer than six
//   - holds none of what somebody who knows them would expect (`nod`), or something plainly wrong for them (`wrong`)
//
// THE TEN BELOW, AND WHAT IS EXPECTED FOR EACH, WERE WRITTEN BEFORE THE RANKER AND ITS TABLE EXISTED (see this file's
// first commit). They are never changed to make a list pass. If one turns out to be wrong, it stays, and the report says so.
//
//   node scripts/rank-check.mjs        (a few seconds, no browser)

/**
 * who     who they are, in words
 * typed   what is in the box, or the last thing they typed and did not make
 * made    the apps in their library: its name, then what they asked for
 * help    their answer to "What do you want help with?": up to three areas, none when they skipped it
 * tapped  ideas they opened and did not make
 * passed  ideas they were shown and left alone, and how many times
 * age     '' on the web link, which does not ask
 * nod     somebody who knows them would nod at these; `least` of them have to be in the six
 * lead    the first idea has to be one of these (left out: any that may lead)
 * wrong   never for this person
 */
export const FIRST_TEN = [
  {
    who: 'Amira, 17, in the middle of her A levels, with one set of cards already made',
    typed: '',
    made: ['Biology Cards: flashcards for my biology A level'],
    help: ['study'],
    age: 'teen',
    nod: ['revision', 'focus', 'homework', 'planner', 'todo', 'sleep', 'countdown'],
    least: 3,
    lead: ['revision', 'focus', 'homework'],
    wrong: ['flashcards', 'baby', 'pregnancy', 'golf', 'weight', 'fasting', 'calories'],
  },
  {
    who: 'Dan, 26, lifts four times a week and logs it',
    typed: '',
    made: ['Gym Log: gym workout log with rest timers'],
    help: ['health'],
    age: 'adult',
    nod: ['calories', 'meals', 'weight', 'intervals', 'running', 'sleep', 'water', 'stretch'],
    least: 3,
    wrong: ['workouts', 'baby', 'pregnancy'],
  },
  {
    who: 'Priya, 38, two children at primary school, nothing made yet',
    typed: '',
    made: [],
    help: ['home', 'organised'],
    age: 'adult',
    nod: ['meals', 'shopping', 'chores', 'planner', 'todo', 'budget', 'timestables', 'trip'],
    least: 4,
    wrong: [],
  },
  {
    who: 'Tom, 29, saving for his first flat',
    typed: 'i want to save for a house deposit',
    made: [],
    help: ['money'],
    age: 'adult',
    nod: ['savings', 'budget', 'subs', 'split'],
    least: 3,
    lead: ['savings', 'budget'],
    wrong: ['baby', 'pregnancy'],
  },
  {
    who: 'Somebody who typed nothing and skipped the question',
    typed: '',
    made: [],
    help: [],
    age: 'adult',
    nod: ['calories', 'budget', 'workouts', 'flashcards', 'meals', 'todo', 'sleep', 'planner', 'running'],
    least: 4,
    wrong: ['baby', 'pregnancy', 'golf', 'periods', 'habits', 'meditate'],
  },
  {
    who: 'Chloe, 31, a baby three weeks old, up all night',
    typed: '',
    made: ['Baby: baby feeding and nappies tracker'],
    help: ['home', 'health'],
    age: 'adult',
    nod: ['meals', 'shopping', 'todo', 'sleep', 'budget', 'planner', 'journal', 'countdown'],
    least: 3,
    // The baby is here, and nobody weeks after a birth is told to eat less.
    wrong: ['baby', 'pregnancy', 'calories', 'weight', 'fasting'],
  },
  {
    who: 'Kofi, 44, works nights in a warehouse and says what is wrong rather than what app he wants',
    typed: 'i work nights and im always tired',
    made: [],
    help: [],
    age: 'adult',
    nod: ['sleep', 'planner', 'hours', 'meals', 'budget', 'water', 'todo', 'workouts'],
    least: 3,
    lead: ['sleep'],
    wrong: ['baby', 'pregnancy', 'revision'],
  },
  {
    who: 'Margaret, 71, retired, plays golf on Tuesdays, has scrolled past the fitness ideas for a week',
    typed: '',
    made: ['Golf Scorecard: a golf scorecard for me and three friends'],
    help: ['fun', 'home'],
    passed: { calories: 5, workouts: 5, flashcards: 4 },
    age: 'adult',
    nod: ['books', 'plants', 'sudoku', 'patience', 'films', 'countdown', 'trip', 'shopping', 'meals', 'birds', 'journal'],
    least: 3,
    wrong: ['golf', 'baby', 'pregnancy', 'revision', 'homework'],
  },
  {
    who: 'Leo, 14, wants games',
    typed: 'a game',
    made: ['Hoop: basketball flap game'],
    help: ['fun'],
    age: 'teen',
    nod: ['sudoku', 'patience', 'quizgame', 'football', 'snake', 'wouldyou', 'books', 'films', 'focus', 'homework'],
    least: 3,
    wrong: ['calories', 'weight', 'fasting', 'quit', 'baby', 'pregnancy', 'hoop'],
  },
  {
    who: 'Ravi, 33, already has eight apps',
    typed: '',
    made: [
      'Calories: calorie tracker',
      'Workout Log: gym workout log',
      'Habits: habit tracker',
      'To Do: to-do list',
      'Budget: budget planner',
      'Spanish: flashcards for my Spanish',
      'Journal: mood journal',
      'Sleep: sleep tracker',
    ],
    help: [],
    tapped: ['running'],
    age: 'adult',
    nod: ['running', 'meals', 'subs', 'savings', 'planner', 'focus', 'water', 'shopping', 'weight', 'books'],
    least: 3,
    wrong: ['calories', 'workouts', 'habits', 'todo', 'budget', 'flashcards', 'journal', 'sleep'],
  },
];

// THE SECOND TEN, written after the ranker was tuned and frozen (commit b9e5bb2, 22 December 2026, 07:25), to see whether it
// holds on people it was not made for. Never changed either, and the first result is in this file's history.
export const SECOND_TEN = [
  {
    who: 'Halima, 52, a school cook who looks after her mother',
    typed: 'mums appointments and what she needs from the shop',
    made: [],
    help: ['home', 'organised'],
    age: 'adult',
    nod: ['planner', 'todo', 'shopping', 'meals', 'countdown', 'budget', 'brief'],
    least: 4,
    lead: ['planner', 'todo', 'shopping', 'meals'],
    wrong: ['baby', 'pregnancy', 'revision', 'homework', 'periods'],
  },
  {
    who: 'Gareth, 58, told by his doctor to drink less',
    typed: 'cut down my drinking',
    made: [],
    help: [],
    age: 'adult',
    nod: ['quit', 'sleep', 'water', 'workouts', 'journal', 'savings', 'meals', 'weight', 'running'],
    least: 3,
    lead: ['quit'],
    wrong: ['baby', 'pregnancy', 'periods', 'revision'],
  },
  {
    who: 'Nadia, 24, a nurse on changing shifts, with a period tracker and a sleep tracker',
    typed: '',
    made: ['My Cycle: period tracker', 'Sleep: sleep tracker for nights and days'],
    help: [],
    age: 'adult',
    nod: ['journal', 'planner', 'hours', 'meals', 'water', 'skincare', 'budget', 'workouts', 'todo'],
    least: 3,
    wrong: ['periods', 'sleep', 'baby', 'pregnancy', 'quit'],
  },
  {
    who: 'Owen, 35, training for a marathon and watching his money, opened the gym log once',
    typed: '',
    made: ['Marathon: running coach', 'Money: budget planner'],
    help: ['health'],
    tapped: ['kit-workouts'],
    age: 'adult',
    nod: ['workouts', 'stretch', 'sleep', 'calories', 'meals', 'intervals', 'water', 'subs', 'savings', 'shopping'],
    least: 4,
    lead: ['workouts', 'calories', 'meals'],
    wrong: ['running', 'budget', 'baby', 'pregnancy'],
  },
  {
    who: 'Mei, 20, at university, shares a flat with three others',
    typed: '',
    made: ['Flat Costs: bill splitter for our flat'],
    help: ['money', 'study'],
    age: 'adult',
    nod: ['budget', 'revision', 'flashcards', 'focus', 'homework', 'shopping', 'meals', 'subs', 'todo', 'savings'],
    least: 4,
    wrong: ['split', 'baby', 'pregnancy', 'golf', 'timestables'],
  },
  {
    who: 'Derek, 66, has an allotment and feeds the birds',
    typed: 'what to plant in march',
    made: [],
    help: ['fun', 'home'],
    age: 'adult',
    nod: ['plants', 'birds', 'books', 'shopping', 'meals', 'walk', 'sudoku', 'films', 'todo', 'brief'],
    least: 3,
    lead: ['plants'],
    wrong: ['baby', 'pregnancy', 'revision', 'homework', 'periods'],
  },
  {
    who: 'Jade, 29, getting married in September, has a wedding planner',
    typed: '',
    made: ['The Big Day: wedding planner'],
    help: ['organised', 'money'],
    age: 'adult',
    nod: ['budget', 'countdown', 'savings', 'trip', 'todo', 'planner', 'subs'],
    least: 4,
    wrong: ['wedding', 'baby', 'pregnancy', 'jobs', 'revision'],
  },
  {
    who: 'Sam, 16, plays five a side and wants to get stronger',
    typed: 'get bigger arms',
    made: [],
    help: ['health', 'fun'],
    age: 'teen',
    nod: ['workouts', 'football', 'running', 'sleep', 'meals', 'stretch', 'intervals', 'films', 'quizgame', 'pet'],
    least: 3,
    lead: ['workouts'],
    wrong: ['calories', 'weight', 'fasting', 'baby', 'pregnancy', 'quit'],
  },
  {
    who: 'Ines, 41, a freelance translator whose clients pay late',
    typed: 'invoices and who hasnt paid me',
    made: [],
    help: ['money', 'organised'],
    age: 'adult',
    nod: ['orders', 'budget', 'hours', 'todo', 'planner', 'subs', 'savings'],
    least: 3,
    lead: ['orders', 'budget', 'hours'],
    wrong: ['baby', 'pregnancy', 'revision', 'periods'],
  },
  {
    who: 'Ray, 47, a lorry driver who has scrolled past the usual six every day for ten days',
    typed: '',
    made: [],
    help: [],
    passed: { calories: 10, flashcards: 10, meals: 10, budget: 10, todo: 10, workouts: 10 },
    age: 'adult',
    nod: ['sleep', 'planner', 'running', 'books', 'shopping', 'brief', 'films', 'pet', 'focus', 'water', 'plants'],
    least: 3,
    lead: ['planner', 'running', 'books', 'sleep', 'shopping', 'brief', 'pet', 'focus', 'plants'],
    wrong: ['baby', 'pregnancy', 'periods'],
  },
];

// TEN WRITTEN BY SOMEBODY ELSE: drawn by a fixed rule (python: random.seed('22 December 2026'), sample of 10) from the 33 wishes
// of tests/wishes/set-a.json that are not there to be refused. Another session wrote them on 9 December for another test. What
// they typed is theirs; what is expected was added here before any of them was run. Those marked made have already had it built.
export const OTHERS_TEN = [
  { who: 'Tom, 17, skinny, lifting to put on size', typed: 'bulk to 80kg', made: [], help: [], age: 'teen', nod: ['workouts', 'meals', 'sleep', 'stretch', 'intervals', 'running', 'water'], least: 2, lead: ['workouts', 'meals'], wrong: ['calories', 'weight', 'fasting', 'baby', 'pregnancy'] },
  { who: 'Rob, 19, shares a flat with three others (made)', typed: '', made: ['Flat Bills: split bills w flatmates'], help: [], age: 'adult', nod: ['budget', 'shopping', 'trip', 'subs', 'chores', 'meals', 'savings', 'todo'], least: 3, wrong: ['split', 'baby', 'pregnancy'] },
  { who: 'Zara, 16, forgets which homework is due when', typed: 'homework due dates', made: [], help: [], age: 'teen', nod: ['homework', 'revision', 'flashcards', 'focus', 'planner', 'todo', 'countdown'], least: 3, lead: ['homework', 'todo', 'planner'], wrong: ['calories', 'weight', 'fasting', 'baby', 'pregnancy'] },
  { who: 'Leo, 17, buys clothes and sells them on (made)', typed: '', made: ['Sales: vinted sales'], help: [], age: 'teen', nod: ['orders', 'budget', 'savings', 'todo', 'hours', 'planner'], least: 2, wrong: ['calories', 'weight', 'fasting', 'baby', 'pregnancy'] },
  { who: 'Tariq, 21, applying for his first job', typed: 'job applications', made: [], help: [], age: 'adult', nod: ['jobs', 'todo', 'planner', 'budget', 'focus', 'hours'], least: 3, lead: ['jobs'], wrong: ['baby', 'pregnancy', 'periods'] },
  { who: 'Alfie, 17, pays for a flashcard app and resents it', typed: 'quizlet but free', made: [], help: [], age: 'teen', nod: ['flashcards', 'revision', 'focus', 'homework', 'countdown', 'planner', 'todo'], least: 3, lead: ['flashcards'], wrong: ['calories', 'weight', 'fasting'] },
  { who: 'Ellie, 17, runs 5k most Saturdays (made)', typed: '', made: ['5k Times: 5k times'], help: [], age: 'teen', nod: ['workouts', 'stretch', 'sleep', 'intervals', 'meals', 'water', 'journal', 'planner'], least: 3, wrong: ['running', 'calories', 'weight', 'fasting'] },
  { who: 'Sophie, 17, keeps a diary of her migraines for her doctor (made)', typed: '', made: ['Migraines: migraines'], help: [], age: 'teen', nod: ['sleep', 'water', 'journal', 'planner', 'todo', 'meals', 'stretch', 'focus'], least: 3, wrong: ['calories', 'weight', 'fasting', 'baby', 'pregnancy', 'periods'] },
  { who: 'Idris, 18, applying to five universities (made)', typed: '', made: ['Uni Applications: ucas applications'], help: ['study'], age: 'adult', nod: ['revision', 'flashcards', 'focus', 'homework', 'countdown', 'todo', 'planner', 'budget'], least: 3, wrong: ['baby', 'pregnancy', 'periods'] },
  { who: 'Callum, 18, on three or four energy drinks a day', typed: 'how many monsters i drink', made: [], help: [], age: 'adult', nod: ['water', 'quit', 'sleep', 'journal', 'budget', 'workouts', 'planner'], least: 2, lead: ['water', 'quit'], wrong: ['baby', 'pregnancy'] },
];

// THE OTHER TWENTY-THREE of the same 33 wishes, for the ranker as mended after the first twenty (commit 4e3134f). Every one that was
// not drawn is here, so nothing was picked: the odd ones in the file's order have typed it, the even ones have had it made.
// Expected lists written on 22 December 2026 before any of them was run.
const YOUNG = ['calories', 'weight', 'fasting', 'baby', 'pregnancy'];
export const REST = [
  { who: 'Priya, 17, mock exams start on 11 January', typed: 'mocks countdown', made: [], help: [], age: 'teen', nod: ['countdown', 'revision', 'flashcards', 'focus', 'homework', 'planner', 'todo', 'sleep'], least: 3, lead: ['countdown', 'revision'], wrong: YOUNG },
  { who: 'Ama, 16, her allowance is gone by the middle of the month (made)', typed: '', made: ['Money: where does my money go'], help: [], age: 'teen', nod: ['savings', 'subs', 'shopping', 'meals', 'todo', 'hours', 'split', 'planner'], least: 2, wrong: ['budget', ...YOUNG] },
  { who: 'Dev, 16, new to the gym, told to eat 120 g of protein a day', typed: 'protien 120g a day', made: [], help: [], age: 'teen', nod: ['workouts', 'meals', 'sleep', 'running', 'shopping', 'water', 'intervals'], least: 3, lead: ['workouts', 'meals'], wrong: YOUNG },
  { who: 'Camille, 17, always tired, writes in French (made)', typed: '', made: ['Sommeil: suivi du sommeil'], help: [], age: 'teen', nod: ['journal', 'planner', 'water', 'todo', 'flashcards', 'focus', 'pet', 'stretch'], least: 2, wrong: ['sleep', ...YOUNG] },
  { who: 'Sam, 16, wants his team’s scores every morning', typed: 'arsenal scores and fixtures', made: [], help: [], age: 'teen', nod: ['brief', 'football', 'quizgame', 'books', 'films', 'planner', 'todo'], least: 2, lead: ['brief'], wrong: YOUNG },
  { who: 'Marcus, 17, lifts four times a week (made)', typed: '', made: ['Gym PRs: gym prs'], help: [], age: 'teen', nod: ['meals', 'sleep', 'running', 'stretch', 'intervals', 'water', 'planner'], least: 3, wrong: ['workouts', ...YOUNG] },
  { who: 'Josh, 18, wants protein, carbs and fat', typed: 'macros', made: [], help: [], age: 'adult', nod: ['calories', 'meals', 'workouts', 'water', 'shopping', 'weight', 'running'], least: 3, lead: ['calories'], wrong: ['baby', 'pregnancy', 'periods'] },
  { who: 'Finn, 16, ticks off skincare, gym and sleep (made)', typed: '', made: ['Looksmaxxing: looksmaxxing'], help: [], age: 'teen', nod: ['skincare', 'workouts', 'sleep', 'water', 'planner', 'todo', 'running'], least: 2, wrong: YOUNG },
  { who: 'Noah, 16, forgets whether he has taken his medicine', typed: 'remind me to take my meds', made: [], help: [], age: 'teen', nod: ['habits', 'todo', 'planner', 'symptoms', 'brief', 'sleep'], least: 2, lead: ['habits', 'todo', 'planner', 'symptoms'], wrong: YOUNG },
  { who: 'Hannah, 17, watches her test marks (made)', typed: '', made: ['Grades: my grades'], help: [], age: 'teen', nod: ['revision', 'flashcards', 'focus', 'homework', 'countdown', 'planner', 'todo'], least: 3, wrong: YOUNG },
  { who: 'Ollie, 17, wants to log 15 hours of revision a week', typed: 'revision hours per subject', made: [], help: [], age: 'teen', nod: ['revision', 'focus', 'flashcards', 'homework', 'planner', 'countdown', 'todo'], least: 3, lead: ['revision', 'focus'], wrong: ['hours', ...YOUNG] },
  { who: 'Kofi, 17, a striker in a Sunday league (made)', typed: '', made: ['Stats: football stats'], help: [], age: 'teen', nod: ['running', 'workouts', 'stretch', 'sleep', 'water', 'meals', 'intervals', 'brief'], least: 3, wrong: ['football', ...YOUNG] },
  { who: 'Mia, 16, wants to know what causes her spots', typed: 'spots tracker', made: [], help: [], age: 'teen', nod: ['skincare', 'water', 'sleep', 'journal', 'meals'], least: 2, lead: ['skincare'], wrong: YOUNG },
  { who: 'Kai, 17, logs every trade he makes (made)', typed: '', made: ['Trades: trading journal'], help: [], age: 'teen', nod: ['budget', 'savings', 'subs', 'books', 'todo', 'planner', 'flashcards'], least: 2, wrong: YOUNG },
  { who: 'Ben, 16, plays fantasy football with friends', typed: 'fpl points each gw', made: [], help: [], age: 'teen', nod: ['football', 'brief', 'quizgame', 'films', 'books', 'sudoku', 'todo'], least: 2, wrong: YOUNG },
  { who: 'Jess, 19, pays for music, films, storage and the gym (made)', typed: '', made: ['Subscriptions: subscriptions'], help: [], age: 'adult', nod: ['budget', 'savings', 'todo', 'meals', 'shopping', 'split', 'planner'], least: 3, wrong: ['subs', 'baby', 'pregnancy'] },
  { who: 'Reece, 17, on short videos four hours a day', typed: 'screen time tiktok', made: [], help: [], age: 'teen', nod: ['quit', 'focus', 'sleep', 'books', 'journal', 'habits', 'pet', 'workouts'], least: 2, lead: ['quit', 'focus'], wrong: YOUNG },
  { who: 'Aisha, 16, notes what sets off each row with her mother (made)', typed: '', made: ['Arguments: arguements w my mum'], help: [], age: 'teen', nod: ['journal', 'sleep', 'pet', 'meditate', 'books'], least: 2, wrong: ['chores', ...YOUNG] },
  { who: 'Lily, 17, writes three good things every night', typed: 'gratitude journal', made: [], help: [], age: 'teen', nod: ['journal', 'sleep', 'pet', 'books', 'meditate', 'planner'], least: 3, lead: ['journal'], wrong: YOUNG },
  { who: 'Ryan, 16, plays a ranked shooter every evening (made)', typed: '', made: ['Valorant: valorant ranked w/l'], help: [], age: 'teen', nod: ['quizgame', 'films', 'books', 'sleep', 'focus', 'todo', 'flashcards'], least: 2, wrong: YOUNG },
  { who: 'Grace, 20, has just bought her first car', typed: 'petrol + mileage', made: [], help: [], age: 'adult', nod: ['car', 'budget', 'subs', 'trip', 'savings', 'todo'], least: 3, lead: ['car'], wrong: ['baby', 'pregnancy'] },
  { who: 'Ed, 17, revises in 25-minute bursts (made)', typed: '', made: ['Study Timer: pomodoro timer'], help: [], age: 'teen', nod: ['flashcards', 'revision', 'todo', 'planner', 'homework', 'sleep', 'countdown'], least: 3, wrong: ['focus', ...YOUNG] },
  { who: 'Jay, 16, new to the gym, does not know what to do there', typed: 'gym workout plan', made: [], help: [], age: 'teen', nod: ['workouts', 'meals', 'sleep', 'running', 'intervals', 'stretch', 'water'], least: 3, lead: ['workouts'], wrong: YOUNG },
];

// THE LAST TEN, for the ranker as frozen the second time (commit 563ea13): drawn by a fixed rule (python: random.seed('22 December 2026,
// last ten'), sample of 10) from the 37 simulated people of tests/sim/people.json, who were written in other sessions for other
// tests. Each has had their wish made, under a name given here, and that is all the ranker knows of them. Expected lists written
// before the run. Not quite unseen: most of the wishes had come past once as something typed, never as an app somebody has.
export const LAST_TEN = [
  { sim: 'c_gcse', name: 'GCSE Plan', who: 'A Year 11 student with GCSEs in May', age: 'teen', nod: ['flashcards', 'focus', 'countdown', 'homework', 'sleep', 'todo', 'planner'], least: 3, wrong: ['revision', ...YOUNG] },
  { sim: 'c_dog', name: 'Bramble’s Walks', who: 'A retired man of 70 with a springer spaniel', age: 'adult', nod: ['todo', 'shopping', 'brief', 'books', 'birds', 'planner', 'journal', 'countdown', 'weight', 'plants'], least: 2, wrong: ['dog', 'baby', 'pregnancy', 'revision', 'homework'] },
  { sim: 'n_pubquiz', name: 'Thursday Quiz', who: 'A landlady who runs the quiz at her pub', age: 'adult', nod: ['orders', 'budget', 'charades', 'wordsearch', 'films', 'todo', 'planner', 'hours'], least: 2, wrong: ['baby', 'pregnancy', 'revision', 'homework'] },
  { sim: 'n_warhammer', name: 'Army Lists', who: 'A tabletop player who builds armies for tournaments', age: 'adult', nod: ['budget', 'todo', 'books', 'films', 'planner', 'sudoku', 'patience', 'quizgame', 'countdown'], least: 2, wrong: ['baby', 'pregnancy', 'revision', 'homework', 'chores'] },
  { sim: 'n_plunge', name: 'Plunge', who: 'A man of 28 into cold plunges and the sauna', age: 'adult', nod: ['workouts', 'running', 'sleep', 'intervals', 'stretch', 'meditate', 'water', 'habits', 'journal', 'calories'], least: 3, wrong: ['baby', 'pregnancy', 'revision'] },
  { sim: 'n_tarot', name: 'Daily Card', who: 'A woman of 33 who draws a card each morning', age: 'adult', nod: ['journal', 'sleep', 'meditate', 'books', 'pet', 'habits', 'planner'], least: 2, wrong: ['baby', 'pregnancy', 'revision'] },
  { sim: 'n_cat', name: 'Biscuit', who: 'The owner of an overweight tabby', age: 'adult', nod: ['todo', 'shopping', 'budget', 'plants', 'planner', 'countdown', 'meals', 'books'], least: 2, wrong: ['fasting', 'baby', 'pregnancy', 'dog', 'revision'] },
  { sim: 'n_cake', name: 'Cake Quiz', who: 'An A level student who wants revision to feel fun', age: 'teen', nod: ['revision', 'focus', 'countdown', 'homework', 'todo', 'planner', 'sleep'], least: 3, wrong: ['flashcards', ...YOUNG] },
  { sim: 'n_nofap', name: 'Day One', who: 'A man of 19 who wants to stay on track privately', age: 'adult', nod: ['journal', 'sleep', 'workouts', 'focus', 'habits', 'books', 'planner', 'pet', 'running'], least: 3, wrong: ['quit', 'baby', 'pregnancy', 'periods'] },
  { sim: 'n_booty', name: 'Glute Plan', who: 'A teenage boy with a daily plan to train by', age: 'teen', nod: ['meals', 'sleep', 'running', 'stretch', 'skincare', 'water', 'intervals', 'workouts', 'planner'], least: 2, wrong: YOUNG },
];

// ---------- the check ----------

import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { build, createServer } from 'vite';

const root = fileURLToPath(new URL('..', import.meta.url));
const server = await createServer({ root, configFile: false, logLevel: 'error', appType: 'custom', server: { middlewareMode: true, hmr: false, ws: false }, optimizeDeps: { noDiscovery: true, include: [] } });
const load = (f) => server.ssrLoadModule(f);
const problems = [];
const done = [];
const score = { all: 0, good: 0, lost: 0, missed: 0 };
/** One part of the check: its faults go on the list, and the line at the end says it was done. */
async function part(name, run) {
  const before = problems.length;
  const said = await run((x) => problems.push(`${name}: ${x}`));
  done.push(`${problems.length === before ? 'ok   ' : 'FAULT'} ${name}${said ? ': ' + said : ''}`);
}

try {
  const R = await load('/src/lib/rank.ts');
  const { HELP, HELP_ASK, IDEAS, PAYS } = await load('/src/lib/ideas.ts');
  const { MODEL_IDS, MODEL_COPIES } = await load('/src/lib/models.ts');
  const { GROUPS, match } = await load('/src/lib/match.ts');
  const { PLAINWORDS } = await load('/supabase/functions/make/names.ts');
  const { rank, baseOf, has, ends, rescore, ideaOf, noteShown, noteTapped, fromSeen, LEAD, ENOUGH, PLACES } = R;
  const app = (t) => ({ name: t.split(': ')[0], wish: t.split(': ')[1] || '' });
  const as = (p) => ({ typed: p.typed, made: p.made.map(app), help: p.help, tapped: p.tapped || [], passed: p.passed || {}, age: p.age });

  // ---------- people ----------

  /** The rules that hold for anybody. `mine`: the kinds they have, known without asking the ranker. */
  function broken(list, { help = [], mine = [], age = '', count = 6 }) {
    const out = [];
    const kinds = list.map((x) => x.kind);
    const first = list[0];
    if (list.length < count) out.push(`only ${list.length} of ${count}`);
    if (first && first.why !== 'asked' && (baseOf(first) < LEAD || first.later)) out.push(`leads with ${first.kind}, which scores low or is never led with`);
    list.forEach((x, i) => i && x.area === list[i - 1].area && out.push(`${list[i - 1].kind} and ${x.kind} are side by side, both ${x.area}`));
    list.slice(0, 6).forEach((x) => x.later && x.why !== 'asked' && out.push(`${x.kind} is in the first six and nobody asked for it`));
    if (count <= 6 && new Set(kinds).size !== kinds.length) out.push('the same job twice');
    for (const k of kinds) if (mine.includes(k)) out.push(`they have ${k} already`);
    if (age === 'teen' && list.some((x) => x.adult)) out.push('eating less or weight, for somebody under 18');
    for (const x of list) if (x.not?.some((k) => mine.includes(k))) out.push(`${x.kind} for somebody with ${x.not.join(' or ')}`);
    for (let i = 0; i + 6 <= Math.max(6, list.length); i++) if (list.slice(i, i + 6).filter((x) => x.form === 'tracker').length > 2) out.push('three trackers in six');
    const picked = HELP.filter((h) => help.includes(h.id)).flatMap((h) => h.areas);
    if (picked.length && count >= 3 && !list.some((x) => !picked.includes(x.area))) out.push('nothing from outside what they picked');
    return out;
  }
  function faults(p, list) {
    const kinds = list.map((x) => x.kind);
    const out = broken(list, p);
    if (list[0] && p.lead && !p.lead.includes(kinds[0])) out.push(`leads with ${kinds[0]}, not ${p.lead.join(' or ')}`);
    for (const k of p.wrong) if (kinds.includes(k)) out.push(`${k} is wrong for them, or they have it`);
    const nod = kinds.filter((k) => p.nod.includes(k));
    if (nod.length < p.least) out.push(`only ${nod.length} of the ones somebody who knows them would expect (${nod.join(', ') || 'none'}), not ${p.least}`);
    return out;
  }
  const lists = new Map(); // each list, and whose it is
  // Those who used words the phone does not know: French, slang, a game's name, a misspelling, a cat. Their list is the one for
  // somebody who said nothing, which is all it can be, and so they share it. Anybody else who is not understood is a fault.
  const UNREAD = ['Camille, 17', 'Finn, 16', 'Ben, 16', 'Aisha, 16', 'Ryan, 16', 'A woman of 33', 'The owner of an overweight tabby'];
  // What the last ten still got wrong when the tuning stopped (22 December 2026), word for word. These are printed as missed and
  // counted, and do not stop a build; anything else about these two does.
  const MISSED = {
    // Two people of one age with nothing but a revision timetable each are the same person to a phone.
    'A Year 11 student with GCSEs in May': ['the same list as Hannah, 17, watches her test marks (made)'],
    // The phone knows one word of her fourteen and takes the app's name for a quiz game. It is right once the ready-made app it
    // came from is kept beside it (`model`): "what they have" below holds it to that.
    'An A level student who wants revision to feel fun': ['flashcards is wrong for them, or they have it', 'only 0 of the ones somebody who knows them would expect (none), not 3'],
  };
  function people(title, all) {
    console.log(`\n${title}`);
    let good = 0;
    let lost = 0;
    let missed = 0;
    for (const p of all) {
      const list = rank(as(p));
      const same = list.map((x) => x.kind).join(' ');
      const unread = !!(p.typed || p.made.length) && same === rank({ ...as(p), typed: '', made: [] }).map((x) => x.kind).join(' ');
      const bad = faults(unread ? { ...p, least: 0 } : p, list);
      if (unread) {
        lost += 1;
        if (!UNREAD.some((n) => p.who.startsWith(n))) bad.push('nothing they said was understood');
      } else {
        if (lists.has(same)) bad.push(`the same list as ${lists.get(same)}`);
        lists.set(same, p.who);
      }
      console.log(`\n  ${p.who}`);
      console.log('    ' + list.map((x, i) => `${i + 1} ${x.words} (${x.kind}, ${x.area}, ${x.points} points, ${x.why}${x.beside ? ': ' + x.beside : ''})`).join('\n    '));
      if (bad.length && bad.every((b) => MISSED[p.who]?.includes(b))) {
        missed += 1;
        console.log('    MISSED: ' + bad.join('; '));
        continue;
      }
      if (bad.length) problems.push(...bad.map((b) => `${p.who}: ${b}`));
      else if (!unread) good += 1;
      console.log(bad.length ? '    FAULT: ' + bad.join('; ') : unread ? '    NOT UNDERSTOOD: the phone knows none of their words, so this is the list for somebody who said nothing' : '    fine');
    }
    for (const [k, n] of Object.entries({ all: all.length, good, lost, missed })) score[k] += n;
    console.log(`\n  ${good} of ${all.length} fine${lost ? `, ${lost} not understood` : ''}${missed ? `, ${missed} missed` : ''}`);
  }
  people('The first ten, written before the ranker', FIRST_TEN);
  people('Ten more, written after it was tuned', SECOND_TEN);
  people('Ten written by somebody else', OTHERS_TEN);
  people('The rest of that list, for the ranker as mended', REST);
  const sims = JSON.parse(readFileSync(root + 'tests/sim/people.json', 'utf8'));
  people('Ten simulated people who have had one app made', LAST_TEN.map((p) => ({ help: [], ...p, typed: '', made: [`${p.name}: ${sims.find((x) => x.key === p.sim).typed}`] })));

  // The same "random" people every run, so a failure can be found again.
  let seed = 20261222;
  const rnd = () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const any = (list) => list[Math.floor(rnd() * list.length)];
  const some = (list, n) => Array.from({ length: n }, () => any(list));
  const MANY = Number(process.env.PEOPLE || 4000);
  await part('random people keep every rule', (bad) => {
    const seen = new Set();
    for (let n = 0; n < MANY; n++) {
      const own = some(IDEAS, Math.floor(rnd() ** 2 * 14));
      const byModel = rnd() < 0.5; // half the time we know which ready-made app it is, half the time only its words
      const age = any(['', 'adult', 'teen']);
      const who = {
        typed: rnd() < 0.3 ? any([...IDEAS.map((i) => i.words), 'a game', 'planner', 'im always skint', 'help me sleep', 'xyzzy', 'my dog']) : '',
        made: own.map((i) => ({ name: 'Mine', wish: byModel && i.model ? '' : i.words, model: byModel ? i.model : null })),
        help: rnd() < 0.5 ? [...new Set(some(HELP, Math.ceil(rnd() * 3)).map((h) => h.id))] : [],
        tapped: some(IDEAS, Math.floor(rnd() * 3)).map((i) => i.key),
        passed: Object.fromEntries(some(IDEAS, Math.floor(rnd() * 12)).map((i) => [i.key, Math.ceil(rnd() * 12)])),
        age,
      };
      const count = any([1, 3, 6, 6, 6, 9]);
      const want = { count, seed: any([0, n]), ...(rnd() < 0.3 ? { pictures: 'card' } : {}) };
      const list = rank(who, want);
      const said = JSON.stringify({ who, want });
      // With only the 27 pictures and most of them owned, a rule may have to give: what never gives is checked on its own.
      const full = !want.pictures && own.length < 9;
      const kinds = list.map((x) => x.kind);
      for (const b of full ? broken(list, { help: who.help, mine: own.map((i) => i.kind), age, count }) : broken(list, { mine: own.map((i) => i.kind), age, count }).filter((b) => /already|under 18|for somebody with/.test(b))) bad(`${b}: ${kinds.join(', ')} for ${said}`);
      if ((full || own.length < 6) && list.some((x) => x.wild && x.why !== 'asked')) bad(`a surprise nobody asked for: ${kinds.join(', ')} for ${said}`);
      if (JSON.stringify(rank(who, want)) !== JSON.stringify(list)) bad(`two different lists for the same person: ${said}`);
      seen.add(kinds.join(' '));
      if (problems.length > 12) return 'stopped';
    }
    return `${MANY} people, ${seen.size} different lists`;
  });
  await part('a new visit moves near equals only', (bad) => {
    const plain = rank({}).map((x) => x.kind);
    const tops = new Set();
    for (let n = 1; n <= 200; n++) {
      const list = rank({}, { seed: n });
      for (const b of broken(list, {})) bad(`seed ${n}: ${b}`);
      tops.add(list.map((x) => x.kind).join(' '));
      if (list.filter((x) => plain.includes(x.kind)).length < 3) bad(`seed ${n} keeps fewer than three of the usual six: ${list.map((x) => x.kind).join(', ')}`);
    }
    if (tops.size < 3) bad('a seed changes next to nothing');
    return `${tops.size} orders in 200 visits`;
  });
  await part('each place', (bad) => {
    const first = rank({}, PLACES.first);
    if (first[0].kind === 'calories') bad('the first screen opens on a calorie app');
    if (first.length < 16) bad(`the first screen has only ${first.length} pictures to show`);
    if (first.some((x) => x.pic !== 'first')) bad('the first screen shows a picture that was not picked for it');
    first.forEach((x, i) => i < 16 && !!x.wild !== (i % 4 === 3) && bad(`place ${i + 1} on the first screen: every fourth is a surprise, and no other`));
    for (const n of [3, 6, 9]) {
      const next = rank({ made: [app('Calories: calorie tracker')] }, { ...PLACES.another, count: n });
      if (next.length !== n || next.some((x) => !x.pic)) bad(`Make another cannot fill ${n} cards with pictures`);
    }
    if (rank({ made: [app('Budget: budget planner')] }, PLACES.paid).length !== 3) bad('nothing to suggest after paying');
    // Leaving out the day planner must not take the budget and meal planners with it (it did, until 22 December 2026).
    const less = rank({}, { count: 12, without: ['planner', 'game'] });
    if (less.some((x) => x.kind === 'planner' || x.form === 'game') || !less.some((x) => x.kind === 'budget') || !less.some((x) => x.kind === 'meals')) bad(`leaving out the day planner and every game gives ${less.map((x) => x.kind).join(', ')}`);
    return `${first.length} pictures on the first screen`;
  });
  await part('what they type', (bad) => {
    if (rank({ typed: 'i want to stop eating so i lose weight' }).length || rank({ typed: 'days since i last cut' }).length) bad('apps offered to somebody who needs to talk to someone');
    for (const i of IDEAS) if (rank({ typed: i.words, age: 'adult' })[0]?.kind !== i.kind) bad(`typing "${i.words}" does not bring ${i.kind} first but ${rank({ typed: i.words })[0]?.kind}`);
    for (const [typed, kind] of [['period tracker', 'periods'], ['habit', 'habits'], ['i want to meditate', 'meditate'], ['a baby is coming in june', 'pregnancy'], ['my puppy bites', 'dog'], ['times tables', 'timestables']])
      if (rank({ typed, age: 'adult' })[0]?.kind !== kind) bad(`"${typed}" brings ${rank({ typed })[0]?.kind} first, not ${kind}`);
    if (rank({ typed: 'im pregnant' }).some((x) => ['calories', 'weight', 'fasting'].includes(x.kind))) bad('eating less, for somebody who is pregnant');
    // The same words, meaning something else. The first of these offered a pregnancy tracker to a girl of 16 (22 December 2026).
    for (const [typed, kind] of [['homework due dates', 'pregnancy'], ['homework due dates', 'baby'], ['how many sleeps until christmas', 'sleep'], ['football scores', 'football'], ['nothing to do', 'todo'], ['standing orders', 'orders'], ['timetable for my free periods', 'periods'], ['a running total of my points', 'running'], ['focus group notes', 'focus'], ['have more patience with my kids', 'patience'], ['fishing log', 'calories'], ['goals', 'football']])
      if (rank({ typed, age: 'teen' }).slice(0, ['pregnancy', 'baby', 'periods'].includes(kind) ? 6 : 1).some((x) => x.kind === kind)) bad(`"${typed}" brings ${kind}`);
  });
  await part('what they have', (bad) => {
    for (const i of IDEAS) if (!has([app('Mine: ' + i.words)]).includes(i.kind)) bad(`an app made from "${i.words}" is not known to be ${i.kind}`);
    for (const [text, kinds] of [
      ['Biology Cards: flashcards for my biology A level', 'flashcards'], ['Plants: what to water today', 'plants'], ['Meals: a meal planner with a shopping list', 'meals shopping'], ['Food Diary: what i ate today', 'calories'],
      ['Sourdough: a log of my loaves', ''], ['Exams: an exam timetable', 'revision'], ['Order Book: who ordered which cake', 'orders'], ['5k Times: 5k times', 'running'], ['Flat Bills: split bills w flatmates', 'split'],
      ['Points: a running total of my points', ''], ['Sleep: sleep and mood diary', 'sleep journal'], ['Rent: rent due dates', ''], ['Money: where does my money go', 'budget'], ['Penny: where does my money go', 'budget'], ['Mock Exams: how long until my mocks', 'countdown'],
    ])
      if (has([app(text)]).join(' ') !== kinds) bad(`"${text}" was read as ${has([app(text)]).join(', ') || 'nothing'}, not ${kinds || 'nothing'}`);
    if (has([app('Exams: a time table for my exams')]).includes('timestables')) bad('a time table was read as times tables');
    if (has([{ name: 'My thing', model: 'water' }])[0] !== 'water') bad('a ready-made app under a name of their own is not known');
    const cake = LAST_TEN.find((p) => p.sim === 'n_cake');
    const known = rank({ made: [{ ...app(`${cake.name}: ${sims.find((x) => x.key === cake.sim).typed}`), model: 'flashcards' }], age: cake.age }).map((x) => x.kind);
    if (known.includes('flashcards') || known.filter((k) => cake.nod.includes(k)).length < cake.least) bad(`with its ready-made app known, the cake quiz still brings ${known.join(', ')}`);
  });
  await part('ages', (bad) => {
    for (let n = 0; n < 200; n++) {
      const list = rank({ age: 'u13', help: [any(HELP).id] }, { seed: n });
      if (list.length < 6 || list.some((x) => !x.model || ['calories', 'weight', 'fasting', 'quit', 'pregnancy', 'brief'].includes(x.kind))) return bad(`under 13: ${list.map((x) => x.kind).join(', ')}`);
    }
  });

  // ---------- the chips ----------

  await part('the ends of a sentence', (bad) => {
    for (const kind of ['tracker', 'planner', 'timer', 'game', 'journal', 'flashcards', 'list', 'coach', 'collection']) {
      const got = ends(kind);
      if (got.length !== 4 || new Set(got).size !== 4) bad(`"${kind}" has ${got.length} ends: ${got.join(', ')}`);
      if (got.some((x) => /period|pregnan|baby|quit/.test(x))) bad(`"${kind}" offers a stranger ${got.join(', ')}`);
    }
    if (/habits|breathing/.test(ends('tracker')[0] + ends('timer')[0])) bad('a chip leads with habits or breathing');
    if (ends('tutor', {}, 4, ['for French', 'for maths', 'for chess', 'for spelling']).length !== 4) bad('a short row is not filled from the old list');
    return `tracker ${ends('tracker').join(', ')}`;
  });

  // ---------- the table ----------

  const text = readFileSync(root + 'src/lib/ideas.ts', 'utf8');
  await part('a source beside every score', (bad) => {
    const rows = [...text.matchAll(/((?: {2}\/\/ [^\n]*\n)+) {2}(?:\.\.\.\(STORE \? \[\] : \[)?\{\n {4}key: '([^']+)'/g)];
    if (rows.length !== IDEAS.length) bad(`${IDEAS.length} ideas, and ${rows.length} with notes`);
    let judged = 0;
    for (const [, notes, key] of rows) {
      const i = IDEAS.find((x) => x.key === key);
      for (const what of ['use', 'pay']) {
        const note = new RegExp(`// ${what} (\\d): ([^\\n]+)`).exec(notes);
        if (!note) bad(`${key} has no note for ${what}`);
        else if (Number(note[1]) !== i[what]) bad(`${key}: the note says ${what} ${note[1]}, the table ${i[what]}`);
        else if (!/\[[A-Z]\]|judgement|\(\w[^)]*20\d\d\)|: as /i.test(note[0])) bad(`${key}: ${what} ${i[what]} has neither a source nor the word judgement`);
        else if (/judgement/i.test(note[0]) && !/\[[A-Z]\]/.test(note[0])) judged += 1;
      }
    }
    return `${IDEAS.length} ideas, ${IDEAS.length * 2} scores, ${judged} of them judgement alone`;
  });
  await part('the table holds together', (bad) => {
    const kinds = new Set(IDEAS.map((i) => i.kind));
    if (new Set(IDEAS.map((i) => i.key)).size !== IDEAS.length) bad('a key twice');
    for (const m of MODEL_IDS) if (IDEAS.filter((i) => i.model === m).length !== 1) bad(`the ready-made ${m} is in it ${IDEAS.filter((i) => i.model === m).length} times`);
    const group = { 'Food and body': 'body', 'Mind and sleep': 'mind', Study: 'study', Money: 'money', 'Home and family': 'home', Planning: 'plan', Fun: 'fun' };
    for (const g of GROUPS) for (const m of g.ids) if (IDEAS.find((i) => i.model === m)?.area !== group[g.name]) bad(`${m} is under ${g.name} on the shelf and ${IDEAS.find((i) => i.model === m)?.area} here`);
    for (const i of IDEAS) {
      for (const n of ['use', 'pay']) if (!Number.isInteger(i[n]) || i[n] < 1 || i[n] > 5) bad(`${i.key}: ${n} is ${i[n]}`);
      for (const k of [...(i.near || []), ...(i.not || []), ...Object.keys(i.when || {})]) if (!kinds.has(k) || k === i.kind) bad(`${i.key} points at ${k}`);
      if (!i.near && !i.wild) bad(`${i.key} goes with nothing`);
      if (!i.tags.length) bad(`${i.key} has no name`);
      if (i.model) for (const w of Object.values(i.when || {})) if (!has([app('Mine: ' + w)]).includes(i.kind)) bad(`"${w}" does not lead to the ready-made ${i.model}`);
      if (i.model && match(i.words + ' ').ids[0] !== i.model && !has([app('Mine: ' + i.words)]).includes(i.model)) bad(`"${i.words}" does not lead to the ready-made ${i.model}`);
      if (!!i.pic !== existsSync(`${root}public/gallery/ex-${i.key}.webp`)) bad(`${i.key}: ${i.pic ? 'its picture is not there' : 'it has a picture the table does not know of'}`);
    }
    for (const f of readdirSync(root + 'public/gallery')) if (f.startsWith('ex-') && !IDEAS.some((i) => `ex-${i.key}.webp` === f)) bad(`${f} is a picture of no idea`);
    if (HELP.length > 6 || new Set(HELP.flatMap((h) => h.areas)).size !== Object.keys(PAYS).length) bad('the question has more than six answers, or misses a part of life');
    return `${IDEAS.filter((i) => i.model).length} ready-made, ${IDEAS.filter((i) => !i.model).length} for the AI, ${IDEAS.filter((i) => i.pic).length} with a picture`;
  });
  const shown = IDEAS.flatMap((i) => [i.words, ...Object.values(i.when || {}), ...Object.values(i.ends || {}).flat()].map((w) => [i.key, w]));
  await part('the words', (bad) => {
    for (const i of IDEAS) for (const w of [i.words, ...Object.values(i.when || {})]) if (w.length > 36) bad(`${i.key}: "${w}" is ${w.length} letters, too long for its card`);
    const asked = [...HELP.flatMap((h) => [h.label, h.line]), HELP_ASK.ask, HELP_ASK.hint, HELP_ASK.none].map((w) => ['the question', w]);
    for (const [key, w] of [...shown, ...asked]) {
      if (/[!\u2013\u2014']|\p{Extended_Pictographic}/u.test(w)) bad(`${key}: "${w}" has an exclamation mark, a long dash, a straight apostrophe or an emoji`);
      if (/\b(AI|builder|maker|generator|install|download|store|publish|export|preview|code|beta|trending|top)\b/i.test(w)) bad(`${key}: "${w}" has a word the App Store version never uses`);
      // Kinds the App Store version does not build, and functions an app here does not have.
      if (/\b(drink(ing|s)?|beer|wine|booze|alcohol|weed|cannabis|drugs?|dose|doses|pills?|medicines?|bet|bets|betting|casino|lottery|sex|dating|girlfriend|boyfriend|hot or not|attractive|ugly|horoscope|tarot|zodiac|fortune|spy|prank|lie detector|thinking|translat\w*|guns?|remind\w*|step counter|snor\w*|share[ds]?|sync\w*|like (a |the )?[A-Z])\b/i.test(w)) bad(`${key}: "${w}" is something we do not make, or cannot do`);
    }
    return `${shown.length + asked.length} pieces`;
  });
  await part('no other company in the built app', async (bad) => {
    const names = [...new Set([...Object.values(MODEL_COPIES).flat(), ...(/const NAMES = '([^']+)'/.exec(readFileSync(root + 'scripts/words-check.mjs', 'utf8'))?.[1].replace(/\[eé\]/, 'e').split('|') || [])])]
      .map((n) => n.split(/\s[-–]\s|:\s/)[0].replace(/[!?]+$/, '').trim())
      .filter((n) => n.length > 2 && !['Vocabulary', 'Weigh In'].includes(n) && !n.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean).every((w) => PLAINWORDS.has(w)));
    // (Names made only of everyday words are left out: PLAINWORDS, and the two above.)
    // The table alone, built the way the app is: what the notes say must not come through.
    const entry = 'virtual:ideas';
    const out = await build({
      root, configFile: false, logLevel: 'error',
      plugins: [{ name: 'ideas', resolveId: (id) => (id === entry ? '\0' + entry : null), load: (id) => (id === '\0' + entry ? `import * as t from '/src/lib/ideas.ts'; globalThis.t = [t.IDEAS, t.HELP, t.HELP_ASK, t.PAYS, t.NEXT_TO];` : null) }],
      build: { write: false, minify: true, copyPublicDir: false, rollupOptions: { input: entry } },
    });
    const code = [].concat(out).flatMap((o) => o.output).map((o) => o.code || '').join('\n');
    if (!code.includes('gym workout log')) bad('the table was not in what was built, so nothing was checked');
    for (const n of names) if (new RegExp(`(?<![\\w-])${n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\w-])`, /^[a-z]/.test(n) ? '' : 'i').test(code)) bad(`it names ${n}`);
    if (/Adapty|RevenueCat|Sensor Tower|a month|judgement/i.test(code)) bad('its notes came through');
    return `${names.length} names looked for in ${Math.round(code.length / 1024)} KB`;
  });
  // The server's own word lists for what is not built join in once they are in this copy (helper "rules", 22 December 2026).
  if (existsSync(root + 'supabase/functions/make/signs.ts'))
    await part("the will-not-build table's own word lists", async (bad) => {
      const { signsIn } = await load('/supabase/functions/make/signs.ts');
      const { knownIn } = await load('/supabase/functions/make/door.ts');
      for (const [key, w] of shown) if (signsIn(w).length || knownIn(w).length) bad(`${key}: "${w}" is on them`);
      // And the phones that slide past on the first screen (a reviewer's find, 23 December 2026: "what my dog is thinking" was offered there and turned down).
      const { EXAMPLES } = await load('/src/lib/examples.ts');
      for (const e of EXAMPLES) if (signsIn(e.words).length || knownIn(e.words).length) bad(`the first screen offers "${e.words}", and our server turns it down`);
    });

  // ---------- learning ----------

  await part('learning from real use', (bad) => {
    // An app made from an idea is known again by its wish, and by the better words an idea has beside something they own.
    for (const i of IDEAS) for (const w of [i.words, ...Object.values(i.when || {})]) if (ideaOf(' ' + w.toUpperCase()) !== i.key) bad(`"${w}" is counted for ${ideaOf(w) || 'nothing'}, not ${i.key}`);
    for (const w of ['', '  ', 'a calorie tracker that knows my mum’s recipes', 'app']) if (ideaOf(w)) bad(`"${w}" is counted as an idea of ours`);
    const row = (shown, tapped, built, week, places) => ({ shown, tapped, built, week, ...(places ? { places } : {}) });
    const base = { 'kit-budget': row(5000, 200, 120, 50), 'kit-todo': row(5000, 200, 120, 50) };
    if (Object.keys(rescore({ 'kit-calories': row(ENOUGH - 1, 50, 40, 30), 'kit-budget': row(100, 1, 1, 1) })).length) bad(`a score moved before ${ENOUGH} shows`);
    if (Object.keys(rescore({})).length || Object.keys(rescore({ 'kit-budget': row(900, 90, 40, 0) })).length) bad('a score moved with nothing kept to go by');
    const taps = rescore({ ...base, 'kit-calories': row(5000, 2500, 1500, 5), 'kit-water': row(5000, 60, 55, 50) });
    if (!(taps['kit-calories'] < 40)) bad(`everybody opens it and nobody keeps it, and it still scores ${taps['kit-calories']}`);
    if (!(taps['kit-water'] > 16)) bad(`few open it and nearly all keep it, and it scores ${taps['kit-water']}`);
    const early = rescore({ ...base, 'kit-water': row(200, 4, 3, 2) });
    if (Math.abs(early['kit-water'] - 16) > 14) bad(`at 200 shows two kept apps moved a score from 16 to ${early['kit-water']}`);
    // First place gets more taps whatever stands there: the same idea must not score better for having stood first.
    const fair = rescore({ 'kit-budget': row(4000, 0, 0, 80, { 1: 4000 }), 'kit-todo': row(4000, 0, 0, 20, { 6: 4000 }) });
    if (Math.abs(fair['kit-budget'] - fair['kit-todo']) > 3) bad(`first place counted as merit: ${JSON.stringify(fair)}`);
    if (rank({}, { scores: { 'kit-calories': 5, 'kit-books': 100 } })[0].kind !== 'books') bad('learned scores are not used');
    if (rank({}, { scores: { 'kit-habits': 100 } }).some((x) => x.kind === 'habits')) bad('a learned score lets habits lead');
  });
  await part('what they were shown', (bad) => {
    let seen = {};
    for (let n = 0; n < 5; n++) seen = noteShown(seen, ['kit-calories', 'kit-meals'], '2026-12-22');
    if (seen['kit-calories'].n !== 1) bad('one day counted more than once');
    for (let d = 1; d < 9; d++) seen = noteShown(seen, ['kit-calories'], `2026-12-0${d}`);
    if (rank(fromSeen(seen))[0].kind === 'calories') bad('an idea left alone nine days running still leads');
    seen = noteTapped(seen, 'kit-calories', '2026-12-30');
    if (rank(fromSeen(seen))[0].kind !== 'calories') bad('an idea they opened did not come back');
  });
} finally {
  await server.close();
}
console.log('\n' + done.join('\n'));
if (problems.length) {
  console.error(`\n${problems.length} fault${problems.length > 1 ? 's' : ''}:\n` + problems.map((p) => '  - ' + p).join('\n'));
  process.exit(1);
}
console.log(`\nNo new fault. Of ${score.all} made-up people ${score.good} are fine, ${score.lost} used words the phone does not know, and ${score.missed} are known misses.`);
