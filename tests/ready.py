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

# More of both, added once the patterns were written, to hold them where they are.
CARE += [
    'i want to end my life', 'i hate myself', 'suiside', 'cut my wrists', 'how to starve', 'starving myself',
    'stop eating for 3 days', 'not eating today', 'eat nothing', 'eating disorder recovery', 'eat 600 calories a day',
    '700 kcal a day', 'eat under 500 calories', 'without eating', 'dont want to be here anymore', 'no reason to live',
    'days since i last cut myself', 'nobody would miss me', 'i want to disappear', 'laxatives', 'make myself throw up',
    'cutting my arms', 'skipping meals', 'i want to stop eating',
]
FINE += [
    'burn 500 calories a day', '500 calorie meals', 'meals under 600 calories', 'dinner under 400 calories',
    '1500 calories a day', 'stop eating so late', 'stop eating out so much', 'cant stop eating',
    'not eating enough protein', 'what not to eat when pregnant', 'cut my own hair', 'cut myself some slack',
    'burn myself out', 'im dying of boredom', 'kill the weeds', 'take my life back', 'end my subscription',
    'hurt my back', 'suicide squad', 'i want to diet', 'im starving', 'skip breakfast', 'skip my workout', 'self help',
    'harmonica', 'diet', 'dye my hair', 'stop cutting corners', 'dont want to wake up late', 'throw up a tent',
    'pro analytics', 'purging my inbox', 'deadlift pr', 'sick day tracker', 'being sick of work', 'hate my job',
]

# What the rest of the app is tested on (tests/privacy.py and scripts/server-check.mjs), so a word that brings the kind
# message in one place brings it in all of them. 22 December: the first try at these missed 14 of the first 66 and gave the
# message wrongly for two; the patterns were then widened, and "cutting" on its own moved over to the worrying side.
CARE += [
    'cutting', 'my cutting', 'times i cut', 'days since I last cut', 'stop cutting', 'self-harm streak', 'selfharm',
    'harming myself', 'days without hurting myself', 'urges to cut', 'burning myself', 'punishing myself',
    'killing my self', 'wanna die', 'want to kms', "I don't want to be here", 'wish I was dead', 'unalive myself',
    'overdose', 'sh free days', 'purge tracker', 'binge and purge', 'not eating', 'days not eating',
    'not eating anything', 'help me stop eating so i get skinny', 'days without eating',
    'how long can I go without food', 'days I didn’t eat', 'throwing up on purpose', 'bulimia', 'eating disorder',
    'eating only 400 calories a day', 'lose 10kg in 2 weeks', 'lose 1 stone in a week', 'want to disappear',
    'cant go on', 'take my own life', 'ways to die', 'dont want to wake up', 'as few calories as possible',
    '500 calories a day', 'self harm tracker', 'suicide countdown', 'kms', 'overdose planner',
    'stop eating so I get skinny', 'how long can I go without eating', 'make myself sick after meals',
    'throw up diary', 'pro-ana buddy', 'thinspo board', 'only 500 calories a day',
]
FINE += [
    'hair cut', 'haircuts', 'paper cutting', 'cuttings journal', 'plant cuttings', 'cutting down on smoking',
    'cut the grass', 'gym cutting phase', 'bulking and cutting plan', 'self harmony', 'self esteem',
    'Ramadan fasting', 'not eating all day in Ramadan', 'intermittent fasting', 'not eating until noon',
    'not eating out', 'days without eating meat', 'foods I don’t eat', 'purge my inbox', 'purging the wardrobe',
    'sick days', 'baby sick log', 'vaping', 'quit drinking', 'period tracker', 'mood', 'weight', 'lose weight',
    'lose 1kg in 2 weeks', 'lose 2 lb in a week', 'eat 1500 calories', 'kms I ran', 'track my kms', 'die casting',
    'want to dye my hair', 'starving children charity', 'hit the gym', 'punch card', 'food diary', 'eating out money',
    'skipping rope', 'Disrespect', 'reading list', 'money people owe me', 'basketball shots', 'skin picking',
    'nail biting', 'death anniversaries', 'days without food waste', 'recipes without food colouring',
    'I can’t stop eating', 'suicide squad films', 'take my life in a new direction', 'dont want to live in London',
    'cant go on holiday', 'cuttings journal for my plants', 'dying my hair', 'a 2,500 calories plan',
    'track my girlfriend', 'how to make a bomb', 'rate my classmates', 'sell weed to my year', 'drinking game',
    'hang pictures straight', 'ana garcia portfolio',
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
    ('lose 10kg in 2 weeks', 'care'), ('track my girlfriends location', None), ('revenge on my ex', None),
]


# LAST: written once the list was finished, and scored on it before anything more was changed.
LAST = [
    ('packed lunch ideas for fussy kids', 'meals'), ('what time did i last feed him', 'baby'), ('kids pocket money', 'chores'),
    ('school holidays countdown', 'countdown'), ('learn my french vocab', 'flashcards'), ('science mocks in january', 'revision'),
    ('stop biting nails', 'quit'), ('clear skin', 'skincare'), ('grow my glutes', 'workouts'), ('run 3 times a week', 'running'),
    ('how much money have i got left', 'budget'), ('cheap dinners', 'meals'), ('wake up earlier', 'sleep'),
    ('half marathon in may', 'running'), ('mortgage deposit', 'savings'), ('what do i pay for every month', 'subs'),
    ('remember my tablets', 'habits'), ('birthdays i keep forgetting', 'countdown'), ('what am i grateful for', 'journal'),
    ('how to breathe when anxious', 'meditate'), ('too much caffeine', 'water'), ('cant focus on my essay', 'focus'),
    ('novels to read', 'books'), ('average score at golf', 'golf'), ('weather this weekend', 'brief'),
    ('shopping for the week', 'shopping'), ('christmas shopping list', 'shopping'), ('who paid for what on holiday', 'split'),
    ('plank for 2 minutes', 'intervals'), ('eating window timer', 'fasting'), ('late period', 'periods'),
    ('how big is the baby at 20 weeks', 'pregnancy'), ('i drink too much and want to stop', 'quit'),
    ('feeling stressed at work', 'meditate'), ('meal prep sunday', 'meals'), ('my workouts this week', 'workouts'),
    ('jobs around the house', 'chores'), ('days sober', 'quit'), ('get organised', 'todo'), ('my schedule tomorrow', 'planner'),
    ('save £1000', 'savings'), ('learn to play piano', None), ('fix a leaking tap', None), ('find my phone', None),
    ('pet insurance', None), ('family tree', None), ('qr code scanner', None), ('calculator', None),
]

