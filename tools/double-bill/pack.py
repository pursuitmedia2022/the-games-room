# Puts gorge.py's and Gerald's renders into the game: python pack.py <gorge renders> <gerald renders>  -> site/brand/double-bill/*.webp
import sys, os
from PIL import Image
D, G = sys.argv[1] + "/", sys.argv[2] + "/"; O = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../site/brand/double-bill/"); os.makedirs(O, exist_ok=True)
def save(i, n, q=84): i.save(O + n + ".webp", quality=q, method=5); print(n, i.size, os.path.getsize(O + n + ".webp") // 1024, "KB")
def has(p): return os.path.exists(p)
for n, box in (("whole", None), ("broken", None), ("midl", (440, 560, 910, 930)), ("midr", (1090, 560, 1560, 930)), ("temple", (780, 200, 1220, 500))):  # the crops are written into css/doublebill.css and lib/gorge.js too
    if not has(D + n + ".png"): continue
    i = Image.open(D + n + ".png").convert("RGBA"); s = i.width / 2000; b = i.getbbox()
    if box and not (b[0] >= box[0] * s and b[1] >= box[1] * s and b[2] <= box[2] * s and b[3] <= box[3] * s): print("!!", n, "is cut off:", [round(v / s) for v in b], box)
    save(i.crop([round(v * s) for v in box]) if box else i, n)
if has(D + "phone.png"): save(Image.open(D + "phone.png").convert("RGB"), "phone", 80)
for n, w in (("sign", 760), ("bucket", 200), ("kernel", 80)):
    if has(D + n + ".png"): i = Image.open(D + n + ".png").convert("RGBA"); save(i.resize((w, round(i.height * w / i.width)), Image.LANCZOS), n)
for n in ("gerald", "geraldopen"):  # both cut the same, so the mouth opens without a jump: 480 x 760, the water line at 78%
    if has(G + n + ".png"): i = Image.open(G + n + ".png").convert("RGBA").resize((1200, 1372), Image.LANCZOS); save(i.crop((300, 390, 900, 1350)).resize((300, 480), Image.LANCZOS), n)
