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
# From what is kept, without asking Ubuntu's store for anything: the packages are laid down as they are, and both browsers are opened to see that nothing
# lacks. Until 24 December apt did it, found one thing or another missing for a machine that was not quite the same, and every machine went back to the
# store: 30 seconds each time, and four times that day one of them stood there for 25 minutes and more. Only if a browser does not open is it asked.
opens() {
  python3 - <<'PY'
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    for b in (p.webkit.launch(), p.chromium.launch()):
        page = b.new_page(); page.set_content('<p style="font-family:Inter">Open</p>'); assert page.inner_text('p') == 'Open'; b.close()
PY
}
kept() {
  sudo timeout --kill-after=10 180 dpkg --force-depends --force-confold --force-confdef -i "$store"/debs/*.deb > /tmp/apt.txt 2>&1 || true
  sudo ldconfig
  timeout 60 bash -c "$(declare -f opens); opens" > /tmp/opens.txt 2>&1 || { tail -5 /tmp/apt.txt /tmp/opens.txt; return 1; }
}
if [ -f "$store/whole" ] && kept; then
  echo "From the store."
elif [ -f "$store/whole" ] && get update -q && get install -yq --fix-broken && get install -yq --no-install-recommends "$store"/debs/*.deb > /tmp/apt.txt 2>&1 && opens; then
  echo "From the store, with something fetched."
else
  [ ! -f "$store/whole" ] || tail -5 /tmp/apt.txt
  rm -rf "${store:?}" && mkdir -p "$store/debs" "$store/chrome"
  sudo rm -f /var/cache/apt/archives/*.deb
  echo 'APT::Keep-Downloaded-Packages "true";' | sudo tee /etc/apt/apt.conf.d/99keep > /dev/null
  get update -q
  get install -yq fonts-inter
  python3 -m playwright install --with-deps chromium webkit
  cp /var/cache/apt/archives/*.deb "$store/debs/"
  curl -sSf -o /tmp/chrome.zip "https://storage.googleapis.com/chrome-for-testing-public/$CHROME/linux64/chrome-linux64.zip"
  unzip -q /tmp/chrome.zip -d "$store/chrome"
  opens
  touch "$store/whole"
fi
sudo ln -sf "$store/chrome/chrome-linux64/chrome" /usr/bin/google-chrome
/usr/bin/google-chrome --version
echo "Browsers there after $((SECONDS - t)) seconds, $(ls "$store/debs" | wc -l) packages, $(du -sh "$store" | cut -f1)."
