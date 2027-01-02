# Every move: how often it is seen and how long it takes

Written by `node scripts/moves-list.mjs` from the code itself (Next round 71, 29 December 2026); never by hand. `npm run check` fails when a move that is seen many times
a day takes longer than 0.3 seconds, or a sheet or a screen longer than half a second, with no reason in that file. "There by" is when it has gone 95 hundredths of its
way: a spring's last hundredths are not seen. 567 in the styles, 66 started by a script.

## Many times a day

**src/change.css** (a sheet)

| What | Its | Takes, ms | There by | Longer because |
|---|---|---|---|---|
| `html[data-room] .app .k-sheet-wrap` | bottom | 200 | 110 |  |

**src/customise.css** (a sheet)

| What | Its | Takes, ms | There by | Longer because |
|---|---|---|---|---|
| `.cu-sheet` | transform | 420 | 203 |  |
| `.cu.is-lift .cu-sheet` | transform | 250 | 138 |  |

**src/lib2.css** (the library, opening and closing an app)

| What | Its | Takes, ms | There by | Longer because |
|---|---|---|---|---|
| `.h-lib2.lb > .lb-veil` | opacity | 200 | 190 |  |
| `.lb-page.is-up` | opacity | 220 | 181 |  |
| `.app .lb-card` | transform | 200 | 94 |  |
| `.h-look-pic` | transform | 200 | 94 |  |
| `.lb.v3 .h-brand, .lb.v3 .h-top button` | color | 200 | 190 |  |

**src/moves.css** (the library, opening and closing an app)

| What | Its | Takes, ms | There by | Longer because |
|---|---|---|---|---|
| `html[data-vt='look']::view-transition-old(root)` | vt-stay | 240 | 228 |  |
| `html[data-vt='look']::view-transition-new(root)` | vt-seen | 240 | 198 |  |
| `.h-peek-frame.is-shown` | opacity | 220 | 181 |  |

**src/styles.css** (a sheet)

| What | Its | Takes, ms | There by | Longer because |
|---|---|---|---|---|
| `.k-sheet-wrap::before` | opacity | 280 | 266 |  |
| `.k-sheet` | transform | 420 | 203 |  |
| `.k-sheet-wrap.is-top .k-sheet` | opacity | 80 | 66 |  |
| `.k-sheet-wrap.is-top .k-sheet > *` | opacity, transform | 260 | 132 |  |
| `.k-sheet-wrap.is-top.is-out .k-sheet` | opacity | 120 | 99 |  |
| `.k-sheet-wrap.is-top.is-out .k-sheet > *` | opacity | 70 | 58 |  |
| `html[data-native] .app .k-sheet-wrap` | padding-bottom | 250 | 138 |  |

**kit/v1/kit.css** (a screen; every mini app; a sheet)

| What | Its | Takes, ms | There by | Longer because |
|---|---|---|---|---|
| `.ui-screen` | transform, filter | 420 | 203 |  |
| `.ui-nav::after` | opacity | 160 | 152 |  |
| `.ui-nav-title` | opacity, transform | 160 | 152 |  |
| `.ui-navbtn` | opacity | 160 | 152 |  |
| `.ui-nav.float` | opacity | 160 | 152 |  |
| `.ui-roundbtn` | transform, opacity | 160 | 152 |  |
| `.ui-row` | background | 160 | 152 |  |
| `.ui-ghost` | scale, transform | 160 | 82 |  |
| `.ui-pulls > i::after` | transform | 160 | 82 |  |
| `.ui-swipe-row` | transform | 240 | 123 |  |
| `button.ui-card` | transform | 160 | 82 |  |
| `.ui-btn` | transform, opacity | 160 | 152 |  |
| `.ui-iconbtn` | transform, opacity | 160 | 152 |  |
| `.ui-seg button` | color | 160 | 152 |  |
| `.ui-switch` | background | 240 | 123 |  |
| `.ui-switch::after` | left, right | 340 | 247 |  |
| `.ui-switch[aria-checked="true"]::after` | left, right | 340 | 247 |  |
| `.ui-chip` | background, color, transform | 160 | 152 |  |
| `.ui-chip.on` | transform | 160 | 82 |  |
| `.ui-input` | box-shadow | 160 | 152 |  |
| `.ui-progress > i` | width | 240 | 123 |  |
| `.ui-ring .bar` | stroke-dashoffset | 560 | 287 |  |
| `.ui-backdrop` | opacity | 420 | 203 |  |
| `.ui-sheet` | transform | 420 | 203 |  |
| `.ui-toast` | transform, opacity, bottom | 420 | 228 |  |
| `.ui-tabbar.float .ui-tab` | background, color | 160 | 152 |  |
| `.ui-tabadd` | transform, translate | 420 | 203 |  |
| `.ui-cal-d span` | background, color, transform | 160 | 152 |  |
| `.ui-wring` | transform | 160 | 82 |  |
| `.ui-wring .b` | stroke-dashoffset | 520 | 267 |  |
| `.ui-dots .new i` | ui-pop | 614 | 284 |  |
| `.ui-grow` | grid-template-rows | 350 | 182 |  |
| `[aria-expanded="false"] + .ui-grow > *` | visibility | - | - |  |
| `.ui-fold > svg:last-child:not(:first-child)` | transform | 350 | 182 |  |
| `.ui-fab` | transform, translate | 420 | 203 |  |
| `.ui-opt` | transform | 160 | 82 |  |
| `.ui-face-card` | transform | 520 | 252 |  |
| `.ui-face .tint` | opacity | 80 | 76 |  |
| `.ui-tally b` | transform | 160 | 82 |  |
| `.ui-choice` | background, box-shadow, transform | 160 | 152 |  |
| `.ui-tile` | transform, opacity, box-shadow, background | 240 | 228 |  |
| `.ui-tile.miss` | ui-shake | 1000 | 843 | a wrong answer: the usual shake (animate.css), seen when something is not right |
| `.ui-shake` | ui-shake | 1000 | 843 | a wrong answer: the usual shake (animate.css), seen when something is not right |
| `.ui-rise` | ui-rise | 424 | 303 |  |
| `.ui-screen.ui-enter` | ui-tab-in | 240 | 144 |  |
| `.ui-screen.ui-leaving.ui-out` | ui-tab-out | 240 | 144 |  |
| `.ui-pane.from-r` | ui-pane-r | 680 | 459 |  |
| `.ui-pane.from-l` | ui-pane-l | 680 | 459 |  |
| `.ui-seg-thumb` | left, right | 340 | 247 |  |
| `.ui-seg-thumb.to-l` | left, right | 340 | 247 |  |
| `.ui-tabbar.float.has-thumb .ui-tab` | color | 160 | 152 |  |
| `.ui-seg button:active` | transform | 60 | 43 |  |
| `.ui-chip.on.is-new, .ui-tick.on.is-new` | ui-pop | 614 | 284 |  |
| `.ui-rolled-up` | ui-roll-up | 424 | 303 |  |
| `.ui-rolled-down` | ui-roll-down | 424 | 303 |  |
| `.ui-switch` | background-color | 220 | 159 |  |
| `.ui-bub` | opacity | 160 | 152 |  |
| `.ui-bub b` | ui-bub-in | 424 | 303 |  |
| `[data-hold]::before` | transform | 260 | 122 |  |
| `[data-hold].is-held::before` | transform | 900 | 855 | held on purpose, so that nothing is deleted by a slip; let go of, it drains in 0.26 seconds |
| `.ui-unveil` | ui-unveil | 620 | 463 | a picture that took seconds to find is uncovered; it can be seen and tapped from the start |
| `.ui-row-value, .ui-figure b` | color | 200 | 145 |  |
| `button:not(:disabled):active svg.ui-i` | transform | 80 | 58 |  |
| `.ui-tick` | background | 160 | 152 |  |

