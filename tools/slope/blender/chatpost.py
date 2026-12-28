"""Puts the sky, the far-off peaks (view.py) and the clouds behind the scenes of chat.py, and the light over them. python chatpost.py indir viewdir scenes...   -> scene.png"""
import sys, os, math, json, numpy as np, cv2
D, V = sys.argv[1], sys.argv[2]; hx = lambda c: np.array([int(c[i:i + 2], 16) / 255 for i in (1, 3, 5)], "f")
# view: which far-off picture and how far it is moved sideways and made paler; mist: from, over how many rows, how much; sun: where it glows
DAY = [(0, "#2f74cf"), (.55, "#7db4ea"), (.9, "#cfe2f4"), (1, "#ffeeda")]; RISE = [(0, "#3b56a8"), (.4, "#8a7fc4"), (.72, "#f2a090"), (.92, "#ffc97e"), (1, "#ffe0a0")]; NIGHT = [(0, "#060c2a"), (.5, "#10205a"), (1, "#2c4a92")]
C = dict(ledge=dict(view="day1", dx=430, sky=DAY, pale=.22, mist=(560, 280, .95), sun=(1500, 60)), avalanche=dict(view="day2", sky=DAY, pale=.30, sun=(1500, 40)), bridge=dict(view="day2", dx=-200, sky=DAY, pale=.22, mist=(560, 260, .95), sun=(120, 40)), wall=dict(view="day1", dx=-260, sky=DAY, pale=.25, mist=(640, 300, .85), sun=(170, 60)),
    crevasse=dict(view="day1", dx=120, sky=DAY, pale=.28, sun=(1450, 30)), cave=dict(view="day2", dx=120, sky=DAY, pale=.3, sun=None), blizzard=dict(sky=[(0, "#c3d1e4"), (1, "#d3deec")], sun=None), camp=dict(view="night", sky=NIGHT, pale=.05, stars=True, sun=None), ridge=dict(view="rise", sky=RISE, pale=.12, mist=(540, 240, .95), sun=(560, 395)), prints=dict(view=None, sky=[(0, "#4f8fdc"), (1, "#b9d6f2")], sun=(200, 20)))
def noise(w, h, sx, sy, seed, o=6):
    r = np.random.default_rng(seed); s = np.zeros((h, w), "f"); a, t = 1., 0.
    for k in range(o): g = r.random((max(2, int(sy * 2 ** k)), max(2, int(sx * 2 ** k)))).astype("f"); s += a * cv2.resize(g, (w, h), interpolation=cv2.INTER_CUBIC); t += a; a *= .5
    return s / t
