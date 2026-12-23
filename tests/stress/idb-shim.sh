#!/bin/sh
# Between xcmonkey and the real idb (23 December 2026, tests/stress/mac.py). It changes two calls; every call is written down in idb-shim.log:
#  - "idb shutdown": xcmonkey restarts the phone only to set a keyboard preference, then gives the app five seconds. A cloud Mac's phone needs
#    minutes, so the phone that is on stays on.
#  - "idb ui describe-all": idb's usual reader sees the app from outside, as one thing, and nothing in its web view. Its reader inside the phone
#    (--api axbridge) sees every button. xcmonkey needs the first for "is the app in front" and the second to aim at, so it gets both.
#    IDB_PLAIN=1 leaves it as it was.
echo "$(date -u +%H:%M:%S) $*" >> "${SHIM_LOG:-/dev/null}"
case "$1 $2" in
  "shutdown "*) exit 0 ;;
  "ui describe-all") [ -n "$IDB_PLAIN" ] || { shift 2; exec python3 -c '
import json, os, subprocess, sys
def read(*api):
    try: return [e for e in json.loads(subprocess.run([os.environ["REAL_IDB"], "ui", "describe-all", *api, *sys.argv[1:]], capture_output=True, text=True, timeout=60).stdout) if (e.get("frame") or {}).get("width")]
    except Exception: return []
app = [e for e in read() if e.get("type") == "Application"][:1]
print(json.dumps(app + [e for e in read("--api", "axbridge") if e.get("type") != "Application"]))' "$@"; } ;;
esac
exec "$REAL_IDB" "$@"
