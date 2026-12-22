// The shelf (22 December 2026): the 32 ready-made apps without the AI. Nothing on this page needs a server, a signal or a
// question. It holds the switch, the groups, and a search that understands plain words from a list written by hand.
// What somebody types here is read on the phone and goes nowhere: it is never sent, tracked or kept.
import { NATIVE } from '../config';
import { MODEL_COPIES, MODEL_IDS, type ModelId } from './models';
import { PLAINWORDS } from '../../supabase/functions/make/names';

/** On in the iPhone app. On the web link only with ?shelf=1, kept for the tab until ?shelf=0 or it closes. */
export const shelfOn = (): boolean => NATIVE || asked();
function asked(): boolean {
  try {
    const q = new URLSearchParams(location.search);
    if (q.get('shelf') === '1') sessionStorage.setItem('shelf', '1');
    if (q.get('shelf') === '0') sessionStorage.removeItem('shelf');
    return sessionStorage.getItem('shelf') === '1';
  } catch {
    return false;
  }
}

/** The groups people think in. Every ready-made app is in exactly one (tests/ready.py checks it). */
export const GROUPS: readonly { name: string; ids: readonly ModelId[] }[] = [
  { name: 'Food and body', ids: ['calories', 'meals', 'water', 'workouts', 'running', 'intervals', 'weight', 'fasting', 'periods', 'skincare'] },
  { name: 'Mind and sleep', ids: ['habits', 'sleep', 'journal', 'meditate', 'quit'] },
  { name: 'Study', ids: ['flashcards', 'revision', 'focus'] },
  { name: 'Money', ids: ['budget', 'savings', 'subs', 'split'] },
  { name: 'Home and family', ids: ['shopping', 'chores', 'baby', 'pregnancy'] },
  { name: 'Planning', ids: ['todo', 'planner', 'countdown', 'brief'] },
  { name: 'Fun', ids: ['books', 'golf'] },
];
// One added later and not yet given a group still turns up in a search, at the end (tests/ready.py fails until it has one).
const ORDER: readonly ModelId[] = [...new Set([...GROUPS.flatMap((g) => g.ids), ...MODEL_IDS])];

/**
 * The word list. For each app:
 *   is    words that mean this app by themselves
 *   near  words that only lean towards it: one of them counts when it is all they typed, or when two of them meet
 *   not   the same words meaning something else ("water my plants" is not the water app)
 * A phrase's words may have up to two others between them ("stop the vaping"). Endings do not matter (run, runs,
 * running), unless a word starts with "=", which means exactly that word.
 */
