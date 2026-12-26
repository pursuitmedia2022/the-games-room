#!/usr/bin/env python3
"""The Captain's Hat logo in several materials: every letter and every piece of the skull as its own see-through picture, so they can move.
python3 letters.py <folder with Almendra.ttf> <out folder> [material ...]   writes <out>/<material>/<piece>.png and <out>/meta.json (where each piece goes on a 1400 x 1160 page)."""
import json, os, sys
from concurrent.futures import ProcessPoolExecutor
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy.ndimage import distance_transform_edt as edt, gaussian_filter as blur, zoom, map_coordinates
from skimage.measure import find_contours
from fontTools.pens.recordingPen import RecordingPen
from fontTools.svgLib.path import parse_path
FONT, OUT = sys.argv[1] + "/Almendra.ttf", sys.argv[2]; PAD = 34; SS = 3

# --- shapes
def flat(d):
    pen = RecordingPen(); parse_path(d, pen); polys, cur, last = [], [], (0, 0)
    for op, a in pen.value:
        if op == "moveTo": cur = [a[0]]; last = a[0]
        elif op == "lineTo": cur.append(a[0]); last = a[0]
        elif op == "qCurveTo": c, e = a; cur += [tuple((1 - t) ** 2 * last[q] + 2 * t * (1 - t) * c[q] + t * t * e[q] for q in (0, 1)) for t in np.linspace(0, 1, 25)[1:]]; last = e
        elif op == "curveTo": b, c, e = a; cur += [tuple((1 - t) ** 3 * last[q] + 3 * t * (1 - t) ** 2 * b[q] + 3 * t * t * (1 - t) * c[q] + t ** 3 * e[q] for q in (0, 1)) for t in np.linspace(0, 1, 31)[1:]]; last = e
        else: polys.append(cur)
    return polys
def shape(ds, box, k): # paths joined together, on a picture that covers box (x0, y0, x1, y1), k dots to the unit
    x0, y0, x1, y1 = box; w, h = round((x1 - x0) * k), round((y1 - y0) * k); im = Image.new("L", (w * SS, h * SS)); d = ImageDraw.Draw(im)
    for p in ds:
        for q in flat(p) if isinstance(p, str) else [p]: d.polygon([((x - x0) * k * SS, (y - y0) * k * SS) for x, y in q], fill=255)
    return np.asarray(im.resize((w, h), Image.LANCZOS)).astype(np.float32) / 255
