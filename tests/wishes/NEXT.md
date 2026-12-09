# Wish test: what is left (written 9 December, 23:10)

State: app changes for the new blocks are written and compile, `npm run check` passes, but nothing has been
walked in a browser, so nothing is deployed. The live link is app 0.2.0 with the server pointed back at the code
that goes with it (ee95bab). The new server code is saved (ab646de and later) and goes live with the next app.

Small fixes found in round 3, not yet done:
1. A table that shows the best or the worst for each answer (max, min), and a percentage for each answer (win rate by map).
2. One total divided by another ("per": miles per litre, cost per mile).
3. A must-answer field that nothing switches on is always on. (Not views: a stray view can be wrong.)
4. A "see first" answer switches on the fields its number needs.
5. "say": when something cannot be done, say that first, so a long sentence is not cut before it. Check 120 letters fit.
6. Tell Haiku a count narrowed to a stage means "at that stage now".

Then:
7. Browser tests for: changing an entry, a list, zero, a loss, an exact time, a percentage. Then `npm run deploy`, then the server.
8. The automatic run: 200 fresh goals, machine-scored, 50 held back.
9. Put the check code's daily cap back to 200 (it is 800 for tonight). Remove the 02:30 check-in if it is not needed.

Ideas the test raised, for Julian to choose from:
- "Not quite" opens a box and the AI fixes the tool, keeping its entries (covers the missing-assists case and near-miss tools).
- The opener: where no tool exists, 4 in 10 stand-ins took a near-miss button and never reached the AI.
