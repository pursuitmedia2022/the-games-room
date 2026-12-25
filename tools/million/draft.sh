#!/bin/sh
# draft.sh <scale> <samples> <out> names...   needs a Python with bpy 5.x in $BPY
s=$1; n=$2; o=$3; shift 3; mkdir -p $o; for x in "$@"; do ${BPY:-/tmp/w/v/bin/python} "$(dirname "$0")/scenes.py" $x $s $n $o 2>&1 | grep -E "Error:|line " & done; wait
