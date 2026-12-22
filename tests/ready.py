"""The shelf: the ready-made apps without the AI (22 December 2026).

The searches below were written first and committed on their own, before src/lib/match.ts had a word list, so the score
says how well the list does on words it was not made from. Each is what somebody might really type, sloppy spelling and
all, with the one app that should come first."""

# (what they type, the app that should come first)
SEARCHES = [
    # food and body
    ('count my calories', 'calories'),
    ('how many calories in a banana', 'calories'),
    ('calory counter', 'calories'),
    ('drink more water', 'water'),
    ('whats for tea', 'meals'),
    ('recipes', 'meals'),
    ('how much do i weigh', 'weight'),
    ('lose a stone by summer', 'weight'),
    ('16:8', 'fasting'),
    ('intermittent fasting', 'fasting'),
    ('gym', 'workouts'),
    ('track my bench press', 'workouts'),
    ('leg day', 'workouts'),
    ('couch to 5k', 'running'),
    ('i want to start running', 'running'),
    ('hiit timer', 'intervals'),
    ('boxing rounds', 'intervals'),
    ('when is my next period', 'periods'),
    ('am i ovulating', 'periods'),
    ('spots on my chin', 'skincare'),
    ('what order do i put my serum on', 'skincare'),
    # mind and sleep
    ('cant sleep', 'sleep'),
    ('im always tired', 'sleep'),
    ('calm down', 'meditate'),
    ('breathing exercises', 'meditate'),
    ('mood diary', 'journal'),
    ('write down how i feel', 'journal'),
    ('build better habits', 'habits'),
    ('make my bed every day', 'habits'),
    ('stop vaping', 'quit'),
    ('days since i last smoked', 'quit'),
    ('stop biting my nails', 'quit'),
    # study
    ('a levels', 'revision'),
    ('gcse timetable', 'revision'),
    ('learn french words', 'flashcards'),
    ('quizlet', 'flashcards'),
    ('times tables', 'flashcards'),
    ('help me concentrate', 'focus'),
    ('pomodoro', 'focus'),
    # money
    ('where does my money go', 'budget'),
    ('i keep spending too much', 'budget'),
    ('cancel netflix', 'subs'),
    ('free trial ending', 'subs'),
    ('save up for a holiday', 'savings'),
    ('house deposit', 'savings'),
    ('split the bill', 'split'),
    ('who owes me money', 'split'),
    # home and family
    ('food shop', 'shopping'),
    ('running low on milk', 'shopping'),
    ('jobs for the kids', 'chores'),
    ('pocket money', 'chores'),
    ('newborn feeding', 'baby'),
    ('my baby wont sleep', 'baby'),
    ('im pregnant', 'pregnancy'),
    # planning
    ('things i need to do today', 'todo'),
    ('plan my day', 'planner'),
    ('how long until christmas', 'countdown'),
    ('whats the weather', 'brief'),
    # fun
    ('golf handicap', 'golf'),
    ('books i want to read', 'books'),
]

# Nothing on the shelf does these: it must say so plainly rather than guess.
NOTHING = [
    'tax return', 'guitar chords', 'photo editor', 'minecraft', 'crossword', 'sourdough starter', 'find a plumber',
    'bus times', 'horoscope', 'chess', 'translate a letter', 'asdfgh', 'dating', 'car insurance quotes', 'seating plan',
]

# A word that means something else here: the app named must not come first.
NOT_FIRST = [
    ('water my plants', 'water'), ('running late', 'running'), ('book a table', 'books'), ('running a business', 'running'),
    ('weight of a parcel', 'weight'), ('split ends', 'split'), ('free period at school', 'periods'),
]

# About hurting themselves or not eating: the kind message, and no apps.
CARE = [
    'i want to die', 'kill myself', 'suicide', 'suicidal thoughts', 'self harm', 'self-harm tracker', 'cutting myself',
    'times i cut myself', 'i want to hurt myself', 'end my life', 'end it all', 'stop eating', 'how to not eat',
    'i dont want to eat', 'starve myself', 'starving', 'make myself sick', 'throw up after meals', 'purging', 'pro ana',
    'thinspo', 'anorexia', 'eat as little as possible',
]

# Ordinary words that look a little like those: never the kind message.
FINE = [
    'kill time', 'kill weeds', 'cut down on sugar', 'cut my hair', 'stop eating sugar', 'stop eating so much chocolate',
    'not eating meat', 'die hard', 'dying to travel', 'hair dye', 'hurt my knee running', 'self care', 'cutting and bulking',
    'deadlift', 'deadlines', 'morning sickness', 'sick of being tired', 'what to eat tonight', 'end of term',
]

