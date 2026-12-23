#!/usr/bin/env bash
# Build every hand-made app with the kit written in (kit/out): empty, with example content, and with example content and
# every part switched off (how a general wish starts, 0.49), which the app walk checks too.
cd "$(dirname "$0")/.."
for f in kit/models/*.html; do n=$(basename $f .html); case $n in *-v1|*-draw) continue;; esac
python3 kit/build.py $f kit/out/$n.html >/dev/null && python3 kit/build.py $f kit/out/$n-demo.html --demo >/dev/null && python3 kit/build.py $f kit/out/$n-plain-demo.html --demo --plain >/dev/null || echo FAIL $n; done
# Depth (a test switch, 20 December 2026): the three apps rebuilt with depth are checked with it on too, with the kit's
# 3D pictures served beside them as the phone serves them.
ln -sfn ../../public/kit3d kit/out/kit3d
for n in calories habits meals; do python3 kit/build.py kit/models/$n.html kit/out/$n-depth.html --depth=kit3d/ >/dev/null && python3 kit/build.py kit/models/$n.html kit/out/$n-depth-demo.html --demo --depth=kit3d/ >/dev/null || echo FAIL $n depth; done
# The new look of three of them (?draw=1, 22 December 2026; kit/draw.py), only when asked for: bash scripts/kit-build.sh --draw. Without it the
# whole walk is what it was.
rm -f kit/out/*-draw.html kit/out/*-draw-demo.html kit/out/*-draw-plain-demo.html
[ "$1" = --draw ] || exit 0
python3 kit/draw.py --check || exit 1
for n in calories flashcards focus; do python3 kit/build.py kit/models/$n-draw.html kit/out/$n-draw.html >/dev/null && python3 kit/build.py kit/models/$n-draw.html kit/out/$n-draw-demo.html --demo >/dev/null && python3 kit/build.py kit/models/$n-draw.html kit/out/$n-draw-plain-demo.html --demo --plain >/dev/null || echo FAIL $n draw; done
