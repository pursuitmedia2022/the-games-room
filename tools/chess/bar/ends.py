"""Chess, Night Bar: the end-of-game set (lib/endpage.js): the winner in the big martini, the loser on the rocks. Writes site/brand/ends/chess-*.webp and the
chess lines of site/js/data/endsets.js. Run after attacks.py (it uses the ice cube). Usage: python tools/chess/bar/ends.py <project files concepts/chess/poster/src>"""
import sys, os, re, json
import numpy as np
from PIL import Image
src = sys.argv[1]; site = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../site"); rng = np.random.default_rng(9); Z = 2  # pixels to a unit of the 1600 x 900 page
X, Y, W, H = 300, 196, 690, 530  # the part of the page it is drawn on
GX, TOP, TALL, IX, IY, ICE = 545, 292, 424, 842, 566, 232  # the glass: its middle, its rim, its height; the ice cube
def paste(base, im, x, y): base.alpha_composite(im, (round((x - X) * Z), round((y - Y) * Z)))
def blank(): return Image.new("RGBA", (W * Z, H * Z))
pr = Image.open(f"{src}/props.png").convert("RGBA"); K = 2048 / 2000; g = np.asarray(pr.crop([int(v * K) for v in (740, 40, 1260, 560)])).copy(); g[..., 3][g[..., 3] < 12] = 0; g = Image.fromarray(g); g = g.crop(g.getbbox()); gw = TALL * g.width / g.height; glass = g.resize((round(gw * Z), TALL * Z), Image.LANCZOS)
yy, xx = np.mgrid[0:H * Z, 0:W * Z].astype(float); px, py = xx / Z + X, yy / Z + Y; n = rng.random(px.shape)
# a red sun behind it, sprayed away at the bottom, and a teal one behind the ice
def sun(cx, cy, r, col, fade): d = np.hypot(px - cx, py - cy); u = np.clip((py - (cy - r)) / (2 * r), 0, 1); a = np.clip((r - d) * Z, 0, 1) * np.clip((1 - u) * fade - n * .7 + .1, 0, 1); return Image.fromarray(np.dstack([np.ones((*px.shape, 3)) * col * (1 - .10 * n)[..., None], a * 255]).clip(0, 255).astype(np.uint8))
def shade(cx, cy, rx, ry): a = np.clip(1 - np.hypot((px - cx) / rx, (py - cy) / ry), 0, 1) * 1.5; return Image.fromarray(np.dstack([np.zeros((*px.shape, 3)), np.clip(a, 0, .62) * 255]).astype(np.uint8))
def bar(): b = blank(); b.alpha_composite(sun(GX, 412, 196, np.array([206, 44, 28]), 2.3)); b.alpha_composite(shade(GX, TOP + TALL - 6, 170, 17)); paste(b, glass, GX - gw / 2, TOP); return b
# the near side of the glass: the drink, thin enough to see the chip through it
a = np.asarray(glass).astype(float); gy, gx = np.mgrid[0:a.shape[0], 0:a.shape[1]].astype(float); v, u = gy / a.shape[0], (gx - a.shape[1] / 2) / (a.shape[1] / 2); line = .115 + .035 * np.sqrt(np.clip(1 - (u / .86) ** 2, 0, 1)); lum = a[..., :3].max(-1) / 255
front = a.copy(); front[..., 3] *= np.clip((v - line) * 160, 0, 1) * (v < .47) * np.clip(.34 + .55 * np.clip((lum - .82) / .15, 0, 1), 0, 1); front = Image.fromarray(front.clip(0, 255).astype(np.uint8))
cube = Image.open(f"{site}/brand/chess/bar/a/cube.webp").convert("RGBA"); cube = cube.resize((ICE * Z, round(ICE * Z * cube.height / cube.width)), Image.LANCZOS)
def body(im):  # the cold inside of the cube, behind the chip
    al = np.asarray(im)[..., 3] / 255; from_l = np.maximum.accumulate(al > .3, 1) & np.maximum.accumulate((al > .3)[:, ::-1], 1)[:, ::-1] & np.maximum.accumulate(al > .3, 0) & np.maximum.accumulate((al > .3)[::-1], 0)[::-1]; return Image.fromarray(np.dstack([np.ones((*al.shape, 3)) * (13, 30, 34), from_l * 150]).astype(np.uint8))
def rocks(b): b.alpha_composite(shade(IX, IY + ICE * .48, 125, 15)); paste(b, body(cube), IX - ICE / 2, IY - ICE * .485); return b
def out(im, name): box = im.getbbox(); im.crop(box).save(f"{site}/brand/ends/chess-bar{name}.webp", quality=84, method=6); return [round(box[0] / Z + X, 1), round(box[1] / Z + Y, 1), round((box[2] - box[0]) / Z, 1), round((box[3] - box[1]) / Z, 1)]
def near(both, w=True): f = blank(); w and paste(f, front, GX - gw / 2, TOP); both and paste(f, cube, IX - ICE / 2, IY - ICE * .485); return f
w, cw, s, c = [GX, TOP + 46], [GX, TOP + 222], [[IX, IY]], [[IX, IY + 116]]
sets = {"0": {"a": "bar0", "b": out(bar(), "0"), "f": out(near(False), "0-front"), "w": w, "cw": cw}, "1": {"a": "bar1", "b": out(rocks(bar()), "1"), "f": out(near(True), "1-front"), "s": s, "c": c, "w": w, "cw": cw}, "l": {"a": "barl", "b": out(rocks(blank()), "l"), "f": out(near(True, False), "l-front"), "s": s, "c": c}}
f = f"{site}/js/data/endsets.js"; t = open(f).read(); new = '"chess":{' + ",\n".join(f'"{k}":' + json.dumps(v, separators=(",", ":")) for k, v in sets.items()) + "}"; t, k = re.subn(r'"chess":\{.*?\}\}', lambda m: new, t, count=1, flags=re.S); assert k == 1; open(f, "w").write(t); print(new)
