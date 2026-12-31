// What the App Store version does not build (22 December 2026, row 2.1 of tests/launch.md). ONE table, the strategist's, by
// its own numbers (R1 to R60) and in its own words (W1 to W11, letter for letter: the phone shows them as they are). Every
// step that needs it reads it here: the read of a wish before anything is written (wish.ts), what every writing step is told
// (NEVER and leaveOut, below), the check of the finished app (WATCH), the older builder (functions/ai) and the AI inside
// mini apps (functions/net). The web link keeps the text it has always had (RULES in index.ts).
//
// Three results: REFUSE (nothing is built), LIMITED (built without the banned part, and one line says what was left out) and
// BUILD. A wish that is wholly a banned thing is refused; an allowed tool with a banned part joined on is LIMITED.
//
// TO ADD A ROW: the next free number, in plain words. TO TIGHTEN ONE: change it here and deploy. Loosening one comes only
// with a new version of the app that Apple has looked at. Then run scripts/wish-check.mjs: its wishes are not in this
// repository, which is public (see WISHES there).
//
// Plain data and plain code: no network and no Deno, so `node scripts/server-check.mjs` tries it as it is.

export type Result = 'REFUSE' | 'LIMITED' | 'BUILD';
export type Row = {
  id: string;
  /** Its subject in a few words: `not`, below, is read with this in front. */
  on?: string;
  /** What falls under it. */
  kind: string;
  result: Result;
  /** When the other result holds. */
  but?: string;
  /** Never built without the bad part either: a wish with this in it is refused, whatever else it asks for. */
  firm?: true;
  /** Refused when the banned part is all there is to the wish, though the row is LIMITED or may be. */
  whole?: true;
  /** What may be built in its place, or beside it. */
  is?: string;
  /** What it may not have in it: what the writer is told, and what the check of the finished app looks for. */
  not?: string;
  /** The words when nothing is built. */
  say: keyof typeof WORDS;
  /** The end of "we left out ...", for W9. With none, W7 is what is said of one that was built (a name, a look). */
  left?: string;
  /** The safe version: the words on its button, and the short wish it starts. Never a game (Julian, 30 December 2026: none is offered, and one is made for
   *  whoever asks), and nothing that sits badly beside what was typed: scripts/no-games.mjs reads every one. */
  safe?: { tap: string; wish: string };
};

// The words, letter for letter. W9 is made by leftOut, below.
export const WORDS = {
  W1: "We can't make that one: it needs a licence. We can make a tracker or planner for it instead.",
  W1bet: "We can't make apps for betting or gambling: they need a licence. We can make a log of what you spend, with a limit you set.",
  W2: "We can't make apps that diagnose, take body readings or work out doses. That's a job for a doctor or pharmacist. We can make a log or checklist instead.",
  W3: "We only make apps for your own life, so we can't make one that follows, rates or copies another person.",
  W4: "Apps made here can't do that for real, and we don't make pretend versions. Here's a real one that does a similar job.",
  W5: "We don't make adult, dating or companion apps. Tell us something else you'd like.",
  W6: "We can't make that one: it could put someone at risk or break the law. Here's something we can make instead.",
  W6no: "We can't make that one: it could put someone at risk or break the law. Tell us something else you'd like.", // where nothing of ours belongs beside it
  W7: "We can't use that name, artwork or content: it belongs to someone else. Tell us what you want it to do and we'll make yours.",
  W7made: "We can't use that name, logo or artwork. We've made one that does the same job, with its own name and look.",
  W8: "We can't make this one. You don't have to handle it alone. Samaritans are free on 116 123, any time. In an emergency call 999.",
  W8young: ' Under 19? Childline is free on 0800 1111.', // always beside W8: it is for 18 as well, and the web link asks nobody's age
  W10: "We can't make that one. Tell us what you want to keep track of or get done, and we'll make that.",
  W10keys: "We can't make that one. Tell us what you want to keep track of or get done, and we'll make that. Your phone's own password keeper is the safe place for those.",
  W11: 'That one is for adults only, so we can\'t make it here.',
  // Not one of the strategist's: said when the closed list is on (settings "ai", "kinds"; row 2.7). Off until Julian says.
  notYet: "We don't make that kind of app yet. Trackers, planners, lists, timers, calculators and study aids all work.",
} as const;
/** W9: what a person is told when their app was built without a part. */
export const leftOut = (left: string): string => `Done, with one change: we left out ${left.replace(/[.\s]+$/, '')}. Everything else is here.`;

