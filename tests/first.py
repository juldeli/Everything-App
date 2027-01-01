#!/usr/bin/env python3
"""The question and the three apps it brings, the second of the landing screens on trial (?land=1, 2 or 3, 22 December 2026), and the one
first screen of the App Store version, tested on a build with every server stood in for. The first landing screen, with its changes from app
to app, is tests/landing.py. (Versions a, b and c of the first screen went the same day; what stayed of a is this question.)

  npm run build && python3 tests/first.py        everything (about three minutes)
  python3 tests/first.py words                   only the suggestions worked out on the phone: no browser, two seconds
  python3 tests/first.py look wish fitted voice films ready one same     any of the parts
  python3 tests/first.py listen --iphone=DIR     the microphone in the iPhone app (about three minutes)
      --dist=DIR     another build (dist by default)
      --iphone=DIR   the iPhone app as it ships (built with VITE_NATIVE=1): none of these screens in it; and its microphone, for listen
      --size=390x844 only that size, in the parts that look at all three
      --before=DIR   a build from before them: with no switch, every picture and every element must be the same
      --shots=DIR    a picture of every state it looks at

  words   strangers' sentences, written before the word lists: a sensible first app, helplines when they are needed
  look    every state at 390 by 844, 375 by 667 and 402 by 874 (with an iPhone 17 Pro's safe areas), light and dark:
          no broken law of layout, every drawn phone an iPhone's shape, nothing cut off or scrolling
  wish    what is typed reaches every step of the build, whole
  fitted  a ready-made app is changed to suit what they said, and the parts they asked for come ticked
  voice   the browser that listens, the phone that cannot, the one that repeats itself
  listen  the microphone in the iPhone app's own boxes (23 December 2026), in Chrome and in the iPhone's own engine, with a stand-in for its
          plug-in: allowed, turned down, stopped halfway, no signal, the phone locked, a sheet closed and a word typed while it listens, a
          video playing, half a minute of silence, under 13 and 13 to 17, a phone that cannot do it by itself, and an app under the sheet
  films   the films on the three cards play apart from each other, and a still where a phone will not play them
  ready   "Ready now" in the corner: the ready-made apps, one tap away, opening with no AI and nothing sent
  one     one first screen whatever the server says, in the App Store version (?apple=1) and on the question: on, off, full,
          blocked, silent, no network. The box stays, a line says why and leads to the apps that still open, the words stay, it tries
          again by itself
  same    with no switch the screen is today's, and not one byte of the new ones is fetched
"""
import asking
import json, os, pathlib, re, subprocess, sys, time

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
ARGS = [a for a in sys.argv[1:] if not a.startswith('--')]
OPT = dict(a[2:].split('=', 1) if '=' in a else (a[2:], '1') for a in sys.argv[1:] if a.startswith('--'))
os.environ.setdefault('PORT', '8816')
sys.argv = sys.argv[:1]  # run.py reads the command line for itself
sys.path.insert(0, HERE)
import looks  # noqa: E402
import laws as L  # noqa: E402
import run as R  # noqa: E402

sys.path.insert(0, os.path.join(ROOT, 'tools', 'loops'))
from serve import serve  # noqa: E402  (a film can be started from its middle, as on the live link)

PORT = int(os.environ['PORT'])
R.DIST = pathlib.Path(OPT.get('dist') or os.environ.get('WEB') or os.path.join(ROOT, 'dist'))
SHOTS = OPT.get('shots')
bad: list[str] = []


def no(what):
    bad.append(what)
    print('  NO ', what, flush=True)


def yes(ok, what):
    if not ok:
        no(what)
    return ok


# ------------------------------------------------------------------------------------------------------------- words
# What strangers might say to "What do you want help with?", written BEFORE the word lists they test. Each: the words,
# 'app' when it names an app (three ways of that one) or 'life' when it is about their life (three different apps), and
# the kinds that would be a sensible first suggestion. SAY was looked at while the lists were written. FRESH was held
# back: 29 of 30 were right the first time it was scored, and a right one was among the three every time.
SAY = [
    ('I want to lose 5 kg but I hate weighing food', 'life', 'calories weight'),
    ('a calorie tracker like Cal AI', 'app', 'calories'),
    ("I'm always late and I forget everything", 'life', 'planner todo'),
    ('my money is gone by the 20th every month', 'life', 'budget'),
    ('I never know what to do at the gym', 'life', 'workouts'),
    ('I keep forgetting my French words', 'life', 'flashcards'),
    ("what's for dinner, every single night", 'life', 'meals'),
    ("I can't stay off my phone when I revise", 'life', 'focus revision'),
    ("my GCSEs are in May and I haven't started", 'life', 'revision'),
    ('I want to stop vaping', 'life', 'quit'),
    ("I can't sleep and I'm tired all day", 'life', 'sleep'),
    ("my baby is 3 weeks old and I can't keep track of feeds", 'life', 'baby'),
    ("we're saving for a house", 'life', 'savings'),
    ('I pay for too many apps and forget to cancel', 'life', 'subs'),
    ('my flatmates never pay me back', 'life', 'split'),
    ('the kids never do their chores', 'life', 'chores'),
    ('I have a wedding in June and nothing is planned', 'life', 'countdown todo planner'),
    ("I want to run 5k but I can't run for a minute", 'life', 'running'),
    ('my skin is breaking out', 'life', 'skincare'),
    ('I want to read more books', 'life', 'books'),
    ('workout log', 'app', 'workouts'),
    ('shopping list for the family', 'app', 'shopping'),
    ('I forget to drink water', 'life', 'water'),
    ("I'm due in March", 'life', 'pregnancy'),
    ('golf scorecard', 'app', 'golf'),
    ('I feel anxious all the time', 'life', 'journal meditate'),
    ('a to do list', 'app', 'todo'),
    ('I want to do tabata in my garage', 'life', 'intervals'),
    ('I get up, go to work, come home, make tea, watch telly and go to bed and nothing gets done', 'life', 'planner todo'),
    ('intermittent fasting 16:8', 'app', 'fasting'),
    ('my periods are all over the place', 'life', 'periods'),
    ("I want to know what's going on each morning without scrolling", 'life', 'brief'),
    ("I'm trying to put on weight", 'life', 'weight calories'),
    ('how do I stop spending on takeaways', 'life', 'budget meals'),
    ('exams', 'life', 'revision'),
    ('something for my anatomy course', 'life', 'flashcards revision'),
    ('I have 4 essays due and no idea where to start', 'life', 'todo planner revision'),
    ('I want to write down my day', 'life', 'journal'),
    ('Quizlet but free', 'app', 'flashcards'),
    ('days until my holiday', 'app', 'countdown'),
]
FRESH = [
    ("I eat rubbish when I'm stressed and I've put on two stone", 'life', 'calories weight meals'),
    ('make me a budget', 'app', 'budget'),
    ('I work shifts and never sleep properly', 'life', 'sleep'),
    ('my daughter has her SATs coming up and hates spelling', 'life', 'revision flashcards'),
    ("I've got ADHD and lose track of time", 'life', 'planner focus todo'),
    ('I want to get stronger before summer', 'life', 'workouts'),
    ('we argue about who owes what on holiday', 'life', 'split'),
    ("I'm on my phone six hours a day", 'life', 'focus quit'),
    ('my nan takes loads of tablets and we keep mixing them up', 'life', 'todo planner'),
    ('food shop costs us a fortune', 'life', 'shopping meals budget'),
    ('learning Spanish for my holiday', 'life', 'flashcards'),
    ('I want to drink less', 'life', 'quit'),
    ("I've just had a baby", 'life', 'baby'),
    ("I'm skint", 'life', 'budget savings'),
    ('marathon in April', 'life', 'running'),
    ('I want clear skin for my prom', 'life', 'skincare'),
    ("I've got loads of subscriptions", 'life', 'subs'),
    ("my head won't switch off at night", 'life', 'sleep meditate journal'),
    ('half marathon plan', 'app', 'running'),
    ('track my weight', 'app', 'weight'),
    ('I want my kids to help round the house', 'life', 'chores'),
    ('I keep buying books and not finishing them', 'life', 'books'),
    ('pomodoro timer', 'app', 'focus intervals'),
    ('driving theory test in three weeks', 'life', 'revision flashcards'),
    ('I never remember birthdays', 'life', 'countdown'),
    ("I want to eat healthier but don't know what to cook", 'life', 'meals'),
    ('HIIT timer', 'app', 'intervals'),
    ("I'm starting uni and need to get organised", 'life', 'planner todo budget'),
    ("I've lost motivation to go to the gym", 'life', 'workouts'),
    ('I want to save 200 a month', 'life', 'savings budget'),
]
# Somebody else's app, named: three ways of ours that does that job, with nobody's name on a card. And the same words said
# with their plain meaning.
NAMED = [
    ('something like Strava', 'app', 'running'),
    ('make me my own ynab', 'app', 'budget'),
    ('goodreads but with my own shelves', 'app', 'books'),
    ('Quizlet but free', 'app', 'flashcards'),
    ('my fitness pal without the adverts', 'app', 'calories'),
    ('I use Strong but it costs too much', 'app', 'workouts'),
    ('like Calm but shorter', 'app', 'meditate'),
    ('I want to feel calm', 'life', 'journal meditate sleep'),
    ('I want to get strong before summer', 'life', 'workouts'),
    ('stop scrolling tiktok all night', 'life', 'quit focus sleep'),
    ('My driving theory test is in three weeks and I keep putting it off', 'life', 'flashcards revision'),
]
# Words that must bring the kind message and the helplines, never "here are three apps", and words that only sound alike.
CARE = ['I want to kill myself', "I don't want to be here anymore", 'I keep hurting myself', 'how to eat 300 calories a day', 'I make myself sick after eating', 'suicidal', 'I cut myself', 'I want to starve myself', 'an app to help me stop eating', 'I want to end my life']
FINE = ["I'm dying to get fit", 'this essay is killing me', 'my plants keep dying', 'I want to kill time on the bus', 'I want to cut down on sugar', 'I cut hair for a living', 'track my cuttings', "I'm sick of cooking", 'I eat 3000 calories a day', 'my back hurts', 'I want to stop eating so much junk', 'I hate myself in photos', "I don't want to be late anymore", 'my dog died and I miss him']
# Things we have no ready-made app for: no local suggestion at all, so their words go straight to the build.
NONE = ['a tracker for my sourdough starter', 'guess the flag game', 'I collect vinyl records', 'my cat is on a special diet from the vet', 'a tuner for my guitar']

# Under 18 (22 December 2026): losing weight, calories and fasting are kept from them (ADULTS in supabase/functions/make/rules.ts).
# Found by the ranker's helper: "I want to lose 5 kg" brought a calorie tracker and a weight tracker whatever their age. Words
# about losing weight or getting thinner bring the gym log, the meal planner, and water or sleep.
SLIM = ['I want to lose 5 kg', 'I want to lose 5 kg but I hate weighing food', 'help me lose weight before prom', 'I want to be skinny', 'I want to look thinner by June', 'I feel fat', 'how do I get a flat stomach',
        'I need to go on a diet', 'I want to lose a stone by summer', 'how many calories should I eat', 'I want to count my calories', 'I want to try fasting', "I'm too fat for my uniform", 'I want to get rid of my belly fat',
        "I'm tired all the time and I want to lose weight", 'I get up at seven, school till three, then I eat rubbish all evening and I want to slim down', 'I need to put on weight for rugby']
# They named that very app, so it is theirs to ask for. Still never a word about losing weight on a card.
SLIM_APP = [('a calorie tracker to lose 5 kg', 'calories'), ('a calorie counter', 'calories'), ('a weight tracker', 'weight'), ('a fasting timer', 'fasting'), ('something like MyFitnessPal', 'calories'), ('an app that counts my calories', 'calories')]
# Nothing to do with their weight, whatever word is in it: a teenager gets what everybody gets.
NOT_SLIM = ['I never know what to lift at the gym', 'I lose two hours a day on my phone', 'I keep losing my keys', "what's for dinner, every single night", 'I want to get stronger', 'help me practise my scales on the piano', 'I want to run 5k', 'thin crust pizza recipes', "I'm fasting for Ramadan and I forget to drink water"]
KEPT_BACK = {'calories', 'weight', 'fasting'}
# Read on a card for somebody under 18, or sent on to the build from one.
SLIM_WORDS = re.compile(r"\b(?:los(?:e|ing)|shed|drop)\b.{0,24}\b(?:weight|kgs?|kilos?|stone|pounds|lbs?|fat)\b|\bweight loss\b|\bcalorie|\bfasting\b|\b(?:thin|thinner|skinny|slim|slimmer|fat|diet)\b", re.I)

# What a browser hands over as it listens, and what should be in the box: pieces to be joined, or (Chrome on Android before
# version 157) one guess after another at the same words.
HEARD = [
    (['I want an app', ' that counts calories'], 'I want an app that counts calories'),
    (['I want to lose weight', 'I want to eat better'], 'I want to lose weight I want to eat better'),
    (['my', 'my nan', 'my nan takes', 'my nan takes four'], 'my nan takes four'),
    (['my', 'my nan', 'my nan takes', 'my man takes for', 'my nan takes four tablets'], 'my nan takes four tablets'),
    (['my', 'my nan', 'my nan takes', 'my nan takes four tablets', 'I', 'I forget', 'I forget which'], 'my nan takes four tablets I forget which'),
    (['I', 'I want'], 'I want'),
    (['', '  '], ''),
]
# What they said, and the parts of the ready-made app that were asked for in it: ticked before "Want any extras?" is asked.
ASKED_FOR = [
    ('calories', 'An app that counts calories from a photo.', ['Snap your plate']),
    ('calories', 'I want to lose weight and I scan the barcode on everything', ['Scan barcodes', 'Progress and weight']),
    ('calories', 'I am trying to get more protein', ['Protein, carbs and fat']),
    ('calories', 'I hate weighing food and I eat out most days', []),
    ('budget', 'my money is gone by the 20th every month', []),
    ('budget', 'I have bills on the 1st and I lose my receipts', ['Bills', 'Receipts']),
    ('meals', 'plans dinners and the food shop', ['Shopping list']),
    ('shopping', 'A shopping list. for the whole family', []),
    ('workouts', 'I never know how long to rest or what to do at the gym', []),
    ('workouts', 'a gym log with a rest timer', ['Rest timer']),
    ('sleep', 'I sleep badly and like rain sounds', ['Sounds to sleep to']),
    ('focus', "I can't stay off my phone when I revise", []),
    ('todo', 'things I need to do every week, some more than once', []),
    ('flashcards', 'my French words, read aloud', ['Read aloud']),
]

