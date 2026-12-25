#!/bin/sh
# The Truth Machine's pictures: site/brand/truth-machine/. Needs Python with bpy 5.x ($BPY) and Pillow.   sh tools/truth-machine/build.sh <work dir>
# prof.png (the Professor) comes from tools/trivia-stories/hosts.js (id prof) through hosts.cjs and ../profile-chips/render.py; put it in the work dir first.
set -e; H=$(dirname "$0"); O=$1; mkdir -p "$O"
for x in room phone tub glass goo top nozzle cap puddle disco dial drip splat; do echo "$x"; done | xargs -P 4 -I{} "${BPY:-python3}" "$H/scenes.py" {} 100 24 "$O"
python3 "$H/pack.py" "$O"
