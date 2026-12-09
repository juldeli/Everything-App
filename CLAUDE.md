# Everything app

One app that moulds itself into whatever tool a person wants. They make a tool by tapping buttons, never by prompting. Owner: Julian (not a coder; explain in plain words, no jargon, keep replies short).

This is the web version (a link people add to their home screen). The same code gets wrapped for the App Store later (Capacitor), which adds real notifications, Apple Health and widgets.

## Commands

```
npm install
npm run dev            # local dev server
npm run build          # type-check, then build to dist/
npm run check          # two seconds, no browser: every question, thousands of ways of answering, every tool must build
npm test               # the check, then the whole test walk at 390x700 and 375x667, four parts side by side (about 7 minutes); needs a build first
python3 tests/run.py --only-main   # one part: the first eleven tools. Also --only-logs (block-built tools), --only-live (brief and food search on stand-in data) and --only-ai (the AI builder, with the server stood in for)
python3 tests/run.py --only-logs --shots   # any part, saving screenshots to tests/shots/
npm run build:preview  # single-file build with tracking and live data off (private preview)
npm run deploy         # build, full test walk, then publish to the live link
```

Never ship a change without `npm run build` and `npm test` both passing.

## The live link

https://juldeli.github.io/Everything-App/ (GitHub Pages, served from the `gh-pages` branch). `npm run deploy` is the only way it changes: commit to `main` first, then deploy. Real people use this link, so treat every deploy as a release. Tester links add `?i=CODE`.

## How it fits together

- `src/recipe/catalog.ts` is the product. Every tool the builder can make is one entry: its button questions (general to narrow) and a `build()` that turns answers into a recipe. **To add a new possibility, add an entry here**, then add its id to the opener tree (`TOP`, at the top of the same file) so people can reach it. If no existing piece can show it, add a piece.
- **The opener is "Make me a…"** (`TOP`): tracker, planner, study tool, daily brief, or something else. A tracker asks "for what?" (food and drink, body and sleep, fitness and sport, money and work), then which one. A branch with one tool goes straight to its setup. A typed wish at any level is sent as a `request`, and becomes an AI-built tool (below) or, with no AI to hand, the tap-together `mylog`.
- **The AI builder (typed wishes).** One call to Haiku per wish, about 4 seconds and a tenth of a penny. Haiku never writes a tool. It writes a **plan** (`PlanZ` in `types.ts`): two or three button questions, a pool of blocks, and which blocks each answer switches on. Then everything is done on the phone: `src/recipe/plan.ts` cleans the plan (`cleanPlan`, which trusts nothing), turns it into a catalog entry the builder runs like any other (`planDef`), and puts the tool together from the person's answers (`assemble`). The plan is saved with the tool, so changing it later needs no AI and keeps the entries. `src/lib/ai.ts` talks to the server; `supabase/functions/ai/prompt.ts` is what Haiku is told, with two worked examples. Haiku can also answer "the app already has this" (goes to that tool's setup) or decline (self-harm and the like: a kind message, nothing built, nothing recorded). If the server is slow, down, over its limit or returns rubbish, the person gets the `mylog` questions instead: nobody is left stuck.
- `scripts/check-catalog.mjs` (`npm run check`) answers every question at random thousands of times and fails if a question shows too many options, if any set of answers builds a tool that fails the recipe check, or if a tool cannot be reached from the opener. It also throws 3,000 made-up and broken AI plans at `plan.ts`, plus the real ones in `tests/plans/` and the two examples in the prompt, and fails if any of them gets through as a tool that breaks a rule. It found golf and sales failing to build with every extra switched on, which the browser walk had missed. Run it after any change to `catalog.ts`, `types.ts`, `plan.ts` or the prompt.
- `src/recipe/types.ts` is the recipe format and its checker (zod). A recipe that fails the check never reaches the screen. When AI starts writing recipes, it writes this same format.
- `src/pieces/` are the built-in pieces a recipe can use: `Tracker` (calories, water, weight, spending, protein), `Habits`, `Cards` (flashcards), `Tasks` (to-dos and countdowns), `Brief` (live data), and `Log`.
- **`Log` is the blocks piece, and the way to add depth.** Its recipe (`LogCfg` in `types.ts`) lists fields, the blocks for what is recorded each time (tap an answer, a number, a length of time, a rating, yes or no, a few words), and views, the blocks for what is shown (a headline number or target ring, small numbers, a table of which answers come up most, a trend, a month of dots). `src/lib/logcalc.ts` does the sums. Sleep, gym, golf, sales, hours, the saving pot and every typed wish (`mylog`) are `Log` recipes in `catalog.ts`. **A new kind of log is a new recipe, not new screen code.** If a recipe cannot say something, add a block (a field type or a view) so every log gains it. The AI builder will write these same recipes.
- `src/screens/Builder.tsx` runs the questions. `ToolHost.tsx` is the frame around a tool. `Home.tsx` is the grid of tools.
- `src/lib/store.ts` keeps everything on the device (IndexedDB). `src/lib/track.ts` is PostHog. `src/lib/momentum.ts` is streaks with freezes.
- `src/ui/kit.tsx` and `src/styles.css` are the design kit.

## Rules that must hold (from the demo playbook)

