# Films of the moments with their sounds, one after another: python reel.py <site url> <out.mp4> <id>[@<data-felt of a game>]:<won>/<lost>[:sub line] ...
import sys, os, re, subprocess, tempfile, numpy as np
from concurrent.futures import ThreadPoolExecutor
H = os.path.dirname(os.path.abspath(__file__)); L = H + "/../../site/js/lib/"; url, out, jobs = sys.argv[1], sys.argv[2], [(*j.split(":"), "")[:3] for j in sys.argv[3:]]; SR = 44100
src = open(L + "moments.js").read(); VOL = {k.strip('"'): float(v) for k, v in re.findall(r'("?[\w-]+"?): (\.?\d[\d.]*)', open(L + "samples.js").read().split("const RAW")[0])}
def info(i):
    m = re.search(r'id: "' + i + r'", word: "[^"]*", T: ([\d.]+).*?sound: (\[\[.*?\]\])', src, re.S); return float(m[1]), eval(re.sub(r"(?<![\d.])\.(\d)", r"0.\1", m[2]))
def rd(f): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f"{H}/../../site/audio/s/{f}.ogg", "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout, "f4").reshape(-1, 2)
D = tempfile.mkdtemp()
def film(j):
    i, cast, sub = j; i, _, bg = i.partition("@"); d = f"{D}/{i}"; subprocess.run(["node", H + "/film.mjs", url, d, i, cast, "all", sub], env={**os.environ, "BG": bg}, check=True, capture_output=True)
    T, S = info(i); n = round(T*30); a = np.zeros((round(n/30*SR), 2))
    for f, at, v in ((*s, 0, 1)[:3] if len(s) == 1 else (*s, 1)[:3] for s in S): x = rd(f)*VOL.get(f, .6)*v*.9; p = int(at*SR); x = x[:max(0, len(a)-p)]; a[p:p+len(x)] += x
    k = int(.25*SR); a[-k:] *= np.linspace(1, 0, k)[:, None]; a = np.tanh(a/.98)*.98; a.astype("f4").tofile(d + ".f32")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-framerate", "30", "-i", f"{d}/{i}-%04d.jpg", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", d + ".f32", "-c:v", "libx264", "-preset", "fast", "-crf", "20", "-pix_fmt", "yuv420p", "-threads", "2", "-c:a", "pcm_s16le", d + ".mkv"], check=True); return d + ".mkv"
with ThreadPoolExecutor(4) as ex: parts = list(ex.map(film, jobs))
open(D + "/l", "w").write("".join(f"file '{p}'\n" for p in parts)); subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", D + "/l", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", out], check=True); print(out, os.path.getsize(out)//1024, "KB")
