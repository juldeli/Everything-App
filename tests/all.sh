#!/usr/bin/env bash
# The whole test: the catalog check, then the browser walk, its four parts side by side (about 5 minutes).
# Fails if any part reports a problem. Needs a build first (npm run build).
set -uo pipefail
cd "$(dirname "$0")/.."
# First the two-second check of every question and every way of answering it; no browser needed.
node scripts/check-catalog.mjs || exit 1
# Then the server's safety work, with no network and nothing spent (22 December, about ten seconds), and the iPhone app's
# own check: nothing hidden in it, its permissions, its locks.
node scripts/server-check.mjs || exit 1
node scripts/ios-check.mjs || exit 1
out=$(mktemp -d)
PORT=8791 python3 tests/run.py --only-main > "$out/main.txt" 2>&1 & a=$!
PORT=8792 python3 tests/run.py --only-logs > "$out/logs.txt" 2>&1 & b=$!
PORT=8793 python3 tests/run.py --only-live > "$out/live.txt" 2>&1 & c=$!
PORT=8794 python3 tests/run.py --only-ai > "$out/ai.txt" 2>&1 & d=$!
fail=0
wait "$a" || fail=1
wait "$b" || fail=1
wait "$c" || fail=1
wait "$d" || fail=1
# Then every hand-made app (kit/models): every control tapped two levels deep, and no words out of their box. Apps that
# passed and have not changed since are skipped (tests/apps-pass.json).
bash scripts/kit-build.sh
python3 tests/apps.py > "$out/apps.txt" 2>&1 || fail=1
# The look check finds every borrowed part on a page made of them, and none on the hand-made apps (16 December).
python3 tests/lint.py > "$out/lint.txt" 2>&1 || fail=1
# The laws of layout (21 December): the breaker (passing screens broken on purpose, every break caught), the exam (every
# visual fault Julian has reported, caught cold) and the sweep (no law broken on any hand-made app, any tab, two sizes).
python3 tests/laws.py > "$out/laws.txt" 2>&1 || fail=1
# The seal round every mini app (22 December, the Apple approval order): 115 hostile apps opened through the real door in
# Chrome and in WebKit, none of which may get out, then everything an app may still do (about 15 minutes).
PORT=8795 python3 tests/escape.py > "$out/escape.txt" 2>&1 || fail=1
PORT=8797 python3 tests/sealed.py > "$out/sealed.txt" 2>&1 || fail=1
# What leaves the phone (22 December): made-up secrets typed everywhere, every request opened, on both builds (80 seconds).
PORT=8796 python3 tests/privacy.py > "$out/privacy.txt" 2>&1 || fail=1
# The ready-made apps without the AI (22 December): when the list shows, what its search finds, all 32 opened with no signal,
# and the laws at five sizes (about five minutes). Under 13 is asked in the iPhone app only, so it is built for that part.
{ VITE_NATIVE=1 npx vite build --logLevel warn --outDir "$out/ios" && IOS="$out/ios" PORT=8798 python3 tests/ready.py; } > "$out/ready.txt" 2>&1 || fail=1
for part in main logs live ai apps lint laws escape sealed privacy ready; do
  echo "== $part: $(head -c 4000 "$out/$part.txt")"
done
# The launch checklist: the 64 rows of the Apple code checklist (22 December). Counted, never failing.
echo "== launch: $(grep -cE '^- \[x\] [0-9]+\.[0-9]+ ' tests/launch.md) of $(grep -cE '^- \[[ x]\] [0-9]+\.[0-9]+ ' tests/launch.md) done (tests/launch.md)"
rm -rf "$out"
exit $fail
