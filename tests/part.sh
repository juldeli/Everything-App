#!/usr/bin/env bash
# One part of the whole test, by its name (22 December 2026). tests/all.sh runs them one after another on this machine, which takes hours;
# .github/workflows/test.yml runs them side by side on GitHub's own machines, which takes about half an hour and costs nothing, because this
# repository is public. Both take the names from here, so a new part goes into this file and nowhere else.
#
#   bash tests/part.sh                the names, one on a line
#   bash tests/part.sh --cloud        the same, with the long ones split up for the cloud
#   bash tests/part.sh native         runs that one, and ends with 0 when it passed
#   bash tests/part.sh native-webkit  the same in one of the two browser engines
#   bash tests/part.sh apps-3-8       the third of eight shares of our own apps' pages
#
# The cloud takes them longest first, and an ordinary push only the ones that what changed can touch: tests/speed.py.
#
# It needs a build first: dist/ (npm run build), kit/out (scripts/kit-build.sh) and, for most parts, the iPhone app's pages in $IOS
# (VITE_NATIVE=1 npx vite build --outDir "$IOS"). What is missing is built.
set -uo pipefail
cd "$(dirname "$0")/.."
export WEB="${WEB:-$PWD/dist}" IOS="${IOS:-$PWD/dist-ios}"
export DIST="$WEB" NATIVE_DIST="$IOS" # the names some of them know these two by
export FONTCONFIG_FILE="${FONTCONFIG_FILE:-$PWD/tools/sim/fonts.conf}" # words as wide as on an iPhone

ALL=(quick main logs live ai apps mended lint sheet_cover laws crit streaks escape sealed heavy worn selftest health privacy ready native survive first landing rise consent sheets library lib2 pay plans2 freefix privacy2 plan planflow links feel feelb feelc fixwalks fixwalks2 shell reviewer reviewer2 another keepy moves jumps change opts less tips listen game play menus askpics stage halfway ends testers uncover ease felt american)
CLOUD=(quick main logs live ai-{1..2}-2 apps-{1..34}-34 mended-{1..8}-8 lint sheet_cover laws-{1..4}-4 crit-chromium crit-webkit streaks escape-chromium escape-webkit sealed-chromium sealed-webkit heavy-chromium heavy-webkit worn-chromium worn-webkit selftest-chromium selftest-webkit health privacy ready native-chromium-{1..2}-2 native-webkit-{1..2}-2 survive-chromium survive-webkit first landing rise-chromium rise-webkit consent sheets library lib2 pay plans2 freefix privacy2 plan-{1..5}-5 planflow-{1..2}-2 links feel-chromium-{1..2}-2 feel-webkit-{1..2}-2 feelb-{1..4}-4 feelc-{1..2}-2 fixwalks fixwalks2-{1..2}-2 shell-chromium shell-webkit reviewer-chromium-{1..2}-2 reviewer-webkit-{1..2}-2 reviewer2-chromium-{1..4}-4 reviewer2-webkit-{1..4}-4 another-chromium another-webkit keepy-chromium keepy-webkit moves-chromium moves-webkit jumps-chromium jumps-webkit change-{1..2}-2 opts-{1..6}-6 less tips-chromium-{1..4}-4 tips-webkit-{1..8}-8 listen-chromium listen-webkit game play menus-chromium menus-webkit askpics halfway-chromium halfway-webkit stage-chromium stage-webkit ends testers uncover-{1..2}-2 ease-chromium ease-webkit felt-chromium felt-webkit american-{1..3}-3)

name="${1:-}"
[ -z "$name" ] && { printf '%s\n' "${ALL[@]}"; exit 0; }
[ "$name" = --cloud ] && { printf '%s\n' "${CLOUD[@]}"; exit 0; }

