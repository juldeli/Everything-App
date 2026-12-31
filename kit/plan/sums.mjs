// The sums, checked against answers worked out by hand (22 December 2026). A page that draws beautifully can still say a
// wrong number, and nobody would see it: the first run of this found every subject in the revision app held against itself.
//   node kit/plan/sums.mjs        prints what is wrong, and a last line with the count; leaves with 1 when anything is
import { readFileSync } from 'node:fs';
import { PlanCore as C } from './core.js';

const fields = (o) => {
  const list = Object.entries(o).map(([k, v]) => C.readField(k, v));
  return { fields: list, map: Object.fromEntries(list.map((f) => [f.id, f])) };
};
const usual = (f, v) => Object.assign(f, { usual: v });
const P = {
  lists: { aisles: { cols: ['name'], rows: [{ id: 'aisles:onion', name: 'onion', group: 'Veg' }, { id: 'aisles:milk', name: 'milk', group: 'Dairy' }] } },
  setMap: { gap: usual(C.readField('gap', 'Usual gap: mins 90..360 step 15 is 180'), 180) },
  keep: {
    feeds: { one: 'feed', name: null, day: 'from', ...fields({ side: 'pick Left | Right | Bottle', from: 'start', to: 'stop', ml: 'num? ml 10..300', mins: '= to - from' }) },
    children: { one: 'child', name: 'name', day: null, ...fields({ name: 'text', budget: 'money?' }) },
    presents: { one: 'present', name: 'what', day: null, ...fields({ what: 'text', price: 'money', child: 'of children', got: 'yes' }) },
    nights: { one: 'night', name: null, day: 'up', ...fields({ bed: 'start', up: 'stop', rested: 'rate 5 Awful | Great', inbed: '= up - bed' }) },
    trades: { one: 'trade', name: null, day: 'on', ...fields({ on: 'date', net: 'money signed' }) },
  },
  nums: {
    since: 'now - last(feeds).to', fed: 'count(feeds[day])', spent: 'sum(mine(presents), price)', left: '(budget ?? 0) - spent', most: 'max(children, spent)',
    share: 'spent / max(1, max(children, spent))', dearer: 'count(presents[price > spent])', made: 'sum(trades[day], net)', run1: 'sum(trades[sofar], net)',
  },
};
const now = new Date(2026, 11, 15, 12, 40).getTime(); // a Tuesday
const h = 36e5;
const at = (d, hh, mm) => new Date(2026, 11, d, hh, mm).getTime();
const S = {
  born: '2026-12-01', set: {},
  e: {
    feeds: [
      { id: '1', t: 1, side: 'Left', from: now - 5 * h, to: now - 5 * h + 18 * 6e4 }, { id: '2', t: 2, side: 'Right', from: now - 2.5 * h, to: now - 2.5 * h + 15 * 6e4 },
      { id: '3', t: 3, side: 'Bottle', from: now - 26 * h, to: now - 26 * h + 15 * 6e4, ml: 120 }, { id: '4', t: 4, side: 'Left', from: now - 49 * h, to: now - 49 * h + 15 * 6e4 },
    ],
    children: [{ id: 'c1', t: 1, name: 'Ava', budget: 150 }, { id: 'c2', t: 2, name: 'Ben' }, { id: 'c3', t: 3, name: 'Cal', budget: 100 }],
    presents: [{ id: 'p1', t: 1, what: 'Lego', price: 45.5, child: 'c1', got: true }, { id: 'p2', t: 1, what: 'Book', price: 8, child: 'c1' }, { id: 'p3', t: 1, what: 'Kite', price: 26.75, child: 'c3' }],
    nights: [{ id: 'n1', t: 1, bed: at(14, 23, 12), up: at(15, 6, 54), rested: 4 }, { id: 'n2', t: 1, bed: at(14, 0, 20), up: at(14, 7, 0), rested: 3 }],
    trades: [{ id: 'a', t: 1, on: '2026-12-10', net: 50 }, { id: 'b', t: 2, on: '2026-12-11', net: -20.5 }, { id: 'c', t: 3, on: '2026-12-15', net: 12 }],
  },
};
const cx = new C.Cx(P, S, now);
const [ava, ben, cal] = cx.all('children');
const lego = cx.all('presents')[0];
const wrong = [];
let n = 0;
const is = (words, want, it, day) => {
  n++;
  let got;
  try {
    got = C.words(words, cx, it, null, day);
  } catch (e) {
    got = 'stopped: ' + e.message;
  }
  if (got !== want) wrong.push(`${words}${it ? ' for ' + C.titleOf(it, cx) : ''} says "${got}", and it is "${want}"`);
};