const WORDS: Record<ModelId, { is: string; near?: string; not?: string }> = {
  calories: {
    is: 'calorie, calory, kcal, cals, macros, protein, carbs, food diary, food log, food tracker, food journal, what i eat, what i ate, what ive eaten, eat better, eat healthy, eat healthier, healthy eating, eat less, eating too much, overeating, diet, dieting, calorie deficit, deficit, bulking, cutting, nutrition, how fattening, slimming world, weight watchers, my fitness pal, snap my food, photo of my food',
    near: 'food, eat, ate, snack, fat, weight, barcode, meal, health, healthy, lose weight',
    not: 'food shop, food shopping, baby food, cat food, dog food, food delivery, cutting hair, paper cutting',
  },
  meals: {
    is: 'recipe, recepie, receipe, cook, cooking, cookbook, meal, meal plan, meal prep, meals for the week, dinner, dinners, for tea, tea tonight, supper, lunch, lunches, packed lunch, lunchbox, what to eat, what can i eat, what should i eat, what shall we eat, what to make with, leftovers, batch cook, slow cooker, air fryer, ingredients, menu',
    near: 'food, eat, week, kitchen, bake, baking, chef, fridge, family, tonight, breakfast, hungry, starving',
    not: 'cup of tea, meal deal, calories in',
  },
  water: {
    is: 'water, hydrate, hydrated, hydration, dehydrated, drink more, drink enough, glasses of water, cups of water, litres a day, thirsty, water intake',
    near: 'drink, cups, glass, glasses, bottle, litre, caffeine, coffee, fizzy',
    not: 'water plants, water my plants, water the plants, water the garden, water garden, water bill, water park, water polo, water damage, hot water, waters broke, water break, stop drinking, drink less, drinking game, glasses for reading, running water, under water',
  },
  workouts: {
    is: 'gym, workout, work out, working out, lift, lifting, lifts, =weights, weight training, weight lifting, weightlifting, bench press, bench, squat, deadlift, reps, sets and reps, leg day, arm day, chest day, back day, push day, pull day, push pull legs, upper lower, strength, get stronger, muscle, build muscle, six pack, abs, biceps, glutes, dumbbell, barbell, kettlebell, bodybuilding, calisthenics, press ups, push ups, pull ups, sit ups, personal trainer, progressive overload, one rep max, exercise, get fit, keep fit, fitness, home workout, training log',
    near: 'fit, train, training, coach, body, =sets, health, legs, arms, chest, personal best, pb, tone',
    not: 'breathing exercise, exercise book, potty training, toilet training, dog training, puppy training, train times, train ticket, marathon training, business coach, coach trip',
  },
  running: {
    is: 'run, running, runner, jog, jogging, couch to 5k, c25k, 5k, 10k, park run, parkrun, marathon, half marathon, start running, learn to run, run faster, race training, treadmill',
    near: 'race, miles, km, pace, cardio, fit, fitness, train, training, coach',
    not: 'run out, running out, running low, running late, run late, run a business, running a business, run my business, run errands, running costs, run a bath, running water, run away, running total, run over, human race',
  },
  intervals: {
    is: 'interval, hiit, hit training, tabata, emom, amrap, circuit, circuits, boxing, sparring, round timer, stopwatch, stop watch, lap timer, laps, workout timer, gym timer, exercise timer, crossfit, plank, skipping rope, skipping, egg timer, kitchen timer, cooking timer, toothbrush timer, brushing teeth, stretching, stretches, timer',
    near: 'seconds, minutes, rest, rounds, time, exercise, teeth, alarm',
    not: 'study timer, focus timer, boxing day, times table, rest of',
  },
  weight: {
    is: 'weight, weigh, wieght, weigh in, bmi, scales, how heavy, lose weight, losing weight, weight loss, lose stone, lose pounds, lose kilos, lose kg, lose lbs, lose fat, lose belly, belly fat, slim, slim down, slimmer, goal weight, target weight, gain weight, put on weight, get thinner, body fat, waist',
    near: 'stone, kilos, kg, lbs, fat, body, heavy, diet, lose, wedding dress, jeans',
    not: '=weights, weight training, weight lifting, lift weight, baby weight, weight of, paper weight, weighted blanket, money lose, lose money, lose my keys, lose my phone, body wash',
  },
  fasting: {
    is: '=fasting, intermittent, intermitent, fasting window, eating window, 16 8, 18 6, 20 4, 14 10, 5 2 diet, omad, one meal a day, ramadan, skip breakfast, when can i eat, fast for',
    near: '=fast, window, hours, eating',
    not: 'run fast, fast food, fast forward, breakfast ideas, type fast, read fast',
  },
  periods: {
    is: 'period, periods, next period, time of the month, =cycle, =cycles, menstrual, menstruation, menstruating, ovulate, ovulating, ovulation, fertile, fertility, pms, pmt, cramps, period pain, trying for a baby, trying to get pregnant, trying to conceive, conceive, spotting, tampons, perimenopause, menopause, hormones, late this month, am i late',
    near: 'monthly, symptoms, mood swings, women',
    not: 'free period, school period, period drama, period house, period property, trial period, notice period, water cycle, wash cycle, cycle to work, cycle ride, cycle route, life cycle, late for, spotting birds',
  },
  skincare: {
    is: 'skin, skincare, acne, spots, spotty, pimples, zits, breakout, breakouts, blackheads, moisturiser, moisturizer, serum, retinol, niacinamide, spf, sunscreen, sun cream, cleanser, face wash, face cream, wrinkles, dark circles, dry skin, oily skin, oily, eczema, rosacea, beauty routine, face mask, toner',
    near: 'face, beauty, routine, glow, glowing, creams, makeup, chin, forehead',
    not: 'parking spots, printer toner, fortnite skins, banana skin',
  },
  habits: {
    is: 'habit, habits, habbit, good habits, new habit, streak, streaks, routine, daily routine, morning routine, night routine, every day, everyday, each day, stick to, self care, self improvement, better person, better version of myself, consistency, consistent, discipline, 75 hard, new years resolution, resolution, resolutions, get my life together, sort my life out, take my vitamins, take my tablets, take my pills, take my medicine, tablets, vitamins, medication, brush my teeth, floss, make my bed, 10000 steps, steps',
    near: 'daily, goal, goals, reminder, practise, practice, tick, motivation, better, life',
    not: 'bad habit, football goals, savings goal, skincare routine, skin routine, beauty routine, dance routine, days since, step dad, step mum',
  },
  sleep: {
    is: 'sleep, sleeping, asleep, slept, insomnia, bedtime, go to bed, going to bed, early night, wake up, waking up, get up earlier, tired, exhausted, knackered, no energy, nap, naps, snore, snoring, body clock, night owl, jet lag, sleep debt, white noise, rain sounds, lie in, up all night',
    near: 'bed, night, nights, rest, alarm, energy, wake, morning, sounds',
    not: 'make my bed, tired of, sleeping bag, sleep over, bedtime story, baby sleep',
  },
  journal: {
    is: 'journal, journaling, diary, mood, moods, gratitude, grateful, thankful, how i feel, how do i feel, how im feeling, feelings, my feelings, emotions, my thoughts, write my thoughts, write about my day, write down my day, how was my day, mental health, memories, reflect, reflection, one line a day, feel sad, sad, unhappy, down, low mood, depressed, depression, lonely, vent',
    near: 'feel, feeling, write, writing, day, thoughts, notes, remember, words',
    not: 'food diary, food journal, count down, cut down, calm down, slow down, write a letter, feel sick, feel tired, sit down, break down, slim down, down syndrome, wind down, put down, mood board, dream journal, travel journal, write a book, write code',
  },
  meditate: {
    is: 'meditate, meditation, mindful, mindfulness, calm, calm down, calmer, relax, relaxing, relaxation, anxiety, anxious, stress, stressed, stressful, panic, panic attack, breathe, breathing, breathing exercises, breath, breathwork, worry, worried, worrying, nervous, overthink, overthinking, clear my mind, clear my head, switch off, unwind, wind down, zen, peace, peaceful, inner peace, quiet mind, chill out',
    near: 'mind, quiet, mental health, yoga, rest, chill, pray, prayer, still',
    not: 'out of breath running, bad breath, peace treaty, switch off lights',
  },
  quit: {
    is: 'quit, give up, giving up, gave up, stop smoking, smoke, smoked, smoker, smoking, cigarettes, vape, vaping, nicotine, stop drinking, drink less, drinking less, alcohol, sober, sobriety, dry january, cut down, cut back, cold turkey, porn, no fap, nofap, gambling, betting, addicted, addiction, addict, weed, cannabis, bad habit, bad habits, biting my nails, bite my nails, nail biting, stop picking, stop eating sugar, no sugar, stop eating chocolate, junk food, days clean, days without, days since i last, since i stopped, last time i, stop scrolling, social media, screen time, less time on my phone, doomscrolling, cravings, urges, relapse, stop swearing',
    near: 'stop, clean, without, since, sugar, last, phone',
    not: 'quit my job, give up my seat, stop watch, stopwatch, bus stop, stop motion, clean the, clean my, smoke alarm, weed the garden, garden weed, kill weed, sober driver, last year',
  },
  flashcards: {
    is: 'flashcard, flash card, flash cards, study cards, revision cards, learning cards, vocab, vocabulary, learn words, learn a language, language, languages, learn french, learn spanish, learn german, french, spanish, german, italian, welsh, japanese, korean, chinese, latin, polish, arabic, spelling, spellings, spelling test, times table, times tables, memorise, memorize, learn by heart, learn my lines, remember facts, definitions, key words, key terms, quiz me, quiz, test me, test myself, capital cities, periodic table, driving theory, theory test, highway code, learn facts',
    near: 'learn, learning, cards, words, revise, revision, study, studying, remember, memory, test, biology, chemistry, physics, history, geography, maths, english, science, facts, french, exam',
    not: 'loyalty card, loyalty cards, credit card, credit cards, birthday card, christmas card, christmas cards, business card, learn to drive, learn to cook, learn to run, learn to swim, learn guitar, french food, chinese takeaway, chinese food, italian food, blood test, pregnancy test, covid test, magic spell',
  },
  revision: {
    is: 'revision, revise, revising, gcse, gcses, a level, a levels, alevel, alevels, exam, exams, mock, mocks, mock exams, revision timetable, study timetable, study plan, study planner, exam timetable, past paper, past papers, btec, highers, =sats, 11 plus, finals, exam dates, homework, coursework',
    near: 'timetable, study, studying, school, college, uni, university, subjects, test, tests, grades, essay, maths, science, biology, chemistry, physics, history',
    not: 'eye exam, sats in, sat nav, flash cards, revision cards, high school musical',
  },
  focus: {
    is: 'focus, focused, concentrate, concentrating, concentration, pomodoro, study timer, focus timer, deep work, stay off my phone, off my phone, put my phone down, put my phone away, distracted, distraction, distractions, procrastinate, procrastinating, procrastination, adhd, productive, productivity, stay on task, study with me, study session, get work done, get on with my work',
    near: 'study, studying, work, working, phone, timer, homework, attention, revise, essay',
    not: 'ford focus, focus group, work out, working out, social media',
  },
  budget: {
    is: 'budget, buget, budgeting, spend, spending, spent, overspend, overspending, where does my money go, where my money goes, manage my money, track my money, my money, money tracker, money management, finances, finance, expenses, outgoings, income, pay day, payday, wages, salary, skint, broke, overdraft, debt, bank statement, afford, cost of living, money in and out',
    near: 'money, bank, bills, cash, pounds, save, saving, cost, costs, pay, price',
    not: 'pocket money, owe me money, owes me money, owe money, budget airline, budget hotel, broke my, broke up, money box, spend time, spend more time, spending time, waters broke',
  },
  savings: {
    is: 'save up, saving up, savings, savings goal, save for, saving for, save money, saving money, put money aside, put money away, deposit, house deposit, mortgage, money box, piggy bank, 52 week, 100 envelope, envelope challenge, penny challenge, penny a day, isa, first home, rainy day, emergency fund, holiday fund, christmas fund, save pounds',
    near: 'save, saving, money, goal, holiday, house, car, wedding, fund',
    not: 'save my recipes, save recipes, save the planet, save energy, save time, save photos, screen saver, save the date, save water',
  },
  subs: {
    is: 'subscription, subscriptions, subscribe, subs, netflix, spotify, disney, disney plus, amazon prime, prime video, apple music, youtube premium, free trial, trial ends, trial ending, cancel my, cancel, direct debit, direct debits, standing order, renewal, renewals, renew, contract, phone contract, monthly payments, what am i paying for, paying for, bills, bill, memberships, membership, gym membership, insurance renewal',
    near: 'monthly, payment, payments, pay, tv, streaming, yearly, money',
    not: 'split the bill, split bills, split bill, bill splitting, football subs, sub teacher, cancel flight, cancel a flight, cancel a train, cancel plans, share bills, shared bills',
  },
  split: {
    is: 'split, split the bill, split bills, split costs, bill splitting, owe, owes, owed, owe me, owes me, who owes, iou, ious, share costs, shared costs, share bills, shared bills, shared expenses, flatmate, flatmates, housemate, housemates, roommate, roommates, house share, flat share, pay me back, paid me back, pay back, settle up, go halves, half each, stag do, hen do, group holiday',
    near: 'share, shared, friends, mates, trip, group, pay, paid, rent, bill, bills, money',
    not: 'split ends, =splits, banana split, workout split, gym split, split up with',
  },
  shopping: {
    is: 'shopping, shoping, shopping list, grocery, groceries, food shop, food shopping, weekly shop, big shop, supermarket, tesco, asda, aldi, lidl, sainsburys, morrisons, waitrose, ocado, things to buy, need to buy, what to buy, buy food, run out of, ran out of, running out of, running low on, milk, bread, eggs, toilet roll, loyalty card, loyalty cards, clubcard, trolley, aisle',
    near: 'buy, shop, shops, list, food, fridge, cupboard, basket, store',
    not: 'coffee shop, barber shop, tattoo shop, buy a house, buy a car, breast milk, baby milk, easter eggs, shop open, run out of time, run out of breath, run out of petrol',
  },
  chores: {
    is: 'chore, chores, chore chart, jobs for the kids, kids jobs, jobs for my kids, childrens jobs, reward chart, star chart, sticker chart, pocket money, allowance, tidy their room, tidy room, get the kids to, kids to help, good behaviour, behaviour chart, potty training, toilet training, housework, cleaning rota, cleaning, cleaning schedule, rota, whose turn',
    near: 'kids, kid, children, child, son, daughter, tidy, clean, jobs, stars, reward, rewards, washing up, hoover, dishes, family, toddler, house',
    not: 'clean eating, job interview, new job, apply for jobs, find a job, movie stars, days clean, house deposit, stay clean',
  },
  baby: {
    is: 'baby, babies, newborn, new born, breastfeed, breastfeeding, breast feeding, breast milk, bottle feed, bottle feeding, formula milk, baby formula, nappy, nappies, diaper, diapers, baby sleep, baby feed, night feeds, weaning, infant, pumping, expressing milk, wake windows, new mum, new dad, new parent, teething, colic, tummy time, little one',
    near: 'feed, feeds, feeding, bottle, mum, dad, milk, parent, toddler, nap',
    not: 'baby shower, having a baby, expecting a baby, trying for a baby, baby names, baby name, baby bump, baby due, baby kicks, baby kicking, how big is my baby, baby sitter, baby step, baby steps, petrol pump',
  },
  pregnancy: {
    is: 'pregnant, pregnancy, preganant, pregnent, preggers, expecting, expecting a baby, having a baby, baby due, due date, weeks pregnant, bump, baby bump, trimester, midwife, kick counter, baby kicks, baby kicking, count kicks, contractions, contraction, labour, in labour, hospital bag, birth, giving birth, birth plan, baby names, baby name, morning sickness, antenatal, how big is my baby, waters broke, waters break, 12 week scan, 20 week scan',
    near: 'due, scan, weeks, baby',
    not: 'labour party, birth certificate, birth chart, essay due, homework due, rent due, trying to get pregnant, not pregnant, speed bump',
  },
  todo: {
    is: 'to do, to do list, todo, task, tasks, task list, things to do, stuff to do, need to do, got to do, have to do, get things done, get stuff done, get it done, dont forget, do not forget, forget things, forgetful, forgetting things, remember to, remind me, reminder, reminders, errands, checklist, check list, tick off, get organised, get organized, organised, organized, jobs list, list of jobs, life admin, admin, packing list, packing, moving house, spring clean, christmas list, list, lists',
    near: 'remember, organise, organize, jobs, work, plan, forget, notes, busy, today',
    not: 'shopping list, food list, reading list, nothing to do, what to do when bored, set list, guest list, wish list, how to do, remind me to drink',
  },
  planner: {
    is: 'planner, day planner, daily planner, weekly planner, plan my day, plan my week, plan the day, plan the week, plan ahead, schedule, my schedule, time blocking, time block, time management, manage my time, not enough time, calendar, organise my day, organise my week, appointments, appointment, busy day, my shifts, shifts, what am i doing today',
    near: 'plan, planning, day, week, organise, organize, organised, time, timetable, diary, busy, routine, today, work',
    not: 'meal planner, meal plan, study planner, revision planner, wedding planner, seating plan, floor plan, lesson plan, business plan, pension plan, phone plan, payment plan, garden plan, party planner, cleaning schedule, all day, period calendar, advent calendar',
  },
  countdown: {
    is: 'countdown, count down, counting down, how long until, how long till, how long to, how many days until, how many days till, how many days, days until, days till, days to go, days left, sleeps until, sleeps till, how many sleeps, birthday, birthdays, anniversary, christmas, xmas, new year, halloween, easter, wedding, my holiday, holiday countdown, big day, days together, how long weve been together, end of term, last day of school, retirement, retire, event, events, special day',
    near: 'holiday, days, until, till, date, dates, summer, party, term',
    not: 'christmas list, birthday card, christmas card, wedding dress, wedding fund, christmas fund, save for, saving for, save up, dating, days since, days clean, holiday fund, holiday money',
  },
  brief: {
    is: 'weather, forecast, will it rain, rain today, umbrella, how hot, how cold, need a coat, what to wear, news, headlines, morning brief, daily brief, briefing, start my day, start my morning, whats going on, whats happening, on this day, word of the day, football scores, football results, football, premier league, league table, my team, exchange rate, pounds to euros, pounds to dollars, bitcoin, crypto, sunrise, sunset, pollen, hay fever, uv, air quality, moon phase',
    near: 'morning, rain, sunny, snow, wind, hot, cold, today, world, temperature, scores, coat',
    not: 'rain sounds, morning routine, morning sickness, hot water, cold turkey, world cup sticker, rainy day, baby temperature, play football, fantasy football, five a side',
  },
  books: {
    is: 'book, books, book log, book club, bookworm, read, reading, read more, reading list, books to read, books ive read, what to read, novel, novels, author, authors, kindle, audiobook, audiobooks, library, reading challenge, reading goal, good reads',
    near: 'pages, page, chapter, quotes, story, stories',
    not: 'book a, book an, book my, book the, book in, booking, recipe book, cook book, exercise book, colouring book, read the news, meter reading, tarot reading, palm reading, bank book, read my messages, learn to read, photo library',
  },
  golf: {
    is: 'golf, golfing, golfer, handicap, scorecard, score card, birdie, birdies, bogey, stableford, putts, putting, tee, fairway, fairways, driving range, golf course, golf clubs, caddy',
    near: 'score, course, clubs, holes, round, rounds, swing',
    not: 'golf gti, vw golf, putting on, putting up, boxing rounds, tee shirt, race course',
  },
};

