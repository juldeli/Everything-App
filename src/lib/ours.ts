// A wish that is plainly one of our own ready-made apps ("a habit tracker"), answered by the phone (24 December 2026, claude/Cost deep dive 24 Dec.md, job 5).
//
// The first step cost 11 cents to say which of our apps it is, which we know; four looks, which are below; and two questions whose answers were then
// written in by the AI for another 25. Here all of it comes from this file: the look is picked, the app's own extras are offered, and it opens. No AI,
// so nothing is sent and nothing is spent. Whatever else they want is a change, asked for inside the app.
//
// Only when the words say nothing but the kind: "a sleep tracker" is ours, "a sleep tracker for night shifts" is asked about as ever, and so is a
// wish that names another app. What they typed is held whole against SAID, so there is no guessing.
//
// The first look of each is the app as it was made, letter for letter (scripts/ours-check.mjs holds it against the page). Each of the others is a place
// or a thing from that app's own world, and every colour reads: text 7 to 1, the accent 3 to 1.
//
// For everybody since 25 December 2026 (Julian, of "a water tracker": "yes ok fine"). The AI's two questions are not asked then (OURS in config.ts).
import type { ThemeId } from './themes';
import { local } from './american';
import { type ModelId, MODEL_CARD, cardOf } from './models';
import { bare } from './match';
import { featureFor, partsAfter } from './wants';

/** The same chart between grown-ups: ours has words for them too (forGrown in lib/features.ts). */
const SHARED = ['chore chart', 'chores chart', 'star chart', 'reward chart', 'chores', 'chore list', 'cleaning rota', 'chore rota', 'household chores', 'housework'].flatMap((w) =>
  ['', ...['boyfriend', 'girlfriend', 'husband', 'wife', 'partner', 'fiance', 'fiancee', 'flatmate', 'flatmates', 'housemate', 'housemates', 'roommate', 'roommates'].flatMap((p) => [`for my ${p}`, `for me and my ${p}`]), 'for couples', 'for adults', 'for a flat share', 'for a house share', 'for our flat', 'for our house'].map((t) => `${w} ${t}`.trim()),
);

/** What is left of a wish that is only the kind, once the small words ("make me a", "app", "tracker") are gone. MODEL_CARD's own words count too. */
const SAID: Partial<Record<ModelId, string>> = {
  flashcards: 'flashcards, flash cards, revision cards, study cards, make flashcards, revise with flashcards',
  habits: 'habits, habit, daily habits, habits and routines, build better habits, build habits, tick off my habits every day, good habits',
  calories: 'calories, calorie, calorie counter, count calories, count my calories, food diary, food log, macros, calories and macros, what i eat, how much i eat, my food, calories a day, food tracker',
  periods: 'periods, period, cycle, period calendar, menstrual cycle, when is my next period, my cycle',
  workouts: 'workout, workouts, gym, gym log, workout log, gym workouts, strength training, weight lifting, weightlifting, my lifts, my gym sessions, gym sessions, my training, lifting log',
  journal: 'journal, diary, mood, moods, daily journal, mood journal, mood diary, gratitude journal, write my thoughts, my thoughts, write down my thoughts, write down how my day went, how my day went, feelings',
  sleep: 'sleep, sleep log, sleep diary, how well i sleep, how well am i sleeping, sleep better, how i sleep, how much sleep i get',
  budget: 'budget, budgeting, money, spending, monthly budget, budget planner, my spending, my money, my finances, where my money goes, what i spend, how much i spend',
  weight: 'weight, body weight, weight log, weigh in, weight loss, my weight every week, lose weight',
  planner: 'day planner, daily planner, planner, daily schedule, plan my day, plan my days, plan my week, weekly planner, my week, plan my days until new year',
  todo: 'to do list, todo list, to do, todo, tasks, task list, task manager, things i need to do, things to do, jobs to do, list of jobs, my tasks, my 2027 resolutions, my resolutions, my new year resolutions, my new years resolutions, new year resolutions, new years resolutions',
  meals: 'meal planner, meal plan, meals, recipe book, recipes, plan my meals, weekly meal planner, weekly meal plan, what to cook this week, plan meals, dinners for the week, whats for dinner',
  focus: 'focus, focus timer, pomodoro, pomodoro timer, study timer, help me concentrate, concentrate',
  books: 'books, book log, reading, reading log, reading list, books i have read, books i want to read, books i read, my reading, what i read',
  baby: 'baby, baby log, newborn, baby feeds, my baby, baby feeds and nappies, my babys feeds, feeds and nappies, nappies and feeds, log nappies and sleep for the baby, baby sleep and feeds',
  fasting: 'fasting, fasting timer, intermittent fasting, fasts, 16:8 fasting, 16:8',
  water: 'water, water intake, hydration, drink water, drink more water, water reminder, how much water i drink, enough water, drink enough water, how much i drink water',
  running: 'running, running plan, runs, run log, start running, my running',
  countdown: 'countdown, countdowns, days until, how many days until, days to go, countdown to a date',
  pregnancy: 'pregnancy, pregnancy week by week, how many weeks pregnant am i, baby size week by week, week by week pregnancy, how far along i am',
  meditate: 'meditation, meditate, mindfulness, guided meditation, meditation timer, learn to meditate',
  subs: 'subscriptions, subscription, bills, subscriptions and bills, what i pay for every month, what im paying for every month, my monthly bills, monthly subscriptions, regular payments, what am i still paying for, what im still paying for, what i still pay for, what am i paying for, all my subscriptions, list of all my subscriptions',
  revision: 'revision timetable, revision planner, study planner, study schedule, study plan, revision, plan my revision, exam planner, revise for my exams, exam revision',
  shopping: 'shopping list, grocery list, groceries, shopping, things to buy, food shopping, food shop, weekly shop, a list so i only buy milk, a list so i only buy what i need, a list so i only buy what we need',
  intervals: 'interval timer, hiit timer, tabata timer, intervals, hiit, tabata, timer for circuits, circuit timer, boxing timer, rounds timer, a timer for my 12 grapes at midnight, a timer for 12 grapes, 12 grapes timer',
  chores: 'chore chart, chores, kids chores, chore chart for kids, reward chart, star chart, chore list, chores for my kids, chores for the kids, whose turn is it to do the dishes, whose turn it is, household chores, jobs for the kids',
  split: 'split costs, split bills, bill splitter, split expenses, split the bill, who owes what, who owes who, who still owes me money, who owes me money, who still owes me, who owes me, shared costs, shared bills',
  brief: 'morning brief, daily brief, morning briefing, morning summary, weather and news in the morning, news and weather',
  golf: 'golf, golf scorecard, golf scores, golf rounds, keep score at golf, my golf, golf score, my handicap, golf handicap',
  skincare: 'skincare, skin care, skincare routine, skin care routine, skin routine, morning and night skincare',
  savings: 'savings, savings goals, saving goals, savings goal, save money, saving, savings pot, savings pots, saving up',
};
// Quitting is not here: what they are quitting is the first thing the app has to know, and the wish says it or the questions ask.