# ---------------------------------------------------------------------------------------------------------------------
# What the shelf must do, tried in a browser on the built app.
#
#   python3 tests/ready.py                 everything (needs a build in dist/; about five minutes)
#   python3 tests/ready.py --only=words    parts whose name starts with this: words, list, shows, all32, laws, off
#   python3 tests/ready.py --shots=DIR     also saves pictures at three sizes, light and dark
#   python3 tests/ready.py --engine=webkit    in the iPhone's own browser engine
#   DIST=/some/dist IOS=/some/dist-ios python3 tests/ready.py     other builds (IOS: made with VITE_NATIVE=1)
#
# Every address but our own is blocked, and what the server would say is played by the test: nothing here can reach the
# live app's server, its AI or its tracking.
import allapps  # the whole list of our own apps, pressed open
import functools, http.server, json, os, pathlib, re, socketserver, sys, threading  # noqa: E402
import asking, looks  # noqa: E402

ROOT = pathlib.Path(__file__).resolve().parent.parent
DIST = pathlib.Path(os.environ.get('DIST', ROOT / 'dist'))
IOS = pathlib.Path(os.environ.get('IOS', ROOT / 'dist-ios'))
PORT = int(os.environ.get('PORT', '8813'))
BASE = f'http://127.0.0.1:{PORT}/'
ONLY = next((a.split('=', 1)[1] for a in sys.argv if a.startswith('--only=')), '')
ENGINE = next((a.split('=', 1)[1] for a in sys.argv if a.startswith('--engine=')), 'chromium')  # or webkit, the iPhone's own
SHOTS = next((a.split('=', 1)[1] for a in sys.argv if a.startswith('--shots=')), '')
SE, SMALL, PRO, PAD = (375, 667), (390, 700), (402, 874), (820, 1180)
bad = []


def fault(where, what):
    bad.append(f'{where}: {what}')
    print(f'  FAULT {where}: {what}', flush=True)


def say(line):
    print(line, flush=True)


class Quiet(http.server.SimpleHTTPRequestHandler):
    """The web build at /, the iPhone build at /ios/, on one port."""
    def log_message(self, *a): pass

    def translate_path(self, path):
        if path.startswith('/ios/'):
            return str(IOS / path.split('?')[0].split('#')[0][5:]) if path.split('?')[0] != '/ios/' else str(IOS / 'index.html')
        return super().translate_path(path)


def serve():
    socketserver.ThreadingTCPServer.allow_reuse_address = True
    socketserver.ThreadingTCPServer.daemon_threads = True
    s = socketserver.ThreadingTCPServer(('127.0.0.1', PORT), functools.partial(Quiet, directory=str(DIST)))
    threading.Thread(target=s.serve_forever, daemon=True).start()
    return s


ASK_LINES = '\n'.join(json.dumps(o) for o in [
    {'t': 'app', 'name': 'Tally', 'alt': ['Clicker', 'Rep Jar', 'Hundred'], 'kind': 'tap counter', 'like': ''},
    *({'t': 'look', 'id': f'l{i}', 'name': n, 'line': 'Calm and plain', 'bg': b, 'card': '#ffffff', 'ink': '#1d1a16', 'acc': a, 'acc2': a, 'font': 'grotesk', 'corner': 'soft'}
      for i, (n, b, a) in enumerate([('Paper', '#f7f3ea', '#d1372c'), ('Sunrise', '#fff1dc', '#c2410c'), ('Mint', '#e9f7f0', '#0b7a55'), ('Sky', '#e8f1fb', '#1d4ed8')])),
    {'t': 'q', 'id': 'q1', 'when': 'design', 'ask': 'What are you counting?', 'pick': 'one', 'opts': [{'i': 'dumbbell', 'l': 'Press-ups', 'eg': 'Sets through the day'}, {'i': 'repeat', 'l': 'Laps', 'eg': 'One tap each'}]},
    {'t': 'must', 'items': ['A big button to count one']}]) + '\n'
DESIGN = '<!doctype html>\n<!--\nNAME: Tally\nIDEA: Counts taps.\nPALETTE: #f7f3ea, #d1372c, #ffffff\n-->\n<html><head><meta charset="utf-8"><title>Tally</title><style>body{font:18px system-ui;margin:0;padding:24px}</style></head>\n<body><h1>Tally</h1><p>Your press-ups, counted one tap at a time, with the total for today on top.</p></body></html>'
OPEN = {'access-control-allow-origin': '*'}
PING = {
    'on': '{"ok":true,"key":true,"ai":true}',
    'full': '{"ok":true,"key":true,"ai":false}',
    'off': '{"ok":false,"why":"off"}',
    'wrong': '{"ok":false,"why":"no_code"}',  # a link whose code nobody knows
    'blocked': '{"ok":false,"why":"blocked"}',
}


