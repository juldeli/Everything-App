// Finds words on a screen that break published writing rules. No network, no AI.
//   node screen-words.mjs [--list] file.html|file.tsx ...      exit 1 if a rule is broken
// A long sentence is only pointed out: health and privacy sentences keep the words they were agreed in.
// It reads what stands between tags, and every string in the code with a space in it that starts with a capital letter.
// It sees words, not meaning: a clean result says the words follow the rules below, not that they are true or needed.
import fs from 'node:fs';
// GOV.UK: https://guidance.publishing.service.gov.uk/writing-to-gov-uk-standards/style-guides/a-to-z-style-guide/ (Open Government Licence v3.0)
// Apple Writing: https://developer.apple.com/design/human-interface-guidelines/writing
const GOV = 'GOV.UK style guide A to Z';
const AVOID = 'GOV.UK style guide, words to avoid';
const RULES = [
  [/[a-z’')]!(?=\s|$)/, 'an exclamation mark', 'house rule'],
  [/—/, 'an em dash', 'house rule'],
  [/[\u{1F300}-\u{1FAFF}]/u, 'an emoji', 'house rule'],
  [/\b(e\.g\.?|i\.e\.?|etc\.?)(?=\W|$)/i, '"for example", "that is", or finish the list', GOV],
  [/\b(utili[sz]e|leverage|facilitate|empower|streamline|robust|foster|tackl(e|ing))\b/i, 'a word that says little: say what happens', AVOID],
  [/\b(seamless(ly)?|supercharge|unlock your|elevate your|effortless(ly)?)\b/i, 'advertising words: say what happens', 'house rule'],
  [/\bsuccess(fully)?\b/i, '"successfully"', 'Shopify Polaris'],
  [/\b(oops|uh[- ]?oh)\b/i, '"oops"', 'Apple Writing'],
  [/\bclick(ing)?/i, '"tap": it is a phone', 'Apple Writing'],
  [/(\b(?:well done|great job|good job|awesome|amazing|you.?ve got this|nice work)\b|^keep it up\b)/i, 'praise that is only filler: give the number', 'Apple Writing, its Activity example'],
  [/\b(color|favorite|organize|organized|customize|center|gray|fiber|canceled|program(?=s? (you|for))|personalize|analyze|behavior)\b/i, 'American spelling', GOV],
  [/\b(did not work|didn.?t work|went wrong)\b/i, 'say what couldn’t be done', 'Google Contacts'],
];
const LONG = 25; // GOV.UK: "Do not use long sentences. Check sentences with more than 25 words to see if you can split them"
const strip = (t) => t.replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&[a-z#0-9]+;/g, ' ').replace(/\s+/g, ' ').trim();
/** Blanks out notes, styles and regular expressions' neighbours, and keeps every line where it was. */
const blank = (s) => s.replace(/[^\n]/g, ' ');
export function words(src, tsx) {
  const got = [], line = (i) => src.slice(0, i).split('\n').length;
  let s = src.replace(/<!--[\s\S]*?-->/g, blank).replace(/<style[\s\S]*?<\/style>/g, blank).replace(/<svg[\s\S]*?<\/svg>/g, blank);
  const code = (a, from) => {
    a = a.replace(/\/\*[\s\S]*?\*\//g, blank).replace(/(^|[\s;{},])\/\/[^\n]*/g, (m) => blank(m));
    const re = /'((?:[^'\\\n]|\\.)*)'|"((?:[^"\\\n]|\\.)*)"|`((?:[^`\\]|\\.)*)`/g; let m;
    while ((m = re.exec(a))) {
      const raw = (m[1] ?? m[2] ?? m[3]).replace(/\\(.)/g, '$1').replace(/\$\{[^}]*\}/g, '0');
      for (const t of raw.split(/<[^>]*>/).map(strip)) if (/^[A-Z0-9“‘][^{};=]* /.test(t) && /[a-z]{2}/.test(t)) got.push([line(from + m.index), t]);
    }
  };
  if (tsx) {
    code(s, 0);
    const c = s.replace(/\/\*[\s\S]*?\*\//g, blank).replace(/(^|\s)\/\/[^\n]*/g, blank);
    for (const m of c.matchAll(/>([^<>{}=;()]*[a-z]{2}[^<>{}=;]*)</g)) { const t = strip(m[1]); if (/ /.test(t) && /^[A-Z“‘]/.test(t)) got.push([line(m.index), t]); }
  } else {
    const t = s.replace(/<script\b[^>]*>([\s\S]*?)<\/script>/g, (m, a, i) => { code(a, i + m.indexOf(a)); return blank(m); });
    for (const m of t.matchAll(/>([^<>]*[A-Za-z]{2}[^<>]*)</g)) { const w = strip(m[1]); if (w) got.push([line(m.index), w]); }
  }
  return got;
}
export function look(src, tsx) {
  const bad = [], seen = new Set();
  for (const [at, w] of words(src, tsx)) {
    if (seen.has(at + w)) continue; seen.add(at + w);
    for (const [r, why, from] of RULES) if (r.test(w)) bad.push({ line: at, words: w, why, from });
    for (const one of w.split(/(?<=[.?:])\s+/)) { const n = one.split(/\s+/).length; if (n > LONG) bad.push({ line: at, words: one, why: n + ' words in one sentence: see if it can be split', from: GOV, only: true }); }
  }
  return bad;
}
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) {
  let n = 0; const list = process.argv.includes('--list');
  for (const f of process.argv.slice(2).filter((a) => a !== '--list')) {
    const s = fs.readFileSync(f, 'utf8'), tsx = /\.tsx?$/.test(f);
    if (list) for (const [l, w] of words(s, tsx)) console.log(`${f}:${l}  ${w}`);
    else for (const b of look(s, tsx)) { if (!b.only) n++; console.log(`${b.only ? 'to look at: ' : ''}${f}:${b.line}  "${b.words}"  ${b.why} (${b.from})`); }
  }
  if (!list) { console.log(n ? n + ' to mend' : 'the words follow the rules'); process.exit(n ? 1 : 0); }
}
