// Finished designs (25 December 2026; Julian: "every single element should either be basically taken from something made by a human ... or
// should follow rules set by humans to a tee"). An app is one of these, filled in. What comes in is content and nothing else: which design,
// its colour, the words, and what is kept. Nothing in it can move, size, draw or style anything. Each follows one published app, measured
// (kit/plan/designs.css says which, and tests/designs.py holds every screen to its sizes).
//
// fill(d) reads the content and writes the description the engine draws from (planapp.ts), so adding, changing, undo, search, settings and
// saving are the ones every app made from a description has. The screens are ours and always the same for a design.
import art from '../../kit/plan/design-art.json';
import { PlanCore as C } from '../../kit/plan/core.js';
import { SCENES } from '../config';

type Json = Record<string, unknown>;
export type DesignId = 'rooms' | 'shelf' | 'today' | 'cards' | 'number' | 'habits' | 'list' | 'entries' | 'results' | 'bigring';
export type Job = { do: string; done: string; every: number; icon: string };
export type Design = {
  id: DesignId;
  colour: string;
  icon: string;
  /** The tabs in the order they stand, each with a drawing. The first screen is not always the first tab. */
  tabs: [id: string, icon: string][];
  jobs: Job[];
  views: string[];
  place: string;
  words: Record<string, string>;
  /** The design `number`: what kind of number, how a stretch of days is said (its average, its total or the latest), and which way is good. */
  number?: { k: 'mins' | 'num' | 'money'; unit: string; how: 'average' | 'total' | 'last'; good: '' | 'up' | 'down'; goal: number | null; step: number };
  /** The design `entries`: the five words for how it was, best first. */
  scale?: string[];
  /** The design `results`: the lower score wins, as in golf. */
  low?: boolean;
  /** What stands behind its first screen, lit and in layers (kit/plan/scene). Only plants have one so far. */
  scene?: 'plants';
  /** The drawings this app uses, and no others: [outline, filled]. */
  icons: Record<string, string[]>;
};

/** The app each one follows is only a note here: no other company's name may be in the iPhone app (scripts/ios-check.mjs). */
export const DESIGNS: { id: DesignId; name: string }[] = [
  { id: 'rooms', name: 'Rooms' }, // Planta, My plants
  { id: 'today', name: 'Today' }, // Planta, one plant
  { id: 'cards', name: 'Big photos' }, // Hotels.com, saved places
  { id: 'shelf', name: 'Shelf' }, // Libby, Shelf
  { id: 'number', name: 'One number' }, // Rocket Money, Net worth
  { id: 'habits', name: 'Every day' }, // Habit Tracker, Today
  { id: 'list', name: 'Tick list' }, // Microsoft To Do, a list
  { id: 'entries', name: 'How it was' }, // Daylio, Entries
  { id: 'results', name: 'Results' }, // GameChanger, Schedule
  { id: 'bigring', name: 'Big ring' }, // StepsApp, Today
];
const COLOURS = art.colours as Record<string, string[][]>;
const DARKS = art.dark as Record<string, string[][]>;
const ICONS = art.icons as Record<string, string[]>;
export const DESIGN_ICONS = Object.keys(ICONS);
export const DESIGN_COLOURS = Object.keys(COLOURS);
const FONT: Record<DesignId, string> = { rooms: 'system', today: 'system', cards: 'familjen', shelf: 'system', number: 'system', habits: 'system', list: 'system', entries: 'system', results: 'system', bigring: 'system' };
/** Dark on purpose, as its model is. */
const DARK = new Set<DesignId>(['bigring']);

/**
 * Nobody may mistake one of these for the app it follows (25 December 2026, Apple 4.1 and 5.2.1): the order of work and the sizes are followed, never the
 * look. Each design has colours it may never have and headings it may never say, because its model has them. One of them asked for: the
 * first of `instead`, and the plain name of what is kept.
 */