**kit/models/baby.html** (baby)

| What | Its | Takes, ms | There by | Longer because |
|---|---|---|---|---|
| `.bb-tile .live i::after` | bb-live (goes on) | - | - |  |
| `.bb-tile .live.new` | ui-fade | 424 | 303 |  |

**kit/models/books.html** (books)

| What | Its | Takes, ms | There by | Longer because |
|---|---|---|---|---|
| `.bk-goal .bar i` | width | 560 | 287 |  |
| `.bk-pbig .bar i` | width | 520 | 267 |  |
| `.bk-dg .bar i` | width | 520 | 267 |  |
| `.bk-one .bar i` | width | 400 | 205 |  |

**kit/models/brief.html** (brief)

| What | Its | Takes, ms | There by | Longer because |
|---|---|---|---|---|
| `.mb-r > div, .mb-task .ui-grow > small` | opacity | 240 | 228 |  |
| `.mb-tick` | background, border-color, transform | 160 | 152 |  |
| `.mb-tick svg` | opacity | 160 | 152 |  |
| `.mb-task b` | color | 160 | 152 |  |
| `.mb-skel::after` | mb-shim (goes on) | - | - |  |
| `.mb-quiz .bar i` | width | 240 | 123 |  |

**kit/models/budget.html** (budget)

| What | Its | Takes, ms | There by | Longer because |
|---|---|---|---|---|
| `.bg-ghead svg.chev` | transform | 240 | 123 |  |
| `.bg-cat` | background | 160 | 152 |  |
| `.bg-cg` | background, color, transform | 160 | 152 |  |
| `.bg-tape u::after` | scale | 424 | 303 |  |
| `.wl-st i` | flex-grow | 500 | 256 |  |

**kit/models/calories.html** (calories)

| What | Its | Takes, ms | There by | Longer because |
|---|---|---|---|---|
| `.cl-streak` | transform | 160 | 82 |  |
| `.cl-heroa` | transform | 160 | 82 |  |
| `.cl-trio .ui-mini` | transform | 160 | 82 |  |
| `.cl-wbtn` | transform | 160 | 82 |  |
| `.cl-madd` | transform | 160 | 82 |  |
| `.cl-shimmer::after` | cl-sh (goes on) | - | - |  |
| `.cl-rchip` | transform | 160 | 82 |  |
| `.cl-shot .scan` | cl-scan (goes on) | - | - |  |
| `.cl-spin` | cl-spin (goes on) | - | - |  |
| `.cl-fplus` | transform | 160 | 82 |  |
| `.cl-choice` | box-shadow, transform | 160 | 152 |  |
| `.cl-stepbar i` | background | 240 | 228 |  |
| `.cl-disc` | transform | 160 | 82 |  |
| `.cl-round` | --p | 614 | 284 |  |
| `.cl-trio i::before` | width | 424 | 303 |  |

**kit/models/chores.html** (chores)

| What | Its | Takes, ms | There by | Longer because |
|---|---|---|---|---|
| `.ch-kid .av` | box-shadow | 180 | 92 |  |
| `.ch-hbar i` | width | 500 | 256 |  |
| `.ch-hbtns button` | transform | 160 | 82 |  |
| `.ch-job` | transform | 140 | 72 |  |
| `.ch-tick` | background, box-shadow, transform | 220 | 113 |  |
| `.ch-kt` | transform, background | 200 | 190 |  |

**kit/models/countdown.html** (countdown)

| What | Its | Takes, ms | There by | Longer because |
|---|---|---|---|---|
| `.cd-qtile` | transform | 160 | 82 |  |

**kit/models/fasting.html** (fasting)

| What | Its | Takes, ms | There by | Longer because |
|---|---|---|---|---|
| `.fs-dial svg` | color | 424 | 303 |  |
| `.fs-dial .bar` | stroke-dashoffset | 424 | 303 |  |
| `.fs-dial .knob` | transform | 424 | 303 |  |

**kit/models/flashcards-v1.html** (flashcards-v1)

| What | Its | Takes, ms | There by | Longer because |
|---|---|---|---|---|
| `.fc-mode` | transform | 160 | 82 |  |
| `.fc-hint` | opacity | 240 | 228 |  |

**kit/models/flashcards.html** (flashcards)

| What | Its | Takes, ms | There by | Longer because |
|---|---|---|---|---|
| `.fc-bandbtn` | transform | 160 | 82 |  |
| `.fc-herobar i` | width | 520 | 267 |  |
| `.fc-ybtn` | transform | 160 | 82 |  |
| `.fc-wbtn` | transform | 160 | 82 |  |
| `.fc-setcard` | transform | 160 | 82 |  |
| `.fc-dots i` | width, background | 240 | 228 |  |
| `.fc-mode` | transform | 160 | 82 |  |
| `.fc-progrow .bar i` | width | 520 | 267 |  |
| `.fc-ibtn` | background, transform | 160 | 152 |  |
| `.fc-line i` | width | 320 | 164 |  |
| `.fc-edge b` | transform, background, color | 160 | 152 |  |
| `.fc-hint` | opacity | 240 | 228 |  |
| `.fc-segbar i` | width | 420 | 215 |  |
| `.fc-opt` | transform, box-shadow, background | 160 | 152 |  |
| `.fc-matchhint` | opacity | 240 | 228 |  |
| `.fc-field input, .fc-field select` | border-color | 160 | 152 |  |
| `.fc-fab` | transform | 160 | 82 |  |
| `.fc-shimmer::after` | fc-sh (goes on) | - | - |  |
| `.fc-nudge` | ui-shake | 360 | 185 |  |
| `.fc-rvcounts span` | border-color | 200 | 190 |  |
| `.fc-rvcard .a` | fc-up | 424 | 303 |  |
| `.fc-rate button` | transform | 160 | 82 |  |
| `.fc-examrow` | transform | 160 | 82 |  |
| `.fc-weekcard` | transform | 160 | 82 |  |
| `.fc-librow` | transform | 160 | 82 |  |
| `.fc-libadd` | transform | 160 | 82 |  |
| `.fc-stk > span` | transform | 160 | 82 |  |
| `.fc-stk.turns > span, .fc-stk.turns:active > span` | transform | 520 | 252 |  |
| `.fc-gone` | transform | 380 | 184 |  |

**kit/models/focus.html** (focus)

| What | Its | Takes, ms | There by | Longer because |
|---|---|---|---|---|
| `.fo-dial > svg.ring .b` | stroke-dashoffset | 900 | 855 | one second of a clock that runs, so it never stands still |
| `.fo-bro.go i` | fo-breathe (goes on) | - | - |  |
| `.fo-dial > svg.ring line` | stroke | 200 | 190 |  |
| `.fo-dial > svg.ring line.b` | stroke | 200 | 190 |  |
| `.fo-dial .pl .up` | clip-path | 424 | 303 |  |
| `.fo-lens` | opacity, visibility | 200 | 190 |  |

