// The skills Julian had installed are there, with their licence and where they came from, and CLAUDE.md says when each is used (23 December
// 2026: he sent videos so that their skills would be used, and they had only been written down). No network.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';

const at = '.claude/skills/';
const WANTED = ['copy-top-app', 'impeccable', 'animate', 'ui-moments', 'react-view-transitions', 'apple-appstore-reviewer', 'logo-animation', 'limora-unslop', 'unslop', 'company-brain', 'antialgorithm'];
const NEED = { 'ui-moments': ['moments/physics.ts', 'LICENSE'], impeccable: ['reference/critique.md', 'scripts/impeccable', 'scripts/engine-checksums.txt', 'LICENSE'], animate: ['react.md', 'motion.md'], 'react-view-transitions': ['references/patterns.md'], 'logo-animation': ['references/logo-patterns.md', 'LICENSE'], unslop: ['references/signs.md', 'LICENSE'], 'limora-unslop': ['LICENSE'], 'apple-appstore-reviewer': ['LICENSE'] };
const LINES = ['Any screen, icon or animation work loads `copy-top-app` first, then Impeccable for looks and `animate` for movement.', 'Before anything goes to Apple, run `apple-appstore-reviewer`.'];
const problems = [];
for (const s of WANTED) {
  if (!existsSync(`${at}${s}/SKILL.md`)) problems.push(`the skill ${s} is not in ${at}`);
  else {
    if (!/^---[\s\S]*?\bname:\s*\S/.test(readFileSync(`${at}${s}/SKILL.md`, 'utf8'))) problems.push(`${s}/SKILL.md has no name at its top, so it would not load`);
    if (!['company-brain', 'antialgorithm'].includes(s) && !existsSync(`${at}${s}/SOURCE.txt`)) problems.push(`${s} does not say where it came from (SOURCE.txt)`);
    for (const f of NEED[s] || []) if (!existsSync(`${at}${s}/${f}`)) problems.push(`${s} lacks ${f}`);
  }
}
const rules = readFileSync('CLAUDE.md', 'utf8');
for (const l of LINES) if (!rules.includes(l)) problems.push(`CLAUDE.md no longer says: ${l}`);
// No hooks: nothing here may run by itself (Impeccable offers one).
for (const f of ['.claude/settings.json', '.claude/settings.local.json', '.impeccable/config.json']) if (existsSync(f) && /impeccable/i.test(readFileSync(f, 'utf8')) && /"(?:hooks|enabled"\s*:\s*true)/.test(readFileSync(f, 'utf8'))) problems.push(`${f} runs Impeccable by itself: its hooks stay off`);
const n = readdirSync(at).filter((f) => statSync(at + f).isDirectory()).length;
console.log(problems.length ? problems.map((p) => ' - ' + p).join('\n') + `\nskills: ${problems.length} problems` : `skills: ${n} installed, ${WANTED.length} of them wanted, 0 problems`);
process.exit(problems.length ? 1 : 0);
