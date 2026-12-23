# The bots, round by round

Written by `python3 tests/bots.py --table`: do not edit. These are flags as the bots raised them, before anybody has looked: one that did not come back is most likely this machine or the bots themselves. A flag counts once for each screen and thing it is about, however many bots met it. The seeds are the same in every round.

| | Round 1 |
|---|---:|
| When (GMT) | 23 December 2026, 03:55 |
| Bots | 80 |
| Steps | 1111 |
| **Flags, all** | 12 |
| of them, came back when played again | 1 |
| entries lost | 0 |
| stuck screen | 0 |
| app stopped answering | 0 |
| blank screen | 1 |
| blank for a moment | 2 |
| half drawn | 0 |
| sheet will not close | 0 |
| sheet not closed by its handle | 0 |
| tap does nothing | 0 |
| first tap ignored | 2 |
| tap answered late | 6 |
| scroll sticks | 0 |
| jumps by itself | 0 |
| scrolls by itself | 0 |
| opened twice | 0 |
| words covered or cut | 1 |
| page error | 0 |

| Screen | Round 1 |
|---|---:|
| app books | 1 |
| app chores | 1 |
| app habits | 4 |
| app revision | 1 |
| app shopping | 1 |
| first | 1 |
| my mini apps | 1 |
| the wait | 1 |
| you | 1 |

## Round 1: each fault

Bring one back: `python3 tests/bots.py --seed=N --steps=...`

| Kind | Screen | What | Bots | Shortest steps |
|---|---|---|---|---|
| blank screen | first | on the screen {'words': 0, 'pics': 0}, in the app None, for a second | 178 | did not come back |
| blank for a moment | my mini apps | nothing on the screen for 279 ms, 15.8 s into the film | 154 | not played again |
| blank for a moment | the wait | nothing on the screen for 479 ms, 36.2 s into the film | 145 | not played again |
| first tap ignored | app books: Your shelf | "Read" did nothing on the first tap and answered the second (change Reading Want to read Read Stopped ) | 102 | did not come back |
| first tap ignored | app chores: Today + sheet "A child" | "frog" did nothing on the first tap and answered the second (change .ch-faces) | 106 | did not come back |
| tap answered late | app habits + sheet "Daily reminder": Today | "Daily reminder" was answered 812 ms after the tap (change) | 112 | `--seed=112 --steps=3,4` |
| tap answered late | app habits + sheet "Habits": Start your first habit | "Settings" was answered 583 ms after the tap (change) | 156 | did not come back |
| tap answered late | app habits + sheet "Habits": Start your first habit | "Remove this app" was answered 643 ms after the tap (change) | 156 | did not come back |
| tap answered late | app habits + sheet "Habits": Today | "Settings" was answered 729 ms after the tap (change) | 112 | did not come back |
| tap answered late | app revision + sheet "Customise": Today | "Customise" was answered 621 ms after the tap (change) | 121 | did not come back |
| tap answered late | app shopping + sheet "Customise": In season in December | "Customise" was answered 840 ms after the tap (asks depth) | 124 | did not come back |
| words covered or cut | you: You + sheet "On your home screen" | Two "Install app" and "Add to Home screen" overlap. Like things sit apart, on the spacing scale (8, 12, 16 or 24 points). | 141, 173 | did not come back |

## Frames, apart from the faults

Late: more than 1/60 of a second after the one before. The last column is the same bots on a still screen: only what is well above it means anything, and only in Chrome.