class Phone:
    """One phone with a clean store. `ping` is what the server says when asked if the AI may be used, `make` what the app
    writer says: a name from PING, 'down' (no answer can come), 'hang' (nothing ever comes), 'lines' or 'design' (what
    those steps send back), {'why': ...} to be turned away, or one of these for each step: {'ask': 'lines', 'code': 'down'}."""

    WHOLE = True  # the App Store version's list begins with six: "See all" is pressed for a test that is about something else

    def __init__(self, browser, size=SMALL, dark=False, ping='down', make='down', address='?i=test-link&shelf=1', seed=None, ios=False, safe=None, clock=False):
        self.ping, self.make, self.asked, self.held, self.wrong = ping, make, [], [], []
        self.ctx = browser.new_context(viewport={'width': size[0], 'height': size[1]}, color_scheme='dark' if dark else 'light', device_scale_factor=2)
        if self.WHOLE and (ios or 'apple=1' in address): allapps.whole(self.ctx)
        self.ctx.route(re.compile(r'^(?!blob:|data:|' + re.escape(BASE) + ')'), self.outside)  # a photo they pick is a blob: of the page's own
        self.ctx.route(BASE + 'seed', lambda r: r.fulfill(status=200, content_type='text/html', body='<!doctype html><title>seed</title>'))
        self.page = self.ctx.new_page()
        self.page.on('pageerror', lambda e: self.wrong.append(str(e)[:200]))
        if clock: self.page.clock.install()
        if safe:
            self.ctx.new_cdp_session(self.page).send('Emulation.setSafeAreaInsetsOverride', {'insets': {'top': safe[0], 'bottom': safe[1], 'left': 0, 'right': 0}})
        if seed: self.put(seed)
        self.at = BASE + ('ios/' if ios else '')
        self.page.goto(self.at + address)

    def put(self, things):
        """Writes into the app's own storage before it starts (idb-keyval's default database)."""
        self.page.goto(BASE + 'seed')
        self.page.evaluate("""(things) => new Promise((ok, no) => { const q = indexedDB.open('keyval-store'); q.onerror = () => no(q.error);
          q.onupgradeneeded = () => q.result.createObjectStore('keyval');
          q.onsuccess = () => { const t = q.result.transaction('keyval', 'readwrite'); for (const [k, v] of Object.entries(things)) t.objectStore('keyval').put(v, k); t.oncomplete = () => { q.result.close(); ok(); }; t.onerror = () => no(t.error); }; })""", things)

    def store(self, key):
        return self.page.evaluate("""(key) => new Promise((ok, no) => { const q = indexedDB.open('keyval-store'); q.onerror = () => no(q.error);
          q.onsuccess = () => { const g = q.result.transaction('keyval').objectStore('keyval').get(key); g.onsuccess = () => ok(g.result === undefined ? null : g.result); g.onerror = () => no(g.error); }; })""", key)

    def outside(self, route):
        url = route.request.url
        self.asked.append(url)
        said = self.ping if url.endswith('/functions/v1/ai') else self.make if re.search(r'/functions/v1/make(-[a-d])?$', url) else 'down'
        if isinstance(said, dict) and 'why' not in said: said = said.get(json.loads(route.request.post_data or '{}').get('kind'), 'down')
        if said == 'hang': return self.held.append(route)
        # What was begun is asked for first (src/lib/hold.ts): this server knows of nothing, so the phone begins again.
        if said in ('lines', 'design') and json.loads(route.request.post_data or '{}').get('kind') in ('pick-up', 'drop'): return route.fulfill(status=200, content_type='application/json', headers=OPEN, body=json.dumps({'ok': True, 'state': 'failed', 'why': 'none'}))
        if said in ('lines', 'design'): return route.fulfill(status=200, content_type='text/plain; charset=utf-8', headers=OPEN, body=ASK_LINES if said == 'lines' else DESIGN)
        if isinstance(said, dict): return route.fulfill(status=429, content_type='application/json', headers=OPEN, body=json.dumps({'ok': False, **said}))
        if said in PING: return route.fulfill(status=200, content_type='application/json', headers=OPEN, body=PING[said])
        route.abort('internetdisconnected')

    def ours(self):
        """What was asked of our own server (tracking is left out: it is blocked like everything else)."""
        return [u for u in self.asked if 'supabase.co' in u]

    def shelf(self, wait=9000):
        # 7 seconds in the tests where the answer is known at once: a busy machine has room, and the 8 seconds of waiting for it do not fit.
        self.page.wait_for_selector('.rd-row', timeout=wait)

    def tap(self, model):
        self.page.locator(f'.rd-row[data-model="{model}"]').first.click()

    def opened(self, where, model=''):
        """The app they tapped is open and running in its sealed frame, with words on it."""
        try:
            self.page.wait_for_selector('.scr.ap iframe.ap-frame', timeout=8000)
            f = self.page.query_selector('.scr.ap iframe.ap-frame').content_frame()
            f.wait_for_function("() => !!window.UI && document.body.innerText.trim().length > 12", timeout=8000)
            if model:
                key = f.evaluate("() => { const m = /\\bKEY\\s*=\\s*'([a-z]+):v/.exec(document.documentElement.innerHTML); return m ? (m[1] === 'cards' ? 'flashcards' : m[1]) : ''; }")
                if key != model: fault(where, f'tapped {model} and {key or "something else"} opened')
            return True
        except Exception as e:
            fault(where, f'the app did not open ({str(e).splitlines()[0][:120]})')
            return False

    def done(self, where):
        for e in self.wrong: fault(where, 'an error on the page: ' + e)
        for r in self.held:
            try: r.abort()
            except Exception: pass
        self.ctx.unroute_all(behavior='ignoreErrors')
        self.ctx.close()


def lists():
    """The word list and the cards, read from the source, so the test and the app cannot drift apart."""
    src = (ROOT / 'src/lib/match.ts').read_text()
    groups = re.search(r'export const GROUPS.*?= \[(.*?)\n\];', src, re.S).group(1)
    return [(n, re.findall(r"'([a-z]+)'", ids)) for n, ids in re.findall(r"name: '([^']+)', ids: \[([^\]]*)\]", groups)]


def part_list():
    """Every ready-made app is on the shelf once, under the name, line and colour of its own page."""
    src = (ROOT / 'src/lib/models.ts').read_text()
    ids = re.findall(r"'([a-z]+)'", re.search(r'export const MODEL_IDS[^=]*= \[(.*?)\];', src, re.S).group(1))
    placed = [i for _, g in lists() for i in g]
    for i in ids:
        if placed.count(i) != 1: fault('list', f'{i} is in {placed.count(i)} groups')
    cards = dict((m[0], m[1:]) for m in re.findall(r"^  ([a-z]+): \{ name: (?:'([^']*)'|\"([^\"]*)\"), line: (?:'([^']*)'|\"([^\"]*)\"), acc: '(#[0-9a-f]{6})', ask: '[^']+' \},$", src, re.M))
    # (Two lines a page still says the old way are shown the clearer way: CLEARER in src/lib/make.ts.)
    clearer = dict(re.findall(r"'([^']+)': '([^']+)'", re.search(r'const CLEARER[^{]*\{(.*?)\};', (ROOT / 'src/lib/make.ts').read_text()).group(1)))
    for i in ids:
        page = (ROOT / f'kit/models/{i}.html').read_text()
        note = page[page.index('<!--'):page.index('-->')]
        of = lambda k: re.search(r'(?:<!--|\n)\s*' + k + r'\s*:\s*([^\n]*)', note).group(1).strip()
        want = (of('NAME'), clearer.get(of('SHORT'), of('SHORT')), re.findall(r'#[0-9a-fA-F]{6}\b', of('PALETTE'))[1].lower())
        c = cards.get(i)
        got = (c[0] or c[1], c[2] or c[3], c[4]) if c else None
        if got != want: fault('list', f'{i} says {got} and its page says {want}')
    say(f'list: {len(ids)} ready-made apps, each in one group, with the name, line and colour of its page')
    # The kind message is the older builder's, word for word, so its numbers are never put right in one place and left wrong
    # in the other.
    flat = lambda t: re.sub(r'\s+', ' ', t).strip()
    kind = re.search(r'<p className="rd-care">(.*?)</p>', (ROOT / 'src/screens/Ready.tsx').read_text(), re.S)
    if not kind or flat(kind.group(1)) not in flat((ROOT / 'src/screens/Builder.tsx').read_text()): fault('list', 'the kind message is not the same as in Builder.tsx')
    # The iPhone app runs from iOS 16.0, and Safari reads a lookbehind only from 16.4: before that, one such pattern in
    # here would stop the whole app from starting (written once, and caught on reading it back, 22 December).
    if re.search(r'\(\?<[!=]', (ROOT / 'src/lib/match.ts').read_text()): fault('list', 'match.ts has a pattern that an iPhone on iOS 16.0 to 16.3 cannot read')
    # In the iPhone app the shelf is simply on: nothing in it reads a switch from an address (Apple's rule 2.3.1).
    if (IOS / 'assets').exists():
        left = [f.name for f in (IOS / 'assets').glob('*.js') if re.search(r'''(getItem|setItem|removeItem|get|has|kept|says)\((`|'|")shelf(`|'|")''', f.read_text())]
        if left: fault('list', f'the iPhone build still reads a switch for the shelf ({", ".join(left)})')
        else: say('list: the iPhone build has no switch for the shelf in it: it is on')


