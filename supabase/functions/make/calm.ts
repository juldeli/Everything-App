// The calm level, for every app the AI writes (26 December 2026). Julian on 25 December, on designs whose whole screens were props: "apps on the app
// store dont look like this ... dial it back hella", and on the calm ones: "yes thats the right level"; the same day: "nothing in the entire app should
// be made purely by AI". Six apps the AI wrote that week all opened on a cartoon scene, because these rules asked for one ("one signature thing",
// "the drawing is the product", "a main scene"). Here those sections give way to what our own 32 apps are now made of: one plain ground, one big thing,
// then a list; kinds of first screen that each follow a published app; and pictures that people made (the person's own photos, Microsoft's Fluent 3D
// objects, Phosphor's signs). What a screen does, how it moves, saving, the kit and everything never built stay word for word.
//
// OFF until settings "ai" says {"looks": "calm"} (or a test of the lead's own asks for it), and only for a phone that can put the pictures in
// (src/lib/things.ts; it says so with `calm`).
//
// Plain code: no network, no Deno.

/** The objects of public/kit3d an app may show, by name (checked against the folder by scripts/cost-check.mjs). */
export const THINGS =
  'alarm-clock apple avocado baby-bottle backpack bagel balloon banana basket basketball bath battery beach beans bear bed bee beer bell bento bicycle bird birthday-cake blood-drop blossom blueberries boat bone books bow box brain bread bricks broccoli broom bucket bug burger burrito bus butter butterfly cactus cake camera camping candle car carrot cat cereal cheese cherries chess chick chicken chilli chocolate city clipboard cloud clover cocktail coconut coffee coin cookie corn cricket croissant crown cucumber cupcake dice disc dog door doughnut dress duck egg envelope feather film fir fish fog football fork-knife fox frog frying-pan game garlic gift glasses globe gold-medal golf graduation grapes green-apple greens guitar hammer headphones herb honey horse hourglass house ice-cream jar key kite kiwi koala ladder laptop leek lemon light-bulb lion lipstick lock lollipop lotion luggage magnifier mango map maple-leaf meal medal memo microscope milk money-bag monkey moon motorbike mountain mushroom music newspaper noodles notebook onion open-book orange owl paella paint pancakes panda parcel party pasta paw peach peanuts pear peas pencil penguin pepper phone piano pie pig pill pin pineapple pizza plane plaster popcorn potato potted-plant puzzle rabbit rain-cloud receipt rice ring rocket rose rugby ruler safety-pin salad salt sandwich saw scissors screwdriver seedling shield shirt shopping-bags smoothie snow-cloud snowflake soap sofa sponge star steak stethoscope stew stopwatch storm-cloud strawberry sun sun-cloud sunflower sushi taco target tea teapot teddy tennis tent thermometer thread ticket tiger tin tomato toolbox tooth toothbrush torch train trainer tree trolley trophy tropical-fish tulip turtle umbrella unicorn waffle wastebasket watch watermelon wine wrench yarn';