**kit/models/golf.html** (golf)

| What | Its | Takes, ms | There by | Longer because |
|---|---|---|---|---|
| `.gf-tabbar .ui-tab.plus span.pl` | transform | 180 | 92 |  |
| `.gf-nums button` | background, color, transform | 160 | 152 |  |
| `.gf-mini button, .gf-fw button` | background, color | 160 | 152 |  |
| `.gf-hb.slide` | transform | 424 | 303 |  |
| `.gf-ap button` | background, color | 160 | 152 |  |

**kit/models/habits-v1.html** (habits-v1)

| What | Its | Takes, ms | There by | Longer because |
|---|---|---|---|---|
| `.hb-day .hb-dr` | transform | 160 | 82 |  |
| `svg.hb-r .b` | stroke-dashoffset | 520 | 267 |  |
| `.hb-tile` | transform, opacity | 240 | 228 |  |
| `.hb-ring .hb-in` | background, color, transform | 240 | 123 |  |
| `.hb-tile.pop .hb-in` | hb-pop | 420 | 215 |  |
| `.hb-quit` | transform | 160 | 82 |  |
| `.hb-icons button` | background, color, transform | 160 | 152 |  |

**kit/models/habits.html** (habits)

| What | Its | Takes, ms | There by | Longer because |
|---|---|---|---|---|
| `.hb-rbtn` | transform | 160 | 82 |  |
| `.hb-day .hb-dr` | transform | 160 | 82 |  |
| `svg.hb-r .b` | stroke-dashoffset | 520 | 267 |  |
| `.hb-card` | transform, opacity | 240 | 228 |  |
| `.hb-check` | background, color, transform | 240 | 123 |  |
| `.hb-card.pop .hb-check` | hb-pop | 614 | 284 |  |
| `.hb-quit` | transform | 160 | 82 |  |
| `.hb-popr` | transform | 160 | 82 |  |
| `.hb-bar i` | height | 520 | 267 |  |
| `.hb-hero .bar i` | width | 520 | 267 |  |
| `.hb-colors button` | transform, box-shadow | 160 | 152 |  |
| `.hb-icons button` | background, color, transform | 160 | 152 |  |
| `.hb-tr` | background, color | 240 | 228 |  |
| `.hb-tr .fill` | width | 460 | 236 |  |
| `.hb-act` | transform, background | 240 | 228 |  |
| `.hb-it.pop .hb-act` | hb-pop | 614 | 284 |  |
| `.hb-donefold svg.ui-i` | transform | 240 | 123 |  |
| `.hb-amtbar i` | width | 360 | 185 |  |
| `.hb-act` | transform, background-color, box-shadow | 424 | 303 |  |
| `.hb-w i` | background-color | 424 | 303 |  |
| `.hb-act .lv` | transform | 424 | 303 |  |
| `.hb-it.pop .hb-w i:last-child` | hb-pop | 614 | 284 |  |

**kit/models/intervals.html** (intervals)

| What | Its | Takes, ms | There by | Longer because |
|---|---|---|---|---|
| `.iv-qplay` | transform | 160 | 82 |  |
| `.iv-qtile` | transform | 160 | 82 |  |
| `.iv-wod` | transform | 160 | 82 |  |
| `.iv-cplay` | transform | 160 | 82 |  |
| `.iv-q` | transform | 160 | 82 |  |
| `.iv-cols button` | transform | 160 | 82 |  |
| `.iv-srow` | box-shadow | 160 | 152 |  |
| `.iv-cb` | transform, background | 160 | 152 |  |
| `.iv-cdgrid button` | transform | 160 | 82 |  |
| `.iv-cdring` | stroke-dashoffset | 260 | 247 |  |
| `.iv-feel button` | transform, background | 160 | 152 |  |
| `.iv-feel button svg` | transform | 160 | 82 |  |
| `.iv-run` | background-color | 220 | 159 |  |
| `.iv-dial .br` | stroke-dashoffset | 220 | 209 |  |
| `.iv-big.pop` | iv-pop | 614 | 284 |  |
| `.iv-run-bot button` | transform | 160 | 82 |  |
| `.iv-count.bump` | iv-pop | 614 | 284 |  |
| `.iv-fin` | background | 160 | 152 |  |
| `.iv-dhit` | iv-hit | 424 | 303 |  |
| `.iv-dweek i.new b` | iv-fill | 424 | 303 |  |

**kit/models/journal.html** (journal)

| What | Its | Takes, ms | There by | Longer because |
|---|---|---|---|---|
| `#sh-new` | transform, height | 420 | 203 |  |

**kit/models/meals.html** (meals)

| What | Its | Takes, ms | There by | Longer because |
|---|---|---|---|---|
| `.ml-meal` | transform | 160 | 116 |  |
| `.ml-meal .tick` | background-color, border-color, color | 424 | 303 |  |
| `.ml-card` | transform | 160 | 116 |  |
| `.ml-ck-prog i` | width | 320 | 231 |  |
| `.ml-busy i` | ml-spin (goes on) | - | - |  |

**kit/models/meditate.html** (meditate)

| What | Its | Takes, ms | There by | Longer because |
|---|---|---|---|---|
| `.md-orb` | transform | 4000 | 3341 | it is a breath, in and out |
| `.md-orbbox .ring .bar` | stroke-dashoffset | 1000 | 950 | one second of a clock that runs, so it never stands still |
| `.md-cap` | opacity | 600 | 434 | the words of a wind-down or a meditation, slow on purpose |
| `.md-play` | opacity | 424 | 303 |  |
| `.md-orbbox` | transform | 424 | 303 |  |
| `.md-lens` | opacity, visibility | 320 | 231 |  |
| `.md-lens.gone` | opacity, visibility | 320 | 231 |  |
| `.md-orbbox.end .md-orb` | opacity, transform | 400 | 289 |  |
| `.md-wk i.now` | md-join | 520 | 267 |  |
| `.md-orbbox.end .md-sum, .md-end` | md-in | 420 | 215 |  |

**kit/models/periods.html** (periods)

| What | Its | Takes, ms | There by | Longer because |
|---|---|---|---|---|
| `.pd-qb` | transform | 160 | 82 |  |
| `.pd-opt .t` | transform, box-shadow | 160 | 152 |  |
| `.pd-cy i` | background | 160 | 152 |  |

**kit/models/planner.html** (planner)

| What | Its | Takes, ms | There by | Longer because |
|---|---|---|---|---|
| `.pl-stile` | transform | 160 | 82 |  |
| `.pl-wd b` | background, color | 160 | 152 |  |
| `.pl-row .cap` | opacity | 240 | 228 |  |
| `.pl-row .ck` | transform | 160 | 82 |  |
| `.pl-row .ck::before` | background | 160 | 152 |  |
| `.pl-row .ck svg` | opacity, transform | 240 | 152 |  |
| `.pl-tt button.c` | transform | 160 | 82 |  |
| `.pl-cols button` | outline-color | 160 | 152 |  |
| `.pl-nb i` | width | 520 | 267 |  |
| `.pl-grip i` | transform | 160 | 82 |  |
| `.pl-seam` | opacity | 160 | 152 |  |
| `.pl-grip.back` | transform | 424 | 303 |  |
| `.pl-seam.back` | transform, opacity | 424 | 303 |  |
| `.pl-more i` | transform | 160 | 82 |  |
| `.pl-now.back` | padding-bottom | 424 | 303 |  |
| `.pl-roll.up` | pl-roll | 160 | 82 |  |
| `.pl-roll.dn` | pl-roll | 160 | 82 |  |