| Engine | Screen | Frames | Late | Later than 1/20 | Longest | Late on a still screen | Longest the page itself was busy |
|---|---|---:|---:|---:|---:|---:|---:|
| chromium | app brief | 183 | 78% | 117 | 1083 ms | 64% | 648 ms |
| chromium | app chores | 853 | 13% | 21 | 217 ms | 16% | 159 ms |
| chromium | app countdown | 576 | 9% | 13 | 117 ms | 11% | 137 ms |
| chromium | app flashcards | 739 | 13% | 37 | 183 ms | 6% | 136 ms |
| chromium | app habits | 457 | 49% | 153 | 2017 ms | 52% | 1994 ms |
| chromium | app meals | 720 | 28% | 81 | 600 ms | 29% | 621 ms |
| chromium | app meditate | 108 | 28% | 8 | 350 ms | 89% | 103 ms |
| chromium | app planner | 433 | 38% | 40 | 217 ms | 2% | 302 ms |
| chromium | app revision | 442 | 26% | 71 | 450 ms | 0% | 459 ms |
| chromium | app shopping | 134 | 96% | 117 | 1017 ms | 64% | 971 ms |
| chromium | app split | 653 | 19% | 62 | 600 ms | 48% | 589 ms |
| chromium | app water | 36 | 33% | 6 | 233 ms | 45% | 198 ms |
| chromium | first | 456 | 9% | 17 | 250 ms | 0% | 261 ms |
| chromium | library | 2092 | 52% | 413 | 700 ms | 30% | 436 ms |
| chromium | made app | 1422 | 34% | 219 | 1567 ms | 46% | 1447 ms |
| chromium | make | 1487 | 28% | 119 | 600 ms | 57% | 537 ms |
| chromium | mine | 195 | 4% | 5 | 117 ms | 11% | 119 ms |
| chromium | page rules | 236 | 11% | 8 | 250 ms | 50% | 270 ms |
| chromium | page terms | 559 | 7% | 19 | 217 ms | 33% | 151 ms |
| chromium | pay | 164 | 2% | 2 | 83 ms | 0% | 94 ms |
| chromium | ready | 582 | 12% | 27 | 467 ms | 16% | 358 ms |
| chromium | safe | 81 | 5% | 2 | 233 ms | 11% | 134 ms |
| chromium | start | 3308 | 23% | 193 | 817 ms | 23% | 790 ms |
| chromium | you | 1325 | 10% | 60 | 583 ms | 17% | 436 ms |
| webkit | app baby | 997 | 4% | 4 | 128 ms | 0% | not known |
| webkit | app books | 300 | 13% | 21 | 647 ms | 2% | not known |
| webkit | app budget | 286 | 47% | 94 | 853 ms | 13% | not known |
| webkit | app calories | 608 | 10% | 46 | 382 ms | 0% | not known |
| webkit | app countdown | 392 | 62% | 83 | 1829 ms | 38% | not known |
| webkit | app fasting | 497 | 27% | 85 | 690 ms | 0% | not known |
| webkit | app focus | 489 | 35% | 100 | 1401 ms | 30% | not known |
| webkit | app golf | 136 | 51% | 43 | 578 ms | 17% | not known |
| webkit | app intervals | 757 | 14% | 61 | 696 ms | 2% | not known |
| webkit | app journal | 572 | 26% | 82 | 794 ms | 3% | not known |
| webkit | app meals | 531 | 14% | 32 | 572 ms | 100% | not known |
| webkit | app meditate | 229 | 29% | 60 | 2561 ms | 2% | not known |
| webkit | app periods | 271 | 30% | 55 | 1356 ms | 10% | not known |
| webkit | app planner | 383 | 26% | 54 | 588 ms | 36% | not known |
| webkit | app pregnancy | 260 | 64% | 96 | 743 ms | 17% | not known |
| webkit | app quit | 295 | 93% | 109 | 982 ms | 40% | not known |
| webkit | app running | 461 | 16% | 38 | 608 ms | 4% | not known |
| webkit | app savings | 110 | 70% | 49 | 1746 ms | 70% | not known |
| webkit | app shopping | 30 | 80% | 18 | 634 ms | 100% | not known |
| webkit | app skincare | 786 | 15% | 28 | 610 ms | 0% | not known |
| webkit | app sleep | 642 | 50% | 104 | 862 ms | 56% | not known |
| webkit | app subs | 213 | 37% | 55 | 1078 ms | 0% | not known |
| webkit | app todo | 486 | 21% | 72 | 594 ms | 0% | not known |
| webkit | app weight | 371 | 29% | 98 | 879 ms | 0% | not known |
| webkit | app workouts | 98 | 24% | 21 | 486 ms | 6% | not known |
| webkit | first | 447 | 3% | 14 | 243 ms | 3% | not known |
| webkit | library | 1288 | 46% | 435 | 2096 ms | 36% | not known |
| webkit | made app | 805 | 54% | 265 | 1446 ms | 56% | not known |
| webkit | make | 1975 | 38% | 137 | 1052 ms | 45% | not known |
| webkit | mine | 267 | 8% | 8 | 348 ms | 8% | not known |
| webkit | pay | 387 | 16% | 38 | 942 ms | 0% | not known |
| webkit | ready | 343 | 9% | 22 | 869 ms | 24% | not known |
| webkit | safe | 190 | 2% | 0 | 50 ms | 6% | not known |
| webkit | start | 2940 | 31% | 288 | 1375 ms | 26% | not known |
| webkit | you | 907 | 19% | 121 | 942 ms | 43% | not known |
