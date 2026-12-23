# Every animation, and where it comes from

Julian's rule (voice, 23 December 2026): no animation is written from scratch. Each starts from a named library or a finished file; only colours, size, words and speed may change. If nothing fits, the phone's plain move. Whoever adds or changes a move changes this list in the same commit. Reduce Motion always gets a calm version.

**State on 23 December 2026: not finished.** The third table is what still has to go.

## Taken from a library, on trial behind a switch
| Move | Switch | Source | Version, licence |
|---|---|---|---|
| Between screens, and the swipe back | `?mv=1` (branch only) | Ionic, https://github.com/ionic-team/ionic-framework | `@ionic/core` 9.1.1, MIT. Beat `@capgo/capacitor-transitions` 8.1.9 (a swipe begun on a button did nothing) and `@ssgoi/react` 8.0.0 (four blank frames), filmed on the same path |
| A card grows into its app and back; pulled down by its bar; poster films | `?lib=1`, `2`, `3` (branch only) | Motion, https://github.com/motiondivision/motion | `motion` 15.0.3, MIT |
| The Make another row landing on its margin | live | the browser's own scroll-snap | none needed |
| The number on You rolls | `?you=1`, `2` (branch only) | NumberFlow, https://github.com/barvian/number-flow | 0.6.2, MIT (its times and curve) |
| You's sheet pulled past its end | the same | use-gesture, https://github.com/pmndrs/use-gesture | 10, MIT (its rubber band) |

## The phone's plain moves, live
| Move | What it is |
|---|---|
| Screens in from the right and back, a sheet up and down, a card or list closing up | an iPhone's own push: cubic-bezier(.32, .72, 0, 1), the curve Ionic uses for it (MIT, link above) |
| A thing settling into place | cubic-bezier(.22, 1, .36, 1), from unslop by Damir Sokolovsky (@heydamir), https://github.com/heydamir/unslop, commit 7b01aa9, CC BY 4.0: keep the credit |
| Fades: tips, notes, a new name, a picture giving way to the app | a plain fade, 0.15 to 0.25 seconds |

## Still our own, and what takes its place
| Move | Where | Goes when |
|---|---|---|
| An app opening out of its card, and closing into it | `src/screens/ToolHost.tsx`, `vt-grow`, `vt-shrink` | Julian has picked a library look: Motion's layout move, or Ionic's push |
| The menu when a card is held; the card that shrinks as it is removed | `Home.tsx`, `h-pop`, `h-lift-in` | Motion `AnimatePresence`, with the library look |
| Sheets that drag | `src/ui/kit.tsx` | `react-modal-sheet` 5.7.1, MIT, once tried beside ours on the same path |
| The steps of making an app, the picture building up, the percentage | `Journey.tsx`, `jn-`, `mv-step` | the build and wait looks (`?wait=`, `?qs=`): Motion and NumberFlow |
| The waiting game | `src/ui/keepy.tsx` | the same deck: he may not want a game at all |
| The paywall's phone, and its pages | `PayV.tsx`, `pv-`, `pw-` | Motion, before the paywall is switched on |
| Six moments with a feel of their own (`?feel=1`) | `feel.css`, `feelb.css`, `feelc.css`, `Back.tsx` | nobody sees them; dropped or redone with Motion |
| The landing screen's changes (`?land=`) | `src/pieces/land/` | shards is his pick: Motion's layout moves or GSAP Flip, from a published example |
| Inside our mini apps: a wave, a flame that sways, stars that twinkle, a number that rolls | `kit/v1/kit.css`, `ui-` | loops of plain place and turn. Looked at once Everything's own screens are done |
