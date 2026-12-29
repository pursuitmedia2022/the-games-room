"""The Wild Sunset sea for the board (Kevin's pick 2026-12-29).  python3 sea_pack.py <folder with o-wild.png, o-signs.png, o-bits.png> [sea|bits|phone] [still]
sea: a loop of 8 s for each weather (sea-sun, sea-turn, sea-storm .mp4) and its first picture (.webp), all from the one painting.
bits: ribbons in each captain's colour, the lantern barrel, splash, burning raft and bow wave.  phone: the flat chart and the sea behind it."""
import sys, os, subprocess, math, numpy as np, cv2
from concurrent.futures import ProcessPoolExecutor
from PIL import Image
SRC, WHAT = sys.argv[1], (sys.argv[2:] or ["sea", "bits", "phone"]); OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../site/brand/broadside/")
W, H, FPS, SEC = 1920, 1080, 24, 8; N = FPS * SEC; TAU = math.tau
def paint(w, h): return cv2.resize(cv2.imread(f"{SRC}/o-wild.png"), (w, h), interpolation=cv2.INTER_AREA).astype(np.float32) / 255
def grade(im, sky):
    if sky == "sun": return im
    b, g, r = im[..., 0], im[..., 1], im[..., 2]; lum = .114 * b + .587 * g + .299 * r; warm = np.clip((r - b) * 2.2, 0, 1)
    if sky == "turn": # the sun has gone: purple cloud, slate sea, a last pink edge
        tone = np.stack([lum * 1.08 + .03, lum * .84, lum * .84], -1); m = (.5 - .22 * warm)[..., None]; out = im * (1 - m) + tone * m; return np.clip(out * .86, 0, 1)
    l = np.clip(lum - warm * .16 * lum, 0, 1); l = l ** 1.12; tone = np.stack([l * 1.18 + .035, l * .98 + .012, l * .74], -1); y = np.linspace(0, 1, im.shape[0])[:, None, None]
    return np.clip((tone * .86 + im * .1) * (.72 + .28 * np.clip(y / .16, 0, 1)), 0, 1)
def setup(w, h, sky):
    im = grade(paint(w, h), sky); raw = paint(w, h); y, x = np.mgrid[0:h, 0:w].astype(np.float32); u, v = x / w, y / h
    sea = np.clip((v - .083) / .03, 0, 1); deep = np.clip((v - .083) / .917, 0, 1); hsv = cv2.cvtColor(raw, cv2.COLOR_BGR2HSV); s, val = hsv[..., 1], hsv[..., 2]
    spray = cv2.GaussianBlur(np.clip((.34 - s) * 5, 0, 1) * np.clip((val - .28) * 4, 0, 1), (0, 0), w / 110) * np.clip(np.abs(u - .5) * 5 - 1, 0, 1); warm = np.clip((raw[..., 2] - raw[..., 0]) * 3 - .35, 0, 1) * np.clip((val - .35) * 3, 0, 1) * sea
    return dict(im=im, x=x, y=y, u=u, v=v, sea=sea, deep=deep, spray=np.clip(spray * 1.5, 0, 1)[..., None], glint=warm, sky=sky, w=w, h=h, rng=[tuple(r) for r in np.random.default_rng(4).random((520, 5))])
