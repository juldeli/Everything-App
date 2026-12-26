// Making an app for less (orders E, 22 December 2026): the switches, and the shorter rules (step 5).
//
// EACH IS OFF UNTIL ITS OWN SETTING IS THERE (settings "ai"). While none is, nothing in this file or in outline.ts does anything, and
// the words sent to the AI are letter for letter what they were (node scripts/cost-check.mjs compares them with another branch).
//
//   "trim": true      the rules of the design, code and edit steps without what is measured anyway, below
//   "outline": true   a change is sent the parts of the app it touches in place of the whole app (outline.ts)
//   "asks": "near"    the questions are told what the one or two nearest ready-made apps already do, not all thirty-two (nearAsk, below).
//                     Only for a phone that says which are near ("near", from src/lib/match.ts); an older one gets every line, as before
//   "drawings": "kept"  the code step names the design's drawings in place of writing them out again (drawings.ts)
//
// The lead's own tests (settings "test", _shared/who.ts) may switch either on, or the shared block, for one call and for nobody
// else: { ..., "test": "<the word>", "cost": { "trim": true, "outline": true, "shared": true } }.
//
//   update public.settings set value = value || '{"trim": true}', updated_at = now() where key = 'ai';
//   update public.settings set value = value - 'trim', updated_at = now() where key = 'ai';
//
// THE SHORTER RULES. A rule goes, or shrinks to a line, only where something in the app now holds it: a law of layout
// (src/lib/laws.ts), the look check (lint.ts and fussy.ts), the tap check (walk.ts), or the design kit, which draws that part itself.
// `by` says which. A rule that nothing holds stays word for word. Never touched: what is not built, the seal's rules, and anything a
// row of tests/launch.md rests on. In their place comes one short list of what is measured, with its numbers, because a fault that
// is found costs an edit to put right.
//
// An app written before the kit (17 December) has none of its parts, so a change to one keeps every rule.
//
// The edits are made to the web link's words, before store.ts turns them into the App Store version's: every line keeps its first
// words, by which store.ts finds it.
//
// Plain code: no network, no Deno.

type Json = Record<string, unknown>;
export type Cost = { trim: boolean; outline: boolean; shared: boolean; /** Sonnet 5.6 writes the apps (writer.ts). */ next: boolean; /** The dearer AI writes, in a test of the lead's own (writer.ts, BIG). */ big: boolean; /** Three levels of depth (raised.ts). */ raised: boolean; /** The calm level: no drawn scenes, a shape from a published app (calm.ts). */ calm: boolean; /** Haiku asks the questions (writer.ts, `asks`). */ asker: boolean; /** Our own check's faults go with a short set of rules (FIX_SYS, index.ts). */ shortfix: boolean; /** The questions are told about the nearest ready-made apps only (nearAsk, below). */ near: boolean; /** The code step does not write the design's drawings again (drawings.ts). */ drawn: boolean };
const read = (v: unknown): Cost => {
  const o = v && typeof v === 'object' && !Array.isArray(v) ? (v as Json) : {};
  return { trim: o.trim === true, outline: o.outline === true, shared: o.shared === true || o.shared_cache === true, next: o.writer === '5.6', big: o.writer === 'opus', raised: o.looks === 'raised', calm: o.looks === 'calm', asker: o.asker === 'haiku', shortfix: o.shortfix === true, near: o.asks === 'near', drawn: o.drawings === 'kept' };
};
// The setting as this worker last read it. It is the same for everyone, and gate() reads it for every request anyway.
let now = read(null);
export const costSet = (ai: unknown): void => void (now = read(ai));
/** What is on for this call. `asked`: what a test of the lead's own asks for, in place of the setting; null for everybody else. */
export const costOf = (asked: unknown): Cost => (asked && typeof asked === 'object' ? read(asked) : now);

// ---- the shorter rules ----

