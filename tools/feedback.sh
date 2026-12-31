#!/usr/bin/env bash
# The screenshots people sent from TestFlight, into /tmp/feedback (25 December 2026). Free, and it only reads.
#   bash tools/feedback.sh [days]
#   bash tools/feedback.sh --new      only what is not yet in /mnt/project-files/feedback/seen.txt, for the scheduled check: "NOTHING NEW", or a line and a
#                                     picture for each, kept in /mnt/project-files/feedback/ and marked as seen
#   bash tools/feedback.sh address    only the number before our app's name at Apple, for the file on our website (scripts/links-live.mjs)
# A key is made for this one time; its private half never leaves this machine and is thrown away at the end.
set -euo pipefail
R=repos/juldeli/Everything-App; NEW=""; [ "${1:-}" = --new ] && { NEW=/mnt/project-files/feedback; mkdir -p "$NEW"; touch "$NEW/seen.txt"; shift; set -- 14; }
DAYS="${1:-3}"; T="$(mktemp -d)"; trap 'rm -rf "$T"' EXIT
openssl genpkey -algorithm RSA -pkeyopt rsa_keygen_bits:2048 -out "$T/key.pem" 2>/dev/null
LOCK="$(openssl pkey -in "$T/key.pem" -pubout -outform DER | base64 -w0)"
WAS="$(gh api "$R/actions/workflows/sealtest.yml/runs?per_page=1" --jq '.workflow_runs[0].id // 0')"
gh api -X POST "$R/actions/workflows/sealtest.yml/dispatches" -f ref=next -f 'inputs[what]=feedback' -f "inputs[lock]=$LOCK" -f "inputs[days]=$DAYS" >/dev/null
for _ in $(seq 40); do
  sleep 6
  read -r ID STATE HOW < <(gh api "$R/actions/workflows/sealtest.yml/runs?per_page=1" --jq '.workflow_runs[0] | "\(.id) \(.status) \(.conclusion)"')
  if [ "$ID" != "$WAS" ] && [ "$STATE" = completed ]; then break; fi
done
[ "$HOW" = success ] || { echo "run $ID: $STATE $HOW"; gh api "$R/actions/runs/$ID/jobs" --jq '.jobs[] | select(.conclusion == "failure") | .id' | while read -r J; do gh api "$R/check-runs/$J/annotations" --jq '.[].message'; done; exit 1; }
A="$(gh api "$R/actions/runs/$ID/artifacts" --jq '.artifacts[0].id')"
gh api "$R/actions/artifacts/$A/zip" > "$T/a.zip"
mkdir -p /tmp/feedback
python3 -I -c "import sys, zipfile; open(sys.argv[2], 'wb').write(zipfile.ZipFile(sys.argv[1]).read('feedback.bin'))" "$T/a.zip" "$T/feedback.bin"
NEW="$NEW" KEY="$T/key.pem" BIN="$T/feedback.bin" node -e '
const { createDecipheriv, privateDecrypt } = require("crypto"), fs = require("fs"), b = fs.readFileSync(process.env.BIN);
const key = privateDecrypt({ key: fs.readFileSync(process.env.KEY), oaepHash: "sha256" }, b.subarray(0, 256)), d = createDecipheriv("aes-256-gcm", key, b.subarray(256, 268));
d.setAuthTag(b.subarray(268, 284));
const box = process.env.NEW, seen = box ? fs.readFileSync(box + "/seen.txt", "utf8").split("\n") : [];
const all = JSON.parse(Buffer.concat([d.update(b.subarray(284)), d.final()]).toString()).filter((s) => !box || !seen.includes(s.createdDate));
if (box && !all.length) console.log("NOTHING NEW");
for (const s of all) {
  if ("address" in s) { console.log("ADDRESS", s.address); continue; }
  const at = s.createdDate.replace(/[:.]/g, "-");
  s.shots.forEach((x, i) => fs.writeFileSync(`${box || "/tmp/feedback"}/${at}-${i}.${/png/.test(x.type) ? "png" : "jpg"}`, Buffer.from(x.data, "base64")));
  if (box) fs.appendFileSync(box + "/seen.txt", s.createdDate + "\n");
  console.log(s.crash ? "CRASH" : "SCREENSHOT", s.createdDate, s.deviceModel, s.osVersion, s.shots.length + " picture(s)", JSON.stringify(s.comment || ""));
}'
