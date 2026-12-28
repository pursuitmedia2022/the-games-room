#!/usr/bin/env python3
"""Small copies of the game logos for the menu cards on TVs (Kevin 2026-12-28: no game would start on Maria's Android TV box).

A menu card shows its logo about 200 dots wide, but the logos are 1000 to 1280 wide, because the curtains show them big. The browser unpacks every
one in full and keeps it: the Trivia and Board Games tables came to 200 MB together. A TV's cards get these copies, a bit over twice the size they are
shown at, so they look the same. The curtains and lobbies still use the full ones.

Run it again after changing or adding a logo, with the app running (npm run dev:nologin):  python3 tools/tv/cards.py http://127.0.0.1:8787
tests/cardpics.mjs says so when it's needed."""
import hashlib, json, os, subprocess, sys
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__)); SITE = os.path.join(HERE, "..", "..", "site")
SHARP = 2.6  # copy width / width on the 1600-wide page. The TV itself is 1920 wide, and the picked card is a little bigger.
seen = json.loads(subprocess.run(["node", os.path.join(HERE, "cards.mjs"), sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8787"], check=True, capture_output=True, text=True).stdout)
done, before, after = {}, 0, 0
for src, shown in sorted(seen.items()):
    if not src.endswith(".webp") or os.path.exists(f"{SITE}/_tv{src}"): continue
    im = Image.open(SITE + src)
    if getattr(im, "n_frames", 1) > 1: continue
    w = round(shown * SHARP)
    if w > im.width * 0.8: continue  # hardly any smaller
    h = max(1, round(im.height * w / im.width)); im = im.convert("RGBA")
    out = f"{SITE}/_tv/card{src}"; os.makedirs(os.path.dirname(out), exist_ok=True)
    im.resize((w, h), Image.LANCZOS).save(out, quality=90, method=6)
    before += im.width * im.height * 4; after += w * h * 4
    done[src] = hashlib.sha1(open(SITE + src, "rb").read()).hexdigest()[:8]
with open(f"{SITE}/js/data/cardpics.js", "w") as f:
    f.write("// Made by tools/tv/cards.py: logos with a small copy in site/_tv/card for the menu cards on TVs, and a stamp of the picture each was made from.\nexport const CARD_PICS = " + json.dumps(done, indent=1) + ";\n")
print(f"{len(done)} logos, {before/1e6:.0f} MB unpacked down to {after/1e6:.0f} MB")
