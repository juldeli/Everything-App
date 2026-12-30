// What each part of our own apps is called under its picture (23 December 2026): so few words that a whole screen of them, with the question or
// "Customise" and "Say a change", stays within twelve. From the drawings' own list of short names (tools/parts/names.json), shorter still. The
// full name and its sentence are what VoiceOver reads, and what the pages themselves say is as it was. tests/askpics.py `names` counts them.
import { local } from '../lib/american';

const NAMES: Record<string, string> = {
  baby: 'next=Coming up|pump=Pumping|ribbon=24 hours|ins=Insights|growth=Growth|firsts=Firsts',
  books: 'goal=Goal|shelf=Shelf|quotes=Quotes|stats=Stats|streak=Reading streak|lists=Own lists',
  brief: 'news=News|pic=Photo|otd=This day|sport=Your team|money=Money|word=Word',
  budget: 'bills=Bills|reports=Reports|acc=Accounts|pace=Spending pace|insight=Insights|photo=Receipts',
  calories: 'macros=Protein|snap=Snap plates|barcode=Barcodes|water=Water|exercise=Exercise|progress=Progress',
  chores: 'week=Week chart|rew=Rewards|money=Pocket money|prog=Badges|check=Checking|photo=Photos',
  countdown: 'cal=Calendar|tags=Groups|photo=Photos|style=Rings|up=Count up|hols=Holidays',
  fasting: 'week=Week|figs=Averages|hist=History|water=Water|weight=Weight',
  flashcards: 'learn=Learn|test=Tests|match=Matching|review=Review|speak=Read aloud|notes=From notes',
  focus: 'pomo=Rounds|tags=Tags|deep=Deep focus|garden=Garden|tasks=Tasks|sounds=Sounds',
  golf: 'hcp=Handicap|stats=Stats|detail=Putts|party=Partners|stab=Stableford|gps=Measure shots',
  habits: 'week=Week|sum=Today|parts=Mornings|notes=Daily notes|quit=Quitting|stats=Awards',
  intervals: 'say=Describe it|hist=History|clock=Stopwatch|wod=Workout clocks',
  journal: 'guide=Morning pages|photo=Photos|cal=Calendar|stats=Stats|write=Daily question|lock=Lock',
  meals: 'groceries=Shopping list|discover=Recipe ideas|cook=Cooking mode|have=Your cupboard',
  meditate: 'week=Week|explore=Sessions|prog=Progress|courses=Courses|saved=Saved',
  periods: 'log=Symptoms|fert=Fertile days|phase=Your phase|ins=Insights|temp=Temperature',
  planner: 'inbox=Inbox|ai=AI plans|steps=Steps|repeat=Repeats|routines=Routines|week=Week view',
  pregnancy: 'mov=Movements|con=Contractions|bump=Bump photos|appt=Appointments|bag=Hospital bag|names=Names',
  quit: 'pledge=Pledge|won=Money back|health=Your body|urges=Urges|why=Reasons|steps=Steps',
  revision: 'topics=Topics|tomorrow=Tomorrow|progress=Progress|papers=Past papers|grades=Target grades|homework=Homework',
  running: 'path=Training plan|prog=Progress|goal=Monthly goal|shoes=Shoes',
  savings: 'plan=Plans|sched=This week|chal=Challenges|total=Total|miles=Milestones|isa=Interest',
  shopping: 'recent=Usuals|lists=Shop lists|prices=Prices|templates=Ready lists|photos=Photos|cards=Cards',
  skincare: 'shelf=Products|diary=Skin diary|photos=Photos|clash=Clashes|insights=Progress|check=Questions',
  sleep: 'debt=Sleep debt|tr=Trends|wd=Wind down|sounds=Sounds|guides=Drift off',
  split: 'friends=Friends|tot=Totals|shares=Uneven splits|fx=Currencies|photo=Receipts|repeat=Repeats',
  subs: 'cal=Calendar|spend=Spending|trial=Trials|review=Keep or cancel|use=Usage|year=Year',
  todo: 'up=Upcoming|goal=Daily goal|repeat=Repeats|prio=Priorities|matrix=Matrix|photos=Photos',
  water: "streak=Streak|hist=History|chal=Challenges|nut=Caffeine|boost=Hot days|usual=Usual drinks",
  weight: 'trends=Trends|pred=Predictions|bmi=BMI|rp=Reports|photos=Progress photos|body=Waist',
  workouts: 'explore=Routines|rest=Rest timer|lift=Warm-ups|prog=Progress|build=New routine|body=Measurements',
};
export const partShort = (kind: string, part: string): string => local((NAMES[kind] || '').split('|').find((x) => x.startsWith(part + '='))?.slice(part.length + 1) || '');

// One drawing stands for one part: where two of a kind would have the same one, or it says the wrong thing, another of the same set.
const OTHER: Record<string, string> = { 'water:nut': 'cup', 'water:usual': 'star', 'baby:ribbon': 'timer', 'baby:next': 'bell' };
export const partWord = (kind: string, part: string, icon: string): string => OTHER[`${kind}:${part}`] || icon;