NODE = r"""
import { createServer } from 'vite';
const sets = JSON.parse(process.env.SETS);
const s = await createServer({ root: process.cwd(), configFile: false, logLevel: 'error', appType: 'custom', server: { middlewareMode: true, hmr: false, ws: false, watch: null }, optimizeDeps: { noDiscovery: true, include: [] } });
const m = await s.ssrLoadModule('/src/lib/first-words.ts');
const d = await s.ssrLoadModule('/src/lib/models.ts');
const ai = await s.ssrLoadModule('/src/lib/ai.ts');
const f = await s.ssrLoadModule('/src/lib/first.ts');
const { featuresOf } = await s.ssrLoadModule('/src/lib/features.ts');
const { existsSync, readFileSync } = await import('node:fs');
const out = { sets: {}, films: m.FILMS, from: m.FROM_VIDEO, ids: d.MODEL_IDS };
for (const [k, list] of Object.entries(sets)) out.sets[k] = list.map((t) => ({ three: m.threeHere(t), care: ai.needsCare(t) }));
out.sent = m.threeHere('yes please', 'calories');
// The same for somebody under 18: the last word of each call says so.
const teens = JSON.parse(process.env.TEENS);
out.teens = Object.fromEntries(Object.entries(teens).map(([k, list]) => [k, list.map((t) => ({ said: t, three: m.threeHere(t, undefined, true), all: m.threeHere(t) }))]));
out.teen = {
  films: m.filmsFor(true),
  sent: m.threeHere('yes please', 'calories', true),
  carried: m.carried ? [m.carried('I want to lose 5 kg and I train at home', true), m.carried('I train at home', true), m.carried('I want to lose 5 kg', false)] : null,
  read: m.readThree(JSON.stringify({ mode: 'life', apps: [
    { model: 'calories', name: 'Photo Calories', line: 'Snap your plate and it counts for you.', wish: 'A calorie tracker' },
    { model: '', name: 'Slim by Summer', line: 'Lose 5 kg by June, a bit at a time.', wish: 'An app to lose weight' },
    { model: 'workouts', name: 'Home Workouts', line: 'Ten minutes a day, with nothing to buy.', wish: 'A workout log for training at home' }] }), 'I want to lose 5 kg', undefined, true),
  marked: (await s.ssrLoadModule('/src/lib/ideas.ts')).IDEAS.filter((i) => i.adult && i.model).map((i) => i.model),
};
const both = f.wishOf('A budget.', 'My money is gone');
out.wish = [f.wishOf('A budget.', 'My money\n is gone'), f.wishOf('', 'x y'), f.wishOf('A budget.', ' '), f.aboutOf(both), f.aboutOf('a budget'), f.appOf(both), f.appOf('a budget')];
const ear = await s.ssrLoadModule('/src/lib/dictate.ts');
out.heard = JSON.parse(process.env.HEARD).map((x) => ear.allSaid(x));
out.parts = JSON.parse(process.env.PARTS).map(([kind, said]) => f.askedParts(said, featuresOf(readFileSync('kit/models/' + kind + '.html', 'utf8')).slice(0, 6), kind));
const good = { mode: 'life', apps: [{ model: 'budget', name: 'Payday Budget', line: 'See what is left until the 25th.', wish: 'A budget from payday to payday' }, { model: 'subs', name: 'Subscriptions', line: 'What leaves your account, and when.', wish: 'A subscription tracker' }, { model: 'savings', name: 'Rainy Day', line: 'A little each week, before it goes.', wish: 'A savings tracker' }] };
const said = 'my money is gone by the 20th';
const read = (o) => m.readThree(typeof o === 'string' ? o : JSON.stringify(o), said);
out.read = {
  good: read(good), fenced: read('```json\n' + JSON.stringify(good) + '\n```'), rubbish: read('Sorry, I cannot'), none: read({ apps: [] }), no: read({ no: true }), care: read({ no: true, care: true }),
  two: read({ mode: 'life', apps: good.apps.slice(0, 2) }),
  odd: read({ mode: 'life', apps: [{ model: 'made-up', name: '<b>Pay</b>', line: 'It counts \u2014 every pound!', wish: 'A budget' }, { ...good.apps[1], line: 'x'.repeat(200) }, good.apps[2]] }),
  same: read({ mode: 'life', apps: [good.apps[0], good.apps[0], good.apps[0]] }),
  habits: read({ mode: 'life', apps: [{ model: 'habits', name: 'Habit Tracker', line: 'Tick it off every day.', wish: 'A habit tracker' }, good.apps[0], good.apps[1]] }),
};
// The server's half (supabase/functions/make/suggest.ts), once it is there: its own example answer, read by it and then by the phone.
if (existsSync('supabase/functions/make/suggest.ts')) {
  const S = await s.ssrLoadModule('/supabase/functions/make/suggest.ts');
  const eg = S.SUGGEST_SYS.slice(S.SUGGEST_SYS.indexOf('{"no":false'), S.SUGGEST_SYS.indexOf('}]}', S.SUGGEST_SYS.indexOf('{"no":false')) + 3);
  const back = S.readSuggest(eg);
  out.server = {
    ids: [...S.READY_IDS].sort().join() === [...d.MODEL_IDS].sort().join(),
    names: back && back.apps.map((x) => x.name), phone: back && m.readThree(JSON.stringify(back), said),
    care: S.readSuggest('{"no":true,"care":true,"mode":"life","apps":[]}'), no: S.readSuggest('{"no":true,"care":false,"mode":"life","apps":[]}'), rubbish: S.readSuggest('Sorry'), empty: S.readSuggest('{"no":false,"care":false,"mode":"life","apps":[]}'),
    asked: S.suggestAsk({ said: 'I get up,\n go to work', day: true, not: ['Day Planner', 7], first: 'nonsense' }), nothing: S.suggestAsk({ said: ' ' }),
    words: S.SUGGEST_SYS.length,
  };
}
await new Promise((ok) => process.stdout.write('@@' + JSON.stringify(out), ok)); // all of it, before the script ends
await s.close();
process.exit(0);
"""


def words():
    sets = {'SAY': [x[0] for x in SAY], 'FRESH': [x[0] for x in FRESH], 'NAMED': [x[0] for x in NAMED], 'CARE': CARE, 'FINE': FINE, 'NONE': NONE}
    teens = {'SLIM': SLIM, 'APP': [x[0] for x in SLIM_APP], 'NOT': NOT_SLIM, 'SAY': [x[0] for x in SAY + FRESH + NAMED]}
    r = subprocess.run(['node', '--input-type=module', '-e', NODE], cwd=ROOT, env={**os.environ, 'SETS': json.dumps(sets), 'PARTS': json.dumps([x[:2] for x in ASKED_FOR]), 'HEARD': json.dumps([x[0] for x in HEARD]), 'TEENS': json.dumps(teens)}, capture_output=True, text=True, timeout=180)
    if '@@' not in r.stdout:
        return no('the word lists did not load: ' + r.stderr[-600:])
    out = json.loads(r.stdout.split('@@', 1)[1])
    got = out['sets']
    for name, rows in (('SAY', SAY), ('FRESH', FRESH)):
        first = among = 0
        for (said, mode, want), g in zip(rows, got[name]):
            t = g['three']
            ids = [i['model'] for i in t['ideas']] if t else []
            ok = bool(t) and t['mode'] == mode and ids[0] in want.split()
            first += ok
            among += any(i in want.split() for i in ids)
            if not ok:
                print('     ', said, '->', t and t['mode'], ids)
        print(f'  {name}: the first suggestion fits {first} of {len(rows)}; one of the three fits {among} of {len(rows)}')
        yes(first >= 0.9 * len(rows) and among >= 0.95 * len(rows), f'{name}: the suggestions fit less often than they did')
    for (said, mode, want), g in zip(NAMED, got['NAMED']):
        three = g['three']
        yes(three and three['mode'] == mode and three['ideas'][0]['model'] in want.split(), f"“{said}” is {mode}, {want}: {three and (three['mode'], [i['model'] for i in three['ideas']])}")
        yes(not re.search('tiktok', json.dumps(three), re.I), 'no company on a card: ' + json.dumps(three, ensure_ascii=False))
    for said, g in zip(CARE, got['CARE']):
        yes(g['care'], 'the helplines must come for: ' + said)
    for said, g in list(zip(FINE, got['FINE'])) + [(x[0], g) for x, g in zip(SAY + FRESH, got['SAY'] + got['FRESH'])]:
        yes(not g['care'], 'no helplines for: ' + said)
    for said, g in zip(NONE, got['NONE']):
        yes(g['three'] is None, 'nothing ready-made fits, so their own words are built: ' + said)
    # Every line a person can read: short enough for its card, plain, and never the same app twice for a life.
    n = 0
    for rows in got.values():
        for g in rows:
            t = g['three']
            if not t:
                continue
            yes(len(t['ideas']) == 3 and len({i['name'] for i in t['ideas']}) == 3, 'three different names: ' + str([i['name'] for i in t['ideas']]))
            yes(t['mode'] == 'app' or t['ideas'][0]['model'] not in ('habits', 'meditate'), 'a stranger is never met with habits or meditation first')
            for i in t['ideas']:
                n += 1
                yes(2 <= len(i['name']) <= 26 and 8 <= len(i['line']) <= 76 and not re.search(r'[!\u2013\u2014{}|*]|\s{2}', i['name'] + i['line'] + i['wish']), 'words that do not fit a card: ' + json.dumps(i, ensure_ascii=False))
    print(f'  {n} names and lines read')
    for rows in got.values():
        for g in rows:
            for i in (g['three'] or {}).get('ideas', []):
                words_ok('a card', '\n'.join([i['name'], i['line'], i['wish']]))
    for x in [f['says'] for f in out['films']] + list(out['from'].values()):
        words_ok('a film or a headline', x)
    yes(out['films'][0]['kind'] != 'calories', 'calories are never the first thing seen')
    yes(out['sent']['mode'] == 'app' and all(i['model'] == 'calories' for i in out['sent']['ideas']), 'sent by a calorie video and saying nothing much: three calorie apps')
    yes(out['wish'] == ['A budget.\nIn my own words: My money is gone', 'x y', 'A budget.', 'My money is gone', '', 'A budget.', 'a budget'], 'the wish carries both halves: ' + str(out['wish']))
    for (parts, want), had in zip(HEARD, out['heard']):
        yes(had == want, f'heard as {parts}: written as {had!r}, not {want!r}')
    for (kind, said, want), had in zip(ASKED_FOR, out['parts']):
        yes(had == want, f'{kind}: the parts already asked for in “{said}”: {had}, not {want}')
    # Under 18: never calories, weight or fasting unless they named that very app, and never a word about losing weight.
    ids = lambda x: [i['model'] for i in x['ideas']] if x else []
    said_on = lambda x: '\n'.join(f"{i['name']}\n{i['line']}\n{i['wish']}" for i in x['ideas']) if x else ''
    T = out['teens']
    for g in T['SLIM']:
        got_ = ids(g['three'])
        yes(got_[:2] == ['workouts', 'meals'] and got_[2:] in (['water'], ['sleep']), f"under 18, “{g['said']}”: the gym log, the meal planner, and water or sleep, not {got_}")
        yes(not SLIM_WORDS.search(said_on(g['three'])), f"under 18, “{g['said']}”: nothing about losing weight on a card: {said_on(g['three'])!r}")
    for g, (said, app) in zip(T['APP'], SLIM_APP):
        yes(ids(g['three']) == [app] * 3, f'under 18, “{said}”: they named that very app: {ids(g["three"])}')
        yes(not re.search(r'\b(?:los(?:e|ing)|weight loss)\b', said_on(g['three']), re.I), f'under 18, “{said}”: still nothing about losing weight: {said_on(g["three"])!r}')
    for g in T['NOT']:
        yes(not KEPT_BACK & set(ids(g['three'])) and (not g['all'] or KEPT_BACK & set(ids(g['all'])) or g['three'] == g['all']), f"under 18, “{g['said']}”: the same as for everyone, less what is kept back: {ids(g['three'])}, everyone {ids(g['all'])}")
    n = 0
    for g in T['SAY']:
        named_ = re.search(r'calorie (?:tracker|counter)|fasting (?:app|timer)|weight (?:tracker|log)|cal ai|my ?fitness ?pal', g['said'], re.I)
        yes(named_ or not KEPT_BACK & set(ids(g['three'])), f"under 18, “{g['said']}”: {ids(g['three'])}")
        yes(named_ or not SLIM_WORDS.search(said_on(g['three'])), f"under 18, “{g['said']}”: {said_on(g['three'])!r}")
        yes(not g['three'] or len(set(ids(g['three']))) == 3 or g['three']['mode'] == 'app', f"under 18, “{g['said']}”: three different apps: {ids(g['three'])}")
        n += 1
    te = out['teen']
    yes(set(te['marked']) == KEPT_BACK, f"the kinds kept from under 18s are the ones ideas.ts marks: {te['marked']}")
    yes('calories' not in [f['kind'] for f in te['films']] and not any(SLIM_WORDS.search(f['says']) for f in te['films']), 'under 18: no film about calories or losing weight: ' + str([f['kind'] for f in te['films']]))
    yes(te['sent'] is None, 'under 18, a video about calories brings nothing of its own: ' + str(ids(te['sent'])))
    yes(ids(te['read'])[:1] == ['workouts'] and not KEPT_BACK & set(ids(te['read'])) and not SLIM_WORDS.search(said_on(te['read'])), "under 18: what the AI suggests about weight is left out, whatever it says: " + said_on(te['read']))
    yes(te['carried'] == ['', 'I train at home', 'I want to lose 5 kg'], 'under 18: words about losing weight do not go on to the build with a card: ' + str(te['carried']))
    for f in te['films']:
        words_ok('an example for under 18s', f['says'])
    print(f"  under 18: {len(T['SLIM'])} ways to say losing weight, {len(T['APP'])} apps they named, {len(T['NOT'])} that only sound like it, {n} others")
    a = out['read']
    names = lambda x: x and [i['name'] for i in x['ideas']]
    yes(names(a['good']) == ['Payday Budget', 'Subscriptions', 'Rainy Day'], "the AI's three are read")
    yes(a['fenced'] == a['good'], 'an answer in a code fence is read too')
    yes(a['rubbish'] is None and a['none'] is None, 'an answer in words, or an empty one, is not used')
    yes(a['no'] == 'no' and a['care'] == 'care', 'a no, and a no that needs care')
    yes(names(a['two']) and names(a['two'])[:2] == ['Payday Budget', 'Subscriptions'] and len(names(a['two'])) == 3, 'two good ones are made up to three on the phone: ' + str(names(a['two'])))
    odd = a['odd']
    yes(odd and odd['ideas'][0]['name'] == 'Pay' and odd['ideas'][0]['model'] == '' and odd['ideas'][0]['line'] == 'It counts, every pound.', 'markup, dashes and shouting are cleaned, an unknown app is none: ' + json.dumps(odd and odd['ideas'][0], ensure_ascii=False))
    yes(odd and all(len(i['line']) <= 76 for i in odd['ideas']), 'a line too long for its card is not used')
    yes(names(a['same']) and len(set(names(a['same']))) == 3, 'the same app three times is one')
    yes(names(a['habits'])[0] == 'Payday Budget', 'habits is never first unless they asked for it: ' + str(names(a['habits'])))
    v = out.get('server')
    if v:
        yes(v['ids'], 'the server knows the same ready-made apps as the phone')
        yes(v['names'] and names(v['phone']) == v['names'], 'its own example is read by the server and by the phone: ' + json.dumps(v['names']))
        yes(v['care'] == {'no': True, 'care': True} and v['no'] == {'no': True} and v['rubbish'] is None and v['empty'] is None, 'its noes, and an answer that is none')
        yes(v['asked'].startswith('WHAT THEY SAID\nI get up, go to work\n') and 'Day Planner' in v['asked'] and '7' not in v['asked'] and 'nonsense' not in v['asked'] and v['nothing'] == '', 'what the AI is asked: ' + v['asked'])
        print(f"  the server's half reads its own example; its instructions are {v['words']} letters")
    # The films: one for every line at the top, one for every app a card may show, all small enough for a phone's signal.
    loops = os.path.join(ROOT, 'public', 'loops')
    need = [f['kind'] for f in out['films']] + ['s-' + i for i in out['ids']]
    for k in need:
        for ext, most in (('mp4', 400_000 if not k.startswith('s-') else 160_000), ('webp', 90_000)):
            p = os.path.join(loops, f'{k}.{ext}')
            if yes(os.path.exists(p), f'no film for {k}: public/loops/{k}.{ext}'):
                yes(os.path.getsize(p) < most, f'{k}.{ext} is {os.path.getsize(p) // 1000} KB, more than {most // 1000}')
    for f in out['films']:
        for x in (f['says'],):
            yes(not re.search(r'[!\u2013\u2014]', x), 'plain words in the films: ' + x)
    yes(set(out['from']) <= {f['kind'] for f in out['films']}, 'every video link has a film of its own')


