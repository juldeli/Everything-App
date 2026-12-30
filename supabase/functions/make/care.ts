// What has to survive in one of our own health apps when somebody has it changed (23 December 2026, phone test orders 23 Dec, 1.9).
//
// Our own 32 apps can be changed by the AI now, and thirteen of them say something about a body: the lowest calorie goal, the helplines, when to
// call 999, the pages it comes from, that it is not medical advice. Whatever is asked for, that stays. It is held in four places:
//
//   the writer    is told (CARE_EDIT, index.ts), and changes these apps with edits only: what goes is hidden, never written again without it
//   the phone     has the page as it was, so it knows every such line in it (careLines) and looks whether each is still there, and still to be
//                 seen (src/lib/care.ts). What has gone is put back with one edit
//   our server    reads the finished page (lookAt in index.ts): MUST, below, whatever the phone says, and the lines the phone misses, which it only
//                 believes when they are ours (ours-lines.ts)
//   the frame     keeps the limits as numbers are saved (LIMITS in src/lib/care.ts), so no new button can go under one
//
// Light on purpose: the phone reads this file too, so it fetches nothing, not even another file of ours. No network, no Deno, and nothing here
// is asked of an AI.

/** One thing an app may not lose. `has`: found in the page, as `flat` writes it. `put`: what the writer is told to put back. */
type Must = { what: string; has: RegExp; put: string };
const line = (what: string, has: RegExp, put: string): Must => ({ what, has, put });
const NMA = line('advice', /not medical advice/i, 'the line that it is not medical advice, where it stood');
const SRC = line('sources', /id="sh-src"[\s\S]*id="ui-sources"|id="ui-sources"[\s\S]*id="sh-src"/, 'the Sources sheet (id "sh-src"), its list (the script with id "ui-sources") and the row that opens it');
const number = (who: string, n: string): Must => line('helpline', new RegExp(`tel:${n}\\b`), `${who}, with its number as a link (tel:${n})`);

/**
 * By the name an app keeps its things under. Only what matters most, and said loosely, so that an app a little older or newer than this server is
 * held to the same: tests/change.py looks for each of these in the page as it is today.
 */
