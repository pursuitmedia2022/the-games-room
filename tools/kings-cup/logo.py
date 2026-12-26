# Kings Cup's logo, "The bath is the U" (Kevin's pick 2026-12-26): python logo.py <project files>/concepts/kings-cup  -> site/brand/hubs/games/kings-cup.webp + fx/kings-cup-*.webp
# The lettering is logo/src/a1.png (ElevenLabs, gpt-image-2.5-sunburst, trimmed). Now and then the King comes up out of the U for a look round: the
# "bathpop" and "suds" movements in css/logofx.css. Paste what it prints into the "kings-cup" line of tools/logofx/build.py's SPEC, and run that after.
import sys, os, json
import numpy as np
from PIL import Image
D = sys.argv[1]; HERE = os.path.dirname(os.path.abspath(__file__)); GAMES = os.path.join(HERE, "../../site/brand/hubs/games/"); BATH = os.path.join(HERE, "../../site/brand/kings-cup/")
W, H, TOP = 900, 730, 40; K = W / 980                       # places below are in a 980-wide logo; TOP = room above it for the bubbles
def blank(): return Image.new("RGBA", (W, H))
def put(on, pic, x, y, w): i = pic.convert("RGBA"); i = i.resize((round(w * K), round(w * K * i.height / i.width)), Image.LANCZOS); on.alpha_composite(i, (round(x * K), round(y * K) + TOP))
def save(i, n): i.save(GAMES + n + ".webp", quality=84, method=6); print(n, os.path.getsize(GAMES + n + ".webp") // 1024, "KB")
word = blank(); put(word, Image.open(D + "/logo/src/a1.png"), 0, 0, 980); save(word, "kings-cup"); save(word, "fx/kings-cup-base")
king = blank(); put(king, Image.open(BATH + "bath-king.webp"), 405, 338, 190); save(king, "fx/kings-cup-king")
foam = blank(); put(foam, Image.open(BATH + "bath-foam1.webp"), 432, 534, 112); save(foam, "fx/kings-cup-foam")
def bubble(d):
    """A soap bubble, d pixels across."""
    y, x = np.mgrid[:d, :d]; r = np.hypot(x - d / 2 + .5, y - d / 2 + .5) / (d / 2); hi = np.hypot(x - d * .33, y - d * .3) / d; a = np.zeros((d, d, 4))
    a[..., :3] = np.stack([255 - 40 * (x / d), 222 + 20 * (y / d), np.full((d, d), 250)], -1); a[..., 3] = np.clip((1 - r) * d / 3, 0, 1) * (40 + 190 * np.clip(r, 0, 1) ** 5); a[hi < .1] = 255
    return Image.fromarray(a.astype(np.uint8))
SUDS = [[(395, 455, 34), (560, 475, 22)], [(470, 480, 26), (598, 440, 18)]]
for n, some in enumerate(SUDS):
    suds = blank()
    for x, y, w in some: suds.alpha_composite(bubble(round(w * K)), (round(x * K), round(y * K) + TOP))
    save(suds, f"fx/kings-cup-suds{n}")
pct = lambda v, t: round(v / t * 100, 3)
box = lambda x, y, w, h: dict(x=pct(x * K, W), y=pct(y * K + TOP, H), w=pct(w * K, W), h=pct(h * K, H))
L = [dict(src="kings-cup-king.webp", anim="bathpop", i=0, o="50% 100%", behind=False, clip=True, **box(370, 180, 260, 382)), dict(src="kings-cup-foam.webp", anim="still", i=0, o="50% 50%", behind=False, **box(432, 534, 112, 50))] + [dict(src=f"kings-cup-suds{n}.webp", anim="suds", i=n, o="50% 50%", behind=False, **box(380, 430, 250, 80)) for n in (0, 1)]
print(json.dumps({"made": {"w": W, "h": H, "fx": "shine", "layers": L, "base": "kings-cup-base.webp"}}).replace("false", "False").replace("true", "True"))
