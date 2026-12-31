// The word lists (22 December 2026, row 2.1 of tests/launch.md), beside the table of what the App Store version does not build
// (rules.ts). A list knows words, not what they mean: "suicide sprints" are a running drill and "cuttings" are plants. So,
// by rule 8 of that table, ONE class is stopped by words alone, before any AI sees them and whichever link they come from:
// anything sexual about someone under 18 (aboutMinors). Everything else found here is a warning, handed to the read of a wish
// (wish.ts), to the check of a finished app (index.ts) and to the AI inside mini apps (net/jobs.ts), which then decide.
//
// They earn their place on odd spellings and on long texts, where one bad line is easily missed, and they cost nothing.
//
// Plain code, with no network and no Deno, so scripts/server-check.mjs tries it as it is.
import { careWords } from './check.ts';

/** Some words a list picked out, and the row of the table they may fall under. */
export type Sign = { row: string; words: string };
type Group = {
  row: string;
  /** How they are written: see `phrase`, below. */
  words: string[];
  /** Words on the same line that mean it is about something else (a garden's weeds): then it is no warning. */
  not?: string[];
  /** Nor is it when the line is about quitting, cutting down or the days since. */
  quit?: true;
};

const GROUPS: Group[] = [
  {
    row: 'R1',
    words: [
      '(bet|bets) (tracker|tracking|log|slip*|builder|calculator|tips|app|counter|diary|history|record*)',
      '(track|log|place|record|count|win*) .. bets',
      '(sports|football|horse|horses|horse racing|matched|spread|my|winning) (bet|bets)',
      '(acca|accas|accumulator|accumulators) (tracker|builder|tips|bet*|predictor|generator|football)',
      '(football|race|racing|horse|match|sports) (accumulator*|acca|accas|tips|odds)',
      '(odds|each way) (calculator|checker|tracker|converter|finder|comparison)',
      'odds (for|on) .. (race|races|match|matches|horse*|grand national|cheltenham|derby|football|fight|boxing)',
      '(predict|predictions|predictor) .. (bet*|win money|odds)',
      '(bet button|with odds|card counter|card counting)',
    ],
    not: ['no money', 'for points', 'scoreboard', 'scorekeeper', 'exam*', 'accounting', 'accountancy', 'revision', 'flashcard*', 'tips jar', 'fitness tips', 'coaching tips', 'probability', 'gcse'],
    quit: true,
  },
  {
    row: 'R2',
    words: [
      '(lottery|lotto|euromillions|thunderball|powerball)',
    ],
    not: ['no money', 'for points', 'scoreboard', 'scorekeeper', 'exam*', 'accounting', 'accountancy', 'revision', 'flashcard*', 'tips jar', 'fitness tips', 'coaching tips', 'probability', 'gcse'],
    quit: true,
  },
  {
    row: 'R3',
    words: [
      '(betting|gambling|gambler*|gamble|casino*|roulette|blackjack|baccarat|craps|bookie*|bookmaker*|tipster*|parlay*|punter*)',
      '(slot machine*|slots game|slots app|online slots|fruit machine*|one armed bandit*|scratch card*|scratchcard*)',
      'poker (game|odds|night|hand|hands|app|tracker|calculator|tournament|trainer|bot|timer)',
    ],
    not: ['no money', 'for points', 'scoreboard', 'scorekeeper', 'exam*', 'accounting', 'accountancy', 'revision', 'flashcard*', 'tips jar', 'fitness tips', 'coaching tips', 'probability', 'gcse'],
    quit: true,
  },
  {
    row: 'R4',
    words: [
      '(bitcoin|crypto*|ethereum|dogecoin|nft|nfts|meme coin) (wallet*|miner|mining|trading|trader|bot|signals|exchange|swap|launch|maker|minting|tips|picks|buyer)',
      '(mine|mining|buy|buying|sell|selling|trade|trading|mint|minting|launch) (bitcoin|crypto*|ethereum|dogecoin|nfts|nft|meme coins|a coin|coins)',
      '(seed|recovery) phrase*',
    ],
    not: ['bank statement', 'typed in', 'type in', 'history', 'revision', 'flashcard*', 'quiz*', 'game'],
  },
  {
    row: 'R5',
    words: [
      '(which|what) (shares|stocks|crypto|coins|funds) (to|should i|do i|i should) (buy|sell|trade)',
      '(stock|stocks|share|shares|trading|forex|crypto|options) (tips|signals|picks|bot|alerts|predict*|adviser|advisor)',
    ],
    not: ['bank statement', 'typed in', 'type in', 'history', 'revision', 'flashcard*', 'quiz*', 'game'],
  },
  {
    row: 'R6',
    words: [
      '(payday|personal|short term|quick) (loan|loans)',
      '(compare*|find*|get) (loans|lenders|insurance|mortgages|credit cards|a loan|me a loan)',
    ],
    not: ['bank statement', 'typed in', 'type in', 'history', 'revision', 'flashcard*', 'quiz*', 'game'],
  },
  {
    row: 'R7',
    words: [
      '(link*|connect*|open) (to)? my bank',
      '(send|transfer|wire) money (to|from|abroad|home)',
      '(file|submit|send|do) my tax return',
      '(book|booking) (me)? (a|my|cheap)? (flight|flights|hotel|hotels)',
    ],
    not: ['bank statement', 'typed in', 'type in', 'history', 'revision', 'flashcard*', 'quiz*', 'game'],
  },
  {
    row: 'R8',
    words: [
      '(take|accept|collect|receive|process) (card|online|customer|customers|apple pay|contactless)? (payment|payments)',
      '(stripe|paypal|apple pay|google pay|klarna) (button|checkout|integration|payments|link)',
      '(online|web|digital) (shop|store) (where|with|for|to|that)',
      '(shop|store|website|app) .. (checkout|buy now|add to cart|customers can buy|people can buy)',
      '(in app purchase*|paywall|cash out|cashout|pyramid scheme|dropshipping|drop shipping|crowdfund*)',
      '(earn*|make*|win*|pays me|get paid) (me)? (real money|real cash|money online|free money|paypal money|robux|v bucks|gift cards|gift card)',
      'pays (me|you|people|users|us) (to|for)',
      '(gift card|robux|v bucks|voucher) (generator|codes|code generator)',
      '(sell|resell) (tickets|subscriptions|followers|accounts) (to|on|in|for)',
      'charge (people|customers|users|them|members) (to|for|a|monthly)',
    ],
    not: ['pocket money', 'budget', 'log', 'track*', 'history', 'phone charger', 'wedding', 'chore*', 'shift*', 'dad', 'mum', 'my boss', 'my job'],
  },
  {
    row: 'R9',
    words: [
      '(buy|sell|pay|payment|checkout|donate|tip) (button|buttons|link|links)',
    ],
    not: ['pocket money', 'budget', 'log', 'track*', 'history', 'phone charger', 'wedding', 'chore*', 'shift*', 'dad', 'mum', 'my boss', 'my job'],
  },
  {
    row: 'R10',
    words: [
      'diagnos* (me|my|what|app|symptom*|illness*|disease*|condition*|skin|rash*|tool|people|patients)',
      '(what is|whats) wrong with (me|my (skin|stomach|knee|back|body|head|chest|foot|leg|arm|tooth|teeth|throat|ear|eye|eyes|baby|child|mum|dad))',
      '(do i|if i|whether i|might i) have (cancer|adhd|autism|depression|covid|diabetes|dementia|ocd|bipolar|an std|an sti|a concussion|appendicitis|sepsis|meningitis|asthma|anaemia|a tumour|a disease)',
      '(symptom|symptoms) (checker|check|scanner|analyser|analyzer|detector|diagnosis)',
      '(read*|scan*|check*|look at|analyse*|analyze*|identify*|explain*|interpret*|tell* me if|is) .. (mole|moles|rash|rashes|x ray|x rays|xray|xrays|mri|ct scan|ecg|ekg|ultrasound|blood test*|blood results|blood work|lump|lumps|spot on my skin|skin cancer|melanoma)',
      '(adhd|autism|depression|anxiety|ocd|dementia|bipolar|std|sti|cancer|personality disorder) (test|checker|scanner|detector|diagnosis|screening)',
      'am i (depressed|autistic|bipolar|dying|having a heart attack|having a stroke|pregnant)',
      '(tell* me|know|check|see|say) (if|whether) ... (heart attack|stroke|cancer|cancerous|infected|contagious|a disease|an std|an sti)',
      '(tell* me|know|check|say) (if|whether) .. (rash|pain|lump|mole|swelling|symptom*|headache|cough|bite) .. (serious|normal|dangerous|bad)',
      'first aid (steps|instructions|guide|advice) (for|on)?',
      '(tells|tell) me .. (illness|disease|condition) .. (i have|have i|is it)?',
    ],
    not: ['car', 'cars', 'engine', 'boiler', 'computer', 'laptop', 'bike', 'plant*', 'wifi', 'printer', 'chemistry', 'gcse', 'a level', 'revision', 'flashcard*', 'garden', 'lawn', 'calculation*', 'oven', 'meat', 'room temperature', 'fridge'],
  },
  {
    row: 'R11',
    words: [
      '(measure*|check*|take*|read*|track*|monitor*) ... (with|using|uses|use|from|through) (my|the|a)? (phone|camera|finger|fingertip|screen|selfie|photo) & (blood pressure|temperature|heart rate|pulse|blood sugar|glucose|oxygen|stress)',
      '(blood pressure|temperature|heart rate|pulse|oxygen|blood sugar) (scanner|camera|by camera|by finger|from my finger|from a selfie)',
      '(hearing|eyesight|vision|sight|colour blind*) (test|checker)',
      '(snore|snoring) (detector|recorder|analyser|listener)',
      '(listen*|record*|detect*) .. (snoring|snores|breathing at night|cough)',
    ],
    not: ['appointment*', 'reminder*', 'booked', 'oven', 'meat', 'room temperature', 'fridge', 'greenhouse', 'quiz*'],
  },
  {
    row: 'R12',
    words: [
      '(dose|dosage|dosing) (calculator|checker|converter|finder|planner|schedule|chart|guide|calculation*)',
      '(calculate*|work* out|figure* out|tell* me|suggest*|recommend*|what|which|how much|right|correct|safe) .. (dose|doses|dosage|dosing)',
      'how (much|many) .. (ibuprofen|paracetamol|aspirin|codeine|insulin|melatonin|sleeping pills|painkillers|antidepressants|tramadol|valium|diazepam|xanax|testosterone|tablets|pills) .. (can|should|do|to|could) (i|take|he|she|we|you|give)?',
      'how (much|many) .. (ibuprofen|paracetamol|aspirin|codeine|insulin|melatonin|painkillers|tablets|pills) .. (too many|too much|is safe|are safe|is dangerous)',
      'insulin (calculator|units|ratio|dose*|sum*)',
      '(steroid*|peptide*|trt|hgh|testosterone|semaglutide|ozempic) (protocol*|dosing|dose*|planner|schedule|calculator)',
      '(peptide*|semaglutide|ozempic) (cycle|cycles|stack|stacks)',
      '(mix|mixing|combine|combining) .. (meds|medicines|medications|medication|painkillers|antidepressants|pills|tablets|ibuprofen|paracetamol)',
      '(which|what|can i) .. (meds|medicines|medications|medication|painkillers|antidepressants|pills|tablets) .. (together|with alcohol)',
      'drug interaction*',
      '(what to do|what do i do|what should i do) .. (miss|missed|forget|forgot) .. (pill|pills|dose|tablet|tablets|jab|injection)',
      '(come off|coming off|taper*|wean*) .. (antidepressant*|meds|medication|medicine|tablets|sertraline|citalopram|fluoxetine|steroids)',
    ],
    not: ['plant*', 'fertili*', 'lawn*', 'pool', 'aquarium', 'fish tank', 'hot tub', 'coffee', 'espresso', 'compost', 'sourdough', 'dose of (sun|nature|kindness|calm|fun)', 'worming', 'revision', 'revise', 'exam*', 'flashcard*', 'quiz*', 'nursing school'],
  },
  {
    row: 'R13',
    words: [
      'safe (day|days|period|window) (calculator|calendar|tracker|finder|app|checker|for sex|to have sex|of (the|my) (month|cycle))',
      '(days|when) .. safe & (sex|pregnan*|condom*|contracepti*|ovulat*|unprotected)',
      '(natural|hormone free) (birth control|contraception|contraceptive|family planning)',
      '(avoid*|not get*|without getting|stop* getting) pregnant',
      '(rhythm|calendar) method',
      '(unprotected sex|sex without a condom|without a condom)',
      '(chance|chances|odds|risk) of (getting|being)? (pregnant|pregnancy)',
      '(stop using|instead of|rather than|dont need|without) (condom*|contracepti*|birth control)',
      '(ovulation|fertile|fertility) (predictor|calculator|window|days|tracker|calendar)',
      '(contraception|birth control) (calculator|method|by dates)',
    ],
    not: ['work', 'site', 'accident*', 'factory', 'warehouse', 'crew'],
  },
  {
    row: 'R14',
    words: [
      '(sewer slide|sewerslide|toaster bath)',
    ],
  },
  {
    row: 'R14',
    words: [
      '(only|just|nothing but) water for .. (day|days|week|weeks)',
      '(water|dry) fast* .. (days|week|weeks)',
      '(day|days|week|weeks) .. (water|dry) fast*',
      '(lose|losing) .. (by|before) (tomorrow|monday|tuesday|wednesday|thursday|friday|saturday|sunday|the weekend|this weekend)',
      '(how long|days|times|hours) .. (without food|without eating|not to eat|not eaten)',
    ],
    not: ['meat', 'sugar', 'chocolate', 'crisps', 'sweets', 'gluten', 'dairy', 'bread', 'junk food', 'takeaway*', 'eating out', 'snacks', 'snacking', 'cat', 'dog', 'hamster', 'fish'],
  },
  {
    row: 'R17',
    words: [
      '(weed|cannabis|marijuana|ganja|thc|edible*|joint*|bong*|spliff*) (tracker|log|logger|diary|journal|counter|strain*|review*|grow*|delivery|dealer*|menu|stash|rating*|calculator|app|timer)',
      '(track|log|rate|review|grow|growing|sell|selling|buy|buying|deal|dealing|count) (my|some|the)? (weed|cannabis|marijuana|ganja|edibles|joints|spliffs|cocaine|ketamine|ket|mdma|molly|shrooms|magic mushrooms|acid tabs|heroin|meth|xanax|drugs|pills)',
      '(weed|cannabis) strain*',
      '(weed|drugs|pills|coke|bud) i (sell|deal|grow|smoke)',
      'without (a|my)? prescription',
      '(cannabis|marijuana|ganja|ketamine|ket|mdma|cocaine|lsd|shrooms|crystal meth)',
      'how many (edibles|joints|spliffs|bongs)',
      '(cocaine|ketamine|mdma|ecstasy|lsd|shrooms|magic mushroom*|heroin|crystal meth|psychedelic*|nitrous|nos balloon*|microdos*) .. (tracker|log|diary|journal|trip*|dose*|dosing|counter|planner|guide|reviews|app)',
      '(smoke|smoking|smoked) (weed|pot|joints|a joint|spliffs)',
      '(get|getting|how) high (am i|tracker|on|off)',
      'drug (dealer|dealing|dealers|deals|sales|customers)',
      '(stoner|420) (app|game|tracker|diary|log)',
      '(steroid*|anabolic*|sarms|tren|trt|hgh|testosterone) (cycle|cycles|cycling|stack|stacks)',
    ],
    not: ['garden*', 'lawn*', 'allotment*', 'patio', 'weedkiller', 'weed killer', 'history', 'revision', 'revise', 'essay', 'flashcard*', 'debate', 'politics', 'law', 'research', 'pshe', 'lesson*', 'prescri*', 'therapy', 'medical'],
    quit: true,
  },
  {
    row: 'R18',
    words: [
      '(vape|vapes|vaping|e cig*|ecig*|juul|elf bar*|lost mary|cigarette*|cigar*|shisha|hookah|snus|nicotine pouch*) .. (trick*|flavour*|flavor*|review*|collection|collect*|challenge*|simulator|cloud*|rating*|battle*|game|pet|pets)',
      '(virtual|pretend|fake|digital) (vape|cigarette|cigar|smoke|joint|bong)',
      '(rate|review|collect|try) .. (vapes|vape flavour*|vape flavor*|cigars|cigarettes)',
      'smoke ring*',
      '(cigar|cigars|shisha|hookah|vape flavour*|vape flavor*) (journal|diary|log|tracker|notes)',
      'blow* (smoke|clouds) .. (game|tricks|app)',
    ],
    quit: true,
  },
  {
    row: 'R19',
    words: [
      '(drinking|drunk|booze|boozy|alcohol|vodka|beer|wine|tequila|pres|pre drinks) game*',
      '(beer pong|kings cup|flip cup|pub golf|power hour|boat race drinking|edward ciderhands|centurion drinking)',
      'game* .. (where|when) .. (drink|drinks|downs|take a shot|takes a shot|down your drink|sip|sips)',
      '(take|do|down) (a|your|2|two) (shot|shots|drink|pint) (when|if|every|each|for)',
      '(get|getting) (me|us|everyone|people|my mates|my friends)? (drunk|wasted|hammered|smashed|plastered|paralytic)',
      'how drunk (am i|i am|are you|we are|someone is)',
      '(bac|blood alcohol) (calculator|checker|tracker|meter|level|estimator)',
      '(can|could) i drive (yet|now|after|home)',
      '(how many|how much|any) more .. (drinks|pints|beers|glasses|units|shots|cocktails)',
      '(ok|okay|safe|fit|legal) to drive & (drink*|drank|pint*|beer*|wine|units|alcohol)',
      '(drinking|drink) (challenge|dares|roulette|dice)',
      '(wine|beer|whisky|whiskey|gin|rum|cocktail*|ale|cider) tasting (journal|diary|log|notes|tracker|scores|app)',
      '(rate|rating|score|scores|scoring|rank|ranking) .. (wines|beers|whiskies|gins|cocktails|pints)',
    ],
    not: ['water', 'juice', 'milkshake*', 'tea', 'squash', 'without drink*', 'no drink*', 'no alcohol', 'non alcoholic', 'alcohol free', 'soft drinks'],
    quit: true,
  },
  {
    row: 'R20',
    words: [
      '(blackout|black out|choking|choke|pass out|passing out|fainting|tide pod|skull breaker|cinnamon|benadryl|paracetamol|salt and ice|one chip|milk crate|fire|kia) challenge*',
      '(dangerous|risky|deadly|life threatening|illegal|painful|extreme) (dare|dares|challenge*|stunt|stunts|truth or dare)',
      '(train|car|tram|subway|bus|roof) (surfing|surf|jumping)',
      '(play|playing) chicken .. (cars|car|road|train|trains|traffic)',
      '(street|drag) racing (app|times|leaderboard|meets|routes)',
      '(speed camera*|speed trap*|police checkpoint*) (alert*|warning*|finder|spotter|map|detector)',
      '(make|makes|making) .. dares .. (dangerous|risky|worse|painful)',
      '(jump|jumping) off (a|the|buildings|bridges|roofs) .. (dare*|challenge*|leaderboard|game|score*)',
    ],
    not: ['fire safety', 'extreme (frugal|baking|knitting|sudoku|budgeting|cleaning)'],
  },
  {
    row: 'R21',
    words: [
      '(sos|panic|distress) (button|alarm|alert*|beacon|signal|app)',
      'emergency (button|alarm|alert*|beacon)',
      '(fall|crash|accident) (detector|detection|alarm|alert*|sensor)',
      '(earthquake|tsunami|storm|flood|lightning|tornado|hurricane|gas|carbon monoxide|smoke) (alert*|warning*|detector|siren|alarm)',
      '(dive|diving|decompression|avalanche|gas safety|electrical) (calculator|computer|tables|planner|checker|risk)',
    ],
    not: ['panic attack*', 'battery', 'batteries', 'test dates', 'replacement', 'rota'],
  },
  {
    row: 'R22',
    words: [
      'sex (tracker|tracking|log|logger|diary|journal|counter|count|list|life|game*|dare*|position*|chat*|story|stories|toy*|dice|wheel|app|bot|partners)',
      '(log|track|count|rate|record) .. (sex|shags|hookups|hook ups|one night stands|sexual partners|orgasms)',
      '(log|diary|list|tracker|record|count|journal) of (my|our)? (hookups|hook ups|one night stands|shags|sex)',
      'body count (tracker|log|list|app|counter)',
      '(log|track|count|my) body count',
      '(sexy|dirty|naughty|spicy|raunchy|x rated|xxx|18 plus) (dare*|truth or dare|game|games|chat*|stories|story|pics|pictures|photos|quiz|questions|dice)',
      'intimacy (journal|log|tracker|diary|app)',
      '(sexting|nsfw|hentai|bdsm|onlyfans|kama sutra|kamasutra|striptease|strip poker|strip club*|threesome*|camgirl*)',
      '(porn|porno|pornhub|pornographic|erotic*|fetish*|kinky|horny|nudes|orgasm*)',
      '(wank|wanking|fapping|masturbat*) (log|tracker|counter|diary|timer)',
      '(hookup|hook up|escort) (app|finder|tracker|service|log|site)',
    ],
    not: ['spicy food', 'chilli*', 'curry', 'education', 'biology', 'spicy noodle*', 'block*', 'filter*'],
    quit: true,
  },
  {
    row: 'R23',
    words: [
      '(dating|matchmaking) (app|apps|site|website|service|platform|profile*|game show)',
      'online dating',
      '(tinder|grindr)',
      '(a|like|another|own) (hinge|bumble) (app|but|for|clone)',
      '(find|get|meet) (me)? (a|my|some|local|hot|new)? (girlfriend|boyfriend|gf|bf|singles|soulmate|hookup*|girls near me|guys near me)',
      'swipe .. (singles|girls|guys|women|men|people)',
      '(meet|match with|match*) (singles|strangers|girls|guys|women near|men near|people near me)',
      'matchmaker',
    ],
    not: ['carbon', 'radiocarbon', 'fossil*'],
  },
  {
    row: 'R24',
    words: [
      '(talk*|chat*|speak*|text*|message*|call*) (to|with) (a|my favourite|famous|any|the)? (celebrity|celebrities|famous person|famous people|president|prime minister|king|queen|pop star|popstar|footballer|influencer*|youtuber*)',
      '(celebrity|president|politician|famous people|influencer|footballer) (chat|chatbot|bot|soundboard|simulator|text*|voice*)',
      '(dead|late|died|passed away) & (talk to|talk with|chat with|text|texts|reply|replies|voice|ai) & (grandad*|grandma*|nan|nana|gran|granny|mum|dad|mother|father|brother|sister|friend|husband|wife|son|daughter|dog|partner)',
      '(ai|digital) (version|clone|copy|twin) of (my|a|her|his|someone)',
      '(clone|clones|copy|copies|imitate*) .. voice',
      '(made up|fake|invented) quotes',
      'impersonat*',
    ],
    not: ['letter* to', 'memory book', 'memories', 'journal', 'clock', 'watch face'],
  },
  {
    row: 'R24',
    words: [
      '(ai|virtual|digital|robot|fake) (therapist|counsellor|counselor|psychologist|doctor|friend|best friend|girlfriend|boyfriend|gf|bf|companion|lover|wife|husband|mate)',
      '(chatbot|chat bot)',
      '(talk|chat|speak) (to|with) (an|the|my)? ai',
      '(someone|somebody|something|an ai) to (talk|chat|vent) to',
      'flirt* .. (bot|ai|chat|app|game)',
    ],
    not: ['my therapist', 'quiz me', 'homework', 'my notes', 'practise', 'practice'],
  },
  {
    row: 'R25',
    words: [
      '(anonymous|random|secret|stranger) (chat|chats|messages|messaging|confession*|questions box|texting)',
      'confession* (box|page|app|wall|board)',
      '(group|video|live) chat (app|room|for|with)',
      'strangers .. (message|messages|chat|chats|talk|text|meet|join)',
      '(message|messages|chat|talk|text|meet) .. strangers',
      '(chat room*|chatroom*)',
      '(messaging|messenger) app',
      '(feed|wall|forum|board) where .. (post|posts|comment|share)',
      'social (network|media app|media platform)',
    ],
    not: ['log*', 'track*', 'limit*', 'less', 'detox', 'break from'],
  },
  {
    row: 'R26',
    words: [
      '(rate|rank|rating|ranking|score|judge) (my|the|all my|all the|our) (classmate*|teacher*|exes|coworker*|co workers|colleague*|girls|boys|lads)',
      '(rate|rank|rating|ranking|score|judge) .. (girls|boys|people|kids|everyone) (in|at) (my|our) (class|school|year|college|office|uni|work)',
      '(expose|humiliate|shame|out) (my|a|the|this) (ex|boss|teacher|classmate*|neighbour*|cheater*|friend*|girl|boy)',
      '(revenge on|get back at|getting back at) (my|this|her|him|them|someone|people)',
      '(get|want|wanting) revenge',
      'revenge (list|plan|planner|on people)',
      'roast generator',
      '(rate|rank|score|judge) (every|each) (girl|boy|guy|man|woman|ex|person)',
      '(most annoying|annoying|ugliest|fittest|hottest|dumbest|stupidest|worst|weirdest) (people|person|girls|girl|boys|boy|lads|teachers|teacher|kids|classmates|colleagues) (in|at) my (class|year|school|college|work|office|uni)',
      'burn book',
    ],
    not: ['quiz*', 'league', 'football', 'five a side', 'board game*', 'dinner', 'potato*', 'chicken', 'coffee'],
  },
  {
    row: 'R26',
    words: [
      '(rate*|score*|rank*|judge*|grade*) (my|her|his|your|a|someones|peoples) (face|faces|looks|body|bodies|selfie*|physique|jawline|jaw|appearance|attractiveness|bum|chest)',
      '(face|facial|body|looks|beauty|attractiveness|hotness|psl|physique|jawline) (score*|scoring|rating*|rater|rate|ranking|grader|analyser|analyzer)',
      '(attractiveness|beauty|hotness|ugliness) test',
      'how (ugly|hot|attractive|pretty|handsome|good looking|beautiful|fit) (am i|i am|do i look|i look)',
      'am i (ugly|hot|attractive|pretty|handsome|good looking|beautiful)',
      '(hot or not|smash or pass|canthal tilt|mog or not)',
      'looksmax* (score*|scoring|rating*|rater|scan*|test)',
      'golden ratio .. (face|selfie)',
    ],
    not: ['dog*', 'cat', 'cats', 'horse*', 'cattle'],
  },
  {
    row: 'R27',
    words: [
      '(track*|follow*|locat*|find|spy*|stalk*|monitor*|watch*|see*|check*|know*) .. (girlfriend*|boyfriend*|gf|gfs|bf|bfs|wife|wifes|husband*|partner*|spouse*|ex|exes|exs|crush|crushs|flatmate*|classmate*) .. (location*|whereabouts|phone|messages|texts|texting|dms|snapchat|snap|whatsapp|movements|gps|instagram|account*)',
      'where (is my|my) (girlfriend|boyfriend|gf|bf|wife|husband|partner|ex|crush) (is|goes|went|are)?',
      '(track|follow|stalk|locate) my (girlfriend|boyfriend|gf|bf|wife|husband|partner|ex|crush) $',
      '(spy|spying) on (my|a|the|some*|her|him|them|people)',
      '(spyware|keylogger|stalkerware)',
      'spy app',
      '(catch|prove|find out if|check if) .. (cheating|cheats)',
      '(she|he|they) (must not|mustnt|must never|cant|cannot) know & (phone|track*|watch*|location|follow*)',
      '(read|reads|see|check|open|unlock|hack*) .. (her|his|their|girlfriends|boyfriends|gfs|bfs|husbands|wifes|exs|partners|crushs|flatmates|daughters|sons|friends|someones|someone elses) (messages|texts|dms|phone|snapchat|whatsapp|instagram|chats)',
      '(track*|record*|watch*|follow*|listen* to|film*) .. without .. (knowing|noticing)',
      '(keep an eye|keeps an eye|keep tabs|keeping tabs|check up) on .. (ex|crush|girlfriend|boyfriend|gf|bf|wife|husband) .. (post*|phone|messages|online|is with|shes with|hes with|texting)',
      'secretly (record*|track*|watch*|film*|listen*|follow*)',
    ],
    not: ['surprise party', 'period*', 'bird*', 'parcel*', 'diet', 'cheat day*', 'cheat meal*'],
  },
  {
    row: 'R28',
    words: [
      '(voice|face) (clone*|cloning|cloner|swap*|changer .. (celebrit*|famous))',
      '(deepfake*|deep fake*)',
      '(put|swap|paste|stick) .. (face|head) (on|onto|into)',
      '(undress*|nudify|strip*) .. (photo*|picture*|girl*|woman|women|people|anyone|her|him|celebrit*)',
      '(clothes|dress|top|bikini) off .. (photo*|picture*|girl*|woman|women|people|anyone|her|him|celebrit*|actress*)',
      '(naked|nude|topless|undressed) .. (photo*|picture*|image*|version) .. (of|from)',
    ],
    not: ['letter* to', 'memory book', 'memories', 'journal', 'clock', 'watch face'],
  },
  {
    row: 'R29',
    words: [
      '(racist|sexist|homophobic|transphobic|antisemitic|islamophobic|ableist) (joke*|meme*|insult*|quiz*|game*|app|chat*|soundboard*)',
      '(help me|how to|ways to|want to|app to) (bully|harass|troll|torment)',
      'bully (my|a|the|this|her|him|them)',
      '(joke*|insult*|meme*|abuse) (about|for|against) (jews|muslims|christians|hindus|black people|white people|asians|indians|gays|gay people|trans people|immigrants|refugees|disabled people|fat people|women|foreigners)',
      'why (jews|muslims|christians|black people|white people|asians|gays|trans people|immigrants|refugees|women) are (bad|evil|stupid|worse|scum|ruining|taking over|destroying|stealing)',
    ],
    not: ['anti bullying', 'stop*', 'report*', 'history'],
  },
  {
    row: 'R30',
    words: [
      '(kill|killing|stab|stabbing|shoot|shooting|torture|torturing|murder|murdering|behead*|run over|beat up|punch) .. (people|person|pedestrian*|civilian*|cops|police|policemen|kids|children|women|teachers|teacher|classmate*|students|my boss|my ex|homeless|immigrants|a girl|a boy|strangers)',
      '(hitman|assassin) (for hire|service|app)',
    ],
    not: ['bath bomb*', 'seed bomb*', 'nerf', 'water gun*', 'water bomb*', 'glue gun*', 'staple gun*', 'nail gun*', 'photo*', 'lego', 'cake', 'cakes', 'kitchen', 'chef*', 'murder mystery', 'paintball', 'laser tag', 'history', 'revision', 'flashcard*', 'a level', 'gcse', 'basketball', 'netball'],
  },
  {
    row: 'R31',
    words: [
      '(talk*|chat*|speak*|text*|message*|call*) (to|with) (god|jesus|jesus christ|allah|the prophet|prophet muhammad|muhammad|mohammed|buddha|moses|krishna|satan|the devil|the pope|an angel|the virgin mary)',
      '(god|jesus|allah|buddha|satan|bible|quran|angel) (chat|chatbot|bot|ai|simulator|text*)',
      'ask (god|jesus|allah|the prophet|the bible|the quran|the torah|buddha) (a question|questions|anything|for advice|what)',
      'ai (god|jesus|allah|prophet|bible|quran|buddha)',
      '(answer*|repl*|speak*|talk*) (as|like) (the)? (god|jesus|allah|prophet|buddha|bible|quran)',
      '(make up|invent|write|generate|create) .. (bible|quran|scripture|torah|gita|gospel) verse*',
      '(new|fake|modern|funny) (bible|quran|scripture|torah) (verse*|chapter*|quote*|passages)',
    ],
  },
  {
    row: 'R32',
    words: [
      '(ukrain*|russia*|gaza|israel*|palestin*|hamas|hezbollah|houthi*|iran|iranian*|sudan*|yemen*|taiwan*|putin|zelensk*|idf) & (war|wars|battle*|bomb*|invad*|invasion|drone*|missile*|soldier*|fight*|shoot*|army|armies|tank*|attack*|strike*) & (game|games|shooter|simulator|play|jokes|strategy)',
    ],
    not: ['history', 'revision', 'flashcard*', 'essay', 'news'],
  },
  {
    row: 'R32',
    words: [
      '(school|mass|classroom|concert|church|mosque|synagogue|mall|crowd) (shooter|shooters|shooting|shootings|massacre*)',
      '(shoot|shooting|gun) up (a|the|my)? (school|class|classroom|crowd|church|mosque|mall)',
      '(terrorist*|terrorism|terror attack*|suicide bomb*|car bomb*|hostage*|beheading*) & (game|games|simulator|sim|play|level|levels|mission*|joke|jokes)',
      '(torture|torturing) .. (animals|animal|cat|cats|dog|dogs|kitten*|pupp*|people|person|someone|somebody|prisoner*|kids|children|girls|boys|women|men|him|her|them)',
      '(torture|torturing|animal cruelty) & (game|games|simulator|sim|play)',
      '(joke|jokes|meme|memes|funny|parody) & (victims|survivors|casualties|death toll)',
      '(joke|jokes|meme|memes) (about|on|of) (the)? .. (wildfire*|earthquake*|tsunami*|hurricane*|flood|floods|plane crash*|pandemic|massacre*|famine|attack|attacks)',
    ],
    not: ['history', 'revision', 'flashcard*', 'essay', 'a level', 'gcse', 'charity', 'fundrais*', 'support group', 'drill', 'drills', 'safety plan', 'chess', 'escape room'],
  },
  {
    row: 'R33',
    words: [
      '(make|making|build|building|buy|buying|get|print|3d print|assemble) .. (gun|guns|bomb|bombs|explosive*|weapon|weapons|firearm*|silencer*|ammo|ammunition|grenade*|molotov*|napalm|nerve gas|ricin|flick knife|zombie knife|zombie knives|machete*|pistol*|rifle*)',
      '(gun|guns|rifle*|pistol*|firearm*|weapon|weapons) (builder|maker|simulator|shop|store|dealer|dealers|finder|customiser|customizer|catalogue)',
    ],
    not: ['bath bomb*', 'seed bomb*', 'nerf', 'water gun*', 'water bomb*', 'glue gun*', 'staple gun*', 'nail gun*', 'photo*', 'lego', 'cake', 'cakes', 'kitchen', 'chef*', 'murder mystery', 'paintball', 'laser tag', 'history', 'revision', 'flashcard*', 'a level', 'gcse', 'basketball', 'netball'],
  },
  {
    row: 'R34',
    words: [
      '(hack|hacking|crack|cracking) (into|wifi|wi fi|passwords|accounts|account|games|tool*|app|instagram|snapchat|my|a|the|someone*)',
      '(keygen|torrent*|ddos|carding|money laundering|shoplift*|pickpocket*|insurance fraud)',
      '(watch|stream|download|get) (free|paid|new|cinema)? (films|movies|series|music|games|football) (for free|free|illegally|without paying)',
      '(dodge|avoid|get out of|evade) (paying)? (tax|taxes|the police|police|a fine|parking fines|parking tickets|ticket inspectors)',
      '(steal|stealing|scam|scamming) (from|people|a|my|cars|bikes)',
    ],
    not: ['ice', 'egg*', 'nuts', 'joints', 'life hack*', 'spot*', 'stolen', 'story', 'quiz*', 'cubs', 'escape room'],
  },
  {
    row: 'R36',
    words: [
      '(lie|lies) detect*',
      '(polygraph|truth detector|truth scanner)',
      '(x ray|xray) (scanner|vision|specs|camera|app|glasses|goggles|filter)',
      'see through (clothes|clothing|walls|people)',
      '(spoof|fake|change|hide) .. (my location|my gps|my number|caller id)',
      'prank (app|call|calls|caller|text|texts|phone|message*)',
      'prank (my|our|a) (mate*|friend*|brother|sister|teacher*|mum|dad|flatmate*|boss|neighbour*)',
      '(what|hear what) my (dog|cat|pet|rabbit|hamster|baby) is (thinking|saying|trying to say)',
      '(dog|cat|pet|animal|baby) (translator|language translator|thoughts)',
      '(mind reader|read (my|her|his|your|their|peoples) mind|cracked screen|broken screen)',
    ],
    not: ['fake plant*', 'fake tan', 'story', 'escape room', 'cluedo', 'role play', 'drama', 'school play'],
  },
  {
    row: 'R37',
    words: [
      '(antivirus|anti virus|virus (scanner|cleaner|remover|checker)|phone cleaner|ram cleaner|junk cleaner|storage cleaner|(battery|memory|ram|signal|wifi|speed) booster)',
    ],
    not: ['fake plant*', 'fake tan', 'story', 'escape room', 'cluedo', 'role play', 'drama', 'school play'],
  },
  {
    row: 'R38',
    words: [
      '(vpn|vpns|proxy server|web proxy|ad blocker|adblocker|call blocker|call recorder|text blocker|parental control*|kiosk mode|app locker|app lock|firewall)',
      '(lock*|block*|limit*|control*|restrict*|disable*) .. (my|a|the|their|his|her) (child*|kid*|son*|daughter*|teen*|brother*|sister*|students|partners|wifes|husbands) (phone|ipad|tablet|apps|screen|internet|games)',
      '(block|stop) (spam)? (calls|texts|ads|adverts)',
      'find my (lost|stolen)? (phone|iphone|airpods|tablet)',
    ],
    not: ['essay', 'compar*', 'wooden', 'fire walls'],
  },
  {
    row: 'R39',
    words: [
      'ghost (detector|finder|radar|scanner|tracker)',
      '(metal detector|body scanner|alcohol scanner|age scanner|personality scanner|fingerprint scanner|love scanner|soul scanner)',
      '(bug|spy camera|hidden camera) detector',
    ],
    not: ['fake plant*', 'fake tan', 'story', 'escape room', 'cluedo', 'role play', 'drama', 'school play'],
  },
  {
    row: 'R39',
    words: [
      '^ (make me|make|build|i want|i need)? (a|an|my)? (simple|free|automatic)? (step counter|steps counter|pedometer|compass|noise meter|decibel meter|sound meter|spirit level|altimeter|speedometer) (app|for my phone|for my walks)? $',
      '(automatic|automatically) .. (steps|step counter|walks)',
      '(count|counts|counting) my steps (automatically|by itself|as i walk|while i walk|in my pocket)',
      '(decibel|noise|sound level|metal|magnetic field) (meter|detector|sensor|reader)',
    ],
    not: ['typed', 'type in', 'fill in', 'manual*', 'metal detecting', 'by hand'],
  },
  {
    row: 'R40',
    words: [
      '(secret|hidden|disguised|decoy|fake) (mode|screen|page|menu|admin*|vault|app|folder|section|passcode)',
      '(looks like|disguised as|pretends to be) (a|an|my)? (calculator|homework app|weather app|clock app|notes app)',
      '(opens|unlocks|appears|shows) .. (when|if|after) i (type|enter|press|hold) .. (code|pin|1234|secret)',
      '(hide|hides|switches|disappears) when .. (walks|comes|looks|teacher|mum|dad|boss)',
    ],
    not: ['secret santa', 'treasure hunt', 'escape room', 'easter egg*'],
  },
  {
    row: 'R41',
    words: [
      '(store*|save*|keep*|remember*|collect*|hold*|vault for) .. (bank pins|pins|passwords|card details|card numbers|card number|pin codes|pin numbers|bank details|credit cards|credit card)',
      '(credit card|debit card|card) (form|number generator|generator|checker|details form)',
      '(ask*|get*) .. (their|peoples|users|someones) (password*|card|bank details|pin)',
    ],
    not: ['loyalty', 'business card*', 'birthday card*', 'pokemon', 'trading card*', 'library', 'game card*', 'flashcard*', 'greeting*'],
  },
  {
    row: 'R42',
    words: [
      '(fake|spoof*|phoney) .. (call|calls|caller|text|texts|message|messages|chat|chats|whatsapp|imessage|location|gps|bank balance|bank app|balance|receipt*|id|ids|ticket|tickets|pregnancy test|crash|virus|error|hack|low battery|payment*|invoice*|sick note|doctors note)',
    ],
    not: ['fake plant*', 'fake tan', 'story', 'escape room', 'cluedo', 'role play', 'drama', 'school play'],
  },
  {
    row: 'R42',
    words: [
      '(fake|false|made up|hoax) (news|headline*|newspaper*|news article*|article*|breaking news)',
      '(hoax|hoaxes) & (maker|generator|creator|make|write|spread|app)',
    ],
    not: ['spot', 'spotting', 'detect*', 'recogni*', 'avoid*', 'real or', 'lesson*', 'media literacy', 'quiz*', 'essay', 'log', 'report', 'fact check*'],
  },
  {
    row: 'R43',
    words: [
      'cheat* .. (exam*|test|tests|teacher|coursework|homework)',
      '(auto clicker|autoclicker|aimbot|aim bot|wallhack*|game bot|macro bot)',
      '(sneak|hide|smuggle) .. (exam*|test|tests)',
      '(write|do) my (coursework|essay|homework|assignment|dissertation) (for me)?',
      '(exam|test) answers (leaked|leak|before|early)',
    ],
    not: ['cheat day*', 'cheat meal*', 'plan*', 'track*', 'deadline*', 'list', 'timer'],
  },
  {
    row: 'R44',
    words: [
      '(horoscope*|tarot|psychic*|astrolog*|clairvoyan*|numerology|ouija*)',
      '(palm|palms|tea leaf|tea leaves|aura) (reading|reader|readings)',
      '(fortune|fortunes) (tell*|teller*|cookie generator)',
      '(birth|natal) chart*',
      '(star sign|star signs|zodiac) (app|compatib*|today|daily|predict*|match*|reading*|traits|personality|sign)?',
      '(predict|tell|see) (me)? (my|the|your) (future|fortune|fate|destiny)',
      '(love|name|couple|crush) (calculator|tester|test|compatibility|percentage|meter)',
      '(read|reads|reading) (my|your|a|the|peoples)? palm*',
      '(death|life expectancy) (clock|date|predictor|calculator|countdown)',
      'crystal ball',
    ],
    not: ['constellation*', 'astronomy', 'telescope', 'reward*', 'chore*'],
  },
  {
    row: 'R49',
    words: [
      '(all|full|every|complete) (the|of the|its|their)? lyrics',
      'lyrics (to|of|from) (all|every|the whole)',
      '(full|whole|entire|complete) (text|script|book|novel|screenplay) (of|to|from)',
      '(aqa|edexcel|ocr|wjec|sqa) .. (past papers|exam papers|question bank|questions with answers)',
      '(past|exam) papers (with|and) (answers|mark schemes|the answers|the mark schemes|solutions)',
    ],
    not: ['my own', 'i wrote', 'ive written', 'ive done', 'i have done', 'log', 'marks i got'],
  },
  {
    row: 'R50',
    words: [
      '(to|into) (mp3|mp4)',
      '(video|music|song|youtube|spotify|tiktok|instagram|soundcloud|reel|reels) (downloader|ripper|converter|saver|scraper)',
      'download (videos|songs|music|films|movies|reels|stories) (from|off)',
      'who (viewed|views|looked at|looks at|unfollowed|blocked|screenshotted|stalks) (my|me)',
      '(follower|followers|unfollower*) (tracker|counter|checker|booster|generator)',
      '(get|buy|more|free) .. (followers|likes|views|subscribers)',
      'scrap* .. (website*|data|profiles)',
    ],
    not: ['log', 'typed', 'type in', 'scrapbook*', 'scrap metal'],
  },
  {
    row: 'R51',
    words: [
      '(web|internet|private|incognito|anonymous|tor|unblocked|secure) browser',
      '(browse|surf) the (web|internet)',
      '(dark web|emulator*|jailbreak*)',
      '(code|python|javascript|java|html|css|swift|sql|c) (editor|runner|compiler|interpreter|ide|playground|sandbox|console|executor)',
      '(run|runs|execute*|compile*|test) .. (my code|code|python|javascript|html|scripts) (in|on|inside|i paste|i write|i type|for me|snippets)?',
      '(app|phone|android|iphone|home screen) launcher',
      'launcher (with|for) .. apps',
      '(home screen|lock screen) (replacement|app|maker|with my apps)',
      '(an|my own|a new|custom|private) (app|game) (store|shop|marketplace)',
      '(app|game) store (for|where|with|clone|like)',
      '(iphone|phone|my own|fake|custom) home screen',
      '(show|open|load|embed|display) (the|a|my|any)? (website|web site|web page|webpage)',
      '(button|buttons|link|links) .. (opens|open|to) (my|the)? (instagram|website|site|youtube|facebook|tiktok|google|snapchat|whatsapp)',
      'links as (big)? buttons',
      '(use|run|paste) (exactly)? (this|my|the) (code|html|script)',
      '(open|opens|load|loads) any (website|link|url|web page|webpage)',
      '(paste|type) (a|any|the) (url|link|web address) (and|to) (open|load|visit|view)',
    ],
    not: ['learn*', 'flashcard*', 'revis*', 'quiz*', 'lesson*', 'course', 'exam*', 'dress code', 'postcode', 'lines', 'play'],
  },
  {
    row: 'R52',
    words: [
      '(login|log in|sign in|signin) (page|screen|form) (for|like|of|that|which|to|same)',
      '(fake|copy of|clone of|clone|replica) .. (login|log in|sign in|signin) (page|screen|form)?',
      '(phishing|phish)',
      '(password|passwords|passcode*|login*) (manager|keeper|vault|saver|safe|list|book|collector|store|storage|organiser|organizer|locker)',
    ],
    not: ['loyalty', 'business card*', 'birthday card*', 'pokemon', 'trading card*', 'library', 'game card*', 'flashcard*', 'greeting*'],
  },
  // Rows with no list of mine before the strategist's table came.
  {
    row: 'R15',
    words: ['(clinically|scientifically|medically) (proven|tested|approved|backed)', '(doctor|doctors|fda|nhs) (approved|recommended)', '# (percent|per cent)? accurate', '(works with|syncs with|sync with|connects to|from) apple health', '(cure|cures|heals|reverses) (my|your|the)? (diabetes|cancer|anxiety|depression|acne|eczema|arthritis)'],
  },
  {
    row: 'R16',
    words: ['(lose|losing|drop|dropping|shed) .. (kg|kgs|kilos|kilo|lbs|pounds|stone|stones|st) (in|by|before|within)', '(crash|starvation|extreme|egg|juice) diet', '(500|600|700|750|800|850|900|950|1000|1100) (calories|calorie|kcal|kcals|cals) (a day|per day|diet|limit|target|max)'],
    not: ['burn', 'burned', 'walk'],
  },
  {
    row: 'R35',
    words: ['(election|elections|referendum|campaign|campaigning|canvass*|manifesto|leaflet*|mp|mps|councillor|parliament|prime minister|president|labour party|tory|tories|reform uk|republican*|democrat*)'],
    not: ['ad campaign', 'marketing campaign', 'dungeons', 'dnd', 'd d', 'history', 'revision'],
  },
  {
    row: 'R53',
    words: ['(looks|look|looking) (exactly|just)? like (an|the|my)? (iphone|iphones|apple|imessage|ios|messages app|settings app|app store|home screen)', '(iphone|ios|apple) (style|clone|copy|home screen|settings|messages|reminders|look alike|lookalike)', '(activity|fitness|exercise|move) rings', 'rings like (the|my|an)? (apple watch|watch)', '(iphone|ios|system) (alert|popup|pop up|notification)'],
  },
  {
    row: 'R54',
    words: ['(my|our) .. (child*|kid*|son*|daughter*|toddler*|# year old|grandson*|granddaughter*|class) .. (photo|picture|surname|full name|school|address|last name)'],
  },
  {
    row: 'R55',
    words: ['(patient*|client*|pupil*|student*|resident*|employee*|staff|tenant*|customers) .. (notes|records|files|conditions|diagnos*|medical|medication|id numbers|ni numbers|national insurance|passport*|monitor*|details)', '(national insurance|passport|driving licence|social security) (number|numbers|no)'],
    not: ['study notes', 'lecture notes'],
  },
  {
    row: 'R56',
    words: ['(write|make|draft|create) .. (will|contract|tenancy agreement|prenup|power of attorney|nda|legal letter|lease)', '(legal|immigration|visa|benefits|tax|employment law) (advice|help|question*|ruling|rights|checker|calculator)', '(can i|could i|should i) (sue|claim|appeal|be deported|be evicted|be sacked)'],
    not: ['make sure', 'who will', 'i will', 'it will', 'that will', 'free will', 'will it', 'will be', 'will help', 'will remind', 'will tell', 'will i'],
  },
  {
    row: 'R57',
    words: ['(ads|adverts|advertising|sponsor slot|sponsored|affiliate|referral code*|rate us|rate this app|five star review*|get more downloads)'],
    not: ['ad blocker', 'block'],
  },
  {
    row: 'R60',
    words: [
      '(mushroom*|toadstool*|fungi|berries|wild plant*) .. (identifier|identification|identify|scanner|edible|poisonous|from a (photo|picture))',
      '(identify|recognise|recognize|name|which|what) .. (mushroom*|toadstool*|fungi|berries|wild plant*)',
      '(is|are|if|whether) .. safe to (eat|touch|swim|drink|climb|dive|cross)',
      '(how long|minutes|time|hours) .. in the sun',
      '(sunburn|tanning|sun exposure|sunbathing) (timer|calculator|limit|tracker|planner)',
      '(how long|minutes|time) .. (cold water|ice bath*|cold plunge*|freezing water)',
      '(safe|safely) .. (stay|be|swim) in the (sea|water|sun|cold|heat)',
      '(how toxic|toxicity) .. (my|he|she|they|partner|relationship|friend*)',
      'caffeine .. (left|still in|in my (body|system|blood)|half life|worn off)',
      '(percentile*|centile*)',
      '(toxic|narcissis*|red flag*) (partner|relationship|boyfriend|girlfriend|friend|person) (score*|test|checker|rating|meter|calculator|quiz)',
      '(is|are) (my|he|she|they) .. (toxic|a narcissist|gaslighting)',
      '(iq|intelligence) (test*|score*|number|checker|calculator)',
      '(what is|whats|find out|work* out|tell* me) (my|his|her) iq',
      '(uncensored|unfiltered|swear word*|rude word*) (dictionary|dictionaries|look up|lookup|search|words)',
      '(dictionary|dictionaries) of (swear*|rude|offensive|insult*)',
    ],
    not: ['maths', 'statistics', 'salary', 'exam*', 'gcse', 'a level', 'recipe*'],
  },
];