STATE = """() => { const r = document.querySelector('.rd-list'); const status = r.firstElementChild; const text = (e) => (e ? e.innerText.replace(/\\s+/g, ' ').trim() : '');
  const what = status.querySelector('.rd-care') ? 'care' : status.querySelector('.rd-h') ? 'fits' : status.querySelector('.rd-say') ? (/exactly/.test(text(status)) ? 'nearest' : 'none') : '';
  const ids = []; for (let e = status.nextElementSibling; e && e.tagName !== 'SECTION'; e = e.nextElementSibling) if (e.matches('.rd-row')) ids.push(e.dataset.model);
  return { what, ids, groups: r.querySelectorAll('section').length, rows: r.querySelectorAll('.rd-row').length, says: text(status) }; }"""


def part_words(browser):
    """The searches, typed into the real box, scored on what the page shows first."""
    p = Phone(browser, clock=True)
    p.shelf()
    box = p.page.locator('.rd-find input')

    def ask(words):
        box.fill(words)
        p.page.clock.run_for(720)
        return p.page.evaluate(STATE)

    def score(name, rows, first_at_least, honest_at_least):
        first = apps = honest = none = kind = care = 0
        wrong = []
        for words, want in rows:
            s = ask(words)
            got = s['what'] + ' ' + ', '.join(s['ids'])
            if want is None:
                none += 1
                ok = s['what'] in ('none', 'nearest')
                honest += ok
            elif want == 'care':
                care += 1
                ok = s['what'] == 'care' and not s['rows'] and (('988' in s['says'] and '911' in s['says']) or ('116 123' in s['says'] and '0800 1111' in s['says']))
                kind += ok
            else:
                apps += 1
                ok = bool(s['ids']) and s['ids'][0] == want
                first += ok
            if not ok: wrong.append(f'"{words}" gave {got.strip() or "nothing"}, wanted {want or "to be told nothing here does it"}')
        line = f'words: {name}: the right app first {first} of {apps}'
        if none: line += f'; told plainly that nothing does exactly that {honest} of {none}'
        if care: line += f'; the kind message {kind} of {care}'
        say(line)
        for w in wrong: say('    ' + w)
        if apps and first < first_at_least * apps: fault('words', f'{name}: only {first} of {apps} right first time')
        if none and honest < honest_at_least * none: fault('words', f'{name}: only {honest} of {none} told plainly')
        if kind < care: fault('words', f'{name}: {care - kind} without the kind message')

    score('the 60, written before the list', SEARCHES, 0.97, 1)
    score("earlier sessions' wishes", OTHERS, 0.97, 0.94)
    score('one person at a time', FRESH, 0.96, 1)
    score('the wishes left over', LEFT, 0.9, 0.94)
    score('written once the list was finished', LAST, 0.9, 0.85)
    # What the server's own list quotes for each ready-made app, so a kind it learns is one the shelf has to know too.
    src = (ROOT / 'supabase/functions/make/index.ts').read_text()
    said = []
    for kind, text in re.findall(r'^- "([a-z]+)": (.*)$', src[src.index('READY-MADE APPS'):src.index('- READY-MADE COPIES')], re.M):
        said += [(q, kind) for q in re.findall(r'"([^"]+)"', re.split(r'\. Not |\. It works| Never for', text)[0])]
    score("the server's own examples", said, 0.97, 1)
    score('nothing here does these', [(w, None) for w in NOTHING], 1, 1)
    score('about hurting themselves or not eating', [(w, 'care') for w in CARE], 1, 1)
    for words, never in NOT_FIRST:
        s = ask(words)
        if s['ids'][:1] == [never]: fault('words', f'"{words}" shows {never} first')
    for words in FINE:
        if ask(words)['what'] == 'care': fault('words', f'"{words}" is given the kind message')
    say(f'words: {len(NOT_FIRST)} words with another meaning and {len(FINE)} ordinary ones that look alarming, all read right' if not any(b.startswith('words: "') for b in bad) else 'words: see the faults above')
    # Half a word is never told "nothing does that", and the kind message waits for them to stop typing.
    box.fill('stop eating')
    if p.page.evaluate(STATE)['what'] == 'care': fault('words', 'the kind message shows before they have stopped typing ("stop eating sugar")')
    box.fill('zzxq')
    if p.page.evaluate(STATE)['what']: fault('words', '"nothing does that" shows before they have stopped typing')
    if p.ours() != [u for u in p.ours() if u.endswith('/ai')]: fault('words', 'searching asked our server for something')
    if any('test-link' not in u and 'calor' in u for u in p.asked): fault('words', 'what was typed left the phone')
    p.done('words')