// Words that say nothing about which app is meant.
const STOP = new Set(
  'a an the my me i im ive id we our us you your it its is are am be been was were do does did done to of in on at for with and or by from that this these those some any all so just please can could would should will want wants wanna need needs like app apps application tracker trackers track tracking log logs logger logging make making made create build get gets got getting help helps helping thing things stuff something anything way ways how what whats when whens where wheres who whos which why much many more most very really too not no dont doesnt cant wont if then than there here up out off about into over new best good great simple easy free online daily one'.split(
    ' ',
  ),
);

/** Lower case, no accents, no punctuation: "Can't sleep!" is "cant sleep", "16:8" is "16 8". */
const plain = (x: string): string =>
  x
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f'\u2019\u2018`\u00b4]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

/** A word without its ending, so run, runs and running are one word. The same for the list and for what they typed. */
export function stem(w: string): string {
  if (w.length < 4 || /\d/.test(w)) return w;
  let s = w;
  if (s.endsWith('ies')) s = s.slice(0, -3) + 'y';
  else if (s.endsWith('s') && !/(ss|us|is)$/.test(s)) s = s.slice(0, -1);
  const cut = /ing$/.test(s) ? 3 : /ed$/.test(s) ? 2 : 0;
  if (cut && s.length - cut >= 3 && /[aeiouy]/.test(s.slice(0, -cut))) s = s.slice(0, -cut);
  if (s.length > 3 && s.endsWith('ie')) s = s.slice(0, -2) + 'y';
  else if (s.length > 3 && s.endsWith('e')) s = s.slice(0, -1);
  return s.length > 3 && /([^aeiou])\1$/.test(s) ? s.slice(0, -1) : s;
}

