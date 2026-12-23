"""The twelve apps of the landing screen, for shoot.py: which page each is, the look it is dressed in, what is in it and how it is used."""
import datetime

# Deadlines in our Countdowns app: a geography project with its own picture on top, and what else is due.
DUE = """const now = Date.now(), DAY = 864e5, at = (d, h, m) => { const x = new Date(); x.setHours(h, m || 0, 0, 0); x.setDate(x.getDate() + d); return x.getTime() };
const pic = S.items.find((i) => i.ph).ph; let n = 0; const mk = (name, t, c, ic, o) => ({ id: 'h' + n++, n: name, t, allday: false, c, ic, tag: 'exam', note: '', made: now - 6 * DAY, ...o });
S.items = [mk('Lisbon project', at(3, 9), '#2a9df4', 'pen', { pin: true, ph: pic }), mk('Maths sheet 7', at(0, 21), '#ff3b6b', 'pen'), mk('Chemistry write-up', at(1, 9), '#12b5a5', 'book'), mk('English essay', at(2, 9), '#8e44ec', 'pen'), mk('Spanish oral', at(6, 11), '#ff7a1a', 'music'), mk('History source work', at(8, 9), '#34a853', 'book')]"""
# Only dinners in the week, and three of them still to be thought of.
DINNERS = """S.set = { ...S.set, slots: { b: false, l: false, d: true, s: false }, kcal: false };
Object.keys(S.plan).sort().forEach((d, i) => { S.plan[d] = i > 0 && i < 4 ? [] : S.plan[d].filter((m) => m.slot === 'd') })"""
# Two children who take turns at everything.
TURNS = """const [M, L] = S.kids.map((k) => k.id), day = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return d.toLocaleDateString('en-CA') };
const mk = (id, t, ic, when, first, stars) => ({ id, t, ic, when, who: 'turns', stars, m: 0, days: [0, 1, 2, 3, 4, 5, 6], made: day(-35), turn: { kids: first ? [M, L] : [L, M], every: 'day', from: day(-34) } });
S.jobs = [mk('w', 'Wash up', 'plate', 'eve', 1, 2), mk('b', 'Take the bins out', 'bin', 'eve', 0, 2), mk('c', 'Feed the cat', 'paw', 'am', 1, 1), mk('d', 'Walk the dog', 'paw', 'pm', 0, 3), mk('l', 'Lay the table', 'plate', 'eve', 1, 1), mk('h', 'Hoover the stairs', 'home', 'any', 0, 3)];
S.done = {}; for (let i = 34; i >= 1; i--) { const k = day(-i); S.done[k] = {}; S.jobs.forEach((j, n) => { const who = j.turn.kids[(34 - i) % 2]; if ((i * 3 + n) % 11) S.done[k][j.id + '_' + who] = { at: Date.now() - i * 864e5, s: j.stars, m: 0 } }) }
S.bonus = []; S.spent = []; S.check = false; S.money = false"""
# All of today's habits done but one.
NEARLY = """const t = new Date().toLocaleDateString('en-CA'); S.habits = S.habits.filter((h) => h.kind !== 'quit');
S.habits.forEach((h) => { const bed = h.name === 'Make my bed'; h.order = bed ? 0 : (h.order || 0) + 1; if (bed) delete S.done[h.id][t]; else S.done[h.id][t] = h.type === 'check' ? true : h.goal })"""

