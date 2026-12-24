// Depth, for every app the AI writes (24 December 2026). Julian on 20 December: "the most important part is the depth, the visual depth… all apps on the
// App Store have depth"; on 24 December he said yes to nine of our own apps redrawn that way, and that what he says of one app is about every app of its
// kind. The AI's own rules still said the opposite ("most screens need no card at all"), from before the 20th: 0 of 24 apps it had written had a raised
// surface on the first screen, and 6 of the nine have. What stands here is what the nine have in common, measured on them:
//   a band of the app's own colour across the top, with one very big number and one drawn thing that has weight; a page tinted a little; white raised
//   surfaces, each holding one whole group; a small coloured tile with each kind of row; one raised main button.
// The old rules were written because testers called boxes "vibe-coded", so these say what is raised and what never is, and not "cards everywhere".
//
// OFF until settings "ai" says {"looks": "raised"} (or a test of the lead's own asks for it), and only for a phone that has the parts (kit/v1/kit.css,
// "raised"; it says so with `raised`). The 8 wishes are judged blind before it goes on for everybody.
//
// Plain code: no network, no Deno.

/** How a line of the rules begins, and what stands there instead (null: nothing). */
const LINES: [at: string, to: string | null][] = [
  ['STRUCTURE: A PAGE, NOT A PILE OF BOXES', 'STRUCTURE: THREE LEVELS, NOT A PILE OF BOXES'],
  [
    '- The commonest tell of a generated app is that every part sits in its own box',
    `- The best apps on the phone have depth, and it is what people see first: a band of colour at the back, a softly tinted page over it, and white surfaces raised above that. A generated app has either none of it (words on a blank page) or one level only (the same box round every part, all with the same padding). Yours has exactly three levels, and each thing stands on the one that says what it is.`,
  ],
  [
    "- Content sits straight on the screen's background.",
    `- LEVEL 1, the band: the home screen opens with <div class="ui-band" data-top> across the whole width, in the app's own accent (the kit shades it and sets its words in a colour that reads on it). In it, in this order: the day or the name of what is shown, small; the ONE number or sentence they open the app for, as <strong class="ui-bigfig">250</strong> with its unit or a few plain words beside or under it; and the signature drawing, large, standing on the band as a thing with weight (a light side, a darker side, a shadow where it stands). Nothing in the band is boxed. A calm app (reading, sleep, focus, a journal) may have <div class="ui-band soft" data-top> instead, which is the page's own tint. Only the home screen has a band this tall; the other tabs have the same band with their title and at most one line.`,
  ],
  [
    '- A card (anything with its own fill, border or shadow) is only for',
    `- LEVEL 2, the page: <div class="ui-over"> follows the band and holds the rest. It slides up over the band's foot with round top corners. Section titles, short lines and chips stand straight on it: a title (20px, bold) at the left, and at most one quiet value or link at the right of the same line.`,
  ],
  [
    '- Lists of their things are rows, not stacks of cards',
    `- LEVEL 3, raised: <div class="ui-raised"> is white and stands above the page with a soft shadow. It holds ONE WHOLE GROUP: all of today's meals, every bill, the week with its figures. The rows inside it are divided by a hairline that starts at the left edge of the words, never each in a box of its own. Separate things that are opened one at a time (a set, a recipe, a plant, an event) are each a ui-raised of their own, with a picture or a tile that tells them apart.`,
  ],
  [
    '- The one main thing is never boxed.',
    `- Each kind of row has a small coloured tile at its left, <span class="ui-tile blue">icon</span> (blue, violet, teal, orange, green, red or pink; the app's accent with no colour word), one colour for each kind of thing and the same everywhere in the app. It is how somebody finds the row again without reading. Where the rows are all one kind of thing (tasks, books), a tick circle or the thing's own picture stands there instead.`,
  ],
  [
    '- Figures sit side by side in a row on the background',
    `- Two to four figures that belong together stand side by side inside one ui-raised, as <div class="ui-figs"><span><b>12</b>this week</span>…</div>, which draws the hairlines between them. Never each in a tile of its own, and never the band's number again.`,
  ],
  ['- Charts sit on the background under their section', `- A chart stands in one ui-raised with its own title and its one-line answer above it ("Up 2 kg since March").`],
  [
    '- Vary the rhythm on purpose',
    `- The main button is the only strong colour on the page below the band: full width or a round + at the bottom right, raised, in the accent. Everything after the main part is quieter and smaller. Two groups are 24 to 32px apart, things inside one 8 to 12px.`,
  ],
  [
    '- Before you finish, count the boxes on every screen',
    `- Before you finish, look for these on every screen and mend them: something raised that holds a heading, a tip or one number alone (put it on the page); a raised thing inside a raised thing; two raised surfaces that touch; the same raised card three times for things that are one list (make it one group); a shadow you wrote yourself (only the kit's three levels); a band on a sheet or in Settings.`,
  ],
];
/** Words inside lines that stay. */
const WORDS: [at: string, from: string, to: string][] = [
  ['- Colour has one job each.', 'the tab bar, inputs and the few cards)', 'the tab bar, inputs and everything raised)'],
  [
    '- Colour has one job each.',
    'Never give categories colours of their own (meals, kinds of feed, subjects, teams, game modes): tell them apart by icon and label, in the text colour or the accent.',
    "Kinds of thing (meals, kinds of feed, subjects, bills) may each have one colour, in the kit's ui-tile and in a chart about them, and nowhere else: never in words, buttons or whole cards.",
  ],
  ['- The home screen holds at most four parts', 'A part is a group on the page, not a box (see STRUCTURE, above).', 'A part is the band, or a group (see STRUCTURE, above).'],
];

/** The rules with three levels in them. A system prompt that holds none of these lines comes back as it was. */
export function raisedRules(words: string): string {
  return words
    .split('\n')
    .map((line) => {
      const l = LINES.find(([at]) => line.startsWith(at));
      if (l) return l[1];
      let out = line;
      for (const [at, from, to] of WORDS) if (line.startsWith(at)) out = out.replace(from, () => to);
      return out;
    })
    .filter((l): l is string => l !== null)
    .join('\n');
}
/** For the test: what is looked for and not found in these words. */
export const raisedMisses = (words: string): string[] => {
  const all = words.split('\n');
  return [...LINES.map(([at]) => at).filter((at) => all.filter((l) => l.startsWith(at)).length !== 1), ...WORDS.filter(([at, from]) => !all.some((l) => l.startsWith(at) && l.includes(from))).map(([, from]) => from)];
};