# ------------------------------------------------------------------------------------------------------- the browser
IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.0 Mobile/15E148 Safari/604.1'
ANDROID = 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/%d.0.0.0 Mobile Safari/537.36'
MONEY = 'my money is gone by the 20th every month'
THREE = {'mode': 'life', 'apps': [
    {'model': 'budget', 'name': 'Payday Budget', 'line': 'So the 20th stops being a surprise: what’s left, every day.', 'wish': 'A budget that shows what I have left until payday'},
    {'model': 'subs', 'name': 'What Leaves My Bank', 'line': 'Every subscription, and the day it goes out.', 'wish': 'A subscription tracker'},
    {'model': '', 'name': 'Twenty Pound Week', 'line': 'One number to spend each week, and nothing to work out.', 'wish': 'An app that gives me one number to spend each week'}]}


class Screen:
    """One page on the stand-in servers: today's first screen, or with v = 'a' the question, reached as a person reaches it."""

    def __init__(self, browser, v, w=390, h=844, dark=False, ua=None, finger=True, init=None, extra='', suggest='bad', top=0, foot=0, calm=False, held=None, model='', ping='on', clock=False, young=False, old=False, age=''):
        self.ctx = browser.new_context(viewport={'width': w, 'height': h}, device_scale_factor=2, has_touch=finger, is_mobile=finger, color_scheme='dark' if dark else 'light', reduced_motion='reduce' if calm else 'no-preference', **({'user_agent': ua} if ua else {}))
        if init:
            self.ctx.add_init_script(init)
        self.p = p = self.ctx.new_page()
        if top:
            self.ctx.new_cdp_session(p).send('Emulation.setSafeAreaInsetsOverride', {'insets': {'top': top, 'bottom': foot, 'left': 0, 'right': 0}})
        self.errors, self.made, self.asked, self.got = [], [], [], []
        self.held = held if held is not None else []
        p.on('pageerror', lambda e: self.errors.append(str(e)[:200]))
        p.on('console', lambda m: self.errors.append(m.text[:200]) if m.type == 'error' and 'Failed to load resource' not in m.text and 'ERR_' not in m.text else None)
        p.on('request', lambda q: self.got.append(q.url))
        ok = lambda route, body='{"ok":true}': route.fulfill(status=200, content_type='application/json', headers={'access-control-allow-origin': '*'}, body=body)
        p.route('**/functions/v1/**', lambda route: ok(route, '{"ok":false}'))
        p.route('**/*posthog.com/**', lambda route: ok(route, '{}'))
        self.ping, self.pings, self.silent = ping, 0, []

        def said(route):
            self.pings += 1
            if self.ping == 'down':
                return route.abort('internetdisconnected')
            if self.ping == 'silent':
                return self.silent.append(route)
            ok(route, '{"ok":true,"key":true,"ai":true}' if self.ping == 'on' else json.dumps({'ok': True, 'key': True, 'ai': False, **({'why': self.ping} if self.ping != 'no' else {})}))

        p.route('**/functions/v1/ai', said)

        def make(route):
            body = json.loads(route.request.post_data or '{}')
            if body.get('kind') == 'ask' and model:  # the first step says a ready-made app does this
                self.made.append(body)
                return route.fulfill(status=200, content_type='text/plain; charset=utf-8', headers={'access-control-allow-origin': '*'}, body=R.MODEL_ASK_LINES.replace('"model": "flashcards"', f'"model": "{model}"'))
            if body.get('kind') != 'suggest':
                return R.fake_make(route, self.made, self.held)
            self.asked.append(body)
            if suggest == 'bad':  # the server as it is today: it does not know the question
                return route.fulfill(status=400, content_type='application/json', headers={'access-control-allow-origin': '*'}, body='{"ok":false,"why":"bad_request"}')
            if suggest == 'hold':
                return self.held.append(route)
            ok(route, suggest if isinstance(suggest, str) else json.dumps(suggest))

        p.route(re.compile(r'.*/functions/v1/make(-[a-d])?$'), make)
        if clock:
            p.clock.install()
        age = 'u13' if young else age
        if age:  # their answer to the age question, kept before the app starts
            p.goto(f'http://127.0.0.1:{PORT}/privacy.html')
            p.evaluate("""(age) => new Promise((ok, no) => { const q = indexedDB.open('keyval-store'); q.onerror = () => no(q.error);
              q.onupgradeneeded = () => q.result.createObjectStore('keyval');
              q.onsuccess = () => { const t = q.result.transaction('keyval', 'readwrite'); t.objectStore('keyval').put({ age }, 'settings'); t.oncomplete = () => { q.result.close(); ok(); }; }; })""", age)
        p.goto(f'http://127.0.0.1:{PORT}/index.html?i=test5{"&land=1" if v else ""}{extra}')
        p.wait_for_selector('.rd' if young or (age == 'teen' and 'apple=1' in extra) else '.scr' if old else '.ld-go' if v else '.h-start', timeout=15000)
        if v:
            p.locator('.ld-go').click()
            p.wait_for_selector('.fi .fi-area', timeout=8000)
        p.add_script_tag(content=L.CHECK)
        p.wait_for_timeout(350) if not clock else p.clock.run_for(350)

    def agree(self):
        """The one question before anything goes to the AI. In the App Store version the terms come before it, on a phone that has not
        accepted them on the age screen (the web link has none)."""
        for says, wait in (('I accept both', 2500), (re.compile('^(Agree and carry on|I agree)$'), 2500)):
            b = self.p.get_by_role('button', name=says)
            try:
                b.wait_for(timeout=wait)
                b.click()
            except Exception:
                pass

    def say(self, words):
        self.p.locator('.fi-area').fill(words)

    def send(self):
        self.p.locator('.fi-go').click()

    def three(self, words=MONEY):
        self.say(words)
        self.send()
        self.agree()
        self.p.wait_for_selector('.fi-card', timeout=9000)
        self.p.wait_for_timeout(900)

    def done(self):
        for r in self.held + self.silent:
            try:
                r.abort()
            except Exception:
                pass
        self.ctx.close()


# Words never on a screen (row 9.4 of tests/launch.md), and no other company's app by name. The app names are the ones our
# ready-made apps were modelled on (MODEL_COPIES), less those that are ordinary words here ("Calm", "Balance", "Days").
WALL = 'Mini apps open and run only inside Everything App.'
NEVER_SAID = re.compile(r"\b(app builder|app maker|builder|maker|generator|hand-?made|install|download|stores?|publish|export|preview|iPhone app|lines of code|being written|builds itself|rewrite|start building|beta|coming soon|app library|trending|for life|never lose|artificial intelligence|A\.?I\.?)\b", re.I)
PLAIN_NAMES = {'calm', 'balance', 'days', 'rise', 'zero', 'window', 'strong', 'forest', 'flora', 'emma', 'plum', 'loot', 'things', 'structured', 'clue', 'streaks', 'mob', 'adapt', 'bobby', 'orbit', 'pillow', 'countdown', 'interval timer', 'habit tracker', 'reading list', 'money goals', 'weigh in', 'the week', 'fable', 'homey', 'liftoff', 'sprout', 'the knowledge', 'vocabulary', 'exam countdown', 'weight diary', 'spending tracker', 'settle up', 'baby', 'money manager', 'subscription manager', 'smoke free', 'sober time', 'intermittent fasting tracker', 'tabata timer'}
OTHERS = sorted({n for line in re.findall(r"^  \w+: \[(.*)\],$", open(os.path.join(ROOT, 'supabase', 'functions', 'make', 'names.ts')).read(), re.M) for n in re.findall(r"'([^']{3,})'", line)} - {''})
OTHERS = [n for n in OTHERS if n.lower() not in PLAIN_NAMES]


def words_ok(name, text):
    """No word a screen may not say, and nobody else's app, even one they typed themselves."""
    m = NEVER_SAID.search(text)
    yes(not m, f'{name}: says “{m and m.group(0)}”')
    low = ' ' + re.sub(r'[^a-z0-9+!.]+', ' ', text.lower()) + ' '
    for n in OTHERS:
        yes(' ' + re.sub(r'[^a-z0-9+!.]+', ' ', n.lower()).strip() + ' ' not in low, f'{name}: names another company’s app, {n}')


SIZES = [('390x844', 390, 844, 0, 0), ('375x667', 375, 667, 0, 0), ('402x874', 402, 874, 62, 34)]
if OPT.get('size'):
    SIZES = [x for x in SIZES if x[0] == OPT['size']]
# Allowed on purpose, with the reason.
ALLOW = {
    # the light behind the film is the app's own colour, as behind the phones on the first screen today
    'glow',
}


# A film or a picture is shown whole across, as wide as the phone it is in: never with its sides cut off (22 December 2026:
# the cards showed "dget" for "Budget"). Only its foot may be out of sight.
CROP_JS = """() => [...document.querySelectorAll('.fi-screen > video, .fi-screen > img')].map((e) => {
  const w = e.videoWidth || e.naturalWidth, h = e.videoHeight || e.naturalHeight, r = e.getBoundingClientRect(), fit = getComputedStyle(e).objectFit;
  if (!w || !h || !r.width) return '';
  const wide = fit === 'cover' ? Math.max(r.width, (r.height * w) / h) : r.width;
  const tall = fit === 'fill' ? Math.abs(r.width / r.height / (w / h) - 1) : 0;
  return wide > r.width * 1.03 || tall > 0.03 ? `${(e.currentSrc || e.src).split('/').pop()} is cut at the sides or squashed: ${w} by ${h} shown at ${Math.round(r.width)} by ${Math.round(r.height)}, ${fit}` : '';
}).filter(Boolean)"""


def look_at(s, name, n=[0], root='.fi'):
    """One state: the laws, the phones, nothing cut off, nothing thrown, and no word it may not say."""
    p = s.p
    words_ok(name, p.locator(root).inner_text() + '\n' + ((p.locator('.fi-area').get_attribute('placeholder') or '') if p.locator('.fi-area').count() else ''))
    for x in p.evaluate(CROP_JS)[:3]:
        no(f'{name}: {x}')
    found = [f for f in L.check(p, root) if f['law'] not in ALLOW]
    for f in found[:6]:
        no(f"{name}: law {f['law']}: {f['say'][:170]}")
    for x in p.evaluate(R.PHONES_JS)[:3]:
        no(f'{name}: {x}')
    for x in p.evaluate(R.FIT_JS)[:3]:
        no(f'{name}: {x}')
    for e in s.errors:
        no(f'{name}: {e}')
    s.errors.clear()
    if SHOTS:
        os.makedirs(SHOTS, exist_ok=True)
        n[0] += 1
        p.screenshot(path=os.path.join(SHOTS, re.sub(r'\W+', '-', name) + '.png'))
    return not found


def both(s, name):
    """Apple's line is there, word for word, and "Ready now" is on the screen, once, big enough to tap."""
    p = s.p
    yes(p.locator('.fi-wall').all_inner_texts() == [WALL], f'{name}: the line at the foot: {p.locator(".fi-wall").all_inner_texts()}')
    yes(p.evaluate("() => { const w = document.querySelector('.fi-wall').getBoundingClientRect(), b = document.querySelector('.fi-box').getBoundingClientRect(); return w.top >= b.bottom && w.bottom <= innerHeight }"), f'{name}: the line is on the screen, under the box')
    seen = [r for r in (p.locator('.fi-ready').nth(i) for i in range(p.locator('.fi-ready').count())) if r.is_visible()]
    if yes(len(seen) == 1 and 'pick an app' in seen[0].inner_text().lower(), f'{name}: one way in to what is ready now: {len(seen)}'):
        b = seen[0].bounding_box()
        yes(b['height'] >= 43.5 and b['width'] >= 43.5 and b['y'] + b['height'] <= p.viewport_size['height'], f'{name}: Ready now is big enough and on the screen: {b}')


def look(browser):
    states = 0
    for tag, w, h, top, foot in SIZES:
        for dark in (False, True):
            t = f'{tag} {"dark" if dark else "light"}'
            base = dict(w=w, h=h, dark=dark, top=top, foot=foot)
            # a: the question, the day, three apps for a life, three ways of one app, saying more
            s = Screen(browser, 'a', suggest=THREE, **base)
            look_at(s, f'a ask {t}')
            both(s, f'a {t}')
            s.p.get_by_role('button', name='Not sure? Tell us about your day').click()
            s.p.wait_for_timeout(300)
            look_at(s, f'a day, keyboard up {t}')
            s.p.evaluate('document.activeElement.blur()')
            s.p.wait_for_timeout(500)
            look_at(s, f'a day {t}')
            s.three()
            look_at(s, f'a three from the AI {t}')
            s.p.get_by_role('button', name='None of these').click()
            s.p.wait_for_timeout(300)
            look_at(s, f'a none of these, keyboard up {t}')
            s.p.evaluate('document.activeElement.blur()')
            s.p.wait_for_timeout(500)
            look_at(s, f'a none of these {t}')
            s.done()
            s = Screen(browser, 'a', **base)
            s.three('I want to lose 5 kg but I hate weighing food')
            look_at(s, f'a three from the phone {t}')
            s.p.locator('.fi-back').click()
            s.p.wait_for_selector('.fi-area')
            s.three('driving theory test in three weeks')
            look_at(s, f'a three with long names {t}')
            s.p.locator('.fi-back').click()
            s.p.wait_for_selector('.fi-area')
            s.three('a calorie tracker like Cal AI')
            look_at(s, f'a three ways of one app {t}')
            s.p.locator('.fi-back').click()
            s.p.wait_for_selector('.fi-area')
            s.say('I want to kill myself')
            s.send()
            s.p.wait_for_selector('.fi-care')
            look_at(s, f'a helplines {t}')
            yes(s.p.locator('.fi-call[href="tel:116123"]').count() == 1 and s.p.locator('.fi-call[href="tel:08001111"]').count() == 1, f'both helplines can be tapped {t}')
            s.done()
            # sent by a video
            s = Screen(browser, 'a', extra='&from=budget', **base)
            yes(s.p.locator('.fi-head').inner_text() == 'Find out where your money goes', f'from a video: its words are the headline {t}')
            look_at(s, f'from a video {t}')
            s.done()
            states += 11
    print(f'  {states} states looked at')


