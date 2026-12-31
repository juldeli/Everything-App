#!/usr/bin/env bash
# The whole test in the cloud (.github/workflows/test.yml; 22 December 2026). Sends what is committed here to the branch "try" as one commit
# on top of main, with none of this branch's history (which must never be published: CLAUDE.md, the App Store version), waits, and brings
# back what every part said.
#
#   bash scripts/try.sh            the parts that what has changed can touch, on the iPhone's engine (npm run test:changed): sends, waits, prints
#                                  the summary and puts everything into /tmp/try
#   RELEASE=1 bash scripts/try.sh  every part, once for each version, on the very code that goes out (npm run test:release)
#   bash scripts/try.sh --list     sends nothing: which parts it would be
#   bash scripts/try.sh --look     sends nothing: fetches what the last one said
#   bash scripts/try.sh --no-wait  sends, and comes back at once
#   ONLY="shell-webkit feelb" bash scripts/try.sh ...   those parts alone: what failed, once it is mended
set -euo pipefail
cd "$(dirname "$0")/.."
api=https://api.github.com/repos/juldeli/Everything-App/actions
fetch() {
  git fetch -q origin +test-results:refs/remotes/origin/test-results
  rm -rf /tmp/try && mkdir -p /tmp/try
  git archive refs/remotes/origin/test-results | tar -x -C /tmp/try
  cat /tmp/try/summary.txt
}
case "${1:-}" in
  --look) fetch; exit 0 ;;
  --list) python3 tests/speed.py "$([ -n "${RELEASE:-}" ] && echo full || echo changed)"; exit 0 ;;
  '' | --no-wait) ;;
  *) sed -n '2,14p' "$0"; exit 2 ;;
esac
# RELEASE with ONLY begins a new full run of those parts alone, and every other part's pass stops counting (25 December 2026: 52 minutes again).
[ -z "${RELEASE:-}" ] || [ -z "${ONLY:-}" ] || { echo "Leave RELEASE out: parts sent again with ONLY count for the full run there is."; exit 1; }
python3 tests/speed.py guard || { echo "Put that right first."; exit 1; }
! git grep -lE "^(<<<<<<< (HEAD|w-|apple)|>>>>>>> (w-|apple|origin))" HEAD -- src kit supabase scripts tests || { echo "A join was not finished in the files above."; exit 1; }
[ -z "${RELEASE:-}" ] || [ -n "${AGAIN:-}" ] || python3 tests/speed.py owed || exit 1
git diff --quiet HEAD || { echo "Commit first: only what is committed is tried."; exit 1; }
# The quick checks first, here, before a full run: on 24 to 26 December one of every three full runs that failed had failed in the part "quick" too,
# some within seconds, and the other parts ran for an hour all the same.
[ -z "${RELEASE:-}" ] || { npx tsc --noEmit && npm run --silent check && node scripts/ios-check.mjs && node scripts/words-check.mjs; } || { echo "The quick checks do not pass: mend that first, nothing was sent."; exit 1; }
# And three more of that part, side by side, about a minute and a half: on 29 December cost-check failed inside a full run of 0.101.0 for an example
# older than its app. The rest of "quick" (hold-check, abuse-check) takes longer and still runs in the cloud.
if [ -n "${RELEASE:-}" ]; then
  said=$(mktemp -d); pids=(); bad=
  for k in cost rank server; do node scripts/$k-check.mjs > "$said/$k" 2>&1 & pids+=("$!:$k"); done
  for p in "${pids[@]}"; do wait "${p%%:*}" || { bad=1; echo "${p#*:}-check:"; tail -20 "$said/${p#*:}"; }; done
  [ -z "$bad" ] || { echo "The quick checks do not pass: mend that first, nothing was sent."; exit 1; }
fi
# A second full run of one version sends only what has not passed on exactly this code since the first began. The gate asks for the same either way.
if [ -n "${RELEASE:-}" ] && [ -z "${AGAIN:-}" ]; then
  left=$(python3 tests/speed.py rest) || exit 1
  [ -z "$left" ] || { RELEASE=; ONLY=$left; echo "This version had a full run already: sending the $(wc -w <<< "$left") parts it still owes (AGAIN=1 sends every part)."; }
fi
git fetch -q origin main
c=$(git commit-tree "HEAD^{tree}" -p origin/main -m "To be tried: $(git log -1 --format=%s)" ${ONLY:+-m "ONLY: $ONLY"} ${RELEASE:+-m "RELEASE: $(node -p "require('./package.json').version")"})
git push -q -f origin "$c:refs/heads/try"
echo "Sent $c ($(git rev-parse --short HEAD) here)."
[ "${1:-}" = --no-wait ] && exit 0
for _ in $(seq 1 200); do
  sleep 30
  how=$(curl -s "$api/runs?branch=try&per_page=5" | python3 -c "
import json, sys
print(next((r['status'] + ' ' + str(r['conclusion']) for r in json.load(sys.stdin).get('workflow_runs', []) if r['head_sha'] == '$c'), 'not there yet'))" 2>/dev/null || echo 'no answer')
  case "$how" in completed*) break ;; esac
done
echo "The run: $how"
fetch
