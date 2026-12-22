#!/usr/bin/env python3
"""The three first screens on trial, ?first=a, b and c (orders F, 22 December 2026), tested on a build with every server stood in for.

  npm run build && python3 tests/first.py        everything (about three minutes)
  python3 tests/first.py words                   only the suggestions worked out on the phone: no browser, two seconds
  python3 tests/first.py look wish fitted voice films ready one same     any of the parts
      --dist=DIR     another build (dist by default)
      --iphone=DIR   the iPhone app as it ships (built with VITE_NATIVE=1): none of these screens in it, and nothing listens
      --native=DIR   one built with VITE_NATIVE=1 VITE_SPEECH=1: the voice it could have, with a stand-in for its plug-in
      --size=390x844 only that size, in the parts that look at all three
      --before=DIR   a build from before the three: with no switch, every picture and every element must be the same
      --shots=DIR    a picture of every state it looks at

  words   strangers' sentences, written before the word lists: a sensible first app, helplines when they are needed
  look    every state at 390 by 844, 375 by 667 and 402 by 874 (with an iPhone 17 Pro's safe areas), light and dark:
          no broken law of layout, every drawn phone an iPhone's shape, nothing cut off or scrolling
  wish    what is typed on each of the three reaches every step of the build, whole
  fitted  a ready-made app is changed to suit what they said, and the parts they asked for come ticked
  voice   the browser that listens, the phone that cannot, the one that repeats itself, and the iPhone app's plug-in
  films   they play, keep time with the page, pass to the next, pause; and a still when a phone will not play them
  ready   "Ready now" on each of the three: the ready-made apps, one tap away, opening with no AI and nothing sent
  one     one first screen whatever the server says, in the App Store version (?apple=1) and on each of the three: on, off, full,
          blocked, silent, no network. The box and Ready now stay, a line says why, the words stay, it tries again by itself
  same    with no switch the screen is today's, and not one byte of the new ones is fetched
"""
import json, os, pathlib, re, subprocess, sys, time

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
ARGS = [a for a in sys.argv[1:] if not a.startswith('--')]
OPT = dict(a[2:].split('=', 1) if '=' in a else (a[2:], '1') for a in sys.argv[1:] if a.startswith('--'))
os.environ.setdefault('PORT', '8816')
sys.argv = sys.argv[:1]  # run.py reads the command line for itself
sys.path.insert(0, HERE)
import laws as L  # noqa: E402
import run as R  # noqa: E402

sys.path.insert(0, os.path.join(ROOT, 'tools', 'loops'))
from serve import serve  # noqa: E402  (a film can be started from its middle, as on the live link)

