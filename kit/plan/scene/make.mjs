// kit/plan/scene/scene.js: scene.src.js with what it uses of Motion and canvas-confetti, in one piece, as it is written into a sealed page (25 December 2026).
//   node kit/plan/scene/make.mjs            (--check: fails if the file is not what the source gives today)
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { rolldown } from 'rolldown';

const here = dirname(fileURLToPath(import.meta.url));
const b = await rolldown({ input: join(here, 'scene.src.js'), platform: 'browser', treeshake: true, transform: { define: { 'process.env.NODE_ENV': '"production"' }, target: 'safari16' } });
const { output } = await b.generate({ format: 'iife', minify: true, comments: false });
const text = '/* kit/plan/scene/scene.src.js, with Motion (MIT) and canvas-confetti (ISC): licences.txt */\n' + output[0].code.replace(/<\/script/gi, '<\\/script').trim() + '\n';
const at = join(here, 'scene.js');
if (process.argv.includes('--check')) {
  if (!existsSync(at) || readFileSync(at, 'utf8') !== text) console.log('kit/plan/scene/scene.js is behind its source: node kit/plan/scene/make.mjs'), process.exit(1);
  console.log('kit/plan/scene: up to date');
} else writeFileSync(at, text), console.log(`kit/plan/scene/scene.js: ${Math.round(text.length / 1024)} KB`);
