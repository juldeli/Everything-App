#!/usr/bin/env bash
# Taps about at random in the ready-made apps, about 12 taps a second each, and says which one crashed, went blank, grew wider than the
# phone or showed a word like NaN. It finds what no set path walks to; what it does not find is not proved well
# (a planted fault was found in one 30-second run of three). Give it 120 seconds an app when there is time.
#   bash tests/wander.sh [SECONDS] [APP ...]     needs kit/out (scripts/kit-build.sh) and, once on a machine:
#   npm i --no-save --ignore-scripts @antithesishq/bombadil@0.9.0
# The way to a fault is kept: the line "Reproduce this test using" in /tmp/wander/APP.txt plays the same taps again.
set -uo pipefail
cd "$(dirname "$0")/.."
S=${1:-30}; [ $# -gt 0 ] && shift
[ $# -gt 0 ] || set -- $(ls kit/out | grep -E '^[a-z0-9-]+-demo\.html$' | grep -vE 'plain|depth' | sed 's/-demo\.html//')
O=/tmp/wander; mkdir -p "$O"; PORT=${PORT:-4801}
python3 -m http.server "$PORT" --bind 127.0.0.1 --directory kit/out > /dev/null 2>&1 & W=$!; trap 'kill $W' EXIT
for _ in $(seq 50); do curl -s --noproxy '*' -o /dev/null "http://127.0.0.1:$PORT/" && break; sleep 0.1; done
export S O PORT
printf '%s\n' "$@" | xargs -P "${AT_ONCE:-3}" -I{} bash -c '
  timeout $((S + 40)) npx --no-install bombadil browser test --headless --no-sandbox --width 390 --height 784 --time-limit ${S}s --no-screenshots \
    --output-path "$O/{}.bin" --output-path-overwrite "http://127.0.0.1:$PORT/{}-demo.html" tests/wander.spec.ts > "$O/{}.txt" 2>&1; c=$?
  n=$(grep -c Clicking "$O/{}.txt")
  if grep -q "was violated" "$O/{}.txt"; then echo "FAULT {} ($n taps): $(grep -m1 "was violated" "$O/{}.txt") $(grep -m1 -oE "Uncaught [^\\\\]*" "$O/{}.txt")"
  elif [ $c -ne 0 ]; then echo "STOPPED {} ($n taps): $(tail -1 "$O/{}.txt")"; else echo "ok {} ($n taps)"; fi' | tee "$O/all.txt"
! grep -qE '^(FAULT|STOPPED)' "$O/all.txt"
