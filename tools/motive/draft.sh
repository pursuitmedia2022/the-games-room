#!/bin/sh
# draft.sh <scale%> <samples> <outdir> names...   renders side by side (python with bpy in $PY)
s=$1; n=$2; o=$3; shift 3; mkdir -p $o; for x in "$@"; do (${PY:-/tmp/w/v/bin/python} "$(dirname "$0")/scenes.py" $x $s $n $o 2>&1 | grep -E "Error|line|Saved" | tail -4) & done; wait
