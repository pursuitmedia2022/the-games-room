#!/bin/sh
# draft.sh <glbdir> <outdir> <scale%> <samples> names...   renders in four batches side by side
g=$1; o=$2; s=$3; n=$4; shift 4; mkdir -p $o; D=$(dirname "$0")
for k in 0 1 2 3; do i=0; L=""; for x in "$@"; do [ $((i % 4)) = $k ] && L="$L $x"; i=$((i+1)); done; [ -n "$L" ] && python3 "$D/render.py" $g $o $s $n $L 2>&1 | grep -iE "error|Trace" & done; wait