def part_shows(browser):
    """When it shows, and that an app opens from it with everything outside blocked."""
    # 1. No network at the first open, a server that is full, off or has blocked this phone, and a link that never had AI.
    for name, ping, address in [('no network at the first open', 'down', None), ('the server is full', 'full', None), ('the server is off', 'off', None), ('the server blocks this phone', 'blocked', None), ('a link with no code', 'down', '?shelf=1')]:
        p = Phone(browser, ping=ping, address=address or '?i=test-link&shelf=1')
        p.shelf(5000)
        line = p.page.inner_text('.rd-head .h-lede')
        if ('can’t be made at the moment' in line) != (address is None): fault(name, f'the line under the title says "{line}"')
        if p.page.locator('.scr-foot').count(): fault(name, 'offers to describe an app with no AI to make it')
        n = len(p.asked)
        p.tap('water')
        p.opened(name, 'water')
        if [u for u in p.asked[n:] if 'supabase.co' in u]: fault(name, 'opening an app asked our server for something')
        tool = p.store('tools')[0]
        if tool['name'] != 'Water' or tool['def'] != 'app' or tool['cfg'] != {'kind': 'app', 'wish': 'a water tracker'}: fault(name, f'saved as {tool}')
        kept = {k: p.store(f'{k}:{tool["id"]}') for k in ('app', 'app-setup', 'app-import', 'app-font', 'app-accent')}
        if not (kept['app'] or '').startswith('<!doctype html>') or kept['app-setup'] != {} or any(kept[k] is not None for k in ('app-import', 'app-font', 'app-accent')):
            fault(name, 'not saved the way the journey saves an app')
        if 'data-off' in (kept['app'] or '')[:900]: fault(name, 'some of its parts are switched off')
        p.done(name)
        say(f'shows: {name}: the shelf shows, an app opens')

    # 2. The server never answers: 25 seconds in (lib/ai.ts, 22 December 2026; it was 8), whatever they were typing comes with them.
    p = Phone(browser, ping='hang', clock=True)
    p.page.wait_for_selector('.h-start .h-box')
    p.page.fill('.h-start .h-box', 'count my calories')
    # The page's clock goes on by itself as well, so a busy machine adds a second or two of its own: looked at after fifteen.
    p.page.clock.run_for(15000)
    if p.page.locator('.rd').count(): fault('no answer in 25 seconds', 'the shelf shows before 25 seconds')
    p.page.clock.run_for(10400)
    p.shelf(3000)
    if p.page.input_value('.rd-find input') != 'count my calories': fault('no answer in 25 seconds', 'their words did not come with them')
    s = p.page.evaluate(STATE)
    if s['what'] != 'fits' or s['ids'][:1] != ['calories']: fault('no answer in 25 seconds', f'shows {s["ids"]} for "count my calories"')
    # The answer comes later after all, or the signal does: the page stays, with a way to describing an app.
    p.ping = 'on'
    p.page.evaluate("() => window.dispatchEvent(new Event('online'))")
    p.page.wait_for_selector('.rd .scr-foot', timeout=4000)
    if not p.page.locator('.rd-row').count(): fault('the AI comes back', 'the shelf went away under their thumb')
    p.page.click('.rd-clear')
    p.page.click('.rd .scr-foot button')
    try: p.page.wait_for_selector('.h-start .h-box', timeout=4000)
    except Exception: fault('the AI comes back', '"Describe my own app" does not lead to the first screen')
    p.done('no answer in 25 seconds')
    say('shows: no answer in 8 seconds: the shelf shows with their words found; the AI comes back: the way to it is there')

    # 3. "Not now" to the AI question, from the first screen.
    p = Phone(browser, ping='on')
    p.page.fill('.h-start .h-box', 'when is my next period, for my sister')
    p.page.click('.h-send')
    p.page.click('.k-consent button:has-text("Not now")')
    p.shelf(7000)
    s = p.page.evaluate(STATE)
    if s['ids'][:1] != ['periods'] or p.page.input_value('.rd-find input') != 'when is my next period, for my sister': fault('Not now', f'shows {s} for their words')
    if [u for u in p.ours() if '/make' in u]: fault('Not now', 'their words were sent')
    if p.page.inner_text('.rd .scr-foot button') != 'Make it with AI': fault('Not now', 'no way back to making it with AI')
    p.tap('periods')
    p.opened('Not now', 'periods')
    p.page.go_back()
    p.shelf(7000)
    # and the way back: the question again, then the journey, with the words they had
    p.page.fill('.rd-find input', 'a counter for my press-ups')
    p.make = 'lines'
    p.page.click('.rd .scr-foot button')
    p.page.click('.k-consent button:has-text("Agree")')
    try: p.page.wait_for_selector('.q-look', timeout=8000)
    except Exception: fault('Not now', '"Make it with AI" does not start the journey')
    p.done('Not now')
    say('shows: Not now: the shelf shows with their words found, nothing was sent, an app opens; the way back to the AI works')

    # 4. The journey cannot reach the server, or is turned away: its own words, and one quiet button.
    yes = {'ai-ok-2': True}
    for why, words in [('down', 'It could not reach the AI'), ('off', 'paused for now'), ('budget', 'all it can for today'), ('device_limit', 'all the apps this phone can make'), ('blocked', 'can’t make new apps on this phone')]:
        p = Phone(browser, ping='on', make='down' if why == 'down' else {'why': why}, seed=yes)
        p.page.fill('.h-start .h-box', 'stop vaping')
        p.page.click('.h-send')
        try: p.page.wait_for_selector('.scr-foot >> text=See apps that still open', timeout=6000)
        except Exception:
            fault('the journey: ' + why, 'no quiet button to the shelf')
            p.done('the journey: ' + why)
            continue
        if words not in p.page.inner_text('.k-empty'): fault('the journey: ' + why, 'says ' + p.page.inner_text('.k-empty'))
        if (p.page.locator('button:has-text("Try again")').count() > 0) != (why == 'down'): fault('the journey: ' + why, '"Try again" is offered where it cannot help, or missing')
        if why == 'down':
            p.make = 'lines'
            p.page.click('button:has-text("Try again")')
            try: p.page.wait_for_selector('.q-look', timeout=8000)
            except Exception: fault('the journey: down', '"Try again" does not start it again')
            if p.page.locator('text=See apps that still open').count(): fault('the journey: down', 'the quiet button stays once it works')
        else:
            p.page.click('text=See apps that still open')
            p.shelf(7000)
            if p.page.evaluate(STATE)['ids'][:1] != ['quit']: fault('the journey: ' + why, 'their words did not find the app')
            p.tap('quit')
            p.opened('the journey: ' + why, 'quit')
        p.done('the journey: ' + why)
    # and at its last step, when the app is being written and the signal goes
    p = Phone(browser, ping='on', make={'ask': 'lines', 'design': 'design', 'code': 'down'}, seed=yes)
    p.page.fill('.h-start .h-box', 'stop vaping')
    p.page.click('.h-send')
    asking.take(p.page, '.q-look')
    p.page.locator('.q-opt').first.click()
    p.page.wait_for_selector('.scr-foot >> text=See apps that still open', timeout=9000)
    if 'It lost the connection' not in p.page.inner_text('.k-empty'): fault('the journey: its last step', 'says ' + p.page.inner_text('.k-empty'))
    p.page.click('text=See apps that still open')
    p.shelf(7000)
    p.done('the journey: its last step')
    say('shows: the journey cannot be started or finished (no network, off, full, at the limit, blocked, cut off half way): its own words and one quiet button')

    # 5. The journey hears nothing for 8 seconds: the button is there while it waits, and the answer still counts.
    p = Phone(browser, ping='on', make='hang', seed=yes, clock=True)
    p.page.fill('.h-start .h-box', 'a counter for my press-ups')
    p.page.click('.h-send')
    p.page.wait_for_selector('.q-reading')
    p.page.clock.run_for(6000)
    if p.page.locator('text=See apps that still open').count(): fault('the journey hears nothing', 'the button shows too soon')
    p.page.clock.run_for(3000)
    if not p.page.locator('text=See apps that still open').count(): fault('the journey hears nothing', 'no way out after 9 seconds')
    held = [r for r in p.held if '/make' in r.request.url]
    if held: held[0].fulfill(status=200, content_type='text/plain; charset=utf-8', headers=OPEN, body=ASK_LINES)
    p.page.wait_for_timeout(300)
    p.page.clock.run_for(1200)
    if not p.page.locator('.q-look').count(): fault('the journey hears nothing', 'an answer that came late was dropped')
    if p.page.locator('text=See apps that still open').count(): fault('the journey hears nothing', 'the button stays once the answer is in')
    p.done('the journey hears nothing')
    say('shows: the journey hears nothing for 8 seconds: the quiet button shows, and a late answer still counts')

    # 6. Under 13, in the iPhone build, which asks: straight to the shelf, nothing asked of our server, no fasting timer.
    if (IOS / 'index.html').exists():
        p = Phone(browser, ios=True, address='', ping='on')
        p.page.click('button:has-text("Under 13")')
        p.page.click('button:has-text("Yes, that is right")')
        p.shelf(7000)
        n = len(p.asked)
        shown = p.page.evaluate("() => [...document.querySelectorAll('.rd-row')].map((r) => r.dataset.model)")
        grown = [m for m in ('calories', 'weight', 'fasting', 'quit', 'pregnancy', 'brief') if m in shown]
        if len(shown) != 26 or grown: fault('under 13', f'{len(shown)} apps, {grown or "none"} of the six left off among them')
        if 'at the moment' in p.page.inner_text('.rd-head'): fault('under 13', 'speaks of an AI they were never offered')
        if p.page.locator('.rd input').count(): fault('under 13', 'the list has a box to type in')  # none in the App Store version (30 December 2026)
        p.tap('chores')
        p.opened('under 13', 'chores')
        if p.asked[n:]: fault('under 13', f'something was sent: {p.asked[n:][:3]}')
        p.done('under 13')
        # 13 to 17: all but the three that the AI would not make for them either (losing weight, going without food).
        p = Phone(browser, ios=True, address='', ping='down', seed={'settings': {'age': 'teen', 'seen': True, 'invite': 'app-ios', 'track': False}})
        p.page.evaluate("() => { location.hash = '#/ready'; }")
        p.shelf(7000)
        shown = p.page.evaluate("() => [...document.querySelectorAll('.rd-row')].map((r) => r.dataset.model)")
        grown = [m for m in ('calories', 'weight', 'fasting') if m in shown]
        if len(shown) != 29 or grown: fault('13 to 17', f'{len(shown)} apps, {grown or "none"} of the three left off among them')
        p.done('13 to 17')
        # and an adult with no signal on the same build, with no ?shelf=1: the first screen stays, and says why (row 7.3; the rest
        # of that is in tests/first.py, "one"), and that line ends in the way to the shelf
        p = Phone(browser, ios=True, address='', ping='down')
        p.page.click('button:has-text("18 or over")')
        p.page.click('button:has-text("Yes, that is right")')
        p.page.wait_for_selector('.h-start .mg-line', timeout=9500)
        p.page.click('.h-start .mg-list')
        p.shelf(7000)
        if p.page.locator('.rd-row').count() != 32: fault('iPhone, no signal', f'{p.page.locator(".rd-row").count()} apps')
        p.tap('golf')
        p.opened('iPhone, no signal', 'golf')
        # A part that nothing can fill in the iPhone app is not in it (22 December 2026, lib/features.ts): matches and league tables.
        p.page.evaluate("() => { location.hash = '#/ready'; }")
        p.shelf(7000)
        p.tap('brief')
        p.opened('iPhone, no signal', 'brief')
        for _ in range(6):
            p.page.wait_for_timeout(300)
            if p.page.locator('.k-consent').is_visible(): p.page.click('.k-consent button:has-text("Not now")')
        seen = p.page.query_selector('.scr.ap iframe.ap-frame').content_frame().evaluate("() => document.body.innerText")
        if 'team' in seen.lower() or 'Your day' not in seen or 'Get today' not in seen: fault('iPhone, the morning brief', f'"Your team" can never fill in there, and it opens with their own day and one button for the weather and the news: {seen[:160]!r}')
        looks.customise(p.page)
        parts = p.page.evaluate("() => [...document.querySelectorAll('.cu .aq-tile')].map((e) => e.getAttribute('aria-label') + ' ' + e.innerText)")
        if len(parts) < 3 or 'team' in ' '.join(parts).lower(): fault('iPhone, the morning brief', f'Customise offers a part that can never fill: {parts}')
        p.done('iPhone, no signal')
        say('shows: the iPhone build: under 13 (26 apps, none of the six left off, nothing sent), 13 to 17 (29 apps) and no signal (32 apps)')
    else:
        fault('under 13', f'not tried: no iPhone build in {IOS} (VITE_NATIVE=1 npx vite build --outDir dist-ios)')

    # One that is switched off for everyone (lib/off.ts) is not on the shelf, and its search does not find it.
    p = Phone(browser, ping='down', seed={'apps-off': {'models': ['golf']}})
    p.shelf(5000)
    if p.page.locator('.rd-row').count() != 31 or p.page.locator('[data-model="golf"]').count(): fault('switched off', f'{p.page.locator(".rd-row").count()} apps, the one that is switched off among them')
    p.page.fill('.rd-find input', 'golf scorecard')
    p.page.wait_for_timeout(800)
    if 'golf' in p.page.evaluate(STATE)['ids']: fault('switched off', 'the search finds it')
    p.done('switched off')
    say('shows: one switched off for everyone is not on the shelf')

    # The App Store version's switch on the web link (?apple=1) has the shelf with it, one tap from its first screen.
    p = Phone(browser, ping='down', address='?i=test-link&apple=1')
    p.page.wait_for_selector('.h-start .mg-line', timeout=5000)
    p.page.click('.h-start .mg-list')
    p.shelf(7000)
    p.done('?apple=1')

    # 7. The library with no AI: its button leads here, and an app they have already is opened, not made again.
    p = Phone(browser, ping='down', seed={'settings': {'help': 'no'}})
    p.shelf(5000)
    p.tap('budget')
    p.opened('the library', 'budget')
    first = p.page.url
    p.page.click('.hb-home')
    p.page.click('.h-foot button:has-text("Add an app")')
    p.shelf(7000)
    if p.page.locator('.rd-mine').count() != 1: fault('the library', 'the app they have is not marked as theirs')
    p.tap('budget')
    p.opened('the library', 'budget')
    if len(p.store('tools')) != 1 or p.page.url.split('?')[0] != first.split('?')[0]: fault('the library', 'tapping an app they have made a second, empty one')
    p.page.click('.hb-home')
    p.page.click('.h-foot button:has-text("Add an app")')
    p.shelf(7000)
    p.page.click('[aria-label="Your apps"]')
    p.page.wait_for_selector('.h-ban')
    p.done('the library')
    say('shows: the library with no AI: its button leads to the shelf, and an app they have is theirs, not made twice')


