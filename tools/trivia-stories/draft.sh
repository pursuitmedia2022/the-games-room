#!/bin/sh
# draft.sh <scale%> <samples> <outdir> names...   four at a time
s=$1; n=$2; o=$3; shift 3; mkdir -p $o; D=$(dirname "$0")
echo "$@" | tr ' ' '\n' | xargs -P 4 -I{} sh -c "python3 $D/${S:-scenes.py} {} $s $n $o > $o/{}.log 2>&1; grep -E 'Error|line [0-9]+' $o/{}.log | grep -v CUEW | tail -4"