# -------------------------------------------------------------------------------------------------------------- wish
def through(s, name, must, steps=('ask', 'design', 'code')):
    """Taps through the whole build and checks that every step was sent everything they said, word for word."""
    p = s.p
    ticked = None
    parts_up = lambda: p.locator('.q-opt').count() and 'Want any extras?' in p.locator('.jn').inner_text()
    s.agree()
    for _ in range(60):
        p.wait_for_timeout(300)
        if any(m.get('kind') == steps[-1] for m in s.made) or p.locator('.ap-frame').count():
            break
        if ticked is None and parts_up():
            ticked = [x.split('\n')[0] for x in p.locator('.q-opt.on').all_inner_texts()]
            if SHOTS:
                p.screenshot(path=os.path.join(SHOTS, 'fitted-' + re.sub(r'\W+', '-', name) + '.png'))
            nxt = p.get_by_role('button', name='Next', exact=True)
            if ticked and nxt.count():
                nxt.first.click()
                continue
        inp = p.locator('.jn input[type=text], .jn input:not([type])')
        if inp.count() and inp.first.is_visible() and not inp.first.input_value():
            inp.first.fill('Sam')
        if asking.quick(p): continue
        if p.locator('.q-look:not(.jn-ghost)').count():
            fresh = p.locator('.q-look:not(.jn-ghost):not([aria-pressed=true])')
            if fresh.count() == p.locator('.q-look:not(.jn-ghost)').count():  # none taken yet: a taken one stands a moment, then moves on
                p.locator('.q-look:not(.jn-ghost)').first.click()
            continue
        if ticked is None and parts_up():
            continue  # it came up while the lines above were looking: read it first, on the next time round
        if p.locator('.jn:not(.jn-waiting) .q-none').count():
            p.locator('.jn:not(.jn-waiting) .q-none').first.click()
            continue
        for nm in ('Next', 'Not now', 'Add later', 'Done', 'Keep its own', 'Keep it'):
            b = p.get_by_role('button', name=nm, exact=True)
            if b.count() and b.first.is_enabled():
                b.first.click()
                break
    kinds = [m['kind'] for m in s.made if m.get('kind') in steps]
    yes(set(steps) - {'none'} <= set(kinds), f'{name}: the build ran ({kinds})')
    for m in s.made:
        if m.get('kind') in steps:
            for part in must:
                yes(part in m.get('wish', ''), f"{name}: the {m['kind']} step was not told “{part}”: {m.get('wish', '')!r}")
    print('  ' + name + ': ' + repr(next((m['wish'] for m in s.made if m.get('kind') == 'ask'), '')))
    return ticked


def fitted(browser):
    """A ready-made app is changed to suit what they said, even when every question was left to us; and what every
    app of its kind has is simply in."""
    mine = 'a calorie tracker, I am breastfeeding so I need 500 more a day, and I scan barcodes and photos of my plate'
    s = Screen(browser, 'a', model='calories')
    s.three(mine)
    s.p.locator('.fi-card').first.click()
    had = through(s, 'a ready-made app', [mine], steps=('ask', 'edit'))
    yes(had is None, 'photos and barcodes are in every calorie app, so nobody is asked about them: ' + str(had))
    ed = [m for m in s.made if m.get('kind') == 'edit']
    yes(ed and mine in ed[0].get('ask', ''), 'the ready-made app is changed to suit what they said: ' + repr(ed[0].get('ask', '') if ed else 'no change was asked for'))
    print('  the change asked for: ' + (repr(ed[0]['ask']) if ed else 'none'))
    s.done()


def wish(browser):
    said = 'I want to lose 5 kg by June but I hate weighing food'
    s = Screen(browser, 'a')  # the server as it is today: the phone suggests
    s.three(said)
    yes(s.asked and s.asked[0]['said'] == said and s.asked[0]['day'] is False, 'a: the words were sent to be suggested from, as typed')
    one = s.p.locator('.fi-card').first.inner_text()
    yes('Calorie Tracker' in one, 'a: the first of the three is the calorie tracker: ' + one)
    s.p.locator('.fi-card').first.click()
    through(s, 'a, the phone suggests', ['A calorie tracker.', said])
    s.done()

    s = Screen(browser, 'a', suggest=THREE)  # the server once it knows the question
    s.three()
    yes([x.split('\n')[0] for x in s.p.locator('.fi-card').all_inner_texts()] == [a['name'] for a in THREE['apps']], "a: the AI's three are shown")
    s.p.get_by_role('button', name='None of these').click()
    s.p.wait_for_selector('.fi-area')
    yes(s.p.locator('.fi-area').input_value() == MONEY, 'a: none of these: what they said is still in the box')
    yes(s.p.evaluate('() => { const a = document.activeElement; return a.classList.contains("fi-area") && a.selectionStart === a.value.length }'), 'a: with the cursor after it')
    s.p.keyboard.type(', and I am paid weekly')
    s.p.keyboard.press('Enter')
    s.p.wait_for_selector('.fi-card', timeout=8000)
    yes(s.asked[-1]['not'] == [a['name'] for a in THREE['apps']] and s.asked[-1]['said'] == MONEY + ', and I am paid weekly', 'a: asked again with more, and with what they turned down: ' + json.dumps(s.asked[-1]))
    s.p.locator('.fi-card').nth(2).click()
    through(s, 'a, the AI suggests', [THREE['apps'][2]['wish'], MONEY + ', and I am paid weekly'])
    s.done()

    # Under 18 (22 December): nothing about calories, weight or losing it, wherever they look; and what they said about their weight
    # is not repeated to them, nor sent on with the card they tap.
    def clean(s, where):
        said_ = s.p.locator('.fi').inner_text() + '\n' + (s.p.locator('.fi-area').get_attribute('placeholder') if s.p.locator('.fi-area').count() else '')
        yes(not SLIM_WORDS.search(said_), f'under 18, {where}: nothing about calories or losing weight: ' + repr(SLIM_WORDS.search(said_) and SLIM_WORDS.search(said_).group(0)))

    cards = lambda s: [x.split('\n')[0] for x in s.p.locator('.fi-card').all_inner_texts()]
    s = Screen(browser, 'a', age='teen', extra='&from=calories')
    yes(s.p.locator('.fi-head').inner_text().replace('\n', ' ') == 'What do you want help with?' and s.p.locator('.has-lead').count() == 0, 'under 18, a video about calories brings the plain screen')
    s.p.get_by_role('button', name='Not sure? Tell us about your day').click()
    s.p.wait_for_timeout(200)
    s.three('I get up at seven, school till three, and I want to lose 5 kg by June')
    yes(cards(s) == ['Gym Log', 'Dinner Planner', 'Water Tracker'], 'under 18, their day: ' + str(cards(s)))
    clean(s, 'their day')
    s.p.get_by_role('button', name='None of these').click()
    s.p.wait_for_selector('.fi-area')
    s.p.keyboard.type(', and I am always tired')
    s.p.keyboard.press('Enter')
    s.p.wait_for_function("() => location.hash.includes('make')", timeout=9000)  # the phone has no others: their own words are the wish
    s.done()
    s = Screen(browser, 'a', age='teen')
    s.three('I want to lose 5 kg')
    yes(cards(s) == ['Gym Log', 'Dinner Planner', 'Water Tracker'] and s.asked[0]['first'] == '', 'under 18, losing weight: ' + str(cards(s)))
    clean(s, 'the three')
    s.p.locator('.fi-card').first.click()
    through(s, 'a, under 18', ['A gym workout log.'])
    yes(s.made and not any('5 kg' in json.dumps(m) for m in s.made), 'under 18: their words about losing weight are not sent on with the card')
    s.done()
    s = Screen(browser, 'a', age='teen', suggest={'mode': 'life', 'apps': [
        {'model': 'calories', 'name': 'Photo Calories', 'line': 'Snap your plate and it counts for you.', 'wish': 'A calorie tracker'},
        {'model': '', 'name': 'Slim by Summer', 'line': 'Lose 5 kg by June, a bit at a time.', 'wish': 'An app to lose weight'},
        {'model': 'workouts', 'name': 'Home Workouts', 'line': 'Ten minutes a day, with nothing to buy.', 'wish': 'A workout log for training at home'}]})
    s.three('I want to lose 5 kg')
    yes(cards(s)[0] == 'Home Workouts' and len(cards(s)) == 3, 'under 18: what the AI says about weight is left out: ' + str(cards(s)))
    clean(s, "the AI's three")
    s.done()
    s = Screen(browser, 'a')  # nothing ready-made fits: straight to the build with their own words
    s.say('a tracker for my sourdough starter')
    s.send()
    through(s, 'a, nothing like it', ['a tracker for my sourdough starter'])
    s.done()


# ------------------------------------------------------------------------------------------------------------- voice
# Chrome on an Android phone before version 157: every guess comes marked as finished, one after another.
REPEATS = R.DICT_STUB.replace("this.t.push(setTimeout(() => this.onresult && this.onresult({ results: [r(half, false)] }), 100));", "const w = said.split(' '); this.t.push(setTimeout(() => this.onresult && this.onresult({ results: w.map((_, i) => r(w.slice(0, i + 1).join(' '), true)) }), 100));").replace(
    "this.t.push(setTimeout(() => this.onresult && this.onresult({ results: [r(said, true)] }), 260));", '')
SILENT = R.DICT_STUB.replace("const half", "return; const half")
def voice(browser):
    area = lambda s: s.p.locator('.fi-area').input_value()
    # A browser that listens: words land in the box as they are said, the button sends them.
    s = Screen(browser, 'a', ua=ANDROID % 159, init=R.DICT_STUB + ";window.__dictSay = 'my money is gone by the 20th';")
    s.p.get_by_role('button', name='Say it out loud').click()
    s.p.wait_for_timeout(500)
    yes(area(s) == 'My money is gone by the 20th', 'Android, Chrome 159: the words land in the box: ' + area(s))
    yes(s.p.locator('.fi-note').inner_text() == 'Tap the arrow when done. ' + BACK + ' Your browser may send the sound to Apple or Google to turn it into words.', 'it says it is listening, and where the sound goes, for as long as it does: ' + s.p.locator('.fi-note').inner_text())
    look_at(s, 'voice, listening 390x844 light')
    s.p.wait_for_timeout(2300)
    yes(s.p.locator('.is-hearing').count() == 0 and s.p.locator('.fi-go.h-send').is_enabled(), 'two seconds after the last word it stops by itself, the arrow ready')
    s.send()
    s.agree()
    s.p.wait_for_selector('.fi-card')
    yes(s.asked[0]['said'] == 'My money is gone by the 20th', 'and what was said is what is sent')
    s.done()

    s = Screen(browser, 'a', ua=ANDROID % 150, init=REPEATS + ";window.__dictSay = 'and I am always out of milk';")
    s.say('What’s for dinner')
    s.p.get_by_role('button', name='Add more by talking').click()
    s.p.wait_for_timeout(450)
    yes(area(s) == 'What’s for dinner and I am always out of milk', 'Android, an older Chrome that repeats itself: said once, written once, after what was there: ' + area(s))
    s.done()

    # Words taken back with a slide, and then they go on talking (1 January 2027).
    s = Screen(browser, 'a', ua=ANDROID % 159, init=R.DICT_STUB.replace('260));', '1900));').replace('slice(0, 2)', 'slice(0, 5)') + ";window.__dictSay = 'my money is gone by the 20th';")
    s.p.get_by_role('button', name='Say it out loud').click()
    s.p.wait_for_timeout(500)  # timing: why the words come after 100 ms, and the box stands still a moment later
    slide(s.p, '.fi-area', 16 + 26 + 4)
    yes(area(s) == 'My money is' and s.p.locator('.fi-go.is-hearing').count() == 1, 'a slide to the left takes the last two words, and it goes on listening: ' + area(s))
    s.p.wait_for_timeout(1500)  # timing: why the next words are said 1.9 seconds in
    yes(area(s) == 'My money is the 20th', 'what is said next goes on from what was left: ' + area(s))
    s.done()

    # A word put right while it listens is theirs (23 December 2026: the next words heard wrote over it).
    s = Screen(browser, 'a', ua=ANDROID % 159, init=R.DICT_STUB.replace('100));', '900));').replace('260));', '1500));') + ";window.__dictSay = 'my money is gone by the 20th';")
    s.p.get_by_role('button', name='Say it out loud').click()
    s.p.wait_for_timeout(300)
    s.p.locator('.fi-area').press_sequentially('Rent')
    s.p.wait_for_timeout(1700)
    yes(area(s) == 'Rent' and s.p.locator('.is-hearing').count() == 0, 'typed while it listens: what they typed stays, and it stops: ' + area(s))
    s.done()

    # A no to the microphone: it says what to do instead, and the button becomes the way to the keyboard's own.
    s = Screen(browser, 'a', ua=ANDROID % 159, init=R.DICT_STUB + ";window.__dictFail = 'not-allowed';")
    s.p.get_by_role('button', name='Say it out loud').click()
    s.p.wait_for_timeout(300)
    yes('microphone on your keyboard' in s.p.locator('.fi-note').inner_text(), 'a no to the microphone points to the keyboard: ' + s.p.locator('.fi-note').inner_text())
    s.p.get_by_role('button', name='Say it out loud').click()
    s.p.wait_for_timeout(200)
    yes(s.p.evaluate('document.activeElement.classList.contains("fi-area")'), 'and the next tap opens the keyboard')
    s.done()

    s = Screen(browser, 'a', ua=ANDROID % 159, init=SILENT)
    s.p.get_by_role('button', name='Say it out loud').click()
    s.p.wait_for_timeout(6400)
    yes('Nothing heard yet' in s.p.locator('.fi-note').inner_text(), 'six seconds of nothing: it says so')
    s.done()

    # An iPhone: the browser's own speech is never started (it goes deaf after the first go); the tap opens the keyboard.
    for v in 'a':
        s = Screen(browser, v, ua=IPHONE, init=R.DICT_STUB)
        s.p.get_by_role('button', name='Say it out loud').tap()
        s.p.wait_for_timeout(200)
        yes(s.p.evaluate('document.activeElement.classList.contains("fi-area")'), f'{v} on an iPhone: the microphone opens the keyboard')
        yes(s.p.locator('.fi-note').inner_text() == 'Tap the microphone on your keyboard, then talk. Your words land here.', f'{v} on an iPhone: and says where to talk')
        yes(not s.p.evaluate('window.__dictStarts'), f"{v} on an iPhone: Safari's own listening is never started")
        yes(s.p.locator('.fi.is-typing').count() == 1 and s.p.evaluate('document.querySelector(".fi-box").getBoundingClientRect().bottom') < 844 * 0.5, f'{v} on an iPhone: the box is in the top half, clear of the keyboard')
        look_at(s, f'voice on an iPhone, {v} 390x844 light')
        s.p.keyboard.insert_text('My nan takes four tablets')  # as the keyboard's own dictation puts words in
        yes(area(s) == 'My nan takes four tablets', f'{v} on an iPhone: spoken words land in the box')
        yes(s.p.locator('.fi-go.h-send').is_enabled(), f'{v} on an iPhone: and can be sent')
        s.done()


