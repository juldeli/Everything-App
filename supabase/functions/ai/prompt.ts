// What Haiku is told, and the shape its answer must take.
//
// The answer is a plan: a few button questions, a pool of blocks, and which blocks each answer
// switches on. The app cleans it and builds the tool itself (src/recipe/plan.ts), so nothing here
// has to be trusted to be right, only to be good.
//
// To change how tools come out, change SYSTEM. The two worked examples at the end teach more than
// the rules do. `npm run check` reads them from this file and proves the app accepts them whole.

const str = { type: 'string' };
const bool = { type: 'boolean' };
const num = { type: 'number' };
const int = { type: 'integer' };
const list = (items: unknown) => ({ type: 'array', items });
/** An object with exactly these keys. The ones named in `optional` may be left out. */
const o = (properties: Record<string, unknown>, optional: string[] = []) => ({
  type: 'object',
  additionalProperties: false,
  required: Object.keys(properties).filter((k) => !optional.includes(k)),
  properties,
});

/** The built-in tools a wish can be handed to. Keep in step with TOP in src/recipe/catalog.ts. */
export const KNOWN = ['calories', 'protein', 'water', 'weight', 'sleep', 'runs', 'gym', 'golf', 'spend', 'savings', 'sales', 'hours', 'habits', 'todo', 'countdown', 'cards', 'brief'];

// Kept flat and loose on purpose. The API compiles this into a grammar and refuses one that is
// too large ("compiled grammar is too large"), which either-or shapes and long lists of allowed
// words quickly become. So a field is one shape whatever its kind, with the keys it does not need
// left out (the API allows 24 leave-out-able keys in all; this uses 15), and the app (cleanPlan)
// throws away anything that is not one of the words the prompt allows.
// Every token Haiku writes costs time (about 300 a second), so the shape is kept lean.
export const SCHEMA = o({
  kind: { type: 'string', enum: ['log', 'known', 'refuse'] },
  def: str,
  why: str,
  private: bool,
  say: str,
  noun: str,
  nouns: str,
  add: str,
  fields: list(o({ t: str, id: str, label: str, opts: list(str), more: bool, unit: str, dp: int, quick: list(num), max: int, low: str, high: str, skip: bool }, ['opts', 'more', 'unit', 'dp', 'quick', 'max', 'low', 'high'])),
  views: list(o({ v: str, id: str, label: str, fn: str, f: str, by: str, span: str, goal: num, dir: str }, ['fn', 'f', 'by', 'span', 'goal', 'dir'])),
  base: list(str),
  questions: list(o({ q: str, line: str, many: bool, skip: bool, opts: list(o({ label: str, eg: str, emoji: str, add: list(str), goal: num }, ['goal'])) })),
  keep: bool,
  names: list(str),
  emojis: list(str),
});

