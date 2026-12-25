#!/bin/sh
# The Last Million's pictures: site/brand/last-million/ + the logo. Needs Python with bpy 5.x ($BPY), Pillow and fontTools.
#   sh tools/million/build.sh <work dir> <big-shoulders-display-latin-900-normal.woff>
set -e; H=$(dirname "$0"); O=$1; mkdir -p "$O"
for x in potB potT potp potN potL; do [ -n "$SKIP" ] || "${BPY:-python3}" "$H/scenes.py" $x 100 28 "$O"; done
python3 "$H/pack.py" "$O"; python3 "$H/logo.py" "$2" "$O"