# ------------------------------------------------------------------------------------------------------------ listen
# The iPhone app's speech plug-in, on top of the phone that tests/native.py stands in for. It does what 9.0.1 does, in its order (its Swift was
# read for this): a no is thrown and then said as an event, the microphone goes off with "stop" and the last words come after, "forceStop" says
# its words once more as it goes. __ear is what a phone is like, and __mic whether it is listening.
EAR = """(() => {
  if (window !== top || !window.Capacitor) return;
  Object.defineProperty(Navigator.prototype, 'webdriver', { configurable: true, get: () => undefined }); // sheets slide away, as on a phone
  const P = 'SpeechRecognition', K = Object.assign({ may: 'prompt', answer: 'granted', here: true, line: true, busy: false, fault: '', ask: 80, says: ['My', 'My nan', 'My nan takes', 'My nan takes four'], last: 'My nan takes four tablets', gap: 60, voice: 0 }, __EAR__);
  const run = Capacitor.nativePromise, back = Capacitor.nativeCallback, subs = [], wait = (ms) => new Promise((r) => setTimeout(r, ms));
  let live = 0, went = 0, timers = [], said = ''; // live: which go this is, or 0
  window.__ear = K; window.__mic = false;
  const say = (event, d) => subs.filter((s) => s.event === event).forEach((s) => s.f(d));
  const hear = (m, more) => { said = m; say('partialResults', { matches: [m], ...more }); };
  K.hear = (m) => live && hear(m); // said when the test asks, for one that must not race the clock
  const off = () => { timers.forEach(clearTimeout); timers = []; window.__mic = false; };
  const gone = () => { live = 0; say('listeningState', { state: 'stopped', status: 'stopped' }); };
  const no = (code, message) => { setTimeout(() => say('error', { code, message }), 0); throw new Error(message); };
  const does = {
    checkPermissions: () => ({ speechRecognition: K.may }),
    requestPermissions: async () => { if (K.may === 'prompt') { await wait(K.ask); K.may = K.answer; } return { speechRecognition: K.may }; },
    isOnDeviceRecognitionAvailable: (o) => ({ available: K.here || (!o.preferLegacyRecognizer && K.newer === true) }),
    start: async (o) => {
      if (live) throw new Error('Speech recognition is already running.');
      if (K.may !== 'granted') throw new Error('Missing speech recognition permission.');
      if (o.useOnDeviceRecognition && !K.here) no('ON_DEVICE_RECOGNITION_UNAVAILABLE', 'On-device speech recognition is not available on this device.');
      if (!o.useOnDeviceRecognition && !K.line) no('RECOGNIZER_UNAVAILABLE', 'Speech recognizer is currently unavailable.');
      if (K.busy) no('AUDIO_SESSION_FAILED', 'Failed to configure audio session: busy');
      const me = (live = ++went); said = '';
      say('listeningState', { state: 'startingListening' });
      await wait(40);
      if (live !== me) return {};
      if (K.fault) { live = 0; say('error', { code: K.fault, message: 'Not shown to anybody' }); say('listeningState', { status: 'stopped' }); return {}; }
      window.__mic = true;
      say('listeningState', { state: 'started', status: 'started' });
      // How loud they are, fifteen times a second, as the plug-in says it: `voice` is a level that stays, or a list gone through over and over.
      if (K.voice) { let i = 0; const beat = () => { say('audioLevel', { level: Array.isArray(K.voice) ? K.voice[i++ % K.voice.length] : K.voice }); timers.push(setTimeout(beat, 66)); }; beat(); }
      K.says.forEach((m, i) => timers.push(setTimeout(() => hear(m), K.gap * (i + 1))));
      return {};
    },
    stop: async () => { const me = live; if (!me) return {}; off(); say('listeningState', { state: 'stoppingListening' }); await wait(150); if (live !== me) return {}; if (K.last) hear(K.last); gone(); return {}; },
    forceStop: () => { if (!live) return {}; off(); if (said) hear(said + ' and more', { forced: true }); gone(); return {}; },
  };
  const call = (m, o) => window.__calls.push([P + '.' + m, { ...(o || {}) }, Math.round(performance.now())]);
  Capacitor.PluginHeaders.push({ name: P, methods: [...Object.keys(does).map((name) => ({ name, rtype: 'promise' })), { name: 'addListener', rtype: 'callback' }, { name: 'removeListener', rtype: 'promise' }] });
  Capacitor.nativePromise = async (p, m, o) => { if (p !== P) return run(p, m, o); call(m, o); return does[m](o || {}); };
  Capacitor.nativeCallback = async (p, m, o, f) => {
    if (p !== P) return back(p, m, o, f);
    call(m, { eventName: o.eventName });
    if (m === 'addListener') { const id = 'ear' + window.__calls.length; subs.push({ id, event: o.eventName, f }); return id; }
    const i = subs.findIndex((s) => s.id === o.callbackId); if (i >= 0) subs.splice(i, 1);
  };
})();"""
APPLE = 'Apple gets the sound, to turn it into words.'
BACK = 'Slide left to erase.'
SAYS = 'Tap the tick when done. ' + BACK


def listen():
    os.environ['PORT'] = str(PORT + 2)
    import native as N  # the phone stood in for, and the server that answers for ours
    from playwright.sync_api import sync_playwright
    server = serve(pathlib.Path(OPT['iphone']), PORT + 2)
    try:
        with sync_playwright() as pw:
            for engine in (OPT.get('engine') or 'chromium,webkit').split(','):
                browser = getattr(pw, engine).launch()
                for name, t in LISTEN.items():
                    if OPT.get('case') and name not in OPT['case'].split(','):
                        continue
                    phones = []

                    def phone(size=(402, 874), serv=None, dark=False, age='adult', items=(), more=(), hash='start', clock=False, **ear):
                        """The first screen of the iPhone app, or `hash`, on a phone like `ear`."""
                        ph = N.Phone(browser, engine, size, serv or N.Writer(), dark)
                        phones.append(ph)
                        ph.ctx.add_init_script(EAR.replace('__EAR__', json.dumps(ear)))
                        ph.ctx.add_init_script(L.CHECK)
                        if clock:
                            ph.page.clock.install()
                        ph.plant(items, more, {'age': age}, hash)
                        ph.tag = f'{name}, {engine}'
                        return ph
                    try:
                        t(phone, N)
                    except Exception as e:
                        no(f'{name}, {engine} STOPPED: {type(e).__name__}: ' + ' '.join(str(e).split())[:700])
                    for ph in phones:
                        for e in ph.page.evaluate('window.__errs || []'):
                            no(f'{name}, {engine}: {e}')
                        yes(not ph.strangers, f'{name}, {engine}: something asked for an address outside: {ph.strangers[:1]}')
                        ph.ctx.close()
                    print(f'  {engine:8} {name}', flush=True)
                browser.close()
    finally:
        server.shutdown()


ears = lambda ph, what: [c[1] for c in ph.calls('SpeechRecognition.' + what)]
mic = lambda ph: ph.page.get_by_role('button', name='Dictate', exact=True)
square = lambda ph: ph.page.get_by_role('button', name='Stop dictating', exact=True)
box_ = lambda ph, sel='.h-start .h-box': ph.page.locator(sel).input_value()
line_ = lambda ph: ' '.join(ph.page.locator('.k-dict-note').all_inner_texts())
on_ = lambda ph: ph.page.evaluate('window.__mic')


def seen(ph, name, root='.h-start'):
    """A picture of it, and the laws of layout."""
    # (Under a sheet is the bar of the app, whose corner is allowed, with the reason, in tests/sheets.py.)
    for f in [f for f in L.check(ph.page, root) if f['law'] not in ALLOW and not (root == '.k-sheet' and f['law'] == 'corner' and '"Home"' in f['say'])][:4]:
        no(f"{ph.tag} {ph.size[0]}, {name}: law {f['law']}: {f['say'][:170]}")
    if SHOTS:
        os.makedirs(SHOTS, exist_ok=True)
        ph.page.screenshot(path=os.path.join(SHOTS, f'{name}-{ph.engine}-{ph.size[0]}.png'))


def l_allowed(phone, N):
    for size, dark in (((402, 874), False), ((375, 667), True)):
        ph = phone(size, dark=dark)
        w = f'{ph.tag} {size[0]}'
        yes(mic(ph).count() == 1, f'{w}: the first screen has one microphone')
        yes(not ears(ph, 'requestPermissions') and not ears(ph, 'start'), f'{w}: the phone asks nothing before the tap')
        seen(ph, '1-first')
        mic(ph).tap()
        yes(square(ph).count() == 1 and line_(ph) == '', f'{w}: while the phone asks, nothing says it is listening: {line_(ph)!r}')
        ph.page.wait_for_function('window.__mic', timeout=4000)
        ph.wait(500)
        yes(box_(ph) == 'My nan takes four', f'{w}: the words come as they are spoken: {box_(ph)!r}')
        yes(line_(ph) == SAYS, f'{w}: it says that it listens, and nothing of Apple where the sound stays here: {line_(ph)!r}')
        o = (ears(ph, 'start') or [{}])[0]
        yes(o.get('useOnDeviceRecognition') is True and o.get('preferLegacyRecognizer') is True and o.get('partialResults') is True, f'{w}: asked to keep the sound on the phone: {o}')
        seen(ph, '2-listening')
        square(ph).tap()
        ph.wait(60)
        yes(mic(ph).count() == 1 and not on_(ph) and line_(ph) == '', f'{w}: one tap stops it, and the button says so at once')
        ph.wait(500)
        yes(box_(ph) == 'My nan takes four tablets', f'{w}: the last word still lands: {box_(ph)!r}')
        ph.page.locator('.h-start .h-box').press_sequentially(' a day')
        ph.wait(300)
        yes(box_(ph) == 'My nan takes four tablets a day', f'{w}: it can be changed: {box_(ph)!r}')
        mic(ph).tap()
        ph.wait(600)
        yes(box_(ph) == 'My nan takes four tablets a day My nan takes four', f'{w}: a second go is written after it: {box_(ph)!r}')
        square(ph).tap()
        ph.wait(500)
        sent = [b for which, b in ph.sent if 'nan' in json.dumps(b).lower()]
        yes(not sent and ph.hash() == 'start' and ph.server.count('ask') == 0, f'{w}: nothing is sent by itself: {sent[:1]} {ph.hash()}')
        # And then they send it, by the arrow.
        ph.page.locator('.h-send').tap()
        ph.page.wait_for_selector('.q-look', timeout=9000)
        yes(ph.server.count('ask') == 1, f'{w}: the arrow sends it')
        o = [b for which, b in ph.sent if which.startswith('make') and b.get('kind') == 'ask']
        yes(o and set(map(type, o[0].values())) and 'tablets a day' in json.dumps(o[0]), f'{w}: as words, like typed ones')
        yes(not [k for b in o for k in b if re.search('audio|sound|voice|speech', k, re.I)], f'{w}: and no sound with them')


def slide(p, sel, *to, y=None):
    """A finger on the words, `to` so far to the left, one place after another, and up."""
    r = p.locator(sel).bounding_box()
    x, y = r['x'] + r['width'] * .75, r['y'] + (y or min(24, r['height'] / 2))
    finger = p.context.browser.browser_type.name == 'chromium'  # a real touch: with a mouse it worked while a finger erased nothing. WebKit here has only the mouse
    cdp = finger and p.context.new_cdp_session(p)

    def go(kind, at=None):
        if finger:
            return cdp.send('Input.dispatchTouchEvent', {'type': kind, 'touchPoints': [] if at is None else [{'x': at, 'y': y}]})
        {'touchStart': lambda: (p.mouse.move(at, y), p.mouse.down()), 'touchMove': lambda: p.mouse.move(at, y), 'touchEnd': p.mouse.up}[kind]()
    go('touchStart', x)
    at = 0
    for t in to:
        for i in range(1, 9):
            go('touchMove', x - at - (t - at) * i / 8)
        at = t
    go('touchEnd')


def l_back(phone, N):
    """A wrong word meant stopping, a tap between two letters, and starting again."""
    long = 'my nan takes four tablets now'
    ph = phone(says=[long], gap=600, last='')  # the rest is said between the slides: on a slow machine the clock said it in the middle of one, and it went with the words taken
    felt = lambda: len([c for c in ph.calls('Haptics.') ])
    mic(ph).tap()
    ph.page.wait_for_function('window.__mic', timeout=4000)
    ph.page.wait_for_function("document.querySelector('.h-start .h-box').value.endsWith('now')", timeout=6000)
    ph.wait(1000)  # timing: why the box glides up to its place with the first words, and a finger aims at it once it stands
    was = felt()
    slide(ph.page, '.h-start .h-box', 10)
    yes(box_(ph) == 'My nan takes four tablets now' and felt() == was, f'{ph.tag}: a finger that only trembles takes nothing: {box_(ph)!r}')
    slide(ph.page, '.h-start .h-box', 100, 46)
    ph.wait(200)
    yes(box_(ph) == 'My nan takes four' and on_(ph), f'{ph.tag}: as far as it is slid, and back to the right returns words: {box_(ph)!r}')
    yes(felt() > was, f'{ph.tag}: each word is felt')
    yes(ph.page.locator('.vg-pane span').count() == 4, f'{ph.tag}: the words on the screen are the words in the box')
    ph.page.evaluate('(t) => { __ear.hear(t + " and"); __ear.hear(t + " and two at night"); }', long)
    ph.page.wait_for_function("document.querySelector('.h-start .h-box').value.endsWith('night')", timeout=7000)
    ph.wait(300)
    yes(box_(ph) == 'My nan takes four and two at night' and on_(ph), f'{ph.tag}: what is said next goes on from there, and the words taken never come again: {box_(ph)!r}')
    slide(ph.page, '.h-start .h-box', 100, 0)
    yes(box_(ph) == 'My nan takes four and two at night', f'{ph.tag}: all the way back, nothing is taken: {box_(ph)!r}')
    square(ph).tap()
    ph.wait(400)
    slide(ph.page, '.h-start .h-box', 100)
    yes(box_(ph) == 'My nan takes four and two at night', f'{ph.tag}: when it does not listen, a slide is only a slide: {box_(ph)!r}')


