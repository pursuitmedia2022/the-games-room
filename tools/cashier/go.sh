#!/bin/sh
# go.sh <renders dir> <samples> <scene...> : renders several scenes, two at a time (each uses about half the machine)
D=$1; N=$2; shift 2; cd "$(dirname "$0")"; printf '%s\n' "$@" | xargs -P 2 -I{} sh -c "[ -s $D/{}.done ] || { python3 scenes.py {} $N $D 2>&1 | grep -E 'Error|line ' | grep -v CUEW | sed 's/^/{}: /'; [ -s $D/{}.png ] && date > $D/{}.done; }"