PORT = int(os.environ['PORT'])
R.DIST = pathlib.Path(OPT.get('dist', os.path.join(ROOT, 'dist')))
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
# What they said, and the parts of the ready-made app that were asked for in it: ticked before "What should it do?" is asked.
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
  films: m.filmsFor ? m.filmsFor(true) : m.FILMS, ends: m.endsFor ? m.endsFor(true) : m.FILMS,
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
    for x in [y for f in out['films'] for y in (f['says'], f['ending'], f.get('start') or '', f.get('label') or '')] + list(out['from'].values()):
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
    yes('calories' not in [f['kind'] for f in te['films']] and not any(SLIM_WORDS.search(' '.join([f['says'], f['ending'], f.get('start') or ''])) for f in te['films']), 'under 18: no film about calories or losing weight: ' + str([f['kind'] for f in te['films']]))
    yes(len(te['ends']) == 6 and not any(SLIM_WORDS.search(f['ending']) for f in te['ends']), 'under 18, b: six endings, none about calories: ' + str([f['ending'] for f in te['ends']]))
    yes([f.get('label') for f in te['films'] if f.get('start')] == ['Money', 'Gym', 'Focus', 'Study'], 'under 18, c: four starts, another in the place of Calories: ' + str([f.get('label') for f in te['films'] if f.get('start')]))
    yes(te['sent'] is None, 'under 18, a video about calories brings nothing of its own: ' + str(ids(te['sent'])))
    yes(ids(te['read'])[:1] == ['workouts'] and not KEPT_BACK & set(ids(te['read'])) and not SLIM_WORDS.search(said_on(te['read'])), "under 18: what the AI suggests about weight is left out, whatever it says: " + said_on(te['read']))
    yes(te['carried'] == ['', 'I train at home', 'I want to lose 5 kg'], 'under 18: words about losing weight do not go on to the build with a card: ' + str(te['carried']))
    for f in te['films'] + te['ends']:
        words_ok('a film or an ending for under 18s', '\n'.join([f.get('says') or '', f['ending'], f.get('start') or '', f.get('label') or '']))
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
        for x in (f['says'], f['ending'], f.get('start') or ''):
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
    """One page on the stand-in servers, opened on one of the three."""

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
        p.goto(f'http://127.0.0.1:{PORT}/index.html?i=test5{"&first=" + v if v else ""}{extra}')
        p.wait_for_selector('.rd' if young else '.scr' if old else '.fi .fi-area' if v and v != '0' else '.h-start', timeout=15000)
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
    if root == '.h-start':  # today's own carousel, on its way past: tests/laws.py looks at it standing still
        found = [f for f in found if not (f['law'] == 'margin' and re.match(r'"(div\.h-card|img)', f['say']))]
    for f in found[:6]:
        no(f"{name}: law {f['law']}: {f['say'][:170]}")
    for x in [x for x in p.evaluate(R.PHONES_JS) if not (root == '.h-start' and 'h-card' in x)][:3]:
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
    """Apple's line is under the heading, word for word, and "Ready now" is on the screen, once, big enough to tap."""
    p = s.p
    yes(p.locator('.fi-wall').all_inner_texts() == [WALL], f'{name}: the line under the heading: {p.locator(".fi-wall").all_inner_texts()}')
    yes(p.evaluate("() => { const h = document.querySelector('.fi-head').getBoundingClientRect(), w = document.querySelector('.fi-wall').getBoundingClientRect(), b = document.querySelector('.fi-box').getBoundingClientRect(); return w.top >= h.bottom - 1 && w.bottom <= b.top + 1 }"), f'{name}: the line is between the heading and the box')
    seen = [r for r in (p.locator('.fi-ready').nth(i) for i in range(p.locator('.fi-ready').count())) if r.is_visible()]
    if yes(len(seen) == 1 and 'ready now' in seen[0].inner_text().lower(), f'{name}: one way in to what is ready now: {len(seen)}'):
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
            # b: the sentence, and an ending tapped (with a finger, and with a mouse)
            s = Screen(browser, 'b', **base)
            look_at(s, f'b ask {t}')
            both(s, f'b {t}')
            s.p.locator('.fi-ends button').nth(2).click()
            s.p.wait_for_timeout(300)
            look_at(s, f'b ending tapped, keyboard up {t}')
            s.done()
            s = Screen(browser, 'b', finger=False, **base)
            s.p.locator('.fi-ends button').nth(1).click()
            s.p.wait_for_timeout(300)
            look_at(s, f'b ending clicked {t}')
            s.done()
            # c: the control, and a start tapped
            s = Screen(browser, 'c', **base)
            look_at(s, f'c ask {t}')
            both(s, f'c {t}')
            s.p.locator('.fi-starts button').nth(1).click()
            s.p.wait_for_timeout(300)
            look_at(s, f'c start tapped {t}')
            s.done()
            # sent by a video
            for v in 'abc':
                s = Screen(browser, v, extra='&from=budget', **base)
                yes(s.p.locator('.fi-head').inner_text() == 'Find out where your money goes', f'{v} from a video: its words are the headline {t}')
                yes(s.p.locator('.fi-reel').get_attribute('data-film') == 'budget', f'{v} from a video: its app is in the film {t}')
                if v == 'b':  # the headline takes two lines more, so one ending makes room (22 December): the phone was 134 points wide
                    ends, wide = s.p.evaluate("() => [document.querySelectorAll('.fi-ends button:not(.fi-ready)').length, Math.round(document.querySelector('.fi-reel .fi-phone').getBoundingClientRect().width)]")
                    yes(ends == 5, f'b from a video: five endings, not {ends} {t}')
                    yes(wide >= (165 if h > 800 else 120), f'b from a video: the phone at the top can be read, {wide} points wide {t}')
                look_at(s, f'{v} from a video {t}')
                s.done()
            states += 17
    print(f'  {states} states looked at')