**kit/models/pregnancy.html** (pregnancy)

| What | Its | Takes, ms | There by | Longer because |
|---|---|---|---|---|
| `.pg-track-bar i` | width | 560 | 271 |  |
| `.pg-bigbtn::before` | opacity | 424 | 303 |  |
| `.pg-bigbtn.pop` | pg-pop | 614 | 284 |  |
| `.pg-check` | background, box-shadow | 160 | 152 |  |

**kit/models/quit.html** (quit)

| What | Its | Takes, ms | There by | Longer because |
|---|---|---|---|---|
| `.qt-next .bar i` | width | 560 | 287 |  |
| `.qt-goalc .bar i` | width | 560 | 287 |  |
| `.qt-breath i` | transform | 4000 | 3341 | it is a breath, in and out |
| `#s-badge svg` | ui-pop | 614 | 284 |  |
| `.qt-ring .f` | transform, opacity | 424 | 303 |  |
| `.qt-ring .k` | stroke-dashoffset, opacity | 424 | 303 |  |

**kit/models/revision.html** (revision)

| What | Its | Takes, ms | There by | Longer because |
|---|---|---|---|---|
| `.rv-dial .bar` | stroke-dashoffset | 1000 | 950 | one second of a clock that runs, so it never stands still |
| `.rv-tick` | background, box-shadow, color, transform | 160 | 116 |  |
| `.rv-gseg button` | background, color, transform | 160 | 116 |  |

**kit/models/running.html** (running)

| What | Its | Takes, ms | There by | Longer because |
|---|---|---|---|---|
| `.rn-dial .marker` | transform | 1000 | 950 | one second of a clock that runs, so it never stands still |
| `.rn-dial .sweep` | stroke-dashoffset | 250 | 238 |  |
| `.rn-dial.pulse .mid` | rn-pulse | 614 | 284 |  |
| `.rn-wkd i.new::after` | rn-fill | 540 | 281 |  |
| `.go.rn-strip i` | rn-up | 450 | 226 |  |

**kit/models/savings.html** (savings)

| What | Its | Takes, ms | There by | Longer because |
|---|---|---|---|---|
| `.sv-total .bar i` | width | 240 | 123 |  |
| `.sv-hero .bar i, .sv-photo .bar i` | width | 240 | 123 |  |
| `.sv-col` | box-shadow | 160 | 152 |  |
| `.sv-one .bar i` | width | 240 | 123 |  |

**kit/models/shopping.html** (shopping)

| What | Its | Takes, ms | There by | Longer because |
|---|---|---|---|---|
| `.sp-tile` | transform, opacity | 200 | 103 |  |
| `.sp-order > div` | transform | 200 | 103 |  |
| `.sp-row` | opacity, transform | 200 | 103 |  |
| `.sp-ed` | opacity | 200 | 103 |  |

**kit/models/skincare.html** (skincare)

| What | Its | Takes, ms | There by | Longer because |
|---|---|---|---|---|
| `.sk-bar i` | width | 240 | 123 |  |
| `.sk-tick` | background, box-shadow, transform | 424 | 303 |  |
| `.sk-tick svg` | opacity | 160 | 152 |  |
| `.sk-fb` | background | 160 | 152 |  |
| `.sk-fb svg` | transform | 180 | 49 |  |
| `.sk-thumbs img` | box-shadow | 160 | 152 |  |
| `.sk-pbar i` | background | 160 | 152 |  |
| `.sk-busy i` | sk-dot (goes on) | - | - |  |
| `.sk-map .zone` | fill-opacity | 160 | 152 |  |
| `.sk-ew.is-back` | transform | 424 | 303 |  |

**kit/models/sleep.html** (sleep)

| What | Its | Takes, ms | There by | Longer because |
|---|---|---|---|---|
| `.sl-ring .arc` | stroke-dashoffset | 560 | 287 |  |
| `.sl-pull [data-end]::after` | transform | 160 | 82 |  |
| `.sl-feel button` | background, transform | 160 | 152 |  |
| `.sl-note` | background, color | 160 | 152 |  |
| `.sl-breath .orb` | transform | 4000 | 3341 | it is a breath, in and out |
| `.sl-nmin button` | background | 160 | 152 |  |
| `.sl-wake [data-wakeup]::after` | transform | 160 | 82 |  |
| `.sl-snd` | background, transform | 160 | 152 |  |
| `.sl-mixg.shut > *` | visibility | - | - |  |
| `.sl-pline` | opacity | 500 | 362 | the words of a wind-down or a meditation, slow on purpose |
| `.sl-pbar i` | width | 520 | 267 |  |
| `.sl-wkb.go i` | sl-drop | 550 | 282 |  |

**kit/models/split.html** (split)

| What | Its | Takes, ms | There by | Longer because |
|---|---|---|---|---|
| `.bl-grp` | transform | 160 | 82 |  |

**kit/models/subs.html** (subs)

| What | Its | Takes, ms | There by | Longer because |
|---|---|---|---|---|
| `.sb-rev .sb-band` | transform, opacity | 260 | 133 |  |
| `.sb-cal-g button` | transform, box-shadow | 180 | 92 |  |

**kit/models/todo.html** (todo)

| What | Its | Takes, ms | There by | Longer because |
|---|---|---|---|---|
| `.td-row` | opacity | 260 | 247 |  |
| `.td-ck` | background, transform | 160 | 152 |  |
| `.td-ck svg` | opacity | 160 | 152 |  |
| `.td-done-tg svg.ui-i` | transform | 240 | 123 |  |
| `.td-qa .send` | opacity, transform | 160 | 152 |  |
| `.td-rp-days button` | background, color, transform | 160 | 152 |  |
| `.td-stile` | transform | 160 | 82 |  |

**kit/models/water.html** (water)

| What | Its | Takes, ms | There by | Longer because |
|---|---|---|---|---|
| `.wa-boost` | background, color | 160 | 152 |  |
| `.wa-num b` | color | 300 | 217 |  |
| `.wa-num span` | color | 300 | 217 |  |
| `.wn-pull::before` | scale | 614 | 284 |  |
| `.wn-pic` | transform | 614 | 284 |  |

**kit/models/weight.html** (weight)

| What | Its | Takes, ms | There by | Longer because |
|---|---|---|---|---|
| `.wt-step` | transform | 160 | 82 |  |

**kit/models/workouts.html** (workouts)

