# Broadside: the captains' mumbles, one per captain id. Kevin picked "Under the breath" (2026-12-25): new takes, pauses squeezed, nothing else done to them.
# usage: python3 mumbles.py   -> site/audio/s/mum-<captain>.ogg + .m4a and project files sounds/takes7.json. Prints the MUMBLE table for site/js/lib/samples.js.
# A new captain: record about 10 seconds, put the mp3 in project files sounds/full/<generation id>.mp3, add a line here, add mum-<id> to VOL and MUMBLE in samples.js.
import json, sys, numpy as np, os, shutil
sys.argv = sys.argv[:1]
from broadside import talk, src, S
from build import wr
SITE = "../../site/audio/s/"
TAKES = {"dregs": "cwkPq96u7eYTkL4lsvWr", "wigglesworth": "te8MRXzWf0mnqTpFYwu5", "gouda": "R7VmqGbjJqGijxi9hUj6", "baguette": "n1k3OjK6znGguyYhdYDk",
         "buck": "bKpAvyXQFw4ZQYQ1wuyY", "churro": "54eQIc7AMgdPMTMkL0uI", "olga": "Lh6JuPfPzeWDVOTgLaFU", "fondue": "T02QGI4QfyyTtA5xX2XN"}
if __name__ == "__main__":
    for cap, g in TAKES.items():
        y, at, _ = talk(g); z = y[:, None] * min(1.6, .95 / abs(y).max()); n = len(y) / 44100
        wr(np.repeat(z, 2, 1), SITE + "mum-" + cap, ("3", "96k"))
        if not os.path.exists(S + "full/" + g + ".mp3"): shutil.copyfile(src(g), S + "full/" + g + ".mp3")
        print('"mum-%s": %s,' % (cap, json.dumps([round(n, 2)] + [a for a in at if a < n - 2.2])), " rms %.3f" % np.sqrt((z ** 2).mean()))
    json.dump(TAKES, open(S + "takes7.json", "w"), indent=1)
