#!/usr/bin/env bash
# The whole test in the cloud (.github/workflows/test.yml; 22 December 2026). Sends what is committed here to the branch "try" as one commit
# on top of main, with none of this branch's history (which must never be published: CLAUDE.md, the App Store version), waits, and brings
# back what every part said.
#
#   bash scripts/try.sh            sends, waits, prints the summary and puts everything into /tmp/try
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
[ "${1:-}" = --look ] && { fetch; exit 0; }
! git grep -lE "^(<<<<<<< (HEAD|w-|apple)|>>>>>>> (w-|apple|origin))" HEAD -- src kit supabase scripts tests || { echo "A join was not finished in the files above."; exit 1; }
git diff --quiet HEAD || { echo "Commit first: only what is committed is tried."; exit 1; }
git fetch -q origin main
c=$(git commit-tree "HEAD^{tree}" -p origin/main -m "To be tried: $(git log -1 --format=%s)" ${ONLY:+-m "ONLY: $ONLY"})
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
