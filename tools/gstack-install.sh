#!/bin/bash
# Installs Garry Tan's gstack skills (Core pack) for this session.
# Pinned to one tested commit: no auto-update. Telemetry is off by default.
# Tested on 18 Dec 2026 in a cloud session: about 15 seconds.
set -e
PIN=4b9f09c0a368557a666aa9f361b32864f605b98e
DEST="$HOME/.claude/skills/gstack"
if [ -d "$DEST/.git" ] && [ "$(git -C "$DEST" rev-parse HEAD 2>/dev/null)" = "$PIN" ] && [ -e "$HOME/.claude/skills/review" ]; then
  echo "gstack already installed at ${PIN:0:7}"; exit 0
fi
command -v bun >/dev/null 2>&1 || npm i -g --silent bun@1.4.5
mkdir -p "$DEST"
[ -d "$DEST/.git" ] || git -C "$DEST" init -q
git -C "$DEST" remote remove origin 2>/dev/null || true
git -C "$DEST" remote add origin https://github.com/garrytan/gstack.git
git -C "$DEST" fetch -q --depth 1 origin "$PIN"
git -C "$DEST" checkout -q --force FETCH_HEAD
cd "$DEST" && ./setup --no-browser --no-team -q
echo "gstack ${PIN:0:7} ready: /review, /office-hours, /careful and the rest of the Core pack"