type Cut = {
  /** How the line starts, after its spaces. */
  at: string;
  /** What holds the rule now. */
  by: string;
  /** What stands there instead; null for nothing. */
  to?: string | null;
  /** Or: only these words of the line, each for others. */
  swap?: [string, string][];
  /** How many more lines go with it. */
  more?: number;
};
const KIT_OWN = 'the kit draws it; the tap check finds one built by hand (walk_own)';

export const MEASURED = `MEASURED BEFORE IT OPENS
A program opens your page unseen, 390 by 720, and measures its first screen and the screens and sheets its buttons open. A fault sends the page back, so have these right the first time:
- Sides: words, boxes and controls keep 16 points clear of both edges (a row that scrolls sideways starts there too), unless they run edge to edge as a bar, a band or a picture. Words keep 8 points clear inside their pill or card.
- Nothing overlaps, touches, sits on words or is cut off; nothing ends in dots; no heading leaves one word on its last line; no button, chip or tab has words on two lines; nothing is wider than the phone. A page fits, or scrolls by 60 points or more.
- Things in a row share a middle or a baseline and stand evenly apart, and edges are the same or clearly not.
- Words read at 4.5 to 1 against what is behind them (3 to 1 from 24 points), are 10 points or more, and never cross the details of a drawing.
- A control is 44 points, or 24 with clear space all round. It does something, throws no error, and changes a screen only with a movement. One settings button, and no id used twice.
- In a ring: the big number and at most two words under it. A drawing, an icon or a sentence goes outside.
- What grows with transform: scale stands in a box as big as its largest size.
- The page has no border, outline or round corners of its own. A bar along the bottom reaches both edges with square corners, or is a capsule clearly inset.
- No blank stretch is taller than a fifth of the screen: the main thing larger, today's figures, the next step, never filler. The first screen has a picture of 64 points or more, and an empty part has a small drawing by its words.
- None of these: words in an outlined box, gradient text, a gradient hero with nothing drawn on it, coloured glows or shadows, blurred blobs, a dot that pulses when nothing runs, words, buttons or cards that move on a loop, exclamation marks, a greeting for a heading, sales words (supercharge, unlock, seamless, effortless, level up), labels in capitals, a dark navy page with an orange or gold accent.`;
/** The list goes in before this line. */
const LIST_AT = 'FIRST, THE REGISTER: HOW GROWN-UP IT MUST LOOK';

