"""Split each hub game logo into a still base + moving layers for the animated hub cards.

python3 tools/logofx/build.py   ->  site/brand/hubs/games/fx/*.webp + site/js/lib/logofx-data.js
Boxes are in source-image pixels. Re-run after a logo changes (check the boxes still fit).
"""
import json, os, colorsys
import numpy as np
from PIL import Image
from scipy import ndimage as nd

ROOT = os.path.join(os.path.dirname(__file__), "..", "..")
SRC = os.path.join(ROOT, "site/brand/hubs/games")
OUT = os.path.join(SRC, "fx")

def hue(a):
    rgb = a[..., :3].astype(float) / 255
    mx, mn = rgb.max(-1), rgb.min(-1)
    d = np.where(mx - mn == 0, 1, mx - mn)
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    h = np.where(mx == r, (g - b) / d % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)) * 60
    return h, mx - mn

PRED = {
    "gold": lambda a: (a[..., 0] > 120) & (a[..., 1] > 90) & (a[..., 0].astype(int) - a[..., 2] > 50),
    "red": lambda a: (a[..., 0] > 110) & (a[..., 1] < 90) & (a[..., 2] < 100),
    "redwhite": lambda a: ((a[..., 0] > 110) & (a[..., 1] < 90) & (a[..., 2] < 110)) | (a[..., :3].min(-1) > 150) & (a[..., 2] > 140),
    "bulb": lambda a: (a[..., 0] > 200) & (a[..., 1] > 160) & (a[..., 2] < 105),
    "yellow": lambda a: (lambda h, s: (h > 30) & (h < 70) & (s > .15))(*hue(a)),
    "pink": lambda a: (lambda h, s: ((h > 300) | (h < 10)) & (s > .15))(*hue(a)),
    "amber": lambda a: (lambda h, s: (h > 25) & (h < 60) & (s > .15))(*hue(a)),
}

