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
// Behind ?ours=1 until Julian has picked it: it takes the AI's two questions out of the way through (OURS in config.ts).
import { type ModelId, MODEL_CARD } from './models';
import { bare } from './match';

/** What is left of a wish that is only the kind, once the small words ("make me a", "app", "tracker") are gone. MODEL_CARD's own words count too. */
const SAID: Partial<Record<ModelId, string>> = {
  flashcards: 'flashcards, flash cards, revision cards, study cards',
  habits: 'habits, habit, daily habits, habits and routines',
  calories: 'calories, calorie, calorie counter, count calories, count my calories, food diary, food log, macros, calories and macros',
  periods: 'periods, period, cycle, period calendar, menstrual cycle',
  workouts: 'workout, workouts, gym, gym log, workout log, gym workouts, strength training, weight lifting, weightlifting',
  journal: 'journal, diary, mood, moods, daily journal, mood journal, mood diary, gratitude journal',
  sleep: 'sleep, sleep log, sleep diary',
  budget: 'budget, budgeting, money, spending, monthly budget, budget planner, my spending',
  weight: 'weight, body weight, weight log, weigh in, weight loss',
  planner: 'day planner, daily planner, planner, daily schedule, plan my day',
  todo: 'to do list, todo list, to do, todo, tasks, task list, task manager',
  meals: 'meal planner, meal plan, meals, recipe book, recipes, plan my meals, weekly meal planner',
  focus: 'focus, focus timer, pomodoro, pomodoro timer, study timer',
  books: 'books, book log, reading, reading log, reading list, books i have read',
  baby: 'baby, baby log, newborn, baby feeds',
  fasting: 'fasting, fasting timer, intermittent fasting',
  water: 'water, water intake, hydration, drink water, drink more water, water reminder',
  running: 'running, running plan, runs, run log, couch to 5k',
  countdown: 'countdown, countdowns, days until',
  pregnancy: 'pregnancy, pregnancy week by week',
  meditate: 'meditation, meditate, mindfulness',
  subs: 'subscriptions, subscription, bills, subscriptions and bills',
  revision: 'revision timetable, revision planner, study planner, revision',
  shopping: 'shopping list, grocery list, groceries, shopping',
  intervals: 'interval timer, hiit timer, tabata timer, intervals, hiit, tabata',
  chores: 'chore chart, chores, kids chores, chore chart for kids, reward chart, star chart',
  split: 'split costs, split bills, bill splitter, split expenses, split the bill',
  brief: 'morning brief, daily brief, morning briefing',
  golf: 'golf, golf scorecard, golf scores, golf rounds',
  skincare: 'skincare, skin care, skincare routine, skin care routine',
  savings: 'savings, savings goals, saving goals, savings goal, save money',
};
// Quitting is not here: what they are quitting is the first thing the app has to know, and the wish says it or the questions ask.

