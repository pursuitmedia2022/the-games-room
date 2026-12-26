"""Snakes Alive!'s moving jungle: turns 16 renders of the whole board into one looping film that the shader in lib/lostcity.js lays over the still board.
Kevin 2026-12-27 on a sample of it: "Perfect" (bending the picture instead had looked terrible, so nothing here is bent: every plant tilts on its own roots).
Renders, about two minutes each: jungle_full.py (project files, concepts/double-bill/board/movement/src/) writes (FR=0,2,4..30; every second one is plenty) NN.png (the board, no ladders, blue and green snakes away) and
NN-sa1.png, NN-sa2.png (the same moment with one of those snakes, only the part it lies in). The folder of the still board's renders is needed as well (the arches' shapes).
Usage: python3 tools/double-bill/jungle/live.py <renders> <still renders>
Out: site/brand/double-bill/board/live.mp4, live-tv.mp4 (TV size), live.webm (browsers without H.264), map.webp (its blue: where the film shows) and js/data/junglelive.js.
One picture of the film: the board on the left; on the right the two snakes, and under each one its shape in white."""
import sys, os, json, glob, shutil, subprocess, re
import numpy as np, cv2
from PIL import Image

R, SP = sys.argv[1:3]; OUT = "site/brand/double-bill/board/"; TMP = "/tmp/junglelive"; shutil.rmtree(TMP, ignore_errors=True); os.makedirs(TMP)
W, H, BX, BY, BW, BH, TW, TH, FPS = 2240, 1300, 320, 200, 2016, 1170, 304, 448, 24; K = BW / W
names = sorted(re.findall(r"/(\d\d)\.png", " ".join(glob.glob(f"{R}/*.png")))); names = [n for n in names if os.path.exists(f"{R}/{n}-sa2.png")]; N = len(names)
raw = lambda p: cv2.imread(p)[:, :, :3]
def grade(a): a = a.astype(np.float32) / 255; a = np.clip(a * 1.17, 0, None) ** .9; l = a.mean(2, keepdims=True); return (np.clip(l + (a - l) * 1.12, 0, 1) * 255).astype(np.uint8)  # as in pack.py
data = open("site/js/data/lostcity.js").read(); num = lambda k: json.loads(re.search(rf"export const {k} = (.*?);\n", data).group(1))
SN, base0, box = num("SNAKES"), raw(f"{R}/{names[0]}.png"), {}
for k in ("sa1", "sa2"):  # where the snake's part of the board lies: found by laying it on the whole one
    r = raw(f"{R}/{names[0]}-{k}.png"); s = cv2.matchTemplate(base0, r, cv2.TM_SQDIFF); _, _, at, _ = cv2.minMaxLoc(s); box[k] = [*at, r.shape[1], r.shape[0]]
print(N, "pictures", box)