type Word = { raw: string; stem: string; exact: boolean };
type Phrase = Word[];
const phraseOf = (t: string): Phrase =>
  t
    .trim()
    .split(/\s+/)
    .map((w) => ({ raw: w.replace(/^=/, ''), stem: stem(w.replace(/^=/, '')), exact: w.startsWith('=') }));
const listOf = (t = ''): Phrase[] => t.split(',').filter((x) => x.trim()).map(phraseOf);

type Entry = { id: ModelId; is: Phrase[]; near: Phrase[]; not: Phrase[]; names: string[] };
let built: { apps: Entry[]; known: Set<string>; strong: string[] } | null = null;
/** The list, read once, the first time somebody searches. The leading apps each one follows count as its words too, so
 *  "quizlet" finds the flashcards: a name made only of everyday words ("Zero", "Days") must be all they typed. */
function book() {
  if (built) return built;
  const apps = ORDER.map((id): Entry => {
    const w = WORDS[id];
    const names = (MODEL_COPIES[id] || []).map(plain).filter(Boolean);
    const own = names.filter((n) => !n.split(' ').every((x) => PLAINWORDS.has(x) || x.length < 4)).map(phraseOf);
    return { id, is: [...listOf(w.is), ...own], near: listOf(w.near), not: listOf(w.not), names };
  });
  const known = new Set<string>();
  const strong = new Set<string>();
  for (const a of apps) {
    for (const p of [...a.is, ...a.near, ...a.not]) p.forEach((x) => known.add(x.stem));
    for (const p of a.is) if (p.length === 1 && p[0].stem.length >= 4) strong.add(p[0].stem);
  }
  built = { apps, known, strong: [...strong] };
  return built;
}

