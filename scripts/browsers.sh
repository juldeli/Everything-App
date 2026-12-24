#!/usr/bin/env bash
# The two browsers the tests run in, on one of GitHub's machines (.github/workflows/test.yml): from ~/store when the run has it, else fetched
# and put there. The tests open /usr/bin/google-chrome. The machine's own is the newest Chrome, which keeps a sealed page in a process of its
# own, and Playwright's drawn phone (two pixels to a point) does not reach in there: half the size, and no tap arrives. A real window of that
# Chrome with a real mouse works (22 December 2026, tests/faults.md). So the tests use the very Chrome they use on our own machine: Google's
# build for testing, which also plays our films (Playwright's own cannot).
set -euo pipefail
store="$HOME/store"
t=$SECONDS
pip install -q "playwright==$PLAYWRIGHT" pillow numpy --break-system-packages
export PLAYWRIGHT_BROWSERS_PATH="$store/pw"
# Ubuntu's store may stop answering in the middle: on 24 December two of 98 machines waited for it for over an hour. So no single try has more than
# three minutes, and there are three of them.
get() {
  for n in 1 2 3; do
    timeout --kill-after=10 180 sudo apt-get -o Acquire::http::Timeout=20 -o Acquire::Retries=2 -o DPkg::Lock::Timeout=60 "$@" && return 0
    echo "Try $n: Ubuntu's store did not answer."
    sudo dpkg --configure -a || true
  done
  return 1
}
echo "PLAYWRIGHT_BROWSERS_PATH=$store/pw" >> "$GITHUB_ENV"
# Without the packages a package only recommends: Playwright never fetched those, so apt found them missing and every one of 91 machines went back to
# Ubuntu's store on 24 December, one of them for 49 minutes. If a machine still lacks something, only that is fetched, and what we have stays.
if [ -f "$store/whole" ] && sudo apt-get install -yq --no-install-recommends --no-download "$store"/debs/*.deb > /tmp/apt.txt 2>&1; then
  echo "From the store."
elif [ -f "$store/whole" ] && tail -5 /tmp/apt.txt && get update -q && get install -yq --no-install-recommends "$store"/debs/*.deb > /tmp/apt.txt 2>&1; then
  echo "From the store, with something fetched."
else
  [ ! -f "$store/whole" ] || tail -5 /tmp/apt.txt
  rm -rf "${store:?}" && mkdir -p "$store/debs" "$store/chrome"
  sudo rm -f /var/cache/apt/archives/*.deb
  echo 'APT::Keep-Downloaded-Packages "true";' | sudo tee /etc/apt/apt.conf.d/99keep > /dev/null
  sudo apt-get update -q
  sudo apt-get install -yq fonts-inter
  python3 -m playwright install --with-deps chromium webkit
  cp /var/cache/apt/archives/*.deb "$store/debs/"
  curl -sSf -o /tmp/chrome.zip "https://storage.googleapis.com/chrome-for-testing-public/$CHROME/linux64/chrome-linux64.zip"
  unzip -q /tmp/chrome.zip -d "$store/chrome"
  touch "$store/whole"
fi
sudo ln -sf "$store/chrome/chrome-linux64/chrome" /usr/bin/google-chrome
/usr/bin/google-chrome --version
echo "Browsers there after $((SECONDS - t)) seconds, $(ls "$store/debs" | wc -l) packages, $(du -sh "$store" | cut -f1)."
