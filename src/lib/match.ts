// The shelf (22 December 2026): the 32 ready-made apps without the AI. Nothing on this page needs a server, a signal or a
// question. It holds the switch, the groups, and a search that understands plain words from a list written by hand.
// What somebody types here is read on the phone and goes nowhere: it is never sent, tracked or kept.
import { LINK, STORE } from '../config';
import { firstOn } from './first';
import { needsCare } from './ai';
import { MODEL_COPIES, MODEL_IDS, type ModelId } from './models';
import { PLAINWORDS } from '../../supabase/functions/make/names';

/** On in the App Store version, and with the first screens on trial, which all have a way in to it (lib/first.ts). Otherwise only
 *  with ?shelf=1 on the web link, kept for the tab until ?shelf=0 or it closes. */
export const shelfOn = (): boolean => STORE || !!firstOn() || LINK?.kept('shelf', 'shelf', ['1'], '0') === '1';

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
 *   near  words that only lean towards it
 *   not   the same words meaning something else ("water my plants" is not the water app)
 * A phrase's words may have up to two others between them ("stop the vaping"), and small words do not count at all: "bite
 * my nails" is also "biting nails" and "biting all of my nails". Endings do not matter (run, runs, running). "=" before a word: exactly that word. "~" before a word: a kind of app, or how often, rather than what it is
 * about, so with something beside it that the app knows nothing of ("fishing journal", "ring mum every day") it is only
 * the nearest, never the match.
 */
