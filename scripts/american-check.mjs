// A phone from the United States never reads a British word of ours (30 December 2026: its first screen counted in pounds, and its lists spoke of nappies,
// ISAs and revision timetables). No browser, a few seconds.
//
//   every word our own screens can show of our own tools, the ideas, the buttons under the box, the first pictures and the parts in Customise is read
//   twice, as an American phone shows it and as a British one does. The first holds no word of BRITISH; the second is as it was written
//   every one of the first pictures that shows money, a date or a British word has one of its own for an American phone (tools/rise/apps.py, AMERICA)
//
// What the tools themselves say is kit/models and is not read here.
//
//   node scripts/american-check.mjs
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const root = fileURLToPath(new URL('..', import.meta.url));
const BRITISH = /£|\b(?:ISAs?|NHS|GCSEs?|A-levels?|uni|HMRC|napp(?:y|ies)|revis(?:e|ed|ion)|maths|timetable|pocket money|past papers|current account|lido|flat|cosy|fortnight|till|pub|film|films|football|petrol|lorry|tyres?|mum|torch|rubbish|biscuits?|crisps|bin day|kilometres?|litres?|metres?|(?:col|fav|flav|neighb|hum)our\w*|grey|centre|organis\w+|practise\w*|Britain|UK|999|111)\b/i;
const US = { language: 'en-US', languages: ['en-US'] };
const GB = { language: 'en-GB', languages: ['en-GB'] };
const problems = [];

async function read(phone) {
  Object.defineProperty(globalThis, 'navigator', { value: { ...phone, onLine: true, userAgent: '', maxTouchPoints: 5 }, configurable: true });
  const server = await createServer({ root, configFile: false, logLevel: 'error', appType: 'custom', server: { middlewareMode: true, hmr: false, ws: false }, optimizeDeps: { noDiscovery: true, include: [] }, define: { 'import.meta.env.VITE_NATIVE': '"1"' } });
  try {
    const at = (f) => server.ssrLoadModule(f);
    const out = [];
    const put = (where, words) => { for (const w of [words].flat(9)) if (typeof w === 'string' && w) out.push(`${where}: ${w}`); };
    const M = await at('/src/lib/models.ts');
    const card = M.cardOf || ((id) => M.MODEL_CARD[id]); // before 30 December there was only the one
    for (const id of Object.keys(M.MODEL_CARD)) put(`the list, ${id}`, [card(id).name, card(id).line]);
    const F = await at('/src/lib/features.ts');
    const { partShort } = await at('/src/pieces/part-names.ts');
    for (const id of Object.keys(M.MODEL_CARD)) {
      const page = await M.loadModel(id);
      for (const f of (page && F.featuresOf(page)) || []) put(`the parts of ${id}`, [f.label, f.say, partShort(id, f.id, f.label)]);
    }
    const { MODEL_TOUR, tourOf } = await at('/src/lib/tour.ts');
    for (const id of Object.keys(MODEL_TOUR)) put(`the tips of ${id}`, tourOf(await M.loadModel(id))?.tips.map((t) => t.say)); // 30 December 2026
    const { EXAMPLES, cardsFor } = await at('/src/lib/examples.ts');
    for (const who of ['adult', 'teen', 'u13']) for (const c of cardsFor({ made: [], age: who }, 99)) put('an idea', c.words);
    const { STARTERS, suggest } = await at('/src/lib/suggest.ts');
    // Every start, every word after it that a button offers, and every subject we have ideas for, three words deep.
    const src = readFileSync(root + 'src/lib/suggest.ts', 'utf8');
    const subjects = [...src.matchAll(/words: \[([^\]]*)\]/g)].flatMap((m) => [...m[1].matchAll(/'([^']+)'/g)].map((x) => x[1]));
    const seen = new Set();
    const go = (t, deep) => { for (const c of suggest(t)) { put('a button under the box', c.label); if (deep && !seen.has(c.next)) { seen.add(c.next); go(c.next, deep - 1); } } };
    go('', 3);
    for (const s of STARTERS) for (const w of subjects) go(`${s.word} for ${w} `, 1);
    for (const w of subjects) go(`${w} `, 1);
    const { RISE_APPS } = await at('/src/lib/rise.ts');
    for (const a of RISE_APPS) put('the first screen', a.words);
    const O = await at('/src/lib/ours.ts');
    for (const id of O.OURS_KINDS) for (const l of O.oursAsBrief(id).split('\n').filter(Boolean).map((x) => JSON.parse(x))) put(`the looks of ${id}`, [l.name, l.line, l.alt, l.what]);
    const doc = (await at('/src/lib/make.ts')).peekDoc('<!DOCTYPE html><html><head></head><body><script>1</script></body></html>', {});
    const U = await at('/src/lib/units.ts');
    return { note: (U.posterOf?.('budget') || '').split('/').pop(), sos: U.sosHere(), told: /sos:'(\w*)'/.exec(doc)?.[1], days: doc.includes('P.toLocaleDateString='), out: [...new Set(out)], pics: RISE_APPS.map((a) => a.pics || a.key), keys: RISE_APPS.map((a) => a.key) };
  } finally { await server.close(); }
}