// times and the day
is('{since|hm} since', '2h 15m since'); is('{fed} feeds today', '2 feeds today'); is('{last(feeds).from}', '10:10'); is('{last(feeds).from|ago}', '2h 30m ago');
is('{avg(feeds, mins)}', '16m'); is('{last(nights).inbed}', '7h 42m'); is('{usual(nights, bed)}', '23:46'); is('{steady(nights, bed)}', '34m'); is('{gap}', '3h');
is('{last(nights).up|day}', 'Today'); is('{today + 10}', 'Fri 25 Dec'); is('{until(today + 10)|in}', 'in 10 days');
// counting and adding up
is('{sum(feeds[past 3], ml)}', '120 ml'); is("{plural(fed, 'feed')}", '2 feeds'); is('{count(days(7)[fed > 0])} of 7', '3 of 7'); is('{sum(days(7), max(0, 3 - fed))}', '17'); is('{run(fed > 0)}', '3');
is('{sum(presents[got], price)}', '£45.50'); is('{sum(children, sum(mine(presents), price))}', '£80.25'); is('{last(nights).rested}', '4/5'); is("{group('2 red onions', aisles)}", 'Veg');
// a sum about a thing, for the thing in hand
is('{spent} of {budget}', '£53.50 of £150', ava); is('{spent} of {budget}', '£0 of \u2013', ben); is('{left}', '£96.50', ava); is('{pct(spent, budget)}', '36%', ava);
// and for each of them in turn, when they are held against each other
is('{most}', '£53.50'); is('{max(children, spent)}', '£53.50', cal); is('{share|0%}', '100%', ava); is('{share|0%}', '50%', cal); is('{share|0%}', '0%', ben); is('{sum(children, spent)}', '£80.25', ben); is('{best(children, spent).name}', 'Ava', cal);
// a sum about the page's own thing, used while looking through other things
is('{count(presents[price < left])}', '3', cal); is('{dearer}', '1', cal); is('{child.name}', 'Ava', lego);
// how a number is written
is('{-12.5|+£} {120|+£0} {1234.5|£} {0.456|0.0 kg} {33.333|%}', '\u2212£12.50 +£120 £1,234.50 0.5 kg 33%'); is('{none}', '');
is('{8 / 53.5|%}', '15%'); is('{8 / 53.5 * 100|0%}', '15%'); is('{pct(8, 53.5)|0%}', '15%'); is('{avg(children, spent / 200)|0.0%}', '13.4%'); is('{min(1, 30 / 20)|%}', '100%');
// a day at a time, and everything up to a day
is('{made} {run1}', '+£50 +£50', null, '2026-12-10'); is('{made} {run1}', '£0 +£29.50', null, '2026-12-12'); is('{made} {run1}', '+£12 +£41.50', null, '2026-12-15');

// Days in a row. One of our own apps counts them with UI.streak (kit/v1/kit.js), a described one with run( ) and longest( ): the
// kit's own lines are run here on the same 500 diaries, with a missed day a week forgiven, and the two must give one answer.
const kit = readFileSync(new URL('../v1/kit.js', import.meta.url), 'utf8');
const lines = kit.slice(kit.indexOf('function dayNo('), kit.indexOf('// UI.dots(el, run, o) draws'));
const streak = new Function('ymd', 'toDate', 'dayKey', 'FIRST', lines + '; return streak;')(() => '2026-12-15', (x) => new Date(x), (k) => k, 1);
let seed = 7;
const dice = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
let two = 0;
for (let i = 0; i < 500; i++) {
  const back = 3 + Math.floor(dice() * 120), often = 0.35 + dice() * 0.62, days = [];
  for (let d = back; d >= 0; d--) if (dice() < often) days.push(C.addDays('2026-12-15', -d));
  const D = { ...P, keep: { did: { one: 'day', name: null, day: 'on', ...fields({ on: 'date' }) } }, nums: {} };
  const c2 = new C.Cx(D, { born: C.addDays('2026-12-15', -Math.floor(dice() * 130)), set: {}, e: { did: days.map((on, k) => ({ id: 'd' + k, t: k + 1, on })) } }, now);
  const ours = streak(days, {}), said = C.words('{run(count(did[day]) > 0, 1)} {longest(count(did[day]) > 0, 1)}', c2);
  n++;
  if (said !== `${ours.n} ${ours.best}` && !two++) wrong.push(`${days.join(' ')}: a described app says "${said}" days in a row and at best, and one of our own "${ours.n} ${ours.best}"`);
}
if (two > 1) wrong.push(`and ${two - 1} more diaries like it`);

// what must be turned down, with a reason
for (const f of ['sum(feeds)', 'feeds + 1', 'nothing', 'last(feeds).size', 'count(3)', 'mine(presents)', 'spent', 'left', 'day', 'a(', '1 +', "'x", 'feeds[3]', 'last(children) * 2', 'constructor', '__proto__', 'toString()', 'window.host', 'a.b.c.d', 'x;y', '{}', 'this', 'feeds[day].constructor', 'sum(feeds, constructor)', 'last(feeds).__proto__', 'eval(1)', 'Function("x")', 'feeds["constructor"]', '`x`', 'a=>a', 'import(1)']) {
  n++;
  const t = C.treeOf(f);
  if (t.e) continue;
  try {
    C.kindOf(t.a, P, { c: null, up: null }, []);
    wrong.push(`"${f}" was let in, and must be turned down`);
  } catch (e) {
    if (!(e instanceof C.Bad)) wrong.push(`"${f}" broke the reader: ${e.message}`);
  }
}
wrong.forEach((w) => console.log('  x ' + w));
console.log(`SUMS  ${n} checked, ${wrong.length} wrong`);
process.exit(wrong.length ? 1 : 0);