export const CUTS: Cut[] = [
  // ---- the code step's own words ----
  {
    at: '- Your body replaces the designed body',
    by: 'the phone carries a symbol left behind across (carrySymbols in src/lib/make.ts)',
    swap: [[" In testing one app's illustration and every sticker came out blank because the symbols stayed behind in the draft.", '']],
  },
  // ---- built on the kit ----
  {
    at: '- Every app here is built on the design kit',
    by: 'tap check: walk_wrap, walk_clip, walk_snap, walk_gear',
    swap: [[' In testing, apps that wrote their own parts squeezed filter chips into circles of three lines, cut the first chip off at the edge, switched tabs with no movement and showed a second settings button.', '']],
  },
  // ---- where it runs ----
  {
    at: '- Inside a frame on a phone',
    by: 'the kit (ui-app, ui-screen, ui-scroll); look check too_wide',
    swap: [
      ['It fills the frame exactly: html and body are 100% high and never scroll as a page. Use a column: a header, one main area that scrolls inside itself when it must (overflow-y:auto; overscroll-behavior:contain; -webkit-overflow-scrolling:touch), and navigation only', "The kit's screens fill it exactly and scroll inside themselves. Navigation only"],
      [' Nothing is wider than the frame.', ''],
    ],
  },
  { at: '- Never draw scroll bars', by: 'the phone writes it into every page (BARS in src/lib/make.ts), and so does the kit', to: null },
  { at: '- alert, confirm and prompt do not exist', by: KIT_OWN, to: "- alert, confirm and prompt do not exist: use the kit's sheets and toasts." },
  // ---- the look ----
  {
    at: '- Start the style with tokens as CSS variables',
    by: "the kit's variables are the tokens (its own line says so); look check type_sizes, law 9 uneven_gap",
    to: '- Spacing from one scale (4, 8, 12, 16, 24, 32, 48), two corner sizes that mean something, one kind of shadow or one kind of border.',
  },
  { at: '- Type carries the personality.', by: "the kit sets both fonts and the phone lays the picked one over them; none of four real kit pages used this rule's variables", to: null },
  {
    at: '- Type has exactly six sizes',
    by: "the kit's type classes; look check type_sizes, tiny_text; law 6 contrast",
    to: '- Secondary text is the same size in a quieter colour, not a smaller size.',
  },
  { at: '- Type finish: body text at regular weight', by: "law 3 lone_word; the phone's own style balances headings", swap: [['; text-wrap:balance on headings so no line ends with one word', '']] },
  { at: '- The big number is the crispest thing on the screen', by: "the kit's ui-bignum; the phone offers no such font (src/lib/fonts.ts)", to: '- The big number is the crispest thing on the screen (ui-bignum), in the ink colour or the accent.' },
  { at: '- A number in a ring, a circle or a dial sits on its exact centre.', by: 'look check ring_drawing, ring_crowd; the kit centres what stands in its ring', to: '- In a ring, a circle or a dial the number sits on its exact centre: a div inside the box you give UI.ring, or one grid cell for both.' },
  { at: '- Inside a ring: the number and at most two words under it', by: 'look check ring_crowd, ring_drawing', to: null },
  { at: '- Anything that grows or pulses', by: 'look check grow_overlap', to: null },
  { at: '- Count the empty space on each screen', by: 'look check empty_space', to: null },
  {
    at: '- Wherever the accent draws something',
    by: 'law 6 contrast; the kit deepens a pale accent until words read on it',
    swap: [
      ['a chart line, large text)', 'a chart line)'],
      [' Text on an accent button reads at 4.5 to 1: white on a deep accent, the ink colour on a light one.', ''],
    ],
  },
  {
    at: '- A drawing that fills a band or a card fills all of it',
    by: 'look check text_on_drawing, drawing_covers; law 2 covered_words',
    swap: [[" Text and numbers never sit on a drawing's detail (a horizon, a sun, stars, a figure): put them on a calm, open part that the drawing leaves empty for them, with clear room all round, or outside the drawing. In testing a streak app drew its sunrise as a box narrower than its card, with the big number sitting across the drawing and an orange line round the card, and it looked broken.", ' It leaves a calm, open part for the words.']],
  },
  {
    at: '- The finish that separates a made app from a generated one',
    by: "the kit's lines, shadows and heights; law 12 glow, law 5 tap_small, look check too_wide",
    swap: [
      [" lines are a translucent tint of the ink (rgba), not a solid grey that clashes with the page; a shadow, where there is one, is two or three small soft layers tinted with the page's hue, never one big grey one, and in a dark look depth comes from a lighter surface instead;", ''],
      [' heights use 100dvh, never 100vh;', ''],
      [' nothing ever scrolls sideways; a small icon still has a 44 by 44 tap area;', ''],
    ],
  },
  {
    at: '- Common actions use the shapes everyone knows',
    by: "the kit's own icons, the same drawings; tap check walk_gear. None of four real kit pages copied a path",
    to: "- Common actions use the kit's icons (a gear for settings, never a sun, which means brightness, and never rays around a circle). Draw every other icon in the same style: viewBox 0 0 24 24, fill none, stroke currentColor, stroke-width 1.8, round ends and joins.",
    more: 16,
  },
  { at: "- Layout follows Apple's: one side margin", by: 'law 1 margin, law 9 uneven_gap, look check near_edges; the kit has the titles', to: null },
  {
    at: '- Do not fall back on the looks every generated app has',
    by: 'look check caps_labels, glow, gradient_hero, pulse_dot',
    swap: [
      [' tracked-out capitals above every heading;', ''],
      [' glows, blurred colour blobs, aurora gradients or frosted glass as decoration;', ' frosted glass as decoration;'],
      [' pulsing dots;', ''],
    ],
  },
  // ---- the first open ----
  { at: '- People judge the app in the first second', by: 'look check empty_space, no_picture, bare_empty', to: null },
  { at: '- So the home screen on first open is the real home screen', by: 'look check empty_space', swap: [[' No more than about a fifth of the home screen is ever blank.', '']] },
  { at: '- One primary action per screen', by: 'tap check walk_gear', swap: [['; a tab that opens the same settings as the gear is a duplicate. Settings live in one place.', '.']] },
  // ---- how it moves ----
  { at: '- How people move around copies the leading apps', by: KIT_OWN, swap: [['sheets that slide up from the bottom over a dimmed backdrop, with a grab handle, closing on a tap outside.', 'sheets.']] },
  {
    at: '- Every tap answers the instant the finger lands',
    by: "the kit listens for touches and its parts have the pressed state; law 5 tap_small, tap_crowded",
    swap: [[" The iPhone only shows :active when the page listens for touches, so the script starts with document.addEventListener('touchstart',()=>{},{passive:true}). Tap targets are at least 44px. Controls set touch-action:manipulation, -webkit-tap-highlight-color:transparent and user-select:none.", '']],
  },
  { at: '- Typing: every input uses var(--fs-body)', by: 'the kit sets inputs at 17px', swap: [['every input uses var(--fs-body), never smaller (under 16px the phone zooms), with', 'no input under 16px (the phone zooms), with']] },
  {
    at: '- Things move the way they would in the hand.',
    by: "the kit's UI.push, UI.pop and UI.sheet; tap check walk_snap",
    swap: [[' A screen opened from a row slides in from the right while the list slides a little left and dims, and Back reverses it exactly. A sheet rises from the bottom over a dimmed backdrop, follows the finger when dragged down, closes if pulled past a third of its height or flicked, and springs back if not.', " The kit's screens and sheets do."]],
  },
  { at: '- Every way out animates too', by: "the kit's UI.pop and UI.close play the way out; tap check walk_snap", to: null },
  {
    at: '- Every thing they made (a set, a card, an entry) opens its own sheet',
    by: "the kit's UI.swipeRow has these gestures",
    swap: [[' Gestures fought taps and scrolling in half the apps tested, so build it exactly this way: touch-action:pan-y on the row; it only moves once the finger has gone more than 10px and more sideways than down; a tap counts only if the finger moved less than 6px; an open row closes on any tap elsewhere or any scroll; reset on pointercancel and pointerleave, so a row can never get stuck half open.', ' The kit has the gesture: <div class="ui-swipe"><div class="ui-swipe-act">Delete</div><div class="ui-swipe-row">the row</div></div>, then UI.swipeRow(wrap, onDelete).']],
  },
  { at: '- A toast is small, sits just above the bottom', by: KIT_OWN, to: null },
  {
    at: '- Settings looks like iPhone Settings',
    by: "the kit's settings screen; tap check walk_dead",
    to: "- Settings: the kit's settings screen, each row one line with its label on the left and its control on the right (a switch, the current value with a chevron, a stepper), a short note under a section only where needed, and anything that deletes alone at the bottom in red. No emoji, no hero or illustration, no description under every row.",
  },
  {
    at: '- Hidden until used means hidden by the CSS alone.',
    by: "the kit's sheets, screens and toasts start hidden; law 2 covered_words, look check covered",
    to: '- Hidden until used means hidden by the markup or the CSS alone (the hidden attribute, or opacity:0 with pointer-events:none): a celebration, a banner, and anything else of your own that shows later. The page is looked at before any script runs.',
  },
  // ---- depth ----
  { at: '- Every control works. No "coming soon"', by: 'tap check walk_dead, walk_error', to: '- No "coming soon", no placeholder screens. If something will not fit, leave the whole feature out cleanly.' },
  // ---- never the default ----
  { at: "- A bar along the bottom touches the screen's left, right and bottom edges", by: 'look check bar_gaps, bar_corners, page_frame', to: null },
  { at: '- A text button in a header is plain text in the accent', by: "look check boxed_words; the kit's ui-navbtn", to: null },
  // ---- its own pictures ----
  {
    at: '- The borrowed parts, never used',
    by: 'look check gradient_hero, glow, gradient_text, pulse_dot, greeting, shouty, hype, caps_labels',
    swap: [
      [' a gradient, glow or blurred blob of colour as the hero or behind content; text filled with a gradient; coloured glows or coloured shadows round buttons, cards or numbers; a dot or ring that pulses or blinks when nothing is live (a pulsing dot means recording or running, nothing else);', ''],
      [' a greeting as a heading ("Welcome back", "Let\'s get started": the heading names the screen or the day); exclamation marks anywhere, in toasts and celebrations too; sales talk (supercharge, unlock, seamless, effortless, level up, next level);', ''],
      ['heading or button; labels in capitals.', 'heading or button.'],
    ],
  },
  { at: '- Motion that explains something stays', by: 'look check loop_text, pulse_dot', to: null },
];