type Row = [name: string, line: string, bg: string, card: string, ink: string, acc: string, acc2: string, font: string, corner: string];
/** [other names, its looks]. The first look is the app's own. */
const LOOKS: Partial<Record<ModelId, [string[], Row[]]>> = {
  flashcards: [['Study Cards', 'Revision Cards', 'Card Sets'], [
    ['Blue Deck', 'Pale blue, crisp white cards', '#f3f5fd', '#ffffff', '#141d46', '#1f3fae', '#f2c14e', 'grotesk', 'pill'],
    ['Green Baize', 'Calm, like a quiet card table', '#f1f5f3', '#ffffff', '#1d2a24', '#2a6a4a', '#e2b77f', 'grotesk', 'pill'],
    ['Library Lamp', 'Late study, one warm light', '#17211d', '#22302a', '#eef3ee', '#7fc7a0', '#f0c36a', 'serif', 'soft'],
    ['Highlighter', 'Clean page, one bright stroke', '#ffffff', '#f3f3f6', '#16161c', '#7a2fd0', '#ffe14d', 'grotesk', 'soft'],
  ]],
  habits: [['Daily Habits', 'My Habits', 'Routine'], [
    ['Lights Out', 'Black page, a colour for each', '#0f1012', '#1b1d21', '#f5f6f7', '#f5f6f7', '#2fbf71', 'grotesk', 'pill'],
    ['Tile Wall', 'Small squares filling up blue', '#eef4f8', '#ffffff', '#102230', '#14699c', '#f4b942', 'grotesk', 'sharp'],
    ['Night Garden', 'Deep green, leaves that glow', '#101c18', '#1a2a24', '#eaf4ee', '#6fd3a0', '#f2c14e', 'grotesk', 'soft'],
    ['Plum Orchard', 'Soft lilac with ripe fruit', '#f6f2f9', '#ffffff', '#231a2e', '#7b3f98', '#e58a3c', 'round', 'pill'],
  ]],
  calories: [['Food Diary', 'Calorie Log', 'Daily Food'], [
    ['Red Pepper', 'White page, one warm ring', '#ffffff', '#ffffff', '#161513', '#c93a16', '#f5a30f', 'grotesk', 'pill'],
    ['Market Greens', 'Leafy, bright, easy to read', '#f2f7ee', '#ffffff', '#18230f', '#3f7d20', '#f29f05', 'grotesk', 'soft'],
    ['Steel Kitchen', 'Cool grey, sharp and exact', '#eef0f2', '#ffffff', '#15191e', '#2b5f82', '#d9702b', 'grotesk', 'sharp'],
    ['Late Supper', 'Dark table, warm apricot', '#1a1518', '#282126', '#f6eef1', '#f3a26b', '#c77dae', 'grotesk', 'soft'],
  ]],
  periods: [['Cycle', 'My Cycle', 'Period Diary'], [
    ['Rose', 'Warm, clear and simple', '#fff6f5', '#ffffff', '#2c1116', '#cf2f4b', '#7c5cf0', 'grotesk', 'pill'],
    ['Moon Phase', 'Quiet indigo, silver light', '#141529', '#20223d', '#eeeefb', '#a9a4f5', '#f0a6b8', 'grotesk', 'soft'],
    ['Sea Glass', 'Cool, plain and private', '#eff6f5', '#ffffff', '#12262a', '#1d7a80', '#e4796b', 'grotesk', 'soft'],
    ['Mulberry', 'Deep berry, neat and discreet', '#f5f1f6', '#ffffff', '#24142a', '#7a2a72', '#d99a2b', 'serif', 'soft'],
  ]],
  workouts: [['Gym Log', 'Lift Log', 'Training Log'], [
    ['Red Bumper', 'White, black and big numbers', '#ffffff', '#f2f3f4', '#0d0e10', '#c8102e', '#16834a', 'grotesk', 'soft'],
    ['Chalk and Iron', 'Black gym floor, white chalk', '#131416', '#1f2124', '#f5f5f2', '#f2f0e6', '#e0483e', 'grotesk', 'sharp'],
    ['Blue Plate', 'Bold blue, big clear numbers', '#f3f6fb', '#ffffff', '#111318', '#1f5fc4', '#22a559', 'grotesk', 'soft'],
    ['Turf', 'Dark green, high contrast', '#0f1d17', '#1a2c23', '#eef6f0', '#a8e05f', '#f4c542', 'grotesk', 'soft'],
  ]],
  journal: [['Diary', 'Daily Journal', 'My Days'], [
    ['Cream Page', 'Black ink on warm paper', '#fbf8f1', '#ffffff', '#26221b', '#26221b', '#f2933a', 'grotesk', 'pill'],
    ['Ink Bottle', 'Blue ink on white paper', '#f7f9fc', '#ffffff', '#101c33', '#1f3f8f', '#c0503c', 'serif', 'soft'],
    ['Window Seat', 'Dusk outside, lamp within', '#1b1a26', '#292738', '#f2eff8', '#f0b27a', '#8fa8e8', 'serif', 'soft'],
    ['Lavender Row', 'Pale purple, very quiet', '#f5f3fa', '#ffffff', '#221d33', '#6a4fb3', '#5b9a78', 'grotesk', 'pill'],
  ]],
  sleep: [['Sleep Log', 'My Nights', 'Sleep Diary'], [
    ['Night Sky', 'Navy, with soft starlight', '#0b0f22', '#161c36', '#ffffff', '#8f9bff', '#f2a85b', 'grotesk', 'pill'],
    ['Fresh Linen', 'White sheets, morning blue', '#f3f6fa', '#ffffff', '#152133', '#33689e', '#e6a04a', 'grotesk', 'soft'],
    ['Deep Forest', 'Dark pine and still air', '#0f1a17', '#192824', '#eaf2ee', '#8cc9b0', '#e3c27a', 'grotesk', 'soft'],
    ['First Light', 'Pale lilac before the alarm', '#f4f1f8', '#ffffff', '#231c30', '#71509e', '#e8845c', 'grotesk', 'pill'],
  ]],
  budget: [['Money Plan', 'Monthly Budget', 'My Budget'], [
    ['Blue Cards', 'Coloured cards on plain paper', '#f1efe9', '#ffffff', '#1a1918', '#2b3bd1', '#0a7d4b', 'grotesk', 'soft'],
    ['Ledger', 'Green rules, neat columns', '#f1f5f0', '#ffffff', '#142019', '#1f6b45', '#b3862b', 'grotesk', 'sharp'],
    ['Slate Desk', 'Dark, calm, numbers first', '#15191f', '#212730', '#eef1f5', '#79b8e8', '#6fcf97', 'grotesk', 'soft'],
    ['Copper Coin', 'Cool grey with a warm metal', '#f1f2f4', '#ffffff', '#1a1c20', '#a4501c', '#2f7a78', 'grotesk', 'soft'],
  ]],
  weight: [['Weight Log', 'My Weight', 'Weigh In'], [
    ['Teal Scale', 'Plain, calm and steady', '#f3f8f7', '#ffffff', '#0b2b2a', '#0a7f78', '#e8a33d', 'grotesk', 'soft'],
    ['Clinic White', 'Clean, blue and precise', '#f2f6fb', '#ffffff', '#12203a', '#1d5fc4', '#3aa37a', 'grotesk', 'sharp'],
    ['Evening Walk', 'Dusky blue, soft gold line', '#161c2a', '#222a3c', '#edf1f8', '#eec06a', '#7fb2e5', 'grotesk', 'soft'],
    ['Heather', 'Muted purple, no fuss', '#f4f2f7', '#ffffff', '#211c2b', '#6b4e8f', '#4f9a7d', 'grotesk', 'soft'],
  ]],
  planner: [['Day Plan', 'My Day', 'Daily Plan'], [
    ['Garden Gate', 'Pale page, one green card', '#f3f5f3', '#ffffff', '#141817', '#176b52', '#e9973f', 'grotesk', 'pill'],
    ['Station Clock', 'Black, white and one red hand', '#f4f4f2', '#ffffff', '#141414', '#c8102e', '#2d5f8a', 'grotesk', 'sharp'],
    ['Harbour', 'Deep blue with clear hours', '#eff4f7', '#ffffff', '#0f2230', '#0f5e86', '#e9973f', 'grotesk', 'soft'],
    ['After Hours', 'Dark page, soft green blocks', '#16191a', '#232829', '#eef2f1', '#7ed0b2', '#f0a77a', 'grotesk', 'soft'],
  ]],
  todo: [['Tasks', 'My Tasks', 'To Do List'], [
    ['Clear Blue', 'White, blue, straight to it', '#ffffff', '#ffffff', '#17191c', '#1668e3', '#e5484d', 'grotesk', 'soft'],
    ['Red Tick', 'Simple, warm and bright', '#fbf6f5', '#ffffff', '#202020', '#c93a2c', '#246fe0', 'grotesk', 'soft'],
    ['Black Notebook', 'Dark cover, white writing', '#141416', '#212124', '#f4f4f1', '#f0c75e', '#7fb0e6', 'grotesk', 'sharp'],
    ['Moss', 'Grey green, quiet and tidy', '#f0f3ef', '#ffffff', '#1a211a', '#46703f', '#c06b3e', 'grotesk', 'soft'],
  ]],
  meals: [['Meal Planner', 'Recipe Book', 'Weekly Meals'], [
    ['Herb Garden', 'Fresh green, bright citrus', '#f6f8ef', '#ffffff', '#1f2a12', '#3f7a1e', '#f08c00', 'grotesk', 'soft'],
    ['Blue Enamel', 'White tin plate, blue rim', '#f1f5fa', '#ffffff', '#12213a', '#1f4e9e', '#d9483b', 'grotesk', 'soft'],
    ['Tomato Vine', 'Ripe red on cool white', '#f7f5f5', '#ffffff', '#241616', '#c0341d', '#4f8a3a', 'round', 'pill'],
    ['Aubergine', 'Dark, glossy and rich', '#1c1422', '#2a2031', '#f5eff8', '#d3a2ea', '#b6d86a', 'serif', 'soft'],
  ]],
  focus: [['Focus Timer', 'Study Timer', 'Deep Work'], [
    ['Amber Night', 'Dark, with one warm light', '#131110', '#211e1c', '#f7f1ea', '#f2a541', '#c97f58', 'grotesk', 'pill'],
    ['Reading Room', 'Dark wood, green shade', '#141c18', '#202b25', '#eef3ee', '#86c79a', '#e0b35c', 'serif', 'soft'],
    ['Quiet Coast', 'Pale sea, open sky', '#eef5f7', '#ffffff', '#10262d', '#136a80', '#e59a4f', 'grotesk', 'soft'],
    ['Graphite', 'Grey, sharp, nothing extra', '#f2f2f3', '#ffffff', '#18181a', '#3c3f46', '#d9622b', 'grotesk', 'sharp'],
  ]],
  books: [['Reading Log', 'My Books', 'Bookshelf'], [
    ['Old Leather', 'Cream paper, brown binding', '#f4ede1', '#fffaf1', '#2a1c12', '#7a3414', '#2f6f6a', 'serif', 'soft'],
    ['Night Shelf', 'Dark library, brass lamp', '#161a22', '#232935', '#f0f1f5', '#e3b45f', '#7ea6d9', 'serif', 'soft'],
    ['Paperback Orange', 'Cheerful, bold and plain', '#ffffff', '#f5f5f4', '#1b1a18', '#c4500c', '#1f5c7a', 'grotesk', 'sharp'],
    ['Ivy Wall', 'Deep green, quiet corners', '#f0f4f1', '#ffffff', '#16211b', '#275e45', '#b8803a', 'serif', 'soft'],
  ]],
  baby: [['Baby Log', 'Little One', 'Baby Diary'], [
    ['Lilac', 'Soft purple, warm and clear', '#f3effb', '#ffffff', '#2a1f45', '#6b4bc0', '#e8673a', 'grotesk', 'pill'],
    ['Night Feed', 'Dim and gentle at 3am', '#14172a', '#20243c', '#eef0fa', '#f0b48a', '#9aa8f0', 'round', 'pill'],
    ['Duck Egg', 'Pale blue nursery, soft white', '#eef6f7', '#ffffff', '#152a30', '#23788a', '#f0a04b', 'round', 'pill'],
    ['Cotton Sage', 'Quiet green, washed cotton', '#f2f5f0', '#ffffff', '#1d251c', '#4d7a4b', '#d98a6a', 'grotesk', 'soft'],
  ]],
  fasting: [['Fasting Timer', 'Fast', 'My Fast'], [
    ['Raspberry', 'Pale pink, deep berry', '#fdf5fa', '#ffffff', '#33102a', '#b3227c', '#ffb347', 'grotesk', 'pill'],
    ['Clear Water', 'White, cool and light', '#f0f6fa', '#ffffff', '#10222e', '#1a6fa0', '#f0a23c', 'grotesk', 'soft'],
    ['Sundial', 'Stone grey, one long shadow', '#f1f1ef', '#ffffff', '#1d1d1b', '#8a5a12', '#3f7a86', 'grotesk', 'sharp'],
    ['Pine Night', 'Deep green and still', '#101b18', '#1b2925', '#ecf4f0', '#74cfa8', '#f1bd62', 'grotesk', 'soft'],
  ]],
  water: [['Water Log', 'Drink Up', 'Hydration'], [
    ['Swimming Pool', 'Clear blue, cool and bright', '#eaf4fb', '#ffffff', '#06283f', '#1e8fd6', '#5fd0f0', 'grotesk', 'pill'],
    ['Deep Dive', 'Dark sea, light above', '#081a26', '#122a3a', '#e8f4fa', '#5cc8ec', '#f2c879', 'grotesk', 'soft'],
    ['Cucumber', 'Fresh green in cold water', '#f0f7f1', '#ffffff', '#13251a', '#2b7d4b', '#4fb3c8', 'round', 'pill'],
    ['Rock Pool', 'Teal water, coral edge', '#eef6f5', '#ffffff', '#102827', '#0f7470', '#ee7b62', 'grotesk', 'soft'],
  ]],
  running: [['Run Plan', 'Run Log', 'My Runs'], [
    ['Purple Lane', 'White page, bold purple', '#ffffff', '#f4f2fb', '#190f33', '#5a2be0', '#cfc3f7', 'grotesk', 'pill'],
    ['Track Lane', 'Brick red, white lines', '#f6f4f3', '#ffffff', '#211614', '#b8391f', '#25618c', 'grotesk', 'sharp'],
    ['Trail', 'Wet leaves, open hills', '#f0f4ee', '#ffffff', '#1a2317', '#3f6f2a', '#dd8a2e', 'grotesk', 'soft'],
    ['Race Bib', 'White, blue and very clear', '#ffffff', '#f1f4f9', '#101a2e', '#1652c0', '#e8472f', 'grotesk', 'sharp'],
  ]],
  countdown: [['Countdowns', 'Days Until', 'Big Days'], [
    ['Party Pink', 'White page, black ink, one pink', '#ffffff', '#ffffff', '#101820', '#ff3b6b', '#2a9df4', 'grotesk', 'pill'],
    ['Departure Board', 'Black board, amber letters', '#121314', '#1e2022', '#f5f3ea', '#f5b83d', '#6fb7e0', 'mono', 'sharp'],
    ['Seaside', 'Blue sky, striped awning', '#eef6fb', '#ffffff', '#10263a', '#1b6fb0', '#f0634f', 'round', 'pill'],
    ['Velvet Curtain', 'Deep purple before the show', '#1d1328', '#2b1f39', '#f6f0fb', '#d99bf0', '#f3c45e', 'serif', 'soft'],
  ]],
  pregnancy: [['Bump Diary', 'Week by Week', 'My Pregnancy'], [
    ['Sage', 'Fresh green, warm and calm', '#ffffff', '#f5f6f1', '#203027', '#46765a', '#e09a76', 'grotesk', 'pill'],
    ['Peony', 'Soft pink, clean and warm', '#fdf3f5', '#ffffff', '#2d1b26', '#b83e63', '#e58f5a', 'grotesk', 'pill'],
    ['Blue Hour', 'Quiet evening, first stars', '#171c33', '#242a45', '#eff1fb', '#f0b3c0', '#9db7f2', 'serif', 'soft'],
    ['Wisteria', 'Light purple, hanging gently', '#f5f2fa', '#ffffff', '#241d33', '#7350a8', '#e58f7a', 'grotesk', 'pill'],
  ]],
  meditate: [['Meditation', 'Stillness', 'Quiet Time'], [
    ['Pine Wood', 'Deep green and lots of air', '#eef0ec', '#ffffff', '#1c2a22', '#24523b', '#ffb347', 'grotesk', 'pill'],
    ['Still Pond', 'Dark water, one green leaf', '#0f1d1f', '#1a2c2f', '#eaf4f3', '#86cfc0', '#e8c487', 'serif', 'soft'],
    ['Raked Sand', 'Pale stone, slow lines', '#f1f1ee', '#ffffff', '#20211e', '#5b6b4a', '#c27a52', 'grotesk', 'soft'],
    ['Evening Bell', 'Violet dusk, brass bell', '#1c1830', '#2a2543', '#f2effb', '#e6b566', '#a99bf0', 'serif', 'pill'],
  ]],
  subs: [['Subscriptions', 'Monthly Bills', 'My Subs'], [
    ['Purple Ink', 'White page, every card in colour', '#f7f7f8', '#ffffff', '#131316', '#6a35d9', '#1c7f52', 'grotesk', 'pill'],
    ['Paid in Full', 'White receipt, green stamp', '#f4f6f4', '#ffffff', '#151d18', '#1c7a46', '#d9682b', 'grotesk', 'sharp'],
    ['Post Box', 'Clean white and letter red', '#f7f5f5', '#ffffff', '#211718', '#c1202f', '#2f6690', 'grotesk', 'soft'],
    ['Cool Slate', 'Blue grey, plain and exact', '#eef2f5', '#ffffff', '#15202b', '#2c5f86', '#d99a33', 'grotesk', 'soft'],
  ]],
  revision: [['Revision Plan', 'Study Plan', 'Exam Plan'], [
    ['Exam Hall', 'White, green and very clear', '#ffffff', '#f3f5f8', '#111a2c', '#0f7c5c', '#ffd43b', 'grotesk', 'soft'],
    ['Blackboard', 'Chalk on a dark green board', '#13231c', '#1e3329', '#f2f5ee', '#f0e08a', '#f09a7e', 'grotesk', 'soft'],
    ['Graph Paper', 'Blue squares, sharp pencil', '#f1f6fb', '#ffffff', '#12233a', '#1c5aa8', '#e4572e', 'mono', 'sharp'],
    ['School Tie', 'Navy and burgundy, very neat', '#f4f3f5', '#ffffff', '#1a1a2b', '#7d1f3a', '#2b3f7e', 'serif', 'soft'],
  ]],
  shopping: [['Shopping List', 'Groceries', 'The Big Shop'], [
    ['Fresh Greens', 'Cream and green, quick to tap', '#f6f5ef', '#ffffff', '#1b1f17', '#3d7a1f', '#f08a24', 'grotesk', 'pill'],
    ['Red Basket', 'Bright and quick to tap', '#fbf5f3', '#ffffff', '#1d2420', '#c8352a', '#2f9e6e', 'round', 'pill'],
    ['Milk Float', 'Early blue, cold and clean', '#eef4fa', '#ffffff', '#112338', '#1f5fae', '#f2b134', 'grotesk', 'soft'],
    ['Corner Shop', 'Night lights, neon fruit', '#17161d', '#25232d', '#f6f3f8', '#ffa94d', '#7fd68a', 'grotesk', 'soft'],
  ]],
  intervals: [['Interval Timer', 'Rounds', 'HIIT Timer'], [
    ['Go Red', 'Loud colour, giant numbers', '#fdf3f1', '#ffffff', '#2b0f0b', '#c9251a', '#20c997', 'grotesk', 'pill'],
    ['Boxing Ring', 'Dark hall, red corner', '#151313', '#231f1f', '#f7f2f0', '#ff6b5e', '#6ea8f5', 'grotesk', 'sharp'],
    ['Stopwatch', 'White face, black numerals', '#f3f3f4', '#ffffff', '#151517', '#26272c', '#d8352a', 'mono', 'sharp'],
    ['Cold Plunge', 'Icy blue, quick and clear', '#ecf6f9', '#ffffff', '#0d2733', '#0c6f91', '#ff8a4c', 'grotesk', 'soft'],
  ]],
  chores: [['Chore Chart', 'Star Chart', 'Our Jobs'], [
    ['Sunny Kitchen', 'Yellow, bright and cheerful', '#fff8dc', '#ffffff', '#33270a', '#8a5f00', '#2fb36e', 'grotesk', 'pill'],
    ['Paint Pots', 'Bright blue and splashes', '#eef5fd', '#ffffff', '#13233d', '#1d64c8', '#ffb01f', 'round', 'pill'],
    ['Treehouse', 'Leaf green and rope', '#f1f6ec', '#ffffff', '#1d2715', '#4a7d1e', '#e5733a', 'round', 'pill'],
    ['Rocket', 'Deep space, gold stars', '#171a36', '#242849', '#f2f3fd', '#ffcf4a', '#7fc4ff', 'round', 'pill'],
  ]],
  split: [['Shared Costs', 'Who Owes', 'Split It'], [
    ['Even Green', 'Fresh, fair and simple', '#ffffff', '#f3f6f5', '#0f1c19', '#0c7a5f', '#f08c2e', 'grotesk', 'soft'],
    ['Till Roll', 'White paper, blue ink', '#f4f6f9', '#ffffff', '#141d2b', '#274fa0', '#d6553a', 'mono', 'sharp'],
    ['Long Table', 'Dark evening, warm candles', '#1c1719', '#2a2326', '#f8f1f0', '#f0a878', '#8fcfb4', 'serif', 'soft'],
    ['Road Trip', 'Sky blue and a dusty road', '#eff5f9', '#ffffff', '#132634', '#22709a', '#e2893a', 'round', 'pill'],
  ]],
  brief: [['Morning Brief', 'My Morning', 'Daily Brief'], [
    ['Front Page', 'White page, blue sky', '#ffffff', '#ffffff', '#12212e', '#1a6db3', '#f2a93b', 'grotesk', 'pill'],
    ['Broadsheet', 'Black ink, set in columns', '#f7f7f5', '#ffffff', '#111111', '#8c1c13', '#33546d', 'serif', 'sharp'],
    ['Radio at Six', 'Dark kitchen, green dial', '#141a1c', '#20292b', '#edf3f3', '#79d2b4', '#f2b25c', 'grotesk', 'soft'],
    ['Pale Sunrise', 'Pink light on cool grey', '#f5f2f4', '#ffffff', '#241c22', '#b0436a', '#e6983c', 'grotesk', 'soft'],
  ]],
  golf: [['Golf Scorecard', 'My Golf', 'Golf Rounds'], [
    ['Fairway', 'Cut grass, white ball', '#f2f5ef', '#ffffff', '#10231a', '#14532d', '#e0a400', 'grotesk', 'pill'],
    ['Links', 'Grey sea, long grass', '#eff3f5', '#ffffff', '#16232b', '#2a5d77', '#b58a2a', 'grotesk', 'soft'],
    ['Clubhouse', 'Dark green, brass and wood', '#11201a', '#1c3027', '#f0f4ee', '#e0b95f', '#8cc7a4', 'serif', 'soft'],
    ['Pin Flag', 'Clean white, one red flag', '#f7f7f6', '#ffffff', '#191a19', '#c0271f', '#2f7a4c', 'grotesk', 'sharp'],
  ]],
  skincare: [['Skin Routine', 'Skin Diary', 'Morning and Night'], [
    ['Rose Clay', 'Soft pink, clean surfaces', '#fbeeed', '#ffffff', '#3a1b22', '#b04a5a', '#f2a65a', 'grotesk', 'pill'],
    ['Apothecary', 'Brown glass, white label', '#f3f3f1', '#ffffff', '#211b16', '#7d4a1e', '#4d7f7a', 'serif', 'sharp'],
    ['Aloe', 'Cool green gel, fresh', '#eff6f2', '#ffffff', '#14261e', '#2c7a5b', '#e59a82', 'grotesk', 'soft'],
    ['Night Cream', 'Dark blue jar, silver lid', '#151a2b', '#22283d', '#eff1f8', '#c3cbe8', '#eaa9b8', 'grotesk', 'soft'],
  ]],
  savings: [['Savings Jars', 'My Savings', 'Saving Up'], [
    ['Clay Pot', 'Warm peach, filling up', '#fdeee6', '#ffffff', '#3a150c', '#c4421f', '#f3b23c', 'grotesk', 'pill'],
    ['Post Office Blue', 'A neat book of deposits', '#f0f4f9', '#ffffff', '#12203a', '#214f9c', '#c8453a', 'grotesk', 'sharp'],
    ['Treasure Map', 'Dark sea, gold ahead', '#10202b', '#1b303d', '#edf4f6', '#efc25d', '#6ec3c0', 'serif', 'soft'],
    ['Plum Pudding', 'Rich purple and brandy gold', '#f6f2f7', '#ffffff', '#251a2b', '#6d2f7f', '#c98a1e', 'grotesk', 'soft'],
  ]],
};