# -------------------------------------------------------------------------------------------------------------- wish
def through(s, name, must, steps=('ask', 'design', 'code')):
    """Taps through the whole build and checks that every step was sent everything they said, word for word."""
    p = s.p
    ticked = None
    parts_up = lambda: p.locator('.jn-opt').count() and 'What should it do?' in p.locator('.jn').inner_text()
    s.agree()
    for _ in range(60):
        p.wait_for_timeout(300)
        if any(m.get('kind') == steps[-1] for m in s.made) or p.locator('.ap-frame').count():
            break
        if ticked is None and parts_up():
            ticked = [x.split('\n')[0] for x in p.locator('.jn-opt.on').all_inner_texts()]
            if SHOTS:
                p.screenshot(path=os.path.join(SHOTS, 'fitted-' + re.sub(r'\W+', '-', name) + '.png'))
            nxt = p.get_by_role('button', name='Next', exact=True)
            if ticked and nxt.count():
                nxt.first.click()
                continue
        inp = p.locator('.jn input[type=text], .jn input:not([type])')
        if inp.count() and inp.first.is_visible() and not inp.first.input_value():
            inp.first.fill('Sam')
        if p.locator('.jn-look:not(.jn-ghost)').count():
            p.locator('.jn-look:not(.jn-ghost)').first.click()
            continue
        if ticked is None and parts_up():
            continue  # it came up while the lines above were looking: read it first, on the next time round
        if p.locator('.jn-none').count():
            p.locator('.jn-none').first.click()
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
    """A ready-made app is changed to suit what they said, even when every question was left to us; and the parts they
    asked for in their own words are ticked before they are asked about."""
    s = Screen(browser, 'b', model='calories')
    s.p.get_by_role('button', name='counts calories from a photo').click()
    s.p.wait_for_timeout(200)
    s.p.keyboard.type(', I am breastfeeding so I need 500 more a day, and I scan barcodes')
    s.send()
    mine = 'I am breastfeeding so I need 500 more a day, and I scan barcodes'
    had = through(s, 'b, a ready-made app', [mine], steps=('ask', 'edit'))
    yes(had == ['Snap your plate', 'Scan barcodes'], 'the parts they asked for in their own words come ticked: ' + str(had))
    ed = [m for m in s.made if m.get('kind') == 'edit']
    yes(ed and mine in ed[0].get('ask', ''), 'the ready-made app is changed to suit what they said: ' + repr(ed[0].get('ask', '') if ed else 'no change was asked for'))
    print('  the change asked for: ' + (repr(ed[0]['ask']) if ed else 'none'))
    s.done()
    s = Screen(browser, 'c', model='budget')  # nothing about themselves, every question left to us: opened as it is, in seconds
    s.p.locator('.fi-starts button').nth(0).click()
    s.p.wait_for_timeout(200)
    s.send()
    through(s, 'c, a ready-made app and nothing about them', [], steps=('ask', 'none'))
    yes(s.p.locator('.ap-frame').count() == 1 and not [m for m in s.made if m.get('kind') == 'edit'], 'with nothing said about themselves the ready-made app opens as it is, and no change is asked for')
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
    yes(s.p.locator('.fi-head').inner_text().replace('\n', ' ') == 'What do you want help with?' and s.p.locator('.has-lead').count() == 0 and s.p.locator('.fi-reel').get_attribute('data-film') == 'budget', 'under 18, a video about calories brings the plain screen')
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
    s = Screen(browser, 'b', age='teen')
    ends = [x.strip() for x in s.p.locator('.fi-ends button:not(.fi-ready)').all_inner_texts()]
    yes(len(ends) == 6 and 'plans what I revise each day' in ends, 'under 18, b: six endings: ' + str(ends))
    clean(s, 'b')
    s.p.get_by_role('button', name='plans what I revise each day').click()
    s.p.wait_for_timeout(200)
    s.p.keyboard.type(', my mocks are in January')
    s.send()
    through(s, 'b, under 18', ['An app that plans what I revise each day.', 'My mocks are in January'])
    s.done()
    s = Screen(browser, 'c', age='teen')
    labels = [x.strip() for x in s.p.locator('.fi-starts button').all_inner_texts()]
    yes(labels == ['Money', 'Gym', 'Focus', 'Study'], 'under 18, c: four starts: ' + str(labels))
    clean(s, 'c')
    s.done()

    s = Screen(browser, 'a')  # nothing ready-made fits: straight to the build with their own words
    s.say('a tracker for my sourdough starter')
    s.send()
    through(s, 'a, nothing like it', ['a tracker for my sourdough starter'])
    s.done()

    s = Screen(browser, 'b')
    yes('calories' not in s.p.locator('.fi-ends button').nth(0).inner_text(), 'b: calories are never the first example')
    s.p.get_by_role('button', name='counts calories from a photo').click()
    s.p.wait_for_timeout(200)
    yes(s.p.locator('.fi-area').input_value() == 'counts calories from a photo', 'b: a tapped ending is in the box')
    yes(s.p.evaluate('() => { const a = document.activeElement; return a.classList.contains("fi-area") && a.selectionStart === a.value.length }'), 'b: with the cursor at its end')
    yes(s.p.locator('.fi-after i').inner_text() == 'add anything about you', 'b: and the hint after it')
    s.p.keyboard.type(', I am vegetarian and want to lose 5 kg')
    yes(s.p.locator('.fi-after').count() == 0, 'b: the hint goes once they add something')
    s.send()
    through(s, 'b, with something about them', ['An app that counts calories from a photo.', 'In my own words: I am vegetarian and want to lose 5 kg'])
    s.done()

    s = Screen(browser, 'b')
    s.p.locator('.fi-ends button').nth(3).click()
    s.p.wait_for_timeout(200)
    s.send()
    through(s, 'b, sent as it is', ['An app that drills me on my Spanish verbs.'])
    s.done()

    s = Screen(browser, 'b')
    s.say('remembers which plants I have watered')
    s.send()
    through(s, 'b, their own ending', ['An app that remembers which plants I have watered'])
    s.done()

    s = Screen(browser, 'c')
    yes(s.p.locator('.fi-starts button').all_inner_texts() == ['Money', 'Gym', 'Calories', 'Study'], 'c: the four starts, calories never first: ' + str(s.p.locator('.fi-starts button').all_inner_texts()))
    s.p.locator('.fi-starts button').nth(1).click()
    s.p.wait_for_timeout(200)
    start = s.p.locator('.fi-area').input_value()
    yes(start == 'A gym log that knows what I lifted last time', 'c: a tapped start is in the box: ' + start)
    s.p.locator('.fi-area').fill(start + ' and I train at home')
    s.send()
    through(s, 'c, a start and something about them', [start + '.', 'I train at home'])
    s.done()