/** The words of a step without what is measured anyway. `missed`: the edits that found no line of theirs in it (scripts/cost-check.mjs). */
export function shorter(words: string, missed?: Set<string>): string {
  let lines = words.split('\n');
  const find = (at: string): number => lines.findIndex((l) => l.trimStart().startsWith(at));
  for (const c of CUTS) {
    const i = find(c.at);
    if (i < 0) {
      missed?.add(c.at);
      continue;
    }
    if (c.swap) {
      for (const [from, to] of c.swap) {
        if (!lines[i].includes(from)) missed?.add(`${c.at} / ${from}`);
        lines[i] = lines[i].split(from).join(to);
      }
    } else lines = [...lines.slice(0, i), ...(c.to ? [c.to] : []), ...lines.slice(i + 1 + (c.more || 0))];
  }
  const at = find(LIST_AT);
  if (at < 0) missed?.add(LIST_AT);
  else lines.splice(at, 0, MEASURED, '');
  return lines.join('\n');
}
const made = new Map<string, string>();
/** The same for one step of the app writer: design and code, which are always on the kit, and a change to an app that is. */
export function trimmed(kind: string, words: string, html: string): string {
  if (kind !== 'design' && kind !== 'code' && !(kind === 'edit' && onKit(html))) return words;
  if (!made.has(words)) made.set(words, shorter(words));
  return made.get(words) as string;
}
export const onKit = (html: string): boolean => /<html\b[^>]*\sdata-kit="\d+"/i.test(html.slice(0, 4000));