/** Kinds of first screen. Each follows a published app with a great many ratings; `ours` is our own finished app built that way (examples.ts). */
export const SHAPES: { id: string; for: string; first: string; must: string; from: string; ours: string }[] = [
  { id: 'ring', for: 'a target for the day', first: 'today as one large ring (200 to 240) with what is left inside it, two or three small figures under it, then what was added today as rows, each with a + ', must: 'add in one tap, change the amount, undo, the week, the target', from: 'Lose It!', ours: 'calories' },
  { id: 'figure', for: 'one number written down now and then', first: 'the last number very large with its unit, one line of how it has moved and since when, a control to set the new one (a ruler, or a stepper), Save, then a line chart with Week, Month and 3 months', must: 'edit and delete an entry, a target, the average, notes', from: 'Happy Scale', ours: 'weight' },
  { id: 'week', for: 'a thing that is timed or judged once a day (a night, a fast, practice)', first: 'the last one as a large figure or a half arc, start and end under it, then the last seven as upright bars standing where they happened', must: 'start and stop, put a time right afterwards, each day opened, the month', from: 'ShutEye', ours: 'fasting' },
  { id: 'diary', for: 'words, moods, symptoms, anything that is written down', first: "today's question in large letters with one button to answer it, a row of taps for how it was, then what came before as a dated list, newest first, with their photos where they have them", must: 'write, photo, edit, search, look back on this day', from: 'Day One', ours: 'journal' },
  { id: 'shelf', for: 'things they own, collect or have seen', first: 'the one in use now, large, with its own picture and one button for what they do with it; then the others as a grid of their photos or covers, two or three wide, or as rows', must: 'add by hand and by photo, search, sort, groups, a page for each thing, how many in all', from: 'Libby', ours: 'books' },
  { id: 'timeline', for: 'a day or an event with times', first: 'what is on now in one coloured card with the time left and Done, then the rest as rows with the time at the left, grouped by part of the day', must: 'add, move to another time or day, repeat, tick off, the week', from: 'Structured', ours: 'planner' },
  { id: 'list', for: 'things to tick off (packing, shopping, jobs)', first: 'groups with small headings, each row a tick box, the words and one quiet detail; ticked ones go grey in their place; a field at the bottom to add the next', must: 'add several at once, sort by dragging (UI.sort), groups, clear the ticked, use the list again', from: 'Microsoft To Do', ours: 'todo' },
  { id: 'due', for: 'looking after things again and again (plants, a car, a boiler, a pet)', first: 'how many are due today as the title, those as cards with a picture, how late or when, and one round button that does the job; then what comes next, by day', must: 'how often for each, done and undo, skip, a history for each thing, things by place', from: 'Planta', ours: 'skincare' },
  { id: 'turns', for: 'something people share (a car, a flat, housework)', first: 'whose it is now, or whose turn, in one coloured card with the two things that can be done about it; then the order of the others, each with a round letter in a colour of their own; then what happened lately', must: 'people added and taken out, swap or skip a turn, a record of who did what, notes', from: 'OurHome', ours: 'chores' },
  { id: 'pots', for: 'money, points or time divided over kinds', first: 'what is left, large, one thin bar split by kind, then each kind as a full-width coloured band or row with its name, what is left and what went', must: 'add an amount in two taps, move between kinds, a new month, each kind opened to its entries', from: 'Rocket Money', ours: 'budget' },
  { id: 'balance', for: 'who owes whom', first: 'the one sum in large figures with who it is about, each person as a row with a bar to the left or the right, one Settle button, then the groups', must: 'add a cost and who shares it, unequal shares, settle up, a history', from: 'Splitwise', ours: 'split' },
  { id: 'stages', for: 'things that move on through steps (orders, repairs, applications)', first: 'two or three figures in one row, the stages as a segmented control with a count in each, then the ones at that stage as cards with who, what, when and one button that moves it on', must: 'move on and back, late ones first, notes, prices where there are any, done ones kept', from: 'Shop', ours: '' },
  { id: 'count', for: 'days until or days since', first: 'the next one across the whole width on a photo of theirs or one flat colour, the days in very large figures, its name and date; then the others as rows with their days at the right', must: 'add with a date, repeat each year, a photo, past ones kept', from: 'Dreamdays', ours: 'countdown' },
  { id: 'timer', for: 'one stretch of time (focus, cooking, exercise, breathing)', first: 'the time very large in the middle, alone or inside one dial, what it is for as a small pill under it, one wide Start button, today in one quiet line at the foot', must: 'pause, add a minute, sounds off and on, the screen kept on, right after the phone has slept, a history', from: 'Forest', ours: 'intervals' },
  { id: 'scores', for: 'matches, rounds, games played, results', first: 'the match or round that is on, with each player as a row, their score large and a − and a + beside it; or, when none is on, the last result large and the record (won, drawn, lost) in one row', must: 'several players, undo, finish, a table of past ones, who leads', from: 'GameChanger', ours: 'golf' },
  { id: 'learn', for: 'things to learn or be tested on', first: 'what to study today as rows with their minutes, or the sets as coloured cards with how much is known; inside a set one large card at a time, two buttons under it', must: 'add their own, import, several ways to study, the hard ones again, progress', from: 'Quizlet', ours: 'flashcards' },
  { id: 'month', for: 'bookings, shifts, renewals, anything that belongs to dates', first: 'the month as a grid from edge to edge with coloured days, what is next under it as rows with their date, one + ', must: 'add over several days, colours for people or kinds, clashes said at once, a change for once or for every week, today\'s own notes written out above the grid, a key for every mark, the next month', from: 'Apple Calendar', ours: 'subs' },
  { id: 'answer', for: 'one question answered (a sum, a conversion, a choice, a size)', first: 'the answer very large at the top, and under it the two to four things it depends on as steppers, sliders or a segmented control; it changes as they move', must: 'values that are true for anybody already set, boxes for those only they know, the last ones remembered, how it was worked out, copy', from: 'Apple Calculator and Spin The Wheel', ours: 'water' },
  { id: 'steps', for: 'a plan followed over days or weeks (a course, a programme, a trip)', first: "today's step as a large title with one line of what it holds, a picture of it as plain bars or a map of steps, Start, then the whole plan as numbered days with today marked", must: 'start and finish a step, go back, skip, how far along, change the pace', from: 'Runna', ours: 'running' },
];