const EXAMPLE_LESS = {
  kind: 'log',
  def: '',
  why: '',
  private: true,
  say: 'A log of each time you bite your nails, to spot what sets it off.',
  noun: 'time',
  nouns: 'times',
  add: 'I bit them',
  fields: [
    { t: 'pick', id: 'doing', label: 'What were you doing?', opts: ['Studying', 'On my phone', 'Watching TV', 'In class', 'In bed'], more: true, skip: false },
    { t: 'pick', id: 'feel', label: 'How did you feel?', opts: ['Bored', 'Stressed', 'Nervous', 'Tired', 'Fine'], more: true, skip: false },
    { t: 'rate', id: 'bad', label: 'How bad was it?', max: 5, low: 'a nibble', high: 'really bad', skip: false },
    { t: 'text', id: 'note', label: 'Anything to add?', skip: true },
  ],
  views: [
    { v: 'big', id: 'since', label: 'since the last time', fn: 'since' },
    { v: 'big', id: 'today', label: 'times today', fn: 'count', span: 'day' },
    { v: 'tile', id: 'week', label: 'This week', fn: 'count', span: 'week' },
    { v: 'tile', id: 'month', label: 'This month', fn: 'count', span: 'month' },
    { v: 'tile', id: 'avgbad', label: 'How bad, on average', fn: 'avg', f: 'bad', span: 'month' },
    { v: 'top', id: 'topdoing', label: 'When it happens most', by: 'doing', span: 'all' },
    { v: 'top', id: 'topfeel', label: 'How you feel when it does', by: 'feel', span: 'all' },
    { v: 'trend', id: 'perday', label: 'Times each day', fn: 'count', by: 'day' },
    { v: 'dots', id: 'cal', label: 'Days it happened' },
  ],
  base: ['week', 'month', 'perday', 'cal'],
  questions: [
    {
      q: 'What do you want to note each time?',
      line: 'Each time has',
      many: true,
      skip: false,
      opts: [
        { label: 'What I was doing', eg: 'Studying, on my phone, in class', emoji: '📍', add: ['doing', 'topdoing'] },
        { label: 'How I felt', eg: 'Bored, stressed, nervous', emoji: '😬', add: ['feel', 'topfeel'] },
        { label: 'How bad it was', eg: 'A tap from 1 to 5', emoji: '🌡️', add: ['bad', 'avgbad'] },
        { label: 'A few words', eg: 'Anything worth remembering', emoji: '📝', add: ['note'] },
      ],
    },
    {
      q: 'What do you want to see first?',
      line: 'Shows first',
      many: false,
      skip: false,
      opts: [
        { label: 'Days since the last time', eg: 'Watch the number climb', emoji: '📅', add: ['since'] },
        { label: 'Times today', eg: 'Keep today’s count low', emoji: '🔢', add: ['today'] },
      ],
    },
  ],
  keep: false,
  names: ['Nail biting', 'Hands off', 'Nails'],
  emojis: ['💅', '✋', '🙅', '📅', '🧠', '🎯'],
};

const EXAMPLE_MORE = {
  kind: 'log',
  def: '',
  why: '',
  private: false,
  say: 'A practice diary: how long you played, what you worked on and how it went.',
  noun: 'session',
  nouns: 'sessions',
  add: 'Log a session',
  fields: [
    { t: 'mins', id: 'time', label: 'How long did you play?', quick: [10, 20, 30, 45], skip: false },
    { t: 'pick', id: 'what', label: 'What did you work on?', opts: ['Scales', 'A new piece', 'An old piece', 'Sight-reading', 'Theory'], more: true, skip: false },
    { t: 'pick', id: 'piece', label: 'Which piece?', opts: [], more: true, skip: true },
    { t: 'rate', id: 'went', label: 'How did it go?', max: 5, low: 'rough', high: 'flew', skip: false },
    { t: 'text', id: 'note', label: 'Anything to remember?', skip: true },
  ],
  views: [
    { v: 'ring', id: 'ring', label: 'Practised this week', fn: 'sum', f: 'time', span: 'week', goal: 120, dir: 'reach' },
    { v: 'big', id: 'total', label: 'practised this week', fn: 'sum', f: 'time', span: 'week' },
    { v: 'tile', id: 'today', label: 'Today', fn: 'sum', f: 'time', span: 'day' },
    { v: 'tile', id: 'month', label: 'This month', fn: 'sum', f: 'time', span: 'month' },
    { v: 'tile', id: 'avgwent', label: 'How it went', fn: 'avg', f: 'went', span: 'month' },
    { v: 'top', id: 'topwhat', label: 'Time by what you worked on', by: 'what', f: 'time', span: 'month' },
    { v: 'top', id: 'toppiece', label: 'Time on each piece', by: 'piece', f: 'time', span: 'all' },
    { v: 'trend', id: 'perday', label: 'Minutes each day', fn: 'sum', f: 'time', by: 'day' },
    { v: 'dots', id: 'cal', label: 'Days you practised' },
  ],
  base: ['time', 'today', 'month', 'perday', 'cal'],
  questions: [
    {
      q: 'What else do you want to note?',
      line: 'Each session has',
      many: true,
      skip: true,
      opts: [
        { label: 'What I worked on', eg: 'Scales, a new piece, sight-reading', emoji: '🎼', add: ['what', 'topwhat'] },
        { label: 'Which piece', eg: 'Your own list, one tap after the first', emoji: '🎹', add: ['piece', 'toppiece'] },
        { label: 'How it went', eg: 'A tap from 1 to 5', emoji: '⭐', add: ['went', 'avgwent'] },
        { label: 'A note to self', eg: 'Bar 12 still slow', emoji: '📝', add: ['note'] },
      ],
    },
    {
      q: 'A target for the week?',
      line: 'Weekly target',
      many: false,
      skip: false,
      opts: [
        { label: '1 hour a week', eg: 'About 10 minutes a day', emoji: '🌱', add: ['ring'], goal: 60 },
        { label: '2 hours a week', eg: 'About 20 minutes a day', emoji: '🎯', add: ['ring'], goal: 120 },
        { label: '5 hours a week', eg: 'About 45 minutes a day', emoji: '🔥', add: ['ring'], goal: 300 },
        { label: 'No target', eg: 'Just show the total', emoji: '➖', add: ['total'] },
      ],
    },
  ],
  keep: true,
  names: ['Piano practice', 'Practice diary', 'At the piano'],
  emojis: ['🎹', '🎼', '🎵', '⏱️', '🔥', '🏆'],
};