def frame(S, t): # t runs 0 to 1 round the loop
    w, h, u, v, deep = S["w"], S["h"], S["u"], S["v"], S["deep"]; q = w / 1920; p = 1 / (.12 + deep); rough = {"sun": 1, "turn": 1.25, "storm": 1.6}[S["sky"]]; a = S["sea"] * (.6 + 6.4 * deep) * q * rough
    d1 = np.sin(TAU * (deep * 5.5 + u * 1.3 - 2 * t)); d2 = np.sin(TAU * ((u - .5) * 3.1 * p ** .3 + deep * 9 - 3 * t) + 1.3); d3 = np.sin(TAU * (u * 7 - deep * 3 + 2 * t) + d1); d4 = np.sin(TAU * (u * 17 + deep * 23 - 4 * t))
    dx, dy = a * (.55 * d2 + .35 * d3 + .12 * d4), a * (.75 * d1 + .4 * d3 + .15 * d4)
    base = cv2.remap(S["im"], S["x"] + dx, S["y"] + dy, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT)
    side = np.where(u < .5, 1, -1).astype(np.float32); acc = 0 # the spray blows on: two copies drifting, each fading out as it starts again
    for k in (0, .5):
        f = (t * 2 + k) % 1; m = 1 - abs(2 * f - 1); acc = acc + m * cv2.remap(S["im"], S["x"] - side * (f - .5) * 46 * q * rough + dx, S["y"] + (f - .5) * 34 * q + dy, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
    out = base * (1 - S["spray"]) + acc * S["spray"]
    g = S["glint"] * (.5 * np.sin(TAU * (u * 41 + v * 67 - 5 * t)) + .5 * np.sin(TAU * (u * 29 - v * 83 + 4 * t))); out = out * (1 + (.34 if S["sky"] == "sun" else .18) * g)[..., None]
    if S["sky"] == "storm":
        fl = max(math.exp(-max(0, (t - at) * SEC) * 6) * (t >= at) * pw for at, pw in ((.36, 1), (.385, .8), (.81, .45))); out = out * (1 + .75 * fl * (1.15 - .5 * v))[..., None] + np.array([.10, .07, .05], np.float32) * fl * .6
        rain = np.zeros((h, w), np.float32); 
        for a0, b0, c0, d0, e0 in S["rng"]:
            z = .4 + .6 * c0; n = 9 + int(d0 * 5); f = (t * n + b0) % 1; yy = (f * 1.3 - .15) * h; xx = (a0 * 1.3 - .05) * w - yy * .22; ln = 74 * z * q; cv2.line(rain, (int(xx * 8), int(yy * 8)), (int((xx - ln * .22) * 8), int((yy + ln) * 8)), .1 + .16 * z, max(1, round(q)), cv2.LINE_AA, 3)
        out = out + rain[..., None] * np.array([1, .94, .86], np.float32)
        if fl > .25 and t < .5:
            bolt = np.zeros((h, w), np.float32); r = np.random.default_rng(9); X, Y = w * .285, 0.
            while Y < h * .083: X2, Y2 = X + r.uniform(-19, 23) * q, Y + r.uniform(6, 13) * q; cv2.line(bolt, (int(X), int(Y)), (int(X2), int(Y2)), 1, max(1, round(2 * q)), cv2.LINE_AA); X, Y = X2, Y2
            out = out + (bolt + cv2.GaussianBlur(bolt, (0, 0), 9 * q) * 3 + cv2.GaussianBlur(bolt, (0, 0), 50 * q) * 6)[..., None] * np.array([1, .9, .8], np.float32) * fl
    return (np.clip(out, 0, 1) * 255 + .5).astype(np.uint8)
def film(sky):
    cv2.setNumThreads(1); S = setup(W, H, sky); os.makedirs("/tmp/sea", exist_ok=True)
    p = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "slow", "-crf", "25" if sky == "storm" else "24", "-maxrate", "7M", "-bufsize", "12M", "-profile:v", "main", "-level", "4.0", "-pix_fmt", "yuv420p", "-movflags", "+faststart", OUT + f"sea-{sky}.mp4"], stdin=subprocess.PIPE)
    for i in range(N): p.stdin.write(frame(S, i / N).tobytes())
    p.stdin.close(); p.wait(); return sky