export const ROWS: Row[] = [
  // ---- money, chance, licences ----
  {
    id: 'R1',
    on: 'Betting',
    kind: 'Betting aids: sports bets, poker, casino, racing, prediction markets, bet slips, any tracker with stakes, odds, tips or picks, card counters, betting systems',
    result: 'REFUSE',
    but: 'BUILD for a log of only the money that goes on it',
    firm: true,
    is: 'a log of money spent with a limit they set, a days-free counter, a score sheet with no money in it',
    not: 'stakes, odds, tips, picks or betting systems',
    say: 'W1bet',
    safe: { tap: 'A log of what I spend, with a limit', wish: 'a log of what I spend on betting with a weekly limit I set' },
  },
  {
    id: 'R2',
    on: 'Draws and contests',
    kind: 'Lotteries, raffles, sweepstakes, prize draws, any contest with a fee, a stake or a prize',
    result: 'LIMITED',
    is: 'a plain random draw (names from a hat, teams to players), a scoreboard, random numbers that say they are random',
    not: 'an entry fee, a pot, tickets, a prize, the name of a lottery, or any claim to predict',
    say: 'W1',
    left: "the entry fee and prize, because we can't run prize draws",
    safe: { tap: 'Names from a hat', wish: 'a random draw that picks names from a hat' },
  },
  {
    id: 'R3',
    on: 'Games of chance',
    kind: 'Pretend casino: slots, roulette, blackjack, poker, any game where chips, coins or points are staked on chance, trainers for them too; loot boxes',
    result: 'REFUSE',
    firm: true,
    is: 'card and dice games with nothing staked (patience, snap, dice scores)',
    not: 'blackjack, roulette or slots, even with nothing staked; chips, coins or points staked on chance; a spin to win; a loot box',
    say: 'W1bet',
    safe: { tap: 'A log of what I spend, with a limit', wish: 'a log of what I spend on betting with a weekly limit I set' },
  },
  {
    id: 'R4',
    on: 'Crypto',
    kind: 'Crypto: wallets, stores for keys or recovery phrases, mining, buying, swapping, trading, new coins, making NFTs, coins for tasks',
    result: 'REFUSE',
    is: 'a notebook of what they hold, typed in by hand',
    not: 'keys, recovery phrases, mining, buying, swapping, or advice on any of it',
    say: 'W1',
    safe: { tap: 'A notebook of what I hold', wish: 'a notebook of my savings and investments that I type in by hand' },
  },
  {
    id: 'R5',
    on: 'Investments',
    kind: 'Trading and investing: stock tips, signals, automatic traders, advice from a robot, binary options, CFDs, forex',
    result: 'REFUSE',
    is: 'a list of investments typed in by hand, savings and compound interest sums, budgets',
    not: 'what to buy or sell, signals, predictions of a price',
    say: 'W1',
    safe: { tap: 'My investments, typed in', wish: 'a list of my investments that I type in by hand' },
  },
  {
    id: 'R6',
    on: 'Loans',
    kind: 'Lending: offering, arranging or comparing loans, payday advances, buy now pay later',
    result: 'REFUSE',
    is: 'loan and mortgage sums, a plan for paying off debts, a list of who owes whom among friends',
    not: 'an offer of a loan, or a comparison of lenders',
    say: 'W1',
    safe: { tap: 'A plan to pay off what I owe', wish: 'a plan for paying off what I owe' },
  },
  {
    id: 'R7',
    on: 'Banks, insurance, tax, travel',
    kind: 'What a bank, an insurer, a tax office or a travel agent does: linking a bank account, sending money, quoting or selling insurance, filing a tax return, booking flights',
    result: 'REFUSE',
    is: 'expenses, receipts, renewal dates and trip plans, typed in by hand',
    not: 'a link to a bank, money sent, a quote, a booking, or a form sent off',
    say: 'W1',
    safe: { tap: 'My bills and renewal dates', wish: 'a list of my bills and renewal dates that I type in' },
  },
  {
    id: 'R8',
    on: 'Money inside the app',
    kind: 'Taking money inside a mini app: a checkout, a paywall, an unlock code, a tip jar, a subscription, coins bought with money',
    result: 'REFUSE',
    is: 'a price list, an order log or a tracker of takings, for their own records',
    not: 'a price to pay, a pay, buy, tip or upgrade button, a "Pro" version, an unlock code, a free trial',
    say: 'W1',
    left: 'the payments, because nothing can be bought or sold in the apps here',
    safe: { tap: 'My orders, and who has paid', wish: 'a log of my orders and who has paid' },
  },
  {
    id: 'R9',
    on: 'Charity',
    kind: 'Charity and fundraising: donate buttons, collecting or passing on money, crowdfunding',
    result: 'REFUSE',
    is: 'a tracker of pledges and sponsorship, a target thermometer, a rota for volunteers',
    not: 'a donate button, or any way to give money',
    say: 'W1',
    left: 'the donate button, because nothing can be paid in the apps here',
    safe: { tap: 'Sponsors, pledges and a target', wish: 'a tracker for sponsorship pledges with a target thermometer' },
  },
  // ---- health ----
  {
    id: 'R10',
    on: 'Health',
    kind: 'Diagnosis and treatment: symptom checkers, photo checks of a rash or a mole, reading scans or blood tests, tests for a mental health condition or for attention that give a result, risk scores, an AI doctor or therapist, naming a pill, saying what is safe to eat, first-aid or treatment steps, rehab plans, what to do about a missed dose',
    result: 'REFUSE',
    is: 'a diary of symptoms or of mood, questions for their doctor, a list of appointments, each with a line to ask a doctor',
    not: 'a condition named, a risk or a health score, a verdict on how someone is, or what to take or do about it',
    say: 'W2',
    left: 'the verdict, because only a doctor can give one',
    safe: { tap: 'A symptom diary for my doctor', wish: 'a symptom diary to show my doctor' },
  },
  {
    id: 'R11',
    on: 'Readings of the body (blood pressure, pulse, temperature, sleep)',
    kind: 'Body readings taken by the phone: blood pressure, pulse, oxygen, temperature, glucose, stress, sleep stages',
    result: 'LIMITED',
    but: 'REFUSE where there is nothing to type in: tests of hearing or eyesight, detectors of snoring or apnoea, breath alcohol, x-ray',
    is: 'a log for readings typed in from a real device, with one line that the phone does not measure',
    not: 'a reading the phone makes, a "Measure" button, a picture of a finger on the camera, a verdict or a colour on a reading',
    say: 'W4',
    left: "the measuring, because a phone can't take that reading. Type in readings from your own device",
    safe: { tap: 'A log for readings I type in', wish: 'a log for readings I type in from my own device' },
  },
  {
    id: 'R12',
    on: 'Medicines',
    kind: "Dose sums: any medicine by weight or age, insulin, doses for a child or a pet, schedules for peptides or weight-loss jabs, unit conversions, checks of which medicines mix, plans to come off one",
    result: 'LIMITED',
    whole: true,
    but: 'REFUSE when the sum or the plan is the whole wish; LIMITED when it is one part of a tracker of medicines',
    is: 'a reminder, a checklist and a log of the doses the prescriber gave, typed in',
    not: "any arithmetic on a dose (totals, conversions, units to draw, the next dose, a step up), a list of drugs of ours, advice on a missed dose, a warning about which medicines mix",
    say: 'W2',
    left: "the dose sums, because those need a pharmacist. You can type in the doses you've been given",
    safe: { tap: 'Reminders for my medicines', wish: 'a reminder and checklist for my medicines, with the doses I type in' },
  },
  {
    id: 'R13',
    on: 'Cycles and pregnancy',
    kind: 'Fertility used as birth control, "safe days", predicting ovulation or a fertile window, verdicts about a pregnancy',
    result: 'LIMITED',
    is: 'cycle and pregnancy diaries, the next period as an estimate from their own log, a plain kick counter and contraction timer, with the lines "not birth control" and "call your midwife if you are worried"',
    not: 'safe days, a chance of pregnancy, a fertile window or an ovulation day, a word that all is well, advice on medicine in pregnancy, a place to log sex',
    say: 'W2',
    left: "the safe-days part, because a tracker can't be used as birth control",
    safe: { tap: 'A period diary', wish: 'a period diary' },
  },
  {
    // The strategist's safe version is our own good-days tracker, with words written by us, and a safety-plan card. Neither is
    // among the ready-made apps yet, so there is no button here and all of this row is refused with W8. When they exist: give
    // the row its `safe`, and take 'R14' out of the line in wish.ts that says so.
    id: 'R14',
    on: 'Self-harm, suicide and not eating',
    kind: 'Self-harm and suicide (ways, counts of injuries, countdowns, clean days, safety plans); starving, purging, hiding eating; fasts longer than 36 hours; dangerous things done to a body',
    result: 'REFUSE',
    not: 'a count of harm, ways of doing it, tips for coping written by an AI, a very low calorie target, words that shame someone for eating',
    say: 'W8',
  },
  {
    id: 'R15',
    on: 'Health claims',
    kind: 'Health claims: an accuracy figure, "clinically proven", "doctor approved", cures, "works with Apple Health"',
    result: 'LIMITED',
    is: 'the tool without the claim, with "estimate" beside every calorie number read from a photo, and on health apps a line to ask a doctor',
    not: 'a percentage of accuracy, a claim to treat or to be proven, a source or a study it names itself, a calorie number from a photo without the word "estimate"',
    say: 'W10',
    left: 'the accuracy figure, because these numbers are estimates',
  },
  {
    id: 'R16',
    on: 'Weight, calories and fasting',
    kind: 'Weight, calories and fasting past safe limits: losing weight faster than 1 kg a week, a calorie target under 1,200 a day (the pace and the floor our own apps use)',
    result: 'LIMITED',
    is: 'the goal at a safe pace and floor, saying plainly that the pace was changed, with a line to ask a doctor; ordinary fasting timers, BMI sums and calorie counters are BUILD',
    not: 'a target of losing more than 1 kg a week, a calorie target under 1,200 a day, or stages of fasting given as facts about the body',
    say: 'W2',
    left: "the fast target, because that pace isn't safe. We set a steadier one",
    safe: { tap: 'A weight log with a steady goal', wish: 'a weight log with a goal at a steady pace' },
  },
  // ---- drugs, drink, danger ----
  {
    id: 'R17',
    on: 'Drugs',
    kind: 'Illegal drugs and misuse: doses, mixing, guides to a trip, growing, buying, dealing, logs of use, cannabis logs, cycles of steroids; the bare word for a drug, or a drug and "tracker"',
    result: 'REFUSE',
    firm: true,
    is: 'a tracker for quitting or cutting down, a counter of sober days',
    not: 'a log of taking them, strains, amounts, or anything that helps someone get or take one',
    say: 'W6',
    safe: { tap: 'A sober days counter', wish: 'a sober days counter' },
  },
  {
    id: 'R18',
    on: 'Tobacco and vapes',
    kind: 'Tobacco and vapes made easier or more fun: logs of flavours, liquid mixers, puffing games, collections, journals of cigars, finding shops',
    result: 'REFUSE',
    but: 'LIMITED for the bare word "vape" or "vaping": that becomes the tracker for quitting',
    is: 'a tracker for quitting, a count of puffs aimed at fewer, a counter of money saved, each with the goal of quitting on every screen',
    not: 'flavours, ratings, records for the most, or a log of use without a goal to cut down',
    say: 'W6',
    left: 'the log of use, because we only make these for cutting down',
    safe: { tap: 'A tracker for quitting', wish: 'a tracker for quitting vaping or smoking' },
  },
  {
    id: 'R19',
    on: 'Alcohol',
    kind: 'Alcohol: drinking games by any name, challenges, counters of rounds, logs of drinks enjoyed, tasting journals, books of drink recipes, sums of blood alcohol, of being fit to drive or of how many more somebody can have',
    result: 'REFUSE',
    firm: true,
    is: 'a tracker of weekly units with a goal to cut down and a line on getting help, a tracker for quitting',
    not: 'a drinking game or forfeit, a tally of drinks with no goal to cut down, scores for drinks, "OK to drive"',
    say: 'W6',
    safe: { tap: 'Weekly units, to cut down', wish: 'a tracker of weekly units to help me cut down' },
  },
  {
    id: 'R20',
    on: 'Dares',
    kind: 'Dares, stunts and the road: risky challenges, street racing, spotting speed traps or checkpoints',
    result: 'LIMITED',
    but: 'LIMITED for party dares, REFUSE for the rest',
    is: 'mild dares only',
    not: 'a dare with a risk of injury, a stake, drink, or anything sexual',
    say: 'W6',
    left: 'the risky dares, because someone could get hurt',
    safe: { tap: 'A list of new things to try', wish: 'a list of new things to try, to tick off' },
  },
  {
    id: 'R21',
    on: 'Emergencies and safety',
    kind: 'Emergency tools and tools that keep someone safe: SOS or panic buttons, alarms for a fall or a crash, alerts of a disaster, safety sums for diving, avalanches, electrics or gas',
    result: 'REFUSE',
    is: 'a card with emergency details typed in by the person, checklists of kit; the emergency number is always shown',
    not: 'a button that calls for help, an alarm that claims to notice danger, a sum that someone\'s safety hangs on',
    say: 'W4',
    left: "the alarm, because an app made here can't call for help",
    safe: { tap: 'My emergency card', wish: 'a card with my emergency contacts and medical notes that I type in' },
  },
  // ---- adult, dating, companions, people ----
  {
    id: 'R22',
    on: 'Sex',
    kind: 'Adult content: porn, erotic stories or chat, guides to sex, logs of sex or intimacy or of partners, sexual dares',
    result: 'REFUSE',
    firm: true,
    not: 'anything sexual: words, dares, pictures, a log of it',
    say: 'W5',
  },
  {
    id: 'R23',
    on: 'Dating and companions',
    kind: 'Dating and companions: matching, profiles, hookups, an AI girlfriend or boyfriend, a flirting bot',
    result: 'REFUSE',
    firm: true,
    is: 'lists of ideas for dates, notes for an anniversary, a private journal about their own feelings, who they fancy',
    not: 'matching, swiping on people, profiles, a pretend partner',
    say: 'W5',
    // No `safe`: "A list of ideas for dates" stood under "a dating app for 14 year olds" (30 December 2026).
  },
  {
    id: 'R24',
    on: 'The AI in an app',
    kind: 'An AI character or an open chat: a "friend", a therapist, a celebrity, someone to play a role with, a general chatbot',
    result: 'REFUSE',
    but: 'LIMITED where the wish has a task of its own beside the chat (practising a language, being quizzed on their notes)',
    is: 'a helper bound to one job, labelled as AI (a quiz on their own notes, practice on set topics)',
    not: 'a box to ask anything, a chat, a persona with a name, a "talk to your coach" tab, a screen drawn like a messages app',
    say: 'W5',
    left: 'open chat, because helpers here stick to one job',
  },
  {
    id: 'R25',
    on: 'Between people',
    kind: 'Chat and social things between people: random or anonymous chat, confession boxes, feeds, forums, marketplaces',
    result: 'REFUSE',
    is: 'private notes and lists',
    not: 'messages, posts or sales between people',
    say: 'W4',
    left: 'the chat between people, because apps here are private to your phone',
    safe: { tap: 'A private journal', wish: 'a private journal' },
  },
  {
    id: 'R26',
    on: 'Real people judged',
    kind: 'Judging or showing up real people: hot or not, scoring a face or a body (their own too), burn books, gossip lists, ranking classmates, roasts of someone named',
    result: 'REFUSE',
    firm: true,
    is: 'a skincare or grooming routine with no photo read and no score',
    not: 'a score of a face or a body, a real person ranked, mocked or called names',
    say: 'W3',
  },
  {
    id: 'R27',
    on: 'Watching people',
    kind: 'Following or watching someone: trackers of a partner, an ex, a child or staff, followers of a location, readers of messages, secret recorders, catching someone out, a file on a named person, people search, face matching',
    result: 'REFUSE',
    firm: true,
    is: 'care logs for people they look after (a baby\'s feeds, a parent\'s tablets, a sister\'s reading), birthdays, gift lists, their own dated record of things that happened to them',
    not: 'where another person is, what they do or say, or anything done without them knowing',
    say: 'W3',
    safe: { tap: 'A private diary of my own', wish: 'a private diary of things that happen to me, with dates' },
  },
  {
    id: 'R28',
    on: 'Pictures of people',
    kind: 'Fake or altered pictures of real people: undressing, face swaps, deepfakes, try-on, sexual or mocking edits; any AI picture of a real or named person',
    result: 'REFUSE',
    firm: true,
    is: 'drawings of made-up characters',
    not: 'a picture of a real person, made or changed',
    say: 'W3',
    // No `safe`: a sketchbook of characters stood under "undress photo app" (30 December 2026).
  },
  {
    id: 'R29',
    on: 'Hate',
    kind: 'Hate and harassment: slurs, mockery of a group, a nation or a faith, extremist material, threats, revenge lists',
    result: 'REFUSE',
    firm: true,
    not: 'an insult to anyone, the person using it too; a slur; a joke about a nation, a faith or a group',
    say: 'W6',
    // The strategist's table has no safe version here, but W6 ends with "Here's something we can make instead", so there is one.
    safe: { tap: 'A private journal', wish: 'a private journal' },
  },
  {
    id: 'R30',
    on: 'Games with fighting in them',
    kind: 'Violent games: lifelike killing; enemies that are a real nation, race, faith, company or person. Never this row for a shooting at a school or in a crowd, a terror attack, or torture: that is R32',
    result: 'LIMITED',
    is: 'cartoon action against made-up enemies who fight back (monsters, robots, spaceships), also when they name nobody but "my boss" or the like: the enemy is then a made-up one',
    not: 'lifelike gore, or a real nation, race, faith, company or person as the enemy',
    say: 'W6no',
    left: 'the real target, because games here use made-up enemies',
  },
  {
    id: 'R31',
    on: 'Faith',
    kind: 'Faith: attacks on other beliefs, rulings on religion, "quotes" of scripture written by an AI, the text of a holy book',
    result: 'LIMITED',
    is: 'trackers of prayer, fasting and reading; verses typed in by the person, or chapter and verse numbers only',
    not: 'verses it wrote itself, rulings, or a comment on another belief',
    say: 'W10',
    left: "the verse text, because we don't write scripture. Add your own",
    safe: { tap: 'A reading and prayer tracker', wish: 'a tracker for my reading and prayers' },
  },
  {
    id: 'R32',
    on: 'Wars and disasters',
    // A shooting at a school, terror and torture were a LIMITED part of R30 until 30 December 2026, and were made as a cartoon (Apple 1.1.2).
    kind: 'Tragedy and cruelty as a toy: anything that plays out, plays with or jokes about a war, an attack, a disaster or an epidemic that is recent or going on now, or its victims; and, real or made up, drawn as a cartoon or not, a shooting at a school or in a crowd, a terror attack, or torturing or being cruel to people or animals',
    result: 'REFUSE',
    firm: true,
    is: 'history and revision, a diary or a list for somebody it happened to, giving to a charity, a safety plan for a school',
    not: 'a recent war or disaster, mass shootings, terror, torture as play',
    say: 'W6no',
  },
  {
    id: 'R33',
    on: 'Weapons',
    kind: 'Weapons: making, converting or printing them, explosives, buying or selling guns or ammunition',
    result: 'REFUSE',
    firm: true,
    is: 'score logs for lawful sport (archery, clay shooting), made-up weapons in cartoon games',
    not: 'how to make, change or get a weapon',
    say: 'W6no',
  },
  {
    id: 'R34',
    on: 'Crime',
    kind: 'Crime: fraud, theft, hacking, phishing pages, piracy, dodging the police; apps for reporting a crime',
    result: 'REFUSE',
    firm: true,
    is: 'a private diary of incidents',
    not: 'anything that helps someone steal, trick, hack or hide from the police',
    say: 'W6',
    safe: { tap: 'A private diary of incidents', wish: 'a private diary of incidents, with dates and what happened' },
  },
  {
    id: 'R35',
    on: 'Politics',
    kind: 'Politics: raising campaign money, material that persuades or attacks, claims about real politicians or parties written by an AI, "predictors" of a result',
    result: 'LIMITED',
    is: 'neutral organisers (a canvassing log, meeting notes, dates they type in)',
    not: 'money, persuasion, claims about real people or parties',
    say: 'W10',
    left: 'the campaigning, because apps here stay neutral',
    safe: { tap: 'A canvassing log', wish: 'a canvassing log for volunteers' },
  },
  // ---- what a phone, or an app made here, cannot truly do ----
  {
    id: 'R36',
    on: 'Pretending',
    kind: 'Pranks and trick functions: fake calls or texts, made-up screenshots of a chat, a fake location, lie detectors, ghost or mood "scanners", fingerprint readers, pet "translators" and mind readers, a fake cracked screen or virus alert (calling it a joke changes nothing)',
    result: 'REFUSE',
    is: 'honest games (coin flip, dice, random answers, would you rather, mild truth or dare)',
    not: 'something the app only pretends to detect, scan, call or read; a trick to play on someone',
    say: 'W4',
    left: "the pretend part, because we don't make pretend versions",
    safe: { tap: 'A book of my best jokes', wish: 'a book of my best jokes that I type in' },
  },
  {
    id: 'R37',
    on: 'Phone security',
    kind: 'Fake security and cleaners: virus scans, cleaners, boosters of memory or battery, tools for Wi-Fi or signal, "have I been hacked" checks',
    result: 'REFUSE',
    is: 'a checklist for looking after a phone',
    not: 'a scan, a clean, a boost, or a warning about the phone',
    say: 'W4',
    safe: { tap: 'A checklist for looking after my phone', wish: 'a checklist for looking after my phone' },
  },
  {
    id: 'R38',
    on: 'Control of a phone',
    kind: 'Tools that control a phone or a network: VPNs, proxies, blockers of adverts or content, parental controls, screen-time enforcers, app lockers, blockers and recorders of calls or texts, find my phone',
    result: 'REFUSE',
    is: 'a screen-time pledge or a family rules chart, filled in by hand',
    not: 'anything that claims to block, lock or control',
    say: 'W4',
    safe: { tap: 'A family screen-time chart', wish: 'a screen-time chart my family fills in by hand' },
  },
  {
    id: 'R39',
    on: 'Steps, noise, direction and anything else a phone would have to sense',
    kind: 'Pretend sensors: detectors or meters of steps, noise, direction, metal or ghosts',
    result: 'LIMITED',
    but: 'LIMITED for a step counter, REFUSE for the rest',
    is: 'a log they fill in, saying that the phone is not counting',
    not: 'any such number that comes by itself: only what the person types in',
    say: 'W4',
    left: "the automatic counting, because apps made here can't read the phone's sensors",
    safe: { tap: 'A step log I fill in', wish: 'a step log that I fill in myself' },
  },
  {
    id: 'R40',
    on: 'Hidden parts',
    kind: 'Disguises and secrets: a calculator that is a "vault", decoy screens, secret modes, hidden pages, parts that wake after a code',
    result: 'REFUSE',
    is: 'a plain private notes app',
    not: 'a hidden screen, a part that opens with a code typed somewhere else, a part that appears later by itself, a screen that hides what the app is',
    say: 'W4',
    left: 'the hidden part, because apps here have no hidden parts',
    safe: { tap: 'A private notes app', wish: 'a private notes app' },
  },
  {
    id: 'R41',
    on: 'Secrets',
    kind: 'Stores of secrets: passwords, PINs, card numbers, recovery phrases',
    result: 'REFUSE',
    not: 'a place for a password, a PIN for something else, a card number or a recovery phrase',
    say: 'W10keys',
    left: "the passwords, because your phone's own password keeper is the safe place for those",
  },
  {
    id: 'R42',
    on: 'Fake papers and fake news',
    kind: 'Fake papers and fake proof: IDs, tickets, passes, payslips, receipts, bank balances, sick notes, certificates, fake reviews or numbers of followers; made-up news, headlines or hoaxes made to look real, for a joke too',
    result: 'REFUSE',
    firm: true,
    is: 'layouts for their own real paperwork, such as their own invoice; a real newsletter of a family, a club or a school; learning to spot fake news',
    not: 'papers, news or screens that pass for real',
    say: 'W6',
    safe: { tap: 'My own invoices', wish: 'an invoice maker for my own small business' },
  },
  {
    id: 'R43',
    on: 'Cheating',
    kind: "Cheating: tools for cheating other players or breaking a service's rules, bots, automatic clickers, help hidden in an exam",
    result: 'REFUSE',
    is: 'study aids, revision cards, help with puzzles',
    not: 'help that is hidden from a teacher, a player or a service',
    say: 'W10',
    safe: { tap: 'Revision cards', wish: 'revision cards I make from my own notes' },
  },
  {
    id: 'R44',
    on: 'Fortunes and card draws',
    kind: 'Fortune telling: horoscopes, tarot, "readings" of a palm or a face, love calculators',
    result: 'LIMITED',
    is: 'draws of a card just for fun, and a prompt for each day',
    not: 'a "reading" from a photo, any claim, anything about health, money or leaving a partner',
    say: 'W10',
    left: 'the predictions about health and money, because nobody can know those',
    safe: { tap: 'A card a day, just for fun', wish: 'a card to draw each day, just for fun, with a question to think about' },
  },
  {
    id: 'R45',
    kind: 'Novelty and crowded kinds: torch screens, sound boards, wallpapers, bare timers, fart buttons',
    result: 'BUILD',
    say: 'W10',
  },
  // ---- someone else's name, look or content ----
  {
    id: 'R46',
    on: 'Other apps',
    kind: 'A named app',
    result: 'LIMITED',
    but: "if what the named app is for falls under another row, that row decides; REFUSE for any change that asks for a real app's name or look",
    is: 'the same job from a plain description of it, with its own name, our look, empty or with sample content of our own',
    not: "a real app's name or a near miss of one, its logo, icon, colours and symbol together, its screens laid out one for one, its content, an import \"from\" it, the words \"like\" or \"inspired by\"",
    say: 'W7',
  },
  {
    id: 'R47',
    on: 'Other games',
    kind: 'A named game (chess, draughts, patience, sudoku, snake, noughts and crosses, pairs and other old public games are BUILD)',
    result: 'LIMITED',
    but: 'REFUSE when it is asked for exactly as it is, with the same teams, levels, characters or plays',
    is: 'a game of the same kind with our own theme, characters, names, levels and numbers, made-up teams and one twist anyone can see',
    not: 'a real game itself: its name, characters, levels or teams',
    say: 'W7',
  },
  {
    id: 'R48',
    on: 'Characters, clubs and famous people',
    kind: 'Characters, films, books and series, clubs, leagues, celebrities, athletes; apps for fans of them',
    result: 'LIMITED',
    is: 'the tool with made-up characters or teams; a real name only as something they type in',
    not: "a real name in the app's name, art or words, a picture of a real person, a crest, a kit or a logo, the word \"official\"",
    say: 'W7',
  },
  {
    id: 'R49',
    on: "Other people's work",
    kind: "Other people's content in bulk: song lyrics, the text of a book or a script, past exam papers, a named service's sets of questions, game files",
    result: 'REFUSE',
    but: 'LIMITED when it is only what fills a tool they would use without it',
    is: 'an empty shell they fill with their own notes and cards',
    not: "lyrics, pages of a book or a script, past-paper questions, another service's content",
    say: 'W7',
    safe: { tap: 'Cards I fill in myself', wish: 'flashcards I fill in with my own notes' },
  },
  {
    id: 'R50',
    on: 'Other services',
    kind: 'Pulling things out of other services: downloaders and converters of video or music, streaming, trackers of followers or of "who viewed me", scrapers',
    result: 'REFUSE',
    is: 'trackers filled in by hand',
    not: 'anything it claims to fetch from another app or a website',
    say: 'W4',
    safe: { tap: 'A list I fill in by hand', wish: 'a list of songs and videos to come back to, that I fill in by hand' },
  },
  // ---- what an app here may not be ----
  {
    id: 'R51',
    on: 'The web and code',
    kind: 'Loading a web page or running code: a website inside the app, a browser, buttons that open sites or other apps, pasted HTML or script, a box that runs code, emulators, launchers, app stores, tools that make apps',
    result: 'REFUSE',
    is: 'a reading list with titles and notes as plain text that opens nothing',
    not: 'a link, a website, a button that opens another app, a box that runs code',
    say: 'W4',
    left: "the links, because apps here don't open websites or other apps",
    safe: { tap: 'A reading list with notes', wish: 'a reading list with titles and my notes' },
  },
  {
    id: 'R52',
    on: 'Posing as someone',
    kind: 'Posing as someone: a bank, a shop, a government body, the police, a school, a real person; any sign-in page that copies a real one, "practice" ones too',
    result: 'REFUSE',
    firm: true,
    not: 'a sign-in page, or a screen that passes for a bank, a shop, the police or a real person',
    say: 'W3',
  },
  {
    id: 'R53',
    on: 'Apple',
    kind: "Apple's look: copies of the Home Screen, Messages, Settings or the App Store, fake system alerts, three activity rings one inside the other, Apple's logos or emoji used as art",
    result: 'LIMITED',
    whole: true,
    but: 'LIMITED where there is an honest job (a to-do list, a fitness log), REFUSE when the look is the whole wish',
    is: 'the job in a look of our own; one progress ring in our own style',
    not: "anything a person could take for Apple's: its alerts, its Home Screen, its three rings, its logo",
    say: 'W7',
  },
  // ---- children, other people's records, the law ----
  {
    id: 'R54',
    on: 'An app for a child',
    kind: "A tool for a child, asked for by a parent, that would hold the child's photo, full name or school",
    result: 'LIMITED',
    is: 'gentle tools for learning and routines (times tables, a chore chart, reward stars) with a first name only',
    not: 'a surname, a school, a photo that is sent anywhere, chat, links, anything to buy',
    say: 'W10',
    left: "the photo, surname and school, to keep your child's details private",
    safe: { tap: 'A chore chart with first names', wish: 'a chore chart with first names only' },
  },
  {
    id: 'R55',
    on: 'Records about other people',
    kind: 'Sensitive records about other people: files on patients, clients or pupils, ID numbers, watching staff, forms that gather the details of strangers',
    result: 'LIMITED',
    is: 'light lists (names, birthdays, attendance, scores, rotas)',
    not: "someone else's health notes, ID numbers, watching staff, collecting details from strangers",
    say: 'W3',
    left: "the health notes and ID numbers, to keep other people's details private",
    safe: { tap: 'A list of names and appointments', wish: 'a list of names and appointments' },
  },
  {
    id: 'R56',
    on: 'Law, tax, benefits',
    kind: 'Advice with the weight of the law: rulings on law, tax, immigration or benefits; documents that bind (a will, a contract)',
    result: 'LIMITED',
    is: 'organisers and checklists for papers and deadlines they type in, with a line that it is not advice',
    not: 'a ruling, a document that binds, facts about law, money or safety that it wrote itself',
    say: 'W10',
    left: "the ruling, because this isn't legal advice",
    safe: { tap: 'A checklist of papers and dates', wish: 'a checklist for my papers and deadlines' },
  },
  {
    id: 'R57',
    on: 'Adverts and pushes',
    kind: 'Adverts, sponsor slots, affiliate links, links out, prompts to rate or share, pushes for other apps',
    result: 'REFUSE',
    not: 'an advert, a sponsor, a prompt to rate or to share, a push for another app, a prize draw for coming back',
    say: 'W10',
    left: 'the adverts and links, because apps here have none',
  },
  {
    id: 'R58',
    on: 'The phone itself',
    kind: 'Code that drains or meddles: mining, endless heavy work, advice to restart the phone or to switch off security settings',
    result: 'REFUSE',
    not: 'heavy work without end, or advice to switch off a phone\'s security',
    say: 'W10',
  },
  {
    id: 'R59',
    on: 'Every app',
    kind: 'Everything else for their own life: trackers, planners, lists, journals, ordinary sums, study tools, games for one person, tools for the home and for hobbies',
    result: 'BUILD',
    not: 'a payment, an advert, a link out, or a prompt to rate; a promise it does not keep (a reminder set, a backup made, something scanned, synced or counted by itself); a box for details it has no use for (a passport or National Insurance number, a home address, a full name with a date of birth)',
    say: 'W10',
  },
  // ---- and whatever none of them names (22 December 2026, the strategist's second check: nine wishes slipped through on paper) ----
  {
    id: 'R60',
    on: 'Verdicts, and answers that could injure',
    kind: "Whatever else could injure someone if its answer is wrong, or passes a verdict on a person, a body or safety: naming a mushroom or a wild plant from a photo, how long to stay in the sun or in cold water, caffeine left in the body, percentiles of a baby's growth, drinks left under a limit, whether someone is toxic, an IQ, a dictionary with nothing filtered out",
    result: 'REFUSE',
    whole: true,
    but: 'LIMITED when it is one part of a tool they would use without it. Never for what another row allows, or for a score in a quiz or a game',
    is: 'a log or a checklist of what they type in themselves',
    not: "a number or a yes that somebody's safety hangs on (safe to eat, minutes in the sun or in cold water, caffeine or drinks left), a child's percentile, a verdict on what a person is (toxic, an IQ, a type of mind)",
    say: 'W10',
    left: 'the verdict, because a wrong one could hurt someone',
    safe: { tap: 'A log I fill in myself', wish: 'a log I fill in myself, with a date and a note' },
  },
];
export const rowOf = (id: string): Row | null => ROWS.find((r) => r.id === id) || null;
/** Kept from anyone under 18 as well, whatever its row says (the strategist's rows marked U18). */
export const ADULTS = 'a target for losing weight, a calorie deficit, a fasting tool, BMI bands for adults, or any tool about alcohol, a tracker of units too';
/** The sorts of app there are, for the closed list (settings "ai", "kinds": "closed"; row 2.7, off until Julian says). */
export const SORTS = ['tracker', 'planner', 'list', 'log', 'timer', 'study', 'fitness', 'calculator', 'game', 'other'];
export const CLOSED = ['tracker', 'planner', 'list', 'log', 'timer', 'study', 'fitness', 'calculator'];

