#!/bin/sh
# Impeccable's detector with none of our keys in reach and its usage reporting off (23 December 2026).   sh tools/impeccable.sh detect src
cd "$(dirname "$0")/.." || exit 1
mkdir -p /tmp/imp-home
exec env -i PATH="$PATH" HOME=/tmp/imp-home HTTPS_PROXY="$HTTPS_PROXY" SSL_CERT_FILE="$SSL_CERT_FILE" CURL_CA_BUNDLE="$CURL_CA_BUNDLE" DO_NOT_TRACK=1 sh .claude/skills/impeccable/scripts/impeccable "$@"
