#!/usr/bin/env bash
# Build every hand-made app with the kit written in (kit/out), plain and with example content.
cd "$(dirname "$0")/.."
for f in kit/models/*.html; do n=$(basename $f .html); case $n in *-v1) continue;; esac
python3 kit/build.py $f kit/out/$n.html >/dev/null && python3 kit/build.py $f kit/out/$n-demo.html --demo >/dev/null || echo FAIL $n; done