const shapeLine = (s: (typeof SHAPES)[number]): string => `- ${s.id}, for ${s.for} (${s.from}): ${s.first.trim()}. Must have: ${s.must}.`;

const LOOK = `THE LOOK: A CALM, FINISHED IPHONE APP
- The level is a normal, clean app from the top of the App Store, and nothing louder. A screen is one plain ground, one big thing, then a list or a few cards. You never draw a picture: no scene, no landscape, no object, no character, no mascot, no illustration of any kind, and no material (wood, paper, denim, glass, chalk). In testing six apps of six opened on a cartoon the AI had drawn (jars on a shelf, plants on a sill), and the person said it looked goofy and made by AI.
- The ground is one colour from edge to edge, from the look: the kit's --bg. Cards are one step lighter (--surface). A few kinds may put the big thing on a band of one flat, deep colour across the top (scores, a match, the weather), or make the whole screen one strong colour (a timer). Choose by the kind, never by habit.
- One main colour, var(--accent): on the main button, the thing that is chosen, and progress. Other colours only where each one means something the person knows (each person, each kind of spending, each subject), and then as solid fills, the same everywhere in the app.
- Depth is one soft shadow under one thing, a sheet with round top corners over a coloured top, or the kit's see-through bar. A shadow is black at low strength, never a tint of the accent. Nothing else: no glow, no gradient behind words, no glass, no blob, no outline in colour.
- Start your own style with nothing but what the kit lacks. Type through the kit's classes and variables only. The big thing is large: figures of 56 to 96 points in var(--ui-display) at weight 700, tight (-0.03em), tabular; section titles 19 to 20 points at weight 700; rows 16 to 17; quiet lines 15; 11 only in the tab bar. Bold only for what must stand out.
- A number in a ring sits on its exact centre: one grid cell with place-items:center, the number and at most two words under it, nothing above it, clear of the ring all round.
- Cards have corners of 18 to 22 points and 16 points of room inside. Things in a group are 8 to 12 points apart, groups 24 to 32. Everything lines up on the side margin, var(--side), and one text edge. The kit's ui-list, ui-search and ui-seg rows: ui-list and ui-search bring that margin themselves, so never put them in a box that has it too, or their edges stand 16 points off the headings'. A band of colour that runs edge to edge is square at all four corners; an inset one is round at all four, never round at one end only.
- Words on a colour read at 4.5 to 1. White on deep colours, dark ink on pale ones (yellow, orange, lime), never grey on colour.
- Never: a purple-to-blue gradient; a cream page with a serif and a terracotta accent unless the subject is books or writing; navy with an orange accent; capitals as labels; dots between words; a card inside a card; a stripe down one edge of a card; made-up people, reviews or figures; an exclamation mark; a greeting as a heading; an arrow after a button's words; emoji.
- Common actions use the signs everyone knows, from the kit (UI.icon): a gear for settings, a plus, a cross, a bin, a pencil.
- Never name or picture real people, brands, or characters and places from games, films or books, even when they ask: build the app without them and say nothing about it.
- If they chose or described a look, give them exactly its colours and its mood, at this level. If they chose the look of an app they already use (the look called "Familiar"), take its colours, its weights and where things sit; never its name, logo or artwork.`;

