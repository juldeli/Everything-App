// public/licences.txt: the licence of every published piece that travels inside the app, in one file (25 December 2026: the iPhone app held none of
// them, and nearly all ask for theirs to go along). `node scripts/licences.mjs` writes it; with `check` it fails when the file is behind.
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';

const root = new URL('../', import.meta.url).pathname;
const read = (f) => readFileSync(root + f, 'utf8').replace(/\r/g, '').trim();
const OURS = [
  ['Icons', 'src/ui/LICENSE-icons.txt'],
  ['Words that change in place (after torph)', 'src/ui/LICENSE-torph.txt'],
  ['Movements', 'src/moments/LICENSE-lottiefiles.txt'],
  ['Movements in the ready-made apps', 'kit/v1/vendor/LICENSES-movements.txt'],
  ['Designs of the ready-made screens', 'kit/plan/LICENSES-designs.txt'],
  ['The body map', 'kit/models/LICENSE-body.txt'],
  ['The face map', 'kit/models/LICENSE-face.txt'],
  ['Matter.js, how things fall and bounce in games', 'kit/v1/vendor/matter-LICENSE.txt'],
  ['Confetti (canvas-confetti)', 'kit/v1/vendor/confetti-LICENSE.txt'],
  ['3D pictures', 'public/kit3d/LICENSE.txt'],
  ['Fonts', 'public/fonts/LICENSE.txt'],
  ['Pictures of the choices', 'public/choices/LICENSE.txt'],
];
const deps = Object.keys(JSON.parse(read('package.json')).dependencies);
const theirs = deps.map((d) => {
  const at = `node_modules/${d}/`;
  const file = existsSync(root + at) && readdirSync(root + at).find((f) => /^licen[cs]e/i.test(f));
  const { version, license } = JSON.parse(read(`${at}package.json`));
  return [`${d} ${version}`, file ? read(at + file) : `${license || 'see its page'}`];
});
const text =
  'Everything is built with these published pieces. Thank you to everybody who made them.\n\n' +
  [...OURS.map(([t, f]) => [t, read(f)]), ...theirs].map(([t, b]) => `${'='.repeat(60)}\n${t}\n${'='.repeat(60)}\n\n${b}\n`).join('\n');

const at = root + 'public/licences.txt';
if (process.argv[2] === 'check') {
  const same = existsSync(at) && readFileSync(at, 'utf8') === text;
  console.log(same ? `licences: ${OURS.length + theirs.length} pieces, the file is up to date` : 'public/licences.txt is behind: node scripts/licences.mjs');
  process.exit(same ? 0 : 1);
}
writeFileSync(at, text);
console.log(`public/licences.txt: ${OURS.length + theirs.length} pieces, ${Math.round(text.length / 1024)} KB`);
