// What an app about this very thing could do, for the buttons under the box (31 December 2026, Julian: "whats up with the suggestion buttons
// that adapt as the message box fills up? that needs to be optimized cus the whole point is we are making it easy for our users to get exaatly
// what they want"). Until then "My nan takes four tablets a day" was offered "planner", and biting your nails "study timer".
//
// People say what happens, not what kind of app they want, so a row is found by the words of the thing itself. Each button is one part an app
// can really have, said the way it reads after "plus": specific, so somebody can tell at once whether they want it, and something they might
// not have thought to ask for (Nielsen Norman Group, "Designing use-case prompt suggestions": specific, near the box, one tap, about what they
// are doing). Nothing here leaves the phone. Never a reminder, sharing between phones or anything else an app here can't do
// (scripts/ideas-check.mjs), and no game (STORE).

import { local } from './american';
import type { ModelId } from './models';

/** The words that say the thing, then its parts, the most useful first. The first row that fits wins, so the narrow ones stand first. */
const ROWS: readonly (readonly [says: RegExp, ...parts: string[]])[] = [
  [/\b(tablets?|pills?|medicines?|medication|meds|vitamins?|doses?|inhalers?|insulin|antibiotics?|painkillers?)\b/, 'a tick for each one', 'what was missed', 'morning and night', 'how many are left', 'a list for the doctor'],
  [/\b(migraines?|headaches?|symptoms?|asthma|allerg\w+|eczema|flare ?ups?|pain|ibs|blood pressure|blood sugar)\b/, 'how bad it was', 'what set it off', 'a calendar of the days', 'what helped', 'a page for the doctor'],
  [/\bskin(care)?\b(?!.*\b(rash|itch\w*|eczema)\b)/, 'morning and evening', 'photos over time', 'what clashes', 'a diary of my skin', 'when to use each one'],
  [/\b(periods?|menstrual|menopause|perimenopause)\b/, 'when the next one is due', 'how I felt each day', 'a calendar of the days', 'what helped', 'a page for the doctor'],
  [/\b(pregnan\w*|bump|due date|antenatal)\b/, 'the size each week', 'what is coming up', 'bump photos', 'what to pack', 'names we like'],
  [/\b(fasting|fasts?|16:8|ramadan)\b/, 'a big countdown', 'how each one felt', 'water while I fast', 'days in a row', 'when I can eat'],
  [/\bgolf\b/, 'every round so far', 'who I played with', 'how far I hit each club', 'birdies circled', 'my best courses'],
  [/\b(lose|losing|weigh\w*|body) ?(weight|fat|in|myself)?\b(?=.*\bweigh)|\bmy weight\b|^(a |an )?weight\b/, 'a goal by a date', 'a trend line', 'milestones on the way', 'before and after photos', 'my waist too'],
  [/\b(morning|daily) (brief\w*|summary|news|paper)\b/, 'the weather', 'a few things to do', 'the top stories', 'read out loud', 'on this day'],
  [/\b(appointments?|doctors?|dentist|hospital|gp|clinic|check ?ups?)\b/, 'what to ask', 'what they said', 'the next one at the top', 'a page for each person', 'where and when'],
  [/\bha(s|ve) (got )?my\b|\bborrowed (from me|my)\b|\b(lent|lend)\b(?!.*\b(money|cash|£|\$))/, 'who has it', 'when they took it', 'a photo of each', 'what came back', 'the oldest at the top'],
  [/\b(owes?|owed|owing|lent|borrow\w*|iou|split\w*|housemates?|flatmates?|roommates?)\b(?=.*\b(pay|paid|bills?|rent|money|pub|costs?|owes?|owed|split\w*|lent|borrow\w*)\b)|\b(owes?|owed|split\w*|lent|iou)\b/, 'a total for each person', "a tick when it's paid", 'what it was for', 'uneven shares', 'who paid last'],
  [/\b(chores?|clean(s|ing|ed)?|tidy\w*|housework|hoover\w*|dishes|bins?|laundry)\b/, 'whose turn it is', 'who did it last', 'jobs for each day', 'stars for each job', 'when it was last done'],
  [/\b(bit(e|ing) my nails|nail biting|nail|swear\w*|procrastinat\w*|scroll\w*|screen ?time|phone less|gambl\w*|sugar|bad habit)\b/, 'days since the last time', 'what set it off', 'a button for each urge', 'why I want to stop', 'my longest run'],
  [/\b(quit\w*|stop|give up|giving up|cut down|vap(e|es|ing)|smok\w*|cigarettes?|sober)\b/, 'days since the last time', 'money saved', 'a button for each urge', 'why I want to stop', 'my longest run'],
  [/\b(coffee shops?|caf(e|é)s?|restaurants?|pubs?|bars?|pizzas?|burgers?|takeaways?|rate|ratings?|rank\w*|reviews?)\b/, 'a score out of ten', 'a photo of each', 'my top ten', 'what I ordered', 'who I went with'],
  [/\b(beers?|wine|drinks?|drunk|units|pints?|alcohol|coffees?|caffeine)\b/, 'how many so far', 'a limit for the week', 'days without', 'what it cost', 'a chart of the week'],
  [/\b(allergens?|wean\w*|baby|newborn|nappy|nappies|toddler|breastfe\w*|bottle feeds?)\b(?=.*\b(eat\w*|foods?|solids|tried|tries|likes?)\b)/, 'foods tried so far', 'did they like it', 'any reaction', 'a photo of each', 'what to try next'],
  [/\b(baby|newborn|nappy|nappies|breastfe\w*)\b/, 'when the last feed was', 'sleep times', 'who did the last one', 'first times, with photos', 'notes for the midwife'],
  [/\b(gifts?|presents?|birthdays?|christmas|xmas|secret santa)\b/, 'a list for each person', 'what I gave last year', 'a budget', "a tick when it's wrapped", 'links and prices'],
  [/\b(countdown|count down|days until|days till|days to)\b/, 'a photo behind it', 'sleeps to go', 'a list of things to do first', 'more than one day', 'how much of the wait is done'],
  [/\b(wedding|hen do|stag do|bride|groom|engagement|bridal)\b/, 'who is coming', 'a table plan', "what is paid and what isn't", 'jobs by month', 'days to go'],
  [/\b(party|parties|barbecue|bbq|event|festival|reunion|baby shower)\b/, 'who is coming', 'who brings what', 'a shopping list', 'jobs before the day', 'a budget'],
  [/\b(fridge|leftovers?|use up|food waste|freezer|pantry|cupboards?|expir\w*|out of date)\b/, 'what goes off first', 'meals from what I have', 'a shopping list of the rest', 'what is in the freezer', 'photos'],
  [/\b(recipes?|cook\w*|meals?|dinners?|lunch(es)?|bak(e|ing)|sourdough|supper|tea time)\b/, 'a shopping list from it', 'how long each takes', 'the ones we loved', 'bigger or smaller portions', 'for fussy eaters'],
  [/\b(calories?|macros?|protein|diet|what i eat|food diary)\b/, 'my usual meals saved', 'protein', 'a photo of each meal', 'how full I felt', 'a look at the week'],
  [/\b(water|hydrat\w*)\b(?!.*\b(plants?|garden|flowers?)\b)/, 'how many glasses so far', 'a goal for the day', 'a chart of the week', 'my own cup sizes'],
  [/\b(plants?|houseplants?|garden\w*|allotment|seeds?|vegetables|veg patch|watered|flowers?)\b/, 'when I last watered each one', 'a photo as it grows', 'what to do this month', 'where each one lives', 'which one needs water next'],
  [/\b(dogs?|pupp(y|ies)|cats?|kittens?|pets?|hamsters?|rabbits?|horses?|pon(y|ies)|chickens?|guinea pigs?|tortoise|fish tank)\b/, 'who fed them last', 'vet visits and jabs', 'weight over time', 'a photo diary', 'walks'],
  [/\b(cars?|van|mot|mileage|fuel|petrol|diesel|motorbikes?|tyres?|mpg)\b/, 'cost for each mile', 'when the next service is due', 'photos of receipts', 'every repair', 'what I spent this year'],
  [/\b(freelanc\w*|clients?|invoic\w*|timesheets?|billable|shifts?|overtime|hours i work\w*|my hours|side hustle|commission)\b/, 'start and stop', 'what I earned', 'a total for each client', "what is paid and what isn't", 'a list to copy into an invoice'],
  [/\b(mov(e|ing) house|moving|house move|renovat\w*|decorat\w*|diy|kitchen|bathroom|furniture|builders?|paint colours?)\b/, 'jobs for each room', 'what it all costs', 'before and after photos', 'who to ring', 'measurements'],
  [/\b(sav(e|ing|ings) (up|for|money)|savings?|deposit)\b/, 'how close I am', 'what to put in each week', "a photo of what it's for", 'every payment in', 'a date to reach it by'],
  [/\b(budget\w*|spend\w*|money|expenses?|payday|groceries|debts?|loans?|rent|bills?|subscriptions?)\b/, 'what is left until payday', 'where it all goes', 'photos of receipts', 'a limit for each thing', 'this month next to last'],
  [/\b(stocks?|orders?|customers?|etsy|vinted|ebay|market stall|small business|inventory|resell\w*)\b/, 'what I made on each one', 'what is running low', 'who has paid', 'photos', 'best sellers'],
  [/^(?!.*\b(hiit|gym|yoga|swim\w*|piano|guitar|violin|driving|dance|ballet|run)\b).*\b(school|class(es)?|lessons?|teachers?|timetable|term)\b/, 'homework and when it is due', 'what to bring each day', 'the lessons for each day', 'days until each exam', 'marks so far'],
  [/\blessons?\b/, 'what we did each time', 'what to bring', 'the next one at the top', 'badges and levels', 'what it costs'],
  [/\b(exams?|gcses?|a-?levels?|revis\w*|stud(y|ying)|uni|university|homework|essays?|coursework|dissertation|lectures?|biology|chemistry|physics|geography|history|anatomy)\b/, 'days until each exam', 'what I keep getting wrong', 'a plan for each day', 'cards to test myself', "topics I know, and don't"],
  [/\b(french|spanish|german|italian|japanese|korean|chinese|mandarin|arabic|polish|portuguese|welsh|language|vocab\w*)\b(?!.*\b(trip|holiday|hotel|flights?)\b)/, 'words read out loud', 'the ones I keep forgetting', 'five new words a day', 'phrases for a trip', 'what I know so far'],
  [/\b(learn\w*|memori[sz]e|capitals?|facts?|driving theory|highway code|times tables|spellings?|flash ?cards?|teach\w*)\b/, 'cards to test myself', 'the ones I keep forgetting', 'a few new ones a day', 'what I know so far', 'pictures'],
  [/\b(5k|10k|marathon|run(s|ning)?|jog\w*|parkrun|couch to)\b/, 'a plan for each week', 'my fastest times', 'how each one felt', 'which shoes I wore', 'days to go'],
  [/\b(gym|workouts?|lift\w*|weights|squats?|bench press|deadlifts?|exercis\w*|personal trainer|press ?ups?)\b/, 'what I lifted last time', 'my best lifts', 'a timer between sets', 'photos over time', 'which muscles I trained'],
  [/\b(hiit|intervals?|boxing|tabata|circuits?|yoga|stretch\w*|pilates|physio)\b/, 'a countdown for each move', 'rests in between', "a voice that says what's next", 'my own moves', 'days I did it'],
  [/\b(walks?|walking|steps|hik(e|es|ing)|cycl(e|ing)|swim\w*|climb\w*|surf\w*|ski(s|ing)?)\b(?!.*\b(periods?|menstrual)\b)/, 'every one I have done', 'how far in all', 'photos and notes', 'my best ones', 'places to go next'],
  [/\b(football|rugby|netball|cricket|tennis|basketball|hockey|team|match(es)?|league|scores?|darts|golf)\b/, 'who is playing', 'every result', 'who scored', 'a table of the season', 'the next one at the top'],
  [/\b(sleep\w*|bedtime|naps?|insomnia|wake up|nightmares?)\b/, 'how I felt in the morning', 'what kept me up', 'a wind-down list', 'a chart of the week', 'naps'],
  [/\b(dreams?)\b/, 'who was in it', 'how it felt', 'the same dream again', 'a drawing', 'one from a year ago'],
  [/\b(mood|feelings?|anxi\w*|stress\w*|worr(y|ies|ied)|panic|therap\w*|journal\w*|diary|gratitude|grateful|overthink\w*)\b/, 'a question each day', 'what helped', 'a year in colours', 'photos', 'one from a year ago'],
  [/\b(meditat\w*|breath\w*|mindful\w*|relax\w*|calm)\b/, 'a circle to breathe with', 'a gentle timer', 'soft sounds', 'how I felt after', 'short ones for work'],
  [/\b(books?|reading|i read|novels? to read|library)\b/, 'the page I am on', 'my rating', 'who has borrowed it', 'lines I liked', 'what to read next'],
  [/\b(writ(e|ing)|novel|poems?|blog|script|songs?|lyrics)\b/, 'words written each day', 'characters and places', 'ideas for later', 'a plan of the chapters', 'days in a row'],
  [/\b(films?|movies?|tv|series|episodes?|anime|podcasts?|watch ?list)\b/, 'my rating', 'who told me about it', 'where to watch it', 'pick one for tonight', 'the episode I am on'],
  [/\b(packing|pack|suitcase)\b/, 'a tick as it goes in', 'what to buy first', 'who brings what', 'sorted by bag', 'the same list next time'],
  [/\b(holidays?|trips?|travel\w*|flights?|packing|pack|suitcase|hotel|road trip|interrail\w*|backpack\w*|camping)\b/, 'a packing list', 'a plan for each day', 'what it all costs', 'places to see', 'photos and notes'],
  [/\b(collect\w*|vinyl|records|stamps|coins|cards|rocks|fossils|lego|figures|trainers|sneakers|perfumes?|whisk(e)?y)\b/, 'a photo of each', 'where I got it', 'what I paid', 'the ones I still want', 'my favourites at the top'],
  [/\b(bird\w*|wildlife|butterfl\w*|insects?|mushrooms?|trees?|stars|planes?|trains?|spott\w*)\b/, 'where I saw it', 'a photo of each', 'the first time I saw one', 'a list for the year', 'ones still to see'],
  [/\b(knit\w*|crochet\w*|yarn|sew\w*|quilt\w*|cross ?stitch|embroider\w*)\b/, 'a big button for each row', 'where I stopped', 'which wool and needles', 'photos of finished ones', "the pattern's own steps"],
  [/\b(paint\w*|draw\w*|guitar|piano|violin|drums?|practi[sc]e|instrument|sing\w*|photograph\w*|pottery)\b/, 'minutes each day', 'what to work on next', 'days in a row', 'recordings of how it goes', 'pieces I can do'],
  [/\b(call(ed|ing)?|keep(ing)? in touch|stay(ing)? in touch|spoke|catch up|date nights?|friends)\b/, 'when we last spoke', 'things to tell them', 'what they like', 'birthdays', 'photos'],
  [/\b(kids?|children|child|son|daughter|school run|bedtime)\b/, 'a page for each child', 'stickers to earn', 'big pictures', 'what is on each day', 'a treat to work towards'],
  [/\b(people's names|names of|names)\b/, 'where we met', 'something to remember them by', 'a photo of each', 'cards to test myself', 'a search'],
  [/\b(jobs?|interviews?|appl(y|ying|ications?)|cv|career|recruit\w*)\b/, 'where each one is up to', 'questions they asked', 'who I spoke to', 'dates to chase up', 'which CV I sent'],
  [/\b(shopping|supermarket|groceries)\b/, 'what we always buy', 'sorted by aisle', 'what it will cost', 'a list for each shop', 'what is running out'],
  [/\b(focus|concentrat\w*|pomodoro|adhd|distract\w*|deep work)\b/, 'one thing at a time', '25 minutes, then a break', 'what I got done', 'a place for stray thoughts', 'quiet sounds'],
  [/\b(routines?|mornings?|evenings?|habits?|every ?day|each day)\b/, 'a tick for each one', 'days in a row', 'different days off', 'morning and evening', 'a look at the week'],
  [/\b(tip|calculat\w*|convert\w*|conversion|percent\w*|vat|exchange rate)\b/, 'big buttons', 'split between people', 'the last few answers', 'rounded up', 'my own rates'],
];

/** When the thing itself is not known, what they said they want to do with it still says something. */
const DOING: typeof ROWS = [
  [/\b(remember|forget\w*|last (time|did)|when did|lost|where i put|remind\w*)\b/, 'when I last did it', 'a photo of each', 'the oldest at the top', 'a note for each one', 'a search'],
  [/\b(track\w*|log\w*|count\w*|how (many|much|often)|record|measure|monitor)\b/, 'when I last did it', 'a chart of the week', 'a note for each one', 'a goal', 'how many so far'],
  [/\b(plan\w*|organi[sz]\w*|schedul\w*|sort out|prepare|get ready|to do|timetable)\b/, 'what to do first', 'a plan for each day', 'what is left', 'a budget', 'notes'],
  [/\b(list\w*|keep|store|save|write down|note\w*|collection|catalogue)\b/, 'a photo of each', 'groups', 'a search', 'my favourites at the top', "a tick when it's done"],
  [/\b(help\w*|get better|improve|start|coach|motivat\w*)\b/, 'one small step a day', 'how far I have come', 'days in a row', 'what helped', 'why I am doing it'],
  [/\b(choose|decide|decision|pick|compare|which)\b/, 'good and bad points', 'a score for each', 'a photo of each', 'the best one at the top'],
  [/\b(timer|minutes|stopwatch)\b/, 'a big countdown', 'a sound at the end', 'my own times', 'breaks'],
];

/** What each of ours has already, said the way a part is, for a wish that is plainly one of them ("water tracker"): those stand first on its buttons, and
 *  tapping one still opens ours, free, with nothing sent (1 January 2027: "water tracker, plus a chart of the week" went to the AI for what ours has).
 *  After the @ stands the part of the page that does it, switched on for them; one with no @ is there whatever they pick (MODEL_HAS). No commas: they part
 *  one from the next. Only what the app truly does (scripts/ideas-check.mjs holds each @ against its page). */
const HAS: Partial<Record<ModelId, string>> = {
  flashcards: 'the ones I keep forgetting@review, practice tests@test, pictures on the cards, words read out loud@speak, my progress each day',
  habits: 'a tick for each one, days in a row, morning and evening@parts, a note each day@notes, only some days of the week, a year in squares',
  calories: 'how much protein@macros, the same as yesterday, a goal worked out for me, my weight over time@progress, exercise too@exercise, water too@water',
  periods: 'when the next one is due, how I felt each day@log, a calendar of the days, my usual length, what each phase means@phase',
  workouts: 'what I lifted last time, my best lifts, a timer between sets@rest, a workout made for me@build, how to do each one, body measurements@body',
  journal: 'a question each day@write, photos@photo, one from a year ago, what lifts my mood@stats, a calendar of moods@cal, a search',
  sleep: 'a goal for each night, a chart of the week@tr, sounds to fall asleep to@sounds, naps, a wind-down at night@wd',
  budget: 'what is left to spend, a limit for each thing, where it all goes@reports, photos of receipts@photo, bills coming up@bills, this month next to last@pace',
  weight: 'a goal by a date, a trend line, milestones on the way, before and after photos@photos, my waist too@body',
  planner: 'the free time in between, the same things each week@repeat, a morning routine@routines, the whole week at once@week, steps in each task@steps',
  todo: 'lists of my own, what to do first@prio, jobs that repeat@repeat, what is coming up@up, morning and evening, photos on a task@photos',
  meals: 'a shopping list from it@groceries, meals from what I have@have, bigger or smaller portions, the ones we loved, ideas for dinner@discover',
  focus: '25 minutes then a break@pomo, quiet sounds@sounds, what I got done, a list of tasks@tasks, a tag for each subject@tags',
  books: 'the page I am on, my rating, lines I liked@quotes, a goal for the year@goal, days in a row@streak, lists of my own@lists',
  baby: 'when the last feed was, sleep times, a night light, weight and length@growth, first times with photos@firsts, bottles and solids',
  fasting: 'my eating window, water while I fast@water, how each one felt, a look at the week@week, my weight too@weight',
  water: 'how many glasses so far, a goal for the day, a chart of the week@hist, days in a row@streak, caffeine and sugar@nut, my usual drinks@usual',
  running: 'a plan for each week, my fastest times, a voice to run with, which shoes I wore@shoes, a goal each month@goal, how far in all@prog',
  countdown: 'a photo behind it@photo, sleeps to go, more than one day, how much of the wait is done, days since something@up, birthdays every year',
  pregnancy: 'the size each week, what is coming up, bump photos@bump, what to pack@bag, appointments@appt, names we like@names',
  meditate: 'a circle to breathe with, a course a day at a time@courses, how I felt after, what helps me most, my favourites@saved',
  subs: 'what is due this week, what it costs a year, free trials@trial, how to cancel each one, the ones I hardly use@use, a calendar@cal',
  revision: "days until each exam, a plan for each day, topics I know and don't@topics, scores from past exams@papers, homework@homework, what to bring on the day",
  shopping: 'sorted by aisle, what we always buy@recent, what it will cost@prices, a list for each shop@lists, pasted from a recipe, photos of things@photos',
  intervals: "rests in between, my own moves, a voice that says what's next@say, days I did it@hist, halfway called out, a stopwatch too@clock",
  chores: 'whose turn it is, stars for each job, a treat to work towards@rew, money for each job@money, a board for each child, a chart of the week@week',
  split: "a total for each person, a tick when it's paid, what it was for, uneven shares@shares, photos of receipts@photo, costs that repeat@repeat",
  brief: 'the weather, a few things to do, the top stories@news, my team@sport, read out loud, on this day@otd',
  golf: 'my handicap@hcp, who I played with@party, how far I hit each club, putts and fairways@detail, birdies circled, every round so far',
  skincare: 'morning and evening, a timer for each step, photos over time@photos, what clashes@clash, a diary of my skin@diary, when to use each one',
  savings: "how close I am, a photo of what it's for, what to put in each week@plan, payments that add themselves, a 52-week challenge@chal",
};
const split = (id: ModelId): [part: string, feature: string][] => (HAS[id] || '').split(', ').filter(Boolean).map((x) => [x.split('@')[0], x.split('@')[1] || '']);
export const HAS_KINDS = Object.keys(HAS) as ModelId[];
export const partsOurs = (id: ModelId): readonly string[] => split(id).map(([p]) => p);
/** Which part of that app's page does it: '' when it is always there, null when ours does not have it. Its words may be American by now (suggest.ts). */
export const featureFor = (id: ModelId, part: string): string | null => split(id).find(([p]) => p === part || local(p) === part)?.[1] ?? null;
/** "water tracker, plus a chart of the week, days in a row" in two: what it is, and the parts after it. */
export function partsAfter(wish: string): [said: string, parts: string[]] {
  const at = /^(.+?), plus (.+?)[\s.]*$/i.exec(wish.trim());
  return at ? [at[1], at[2].split(', ')] : [wish, []];
}

const low = (text: string): string => text.toLowerCase().replace(/[\u2018\u2019]/g, "'");
const found = (rows: typeof ROWS, text: string): readonly string[] => (rows.find(([says]) => says.test(low(text)))?.slice(1) as string[]) || [];
/** The parts that suit the thing they have named, the best first; none when no word of it is known. */
export const partsOf = (text: string): readonly string[] => found(ROWS, text);
/** The parts that suit what they want to do, when the thing itself is not known. */
export const partsToDo = (text: string): readonly string[] => (/\bpass(word|code)s?\b|\bpins?\b/i.test(text) ? [] : found(DOING, text));
/** A sentence that stops on a little word ("a tracker of who takes out the") is waiting for its end, not for parts: "the, plus one tap to add" was what it got in
 *  Julian's recording (1 January 2027). The words just before it say what may come; each end reads on, and names a thing the rows above know. */
const ENDS: typeof ROWS = [
  [/\b(tak\w*|took|put\w*) out (the|our|my)$/, 'bins', 'recycling', 'rubbish', 'dog'],
  [/\b(walk|feed|look\w* after)(s|ing|ed)? (the|my|our)$|\bfed (the|my|our)$/, 'dog', 'cat', 'fish', 'rabbits'],
  [/\b(water)(s|ing|ed)? (the|my|our)$/, 'plants', 'garden', 'tomatoes', 'orchids'],
  [/\b(clean|tidy|hoover|decorat)\w* (the|my|our)$/, 'kitchen', 'bathroom', 'whole house', 'car'],
  [/\b(pay|pays|paid|paying|split\w*) (the|my|our)$/, 'rent', 'bills', 'shopping', 'holiday'],
  [/\b(learn\w*|study\w*|revis\w*|practi[sc]\w*) (the|my)$/, 'guitar', 'piano', 'times tables', 'Highway Code'],
  [/\b(cook\w*|mak\w*) (the|my|our)$/, 'dinners', 'packed lunches', 'Sunday roast', 'family recipes'],
  [/\bhow (much|often|long|many|far)( do| did)?( i)?$/, 'I spend', 'I read', 'I walk', 'I practise guitar'],
  [/\bwho( is| has)?$/, 'owes me money', 'is coming', 'has my books', 'does which chore'],
  [/\bwhen( i| we| to| did i)?$/, 'I last fed the dog', 'the bills are due', 'the car needs a service', 'I last saw my friends'],
  [/\bwhat( i| we)?$/, 'I spend', 'the car costs', 'is in the fridge', 'I cook'],
  [/\b(track(er)?|log|list|record|diary|keep track|chart|photos|note|count) of (all )?(the|my|our)$/, 'money', 'books', 'plants', 'workouts'],
  [/\b(track(er)?|log|list|record|diary|keep track|chart|photos|note|count) of$/, 'books I have read', 'who owes me money', 'my spending', 'places to go'],
  [/\b(remember|remind me) (the|my|to)$/, 'names of people I meet', 'birthdays', 'feed the cat', 'pay the rent'],
  [/\bfor (my|our|the)$/, 'kids', 'dog', 'exams', 'garden'],
  [/\bfor$/, 'my kids', 'my dog', 'my exams', 'the gym'],
  [/\bhelps? me( to)?$/, 'save money', 'learn Spanish', 'revise for exams', 'run a 5k'],
  [/\b(that|which)$/, 'plans my week', 'saves me money', 'teaches me French', 'helps me focus'],
];
const OPEN = /\b(the|an?|my|our|your|his|her|their|who|what|when|where|which|that|how|how (much|many|often|long|far)|of|for|with|to|from|about|and|or|if|because|so|by|every|each|some|any|helps? me|(who|when|what|how (much|many|often|long|far)) (i|we|to|do|did|is|has)|when did i)$/;
const last = (text: string): string => low(text).replace(/\s+/g, ' ').trim();
/** They have not got to the end of it yet. */
export const isOpen = (text: string): boolean => OPEN.test(last(text));
/** What could finish it; none when nothing is sure to read well. */
export const endsFor = (text: string): readonly string[] => {
  const t = last(text);
  // An end that begins with the word they stopped on goes without it ("when I", "I feel my best").
  const before = / (i|to|is|has)$/.exec(t)?.[1];
  return found(ENDS, t).flatMap((x) => (!before ? [x] : x.toLowerCase().startsWith(before + ' ') ? [x.slice(before.length + 1)] : before === 'to' && !/^(i|the|is|has) /i.test(x) && !x.startsWith('my ') ? [x] : []));
};
/** For when those have all been tapped or do not suit. */
export const ANY_PART: readonly string[] = ['photos and notes', 'a look at the week', 'my favourites at the top', 'a search'];
export const EVERY_PART: readonly string[] = [...[...ROWS, ...DOING].flatMap((r) => r.slice(1) as string[]), ...ANY_PART];