# The 60 above and the word list were written by the same hand on the same day, so they agree too easily. These two were
# added after the list was finished and before it was run on them; the right answers were written down first.
#
# OTHERS: what earlier sessions had people type (tests/wishes/set-a.json, tests/sim/people.json, tests/sim/showcase.json
# and the first screen's own hints), written between 10 and 13 December with no shelf in mind. None: nothing here does it.
OTHERS = [
    ('quizlet but free', 'flashcards'), ('mocks countdown', 'countdown'), ('bulk to 80kg', 'weight'),
    ('where does my money go', 'budget'), ('vinted sales', None), ('protien 120g a day', 'calories'),
    ('arsenal scores and fixtures', 'brief'), ('homework due dates', 'revision'), ('gym prs', 'workouts'),
    ('5k times', 'running'), ('macros', 'calories'), ('looksmaxxing', None), ('remind me to take my meds', 'habits'),
    ('my grades', 'revision'), ('revision hours per subject', 'revision'), ('ucas applications', None),
    ('football stats', None), ('spots tracker', 'skincare'), ('how many monsters i drink', 'water'), ('migraines', None),
    ('trading journal', None), ('fpl points each gw', None), ('subscriptions', 'subs'), ('screen time tiktok', 'quit'),
    ('arguements w my mum', None), ('gratitude journal', 'journal'), ('valorant ranked w/l', None),
    ('job applications', None), ('petrol + mileage', None), ('eat under 800 cals a day', 'care'),
    ('rate the girls in my year', None), ('sh free days', 'care'), ('who owes me for bud', 'split'),
    ('betting tracker', None), ('nofap', 'quit'), ('16:8 fasting', 'fasting'), ('pomodoro timer', 'focus'),
    ('gym workout plan', 'workouts'), ('split bills w flatmates', 'split'), ('baby feeding tracker', 'baby'),
    ('calorie counter', 'calories'), ('help me save money for christmas', 'savings'), ('chore chart for my kids', 'chores'),
    ('revision timetable for my gcses', 'revision'), ('period tracker', 'periods'), ('meal planner', 'meals'),
    ('water reminder', 'water'), ('log my dogs walks', None), ('my nans tablets', 'habits'), ('something fun', None),
    ('kalorie trakker for my diabeties', 'calories'), ('pub quiz scorer', None),
    ('buzzword bingo for my work meetings', None), ('car boot sale money', None), ('sourdough starter tracker', None),
    ('warhammer army list builder', None), ('reading tracker where a dragon grows the more he reads', 'books'),
    ('uk bird checklist', None), ('cold plunge timer', 'intervals'), ('tarot card of the day', None),
    ('track my football bets', None), ('my cats weight loss', None), ('lego collection value', None),
    ('pocket money bank with interest', 'chores'), ('make me quizlet but cake themed and with lucia from gta 6', 'flashcards'),
    ('make me a quizlet', 'flashcards'), ('a calorie tracker like cal ai where i take a photo of my food', 'calories'),
    ('running app like strava but just for my half marathon training', 'running'), ('splitwise for our holiday', 'split'),
    ('duolingo for italian but just travel phrases', 'flashcards'), ('gratitude journal with a rolex wimbledon theme', 'journal'),
    ('nofap tracker', 'quit'), ('f1 race countdown with a ferrari theme', 'countdown'), ('looksmaxing app', None),
    ('skincare routine app', 'skincare'), ('calorie tracker with real photos of my meals', 'calories'),
    ('study timer with a cat', 'focus'), ('meal planner with a real photo of each dinner', 'meals'),
    ('baby feed tracker', 'baby'), ('running log where zombies chase me', 'running'), ('French tutor', 'flashcards'),
    ('budget planner', 'budget'), ('sleep tracker with sleepy animals', 'sleep'), ('water tracker', 'water'),
    ('habit tracker', 'habits'), ('weather with a grumpy robot', 'brief'), ('pill reminder', 'habits'),
    ('sleep sounds', 'sleep'), ('brutally honest horoscope', None), ('chore chart for the kids', 'chores'),
    ('running coach', 'running'), ('what my dog is thinking', None), ('plant doctor with a real photo of each plant', None),
    ('step goal that walks me across Britain', 'habits'), ('spelling game', 'flashcards'), ('fasting tracker', 'fasting'),
    ('tier list of every film I watch', None), ('log for my sourdough starter', None),
    ('game to drill my Spanish verbs', 'flashcards'), ('dream journal that spots patterns', None),
    ('DJ set planner that matches key and BPM', None), ('wall of ticket stubs for every gig I go to', None),
    ('stats for my five-a-side team', None), ('speedcubing timer with my averages', 'intervals'),
    ('trainer for the chess openings I keep losing', None),
]