| What | Its | Takes, ms | There by | Longer because |
|---|---|---|---|---|
| `.wo-week` | transform | 160 | 82 |  |
| `.wo-quick` | transform | 160 | 82 |  |
| `.wo-two button` | transform | 160 | 82 |  |
| `.wo-rt` | transform | 160 | 82 |  |
| `.wo-live` | transform | 420 | 203 |  |
| `.wo-lbar` | box-shadow | 160 | 152 |  |
| `.wo-iconbtn` | transform | 160 | 82 |  |
| `.wo-timerbtn` | background, color | 160 | 152 |  |
| `.wo-sr` | background | 240 | 123 |  |
| `.wo-num` | box-shadow, background | 160 | 152 |  |
| `.wo-num.shake` | wo-shake | 1000 | 843 | a wrong answer: the usual shake (animate.css), seen when something is not right |
| `.wo-chk` | background, color, transform | 160 | 152 |  |
| `.wo-sr.pop .wo-chk` | wo-pop | 614 | 284 |  |
| `.wo-rest` | transform, visibility | 420 | 203 |  |
| `.wo-rest.ding` | wo-ding | 614 | 284 |  |
| `.wo-mini` | wo-up | 424 | 303 |  |
| `.wo-hc` | transform | 160 | 82 |  |
| `.wo-er` | background | 160 | 152 |  |
| `.wo-eqi` | background, color | 160 | 152 |  |
| `.wo-er .pick` | background, box-shadow | 160 | 152 |  |
| `.wo-addbar` | transform | 240 | 116 |  |
| `.wo-mrow i span` | wo-grow | 424 | 303 |  |
| `.wo-toolrow` | transform | 160 | 82 |  |
| `.wo-big button` | transform | 160 | 82 |  |

## About once a day

**src/customise.css** (menus and You)

| What | Its | Takes, ms | There by | Longer because |
|---|---|---|---|---|
| `.ap-hb .hb-cap` | opacity | 200 | 145 |  |
| `.cu-note` | jn-fade | 200 | 165 |  |
| `.app[data-jn] .cu-point button` | jn-fade | 200 | 165 |  |
| `.app[data-jn] .cu-point button` | background, color | 200 | 145 |  |
| `.cu-light` | opacity, visibility | 450 | 339 |  |
| `.cu-light.is-on i` | cu-breathe (goes on) | - | - |  |

**src/menus.css** (menus and You)

| What | Its | Takes, ms | There by | Longer because |
|---|---|---|---|---|
| `.mn-round i` | transform, background | 160 | 116 |  |

**src/rise.css** (our screens)

| What | Its | Takes, ms | There by | Longer because |
|---|---|---|---|---|
| `.ri` | opacity | 200 | 110 |  |
| `.ri-moves .ri-thing img` | ri-bob (goes on) | - | - |  |
| `.ri-live .h-send` | transform | 120 | 87 |  |
| `.h-ri .h-chips-say, .h-ri .h-chips` | ri-in | 240 | 198 |  |
| `.h-ri .h-chips-say, .h-ri .h-chips` | opacity | 130 | 107 |  |
| `.h-ri .ri` | opacity | 200 | 165 |  |
| `.h-ri .ri-dot` | opacity | 100 | 95 |  |
| `.h-ri.is-typing .ri` | opacity | 180 | 148 |  |

**src/sheets.css** (the menu under a held card)

| What | Its | Takes, ms | There by | Longer because |
|---|---|---|---|---|
| `.h-hold-facts` | transform, opacity | 614 | 284 |  |

**src/styles.css** (our screens; a card being held; the menu under a held card)

| What | Its | Takes, ms | There by | Longer because |
|---|---|---|---|---|
| `.app` | background-color | 250 | 181 |  |
| `.k-slab` | transform, box-shadow, background-color, color | 150 | 108 |  |
| `.k-blob` | border-radius, background-color, transform | 450 | 210 |  |
| `.k-ring-fg` | stroke-dashoffset, stroke | 500 | 278 |  |
| `.k-toast` | k-note, k-note-off | 320 | 194 |  |
| `.k-switch` | background-color | 150 | 108 |  |
| `.k-switch::after` | left, right | 320 | 233 |  |
| `.k-switch[aria-checked='true']::after` | left, right | 320 | 233 |  |
| `.k-holds::before` | transform | 260 | 122 |  |
| `.k-holds[data-held]::before` | transform | 900 | 855 |  |
| `.b-seg` | background-color | 250 | 181 |  |
| `.b-q` | b-squash | 680 | 459 |  |
| `.b-note i` | k-ping (goes on) | - | - |  |
| `.b-build-list div` | opacity | 200 | 145 |  |
| `.b-bar i` | width | 300 | 217 |  |
| `.sk-day.is-off.is-moved .sk-leaf` | sk-tear | 460 | 437 |  |
| `.sk-day.is-moved:not(.is-off) .sk-leaf` | sk-back | 300 | 154 |  |
| `.sk-foot p b` | sk-in | 240 | 198 |  |
| `.tr-bar i` | height | 350 | 194 |  |
| `.hb-check` | transform, background-color, border-color | 150 | 108 |  |
| `.fc-prog i` | width | 250 | 181 |  |
| `.fc-card.is-anim` | transform, opacity | 280 | 202 |  |
| `.fc-tile` | transform, opacity | 200 | 145 |  |
| `.br-spin` | br-spin (goes on) | - | - |  |
| `.ap-spin` | ap-spin (goes on) | - | - |  |
| `.k-mic` | transform, background-color | 150 | 108 |  |
| `.vg-in` | opacity | 450 | 339 |  |
| `.vg-light` | transform, opacity | 140 | 133 |  |
| `.vg-out` | opacity | 450 | 339 |  |
| `.vg-out > i` | opacity | 140 | 133 |  |
| `.vg-pane p` | transform | 320 | 227 |  |
| `.vg-pane span` | opacity | 300 | 285 |  |
| `.vg-pane .is-in` | vg-word | 320 | 204 |  |
| `.vg-pane .is-put` | vg-word | 200 | 190 |  |
| `:is(.h-beam, .fi-beam)` | opacity | 400 | 289 |  |
| `.ear-disc` | transform, opacity | 340 | 141 |  |
| `.ear > svg, .ear-send` | transform, opacity | 340 | 141 |  |
| `.ear[data-now='hear'] > .ear-ring` | ear-ring (goes on) | - | - |  |
| `.k-mic` | color, background-color | 160 | 116 |  |
| `.h-ask > .h-send` | background-color, color, transform, opacity | 340 | 145 |  |
| `:is(.h-lib, .h-lookbtn)` | transform, opacity | 100 | 72 |  |
| `.h-send` | background-color, color, transform | 200 | 145 |  |
| `.h-chip` | transform, background-color | 150 | 108 |  |
| `.h-chip.is-part` | h-part | 240 | 198 |  |
| `.h-icon2` | transform | 120 | 87 |  |
| `.app[data-jn]` | background-color, color | 200 | 145 |  |
| `.h-ban` | transform | 120 | 87 |  |
| `.b-making` | background-color, color | 200 | 145 |  |
| `.h-send.is-launch` | h-dip | 614 | 284 |  |
| `.h-send.is-launch::after` | h-ring | 1000 | 708 |  |
| `.h-send.is-launch .h-ar-go` | h-fly | 750 | 542 |  |
| `.h-send.is-launch .h-ar-back` | h-back | 680 | 459 |  |
| `.app[data-jn] .ap-top.is-tinted` | background-color, box-shadow | 220 | 159 |  |
| `.app[data-jn] .ap-top.is-tinted::after` | opacity | 180 | 171 |  |
| `.app[data-jn] .ap-cap > button` | background-color, transform | 120 | 114 |  |
| `.h-item.is-pressing` | transform | 380 | 195 |  |
| `.h-hold` | opacity | 140 | 115 |  |
| `.h-hold.is-out` | opacity | 150 | 123 |  |
| `.h-hold-act` | transform, opacity | 614 | 284 |  |
| `.h-hold.is-out .h-hold-act, .h-hold.is-out .h-hold-facts` | transform, opacity | 80 | 66 |  |
| `.h-hold-dot` | transform, background-color, color | 200 | 145 |  |
| `.app[data-jn] .ap-top .ap-cap > button` | background-color, transform | 160 | 114 |  |
| `.app .ap-hb` | hb-come | 160 | 132 |  |
| `.app .hb-cap > button` | background-color, transform | 160 | 114 |  |
| `.h-rename` | h-name-in | 680 | 459 |  |
| `.h-bans > .h-ban` | h-card-in | 680 | 459 |  |
| `.h-bans > .h-ban.is-held, .h-bans > .h-ban.is-landing` | transform, box-shadow | 300 | 217 |  |
| `.h-next` | h-card-in | 680 | 459 |  |
| `.h-bans > .h-ban` | height | 380 | 184 |  |
| `.h-bans > .h-ban.is-held, .h-bans > .h-ban.is-landing` | height, transform, box-shadow | 380 | 217 |  |
| `.h-bans .h-ban .h-ban-name, .h-bans .h-ban .h-ban-idea` | font-size | 380 | 184 |  |
| `.h-bans .h-ban .h-ban-icon` | width, height, margin | 380 | 184 |  |
| `.h-bans .h-ban` | height, padding | 380 | 184 |  |
| `.k-toast` | translate, opacity | 220 | 159 |  |
| `.ap-frame` | opacity | 160 | 132 |  |
| `.h-peek-frame` | opacity | 220 | 181 |  |
| `.emark .e1` | em-rise | 680 | 459 |  |
| `.emark .e2, .emark .e3, .emark .e4` | em-bar | 680 | 459 |  |
| `.emark .ed` | em-drop | 1000 | 723 |  |
| `.emark.loop .ed` | em-drop, em-hop (goes on) | 1000 | 723 |  |
| `.h-next .h-next-item` | transform | 200 | 94 |  |
| `.jn.jn-waiting::before` | jn-wash | 680 | 459 |  |
| `.kp-score b` | kp-pop | 614 | 284 |  |
| `.ap-reveal` | ap-rv-fade | 280 | 230 |  |
| `.ap-rv-in` | ap-rv-rise | 420 | 201 |  |
| `html[data-native] .app` | background-color, color, bottom | 250 | 145 |  |
| `html[data-native] .app:has(.ap-frame)` | background-color, color | 200 | 145 |  |
| `.h-fade::before` | opacity | 120 | 114 |  |