# ------------------------------------------------------------------------------------------------------------- voice
# Chrome on an Android phone before version 157: every guess comes marked as finished, one after another.
REPEATS = R.DICT_STUB.replace("this.t.push(setTimeout(() => this.onresult && this.onresult({ results: [r(half, false)] }), 100));", "const w = said.split(' '); this.t.push(setTimeout(() => this.onresult && this.onresult({ results: w.map((_, i) => r(w.slice(0, i + 1).join(' '), true)) }), 100));").replace(
    "this.t.push(setTimeout(() => this.onresult && this.onresult({ results: [r(said, true)] }), 260));", '')
SILENT = R.DICT_STUB.replace("const half", "return; const half")
# The iPhone app's speech plug-in, as Capacitor shows it to the page: what it is called with, and what it sends back.
PLUG = """(() => {
  const calls = (window.__plug = []);
  const hear = {};
  let id = 0;
  window.webkit = { messageHandlers: {} };
  window.Capacitor = {
    PluginHeaders: [{ name: 'SpeechRecognition', methods: ['requestPermissions', 'isOnDeviceRecognitionAvailable', 'start', 'stop', 'addListener', 'removeListener'].map((name) => ({ name, rtype: name === 'addListener' || name === 'removeListener' ? 'callback' : 'promise' })) }],
    getPlatform: () => 'ios', isNativePlatform: () => true,
    nativePromise: async (plug, method, o) => {
      calls.push([method, o || {}]);
      if (method === 'requestPermissions') return { speechRecognition: window.__say_no ? 'denied' : 'granted' };
      if (method === 'isOnDeviceRecognitionAvailable') return { available: true };
      if (method === 'start') {
        const says = ['My', 'My nan', 'My nan takes', 'My nan takes four', 'My nan takes four tablets', 'I', 'I forget', 'I forget which ones'];
        says.forEach((t, i) => setTimeout(() => hear.partialResults && hear.partialResults({ matches: [t] }), 60 + i * 40));
        return {};
      }
      if (method === 'stop') { setTimeout(() => hear.listeningState && hear.listeningState({ status: 'stopped' }), 30); return {}; }
      return {};
    },
    nativeCallback: (plug, method, o, cb) => { calls.push([method, { eventName: o.eventName }]); if (method === 'addListener') hear[o.eventName] = cb; return String(++id); },
  };
})();"""