const APART: Record<DesignId, { barred: string[]; words: RegExp; instead: string }> = {
  rooms: { barred: ['green', 'grass', 'jade', 'teal'], words: /^(my plants|sites)$/i, instead: 'orange' },
  today: { barred: ['green', 'grass', 'jade', 'teal'], words: /^(my plants|sites)$/i, instead: 'orange' },
  shelf: { barred: ['teal', 'cyan', 'jade', 'crimson'], words: /^(shelf|loans|holds|recent loans)$/i, instead: 'plum' },
  cards: { barred: ['crimson'], words: /^(my )?trips$/i, instead: 'orange' },
  number: { barred: ['crimson', 'tomato'], words: /^(net worth|summary)$/i, instead: 'indigo' },
  habits: { barred: ['crimson'], words: /^habit tracker$/i, instead: 'teal' },
  list: { barred: ['blue', 'indigo', 'jade', 'green'], words: /^(my day|groceries)$/i, instead: 'plum' },
  entries: { barred: ['teal', 'jade', 'green', 'grass'], words: /^(entries|rad|meh|awful)$/i, instead: 'indigo' },
  results: { barred: ['blue', 'cyan', 'indigo'], words: /^schedule$/i, instead: 'jade' },
  bigring: { barred: ['cyan', 'blue'], words: /^steps$/i, instead: 'amber' },
};