/** The fourth look of most kinds is a design theme (themes.ts): each kind the one that its own leading apps come nearest to, and no theme for more than five or six.
 *  Not water (brown water), nor weight (every kilo lost in warning red): looked at and left out, 30 December 2026. */
const THEME_ROWS: Record<ThemeId, Row> = {
  swiss: ['Swiss Poster', 'Big plain letters, one red', '#ffffff', '#f4f4f4', '#0f0f0f', '#d4210f', '#d4210f', 'grotesk', 'sharp'],
  panel: ['Control Panel', 'Black casing, one hot orange', '#0c0c0d', '#18181a', '#f3f3f1', '#ff5a1f', '#ff5a1f', 'grotesk', 'soft'],
  magazine: ['Magazine', 'Book letters on a white page', '#ffffff', '#f7f7f6', '#121212', '#8f1d2c', '#8f1d2c', 'serif', 'soft'],
  stone: ['Stone Room', 'Grey stone and dark wood', '#eaebe8', '#f6f6f4', '#33302b', '#6a4a33', '#dcd8d0', 'grotesk', 'soft'],
  pebble: ['Pebbles', 'Round as beach stones, bright blue', '#eef0fb', '#ffffff', '#0a1038', '#2340e8', '#ffd0f1', 'round', 'pill'],
  signs: ['Station Signs', 'Black and white, yellow to follow', '#ffffff', '#f4f4f2', '#14130f', '#14130f', '#ffd21a', 'grotesk', 'soft'],
  typewriter: ['Typewriter', 'Typed on white, one blue mark', '#fcfcfb', '#f3f4f4', '#1c1c1c', '#0b6fa8', '#0b6fa8', 'mono', 'sharp'],
};
const THEMED: Partial<Record<ModelId, ThemeId>> = {
  running: 'swiss', intervals: 'swiss', savings: 'swiss', flashcards: 'swiss',
  workouts: 'panel', focus: 'panel', fasting: 'panel', golf: 'panel', countdown: 'panel',
  meals: 'magazine', books: 'magazine', brief: 'magazine',
  meditate: 'stone', skincare: 'stone', sleep: 'stone',
  habits: 'pebble', baby: 'pebble', periods: 'pebble', pregnancy: 'pebble', chores: 'pebble',
  planner: 'signs', shopping: 'signs', subs: 'signs', split: 'signs', budget: 'signs',
  todo: 'typewriter', journal: 'typewriter', revision: 'typewriter',
};

