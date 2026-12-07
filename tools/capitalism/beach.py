# Tax Haven beach art (Kevin 2026-12-07): sand piles for the top corners and a wave for the bottom edge.
# Run: python3 tools/capitalism/beach.py  -> site/brand/capitalism/{sand-soft,sand-ripple,wave,wet}.webp
# Numpy only: layered value noise -> a height field (soft wind swirls or ripples) -> lit, speckled grains,
# with a ragged edge that thins out into loose grains so it sits on the felt like a spill of real sand.
import os, numpy as np
from PIL import Image

OUT = os.path.join(os.path.dirname(__file__), "..", "..", "site", "brand", "capitalism")
os.makedirs(OUT, exist_ok=True)
rng = np.random.default_rng(7)

def noise(w, h, cell, seed=0):
    r = np.random.default_rng(seed)
    gw, gh = max(2, w // cell + 2), max(2, h // cell + 2)
    g = Image.fromarray((r.random((gh, gw)) * 255).astype(np.uint8))
    return np.asarray(g.resize((w, h), Image.BICUBIC), dtype=np.float32) / 255.0

def fbm(w, h, cell, oct=4, seed=0):
    out, amp, tot = np.zeros((h, w), np.float32), 1.0, 0.0
    for o in range(oct):
        out += amp * noise(w, h, max(1, cell >> o), seed + o * 13); tot += amp; amp *= .5
    return out / tot

def sand(w, h, kind, seed):
    y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    warp = fbm(w, h, 160, 4, seed)
    if kind == "ripple":
        a = np.deg2rad(28)
        ph = (x * np.cos(a) + y * np.sin(a)) / 52.0 + warp * 3.2
        H = np.sin(ph * 2 * np.pi) * .6 + np.sin(ph * 4 * np.pi + 1) * .15 + fbm(w, h, 60, 3, seed + 5) * .8
        H = H * 5
    else:  # soft wind-scoured swirls like dry beach sand
        n1 = fbm(w, h, 220, 5, seed + 1)
        H = (np.abs(n1 - .5) * -1 + fbm(w, h, 90, 3, seed + 2) * .35) * 26
    gy, gx = np.gradient(H)
    L = np.array([-.55, -.6, .58]); L /= np.linalg.norm(L)
    nz = 1.0 / np.sqrt(gx * gx + gy * gy + 1)
    shade = np.clip((-gx * L[0] - gy * L[1] + L[2]) * nz, 0, 1)
    shade = .62 + .5 * shade
    base = np.array([226, 192, 135], np.float32)
    var = fbm(w, h, 120, 3, seed + 9)[..., None] - .5
    col = base * shade[..., None] * (1 + var * .16)
    fine = rng.normal(0, 9, (h, w, 1)).astype(np.float32)
    col = col + fine
    # speckles: dark, light and a few coloured grains
    r = rng.random((h, w))
    col[r < .035] *= .62
    col[(r > .035) & (r < .05)] = col[(r > .035) & (r < .05)] * .4 + np.array([250, 240, 220]) * .6
    c3 = (r > .05) & (r < .056); col[c3] = col[c3] * .5 + np.array([170, 90, 60]) * .5
    return np.clip(col, 0, 255)

def pile(w, h, corner, kind, seed):
    """corner 'tl' or 'tr'. Alpha = a heap anchored on the corner with a ragged, thinning edge + loose grains."""
    col = sand(w, h, kind, seed)
    y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    cx = 0 if corner == "tl" else w
    d = np.sqrt(((x - cx) / (w * .66)) ** 2 + (y / (h * .66)) ** 2)   # 0 at the corner, 1 at the rim
    rag = (fbm(w, h, 80, 4, seed + 3) - .5) * .3 + (fbm(w, h, 18, 2, seed + 4) - .5) * .08
    t = 1 - d + rag
    core = np.clip(t / .12, 0, 1) ** 1.5                               # solid heap, thinning over the rim
    dens = np.clip((t + .22) / .22, 0, 1) ** 2.2                         # beyond it, fewer and fewer loose grains
    grain = rng.random((h, w)) < dens * .55
    a = np.maximum(core, grain * rng.uniform(.7, 1, (h, w)) * (1 - core))
    col = np.where((grain & (core < .5))[..., None], col * rng.uniform(.75, 1.1, (h, w, 1)), col)
    # a soft shadow side so the heap has some body
    shadow = np.clip(1 - np.clip((t - .02) / .2, 0, 1), 0, 1) * .12
    col = col * (1 - shadow[..., None])
    img = np.dstack([col, a * 255]).astype(np.uint8)
    return Image.fromarray(img, "RGBA")

def wave(w, h, seed):
    """Water along the bottom: deep teal under, a lacy foam front with a bright line, transparent above it."""
    y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    front = h * .38 + (fbm(w, 1, 90, 4, seed)[0] - .5) * h * .34 + np.sin(x[0] / 140) * 6
    dy = y - front[None, :]                                              # <0 above the front, >0 in the water
    depth = np.clip(dy / (h * .6), 0, 1)
    water = np.array([150, 228, 220]) * (1 - depth[..., None]) + np.array([12, 112, 138]) * depth[..., None]
    caust = fbm(w, h, 26, 3, seed + 2)
    water = water * (.9 + caust[..., None] * .2)
    a_w = np.clip(dy / 10, 0, 1) * (.25 + .7 * depth)
    lace_n = fbm(w, h, 7, 3, seed + 5)
    band = np.clip(1 - np.clip((dy - 4) / 60, 0, 1), 0, 1) * (dy > 0)   # bubbles fade out behind the front
    lace = np.clip((lace_n - .58 + band * .16) * 9, 0, 1) * band * .85
    line = np.clip(1 - np.abs(dy - 1) / 3.2, 0, 1) * (.55 + .35 * fbm(w, h, 24, 2, seed + 7))   # the thin edge
    foam = np.clip(np.maximum(lace, line), 0, 1)
    col = water * (1 - foam[..., None]) + 255 * foam[..., None]
    a = np.clip(np.maximum(a_w, foam * .95), 0, 1)
    return Image.fromarray(np.dstack([np.clip(col, 0, 255), a * 255]).astype(np.uint8), "RGBA")

def wet(w, h, seed):
    """The darker, shiny wet sand the wave leaves behind (shown behind it)."""
    y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    front = h * .3 + (fbm(w, 1, 120, 4, seed)[0] - .5) * h * .3
    dy = y - front[None, :]
    a = np.clip(dy / 30, 0, 1) * .8
    col = sand(w, h, "soft", seed + 1) * .58
    col = col + np.clip(1 - np.abs(dy - 10) / 18, 0, 1)[..., None] * 40     # sheen
    return Image.fromarray(np.dstack([np.clip(col, 0, 255), a * 255]).astype(np.uint8), "RGBA")

if __name__ == "__main__":
    for kind in ("soft", "ripple"):
        pile(760, 470, "tl", kind, 3).save(f"{OUT}/sand-{kind}-tl.webp", quality=82)
        pile(860, 520, "tr", kind, 8).save(f"{OUT}/sand-{kind}-tr.webp", quality=82)
    wave(1600, 240, 4).save(f"{OUT}/wave.webp", quality=82)
    wet(1600, 240, 5).save(f"{OUT}/wet.webp", quality=82)
    print("ok")