share='' # "2-3" is the second of three shares: every share together is the whole part, and no share is nothing (tests/speed.py, LONG)
[[ "$name" =~ ^(.+)-([0-9]+-[0-9]+)$ ]] && { name="${BASH_REMATCH[1]}"; share="${BASH_REMATCH[2]}"; }
engine=''
case "$name" in *-chromium | *-webkit) engine="--engine=${name##*-}"; name="${name%-*}" ;; esac
case "$name" in reviewer | american) ;; *) export PYTHONPATH="$PWD/tests/british${PYTHONPATH:+:$PYTHONPATH}" ;; esac # a British phone, where a test says nothing else
known() { case " $* " in *" ${share:-whole} "*) ;; *) echo "There is no share $share of $name"; exit 2 ;; esac; }

built() { [ -f "$WEB/index.html" ] || npx vite build --logLevel warn --outDir "$WEB" --emptyOutDir; }
phone() { [ -f "$IOS/index.html" ] || VITE_NATIVE=1 npx vite build --logLevel warn --outDir "$IOS" --emptyOutDir; }
kit() { [ -d kit/out ] || bash scripts/kit-build.sh > /dev/null; }

case "$name" in
  # No browser. Every question and every way of answering it. Whether the suggestions fit: 63 made-up people and 4,000 random ones. The
  # server's safety work, with no network and nothing spent. A step of an app being made goes on when the phone cannot listen: the server's
  # half of it. Somebody who means to run up the AI bill, against every limit there is (without --rules it plays all twenty-seven attacks,
  # some minutes). Making and changing an app for less. The iPhone app's own check: nothing hidden in it, its permissions, its locks. Every
  # word in it read against the list of words it may not hold.
  quick)
    python3 tests/speed.py guard && python3 tests/secondgo.py && npx tsc --noEmit && npm run check && node scripts/rank-check.mjs && node scripts/server-check.mjs &&
      node scripts/hold-check.mjs && node scripts/abuse-check.mjs --rules && node scripts/cost-check.mjs && node scripts/ios-check.mjs && node scripts/words-check.mjs
    ;;
  # The browser walk, in four parts.
  main) built; PORT=8791 python3 tests/run.py --only-main ;;
  logs) built; PORT=8792 python3 tests/run.py --only-logs ;;
  live) built; PORT=8793 python3 tests/run.py --only-live ;;
  ai) known whole 1-2 2-2; built; PORT=8794 python3 tests/run.py --only-ai ${share:+--size=${share%-*}} ;; # a share: one of its two sizes
  # Every one of our own apps (kit/models): every control tapped two levels deep, and no words out of their box. Those that passed and have
  # not changed since are skipped (tests/apps-pass.json).
  apps)
    kit
    if [ -n "$share" ]; then
      # shellcheck disable=SC2046
      python3 tests/apps.py $(ls kit/out/*-demo.html | xargs -n1 basename | sed 's/-demo.html//' | sort | awk -v n="${share%-*}" -v of="${share#*-}" '(NR - 1) % of == n - 1')
    else
      python3 tests/apps.py
    fi
    ;;
  # Every fault mended in our own apps on 30 December 2026: a check for each, in tests/mended.
  mended) kit; python3 tests/mended.py ${share:+--share=$share} ;;
  # The look check finds every borrowed part on a page made of them, and none on our own apps.
  lint) kit; python3 tests/lint.py && python3 tests/smallmoves.py ;;
  # Every tab and button of our 32 apps as an American phone shows them: no British word left.
  american) kit; python3 tests/american.py ${share:+--share=$share} ;;
  # A sheet that opens can be tapped, in the apps the AI wrote (22 December: in two of three of them none could).
  sheet_cover) python3 tests/shared.py && python3 tests/sheet_cover.py && python3 tests/pick2.py && python3 tests/raised.py ;; # small tests of the kit by itself
  # The laws of layout (21 December): the breaker (passing screens broken on purpose, every break caught), the exam (every fault to the eye
  # that Julian has reported, caught cold) and the sweep (no law broken on any of our own apps, any tab, two sizes).
  laws)
    known whole 1-4 2-4 3-4 4-4; kit
    case "$share" in
      1-4) python3 tests/laws.py breaker,exam,same ;;
      4-4) python3 tests/laws.py large ;;
      2-4 | 3-4) SHARE="$((${share%-*} - 1))-2" python3 tests/laws.py sweep ;;
      *) python3 tests/laws.py ;;
    esac
    ;;
  # What a fresh look found in calories, habits and meals (22 December), the apps opened as people have them: photos, long names, empty.
  crit) built; kit; PORT=8811 python3 tests/crit.py $engine && python3 tests/plate.py $engine && python3 tests/wallet.py $engine ;;
  # What brings people back (22 December): real taps from day to day in the eight apps that count days in a row, no app that opens on a
  # nought, every tab on day one, look-ups that bring nothing, and what the version before saved.
  streaks) kit; python3 tests/streaks.py ;;
  # The seal round every mini app (22 December, the Apple approval order): hostile apps opened through the real door, none of which may get
  # out, then everything an app may still do.
  escape) built; PORT=8795 python3 tests/escape.py $engine ;;
  sealed) built; PORT=8797 python3 tests/sealed.py $engine ;;
  # An app somebody has used for years: full, nearly full, thousands of photos, 20,000 entries, and a new app with 2,000 in it (28 December).
  # A French phone, a year of data, an app left open overnight, then New York (29 December).
  worn) built; kit; PORT=8803 python3 tests/worn.py $engine ;;
  heavy) built; PORT=8798 python3 tests/heavy.py $engine ;;
  # What a real iPhone will show (rows 1.9 and 1.10): twelve ways out of our real frame, with the seal and without, and the iPhone app with
  # an app in it that freezes.
  selftest) built; phone; PORT=8921 python3 tests/selftest.py $engine ;;
  # Our health apps say only what they may, ask Claude only for named jobs, and open with what older versions saved.
  health) built; kit; python3 tests/health.py ;;
  # What leaves the phone: made-up secrets typed everywhere, every request opened, on both builds.
  privacy) built; phone; PORT=8796 python3 tests/privacy.py ;;
  # The ready-made apps without the AI: when the list shows, what its search finds, all 32 opened with no signal, and the laws at five sizes.
  ready) built; phone; PORT=8798 python3 tests/ready.py ;;
  # The feel of an iPhone app: the phone stood in for, two sizes.
  native) built; phone  # in two halves, every other test: 15 minutes on a slow machine (31 December 2026)
    half=''; case "$share" in '') ;; 1-2 | 2-2) half="--only=$(sed -n 's/^def t_\([A-Za-z0-9_]*\)(.*/\1/p' tests/native.py | awk -v s="${share%-*}" 'NR % 2 == s % 2' | paste -sd,)" ;; *) known whole 1-2 2-2 ;; esac
    DIST="$IOS" PORT=8799 python3 tests/native.py $engine $half ;;
  # A build lives through a locked phone, another app, no signal and being switched off, and a full or silent server costs nobody their wish:
  # the real app against the real app writer, with a stand-in for the AI.
  survive) built; phone; PORT=8891 python3 tests/survive.py $engine ;;
  # The question on trial (behind ?land=1, 2 and 3), and the one first screen of the App Store version whatever the server says: what it
  # suggests and sends, its words and films, the way to the ready-made apps, and that the iPhone app holds none of the screens on trial. "look", their
  # laws and pictures at three sizes, is a part of its own.
  first) built; phone; PORT=8816 python3 tests/first.py words iphone wish films ready one fitted --iphone="$IOS" ;;
  # The first landing screen on trial: the four apps standing, the three ways one turns into the next, and what stops them.
  landing) built; phone; PORT=9133 python3 tests/landing.py look turn button still island ;;
  # The first screen: a wish types itself, is sent and becomes the app on the phone; and what stops it (29 December 2026).
  rise) built; DIST="$WEB" PORT=9641 python3 tests/rise.py $engine ;;
  # The App Store version's own screens: what we ask, say, switch off and delete; report, block, refuse and the list of mini apps; the
  # library's cards.
  consent) built; phone; PORT=8871 python3 tests/consent.py ;;
  sheets) built; phone; PORT=8881 python3 tests/sheets.py ;;
  library) built; phone; PORT=8821 python3 tests/library.py ;;
  # An app opens out of its card and goes back into it, comes off the screen in a hand, and the orange full stop goes along (29 December 2026).
  lib2) built; DIST="$WEB" PORT=9661 python3 tests/lib2.py own lives big moves edges swift ;;
  # Buying: Apple's shop stood in for. Every pay screen and price, every state a plan can be in, and the iPhone app both with plans on (built
  # by the test itself) and as it is sent while they are off.
  pay) built; phone; PORT=8911 python3 tests/pay.py ;;
  # Apps made from descriptions (DESIGN in src/config.ts): the code that draws them by itself, then from the wish to the open app and
  # everything after, in the web build and in the iPhone app built to make apps that way.
  plan)
    known whole 1-5 2-5 3-5 4-5 5-5; built
    case "$share" in '' | 1-5) python3 tests/plan.py --part=sums,open,use,laws,taps,look,bad || exit 1 ;; esac
    case "$share" in '' | 2-5) python3 tests/plan.py --set=designs --part=open,laws,look || exit 1 ;; esac
    case "$share" in '' | 3-5) python3 tests/plan.py --set=designs --part=taps || exit 1 ;; esac
    case "$share" in '' | 4-5) { python3 tests/designs.py && python3 tests/plan.py --set=filled --part=open,laws,taps; } || exit 1 ;; esac
    case "$share" in '' | 5-5) python3 tests/scene.py || exit 1 ;; esac
    ;;
  planflow)
    known whole 1-2 2-2; built
    [ -f "$IOS-plan/index.html" ] || VITE_NATIVE=1 VITE_DESIGN=plan npx vite build --logLevel warn --outDir "$IOS-plan" --emptyOutDir
    SHARE="$share" IOS="$IOS-plan" PORT=8941 python3 tests/planflow.py
    ;;
  # A web address for each mini app (row 3.6, APP_LINKS, off): nothing of it is there, and all of it works in a copy with the switch on.
  links) built; phone; PORT=8951 python3 tests/links.py ;;
  # The way through with a feel of its own (?feel=, on trial, off, web link only; order H): the wait and the reveal; the first screen, the
  # first opening and coming back; the run-up to the price. And none of the three in the iPhone app.
  feel) known whole 1-2 2-2; built; phone; SHARE="$share" IOS="$IOS" PORT=8953 python3 tests/feel.py $engine ;;
  feelb)
    known whole 1-4 2-4 3-4 4-4; built; phone
    some=(); case "$share" in 1-4) some=(words iphone first webkit) ;; 2-4) some=(open) ;; 3-4) some=(back) ;; 4-4) some=(off) ;; esac
    PORT=8961 python3 tests/feelb.py "${some[@]}" --dist="$WEB" --iphone="$IOS"
    ;;
  feelc) known whole 1-2 2-2; built; phone; SHARE="$share" PORT=8971 python3 tests/feelc.py --dist="$WEB" --iphone="$IOS" ;;
  fixwalks2) known whole 1-2 2-2; built; phone; SHARE="$share" DIST="$WEB" IOS="$IOS" PORT=9051 python3 tests/fixwalks2.py ;;
  # The looks waiting for his pick (23 December 2026): every app's menu and three questions (?menus=1), the build's questions and Customise as
  # pictures (?qs=, ?cust=1), and the wait (?wait=).
  game) python3 tests/game.py $engine ;;
  play) built; DIST="$WEB" PORT=9591 python3 tests/play.py $engine && python3 tests/games8.py --n=9 ;;
  menus) built; DIST="$WEB" PORT=9581 python3 tests/menus.py $engine ;;
  askpics) built; phone; DIST="$WEB" IOS="$IOS" PORT=9531 python3 tests/askpics.py ;;
  # The one iPhone over the build's questions: it never moves, never shows a bar to press, and every part of all 32 apps can be seen on it.
  felt) built; DIST="$WEB" PORT=9565 python3 tests/felt.py $engine ;;
  ease) kit; built; phone; DIST="$WEB" PORT=9561 python3 tests/ease.py $engine ;;
  # Every sheet, menu and switch stopped halfway: it goes on from where it is.
  halfway) built; DIST="$WEB" PORT=9541 python3 tests/halfway.py $engine ;;
  stage) kit; built; phone; DIST="$WEB" PORT=9537 python3 tests/stage.py $engine ;;
  ends) built; phone; DIST="$WEB" PORT=9571 python3 tests/ends.py ;;
  testers) built; [ -f dist-tester/index.html ] || VITE_LINK_CODE=app-tf-0123456789abcdefg VITE_NATIVE=1 npx vite build --logLevel warn --outDir dist-tester; DIST="$WEB" IOS=dist-tester PORT=9581 python3 tests/testers.py
    # and what Apple's rules bar from the iPhone app is looked for with a tester's code in it too: TestFlight's own build of 0.90.0 was the first to be read that way, and was stopped
    VITE_LINK_CODE=app-tf-0123456789abcdefg node scripts/ios-check.mjs ;;
  uncover) known whole 1-2 2-2; built; SHARE="$share" DIST="$WEB" PORT=9591 python3 tests/uncover.py ;;
  # The tips over an app, every picture drawn (23 December 2026): "Show the tips again" in all of our own apps and three the AI wrote, Next to
  # the end; the ring on its button in each picture, one plain fade each way, nothing else that moves; and people who tap fast or turn the phone.
  tips)
    known whole 1-4 2-4 3-4 4-4 1-8 2-8 3-8 4-8 5-8 6-8 7-8 8-8; built
    size=(); case "$share" in 1-4) size=(--size=402x874 --light) ;; 2-4) size=(--size=402x874 --dark) ;; 3-4) size=(--size=375x667 --light) ;; 4-4) size=(--size=375x667 --dark) ;;
      1-8) size=(all --size=402x874 --light) ;; 2-8) size=(hands calm way quiet --size=402x874 --light) ;; 3-8) size=(all --size=402x874 --dark) ;; 4-8) size=(hands calm way quiet --size=402x874 --dark) ;;
      5-8) size=(all --size=375x667 --light) ;; 6-8) size=(hands calm way quiet --size=375x667 --light) ;; 7-8) size=(all --size=375x667 --dark) ;; 8-8) size=(hands calm way quiet --size=375x667 --dark) ;; esac
    PORT=9431 python3 tests/tips.py --dist="$WEB" $engine "${size[@]}"
    ;;
  # Ready-made against made apps, the dates and words of the plans; then the one free fix (22 December 2026).
  plans2) built; PORT=9111 python3 tests/plans2.py ;;
  freefix) built; PORT=9112 python3 tests/freefix.py ;;
  # Nothing leaves without saying so, and a report that can be undone (22 December 2026).
  privacy2) built; phone; IOS="$IOS" PORT=9121 python3 tests/privacy2.py ;;
  # The iPhone app walked as Apple's reviewer walks it: what a machine can see of it, and a picture of every screen for a person to look at.
  # What a first reviewer stopped at, each measured (22 December 2026).
  fixwalks) built; phone; DIST="$WEB" IOS="$IOS" PORT=9041 python3 tests/fixwalks.py ;;
  reviewer) known whole 1-2 2-2; built; phone; SHARE="$share" IOS="$IOS" DIST="$IOS" OUT="${SHOTS:-/tmp/reviewer}" PORT=8931 python3 tests/reviewer.py $engine ;;
  # The second half of that walk (in the cloud since 25 December 2026): signal and server trouble, every permission refused, the pay screens,
  # everything under You, and the phone's largest text, dark mode and VoiceOver. The small iPhone in Chrome's engine, the large one in Safari's.
  reviewer2)
    known whole 1-4 2-4 3-4 4-4; built; phone
    walk=5,6,7,8,9; case "$share" in 1-4) walk=5 ;; 2-4) walk=6,8 ;; 3-4) walk=7 ;; 4-4) walk=9 ;; esac
    size=se; case "$engine" in *webkit) size=pro ;; esac
    PORT=${PORT:-8935} python3 tests/reviewer2.py --walk=$walk --phone=$size --mode=light $engine --shots="${SHOTS:-/tmp/reviewer2}"
    ;;
  # Apple's age question beside ours, an iPad's window, how many questions a wish gets, and the build without the four health apps.
  shell)
    built; phone
    [ -f "$IOS-four/index.html" ] || VITE_NATIVE=1 VITE_NO_HEALTH=1 npx vite build --logLevel warn --outDir "$IOS-four" --emptyOutDir
    DIST="$IOS" WEB="$WEB" FOUR="$IOS-four" PORT=9221 python3 tests/shell.py $engine
    ;;
  # His phone test of 23 December 2026, each fault measured: Make another, the waiting game, every move between screens, changes of any size,
  # nothing cut off on a choice, and how much stands between a person and their first app.
  # And what Apple refused on 29 December 2026: no game on any screen of ours, and no list that looks like a shop of apps.
  another) built; phone; DIST="$WEB" IOS="$IOS" PORT=9431 python3 tests/another.py $engine && DIST="$WEB" IOS="$IOS" PORT=9441 python3 tests/nogames.py $engine &&
    VITE_NATIVE=1 VITE_LIST32=1 npx vite build --logLevel warn --outDir "$PWD/dist-list32" --emptyOutDir && DIST="$WEB" IOS="$PWD/dist-list32" PORT=9443 python3 tests/nogames.py --only=every $engine ;; # with the line to all 32, which waits for Julian (LIST32)
  keepy) built; PORT=9411 python3 tests/keepy.py $engine ;;
  # No move jumps: its first picture is near the start, nothing leaps, pops, or is read through something else (31 December 2026).
  jumps) built; PORT=9741 python3 tests/jumps.py $engine ;;
  moves) built; PORT=9421 python3 tests/moves.py screens over steps made remove $engine ;;
  change) known whole 1-2 2-2; built; SHARE="$share" WEB="$WEB" PORT=9401 python3 tests/change.py $engine ;;
  opts) # a share is every sixth kind, and its first two again on the iPhone's engine
    known whole 1-6 2-6 3-6 4-6 5-6 6-6; built
    mapfile -t kinds < <(ls kit/models/*.html | grep -v -- -draw | xargs -n1 basename | sed 's/.html$//' | sort | awk -v n="${share%-*}" -v of="${share#*-}" 'n == "" || (NR - 1) % of == n - 1')
    PORT=9471 python3 tests/opts.py "${kinds[@]}" && ENGINE=webkit PORT=9472 python3 tests/opts.py "${kinds[@]:0:2}"
    ;;
  less) built; phone; DIST="$WEB" IOS="$IOS" PORT=9461 python3 tests/less.py $engine ;;
  # The microphone in the iPhone app's own boxes, with Apple's half of it stood in for (23 December 2026).
  listen) built; phone; PORT=9481 python3 tests/first.py listen --iphone="$IOS" $engine ;;
  *) echo "There is no part called $name. The parts: ${ALL[*]}"; exit 2 ;;
esac
