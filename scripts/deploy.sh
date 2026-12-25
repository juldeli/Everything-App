#!/usr/bin/env bash
# Puts the app on the live link: https://juldeli.github.io/Everything-App/
# GitHub Pages serves whatever is on the gh-pages branch, so this builds the
# app and pushes dist/ there. It stops unless the full test has passed on exactly this code.
#
#   npm run deploy
set -euo pipefail

# Julian, 25 December 2026: "stop publishing anything to the weblink cus i only use testflight now". What is there stays there: the iPhone app opens its
# privacy and help pages, and the testers' page is there too. A release goes to TestFlight (.github/workflows/testflight.yml).
if [ "${JULIAN_ASKED_FOR_THE_WEB:-}" != 1 ]; then
  echo "Nothing goes to the web link any more (Julian, 25 December 2026). Releases go to TestFlight: docs/notes/app-store.md." >&2
  exit 1
fi
cd "$(dirname "$0")/.."

if [ -n "$(git status --porcelain)" ]; then
  echo "Commit your changes first, so the live link always matches a saved commit." >&2
  exit 1
fi

# A sample of the tools this version makes must be saved first, so every later version can be
# checked against it: a saved tool that a new version cannot read is taken off the home screen.
RELEASE=1 node scripts/check-catalog.mjs

# Every part of the whole test has passed on exactly this code (npm run test:release), or nothing goes out (24 December 2026).
python3 tests/speed.py gate

npm run build

sha=$(git rev-parse --short HEAD)
work=$(mktemp -d)
cleanup() {
  git worktree remove --force "$work" 2>/dev/null || true
  rm -rf "$work"
}
trap cleanup EXIT

# Start from what is live now. The local gh-pages branch is only a scratch copy, so drop
# any left over from last time. If the fetch fails for some other reason than "no such
# branch yet", the push at the end is refused and nothing changes.
git worktree prune
git branch -D gh-pages >/dev/null 2>&1 || true
if git fetch -q origin "+refs/heads/gh-pages:refs/remotes/origin/gh-pages" 2>/dev/null; then
  git worktree add -q -b gh-pages "$work" origin/gh-pages
else
  git worktree add -q --orphan -b gh-pages "$work"
fi

# Replace everything on the branch with the fresh build.
find "$work" -mindepth 1 -maxdepth 1 ! -name .git -exec rm -rf {} +
cp -R dist/. "$work"/
touch "$work/.nojekyll"   # tells GitHub Pages to serve the files as they are

git -C "$work" add -A
if git -C "$work" diff --cached --quiet; then
  echo "The live link already matches $sha. Nothing to do."
  exit 0
fi
git -C "$work" commit -q -m "Deploy $sha"
git -C "$work" push -q origin gh-pages
echo "Deployed $sha. It can take a minute or two to show on the live link."