# id: base effect ("shine" for gold/printed logos, "glow" for neon), layers [box, anim, options]
SPEC = {
    "chess": {"fx": "shine", "layers": [{"box": [250, 45, 435, 236], "anim": "rear", "o": "50% 95%"}]},
    # drawn by tools/five-dice/logo.py: smoke curls up off the letters and dice, out past the logo's own box (left, top, width, height in % of it)
    "five-dice": {"fx": "shine", "smoke": {"src": "five-dice-smoke.webp", "x": -2.5, "y": -70.732, "w": 105, "h": 173.442}, "layers": []},
    # drawn by tools/broadside/logo/flat.py, moved by motion.mjs (Kevin 2026-12-26: "I like flat and simple. Now make it dynamic"): every piece is its own picture
    "broadside": {"fx": "parts", "parts": "tools/broadside/logo/parts.json", "css": "/css/logo-broadside.css"},
    "capitalism": {"fx": "film", "layers": [], "film": "capitalism-moving.webp"}, # one animated picture: the jewel turns and sparkles, from tools/capitalism/world/logomove.py
    # drawn by tools/outrank/logo/ (Kevin 2026-12-25: the big gold lettering, with the crown above it)
    "outrank": {"fx": "shine", "layers": [{"box": [318, 4, 582, 206], "blob": True, "anim": "crown", "o": "50% 100%"}]},
    # motive is not made here: tools/motive/logo/pack.py
    # cut up by tools/wordsmith/logo.py (Kevin 2026-12-26: "Spelling mistake")
    "wordsmith": {"fx": "parts", "parts": "tools/wordsmith/logo.json", "css": "/css/logo-wordsmith.css"},
    "backlot": {"fx": "shine", "layers": [{"box": [254, 84, 430, 310], "anim": "rock", "o": "50% 100%"}]},
    "gin-rummy": {"fx": "shine", "layers": [{"box": [106, 68, 618, 314], "anim": "fan", "o": "50% 130%"}]},
    # cut up by tools/blackjack/logo.py (Kevin 2026-12-26: The Gold Panther)
    "blackjack": {"fx": "parts", "parts": "tools/blackjack/logo.json", "css": "/css/logo-panther.css"},
    "three-card-poker": {"fx": "shine", "layers": [{"box": b, "anim": "bulb", "i": i} for i, b in enumerate([[122, 58, 210, 146], [210, 58, 298, 146], [298, 58, 386, 146], [386, 58, 474, 146], [474, 58, 562, 146]])]},
    "baccarat": {"fx": "shine", "layers": [{"box": [88, 224, 328, 294], "anim": "pill", "i": 0}, {"box": [348, 224, 596, 294], "anim": "pill", "i": 1}]},
    "roulette": {"fx": "shine", "layers": [{"box": [237, 51, 447, 261], "anim": "spin"}]},
    # drawn by tools/holdem/logo.html: the four toes of the paw tap one after the other
    "holdem": {"fx": "shine", "layers": [{"box": b, "blob": True, "anim": "hop", "i": i} for i, b in enumerate([[220, 125, 288, 209], [274, 63, 342, 147], [342, 63, 410, 147], [396, 125, 464, 209]])]},
# Seven's Up, cut up by tools/craps/logo.py (Kevin 2026-12-26)
    "craps": {"fx": "parts", "parts": "tools/craps/logo.json", "css": "/css/logo-volcano.css"},
    # nine foil balloons (Kevin 2026-12-26: "Logo 1."), placed by tools/balls-deep/logo.py
    "balls-deep": {"fx": "parts", "parts": "tools/balls-deep/logo.json", "css": "/css/logo-balloons.css"},
    # The bath is the U, cut by tools/kings-cup/logo.py (Kevin 2026-12-26: "1"): the King comes up for a look round now and then
    "kings-cup": {"made": {"w": 900, "h": 730, "fx": "shine", "layers": [{"src": "kings-cup-king.webp", "anim": "bathpop", "i": 0, "o": "50% 100%", "behind": False, "clip": True, "x": 37.755, "y": 28.124, "w": 26.531, "h": 48.057}, {"src": "kings-cup-foam.webp", "anim": "still", "i": 0, "o": "50% 50%", "behind": False, "x": 44.082, "y": 72.659, "w": 11.429, "h": 6.29}, {"src": "kings-cup-suds0.webp", "anim": "suds", "i": 0, "o": "50% 50%", "behind": False, "x": 38.776, "y": 59.575, "w": 25.51, "h": 10.064}, {"src": "kings-cup-suds1.webp", "anim": "suds", "i": 1, "o": "50% 50%", "behind": False, "x": 38.776, "y": 59.575, "w": 25.51, "h": 10.064}], "base": "kings-cup-base.webp"}},
    # cut up by tools/ride-the-bus/logo.py (Kevin 2026-12-26: "Falling S logo")
    "ride-the-bus": {"fx": "parts", "parts": "tools/ride-the-bus/logo.json", "css": "/css/logo-ridethebus.css"},
    "never-have-i-ever": {"fx": "parts", "parts": "tools/lift-down/logo-parts.json", "css": "/css/logo-liftdown.css"},
    # letters cut out of newspapers, each its own picture (Kevin 2026-12-26): drawn by tools/most-likely-to/logo/cut.mjs
    "most-likely-to": {"fx": "parts", "parts": "tools/most-likely-to/logo/parts.json", "css": "/css/logo-disgrace.css"},
    # Halo and Horns, cut by tools/confession/logo.py (Kevin 2026-12-26): the halo slips now and then and the tail swishes
    "truth-or-sip": {"made": {"w": 804, "h": 672, "fx": "shine", "layers": [{"src": "truth-or-sip-tail.webp", "anim": "swish", "i": 0, "o": "0% 80%", "behind": True, "x": 82.09, "y": 70.685, "w": 16.667, "h": 17.113}, {"src": "truth-or-sip-halo.webp", "anim": "halo", "i": 0, "o": "50% 50%", "behind": False, "x": 35.448, "y": 2.679, "w": 28.358, "h": 8.631}], "base": "truth-or-sip-base.webp"}},
    # a pub sign swinging on its chains, cut by tools/last-orders/logo.py (Kevin 2026-12-26: "Pub sign")
    "last-orders": {"fx": "parts", "parts": "tools/last-orders/logo.json", "css": "/css/logo-pubsign.css"},
}