def voice(browser):
    area = lambda s: s.p.locator('.fi-area').input_value()
    # A browser that listens: words land in the box as they are said, the button sends them.
    s = Screen(browser, 'a', ua=ANDROID % 159, init=R.DICT_STUB + ";window.__dictSay = 'my money is gone by the 20th';")
    s.p.get_by_role('button', name='Say it out loud').click()
    s.p.wait_for_timeout(500)
    yes(area(s) == 'My money is gone by the 20th', 'Android, Chrome 159: the words land in the box: ' + area(s))
    yes(s.p.locator('.fi-note').inner_text() == 'Listening. Carry on, or tap the arrow. Your browser may send the sound to Apple or Google to turn it into words.', 'it says it is listening, and where the sound goes, for as long as it does: ' + s.p.locator('.fi-note').inner_text())
    look_at(s, 'voice, listening 390x844 light')
    s.p.wait_for_timeout(2300)
    yes(s.p.locator('.is-hearing').count() == 0 and s.p.locator('.fi-go.h-send').is_enabled(), 'two seconds after the last word it stops by itself, the arrow ready')
    s.send()
    s.agree()
    s.p.wait_for_selector('.fi-card')
    yes(s.asked[0]['said'] == 'My money is gone by the 20th', 'and what was said is what is sent')
    s.done()

    s = Screen(browser, 'b', ua=ANDROID % 150, init=REPEATS + ";window.__dictSay = 'and I am always out of milk';")
    s.p.locator('.fi-ends button').nth(4).click()
    s.p.get_by_role('button', name='Add more by talking').click()
    s.p.wait_for_timeout(450)
    yes(area(s) == 'plans dinners and the food shop and I am always out of milk', 'Android, an older Chrome that repeats itself: said once, written once, after the ending: ' + area(s))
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
    for v in 'abc':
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

    # The iPhone app, once a speech plug-in is in it.
    if OPT.get('native'):
        was, R.DIST = R.DIST, pathlib.Path(OPT['native'])
        server = serve(R.DIST, PORT + 1)
        try:
            for refuse in (False, True):
                ctx = browser.new_context(viewport={'width': 402, 'height': 874}, has_touch=True, is_mobile=True, device_scale_factor=2, user_agent=IPHONE)
                ctx.add_init_script(PLUG + (';window.__say_no = true;' if refuse else ''))
                p = ctx.new_page()
                errs = []
                p.on('pageerror', lambda e: errs.append(str(e)[:200]))
                ok = lambda route, body: route.fulfill(status=200, content_type='application/json', headers={'access-control-allow-origin': '*'}, body=body)
                p.route('**/functions/v1/**', lambda route: ok(route, '{"ok":true,"key":true,"ai":true}'))
                p.goto(f'http://127.0.0.1:{PORT + 1}/index.html')
                p.wait_for_selector('#app .scr')
                p.wait_for_timeout(500)
                for nm in ('18 or over', 'Yes, that is right', 'I accept both'):  # its own first questions: the age, said again, and the terms
                    b = p.get_by_role('button', name=nm)
                    try:
                        b.wait_for(timeout=4000)
                        b.first.click()
                    except Exception:
                        pass
                p.wait_for_selector('.h-start', timeout=15000)
                yes(p.locator('.fi').count() == 0, 'the iPhone app shows today’s first screen: none of the three is in it')
                mic = p.get_by_role('button', name='Dictate')
                if not yes(mic.count() == 1, 'the iPhone app with a speech plug-in has a microphone'):
                    ctx.close()
                    continue
                mic.click()
                p.wait_for_timeout(700)
                got = p.locator('.h-box').input_value()
                calls = p.evaluate('window.__plug')
                if refuse:
                    yes('microphone on your keyboard' in p.locator('.k-dict-note').inner_text() and not any(c[0] == 'start' for c in calls), 'a no to Apple’s question: nothing listens, and it points to the keyboard')
                else:
                    yes(got == 'My nan takes four tablets I forget which ones', 'the iPhone app: two sentences, each guess taking the place of the last: ' + got)
                    start = next(c[1] for c in calls if c[0] == 'start')
                    yes(start.get('partialResults') is True and start.get('useOnDeviceRecognition') is True and start.get('popup') is False, 'the iPhone app: asked to listen on the phone itself: ' + json.dumps(start))
                    yes(calls[0][0] == 'requestPermissions', 'the iPhone app: permission is asked on the tap that needs it')
                    p.get_by_role('button', name='Stop dictating').click()
                    p.wait_for_timeout(300)
                    yes(p.get_by_role('button', name='Dictate').count() == 1, 'the iPhone app: it stops when told to')
                for e in errs:
                    no('the iPhone app: ' + e)
                ctx.close()
            print('  the iPhone app was tested with a stand-in for its plug-in')
        finally:
            server.shutdown()
            R.DIST = was
    else:
        print('  (the iPhone app was not tested: no --native build)')