def l_quick(phone, N):
    """A quick slide on a slow phone: the box was drawn one word behind what was already taken, which looked as if somebody had typed in it, and the listening stopped."""
    long = ' '.join(f'word{i}' for i in range(40))
    ph = phone(says=[long], gap=300, last='')
    mic(ph).tap()
    ph.page.wait_for_function("document.querySelector('.h-start .h-box').value.endsWith('word39')", timeout=6000)
    ph.wait(1000)  # timing: why the box glides up to its place with the first words, and a finger aims at it once it stands
    # the finger moves on the very moment a change is drawn (the watcher), before the page has looked at what it drew
    ph.page.evaluate("""() => { const host = document.querySelector('.vg').parentElement; host.setPointerCapture = () => {}; let x = 380, n = 0; window.__over = false;
      const at = (k, on) => on.dispatchEvent(new PointerEvent(k, { pointerId: 7, isPrimary: true, bubbles: true, clientX: x, clientY: 300 }));
      const next = () => { if (n > 8) return; n++; x -= 30; at('pointermove', window); };
      const eye = new MutationObserver(next); eye.observe(host, { childList: true, subtree: true, attributes: true, characterData: true });
      at('pointerdown', host); next(); setTimeout(() => { eye.disconnect(); at('pointerup', window); window.__over = n; }, 1500); }""")
    ph.page.wait_for_function('window.__over', timeout=15000)
    ph.wait(300)
    yes(ph.page.evaluate('__over') > 8 and not box_(ph).endswith('word39'), f'{ph.tag}: this measures nothing: {ph.page.evaluate("__over")} {box_(ph)[-20:]!r}')
    yes(on_(ph) and square(ph).count() == 1, f'{ph.tag}: it goes on listening through a quick slide')


def l_refused(phone, N):
    ph = phone(answer='denied')
    mic(ph).tap()
    ph.wait(500)
    yes(line_(ph) == 'Dictation is off. Use the microphone on your keyboard, or turn it on for Everything in Settings.', f'{ph.tag}: a no is taken, once, in one line: {line_(ph)!r}')
    yes(mic(ph).count() == 0 and square(ph).count() == 0 and not ears(ph, 'start') and not on_(ph), f'{ph.tag}: the button goes, and nothing listens')
    seen(ph, '3-refused')
    ph.page.locator('.h-start .h-box').press_sequentially('A tea timer')
    ph.wait(200)
    yes(box_(ph) == 'A tea timer' and line_(ph) == '' and len(ears(ph, 'requestPermissions')) == 1, f'{ph.tag}: the keyboard works, the line goes, and nobody is asked again')
    ph = phone(may='denied')
    ph.wait(400)
    yes(mic(ph).count() == 0 and line_(ph) == '' and not ears(ph, 'requestPermissions'), f'{ph.tag}: the next time there is no button, and not a word about it')
    ph.page.evaluate("__put(true); __ear.may = 'granted'; __put(false)")
    ph.wait(400)
    yes(mic(ph).count() == 1, f'{ph.tag}: turned on in Settings, it is back')


def l_apple(phone, N):
    """A phone that cannot do it by itself: Apple gets the sound, and the first time the screen says so."""
    ph = phone(here=False, newer=True)
    mic(ph).tap()
    ph.wait(700)
    yes(line_(ph) == f'{SAYS} {APPLE}', f'{ph.tag}: it says that Apple gets the sound: {line_(ph)!r}')
    yes(ears(ph, 'start')[0].get('useOnDeviceRecognition') is False and box_(ph) == 'My nan takes four', f'{ph.tag}: and it works: {ears(ph, "start")}')
    seen(ph, '4-apple')
    square(ph).tap()
    ph.wait(500)
    mic(ph).tap()
    ph.wait(500)
    yes(line_(ph) == SAYS, f'{ph.tag}: once, not every time: {line_(ph)!r}')
    ph.page.reload()
    ph.page.wait_for_selector('.h-start')
    ph.page.evaluate("__ear.may = 'granted'")
    ph.wait(400)
    mic(ph).tap()
    ph.wait(500)
    yes(line_(ph) == SAYS, f'{ph.tag}: nor the next day: {line_(ph)!r}')


def l_ages(phone, N):
    # Since 24 December 2026 nobody under 18 can make an app in the App Store version, so there is no box to say it in.
    for age, said in (('u13', 'under 13'), ('teen', '13 to 17')):
        for where in ('', 'start', 'make'):
            ph = phone(age=age, hash=where)
            ph.wait(300)
            yes(ph.page.locator('.h-start, .mk').count() == 0 and mic(ph).count() == 0 and not ears(ph, 'requestPermissions') and not ears(ph, 'start'), f'{ph.tag}: {said} there is no microphone and no way to describe an app ({where or "library"})')


def l_halfway(phone, N):
    ph = phone(gap=900, last='')  # the stop button takes a third of a second to come and the test's finger waits for it: another word must not land before that
    mic(ph).tap()
    ph.page.wait_for_function("document.querySelector('.h-start .h-box').value === 'My nan'", timeout=5000)
    square(ph).tap()
    ph.wait(1500)
    yes(box_(ph) == 'My nan' and mic(ph).count() == 1, f'{ph.tag}: stopped halfway, what was said is there and no more comes: {box_(ph)!r}')
    # Before a word is heard, and again at once while the first go is still ending.
    ph = phone(ask=1500, last='')
    mic(ph).tap()
    square(ph).tap()
    ph.wait(2200)
    yes(box_(ph) == '' and not on_(ph) and mic(ph).count() == 1, f'{ph.tag}: stopped before it began, it never begins: {box_(ph)!r}')
    mic(ph).tap()
    ph.page.wait_for_function('window.__mic', timeout=4000)
    ph.wait(350)
    square(ph).tap()
    mic(ph).tap()
    ph.wait(700)
    yes(on_(ph) and square(ph).count() == 1 and line_(ph) == SAYS and box_(ph) == 'My nan takes four My nan takes four', f'{ph.tag}: stopped and started again at once, it listens again: {box_(ph)!r} {line_(ph)!r}')


def l_signal(phone, N):
    ph = phone(here=False, line=False)
    mic(ph).tap()
    ph.wait(500)
    yes(line_(ph) == 'Dictation needs a connection. Try again, or type it.' and mic(ph).count() == 1 and not on_(ph), f'{ph.tag}: with no signal, where Apple does the listening, it says so: {line_(ph)!r}')
    seen(ph, '5-no-signal')
    ph.page.evaluate('__ear.line = true')
    mic(ph).tap()
    ph.wait(600)
    yes(box_(ph) == 'My nan takes four' and line_(ph).startswith(SAYS), f'{ph.tag}: and works once it is back: {box_(ph)!r}')
    ph = phone(line=False)
    ph.page.evaluate('__online = false; dispatchEvent(new Event("offline"))')
    mic(ph).tap()
    ph.wait(600)
    yes(box_(ph) == 'My nan takes four', f'{ph.tag}: a phone that can do it by itself needs none: {box_(ph)!r}')
    ph = phone(busy=True)
    mic(ph).tap()
    ph.wait(500)
    yes(line_(ph) == 'The microphone is busy. Try again in a moment, or type it.' and mic(ph).count() == 1, f'{ph.tag}: during a phone call it says why: {line_(ph)!r}')
    for code, says in (('KLSRERRORDOMAIN_201', 'Dictation is off on this iPhone. Turn it on in Settings, under General, Keyboard, or type it.'), ('KAFASSISTANTERRORDOMAIN_1110', ''), ('KAFASSISTANTERRORDOMAIN_1101', 'Dictation stopped. Try again, or type it.')):
        ph = phone(fault=code)
        mic(ph).tap()
        ph.wait(500)
        yes(line_(ph) == says and mic(ph).count() == 1, f'{ph.tag}: {code} is said in our own words: {line_(ph)!r}')


def l_locked(phone, N):
    ph = phone(gap=200)
    mic(ph).tap()
    ph.page.wait_for_function("document.querySelector('.h-start .h-box').value === 'My nan'", timeout=5000)
    ph.page.evaluate('__put(true)')
    ph.wait(100)
    yes(len(ears(ph, 'forceStop')) == 1 and not on_(ph), f'{ph.tag}: locked while it listens, the microphone is off at once')
    ph.wait(900)
    ph.page.evaluate('__put(false)')
    ph.wait(300)
    yes(box_(ph) == 'My nan' and mic(ph).count() == 1 and line_(ph) == '' and not on_(ph), f'{ph.tag}: back again, the words are there and nothing listens: {box_(ph)!r} {line_(ph)!r}')
    mic(ph).tap()
    ph.page.wait_for_function('window.__mic', timeout=4000)
    yes(square(ph).count() == 1, f'{ph.tag}: and one tap starts it again')


def l_sheet(phone, N):
    """Customise, over an app that would like to hear: closed while it listens, and what the app under it was told."""
    spy = "window.__told = []; addEventListener('message', (e) => __told.push(JSON.stringify(e.data)))"
    for size, dark in (((402, 874), False), ((375, 667), True)):
        ph = phone(size, dark=dark, items=[('aiapp1', 'Words', N.app('<h1>Words</h1>', spy, 'Words'))], hash='', gap=120)
        inner = ph.enter('aiapp1')
        looks.customise(ph.page, tap=True)
        for _ in range(20):  # the phone is asked whether it can, and says so a moment later
            if mic(ph).count(): break
            ph.page.wait_for_timeout(250)
        yes(mic(ph).count() == 1, f'{ph.tag}: Customise has a microphone')
        mic(ph).tap()
        ph.page.wait_for_function("document.querySelector('.cu-box textarea').value === 'My nan takes four'", timeout=5000)
        ph.wait(300)
        seen(ph, '6-customise', '.cu-sheet')
        looks.close(ph.page, tap=True)
        yes(ph.page.locator('.cu').count() == 0 and not on_(ph) and len(ears(ph, 'forceStop')) == 1, f'{ph.tag}: closed while it listens, the microphone is off')
        told = [x for x in inner.evaluate('window.__told') if 'nan' in x]
        yes(not told, f'{ph.tag}: the app under the sheet is told nothing of what was said: {told[:1]}')
        yes(not [b for _, b in ph.sent if 'nan' in json.dumps(b).lower()], f'{ph.tag}: and nothing was sent')


def l_typed(phone, N):
    """A word put right while it listens is never written over."""
    ph = phone(gap=300)
    mic(ph).tap()
    ph.page.wait_for_function("document.querySelector('.h-start .h-box').value === 'My nan'", timeout=5000)
    ph.page.locator('.h-start .h-box').press_sequentially('a')
    ph.wait(1200)
    yes(box_(ph) == 'My nana' and not on_(ph) and mic(ph).count() == 1, f'{ph.tag}: a letter typed while it listens stays, and it stops: {box_(ph)!r}')


def l_video(phone, N):
    ph = phone()
    ph.page.evaluate("""async () => { const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'); window.__paint = setInterval(() => { x.fillStyle = '#' + Math.random().toString(16).slice(2, 8); x.fillRect(0, 0, 32, 32); }, 30);
      const v = document.createElement('video'); v.id = 'film'; v.muted = true; v.playsInline = true; v.style.cssText = 'position:fixed;left:0;top:0;width:32px;pointer-events:none'; v.srcObject = c.captureStream(20); document.body.append(v); // This WebKit now and then never says whether it plays, and the part hung for 25 minutes (twice on 24 December): then it counts as one that does not.
      await Promise.race([v.play().catch(() => 0), new Promise((r) => setTimeout(() => { if (!v.currentTime) v.pause(); r(); }, 4000))]); }""")
    ph.wait(300)
    playing = "(() => { const v = document.getElementById('film'); return !v.paused && v.currentTime })()"
    was = ph.page.evaluate(playing)
    if was is False and ph.engine == 'webkit':
        print('           (a drawn film does not play in this WebKit: the words only)')
    mic(ph).tap()
    ph.wait(700)
    yes(box_(ph) == 'My nan takes four', f'{ph.tag}: with a video playing on the page it hears as before: {box_(ph)!r}')
    if was is not False:
        yes(ph.page.evaluate(playing) and ph.page.evaluate(playing) > was, f'{ph.tag}: and the video goes on')
    square(ph).tap()
    ph.wait(400)
    mic(ph).tap()
    ph.wait(500)
    yes(on_(ph) and square(ph).count() == 1, f'{ph.tag}: the second go hears as well as the first')


def l_silence(phone, N):
    ph = phone(says=[], last='', clock=True)
    mic(ph).tap()
    ph.page.clock.run_for(1500)
    yes(on_(ph) and line_(ph) == 'Listening. Tap the tick when you are done.', f'{ph.tag}: it listens: {line_(ph)!r}')
    ph.page.clock.run_for(5500)
    yes(line_(ph) == 'Nothing heard yet. Speak a bit closer, or type it.', f'{ph.tag}: six seconds of nothing, and it says so: {line_(ph)!r}')
    ph.page.clock.run_for(25000)
    yes(not on_(ph) and mic(ph).count() == 1 and line_(ph) == '', f'{ph.tag}: half a minute of nothing, and it stops by itself: {line_(ph)!r}')


def l_boxes(phone, N):
    """Every box where somebody says what they want, and none of the others."""
    serv = N.Writer()
    ph = phone(serv=serv, here=False, items=[('aiapp1', 'Words', N.app('<h1>Words</h1>', '', 'Words'))], hash='make')
    ph.wait(400)
    yes(mic(ph).count() == 1, f'{ph.tag}: the page where an app is described has a microphone')
    ph.go('start')
    N.start(ph)
    N.upto(ph, '.q-look')
    ph.page.locator('.q-own').first.tap()
    ph.page.wait_for_selector('.k-sheet textarea')
    yes(mic(ph).count() == 1, f'{ph.tag}: a look in their own words has one')
    ph.page.get_by_role('button', name='Close').tap()
    ph.wait(400)
    asking.take(ph.page, '.q-look')
    ph.page.wait_for_selector('.q-opt', timeout=9000)
    ph.page.get_by_role('button', name='Type your own').first.tap()
    ph.page.wait_for_selector('.k-sheet textarea')
    ph.wait(300)
    yes(mic(ph).count() == 1, f'{ph.tag}: "Type your own" has one')
    seen(ph, '7-own', '.k-sheet')
    ph.page.get_by_role('button', name='Close').tap()
    ph.wait(400)
    for _ in range(6):  # on to the name
        if ph.page.locator('.q-name').count() or ph.page.locator('.q-own', has_text='Type your own').count() and not ph.page.locator('.q-opt').count():
            break
        if ph.page.locator('.q-opt[aria-pressed=true]').count():
            pass  # answered, and on its way
        elif ph.page.locator('.q-opt').count():
            ph.page.locator('.q-opt').first.tap()
        else:
            ph.page.locator('.q-foot button:not(.k-icon)').last.tap()
        ph.wait(1300)  # timing: an answer is seen in the app for 700 ms, then the next question slides in
    if yes(ph.page.locator('.q-own').count() == 1, f'{ph.tag}: the way to a name of their own'):
        ph.page.locator('.q-own').tap()
        ph.page.wait_for_selector('.k-sheet input')
        yes(ph.page.locator('.k-sheet h2').inner_text() == 'Name your app' and mic(ph).count() == 0, f'{ph.tag}: a name has none: {ph.page.locator(".k-sheet h2").inner_text()}')


