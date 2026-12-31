# Everything app

One app that moulds itself into whatever tool a person wants. They say it in one line, tap a few answers, and the app is written while they answer. Owner: Julian (not a coder: explain in plain words, no jargon, keep replies short, no em dashes).

It is a web link people add to their home screen, and the same code is the iPhone app for the App Store (Capacitor, `ios/`). It must be on the App Store; never push web-first again (Julian, 11 December). Its name on phones is **Everything**; on the App Store it is "Everything App: Made For You".

**This file is the short core (since 22 December 2026).** Everything else that used to be here is in `docs/notes/`, word for word, one file for each topic: see "Where the rest is" at the end. Add new notes there, in the file that owns the topic; only a rule that every session needs goes here. Keep this file under 25 KB.

## Start here: the company brain and three skills (18 December 2026)

- **Read the project docs `claude/Company brain.md` and then `claude/Handoff.md` at the start of every session** (any `claude/NAME.md` is the file `/mnt/project-files/knowledge/claude/NAME.md`; read it again just before you change it): where every fact lives, the current numbers, what waits on Julian. Write each new decision, number or lesson back to the doc that owns it, with its source and date, and add a Timeline line there when a version goes live.
- **"Go" means the whole list** (Julian, voice, 20 December 2026, 22:34: "If there's stuff on a list to do and I say go, I don't want the AI to be done until it does everything on the list"). The queue is "The list" in `claude/Handoff.md`.
  1. Work the queue until it is empty. Finishing one job is never a reason to stop or to report and wait: re-read the brain and the queue, then start the next job in the same turn.
  2. A job that needs Julian does not stop the list: finish its deck or question, put it in `claude/Picks for Julian.md`, build your own suggested option behind its test switch meanwhile, and go on.
  3. Never end a turn with open jobs unless every one is blocked: his money, his key, his pick with nothing else left to do, or a tool that is down. "I have done a lot" and "a good place to pause" are not blocks.
  4. If a turn must end anyway (length, a restart, a long test run), schedule a message to yourself a few minutes later that says "continue the queue" (`send_later`) and say so in the brain.
  5. What he says mid-run joins the queue (first if he says "now"), then the list carries on from where it was. If the same fault comes back a third time, stop guessing: take a picture of the exact screen he is looking at, say in one line what you see, and fix that.
  6. The last message of every run is a list: done, not done and why, and what waits on him. Never "done" when it means "done for now".