const us = await read(US);
const gb = await read(GB);
// Who an app is told to call, and which way round a picture of it writes a day (30 December 2026).
const au = await read({ language: 'en-AU', languages: ['en-AU'] });
for (const [who, r, sos, days] of [['an American', us, '911', true], ['a British', gb, '', false], ['an Australian', au, 'away', false]]) {
  if (r.sos !== sos || r.told !== sos) problems.push(`${who} phone's apps are told "${r.told}" about who to call, not "${sos}"`);
  if (r.days !== days) problems.push(`the picture of an app on ${who} phone writes its days the ${days ? 'British' : 'American'} way`);
}
// Budget's own picture is money of theirs, and Water's drinks go by the names they have there (31 December 2026).
for (const [who, r, want] of [['an American', us, 'kit-budget-us.webp'], ['a British', gb, 'kit-budget.webp']])
  if (r.note !== want || !existsSync(`${root}public/posters/${want}`)) problems.push(`Budget's picture on ${who} phone is ${r.note}, not ${want}`);
{
  const { AMERICAN } = await import('../src/lib/american-pages.ts').catch(() => ({ AMERICAN: null }));
  const water = JSON.stringify(AMERICAN ? AMERICAN.water : (/"water":(\[\[.*?\]\])/.exec(readFileSync(root + 'src/lib/american-pages.ts', 'utf8')) || [])[1] || '');
  for (const w of ['oda-free', 'ruit punch', 'o soda']) if (!water.includes(w)) problems.push(`Water on an American phone does not say "${w}"`);
}
for (const l of us.out) if (BRITISH.test(l.slice(l.indexOf(': ') + 2))) problems.push(`on an American phone, ${l}`);
if (us.out.length < 500) problems.push(`only ${us.out.length} pieces of text were read: something this looks through has moved`);
if (!gb.out.some((l) => /nappies/.test(l)) || !gb.out.some((l) => /revision/i.test(l))) problems.push('a British phone has lost its British words');
const MONEY = ['shopping', 'savings', 'planner', 'chores', 'countdown']; // looked at one by one: pounds, "Mum", a British date
for (const k of MONEY) {
  if (!us.pics.includes(`${k}-us`)) problems.push(`the picture of ${k} on the first screen is the British one on an American phone`);
  else for (const e of ['', '-p']) if (!existsSync(`${root}public/rise/${k}-us${e}.webp`)) problems.push(`there is no public/rise/${k}-us${e}.webp`);
}
if (gb.pics.some((p) => /-us$/.test(p))) problems.push('a British phone gets an American picture');
for (const p of [...new Set(problems)].slice(0, 60)) console.log('  ' + p);
console.log(`American words: ${us.out.length} pieces of text read, ${problems.length} faults`);
process.exit(problems.length ? 1 : 0);
