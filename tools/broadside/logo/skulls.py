#!/usr/bin/env python3
"""Round three of the Captain's Hat logo: six skulls, each with its own smooth lettering.  python3 skulls.py <fonts> <out>   writes <out>/<n>/*.png"""
import sys
from letters import *
import letters as T
B = (-160, -160, 160, 140); K = place()[3]
ell = lambda x, y, a, b, r=0: [(x + a * np.cos(t) * np.cos(r) - b * np.sin(t) * np.sin(r), y + a * np.cos(t) * np.sin(r) + b * np.sin(t) * np.cos(r)) for t in np.linspace(0, 6.283, 70)]
S = lambda *d: shape(d, B, K)
both = lambda d: np.maximum(S(d), shape(flip(d) if isinstance(d, str) else [[(-x, y) for x, y in d]], B, K))
H, W = S(CRAN).shape; yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); X, Y = xx / K + B[0], yy / K + B[1]; ones = np.ones((H, W, 3), np.float32); solid = lambda c: ones * rgb(c)
BONE, SHADE = "#fbf1da", "#8a5a34"
def seg(x, y0, y1, w=1.4): return step(w, w * .5, np.abs(X - x)) * step(y0 - 2, y0 + 1, Y) * step(y1 + 2, y1 - 1, Y)
def bones_(flatc=None, fat=1): m = np.clip(sum(shape([[(x * 1.06, y * fat) for x, y in p]], B, K) for p in bone()), 0, 1); return finish(m, solid(BONE) if flatc else light(m, dome(m, 1), solid(BONE), .22, 20, .5), "#2c140a" if not flatc else FLATLINE, "#1c0b06" if not flatc else FLATLINE, 4, 6 if not flatc else 0)
FLATLINE = "#0b3a2a"
def cutlass():
    bl, gd, gr = S("M-62-9C0-16 70-18 132-44C124-2 74 15-62 10Z"), S("M-76-27Q-64-32-60-24V24Q-64 32-76 27Z"), S("M-122-8H-72V8H-122Z", ell(-126, 0, 12, 12)); m = np.maximum(np.maximum(bl, gd), gr)
    c = light(bl, puff(bl, 14), solid("#cfd8de"), .7, 30, .5); c = mix(c, light(gr, dome(gr, 1), solid("#7d1a20"), .3, 20, .5), gr[..., None]); c = mix(c, light(gd, puff(gd, 12), solid("#f0b93f"), .6, 24, .5), gd[..., None]); return finish(m, c, "#2c140a", "#1c0b06", 4, 6)
def hat(body="#2a211d", trim="#f0b93f", badge=False, feather=None, flatc=False):
    dm, br = S(DOME), S(BRIM); fe = S("M58-66C70-118 104-146 146-152C150-120 128-84 70-58Z") if feather else dm * 0; m = np.maximum(np.maximum(dm, br), fe); a, b = [solid(body) if flatc else light(q, dome(q, z), solid(body), .28, 14, .55) for q, z in ((dm, 1), (br, 1.15))]
    c = mix(a, b, br[..., None]); c *= (1 - (.35 if flatc else .55) * blur(br, 5 if not flatc else 3) * (1 - br) * dm)[..., None]; up = S("M-140-96C-86-70-46-72 0-104C46-72 86-70 140-96L140-60C90-46 50-50 0-78C-50-50-90-46-140-60Z"); top = edt(br > .5) / K; g = step(3, 4, top) * step(10.5, 9.5, top) * up * br
    c = mix(c, solid(trim) if flatc else light(g, blur(g, 1.5) * 6, solid(trim), .5, 20, .55), g[..., None])
    if feather: f = light(fe, puff(fe, 16), solid(feather), .2, 16, .55); vein = step(2.2, 1, np.abs((X - 64) * .72 + (Y + 62) * .7 + 10 * np.sin((X - 64) / 80 * 3.1))) ; c = mix(c, mix(f, f * .7, vein[..., None]), (fe * (1 - np.maximum(dm, br)))[..., None])
    if badge: s = np.maximum(S(ell(0, -58, 13, 13)), S("M-8-50H8V-38H-8Z")); e = np.maximum(S(ell(-5, -58, 3.6, 4)), S(ell(5, -58, 3.6, 4))); c = mix(c, solid(BONE), (s * (1 - e))[..., None])
    l = "#0b0605" if not flatc else FLATLINE; return finish(m, c, l, l, 4, 0 if flatc else 6)