const isObj = (v: unknown): v is Json => !!v && typeof v === 'object' && !Array.isArray(v);
const list = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
/** Words that go into a field's own line, where | : { } and quotes mean something. */
const plain = (v: unknown, max: number): string => {
  const s: string = C.tidy(typeof v === 'string' ? v.replace(/[|:{}'"=]/g, ' ') : '', 200);
  if (s.length <= max) return s;
  // Too long is cut after a whole word, never inside one ("Nails and groo", 25 December 2026).
  const cut = s.slice(0, max + 1).replace(/\s+\S*$/, '').replace(/\s+(?:and|or|the|a|an|of|to|for|with|in|on)$/i, '');
  return cut.length <= max ? cut : s.slice(0, max);
};

export const isDesign = (d: Json): boolean => d.design !== undefined;

export function fill(d: Json): { d: Json; design: Design } {
  const id = DESIGNS.find((x) => x.id === d.design)?.id;
  if (!id) return C.bad(`there is no design called "${String(d.design).slice(0, 20)}": it is one of ${DESIGNS.map((x) => x.id).join(', ')}`);
  for (const k of ['look', 'art', 'screens', 'nums', 'keep']) if (d[k] !== undefined) C.bad(`a finished design has no "${k}": it is content only`);
  const icon = (v: unknown, usual: string): string => (typeof v === 'string' && C.own(ICONS, v) ? v : usual);
  const one = plain(d.one, 20).toLowerCase() || C.bad('"one" is missing: what one of them is called');
  const many = plain(d.many, 24).toLowerCase() || C.manyOf(one);
  const w = isObj(d.words) ? d.words : {};
  const word = (k: string, usual: string, max = 28): string => plain(w[k], max) || usual;
  const main = icon(d.icon, id === 'shelf' ? 'books' : 'star');
  const jobs: Job[] = list(d.jobs)
    .filter(isObj)
    .slice(0, 3)
    .map((j) => ({ do: C.capital(plain(j.do, 14)), done: C.capital(plain(j.done, 16)) || 'Done', every: Math.max(1, Math.min(365, Math.round(Number(j.every)) || 7)), icon: icon(j.icon, 'check') }))
    .filter((j) => j.do);
  const more: Json = {};
  const extra = isObj(d.more) ? d.more : {};
  for (const k of Object.keys(extra).slice(0, 5)) {
    if (/^(name|place|photo|on|every\d|thing|who|due|back)$/.test(k)) C.bad(`"${k}" is there already`);
    more[k] = extra[k];
  }
  const places = isObj(d.place) ? list(d.place.of).map((x) => plain(x, 24)).filter(Boolean).slice(0, 12) : [];
  const place = isObj(d.place) ? plain(d.place.label, 16) : '';
  const seen = plain(d.date, 24); // "Seen on", "Leaving on": each has a day of its own
  const ahead = d.ahead === true;
  const hint = plain(d.hint, 40);
  const name = `${C.capital(plain(d.nameof, 20) || 'name')}: text '${hint}'`;
  const used = [main, 'gear-six', 'plus', 'check', 'caret-right', 'camera'];

  const has: Json = { name };
  if (place) has.place = `${place}: pick? ${[...places, '+'].join(' | ')}`;
  if (seen && id !== 'shelf') has.on = `${seen}: date`;
  has.photo = 'Photo: photo?';
  if (id !== 'shelf') jobs.forEach((j, i) => (has[`every${i + 1}`] = `${j.do} every: num days 1..365 is ${j.every}`));
  Object.assign(has, more);

  const said = plain(d.title, 26);
  const title = said && !APART[id].words.test(said) ? said : `All ${many}`;
  const part = (x: string): Json => ({ design: x });
  const add = { add: 'things', label: C.capital(`add ${/^[aeiou]/.test(one) ? 'an' : 'a'} ${one}`) };
  let keep: Json;
  let screens: Json[];
  let tabs: [string, string][];

  let number: Design['number'];
  let scale: string[] | undefined;
  if (id === 'number' || id === 'bigring') {
    const n = isObj(d.number) ? d.number : C.bad(`the design "${id}" needs "number": what is kept each day`);
    const k = n.kind === 'mins' || n.kind === 'money' ? n.kind : 'num';
    const unit = k === 'num' ? plain(n.unit, 10) : k === 'money' ? '£' : '';
    const good = n.good === 'up' || n.good === 'down' ? n.good : '';
    const how = n.how === 'total' || n.how === 'last' ? n.how : 'average';
    const goal = typeof n.goal === 'number' && isFinite(n.goal) && n.goal > 0 ? Math.min(n.goal, 1e7) : null;
    const step = typeof n.step === 'number' && n.step >= 0.01 && n.step <= 1000 ? n.step : k === 'mins' ? 5 : 1;
    number = { k, unit, how, good, goal, step };
    const field = `${k}${unit ? ' ' + unit : ''} step ${step}`;
    keep = { entries: { one, many, name: 'on', has: { amount: `${C.capital(plain(n.label, 24) || one)}: ${field}`, on: 'Day: date', ...more }, day: 'on' } };
    const fmt = k === 'mins' ? 'hm' : k === 'money' ? '£' : `0${step < 1 ? '.0' : ''}${unit ? ' ' + unit : ''}`;
    const note = Object.keys(more).find((x) => /^(note|text|pick)\b/.test(String(more[x]).replace(/^[^:]*:\s*/, '')));
    if (id === 'bigring') {
      screens = [
        { id: 'sum', title: 'Today', blocks: [part('ring')] },
        { id: 'list', title: C.capital(many), off: true, add: { add: 'entries', label: C.capital(`add ${/^[aeiou]/.test(one) ? 'an' : 'a'} ${one}`) }, blocks: [{ list: 'entries', group: 'month', add: false, row: ['{on|day}', note ? `{${note}}` : '', `{amount|${fmt}}`], empty: `Each ${one} you add shows here.` }] },
      ];
      tabs = [];
      used.push('calendar-blank', 'fire', 'trophy', 'chart-bar');
    } else {
    screens = [
      { id: 'sum', title: 'Summary', blocks: [part('band'), part('worth'), part('sums')] },
      { id: 'list', title: C.capital(many), blocks: [part('band'), { list: 'entries', group: 'month', add: false, row: ['{on|day}', note ? `{${note}}` : '', `{amount|${fmt}}`], empty: `Each ${one} you add shows here.` }] },
      { id: 'goal', title: 'Goal', blocks: [part('band'), part('goal')] },
    ];
    tabs = [['sum', main], ['list', main], ['goal', main]];
    used.push('arrow-up', 'arrow-down', 'arrow-circle-up', 'arrow-circle-down', 'equals', 'calendar-blank', 'trend-up', 'trend-down', 'target');
    }
  } else if (id === 'habits') {
    // Things done every day, some of them a few times or by an amount: each a row that fills as the day goes.
    keep = {
      things: { one, many, name: 'name', has: { name, amount: 'How many a day: num 1..5000 is 1', unit: `Of what: text? 'glasses, pages, minutes'`, ...more }, page: [part('habit'), { list: 'mine(done)', title: 'What was done', add: false, first: 5, row: ['{on|day}', '{on|clock}', '{much}'], empty: 'Nothing yet.' }] },
      done: { one: 'time', many: 'times', has: { thing: 'Which: of things', much: 'How many: num 1..5000 is 1', on: 'When: at' }, day: 'on' },
    };
    screens = [
      { id: 'today', title: 'Today', add, blocks: [part('week'), part('habits')] },
      { id: 'month', title: 'Calendar', blocks: [{ month: 'count(done[day])', as: 'dots', of: 'done' }, { list: 'done[day]', title: 'That day', add: false, row: ['{thing}', '{on|clock}', '{much}'], empty: 'Nothing was done that day.' }] },
    ];
    tabs = [['today', 'house'], ['month', 'calendar-blank']];
    used.push('house', 'calendar-blank', 'fire');
  } else if (id === 'list') {
    keep = { things: { one, many, name: 'name', has: { name, note: 'Note: text?', flag: 'Comes first: yes', done: `${C.capital(plain(d.tick, 14) || 'Done')}: yes`, ...more } } };
    screens = [{ id: 'all', title, blocks: [part('ticks')], dock: [part('adder')] }];
    tabs = [];
    used.push('flag');
  } else if (id === 'entries') {
    const words5 = list(d.scale).map((x) => C.capital(plain(x, 18))).filter((x) => x && !APART.entries.words.test(x));
    scale = new Set(words5).size === 5 ? words5 : ['Really good', 'Good', 'So so', 'A bit low', 'Low'];
    const tags = [...new Set(list(d.tags).map((x) => C.capital(plain(x, 20))).filter(Boolean))].slice(0, 12);
    keep = { things: { one, many, name: 'mood', has: { mood: `${C.capital(plain(d.ask, 28) || 'How was it')}: pick ${scale.join(' | ')}`, did: `${C.capital(plain(d.what, 24) || 'What was in it')}: picks? ${[...tags, '+'].join(' | ')}`, note: 'A line or two: note?', at: 'When: at', ...more }, day: 'at' } };
    screens = [
      { id: 'all', title, add, blocks: [part('diary')] },
      { id: 'month', title: 'Calendar', blocks: [{ month: 'count(things[day])', as: 'dots', of: 'things' }, part('moods'), { list: 'things[day]', title: 'That day', add: false, row: ['{mood}', '{note}', '{at|clock}'], empty: 'Nothing that day.' }] },
    ];
    tabs = [['all', main], ['month', 'calendar-blank']];
    used.push('calendar-blank', 'smiley-sticker', 'smiley', 'smiley-meh', 'smiley-sad', 'smiley-x-eyes');
  } else if (id === 'results') {
    // Games of one team or one person against others: the score once there is one, the time and the place until then.
    keep = { things: { one, many, name: 'name', has: { name: `${C.capital(plain(d.nameof, 20) || 'Who against')}: text '${hint}'`, on: 'Day: date', time: 'Time: time?', us: `${C.capital(plain(d.us, 14) || 'Our score')}: num? 0..999`, them: `${C.capital(plain(d.them, 14) || 'Their score')}: num? 0..999`, place: 'Where: text?', ...more }, day: 'on', ahead: true } };
    screens = [
      { id: 'all', title, add, blocks: [part('team'), part('games')] },
      { id: 'totals', title: 'Totals', blocks: [part('totals')] },
    ];
    tabs = [['all', main], ['totals', 'chart-bar']];
    used.push('chart-bar', 'map-pin');
  } else if (id === 'shelf') {
    // Something of theirs that somebody else has, or that is out of its place: who has it, since when, and by when it should be back.
    keep = {
      things: { one, many, has },
      people: { one: word('person', 'friend').toLowerCase(), many: word('people', 'friends').toLowerCase(), has: { name: "Name: text ''" } },
      loans: { one: 'loan', many: 'loans', has: { thing: `${C.capital(one)}: of things`, who: `${word('who', 'Who has it')}: of people`, on: 'Since: date', due: `${word('due', 'Back by')}: date?`, back: 'Back home: yes' }, day: 'on' },
    };
    const row = (right: string): string[] => ['{thing}', '{who}', right];
    screens = [
      { id: 'out', title, lead: [part('counts')], blocks: [part('out')] },
      { id: 'mine', title: C.capital(word('mine', `My ${many}`)), add, blocks: [part('covers')] },
      { id: 'people', title: C.capital(word('people', 'friends')), blocks: [{ list: 'people', sort: 'name', row: ['{name}', "{count(mine(loans)[not back]) ? plural(count(mine(loans)[not back]), '" + one + "') : ''}"], empty: 'Whoever has something of yours shows here.' }] },
      { id: 'late', title: word('late', 'Late'), off: true, blocks: [{ list: 'loans[not back and due and due < today]', sort: 'due', tick: 'back', add: false, row: row('{due|date}'), empty: 'Nothing is late.' }] },
      { id: 'home', title: word('returned', 'Returned'), off: true, blocks: [{ list: 'loans[back]', sort: '-on', add: false, row: row('{on|date}'), empty: 'What comes back shows here.' }] },
    ];
    tabs = [['out', main], ['mine', 'book-open'], ['people', 'users']];
    used.push('magnifying-glass', 'bookmark-simple', 'clock', 'clock-counter-clockwise', 'users', 'book-open');
  } else {
    const history = { list: 'mine(done)', title: 'What was done', add: false, first: 5, row: ['{job}', '', '{on|day}'], empty: 'Nothing yet.' };
    const facts = Object.keys(more);
    keep = {
      things: { one, many, name: 'name', has, page: [part('hero'), ...(jobs.length ? [part('rings'), part('jobs')] : []), ...(facts.length ? [part('facts')] : []), ...(jobs.length ? [history] : [])], ...(seen ? { day: 'on', ahead } : { day: false }) },
      ...(jobs.length ? { done: { one: 'job', many: 'jobs', has: { thing: 'Which: of things', job: `What: pick ${jobs.map((j) => j.do).join(' | ')} | +`, on: 'When: at' }, day: 'on' } } : {}),
    };
    const lead = { id: 'all', title, add, blocks: [part(id === 'cards' ? 'cards' : 'gallery')] };
    const day = { id: 'today', title: 'Today', blocks: [part('jobs'), part('soon')] };
    const month = jobs.length
      ? { id: 'month', title: 'Calendar', blocks: [{ month: 'count(done[day])', as: 'dots', of: 'done' }, { list: 'done[day]', title: 'That day', add: false, row: ['{thing}', '{job}', '{on|clock}'], empty: 'Nothing was done that day.' }] }
      : { id: 'month', title: word('year', 'The year'), blocks: [{ month: 'count(things[day])', as: 'dots', of: 'things' }, ...(place ? [{ tops: 'things[year and place]', by: 'place', plain: true, fmt: '0', title: `By ${place.toLowerCase()}`, empty: `Say the ${place.toLowerCase()} and it shows here.` }] : []), { chart: 'count(things[month])', over: '12 months', as: 'bars', title: 'Month by month', empty: 'Your year grows here.' }] };
    if (id === 'cards') screens = [lead];
    else if (id === 'today') screens = [{ id: 'today', title: 'Today', add, blocks: [part('hero'), part('rings'), part('jobs'), part('soon')] }, lead, month];
    else screens = [lead, ...(jobs.length ? [day] : []), ...(jobs.length || seen ? [month] : [])];
    if (id === 'today' && !jobs.length) C.bad('the design "today" is for something done again and again: it needs "jobs"');
    tabs = id === 'cards' ? [] : [...(jobs.length ? [['today', 'house'] as [string, string]] : []), ['all', main], ...(jobs.length || seen ? [['month', jobs.length ? 'calendar-blank' : 'chart-bar'] as [string, string]] : [])];
    used.push('house', 'calendar-blank', 'chart-bar', 'map-pin', ...jobs.map((j) => j.icon));
  }
  const asked = typeof d.colour === 'string' && C.own(COLOURS, d.colour) ? d.colour : 'blue';
  const colour = APART[id].barred.includes(asked) ? APART[id].instead : asked;
  const design: Design = {
    id,
    colour,
    icon: main,
    tabs,
    jobs: id === 'shelf' ? [] : jobs,
    views: [place ? C.capital(isObj(d.place) ? plain(d.place.many, 14) || C.manyOf(place.toLowerCase()) : '') : '', C.capital(many), 'Pictures'],
    place,
    ...(number ? { number } : {}),
    ...(scale ? { scale } : {}),
    ...(id === 'results' && d.low === true ? { low: true } : {}),
    ...(SCENES && id === 'today' && /plant/.test(one + ' ' + main) ? { scene: 'plants' as const } : {}),
    words: { one, many, title, lend: word('lend', `Lend ${/^[aeiou]/.test(one) ? 'an' : 'a'} ${one}`), out: word('out', `With ${word('people', 'friends').toLowerCase()}`), late: word('late', 'Late'), people: C.capital(word('people', 'friends')), returned: word('returned', 'Returned'), longest: word('longest', 'Out longest'), home: word('home', 'It is home again'), ask: word('ask', `Can I have {thing} back?`, 60), empty: word('empty', id === 'shelf' ? 'Nothing is out' : `No ${many} yet`), hint: word('first', id === 'shelf' ? `Every ${one} is at home.` : /^(habits|list|entries|results)$/.test(id) ? 'Add the first one.' : `Add the first one, with a photo if you like.`, 60), on: seen, ahead: ahead ? '1' : '' },
    icons: Object.fromEntries([...new Set(used)].map((n) => [n, ICONS[n]])),
  };
  const dark = DARK.has(id);
  const [a, g] = (dark ? DARKS : COLOURS)[colour].map((r) => [...r]);
  const strong = dark ? a[8] : id === 'rooms' || id === 'today' || id === 'cards' ? a[11] : a[10];
  if (design.scene) g[1] = '#e2cbb5'; // the top of the plaster wall, so the bar over the app and the wall are one
  return {
    design,
    d: {
      name: d.name,
      short: d.short,
      idea: d.idea,
      look: { frame: 'page', nav: id === 'number' ? 'top' : tabs.length ? 'tabs' : 'none', rows: 'lines', heads: 'big', charts: 'soft', corners: 'soft', font: FONT[id], mood: dark ? 'dark' : 'light', seed: strong, page: id === 'list' ? a[10] : id === 'cards' || id === 'shelf' || id === 'habits' || id === 'results' || dark ? g[0] : g[1], card: dark ? g[2] : '#ffffff', ink: id === 'list' ? '#ffffff' : g[11] },
      ...(number ? { set: { goal: `Goal: ${number.k}${number.unit ? ' ' + number.unit : ''} step ${number.step}${number.goal ? ' is ' + number.goal : ''}` } } : {}),
      keep,
      screens,
      foot: d.foot,
    },
  };
}
/** The two sets of twelve colours, as the page's own names: --a1 to --a12, and the greys --g1 to --g12. */
export const rampsOf = (colour: string, id?: DesignId): Record<string, string> => Object.fromEntries((id && DARK.has(id) ? DARKS : COLOURS)[colour].flatMap((r, i) => r.map((c, n) => [(i ? 'g' : 'a') + (n + 1), c])));
