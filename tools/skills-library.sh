#!/bin/bash
# Downloads the skills library into skills-library/ (nothing is switched on).
# Each source is pinned to the commit checked on 18 Dec 2026. Licences are kept.
# Run from the repo root: bash tools/skills-library.sh
# (21 Dec: large reference images are left out while copying, so nothing has to be deleted afterwards.)
set -e
OUT="$(realpath -m "${1:-skills-library}")"
TMP="$(mktemp -d)"
mkdir -p "$OUT"
while IFS='|' read -r REPO COMMIT PATHS; do
  [ -z "$REPO" ] && continue
  NAME="${REPO/\//_}"
  D="$TMP/$NAME"
  git init -q "$D"
  git -C "$D" remote add origin "https://github.com/$REPO.git"
  git -C "$D" sparse-checkout init --no-cone
  SP=""; for P in $PATHS; do SP="$SP /$P"; done
  git -C "$D" sparse-checkout set --no-cone $SP
  git -C "$D" fetch -q --depth 1 --filter=blob:none origin "$COMMIT"
  git -C "$D" checkout -q FETCH_HEAD
  mkdir -p "$OUT/$NAME"
  for P in $PATHS; do
    [ -e "$D/$P" ] || continue
    mkdir -p "$OUT/$NAME/$(dirname "$P")"
    # taste-skill's assets are 112 MB of reference images; fetch at the pinned commit if ever needed
    (cd "$D/$(dirname "$P")" && tar cf - --exclude 'taste-skill/assets' "$(basename "$P")") | (cd "$OUT/$NAME/$(dirname "$P")" && tar xf -)
  done
  echo "https://github.com/$REPO at commit $COMMIT" > "$OUT/$NAME/SOURCE.txt"
  echo "ok $REPO"
done <<'LIST'
Leonxlnx/taste-skill|bada7b70eb0c0f0d59ebfeac5c3022d54646b0eb|skills/taste-skill skills/taste-copywriting LICENSE
nextlevelbuilder/ui-ux-pro-max-skill|babcba7506f82f64221d38b2899698dcd046bced|.claude/skills src/ui-ux-pro-max LICENSE
pbakaus/impeccable|e27f603ee6259fd7a7bc1429b9006a1bb3f16bca|.claude/skills/impeccable LICENSE
vercel-labs/agent-skills|18e8440f8e9eebe072fe1617bf19af957e942a97|skills README.md
anthropics/skills|c82f95bc9d46711013adb11f692bcd915f559ce0|skills/frontend-design skills/webapp-testing
obra/superpowers|522986dabe61efd8bee711a6ffe30df679cf6195|skills LICENSE
mattpocock/skills|349eb107553f051004ac8fb48323ba4e0e804193|skills/engineering skills/productivity LICENSE
supabase/agent-skills|c9be0e931b7930f7d02126d04774d904c381e7d7|skills LICENSE
github/awesome-copilot|b90a917abab5938d6769ccc57ac4d4ef5dfc1172|skills/apple-appstore-reviewer LICENSE
RevenueCat/ai-toolkit|1a5b21fe6831b25cb2cc1545de7abd639f8c6fa3|revenuecat/skills LICENSE
coreyhaines31/marketingskills|90606af73c0848bc7d86e011a2e305c83961e0b3|skills LICENSE
Eronred/aso-skills|ed3ede48e242866a85b9bb88c5bcdb1771cbc655|plugin/skills LICENSE
blader/humanizer|a7d8ee075f06e624024beac0d4485b179a5e16ab|skills/humanizer LICENSE
heygen-com/hyperframes|69b2195868215db8c2cccd3202e31d735ae14e34|skills LICENSE
remotion-dev/skills|5aa7ec5dea3e3f8dcb97345393b05a4f43648e1a|skills README.md
vercel-labs/skills|97dc068369c333513f644050f39315cb745d73d4|skills/find-skills LICENSE
motiondivision/ai-kit|293de53a125d2f1626a5a315fe33d99b0b5349a6|skills/animate
appautomaton/delineate|bf3fa7474782701c483c2eb04704d9cc1216c55b|.agents/skills/ui-moments moments LICENSE
LIST
# Folders named .claude or .agents would be read as live skills by Claude Code: kept as _claude and _agents, so nothing switches on.
find "$OUT" -depth -type d \( -name .claude -o -name .agents \) | while read -r d; do mv "$d" "$(dirname "$d")/_$(basename "$d" | tr -d .)"; done
echo "Skills library ready in $OUT ($(find "$OUT" -name SKILL.md | wc -l) skills). Nothing is switched on. Temporary clones are in $TMP."
