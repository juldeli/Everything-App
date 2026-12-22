# Claude's helper scripts

Screenshot, checking and research scripts Claude wrote outside the repo, copied here on 16 December 2026 so a new chat has them. CLAUDE.md names them by their old paths; read them as these:

- `/home/claude/sim/…` is `tools/sim/…` (library, first screen, strip and You screenshots; `fonts.conf` maps the system fonts to Inter so pictures look closer to an iPhone: run with `FONTCONFIG_FILE=tools/sim/fonts.conf`; `mock/` holds two stand-in apps)
- `/home/claude/kit-shots/…` is `tools/kit-shots/…` (walks of each hand-made app, `sheet.py` and `sheetw.py` for contact sheets)
- `/home/claude/learn/…` is `tools/learn/…` (`transcribe.py` and `sheets.py` for Julian's learning videos)
- `/home/claude/unslop/…` is `tools/unslop/…` (the look check harness: `lintdocs.mjs` then `lint_run.py`; `motion_check.py` for the living drawings; `first_shots.py` for every hand-made app's first open)
- `/home/claude/showcase/inject2.js`, `/home/claude/picker/shoot_all.py`, `/home/claude/r49/fps.py` and `/tmp/tour/check.py` are in `tools/misc/`
- `tools/critique/walk.py` (22 December 2026) opens the calorie, habit and meal apps as a person has them, with our strip, photos and long names, and takes a picture of 182 named states: photos landed, an app with nothing in it, the second half of a tab, sheets three taps deep. `python3 tools/critique/walk.py habits demo 402x874 light` after `npm run build`; `new` for an empty app, `night` for its dark look. `standin.py` answers what our server would, on this machine. It found 17 faults that no test saw; `tests/crit.py` holds each of them now

Some scripts still name their old folders inside (paths to `kit/out`, `/home/claude/everything-app`, `/home/claude/sim/mock`): change them to where the repo is cloned before running.