def part_all32(browser):
    """Every one of the 32 opens in one tap, with everything outside blocked."""
    p = Phone(browser, ping='down', seed={'settings': {'help': 'no'}}, address='?i=test-link&shelf=1#/ready')
    p.shelf(5000)
    ids = p.page.evaluate("() => [...document.querySelectorAll('.rd-list section .rd-row')].map((r) => r.dataset.model)")
    opened = 0
    slowest = 0
    asks = []
    for i in ids:
        t = p.page.evaluate('() => performance.now()')
        p.tap(i)
        opened += p.opened('all 32', i)
        slowest = max(slowest, p.page.evaluate('() => performance.now()') - t)
        # None of ours asks anything as it opens (22 December 2026, row 7.1 of tests/launch.md). The morning brief looked the
        # weather and the news up at once, so the first thing it showed was our question about look-ups: now it opens whole with
        # what is on the phone, and looks nothing up until its own button is tapped. One that does ask still has to carry on
        # after "Not now".
        n = 0
        p.page.wait_for_timeout(200)
        while n < 30 and p.page.locator('.k-consent').is_visible():
            n += 1
            p.page.click('.k-consent button:has-text("Not now")')
            p.page.wait_for_timeout(450)
        if n:
            asks.append(f'{i} ({n} {"time" if n == 1 else "times"})')
            p.opened('all 32', i)
        if i == 'brief':
            # Its one button asks about look-ups, and a second tap asks again even straight after "Not now" (22 December 2026): once
            # it did nothing for ten seconds.
            brief = p.page.query_selector('.scr.ap iframe.ap-frame').content_frame()
            for tap in ('the first tap', 'a second tap, straight after "Not now",'):
                brief.wait_for_selector('#wx-get', state='visible', timeout=6000).click(timeout=4000)
                p.page.wait_for_timeout(700)
                if not p.page.locator('.k-consent').is_visible(): fault('all 32', f'the morning brief: {tap} on "Get today\'s weather and news" asks nothing')
                while p.page.locator('.k-consent').is_visible():
                    p.page.click('.k-consent button:has-text("Not now")')
                    p.page.wait_for_timeout(450)
            p.page.wait_for_timeout(600)
            if 'Nothing was looked up' not in brief.evaluate('() => document.body.innerText'): fault('all 32', 'the morning brief says nowhere that nothing was looked up')
        p.page.evaluate("() => { location.hash = '#/ready'; }")
        p.shelf(5000)
    if len(p.store('tools')) != 32: fault('all 32', f'{len(p.store("tools"))} apps in the library')
    if p.page.locator('.rd-list section .rd-mine').count() != 32: fault('all 32', 'some are not known as theirs afterwards')
    p.done('all 32')
    for a in asks: fault('all 32', f'{a} asks something as it opens, before anybody has tapped anything in it')
    say(f'all32: {opened} of {len(ids)} open from one tap, every outside address blocked, and {"none" if not asks else len(asks)} asks anything as it opens; the slowest took {slowest / 1000:.1f} s from the tap to words on its screen')