**src/tray.css** (our screens)

| What | Its | Takes, ms | There by | Longer because |
|---|---|---|---|---|
| `.tr-slot .tr-tile.is-new` | tr-in | 420 | 183 |  |

**src/versions.css** (our screens)

| What | Its | Takes, ms | There by | Longer because |
|---|---|---|---|---|
| `.vs-tabs button` | color | 200 | 190 |  |

**src/you.css** (menus and You)

| What | Its | Takes, ms | There by | Longer because |
|---|---|---|---|---|
| `.nk` | k-down | 220 | 110 |  |

**src/you2.css** (menus and You)

| What | Its | Takes, ms | There by | Longer because |
|---|---|---|---|---|
| `.y2-row[data-tap]::after, .y2-app::after, .y2-two > *::after, .y2-tile::after, .y2-card::a` | opacity | 200 | 190 |  |
| `.y2-words[data-tap] > *, .y2-top > *, .y2-back` | opacity | 200 | 190 |  |
| `.y2-bar::before` | opacity | 200 | 190 |  |
| `.app[data-jn] .y2-bar h1` | opacity | 200 | 190 |  |
| `.y2-back > span` | opacity | 200 | 190 |  |

## Rare: first times, making, paying, a goal

**src/askpics.css** (making an app)

| What | Its | Takes, ms | There by | Longer because |
|---|---|---|---|---|
| `.aq-back` | background | 300 | 253 |  |
| `.app[data-jn] .aq-round` | transform | 120 | 87 |  |
| `.aq-dot` | transform | 300 | 253 |  |
| `.aq-bar i` | transform | 300 | 253 |  |
| `.aq-screen` | background | 300 | 253 |  |
| `.aq-screen iframe.is-up` | opacity | 220 | 185 |  |
| `.is-own.st-read .aq-ask` | aq-late | 200 | 190 |  |
| `.app[data-jn] .aq-pick` | transform | 120 | 87 |  |
| `.app[data-jn] .aq-go` | transform | 120 | 87 |  |
| `.app[data-jn] .aq-tile` | transform | 120 | 87 |  |
| `.aq-pic` | background | 160 | 116 |  |

**src/bored.css** (making an app)

| What | Its | Takes, ms | There by | Longer because |
|---|---|---|---|---|
| `.bo-btn` | transform | 100 | 72 |  |
| `.bo-line` | transform | 500 | 242 |  |

**src/customise.css** (making an app)

| What | Its | Takes, ms | There by | Longer because |
|---|---|---|---|---|
| `.cu .aq-tiles` | transform | 250 | 138 |  |
| `.aq-app.is-dim .aq-page.is-up` | opacity | 300 | 285 |  |

**src/designs.css** (first time, making and paying)

| What | Its | Takes, ms | There by | Longer because |
|---|---|---|---|---|
| `.ds-go` | transform | 120 | 99 |  |

**src/feel.css** (first time, making and paying)

| What | Its | Takes, ms | There by | Longer because |
|---|---|---|---|---|
| `.fl-row` | transform | 320 | 155 |  |
| `.fl-row` | fl-fade-a | 150 | 143 |  |
| `.fl-say` | opacity | 320 | 155 |  |
| `.is-in .fl-mark path` | stroke-dashoffset | 180 | 92 |  |
| `.fl-swap > .is-old` | fl-out | 120 | 116 |  |
| `.fl-swap > .is-new` | fl-in | 180 | 92 |  |
| `.fl-n > .is-old` | fl-out | 180 | 92 |  |
| `.fl-n > .is-new` | fl-in | 180 | 92 |  |
| `.jn.is-over .scr-top, .jn.is-over .scr-foot, .jn.is-over :is(.fl-what, .fl-left, .jn-wait-` | opacity | 180 | 174 |  |
| `.jn.is-over .fl-board` | clip-path | 180 | 174 |  |

**src/feelb.css** (first time, making and paying)