// ---- the shared block ----

/**
 * The rules that the design and the code step have in common, as a block of their own that comes first and is kept for five minutes
 * ("shared_cache", in index.ts). There it is found by the web link's very words, so in the App Store version, whose words store.ts
 * has changed, nothing was found and nothing shared. Here it is found by its first line, in either version, shortened or not.
 */
export function sharedBlocks(words: string): { type: string; text: string; cache_control: { type: string } }[] | null {
  const at = words.indexOf('\nBUILT ON THE KIT\n') + 1;
  const end = words.indexOf('\n\nFINISH\n', at);
  if (!at) return null;
  const tail = words.slice(at, end < 0 ? undefined : end);
  return [tail, (words.slice(0, at) + words.slice(at + tail.length)).trim()].map((text) => ({ type: 'text', text, cache_control: { type: 'ephemeral' } }));
}

/** The same shared block in front of a change to an app on the kit (24 December 2026): the fix that follows a new app a minute later reads the
 *  very rules the code step has just read, and so does a second change. Then what is the edit's own. null: as it was. */
export function sharedEdit(system: string, design: string): { type: string; text: string; cache_control?: { type: string } }[] | null {
  const at = system.indexOf('\nWHERE IT RUNS\n') + 1;
  const first = at ? sharedBlocks(design)?.[0] : null;
  if (!first || !first.text.includes(system.slice(at).trim())) return null; // its rules are not in the block: nothing may be lost
  return [first, { type: 'text', text: system.slice(0, at).trim().split('(below)').join('(above)') }];
}