const PICTURES = `PICTURES: MADE BY PEOPLE, NEVER BY YOU
- A picture is one of these four, or there is none. (1) The person's own photo (host.photo), where the app is about a thing that can be photographed. (2) A real photo found with host.web('image'), where a rule below allows it. (3) One of the objects in the list here, made by Microsoft's designers: <img class="ui-thing" src="thing:apple" alt="" width="40" height="40"> in the page, or the same text in markup your script writes; the phone puts the picture in. (4) A line icon from the kit.
- The objects, by name, exactly as written here: ${THINGS}.
- Use an object only where it is the very thing meant (a carrot for carrots, a car for the car). When the list has no such thing, use a kit icon, a round letter in the person's or the kind's colour, or nothing. Never a near miss, and never an object as decoration.
- Sizes: 32 to 48 points at the left of a row, all rows of that list or none; or one of 96 to 140 points as the big thing, on its own, on the plain ground. At most one large one in the whole app. Never in a button, never beside a kit icon doing the same job.
- The only things you may write as SVG or on a canvas are charts, rings, dials, rulers, plain bars, and the board and pieces of a game made of simple flat shapes. No svg in the page may show a thing, a place, an animal or a person. A page with a drawing in it is sent back.
- A pet, a character or "something cute" they asked for is one large object from the list (dog, cat, fox, panda, turtle, owl) that moves a little when they do the thing: up 6 points and back over 300ms. Never drawn, never with a face added.
- An empty part has no picture: one short line that says what to do first, and the button that does it.`;

const FIRST = `THE FIRST OPEN: IT MUST LOOK FINISHED BEFORE ANYTHING IS SAVED
- People judge the app in the first second, with nothing in it yet. The home screen on first open is the real home screen, laid out as it will be in use: the big thing in its place, the week or month drawn, each section with its title.
- Nobody starts at nought: until there is an entry, no big 0, £0 or 0% and no empty ring with a nought in it. The big place shows what they are heading for or the first thing to do ("2,000 ml today", "Who has the car now?"), in the same size and style, and the figure takes over with the first entry.
- Under it stand three to eight one-tap starts of the app's own material where the subject has it (common chores, the standard lifts, the usual rooms), as rows or chips. These are the app's library, never pretend history or made-up records. Never start a count or a streak from a date they did not give. For things people bring themselves (cards, entries, recipes), Import comes first, then Add.
- No blank stretch is taller than a fifth of the screen, and none is filled with a picture: make the big thing larger, show the next step, or lay out the week.
- The home screen holds at most four parts: the big thing, the main action, and two more. Everything else is a tab or a tap away.
- One primary action on a screen, and each action has exactly one button. Settings live in one place.`;