def head(cran, eyes, nose, teeth, y0, y1, jaw, jt, jy, flatc=False, patch=False, gap=None, chip=False, blush=False):
    line = FLATLINE if flatc else "#2c140a"; base = FLATLINE if flatc else "#1c0b06"; deep = 0 if flatc else 6; dark = FLATLINE if flatc else "#1a0a07"
    m = cran if isinstance(cran, np.ndarray) else S(cran); hole = np.maximum(eyes, nose); t = np.zeros_like(m)
    for x in teeth: t = np.maximum(t, seg(x, y0, y1))
    if flatc: c = solid(BONE)
    elif chip:
        a, R = np.arctan2(Y, X), np.hypot(X, Y); n = step(.21, .17, np.abs(((a / (np.pi / 4)) % 1) - .5) * np.pi / 4) * step(58, 59.5, R); alb = mix(solid(BONE), solid("#c9202c"), n[..., None]); ring = step(1.6, .8, np.abs(R - 58)); alb = mix(alb, solid("#c79a5c"), (ring * .8)[..., None]); c = light(m, puff(m, 9), alb, .3, 24, .5)
    else: c = light(m, dome(m, 1.05) - blur(hole, 5) * 14, solid(BONE), .24, 20, .5)
    if blush: c = mix(c, solid("#f08a7c"), (np.maximum(S(ell(-54, 32, 12, 9)), S(ell(54, 32, 12, 9))) * .55)[..., None])
    h3 = blur(hole, .8)[..., None]; d = np.clip(edt(hole > .5) / 14, 0, 1)[..., None]; c = mix(c, solid(dark) if flatc else mix(solid("#4a2016"), solid("#120606"), d), h3); c = mix(c, solid(line if flatc else SHADE), (t * (1 if flatc else .85))[..., None])
    if gap is not None: g = S([(gap, y0 + 1), (gap + 11, y0 + 1), (gap + 10, y1 + 6), (gap + 1, y1 + 6)]) ; c = mix(c, solid("#1a0a07"), g[..., None])
    if patch: p = S("M12-6C22-14 46-14 56-6C58 16 48 32 34 32C20 32 10 16 12-6Z"); s = step(4.4, 3.2, np.abs(Y + 6 + (X - 34) * -.34)) * m; q = np.maximum(p, s); z = light(q, puff(p, 12) + s * 2, solid("#2b201c"), .4, 16, .55); c = mix(c, z, q[..., None])
    sk = finish(m, c, line, base, 4, deep); j = S(jaw) if isinstance(jaw, str) else jaw; t = np.zeros_like(j)
    for x in jt: t = np.maximum(t, seg(x, jy[0], jy[1]))
    c = solid(BONE) if flatc else light(j, dome(j, 1), solid(BONE) * .95, .2, 20, .5); c = mix(c, solid(line if flatc else SHADE), (t * (1 if flatc else .85))[..., None]); return sk, finish(j, c, line, base, 4, deep)