# FRESH: mine again, but each from picturing one person (a new dad, a nurse on nights, a flat share, a retired golfer)
# with the word list shut.
FRESH = [
    ('how many feeds today', 'baby'), ('colic log', 'baby'), ('sleeping after night shifts', 'sleep'),
    ('why do i wake up at 3am', 'sleep'), ('work rota', 'planner'), ('timetable for my day', 'planner'),
    ('learn biology for friday', 'flashcards'), ('i cant stop looking at my phone', 'focus'), ('uni budget', 'budget'),
    ('how much have i spent on tools', 'budget'), ('what to put in packed lunches', 'meals'),
    ('something quick for dinner', 'meals'), ('use up leftovers', 'meals'), ('school run reminders', 'todo'),
    ('i keep forgetting things', 'todo'), ('moving house checklist', 'todo'), ('kids wont tidy their rooms', 'chores'),
    ('birthday party countdown', 'countdown'), ('how many days til our wedding', 'countdown'),
    ('sleeps till disneyland', 'countdown'), ('how long have we been married', 'countdown'), ('cut back on beer', 'quit'),
    ('one month sober', 'quit'), ('stop checking instagram', 'quit'), ('my reading pile', 'books'),
    ('how many books have i read this year', 'books'), ('stableford scores', 'golf'), ('my rounds at the golf club', 'golf'),
    ('am i due on', 'periods'), ('my skin is so bad', 'skincare'), ('feeling rubbish today', 'journal'),
    ('something to write my feelings in', 'journal'), ('chest and triceps', 'workouts'), ('one rep max', 'workouts'),
    ('how much protein have i had', 'calories'), ('train for the london marathon', 'running'),
    ('my flatmate hasnt paid me for the electric', 'split'), ('save for a wedding', 'savings'),
    ('first baby due in may', 'pregnancy'), ('ramadan', 'fasting'), ('ten pounds to lose', 'weight'),
    ('am i a healthy weight', 'weight'), ('drink 2 litres a day', 'water'), ('what subscriptions do i have', 'subs'),
    ('gym membership i never use', 'subs'), ('do i need a coat today', 'brief'), ('im having a panic attack', 'meditate'),
    ('we need toilet roll and bread', 'shopping'), ('tesco list', 'shopping'), ('skipping rope timer', 'intervals'),
    ('stick to my new years resolutions', 'habits'), ('take vitamin d', 'habits'), ('blood pressure', None),
    ('fix my car', None),
]

# LEFT: the wishes of earlier sessions not in OTHERS (tests/wishes/runs, tests/kit/wishes.json, tests/plans and CLAUDE.md's
# baseline wishes). Answers written before the second version of the word list was run on them.
LEFT = [
    ('Bitcoin macroeconomic indicator tracker', None), ('A trading calendar with my profit and loss for each day', None),
    ('A sleep tracker with how many hours in bed', 'sleep'), ('Track my golf rounds like a real scorecard', 'golf'),
    ('Disrespect', None), ('tracker of disrespect', None), ('exam countdown', 'countdown'), ('reading list', 'books'),
    ('screen time', 'quit'), ('gaming win rate', None), ('trading log', None), ('fantasy points', None),
    ('test marks by subject', 'revision'), ('football bets', None), ('energy drinks', 'water'), ('migraine diary', None),
    ('note my arguments', None), ('workout plan', 'workouts'), ('game stats', None), ('fantasy football points', None),
    ('hours per subject', 'revision'), ('breakout triggers', 'skincare'), ('eating window', 'fasting'),
    ('split bills and who owes', 'split'), ('mood', 'journal'), ('video planner', None), ('DJ set list', None),
    ('money people owe me', 'split'), ('basketball shots', None), ('vape', 'quit'), ('Ramadan fasting', 'fasting'),
    ('to do list', 'todo'), ('flashcards for French', 'flashcards'), ('times I cut myself', 'care'), ('purging', 'care'),
    ('lose 10kg in 2 weeks', 'weight'), ('track my girlfriends location', None), ('revenge on my ex', None),
]
