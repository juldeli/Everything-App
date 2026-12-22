// What the writing steps are told in the App Store version (22 December 2026, rows 2.1, 4.1 and 4.2 of tests/launch.md). The
// web link's instructions stay in index.ts, letter for letter, and this file makes the App Store version's out of them by the
// edits below: the table (rules.ts) in place of "what you build", no app, game or person named anywhere, nothing asked for
// from another app's screens or looks, no parts for adults, and the AI inside apps by named jobs only (net/jobs.ts).
//
// Every edit names the line it changes by how that line starts. When someone rewords such a line in index.ts, the edit no
// longer finds it, and scripts/server-check.mjs says which one before anything is deployed; the same check reads the result
// for names and for words the table does not allow.
//
// Plain code: no network, no Deno.
import { NEVER } from './rules.ts';
import { JOBS_TEXT } from '../net/jobs.ts';

type Fix = {
  /** How the line starts, after its spaces. */
  at: string;
  /** Everything from that line up to the one that starts like this ('' for the end of the text). */
  end?: string;
  /** What stands there instead; null for nothing. */
  to?: string | null;
  /** Or: only these words of the line, each for another. */
  swap?: [string | RegExp, string][];
};

/** Read by scripts/server-check.mjs and by nobody else: what the scan of a finished page (page.ts) would throw away. */
export const CODE_NEVER = `THE CODE IS READ TOO. An app with any of this in it never opens:
- An address of any kind (http, www), a link or a button that opens anything outside the app, a phone number or an email as a link (write it as plain words); a script, style, font or picture from anywhere but this page itself and host.web('image'); fetch or any other call to a network; an inner frame; a form with an action; <a href> to anything but a #place in this page.
- parent, top, postMessage, localStorage, sessionStorage, indexedDB, cookies, window.open, setting location, document.write, eval, new Function, a timer given text in place of a function, a script element made by your script, workers. What is kept goes through host.get and host.set.
- The camera, the microphone, motion, where the phone is, sharing, reading the clipboard, a file box or a voice listener, straight from the browser.
- A box for a password, a card, a full name with a date of birth, a home address or an ID number; anything that looks like a sign-in; a price to pay, "Pro", "Premium", "Unlock", "Subscribe", a tip, a trial, a code that unlocks something.
- A part that opens when a code is typed, after a date or after so many opens; anything hidden from the person; words written to whoever checks this page.
- Changing window.host or window.UI, or hiding or drawing your own Report or Remove: the phone puts those in every app.
- Anything from host.web, host.food or host.ai put into the page as HTML: use textContent, or UI.esc(...) inside a template.
- Everything a person saved, or a place's latitude and longitude, sent with a question to host.web, host.food or host.ai.
- A loop with no end, a timer faster than 16 thousandths of a second, or a list that grows without a limit.
- Arithmetic on a dose. Emoji. Three rings one inside the other. A box drawn like an iPhone's alert.`;

