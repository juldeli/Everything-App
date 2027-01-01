#!/usr/bin/env bash
# One part of the whole test in the cloud, with one second go when it fails (1 January 2027). In 4 of the 9 full runs from 31 December, 04:41 UTC,
# to 1 January every part that failed passed on the very same code when somebody sent it again, and each time that somebody had to notice first.
#
#   bash scripts/part-twice.sh PART SAID
#
# Writes SAID/PART.txt (what the last go said), SAID/PART.how ("passed" or "did NOT pass", the seconds of the last go, and "second go" when
# there was one) and, after a second go, SAID/PART.first.txt: why the first one failed. Ends with 0 when the part passed.
# A second go hides nothing: scripts/test-results.py names it, and does not count it when the same part needed one the last time too.
# None for "quick" (no browser, so never chance) and none for a part that hung until it was stopped.
set -uo pipefail
part=$1 said=$2 most=${MOST:-1500}
mkdir -p "$said"
go() { # a session of its own, so that whatever it leaves behind, a server on a port, is gone before the next go
  local t=$SECONDS pid
  setsid timeout --kill-after=20 "$most" ${RUN:-bash tests/part.sh} "$part" > "$said/$part.txt" 2>&1 &
  pid=$!
  wait "$pid"; code=$?
  took=$((SECONDS - t))
  pkill -KILL -s "$pid" 2> /dev/null || true
}
go
second=
if [ "$code" != 0 ] && [ "$code" != 124 ] && [ "$code" != 137 ] && [ "$part" != quick ]; then
  cp "$said/$part.txt" "$said/$part.first.txt"
  second='second go'
  echo "$part failed after $took seconds: one second go."
  go
fi
{ [ "$code" = 0 ] && echo passed || echo 'did NOT pass'; echo "$took seconds"; [ -z "$second" ] || echo "$second"; } > "$said/$part.how"
[ "$code" = 0 ]
