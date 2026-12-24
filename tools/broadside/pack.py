#!/usr/bin/env python3
"""Packs what bake.cjs filmed into the files the game uses.  python3 pack.py <bake dir> [videos|art]
Videos: h264, 24 a second, no sound (the game plays its own). The map loops: its last second fades into its first."""
import glob, json, os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageChops, ImageFilter, ImageEnhance
B = sys.argv[1]; WHAT = sys.argv[2] if len(sys.argv) > 2 else "all"
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../site"); OUT = ROOT + "/brand/broadside"; os.makedirs(OUT, exist_ok=True)
X264 = ["-an", "-c:v", "libx264", "-preset", "slow", "-profile:v", "main", "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-threads", "2"]

def film(d):
    n = len(glob.glob(f"{B}/{d}/0*.jpg")); src = ["-framerate", "24", "-i", f"{B}/{d}/%04d.jpg"]; out = f"{OUT}/{d}.mp4"
    if d.startswith("map"):
        if n != 216: return print("skip", d, n)
        vf = ["-filter_complex", "[0]split=3[a][b][c];[a]trim=start_frame=24:end_frame=192,setpts=PTS-STARTPTS[m];[b]trim=start_frame=192:end_frame=216,setpts=PTS-STARTPTS[t];[c]trim=start_frame=0:end_frame=24,setpts=PTS-STARTPTS[h];[t][h]xfade=duration=0.96:offset=0,trim=end_frame=24,setpts=PTS-STARTPTS[x];[m][x]concat=n=2,fps=24[v]", "-map", "[v]"]; crf = "25"
        im = Image.open(f"{B}/{d}/0024.jpg").convert("RGB"); im.save(f"{OUT}/{d}.webp", quality=84, method=5)
    else:
        if n < 100: return print("skip", d, n)
        vf = []; crf = "31" if "storm" in d else "28" # rain is hard to pack, and hides the difference
    subprocess.run(["ffmpeg", "-v", "error", "-y", *src, *vf, *X264, "-crf", crf, out], check=True); print(d, n, os.path.getsize(out) // 1024, "KB")

def art():
    J = lambda d: json.load(open(f"{B}/{d}/meta.json")); R = lambda v: round(v, 2)
    m = J("map-sun"); A = {"corners": m["corners"], "guns": [[round(x) for x in g] for g in m["guns"]]}
    s0 = J("ship-p-4h"); A["cell"] = R(s0["cell"])
    (tl, tr, br, bl) = m["corners"]; W = (tr[0] - tl[0]) / (br[0] - bl[0]); y = lambda t: (tl[1] * (1 - t) + bl[1] * W * t) / (1 + (W - 1) * t); A["cellH"] = R(y(.55) - y(.45))
    # the ships: cropped and laid out in rows on one sheet, each with the point that sits on the water
    items = []
    for d in sorted(glob.glob(f"{B}/ship-*")):
        im = Image.open(glob.glob(d + "/*.png")[0]); im = im.convert("RGBA"); bb = im.getbbox(); at = J(os.path.basename(d))["at"]; _, t, k = os.path.basename(d).split("-"); items.append((t + k, im.crop(bb), at[0] - bb[0], at[1] - bb[1]))
    items.sort(key=lambda i: -i[1].height); w = 1500; x = y0 = row = 0; pos = []
    for n, im, ax, ay in items:
        if x + im.width > w: x = 0; y0 += row + 4; row = 0
        pos.append((x, y0)); x += im.width + 4; row = max(row, im.height)
    sheet = Image.new("RGBA", (w, y0 + row)); A["ships"] = {}
    for (n, im, ax, ay), (x, y1) in zip(items, pos): sheet.paste(im, (x, y1)); A["ships"][n] = [x, y1, im.width, im.height, R(ax), R(ay)]
    sheet.save(OUT + "/ships.webp", quality=88, method=6)
    # a square on fire: 26 steps that loop (the last 6 fade into the first 6)
    fr = [Image.open(f).convert("RGBA") for f in sorted(glob.glob(f"{B}/burn/0*.png"))]; at = J("burn")["at"]; n = len(fr) - 6
    loop = [fr[i + 6] if i < n - 6 else Image.blend(fr[i + 6], fr[i - (n - 6)], (i - (n - 6) + .5) / 6) for i in range(n)]
    bb = None
    for f in loop:
        b = f.getbbox(); bb = b if not bb else (min(bb[0], b[0]), min(bb[1], b[1]), max(bb[2], b[2]), max(bb[3], b[3]))
    bw, bh, cols = bb[2] - bb[0], bb[3] - bb[1], 7; sheet = Image.new("RGBA", (bw * cols, bh * -(-n // cols)))
    for i, f in enumerate(loop): sheet.paste(f.crop(bb), (i % cols * bw, i // cols * bh))
    sheet.save(OUT + "/burn.webp", quality=80, method=6); A["burn"] = {"n": n, "cols": cols, "w": bw, "h": bh, "ax": R(at[0] - bb[0]), "ay": R(at[1] - bb[1])}
    # the captains cut out, plus a strip of the part of the face that moves: calm and cross, mouth shut to open
    A["cuts"] = {}
    for t in "pn":
        fr = [Image.open(f"{B}/cut-{t}/{i:04d}.png").convert("RGBA") for i in range(8)]; bb = fr[0].getbbox(); fr = [f.crop(bb) for f in fr]; d = None
        for f in fr[1:]:
            b = ImageChops.difference(fr[0].convert("RGB"), f.convert("RGB")).point(lambda v: 255 if v > 6 else 0).getbbox(); d = b if not d else (min(d[0], b[0]), min(d[1], b[1]), max(d[2], b[2]), max(d[3], b[3]))
        fr[0].save(f"{OUT}/cut-{t}.webp", quality=88, method=6); fw, fh = d[2] - d[0], d[3] - d[1]; strip = Image.new("RGBA", (fw * 4, fh * 2))
        for i, f in enumerate(fr): strip.paste(f.crop(d), (i % 4 * fw, i // 4 * fh))
        strip.save(f"{OUT}/face-{t}.webp", quality=88, method=6); A["cuts"][t] = {"w": fr[0].width, "h": fr[0].height, "fx": d[0], "fy": d[1], "fw": fw, "fh": fh}
    if os.path.exists(f"{B}/chart/meta.json"): # the map from straight above, for phones
        m = J("chart"); im = Image.open(f"{B}/chart/0000.jpg").convert("RGB"); g, q = m["grid"], m["cell"]; x0, y0, x1, y1 = [round(v) for v in (g[0] - q * .98, g[1] - q * .96, g[0] + q * 10.3, g[1] + q * 10.3)]; c = [g[0] - x0, g[1] - y0, q]; im.crop((x0, y0, x1, y1)).save(OUT + "/chart.webp", quality=84, method=6); A["chart"] = {"w": x1 - x0, "h": y1 - y0, "x": R(c[0]), "y": R(c[1]), "s": R(c[2])}
    im = Image.open(f"{B}/map-turn/0024.jpg").convert("RGB"); im.resize((900, 540)).filter(ImageFilter.GaussianBlur(7)).save(OUT + "/lobby.webp", quality=76, method=6)
    if os.path.exists(f"{B}/chart/0000.jpg"): Image.open(f"{B}/chart/0000.jpg").convert("RGB").crop((1990, 0, 2390, 1350)).resize((480, 1620)).crop((0, 0, 480, 1040)).save(OUT + "/wood.webp", quality=80, method=6)
    open(ROOT + "/js/data/broadsideart.js", "w").write("// Made by tools/broadside/pack.py: where everything is in the pictures in /brand/broadside.\nexport const ART = " + json.dumps(A) + ";\n"); print("art", {f: os.path.getsize(f"{OUT}/{f}") // 1024 for f in sorted(os.listdir(OUT)) if f.endswith("webp")})

if WHAT in ("all", "art"): art()
if WHAT in ("all", "videos"):
    dirs = [d for d in sorted(os.listdir(B)) if d.split("-")[0] in ("map", "intro", "open", "sank", "lost", "win", "lose", "bs", "sink") and (len(sys.argv) < 4 or d in sys.argv[3:]) and not (len(sys.argv) < 4 and os.path.exists(f"{OUT}/{d}.mp4"))]
    list(ThreadPoolExecutor(2).map(film, dirs))