type Row = [name: string, line: string, bg: string, card: string, ink: string, acc: string, acc2: string, font: string, corner: string];
/** [other names, its looks]. The first look is the app's own. */
const LOOKS: Partial<Record<ModelId, [string[], Row[]]>> = {
  flashcards: [['Study Cards', 'Revision Cards', 'Card Sets'], [
    ['Green Baize', 'Calm, like a quiet card table', '#f1f5f3', '#ffffff', '#1d2a24', '#2a6a4a', '#e2b77f', 'grotesk', 'pill'],
    ['Index Box', 'White cards, blue ruled lines', '#eef3fa', '#ffffff', '#14213a', '#2457c5', '#d8433b', 'grotesk', 'sharp'],
    ['Library Lamp', 'Late study, one warm light', '#17211d', '#22302a', '#eef3ee', '#7fc7a0', '#f0c36a', 'serif', 'soft'],
    ['Highlighter', 'Clean page, one bright stroke', '#ffffff', '#f3f3f6', '#16161c', '#7a2fd0', '#ffe14d', 'grotesk', 'soft'],
  ]],
  habits: [['Daily Habits', 'My Habits', 'Routine'], [
    ['Fresh Mint', 'Light, green and unhurried', '#f0f8f4', '#ffffff', '#111815', '#1e7a5a', '#f27a2b', 'grotesk', 'pill'],
    ['Tile Wall', 'Small squares filling up blue', '#eef4f8', '#ffffff', '#102230', '#14699c', '#f4b942', 'grotesk', 'sharp'],
    ['Night Garden', 'Deep green, leaves that glow', '#101c18', '#1a2a24', '#eaf4ee', '#6fd3a0', '#f2c14e', 'grotesk', 'soft'],
    ['Plum Orchard', 'Soft lilac with ripe fruit', '#f6f2f9', '#ffffff', '#231a2e', '#7b3f98', '#e58a3c', 'round', 'pill'],
  ]],
  calories: [['Food Diary', 'Calorie Log', 'Daily Food'], [
    ['Beetroot', 'Rich colour on a clean plate', '#f6f2f5', '#ffffff', '#2b1620', '#8a2250', '#d0893c', 'grotesk', 'pill'],
    ['Market Greens', 'Leafy, bright, easy to read', '#f2f7ee', '#ffffff', '#18230f', '#3f7d20', '#f29f05', 'grotesk', 'soft'],
    ['Steel Kitchen', 'Cool grey, sharp and exact', '#eef0f2', '#ffffff', '#15191e', '#c2410c', '#2f7f86', 'grotesk', 'sharp'],
    ['Late Supper', 'Dark table, warm apricot', '#1a1518', '#282126', '#f6eef1', '#f3a26b', '#c77dae', 'grotesk', 'soft'],
  ]],
  periods: [['Cycle', 'My Cycle', 'Period Diary'], [
    ['Rose', 'Warm, clear and simple', '#ffffff', '#ffffff', '#2b1520', '#e5446d', '#7c5cf0', 'grotesk', 'pill'],
    ['Moon Phase', 'Quiet indigo, silver light', '#141529', '#20223d', '#eeeefb', '#a9a4f5', '#f0a6b8', 'grotesk', 'soft'],
    ['Sea Glass', 'Cool, plain and private', '#eff6f5', '#ffffff', '#12262a', '#1d7a80', '#e4796b', 'grotesk', 'soft'],
    ['Mulberry', 'Deep berry, neat and discreet', '#f5f1f6', '#ffffff', '#24142a', '#7a2a72', '#d99a2b', 'serif', 'soft'],
  ]],
  workouts: [['Gym Log', 'Lift Log', 'Training Log'], [
    ['Blue Plate', 'Bold blue, big clear numbers', '#ffffff', '#ffffff', '#111318', '#1f7aec', '#22a559', 'grotesk', 'soft'],
    ['Chalk and Iron', 'Black gym floor, white chalk', '#131416', '#1f2124', '#f5f5f2', '#f2f0e6', '#e0483e', 'grotesk', 'sharp'],
    ['Competition Red', 'White platform, red bumper', '#f4f4f5', '#ffffff', '#17171a', '#c81e2c', '#1d4f91', 'grotesk', 'sharp'],
    ['Turf', 'Dark green, high contrast', '#0f1d17', '#1a2c23', '#eef6f0', '#a8e05f', '#f4c542', 'grotesk', 'soft'],
  ]],
  journal: [['Diary', 'Daily Journal', 'My Days'], [
    ['Garden Door', 'Green, open and gentle', '#f4f6f5', '#ffffff', '#15211c', '#1f9e6e', '#f2933a', 'grotesk', 'pill'],
    ['Ink Bottle', 'Blue ink on white paper', '#f7f9fc', '#ffffff', '#101c33', '#1f3f8f', '#c0503c', 'serif', 'soft'],
    ['Window Seat', 'Dusk outside, lamp within', '#1b1a26', '#292738', '#f2eff8', '#f0b27a', '#8fa8e8', 'serif', 'soft'],
    ['Lavender Row', 'Pale purple, very quiet', '#f5f3fa', '#ffffff', '#221d33', '#6a4fb3', '#5b9a78', 'grotesk', 'pill'],
  ]],
  sleep: [['Sleep Log', 'My Nights', 'Sleep Diary'], [
    ['Bedside Lamp', 'Night blue, one amber light', '#0c1124', '#161d38', '#eef0fb', '#f2a85b', '#8b7cf6', 'grotesk', 'pill'],
    ['Fresh Linen', 'White sheets, morning blue', '#f3f6fa', '#ffffff', '#152133', '#33689e', '#e6a04a', 'grotesk', 'soft'],
    ['Deep Forest', 'Dark pine and still air', '#0f1a17', '#192824', '#eaf2ee', '#8cc9b0', '#e3c27a', 'grotesk', 'soft'],
    ['First Light', 'Pale lilac before the alarm', '#f4f1f8', '#ffffff', '#231c30', '#71509e', '#e8845c', 'grotesk', 'pill'],
  ]],
  budget: [['Money Plan', 'Monthly Budget', 'My Budget'], [
    ['Bank Blue', 'Clear, steady and exact', '#ffffff', '#ffffff', '#121826', '#3d4fd6', '#21a35a', 'grotesk', 'soft'],
    ['Ledger', 'Green rules, neat columns', '#f1f5f0', '#ffffff', '#142019', '#1f6b45', '#b3862b', 'grotesk', 'sharp'],
    ['Slate Desk', 'Dark, calm, numbers first', '#15191f', '#212730', '#eef1f5', '#79b8e8', '#6fcf97', 'grotesk', 'soft'],
    ['Copper Coin', 'Cool grey with a warm metal', '#f1f2f4', '#ffffff', '#1a1c20', '#a4501c', '#2f7a78', 'grotesk', 'soft'],
  ]],
  weight: [['Weight Log', 'My Weight', 'Weigh In'], [
    ['Teal Scale', 'Plain, calm and steady', '#ffffff', '#ffffff', '#1d1b16', '#0f8b7d', '#e8a33d', 'grotesk', 'soft'],
    ['Clinic White', 'Clean, blue and precise', '#f2f6fb', '#ffffff', '#12203a', '#1d5fc4', '#3aa37a', 'grotesk', 'sharp'],
    ['Evening Walk', 'Dusky blue, soft gold line', '#161c2a', '#222a3c', '#edf1f8', '#eec06a', '#7fb2e5', 'grotesk', 'soft'],
    ['Heather', 'Muted purple, no fuss', '#f4f2f7', '#ffffff', '#211c2b', '#6b4e8f', '#4f9a7d', 'grotesk', 'soft'],
  ]],
  planner: [['Day Plan', 'My Day', 'Daily Plan'], [
    ['Coral Day', 'White page, warm blocks', '#ffffff', '#f6f4f4', '#1f1a1c', '#ef6f6c', '#4f7cac', 'grotesk', 'pill'],
    ['Station Clock', 'Black, white and one red hand', '#f4f4f2', '#ffffff', '#141414', '#c8102e', '#2d5f8a', 'grotesk', 'sharp'],
    ['Harbour', 'Deep blue with clear hours', '#eff4f7', '#ffffff', '#0f2230', '#0f5e86', '#e9973f', 'grotesk', 'soft'],
    ['After Hours', 'Dark page, soft green blocks', '#16191a', '#232829', '#eef2f1', '#7ed0b2', '#f0a77a', 'grotesk', 'soft'],
  ]],
  todo: [['Tasks', 'My Tasks', 'To Do List'], [
    ['Red Tick', 'Simple, bright, straight to it', '#ffffff', '#ffffff', '#202020', '#dc4c3e', '#246fe0', 'grotesk', 'soft'],
    ['Blue Biro', 'A clean list in blue pen', '#f5f8fd', '#ffffff', '#13203a', '#2250b8', '#d9822b', 'grotesk', 'soft'],
    ['Black Notebook', 'Dark cover, white writing', '#141416', '#212124', '#f4f4f1', '#f0c75e', '#7fb0e6', 'grotesk', 'sharp'],
    ['Moss', 'Grey green, quiet and tidy', '#f0f3ef', '#ffffff', '#1a211a', '#46703f', '#c06b3e', 'grotesk', 'soft'],
  ]],
  meals: [['Meal Planner', 'Recipe Book', 'Weekly Meals'], [
    ['Herb Garden', 'Fresh green, bright citrus', '#fafaf7', '#ffffff', '#1d2420', '#2b8a3e', '#f08c00', 'grotesk', 'soft'],
    ['Blue Enamel', 'White tin plate, blue rim', '#f1f5fa', '#ffffff', '#12213a', '#1f4e9e', '#d9483b', 'grotesk', 'soft'],
    ['Tomato Vine', 'Ripe red on cool white', '#f7f5f5', '#ffffff', '#241616', '#c0341d', '#4f8a3a', 'round', 'pill'],
    ['Aubergine', 'Dark, glossy and rich', '#1c1422', '#2a2031', '#f5eff8', '#d3a2ea', '#b6d86a', 'serif', 'soft'],
  ]],
  focus: [['Focus Timer', 'Study Timer', 'Deep Work'], [
    ['Potter’s Blue', 'Cool studio, warm clay', '#f1f3f7', '#ffffff', '#182033', '#2c4a94', '#c97f58', 'grotesk', 'pill'],
    ['Reading Room', 'Dark wood, green shade', '#141c18', '#202b25', '#eef3ee', '#86c79a', '#e0b35c', 'serif', 'soft'],
    ['Quiet Coast', 'Pale sea, open sky', '#eef5f7', '#ffffff', '#10262d', '#136a80', '#e59a4f', 'grotesk', 'soft'],
    ['Graphite', 'Grey, sharp, nothing extra', '#f2f2f3', '#ffffff', '#18181a', '#3c3f46', '#d9622b', 'grotesk', 'sharp'],
  ]],
  books: [['Reading Log', 'My Books', 'Bookshelf'], [
    ['Red Spine', 'Old cloth cover, clean page', '#f7f4ee', '#ffffff', '#1f1a17', '#b3412e', '#2f6f6a', 'serif', 'soft'],
    ['Night Shelf', 'Dark library, brass lamp', '#161a22', '#232935', '#f0f1f5', '#e3b45f', '#7ea6d9', 'serif', 'soft'],
    ['Paperback Orange', 'Cheerful, bold and plain', '#ffffff', '#f5f5f4', '#1b1a18', '#c4500c', '#1f5c7a', 'grotesk', 'sharp'],
    ['Ivy Wall', 'Deep green, quiet corners', '#f0f4f1', '#ffffff', '#16211b', '#275e45', '#b8803a', 'serif', 'soft'],
  ]],
  baby: [['Baby Log', 'Little One', 'Baby Diary'], [
    ['Apricot', 'Warm, soft and clear', '#ffffff', '#ffffff', '#22252e', '#e8673a', '#5b6cd8', 'grotesk', 'pill'],
    ['Night Feed', 'Dim and gentle at 3am', '#14172a', '#20243c', '#eef0fa', '#f0b48a', '#9aa8f0', 'round', 'pill'],
    ['Duck Egg', 'Pale blue nursery, soft white', '#eef6f7', '#ffffff', '#152a30', '#23788a', '#f0a04b', 'round', 'pill'],
    ['Cotton Sage', 'Quiet green, washed cotton', '#f2f5f0', '#ffffff', '#1d251c', '#4d7a4b', '#d98a6a', 'grotesk', 'soft'],
  ]],
  fasting: [['Fasting Timer', 'Fast', 'My Fast'], [
    ['Ember', 'Dark, with a slow warm glow', '#14161c', '#1e2129', '#f3f1ec', '#ff6b3d', '#ffb347', 'grotesk', 'pill'],
    ['Clear Water', 'White, cool and light', '#f0f6fa', '#ffffff', '#10222e', '#1a6fa0', '#f0a23c', 'grotesk', 'soft'],
    ['Sundial', 'Stone grey, one long shadow', '#f1f1ef', '#ffffff', '#1d1d1b', '#8a5a12', '#3f7a86', 'grotesk', 'sharp'],
    ['Pine Night', 'Deep green and still', '#101b18', '#1b2925', '#ecf4f0', '#74cfa8', '#f1bd62', 'grotesk', 'soft'],
  ]],
  water: [['Water Log', 'Drink Up', 'Hydration'], [
    ['Swimming Pool', 'Clear blue, cool and bright', '#ffffff', '#ffffff', '#0e2a3d', '#1e8fd6', '#5fd0f0', 'grotesk', 'pill'],
    ['Deep Dive', 'Dark sea, light above', '#081a26', '#122a3a', '#e8f4fa', '#5cc8ec', '#f2c879', 'grotesk', 'soft'],
    ['Cucumber', 'Fresh green in cold water', '#f0f7f1', '#ffffff', '#13251a', '#2b7d4b', '#4fb3c8', 'round', 'pill'],
    ['Rock Pool', 'Teal water, coral edge', '#eef6f5', '#ffffff', '#102827', '#0f7470', '#ee7b62', 'grotesk', 'soft'],
  ]],
  running: [['Run Plan', 'Run Log', 'My Runs'], [
    ['Before Dawn', 'Dark road, yellow light', '#0e1226', '#181d38', '#ffffff', '#ffc83d', '#7aa2ff', 'grotesk', 'pill'],
    ['Track Lane', 'Brick red, white lines', '#f6f4f3', '#ffffff', '#211614', '#b8391f', '#25618c', 'grotesk', 'sharp'],
    ['Trail', 'Wet leaves, open hills', '#f0f4ee', '#ffffff', '#1a2317', '#3f6f2a', '#dd8a2e', 'grotesk', 'soft'],
    ['Race Bib', 'White, blue and very clear', '#ffffff', '#f1f4f9', '#101a2e', '#1652c0', '#e8472f', 'grotesk', 'sharp'],
  ]],
  countdown: [['Countdowns', 'Days Until', 'Big Days'], [
    ['Party Pink', 'Bright, bold and cheerful', '#ffffff', '#ffffff', '#111114', '#ff3b6b', '#2a9df4', 'grotesk', 'pill'],
    ['Departure Board', 'Black board, amber letters', '#121314', '#1e2022', '#f5f3ea', '#f5b83d', '#6fb7e0', 'mono', 'sharp'],
    ['Seaside', 'Blue sky, striped awning', '#eef6fb', '#ffffff', '#10263a', '#1b6fb0', '#f0634f', 'round', 'pill'],
    ['Velvet Curtain', 'Deep purple before the show', '#1d1328', '#2b1f39', '#f6f0fb', '#d99bf0', '#f3c45e', 'serif', 'soft'],
  ]],
  pregnancy: [['Bump Diary', 'Week by Week', 'My Pregnancy'], [
    ['Peony', 'Soft pink, warm and calm', '#ffffff', '#ffffff', '#2d1b26', '#d9587a', '#ffb48a', 'grotesk', 'pill'],
    ['Eucalyptus', 'Grey green, clean and airy', '#f0f5f2', '#ffffff', '#17251f', '#3c7560', '#e09a76', 'grotesk', 'soft'],
    ['Blue Hour', 'Quiet evening, first stars', '#171c33', '#242a45', '#eff1fb', '#f0b3c0', '#9db7f2', 'serif', 'soft'],
    ['Wisteria', 'Light purple, hanging gently', '#f5f2fa', '#ffffff', '#241d33', '#7350a8', '#e58f7a', 'grotesk', 'pill'],
  ]],
  meditate: [['Meditation', 'Stillness', 'Quiet Time'], [
    ['Open Sky', 'Clear blue and lots of air', '#ffffff', '#ffffff', '#1b2033', '#3d6fe0', '#ffb347', 'grotesk', 'pill'],
    ['Still Pond', 'Dark water, one green leaf', '#0f1d1f', '#1a2c2f', '#eaf4f3', '#86cfc0', '#e8c487', 'serif', 'soft'],
    ['Raked Sand', 'Pale stone, slow lines', '#f1f1ee', '#ffffff', '#20211e', '#5b6b4a', '#c27a52', 'grotesk', 'soft'],
    ['Evening Bell', 'Violet dusk, brass bell', '#1c1830', '#2a2543', '#f2effb', '#e6b566', '#a99bf0', 'serif', 'pill'],
  ]],
  subs: [['Subscriptions', 'Monthly Bills', 'My Subs'], [
    ['Violet Night', 'Dark, with every card in colour', '#101116', '#1b1c23', '#f4f4f8', '#8c7cff', '#3ddc97', 'grotesk', 'pill'],
    ['Paid in Full', 'White receipt, green stamp', '#f4f6f4', '#ffffff', '#151d18', '#1c7a46', '#d9682b', 'grotesk', 'sharp'],
    ['Post Box', 'Clean white and letter red', '#f7f5f5', '#ffffff', '#211718', '#c1202f', '#2f6690', 'grotesk', 'soft'],
    ['Cool Slate', 'Blue grey, plain and exact', '#eef2f5', '#ffffff', '#15202b', '#2c5f86', '#d99a33', 'grotesk', 'soft'],
  ]],
  revision: [['Revision Plan', 'Study Plan', 'Exam Plan'], [
    ['Exam Hall', 'Teal and a yellow marker', '#ffffff', '#ffffff', '#17202b', '#0b7a75', '#ffd43b', 'grotesk', 'soft'],
    ['Blackboard', 'Chalk on a dark green board', '#13231c', '#1e3329', '#f2f5ee', '#f0e08a', '#f09a7e', 'grotesk', 'soft'],
    ['Graph Paper', 'Blue squares, sharp pencil', '#f1f6fb', '#ffffff', '#12233a', '#1c5aa8', '#e4572e', 'mono', 'sharp'],
    ['School Tie', 'Navy and burgundy, very neat', '#f4f3f5', '#ffffff', '#1a1a2b', '#7d1f3a', '#2b3f7e', 'serif', 'soft'],
  ]],
  shopping: [['Shopping List', 'Groceries', 'The Big Shop'], [
    ['Red Basket', 'Bright tiles, quick to tap', '#f5f6f2', '#ffffff', '#1d2420', '#e8453c', '#2f9e6e', 'grotesk', 'pill'],
    ['Market Stall', 'Striped green awning', '#f0f6f0', '#ffffff', '#15241a', '#23743f', '#f08a24', 'round', 'pill'],
    ['Milk Float', 'Early blue, cold and clean', '#eef4fa', '#ffffff', '#112338', '#1f5fae', '#f2b134', 'grotesk', 'soft'],
    ['Corner Shop', 'Night lights, neon fruit', '#17161d', '#25232d', '#f6f3f8', '#ffa94d', '#7fd68a', 'grotesk', 'soft'],
  ]],
  intervals: [['Interval Timer', 'Rounds', 'HIIT Timer'], [
    ['Go Orange', 'Loud colour, giant numbers', '#ffffff', '#ffffff', '#16171d', '#ff5a36', '#20c997', 'grotesk', 'pill'],
    ['Boxing Ring', 'Dark hall, red corner', '#151313', '#231f1f', '#f7f2f0', '#ff6b5e', '#6ea8f5', 'grotesk', 'sharp'],
    ['Stopwatch', 'White face, black numerals', '#f3f3f4', '#ffffff', '#151517', '#26272c', '#d8352a', 'mono', 'sharp'],
    ['Cold Plunge', 'Icy blue, quick and clear', '#ecf6f9', '#ffffff', '#0d2733', '#0c6f91', '#ff8a4c', 'grotesk', 'soft'],
  ]],
  chores: [['Chore Chart', 'Star Chart', 'Kids’ Jobs'], [
    ['Sunny Kitchen', 'Orange, yellow and cheerful', '#ffffff', '#ffffff', '#2b2118', '#f27b13', '#2fb36e', 'grotesk', 'pill'],
    ['Paint Pots', 'Bright blue and splashes', '#eef5fd', '#ffffff', '#13233d', '#1d64c8', '#ffb01f', 'round', 'pill'],
    ['Treehouse', 'Leaf green and rope', '#f1f6ec', '#ffffff', '#1d2715', '#4a7d1e', '#e5733a', 'round', 'pill'],
    ['Rocket', 'Deep space, gold stars', '#171a36', '#242849', '#f2f3fd', '#ffcf4a', '#7fc4ff', 'round', 'pill'],
  ]],
  split: [['Shared Costs', 'Who Owes', 'Split It'], [
    ['Even Green', 'Fresh, fair and simple', '#ffffff', '#ffffff', '#14211d', '#12a37f', '#f08c2e', 'grotesk', 'soft'],
    ['Till Roll', 'White paper, blue ink', '#f4f6f9', '#ffffff', '#141d2b', '#274fa0', '#d6553a', 'mono', 'sharp'],
    ['Long Table', 'Dark evening, warm candles', '#1c1719', '#2a2326', '#f8f1f0', '#f0a878', '#8fcfb4', 'serif', 'soft'],
    ['Road Trip', 'Sky blue and a dusty road', '#eff5f9', '#ffffff', '#132634', '#22709a', '#e2893a', 'round', 'pill'],
  ]],
  brief: [['Morning Brief', 'My Morning', 'Daily Brief'], [
    ['Front Page', 'Paper, blue sky, first coffee', '#f6f4ef', '#ffffff', '#17181c', '#2f6fd6', '#f2a93b', 'grotesk', 'pill'],
    ['Broadsheet', 'Black ink, set in columns', '#f7f7f5', '#ffffff', '#111111', '#8c1c13', '#33546d', 'serif', 'sharp'],
    ['Radio at Six', 'Dark kitchen, green dial', '#141a1c', '#20292b', '#edf3f3', '#79d2b4', '#f2b25c', 'grotesk', 'soft'],
    ['Pale Sunrise', 'Pink light on cool grey', '#f5f2f4', '#ffffff', '#241c22', '#b0436a', '#e6983c', 'grotesk', 'soft'],
  ]],
  golf: [['Golf Scorecard', 'My Golf', 'Golf Rounds'], [
    ['Fairway', 'Cut grass, white ball', '#ffffff', '#ffffff', '#14201a', '#1c6b45', '#e0a400', 'grotesk', 'pill'],
    ['Links', 'Grey sea, long grass', '#eff3f5', '#ffffff', '#16232b', '#2a5d77', '#b58a2a', 'grotesk', 'soft'],
    ['Clubhouse', 'Dark green, brass and wood', '#11201a', '#1c3027', '#f0f4ee', '#e0b95f', '#8cc7a4', 'serif', 'soft'],
    ['Pin Flag', 'Clean white, one red flag', '#f7f7f6', '#ffffff', '#191a19', '#c0271f', '#2f7a4c', 'grotesk', 'sharp'],
  ]],
  skincare: [['Skin Routine', 'Skin Diary', 'Morning and Night'], [
    ['Rose Clay', 'Soft pink, clean surfaces', '#ffffff', '#ffffff', '#221a1e', '#b8476b', '#f2a65a', 'grotesk', 'pill'],
    ['Apothecary', 'Brown glass, white label', '#f3f3f1', '#ffffff', '#211b16', '#7d4a1e', '#4d7f7a', 'serif', 'sharp'],
    ['Aloe', 'Cool green gel, fresh', '#eff6f2', '#ffffff', '#14261e', '#2c7a5b', '#e59a82', 'grotesk', 'soft'],
    ['Night Cream', 'Dark blue jar, silver lid', '#151a2b', '#22283d', '#eff1f8', '#c3cbe8', '#eaa9b8', 'grotesk', 'soft'],
  ]],
  savings: [['Savings Jars', 'My Savings', 'Saving Up'], [
    ['Glass Jar', 'Green, clear and filling up', '#ffffff', '#ffffff', '#14211b', '#12805c', '#f3b23c', 'grotesk', 'pill'],
    ['Post Office Blue', 'A neat book of deposits', '#f0f4f9', '#ffffff', '#12203a', '#214f9c', '#c8453a', 'grotesk', 'sharp'],
    ['Treasure Map', 'Dark sea, gold ahead', '#10202b', '#1b303d', '#edf4f6', '#efc25d', '#6ec3c0', 'serif', 'soft'],
    ['Plum Pudding', 'Rich purple and brandy gold', '#f6f2f7', '#ffffff', '#251a2b', '#6d2f7f', '#c98a1e', 'grotesk', 'soft'],
  ]],
};