| What | Its | Takes, ms | There by | Longer because |
|---|---|---|---|---|
| `.ff .fi-area` | height | 250 | 138 |  |
| `.ff-said` | transform | 250 | 138 |  |
| `.ff-said i::after` | ff-mark (goes on) | - | - |  |
| `.h-lib2:is([data-back='waking'], [data-back='awake'], [data-back='roll'], [data-back='calm` | opacity | 900 | 651 |  |
| `.h-lib2[data-back='quick'] .h-glow` | opacity | 150 | 108 |  |
| `.h-ban[data-nap='up']::after` | bk-spread | 420 | 215 |  |
| `.h-ban[data-nap='up'] .h-ban-in` | color | 260 | 188 |  |
| `.h-ban[data-nap='up'] .h-ban-idea` | opacity | 260 | 188 |  |
| `.h-ban[data-nap='up'] .h-ban-icon` | filter, opacity | 260 | 188 |  |
| `.h-ban[data-nap='up'] .h-peek-screen::after` | bk-cool | 500 | 256 |  |
| `.h-lib2[data-back='awake'] .h-next, .h-lib2[data-back='awake'] .h-next-pic` | filter, opacity | 420 | 304 |  |
| `.h-ban[data-nap='quick']::before` | opacity | 150 | 108 |  |
| `.h-ban[data-nap='quick'] .h-ban-in` | color | 150 | 108 |  |
| `.h-ban[data-nap='quick'] :is(.h-ban-icon, .h-peek-frame.is-shown, .h-peek-still)` | filter, opacity | 150 | 108 |  |
| `.h-lib2[data-back='roll'] .bk-line` | bk-out | 320 | 155 |  |
| `.h-lib2[data-back='roll'] .h-brandbtn` | bk-in | 320 | 155 |  |
| `.h-lib2:is([data-back='quick'], [data-back='fade']) .bk-line` | opacity | 150 | 143 |  |
| `.h-lib2:is([data-back='quick'], [data-back='fade']) .h-brandbtn` | bk-show | 150 | 143 |  |

**src/feelc.css** (first time, making and paying)

| What | Its | Takes, ms | There by | Longer because |
|---|---|---|---|---|
| `.ru-pane[data-on] .ru-days li:first-child::after` | ru-draw | 420 | 215 |  |
| `.ru-pane[data-on] .ru-days li:last-child::before` | ru-pop | 160 | 82 |  |
| `.ru-word.is-new > span` | ru-in | 120 | 114 |  |
| `.ru-word.is-new > span[aria-hidden]` | ru-out | 120 | 114 |  |

**src/first.css** (first time, making and paying)

| What | Its | Takes, ms | There by | Longer because |
|---|---|---|---|---|
| `.fi .scr-body` | fi-in | 340 | 174 |  |
| `.fi-screen > img` | fi-fade | 500 | 362 |  |
| `.fi .fi-go` | transform, background-color | 200 | 145 |  |
| `.fi-go.h-send.is-hearing::before` | fi-hear (goes on) | - | - |  |
| `.fi-card` | transform | 140 | 72 |  |
| `.fi-card` | fi-deal | 520 | 249 |  |
| `.fi-new i` | fi-lay (goes on) | - | - |  |
| `.fi.is-typing .fi-say, .fi.is-typing .fi-ask` | fi-up | 260 | 143 |  |

**src/land.css** (first time, making and paying)

| What | Its | Takes, ms | There by | Longer because |
|---|---|---|---|---|
| `.ld-page > img` | opacity | 180 | 148 |  |
| `.ld-tap` | ld-tap | 620 | 510 |  |
| `.ld-cat.is-on` | ld-breathe | 1900 | 1601 |  |
| `.ld-line` | ld-line | 500 | 239 |  |
| `.ld-act button` | transform | 120 | 62 |  |
| `.is-plain .ld-line` | ld-fade | 500 | 362 |  |

**src/pay2.css** (the pay screens)

| What | Its | Takes, ms | There by | Longer because |
|---|---|---|---|---|
| `.pv .pv-wait::after` | pl-wait (goes on) | - | - |  |

**src/ready.css** (first time, making and paying)

| What | Its | Takes, ms | There by | Longer because |
|---|---|---|---|---|
| `.rd-head` | grid-template-rows, opacity | 260 | 152 |  |
| `.rd-row` | opacity | 120 | 87 |  |

**src/styles.css** (making an app; the pay screens)

| What | Its | Takes, ms | There by | Longer because |
|---|---|---|---|---|
| `.lg-top-bar i` | width | 350 | 194 |  |
| `.lg-bar i` | height | 350 | 194 |  |
| `.mk-wait::after, .mk-idea-card.blank::after, .jn-ghost::after` | mk-wait (goes on) | - | - |  |
| `.mk-idea-card` | background, color | 600 | 434 |  |
| `.mk-bar i` | width | 500 | 475 |  |
| `.jn-thumb` | background | 400 | 289 |  |
| `.jn-mock` | transform, box-shadow | 120 | 87 |  |
| `.jn-opt` | transform, box-shadow, background | 100 | 72 |  |
| `.jn-chip` | transform, background | 150 | 108 |  |
| `.jn-got li` | jn-in | 280 | 144 |  |
| `.jn-going li` | jn-in | 680 | 459 |  |
| `.jn-font` | transform | 100 | 72 |  |
| `.mk2 .mk-idea` | transform | 100 | 72 |  |
| `.jn-none` | transform, background | 100 | 72 |  |
| `.pw-go, .pw-alt` | transform, opacity | 200 | 145 |  |
| `.pw-switch button` | color | 250 | 181 |  |
| `.pw-thumb` | transform, box-shadow | 380 | 217 |  |
| `.is-year .pw-save` | pw-pop | 500 | 234 |  |
| `.pw-price` | pw-in | 300 | 247 |  |
| `.pw-perks li` | pw-in | 300 | 247 |  |
| `.pw-badge` | pw-pop | 500 | 234 |  |
| `.pw-meter i::after` | width | 500 | 411 |  |
| `.jn-looks-in .jn-look` | jn-look-in | 680 | 459 |  |
| `.pv-hero` | pv-settle | 500 | 256 |  |
| `.pv-switch button` | color | 250 | 181 |  |
| `.pv-thumb` | transform | 380 | 184 |  |
| `.pv-price` | pv-fade | 300 | 247 |  |
| `.pv-go` | transform, opacity | 200 | 145 |  |
| `.pv-top .pv-hero .h-peek, .pv-top .pv-hero .pv-phone` | pv-float (goes on) | - | - |  |
| `.pv-a .pv-sheet` | pv-rise | 500 | 256 |  |
| `.pv-big button` | transform, box-shadow, background | 250 | 181 |  |
| `.pv-plansub` | pv-fade | 300 | 247 |  |
| `.jn-wbar i` | width | 800 | 410 |  |
| `.jn-tick` | jn-look-in | 680 | 459 |  |
| `.jn-step` | jn-step | 680 | 459 |  |

**src/uncover.css** (making an app)

| What | Its | Takes, ms | There by | Longer because |
|---|---|---|---|---|
| `.un-grow.is-card::after` | opacity | 250 | 181 |  |

**kit/models/journal.html** (making an app)

| What | Its | Takes, ms | There by | Longer because |
|---|---|---|---|---|
| `.jn-fbtn` | transform | 160 | 82 |  |
| `.jn-fbtn span.f` | transform | 220 | 72 |  |
| `.jn-gcard` | transform | 160 | 82 |  |
| `.jn-fmood` | opacity, transform | 160 | 152 |  |
| `.jn-pin .dots i` | background, border-color | 160 | 152 |  |
| `.jn-pin .zip b` | transform, opacity, background, box-shadow | 190 | 152 |  |
| `.jn-pin .zip i::after` | transform | 110 | 105 |  |
| `.jn-pin .zip.part b` | jn-part | 260 | 156 |  |
| `.jn-pin .keys button` | background, transform | 160 | 152 |  |
| `.jn-pin.shake .dots` | jn-shake | 1000 | 843 |  |
| `.jn-lock` | opacity | 240 | 174 |  |
| `.jn-tabbar .ui-tab.plus span.pl` | transform | 160 | 82 |  |
| `.jn-step` | transform | 420 | 203 |  |
| `.jn-act span.ic` | background, color, transform | 200 | 152 |  |