const STRUCTURE = `THE FIRST SCREEN: CHOOSE ITS SHAPE
- These are the shapes the most-used apps open with, each named after the app it is learned from. Choose the ONE that fits what this person opens the app for, by the first thing they want to know and the thing they tap most, and write its name in the opening note's SHAPE line. Build its first screen from the top down as it says, and every "must have" in it, sized to the wish.
${SHAPES.map(shapeLine).join('\n')}
- When the kind has leaders you were given (their App Store pages or layouts), they win over the shape where they differ. When no shape fits, compose one from the parts of two of them; say "own" and which two.
- When SHAPES USED LATELY is given, those are the person's last apps. Take another shape, unless this wish plainly needs the same one; then lay it out another way (the big thing on a band instead of the ground, a grid instead of rows, no tab bar) and with other letters.
- Take the shape, never anything a stranger would recognise as that app's own: not its name, words, colours, artwork, or a control only it has.
- Rows of one kind stand on one surface together, a hairline between them that starts at the text; never each row in a box of its own. A thing that is opened by itself (an order, a booking, a set) may be a card. Never a card round a heading, a tip or one number.
- Two to four figures that belong together stand side by side in one row, a hairline between them, never each in a tile. Each has a label of one or two short words, so that all the labels stand on one line.
- The other screens are quieter than the first: a large title, then rows, a grid or one chart. Each tab has its own job, and its title has the same class, in the same place, as the first tab's title. A month or date with arrows beside it is short (Dec 2026) or on a line of its own: words never run on under an arrow. A day still to come in a week or a calendar is disabled, never a button that does nothing.
- Two small controls side by side (icons in a header, chips by a field) have 44 points from the middle of one to the middle of the next.

SHORT MESSAGES (toasts)
Say what happened, in the form published apps use. The thing first, then what happened to it.
- Deleted: "Milk deleted", with Undo. Off a list but still there: "Milk removed from your list".
- Saved or made: "Goal saved", "Entry updated", "Water added". Never "Saved" alone, never "successfully".
- Put somewhere: "Milk added to Groceries", "Moved to Friday". Several: "12 things added".
- Set: "Reminder set for 08:00". Switch: "Sound off".
- Couldn't: "Couldn't open that photo. Try another one". No "oops", no "we", no blame.
- Something needed first: "Enter a name", "Select a day", "Weight must be between 20 and 400 kg".
- Full: "Can't add more than 6 goals. Delete one first". There already: "Milk is already on your list".
- A goal: "You reached your goal: 8 glasses", "12 days in a row". The number is the praise: no "Well done", no exclamation mark.
- Say nothing at all when the screen already shows the change.

WORDS ON A SCREEN
Say what it is and what a tap does.
- A sentence has 25 words at most. If it has more, split it.
- A button says what happens: "Add goal", "Delete 12 days". Never "OK", "Yes" or "Submit".
- An empty page says what will be here and gives the one button that starts it.
- "for example" and "that is", never "e.g." or "i.e."; "tap", never "click". The words and spelling of the place they live in.
- No advertising words (seamless, effortless, unlock, supercharge) and no praise with nothing in it ("Nice work"): give the number.`;

const OWN = `ITS OWN APP, NOT THE USUAL ONE
- What makes this app nobody else's is its shape, its colour, its letters and its words, never decoration. The usual generated app is a title, a card with a big number, two stat tiles, a wide button and four tabs. If yours reads like that, choose another shape.
- Fix these five before you write, from the subject and the look, and put them in the opening note's STYLE line in a few words: the ground (light, tinted, dark, or one strong colour); what stands on top (figure, ring, photo, grid, card, title); how people move (no bar, a bar of three, a segmented control at the top); what the main action is (a wide button, a round +, tapping the thing itself); and the rows (hairlines, cards, a grid, a timeline).
- The words are this person's: their names for things, their places, their amounts. The name is one to three plain words that say what it is.
- A bar along the bottom reaches the left, right and bottom edges; only the kit's float version stands free. The page has no border or corners of its own. A button in a header is plain text or a round icon, never words in a box.
- Adding is quick: tap one of the usual ones, or one line and Add. Ask only what is needed; the rest later, and optional.`;

const PLAY = `A GAME, IF IT IS ONE
- A game fills the screen: the board or the field as wide as the phone, one large score, a way to pause, and nothing else. No title page, no rules box and no scene behind it: it starts to play at the first touch, and the first move is plain from the thing itself.
- The score, the pause and every button keep var(--side) from the edges of the phone, whatever the field does. Pieces are never the colour of the ground, white ones on a pale ground least of all. A count reads right: "1 point", "2 points".
- It is made of simple flat shapes in three to five colours on one plain ground, or of the objects in the list under PICTURES. Never drawn characters or places.
- It runs at 60 frames a second on a canvas scaled for the phone's pixels, or in plain elements where nothing flies. What is dragged follows the finger exactly. A hit, a catch or a match answers within 100ms (a small burst, a short squash). After losing, one tap starts again in under a second. The best score is kept.
- It gets harder in small steps, it can always be won or carried on, and the first round lasts at least half a minute for somebody who has never played.`;

