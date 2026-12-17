# Faults Julian and testers have reported, and what now catches each

Every fault reported becomes a check that fails the build, never only a written rule. Add a line here each time.

| Reported | Fault | Caught by |
|---|---|---|
| 13 Dec | A toast left showing over the tab bar | tests/apps.py: a hidden toast lets taps through (npm run check guards `pointer-events`) |
| 13 Dec | White lines at a sheet's top corners | tests/run.py (sheet floats 8 points in) |
| 14 Dec | The tab bar swallowed every tap in budget, weight and planner | tests/apps.py: every tab is tapped and must change something |
| 14 Dec | A bottom bar as a rectangle with gaps at its sides; outlined "Done" boxes | src/lib/lint.ts (`bar_gaps`, `boxed_words`) on AI-written apps |
| 14 Dec | Text placed on a ring's edge, a drawing in the ring | src/lib/lint.ts (`ring_crowd`, `ring_drawing`) |
| 14 Dec | A growing breathing circle covering the words above and below | src/lib/lint.ts (`grow_overlap`, `text_overlap`) |
| 14 Dec | "..." at the end of a library description | src/lib/make.ts `shortOf` (cases in npm run check) |
| 14 Dec | A white library preview after an app was reset | Home.tsx keeps the smallest saved values (no script-less fallback) |
| 15 Dec | Focus: after Give up, "Change tag" did nothing until Done (a sheet opened behind another) | kit.js stacks a new sheet on top; tests/apps.py taps every control two levels deep |
| 15 Dec | Books: a cover's title ran off both edges | books.html sizes the title by its longest line; tests/apps.py fails words that run out of their box |
| 15 Dec | Every app had the same bottom bar | Each hand-made app follows its leader's navigation (quit and focus have none, books floats) |
| 15 Dec | Quit's sky square at the top and round at the bottom; flashcards' band the same | Both square; tests/apps.py and the AI apps' look check (lint.ts `mixed_corners`) fail a box whose corners do not match |
| 15 Dec | Focus gave a little when dragged | The kit trims bottom padding so a page fits (`snug` in kit.js); tests/apps.py and lint.ts (`tiny_scroll`) fail a page that scrolls under 60 points |
| 15 Dec | The bar above every app bland, and two flat bars once scrolled | ToolHost: the app's real top colour reported by the frame, raised buttons, a line only when scrolled and the app has no bar of its own |
| 15 Dec | Settings pages bland | The kit dresses every #set screen: a card with the app's icon, coloured tiles on rows, lists with depth |
| 15 Dec | Opening an app jumped it to the top of the library for a frame first | Home.tsx writes last-open only after the app has opened |
| 15 Dec | Run: Pause sometimes ignored taps | running.html only rebuilds a button when what it shows changes |
| 15 Dec | Run: an ended run was not saved | End always opens the save sheet after 3 seconds |
| 15 Dec | Delete everything went at the first tap | kit `data-confirm` asks in a sheet first, in every app |
| 15 Dec | Settings icons off centre | kit tile padding; tests/apps.py fails an icon more than 1.5 points off centre in its shape |
| 15 Dec | Every app's settings looked the same | kit `data-setlook` (band, soft, mono, cards) in each app's own colour; Everything's own uses the phone's coloured tiles |
| 15 Dec, 17:31 | The bar above every app left empty space beside its buttons and changed colour over the app's colour | The home bar floats as glass over the app (0.43); `tests/apps.py` fails anything of a ready-made app under it (HOSTED), `lint.ts` asks AI apps to leave room (`host_room`, `host_corner`) |
| 15 Dec, 17:31 | Too much empty space (the double bar when scrolled in quit, a near-empty library with one app) | `tests/apps.py` EMPTY on every screen it reaches, inside Everything too; `tests/run.py` checks the library (EMPTY_JS) |
| 15 Dec, 17:31 | Home looked like a recording button | Home is Everything's E with its coral dot; the walk checks it |
| 15 Dec, 21:30 | Words too near the screen's side (planner times at 9 points) | `tests/apps.py` EDGE: words nearer than 12 points to either side fail, unless in a strip that scrolls sideways |
| 15 Dec, 21:30 | Taps beside the hold menu's buttons did nothing | Only the round buttons catch taps (`.h-hold-acts` lets taps through) |
| 15 Dec, 21:45 | A white line at the corners of the phone frame on a computer | The frame has no border and clips to its rounded shape; `tests/run.py` checks both at 1200 by 900 |
| 16 Dec, 12:30 | A long topic name pushed the revision app's start button half off its card (a grid list grew to fit unbroken words) | `tests/apps.py` OFF: a button or field running past the side of the screen fails, unless in a strip that scrolls sideways; grid lists use `minmax(0, 1fr)` |
| 16 Dec, 13:50 | A band of empty strip under the home bar's buttons, and a big gap between the strip and the app | The app starts right under the strip (the 0.45 room above Everything's screens no longer pushes it down); `tests/run.py` measures the gap |
| 16 Dec, 13:54 | Toasts had to be waited out | Every toast can be swiped away (kit and Everything's own) |
| 16 Dec, 13:57 | Empty space at the end of a page once scrolled (split, shopping, chores) | `tests/apps.py` EMPTY: scrolled to the end, at most the room a floating button needs, or 72 points |
| 16 Dec, 13:55 | Interval timer parts could not be renamed, removed or set to any time | Steps you name, add, remove, drag and time freely, or say in your own words |
| 16 Dec, 15:40 | A general wish for a ready-made app was asked about its parts twice (the parts question, then "What kind of golfer are you?" with the same parts as options), and four questions in all | After the parts question the journey shows at most the AI's first two questions; the ask step is told to write exactly two (what gets in the way, then an extra none of its parts has) |
| 16 Dec, 15:40 | While a ready-made app was made, "It already does all of this" listed parts that were switched off, or the AI's list of what the leaders do | The list is what the app always does (`MODEL_HAS`), the parts that are on, then "Adding:" for each extra picked |
| 16 Dec, 16:20 | Found by the check: the planner's weekend days and the water app after a third drink scrolled by only 22 and 9 points | The planner lost its second "Add a task" button (the floating + already does it); water's glass gives up the few points instead |
| 16 Dec, 16:20 | The check itself: a toast counted as part of the page, so the space above it was called empty; a toast's Undo was named by a path that also matched another button | `tests/apps.py` ignores toasts when it measures empty space, and anchors every control's path at the page |
| 16 Dec, 17:33 | A friend's test: copying an app, the build asked what to add with only Skip to say "nothing", and Skip feels like missing out | Every build question has its own words for no answer (Keep it as it is, I'm new to this, Just the basics, Not sure yet); `tests/run.py` fails a question with Skip or without that choice |
| 16 Dec, 17:33 | The same: "Free to use" offered as an extra for a Cal AI copy | The ask step is told never to offer what every app already is, and `readBrief` drops such options (cases in npm run check) |
| 16 Dec, 17:33 | The same: someone who has never tracked anything could not answer "What gets in the way?" | That question offers "I'm new to this"; the AI is told what such an answer means |
| 16 Dec, 17:33 | The same: no little tutorial in the apps | First-time tips (lib/tour.ts, tour-run.js) in every app; `tests/run.py` (first_tips) checks they show, sit on screen beside a ringed control with the rest blurred, show once, close and come back from Customise; npm run check checks every ready-made tip points at something its page has |
| 16 Dec, 17:33 | The same: Cal AI starts by building your plan; ours did not | The calorie app's first open is "Let's build your plan" (calories.html `#ob`) |
| 16 Dec, 20:28 | Julian's video of five "AI slop" skills: AI-made apps use borrowed parts (gradient heroes, glows, gradient text, pulsing dots, emoji, greetings, exclamation marks, sales words, labels in capitals, empty states of grey words, no pictures) | src/lib/lint.ts measures eleven of them on every app the AI writes and fixes them as one edit before it opens (`gradient_text`, `glow`, `pulse_dot`, `loop_text`, `gradient_hero`, `no_picture`, `bare_empty`, `shouty`, `greeting`, `hype`, `caps_labels`); `tests/lint.py` checks each is found on a page made of them (tests/lint/slop.html) and none on ten hand-made apps |
| 16 Dec, 20:28 | The same: a still first screen is where people give up | Each hand-made app's main drawing has one small living movement (kit.css: ui-sway, ui-bob, ui-twinkle, ui-breathe, ui-heave, ui-blink, ui-orbit, ui-wave); `npm run check` fails if one of those fourteen apps loses its moving drawing |
| 16 Dec, 20:28 | The same: our own hand-made apps had exclamation marks (flashcards, countdown), a "Welcome" label (flashcards) and labels in capitals (meals) | Fixed; `npm run check` fails a ready-made app whose words end in an exclamation mark |
| 16 Dec, 23:40 | Julian's Christmas app: a second settings button beside the strip's gear | Kit apps: the kit hides a top Settings button under the strip and reports it as the gear's target; other AI apps: the STRIP shim in make.ts does the same; the tap check (src/lib/walk.ts, `walk_gear`) fails a settings button left showing; `tests/lint.py` checks it on tests/lint/taps.html |
| 17 Dec, 10:00 | The same app: switching Gifts and Plans swapped the whole screen with no movement | Kit `UI.show` fades a screen in, `ui-seg[data-panes]` and `UI.panes` slide panes; the tap check (`walk_snap`) fails a tap that swaps what fills the screen with no movement |
| 17 Dec, 10:00 | The same app: the "All" chip cut off at its left and top, "Still to buy" squashed into a circle on three lines | Kit chips never shrink (`flex: none`, `nowrap`) and `ui-chips scroll` runs edge to edge; every AI app is now written on the kit; the tap check (`walk_wrap`, `walk_clip`) fails labels on two or more lines and controls cut off by their box |
| 17 Dec, 10:00 | Found while building the tap check: the kit's fading backdrop swallowed the next tap, and a sheet opened again quickly vanished | `.ui-backdrop:not(.is-open)` lets taps through; closeSheet leaves a sheet that was opened again alone; `tests/apps.py` taps every control two levels deep |
| 17 Dec, 12:30 | Kit test builds: an AI app that never called UI.show at start could not go back from a pushed screen, and its toasts covered the tab bar | The kit takes the screen showing in the markup as the first one (`seed` in kit.js); `tests/lint.py` checks back and the toast on tests/lint/stack.html |
| 17 Dec, 12:30 | Kit test builds: a calendar handed text where it expected a Date threw, so History never opened | The kit's calendar, week and line take a Date, text or a time; the AI is told days are always YYYY-MM-DD text; the tap check (`walk_error`) fails a tap that throws, and now reaches controls under a toast |
| 17 Dec, 12:30 | Kit test builds: "days to go" written across a drawn mug; a title that started at the very edge of the screen | src/lib/lint.ts `text_on_drawing` and `edge_text`; `tests/lint.py` checks both on tests/lint/slop.html and that no hand-made app is caught |