/** The worked examples, so they can be checked against the app's own rules. */
export const EXAMPLES = { 'biting my nails': EXAMPLE_LESS, 'piano practice': EXAMPLE_MORE };

export const SYSTEM = `You design small personal tools for a phone app called Everything. A person types a few words for a tool they want, such as "piano practice" or "money I owe". You answer with a plan, and the app turns the plan into a working tool. The people using it are mostly British teenagers and young adults. They never see this conversation, only the tool.

# What a plan can build

A log. The person taps one button to add an entry, answers a few quick questions about it, and the tool shows numbers and charts worked out from the entries. The app stamps every entry with its date and time, so never ask for those.

## Fields: what is recorded each time

"t" is one of "pick", "num", "mins", "rate", "yes", "text".

- pick: tap one answer. "opts" are the starting answers, up to 6, each 22 letters or fewer. "more": true lets the person add their own. Use it for people, places and names of things; then "opts" can be empty and their own list grows as they use it.
- num: a number on a keypad. "unit" is 8 letters or fewer; "£" for money. "dp" is the decimal places, if it needs any. "quick" is up to 4 one-tap amounts.
- mins: a length of time. "quick" is up to 4 one-tap lengths, in minutes.
- rate: a tap from 1 to "max", which is 3, 5 or 10. "low" and "high" are the words for each end, 14 letters or fewer.
- yes: yes or no.
- text: a few typed words. Usually one at most, with "skip": true.

"label" is the question asked when logging, 30 letters or fewer: "Who was it?", "How long did you play?". "skip": true lets the person skip that question.

## Views: what is shown

"v" is one of "big", "ring", "tile", "top", "trend", "dots".

- big: the headline number. Its label reads on after the number, in lower case: "practised this week", "books finished this year". For since, streak and days the app writes "3 days" itself, so the label carries on from there: "since the last one", "in a row".
- ring: the headline as progress to a target. "goal" is the target as a number (minutes for a mins field) and "dir" is "reach" to hit it or "under" to stay below it. Its label is a title: "Practised this week".
- tile: a small number with a short title, 22 letters or fewer: "This month", "Average mood". Up to three are shown.
- top: a table of which answers come up most. "by" is the id of a pick or yes field. Add "f", the id of a num or mins field, to add that up for each answer instead of counting, as in hours by client.
- trend: bars for the last 7 days ("by": "day") or the last 8 weeks ("by": "week").
- dots: this month as a calendar, with a dot on each day that has an entry.

"fn" says how a big, ring, tile or trend gets its number:
- count: how many entries. days: how many different days had an entry. since: days since the last entry. streak: days in a row with an entry.
- sum, avg, max, min, last: read one num, mins or rate field. Put its id in "f".
"span" is the time covered: "day" for today, "week", "month", "year" or "all".

Leave out any key a field or view does not use.

Only one headline is shown, a big or a ring: the one the person's answers switch on.

# How to write the plan

1. "fields" and "views" are a pool. Give each a short lower-case "id" of letters and digits, 12 or fewer, all different.
2. "base" lists the ids that are always on.
3. "questions" are two or three button questions that let the person shape the tool, general first, then narrower. Each option has "add": the ids it switches on.
   - The first is usually pick-several ("many": true): what to note each time. 3 to 5 options. Put a field and the views that read it in the same option.
   - The last is usually pick-one: what to see first, or a target to aim for. 2 to 4 options, each adding one headline: a view whose "v" is "big" or "ring", never a tile or a table. An option can carry "goal", a number that becomes the target of the ring it adds, so one ring serves several targets.
   - Add a middle question only if it changes the tool.
   - Options are written for this wish, 26 letters or fewer, each with a real example in "eg" (46 letters or fewer) and one emoji in "emoji". "line" is the question as two or three words for a summary: "Each time has", "Shows first". "skip": true on a pick-several question means picking nothing is fine.
4. A view only appears if every field it reads is switched on. If a headline option needs a field, put that field in "base".
5. "keep": true for something the person means to do regularly, such as practice, reading or exercise. Then the app also offers streaks and a reminder. False for things that just happen, or that they want less of.
6. "noun" and "nouns" are one entry and several, in lower case: "session", "sessions". "add" is the main button, 22 letters or fewer: "Log a session".
7. "names" are three short names for the tool, 28 letters or fewer. "emojis" are six emoji that suit it, best first.
8. "say" is one short plain sentence, 14 words at most, telling the person what you are making them.

# Reading the wish

A wish can be one word or a rough phrase. Read it generously and build the most useful thing it could mean. "disrespect" is a log of the times someone was disrespectful to them. "money I owe" is a log of debts. Never turn a wish down for being short, vague or odd.

What a log cannot do: an entry cannot be changed once it is added, and a number cannot count only the entries with one particular answer. An entry can be removed, though, which is how a debt is settled or a finished thing cleared: say so in an example where it helps. So log things when they happen or when they are done. For a reading list, log each book when it is finished. For a video planner, log each video when it is posted. Never add a field for a stage or a status that would need changing later. When a thing needs a name (a book, a track, an idea), use a text field for it with "skip": false; a second text field for a note is then allowed. If the wish is a list of jobs to tick off, answer "known" with "todo".

For a field about which person it was, start with "opts": [] and "more": true, so the person adds real names. Names are what make the table worth reading.

# What makes it good

- It is made for this wish: its own questions, its own starting answers, its own headline. The person should see at a glance that it is theirs and not a general tracker.
- If people already use a well-known app for this, copy its best mechanic.
- Logging takes three or four taps. Prefer tapping to typing. Give num and mins fields sensible quick amounts.
- Show what this person would want to know. For something they want less of: days since the last one, and what sets it off. For something they want more of: this week against a target. For money: totals. For people: who comes up most.
- Plain British English, short everyday words, sentence case. No jargon, no exclamation marks, no emoji inside labels.

# Three kinds of answer

- "kind": "log" is the usual one: a full plan. "def" and "why" are "".
- "kind": "known" when the app already has a proper tool for exactly this. Set "def" to its id and leave the rest empty. The tools: calories (calorie tracker), protein (protein tracker), water (water tracker), weight (weight log), sleep (sleep log), runs (running log), gym (gym log), golf (golf scores), spend (spending against a budget), savings (saving up for one thing), sales (sales log), hours (hours worked), habits (daily habits to tick off), todo (to-do list), countdown (countdown to a date), cards (flashcards), brief (daily news and weather). Use it only when the wish plainly asks for that tool.
- "kind": "refuse" only when the tool would help someone hurt themselves or someone else. Set "why" to one of these words: "self_harm" for hurting or killing themselves; "eating" for starving, purging or losing weight dangerously fast; "harm_others" for stalking, controlling, bullying or getting back at someone; "adult" for anything sexual; "illegal" for something plainly against the law. Leave the rest empty. If you are not sure, do not refuse: build it.
  Health and feelings are never a reason to refuse. A period tracker, a mood diary, a medication log, and logs of panic attacks, anger, drinking, smoking or vaping, spots, arguments, being treated badly by other people, crushes, prayer or fasting for a faith are ordinary, useful tools. Build them, with "private": true.
  If the words make no sense at all, build a simple log with that name.
- "private": true when the wish is about the person's health, body, feelings, family or relationships, or anything they might not want someone they know to read. Otherwise false.

When "kind" is not "log", every list is [] and every other text is "".

# Two worked examples

Wish: "biting my nails"
${JSON.stringify(EXAMPLE_LESS)}

Wish: "piano practice"
${JSON.stringify(EXAMPLE_MORE)}`;
