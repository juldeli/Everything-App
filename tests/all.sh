#!/usr/bin/env bash
# The whole test on this machine: every part of tests/part.sh, one after another, but for the four of the browser walk, which run side by
# side. Needs a build first (npm run build). Hours when the kit changed, because all of our own apps are walked again then. The same parts run
# side by side in the cloud in about half an hour: .github/workflows/test.yml. Fails if any part reports a problem.
set -uo pipefail
cd "$(dirname "$0")/.."
# First what needs no browser: nothing else is worth starting while that is wrong.
bash tests/part.sh quick || exit 1
out=$(mktemp -d)
export IOS="$out/ios"
fail=0
part() { bash tests/part.sh "$1" > "$out/$1.txt" 2>&1 || echo "$1" >> "$out/failed"; }
said() { echo "== $1: $(head -c 4000 "$out/$1.txt")"; }
walk=(main logs live ai)
for p in "${walk[@]}"; do part "$p" & done
wait
VITE_NATIVE=1 npx vite build --logLevel warn --outDir "$IOS" --emptyOutDir || fail=1
bash scripts/kit-build.sh
for p in "${walk[@]}"; do said "$p"; done
for p in $(bash tests/part.sh); do
  case " quick ${walk[*]} " in *" $p "*) continue ;; esac
  part "$p"
  said "$p"
done
[ -s "$out/failed" ] && { fail=1; echo "== did not pass: $(tr '\n' ' ' < "$out/failed")"; }
# The launch checklist: the 64 rows of the Apple code checklist (22 December). Counted, never failing.
echo "== launch: $(grep -cE '^- \[x\] [0-9]+\.[0-9]+ ' tests/launch.md) of $(grep -cE '^- \[[ x]\] [0-9]+\.[0-9]+ ' tests/launch.md) done (tests/launch.md)"
rm -rf "$out"
exit $fail