def letter(ch, size):
    f = ImageFont.truetype(FONT, size * SS); b = f.getbbox(ch, anchor="ls"); w, h = b[2] - b[0], b[3] - b[1]; W, H = w + 2 * PAD * SS, h + 2 * PAD * SS; im = Image.new("L", (W, H))
    ImageDraw.Draw(im).text((PAD * SS - b[0], PAD * SS - b[1]), ch, font=f, fill=255, anchor="ls"); return np.asarray(im.resize((W // SS, H // SS), Image.LANCZOS)).astype(np.float32) / 255, b[0] / SS - PAD, b[1] / SS - PAD, f.getlength(ch) / SS

# --- noise
def noise(h, w, sy, sx, seed, oct=4):
    r = np.random.default_rng(seed); o = np.zeros((h, w), np.float32); a, t = 1, 0
    for _ in range(oct):
        gy, gx = int(h / sy) + 4, int(w / sx) + 4; g = r.random((gy, gx)).astype(np.float32); yy, xx = np.mgrid[0:h, 0:w].astype(np.float32); o += a * map_coordinates(g, [yy / sy + 1, xx / sx + 1], order=3, mode="nearest"); t += a; a *= .5; sy, sx = max(sy / 2, 1.2), max(sx / 2, 1.2)
    return o / t
mix = lambda a, b, t: a + (b - a) * t
step = lambda a, b, x: np.clip((x - a) / (b - a), 0, 1) ** 2 * (3 - 2 * np.clip((x - a) / (b - a), 0, 1))
rgb = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], np.float32) / 255
def ramp(v, stops): xs = [s[0] for s in stops]; cs = np.array([rgb(s[1]) for s in stops]); return np.stack([np.interp(v, xs, cs[:, i]) for i in range(3)], -1).astype(np.float32)

# --- light. m = shape 0..1, bump = height of the texture in dots, alb = colour; from the top left
def puff(m, r): # soft pillow: rises over r dots from the edge
    d = np.clip(edt(m > .5) / r, 0, 1); return blur(np.sqrt(1 - (1 - d) ** 2) * r, 1.2)
def dome(m, k): # blown up like a balloon
    q = 4; s = zoom(m, 1 / q, order=1) > .5; h = np.zeros(s.shape, np.float32)
    for _ in range(1500): h[1:-1, 1:-1] = (h[:-2, 1:-1] + h[2:, 1:-1] + h[1:-1, :-2] + h[1:-1, 2:] + 1) / 4 * s[1:-1, 1:-1]
    z = np.sqrt(np.maximum(blur(h, .8), 0)) * q * k; z = zoom(z, (m.shape[0] / z.shape[0], m.shape[1] / z.shape[1]), order=1); return blur(z, 2)
def light(m, z, alb, spec=.3, shine=24, amb=.46, metal=None):
    gy, gx = np.gradient(z); n = np.stack([-gx, -gy, np.ones_like(z)], -1); n /= np.linalg.norm(n, axis=-1, keepdims=True); L = np.array([-.45, -.72, .62]); L /= np.linalg.norm(L); V = np.array([0, 0, 1.]); Hh = (L + V) / np.linalg.norm(L + V)
    dif = np.clip(n @ L, 0, 1); sp = np.clip(n @ Hh, 0, 1) ** shine; rim = np.clip(n @ np.array([.6, .7, .2]), 0, 1) ** 2
    if metal is not None: # the room mirrored in it: bright above, dark line at the horizon, warm below
        e = np.clip(.5 - n[..., 1] * .62 - n[..., 0] * .16 + (metal - .5) * .12, 0, 1); c = ramp(e, [(0, "#5a2c06"), (.22, "#b8721a"), (.4, "#7a430c"), (.5, "#d99a2e"), (.64, "#f6cf62"), (.8, "#fff3bd"), (1, "#fffdf0")]); return c * (.72 + .36 * dif[..., None]) + sp[..., None] * .5
    return alb * (amb + .78 * dif)[..., None] + sp[..., None] * spec + rim[..., None] * alb * .12

# --- materials: each gives the lit colour of a letter
def planks(m, seed, tint=None):
    h, w = m.shape; ph = 47; yy, xx = np.mgrid[0:h, 0:w].astype(np.float32); row = np.floor((yy + seed * 13) / ph); f = ((yy + seed * 13) / ph) % 1
    g = noise(h, w, 7, 190, seed, 5) + row * .37; rings = .5 + .5 * np.sin((g * 9 + noise(h, w, 60, 200, seed + 5, 2) * 6) * 6.28); fine = noise(h, w, 1.6, 70, seed + 9, 2); v = np.clip(.42 * rings + .75 * fine + ((row * 2.39) % 1 - .5) * .3 - .1, 0, 1)
    alb = ramp(v, [(0, "#4c260f"), (.35, "#8a4d20"), (.65, "#bb7636"), (1, "#e2a65c")]); groove = np.minimum(step(0, .07, f), step(0, .05, 1 - f)); b = groove * 5 + fine * 2.2 + rings * .5; return alb * (.35 + .65 * groove)[..., None], b
def nails(m, alb, b, seed):
    d = edt(m > .5); h, w = m.shape; ph = 47; yy, xx = np.mgrid[0:h, 0:w].astype(np.float32); c = None
    for r in range(-1, h // ph + 2):
        cy = r * ph + ph / 2 - (seed * 13) % ph
        if not 0 < cy < h: continue
        x = np.where((d[int(cy)] > 15) & (d[int(cy)] >= np.roll(d[int(cy)], 1)) & (d[int(cy)] >= np.roll(d[int(cy)], -1)))[0]
        if len(x): q = np.hypot(xx - x[0], yy - cy); k = step(8, 6.5, q); alb = mix(alb, rgb("#d9a441"), k[..., None]); b = b * (1 - k) + k * (b.max() + np.sqrt(np.clip(64 - q ** 2, 0, 64)))
    return alb, b
def stitches(m, off=15, dash=17, gap=11, w=2.6): # a line of thread running round, off dots inside the edge
    d = blur(edt(m > .5), 1.5); im = Image.new("L", (m.shape[1] * 2, m.shape[0] * 2)); dr = ImageDraw.Draw(im)
    for c in find_contours(d, off):
        if len(c) < 60: continue
        s = np.r_[0, np.cumsum(np.hypot(*np.diff(c, axis=0).T))]; n = max(3, round(s[-1] / (dash + gap))); u = s[-1] / n
        for i in range(n): t = np.linspace(i * u, i * u + u * dash / (dash + gap), 8); p = [(np.interp(q, s, c[:, 1]) * 2, np.interp(q, s, c[:, 0]) * 2) for q in t]; dr.line(p, fill=255, width=round(w * 4), joint="curve"); [dr.ellipse((x - w * 2, y - w * 2, x + w * 2, y + w * 2), fill=255) for x, y in (p[0], p[-1])]
    return np.asarray(im.resize(m.shape[::-1], Image.LANCZOS)).astype(np.float32) / 255
def mat(name, m, i, word):
    h, w = m.shape; d = edt(m > .5); yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    if name == "wood": alb, b = planks(m, i + 1); alb, b = nails(m, alb, b, i + 1); return light(m, puff(m, 13) + b, alb, .22, 18), "#d9a441"
    if name == "gold": n = noise(h, w, 26, 26, i, 2); r = blur(np.abs(noise(h, w, 17, 17, i + 40, 1) - .5), 1); return light(m, puff(m, 26) + blur(r, 2.5) * 11 + n * 5, None, metal=noise(h, w, 50, 80, i + 7, 3)), "#5b2d08"
    if name == "sail":
        fold = noise(h, w, 170, 34, i + 3, 2); weave = np.sin(xx * 1.9) * np.sin(yy * 1.9); st = stitches(m); alb = np.ones((h, w, 3), np.float32) * rgb("#d3202f") * (.8 + .42 * noise(h, w, 40, 40, i, 4))[..., None] * (1 + .05 * weave)[..., None]; alb = mix(alb, rgb("#f7e8c6"), st[..., None]); hole = blur(st, 4) - st * .6
        return light(m, puff(m, 15) + fold * 22 + weave * .35 + st * 3.5 - np.clip(hole, 0, 1) * 3, alb, .12, 10), "#f3dfb4"
    if name == "paint":
        wa, wb = planks(m, i + 1); n = noise(h, w, 13, 34, i + 21, 5); worn = step(.66, .71, n + .2 * step(16, 3, d) * noise(h, w, 9, 9, i + 60, 2) * 1.6); p = rgb("#c9202c" if word == 0 else "#2453a6"); pa = np.ones((h, w, 3), np.float32) * p * (.86 + .3 * noise(h, w, 5, 60, i + 2, 3))[..., None]; k = worn[..., None]
        return light(m, puff(m, 13) + wb * .75 + (1 - blur(worn, .8)) * 2.6, mix(pa, wa, k), .3, 26), "#e3b04b"
    if name == "map":
        n = noise(h, w, 70, 70, i + 4, 5); burn = step(17, 0, d + (noise(h, w, 15, 15, i + 90, 4) - .5) * 26); alb = ramp(n, [(.2, "#e9cb8d"), (.5, "#f5dfab"), (.8, "#fbecc4")]) * (.92 + .16 * noise(h, w, 2, 2, i, 1))[..., None]; alb = mix(alb, rgb("#5b2a0c"), (burn * .92)[..., None])
        y0 = h * (.42 + .14 * np.sin(i * 1.7)); path = np.abs(yy - y0 - 26 * np.sin(xx / 46 + i)); dash = step(6.5, 4.6, path) * (((xx + i * 9) % 30) < 18); alb = mix(alb, rgb("#b3161f"), (dash * step(8, 16, d))[..., None]); return light(m, puff(m, 7) + noise(h, w, 60, 60, i + 8, 2) * 12, alb, .06, 8, .56), "#4a230b"
    if name == "sea": return None, "#fbf3e2"
SKIN = {"wood": "#2c1407", "gold": "#3a1a05", "sail": "#4b0a10", "paint": "#1d0f08", "map": "#2d1405", "sea": "#0b3550"}

def finish(m, col, rim, base, edge=5, deep=9): # a coloured edge, then a dark side that gives it thickness; everything stays see-through round it
    h, w = m.shape; out = edt(m < .5); r = np.clip(edge + .5 - out, 0, 1); rr = np.maximum(m, r); side = np.zeros_like(m)
    for k in range(deep + 1): side = np.maximum(side, np.pad(rr, ((k, 0), (0, 0)))[:h])
    dark = np.clip(3.5 - edt(side < .5), 0, 1) if False else np.clip(edge * .8 + .5 - edt(side < .5), 0, 1); a = np.maximum(side, dark); z = puff(rr, edge + 2); er = light(rr, z, np.ones((h, w, 3), np.float32) * rgb(rim), .5, 16)
    c = np.ones((h, w, 3), np.float32) * rgb(base); c = mix(c, er, rr[..., None])
    if col is not None: c = mix(c, col, m[..., None])
    return Image.fromarray((np.clip(np.dstack([c, a]), 0, 1) * 255).astype(np.uint8))

# --- the skull, its jaw, the bones and the hat; units as drawn, 0,0 = between the eyes
CRAN = "M0-66C-44-66-68-40-68-6C-68 16-58 28-46 36C-42 40-42 48-38 52Q-34 58-26 56L26 56Q34 58 38 52C42 48 42 40 46 36C58 28 68 16 68-6C68-40 44-66 0-66Z"
JAW = "M-40 40C-42 62-36 84-22 90Q0 96 22 90C36 84 42 62 40 40L30 44C30 54 26 60 20 61H-20C-26 60-30 54-30 44Z"
EYE = "M-30-12C-46-12-52 0-50 12C-48 24-38 29-28 27C-16 25-10 16-11 5C-12-6-19-12-30-12Z"
NOSE = "M0 20L-9 37Q-4 41 0 36Q4 41 9 37Z"
DOME, BRIM = "M-56-52C-56-104-38-126 0-126C38-126 56-104 56-52Z", "M-122-86C-86-70-46-72 0-104C46-72 86-70 122-86C116-40 70-20 0-26C-70-20-116-40-122-86Z"
flip = lambda d: [[(-x, y) for x, y in q] for q in flat(d)]
def bone():
    t = np.linspace(0, 6.283, 40); c = lambda x, y, r: [(x + r * np.cos(a), y + r * np.sin(a)) for a in t]; return [[(-112, -11), (112, -11), (112, 11), (-112, 11)]] + [c(x, y, 17) for x in (-116, 116) for y in (-13, 13)]
def bonecol(m, i): h, w = m.shape; n = noise(h, w, 30, 30, i, 4); return ramp(n, [(.2, "#e6cf9f"), (.55, "#fbf0d6"), (.85, "#fffaf0")])
def skull(k):
    B = (-150, -150, 150, 130); R = {}; S = lambda *d: shape(d, B, k); bm = SKULLRIM
    m = S(CRAN); eyes = np.maximum(S(EYE), shape(flip(EYE), B, k)); nose = S(NOSE); hole = np.maximum(eyes, nose); z = dome(m, 1.05); teeth = np.zeros_like(m); H, W = m.shape
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); X, Y = xx / k + B[0], yy / k + B[1]
    for x in (-25, -12.5, 0, 12.5, 25): teeth = np.maximum(teeth, step(1.5, .7, np.abs(X - x)) * step(42, 46, Y))
    crack = step(1.5, .6, np.abs(X - 30 - 5 * np.sign(np.sin(Y * .55)) * np.abs(((Y * .55 / 3.1416) % 1) - .5) * 2)) * step(-60, -56, Y) * step(-24, -28, Y)
    c = light(m, z - blur(hole, 5) * 16 - teeth * 3 - crack * 2.5, bonecol(m, 1), .22, 20, .5); inner = np.ones_like(c) * rgb("#1a0b08"); lit = step(0, 14, edt(hole > .5) - 2) ; inner = mix(rgb("#4a2016"), rgb("#120606"), lit[..., None]); c = mix(c, inner, hole[..., None]); c = mix(c, rgb("#7a4a2a"), (np.maximum(teeth, crack * .8) * .8)[..., None]); R["skull"] = finish(m, c, "#3a1a0c", "#1c0b06", 4, 6)
    m = S(JAW); z = dome(m, 1.0); teeth = np.zeros_like(m)
    for x in (-16, -5.5, 5.5, 16): teeth = np.maximum(teeth, step(1.4, .7, np.abs(X - x)) * step(74, 71, Y))
    c = light(m, z - teeth * 3, bonecol(m, 2) * .96, .2, 20, .5); c = mix(c, rgb("#7a4a2a"), (teeth * .8)[..., None]); R["jaw"] = finish(m, c, "#3a1a0c", "#1c0b06", 4, 6)
    m = np.clip(sum(shape([p], B, k) for p in bone()), 0, 1); R["bone"] = finish(m, light(m, dome(m, 1.0), bonecol(m, 3), .2, 20, .5), "#3a1a0c", "#1c0b06", 4, 6)
    dm, br = S(DOME), S(BRIM); m = np.maximum(dm, br); lea = lambda s: ramp(noise(H, W, 9, 9, s, 4), [(.2, "#1f1613"), (.6, "#33251f"), (.9, "#473630")]); a = light(dm, dome(dm, 1.0) + noise(H, W, 7, 7, 3, 2) * 1.2, lea(5), .4, 14, .5); b = light(br, dome(br, 1.15) + noise(H, W, 7, 7, 4, 2) * 1.2, lea(6), .45, 14, .5); c = mix(a, b, br[..., None]); under = blur(br, 7) * (1 - br) * dm; c *= (1 - .6 * under)[..., None]
    top = edt(br > .5) / k; up = S("M-140-96C-86-70-46-72 0-104C46-72 86-70 140-96L140-60C90-46 50-50 0-78C-50-50-90-46-140-60Z"); g = step(3, 4, top) * step(10.5, 9.5, top) * up * br; gz = blur(g, 1.5) * 7; gc = light(g, gz, None, metal=noise(H, W, 30, 30, 2, 2)); c = mix(c, gc, g[..., None]); R["hat"] = finish(m, c, "#120a08", "#080403", 4, 6)
    return R, B
SKULLRIM = "#2a120a"

def place():
    L, x = [], 0; size = 368; items = []; k = 1.4; cy1, cy2 = 570, 962; gap = 14; ow = 196 * k
    def run(s, word):
        o, x = [], 0
        for ch in s: m, dx, dy, adv = letter(ch, size if word == 0 else 410); o.append([ch, x + dx, dy, m, word]); x += adv + gap + (16 if word else 0)
        lo = min(q[1] + PAD for q in o); hi = max(q[1] + q[3].shape[1] - PAD for q in o); return o, lo, hi
    (a, al, ah), (b, bl, bh), (c, cl, ch_) = run("BR", 0), run("AD", 0), run("SIDE", 1); tot = (ah - al) + ow + (bh - bl) + 44; x0 = 700 - tot / 2
    for q in a: items.append((q[0], q[1] - al + x0, q[2] + cy1, q[3], 0))
    ox = x0 + ah - al + 22 + ow / 2
    for q in b: items.append((q[0], q[1] - bl + ox + ow / 2 + 22, q[2] + cy1, q[3], 0))
    for q in c: items.append((q[0], q[1] - (cl + ch_) / 2 + 700, q[2] + cy2, q[3], 1))
    return items, ox, cy1 - 122, k
def one(name):
    items, ox, oy, k = place(); os.makedirs(f"{OUT}/{name}", exist_ok=True)
    for i, (ch, x, y, m, word) in enumerate(items):
        col, rim = mat(name, m, i, word); im = finish(m, None if col is None else np.clip(col, 0, 1), rim, SKIN[name], 5, 10)
        if name == "sea": Image.fromarray((np.dstack([np.ones(m.shape + (3,)), m]) * 255).astype(np.uint8)).save(f"{OUT}/{name}/m{i}.png"); z = puff(m, 14); g = light(m, z, np.ones(m.shape + (3,), np.float32) * .5, .9, 30).mean(-1); a = np.clip(g - .72, 0, 1) * 1.5 * m; b = np.clip(.62 - g, 0, 1) * 1.3 * m; Image.fromarray((np.clip(np.dstack([np.repeat((a > b)[..., None], 3, -1), np.maximum(a, b)]), 0, 1) * 255).astype(np.uint8)).save(f"{OUT}/{name}/g{i}.png")
        im.save(f"{OUT}/{name}/{i}.png")
if __name__ == "__main__":
    items, ox, oy, k = place(); os.makedirs(OUT, exist_ok=True); R, B = skull(k); [im.save(f"{OUT}/{n}.png") for n, im in R.items()]
    json.dump({"w": 1400, "h": 1160, "letters": [{"ch": c, "x": round(x, 1), "y": round(y, 1), "w": m.shape[1], "h": m.shape[0], "row": w} for c, x, y, m, w in items], "o": {"x": ox, "y": oy, "k": k, "box": B}}, open(OUT + "/meta.json", "w"))
    with ProcessPoolExecutor(3) as p: list(p.map(one, sys.argv[3:] or list(SKIN)))