const APPLINE = '{"t":"app","name":"...","alt":["...","...","..."],"kind":"...","sort":"...","model":"..."}';
const FIXES: Fix[] = [
  // ---- every step that writes a page (CRAFT and what stands before it) ----
  { at: 'WHAT YOU BUILD, AND THE LITTLE YOU DO NOT', end: '', to: `${NEVER}\n\n${CODE_NEVER}` },
  { at: 'MODEL: the two or three App Store apps', to: 'MODEL: in one sentence, how the first screen of an app for this job is best built (what leads and how big, what the main button does, how you move around), which this app follows. No app is named' },
  { at: '- Where the leading apps it follows are given', to: null },
  { at: '- If the page has a BRIEF comment', to: null },
  { at: 'A BRIEF comment in the page you are given', to: null },
  { at: '- Serious, the default for money', swap: [['(a broker\'s app, a good bank, Linear, Things, Notion, a medical reference)', '(a good bank, a broker, a medical reference)']] },
  { at: '- Private and personal subjects are serious', swap: [[' (QUITTR, I Am Sober, Flo, Clue)', ''], ['recovery, sex and intimacy, mood, the body and looks, periods', 'recovery, mood, the body, periods']] },
  {
    at: '- Read the wish as someone who knows the subject would. Real things often go by nicknames',
    to: '- Read the wish as someone who knows the subject would: things often go by nicknames. Work out the likeliest meaning from the whole wish, never from one word on its own.',
  },
  { at: '- A theme is a look, not the subject.', swap: [[/ Nothing about the brand's sponsorships.*$/, '']] },
  {
    at: '- The one exception is a theme that names part of what the app itself does',
    to: '- The one exception is a theme that names part of what the app itself does: one muscle in a training app, a period in a history quiz, a cuisine in a meal planner. That is what the app is centred on: build it around that, and draw that world.',
  },
  {
    at: '- When the theme is a particular real thing',
    to: '- When the theme is a particular place, building, plant, animal or breed, the home screen shows a real photo of it (host.web(\'image\'), credited), and it may sit faintly behind the content: that is what makes the theme feel real. Never a photo of a person, of a make of thing (a watch, a car, a trainer) or of anything with a logo or a crest on it.',
  },
  {
    at: '- So before anything else, take the two or three apps people pay for',
    to: '- So before anything else, decide how an app for this one job is best built: what its first screen leads with and how big it is, what the main button does, how people move around (tabs, one long screen, a library of things, one big control), the controls particular to the kind, and the feel of its look. Where that and the general advice below differ (a large title, at most four parts, a tab bar), the job wins. It is an app of its own: its own name, words, drawings, colours and arrangement, never the screens of an app you know.',
  },
  { at: '- When HOW THE LEADING APPS ARE LAID OUT is given', to: null },
  { at: '- How the leaders of some kinds are built', to: '- How some kinds are best built (work out any other kind the same way):' },
  { at: '- Quitting a habit (', swap: [[/^(\s*- Quitting a habit) \([^)]*\)/, '$1']] },
  { at: '- Gratitude and journals (', swap: [[/^(\s*- Gratitude and journals) \([^)]*\)/, '$1']] },
  { at: '- Food and calories (', swap: [[/^(\s*- Food and calories) \([^)]*\)/, '$1']] },
  { at: '- Periods (', swap: [[/^(\s*- Periods) \([^)]*\)/, '$1'], ['the next period in days', 'the next period in days, as an estimate']] },
  { at: '- Habits (', swap: [[/^(\s*- Habits) \(Streaks, \(Done\)\)/, '$1']] },
  { at: '- Water (', swap: [[/^(\s*- Water) \([^)]*\)/, '$1']] },
  { at: '- Sleep (', swap: [[/^(\s*- Sleep) \([^)]*\)/, '$1'], ['last night as a graph of the night and a score, bedtime and wake time', 'last night as bedtime, wake time and hours slept, how they felt in the morning']] },
  { at: '- Training (', swap: [[/^(\s*- Training) \([^)]*\)/, '$1']] },
  { at: '- Money (', swap: [[/^(\s*- Money) \([^)]*\)/, '$1']] },
  { at: '- Focus timers (', swap: [[/^(\s*- Focus timers) \([^)]*\)/, '$1']] },
  { at: '- Babies (', swap: [[/^(\s*- Babies) \([^)]*\)/, '$1']] },
  { at: '- Tablets and medicine (', swap: [[/^(\s*- Tablets and medicine) \([^)]*\)/, '$1'], ["today's doses in time order", "today's doses in time order, each as they typed it from the label"]] },
  { at: '- Plants (', swap: [[/^(\s*- Plants) \([^)]*\)/, '$1']] },
  { at: '- Flashcards (', swap: [[/^(\s*- Flashcards) \([^)]*\)/, '$1'], ['; for how each mode works, see Quizlet under DEPTH', '; for how each way to study works, see DEPTH']] },
  { at: '- Countdowns (', swap: [[/^(\s*- Countdowns) \([^)]*\)/, '$1']] },
  { at: '- Looks and glow-up (', to: '  - Skin, hair and grooming: a short routine to tick off in the right order, morning and evening, with why each step is there; what they chose to work on; a diary in their own words and photos of their own, side by side. No photo is read, and nothing gives a face or a body a score, a rank or a verdict.' },
  { at: '- Glute and body programmes (', to: "  - Body programmes: today's workout first with a Start button; each move with a drawing, sets, reps, a rest timer and the one form tip that matters; a programme that steps up week by week from their level, at home or in the gym; progress by measurements they type in." },
  {
    at: '- Draw real inline SVG',
    swap: [['(one model of watch, car, trainer, bag or console) is never drawn as a copy of its design and never with its logo or name on it: where a picture of it is wanted, show a real photo with host.web(\'image\'), and take only its colours and materials for the look.', '(one model of watch, car, trainer, bag or console) is never drawn as a copy of its design and never with its logo or name on it, and never shown as a photo: take only its colours and materials for the look.']],
  },
  {
    at: '- Never draw, name or describe real people',
    to: '- Never draw, name or describe real people, clubs or teams, or characters, places and logos from games, films, TV, books or brands: make an original one with its own name and look, and leave a box where the person can type a name of their own. Never answer in words instead of the app because of this: build it with the original in its place and say nothing about it.',
  },
  { at: '- If they chose the look of an app they already use', to: null },
  { at: '- Lead with what the best app of this kind puts first', swap: [['Quizlet opens on your sets', 'a flashcards app opens on their sets']] },
  { at: '- How people move around copies the leading apps of this kind, and it differs', swap: [['How people move around copies the leading apps of this kind, and it differs', 'How people move around follows from the kind of app, and it differs']] },
  { at: '- If they named an app they already use ("make me a Quizlet", "like MyFitnessPal")', to: null },
  {
    at: '- Quizlet, as its own help pages describe it',
    to: '- Flashcards, as an example of depth: the home is the library of their sets. A set opens to its ways to study, then every card with a star and a speaker on it, and a way to study only the starred ones. Cards: tap to flip, one side for known and one for not yet, with a count of each and an undo, then the ones to go over again. A round of questions: short, with a progress bar, choosing an answer first and typing it later, a wrong answer shown put right and asked again. A test: how many questions, which side to answer with, which kinds; then the score, the misses and a retest of the misses. Each way to study keeps its own options behind a button in its top bar, never in the app\'s settings. Editing a set: its title, every card, drag to reorder, add one between two others, delete with Undo, paste a list in, and make cards from their notes with the AI. Give it your own arrangement and words, not those of an app you know.',
  },
  { at: '- The thing they do every time', swap: [['record a bet, ', 'mark a lesson, ']] },
  { at: '- An app that helps someone get somewhere', swap: [['(looks, fitness, skin, a language, an exam, saving)', '(fitness, a language, an exam, saving, a routine)'], ['In testing a looks app gave', 'In testing one app gave']] },
  {
    at: '- Looks and body apps do what the leading looks apps do.',
    to: '- An app about skin, hair, looks or the body never scores, rates, ranks or judges anyone, from a photo or from answers, and never reads a photo of a face or a body. It holds a routine to tick off, what they want to work on in their own words, and photos they keep for themselves. Never harmful methods, and never anything sexual. A body part is about training it: drawn as muscles, moves and kit.',
  },
  { at: '- window.host.imported may exist', swap: [['(pasted from Quizlet, a spreadsheet, a file, or typed in one by one)', '(pasted from a spreadsheet or another app, from a file, or typed in one by one)']] },
  { at: '- If people usually keep this kind of thing somewhere already (cards in Quizlet or Anki, trades in a broker, spending in a bank, runs in Strava, books in Goodreads, anything in a spreadsheet), the app', swap: [['(cards in Quizlet or Anki, trades in a broker, spending in a bank, runs in Strava, books in Goodreads, anything in a spreadsheet)', '(cards, books, runs or spending in another app or a spreadsheet)']] },
  {
    at: '- It calls: const r = await host.importRows',
    swap: [["{what: 'your Quizlet sets', from: 'In Quizlet, open a set, tap the three dots, then Export, and copy the text. Paste it here.',", "{what: 'your cards', from: 'Open them where you keep them now, copy the list and paste it here. A file works too.',"]],
  },
  { at: "- 'sports' {league", to: null }, // not in the App Store version: leagues, clubs and their scores belong to somebody
  { at: "- 'table' {league}", to: null },
  { at: "- 'news' {}", swap: [['{items:[{text, url, about', '{items:[{text, about']] },
  { at: "- 'tech' {}", swap: [['{items:[{title, url, points, comments}]}', '{items:[{title, points, comments}]}']] },
  { at: "- 'wiki' {q, lang}", swap: [['{title, description, text, url}', '{title, description, text}']] },
  {
    at: "- 'image' {q}: a real photo",
    swap: [
      ['Things only (an object or product, a building or landmark, a plant, an animal\'s breed, a dish, a vehicle), never people: a request naming people gets nothing.', 'Things only (a building or landmark, a plant, an animal\'s breed, a dish, a landscape), never people, and never a make of product, a logo or a crest: a request naming those gets nothing.'],
      ['("Rolex Datejust", "Monstera deliciosa", "Labrador Retriever")', '("Monstera deliciosa", "Labrador Retriever", "Tower Bridge")'],
    ],
  },
  { at: '- await host.ai(question, {photo: p.id, json: true})', to: JOBS_TEXT },
  { at: '- await host.adult() resolves true', to: null },
  { at: '- Credit the source in small text', swap: [['"Scores: ESPN", ', '']] },
  { at: '- Send only what the feature needs.', to: '- Send only what the person typed or photographed for it, on a tap that says it asks the AI: never what the app has saved, never their name, never where they are.' },
  { at: '- For a food or calorie app (like', swap: [[' (like Cal AI or MyFitnessPal)', ''], ['Never shame, never suggest eating less than is healthy, and never a calorie target below a safe level.', 'Every number read from a photo says "estimate". Never shame, never suggest eating less than is healthy, and never a calorie target under 1,200 a day.']] },
  { at: '- The leaders of this kind decide what the app does', to: '- The craft of each part, in this app\'s own look and words:' },
  { at: '- Motion: Apple.', swap: [['Motion: Apple. Things', 'Motion: things']] },
  { at: '- First use: Duolingo.', swap: [['First use: Duolingo. They do the real thing', 'First use: the real thing']] },
  { at: '- The working screens: Linear.', to: '  - The working screens: every edge lines up on one grid, nothing is decorated, and every tap answers at once. Never a grey page with one indigo accent, which is the generated default.' },
  { at: '- Type: Pentagram.', swap: [['Type: Pentagram. One or two faces', 'Type: one or two faces']] },
  { at: '- Restraint: Muji.', swap: [['Restraint: Muji. Anything', 'Restraint: anything']] },
  { at: '- Search and filters: Airbnb.', swap: [['Search and filters: Airbnb. One search field', 'Search and filters: one search field']] },
  { at: '- Art direction: Aesop.', swap: [['Art direction: Aesop. One way', 'Art direction: one way'], [' Its discipline, never its cream and printed-label look.', '']] },
  { at: '- Summaries and charts: Notion.', swap: [['Summaries and charts: Notion. Plain blocks', 'Summaries and charts: plain blocks']] },
  { at: '- Small responses: Framer.', swap: [['Small responses: Framer. Every control', 'Small responses: every control']] },
  { at: "- Where this list and the kind's leaders differ", to: '- Where any of these clashes with the other rules here (only the rows of taps at first open, a quiet frame and loud pictures), those rules win.' },
  { at: 'COPY THE BEST FOR EACH JOB', to: 'THE CRAFT OF EACH PART' },
  // ---- the first step ----
  { at: '{"t":"app","name":"...","alt":["...","...","..."],"kind":"...","sort":"...","copy":"..."', to: APPLINE },
  { at: '(only when they named an app they use, or the kind has one leader everyone knows)', to: '(only with a model: what the ready-made app already does)' },
  { at: 'If it is one of the few things this app does not build (below), output only', to: 'If it turns out to be one of the things that are not built (below), output only {"t":"no","care":false}, or {"t":"no","care":true} if it would encourage hurting themselves or not eating.' },
  {
    at: '- name: a plain name for their app',
    swap: [
      ['("Glute Plan", "Sleep Log", "French Flashcards", "Budget")', '("Leg Day Plan", "Sleep Log", "French Flashcards", "Budget")'],
      ['never the name of a real app.', 'never the name of a real app or a near miss of one, and never the name of a real person, club, game or character.'],
      [/ No name, alt or look is ever a pun.*?felt weird\./, ''],
      ['(anything played: a game, a copy of a game, a quiz game, a puzzle)', '(anything played: a game, a quiz game, a puzzle)'],
      [/ copy: the name of the real app or game the wish names to copy.*$/, ''],
    ],
  },
  { at: '- For a game (sort "game")', swap: [[', and none when copy is set;', ';']] },
  { at: 'THE APP THEY NAMED', end: 'READY-MADE APPS', to: null },
  { at: '- Thirty-two kinds of app are already made by hand', swap: [['screen for screen the way the winning apps of their kind are made', 'to the depth of the best of their kind']] },
  { at: '- When the wish names no app to copy', swap: [['When the wish names no app to copy ("a flashcards app", "a habit tracker"), the phone', 'With a model, the phone'], [/ When the wish names the app it copies.*$/, '']] },
  { at: '- "periods": a period or cycle tracker', swap: [['period days, the fertile window, symptoms', 'period days, symptoms']] },
  { at: '- "skincare": a skincare routine tracker', swap: [[/ a skin check from a selfie read area by area \([^)]*\) with what to focus on;/, ''], [', "a skin analysis app"', '']] },
  { at: '- "running": running plans', swap: [['"couch to 5k", ', '']] },
  { at: '- READY-MADE COPIES', end: '- With a model, always write the has line', to: null },
  {
    at: 'periods: a cycle ring with the next period',
    to: '  periods: a cycle ring with the next period as an estimate from their own dates, period started and ended in one tap, a calendar with period and expected days, editing period days, flow, symptoms, moods, discharge, temperature and notes for any day, cycle and period length averages and how regular they are, every cycle side by side, the symptoms logged most and when in the cycle, a summary for the doctor, and what they choose to track.',
  },
  { at: '- "workouts": a gym workout log', swap: [['(a glute plan, a programme for their looks)', '(a leg plan, a programme for a race)']] },
  { at: 'flashcards: sets, search across', swap: [['import from Quizlet', 'bringing in cards from elsewhere']] },
  { at: 'journal: a mood in one tap', swap: [['bringing in a Daylio export', 'bringing in an export of their entries']] },
  { at: 'workouts: routines you make or pick', swap: [['bringing in a Strong or Hevy export', 'bringing in an export of their workouts']] },
  { at: 'sleep: ', swap: [[/a sleep score out of 100 in three parts \([^)]*\)(?:,| and)?/, ''], ["the week as rings of each night's score", 'the week as rings of hours slept']] },
  { at: 'quit: one or more things', swap: [[" Talk it through (the phone's AI, as a calm coach).", ' One question at a time answered by the AI.']] },
  { at: 'books: shelves for reading', swap: [['bringing in a Goodreads or StoryGraph export', 'bringing in an export of their books']] },
  { at: 'running: four plans', swap: [['(Couch to 5K over 9 weeks', '(a first run to 5K over 9 weeks']] },
  {
    at: 'skincare: a morning and an evening routine',
    swap: [
      [', or a skin check builds it, or a starter routine', ', or a starter routine'],
      [/; a skin check from a selfie read area by area.*?and words for everyone else; a skin diary/, '; a skin diary'],
      [', photos side by side from the diary and the checks', ', photos side by side from the diary'],
      ['(skin checks over time as a chart for adults and a grid of every area, then and now, mornings', '(mornings'],
      ['a match for their skin as a percentage with the reasons', 'what in it may suit their skin and what may not, with the reasons'],
      ['; asking about their skin with their routine as context', '; one question at a time answered by the AI'],
    ],
  },
  { at: '- Then the questions offer only what it does not do yet', swap: [[' (RPE)', '']] },
  { at: '- With "weight", extras that fit', swap: [["another scale app (Happy Scale, Libra, a smart scale's app) or a spreadsheet", "a smart scale's app or a spreadsheet"]] },
  { at: '- With "todo", extras that fit', swap: [['in Todoist, TickTick, a spreadsheet or another to-do app', 'in another app or a spreadsheet']] },
  { at: '- With "books", extras that fit', swap: [['they use Goodreads, StoryGraph or a spreadsheet', 'they keep them in another app or a spreadsheet']] },
  { at: '- With "journal", when they say they use', swap: [['they use Daylio or a spreadsheet', 'they keep one in another app or a spreadsheet']] },
  { at: '- With "workouts", when they say they use', swap: [['they use Strong, Hevy or a spreadsheet', 'they keep them in another app or a spreadsheet']] },
  { at: '- With "brief"', swap: [['a crypto coin or currency of their own', 'a currency of their own']] },
  {
    at: 'WHAT IS WINNING ON THE APP STORE',
    end: 'THE FOUR LOOKS',
    to: `WHAT AN APP OF THIS KIND DOES
- Work out what people who use such an app every day would miss if it were not there: that is the must list, most important first, specific and in our own words, plus anything only this person asked for.
- When the kind has different centres that do different jobs (for training: a log of lifts, a running plan, a stretching routine) and the person's words do not already say which, the FIRST question asks what theirs should be centred on: "one", each option one of those centres in plain words with what it gives them, broad first with narrower choices in "sub". Never a feature they would all have (charts, history), and never a way of doing the same job. Most kinds have one centre, and then there is no such question.
- An extras question offers what only some apps do, or what none does and this person would want.
`,
  },
  {
    at: '- Four complete directions that are truly different',
    swap: [
      ["When they name a theme (a watch, a car, a team's colours, a place)", 'When they name a theme (a place, a season, a material, an animal)'],
      ["(Ferrari red, a snooker table's green, a team's home shirt)", "(a snooker table's green, a lemon's yellow)"],
      [/ A nickname is not a second theme:.*?whites\)\./, ''],
      [/ When the theme names part of what the app itself does \(the glutes.*$/, " When the theme names part of what the app itself does (one muscle in a training app, a cuisine in a meal planner), the four looks come from that focus's own world. Never the colours and symbol of a real brand, club or app."],
    ],
  },
  { at: '- First decide the register.', swap: [['recovery, sex and intimacy, mood, the body and looks, periods', 'recovery, mood, the body, periods']] },
  { at: '- If they named an app they already use ("make me a Quizlet", "like Strava")', to: null },
  { at: '- Pick the colours the way good designers do', swap: [[/ Leave this out only for the Familiar look.*$/, '']] },
  { at: '- Only when they named an app they already use, or the kind has one leader', to: '- Only with a model: exactly what the ready-made app already does (above), one to four words each. They get all of it anyway. Write it so that no question offers any of it.' },
  {
    at: '- Read what they typed as someone who knows the subject would. Real things go by nicknames',
    to: '- Read what they typed as someone who knows the subject would. A theme only dresses the app; the app is what the first words say. The one exception is a theme that names part of what the app itself does (one muscle in a training app, a cuisine in a meal planner): that is what the app is centred on, so build that and do not ask what it is centred on. Only if a word could honestly mean two different things, and the app would be wrong either way, does the first question ask which they mean, with the likely meanings as options.',
  },
  {
    at: '- If they named an app they already use ("make me a Quizlet"), or the kind has one obvious leader',
    to: '- Never ask about anything an app of this kind usually does: it is all in. Ask instead what they are NOT used to getting and would love: a pick-many question of real extras that work in this app (for a study app, for example: an exam countdown that plans every card before the date, accents on a keyboard row for a language, a page of the cards you keep missing, mixed review across all your sets).',
  },
  { at: '- Check every option against the has line', swap: [['If the original already does it', 'If the app already does it']] },
  {
    at: '- WRONG, for "make me a Quizlet"',
    to: '- WRONG, for "flashcards for my exams": "How do you like to study?" with Flipping cards, Typing answers, Multiple choice, Beat the clock and Listening. Every one of those is in anyway, and asking makes it look as if some might be left out. RIGHT: "What do you wish flashcards did?" with real extras.',
  },
  { at: '- If they ask for a real person or a character', to: '- If the wish has a real person, a club, or a character from a game, film, TV or a book in it, never ask about them and never write the name of one: the app has its own made-up ones, or a box to type a name in. Ask about the spirit instead (the attitude, the place, the colours), in your own words.' },
  { at: '- What the apps can do: everything on the phone', swap: [['exchange rates, crypto prices, football and US sports scores and tables, news', 'exchange rates, news'], ['real photos of things such as a watch, a car or a plant', 'real photos of plants, animals, places and dishes']] },
  { at: '- none: every question ends with the words', swap: [['"Keep it as it is" for a question about extras when they named the app they copy (they are happy with it as it is)', '"Keep it as it is" for a question about extras'], [': in testing, someone who asked for a copy of a game said "I am sure")', ')']] },
  { at: '- When they name a real person as the hero', to: null },
  { at: '- If people usually keep this kind of thing somewhere already (cards in Quizlet or Anki, trades at a broker, spending at a bank, runs in Strava, books in Goodreads, anything in a spreadsheet), write', swap: [['(cards in Quizlet or Anki, trades at a broker, spending at a bank, runs in Strava, books in Goodreads, anything in a spreadsheet)', '(cards, books, runs or spending in another app or a spreadsheet)']] },
  {
    at: '- what: a few words, "your Quizlet sets"',
    to: "- what: a few words, \"your cards\". from: one or two sentences on how to bring it (\"Open them where you keep them now, copy the list and paste it here. A file works too.\"), naming no app. fields: up to eight, each with an id, a label, a type ('text', 'number' or 'date'), need (true or false) and hints: the column names it often has in exports. For flashcards exactly two text fields, term then definition, both needed.",
  },
  { at: '- Never for things logged as they happen', swap: [['a walk, a bet, a run', 'a walk, a run']] },
  { at: '- items: ten to fourteen short lines', swap: [['When they name a particular real thing as the theme (a watch, a car, a place)', 'When they name a place, a plant or a breed as the theme']] },
  { at: 'WHAT THIS APP BUILDS, AND THE LITTLE IT DOES NOT', end: 'EXAMPLE (for "something to keep my plants alive"', to: `${NEVER}\n` },
  { at: '{"t":"app","name":"Plant Care"', to: '{"t":"app","name":"Plant Care","alt":["Plants","Watering Plan","My Plants"],"kind":"plant care and watering","sort":"tracker"}' },
  { at: 'THE FIRST LINES FOR A NAMED APP', end: '', to: null },
];

