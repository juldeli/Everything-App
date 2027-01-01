# Every animation, and where it comes from

Julian's rule (voice, 23 December 2026): no animation is written from scratch. Each starts from a named library or a finished file; only colours, size, words and speed may change. If nothing fits, the phone's plain move. Whoever adds or changes a move changes this list in the same commit. Reduce Motion always gets a calm version.

**State on 23 December 2026: not finished.** The third table is what still has to go.

## Taken from a library, on trial behind a switch
| Move | Switch | Source | Version, licence |
|---|---|---|---|
| Between screens, and the swipe back | `?mv=1` (branch only) | Ionic, https://github.com/ionic-team/ionic-framework | `@ionic/core` 9.1.1, MIT. Beat `@capgo/capacitor-transitions` 8.1.9 (a swipe begun on a button did nothing) and `@ssgoi/react` 8.0.0 (four blank frames), filmed on the same path |
| An app grows out of its card and goes back into it; pulled down by its bar (`Stage` in `src/screens/Lib2.tsx`) | live, every look of the library and the iPhone app | Motion's layout move and drag, https://github.com/motiondivision/motion | `motion` 15.0.3, MIT; a spring of 0.5 seconds, bounce 0. Since 29 December run as the phone's own animations of place and see-through (`src/lib/flight.ts`: the way FLIP does it, Paul Lewis, https://aerotwist.com/blog/flip-your-animations/), as Motion's layout move is worked out by script. A cut-out picture goes before the page comes: "fade through", from Material Design |
| The Make another row landing on its margin | live | the browser's own scroll-snap | none needed |
| The number on You rolls | `?you=1`, `2` (branch only) | NumberFlow, https://github.com/barvian/number-flow | 0.6.2, MIT (its times and curve) |
| You's sheet pulled past its end | the same | use-gesture, https://github.com/pmndrs/use-gesture | 10, MIT (its rubber band) |
| The wait: the line that comes down a page, a drawing of it under the line and the finished one over it | `?wait=1` (branch only) | Motion Primitives, ImageComparison, https://github.com/ibelick/motion-primitives | 0.1.0, MIT; its two pictures, clip and slider on one motion value, lying down, driven by `motion` 15.0.3, MIT, bounce 0 |
| The wait: the percentage rolls | `?wait=1`, `2` | NumberFlow, https://github.com/barvian/number-flow | 0.6.2, MIT (its times and curve) |
| The wait: the line of words changes; the part that went in last, with its picture | `?wait=1`, `2`; `2` | Motion Primitives, TextLoop, link above | 0.1.0, MIT (20 points, the row its own height of 64; 0.3 seconds) |
| The wait: a part that is in lights up, three sparks | `?wait=1`, `2` | Magic UI, SparklesText, https://github.com/magicuidesign/magicui | MIT (its star, 0.8 seconds) |
| Questions and Customise: the next question coming in, the picture growing or shrinking | `?qs=1`, `2`; `?cust=1` | Motion, link above: a spring with the numbers of SwiftUI's default one (response 0.55, damping 1), from Apple's own page on SwiftUI animation | `motion` 15.0.3, MIT |
| The same: a part arriving in the app, a card flying up for a choice that has no place there | the same | Motion's own spring generator (`spring()`, written out as CSS for the sealed page) with SwiftUI's `.snappy` (0.5 seconds, 0.15 bounce) | `motion` 15.0.3, MIT |
| The same: one picture of the app giving way to the next, a tick, a tile | the same | a plain fade of 0.2 seconds, the time given on Photoroom's own page about its editing screen | none needed |
| The wait: a picture of what they answered comes into full colour once it is in | `?wait=2` | Motion, link above: a spring on how faint it is | `motion` 15.0.3, MIT, bounce 0 |
| The wait begins: the picture, or the sheet, settles to where the page can be cut. It ends: the page grows into the app; the page moves to its place as the sheet goes down | `?wait=1`; `2` | Motion, link above: a spring | `motion` 15.0.3, MIT, bounce 0; 0.47 seconds, read off Paint.ly's film |
| One of our twelve apps turning into the next on the first screen: cards and buttons lift off, turn over and land | `?land=1`, `3` (`LANDING` off) | Motion's shared layout move (`layoutId`), https://motion.dev/docs/react-layout-animations, code https://github.com/motiondivision/motion | `motion` 15.0.3, MIT. Its boxes, transform, mixing, easing, stagger and player (`calcBoxDelta`, `buildProjectionTransform`, `mixNumber`, `cubicBezier`, `stagger`, `animate`). Ours on top: half a turn in place of its cross-fade, a swing round the middle, the colour, the times. GSAP Flip was not used: its licence bans tools that let people build animations without code, and whether Everything is one is not clear |
| The line under it, the finger that presses, the soft fade with Reduce Motion | the same | plain fades and moves in CSS; the sleeping cat breathes once (place and size only) | none needed |
| Something they sent us has arrived: an envelope with our seal folds itself into a paper plane, flies off, and "Sent" lands with our orange full stop | live (`src/pieces/Plane.tsx`) | "Letter turns into paper plane and flies away" by Farfique, https://lottiefiles.com/free-animation/letter-turns-into-paper-plane-and-flies-away-NmNBTibGSk ; player lottie-web, https://github.com/airbnb/lottie-web ; springs from Motion, link above | Lottie Simple License (FL 9.13.21, its text is beside the file in `src/moments/`); lottie-web 5.13.0, light build, MIT; `motion` 15.0.3, MIT. Ours: the colours, the line, the speed, the words |
| An app is removed: a sheet goes through a shredder, then "Removed" with our orange full stop | 0.94 (`src/pieces/Moment.tsx`) | "Delete Files Loop" by El, https://lottiefiles.com/free-animation/delete-files-loop-smOtlKTRMZ ; player and springs as for the plane | Lottie Simple License; ours: the speed, the words |
| An app is ready: a box opens, their own app rises out of it drawn in ink lines, "NAME is ready", then it grows until it is the app | 0.96 (`src/pieces/Uncover.tsx`) | "Empty Box by ClxZero" by Clx, https://lottiefiles.com/free-animation/empty-box-by-clxzero-td5klDsdvk ; player and springs as for the plane | Lottie Simple License (`public/licences.txt`) |
| The same: how it rises out of the box, and how it grows into the app | live | Motion's spring (0.6 seconds, bounce 0.25) written out in plain steps (`spring` in `src/lib/rise.ts`); then the phone's own curve for a page that opens, 0.54 seconds, cubic-bezier(.32, .72, 0, 1) (`src/moves.css`) | MIT |
| The last question gives way to the wait: tray and bar, then the phone (`Gives` in `src/screens/Journey.tsx`) | live | a plain fade, 0.3 seconds | none needed |
| A page written in an app is saved: a page and a pencil, once a day | 0.96 (`src/pieces/Moment.tsx`) | "Notes" by Petr Slobodzian, https://lottiefiles.com/free-animation/notes-uefbTxpIFg ; player and springs as for the plane | Lottie Simple License (`public/licences.txt`) |
| A goal for the day is met: a marker draws a ring round the number, in the app's own colour, once a day | 0.96 (`src/pieces/Moment.tsx`) | "Red Marker Circle" by David Demarco, https://lottiefiles.com/free-animation/red-marker-circle-2tVNpk6jEe ; player and springs as for the plane | Lottie Simple License (`public/licences.txt`) |
| A change is being made: an hourglass turns beside the words | 0.96 (`src/pieces/Customise.tsx`) | "Hourglass 2" by Tsync, https://lottiefiles.com/free-animation/hourglass-2-P0OXuZEU5x ; player and springs as for the plane | Lottie Simple License (`public/licences.txt`) |
| A plan is back: a padlock opens | 0.96 (`src/screens/PayV.tsx`) | "Unlocked" by Alex Martov, https://lottiefiles.com/free-animation/unlocked-NnIDd2iwdb ; player and springs as for the plane | Lottie Simple License (`public/licences.txt`) |
| We can't make that one, or a build that did not finish: a pencil draws one line and stands still | 0.94 (`src/pieces/Moment.tsx`) | "pencil write" by Corbin Scott, https://lottiefiles.com/free-animation/pencil-write-2uiJisiCCo | the same; ours: the colours, the line |
| A build cut off with no connection | 0.94 (`src/pieces/Moment.tsx`) | "No internet connection" by s. feldner, https://lottiefiles.com/free-animation/no-internet-connection-jWCR3yXdDT | the same; ours: the colours, the line |
| An app asks where you are (running, golf): a map pin hops once and stands still | next (`src/pieces/PlaceSheet.tsx`) | "Map marker" by Aravinth, https://lottiefiles.com/free-animation/map-marker-WZMYfLjqOd | the same; ours: the colours |
| The plant app's lit table: plants come forward, turn under a finger, a can lifts and tips, a bar fills | `?designs=1`, Today (`kit/plan/scene`) | Motion's springs, inertia and iPhone curve (`animate`), link above; the drops are canvas-confetti, https://github.com/catdad/canvas-confetti | `motion` 15.0.3, MIT; `canvas-confetti` 1.9.4, ISC. Ours: the order of the watering, how fast each layer scrolls |
| A goal is met, the whole screen: a ring, the app's colour, or the box | `src/pieces/Win.tsx` | The marker and the box of the same family (above), and Motion's springs (motion, https://motion.dev) | Lottie Simple License; MIT |

## Ours wherever they are met (29 December 2026)
| Move | Where | Taken from | Version, licence |
|---|---|---|---|
| The orange full stop goes with you (until 0.108.0 also out of the send button and over every opening: gone, 31 December 2026): from "NAME is ready." to that E. | `src/lib/stop.ts`, `src/signature.css` | The idea: the spinner that goes along to the next sheet in Family's wallet ("we fly instead of teleport", Benji Taylor, https://benji.org/family-values). The way: the browser's own view transitions; its slight arc is Material's arc motion | nothing of theirs copied; the kit's smooth spring |
| Words change in place: letters both have slide over | `src/ui/Swap.tsx` | Family's Continue that becomes Confirm, same page. The numbers and the method: torph, Lochie Axon, https://github.com/lochie/torph | torph 0.2.0, MIT (`src/ui/LICENSE-torph.txt`) |
| The app opens: the E. stands there from the first moment, and its full stop flies to its place at the end of "Everything." | `ios/App/App/Opening.swift`, `LaunchScreen.storyboard` | The idea: Family's spinner that flies to the next sheet (the row above); the still first picture: Apple's Human Interface Guidelines, Launching | our own mark; Apple's `CASpringAnimation` on the numbers of the smooth spring above |
| The same, where two words have little in common: the old goes up, the new comes from under it | the same | Motion Primitives, TextLoop, https://github.com/ibelick/motion-primitives | 0.1.0, MIT |
| An app comes off the screen in your hand and lands in its card | `Stage`, `src/lib/flight.ts` | Apple's zoom transition (WWDC 2024, 10145) and "Designing Fluid Interfaces" (WWDC 2018, 803): from the finger's own speed, and it can be caught on its way | the spring above |
| Sheets go at the speed of the finger | `src/lib/pull.ts`, `dragSheet` in `kit/v1/kit.js` | the same talk (where the speed would carry it, at a scroll view's 0.998, says whether it closes); Ionic's sheet curve | MIT |
| Customise up and down; with the keyboard | `src/customise.css` | Ionic's sheet curve, 0.42 and 0.28 seconds, as our other sheets; the keyboard's own 0.25 seconds and curve, as the rest of the iPhone app (`src/styles.css`) | MIT |
| The dark behind a sheet lightens as it is pulled | `src/lib/pull.ts` | an iPhone's own sheets; the kit's `dragSheet` did it already | none needed |

## The first screen: a wish becomes the app (29 December 2026; `src/lib/rise.ts`, `src/rise.css`)
| Move | Taken from | Version, licence |
|---|---|---|
| A wish types itself, is sent, and the answer comes | Perplexity's first screen | the idea alone |
| The page takes a colour from the button that was pressed, and something rises | ChatGPT's own welcome, "ChatGPT Dot" on https://60fps.design : about 0.7 seconds, from the foot of the page up | the idea and its time alone |
| Things look out from behind the phone and slip back | Wabi's first page, "Wabi hero" on https://60fps.design : out in 0.3 seconds | the idea and its time alone |
| Our full stop travels from the button into the phone | Family, https://benji.org/family-values , and Material's arc (`src/lib/stop.ts`) | the idea alone |
| Every spring: the cards, the things, the phone that gives, the button that comes back, the card that turns over | Motion's own sums for `visualDuration` and `bounce`, https://github.com/motiondivision/motion | `motion` 15.0.3, MIT |
| The phone's size and place when there is less room, the ideas coming in | Ionic's sheet curve, cubic-bezier(.32, .72, 0, 1) | MIT |

**Held against real ones, 31 December 2026** (60 pictures a second, https://60fps.design ): Trackables' card that becomes the screen takes 27 pictures (0.45 seconds), begins slowly, is quickest a third of the way in and slows down again, as our opening does now; Shop's way back takes about 21 (0.35). Neither has anything loose flying over it, and neither swaps its picture on the way. Before 0.108.0 ours was quickest in its first picture.

## The phone's plain moves, live
| Move | What it is |
|---|---|
| Screens in from the right and back, a sheet up and down, a card or list closing up | an iPhone's own push: cubic-bezier(.32, .72, 0, 1), the curve Ionic uses for it (MIT, link above) |
| The same, turned round half way (`turn` in `src/lib/router.ts`) | the same curve, 0.32 seconds |
| The swipe back under the finger, from You and the first screen (`src/lib/edge.ts`) | Apple's spring, flick and distance behind, as for the pages inside You (`src/lib/glide.ts`) |
| A thing settling into place | cubic-bezier(.22, 1, .36, 1), from unslop by Damir Sokolovsky (@heydamir), https://github.com/heydamir/unslop, commit 7b01aa9, CC BY 4.0: keep the credit |
| Fades: tips, notes, a new name, a picture giving way to the app | a plain fade, 0.15 to 0.25 seconds |

## Still our own, and what takes its place
| Move | Where | Goes when |
|---|---|---|
| An app that has no card to come out of (just made, reported, locked), opening and closing | `src/moves.css`, `vt-size`, `vt-less` | the move between screens is Ionic's (`?mv=1`) |
| The menu when a card is held; the card that shrinks as it is removed | `Home.tsx`, `h-pop`, `h-lift-in` | Motion `AnimatePresence`, with the library look |
| The first screen makes room for the keyboard (30 December 2026) | `src/pieces/RiseStage.tsx` | FLIP by place alone, Paul Lewis, https://aerotwist.com/blog/flip-your-animations/ (as `src/lib/flight.ts`), in the time and curve the app already had for the keyboard |
| The steps of the age question | `step` in `src/lib/router.ts` | the move between screens, as it is |
| Sheets that drag | `src/ui/kit.tsx` | `react-modal-sheet` 5.7.1, MIT, once tried beside ours on the same path |
| The steps of making an app, the picture building up, the percentage | `Journey.tsx`, `jn-`, `mv-step` | the build and wait looks (`?wait=`, `?qs=`): Motion and NumberFlow |
| Customise: the line that crosses the app when a change lands, and is pulled back | `src/pieces/Customise.tsx`, `Before` (`?cust=1`, off) | Motion Primitives' ImageComparison takes its place, as in `?wait=1`. Today it is our own code on Motion's `animate`: the 0.6 seconds are read off Picsart's film, the three seconds it waits are ours |
| Customise: three sparks while a change is made | the same file, `Sparks` (`?cust=1`, off) | Magic UI's SparklesText takes its place, as in `?wait=1`. Today the star is our own drawing on Motion's `animate`: the times are read off Picsart's film, the 0.8 seconds between two rounds are ours |
| The waiting game | `src/ui/keepy.tsx` | the same deck: he may not want a game at all |
| The paywall's phone, and its pages | `PayV.tsx`, `pv-`, `pw-` | Motion, before the paywall is switched on |
| Six moments with a feel of their own (`?feel=1`) | `feel.css`, `feelb.css`, `feelc.css`, `Back.tsx` | nobody sees them; dropped or redone with Motion |
| Inside our mini apps: a wave, a flame that sways, stars that twinkle, a number that rolls | `kit/v1/kit.css`, `ui-` | loops of plain place and turn. Looked at once Everything's own screens are done |

## Inside the mini apps: the kit's small movements (25 December 2026)

| What happens | Movement | From |
|---|---|---|
| Something arrives, a pane slides, a tab opens, a number changes | Apple's `.smooth` spring, `--m-smooth` | motion 15.0.3 (MIT), https://motion.dev |
| A tap answers, a thing is ticked | Apple's `.bouncy` spring, `--m-bouncy` | the same |
| That did not work | headShake | Animate.css 3.7.2 (MIT), https://animate.style |
| Working | animate-spin | Tailwind CSS 4.3.5 (MIT), https://tailwindcss.com |
| Loading | its sweep | react-loading-skeleton 3.5.0 (MIT) |
| The body and its muscles (Workouts) | none | react-native-body-highlighter 3.2.0 (MIT) |
| A row goes, or is back with Undo: what is under it closes up or makes room (30 December 2026) | FLIP on place alone, the kit's own 240 ms and `--ease`; the row that is back fades in | Paul Lewis, https://aerotwist.com/blog/flip-your-animations/ (as `src/lib/flight.ts`) |
| A page pulled back by its edge goes on at the finger's speed | the curve of the sheets, `carry` in `kit/v1/kit.js` | WWDC 2018, 803, as the sheets above |
| Bars come up from under their line | the same 560 ms and `--ease` as before, by place in place of height | none needed |

Licences: `kit/v1/vendor/LICENSES-movements.txt`, `kit/models/LICENSE-body.txt`. The springs are one plain curve each since 29 December, within two hundredths of motion's own all the way (`scripts/smooth-check.mjs`): an iPhone runs a written-out one (`linear()`) by script, never on its graphics chip. Still our own, for Julian to judge: the parts of drawings that sway (`ui-sway` and seven more), confetti in four apps, the breathing circle, the wave and two scan lines.

**The one iPhone and the tray in the questions (`src/pieces/AskPics.tsx`, `src/pieces/ShowPhone.tsx`, 26 December 2026).** The phone and its tray come up together by the sheet curve of Ionic (cubic-bezier(.32,.72,0,1), MIT, as vaul uses it, MIT), in 620 ms; the questions in the tray slide 40 points on the same curve in 420 ms (Motion 15.0.3, MIT). The phone itself never moves. What changes on it (a look, a part, another screen) is the browser's own view transition, a plain dissolve of 220 ms. With Reduce Motion everything is a fade.

**Look here first when a small move is missing: Transitions.dev** (https://transitions.dev, plain CSS, free to use in our products, answers Reduce Motion; looked at 29 December 2026). Its accordion (P21) grows by `grid-template-rows` 0fr to 1fr, as the kit's `.ui-grow` does. Rows that make room while one is dragged (P37: 220 ms, `cubic-bezier(.22, 1, .36, 1)`, the drop itself not animated) are for kinds where order matters, and never the only way to do it.

**The small moves of 31 December 2026 (0.109.0), from the video Julian sent, https://vm.tiktok.com/YNv2frwc4/.** Six of its ten suit an app; the others we had, or they need a mouse.
| Move | Where | Source, licence |
|---|---|---|
| A switch's knob, a picker's pill and the pill of a floating tab bar stretch as they slide: the edge in front goes first (220 ms, `cubic-bezier(.22,1,.36,1)`), the one behind follows (340 ms, `cubic-bezier(.4,0,.2,1)`) | `.ui-switch`, `.ui-seg-thumb` in the kit; `.k-switch` in our screens | Transitions.dev, "Toggle" and "Tabs sliding", https://transitions.dev, its own licence (free to use, change and ship; never passed on as a library) |
| The value over a slider leans back with the speed of the finger | `.ui-bub`, kit.js | `ui-moments`, its spring `Spr`, MIT |
| Held to confirm: fills in 900 ms, drains in 260 ms | `data-hold` in the kit, `src/ui/Hold.tsx` | the browser's own transition, with Transitions.dev's curve |
| What was loading is uncovered by the light that crossed it (620 ms) | `.ui-unveil`, the found picture in Flashcards | the browser's own mask, as the kit's shimmer is |

**The voice's light (31 December 2026), from the video Julian sent, https://vm.tiktok.com/YG7BsG2Nu/.** The film shows this very piece, so it is used as it is, not drawn again.
| Move | Where | Source, licence |
|---|---|---|
| Light in our own coral along the foot of a box that listens, never higher than the strip under the last line (Julian, the same day: "slightly more low-key and 60 FPS", "doesn't interfere with any text"); it swells with how loud somebody speaks, breathes in a silence, and fades when it stops. One still picture; only its size and faintness move, as plain CSS transitions, so the graphics chip draws them | `src/ui/VoiceGlow.tsx`, in every box with a microphone; the level comes from the phone's own ear (`src/lib/dictate.ts`) | Its numbers (0.325 s to rise, 0.86 to settle, 0.23 left in a silence, a breath of 5.2 s) and its shape, a low dome with a thin edge: voice-glow 0.5.0 (MIT, Jakub Antalik), https://github.com/Jakubantalik/Libraries.dev . Its own code painted every picture anew and is no longer in the app. That it stays clear of the words: Perplexity, below |
| Words taken back with a slide to the left while it listens; to the right again returns them | `useSlideBack`, `src/ui/VoiceGlow.tsx` | The idea: @peterdev934, "Backspace, but for your voice", https://x.com/peterdev934/status/2137499801755545943 (there the sound is dragged back; here the words). No new movement: a word returns with the move of a word heard |
| The microphone fills with coral, turns into a tick and slides into the arrow's place while the arrow shrinks away; a ring goes out from it. Back the same way | `src/ui/Ear.tsx`, "dictation" in `src/styles.css`; every box with a microphone | Perplexity's dictation, "Perplexity Voice Mode Chat Stroke Animation", https://60fps.design/shots/perplexity-voice-mode-chat-stroke-animation : measured frame by frame, about a third of a second, a hair past its place and back; its ring goes out to 1.35 times the button. The idea and its times alone |
| New words come out of a slight blur (4 points to none, 0.32 s, 55 ms apart); the newest stand paler until the next are heard; a word that is put right changes where it stands | `useArriving` in `src/ui/VoiceGlow.tsx`, `vg-word` | `sd-blurIn` of Streamdown 2.8.4 (Vercel, Apache-2.0, https://streamdown.ai/docs/animation): the blur's size. The paler newest words: Apple's own way with words not yet certain (WWDC25, session 277). Times ours, no code taken |
| The buttons under the box stay in their places while somebody talks; a new one fades in where one was used up, 0.24 s | `useParts` in `src/screens/Home.tsx`, `h-part` | a plain fade, the phone's own. What the buttons say: Nielsen Norman Group, "Designing use-case prompt suggestions" (https://www.nngroup.com/articles/designing-use-case-prompt-suggestions/) |
| The line between two plans that touch follows the finger, the minutes roll 160 ms, what is taken is shown in the colour of the one that gets it, and on letting go the line springs back to the seam | `wireSeam` in `kit/models/planner.html` | "rescheduling feel like adjusting a nice little instrument", @peterdev934, https://x.com/peterdev934/status/2136411632096161924. The idea and its five-minute steps; turned upright for a list, drawn afresh, no code or picture taken |
| The Journal's PIN typed a second time: two rows close like a zip, a pair for each right number, the next pair leaning in; a wrong one ringed where it stands | `zipPin` in `kit/models/journal.html` | "password confirmation that closes like a zip", @peterdev934, https://x.com/peterdev934/status/2138651221804372362. The idea and its times; drawn afresh, no code or picture taken |
| A day of the daily reminder is torn off the strip at its left end, swings and drops, a moon stands under it, 0.46 s; put back, it slides up, 0.3 s | `src/pieces/SkipDays.tsx`, `.sk-` in `src/styles.css` | "Skip one alarm. Keep the rest.", @peterdev934, https://x.com/peterdev934/status/2137162579630030926, and the tap on any day from https://x.com/peterdev934/status/2136303423117013054. The idea and its steps; drawn afresh, no code or picture taken |
| A tap on the app in Customise draws a line round that part, which slides from one to the next, 0.18 s, and its name goes into the sentence | `src/lib/point.ts`, `.cu-point` in `src/customise.css` | "Stop describing the button. Just point at it.", @peterdev934, https://x.com/peterdev934/status/2137043296648335815. The idea; ours to a finger, with four whole sentences to tap; no code or picture taken |
| A thing held for 0.32 s lifts (1.03) and goes with the finger; small above a small place; let go, it slides into its new place from where the finger left it, 0.28 s, or back where it was, 0.24 s | `carryTo` in `kit/v1/kit.js`, `.ui-ghost` and `.ui-onto` in `kit/v1/kit.css` | The delay and threshold for touch after SortableJS 1.15 (MIT, https://github.com/SortableJS/Sortable), the landing by FLIP (Paul Lewis, https://aerotwist.com/blog/flip-your-animations/), as the kit's rows already do. Written for the kit, no code taken |
| A bar, the fasting ring and the ends of a night are pulled by a white knob that grows 1.18 under the finger | `slide` in `kit/v1/kit.js`, `.ui-pulls`; `.fs-dial .knob`; `.sl-pull` | The iPhone's own slider. The idea of pulling the thing itself: @peterdev934's ribbon, https://x.com/peterdev934/status/2136394022176370946. No code or picture taken |
| A removed app's icon drops into a slot at the foot of the library and stands there, leaning on the ones before it, 0.42 s | `src/pieces/Tray.tsx`, `src/tray.css` | "I gave deleted files a tray instead of a trash can", @peterdev934, https://x.com/peterdev934/status/2136055537095561599. The idea; no code or picture taken |
| The foot of the card of now in Planner is pulled; the card grows with the finger and the times that move roll over, 160 ms; back on the snappy spring | `wireMore` in `kit/models/planner.html` | The foot of an event in the iPhone's Calendar, and one wheel that moves all of tomorrow, @peterdev934, https://x.com/peterdev934/status/2138647854646211022. The idea; no code or picture taken |
| The two versions of an app lie over each other before Undo; the line between them comes in from the left to the middle and follows the finger | `src/pieces/Versions.tsx`, `src/versions.css` | Version history with Compare and Restore, @peterdev934, https://x.com/peterdev934/status/2131592379060896231, and our own line from Customise (`Before`). No code or picture taken |
| The tape in Budget goes with the finger and rolls on once the grip is near its end; the grip grows a little while it is held, on the snappy spring | `tape` in `kit/models/budget.html`, on the kit's own `UI.slide` | "measuring tape for usage limits", @peterdev934, https://x.com/peterdev934/status/2130899057833120032. The idea only, no code |

## Two of the ten moves he sent on 1 January 2027 (https://www.instagram.com/reel/Dhga_iNRW4_/)

| Move | Where | Made with |
|---|---|---|
| A tapped idea flies into the box in an arc | `src/lib/arc.ts` | the browser's own `animate`, across and up on a curve each |
| A light breathes round the app while it is being changed | `src/customise.css`, `.cu-light` | a still picture whose strength changes, after the light round an iPhone's edge while Siri listens |

Of the other eight, six were there: a switch that stretches, words that change in place, ideas that come in one after another, an app that goes back into its card, the microphone that turns into the arrow, numbers that roll. Two have no natural place: no search icon opens into a bar anywhere (where there is a search, its bar always stands there), and our waits end with the app itself and not with a tick.