def iphone():
    """The iPhone app as it ships: none of the three, their films or their words in it, and nothing in it that listens."""
    d = pathlib.Path(OPT['iphone'])
    files = [f for f in d.rglob('*') if f.is_file()]
    code = '\n'.join(f.read_text('utf-8', 'ignore') for f in files if f.suffix in ('.js', '.css', '.html'))
    yes(len(code) > 1_000_000, f'the iPhone build is there: {len(code)} letters of it')
    for w in ('What do you want help with', 'I want an app that', 'add anything about you', 'fi-area', 'loops/', 'SpeechRecognition', 'Tap the square when you are done'):
        yes(w not in code, f'the iPhone app holds “{w}”')
    here = sorted(f.name for f in files if f.name.startswith('First-') or 'loops' in f.parts)
    yes(not here, f'the iPhone app holds {len(here)} files of the first screens on trial, {here[:3]} (vite.config.ts, WEB_ONLY)')
    print(f'  the iPhone app: {len(files)} files looked through')


# ------------------------------------------------------------------------------------------------------------- films
def films(browser):
    now = "() => { const v = document.querySelector('.fi-stage video.is-on'); return v ? { t: v.currentTime, src: v.getAttribute('src'), paused: v.paused, muted: v.muted, inline: v.playsInline, w: v.videoWidth, h: v.videoHeight, d: v.duration } : null }"
    s = Screen(browser, 'a')
    s.p.wait_for_function("() => { const v = document.querySelector('.fi-stage video.is-on'); return v && v.currentTime > 0.6 }", timeout=9000)
    a = s.p.evaluate(now)
    yes(a['src'] == 'loops/budget.mp4' and a['muted'] and a['inline'] and not a['paused'], 'the first film is about money, and plays by itself, silent and in its place: ' + json.dumps(a))
    yes(abs(a['h'] / a['w'] - 844 / 390) < 0.01, f"a film is one whole phone screen: {a['w']} by {a['h']}")
    beats = "() => [...document.querySelectorAll('.fi-beats li')].findIndex((l) => l.classList.contains('is-on'))"
    yes(s.p.evaluate(beats) == 0, 'the first bar is Say it')
    # The box and the film read in the same moment, from the start of the next one round: the words so far, give or take one.
    t, half = s.p.evaluate("""() => new Promise((ok) => { const look = () => { const v = document.querySelector('.fi-stage video.is-on'), a = document.querySelector('.fi-area');
      if (v && v.currentTime > 0.5 && v.currentTime < 1.2) return ok([v.currentTime, a.placeholder]); if (v && v.currentTime > 1.2) v.currentTime = 0.5; requestAnimationFrame(look); }; look(); })""")
    n = int((t - 0.19) / 0.19) + 1
    words_ = 'My money is gone by the 20th'.split(' ')
    yes(half in [' '.join(words_[:k]) for k in (n - 1, n, n + 1)], f'the empty box is saying what the film says, word by word: {half!r} at {t:.2f} seconds')
    s.p.wait_for_function("() => document.querySelector('.fi-stage video.is-on').currentTime > 4.2", timeout=9000)
    yes(s.p.evaluate(beats) == 2, 'by four seconds it is being used')
    yes(s.p.locator('.fi-area').get_attribute('placeholder') == 'My money is gone by the 20th', 'and the example in the box is whole')
    s.p.locator('.fi-reel').click()
    s.p.wait_for_timeout(200)
    t1 = s.p.evaluate(now)['t']
    s.p.wait_for_timeout(500)
    yes(s.p.evaluate(now)['t'] == t1 and s.p.locator('.fi-play').count() == 1, 'a tap on the phone pauses it')
    s.p.locator('.fi-reel').click()
    s.p.wait_for_function("() => document.querySelector('.fi-stage video.is-on').getAttribute('src') === 'loops/workouts.mp4' && document.querySelector('.fi-stage video.is-on').currentTime > 0.3", timeout=12000)
    s.p.locator('.fi-area').tap()
    s.p.wait_for_timeout(300)
    yes(s.p.evaluate("() => [...document.querySelectorAll('video')].every((v) => v.paused)"), 'it stops while someone is typing')
    s.done()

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

    s = Screen(browser, 'c')  # the start they picked is the app the phone above shows, for as long as it is in the box
    on = "() => { const v = document.querySelector('.fi-stage video.is-on'); return [document.querySelector('.fi-reel').dataset.film, v && v.getAttribute('src'), !!v && !v.paused && v.currentTime > 0] }"
    s.p.get_by_role('button', name='Flashcards that test me on my Spanish').click()
    study = "() => { const v = document.querySelector('.fi-stage video.is-on'); return document.querySelector('.fi-reel').dataset.film === 'flashcards' && v.getAttribute('src') === 'loops/flashcards.mp4' && !v.paused && v.currentTime > %s }"
    try:
        s.p.wait_for_function(study % '0.2', timeout=9000)
        s.p.evaluate("() => { const v = document.querySelector('.fi-stage video.is-on'); v.currentTime = v.duration - 0.25 }")
        s.p.wait_for_timeout(700)
        s.p.wait_for_function(study.replace('> %s', '< 6') , timeout=9000)
        yes(True, '')
    except Exception:
        no('c: the film did not turn to the start they picked, or did not stay on it: ' + json.dumps(s.p.evaluate(on)))
    s.p.locator('.fi-area').fill('')
    s.p.evaluate('document.activeElement.blur()')
    s.p.wait_for_timeout(600)
    s.p.evaluate("() => { const v = document.querySelector('.fi-stage video.is-on'); if (v && v.duration) v.currentTime = v.duration - 0.25 }")
    try:
        s.p.wait_for_function("() => document.querySelector('.fi-reel').dataset.film !== 'flashcards'", timeout=9000)
    except Exception:
        no('c: with the box empty again the other films come back')
    s.done()

    s = Screen(browser, 'c', init="HTMLMediaElement.prototype.play = function () { window.__plays = (window.__plays || 0) + 1; return window.__let ? Promise.resolve() : Promise.reject(new DOMException('no', 'NotAllowedError')); };")
    s.p.wait_for_selector('.fi-stage .fi-screen img', timeout=5000)
    yes('budget.webp' in s.p.locator('.fi-stage .fi-screen img').get_attribute('src'), 'a phone saving its battery shows the still')
    s.p.wait_for_timeout(5200)
    yes('workouts.webp' in s.p.locator('.fi-stage .fi-screen img').get_attribute('src'), 'and the next one after five seconds')
    s.p.evaluate('window.__let = true')
    s.p.locator('.h-brand').tap()
    s.p.wait_for_selector('.fi-stage video.is-on', state='attached', timeout=3000)
    s.done()

    s = Screen(browser, 'b', calm=True)
    yes(s.p.locator('.fi-stage video').count() == 0 and s.p.locator('.fi-stage .fi-screen img').count() == 1 and s.p.locator('.fi-play').count() == 1, 'with less motion asked for: a still, and a button to play it')
    look_at(s, 'b with less motion 390x844 light')
    s.done()

    ctxs = []
    s = Screen(browser, 'a')
    s.p.route('**/loops/*.mp4', lambda route: route.abort())
    s.p.reload()
    s.p.wait_for_selector('.fi-stage .fi-screen img', timeout=8000)
    ctxs.append(s)
    s.done()