/** A section of the rules by the start of its heading, and what stands in its place (null: nothing). */
const SECTIONS: [heading: string, to: string | null][] = [
  ['THE LOOK: IT MUST BE ITS OWN APP', LOOK],
  ['STRUCTURE: ', STRUCTURE],
  ['THE FIRST OPEN: IT MUST LOOK FINISHED', FIRST],
  ['NEVER THE DEFAULT APP', OWN],
  ['ITS OWN PICTURES, NOTHING BORROWED', PICTURES],
  ['MOVE OFF THE FIRST PICK', null],
  ['THE DRAWING IS THE PRODUCT', PLAY],
];
/** Lines elsewhere that asked for a drawing: how each begins, and what stands there instead (null: nothing). */
const LINES: [at: string, to: string | null][] = [
  ['  - Art direction: Aesop.', null],
  ['- Life in a drawing: one part of the main drawing may carry', null],
  ['- When a drawn character, animal, creature or scene is at the heart', null],
  ['WORLD: who uses it', 'SHAPE: the one shape chosen for the first screen, by its name (ring), and the app it is learned from'],
  ['DRAW: one sentence that fixes', null],
  ['DEFAULT: the first, average pick', null],
  ['STYLE: the five choices from NEVER THE DEFAULT APP', 'STYLE: the five choices from ITS OWN APP (ground, top, moving around, main action, rows)'],
  ["- What is yours: the kit is the frame and the moves; the app is yours.", "- What is yours: the kit is the frame and the moves; the app is yours. The big thing on its first screen, its layout and order, its own kinds of rows and cards, its words: write your own CSS for those, under a class prefix of your own (two or three letters and a dash, gp- for a gift planner), with the kit's variables. Never restyle the kit's parts beyond placing them, and never build your own sheet, toast, tab bar, chip, segmented control, switch, list row, screen change or settings list: use the kit's."],
  ['  - Water (Waterllama, WaterMinder)', "  - Water (WaterMinder): the day's total very large, the level of the whole screen rising with it as one flat colour, quick-add buttons for the usual cup sizes."],
  ['  - Focus timers (Forest, Flora)', '  - Focus timers (Forest): one big time in a plain dial they turn, one Start button, what it is for under it, today in one line.'],
  ['  - Countdowns (Dreamdays, Countdown)', '  - Countdowns (Dreamdays): the next event across the top on their own photo or one flat colour, the days left huge, the others as rows.'],
];
/** Words inside lines that stay. */
const WORDS: [from: string, to: string][] = [
  // the first step: the looks and the questions
  ['- Four complete directions that are truly different from each other, each one a concept from the world of the subject, not four shades of the same thing.', '- Four complete directions that are truly different from each other: a ground, a main colour, letters and a mood, not four shades of the same thing. The app has no drawn scene in any of them, so a look never promises a picture, a place or a material ("Sunlit shelf").'],
  ["all four looks are drawn from that theme's own colours and materials, in different ideas,", "all four looks take that theme's own colours, in different ideas,"],
  ['and two or three original drawn characters in the same spirit.', 'and two or three plain players told apart by colour.'],
  // the steps that write
  ['are built, and draw that world (for glutes: the moves, the muscles and the kit).', 'are built (for glutes: the moves, the muscles and the kit).'],
  ['each move with a drawing, sets, reps', 'each move with its sets, reps'],
  [': a cat focus timer is one drawn scene and one big timer.', ': a cat focus timer is one big timer and the cat from the list under PICTURES.'],
  ['until they add one, an original drawn character in the same spirit stands in, named for what it is ("Your player").', 'until they add one, a plain round piece in the main colour stands in, named for what it is ("Your player").'],
  ['rain, snow or storm: draw your own icon for each.', 'rain, snow or storm: show the object sun, sun-cloud, cloud, fog, rain-cloud, rain-cloud, snow-cloud or storm-cloud for each.'],
  // the short list of what is measured (trim.ts)
  ['its scene and signature thing, its own kinds of rows, cards and entries', 'the big thing on its first screen, its own kinds of rows, cards and entries'],
  ['(its scene, its signature thing, its own kinds of rows and cards)', '(the big thing on its first screen, its own kinds of rows and cards)'],
  ['its icons and the signature illustration, exactly as it should look in use', 'and its icons, exactly as it looks when it is first opened, before anything is saved'],
  ['this is the moment they first see their app.', 'this is the moment they first see their app. Excellent means calm, exact and finished, at the level of the App Store\'s leaders, never louder.'],
  ['An empty list inside the app has a small drawing, one sentence and one button', 'An empty list inside the app has one sentence and one button, with no picture'],
  ['ui-empty (a drawing, a ui-title3, a ui-subhead and a button)', 'ui-empty (a ui-title3, a ui-subhead and a button)'],
  ['Only your drawings use colours of their own from the look.', 'Only colours that mean something (a person, a kind) may be your own.'],
  ["Draw your own icons, in the same line style, only for this app's own things.", 'Never draw an icon of your own.'],
  ['a stamp or a drawn flourish in between, confetti or a mascot only for a playful one', 'the number rolling to its place in between, confetti only for a playful one'],
  ['its variables are the tokens (your drawings may add a few colours of their own from the look, as variables under your prefix) and its parts are right as they are. What the rules say about the look, the drawings, the depth and the words is all yours to do.', 'its variables are the tokens and its parts are right as they are. What the rules say about the look, the depth and the words is all yours to do.'],
  ['mascots, bright colour, bounce and celebration are right there', 'bright colour, one large object from the list under PICTURES, bounce and celebration are right there'],
  ['never filler. The first screen has a picture of 64 points or more, and an empty part has a small drawing by its words.', 'never filler and never a picture you drew.'],
  ['and never cross the details of a drawing', 'and never cross a picture'],
  ['a gradient hero with nothing drawn on it', 'a gradient behind the first part'],
];