def soft(a, r): k = max(1, int(r / 4)); h, w = a.shape[:2]; return cv2.resize(cv2.GaussianBlur(cv2.resize(a, (w // k, h // k), interpolation=cv2.INTER_AREA), (0, 0), r / k), (w, h), interpolation=cv2.INTER_CUBIC)
def load(f, w=None, h=None): a = cv2.imread(f, -1).astype("f") / 255; a = a[..., [2, 1, 0, 3]].copy(); a[..., :3] *= a[..., 3:]; return a
def over(p, q): return p * (1 - q[..., 3:]) + q[..., :3]
def go(s):
    c = C[s]; B = load(f"{D}/{s}-bg.png"); h, w = B.shape[:2]; u = w / 1600; J = json.load(open(f"{D}/{s}.json")); hz = J["hz"]; Y, X = np.mgrid[0:h, 0:w].astype("f") / u; P = [q[0] for q in c["sky"]]; t = np.clip(Y / max(60, hz + 20), 0, 1)
    p = np.stack([np.interp(t, P, [hx(q[1])[i] for q in c["sky"]]) for i in range(3)], -1).astype("f")
    if s == "camp":
        r = np.random.default_rng(6)
        for _ in range(520): x, y, k = r.random() * 1600, r.random() ** 1.3 * 420, r.random() ** 4; cv2.circle(p, (int(x * u * 16), int(y * u * 16)), int((.6 + 1.5 * k) * u * 16), tuple(float(q) for q in (.55 + .45 * k) * np.array([.9, .95, 1])), -1, cv2.LINE_AA, 4)
        for i, (y0, am, col, a) in enumerate(((190, 60, "#3dffb0", .62), (120, 46, "#38d8ff", .42), (235, 40, "#a06bff", .34))): # northern lights: curtains hanging from a winding line
            x = np.arange(w) / u; ln = y0 + am * np.sin(x * .0045 + i * 1.7) + am * .45 * np.sin(x * .011 + i); ray = .35 + .65 * np.clip(noise(w, 2, 60, 2, 40 + i, 4)[0] * 2.2 - .55, 0, 1); d = (Y - ln[None]); f = np.where(d < 0, np.exp(d / (95 + 40 * ray[None])), np.exp(-d / 13)) * ray[None]; p = 1 - (1 - p) * (1 - (f * a)[..., None] * hx(col))
    elif s != "blizzard":
        cl = np.clip((noise(w, h, 2.6, 8, {"ridge": 4, "wall": 12, "bridge": 15}.get(s, 9)) - .5) * 5.5, 0, 1) * np.clip(1.15 - Y / max(hz, 200), 0, 1); cc = hx("#ffb9a6" if s == "ridge" else "#ffffff"); p = p * (1 - cl[..., None] * .8) + cc * cl[..., None] * .8
    if c["sun"]: g = 1 / (1 + (np.hypot(X - c["sun"][0], Y - c["sun"][1]) / (190 if s == "ridge" else 230)) ** 1.9); p = 1 - (1 - p) * (1 - g[..., None] * hx("#ffd48a" if s == "ridge" else "#fff0cc") * .85)
    if s == "ridge": g = np.clip(48 - np.hypot(X - c["sun"][0], Y - c["sun"][1]), 0, 3) / 3; p = p * (1 - g[..., None]) + hx("#fffbe4") * g[..., None]
    if c.get("view"):
        v = load(f"{V}/v-{c['view']}.png"); M = np.float32([[u * 1.12, 0, (c.get("dx", 0) - 96) * u], [0, u * 1.12, (hz - 600 * 1.12) * u]]); v = cv2.warpAffine(v, M, (w, h), flags=cv2.INTER_AREA, borderMode=cv2.BORDER_REFLECT_101 if c.get("dx") else cv2.BORDER_CONSTANT); v[: max(0, int((hz - 600 * 1.12) * u) + 2)] = 0
        pl = c["pale"]; tone = hx("#ffc9a8" if s == "ridge" else "#1c2f66" if s == "camp" else "#d9e6f8"); v[..., :3] = v[..., :3] * (1 - pl) + tone * pl * v[..., 3:]; v = cv2.GaussianBlur(v, (0, 0), 1.1 * u); p = over(p, v)
    if s == "cave": p = p * .55 + .5
    if c.get("mist"): y0, over_, am = c["mist"]; m = np.clip((Y - y0) / over_ + (noise(w, h, 3, 5, 31) - .5) * 2.4, 0, 1) * am; mc = hx("#ffd9c4" if s == "ridge" else "#eef4fc"); sh = (.82 + .3 * noise(w, h, 5, 9, 8))[..., None]; p = p * (1 - m[..., None]) + np.clip(mc * sh, 0, 1) * m[..., None]
    p = over(p, B)
    if c.get("mist"): y0, over_, am = c["mist"]; m = np.clip((Y - y0 - 170) / over_ + (noise(w, h, 3, 6, 33) - .5) * 1.8, 0, 1) * am * .9; p = p * (1 - m[..., None]) + mc * (.9 + .16 * noise(w, h, 6, 9, 12))[..., None] * m[..., None]
    if s == "blizzard": m = np.clip((noise(w, h, 3, 7, 51) - .47) * 3, 0, 1) * .5; p = p * (1 - m[..., None]) + hx("#dfe8f3") * m[..., None]
    if c["sun"] and s != "ridge": r = np.random.default_rng(5); a = np.arctan2(Y - c["sun"][1] + 90, X - c["sun"][0]); q = np.interp(a, np.linspace(0, math.pi, 40), r.random(40) ** 2); g = soft((q * np.clip(1 - np.hypot(X - c["sun"][0], Y - c["sun"][1]) / 1300, 0, 1)).astype("f"), 8 * u); p = 1 - (1 - p) * (1 - g[..., None] * hx("#fff0c8") * .20)
    if s == "ridge": g = 1 / (1 + (np.hypot(X - c["sun"][0], Y - c["sun"][1]) / 330) ** 1.8); p = 1 - (1 - p) * (1 - g[..., None] * hx("#ffb060") * .45)
    p = np.clip(p, 0, 1); L = p @ np.array([.3, .59, .11], "f"); p = np.clip(L[..., None] + (p - L[..., None]) * (1.10 if s == "blizzard" else 1.24), 0, 1); p = p * .6 + (p * p * (3 - 2 * p)) * .4
    b = soft(np.clip((p - .82) * 2.4, 0, 1).astype("f"), 24 * u); p = 1 - (1 - np.clip(p, 0, 1)) * (1 - np.clip(b, 0, 1) * (.7 if s in ("camp", "cave") else .22)); x_, y_ = X / 800 - 1, Y / 450 - 1; p = p * (1 - .26 * np.clip(x_ ** 2 * .9 + y_ ** 2 * .7 - .55, 0, 1))[..., None]
    cv2.imwrite(f"{D}/{s}.png", (np.clip(p, 0, 1)[..., ::-1] * 255).astype("u1"))
for s in sys.argv[3:]: go(s)
