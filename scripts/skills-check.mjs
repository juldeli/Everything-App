// The skills Julian had installed are there, with their licence and where they came from, and CLAUDE.md says when each is used (23 December
// 2026: he sent videos so that their skills would be used, and they had only been written down). No network.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';

const at = '.claude/skills/';
const WANTED = ['copy-top-app', 'impeccable', 'animate', 'ui-moments', 'react-view-transitions', 'apple-appstore-reviewer', 'logo-animation', 'limora-unslop', 'unslop', 'company-brain', 'antialgorithm', 'ios-simulator-skill', 'qa-only'];
const NEED = { 'ui-moments': ['moments/physics.ts', 'LICENSE'], impeccable: ['reference/critique.md', 'scripts/impeccable', 'scripts/engine-checksums.txt', 'LICENSE'], animate: ['react.md', 'motion.md'], 'react-view-transitions': ['references/patterns.md'], 'logo-animation': ['references/logo-patterns.md', 'LICENSE'], unslop: ['references/signs.md', 'LICENSE'], 'limora-unslop': ['LICENSE'], 'apple-appstore-reviewer': ['LICENSE'], 'ios-simulator-skill': ['LICENSE', 'scripts/navigator.py', 'scripts/screen_mapper.py', 'scripts/app_launcher.py'], 'qa-only': ['LICENSE', 'sections/exploratory.md', 'sections/reporting.md', 'shared/bin/gstack-qa-evidence', 'shared/bin/gstack-qa-deadline', 'shared/qa/sections/browser-setup.md', 'shared/qa/templates/qa-report-template.md'] };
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
// Limora is a paid drawing service: its skill may only be started by hand, never picked by itself (25 December 2026).
if (existsSync(`${at}limora-unslop/SKILL.md`) && !/^disable-model-invocation: true$/m.test(readFileSync(`${at}limora-unslop/SKILL.md`, 'utf8').split('\n---')[0])) problems.push('limora-unslop may start by itself, and it leads to a paid service');
// Nor may qa-only: as it came from gstack it ran two commands of its own while it loaded.
if (existsSync(`${at}qa-only/SKILL.md`) && /^!`/m.test(readFileSync(`${at}qa-only/SKILL.md`, 'utf8'))) problems.push('qa-only runs commands by itself as it loads');
// The four stress test tools (23 December 2026): three on a Mac in the cloud, a step for each, and gstack's qa-only here with its browser.
const flow = '.github/workflows/stress.yml';
const steps = existsSync(flow) ? readFileSync(flow, 'utf8') : '';
if (!steps) problems.push(`${flow} is not there`);
else {
  for (const [tool, pin] of [['xcmonkey', '5a9246142d777c660cca51101ee7292ec48ebdc5'], ['maestro', '0d4114241c437a476bd0ae873bc3d219842cc225'], ['skill', '']]) if (!steps.includes(`run: python3 tests/stress/mac.py ${tool}`) || !steps.includes(pin)) problems.push(`${flow} has no step for ${tool}, or not at the version that was read`);
  if (!steps.includes('run: python3 tests/stress/mac.py quiet')) problems.push(`${flow} does not cut our server off first: a tool that taps at random could spend money`);
  if (/pull_request|secrets\./.test(steps)) problems.push(`${flow} runs on pull requests, or asks for a secret`);
}
if (!existsSync('tools/qa/browser.py')) problems.push('the browser of qa-only (tools/qa/browser.py) is not there');
const n = readdirSync(at).filter((f) => statSync(at + f).isDirectory()).length;
console.log(problems.length ? problems.map((p) => ' - ' + p).join('\n') + `\nskills: ${problems.length} problems` : `skills: ${n} installed, ${WANTED.length} of them wanted, 0 problems`);
process.exit(problems.length ? 1 : 0);