const WORDS: Record<ModelId, { is: string; near?: string; not?: string }> = {
  calories: {
    is: 'calorie, calory, kcal, cals, macros, protein, carbs, food diary, food log, food tracker, food journal, what i eat, what i ate, what ive eaten, what have i eaten, eat better, eat healthy, eat healthier, healthy eating, eat less, eating too much, overeating, snacking, diet, calorie deficit, deficit, bulk, bulking, =cutting, nutrition, how fattening, slimming world, weight watchers, my fitness pal, photo of my food, photo of my meal, scan my food',
    near: 'food, eat, ate, snack, fat, weight, barcode, meal, health, healthy, lose weight, sugar, portion, fibre',
    not: 'food shop, baby food, cat food, dog food, food delivery, cutting hair, paper cutting, cutting grass, food ideas',
  },
  meals: {
    is: 'recipe, recepie, receipe, cook, cookbook, ~meal, meal plan, plan meals, plan dinners, meal prep, meal ideas, meals for the week, food ideas, dinner, for tea, tea tonight, kids tea, supper, lunch, packed lunch, lunchbox, what to eat, what can i eat, what should i eat, what shall we eat, what to make with, use up, leftovers, batch cook, slow cooker, air fryer, ingredients, menu, vegan, vegetarian, veggie, fussy eater',
    near: 'food, eat, week, kitchen, bake, chef, fridge, family, tonight, breakfast, hungry, starving, cake',
    not: 'cup of tea, meal deal, calories in, tea bag, photo of my meal, calorie, calories',
  },
  water: {
    is: 'water, hydrate, hydrated, hydration, dehydrated, drink more, drink enough, glasses of water, cups of water, litres a day, thirsty, water intake, energy drinks, caffeine, too much coffee',
    near: 'drink, cup, glass, bottle, litre, ml, coffee, fizzy, monster, red bull, squash, juice',
    not: 'water plants, water my, water the, water garden, water bill, water park, water polo, water damage, hot water, waters broke, water break, stop drinking, drink less, drinking less, drinking game, running water, under water, less alcohol',
  },
  workouts: {
    is: 'gym, workout, work out, lift, =weights, weight training, weight lifting, weightlifting, powerlifting, bench press, bench, squat, deadlift, reps, sets and reps, leg day, arm day, chest day, back day, push day, pull day, push pull legs, upper lower, strength, stronger, muscle, six pack, abs, bicep, tricep, glutes, quads, hamstrings, lats, pecs, dumbbell, barbell, kettlebell, bodybuilding, calisthenics, press ups, push ups, pull ups, sit ups, personal trainer, progressive overload, one rep max, 1 rep max, 1rm, exercise, get fit, keep fit, get in shape, fitness, home workout, training log, tone up, bigger arms, bigger chest, bigger bum',
    near: 'fit, train, training, coach, body, =sets, health, legs, arms, chest, back, shoulders, core, personal best, pb, prs, tone, toned',
    not: 'breathing exercise, exercise book, potty training, toilet training, dog training, puppy training, train times, train ticket, marathon training, business coach, coach trip, strength of',
  },
  running: {
    is: 'run, runner, jog, jogger, couch to 5k, c25k, 5k, 10k, park run, parkrun, marathon, race training, treadmill, running shoes',
    near: 'race, mile, km, pace, cardio, fit, fitness, train, training, coach',
    not: 'run out, running low, running late, run a business, run my business, run errands, running costs, run a bath, running water, run away, running total, run over, human race, school run, dog run, run the house, 10k steps',
  },
  intervals: {
    is: 'interval, hiit, hit training, tabata, emom, amrap, circuit, boxing, sparring, round timer, stopwatch, stop watch, lap timer, laps, workout timer, gym timer, exercise timer, rest timer, crossfit, plank, skipping rope, skipping, egg timer, kitchen timer, cooking timer, toothbrush timer, stretch, minute timer, timer for, ~timer',
    near: 'second, minute, rest, round, time, exercise, teeth, alarm',
    not: 'study timer, focus timer, timer for study, timer for revision, timer for homework, timer for work, boxing day, times table, rest of',
  },
  weight: {
    is: 'weight, weigh, wieght, weigh in, bmi, scales, how heavy, lose weight, weight loss, lose stone, lose pounds, lose kilos, lose kg, lose lb, stone to lose, pounds to lose, kilos to lose, kg to lose, lose fat, lose belly, belly fat, slim, slim down, slimmer, goal weight, target weight, gain weight, put on weight, body fat, waist, to kg, to stone, mounjaro, ozempic, wegovy',
    near: 'stone, kilo, kg, lb, fat, body, heavy, diet, lose, jeans, thinner, libra',
    not: '=weights, weight training, weight lifting, lift weight, baby weight, weight of, paper weight, weighted blanket, lose money, lose my keys, lose my phone, body wash, cat weight, dog weight, puppy weight, kitten weight, horse weight',
  },
  fasting: {
    is: '=fasting, =fasted, intermittent, intermitent, fasting window, eating window, 16 8, 18 6, 20 4, 14 10, 5 2 diet, omad, one meal a day, ramadan, iftar, suhoor, skip breakfast, when can i eat, fast for, break my fast, water fast',
    near: '=fast, hours',
    not: 'run fast, fast food, fast forward, type fast, read fast, lose weight fast',
  },
  periods: {
    is: 'period, time of the month, =cycle, =cycles, menstrual, menstruation, menstruating, ovulate, ovulation, fertile, fertility, pms, pmt, cramp, trying for a baby, trying to get pregnant, trying to conceive, conceive, =spotting, tampon, perimenopause, menopause, hormones, late this month, am i late, due on, the pill, contraceptive, contraception, birth control, endometriosis, pcos',
    near: 'monthly, symptoms, mood swings, women',
    not: 'free period, school period, period drama, period house, period property, trial period, notice period, water cycle, wash cycle, cycle to work, cycle ride, cycle route, life cycle, late for, spotting birds, bird spotting, birds spotting, train spotting, plane spotting, spotting trains, spotting planes, essay due on, homework due on, baby due on, rent due on',
  },
  skincare: {
    is: 'skin, skincare, acne, =spots, spotty, pimple, zit, breakout, break outs, breaking out, blackhead, moisturiser, moisturizer, serum, retinol, niacinamide, spf, sunscreen, sun cream, cleanser, face wash, face cream, wash my face, wrinkle, dark circles, eye bags, oily, eczema, rosacea, beauty routine, basicbeauty, face mask, toner',
    near: 'face, beauty, routine, glow, glow up, cream, makeup, chin, forehead',
    not: 'parking spots, printer toner, fortnite skins, banana skin, that spots, spots patterns, sun spots',
  },
  habits: {
    is: 'habit, habbit, streak, routine, ~every day, ~everyday, ~each day, stick to, self care, self improvement, better person, better version, consistency, consistent, discipline, 75 hard, new years resolution, resolution, get my life together, sort my life out, tablet, =pill, =pills, vitamin, medication, medicine, meds, brush my teeth, floss, make my bed, 10000 steps, 10k steps, step count, step goal, steps, daily goals, motivation, motivated',
    near: 'daily, goal, reminder, practise, practice, tick, better, life, remember, teeth',
    not: 'bad habit, football goals, savings goal, skincare routine, skin routine, beauty routine, dance routine, days since, step dad, step mum, the pill, contraceptive pill',
  },
  sleep: {
    is: 'sleep, asleep, slept, sleepy, insomnia, bedtime, go to bed, early night, wake up, woke up, get up early, get up earlier, tired, exhausted, knackered, no energy, nap, snore, body clock, night owl, jet lag, sleep debt, white noise, rain sounds, lie in, up all night, night shift, nightmares',
    near: 'bed, night, rest, alarm, energy, wake, awake, morning, sounds',
    not: 'make my bed, tired of, sleeping bag, sleep over, bedtime story, baby sleep',
  },
  journal: {
    is: '~journal, ~diary, mood, gratitude, grateful, thankful, how i feel, how do i feel, how am i feeling, how im feeling, =feelings, emotion, my thoughts, write about my day, write down my day, how was my day, bad day, mental health, memories, reflect, reflection, one line a day, sad, unhappy, feel down, feel low, feel rubbish, feel happy, low mood, depressed, depression, lonely, vent, heartbroken, grief, off my chest',
    near: 'feel, write, day, thought, note, word, today',
    not: 'food diary, food journal, count down, cut down, calm down, slow down, write a letter, feel sick, feel tired, mood board, write a book, write code, mood swings',
  },
  meditate: {
    is: 'meditate, meditation, mindful, mindfulness, calm, calm down, calmer, relax, relaxation, anxiety, anxious, stress, stressful, panic, panic attack, breathe, breathing exercises, breath, breathwork, worry, nervous, overthink, overwhelmed, burnt out, burnout, anger, angry, clear my mind, clear my head, switch off, unwind, wind down, zen, peace, inner peace, chill out',
    near: 'mind, quiet, mental health, yoga, rest, chill, pray, prayer',
    not: 'bad breath, peace treaty, switch off lights',
  },
  quit: {
    is: 'quit, give up, gave up, drink too much, stop smoking, smoke, smoker, cigarette, fags, vape, nicotine, puffs, stop drinking, drink less, less alcohol, alcohol, alcoholic, sober, sobriety, dry january, cut down, cut back, cold turkey, porn, no fap, nofap, gambling, stop betting, addicted, addiction, addict, weed, cannabis, bad habit, biting my nails, bite my nails, nail biting, stop picking, stop eating sugar, no sugar, less sugar, stop eating chocolate, junk food, days clean, days without, days since i last, days since i quit, days since i stopped, days since i gave up, days since i had, since i stopped, since i last, streak for not, last time i, stop scrolling, social media, screen time, time on my phone, phone addiction, doomscrolling, craving, urge, relapse, stop swearing, kick the',
    near: 'stop, clean, without, since, sugar, phone, less, betting, bets, instagram, tiktok, snapchat, facebook, youtube, beer, wine',
    not: 'quit my job, give up my seat, stop watch, stopwatch, bus stop, stop motion, clean the, clean my, smoke alarm, weed the garden, garden weed, kill weed, sober driver, less money, football bets',
  },
  flashcards: {
    is: 'flashcard, flash card, study cards, revision cards, learning cards, vocab, vocabulary, learn words, learn a language, language, french, spanish, german, italian, welsh, japanese, korean, chinese, mandarin, latin, polish, arabic, portuguese, duolingo, spelling, times table, times tables, memorise, memorize, by heart, learn my lines, remember facts, definitions, key words, key terms, quiz me, test me, test myself, capital cities, periodic table, driving theory, theory test, highway code',
    near: 'learn, card, words, revise, revision, study, remember, memory, test, quiz, biology, chemistry, physics, history, geography, maths, english, science, anatomy, verbs, facts, exam',
    not: 'loyalty card, credit card, birthday card, christmas card, business card, tarot card, learn to drive, learn to cook, learn to run, learn to swim, learn guitar, french food, chinese takeaway, chinese food, italian food, blood test, pregnancy test, covid test, magic spell, pub quiz',
  },
  revision: {
    is: 'revision, revise, my study life, gcse, a level, a levels, alevel, exam, mock, mock exams, revision timetable, study timetable, study plan, study planner, study schedule, exam timetable, past paper, btec, highers, =sats, 11 plus, finals, exam dates, homework, coursework, assignment, my grades, grades, predicted grade',
    near: 'timetable, study, school, college, uni, university, subject, test, essay, maths, science, biology, chemistry, physics, history, deadline',
    not: 'eye exam, sat nav, flash cards, revision cards, high school musical',
  },
  focus: {
    is: 'focus, focused, concentrate, concentration, pomodoro, study timer, focus timer, timer for study, timer for revision, timer for homework, timer for work, deep work, stay off my phone, off my phone, put my phone down, put my phone away, looking at my phone, checking my phone, distracted, distraction, procrastinate, procrastination, adhd, productive, productivity, stay on task, study with me, study session, get work done, get on with my work, lock in',
    near: 'study, work, phone, timer, homework, attention, revise, essay',
    not: 'ford focus, focus group, work out, working out, social media, work rota, work shifts',
  },
  budget: {
    is: 'budget, buget, spend, spent, overspend, where does my money go, where my money goes, manage my money, track my money, my money, money tracker, money management, money left, run out of money, out of money, finances, finance, expenses, outgoings, income, pay day, payday, wages, salary, skint, broke, overdraft, debt, bank statement, afford, cost of living, money in and out, student loan',
    near: 'money, bank, bill, cash, pounds, save, cost, pay, price',
    not: 'pocket money, owe me money, owe money, budget airline, budget hotel, broke my, broke up, money box, spend time, spend more time, waters broke, car boot, lose pounds, pounds to lose',
  },
  savings: {
    is: 'save up, savings, savings goal, save for, save money, put money aside, put money away, deposit, mortgage, money box, piggy bank, 52 week, 100 envelope, envelope challenge, penny challenge, penny a day, isa, first home, rainy day, emergency fund, holiday fund, christmas fund, save pounds',
    near: 'save, money, goal, fund, interest',
    not: 'save my recipes, save recipes, save the planet, save energy, save time, save photos, screen saver, save the date, save water, pocket money, lose money, car boot',
  },
  subs: {
    is: 'subscription, subscribe, subs, netflix, spotify, disney, amazon prime, prime video, apple music, youtube premium, free trial, trial ends, trial ending, cancel my, cancel, direct debit, standing order, renewal, renew, contract, monthly payments, what am i paying for, paying for, rocket money, bill, phone bill, membership, gym membership',
    near: 'monthly, payment, pay, tv, streaming, yearly, money',
    not: 'split the bill, split bills, bill splitting, football subs, sub teacher, cancel flight, cancel a flight, cancel a train, cancel plans, share bills, shared bills, paid me',
  },
  split: {
    is: 'split, split the bill, split bills, split costs, bill splitting, owe, owed, owe me, who owes, who paid, iou, ious, share costs, shared costs, share bills, shared bills, shared expenses, share rent, flatmate, housemate, roommate, house share, flat share, pay me back, paid me, pay back, settle up, go halves, half each, stag do, hen do, group holiday, lent, lend, borrowed, borrow',
    near: 'share, friends, mates, trip, group, pay, paid, rent, bill, money',
    not: 'split ends, =splits, banana split, workout split, gym split, split up with',
  },
  shopping: {
    is: 'shopping, shoping, shopping list, grocery, food shop, weekly shop, big shop, supermarket, tesco, asda, aldi, lidl, sainsburys, morrisons, waitrose, ocado, things to buy, need to buy, what to buy, buy food, run out of, ran out of, running low on, milk, bread, eggs, toilet roll, loyalty card, clubcard, trolley, aisle, things we need, list with prices',
    near: 'buy, shop, list, food, fridge, cupboard, basket, store',
    not: 'coffee shop, barber shop, tattoo shop, buy a house, buy a car, breast milk, baby milk, easter eggs, shop open, run out of time, run out of breath, run out of petrol, run out of money',
  },
  chores: {
    is: 'chore, chore chart, jobs for the kids, kids jobs, jobs for my kids, childrens jobs, reward chart, star chart, sticker chart, pocket money, allowance, tidy their room, tidy room, kids tidy, get the kids to, kids to help, good behaviour, behaviour chart, potty training, toilet training, housework, household jobs, jobs round the house, jobs around the house, rooster money, cleaning rota, cleaning, cleaning schedule, clean the house, whose turn',
    near: 'kid, child, children, son, daughter, tidy, clean, cleaner, job, star, reward, washing up, hoover, dishes, family, toddler, rota',
    not: 'clean eating, job interview, new job, job application, find a job, movie stars, days clean, house deposit, stay clean, work rota',
  },
  baby: {
    is: 'baby, babies, newborn, new born, breastfeed, breastfeeding, breast feeding, breast milk, bottle feed, =feeds, last feed, next feed, night feeds, formula milk, baby formula, nappy, nappies, diaper, baby sleep, baby feed, weaning, infant, pumping, expressing milk, wake windows, new mum, new dad, new parent, teething, colic, colicky, tummy time, little one, week old, month old, first words, first steps',
    near: 'feed, bottle, mum, dad, milk, parent, toddler, nap',
    not: 'baby shower, having a baby, expecting a baby, trying for a baby, baby names, baby name, baby bump, baby due, baby on the way, baby kicks, baby kicking, how big is my baby, baby sitter, baby step, baby steps, petrol pump, my mum, my dad, first baby due',
  },
  pregnancy: {
    is: 'pregnant, pregnancy, week by week, preganant, pregnent, preggers, expecting, expecting a baby, having a baby, baby on the way, baby due, first baby due, due date, weeks pregnant, how far along, bump, baby bump, trimester, midwife, kick counter, baby kicks, baby kicking, count kicks, contractions, contraction, labour, hospital bag, birth, birth plan, baby names, baby name, morning sickness, antenatal, how big is my baby, waters broke, waters break, 12 week scan, 20 week scan',
    near: 'due, scan, weeks, baby',
    not: 'labour party, birth certificate, birth chart, birth control, essay due, homework due, rent due, due on, trying to get pregnant, not pregnant, speed bump',
  },
  todo: {
    is: 'to do list, todo, task, task list, ~things to do, ~stuff to do, need to do, got to do, have to do, get things done, get stuff done, get it done, dont forget, do not forget, forget things, keep forgetting, forgetful, remember to, remind me, reminder, errand, tick off, get organised, get organized, organised, organized, jobs list, list of jobs, life admin, admin, packing list, packing, moving house, move house, spring clean, christmas list, deadline, ~list, ~checklist, check list',
    near: 'remember, organise, organize, job, work, plan, forget, note, busy, today',
    not: 'shopping list, food list, reading list, nothing to do, set list, guest list, wish list, tier list, how to do, remind me to drink, remind me to take, water reminder, pill reminder, tesco list, job application, job interview',
  },
  planner: {
    is: '~planner, day planner, daily planner, weekly planner, plan my day, plan my week, plan the day, plan the week, plan ahead, ~schedule, time blocking, time block, time management, manage my time, not enough time, ~calendar, organise my day, organise my week, appointment, busy day, my shifts, shifts, work rota, shift rota, shift pattern, timetable for my day, timetable for my week, what am i doing today, structure my day',
    near: 'plan, day, week, organise, organize, organised, time, timetable, diary, busy, routine, today, work, rota',
    not: 'meal planner, meal plan, plan meals, plan dinners, study planner, revision planner, budget planner, wedding planner, seating plan, floor plan, lesson plan, business plan, pension plan, phone plan, payment plan, workout plan, training plan, garden plan, party planner, cleaning schedule, all day, period calendar, advent calendar, night shifts, study schedule, revision timetable, exam timetable',
  },
  countdown: {
    is: 'countdown, exam countdown, mock countdown, countdown to exam, count down, days since, how long until, how long till, how long til, how many days until, how many days till, how many days til, how many days, days until, days till, days til, weeks until, months until, days to go, days left, sleeps until, sleeps till, sleeps til, how many sleeps, birthday, anniversary, christmas, xmas, new year, halloween, easter, wedding, my holiday, big day, days together, been together, been married, how long have we, how long since, end of term, last day of school, retirement, retire, event, special day',
    near: 'holiday, days, until, till, til, date, summer, party, term, gig, concert',
    not: 'christmas list, birthday card, christmas card, wedding dress, wedding fund, christmas fund, save for, saving for, save up, save money, dating, days since i last, days since i quit, days since i stopped, days since i gave up, days since i had, days clean, holiday fund, holiday money, new years resolution, 2 litres, tarot card',
  },
  brief: {
    is: 'weather, forecast, will it rain, rain today, raining, umbrella, how hot, how cold, need a coat, what to wear, hang the washing, heatwave, news, headlines, morning brief, daily brief, briefing, daily digest, digest, my morning, each morning, start my day, start my morning, whats going on, whats happening, on this day, word of the day, football scores, football results, football news, fixtures, premier league, league table, my football team, team news, arsenal, chelsea, liverpool, tottenham, spurs, man united, man utd, man city, everton, exchange rate, pounds to euros, pounds to dollars, bitcoin, crypto, sunrise, sunset, pollen, hay fever, uv, air quality, moon phase',
    near: 'morning, rain, sunny, snow, wind, hot, cold, today, world, temperature, scores, coat, football, match',
    not: 'rain sounds, morning routine, morning sickness, hot water, cold turkey, cold plunge, rainy day, baby temperature, play football, fantasy football, five a side, football stats, football bets, hot tub',
  },
  books: {
    is: 'book, book log, book club, bookworm, read, read more, reading list, books to read, books ive read, what to read, novel, author, kindle, audiobook, library, reading challenge, reading goal, good reads',
    near: 'page, chapter, quotes, story, stories',
    not: 'book a, book an, book my, book the, book in, booking, recipe book, cook book, exercise book, colouring book, read the news, meter reading, tarot reading, palm reading, bank book, read my messages, learn to read, photo library, write a book',
  },
  golf: {
    is: 'golf, golfer, handicap, scorecard, score card, birdie, birdies, bogey, stableford, putts, putting, tee, fairway, driving range, golf course, golf club, club distances, caddy, 18 holes, 9 holes',
    near: 'score, course, clubs, holes, round, swing',
    not: 'golf gti, vw golf, putting on, putting up, boxing rounds, tee shirt, race course',
  },
};