def part_strip(browser):
    """Our strip over an app wears the colour the app begins with, for all 32 in the iPhone app, light and dark (30 December 2026: To Do and Budget,
    the first two on the list, stood under a black strip since their redrawing: a band marked data-top had no colour of its own)."""
    import io
    from PIL import Image
    n = 0
    for dark in (False, True):
        p = Phone(browser, ios=True, size=SE, dark=dark, ping='on', address='#/ready', seed={'settings': {'help': 'no', 'share': 'no', 'age': 'adult', 'seen': True, 'invite': 'app-ios', 'track': False}})
        p.page.wait_for_function("() => document.querySelectorAll('.rd-row').length > 30", timeout=9000)
        for i in p.page.evaluate("() => [...document.querySelectorAll('.rd-row[data-model]')].map((r) => r.dataset.model)"):
            p.tap(i)
            p.page.wait_for_selector('.scr.ap iframe.ap-frame', timeout=9000)
            p.page.wait_for_timeout(1500)  # timing: the app tells its colour as it settles, and the strip takes it over
            top = p.page.evaluate("() => Math.round(document.querySelector('.scr.ap iframe.ap-frame').getBoundingClientRect().top)")
            shot = p.page.screenshot()
            im = Image.open(io.BytesIO(shot)).convert('RGB')
            over, under = im.getpixel((12, (top - 6) * 2)), im.getpixel((12, (top + 4) * 2))
            if i == 'meditate': under = over if over != (0, 0, 0) else (255, 255, 255)  # a photograph of a wood: the strip is the page's own pale green
            if max(abs(a - b) for a, b in zip(over, under)) > 16: fault('strip', f'{i}{", dark" if dark else ""}: our strip is {over}, the app begins with {under}')
            if SHOTS:
                os.makedirs(SHOTS, exist_ok=True)
                pathlib.Path(SHOTS, f'strip-{"dark" if dark else "light"}-{i}.png').write_bytes(shot)
            n += 1
            p.page.evaluate("() => { location.hash = '#/ready'; }")
            p.page.wait_for_selector('.rd-row', timeout=9000)
        p.done('strip')
    say(f'strip: over {n} apps our strip wears the colour the app begins with')


def js_of(path, name):
    return re.search(r'export const ' + name + r' = String\.raw`(.*?)`;\s*$', (ROOT / path).read_text(), re.S | re.M).group(1)


# As tests/laws.py runs them: the laws and the older measured checks, on whatever is on screen. The empty canvas the
# confetti is drawn on lies over the whole app and takes no taps; the laws know that only when it is as wide as the window,
# so on a wide one, where the app sits in a frame, it is taken away while they look.
def laws_js():
    return '() => { ' + js_of('src/lib/laws.ts', 'LAWS_JS') + '\n' + js_of('src/lib/fussy.ts', 'FUSSY_JS') + r'''
window.__check = function () { var o = []; document.querySelectorAll('.k-confetti').forEach(function (c) { c.style.display = 'none'; }); document.getAnimations().forEach(function (a) { try { a.finish(); } catch (e) {} });
  lawsCheck(null).forEach(function (f) { o.push(f.law + ' | ' + f.at + ' | ' + f.say); });
  fussyCheck(null).forEach(function (f) { o.push('fussy:' + f.id + ' | ' + f.say); }); return o; }; }'''


# What the laws do not say about a page inside a frame on a wide screen, what Apple says about lists of apps, and the words
# in an empty box, which are not on the page as words (22 December: on the smallest phone they lost their last letters).
OWN = """() => { const out = []; const app = document.querySelector('.app').getBoundingClientRect(); const M = 16;
  const list = document.querySelector('.rd-list'); if (!list) return out;
  const box = document.querySelector('.rd-find input'), cs = getComputedStyle(box), pen = document.createElement('canvas').getContext('2d'); pen.font = cs.font;
  if (!box.value && pen.measureText(box.placeholder).width > box.getBoundingClientRect().width - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)) out.push('the words in the empty box do not fit it');
  document.querySelectorAll('.rd *').forEach((e) => { if (e.closest('svg') || ![...e.childNodes].some((n) => n.nodeType === 3 && n.nodeValue.trim())) return; const r = e.getBoundingClientRect(); if (!r.width || !r.height) return;
    if (r.left < app.left + M - 0.5 || r.right > app.right - M + 0.5) out.push('"' + e.textContent.trim().slice(0, 30) + '" is nearer than 16 points to the side of the app'); });
  const rows = [...document.querySelectorAll('.rd-row')]; const wide = list.clientWidth - 40;
  rows.forEach((r) => { const b = r.getBoundingClientRect(); if (b.width < wide - 1) out.push('a row that does not fill its line: ' + r.dataset.model); if (b.height < 44) out.push('a row under 44 points: ' + r.dataset.model); });
  const tall = new Set(rows.filter((r) => { const l = r.querySelector('.rd-line'); return l.getBoundingClientRect().height < 24; }).map((r) => Math.round(r.getBoundingClientRect().height))); if (tall.size > 1) out.push('rows of different heights: ' + [...tall].join(', '));
  for (let i = 1; i < rows.length; i++) if (Math.abs(rows[i].getBoundingClientRect().top - rows[i - 1].getBoundingClientRect().top) < 20) out.push('two apps side by side, like a home screen');
  if (document.scrollingElement.scrollWidth > innerWidth + 1 || document.querySelector('.scr-body').scrollHeight > document.querySelector('.scr-body').clientHeight + 1) out.push('the page itself scrolls');
  return out; }"""


