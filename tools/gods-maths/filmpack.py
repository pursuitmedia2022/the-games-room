# The pictures for the two films of Sum of the Gods (site/js/lib/sgfilm.js): python3 filmpack.py <paintings>   -> site/brand/gods/film/
# paintings = project files concepts/gods-maths/film/src/
import sys, os, numpy as np
from PIL import Image
S = sys.argv[1] + "/"; O = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../site/brand/gods/film/"); os.makedirs(O, exist_ok=True)
def put(i, n, w=None, q=80):
    if w and w < i.width: i = i.resize((w, round(i.height * w / i.width)), Image.LANCZOS)
    i.save(O + n + ".webp", quality=q, method=6); print(n, i.size, os.path.getsize(O + n + ".webp") // 1024, "KB")
for n, w in (("olympus", 2300), ("hall", 1920)): put(Image.open(S + n + ".png").convert("RGB"), n, w, 78)
# the gates of Olympus (ElevenLabs, Kling 3.0 Pro): the end of avenue.mp4, and its last clear picture, where the players stand
import subprocess
run = lambda *a: subprocess.run(["ffmpeg", "-v", "error", "-y", *a], check=True)
run("-ss", "1.55", "-i", S + "avenue.mp4", "-vf", "setpts=1.1*(PTS-STARTPTS),minterpolate=fps=30:mi_mode=mci,scale=1280:720", "-an", "-c:v", "libx264", "-crf", "23", "-pix_fmt", "yuv420p", "-g", "15", "-movflags", "+faststart", O + "doors.mp4")
run("-sseof", "-0.35", "-i", S + "avenue.mp4", "-frames:v", "1", "/tmp/doors.png"); put(Image.open("/tmp/doors.png").convert("RGB"), "doors", 1600)
c = Image.open(S + "clouds.png"); a = np.array(c)[:, :, 3].sum(1); cut = 1300 + int(a[1300:1800].argmin()); print("cut", cut)
for k, (t, b) in enumerate(((60, 595), (598, 1074), (1076, cut), (cut, 2010))): i = c.crop((0, t, 2048, b)); put(i.crop(i.getchannel("A").point(lambda v: 255 * (v > 8)).getbbox()), f"cloud{k}", 1100, 78)