// ---- the questions, with the nearest ready-made apps only ----

const HAS = '- With a model, always write the has line';
const THEN = '- Then the questions offer only';
const SUCH = ' Extras that fit, for example: ';
/** What stands in the rules in the place of the thirty-two lists. */
const HAS_NEAR = `- What the ready-made app nearest to their words already does is given under them, when one is near (WHAT OUR READY-MADE APP ALREADY DOES). All of it is in: no option offers any of it. With a model, never write the has line. When you give a model that is not described there, ask only about them (what gets in the way, what they are working towards), never about a feature: it most likely has it.`;

/**
 * The questions' rules without what each ready-made app does and which extras suit it (57,000 letters, a third of them all, for apps nobody
 * asked for), and those lines for the near ones, which go under the wish: so what is kept in the cache is the same for everybody. The kinds
 * themselves all stay, so which app fits is still the AI's to say. Words of either version. null: a line was not found, so all as before.
 */
export function nearAsk(words: string, near: string[]): { system: string; more: string } | null {
  const lines = words.split('\n');
  const at = lines.findIndex((l) => l.startsWith(HAS));
  const then = lines.findIndex((l) => l.startsWith(THEN));
  if (at < 0 || then <= at || !lines[then].includes(SUCH)) return null;
  const does = new Map<string, string>();
  for (const l of lines.slice(at + 1, then)) {
    const m = /^ {2}([a-z]+): (.+)$/.exec(l);
    if (!m) return null;
    does.set(m[1], m[2]);
  }
  const [rule, such] = lines[then].split(SUCH);
  const extras = new Map<string, string[]>();
  const add = (k: string, t: string): void => void extras.set(k, [...(extras.get(k) || []), t]);
  for (const x of such.replace(/\.$/, '').split(/; (?=[a-z]+: )/)) add(x.slice(0, x.indexOf(': ')), `- Extras that fit, for example: ${x.slice(x.indexOf(': ') + 2)}.`);
  // Only the examples go. What is never written (a dose, a promise to cure), the columns to bring in and a first line stay for every kind, since the AI
  // may give one that the phone did not call near.
  let end = then + 1;
  const stay: string[] = [];
  for (; end < lines.length && /^- With "[a-z]+", /.test(lines[end]); end += 1) {
    const m = /^- With "([a-z]+)", (extras that fit, for example: .+?\.)(?: (?=[A-Z])(.+))?$/.exec(lines[end]);
    if (!m) stay.push(lines[end]);
    else {
      add(m[1], `- ${m[2][0].toUpperCase()}${m[2].slice(1)}`);
      if (m[3]) stay.push(`- With "${m[1]}": ${m[3]}`);
    }
  }
  const system = [...lines.slice(0, at), HAS_NEAR, rule, ...stay, ...lines.slice(end)].join('\n').replace('- Check every option against the has line and the must list', '- Check every option against the has line, what our ready-made app already does and the must list');
  const picked = [...new Set(near)].filter((k) => does.has(k)).slice(0, 2);
  const more = picked.length ? `WHAT OUR READY-MADE APP ALREADY DOES (${picked.length > 1 ? 'the two nearest' : 'the nearest'} to their words, for you alone; of no use if what they want is another kind of app)\n${picked.map((k) => [`"${k}": ${does.get(k)}`, ...(extras.get(k) || [])].join('\n')).join('\n\n')}` : '';
  return { system, more };
}