APPS = {
    'workouts': {
        'hide': '.lv-rest, #lv-rest, [id*="rest"][class*="bar"]',
        'prep': ['#my-rts [data-rstart]', '[data-done="0:0"]'],
        'use': ['[data-done="0:1"]', '[data-done="0:2"]'],
        'parts': [(0, 4, 350, 48), (10, 58, 330, 44), (10, 120, 330, 48), (10, 172, 330, 52), (10, 234, 330, 26), (4, 262, 342, 45), (4, 308, 342, 45), (4, 354, 342, 45), (4, 400, 342, 45), '[data-addset="0"]', (10, 508, 330, 56)],
    },
    'flashcards': {
        'look': ('#ffd23f', '#ffffff', '#1f1a08', '#1f1a08'),
        'css': '.fc-learnbody .fc-q { flex: none !important; height: 172px; min-height: 0 }',  # the page is taller than a phone shows: the question keeps its place
        'prep': ['#sets [data-set]', '[data-mode="learn"]', '#learn .ui-nav button >> nth=-1', '#op-written', '#op-done'],
        'use': ['RIGHT', 'WAIT'],
        'parts': [(6, 8, 338, 46), '#ln-bar', '#ln-body .ui-tag', (10, 160, 200, 62), (10, 258, 200, 26), '#ln-body .fc-opt', '#ln-dk'],
    },
    'split': {
        'hide': '[data-add]',
        'use': ['SETTLE'],
        'parts': [(10, 8, 230, 48), '#home [data-settings]', '#home .bl-hero, #home [class*="hero"]', '#home [data-f]', '#home [data-g]'],
    },
    'cat': {'page': 'cat.html', 'prep': ['#go', 'TICK'], 'use': ['TICK', 'TICK'], 'cut': '#body', 'only': '#eo, #eo * { visibility: hidden !important }', 'breathes': True, 'parts': [(10, 8, 250, 56), (76, 66, 198, 72), (66, 138, 218, 22), 'svg', '[data-m]', '.go button:not([hidden])']},
    'meals': {'page': 'meals-depth', 'time': datetime.datetime(2026, 12, 14, 16, 30), 'data': ('meals:v1', DINNERS), 'use': ['#pl-fill'], 'parts': ['WORDS .ml-top > div:first-child', '#pl-set', '.ml-weeknav', '.ml-strip', '#pl-fill', '#pl-shop', 'WORDS .ml-dayh h3', '.ml-ghost', '.ml-meal']},
    'chores': {'look': ('#f4f0ff', '#ffffff', '#21163d', '#7a4df0'), 'off': 'check money', 'data': ('chores:v1', TURNS), 'prep': ['#t-kids [data-k=all]'], 'use': ['#t-body [data-j]'], 'parts': ['WORDS :has(> #t-title)', '#home .ch-gear, #home [aria-label="Settings"]', '#t-kids .ch-kid', '#t-wk', '.ch-fam', '.ch-job']},
    'countdown': {'hide': '.cd-dock', 'data': ('countdown:v1', DUE), 'use': ['TICK', 'TICK'], 'parts': ['WORDS #home h1', '#h-cal', '#h-set', '#tags button', '.cd-next', '.cd-sw']},
    'heap': {'page': 'heap.html', 'ask': '?at=7', 'prep': [('() => { x = 190; dir = 1 }', None, 0)], 'use': [("() => dispatchEvent(new Event('pointerdown'))", [262, 330], 700), ('() => 0', None, 400)], 'cut': '.cut, h1, .best, #n, #say', 'moves': True, 'parts': []},
    'plants': {'page': 'plants.html', 'use': ['[data-w=a]'], 'parts': ['WORDS .top > div', '#add', '.chips button', '.pl']},
    'budget': {'off': 'insight', 'prep': ['[data-tab=rp]', '#r-prev'], 'use': ['#r-next'], 'parts': ['WORDS #rp h1', (10, 58, 330, 40), '.bg-fig', 'WORDS #rp .bg-h h2', '#rp .bg-card']},
    'habits': {'page': 'habits-depth', 'look': ('#fff3ea', '#ffffff', '#2a1608', '#e4551f'), 'off': 'parts', 'data': ('habits:v2', NEARLY), 'use': ['.hb-it:has-text("Make my bed") [data-act]'], 'parts': ['WORDS :has(> #day-t)', '#gear', '#add', '#week', '#sum', 'WORDS .hb-gh h2', '.hb-it']},
    'tiers': {'page': 'tiers.html', 'use': ['[data-to=S]'], 'parts': ['WORDS .top > div', '#add', '.now', '#rows .row:first-child > b', '#rows .row:first-child .po', '#rows .row:not(:first-child)']},
}