def pct(v, total):
    return round(v / total * 100, 3)

def save(arr, name):
    Image.fromarray(arr).save(os.path.join(OUT, name), "WEBP", quality=90, method=6)

def build():
    os.makedirs(OUT, exist_ok=True)
    data = {}
    for gid, spec in SPEC.items():
        if spec.get("made"): data[gid] = spec["made"]; continue  # cut by its own script
        if spec.get("parts"):  # drawn in pieces already
            M = json.load(open(os.path.join(ROOT, spec["parts"])))
            data[gid] = {"w": M["w"], "h": M["h"], "fx": spec["fx"], "css": spec["css"], "layers": [], "parts": [{"src": f"{gid}-{p['n']}.webp", "anim": f"bs-{p['n']}", "o": f"{pct(p['ox'] - p['x'], p['w'])}% {pct(p['oy'] - p['y'], p['h'])}%", "x": pct(p["x"], M["w"]), "y": pct(p["y"], M["h"]), "w": pct(p["w"], M["w"]), "h": pct(p["h"], M["h"])} for p in M["parts"]]}
            continue
        im = np.array(Image.open(os.path.join(SRC, gid + ".webp")).convert("RGBA"))
        H, W = im.shape[:2]
        base = im.copy()
        out = {"w": W, "h": H, "fx": spec["fx"], "layers": []}
        for k, L in enumerate(spec.get("layers", [])):
            x0, y0, x1, y1 = L["box"]
            crop = im[y0:y1, x0:x1].copy()
            sel = np.ones(crop.shape[:2], bool) if "pred" not in L else PRED[L["pred"]](crop)
            if L.get("blob"):  # only the one shape in the middle of the box, not the edges of its neighbours
                lab, _ = nd.label(im[..., 3] > 12); lab = lab[y0:y1, x0:x1]; mid = lab[len(lab) // 2, lab.shape[1] // 2]; sel = nd.binary_dilation(lab == mid, iterations=2) & ((lab == mid) | (lab == 0))
            if L.get("pred") in ("yellow", "pink", "amber"):  # neon: the white-hot core of the tube too
                sel |= (crop[..., :3].min(-1) > 170)
            if L.get("pred") == "redwhite":  # take the dice's own dark shading with them
                sel |= crop[..., :3].max(-1) < 70
            if "above" in L:  # everything above this row moves; below it only the predicate's pixels
                sel[: L["above"] - y0] = True
            sel &= crop[..., 3] > 0
            region = base[y0:y1, x0:x1]
            if spec["fx"] == "glow" and not L.get("behind"):
                # neon: feather the cut so the two halves blend back with no seam once the browser scales them
                w = np.clip(nd.gaussian_filter(sel.astype(float), 1.6) * 1.6, 0, 1) * (crop[..., 3] > 0)
                w[sel & (crop[..., 3] > 160)] = 1
                hh, ww = w.shape  # fade the faint glow out towards the box edges, so no box line shows
                ramp = np.minimum.outer(np.minimum(np.arange(hh), np.arange(hh)[::-1]), np.minimum(np.arange(ww), np.arange(ww)[::-1]))
                w = np.where(crop[..., 3] > 160, w, w * np.clip(ramp / 10, 0, 1))
                lay = crop.copy(); lay[..., 3] = (crop[..., 3] * w).round().astype(np.uint8)
                region[..., 3] = (region[..., 3] * (1 - w)).round().astype(np.uint8)
                name = f"{gid}-{k}.webp"
                full = np.zeros_like(im); full[y0:y1, x0:x1] = lay
                save(full, name)
                out["layers"].append({"src": name, "anim": L["anim"], "i": L.get("i", 0), "o": L.get("o", "50% 50%"), "behind": False,
                                      "x": pct(x0, W), "y": pct(y0, H), "w": pct(x1 - x0, W), "h": pct(y1 - y0, H)})
                continue
            crop[~sel] = 0
            if L.get("fill") == "red":  # paint the hole with the surrounding red
                reds = im[y0:y1, x0:x1][PRED["red"](im[y0:y1, x0:x1]) & (im[y0:y1, x0:x1, 3] > 250)]
                hole = nd.binary_dilation(sel, iterations=3)  # the soft edge pixels too, or an outline stays behind
                region[hole] = np.median(reds, 0).astype(np.uint8) if len(reds) else region[hole]
            elif not L.get("behind"):
                region[sel] = 0
            else:
                region[sel] = 0
            name = f"{gid}-{k}.webp"
            full = np.zeros_like(im); full[y0:y1, x0:x1] = crop  # full-size so it lines up exactly with the base
            save(full, name)
            out["layers"].append({"src": name, "anim": L["anim"], "i": L.get("i", 0), "o": L.get("o", "50% 50%"),
                                  "behind": bool(L.get("behind")),
                                  "x": pct(x0, W), "y": pct(y0, H), "w": pct(x1 - x0, W), "h": pct(y1 - y0, H)})
        if spec.get("reels"):  # slot reels: red 7s spin inside each white window
            white = (im[..., :3].min(-1) > 185) & (im[..., 3] > 250)
            white[:, :] &= np.arange(H)[:, None] < 260
            lab, n = nd.label(nd.binary_closing(white | PRED["red"](im) & (np.arange(H)[:, None] < 260), iterations=3))
            wins = sorted([o for o in nd.find_objects(lab) if (o[0].stop - o[0].start) > 60], key=lambda o: o[1].start)
            for k, o in enumerate(wins):
                y0, y1, x0, x1 = o[0].start, o[0].stop, o[1].start, o[1].stop
                crop = im[y0:y1, x0:x1].copy()
                sel = PRED["red"](crop) | ((crop[..., :3].min(-1) < 185) & (crop[..., 0] > 150))
                sel = nd.binary_dilation(sel, iterations=1) & (crop[..., 3] > 0)
                lay = crop.copy(); lay[~sel] = 0
                # fill the 7's pixels in the base with that row's window colour (sampled at the left edge)
                region = base[y0:y1, x0:x1]
                for r in range(region.shape[0]):
                    row_ok = ~sel[r] & (crop[r, :, 3] > 250)
                    cols = np.where(row_ok)[0]
                    if len(cols): region[r, sel[r]] = crop[r, cols[len(cols) // 2 if len(cols) < 8 else 6]]
                name = f"{gid}-reel{k}.webp"
                full = np.zeros_like(im); full[y0:y1, x0:x1] = lay
                save(full, name)
                out["layers"].append({"src": name, "anim": "reel", "i": k, "o": "50% 50%", "behind": False, "clip": True,
                                      "x": pct(x0, W), "y": pct(y0, H), "w": pct(x1 - x0, W), "h": pct(y1 - y0, H)})
        if spec.get("chase"):  # bulbs: a mask the chase light runs round
            x0, y0, x1, y1 = spec["chase"]
            crop = im[y0:y1, x0:x1].copy()
            sel = PRED["bulb"](crop) & (crop[..., 3] > 200)
            m = np.zeros_like(crop); m[sel] = [255, 255, 255, 255]
            name = f"{gid}-bulbs.webp"
            save(m, name)
            out["chase"] = {"src": name, "x": pct(x0, W), "y": pct(y0, H), "w": pct(x1 - x0, W), "h": pct(y1 - y0, H)}
        if spec.get("smoke"): out["smoke"] = spec["smoke"]
        save(base, f"{gid}-base.webp")
        out["base"] = spec.get("film") or f"{gid}-base.webp"
        data[gid] = out
    js = "// Generated by tools/logofx/build.py: still base + moving layers for each hub game logo.\nexport const LOGOFX = " + json.dumps(data, separators=(",", ":")) + ";\n"
    open(os.path.join(ROOT, "site/js/lib/logofx-data.js"), "w").write(js)
    print("built", len(data))

build()