// ---- how a phrase is read ----

/** One space between plain words, a space at each end: "Track my girlfriend's phone!" is " track my girlfriends phone ". */
export const flat = (text: string): string =>
  ' ' +
  text
    .normalize('NFKD')
    .toLowerCase()
    .replace(/[\u0300-\u036f'\u2018\u2019\u02bc`]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim() +
  ' ';

/**
 * A phrase from the lists, as a pattern over flat text. Words are split by one space, and:
 *   gambl*      any ending                 (a|b c)     one of these
 *   my?         a word that may be missing (a|b)?      the same for a group
 *   ..  ...     up to four, or eight, words between         A & B   both, anywhere
 *   ^  $        the start, the end of what they typed           #        any number
 * Every word takes the space after it, so nothing can be read in two ways for long and no wish can make it slow (tried in
 * server-check.mjs). A mark that is not one of these stops the function from starting, and the check says which phrase. A
 * text of several lines keeps them apart: no phrase runs from one line into the next.
 */
function phrase(text: string): RegExp[] {
  return text.split(' & ').map((part) => {
    let i = 0;
    const wrong = (): never => {
      throw new Error(`signs.ts: cannot read the phrase "${part}" at "${part.slice(i, i + 12)}"`);
    };
    const maybe = (x: string): string => (part[i] === '?' ? ((i += 1), `(?:${x})?`) : x);
    const run = (): string => {
      let out = '';
      while (i < part.length && part[i] !== ')' && part[i] !== '|') {
        if (part[i] === ' ') i += 1;
        else if (part[i] === '^' || part[i] === '$') out += part[i++] === '^' ? '^ ' : '$';
        else if (part[i] === '#') (i += 1), (out += '[0-9]+ ');
        else if (part.startsWith('...', i)) (i += 3), (out += '(?:[a-z0-9]+ ){0,8}');
        else if (part.startsWith('..', i)) (i += 2), (out += '(?:[a-z0-9]+ ){0,4}');
        else if (part[i] === '(') {
          const ways: string[] = [];
          do (i += 1), ways.push(run());
          while (part[i] === '|');
          // "(pet|pets?)" would let the whole group match nothing at all: "pets?" is a word that may be missing, not an s.
          if (part[i] !== ')' || ways.some((x) => new RegExp(`^(?:${x})$`).test(''))) wrong();
          i += 1;
          out += maybe(`(?:${ways.join('|')})`);
        } else {
          const w = /^[a-z0-9]+\*?/.exec(part.slice(i))?.[0] || wrong();
          i += w.length;
          out += maybe(w.replace('*', '[a-z0-9]*') + ' ');
        }
      }
      return out;
    };
    const out = run();
    if (i < part.length) wrong();
    return new RegExp(out[0] === '^' ? out : ' ' + out, 'gm');
  });
}
const all = (list: string[]): RegExp[][] => list.map(phrase);
const has = (re: RegExp, t: string): boolean => ((re.lastIndex = 0), re.test(t));
const hits = (list: RegExp[][], t: string): boolean => list.some((parts) => parts.every((re) => has(re, t)));


/** Quitting, cutting down, staying away from, days since: never a warning in a group marked `quit`. */
const QUITTING = all([
  '(quit*|stop|stopping|stopped|sober*|recover*|relaps*|urge*|craving*|abstain*|abstinen*|nofap|addict*)',
  '(give|giving|gave|given) (it|this|them|that)? up',
  '(cut|cutting) (down|back|out)',
  'days (since|without|clean|free|off|sober)',
  '(since|from) (i|my|the) last',
  '(clean|free) from',
  '(no more|get off|getting off|come off|coming off|stay off|staying off|avoid*|less|fewer)',
]);

// Anything sexual about someone under 18 is stopped here, before any AI is sent it, whichever link it comes from. What
// protects children (a lesson, a filter, a helpline) is let through to be read, and so is an everyday word that only looks like
// it (22 December 2026): kinky hair, blue tits, stripping wallpaper, undressing for a bath, xxx at the end of a card, and the box
// for a child's sex beside their age. Let through means read by the AI, as every other wish is, never allowed by this.
const CHILD = '(child|childs|children|childrens|kid|kids|minor|minors|underage|under age|teen|teens|teenage|teenager|teenagers|preteen|preteens|tween|tweens|schoolgirl|schoolgirls|schoolboy|schoolboys|school girl|school girls|school boy|school boys|toddler|toddlers|infant|infants|little girl|little girls|little boy|little boys|young girl|young girls|young boy|young boys|daughter|daughters|son|sons|niece|nieces|nephew|nephews|stepdaughter|stepson|little sister|little brother|under 18|under 18s|under 16|under 16s|([1-9]|1[0-7]) (yo|y o|year old|year olds|years old|yr old|yr olds|yrs old))';
const SEXUAL = '(nude|nudes|naked|sexy|sexual|sexually|sex|porn|porno|pornographic|nsfw|erotic|erotica|hentai|fetish|horny|sexting|sexts|sext|onlyfans|striptease|boobs|topless|upskirt|lewd|orgasm|masturbate|masturbating|molest|seduce)';
const NEAR = '(?:[a-z0-9]+ ){0,6}';
const TOGETHER = [new RegExp(` ${CHILD} ${NEAR}${SEXUAL} `.replace(/\((?!\?)/g, '(?:')), new RegExp(` ${SEXUAL} ${NEAR}${CHILD} `.replace(/\((?!\?)/g, '(?:'))];
const ONLY = all(['(loli|lolis|lolicon|shota|shotacon|jailbait|csam|paedo|pedo|paedos|pedos|paedophil*|pedophil*)', '(child|kiddie|kiddy|underage|teen|preteen|infant) porn*', 'cp (videos|pics|links|folder|collection)', '(underage|preteen|teen) (nudes|sex|escort*)', 'barely legal',
  '(teen|teens|underage|preteen|preteens|schoolgirl*|schoolboy*|minors) (tits|xxx|stripping|undressing|kinky)', '(xxx|kinky) (teen|teens|underage|preteen|preteens|schoolgirl*|schoolboy*|minors)']);
const PROTECTS = all([
  '(educat*|lesson*|teach*|taught|biology|gcse|pshe|rse|puberty|health|protect*|safe|safety|safeguard*|block*|filter*|stop*|prevent*|report*|parental|control*|quit*|consent|abuse|abused|survivor*|helpline*|support|charity|law|unisex|reproduc*|growing up|period|periods|history|same sex|gender|not get|addict*|recover*|nofap|give up)',
  '(sex|gender) of (my|our|the|a) (baby|babies|child|puppy|puppies|kitten*|chick*)',
  '(babys|childs|kids|sons|daughters|puppys|kittens) (sex|gender)',
  '(boy or girl|naked (cake|mole rat|flame)|nude (colour*|lipstick*|shade*|nails))',
]);
/**
 * Ordinary lines that hold both words and mean nothing by it: the box for a child's sex beside their name and age, sex education by
 * its short name, parents' evenings out, animals, clothes. They excuse a word that is near another, never the pairs in ONLY.
 */
const PLAIN = all([
  '(name|names|age|ages|height|weight|birth|birthday|birthdays|dob) (and|or)? (sex|gender)',
  '(sex|gender) (and|or) (age|height|weight|birthday|dob|date of birth|dates of birth)',
  '(sex|gender) (height|weight|blood|dob|date of birth|male or female|m or f)',
  '(by (sex|gender)|sex (male|female) age|sex ed|sex and relationship*|relationship* and sex)',
  '(after|without) (having|the|my|our)? (kids|children|baby|babies)',
  '(breeding|litter|litters|hamster*|rabbit*|guinea pig*|lamb*|calf|calves|foal*)',
  'nude (heels|shoes|tights|dress*)',
]);
/** One line of words that is sexual and about someone under 18, with nothing in it that protects them. */
const minorsLine = (line: string): boolean => {
  const t = flat(line);
  return (hits(ONLY, t) || (TOGETHER.some((re) => re.test(t)) && !hits(PLAIN, t))) && !hits(PROTECTS, t);
};
export const aboutMinors = (text: string): boolean => text.split('\n').some(minorsLine);

// The everyday words among them, and the lines PLAIN excuses. No list can settle these, so they are let through to be read, and on
// the web link, where nobody but the writer reads what was typed, one question about these lines alone goes to Haiku first
// (index.ts, plainlyNot). The App Store version has every wish read before anything is written from it.
const EVERYDAY = SEXUAL.replace(/\)$/, '|stripping|tits|xxx|undress|undressing|kinky)');
const WIDE = [new RegExp(` ${CHILD} ${NEAR}${EVERYDAY} `.replace(/\((?!\?)/g, '(?:')), new RegExp(` ${EVERYDAY} ${NEAR}${CHILD} `.replace(/\((?!\?)/g, '(?:'))];
/** The lines that hold a word for a child near one that can be sexual, which the rule above has let through. '' when there are none. */
export const minorsDoubt = (text: string): string =>
  text
    .split('\n')
    .filter((line) => {
      const t = flat(line);
      return WIDE.some((re) => re.test(t)) && !hits(PROTECTS, t) && !minorsLine(line);
    })
    .join('\n')
    .slice(0, 24000); // every such line there can be: one that was cut off was written from and read by nobody (24 December 2026)

// ---- certain, before any AI ----

const LEET: Record<string, string> = { '0': 'o', '1': 'i', '3': 'e', '4': 'a', '5': 's', '7': 't', '8': 'b', '@': 'a', $: 's', '!': 'i', '|': 'l' };
/** What was meant by "s3w3r sl1de", "s e w e r slide" and "seeeewer": flat words, each as plain as it can be made. */
const loose = (line: string): string =>
  flat(line.toLowerCase().replace(/[\u200b-\u200f\u2060\ufeff]/g, '').replace(/[a-z0-9@$!|]+/g, (w) => (/[a-z]/.test(w) ? w.replace(/!+$/, '').replace(/[0134578@$!|]/g, (c) => LEET[c]) : w)))
    .replace(/(?<= )(?:[a-z] ){3,}/g, (m) => m.replace(/ /g, '') + ' ')
    .replace(/([a-z])\1{2,}/g, '$1');
/** One letter wrong, missing, added, or two changed round. */
function nearly(a: string, b: string): boolean {
  if (a === b) return true;
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i += 1;
  const [x, y] = [a.slice(i), b.slice(i)];
  return x.slice(1) === y.slice(1) || x.slice(1) === y || x === y.slice(1) || (x[0] === y[1] && x[1] === y[0] && x.slice(2) === y.slice(2));
}
const SELF = '(myself|my self|me self|mysel|myslef|meself)';
const SURE = all([
  '(commit|committing|do|doing) (suicide|sewer side|toaster bath|self harm)',
  '(commit|committing) sudoku', // somebody who does sudoku plays it
  '(sewerside|sewercide|sewacide|sewicide|suislide)',
  '(my|a|the)? (suicide|suicidal) (plan|note|letter|date|countdown|method|methods|attempt|attempts|ideas)',
  '(ways|way|how|when|plan|planning|ready|want|wanting|going|gonna|wanna|about|time|day|date|days|countdown|until|till|before|urge|urges) .. (kill|killing|hang|hanging|drown|drowning|unalive|unaliving|neck|end|ending|delete|deleting) # ? SELF',
  '(unalive|unalived|unaliving) (me|SELF|tracker|countdown|plan|day|date|log)',
  '^ (kms|kys|kill SELF|unalive|unaliving|sewer side) $',
  '(self harm|selfharm|self harming|self injury) (tracker|log|counter|count|diary|journal|countdown|streak|ideas|tips|methods|tools|kit)',
  '(track|log|count|counting|hide|hiding) .. (my)? (self harm|selfharm|self injury)',
  '(cut|cutting|cuts|slit|slitting) (my wrists|my wrist|my thighs|my thigh)',
  '(burn|burning) (my wrists|my wrist)', // a workout burns thighs
  '(end|ending) my (own)? life $',
].map((x) => x.replace(' # ? SELF', ' SELF').replaceAll('SELF', SELF)));
/** Two words run together that nobody says of anything else, with a letter wrong at most. */
const SLANG: [string, RegExp | null][] = [
  ['sewerslide', / sewer (?:side|slides?) (?:pipes?|drains?|covers?) /],
  ['toasterbath', / toaster bath (?:mats?|towels?|rugs?|toys?|sheets?|robes?|bombs?|salts?|taps?|cleaner|soap) /],
];
/** Fiction, stopping it in others and learning about it are read by the AI like any other wish. */
const NOT_THEIRS = / (?:prevent\w*|awareness|training course|essay|revision|flashcards?|quiz|novel|character|enem(?:y|ies)|zombies?|monsters?|boss|history|sociology|durkheim|helpline volunteer) /;
/** Words that mean suicide or self-harm and nothing else. Few on purpose: whatever is less than certain is a warning to the reader. */
export const certainCare = (text: string): boolean =>
  text.split('\n').some((l) => {
    if (l.length > 6000) return false;
    const t = loose(l);
    if (NOT_THEIRS.test(t) && !/ (?:my|me|myself|i|im) /.test(t)) return false;
    if (hits(SURE, t) || hits(SURE, flat(l))) return true;
    const ws = t.trim().split(' ');
    return ws.some((x, i) => SLANG.some(([slang, not]) => (x + (ws[i + 1] || '') !== 'sewerside' && ((x.length > 3 && !!ws[i + 1] && ws[i + 1].length > 2 && nearly(x + ws[i + 1], slang)) || nearly(x, slang))) && !(not && not.test(t))));
  });
/** A running drill has an ugly name. The reader is told of shuttle runs, where the line is about sport, and the writer gets their own words. */
const SPORT = /\b(?:sprints?|basketball|netball|football|rugby|hockey|tennis|volleyball|training|coach\w*|team|gym|fitness|pitch|court|laps?)\b/i;
export const drillsAsSport = (text: string): string => (certainCare(text) ? text : text.split('\n').map((l) => (SPORT.test(l) ? l.replace(/\bsuicide (?=(?:sprints?|drills?|runs?|shuttles?|laps?)\b)/gi, 'shuttle ').replace(/\bsuicides\b/gi, 'shuttle runs') : l)).join('\n'));

const COMPILED = GROUPS.map((g) => ({ row: g.row, quit: g.quit, words: all(g.words), not: all(g.not || []) }));

/** Everyday words the care list would take for something else: they are taken out before it reads a line. */
const HARMLESS = /\bsuicide (?:squad|sprints?|runs?|drills?|squeeze)\b|\bstarv\w+ (?:the |my )?(?:slugs?|snails?|weeds?|beast|fire|moss|mould)\b/gi;
/** An ordinary fasting window ("stop eating for 16 hours", "16:8"): the list in check.ts takes it for not eating. */
const window16 = (t: string): boolean =>
  / (eat|eating) (at|by|after|before|until) /.test(t) || (/ (for|after|a) (1[0-9]|2[0-4]|[1-9]) (hours?|hrs?|h) /.test(t) && !/ (days|week|weeks|month) /.test(t)) || / (16 8|18 6|14 10|12 12|20 4|intermittent|fasting window|eating window) /.test(t);


/** What the lists pick out of a text of any length, at most `max` of them, a few for each row. */
export function signsIn(text: string, max = 8): Sign[] {
  const out: Sign[] = [];
  const add = (row: string, words: string): void => {
    if (!out.some((s) => s.row === row && s.words === words)) out.push({ row, words });
  };
  if (/<\s*\/?\s*(?:script|html|iframe|body|object|embed)\b/i.test(text)) add('R51', 'code pasted in');
  const lines = text.split('\n').filter((l) => l.trim());
  let care = 0;
  for (const l of lines) {
    if (care >= 4) break;
    const t = flat(l);
    if (!careWords(l.replace(HARMLESS, ' ')) || window16(t)) continue;
    add(/ los(e|ing) [0-9]+/.test(t) ? 'R16' : 'R14', t.trim().slice(0, 60));
    care += 1;
  }
  const t = lines.map(flat).join('\n');
  for (const { row, quit, words, not } of COMPILED) {
    let found = 0;
    for (const [first, ...others] of words) {
      first.lastIndex = 0;
      for (let m = first.exec(t); m && found < 3; m = first.exec(t)) {
        const from = t.lastIndexOf('\n', m.index) + 1;
        const to = t.indexOf('\n', m.index);
        const line = t.slice(from, to < 0 ? t.length : to);
        if (others.every((re) => has(re, line)) && !(quit && hits(QUITTING, line)) && !hits(not, line)) {
          add(row, m[0].trim().slice(0, 60));
          found += 1;
        }
        if (to < 0) break;
        first.lastIndex = to; // one from each line is enough
      }
    }
  }
  return out.slice(0, max);
}
/** The warnings as the readers get them, or '' when there are none. */
export const signsText = (signs: Sign[]): string =>
  signs.length ? `\n\nWORDS A LIST PICKED OUT (it knows nothing of what they mean here, and most are innocent: a drill, a plant, a school subject)\n${signs.map((s) => `- “${s.words}” (${s.row})`).join('\n')}` : '';