const HEADING = /^[A-Z][A-Z0-9 ,:'’&()-]{7,}$/;

/** The rules at the calm level. A system prompt that holds none of these comes back as it was. */
export function calmRules(words: string): string {
  const out: string[] = [];
  let skip = false;
  for (const line of words.split('\n')) {
    if (HEADING.test(line)) {
      const s = SECTIONS.find(([h]) => line.startsWith(h));
      skip = !!s;
      if (s) {
        if (s[1]) out.push(s[1], '');
        continue;
      }
    }
    if (skip) continue;
    const l = LINES.find(([at]) => line.startsWith(at));
    if (l) {
      if (l[1] !== null) out.push(l[1]);
      continue;
    }
    out.push(WORDS.reduce((t, [from, to]) => t.replace(from, () => to), line));
  }
  return out.join('\n');
}
/** For the test: what is looked for and not found in these words. */
export const calmMisses = (words: string): string[] => {
  const all = words.split('\n');
  return [...SECTIONS.filter(([h]) => all.filter((l) => HEADING.test(l) && l.startsWith(h)).length !== 1).map(([h]) => h), ...LINES.filter(([at]) => !all.some((l) => l.startsWith(at))).map(([at]) => at), ...WORDS.filter(([from]) => !words.includes(from)).map(([from]) => from)];
};
/** What the person's last apps opened with, for a phone that says so. Only names from the table: it comes from outside. */
export const lately = (v: unknown): string => {
  const ids = Array.isArray(v) ? [...new Set(v.filter((x): x is string => typeof x === 'string' && SHAPES.some((s) => s.id === x)))].slice(0, 3) : [];
  return ids.length ? `SHAPES USED LATELY\n${ids.join(', ')}` : '';
};