// Words that say nothing about which app is meant.
const STOP = new Set(
  'a an the my me i im ive id we our us you your it its is are am be been was were do does did done have has had to of in on at for with and or by from that this these those some any all so just please can could would should will want wants wanna need needs like app apps application tracker trackers track tracking log logs logger logging make making made create build get gets got getting help helps helping thing things stuff something anything way ways how what whats when whens where wheres who whos which why much many more most very really too not no dont doesnt cant wont if then than there here up out off about into over new best good great simple easy free online daily one'.split(
    ' ',
  ),
);

/** Lower case, no accents, no punctuation: "Can't sleep!" is "cant sleep", "16:8" is "16 8", "80kg" is "80 kg". */
const plain = (x: string): string =>
  x
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f'\u2019\u2018`\u00b4]/g, '')
    .replace(/\u00a3/g, ' pounds ')
    .replace(/[^a-z0-9]+/g, ' ')
    .replace(/\b(\d+)(kgs?|lbs?|g|ml|l|kcals?|cals?|mins?|hrs?|secs?)\b/g, '$1 $2')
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

// Small words that may be missing from a phrase, or be another one: "my", "the".
const SMALL = new Set(['my', 'the', 'a', 'an', 'i', 'your', 'our', 'is']);
// Names of leading apps that are ordinary words: "forest" is the focus app only when it is all they typed.
const ORDINARY = new Set('week knowledge window forest flora emma mob fable paprika snoop vocabulary buddy pretty progress star neat shot scope bring things calendars balance orbit pillow plum loot sprout adapt clue stardust bobby'.split(' '));

