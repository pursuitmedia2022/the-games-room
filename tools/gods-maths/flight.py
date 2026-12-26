# Makes the flight in Sum of the Gods' intro, site/brand/gods/film/flight.mp4, from the two filmed clips (ElevenLabs, Kling 3.0 Pro): village to Olympus, and down the avenue.
# The clips are slowed down and sped up so that the clouds part on "Oh! We are the Sum of the Gods!", with the missing pictures worked out from how everything moves.
# usage: python3 flight.py <paintings: flight.mp4, avenue.mp4, olympus.png> <out.mp4> [T,T,... = only save these moments as out-T.jpg]
# The first 21.4 s are the film from UP to HALL (sgfilm.js), the last 2 s are the same flight again at top speed, for when the mortals are fetched.
import subprocess, sys, cv2, numpy as np
W, H, FPS, UP, HALL, FAST = 1280, 720, 30, 4.9, 26.3, 2.0; src, out = sys.argv[1:3]; only = [float(t) for t in sys.argv[3].split(",")] if len(sys.argv) > 3 else None
CLIP = [(4.9, 0), (6.2, .55), (8.3, 2.), (11.3, 4.4), (15.2, 7.), (16.05, 7.9), (18.2, 9.6), (19.5, 10.9), (23.2, 11.6)] # [film second, clip second]
AVENUE = 22.7 # "Higher, higher, touch the sky"
def frames(name): b = subprocess.run(["ffmpeg", "-v", "error", "-i", f"{src}/{name}.mp4", "-vf", f"scale={W}:{H}:flags=lanczos", "-f", "rawvideo", "-pix_fmt", "bgr24", "-"], capture_output=True, check=True).stdout; return np.frombuffer(b, "u1").reshape(-1, H, W, 3)
fly, avenue = frames("flight"), frames("avenue"); big = cv2.imread(f"{src}/olympus.png"); olympus = [cv2.resize(big, (W * k // 4, H * k // 4), interpolation=cv2.INTER_AREA) for k in (4, 6, 8, 12)]; dis = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM); gx, gy = np.meshgrid(np.arange(W, dtype="f4"), np.arange(H, dtype="f4")); memo = {}
clamp = lambda v: min(1., max(0., v)); ease = lambda t: clamp(t) ** 2 * (3 - 2 * clamp(t))
def between(l, t): # the picture t seconds into a clip, also between two of its frames
    p = float(min(max(t * 24, 0), len(l) - 1.001)); i, u = int(p), p - int(p)
    if u < .04: return l[i]
    if u > .96: return l[i + 1]
    k = (id(l), i)
    if k not in memo: a, b = (cv2.resize(cv2.cvtColor(x, cv2.COLOR_BGR2GRAY), (W // 2, H // 2)) for x in (l[i], l[i + 1])); memo.clear(); memo[k] = [cv2.resize(cv2.GaussianBlur(dis.calc(*q, None), (0, 0), 2), (W, H)) * 2 for q in ((a, b), (b, a))]
    f, g = memo[k]; warp = lambda x, v, s: cv2.remap(x, gx - v[..., 0] * s, gy - v[..., 1] * s, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
    return cv2.addWeighted(warp(l[i], f, u), 1 - u, warp(l[i + 1], g, 1 - u), u, 0)
def slopes(k): # smooth from knot to knot, never backwards
    x, y = np.array(k, "f8").T; d = np.diff(y) / np.diff(x); return x, y, np.array([d[0] * .3, *[2 * a * b / (a + b) for a, b in zip(d, d[1:])], d[-1]])
KX, KY, KM = slopes(CLIP)
def clip(T): i = int(np.clip(np.searchsorted(KX, T) - 1, 0, len(KX) - 2)); h = KX[i + 1] - KX[i]; s = clamp((T - KX[i]) / h); return (2*s**3 - 3*s*s + 1) * KY[i] + (s**3 - 2*s*s + s) * h * KM[i] + (3*s*s - 2*s**3) * KY[i + 1] + (s**3 - s*s) * h * KM[i + 1]
def near(x, zoom, cy=.27): w = x.shape[1]; h = x.shape[0]; a, b = w / zoom, h / zoom; top = (h - b) * clamp((cy * h - b * .5) / (h - b)) if zoom > 1.0001 else 0; m = np.float32([[W / a, 0, -(w - a) / 2 * W / a], [0, H / b, -top * H / b]]); return cv2.warpAffine(x, m, (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
def film(T):
    if T >= AVENUE: p = between(avenue, (T - AVENUE) / (HALL - AVENUE) * (len(avenue) / 24 - .05)); white = max(1 - (T - AVENUE) / .35, ease((T - HALL + .45) / .4))
    else:
        u = clamp((T - 18.6) / (AVENUE - 18.6)); zoom = 1 + 2.6 * u ** 2.2; p = between(fly, clip(T)); mix = ease((T - 19.4) / .6) # on towards the great temple; the painting is sharper from close by than the clip
        if zoom > 1.0001: p = near(p, zoom) if mix < 1 else None; q = near(olympus[0 if zoom < 1.2 else 1 if zoom < 1.7 else 2 if zoom < 2.5 else 3], zoom) if mix else None; p = q if p is None else p if q is None else cv2.addWeighted(p, 1 - mix, q, mix, 0)
        white = ease((T - AVENUE + .45) / .45)
    return cv2.addWeighted(p, 1 - white, np.full_like(p, (232, 250, 255)), white, 0) if white > 0 else p
def fast(t): n = 5; return np.mean([between(fly, .1 + 9.6 * clamp((t + i / n / FPS) / FAST) ** 1.15).astype("f4") for i in range(n)], 0).astype("u1") # with a blur, as it is five times as quick
if only:
    for T in only: cv2.imwrite(f"{out}-{T:05.2f}.jpg", film(T) if T < 40 else fast(T - 49)) # 49 to 51: the quick one
    sys.exit()
e = subprocess.Popen(["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-profile:v", "main", "-crf", "27", "-preset", "slow", "-g", "30", "-pix_fmt", "yuv420p", "-movflags", "+faststart", out], stdin=subprocess.PIPE)
for i in range(round((HALL - UP) * FPS)): e.stdin.write(film(UP + i / FPS).tobytes())
for i in range(round(FAST * FPS)): e.stdin.write(fast(i / FPS).tobytes())
e.stdin.close(); e.wait()