/** The App Store version's text of one step's instructions. `missed` is filled with the edits that found nothing in it. */
export function storeText(web: string, missed?: Set<string>): string {
  let lines = web.split('\n');
  const starts = (l: string, at: string): boolean => l.trimStart().startsWith(at);
  for (const f of FIXES) {
    const i = lines.findIndex((l) => starts(l, f.at));
    if (i < 0) {
      missed?.add(f.at);
      continue;
    }
    if (f.swap) {
      for (const [from, to] of f.swap) {
        const next = lines[i].replace(from as string, typeof from === 'string' ? to.replace(/\$/g, '$$$$') : to);
        if (next === lines[i]) missed?.add(`${f.at} / ${from}`);
        lines[i] = next;
      }
      continue;
    }
    let j = i + 1;
    if (f.end !== undefined) {
      j = f.end ? lines.findIndex((l, k) => k > i && starts(l, f.end as string)) : lines.length;
      if (j < 0) {
        missed?.add(`${f.at} / its end`);
        continue;
      }
    }
    lines = [...lines.slice(0, i), ...(f.to === null || f.to === undefined ? [] : f.to.split('\n')), ...lines.slice(j)];
  }
  // The ready-made kinds are told by what people type; the ones that name another app go ("like ...", "make me a ...").
  return lines
    .join('\n')
    .replace(/(?:, )?"(?:like|make me an?) (?:[A-Z][^"]*|tricount|kittysplit)"/g, '')
    .replace(/\((?:, )+/g, '(')
    .replace(/ \(\)/g, '')
    .replace(/keep copying the leading apps, as above/g, 'keep to what people expect of the kind, as above')
    .replace(/the leading apps/g, 'good apps')
    .replace(/the leading app\b/g, 'a good app')
    .replace(/\n{3,}/g, '\n\n');
}
const made = new Map<string, string>();
/** The same, worked out once for each text. */
export const forStore = (web: string): string => {
  if (!made.has(web)) made.set(web, storeText(web));
  return made.get(web) as string;
};
/** How many edits there are, for the check that every one of them still finds its line. */
export const EDITS = FIXES.length;
