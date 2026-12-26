"""ends.py : Get Off My Mountain!'s end-of-game set, "The trophy wall" (Kevin's pick 2026-12-26, "but i want the mountain for the winner instead of a picture"). The winner is on top of the
mountain and everybody else is mounted on a wooden shield; the goat is a picture of his own (lib/endpage.js). Writes site/brand/ends/get-off-my-mountain-*.webp and its part of endsets.js."""
import os, re, json, subprocess, tempfile
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); SITE = HERE + "/../../site"; JS = SITE + "/js/data/endsets.js"; G = "get-off-my-mountain"; K = 1.6; T = tempfile.mkdtemp(); sets = {}
subprocess.run(["node", HERE + "/ends.mjs", T], check=True)
def save(n):
    c = Image.open(f"{T}/{n}.png").convert("RGBA"); b = c.getchannel("A").point(lambda v: 255 if v > 5 else 0).getbbox(); c.crop(b).save(f"{SITE}/brand/ends/{G}-{n}.webp", quality=86, method=6)
    return [round(v / K, 1) for v in (b[0], b[1], b[2] - b[0], b[3] - b[1])]
for n in range(9):
    at = [640 + (i - (n - 1) / 2) * (112 if n < 8 else 102) for i in range(n)]; e = {"b": save(n), "w": [640, 326], "cw": [640, 414]}
    if n: e["s"] = [[x, 600] for x in at]; e["c"] = [[x, 686] for x in at]
    sets[str(n)] = e
sets["l"] = {"b": save("l"), "s": [[640, 600]], "c": [[640, 686]]} # everybody else's phone
src = open(JS).read(); m = re.search(r"export default (\{.*\});", src, re.S); d = json.loads(m[1]); d[G] = sets
open(JS, "w").write(src[:m.start()] + "export default " + json.dumps(d, separators=(",", ":")).replace('},"', '},\n"') + ";\n")