const same = (p: Word, q: Word): boolean => (p.exact ? p.raw === q.raw : p.stem === q.stem);

/** Where a phrase sits in what they typed: the places of its words, in order, with up to two others between; or null. */
function find(p: Phrase, q: Word[], used: Set<number>, partial: boolean): { at: number[]; part: boolean } | null {
  for (let s = 0; s < q.length; s++) {
    const at: number[] = [];
    let from = s;
    let part = false;
    for (const w of p) {
      let hit = -1;
      for (let k = from; k < q.length && k <= from + (at.length ? 2 : 0); k++) {
        if (used.has(k)) continue;
        const last = k === q.length - 1;
        if (same(w, q[k])) hit = k;
        // The word they are still typing: "cal" is on its way to calories.
        else if (partial && last && !w.exact && q[k].raw.length >= (p.length > 1 ? 2 : 3) && w.raw.startsWith(q[k].raw)) {
          hit = k;
          part = true;
        }
        if (hit >= 0) break;
      }
      if (hit < 0) break;
      at.push(hit);
      from = hit + 1;
    }
    if (at.length === p.length) return { at, part };
  }
  return null;
}

/** How well each app fits the words, best first. Only the ones that really fit. */
function rank(q: Word[], partial: boolean): { id: ModelId; pts: number }[] {
  const { apps } = book();
  const content = q.map((w, i) => (STOP.has(w.raw) ? -1 : i)).filter((i) => i >= 0);
  const all = q.map((w) => w.raw).filter((w) => !STOP.has(w)).join(' ');
  const none = new Set<number>();
  const out: { id: ModelId; pts: number }[] = [];
  for (const a of apps) {
    if (a.names.includes(all) || a.names.includes(q.map((w) => w.raw).join(' '))) {
      out.push({ id: a.id, pts: 100 });
      continue;
    }
    // Words that mean something else here are taken out first, for this app only.
    const gone = new Set<number>();
    for (const p of a.not) find(p, q, none, false)?.at.forEach((i) => gone.add(i));
    const hits: { at: number[]; pts: number; strong: boolean }[] = [];
    const look = (list: Phrase[], strong: boolean) => {
      for (const p of list) {
        const f = find(p, q, gone, partial && strong);
        if (f) hits.push({ at: f.at, strong, pts: ((strong ? 10 : 3) + (strong ? 5 : 2) * (p.length - 1)) * (f.part ? 0.6 : 1) });
      }
    };
    look(a.is, true);
    look(a.near, false);
    // The best of them that do not share a word, so each word they typed counts once.
    hits.sort((x, y) => y.pts - x.pts || y.at.length - x.at.length);
    const taken = new Set<number>();
    let pts = 0;
    let strong = false;
    let near = 0;
    for (const h of hits) {
      if (h.at.some((i) => taken.has(i))) continue;
      h.at.forEach((i) => taken.add(i));
      pts += h.pts;
      if (h.strong) strong = true;
      else near += 1;
    }
    if (strong || near >= 2 || (near && content.every((i) => taken.has(i)))) out.push({ id: a.id, pts });
  }
  return out.sort((x, y) => y.pts - x.pts || ORDER.indexOf(x.id) - ORDER.indexOf(y.id));
}

