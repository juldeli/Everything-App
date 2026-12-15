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