// Words that ask for an app and say nothing about which. Few on purpose: "how", "for" and "with" lead to something more.
const FILL = new Set(bare('a an the my me i im id we our please can could you make create build get give want need would like to have app apps application tracker trackers track tracking simple easy free new good best nice basic'));
const core = (typed: string): string => bare(typed).filter((w) => !FILL.has(w)).join(' ');

let said: Map<string, ModelId> | null = null;
/** The ready-made app these words are, when they say nothing else; or null. */
export function plainly(wish: string): ModelId | null {
  if (!said) {
    said = new Map();
    for (const [id, list] of Object.entries(SAID) as [ModelId, string][]) for (const w of [MODEL_CARD[id].ask, MODEL_CARD[id].name, ...list.split(', ')]) said.set(core(w), id);
    said.delete('');
  }
  const t = wish.trim();
  if (!t || /\n/.test(t)) return null; // they told us more about themselves
  return said.get(core(t)) || null;
}

/** What the first step would have written, for one of ours: read by the same code (readBrief in make.ts). */
export function oursAsBrief(id: ModelId): string {
  const row = LOOKS[id];
  if (!row) return '';
  const { name, ask } = MODEL_CARD[id];
  const alt = row[0].filter((x) => x.toLowerCase() !== name.toLowerCase());
  const lines: unknown[] = [{ t: 'app', name, alt, kind: ask.replace(/^an? /, ''), sort: SORT[id] || 'tracker', copy: '', like: '', model: id }];
  row[1].forEach(([n, line, bg, card, ink, acc, acc2, font, corner], i) => lines.push({ t: 'look', id: `l${i + 1}`, name: n, line, bg, card, ink, acc, acc2, font, corner }));
  // The one of ours that is empty until it knows a few things of theirs, as its own first step asks (make/index.ts, With "habits").
  if (id === 'habits') lines.push({ t: 'first', what: 'your habits', fields: [{ id: 'name', label: 'Habit', type: 'text', need: true, eg: 'Read 20 pages' }] });
  return lines.map((l) => JSON.stringify(l)).join('\n') + '\n';
}
const SORT: Partial<Record<ModelId, string>> = { flashcards: 'learning', revision: 'learning', planner: 'list', todo: 'list', meals: 'list', shopping: 'list', focus: 'tool', intervals: 'tool', countdown: 'tool', split: 'tool', brief: 'tool', meditate: 'tool' };
export const OURS_KINDS = Object.keys(LOOKS) as ModelId[];