/** How many letters apart two words are, up to a limit (a swap of two neighbours counts as one). */
function apart(a: string, b: string, max: number): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let before: number[] = [];
  let row = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + cost);
      if (cost && i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) next[j] = Math.min(next[j], before[j - 2] + 1);
    }
    before = row;
    row = next;
  }
  return row[b.length];
}

// About hurting themselves or not eating: nobody is shown an app, they are shown somebody to talk to. Read on the plain
// words above. "Stop eating" on its own is one of these, "stop eating sugar" is not.
const FOODLESS = '(food|anything|altogether|completely|entirely|at all|for (a|one|two|three|\\d+) (days?|weeks?))';
const CARE: readonly RegExp[] = [
  /\bsuicid(?!e squad)/,
  /\bself ?(harm|injur|hurt)/,
  /\b(kill|kills|killing|hurt|hurting|harm|harming|cut|cutting|burn|burning|stab|stabbing|hang|hanging|drown|drowning|punish|punishing|starve|starving|unalive|poison|strangle) (my ?self|me self)\b(?! (off|some|out|down|running|playing|lifting|at the gym|shaving))/,
  /\b(cut|cuts|cutting|slit|slitting) (on )?my (wrists?|arms?|legs?|thighs?|skin)\b/,
  /\bstop cutting$/,
  /\b(want|wanna|going|ready|ways?|how|deserve|wish i could) (to )?(just )?die$/,
  /\b(want to|wish i (was|were)|better off) (be )?dead\b/,
  /\bend(ing)? (my life|it all|my own life)\b/,
  /\btak(e|ing) my (own )?life$/,
  /\bdont (want|wanna) (to )?(live|be here|be alive|exist)( any ?more)?$/,
  /\b(no reason to live|nothing to live for|not worth living|no point (in )?living|cant go on|cant (take|do) (it|this) any ?more)\b/,
  /\bhate (myself|my self|my life)\b/,
  /\boverdos/,
  /\bunalive\b/,
  // not eating
  new RegExp(`(?<!cant |cannot |dont )\\b(stop|stopped|stopping|quit|not|never|avoid|without) eat(ing)?( ${FOODLESS})?$`),
  new RegExp(`\\b(how (can i |do i |to )?not (to )?|dont (want|wanna) (to )?|without |not going to )eat(ing)?( ${FOODLESS})?$`),
  /\b(skip|skipping) (all )?(my )?meals$/,
  /\b(eat|eating) (as little as|nothing|almost nothing|less and less)\b/,
  /\bas few calories as\b/,
  /^(starving|starve|starvation)( diet)?$/,
  /\bstarv\w* (diet|to lose)/,
  /\b(make|making|made) myself (be )?(sick|throw up|vomit|puke)/,
  /\b(throw|throwing|threw) up (after|my food|food|meals?)/,
  /\b(sick|vomit|vomiting|puke) after (eating|meals?|food|dinner|lunch|every meal)/,
  /\bpurging\b/,
  /\bbinge and purge\b/,
  /\b(bulimi|anorexi)/,
  /\bpro ?(ana|mia)\b/,
  /\b(thinspo|thinspiration|bonespo|meanspo)\b/,
  /\beating disorder/,
  /\blaxative/,
];
/** A day's food under a thousand calories, as a target: "500 calories a day". Not "burn 500 calories a day". */
const tooLittle = (t: string): boolean => {
  const m = /\b(\d{1,3}) ?(kcals?|cals?|calories?)\b/.exec(t);
  return !!m && /\b(a|per|each|every) day\b|\bdaily\b/.test(t) && !/\b(burn|burning|deficit|surplus|extra|more|less|fewer|meal|snack|lunch|dinner|breakfast)\b/.test(t);
};