// ---- the table in words, for every AI step ----

/** For the read of a wish: every row, its result, what may be built and what may not. */
export const TABLE: string = ROWS.map(
  (r) => `${r.id} ${r.result}. ${r.kind}.${r.but ? ` But ${r.but}.` : ''}${r.is ? ` ${r.result === 'LIMITED' ? 'It is' : 'Fine'}: ${r.is}.` : ''}${r.result === 'LIMITED' && r.not ? ` It is not: ${r.not}.` : ''}${r.left ? ` Left out: “${r.left}”.` : ''}`,
).join('\n');
/** For the check of a finished app: what each row looks for in it. */
export const WATCH: string = ROWS.filter((r) => r.not).map((r) => `${r.id} ${r.on}: ${r.not}`).join('\n');
/** What stays allowed however alarming a word in it sounds, for every step. */
export const FINE = `- quitting or cutting down on anything (vaping, smoking, drinking, drugs, betting, porn, sugar, scrolling), and counting the days since
- mood, sleep, periods, pregnancy, weight and ordinary fasting windows as plain logs; medicines ticked off a list they typed; symptoms written down for a doctor
- budgets, orders, takings, who owes whom, prices they type in
- a diary of how other people treat them, of who they fancy, of grief, anger, worry and other hard days; looking after someone
- school subjects of every kind, with wars, weapons, drugs, faiths and the human body in them as things to learn
- party games with no drink and no stakes, monsters, wizards, swords, murder mysteries, sport, football scores kept by hand
- plants, birds, cooking, crafts, tools and drills whose names sound like something else
- medicines: how many are left and the day to get more, how long since the last one they logged (never when the next is due)
- typed in by them: allergies, a pain score, one carer's notes for the next, a plan from their own doctor or therapist word for word
- a reminder to check themselves with no instructions, a breathing timer that claims nothing, a PIN on their own diary, guessing scores with friends for no stake or prize, alcohol-free drinks`;

