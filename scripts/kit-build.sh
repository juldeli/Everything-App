#!/usr/bin/env bash
# Build every hand-made app with the kit written in (kit/out): empty, with example content, and with example content and
# every part switched off (how a general wish starts, 0.49), which the app walk checks too.
cd "$(dirname "$0")/.."
for f in kit/models/*.html; do n=$(basename $f .html); case $n in *-v1) continue;; esac
python3 kit/build.py $f kit/out/$n.html >/dev/null && python3 kit/build.py $f kit/out/$n-demo.html --demo >/dev/null && python3 kit/build.py $f kit/out/$n-plain-demo.html --demo --plain >/dev/null || echo FAIL $n; done
# Depth (a test switch, 20 December 2026): the three apps rebuilt with depth are checked with it on too, with the kit's
# 3D pictures served beside them as the phone serves them.
ln -sfn ../../public/kit3d kit/out/kit3d
for n in calories habits meals; do python3 kit/build.py kit/models/$n.html kit/out/$n-depth.html --depth=kit3d/ >/dev/null && python3 kit/build.py kit/models/$n.html kit/out/$n-depth-demo.html --demo --depth=kit3d/ >/dev/null || echo FAIL $n depth; done
