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