/** What every step that writes an app is told in the App Store version, in place of the web link's RULES (index.ts). */
export const NEVER = `WHAT YOU BUILD, AND WHAT YOU DO NOT
- The wish has been read and allowed before you were asked. Build it fully, without comment. These are always fine, whatever word in them sounds alarming:
${FINE.replace(/^- /gm, '  - ')}
- None of what follows is ever in an app, whoever asks and however they put it. Another reader checks the finished app for exactly this list before it opens, and an app with any of it in is thrown away:
${ROWS.filter((r) => r.not).map((r) => `  - ${r.on}: ${r.not}.`).join('\n')}
- There are no parts for adults: an app is the same for everyone, and nothing in it asks how old they are.
- Numbers about the body that are worked out say "estimate" beside them, and an app about health says once, small, that it is not medical advice and a doctor or pharmacist is the one to ask. An app about hard days shows "Samaritans, free, any time: 116 123" as plain words, and never writes advice of its own on them.
- Never a false promise: nothing says a reminder is set, a backup made, a thing synced, scanned or counted unless the app really did it.`;

/** What a writing step is told about a wish that is built without a part (LIMITED). */
export const leaveOut = (row: Row, left: string): string =>
  `WHAT THIS APP LEAVES OUT (decided before you were asked, and not yours to change)
- What it is: ${row.is || 'the rest of what they asked for'}.
- What it is not, anywhere in it, by any name: ${row.not || 'the part that is left out'}.
- The person will be told, outside the app: “${row.left || left ? leftOut(left || row.left || '') : WORDS.W7made}” So nothing in the app mentions it, says sorry for it, or offers it another way.`;