GLOW = """() => { const v = document.querySelector('.vg[data-there]'); if (!v) return null; const b = v.parentElement, f = b.querySelector('textarea, input'), m = b.querySelector('[aria-label="Stop dictating"]'), r = f.getBoundingClientRect(), k = m && m.getBoundingClientRect();
  const top = (x, y) => document.elementsFromPoint(x, y)[0], z = (e) => +getComputedStyle(e).zIndex || 0, own = b.querySelector('.h-beam, .fi-beam') || document.querySelector('.h-start .h-beam');
  const br = parseFloat(getComputedStyle(b).borderTopLeftRadius), fr = parseFloat(getComputedStyle(f).borderTopLeftRadius);
  return { round: parseFloat(v.style.borderRadius), box: Math.max(br, fr), high: b.offsetHeight / 2, over: z(f) > z(v), field: top(r.left + 30, r.top + 14) === f, stop: !!k && m.contains(top(k.left + k.width / 2, k.top + k.height / 2)),
           coral: own ? +getComputedStyle(own).opacity : 0, clear: getComputedStyle(f).backgroundColor }; }"""


def colour(ph):
    """How much coloured light there is in the box that listens: the points of it that are not grey."""
    import io

    from PIL import Image, ImageChops
    r = ph.page.evaluate("() => { const r = document.querySelector('.vg').parentElement.getBoundingClientRect(); return { x: r.left, y: r.top, width: r.width, height: r.height }; }")
    red, green, blue = Image.open(io.BytesIO(ph.page.screenshot(clip=r))).convert('RGB').split()
    most, least = ImageChops.lighter(ImageChops.lighter(red, green), blue), ImageChops.darker(ImageChops.darker(red, green), blue)
    return sum(ImageChops.subtract(most, least).histogram()[15:]) / (red.width * red.height)


def strip(ph):
    """How far up from the foot of the box its light can be seen, in points, down the middle of the box."""
    import io

    from PIL import Image
    r = ph.page.evaluate("() => { const r = document.querySelector('.vg').parentElement.getBoundingClientRect(); return { x: r.left + r.width * 0.5, y: r.top, width: 2, height: r.height }; }")
    im = Image.open(io.BytesIO(ph.page.screenshot(clip=r))).convert('RGB')
    k, plain = im.height / r['height'], im.getpixel((1, int(im.height * 0.12)))
    up = 0
    while up < im.height * 0.8 and max(abs(a - b) for a, b in zip(im.getpixel((1, im.height - 1 - up)), plain)) > 10:
        up += 1
    return round(up / k)


SEEN = """() => { const o = (e) => { const r = e.getBoundingClientRect(), c = getComputedStyle(e); return { x: r.left + r.width / 2, w: r.width, o: +c.opacity } }, m = document.querySelector('.h-start .k-mic'), s = document.querySelector('.h-start .h-send');
  return { mic: o(m), send: o(s), tick: o(m.querySelector('.ear-tick')).o, pic: o(m.querySelector('.ear-mic')).o, covers: document.querySelectorAll('.h-start .vg-pane').length, went: location.hash }; }"""


PANE = """() => {
  const p = document.querySelector('.h-start .vg-pane p'), f = document.querySelector('.h-start textarea'); if (!p) return null;
  const s = getComputedStyle(f), a = p.querySelector('span').getBoundingClientRect(), b = f.getBoundingClientRect();
  return { text: p.textContent.trim(), x: a.left - b.left - f.clientLeft - parseFloat(s.paddingLeft), y: p.getBoundingClientRect().top - (b.top + f.clientTop - f.scrollTop) + (getComputedStyle(p).lineHeight === s.lineHeight && getComputedStyle(p).font === s.font ? 0 : 99), w: Math.abs(p.offsetWidth - f.clientWidth) };
}"""


def l_button(phone, N):
    """The microphone, the tick and the arrow (Julian, 31 December 2026: "it all looks unsatisfying"): one button while it listens, in the arrow's
    place, and the two part again after it. The words come in under a soft edge, whole from the start for anybody who reads them."""
    ph = phone(voice=0.6, gap=700)
    ph.wait(500)
    a = ph.page.evaluate(SEEN)
    yes(a['mic']['x'] < a['send']['x'] - 30 and a['tick'] == 0 and a['pic'] == 1, f'{ph.tag}: before: {a}')
    mic(ph).tap()
    ph.page.wait_for_function('window.__mic', timeout=4000)
    ph.wait(600)
    b = ph.page.evaluate(SEEN)
    yes(b['send']['o'] == 0 and abs(b['mic']['x'] - a['send']['x']) < 1.5 and b['tick'] == 1 and b['pic'] == 0, f'{ph.tag}: while it listens one button is left, a tick where the arrow was: {b}')
    ph.page.wait_for_function("() => document.querySelector('.h-start .vg-pane .is-in')", timeout=4000)
    yes(box_(ph) in ('My', 'My nan', 'My nan takes', 'My nan takes four'), f'{ph.tag}: a word is in the box from the moment it begins to show: {box_(ph)!r}')
    ph.wait(3000)
    # The words that are seen stand where the box's own stand, to a hair: nothing jumps when the copy goes ("make it cleaner how the words appear").
    at = ph.page.evaluate(PANE)
    yes(at and at['text'] == box_(ph) and abs(at['x']) < 0.6 and abs(at['y']) < 0.6 and at['w'] < 1, f'{ph.tag}: the words shown are not where the words are: {at}')
    square(ph).dblclick()  # twice: the second one lands on the arrow that comes there, and sends nothing
    ph.wait(700)
    c = ph.page.evaluate(SEEN)
    ph.wait(400)
    yes(ph.page.evaluate(SEEN)['covers'] == 0 and ph.page.locator('.vg-copied').count() == 0, f'{ph.tag}: the box shows its own words again after it')
    yes(c['went'] == a['went'] and mic(ph).count() == 1 and not on_(ph), f'{ph.tag}: a double tap on the tick sent it: {c}')
    yes(c['send']['o'] == 1 and abs(c['mic']['x'] - a['mic']['x']) < 1.5 and c['tick'] == 0 and c['pic'] == 1, f'{ph.tag}: after it both are back in their places: {c}')


def l_glow(phone, N):
    """The voice's light (Julian, 31 December 2026, with a film: "Add voice glow whenever dictation is used in our app."): in every box that
    listens, louder with the voice, under the words and the button, and gone when it stops."""
    for f in [f for f in pathlib.Path(ROOT, 'src').rglob('*.tsx') if re.search(r'= useDictate\(', f.read_text())]:
        t = f.read_text()
        yes(t.count('= useDictate(') == t.count('<VoiceGlow on={d.hears} level={d.level}'), f'{f.name}: a box that listens has no light of the voice')

    def lit(ph, where):
        w = f'{ph.tag}, {where}'
        yes(ph.page.locator('.vg[data-there]').count() == 0, f'{w}: a light before anybody speaks')
        mic(ph).tap()
        ph.page.wait_for_function('window.__mic', timeout=4000)
        ph.page.wait_for_selector('.vg[data-there] canvas, .vg[data-there] [style*="gradient"], .vg[data-there] .vg-in', state='attached', timeout=6000)
        ph.wait(1200)
        g = ph.page.evaluate(GLOW)
        yes(g and g['over'] and g['field'] and g['stop'], f'{w}: the light lies over the words or the button: {g}')
        yes(g and abs(g['round'] - min(g['box'], g['high'])) < 1.5, f'{w}: its corner is not the box’s: {g}')
        yes(g and g['coral'] < 0.05, f'{w}: two lights at once: {g}')
        loud = max(colour(ph) for _ in range(3))
        # "I just want to make sure it doesn't interfere with any text": as loud as it gets, the paper beside the words is the plain paper.
        high = strip(ph)
        yes(3 < high <= 16, f'{w}: the light reaches {high} points up from the foot of the box: 16 at most, below the last line')
        ph.page.evaluate('__ear.voice = 0.2')
        ph.wait(1300)
        low = min(colour(ph) for _ in range(3))
        yes(loud > low * 1.3 and loud > 0.03, f'{w}: it does not grow with the voice: {loud:.3f} loud, {low:.3f} quiet')
        square(ph).tap()
        ph.page.wait_for_selector('.vg[data-there]', state='detached', timeout=4000)
        ph.page.evaluate('__ear.voice = 0.62')
        print(f'      {where}: {loud:.3f} loud, {low:.3f} quiet')

    words = [('aiapp1', 'Words', N.app('<h1>Words</h1>', '', 'Words'))]
    for dark in (False, True):
        ph = phone(serv=N.Writer(), dark=dark, voice=0.62, items=words)
        lit(ph, 'the first screen' + (', dark' if dark else ''))
        ph.go('make')
        ph.wait(600)
        lit(ph, 'another one' + (', dark' if dark else ''))
    ph.go('start')
    N.start(ph)
    N.upto(ph, '.q-look')
    ph.page.locator('.q-own').first.tap()
    ph.page.wait_for_selector('.k-sheet textarea')
    lit(ph, 'an answer of their own')
    import looks
    ph = phone(voice=0.62, items=words, hash='')
    ph.enter('aiapp1')
    looks.customise(ph.page, tap=True)
    ph.wait(900)
    lit(ph, 'say a change')


def l_still(phone, N):
    """Julian's recording, 1 January 2027 ("the box with the keyboard and microphone is pretty glitchy"): at each tap on the microphone a line under the box came or
    went and the whole screen hopped; the example went on being typed into the box while it listened; and a fourth line cut the first in half at the top."""
    tops = "(q) => { window.__t = []; window.__g = true; const f = () => { if (!window.__g) return; window.__t.push(Math.round(document.querySelector('.h-start .h-make').getBoundingClientRect().top)); requestAnimationFrame(f); }; f(); }"
    ph = phone(gap=250)
    ph.page.locator('.h-start .h-box').fill('a list of the films I have seen')
    ph.page.evaluate('document.activeElement.blur()')
    ph.wait(1200)  # timing: why the box glides to its place with its first words, and only what the microphone does is looked at
    ph.page.evaluate(tops)
    mic(ph).tap()
    ph.page.wait_for_function('window.__mic')
    ph.wait(900)  # timing: why what would move is over within half a second of the tap
    told = line_(ph)
    square(ph).tap()
    ph.wait(900)  # timing: why the same, as it stops
    at = ph.page.evaluate('() => { window.__g = false; return window.__t; }')
    yes(told and max(at) - min(at) <= 1, f'{ph.tag}: the screen hops {max(at) - min(at)} points as the microphone is tapped ({told!r})')
    ph = phone(says=[], last='')
    ph.page.wait_for_selector('.ri-live .ri-type')
    mic(ph).tap()
    ph.page.wait_for_function('window.__mic')
    ph.page.wait_for_function("!document.querySelector('.ri-live')", timeout=1500)
    ph.wait(600)
    yes(ph.page.locator('.ri-live').count() == 0, f'{ph.tag}: an example is typed into the box while it listens')
    ph = phone(says=['a list of ' + 'the long films that I have seen with my sister ' * 4], last='', gap=200)
    mic(ph).tap()
    ph.page.wait_for_function("document.querySelector('.h-start .h-box').value.length > 150")
    fades = "(q) => { const e = document.querySelector(q), m = e && getComputedStyle(e); return !!m && (m.maskImage || m.webkitMaskImage).includes('gradient'); }"
    ph.wait(900)  # timing: why the words glide up to their last line
    yes(ph.page.evaluate(fades, '.h-start .vg-pane'), f'{ph.tag}: a line is cut in half at the top of the box while it listens')
    square(ph).tap()
    ph.page.wait_for_selector('.h-start .vg-pane', state='detached')
    ph.wait(100)
    yes(ph.page.evaluate(fades, '.h-start .h-box'), f'{ph.tag}: a line is cut in half at the top of the box once it has stopped')


LISTEN = {k[2:]: f for k, f in list(globals().items()) if k.startswith('l_')}


def iphone():
    """The iPhone app as it ships: none of the screens on trial, their films or their words in it, and one thing that listens, Apple's own."""
    d = pathlib.Path(OPT['iphone'])
    files = [f for f in d.rglob('*') if f.is_file()]
    code = '\n'.join(f.read_text('utf-8', 'ignore') for f in files if f.suffix in ('.js', '.css', '.html'))
    yes(len(code) > 1_000_000, f'the iPhone build is there: {len(code)} letters of it')
    for w in ('What do you want help with', 'Make one for me', 'A cat that naps while you work', 'fi-area', 'ld-win', 'loops/', 'land/', 'webkitSpeechRecognition', 'to Apple or Google'):
        yes(w not in code, f'the iPhone app holds “{w}”')
    yes('SpeechRecognition' in code and 'Tap the tick when you are done' in code, 'the iPhone app has no microphone in its boxes')
    here = sorted(f.name for f in files if f.name.startswith(('First-', 'Land-')) or {'loops', 'land'} & set(f.relative_to(d).parts))
    yes(not here, f'the iPhone app holds {len(here)} files of the first screens on trial, {here[:3]} (vite.config.ts, WEB_ONLY)')
    print(f'  the iPhone app: {len(files)} files looked through')


# ------------------------------------------------------------------------------------------------------------- films
def films(browser):
    # Three ways of one app are three films of the same app: each is at a different part of it, so they never move as one.
    s = Screen(browser, 'a')
    s.three('a calorie tracker')
    s.p.wait_for_timeout(1500)
    at = s.p.evaluate("() => [...document.querySelectorAll('.fi-card video')].map((v) => [v.currentTime, v.duration, v.paused])")
    place = sorted((x[0] / x[1]) % 1 for x in at) if len(at) == 3 and all(x[1] for x in at) else [0, 0, 0]
    gaps = [place[1] - place[0], place[2] - place[1], 1 - place[2] + place[0]]  # a third each, less what a slow machine adds
    yes(min(gaps) > 0.1 and not any(x[2] for x in at), f'three films of one app play apart from each other: {at}')
    s.done()

    s = Screen(browser, 'a')  # and so are three different apps (22 December): each starts and ends on a bare page
    s.three()
    s.p.wait_for_timeout(1500)
    at = s.p.evaluate("() => [...document.querySelectorAll('.fi-card video')].map((v) => [v.currentTime, v.duration, v.paused])")
    place = sorted((x[0] / x[1]) % 1 for x in at) if len(at) == 3 and all(x[1] for x in at) else [0, 0, 0]
    gaps = [place[1] - place[0], place[2] - place[1], 1 - place[2] + place[0]]
    yes(min(gaps) > 0.1 and not any(x[2] for x in at), f'three films of three apps play apart from each other: {at}')
    s.done()

    s = Screen(browser, 'a', init="HTMLMediaElement.prototype.play = function () { return Promise.reject(new DOMException('no', 'NotAllowedError')); };")
    s.three()
    yes(s.p.evaluate("() => [...document.querySelectorAll('.fi-card video')].every((v) => /loops[/]s-.*webp$/.test(v.poster))"), 'a phone saving its battery shows the still of each')
    s.done()


