#!/usr/bin/env bash
# The whole test: the catalog check, then the browser walk, its three parts side by side (about 5 minutes).
# Fails if any part reports a problem. Needs a build first (npm run build).
set -uo pipefail
cd "$(dirname "$0")/.."
# First the two-second check of every question and every way of answering it; no browser needed.
node scripts/check-catalog.mjs || exit 1
out=$(mktemp -d)
PORT=8791 python3 tests/run.py --only-main > "$out/main.txt" 2>&1 & a=$!
PORT=8792 python3 tests/run.py --only-logs > "$out/logs.txt" 2>&1 & b=$!
PORT=8793 python3 tests/run.py --only-live > "$out/live.txt" 2>&1 & c=$!
fail=0
wait "$a" || fail=1
wait "$b" || fail=1
wait "$c" || fail=1
for part in main logs live; do
  echo "== $part: $(head -c 4000 "$out/$part.txt")"
done
rm -rf "$out"
exit $fail