**kit/models/skincare.html** (a goal reached)

| What | Its | Takes, ms | There by | Longer because |
|---|---|---|---|---|
| `.sk-pdone .burst` | sk-pop | 614 | 284 |  |

## Started by a script

| What | Where | Seen | Takes, ms |
|---|---|---|---|
| `out, line 41` | src/lib/arc.ts, first time, making and paying | rare | 300 |
| `words, line 42` | src/lib/arc.ts, first time, making and paying | rare | 300 |
| `words, line 43` | src/lib/arc.ts, first time, making and paying | rare | worked out on the way |
| `el, line 49` | src/lib/edge.ts, first time, making and paying | rare | worked out on the way |
| `e, line 184` | src/lib/flight.ts, opening and closing an app | many | worked out on the way |
| `s, line 80` | src/lib/glide.ts, opening and closing an app | many | worked out on the way |
| `el, line 146` | src/lib/glide.ts, opening and closing an app | many | 200 |
| `x, line 154` | src/lib/glide.ts, opening and closing an app | many | worked out on the way |
| `wrap, line 18` | src/lib/pull.ts, a sheet | many | 1 |
| `el, line 97` | src/lib/pull.ts, a sheet | many | worked out on the way |
| `el, line 178` | src/lib/rise.ts, first time, making and paying | rare | worked out on the way |
| `d, line 451` | src/lib/rise.ts, first time, making and paying | rare | worked out on the way |
| `document.documentElement, line 200` | src/lib/router.ts, opening and closing an app | many | worked out on the way |
| `dot, line 64` | src/lib/stop.ts, first time, making and paying | rare | worked out on the way |
| `e, line 463` | src/lib/tour-run.js, first time, making and paying | rare | 200 |
| `left, line 576` | src/pieces/AskPics.tsx, first time, making and paying | rare | 260 |
| `ring, line 496` | src/pieces/Back.tsx, first time, making and paying | rare | 150 |
| `ring, line 497` | src/pieces/Back.tsx, first time, making and paying | rare | 520 |
| `e, line 504` | src/pieces/Back.tsx, first time, making and paying | rare | 260 |
| `u.plate, line 531` | src/pieces/Back.tsx, first time, making and paying | rare | worked out on the way |
| `u.ring, line 546` | src/pieces/Back.tsx, first time, making and paying | rare | worked out on the way |
| `u.plate, line 547` | src/pieces/Back.tsx, first time, making and paying | rare | worked out on the way |
| `u.plate, line 566` | src/pieces/Back.tsx, first time, making and paying | rare | 160 |
| `a, line 707` | src/pieces/Back.tsx, first time, making and paying | rare | worked out on the way |
| `b, line 708` | src/pieces/Back.tsx, first time, making and paying | rare | worked out on the way |
| `el, line 778` | src/pieces/Back.tsx, first time, making and paying | rare | 200 |
| `a, line 900` | src/pieces/Back.tsx, first time, making and paying | rare | worked out on the way |
| `b, line 900` | src/pieces/Back.tsx, first time, making and paying | rare | worked out on the way |
| `el, line 921` | src/pieces/Back.tsx, first time, making and paying | rare | 120 |
| `el, line 922` | src/pieces/Back.tsx, first time, making and paying | rare | 250 |
| `x, line 947` | src/pieces/Back.tsx, first time, making and paying | rare | 480 |
| `copy, line 1064` | src/pieces/Back.tsx, first time, making and paying | rare | 640 |
| `e, line 72` | src/pieces/RiseStage.tsx, first time, making and paying | rare | worked out on the way |
| `field, line 75` | src/pieces/RiseStage.tsx, first time, making and paying | rare | worked out on the way |
| `stand, line 90` | src/pieces/RiseStage.tsx, first time, making and paying | rare | worked out on the way |
| `x, line 20` | src/pieces/SmoothTest.tsx, first time, making and paying | rare | 1200 |
| `el, line 819` | src/screens/Home.tsx, an app removed | rare | 240 |
| `x, line 828` | src/screens/Home.tsx, an app removed | rare | 160 |
| `x, line 838` | src/screens/Home.tsx, an app removed | rare | 340 |
| `x, line 848` | src/screens/Home.tsx, an app removed | rare | 260 |
| `e, line 505` | src/screens/Journey.tsx, first time, making and paying | rare | 300 |
| `paper, line 842` | src/screens/PayV.tsx, first time, making and paying | rare | 320 |
| `hero, line 844` | src/screens/PayV.tsx, first time, making and paying | rare | 320 |
| `old, line 854` | src/screens/PayV.tsx, first time, making and paying | rare | 150 |
| `now, line 855` | src/screens/PayV.tsx, first time, making and paying | rare | 150 |
| `old, line 858` | src/screens/PayV.tsx, first time, making and paying | rare | worked out on the way |
| `now, line 859` | src/screens/PayV.tsx, first time, making and paying | rare | worked out on the way |
| `sheet, line 870` | src/screens/PayV.tsx, first time, making and paying | rare | 460 |
| `root, line 927` | src/screens/PayV.tsx, first time, making and paying | rare | worked out on the way |
| `hero, line 964` | src/screens/PayV.tsx, first time, making and paying | rare | worked out on the way |
| `no?, line 1012` | src/screens/PayV.tsx, first time, making and paying | rare | 120 |
| `sheet, line 1013` | src/screens/PayV.tsx, first time, making and paying | rare | worked out on the way |
| `hero, line 1014` | src/screens/PayV.tsx, first time, making and paying | rare | worked out on the way |
| `e, line 512` | src/screens/ToolHost.tsx, opening and closing an app | many | worked out on the way |
| `e, line 543` | src/screens/ToolHost.tsx, opening and closing an app | many | worked out on the way |
| `e, line 565` | src/screens/ToolHost.tsx, opening and closing an app | many | 180 |
| `e, line 643` | src/screens/ToolHost.tsx, opening and closing an app | many | worked out on the way |
| `r, line 707` | src/screens/ToolHost.tsx, opening and closing an app | many | worked out on the way |
| `e, line 730` | src/screens/ToolHost.tsx, opening and closing an app | many | worked out on the way |
| `x, line 772` | src/screens/ToolHost.tsx, opening and closing an app | many | 400 |
| `c, line 206` | src/screens/You2.tsx, menus and You | daily | 900 |
| `s, line 83` | src/ui/Swap.tsx, menus and You | daily | worked out on the way |
| `g, line 911` | kit/v1/kit.js, every mini app | many | 240 |
| `n, line 917` | kit/v1/kit.js, every mini app | many | 280 |
| `c, line 955` | kit/v1/kit.js, every mini app | many | worked out on the way |
| `c, line 956` | kit/v1/kit.js, every mini app | many | worked out on the way |