ROUND = "M0-70C-52-70-82-42-82-2C-82 26-64 38-50 42C-46 46-46 50-42 55Q0 64 42 55C46 50 46 46 50 42C64 38 82 26 82-2C82-42 52-70 0-70Z"
RJAW = "M-44 38C-48 64-38 86-22 90Q0 95 22 90C38 86 48 64 44 38L33 44C33 54 28 62 20 63Q0 66-20 63C-28 62-33 54-33 44Z"
MEAN = "M0-66C-44-66-72-44-72-12C-72 6-65 16-68 28C-58 36-46 36-42 46L-37 58H37L42 46C46 36 58 36 68 28C65 16 72 6 72-12C72-44 44-66 0-66Z"
MEYE = "M-9 14C-16-2-38-12-58-15C-60 4-52 24-35 26C-21 28-11 24-9 14Z"; MNOSE = "M0 20L-8 40L0 36L8 40Z"
MJAW = "M-38 42C-42 66-32 86-15 96H15C32 86 42 66 38 42L28 48C27 58 22 63 16 64H-16C-22 63-27 58-28 48Z"
def skulls():
    d = {}
    d[1] = (*head(CRAN, both(EYE), S(NOSE), (-25, -12.5, 0, 12.5, 25), 43, 56, JAW, (-16, -5.5, 5.5, 16), (62, 72)), bones_(), hat())
    d[2] = (*head(ROUND, np.maximum(S(ell(-32, 6, 21, 25)), S(ell(32, 6, 21, 25))), S(ell(0, 33, 6, 5)), (-22, 0, 22), 46, 60, RJAW, (-13, 13), (64, 74), blush=True), bones_(fat=1.35), hat("#c4202c", "#fbe6b0"))
    d[3] = (*head(CRAN, S(EYE), S(NOSE), (-25, -12.5, 0, 12.5, 25), 43, 56, JAW, (-16, -5.5, 5.5, 16), (62, 72), patch=True, gap=1), bones_(), hat("#2a211d", "#f0b93f", feather="#d8232f"))
    d[4] = (*head(MEAN, both(MEYE), S(MNOSE), (-28, -17, -6, 6, 17, 28), 44, 57, MJAW, (-14, -5, 5, 14), (65, 74)), cutlass(), hat("#1d2c4f", "#f0b93f", badge=True))
    d[5] = (*head(S(ell(0, 0, 78, 78)), np.maximum(S(ell(-23, 4, 15, 18)), S(ell(23, 4, 15, 18))), S("M0 24L-6 35Q0 38 6 35Z"), (-18, -9, 0, 9, 18), 42, 54, "M-40 50C-42 76-32 96-20 98Q0 102 20 98C32 96 42 76 40 50Z", (-12, 0, 12), (80, 92), chip=True), bones_(), hat())
    d[6] = (*head(CRAN, both(ell(-29, 8, 18, 20, -.14)), S(NOSE), (-20, -6.6, 6.6, 20), 42, 58, JAW, (-10, 0, 10), (63, 90), flatc=True), bones_(True), hat("#e0263a", "#fbf1da", flatc=True))
    return d
STYLE = {1: ("#d8242f", "#2a5fc4", "#f3c559"), 2: ("gold", "gold", "#6b3a0c"), 3: ("#d8242f", "#d8242f", "#fbe6b0"), 4: ("#fbf1da", "#fbf1da", "#c98f2f"), 5: ("sea", "sea", "#fbf1da"), 6: ("#fbf1da", "#e0263a", None)}
def lettering(n):
    os.makedirs(f"{OUT}/{n}", exist_ok=True); c1, c2, rim = STYLE[n]
    for i, (ch, x, y, m, word) in enumerate(place()[0]):
        h, w = m.shape; v = np.clip((np.mgrid[0:h, 0:w][0] - PAD) / (h - 2 * PAD), 0, 1).astype(np.float32); c = c1 if word == 0 else c2; one = np.ones((h, w, 3), np.float32)
        if n == 6: im = finish(m, one * rgb(c), FLATLINE, FLATLINE, 4, 0)
        else:
            alb = ramp(v, [(0, "#fff0a8"), (.45, "#f5c242"), (.55, "#dd9a22"), (1, "#f7cf5a")]) if c == "gold" else ramp(v, [(0, "#59d0e0"), (.5, "#1f8fcb"), (1, "#134f9c")]) if c == "sea" else one * rgb(c) * (1.12 - .24 * v)[..., None]
            im = finish(m, np.clip(light(m, puff(m, 15), alb, .3, 26, .52), 0, 1), rim, "#1d0f08" if c != "sea" else "#0a2c4a", 5, 10)
        im.save(f"{OUT}/{n}/{i}.png")
if __name__ == "__main__":
    items, ox, oy, k = place(); os.makedirs(OUT, exist_ok=True)
    for n, (sk, jw, bo, ha) in skulls().items():
        os.makedirs(f"{OUT}/{n}", exist_ok=True)
        for q, im in (("skull", sk), ("jaw", jw), ("bone", bo), ("hat", ha)): im.save(f"{OUT}/{n}/{q}.png")
    json.dump({"w": 1400, "h": 1160, "letters": [{"ch": c, "x": round(x, 1), "y": round(y, 1), "w": m.shape[1], "h": m.shape[0], "row": w} for c, x, y, m, w in items], "o": {"x": ox, "y": oy, "k": k, "box": B}}, open(OUT + "/meta.json", "w"))
    with ProcessPoolExecutor(3) as p: list(p.map(lettering, STYLE))
