#!/bin/sh
# Builds the LG webOS TV app (.ipk). Needs Node. Icons/splash: node make-icons.js (needs Playwright).
set -e
cd "$(dirname "$0")"
[ -x .ares/node_modules/.bin/ares-package ] || npm i --prefix .ares @webos-tools/cli
mkdir -p out
.ares/node_modules/.bin/ares-package app -o out
ls -la out