- **Any screen, icon or animation work loads `copy-top-app` first, then Impeccable for looks and `animate` for movement. Before anything goes to Apple, run `apple-appstore-reviewer`.** (Julian, 23 December 2026: he sent the videos so that their skills are used, not written down.) On Everything's own screens `copy-top-app` beats `antialgorithm`, which stays for names, words and drawings. **No animation is written from scratch:** each starts from a named library or a finished file, listed in `design/motion-sources.md` with its link, version and licence. Every deck's notes say which skills were used.
  - All in `.claude/skills/`, pinned, with licence and SOURCE.txt: `copy-top-app` (his method), `impeccable` (its detector: `scripts/impeccable detect`), `animate` (Motion's own), `react-view-transitions` (Vercel), `ui-moments` (twenty physical controls, code in its `moments/`), `logo-animation`, `unslop` (@heydamir, CC BY: keep the credit), `limora-unslop`, `apple-appstore-reviewer`. If one does not show, open its `SKILL.md` and follow it. `node scripts/skills-check.mjs` (in `npm run check`) fails if one is missing.
  - Never switch on Impeccable's hooks. Never call Limora: it is a paid drawing service, and that part of the skill waits for Julian's yes.
- **Three skills** (if one does not show as a slash command, read its `SKILL.md` and follow it; that works the same):
  - **company-brain** (ours, `.claude/skills/company-brain`): always. A fault or request that comes up twice becomes a file: here, a measured check in `tests/faults.md`.
  - **antialgorithm** (mankidev, MIT, commit c40b602, `.claude/skills/antialgorithm`): for the creative layer only: an app's main drawing, its name, its words, the first screen's idea, the "Make another" ideas and the store page's words. Never the working parts, which keep copying what the leading apps do (Julian, 10 and 13 December); his rules win over the skill. Run its scripts with `ANTIALGORITHM_HISTORY=tools/antialgorithm-history.jsonl` and commit that file, because a cloud session forgets anything else.
  - **gstack** (Garry Tan, MIT, Core pack at 4b9f09c): before any push that touches the paywall, the server functions or stored data, run `tools/gstack-install.sh` (about 15 seconds; a second run does nothing), then `/review --army`. It raises false alarms: check each finding before acting on it, and turn each real one into a measured check. Skip `/gstack-ship` (built around pull requests; we push to main) and `/qa` (our walk does more).

## Commands

```
npm install
npm run dev            # local dev server
npm run build          # type-check, then build to dist/
npm run check          # ten seconds, no browser: questions, every tool, the AI's shapes, the seal's text, old saved tools
npm run test:changed   # the everyday test, in the cloud, free: only the parts that what changed can touch, on the iPhone's engine
npm run test:release   # every part, once for each version, on the exact code that goes out. Nothing can be deployed without it
ONLY="live ai-1-2" bash scripts/try.sh   # some parts alone: what failed, once it is mended. --list says which it would be, --no-wait comes back at once
bash tests/part.sh     # the names of the parts; with a name after it, that one, here
npm test               # every part on this machine, one after another: hours. Only when the cloud is down
python3 tests/run.py --only-main|--only-logs|--only-live|--only-ai   # the walk, one part (add --shots for pictures)
bash scripts/kit-build.sh             # builds the ready-made apps into kit/out (needed by the four below)
python3 tests/apps.py APP APP         # taps every control of a ready-made app; no names walks all 67 pages (about 90 minutes)
python3 tests/laws.py breaker|exam|sweep|same|all   # the laws of layout, and the test of the checker itself
python3 tests/health.py               # what our health apps say, what each app sends to Claude, and all 32 opened with old saved data
python3 tests/lint.py                 # the look check finds planted faults, and none on the ready-made apps
python3 tests/escape.py               # 116 hostile apps against the seal, two browser engines (about 12 minutes)
python3 tests/sealed.py               # what a sealed app may still do
npm run build:ios      # the iPhone app's pages into dist-ios and into ios/
npm run old:keep       # before a release that changed the recipe files; commit the file it writes
```

Never ship without `npm run build` and `npm run test:release` passing. Before a build for people outside: the age rating and the privacy label, `docs/notes/app-store.md`, "Before each release". **How the test stays quick (Julian, 24 December) is done by `tests/speed.py`, not by remembering:** longest part first, only what changed, no part over 15 minutes, no new pause without a reason (`# timing: why` on its line), nothing out without a full pass. `tests/speed-map.txt` says which file touches which parts: a new file with no rule there runs everything, so give it one. A part that failed is run again by itself; what a mend touches runs again too. While a run goes on, do the next job.

## Where a release goes: TestFlight only

**Nothing new goes to the web link** (Julian, 25 December 2026: "stop publishing anything to the weblink cus i only use testflight now"). `npm run deploy` refuses. https://juldeli.github.io/Everything-App/ stays as it is, at 0.97.0: the iPhone app opens its privacy and help pages, the testers' page is there, and people still use it, so the server must keep answering that version.

A release: `main` has the tested commit, then `gh api -X POST repos/juldeli/Everything-App/actions/workflows/testflight.yml/dispatches -f ref=main`. If the recipe files changed it stops and asks for `npm run old:keep`. **What he has to try goes under You, "New designs"**, in the TestFlight build alone (`TESTER`, `TRY_KEY`; `docs/notes/app-store.md`). The switches on a link below are now for our own tests here.

**Every version push also rewrites the project doc `claude/Handoff.md`'s "State" and list** (Sunday review, 20 Dec; it fell behind three times), `claude/Picks for Julian.md`, and the brain's "Where we are".

**Julian's standing yes, 24 December 2026: go live without asking.** When the full test has passed on the exact code, put it live: our server functions and TestFlight builds for his own phone. Write down the way back first. Afterwards one real app and one real change, inside the money already allowed; if either fails, put the old version back at once, mend, test, try again. Then tell him in one line what changed. **Still his yes each time:** money, anything sent to Apple, anything that reaches other people (the public link, inviting, posting, link codes), anything that cannot be undone, and turning a safety rule off. If auto mode blocks a deploy, do not work around it: put it on `claude/Picks for Julian.md` and go on. After every release say what to look at and where in the app. This is about publishing the app. It does not cover giving anyone else a link, adding a link code, or anything that spends money: those still wait for his say.

## How it works, in short

- **The way through:** first screen (`Start` in `src/screens/Home.tsx`) → the wish → `src/screens/Journey.tsx`: the AI's looks and questions (`ask`), the designed page (`design`), the code (`code`), with font, colour, name and bringing things in answered while it is written → unseen checks → saved under `app:<id>` → opened in a sealed frame (`src/pieces/AppFrame.tsx`) under a strip of ours (`ToolHost.tsx`). A change (`Make.tsx`) is asked for as edits first, a whole page only if they do not fit, and checked again.
- **32 kinds are made by hand** (`kit/models/*.html`, listed in `src/lib/models.ts`). A wish for one of those kinds gets that page, dressed in the picked look; extras go in as one AI edit. People never hear the words "hand-made".
- **A named app** is looked up on the App Store and built to a brief from its page and pictures (`supabase/functions/make/names.ts`), under a name of its own.
- **The kit** (`kit/v1/kit.css`, `kit/v1/kit.js`, `window.UI`) is written into a page each time it opens (`withKit`), never saved with it. A change to it changes every ready-made and AI app at once, so all 67 pages are walked again.
- **What each kind is asked** is one table (`src/lib/kinds.ts`). What brings people back to each kind is another (`src/lib/brings.ts`).
- **Everything is kept on the phone** (`src/lib/store.ts`; on the iPhone also as files). `d:<id>` is what an app saved.
- **The older tap builder** (`Builder.tsx`, `src/recipe/catalog.ts`) is for under 13s on the iPhone and for when there is no AI.
- **The paywall is built and switched off** (`PAY_LIVE` in `src/lib/plan.ts`). **Test switches on a link:** `?pay=1` (with `&v=a|b|c|0`, and `&shop=`, `&as=`, `&keep=` for every case of buying: `docs/notes/paywall-and-phones.md`), `?found=1`, `?promise=1`, `?depth=0|1`, `?look=<ids>` or `look=all`, `?ask=1`, `?apple=1` (the App Store version, below), `?land=1` or `3` (the first screen with twelve apps, each turning into the next, then one question; `LANDING` in `src/config.ts` makes it everybody's; `&from=<kind>` for somebody sent by a video), `?film=1` (for filming: a new app's tips wait until it has been left once), `?designs=1` (the five finished designs, `docs/notes/making-apps.md`), `?shelf=1` (the ready-made apps without the AI), `?feel=1` (six moments with a feel of their own, or any of `first,wait,reveal,open,runup,back`: `docs/notes/our-screens.md`), `?small=1` with `?pay=1` (five small ready-made apps open to everybody), and the looks waiting for his pick: `?lib=1|2|3` (the library and Make another), `?you=0|2` (You: the one before, and the other look), `?qs=0` (the build questions before 26 December), `?cust=1` (Customise; with either, `&pics=1` shows the choices as real objects), `?wait=1|2` (the wait), `?apple=1&menus=1` (every app's menu, the age question, the Claude question, the safety page). They all go through `LINK` in `src/config.ts`, which is empty in the iPhone app (Apple 2.3.1 and 2.5.19: nothing hidden or dormant).

## The App Store version (since 0.86.0, 22 December 2026)

- **One switch:** `STORE` in `src/config.ts`. Always on in the iPhone app; on the web link only with `?apple=1`. Everything a person would see differently for Apple goes behind it, so testers see no change until Julian says. `NATIVE` is only for what a phone alone can do. Nothing asks who is looking: no reviewer mode, ever.
- **The new server is live** (22 December, his yes): all functions run one commit of the branch `server-next`, and its database files are in, all but `supabase/migrations/20261222_5_settings_log.sql`, which is NEVER run. Making an app in the App Store version works. `make-t1` runs the next one first.
- **What must be true first:** `tests/launch.md`, 75 rows. **A server goes live before an app that needs it** (22 December: seven of our own apps asked the live server for jobs it did not know). A row is ticked only when its proof passes on the joined code.
- **How releases are made (24 December):** the work lives on the GitHub branch `next`: one commit on top of `main`, everything since the last release. Commit there as you go. `main` gets one squashed commit for each version, then `next` starts again from it. Tests go to `try` by themselves (`scripts/try.sh`), the server's code to `server-next`. The old branches `apple`, `w-*` lived in the old build machine and must never be pushed: their history holds the private list of test wishes. That list is in the database table `test_wishes`.

## Rules that hold everywhere

1. **A fault he reports becomes a measured check** (`tests/faults.md`), never only a written rule. The check comes first: it fails on the old code, then passes on the mended code, in the same round. **What he says about one app is a principle for every app of that kind** (24 December): it goes into the AI's rules, the kit and a check, and it is done when an app of that kind that he has never seen passes.
2. **Decks for big screens only** (Julian, 24 December; replaces "every visual change is a deck first"): the first screen, the build flow, the library, the pay screens, a whole mini app redrawn, or anything that changes how people move through the app comes as a short Slides deck of real screens in drawn iPhones (`tools/deck/iphone-frame.py`), with films of what moves and our pick built behind a switch. **Small things** (icons, words, colours, spacing, small moves, a menu's look) go straight in, through `copy-top-app` and the checks, and are listed in the build's note. Faults ship without asking.
3. **People's apps and data must always open.** Never rename a store key, never change the shape of saved data without reading the old one, never tighten the recipe format (`src/recipe/types.ts`): loosen it, add to it, or turn the old shape into the new one as it is read. `tests/old-tools/` guards it.
4. **No blanket features** (Julian, three times). A streak, reminder, milestone or anything else goes into a mini app only if its kind's row in the table has it or the person asked. Mini apps must not all look the same.
5. **Copy how the leading apps of a kind work and how deep they go; never their name, logo, artwork, characters or wording.** Look them up, do not remember them. Real people are never drawn or named.
6. **Every drawn phone is an iPhone's shape** (`--phone-ar`), and is either whole or plainly its top half (`PHONES_JS` in `tests/run.py`). He raised this five times.
7. **The laws of layout pass on every screen** (`src/lib/laws.ts`). If one misses a fault, fix the law, not the screen.
8. **Words:** plain and short, British spelling, no em dashes, no exclamation marks, no emoji, no jargon. App names say what the app is. Never "AI", "builder" or "maker" in the promise ("Say the app you want. It's on your phone."). No mascot.
9. **Questions:** five options at most with one answer, six when several count; never a Skip (each question has its own words for no answer); never offer what every app already is (free, private, no ads); never ask what the wish already said.
10. **Only promise what works.** No made-up numbers, reviews, users or science, anywhere.
11. **Apple, never crossed:** apps never leave ours (no exporting, no publishing); they reach the internet only through our server, and nothing on the phone but what our own sheets hand over; it is never called an app builder, and never sold with another brand's name. The library never looks like a phone's home screen (2.5.8). **A change on the server never switches on something Apple's reviewer has not seen.**
12. **Text boxes are 16px or more, taps 44 points, motion goes with Reduce Motion, swipes never get stuck** (a new touch replaces an old one).
13. Class names start with their component's letters (`k-` kit, `h-` home, `jn-` journey, `ap-` a written app's frame, `y-` You, `pw-`/`pv-` paywall). Links out are plain `<a target="_blank">`.

## What leaves the phone

Screens, taps and option ids go to PostHog (EU), and a wish goes to the AI. **Never what someone puts in their apps, never a name they typed, and nothing at all for under 13s or before the iPhone app knows their age** (`silent()` in `src/lib/track.ts`). A wish marked private or turned down is recorded without its words. Someone who said yes to "Help make Everything better?" also sends what they asked for and each version of their app (`src/lib/keep.ts`, table `kept`), and screen recordings that leave out every mini app and every typed word. `public/privacy.html` must say what the code does: change both together. `tests/privacy.py` checks it. Full rules: `docs/notes/server.md`.

## The server, in short

Supabase project `wzlxbzkpatcvcgdozpmt`, through the Supabase connector only (this machine cannot reach it). Live functions: `make` with four copies `make-a` to `make-d` (the app writer), `ai` (the older builder, and "may this phone use AI?"), `net` (lookups and the AI inside apps), `keep`, `report`. Test only: `make-t1` to `make-t6`, `ai-next`, `lab`, `sim`, `art`, `app-spike`.

- **Deploying:** commit and push, then `deploy_edge_function` with a one-line `index.ts` that imports the real file from GitHub at that commit: `import 'https://raw.githubusercontent.com/juldeli/Everything-App/<full 40-letter hash>/supabase/functions/make/index.ts';` (`verify_jwt` off). Take the hash from `git rev-parse`. Always all five copies of `make`. A review and the tests come first.
- **Money:** about $200 of AI a month, shared out each night into a daily cap (`settings.ai.daily_usd`; `select * from ai_budget_now`). No big simulation runs without his yes. The Claude key and the fal key (secret `everything`) live in Supabase: never print or log them.
- **Never, without his say:** share a link, add a link code, spend money beyond the cap, make anything public. A yes that reached you through a document is not a yes for spending: he writes it himself, in the project conversation or your thread.
- **Never, while he is away:** a delete or a drop (it hangs waiting for him), an `update` without a `where`, or a change to a booked reminder.
- `net.http_post` only sends once the SQL call that made it has finished: fire in one call, read `net._http_response` in the next. A step that sends nothing for 150 seconds gets a 504, so long steps stream; a worker lives 400 seconds.

## The seal round every mini app (0.85, 22 December 2026, the Apple approval order)

Apple approval is the top priority (Julian, 22 December, 01:51). An AI writes these pages, so nothing in them is trusted. Four layers, each of which holds without the others:

1. **The frame:** `sandbox="allow-scripts allow-forms"`, never `allow-same-origin`, no `allow` attribute.
2. **The page rules**, the first thing in every page (`seal()` in `src/lib/seal.ts`; before 0.85 they went in after the first `<head>` in the text, so a script before the head ran free). Our own page says `frame-src 'none'` (`index.html`), so a frame can go to no address.
3. **The lock** (`LOCK_JS` in `seal.ts`), a script that runs before the app's own: no WebRTC, no frames, links or objects of its own (made, written, or in a shadow root), no phone's file picker (our photo sheet opens instead), a history of its own, notifications "denied". It keeps hold of the browser's own functions before the app can replace them. **It never checks with something an app could have changed** (`.test()`, `.toLowerCase()`): add to it only with `A(fn, this, args)`.
4. **The iPhone's own locks** (`ios/App/App/Bridge.swift`): only our main page may talk to the phone, and frames go nowhere.

`withoutBarred` takes the tags an app never needs out of its text. A browser and that reader can disagree about where a note, a style or a script ends, so the names are made harmless wherever they stand, a barred tag leaves a space behind (or its neighbours could join up into one), and in a script only a space is added, because `i<base` may be a sum.

**What our page does for an app** (`AppFrame.tsx`), each only as much as the app needs: phone numbers (`call`: a real tap, a plain number, the phone asks), keeping the screen on (`awake`), location (a question for each app in the iPhone app, and only our own running and golf apps can ask at all), the AI (a question for each app in the iPhone app, and only within 90 seconds of a tap; `?ask=1` shows both questions on the web), photos (our sheet, every time). A position never leaves inside a lookup or a question. What is sent to the AI about a fault never quotes the person's own words (`plainFault`, `plainErr`).

**An app that freezes** is noted before it starts (`src/lib/guard.ts`) and shows as a still picture next time, so one bad app can never lock someone out of their library. On the iPhone the shell opens a new page by itself after ten silent seconds (`ios/App/App/SignOfLife.swift`).

**Copying** is refused in a sealed frame by Chrome, so every Copy button failed on the web link; the lock falls back to the older way. In the kit: `UI.copy(text, 'Copied 12 entries')`, which says so only when it is true.

**Tests:** `python3 tests/escape.py` opens 116 hostile apps through the real door in Chromium and WebKit; none may get out (`DIST=` a build, `--only=name,name`). `python3 tests/sealed.py` checks what an app may still do. `tests/ios/escape.html` tries the native bridge on a simulated iPhone in the cloud build, with the locks off (it must get out) and on. The quick check has the same tricks as text. A new way out goes in as a case first, then the fix. **Never put a hostile test app on the live server or in `kept`.** Playwright's `evaluate` counts as a tap: a test of "with no tap" must let the app's own timer act.

## This machine, and working with helpers

- Two cores. Pictures and layout checks use an iPhone's fonts with `FONTCONFIG_FILE=tools/sim/fonts.conf`. Playwright has Chromium and WebKit. `itunes.apple.com` and `mzstatic` answer from here (a 403 after a few quick searches); Supabase and github.io do not.
- One writer to `main` and to the live server. Each helper gets its own worktree and branch, a brief that names its one job, the files it may touch, what to hand back and when to stop, and never pushes, deploys, spends or writes to the database. **WebFetch stops a helper dead until Julian approves it: tell them to use WebSearch or curl.**

## Where the rest is

| File in `docs/notes/` | What is in it |
|---|---|
| `making-apps.md` | How the AI makes an app: every step, every rule given to it and why, named copies, motion, looks, lookups, the kit in AI apps |
| `kit-and-ready-made-apps.md` | The design kit's parts and moves, and each ready-made app as it was built |
| `ready-made-apps-in-full.md` | What each ready-made app does today |
| `our-screens.md` | First screen, library, strip, You, look links, transitions |
| `paywall-and-phones.md` | The paywall, the wait, previews, how a phone is drawn |
| `checks.md` | The laws, the look check, the tap check, "things real apps never have" |
| `server.md` | The server in full, the wish test, tracking and what is kept |
| `app-store.md` | The iPhone app, Apple's rules and precedents, the name, the icon |
| `how-it-fits.md` | The older builder, blocks and recipes |
| `simulations.md`, `julian.md` | Simulated people; Julian's folders, videos and build list |

A comment in the code that says "CLAUDE.md, <title>" means a section now in one of these: `grep -rn "<title>" docs/notes`.