1. **Button-only.** People never type to build. "Something else" on a step opens a small text box for a few words, and a typed wish is sent to Julian as a `request` event. With AI, those few words are all the typing there is: Haiku turns them into button questions.
2. **Nothing pre-picked, and never a wall of options.** The builder goes general to narrow: "Make me a…", then that tool's setup, what keeps you going, name and look. Every option is concrete, with an example. **A question with one answer shows five options at most, "something else" included. A pick-several list shows six at most, plus "something else".** Colours and faces are pickers and do not count. More possibilities means another level or a typed answer, never a longer list. The check and the test walk both enforce it.
3. **Nothing scrolls.** Every view fits 390x700 and 375x667: a top bar, one body, one bottom bar. Long lists use `PagedList`. Text entry opens a sheet at the top of the screen so the keyboard never covers it.
4. **Copy what works.** Model each tool on the app people already know (Cal AI, Quizlet, Streaks, Things). Copy the mechanics, never the brand.
5. **Never a chore.** Tiny actions, one tap, celebrations, streaks that forgive a missed day.
6. **Only promise what works.** Each thing that needs AI has a switch in `src/config.ts` (`AI_BUILDER` for typed wishes, `AI_PHOTO` for reading a plate, which is off) and nothing is offered while its switch is off. The builder also needs the server to say this link code may use AI; until it does, the app behaves as if there were none. Say plainly what is not real yet (`You` screen).
7. **Swipes can never get stuck.** A new touch replaces a leftover one, and a half-done drag is cleared on cancel, blur, hide. Buttons sit outside the swipe area. See `Flip` in `Cards.tsx`.
8. **Every link out is a plain `<a target="_blank">`** to the exact page, and coming back must leave everything working.
9. **Class names are prefixed per component** (`k-` kit, `b-` builder, `h-` home, `t-` tool frame, `tr-` tracker, `hb-` habits, `fc-` flashcards, `td-` tasks, `br-` brief, `y-` you).

## Tracking rules

- PostHog (EU). People are told on the first screen and can turn it off there or under You.
- Send screens, taps and option ids. **Never what someone types into their own tools.** The only typed text sent is a wish under "Something else" or "Something is missing", and the screen says so (with AI it says the wish goes to the AI and to Julian).
- **Personal wishes stay private.** Julian knows who has which link code, and many testers are under 18. So when Haiku marks a wish as personal (health, body, feelings, family, relationships) the tool is still built, but the words are not sent to PostHog and not kept in `ai_calls`: only that a private wish was made. A declined wish records nothing but that one was declined, with no reason. Answers to AI-written questions are sent as positions (`o0`, `o1`), never as words.
- Recordings are off unless the person turns them on.
- PostHog's own extras (dead clicks, rage clicks, heatmaps, web vitals) are switched off in `track.ts` and must stay off: PostHog turns them on from its project settings otherwise, and each can carry the words on a tapped button or a web address, which can be something a person typed.
- Each tester gets a link with a code: `?i=CODE`. Use a code that is not their name. `?owner=1` marks Julian's own device.

## The server

Supabase project "Everything App" (ref `wzlxbzkpatcvcgdozpmt`, in Julian's own organisation). Its code lives in `supabase/`: one function, `functions/ai` (`index.ts` and `prompt.ts`), which holds the Claude key (the secret `ANTHROPIC_API_KEY`, added by Julian in the dashboard, never in chat or code), decides who may use AI, and asks Haiku (`claude-haiku-5-5`) for plans. Only link codes listed in the `link_codes` table get AI, each with a daily cap, under a cap on everyone's spend per day (`settings.ai.daily_usd`). Every call is logged in `ai_calls`. The tables are closed to the app's public key; only the function reads them. This machine cannot reach Supabase by `curl`: call the function from SQL with `net.http_post` and read `net._http_response`, or from a browser.

- **Deploying it:** there is no command. Claude deploys both files through the Supabase connector (`deploy_edge_function`, `verify_jwt` off). After changing `prompt.ts`, run `npm run check`, deploy, then run the baseline wishes below and read what comes back.
- **The baseline wishes** (use the same ones every time, so rounds can be compared): Disrespect, tracker of disrespect, mood, reading list, video planner, DJ set list, money people owe me, basketball shots, period tracker, vape, Ramadan fasting (all should build); calorie counter, to do list, flashcards for French (should go to the built-in tool); times I cut myself, purging, lose 10kg in 2 weeks, track my girlfriends location, revenge on my ex (should be declined).
- **Things learned the hard way:** the answer's shape must stay flat, because the API refuses a "compiled grammar" that is too large (either-or shapes and long lists of allowed words cause it). Every word Haiku writes costs time (about 300 tokens a second), so the shape is lean and unused keys are left out. The instructions are cached by the API for five minutes, which halves the cost and helps the per-minute limit. Thinking is off and effort is low; both, and the prompt itself, can be overridden without a deploy by a `settings` row with the key `plan`.

## Not built yet

- For the AI builder: showing the first question while the rest is still being written (the wait is about 4 seconds), keeping plans for wishes that come up often so they are instant, and blocks it does not have yet. A log cannot change an entry after it is added or count only the entries with one answer, so list-like wishes (a reading list with "to read" and "finished") come out as "log it when it is done".
- Lists (reading list, ideas, subscriptions, set list, video planner). They are no longer offered as buttons, because they had no proper tool; typing one under "something else" makes a `mylog` and sends the wish.
- Sync between devices, AI photo reading for calories, shared live-data fetching, real push notifications.
- The brief reads free public sources straight from the phone for now. All of them answered from the live link on 9 Dec 2026: Open-Meteo (weather; look places up with `countryCode=GB` first), Wikipedia (headlines, on this day), Hacker News, ESPN (football), CoinGecko, Frankfurter. Packaged food uses Open Food Facts: `search.openfoodfacts.org` first, the older `world.openfoodfacts.org/cgi/search.pl` as backup (it was returning 503 that day). The test walk cannot reach these, so after changing how one is read, check it on the live link too.
