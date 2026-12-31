// Our own words on a phone from the United States or Canada (30 December 2026: its first screen counted in pounds and its lists spoke of nappies, ISAs and
// revision timetables). One list for the words of Everything's own screens: the first screen, the buttons under its box, the ideas, the list of our own
// tools, and the parts of one of ours in the questions and in Customise. What the tools themselves say is theirs (kit/models, UI.sos in the kit).
// It changes what is read, never what is saved or matched: an answer is still known by the label it was shown with. scripts/american-check.mjs reads every
// one of those words as such a phone shows them.
import { callsHere } from './units';

// In this order: a whole phrase before the words in it.
const WORDS: [RegExp, string][] = [
  [/\bInterest and ISAs\b/g, 'Interest'],
  [/, the interest it earns and your ISA allowance\b/g, ' and the interest it earns'],
  [/\bThe pound against the dollar and euro\b/g, 'The dollar against the pound and euro'],
  [/\bYour current account\b/g, 'Your checking account'],
  [/\bagainst the NHS['’]s limits\b/g, 'against the usual daily limits'],
  [/\bWhat the NHS and others say happens, and when\b/g, 'What usually happens, and when'],
  [/\bUK holidays\b/g, 'Holidays'],
  [/\bYour revision, day by day\b/g, 'Your study plan, day by day'],
  [/\brevision timetable\b/g, 'study schedule'],
  [/^Revision$/g, 'Study Plan'],
  [/^Revision Plan$/g, 'Study Schedule'],
  [/\bRevision Cards\b/g, 'Memory Cards'],
  [/\bRevision\b/g, 'Study'],
  [/\b(for|for my) revision\b/g, '$1 studying'],
  [/\bTime revised\b/g, 'Time studied'],
  [/\brevis(?:e|ion)\b/g, 'study'],
  [/\bPast papers\b/g, 'Practice tests'],
  [/\bpast papers with your marks\b/g, 'practice tests with your scores'],
  [/\ba working-at grade\b/g, 'a grade so far'],
  [/\bred, amber and green\b/g, 'red, yellow and green'],
  [/\bpocket money each week\b/g, 'an allowance each week'],
  [/\bPocket money\b/g, 'Allowance'],
  [/\bwith pocket money\b/g, 'with an allowance'],
  [/\bwith my timetable\b/g, 'with my class schedule'],
  [/\bschool run\b/g, 'school drop-off'],
  [/\bfussy kids\b/g, 'picky kids'],
  [/\bdriving theory\b/g, 'my driving test'],
  [/\bpub quiz\b/g, 'trivia night'],
  [/\bcrosses Britain\b/g, 'crosses America'],
  [/\bfor the lido\b/g, 'for the pool'],
  [/\bfor our flat\b/g, 'for our apartment'],
  [/\bfuel and services\b/g, 'gas and service'],
  [/\bsavings pot\b/g, 'savings goal'],
  [/\bholiday reads\b/g, 'vacation reads'],
  [/\bready at the till\b/g, 'ready at the register'],
  [/\bfootball team\b/g, 'soccer team'],
  [/\bdrills to practise\b/g, 'drills to practice'],
  // The first tips (lib/tour.ts), in the words the tool itself has on such a phone.
  [/\bwhat to practise\b/g, 'what to practice'],
  [/\bcall Mum tomorrow\b/g, 'call Mom tomorrow'],
  [/^Your timetable is built\b/g, 'Your schedule is built'],
  [/\bfor your flat\b/g, 'for your apartment'],
  [/\bKilometres\b/g, 'Miles'],
  [/\bnappies\b/g, 'diapers'],
  [/\bnappy\b/g, 'diaper'],
  [/\b([Mm])aths\b/g, '$1ath'],
  [/\b([Cc])olour/g, '$1olor'],
  [/\b([Ff])avourite/g, '$1avorite'],
  [/\b([Gg])rey\b/g, '$1ray'],
  [/\bcosy\b/g, 'cozy'],
  [/\bgcses?\b/g, 'exam'],
  [/\buni\b/g, 'college'],
  [/\bPost Office Blue\b/g, 'Mailbox Blue'],
  [/\bPlum Pudding\b/g, 'Plum Pie'],
  [/\bTill Roll\b/g, 'Receipt Roll'],
  [/\bfilms\b/g, 'movies'],
  [/\bfilm\b/g, 'movie'],
];

/** Those words, whatever phone this is. */
export const inAmerican = (t: string): string => WORDS.reduce((s, [a, b]) => s.replace(a, b), t);
/** Our words as this phone's owner would say them. */
export const local = (t: string): string => (callsHere() ? inAmerican(t) : t);