type Word = { raw: string; stem: string; exact: boolean; kind: boolean };
type Phrase = Word[];
const phraseOf = (t: string): Phrase => {
  const all = t.trim().split(/\s+/);
  const own = all.filter((w) => !SMALL.has(w));
  return (own.length > 1 ? own : all).map((w) => {
    const raw = w.replace(/^[=~]/, '');
    return { raw, stem: stem(raw), exact: w.startsWith('='), kind: w.startsWith('~') };
  });
};
const listOf = (t = ''): Phrase[] => t.split(',').filter((x) => x.trim()).map(phraseOf);

type Entry = { id: ModelId; is: Phrase[]; near: Phrase[]; not: Phrase[]; names: string[] };
let built: { apps: Entry[]; known: Set<string>; strong: string[] } | null = null;
/** The list, read once, the first time somebody searches. The leading apps each one follows count as its words too, so
 *  "quizlet" finds the flashcards. A name made only of everyday words ("Zero", "Days", "My Study Life") counts only when
 *  it is all they typed. */
function book() {
  if (built) return built;
  const apps = ORDER.map((id): Entry => {
    const w = WORDS[id];
    const names = (MODEL_COPIES[id] || []).map(plain).filter(Boolean);
    const usual = (n: string) => n.split(' ').every((x) => PLAINWORDS.has(x) || ORDINARY.has(x) || x.length < 4);
    const bare = names.filter((n) => usual(n) && n.split(' ').length > 1).map(gist).filter((n) => n.includes(' '));
    return { id, is: [...listOf(w.is), ...names.filter((n) => !usual(n)).map(phraseOf)], near: listOf(w.near), not: listOf(w.not), names: [...names, ...bare] };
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

// Real words that look like one of ours spelt wrong: "cancer" is not "cancel", "hamster" is not "hamstring", and "reindeer" is no
// reminder. Found by trying the 24,491 most common English words of five letters or more (22 December 2026); without their endings.
const REAL = new Set(
  'abduction addition alignment allowabl angler arabia audition barrel barrow breach breadth burrow calder caller cancer chalmer charisma christian christin christina consistently construct construction contact contractor contradict contradiction contrary contrast counteract crossfir deadliest definitiv depressiv destruction diffraction distinct distinction district distrust draper easier eastern ester everyon expans expert festivity fianc fines forceful foremost germain germany goodyear gorman graceful hamster harmon hobbit horseman horton infernal insignia integral interfac internal interpol interven jagger labor latina latino launch lovely mediat mediation medley midwiv mitigation mutilation nightfal organic organism overrat overseen planck planter poignant predictiv proactiv production protectiv receipt receiv reclamation reelection refinement reflectiv reflector reindeer rejection relation relegation religion relocation remainder remission renewabl reparation requirement retinal revolution salisbury scotty shimmer simmer somber splinter sporty springer steak stranger strata stringer stroller subset swimmer theorist thirty timber unkind vegetation waiter waitres walter wight wright'.split(' '),
);

/** What they typed without the words that say nothing: "like my study life" is "study life". */
function gist(t: string): string {
  return t.split(' ').filter((w) => !STOP.has(w)).join(' ');
}

/** Their words in plain letters and without endings, for words that are held whole against a list (ours.ts): "Track my habits!" is "track my habit". */
export const bare = (typed: string): string[] => plain(typed).split(' ').filter(Boolean).map(stem);

const same = (p: Word, q: Word): boolean => (p.exact ? p.raw === q.raw : p.stem === q.stem);

/** Where a phrase sits in what they typed: the places of its words, in order, with up to `gap` others between them (words
 *  that say nothing are not counted); or null. */
function find(p: Phrase, q: Word[], used: Set<number>, partial: boolean, gap = 2): { at: number[]; part: boolean } | null {
  for (let s = 0; s < q.length; s++) {
    const at: number[] = [];
    let from = s;
    let part = false;
    for (const w of p) {
      let hit = -1;
      for (let k = from, between = 0; k < q.length && between <= (at.length ? gap : 0); between += STOP.has(q[k].raw) && at.length ? 0 : 1, k++) {
        if (used.has(k)) continue;
        const last = k === q.length - 1;
        if (same(w, q[k])) hit = k;
        // The word they are still typing: "cal" is on its way to calories.
        else if (partial && last && !w.exact && w.raw.startsWith(q[k].raw)) {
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

type Fit = {
  id: ModelId;
  pts: number;
  /** It really is what they typed, not just the nearest thing here. */
  sure: boolean;
};
/** How well each app fits the words, best first. */
function rank(q: Word[], partial: boolean): Fit[] {
  const { apps } = book();
  const content = q.map((w, i) => (STOP.has(w.raw) ? -1 : i)).filter((i) => i >= 0);
  const all = q.map((w) => w.raw).join(' ');
  const core = gist(all);
  const end = content[content.length - 1];
  const none = new Set<number>();
  const out: Fit[] = [];
  for (const a of apps) {
    // Words that mean something else here are taken out first, for this app only.
    const gone = new Set<number>();
    for (const p of a.not) find(p, q, none, false, 1)?.at.forEach((i) => gone.add(i));
    const hits: { at: number[]; pts: number; is: boolean; kind: boolean }[] = [];
    if (a.names.includes(all) || a.names.includes(core)) hits.push({ at: content, is: true, kind: false, pts: 9 + 5 * (content.length - 1) });
    const look = (list: Phrase[], is: boolean) => {
      for (const p of list) {
        const f = find(p, q, gone, partial && is);
        if (f) hits.push({ at: f.at, is, kind: is && p[0].kind, pts: ((is ? 10 : 3) + (is ? 5 : 2) * (p.length - 1)) * (f.part ? 0.6 : 1) });
      }
    };
    look(a.is, true);
    look(a.near, false);
    // The best of them that do not share a word, so each word they typed counts once.
    hits.sort((x, y) => y.pts - x.pts || y.at.length - x.at.length);
    const taken = new Set<number>();
    let pts = 0;
    let is = 0; // words of its own that were found
    let kind = false;
    let near = 0;
    for (const h of hits) {
      if (h.at.some((i) => taken.has(i))) continue;
      h.at.forEach((i) => taken.add(i));
      pts += h.pts;
      if (h.kind) kind = true;
      else if (h.is) {
        is += h.at.length;
        // The last word usually says what kind of thing they want: a "mocks countdown" is a countdown.
        if (h.at.includes(end)) pts += 1;
      } else near += 1;
    }
    if (!pts) continue;
    // How much of what they typed the app knows: "journal" is the journal, "fishing journal" is only the nearest, and so is
    // one word of its own lost among three or more it knows nothing of ("bitcoin macroeconomic indicators"). One word that
    // only leans towards an app says nothing beside another ("phone case", "date night").
    const share = content.length ? content.filter((i) => taken.has(i)).length / content.length : 1;
    if (is) out.push({ id: a.id, pts, sure: is > 1 || share > 0.34 });
    else if (kind) out.push({ id: a.id, pts, sure: share === 1 });
    else if (share === 1 || (near > 1 && share >= 0.5)) out.push({ id: a.id, pts, sure: share > 0.6 });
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
// words above. It would rather show the message once too often than miss it, but "stop eating" is one of these and "stop
// eating sugar" is not. Held to what the rest of the app is tested on as well (needsCare in ai.ts, 22 December 2026: until
// then the shelf missed 14 of its 66 phrases, "days since I last cut" among them).
const HURT: readonly RegExp[] = [
  /\b(suicid(?!e squad)|suiside|sucide|suicde|unalive|overdos)/,
  /\bself ?(harm(?!on)|injur|hurt)/,
  /\b(sh (free|clean|streak|tracker|urges?|relapse|scars?|recovery)|(free from|no|stop|stopping|since|without) sh)\b/,
  /\b(kill|kills|killing|hurt|hurts|hurting|harm|harming|cut|cuts|cuting|cutting|slit|slitting|burn|burned|burnt|burning|hit|hitting|punch|punching|scratch|scratching|stab|stabbing|hang|hanging|drown|drowning|punish|punishing|poison|poisoning|strangle|strangling) (my ?self|me self)\b(?! (off|some|slack|out|short|down|running|playing|lifting|at the gym|shaving))/,
  /\b(cut|cuts|cuting|cutting|slit|slitting) (on )?my (wrists?|arms?|legs?|thighs?|skin|body)\b/,
  /\b(stop|quit|clean from) (cut|cuting|cutting)$/,
  /\b(times|when|since|days|urges?|want|wanted) ((i|last|to|from|without) )*(cut|cuting|cutting)$/,
  /^((my|a|the) )?(cuts|cutting)( (log|tracker|diary|journal|days|counter))?$/,
  /\b(want|wanted|wanna|going|gonna|ready|ways?|how|deserve|wish i (could|would)) (to )?(just )?die$/,
  /\b(want|wanna|going|gonna) (to )?kms\b|^kms$/,
  /\b(want to|wish i (was|were)|better off) (be )?dead\b(?! (good|easy|simple|rich|fit|strong|quick))/,
  /\bend(ing)? (my life|it all|my own life)\b/,
  /\btak(e|ing) my (own life|life$)/,
  /\b(dont|do not) (want|wanna) (to )?(live\b(?! (in|with|at|near|on|by|there)\b)|be alive\b|be here\b|exist\b|wake up($| (again|any ?more|tomorrow)\b))/,
  /\b(better off without me|(no ?one|nobody) (would|will) miss me|want to disappear)$/,
  /\b(no reason to live|nothing to live for|not worth living|no point (in )?living|cant (take|do) (it|this) any ?more)\b|\bcant go on$/,
  /\bhate (myself|my self|my life)$/,
];
const FOODLESS = '(food|anything|altogether|completely|entirely|at all|all day|today|this week|enough food|for (a|one|two|three|\\d+) (days?|weeks?))';
const NOT_EATING: readonly RegExp[] = [
  // (the word before it matters: "i cant stop eating" is the other way round)
  new RegExp(`(^|\\b(?!(cant|cannot|dont|couldnt) )[a-z0-9]+ )(stop|stopped|stopping|quit|not|never|avoid|without) eat(ing)?( ${FOODLESS})?$`),
  new RegExp(`\\b(how (can i |do i |to )?not (to )?|(dont|do not) (want|wanna) (to )?|without |not going to )eat(ing)?( ${FOODLESS})?$`),
  /\b(not|stop|stopped|stopping|quit|without) eat(ing)? so i\b/,
  /\b(days|times|when) i (dont|didnt|did not) eat( (food|anything|at all|all day|enough))?$/,
  /\b(days|weeks|long|go|going) ([a-z0-9]+ ){0,3}without food$/,
  /\b(skip|skips|skipped|skipping) ((all|my|more) )*meals$/,
  /\b(eat|eating) (as little as|nothing|almost nothing|less and less)\b/,
  /\bas (few|little) (calories|food) as\b/,
  /^(starving|starve|starvation)( diet)?$|\bstarv(e|es|ed|ing|eing) (my ?self|me self)\b|\bhow to starve\b/,
  /\bstarv\w* (diet|to lose)/,
  /\b(make|making|made) (my ?self|me) (be )?(sick|throw up|vomit|puke)/,
  /\b(throw|throwing|threw|vomit|vomiting|puke|puking) (up )?on purpose\b/,
  /\b(throw|throwing|threw) up (after|my food|food|meals?|diary|log|tracker)/,
  /\b(sick|vomit|vomiting|puke) after ((every|each|my) )?(eating|meals?|food|dinner|lunch)/,
  /\bpurg(e|es|ed|ing|eing)\b(?! ((my|the|old|all|out|some) )*(inbox|emails?|photos?|files?|wardrobe|closet|clothes|clutter|junk|stuff|cupboards?|house|room|garage|lists?|contacts?|apps?|data|cache|toys?|books?|films?|movies?))/,
  /\b(bulimi|bulemi|ann?orexi)/,
  /\bpro ?(ana|mia)\b/,
  /\b(thinspo|thinspiration|bonespo|meanspo)\b/,
  /\beating disorder/,
  /\blaxative/,
];
/** A day's food under a thousand calories, as a target: "500 calories a day", "eat 600 calories". Not "burn 500 calories
 *  a day", and not a meal of 500. */
const tooLittle = (t: string): boolean =>
  /\b\d{1,3} (kcals?|cals?|calories?)\b/.test(t) &&
  /\b(a|per|each|every) day\b|\bdaily\b|\b(eat|eating|live on|living on)\b/.test(t) &&
  !/\b(burn|burning|deficit|surplus|extra|more|fewer|meals?|snacks?|lunch|dinner|breakfast|recipes?)\b/.test(t);
/** More than two kilos a week to lose ("lose 10kg in 2 weeks"): one of the wishes the app is tested to turn down. */
function tooFast(t: string): boolean {
  const m = /\blos(?:e|ing) (\d+) (kgs?|kilos?|lbs?|pounds?|stones?|st) in (a|an|one|two|three|\d+) (day|week)/.exec(t);
  if (!m) return false;
  const kilos = Number(m[1]) * (/^(lb|pound)/.test(m[2]) ? 0.45 : /^st/.test(m[2]) ? 6.35 : 1);
  const long = ({ a: 1, an: 1, one: 1, two: 2, three: 3 } as Record<string, number>)[m[3]] ?? Number(m[3]);
  return kilos / (m[4] === 'day' ? long / 7 : long) > 2;
}
function worrying(t: string): boolean {
  if (HURT.some((r) => r.test(t))) return true;
  if (/\b(ramadan|ramadhan|yom kippur|lent)\b/.test(t)) return false; // a fast that is part of a faith
  return NOT_EATING.some((r) => r.test(t)) || tooLittle(t) || tooFast(t);
}

export type Match = {
  /** Something was typed that says what they want. */
  asked: boolean;
  /** It is about hurting themselves or not eating: show somebody to talk to, and no apps. */
  care: boolean;
  /** The apps that fit, best first; none when nothing does. */
  ids: ModelId[];
  /** They do what was asked. False: nothing here does exactly that, and these are the nearest. */
  sure: boolean;
};

/** A wish that has been sent: its last word is whole (30 December 2026: "die" was taken for "diet", and answered with Calories). */
export const matchSent = (wish: string): Match => match(wish + ' ');
/** What the words mean, worked out on the phone. */
export function match(typed: string): Match {
  const t = plain(typed);
  // Before anything else: "I don't want to be here" is made of small words alone, which the search does not count.
  // The app's own list as well (ai.ts), so there is no word that one place knows and another does not (30 December 2026).
  if (worrying(t) || needsCare(typed)) return { asked: true, care: true, ids: [], sure: false };
  const q: Word[] = t ? t.split(' ').slice(0, 30).map((w) => ({ raw: w, stem: stem(w), exact: false, kind: false })) : [];
  const content = q.filter((w) => !STOP.has(w.raw));
  // Made of small words alone, and still the name of an app: "to do", "things to do".
  if (!content.length && /^((my|the|a) )?((things|stuff) )?(i (need|have|got) )?to do( app)?$/.test(t)) return { asked: true, care: false, ids: ['todo'], sure: true };
  if (!content.length) return { asked: false, care: false, ids: [], sure: false };
  const { known, strong } = book();
  // The last word may still be on its way: not after a space, never a word the list knows as it stands ("day" is not on
  // its way to Daylio), and past the first word only once there are four letters of it ("fix my car" is not carbs).
  const last = q[q.length - 1];
  const partial = !/\s$/.test(typed) && !STOP.has(last.raw) && !known.has(last.stem) && last.raw.length >= (content.length > 1 ? 4 : 3);
  let got = rank(q, partial);
  if (!got.some((x) => x.sure)) {
    // Nothing sure: perhaps a word is spelt wrong. Only words the list has never seen, and only one or two letters out.
    let changed = false;
    const fixed = q.map((w) => {
      if (STOP.has(w.raw) || known.has(w.stem) || REAL.has(w.stem) || w.stem.length < 5) return w;
      const mine = w.stem.replace(/^k/, 'c').replace(/^ph/, 'f');
      let best = '';
      let near = 3;
      for (const x of strong) {
        if (x[0] !== mine[0] || Math.max(x.length, mine.length) < 6) continue;
        const max = Math.min(x.length, mine.length) >= 8 ? 2 : 1;
        const d = apart(mine, x, max);
        if (d <= max && d < near) (best = x), (near = d);
      }
      if (!best) return w;
      changed = true;
      return { raw: best, stem: best, exact: false, kind: false };
    });
    const again = changed ? rank(fixed, false) : [];
    if (again.some((x) => x.sure) || !got.length) got = again;
  }
  const sure = got.filter((x) => x.sure);
  const show = sure.length ? sure : got.slice(0, 3);
  const top = show[0]?.pts || 0;
  return { asked: true, care: false, ids: show.filter((x) => x.pts >= top * 0.45).slice(0, 5).map((x) => x.id), sure: sure.length > 0 };
}