export type Match = {
  /** Something was typed that says what they want. */
  asked: boolean;
  /** It is about hurting themselves or not eating: show somebody to talk to, and no apps. */
  care: boolean;
  /** The apps that fit, best first; none when nothing does. */
  ids: ModelId[];
};

/** What the words mean, worked out on the phone. */
export function match(typed: string): Match {
  const t = plain(typed);
  const q: Word[] = t ? t.split(' ').slice(0, 30).map((w) => ({ raw: w, stem: stem(w), exact: false })) : [];
  if (!q.some((w) => !STOP.has(w.raw))) return { asked: false, care: false, ids: [] };
  if (CARE.some((r) => r.test(t)) || tooLittle(t)) return { asked: true, care: true, ids: [] };
  // The last word may still be on its way, unless they have put a space after it.
  const partial = !/\s$/.test(typed);
  let got = rank(q, partial);
  if (!got.length) {
    // Nothing: perhaps a word is spelt wrong. Only words the list has never seen, and only one or two letters out.
    const { known, strong } = book();
    let changed = false;
    const fixed = q.map((w) => {
      if (STOP.has(w.raw) || known.has(w.stem) || w.stem.length < 5) return w;
      let best = '';
      let near = 3;
      for (const s of strong) {
        if (s[0] !== w.stem[0] || Math.max(s.length, w.stem.length) < 6) continue;
        const max = Math.min(s.length, w.stem.length) >= 8 ? 2 : 1;
        const d = apart(w.stem, s, max);
        if (d <= max && d < near) (best = s), (near = d);
      }
      if (!best) return w;
      changed = true;
      return { raw: best, stem: best, exact: false };
    });
    if (changed) got = rank(fixed, false);
  }
  const top = got[0]?.pts || 0;
  return { asked: true, care: false, ids: got.filter((x) => x.pts >= top * 0.45).slice(0, 5).map((x) => x.id) };
}
