#!/bin/sh
# smug.sh <out dir> <scale%> <samples> <looks...>   the Smug One as see-through PNGs. Needs THREE=/path/to/node_modules/three and Blender's bpy in $PY (default python3)
D=$(cd "$(dirname "$0")" && pwd); o=$1; s=$2; n=$3; shift 3; mkdir -p "$o/glb"
node "$D/smug-glb.cjs" "$o/glb" "$(echo "$@" | tr ' ' ',')" && for l in "$@"; do "${PY:-python3}" "$D/../profile-chips/render.py" "$o/glb" "$o" "$s" "$n" "$l" 2>&1 | grep -iE "error|Trace" & done; wait
# The Baron at the table: ffmpeg -i villain.png -vf "crop=1020:1010:90:245,scale=640:-1:flags=lanczos" -c:v libwebp -quality 88 site/brand/last-card/baron.webp