# ---------- in-between pictures, going round the loop
def smooth(pat, out, times):
    for i in range(N + 4): os.symlink(os.path.abspath(f"{R}/{names[(i - 2) % N]}{pat}.png"), f"{TMP}/{out}-in{i:03d}.png")
    subprocess.run(["ffmpeg", "-loglevel", "error", "-framerate", str(FPS // times), "-i", f"{TMP}/{out}-in%03d.png", "-vf", f"minterpolate=fps={FPS}:mi_mode=mci:mc_mode=aobmc:vsbmc=1", f"{TMP}/{out}-%04d.png"], check=True)
    return [f"{TMP}/{out}-{1 + 2 * times + i:04d}.png" for i in range(N * times)]
T = max(1, round(4 * FPS / N)); jobs = {k: smooth(p, k, T) for k, p in (("base", ""), ("sa1", "-sa1"), ("sa2", "-sa2"))}; F = N * T

near = {}
for k, (x, y, w, h) in box.items():
    m = np.zeros((h, w), np.uint8); cv2.polylines(m, [np.array([[(px + BX) * K - x, (py + BY) * K - y] for px, py in SN[k]["path"]], np.int32)], False, 1, int(120 * K)); near[k] = m
VW, lo, hi = BW + 2 * TW, None, None
for i in range(F):
    b = grade(raw(jobs["base"][i])); v = np.zeros((BH, VW, 3), np.uint8); v[:, :BW] = b
    e = cv2.resize(cv2.GaussianBlur(b, (0, 0), 1.6), (BW // 2, BH // 2), interpolation=cv2.INTER_AREA); lo, hi = (e, e) if lo is None else (np.minimum(lo, e), np.maximum(hi, e))
    for c, k in enumerate(("sa1", "sa2")):
        x, y, w, h = box[k]; s = grade(raw(jobs[k][i])); d = cv2.GaussianBlur(np.abs(s.astype(np.int16) - b[y:y + h, x:x + w]).max(2).astype(np.float32), (0, 0), 1.2)
        m = cv2.morphologyEx(cv2.morphologyEx((d > 12).astype(np.uint8) & near[k], cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)), cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
        q, lab, st, _ = cv2.connectedComponentsWithStats(m); m = np.isin(lab, [j for j in range(1, q) if st[j, 4] > 160]).astype(np.uint8)
        a = np.clip(cv2.GaussianBlur(cv2.dilate(m, np.ones((5, 5), np.uint8)).astype(np.float32), (0, 0), 1.6), 0, 1); X = BW + c * TW; v[:h, X:X + w] = s; v[TH:TH + h, X:X + w] = (a * 255).astype(np.uint8)[..., None]
    cv2.imwrite(f"{TMP}/v{i:04d}.jpg", v, [cv2.IMWRITE_JPEG_QUALITY, 96])

# ---------- where the film shows: only where something really moves. Stones, steps and the temple stay as sharp as the still picture
most = (hi.astype(np.int16) - lo).max(2); mp = np.array(Image.open(OUT + "map.webp").convert("RGB")); mh, mw = mp.shape[:2]
live = cv2.morphologyEx((most > 9).astype(np.uint8), cv2.MORPH_OPEN, np.ones((2, 2), np.uint8)); live = cv2.dilate(cv2.morphologyEx(live, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9))), np.ones((5, 5), np.uint8))
live = cv2.resize(cv2.GaussianBlur(live.astype(np.float32), (0, 0), 1.5), (mw, mh), interpolation=cv2.INTER_AREA)
for n in (13, 27, 39): # the arches stand still: a copy of them lies in front of whoever walks through
    al = np.array(Image.open(f"{SP}/arch{n}.png"))[:, :, 3].astype(np.float32) / 255; live *= 1 - cv2.dilate(cv2.resize(al, (mw, mh), interpolation=cv2.INTER_AREA), np.ones((3, 3)))
mp[:, :, 0] = 0; mp[:, :, 2] = (np.clip(live, 0, 1) * 255).astype(np.uint8); Image.fromarray(mp).save(OUT + "map.webp", quality=92, method=6); print("moving:", round(float((live > .5).mean()), 2))

# ---------- the films: two times round, so that the jump back to the start comes half as often
col = "out_color_matrix=bt709:out_range=tv"; tag = ["-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv"]; inp = ["ffmpeg", "-loglevel", "error", "-y", "-stream_loop", "1", "-framerate", str(FPS), "-i", f"{TMP}/v%04d.jpg", "-an"]
run = lambda *a: subprocess.Popen([*inp, *a])
ps = [run("-vf", f"scale={VW}:{BH}:{col},format=yuv420p", "-c:v", "libx264", "-preset", "slow", "-crf", "27", *tag, "-movflags", "+faststart", OUT + "live.mp4"),
      run("-vf", f"scale=1920:856:flags=lanczos:{col},format=yuv420p", "-c:v", "libx264", "-preset", "slow", "-crf", "27", "-profile:v", "main", "-level", "4.0", *tag, "-movflags", "+faststart", OUT + "live-tv.mp4"),
      run("-vf", f"scale=1920:856:flags=lanczos:{col},format=yuv420p", "-c:v", "libvpx-vp9", "-crf", "36", "-b:v", "0", "-row-mt", "1", "-cpu-used", "4", *tag, OUT + "live.webm")]
assert all(p.wait() == 0 for p in ps)
u = lambda v: round(v / K, 1)
open("site/js/data/junglelive.js", "w").write(f"""// Made by tools/double-bill/jungle/live.py: how the film of the moving jungle is laid out. Don't edit by hand.
/** The board takes up the left side of the film, this much of its width. */
export const BOARD = {BW / VW:.5f};
/** The two snakes beside it: box = where each belongs on the board (in the picture's units, 2240 x 1300), at = where it is in the film (0 to 1), and its shape in white lies `below` further down. */
export const FILMED = {json.dumps({k: dict(box=[u(q) for q in b], at=[round((BW + c * TW) / VW, 5), 0, round(b[2] / VW, 5), round(b[3] / BH, 5)]) for c, (k, b) in enumerate(box.items())})};
export const BELOW = {TH / BH:.5f};
""")
print(open("site/js/data/junglelive.js").read()); os.system(f"ls -la {OUT}live*")
