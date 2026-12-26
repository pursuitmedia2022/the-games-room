# Champagne bursting out of a bottle, for Capitalism's two films (Kevin 2026-12-26: "Fix the champagne popping water effect"): 56 see-through pictures (30 a second) in one sheet, 8 across. usage: python3 champagne.py   -> site/brand/capitalism/film/fizz.webp
# It is worked out drop by drop: every instant the neck throws out ropes of foam at slightly different speeds and angles, which stretch, tear into drops, slow down in the air and fall.
# Lengths are in the film's own pixels (1600 across). The neck is at NECK in each picture and the jet leans to the right.
import os, numpy as np
from PIL import Image
W, H, K, N, COLS, NECK, LEAN = 560, 640, .5, 56, 8, (110, 600), .2
OUT = os.path.dirname(os.path.abspath(__file__)) + "/../../../site/brand/capitalism/film/fizz.webp"; rng = np.random.default_rng(7); SUB, DT, SS = 5, 1 / 30, 1.2
def blur(a, s):
    r = int(3 * s) + 1; k = np.exp(-np.arange(-r, r + 1) ** 2 / (2 * s * s)); k /= k.sum()
    a = np.apply_along_axis(lambda v: np.convolve(v, k, "same"), 0, a); return np.apply_along_axis(lambda v: np.convolve(v, k, "same"), 1, a)
P = np.zeros((0, 7)) # x y vx vy drag weight age
cw, ch = round(W * K), round(H * K); sheet = Image.new("RGBA", (cw * COLS, ch * -(-N // COLS))); gw, gh = int(W * SS), int(H * SS)
for f in range(N):
    grid = np.zeros((gh, gw)); power = 1 - .28 * (f / N) + .07 * np.sin(f * 1.7)
    for s in range(SUB):
        ropes, each = 8, 120; a = -np.pi / 2 + LEAN + rng.normal(0, .1, ropes) + .05 * np.sin(f * .9 + s); v = 1330 * power * rng.uniform(.5, 1.06, ropes)
        u = rng.uniform(-1, 1, (ropes, each)); av = a[:, None] + u * .035 + rng.normal(0, .008, (ropes, each)); vv = v[:, None] * (1 + u * .14 + rng.normal(0, .012, (ropes, each)))
        new = np.stack([NECK[0] + rng.normal(0, 7, u.shape), NECK[1] + rng.normal(0, 4, u.shape), np.cos(av) * vv, np.sin(av) * vv, np.clip(.55 + .25 * u + rng.normal(0, .1, u.shape), .1, 1.6), rng.gamma(1.2, .8, u.shape), 0 * u], -1).reshape(-1, 7); P = np.vstack([P, new])
        d = DT / SUB; P[:, 2] *= 1 - P[:, 4] * d; P[:, 3] = P[:, 3] * (1 - P[:, 4] * d) + 1150 * d
        swirl = 60 * np.minimum(P[:, 6] * 3, 1); P[:, 0] += (P[:, 2] + swirl * np.sin(P[:, 1] * .021 + f * .2)) * d; P[:, 1] += (P[:, 3] + swirl * np.cos(P[:, 0] * .024 - f * .15)) * d; P[:, 6] += d
        P = P[(P[:, 1] < H + 20) & (P[:, 6] < 1.5)]; ix, iy = (P[:, 0] * SS).astype(int), (P[:, 1] * SS).astype(int); ok = (ix >= 0) & (ix < gw) & (iy >= 0) & (iy < gh)
        np.add.at(grid, (iy[ok], ix[ok]), (P[ok, 5] / (1 + P[ok, 6] * .8)) / SUB)
    fine, soft, body = blur(grid, .8), blur(grid, 2.6), blur(grid, 8); rho = fine * .75 + soft * .55 + body * .06; alpha = np.clip((1 - np.exp(-rho * 1.9)) * 1.06 - .05, 0, 1); light = np.clip((np.roll(soft, (-4, -4), (0, 1)) - np.roll(soft, (4, 4), (0, 1))) * -.7, -.42, .42)
    thick = np.clip(1 - np.exp(-(soft * .5 + body * .35)) + light * .9, 0, 1)[..., None]; col = np.array([250, 196, 104]) * (1 - thick) + np.array([255, 252, 240]) * thick; col *= (1 - np.clip(-light, 0, .3) * .8)[..., None]
    edge = np.minimum(1, np.minimum(np.arange(gh)[:, None] / 40, np.minimum(np.arange(gw) / 14, (gw - np.arange(gw)) / 14))) * np.where(np.abs(np.arange(gw) - NECK[0] * SS) < 26, 1, np.minimum(1, (gh - np.arange(gh)[:, None]) / 150)) # nothing is cut off with a hard line
    im = Image.fromarray(np.dstack([col, alpha * np.clip(edge, 0, 1) * 255]).clip(0, 255).astype("u1"), "RGBA").resize((cw, ch), Image.LANCZOS); sheet.paste(im, (f % COLS * cw, f // COLS * ch))
sheet.save(OUT, quality=58, alpha_quality=70, method=5); print(sheet.size, len(P), os.path.getsize(OUT) // 1024, "KB")