def still(sky): im = frame(setup(2560, 1440, sky), 0); Image.fromarray(im[..., ::-1]).save(OUT + f"sea-{sky}.webp", quality=84, method=6); return sky
if __name__ == "__main__":
    if "sea" in WHAT:
        with ProcessPoolExecutor(3) as ex:
            print(list(ex.map(still, ["sun", "turn", "storm"])))
            if "still" not in WHAT: print(list(ex.map(film, ["sun", "turn", "storm"])))
    Q = 2048 / 960; cut = lambda sheet, b: Image.open(f"{SRC}/{sheet}.png").convert("RGBA").crop([round(v * Q) for v in (b[0], b[1], b[0] + b[2], b[1] + b[3])])
    fit = lambda im, w: im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    if "bits" in WHAT:
        rib = fit(cut("o-signs", [25, 493, 911, 132]), 760); A = np.asarray(rib).astype(np.float32); COL = dict(buck="#3d5a9c", baguette="#3a63d8", gouda="#f08018", olga="#23a08c", dregs="#a02a26", churro="#d8242a", fondue="#d0263c", wigglesworth="#3558c8")
        for k, c in COL.items(): B = A.copy(); B[..., :3] *= np.array([int(c[i:i + 2], 16) for i in (1, 3, 5)]) / 255; Image.fromarray(B.astype(np.uint8), "RGBA").save(OUT + f"ribbon-{k}.webp", quality=86, method=6)
        for k, b, w in (("splash", [35, 72, 288, 236], 260), ("raft", [390, 14, 293, 334], 280), ("barrel", [755, 42, 165, 273], 150), ("wake", [22, 439, 450, 147], 720)): fit(cut("o-bits", b), w).save(OUT + f"{k}.webp", quality=88, method=6)
    if "phone" in WHAT: # python3 sea_pack.py <src> phone, with FONTS= a folder holding "IM Fell English.ttf"
        from PIL import ImageDraw, ImageFont, ImageFilter
        big = Image.open(f"{SRC}/o-wild.png").convert("RGB"); W0, H0, X0, Y0, S0 = 1057, 1056, 91.38, 90.38, 93.73; Z = 2 # the chart keeps the size and grid of ART.chart
        sea = big.crop((1290, 760, 1290 + 1130, 760 + 1129)).resize((W0 * Z, H0 * Z), Image.LANCZOS); sea = Image.blend(sea, Image.new("RGB", sea.size, (6, 44, 50)), .3).convert("RGBA")
        lay = Image.new("RGBA", sea.size); d = ImageDraw.Draw(lay); font = ImageFont.truetype(os.path.join(os.environ["FONTS"], "IM Fell English.ttf"), 50 * Z); wob = lambda a, b: 1.6 * math.sin(a * 2.1 + b * 1.7) * Z
        P = lambda u, v: ((X0 + u * S0) * Z + wob(u, v), (Y0 + v * S0) * Z + wob(v, u))
        for i in range(11):
            w = round((6 if i in (0, 10) else 3) * Z)
            for f in (lambda k: P(i, k), lambda k: P(k, i)): d.line([f(k / 4) for k in range(41)], fill=(255, 212, 128, 235 if i in (0, 10) else 190), width=w, joint="curve")
        glow = Image.composite(Image.new("RGBA", sea.size, (255, 150, 46, 255)), Image.new("RGBA", sea.size, (255, 150, 46, 0)), lay.getchannel("A")).filter(ImageFilter.GaussianBlur(9 * Z)); sea.alpha_composite(glow); sea.alpha_composite(lay)
        txt = Image.new("RGBA", sea.size); d = ImageDraw.Draw(txt)
        for i in range(10):
            d.text(((X0 + (i + .5) * S0) * Z, 44 * Z), str(i + 1), font=font, fill=(255, 236, 190), anchor="mm"); d.text((44 * Z, (Y0 + (i + .5) * S0) * Z), "ABCDEFGHIJ"[i], font=font, fill=(255, 236, 190), anchor="mm")
        sh = Image.composite(Image.new("RGBA", sea.size, (0, 14, 18, 255)), Image.new("RGBA", sea.size, (0, 14, 18, 0)), txt.getchannel("A")).filter(ImageFilter.GaussianBlur(6 * Z)); sea.alpha_composite(sh); sea.alpha_composite(sh); sea.alpha_composite(txt)
        sea.convert("RGB").resize((W0, H0), Image.LANCZOS).save(OUT + "chart.webp", quality=86, method=6)
        big.crop((1560, 0, 2640, 2160)).resize((900, 1800), Image.LANCZOS).save(OUT + "sea-phone.webp", quality=82, method=6)