// Words that ask for an app and say nothing about which. Few on purpose: "how", "for" and "with" lead to something more.
const FILL = new Set(bare('a an the my me i im id we our please can could you make create build get give want need would like to have app apps application tracker trackers track tracking simple easy free new good best nice basic'));
// How people start a wish, before the thing itself: "help me keep an eye on my subscriptions" is "subscriptions". Whatever is left still has to be
// one of the words above and nothing more (26 December 2026: of 128 everyday ways to ask for one of ours, only 51 opened it).
const START = /^(?:please |can you |could you )*(?:(?:make|build|create|give|get) me )?(?:i (?:want|need|would like|wanna) )?(?:an? (?:simple |easy )?app )?(?:(?:something|somewhere|a (?:place|way|list|record)|an app) )?(?:(?:that|which) )?(?:(?:to|for|of|that|lets me|helps me|help me|remind me to|remember to) )*(?:(?:keep(?:ing)? (?:an eye on|track of|a record of|a log of|on top of|a list of|a note of)|see(?:ing)?|log(?:ging)?|record(?:ing)?|track(?:ing)?|monitor(?:ing)?|manag(?:e|ing)|organis(?:e|ing)|organiz(?:e|ing)|writ(?:e|ing) down|note down|count(?:ing)?) )?/;
const words = (t: string): string => t.toLowerCase().replace(/[\u2018\u2019']/g, '').replace(/[.!?]+$/, '').replace(/\s+/g, ' ').trim();
const core = (typed: string): string => bare(typed).filter((w) => !FILL.has(w)).join(' ');

let said: Map<string, ModelId> | null = null;
/** The ready-made app these words are, when they say nothing else; or null. */
export function plainly(wish: string): ModelId | null {
  if (!said) {
    said = new Map();
    for (const [id, list] of Object.entries(SAID) as [ModelId, string][]) {
      if (!MODEL_CARD[id]) continue; // not in this build (NO_HEALTH in config.ts)
      for (const w of [MODEL_CARD[id].ask, MODEL_CARD[id].name, ...list.split(', '), ...(id === 'chores' ? SHARED : [])]) said.set(core(w), id);
    }
    said.delete('');
  }
  const [t, parts] = partsAfter(wish.trim());
  if (!t || /\n/.test(wish.trim())) return null; // they told us more about themselves
  const id = said.get(core(t)) || said.get(core(words(t).replace(START, ''))) || null;
  return id && parts.every((p) => featureFor(id, p) !== null) ? id : null; // one part that ours does not have makes it an app of their own
}

/**
 * What one of ours has in it already when it first opens, for a wish that says exactly what that is, or null. The twelve grapes of New Year's Eve (29
 * December 2026, one of our own films shows it): ten seconds to get under the table, then five for each grape. Read by the app like anything saved in it,
 * and changed or deleted there like any other timer.
 */
export function filledFor(wish: string, id: ModelId | ''): Record<string, unknown> | null {
  if (id !== 'intervals' || !/^12 grapes\b|\b12 grapes\b.*\bmidnight\b|\bfor 12 grapes\b/.test(words(wish)) || plainly(wish) !== id) return null;
  const steps = Array.from({ length: 12 }, (_, i) => ({ id: `grape${i + 1}`, name: `Grape ${i + 1}`, secs: 5, col: i % 7 }));
  // The large Start on its first screen runs the quick timer, so that is set the same way.
  return { 'intervals:v1': { quick: { work: 5, rest: 0, ex: 1, rounds: 12, reset: 0, prep: 10 }, timers: [{ id: 'grapes', name: '12 grapes, 1 minute', col: 7, prep: 10, prepName: 'Get under the table', cool: 0, cycles: 1, restCycle: 0, secs: [{ id: 'grapes1', name: '', steps, rep: 1, restEach: 0, restRound: 0 }] }] } };
}

/** What the first step would have written, for one of ours: read by the same code (readBrief in make.ts). */
export function oursAsBrief(id: ModelId): string {
  const row = LOOKS[id];
  if (!row) return '';
  const { name, ask } = cardOf(id);
  const alt = row[0].map(local).filter((x) => x.toLowerCase() !== name.toLowerCase());
  const lines: unknown[] = [{ t: 'app', name, alt, kind: ask.replace(/^an? /, ''), sort: SORT[id] || 'tracker', copy: '', like: '', model: id }];
  const theme = THEMED[id];
  const looks = theme ? [...row[1].slice(0, 3), THEME_ROWS[theme]] : row[1];
  looks.forEach(([n, line, bg, card, ink, acc, acc2, font, corner], i) => lines.push({ t: 'look', id: `l${i + 1}`, name: local(n), line: local(line), bg, card, ink, acc, acc2, font, corner, ours: true, ...(theme && i === 3 ? { theme } : {}) }));
  // The one of ours that is empty until it knows a few things of theirs, as its own first step asks (make/index.ts, With "habits").
  if (id === 'habits') lines.push({ t: 'first', what: 'your habits', fields: [{ id: 'name', label: 'Habit', type: 'text', need: true, eg: 'Read 20 pages' }] });
  return lines.map((l) => JSON.stringify(l)).join('\n') + '\n';
}
const SORT: Partial<Record<ModelId, string>> = { flashcards: 'learning', revision: 'learning', planner: 'list', todo: 'list', meals: 'list', shopping: 'list', focus: 'tool', intervals: 'tool', countdown: 'tool', split: 'tool', brief: 'tool', meditate: 'tool' };
export const OURS_KINDS = Object.keys(LOOKS) as ModelId[];