# ------------------------------------------------------------------------------------------------------------- ready
def ready(browser):
    """From each of the three to the ready-made apps and into one, with nothing sent to the AI, and back to the same screen."""
    for v in 'abc':
        s = Screen(browser, v, h=667 if v == 'b' else 844, w=375 if v == 'b' else 390)
        if v != 'c':  # what they had typed goes with them, and finds the app
            s.say('my money is gone by the 20th' if v == 'a' else 'shows me where my money goes')
            s.p.evaluate('document.activeElement.blur()')
            s.p.wait_for_timeout(400)
        way = [r for r in (s.p.locator('.fi-ready').nth(i) for i in range(s.p.locator('.fi-ready').count())) if r.is_visible()]
        way[0].click()
        s.p.wait_for_selector('.rd-row', timeout=6000)
        yes(s.p.locator('.rd h1').inner_text() == 'Ready now' and s.p.locator('.rd-row').count() >= 20, f'{v}: Ready now opens the ready-made apps')
        if v != 'c':
            s.p.wait_for_timeout(900)
            had, top = s.p.locator('.rd input').input_value(), s.p.locator('.rd-row').first.get_attribute('data-model')
            yes(had in ('my money is gone by the 20th', 'An app that shows me where my money goes') and top == 'budget', f'{v}: their words are there, and Budget is the first it shows: {had!r}, {top}')
            s.p.get_by_role('button', name='Clear').click()
        s.p.get_by_role('button', name='Describe my own app').click()
        s.p.wait_for_selector(f'.fi-{v} .fi-area', timeout=6000)
        way = [r for r in (s.p.locator('.fi-ready').nth(i) for i in range(s.p.locator('.fi-ready').count())) if r.is_visible()]
        way[0].click()
        s.p.locator('.rd-row[data-model="budget"]').click()
        s.p.wait_for_selector('.ap-frame', timeout=9000)
        yes(not s.made and not s.asked and s.p.get_by_role('button', name='Agree and carry on').count() == 0, f'{v}: an app from there opens with no question and nothing sent to the AI: {s.made[:1]} {s.asked[:1]}')
        for e in s.errors:
            no(f'{v}, ready now: {e}')
        s.done()
    print('  from each of the three: the ready-made apps, back again, and one opened')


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
    for v in ('', 'a', 'b', 'c'):
        name = v or 'the App Store version'
        root, box, go_, ready_ = ('.h-start', '.h-start .h-box', '.h-start .h-send', '.h-start .mg-ready') if not v else (f'.fi-{v}', '.fi .fi-area', '.fi .fi-go', '.fi .fi-ready')
        extra = '' if v else '&apple=1'
        there = lambda s: s.p.locator(root).count() == 1 and s.p.locator(box).is_visible() and any(s.p.locator(ready_).nth(i).is_visible() for i in range(s.p.locator(ready_).count())) and s.p.locator('.rd, .hm-empty').count() == 0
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
                    yes(there(s), f'{name}, {ping} {tag}: the same first screen, with its box and Ready now')
                    line = s.p.locator('.mg-line').inner_text()
                    yes(line.startswith(says) and 'Ready now' in line, f'{name}, {ping}: the line says why, and what still works: {line}')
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
    # The server never answers, on a phone that has never had an answer: the same screen before and after the twenty-five seconds it is given (lib/ai.ts).
    s = Screen(browser, '', extra='&apple=1', ping='silent', clock=True)
    yes(s.p.locator('.h-start').count() == 1 and s.p.locator('.mg-line').count() == 0, 'silent server: nothing is said while it may still answer')
    s.p.clock.run_for(25500)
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
    # Today's web link is as it was: with no AI, the older page, and no line anywhere.
    s = Screen(browser, '', ping='no', old=True)
    s.p.wait_for_timeout(700)
    yes(s.p.locator('.mg-line, .mg-ready').count() == 0 and s.p.locator('.h-start').count() == 0, 'today’s web link with no AI is as it was')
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
        yes(s.p.locator('.fi').count() == 0 and s.p.locator('.h-start .h-show').count() == 1 and s.p.locator('.h-make').inner_text() == 'Make me a…', f'with no switch: today’s first screen {tag}')
        new = [u for u in s.got if '/loops/' in u or re.search(r'/First-[\w-]+\.(js|css)', u)]
        yes(not new, f'with no switch, nothing of the new screens is fetched: {new[:3]}')
        s.done()
    if OPT.get('before'):
        before(browser)
    # The switch lasts for the tab, and 0 puts it back.
    s = Screen(browser, 'b')
    s.p.goto(f'http://127.0.0.1:{PORT}/index.html?i=test5')
    s.p.wait_for_selector('.fi-b', timeout=8000)
    s.p.goto(f'http://127.0.0.1:{PORT}/index.html?i=test5&first=0')
    s.p.wait_for_selector('.h-start', timeout=8000)
    s.p.goto(f'http://127.0.0.1:{PORT}/index.html?i=test5')
    s.p.wait_for_selector('.h-start', timeout=8000)
    yes(s.p.locator('.fi').count() == 0, 'first=0 forgets the switch')
    s.done()


PARTS = {'words': None, 'iphone': None, 'look': look, 'wish': wish, 'voice': voice, 'films': films, 'ready': ready, 'one': one, 'same': same, 'fitted': fitted}


def main():
    parts = ARGS or list(PARTS)
    if 'iphone' in parts and not OPT.get('iphone'):
        parts.remove('iphone')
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
    if set(parts) - {'words', 'iphone'}:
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