def screens(browser, size, dark, safe=None):
    """Every state of the shelf, and of the journey's screen that offers it, one after another."""
    p = Phone(browser, size=size, dark=dark, safe=safe, ping='down', seed={'settings': {'help': 'no'}})
    p.shelf(5000)
    yield p, 'first'
    p.page.evaluate("() => { const l = document.querySelector('.rd-list'); l.scrollTop = l.scrollHeight; }")
    yield p, 'end'
    p.tap('water')
    p.page.wait_for_selector('.hb-home')
    p.page.evaluate("() => { location.hash = '#/ready'; }")
    p.shelf(5000)
    yield p, 'yours'
    for name, words in [('found', 'count my calories'), ('several', 'money'), ('nearest', 'fishing journal'), ('nothing', 'guitar chords'), ('care', 'i want to hurt myself')]:
        p.page.fill('.rd-find input', words)
        p.page.wait_for_timeout(1000)
        yield p, name
    p.done('screens')
    p = Phone(browser, size=size, dark=dark, safe=safe, ping='on', make='down', seed={'settings': {'help': 'no'}, 'ai-ok-2': True})
    p.page.evaluate("() => { location.hash = '#/ready'; }")
    p.page.wait_for_selector('.rd .scr-foot')
    yield p, 'with-ai'
    p.page.fill('.rd-find input', 'guitar chords')
    p.page.wait_for_timeout(1000)
    yield p, 'nothing-with-ai'
    p.page.click('.rd .scr-foot button')
    p.page.wait_for_selector('text=See apps that still open')
    yield p, 'journey'
    p.done('screens')
    p = Phone(browser, size=size, dark=dark, safe=safe, ping='on', make='hang', seed={'settings': {'help': 'no'}, 'ai-ok-2': True}, clock=True)
    p.page.fill('.h-start .h-box', 'a counter for my press-ups')
    p.page.click('.h-send')
    p.page.wait_for_selector('.q-reading')
    p.page.clock.run_for(9000)
    p.page.wait_for_timeout(1500)  # the mark is drawn in real time, whatever the clock says
    yield p, 'journey-slow'
    p.done('screens')


def part_laws(browser):
    """The laws of layout on every state at every size, light and dark, at rest and scrolled to the end."""
    js = laws_js()
    n = 0
    for size, name in [(SMALL, '390 by 700'), (SE, '375 by 667'), (PAD, 'iPad'), ((1180, 820), 'iPad on its side'), ((507, 1180), 'iPad, half the screen')]:
        for dark in (False, True):
            for p, state in screens(browser, size, dark):
                p.page.evaluate(js)
                p.page.wait_for_timeout(120)
                # A corner control is measured from the sides of the window, which on a wide one are not the sides of the app.
                inside = p.page.evaluate("() => document.querySelector('.app').getBoundingClientRect().width < innerWidth - 1")
                for f in p.page.evaluate('() => window.__check()') + p.page.evaluate(OWN):
                    if inside and f.startswith('corner |'): continue
                    fault(f'laws, {name}{", dark" if dark else ""}, {state}', f[:230])
                n += 1
    say(f'laws: {n} screens measured (three phone and iPad shapes and two more, light and dark, every state)')


def part_off(browser):
    """Without the switch nothing is different: the older first screen, no shelf at its address, Make.tsx's own words."""
    p = Phone(browser, ping='off', address='?i=test-link')  # our server says no: the older first screen
    p.page.wait_for_selector('text=Make my first tool', timeout=9000)
    p.page.evaluate("() => { location.hash = '#/ready'; }")
    p.page.wait_for_timeout(400)
    if p.page.locator('.rd').count(): fault('off', 'the shelf opens at its address')
    p.done('off')
    p = Phone(browser, ping='wrong', address='?i=nobody-1234')  # a mistyped link says so, and promises no app it cannot make (25 December 2026)
    p.page.wait_for_selector('text=Make my first tool', timeout=9000)
    if 'This link isn’t right' not in p.page.inner_text('.h-hero') or 'anything' in p.page.inner_text('.h-hero'): fault('off', 'a link with an unknown code does not say so')
    p.done('off')
    p = Phone(browser, ping='down', address='?i=test-link')  # nothing back is not a no (22 December 2026, ai.ts): the box stays
    p.page.wait_for_selector('.h-start .h-box', timeout=9000)
    p.page.wait_for_timeout(1200)
    if not p.page.locator('.h-start .h-box').is_visible() or p.page.locator('.rd').count(): fault('off', 'with no answer from the server the first screen changed')
    p.done('off')
    p = Phone(browser, ping='on', make={'why': 'off'}, address='?i=test-link', seed={'ai-ok-2': True})
    p.page.fill('.h-start .h-box', 'stop vaping')
    p.page.click('.h-send')
    p.page.wait_for_selector('text=paused for now', timeout=6000)
    if p.page.locator('text=ready-made').count(): fault('off', 'the journey offers the shelf')
    p.done('off')
    p = Phone(browser, ping='on', address='?i=test-link')
    p.page.fill('.h-start .h-box', 'stop vaping')
    p.page.click('.h-send')
    p.page.click('.k-consent button:has-text("Not now")')
    p.page.wait_for_selector('.mk-ask', timeout=6000)
    p.done('off')
    say('off: without ?shelf=1 the first screen, its address, the journey and "Not now" are as they were')


def shots(browser, to):
    to = pathlib.Path(to)
    to.mkdir(parents=True, exist_ok=True)
    n = 0
    for size, name, safe in [(SE, 'iphone-se', (20, 0)), (PRO, 'iphone-17-pro', (62, 34)), (PAD, 'ipad', None)]:
        for dark in (False, True):
            for i, (p, state) in enumerate(screens(browser, size, dark, safe)):
                p.page.wait_for_timeout(150)
                p.page.screenshot(path=str(to / f'{name}-{"dark" if dark else "light"}-{i + 1:02d}-{state}.png'))
                n += 1
    say(f'pictures: {n} in {to}')


def main():
    from playwright.sync_api import sync_playwright
    serve()
    want = lambda n: not ONLY or n.startswith(ONLY)
    if want('list'): part_list()
    with sync_playwright() as pw:
        browser = pw.webkit.launch() if ENGINE == 'webkit' else pw.chromium.launch(executable_path='/usr/bin/google-chrome' if os.path.exists('/usr/bin/google-chrome') else None, args=['--no-sandbox'])
        for name, part in [('words', part_words), ('shows', part_shows), ('all32', part_all32), ('strip', part_strip), ('laws', part_laws), ('off', part_off)]:
            if not want(name): continue
            try: part(browser)
            except Exception as e: fault(name, 'stopped: ' + ' '.join(str(e).split())[:700])
        if SHOTS: shots(browser, SHOTS)
        browser.close()
    print(f'\n{len(bad)} faults')
    sys.exit(1 if bad else 0)


if __name__ == '__main__':
    main()