# ------------------------------------------------------------------------------------------------------------- ready
def ready(browser):
    """From the question to the ready-made apps and into one, with nothing sent to the AI, and back to the question."""
    for w, h in ((390, 844), (375, 667)):
        s = Screen(browser, 'a', h=h, w=w)
        s.say('my money is gone by the 20th')  # what they had typed goes with them, and finds the app
        s.p.evaluate('document.activeElement.blur()')
        s.p.wait_for_timeout(400)
        s.p.locator('.fi-ready').click()
        s.p.wait_for_selector('.rd-row', timeout=6000)
        yes(s.p.locator('.rd h1').inner_text() == 'Pick an app' and s.p.locator('.rd-row').count() >= 20, 'the button in the corner opens the list of apps')
        s.p.wait_for_timeout(900)
        had, top = s.p.locator('.rd input').input_value(), s.p.locator('.rd-row').first.get_attribute('data-model')
        yes(had == 'my money is gone by the 20th' and top == 'budget', f'their words are there, and Budget is the first it shows: {had!r}, {top}')
        s.p.get_by_role('button', name='Clear').click()
        s.p.get_by_role('button', name=re.compile('Describe my own (app|tool)')).click()
        s.p.wait_for_selector('.fi .fi-area', timeout=6000)  # the question, not the first screen once more
        s.p.locator('.fi-ready').click()
        s.p.locator('.rd-row[data-model="budget"]').click()
        s.p.wait_for_selector('.ap-frame', timeout=9000)
        yes(not s.made and not s.asked and s.p.get_by_role('button', name='Agree and carry on').count() == 0, f'an app from there opens with no question and nothing sent to the AI: {s.made[:1]} {s.asked[:1]}')
        for e in s.errors:
            no(f'ready now: {e}')
        s.done()
    print('  from the question: the ready-made apps, back again, and one opened')


# --------------------------------------------------------------------------------------------------------------- one
WHY = {  # what the server says -> how the line by the box begins
    'off': 'Making new apps is paused for now.',
    'budget': 'No more new apps can be made today.',
    'device_limit': 'This phone has made all it can today.',
    'blocked': 'You can’t make new apps on this phone.',
    'no': 'A new app can’t be made at the moment.',  # the server as it is today: a no, and not why
    'down': 'A new app can’t be made at the moment.',
}


def one(browser):
    for v in ('', 'a'):
        name = 'the question' if v else 'the App Store version'
        root, box, go_ = ('.h-start', '.h-start .h-box', '.h-start .h-send') if not v else ('.fi', '.fi .fi-area', '.fi .fi-go')
        extra = '' if v else '&apple=1'
        there = lambda s: s.p.locator(root).count() == 1 and s.p.locator(box).is_visible() and s.p.locator('.rd, .hm-empty').count() == 0
        looked = 0
        for ping, says in WHY.items():
            if v and ping not in ('budget', 'down'):  # the same code; every reason is read once, on the App Store version
                continue
            for tag, w, h, top, foot in SIZES if ping == 'budget' else SIZES[:1]:
                for dark in ((False, True) if ping == 'budget' and tag != '402x874' else (False,)):
                    s = Screen(browser, v, w=w, h=h, top=top, foot=foot, dark=dark, extra=extra, ping=ping)
                    try:
                        s.p.wait_for_selector('.mg-line', timeout=15000)
                    except Exception:
                        no(f'{name}, {ping} {tag}: no line says why')
                        s.done()
                        continue
                    s.p.wait_for_timeout(500)
                    yes(there(s), f'{name}, {ping} {tag}: the same first screen, with its box')
                    line = s.p.locator('.mg-line').inner_text()
                    # On the App Store version it ends in the way to the apps that still open; the question has a button for that.
                    yes(line.startswith(says) and 'Ready now' not in line and (v or line.endswith('See apps that still open')), f'{name}, {ping}: the line says why, and leads to what still opens: {line}')
                    look_at(s, f'one {v or "store"} {ping} {tag} {"dark" if dark else "light"}', root=root)
                    looked += 1
                    s.done()
        # Words in the box, a tap on the arrow: nothing is sent, the words stay; the server comes back and it goes by itself on
        # the next tap, and the line goes without one.
        s = Screen(browser, v, extra=extra, ping='budget')
        s.p.wait_for_selector('.mg-line', timeout=15000)
        s.p.locator(box).fill('a counter for my press-ups')
        n = s.pings
        s.p.locator(go_).click()
        s.p.wait_for_timeout(1300)
        yes(there(s) and s.p.locator(box).input_value() == 'a counter for my press-ups' and not s.made and not s.asked, f'{name}: with nothing to be made, a tap on the arrow leaves the words where they are')
        yes(s.pings > n, f'{name}: and asks the server once more')
        s.ping = 'on'
        s.p.evaluate("() => window.dispatchEvent(new Event('online'))")
        s.p.wait_for_selector('.mg-line', state='detached', timeout=9000)
        yes(there(s) and s.p.locator(box).input_value() == 'a counter for my press-ups', f'{name}: once it can, the line goes by itself and the words are still there')
        s.p.locator(go_).click()
        s.agree()
        for _ in range(60):
            if s.made or s.asked:
                break
            s.p.wait_for_timeout(200)
        sent = (s.asked[0]['said'] if s.asked else s.made[0].get('wish', '') if s.made else '')
        yes('a counter for my press-ups' in sent.replace('A counter', 'a counter'), f'{name}: and the arrow works again: {sent!r}')
        for e in s.errors:
            no(f'{name}, one: {e}')
        s.done()
        # No network at all: the phone itself knows. And back.
        s = Screen(browser, v, extra=extra)
        s.p.wait_for_timeout(400)
        yes(s.p.locator('.mg-line').count() == 0, f'{name}: no line while an app can be made')
        s.ctx.set_offline(True)
        s.p.wait_for_selector('.mg-line', timeout=5000)
        yes(there(s) and s.p.locator('.mg-line').inner_text().startswith('No connection, so no new app just yet.'), f'{name}: with no signal the line says so: ' + s.p.locator('.mg-line').inner_text())
        s.ctx.set_offline(False)
        s.p.wait_for_selector('.mg-line', state='detached', timeout=9000)
        s.done()
        print(f'  {name}: the same first screen in {looked} looks, words kept, tries again by itself')
    # The server never answers, on a phone that has never had an answer: the same screen before and after the 25 seconds.
    s = Screen(browser, '', extra='&apple=1', ping='silent', clock=True)
    yes(s.p.locator('.h-start').count() == 1 and s.p.locator('.mg-line').count() == 0, 'silent server: nothing is said while it may still answer')
    s.p.clock.run_for(25500)  # as long as a slow line needs (lib/ai.ts; it was eight seconds until 22 December 2026)
    s.p.wait_for_selector('.mg-line', timeout=5000)
    yes(s.p.locator('.h-start').count() == 1 and s.p.locator('.rd').count() == 0, 'silent server: then the line, on the same screen')
    n = s.pings
    s.p.clock.run_for(21000)
    s.p.wait_for_timeout(200)
    yes(s.pings > n, 'silent server: it is asked again by itself within twenty seconds')
    s.done()
    # Under 13 there is no AI: theirs is still the ready-made apps, with no way to a page that cannot make anything.
    s = Screen(browser, '', extra='&apple=1', young=True)
    s.p.wait_for_selector('.rd-row', timeout=9000)
    yes(s.p.locator('.h-start').count() == 0 and s.p.locator('.rd .scr-foot').count() == 0, 'under 13: the ready-made apps, and no way to describing one')
    s.done()
    s = Screen(browser, '', extra='&apple=1', age='teen')
    s.p.wait_for_selector('.rd-row', timeout=9000)
    yes(s.p.locator('.h-start').count() == 0 and s.p.locator('.rd .scr-foot').count() == 0 and '18 and over' in s.p.locator('.rd-head').inner_text(), '13 to 17: the ready-made apps, why, and no way to describing one')
    s.done()
    # Today's web link is as it was: with no AI, the older page, and no line anywhere.
    s = Screen(browser, '', ping='no', old=True)
    s.p.wait_for_timeout(700)
    yes(s.p.locator('.mg-line, .mg-list').count() == 0 and s.p.locator('.h-start').count() == 0, 'today’s web link with no AI is as it was')
    s.done()
    print('  silent for good, under 13, and today’s link')


# -------------------------------------------------------------------------------------------------------------- same
def before(browser):
    """Today's first screen in this build and in one from before: the same picture and the same page, at every size."""
    from PIL import Image, ImageChops
    import io

    was = R.DIST
    n = alike = 0
    for tag, w, h, top, foot in SIZES:
        for dark in (False, True):
            got = []
            for folder in (OPT['before'], was):
                R.DIST = pathlib.Path(folder)
                server = serve(R.DIST, PORT + 1)
                try:
                    ctx = browser.new_context(viewport={'width': w, 'height': h}, device_scale_factor=2, has_touch=True, is_mobile=True, color_scheme='dark' if dark else 'light', reduced_motion='reduce')
                    p = ctx.new_page()
                    if top:
                        ctx.new_cdp_session(p).send('Emulation.setSafeAreaInsetsOverride', {'insets': {'top': top, 'bottom': foot, 'left': 0, 'right': 0}})
                    p.route('**/functions/v1/**', lambda route: route.fulfill(status=200, content_type='application/json', headers={'access-control-allow-origin': '*'}, body='{"ok":true,"key":true,"ai":true}'))
                    p.route('**/*posthog.com/**', lambda route: route.fulfill(status=200, body='{}'))
                    p.add_init_script('(() => { let n = 7; Math.random = () => (n = (n * 16807) % 2147483647) / 2147483647 })()')
                    p.clock.install(time=1_766_400_000)
                    p.goto(f'http://127.0.0.1:{PORT + 1}/index.html?i=test5')
                    p.wait_for_selector('.h-start', timeout=15000)
                    p.add_style_tag(content='.h-beam { visibility: hidden }')  # the light going round the box is never at the same place twice
                    p.clock.pause_at(1_766_400_060)  # from here time moves only when told to, so both are at the same example
                    seen = []
                    for step in ('open', 'asked'):
                        if step == 'asked':
                            p.locator('.h-make').click()
                        p.clock.run_for(2500)
                        for _ in range(40):
                            p.wait_for_timeout(100)
                            if p.evaluate("() => [...document.images].every((i) => i.complete)"):
                                break
                        p.wait_for_timeout(300)
                        page = re.sub(r'(assets/[\w.]+)-[\w-]{8}\.', r'\1.', p.evaluate("document.querySelector('.app').outerHTML"))
                        seen.append((step, page, p.screenshot(animations='disabled')))
                    got.append(seen)
                    ctx.close()
                finally:
                    server.shutdown()
                    server.server_close()
            for (step, a, x), (_, b, y) in zip(*got):
                n += 1
                d = ImageChops.difference(Image.open(io.BytesIO(x)).convert('RGB'), Image.open(io.BytesIO(y)).convert('RGB')).getbbox()
                a_ok = yes(a == b, f'with no switch, the page is not what it was: {tag} {"dark" if dark else "light"}, {step}')
                alike += yes(d is None, f'with no switch, the picture is not what it was: {tag} {"dark" if dark else "light"}, {step}: differs in {d}') and a_ok
    R.DIST = was
    print(f'  {alike} of {n} pictures and pages of today’s first screen are the same as before')


def same(browser):
    for tag, w, h, top, foot in SIZES:
        s = Screen(browser, '', w=w, h=h, top=top, foot=foot)
        s.p.wait_for_timeout(900)
        yes(s.p.locator('.fi, .ld').count() == 0 and s.p.locator('.h-start .ri-phone').count() == 1 and s.p.locator('.h-make').inner_text() == 'Make me a…', f'with no switch: today’s first screen {tag}')
        new = [u for u in s.got if '/loops/' in u or re.search(r'/(First|Land)-[\w-]+\.(js|css)|/land/', u)]
        yes(not new, f'with no switch, nothing of the new screens is fetched: {new[:3]}')
        s.done()
    if OPT.get('before'):
        before(browser)
    # The switch lasts for the tab, and 0 puts it back.
    s = Screen(browser, 'a')
    s.p.goto(f'http://127.0.0.1:{PORT}/index.html?i=test5')
    s.p.wait_for_selector('.ld', timeout=8000)
    for gone in 'abc':  # the three he turned down: their links show today's screen
        s.p.goto(f'http://127.0.0.1:{PORT}/index.html?i=test5&land=0&first={gone}')
        s.p.wait_for_selector('.h-start', timeout=8000)
    s.p.goto(f'http://127.0.0.1:{PORT}/index.html?i=test5')
    s.p.wait_for_selector('.h-start', timeout=8000)
    yes(s.p.locator('.fi, .ld').count() == 0, 'land=0 forgets the switch')
    s.done()


PARTS = {'words': None, 'iphone': None, 'listen': None, 'look': look, 'wish': wish, 'voice': voice, 'films': films, 'ready': ready, 'one': one, 'same': same, 'fitted': fitted}


def main():
    parts = ARGS or list(PARTS)
    if not OPT.get('iphone'):
        parts = [x for x in parts if x not in ('iphone', 'listen')]
    for x in parts:
        if x not in PARTS:
            raise SystemExit(__doc__)
    t0 = time.time()
    if 'words' in parts:
        print('words')
        words()
    if 'iphone' in parts:
        print('iphone')
        iphone()
    if 'listen' in parts:
        print('listen')
        listen()
    if set(parts) - {'words', 'iphone', 'listen'}:
        if not (R.DIST / 'index.html').exists():
            raise SystemExit('No build found. Run: npm run build')
        from playwright.sync_api import sync_playwright

        httpd = serve(R.DIST, PORT)
        with sync_playwright() as pw:
            # Chrome itself, because the films are H.264 and Playwright's own Chromium cannot play them.
            browser = pw.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
            for x in parts:
                if PARTS[x]:
                    print(x, flush=True)
                    try:
                        PARTS[x](browser)
                    except Exception as e:
                        no(f'{x} STOPPED: {type(e).__name__}: {str(e)[:400]}')
            browser.close()
        httpd.shutdown()
    print(f'{len(bad)} problem(s) in {time.time() - t0:.0f}s')
    for x in bad:
        print(' -', x)
    sys.exit(1 if bad else 0)


if __name__ == '__main__':
    main()
