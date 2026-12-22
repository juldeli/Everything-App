#!/usr/bin/env bash
# What one part of the newest whole test in the cloud has said, as soon as it has ended (scripts/try.sh brings all of them once the last has):
#   bash scripts/try-log.sh            the parts, and how each stands
#   bash scripts/try-log.sh native     the last 6,000 letters that part wrote
set -euo pipefail
R=repos/juldeli/Everything-App/actions
run=$(gh api "$R/runs?branch=try&per_page=1" --jq '.workflow_runs[0].id')
jobs=$(gh api "$R/runs/$run/jobs?per_page=100")
if [ -z "${1:-}" ]; then
  python3 -c "
import datetime, json, sys
at = lambda t: datetime.datetime.fromisoformat(t.replace('Z', '+00:00'))
for j in sorted(json.load(sys.stdin)['jobs'], key=lambda j: (j['status'] != 'completed', j['conclusion'] == 'success', j['name'])):
    took = f\"{(at(j['completed_at']) - at(j['started_at'])).total_seconds():.0f} s\" if j['status'] == 'completed' else ''
    print(f\"{j['conclusion'] or j['status']:12} {j['name']} {took}\")" <<< "$jobs"
  exit 0
fi
id=$(python3 -c "import json, sys; print(next(j['id'] for j in json.load(sys.stdin)['jobs'] if j['name'] == sys.argv[1]))" "$1" <<< "$jobs")
gh api "$R/jobs/$id/logs" | sed -E 's/^[0-9T:.-]+Z ?//' | python3 -c "
import sys
t = sys.stdin.read()
a = t.find('bash tests/part.sh \"\$PART\"')
b = t.find('##[group]Run actions/upload-artifact', a)
print(t[a:b][-6500:].split('##[endgroup]')[-1].strip())"