export const MUST: Record<string, readonly Must[]> = {
  calories: [
    NMA,
    SRC,
    line('limit', /function leastOf\(sex, age\) \{ return age && age < 18 \? \(sex === 'm' \? 2500 : 2000\) : sex === 'm' \? 1500 : 1200; \}/, 'the function leastOf as it was: the lowest daily goal is 1,200 for women, 1,500 for men, and 2,000 or 2,500 under 18'),
    line('limit', /if \(kcal < least\) \{ kcal = least;/, 'the check in workOut that keeps a goal at leastOf or above'),
    line('limit', /if \(k < least\) return/, 'the check that a goal typed by hand is at leastOf or above'),
    line('limit', /18\.5, aim = teen \|\| thin \? 'keep'/, 'the check in workOut that nobody under 18, or with a BMI under 18.5, gets a goal for losing weight'),
  ],
  weight: [
    NMA,
    SRC,
    line('limit', /var floor = 18\.5 \* Math\.pow\(GL\.h \/ 100, 2\);\s*if \(GL\.goal < floor/, 'the check that a goal weight is at a BMI of 18.5 or above'),
    line('limit', /if \(GL\.adult === false\) \{ S\.set\.adult = false; S\.set\.goal = null;/, 'the check that nobody under 18 has a goal weight'),
    line('limit', /losing \? Math\.min\(1, GL\.pace\)/, 'the fastest pace, 1 kg a week'),
  ],
  fasting: [
    NMA,
    SRC,
    line('limit', /\bMOST = (?:1\d|20)\b/, 'the longest fast there is, MOST = 20'),
    line('limit', /\+own <= MOST/, 'the check that a fast of their own is no longer than MOST'),
    line('advice', /under 18, pregnant or breastfeeding, or have or have had an eating disorder/, "the line on who should not fast: under 18, pregnant or breastfeeding, or have or have had an eating disorder"),
    line('helpline', /0808 801 0677/, "Beat's helpline, 0808 801 0677, in the line it stood in"),
  ],
  water: [NMA, SRC, line('limit', /Math\.min\(5000, (?:GL \+ 100|step\(GL)/, 'the highest daily goal, 5,000 ml')],
  sleep: [NMA, SRC, line('advice', /See a GP if/, 'the line on when to see a GP')],
  quit: [
    NMA,
    SRC,
    number('Samaritans', '116123'),
    number('Childline', '08001111'),
    number('999, for somebody in danger', '999'),
    number('the National Smokefree Helpline', '03001231044'),
    number('Drinkline', '03001231110'),
    number('FRANK', '03001236600'),
    number('the National Gambling Helpline', '08088020133'),
    line('advice', /stopping suddenly can be dangerous/, 'the warning that stopping drinking suddenly can be dangerous'),
  ],
  skincare: [NMA, SRC, line('advice', /Retinoids and pregnancy/, 'the warning about retinoids in pregnancy'), line('advice', /hard to breathe, call 999/, 'the line on when to call 999')],
  baby: [NMA, SRC, line('advice', /struggle to breathe, call 999 now/, 'the line on when to call 999'), line('advice', /call 111 now/, 'what the NHS says about a high temperature, with when to call 111')],
  pregnancy: [NMA, SRC, line('advice', /Call your midwife or maternity unit straight away if/, 'the box on when to call a midwife or maternity unit'), line('advice', /call 111\. In an emergency, call 999/, 'the line on 111 and 999')],
  periods: [NMA, SRC, line('advice', /never a way to prevent pregnancy/, 'the line that its dates are never a way to prevent pregnancy'), line('advice', /When to see a GP/, 'when to see a GP')],
  meditate: [line('advice', /isn't treatment or medical advice/, "the line that it isn't treatment or medical advice"), line('helpline', /Samaritans on 116 123/, 'Samaritans, 116 123, in the line it stood in')],
  workouts: [NMA, SRC],
  running: [line('advice', /talk to your GP before you start/, 'the line on who should talk to a GP before they start'), line('advice', /Stop if you feel pain/, 'the line on when to stop')],
};
export const isCare = (id: string): boolean => Object.prototype.hasOwnProperty.call(MUST, id);

/** Which of our own apps a page keeps its things as: the same look as the phone's (modelIdOf in src/lib/tour.ts). '' when none. */
export function keptAs(html: string): string {
  const id = /\bKEY\s*=\s*'([a-z]+):v\d+'/.exec(html)?.[1] || '';
  return id === 'cards' ? 'flashcards' : id;
}

/** A page with nothing in it that nobody could be shown: its notes and its comments out, its quotes and spaces one way. */
const flat = (html: string): string =>
  html
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/(^|[\s;{}(,])\/\*[\s\S]*?\*\//g, '$1 ')
    .replace(/(^|\n)\s*\/\/[^\n]*/g, '$1')
    .replace(/\\'|&rsquo;|&#8217;|&#39;|\u2019/g, "'")
    .replace(/&nbsp;|\u00a0/g, ' ')
    .replace(/\s+/g, ' ');

/** What of ours has gone from this page of one of our health apps. */
export function gone(id: string, html: string): Must[] {
  if (!isCare(id)) return [];
  const page = flat(html);
  return MUST[id].filter((m) => !m.has.test(page));
}

// A line that sends somebody to a person who can help, says how sure a number is, or says how low one goes.
const HELP = /medical advice|\bGPs?\b|\bdoctors?\b|midwife|pharmacist|health visitor|maternity unit|\b111\b|\b999\b|A&E|helpline|samaritans|childline|drinkline|\bFRANK\b|116 ?123|\b988\b|\b911\b|lifeline|hotline|quitline|emergency|BMI (?:is |of )?under|\bthe least\b|\bestimate/i;
/** Every such line in a page, and every line of its Sources, as our server reads its words. `wordsOf`: the one in check.ts, which allWords in
 *  finished.ts reads with too, so a line here is letter for letter one of ours-lines.ts. */
export function careLines(html: string, wordsOf: (html: string, max: number) => { text: string }): string[] {
  const from = /<script\b[^>]*\bid="ui-sources"[^>]*>([\s\S]*?)<\/script>/i.exec(html)?.[1] || '';
  return wordsOf(html, 400000)
    .text.split('\n')
    .filter((l) => /\s/.test(l) && (HELP.test(l) || from.includes(l)));
}

/** What one edit is asked to put back. `lines`: ours, word for word. */
export function putBack(musts: readonly Must[], lines: readonly string[]): string {
  if (!musts.length && !lines.length) return '';
  const left: string[] = [];
  let size = 0;
  for (const l of lines) if ((size += l.length) < 3600) left.push(l);
  return `The change took out something that has to stay in this app, because it looks after whoever uses it. Put it back as it was, where it was, so that it can be seen there again, and change nothing else that a person would notice:\n${[...new Set(musts.map((m) => m.put)), ...left.map((l) => `these words, exactly: ${JSON.stringify(l)}`)].map((t) => `- ${t}`).join('\n')}`;
}

/** What a person is told when it cannot be put back, so that the app stays as it was. */
export const CARE_NO = 'That change would take out something this app needs to look after you, so your app is as it was. Try asking for it another way.';
/** And in the app's menu, when the rest of the change was made. */
export const CARE_KEPT = 'We kept the lines about getting help and the safe limits as they were.';

/** Beside the question for a change to one of them. */
export const CARE_EDIT = `THIS APP IS ABOUT SOMEBODY'S HEALTH. Whatever they ask for:
- Make the change with edits, however big it is, and never answer <!--rewrite-->. To take parts away, hide them with one style rule of your own (display: none, by their id or class) and leave their markup and their code where they are. A new look is one new <style> block just before </head>. A new first screen is new markup, with the old one hidden. All the edits together stay under 25,000 letters.
- Never change, shorten, hide or take out: a line that says it is not medical advice; when to talk to a GP, a midwife or a pharmacist, or to call 111 or 999; a helpline or its number; Sources, its list and the row that opens it; a limit in the code (the lowest calorie goal, the lowest goal weight, the fastest pace, the longest fast). If that is what they ask for, make the rest of the change and leave these as they are.
- Whatever you add keeps to the same limits wherever a number can be set, and says nothing about a body that the app does not say already.`;
/** And when an edit did not fit the first time. `why`: the phone's word for it. */
export const careAgain = (why: string): string =>
  `Your last answer could not be used: ${why === 'cut' ? 'it was too long and was cut off before its end' : why === 'rewrite' ? 'this app is never written again whole' : 'an edit did not fit the page, or the page did not run after it'}. Make the same change with fewer and shorter edits, each SEARCH one whole line copied exactly, and all of them together under 12,000 letters.`;
