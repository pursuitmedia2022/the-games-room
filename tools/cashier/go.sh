#!/bin/sh
# go.sh <renders dir> <scale%> <samples> <scene...> : renders several scenes, two at a time (each uses about half the machine)
D=$1; S=$2; N=$3; shift 3; cd "$(dirname "$0")"; printf '%s\n' "$@" | xargs -P 2 -I{} sh -c "rm -f $D/{}.png; python3 scenes.py {} $S $N $D 2>&1 | grep -E 'Error|line ' | grep -v CUEW | sed 's/^/{}: /'"; python3 pack.py $D
