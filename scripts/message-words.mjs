// Finds short messages that break the published patterns in docs/notes/messages.md. No network, no AI.
//   node scripts/message-words.mjs file.html [more.html ...]      exit 1 if anything is found
// It reads the words inside UI.toast(...), UI.saved(...) and toast(...). It sees words, not meaning: a clean result says
// a message follows the form, not that it is true or needed.
import fs from 'node:fs';
const RULES = [
  [/!/, 'an exclamation mark', 'house rule'],
  [/\b(oops|uh[- ]?oh|sorry)\b/i, '"oops" or an apology', 'Apple Writing'],
  [/\b(we|we’re|we'll|we’ll)\b/i, '"we": say what happened instead', 'Apple Writing'],
  [/\bsuccess(fully)?\b/i, '"successfully"', 'Shopify Polaris, toast'],
  [/\b(well done|nicely done|brilliant|great job|good job|awesome|amazing|you.?ve got this|keep it (going|up)|nice work)\b/i, 'praise that is only filler: give the number', 'Apple Writing, its Activity example'],
  [/\b(did not work|didn.?t work|went wrong|failed)\b/i, 'say "Couldn’t" and what', 'Google Contacts'],
  [/\bcould not\b/i, '"Couldn’t"', 'Google Contacts'],
];
const WHOLE = [
  [/^(saved|deleted|removed|cleared|added|updated|done|finished|duplicated|renamed)\.?$/i, 'name the thing: "Goal saved"', 'Google Contacts'],
  [/^(deleted|removed|added) $/i, 'the thing comes first: "Milk deleted"', 'Google Contacts'],
];
/** The words between quotes in the first thing handed to a message, read with care for quotes and brackets. */
function firstArg(s, i) {
  let d = 0, q = '', out = [], w = '';
  for (; i < s.length; i++) {
    const c = s[i];
    if (q) { if (c === '\\') { w += s[++i]; continue; } if (c === q) { out.push(w); w = ''; q = ''; } else w += c; continue; }
    if (c === "'" || c === '"' || c === '`') { q = c; continue; }
    if ('([{'.includes(c)) d++; else if (')]}'.includes(c)) { if (!d) break; d--; } else if (c === ',' && !d) break;
  }
  return out;
}
export function look(s) {
  const bad = [], re = /(?:\bUI\.(?:toast|saved)|(?<![\w.])toast)\(/g; let m;
  while ((m = re.exec(s))) {
    if (/function\s+$/.test(s.slice(Math.max(0, m.index - 12), m.index))) continue;
    const at = s.slice(0, m.index).split('\n').length;
    for (const w of firstArg(s, re.lastIndex)) {
      for (const [r, why, from] of RULES) if (r.test(w)) bad.push({ line: at, words: w, why, from });
      for (const [r, why, from] of WHOLE) if (r.test(w)) bad.push({ line: at, words: w, why, from });
    }
  }
  return bad;
}
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) {
  let n = 0;
  for (const f of process.argv.slice(2).filter((a) => !a.startsWith('--'))) for (const b of look(fs.readFileSync(f, 'utf8'))) { n++; console.log(`${f}:${b.line}  "${b.words}"  ${b.why} (${b.from})`); }
  console.log(n ? n + ' to mend' : 'every message follows the patterns'); process.exit(n ? 1 : 0);
}
